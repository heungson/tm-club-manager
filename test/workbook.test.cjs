const test = require('node:test');
const assert = require('node:assert/strict');
const Excel = require('exceljs');
const { fromRoleGrid, fillMissingTiming, buildDeck } = require('../src/data.cjs');
const { planChanges, retainCustomSegments } = require('../src/workbook.cjs');

test('A refresh keeps saved custom segments in order on the legacy sheet only', () => {
  const base = { id: 'm', tab: '26_Roles', agenda: [{ id: 'awards' }, { id: 'closing' }] };
  const saved = structuredClone(base);
  saved.agenda.splice(1, 0, { type: 'custom', id: 'vote' }, { type: 'custom', id: 'results' });
  const fresh = structuredClone(base);
  retainCustomSegments([saved], [fresh]);
  assert.deepEqual(fresh.agenda, saved.agenda);
  const flexible = { ...base, tab: '27_Roles' };
  retainCustomSegments([saved], [flexible]);
  assert.equal(flexible.agenda.length, 2);
});

function fixture(year) {
  const book = new Excel.Workbook();
  const roles = book.addWorksheet(year + '_Roles');
  roles.getCell('B1').value = { formula: 'DATE(20' + year + ',1,4)', result: new Date('20' + year + '-01-04') };
  roles.getCell('B2').value = 51;
  const grid = Array.from({ length: 52 }, () => []);
  grid[0] = ['Date', roles.getCell('B1').result];
  grid[1] = ['Meeting no.', 51];
  return { book, roles, grid };
}

test('A blank speech time uses seven minutes and writes only the timer cell', () => {
  const { book, grid, roles } = fixture('26');
  grid[13] = ['Speaker', 'Test speaker'];
  const [meeting] = fromRoleGrid(grid, roles.name, 'demo');
  const next = fillMissingTiming(structuredClone(meeting));
  assert.equal(next.agenda[3].plannedMinutes, 10);
  assert.deepEqual(buildDeck(next).find(slide => slide.id === next.agenda[3].id).cards, [5, 6, 7]);
  const changes = planChanges(book, meeting, next);
  assert.deepEqual(changes.map(({ address, value }) => [address, value]), [['B17', '5 - 6 - 7']]);
  roles.getCell('B17').value = '4 - 5 - 6';
  assert.throws(() => planChanges(book, meeting, next), /changed/);
});

test('The 2027 agenda follows order, skips blank dates and keeps nonuniform timer cards', () => {
  const { book, grid, roles } = fixture('27');
  roles.getCell('A14').value = 'Theme';
  grid[13] = ['Theme', 'A fresh start'];
  const sheet = book.addWorksheet('27_Agenda');
  sheet.addRow(['Date', 'Order', 'Type']);
  const date = grid[0][1];
  const rows = [[date, 40, 'closing', '', 10], ['', 12, 'custom'], [date, 30, 'custom', 'Officer Election', 10],
    [date, 10, 'speech', 'Opening speech', '', 'Speaker', '', '10 - 13 - 15'], [date, 20, 'awards', '', 5]];
  sheet.addRows(rows);
  const [meeting] = fromRoleGrid(grid, roles.name, 'demo', rows);
  const next = fillMissingTiming(structuredClone(meeting));
  assert.deepEqual(next.agenda.map(item => item.type), ['speech', 'awards', 'custom', 'closing']);
  assert.equal(next.agenda[0].plannedMinutes, 20);
  assert.deepEqual(buildDeck(next)[0].cards, [10, 13, 15]);
  next.agenda[2].plannedMinutes = 12;
  assert.deepEqual(planChanges(book, meeting, next).map(c => [c.address, c.value]), [['E5', '20'], ['E4', '12']]);
});

test('Saved red times become buffered slots without changing timer cards', () => {
  const { book, grid, roles } = fixture('26');
  grid[13] = ['Speaker', 'Speaker'];
  grid[16] = ['Time', '5 - 6 - 7'];
  const [meeting] = fromRoleGrid(grid, roles.name, 'demo');
  meeting.agenda[3].plannedMinutes = 7;
  const next = fillMissingTiming(structuredClone(meeting));
  assert.equal(next.agenda[3].plannedMinutes, 10);
  assert.deepEqual(planChanges(book, meeting, next), []);
  next.agenda[3].plannedMinutes = 15;
  assert.equal(fillMissingTiming(next).agenda[3].plannedMinutes, 15);
  assert.deepEqual(planChanges(book, meeting, next), []);
});
