const path = require('node:path');
const { standingRows } = require('./data.cjs');

const text = value => String(value ?? '').trim();

// Older role grids have no custom rows. Keep them beside the next matching item.
function retainCustomSegments(previous, imported) {
  for (const meeting of imported) {
    if (meeting.tab === '27_Roles') continue;
    const saved = previous.find(item => item.id === meeting.id);
    if (!saved) continue;
    for (const [index, item] of saved.agenda.entries()) {
      if (item.type !== 'custom') continue;
      const following = saved.agenda.slice(index + 1).find(next => meeting.agenda.some(entry => entry.id === next.id));
      const position = following ? meeting.agenda.findIndex(entry => entry.id === following.id) : meeting.agenda.length;
      meeting.agenda.splice(position, 0, item);
    }
  }
}
function dateText(value) {
  const result = value?.result ?? value;
  return result instanceof Date ? result.toISOString().slice(0, 10) : text(result);
}

function planChanges(book, before, next) {
  const changes = [];
  const roles = book.getWorksheet(before.tab);
  const column = before.column;
  const flexible = before.tab === '27_Roles' && roles?.getCell('A14').text === 'Theme';
  if (!roles || dateText(roles.getCell(column + 1).value) !== before.date || text(roles.getCell(column + 2).text) !== before.number) {
    throw new Error('Meeting moved in the workbook. Refresh before saving.');
  }
  function change(sheet, address, old, value) {
    if (text(old) === text(value)) return;
    const cell = sheet.getCell(address);
    const current = dateText(cell.value);
    if (current === text(value)) return;
    if (cell.formula || current !== text(old)) throw new Error(sheet.name + '!' + address + ' changed or contains a formula. Refresh before saving.');
    if (/^[=+@-]|[\r\n\t]/.test(text(value))) throw new Error('Use single-line text without a formula in ' + address + '.');
    changes.push({ tab: sheet.name, address, current, value: text(value) });
  }
  for (const [role, row] of Object.entries(standingRows)) change(roles, column + row, before.roles[role], next.roles[role]);
  for (const [key, offset] of [['theme', 0], ['question', 1], ['word', 2], ['quote', 3]]) {
    change(roles, column + ((flexible ? 14 : 42) + offset), before[key], next[key]);
  }
  const active = next.agenda.filter(item => item.included);
  if (!flexible) {
    const oldSpeeches = before.agenda.filter(item => item.type === 'speech');
    const speeches = active.filter(item => item.type === 'speech');
    for (const [index, item] of speeches.entries()) {
      const old = oldSpeeches.find(entry => entry.id === item.id);
      const slot = old?.id.startsWith(before.id + ':speech:') ? Number(old.id.split(':').at(-1)) : index;
      if (!Number.isInteger(slot) || slot < 0 || slot > 3) throw new Error('The yearly role sheet has only four speech slots.');
      const row = 14 + slot * 4;
      for (const [key, r] of [['owner', row], ['project', row + 1], ['title', row + 2], ['evaluator', 30 + slot]]) {
        change(roles, column + r, old?.[key], item[key]);
      }
      if (item.duration === old?.duration && item.plannedMinutes && +item.plannedMinutes !== +old.plannedMinutes) {
        const limit = Number(item.duration?.match(/(\d+)\D*$/)?.[1]);
        if (limit !== +item.plannedMinutes) item.duration = +item.plannedMinutes === 7 ? '5 - 6 - 7' : item.plannedMinutes + ' min';
      }
      change(roles, column + (row + 3), old?.duration, item.duration);
    }
    return changes;
  }
  const sheet = book.getWorksheet('27_Agenda');
  if (sheet?.getCell('A1').text !== 'Date' || sheet.getCell('C1').text !== 'Type') throw new Error('Check the 27_Agenda headers.');
  let append = sheet.rowCount + 1;
  const existing = before.agenda.filter(item => item.sheetRow);
  const reordered = active.map(item => item.id).join(',') !== existing.map(item => item.id).join(',');
  for (const old of existing) {
    if (dateText(sheet.getCell('A' + old.sheetRow).value) !== before.date) throw new Error('Agenda rows moved. Refresh before saving.');
    if (!active.some(item => item.id === old.id)) change(sheet, 'A' + old.sheetRow, before.date, '');
  }
  active.forEach((item, index) => {
    const old = existing.find(entry => entry.id === item.id);
    const row = old?.sheetRow || append++;
    item.sheetRow = row;
    item.order = reordered ? (index + 1) * 10 : old.order;
    for (const [i, key] of ['order','type','title','plannedMinutes','owner','project','duration','evaluator','notes'].entries()) {
      change(sheet, 'BCDEFGHIJ'[i] + row, old?.[key], item[key]);
    }
    if (!old) change(sheet, 'A' + row, '', before.date);
  });
  return changes;
}

// Edit only the intended cells in Office compatibility mode. Never replace the XLSX.
async function writeChanges(directory, id, changes) {
  const { chromium } = require('playwright-core');
  const browser = await chromium.launchPersistentContext(path.join(directory, 'club-sheets'), { channel: 'chrome', headless: false });
  try {
    const page = browser.pages()[0] || await browser.newPage();
    page.setDefaultTimeout(15000);
    await page.goto('https://docs.google.com/spreadsheets/d/' + id + '/edit', { waitUntil: 'domcontentloaded' });
    const box = page.locator('#t-name-box');
    const formula = page.locator('.cell-input:visible');
    let tab;
    for (const entry of changes) {
      if (tab !== entry.tab) {
        await page.locator('.docs-sheet-tab').getByText(entry.tab, { exact: true }).click({ timeout: 90000 });
        tab = entry.tab;
      }
      await box.fill(entry.address);
      await box.press('Enter');
      await page.waitForFunction(({ address, tab }) => document.querySelector('#t-name-box')?.value === address &&
        document.querySelector('.docs-sheet-active-tab .docs-sheet-tab-name')?.textContent.trim() === tab &&
        document.activeElement?.id === 'waffle-rich-text-editor', entry);
      const actual = (await formula.innerText()).trim();
      const sameDate = /^A\d+$/.test(entry.address) && /^\d{4}-\d\d-\d\d$/.test(entry.current) &&
        actual.replace(/\D+/g, '-').replace(/-$/, '').split('-').map(Number).join('-') === entry.current.split('-').map(Number).join('-');
      if (actual !== entry.current && !sameDate) {
        throw new Error('Cell changed');
      }
      await formula.click();
      await page.keyboard.press('Control+a');
      if (entry.value) await page.keyboard.insertText(entry.value);
      else await page.keyboard.press('Backspace');
      if ((await formula.innerText()).trim() !== entry.value) {
        await page.keyboard.press('Escape');
        throw new Error('Editor rejected the value');
      }
      await page.keyboard.press('Enter');
      await page.waitForFunction(address => document.querySelector('#t-name-box')?.value !== address, entry.address);
    }
    await page.locator('#docs-save-indicator-badge').waitFor();
    await page.waitForFunction(() => /saved to drive|드라이브에 저장됨/i.test(document.querySelector('#docs-save-indicator-badge')?.getAttribute('aria-label')));
  } catch {
    throw new Error('Could not confirm the edit in Chrome. Check Google sign-in, edit access and the sheet before retrying.');
  } finally { await browser.close(); }
}

module.exports = { planChanges, writeChanges, dateText, retainCustomSegments };
