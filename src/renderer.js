'use strict';

const root = document.querySelector('#app');
const dock = document.querySelector('#assistant-dock');
const dialog = document.querySelector('#dialog');
const notice = document.querySelector('#notice');
const invoke = (name, value) => window.club.call(name, value);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const labels = { welcome: 'Welcome', roles: 'Meeting roles', word: 'Word and quote', speech: 'Prepared speech', break: 'Break', topics: 'Table Topics', debate: 'Debate', evaluations: 'Evaluations and reports', awards: 'Awards', closing: 'Closing', custom: 'Custom segment' };
const standing = ['Chairperson', 'Toastmaster', 'General Evaluator', 'Topicsmaster', 'Timer', 'Ah-Counter', 'Grammarian', 'Word & Quote Master', 'Quiz Master'];
const hostCues = {
  welcome: 'After the Chairperson hands over, welcome members and guests, introduce the theme, and preview the program.',
  roles: 'Invite the role takers to explain their duties. Ask the Timer to explain the signals before anyone speaks.',
  word: 'Invite the person covering the word and quote to introduce them.',
  speech: 'Introduce the speaker by name, speech title, project, objective, and time limit. Lead the applause and allow time for written feedback afterward.',
  break: 'Tell the room when to return and what comes next.',
  topics: 'Introduce the Topicsmaster. Ask them to invite guests who have volunteered and explain how the segment works.',
  debate: 'Introduce the moderator, display the motion, and let them explain the format and timing.',
  evaluations: 'Hand over to the General Evaluator to lead speech evaluations and the meeting reports.',
  awards: 'Follow the club’s voting procedure and announce the results once they are available.',
  closing: 'Thank participants and guests, then hand back to the Chairperson for announcements and closing.',
  custom: 'Introduce the activity and its facilitator. Confirm who takes the floor afterward.',
};
const navigation = [['Meetings', 'calendar'], ['Role Guide', 'book'], ['Members', 'people'], ['My speeches', 'document'], ['Pathways', 'route'], ['Settings', 'gear']];
const roleGuide = [
  ['Running the meeting', [
    ['Chairperson', 'Opens the meeting, welcomes guests, and hands over to the Toastmaster.',
      ['Confirm the opening, closing, and announcements with the Toastmaster.', 'Check which guests are comfortable being introduced and who will read the club mission if scheduled.'],
      ['Call the meeting to order and welcome members and guests.', 'Introduce the Toastmaster. Return for announcements or closing if the agenda assigns them to you.'],
      '“I’m pleased to hand the meeting over to [name], our Toastmaster for today.”'],
    ['Toastmaster', 'Hosts the program and keeps the agenda moving.', 'Confirm the agenda, role holders, and speaker introductions.', 'Introduce speakers and role holders, guide transitions, and adjust the pace as needed.'],
    ['Topicsmaster', 'Runs the impromptu speaking segment.',
      ['Prepare short, open-ended questions that people can answer without specialist knowledge.', 'In the Table Topics agenda item, enter one question per line and save. Check the question slides in Rehearsal.', 'Confirm the speaking time and signals with the Timer. Ask the host which guests have volunteered.'],
      ['Explain the format and invite people who have not had a speaking turn.', 'Start on the Table Topics title slide. When a participant is ready, press Next or the right arrow to reveal their question.', 'Keep the question visible while they speak. Repeat for each participant and take notes if the club will vote.'],
      '“That concludes Table Topics. Thank you to everyone who took part. Back to you, [name].”'],
    ['General Evaluator', 'Leads the evaluation segment and gives feedback on how the meeting ran.',
      ['Review each speaker and evaluator pairing. Check that evaluators have the project criteria.', 'Confirm the report order and time limits with the Toastmaster, Timer, Grammarian, and Ah-Counter.'],
      ['Observe the opening, handoffs, and timekeeping. Record specific examples.', 'Introduce each evaluator and call for the reports in agenda order.', 'Share a strength and a practical improvement for the meeting as a whole.'],
      '“That completes our evaluations and reports. I’ll hand the meeting back to [name].”'],
  ]],
  ['Speaking and feedback', [
    ['Prepared Speaker', 'Delivers a rehearsed speech within the assigned time.',
      ['Give the Toastmaster your title, pronunciation, introduction, and time limit. Confirm any slides or equipment.', 'Share the project form and your feedback goals with your evaluator. Rehearse aloud against the time limit.'],
      ['Wait for your introduction. Deliver the speech and watch the Timer’s signals.', 'Listen to your evaluation and collect written feedback for your next rehearsal.'],
      'Finish with your closing line and return control to the Toastmaster.'],
    ['Table Topics Speaker', 'Responds to a prompt with a short, impromptu talk.',
      ['Confirm the speaking time and the Timer’s signals. Tell the host if you are a guest who would like to volunteer.'],
      ['Listen to the full question and take a breath before you start.', 'Make one clear point, give a short example, and bring it back to the prompt.'],
      'Close with one sentence that answers the question, then hand back to the Topicsmaster.'],
    ['Speech Evaluator', 'Gives specific feedback on one prepared speech.',
      ['Confirm which speech you are evaluating and the time allowed for your evaluation.', 'Read the project form and ask the speaker what they want you to watch for.'],
      ['Record specific moments and their effect on the audience.', 'In the oral evaluation, recognize a strength and offer an actionable change with an example.', 'Give the speaker their written evaluation after the meeting.'],
      '“Your opening worked because [specific effect]. Next time, try [action] so the audience can [benefit].”'],
  ]],
  ['Meeting reports', [
    ['Timer', 'Tracks the time for prepared speeches, Table Topics, and evaluations.',
      ['Check the speech time limits in Agenda. Confirm the Table Topics and evaluation limits with their leads.', 'Test your stopwatch and green, yellow, and red signals where speakers can see them.'],
      ['Explain the signals and when you will start timing.', 'Time each participant separately, give the agreed signals, and record their elapsed time.', 'Read the recorded times when called. Follow the club’s rules if asked to report voting eligibility.'],
      '“[Name] spoke for [minutes and seconds].”'],
    ['Ah-Counter', 'Tracks filler sounds and repeated words such as “um” and “you know.”',
      ['Set up a tally with one row per speaker. Agree with the General Evaluator on when to give the report.'],
      ['Explain which fillers you will track, then tally them by speaker.', 'Give a short, neutral report and mention any patterns that could help speakers practice.'],
      '“I noticed [pattern]. A short pause is one way to give yourself time to think.”'],
    ['Grammarian', 'Listens for effective phrasing and language that could be clearer.',
      ['Check who is introducing the Word of the Day. If it is yours, prepare the meaning and an example.', 'Leave space in your notes for effective phrasing and suggestions.'],
      ['Capture specific expressions and their context. Track the Word of the Day if assigned.', 'Share a strong example and a constructive alternative for wording that was difficult to follow.'],
      '“One phrase that worked particularly well was [phrase]. It helped the audience [effect].”'],
  ]],
  ['Club roles and optional segments', [
    ['Word & Quote Master', 'Introduces the Word and Quote of the Day.',
      ['Choose a word with a meaning and sample sentence, and a quote that fits the meeting theme.', 'Send both to the Toastmaster so the slide and printed agenda can reflect the choices.'],
      ['Say the word, explain its meaning, and use it in a sentence. Read the quote and explain its connection to the theme.', 'Invite participants to try the word and check who will report its use.'],
      '“Listen for [word] today and try it when it fits what you want to say.”'],
    ['Quiz Master', 'Leads a short quiz on details from the meeting.',
      ['Confirm the quiz slot and duration with the Toastmaster or General Evaluator. Prepare a place to note questions and answers.'],
      ['Listen for memorable details and write questions with unambiguous answers.', 'Ask a few questions, give people time to respond, and reveal the answers within the allotted time.'],
      '“That’s the last question. Thanks for listening closely. Back to you, [name].”'],
    ['Debate Moderator', 'Keeps the debate fair, on topic, and on time.',
      ['Confirm the motion, sides, speaking order, and time limits. Put the motion in the Debate agenda item.', 'Agree on time signals and whether there will be questions, rebuttals, or a vote.'],
      ['Display and read the motion. Explain the format before calling the first speaker.', 'Give both sides their agreed turns and keep interventions neutral. Close the debate at the scheduled handoff.'],
      '“Both sides have had their closing statements. [Explain the vote if scheduled.] I’ll hand back to the Toastmaster.”'],
    ['Photographer', 'Coordinates any planned meeting or group photos.',
      ['Agree on when and where photos will be taken and who is comfortable being included.', 'Confirm how the club will use or share the photos.'],
      ['Take the agreed photos without blocking the speaker or interrupting a segment.', 'Give the host a cue when the group photo is ready. Share photos using the agreed process.'],
      '“Anyone who would like to join the group photo can come to [location].”'],
    ['Special Session Facilitator', 'Guides an activity scheduled for this meeting.',
      ['Agree on the outcome, materials, and time with the Toastmaster. Check the custom segment and your handoff.', 'Prepare a short explanation and a version of the activity that fits if time runs short.'],
      ['Explain what participants will do and how long they have.', 'Guide the activity, invite a brief reflection if time allows, and hand back on time.'],
      '“That ends our activity. Thank you for taking part. Back to you, [name].”'],
  ]],
];
const roleGuideSegments = {
  Chairperson: ['welcome', 'closing'],
  Topicsmaster: ['topics'],
  'General Evaluator': ['speech', 'evaluations'],
  'Prepared Speaker': ['speech'],
  'Table Topics Speaker': ['topics'],
  'Speech Evaluator': ['speech', 'evaluations'],
  Timer: ['speech', 'topics', 'debate', 'evaluations'],
  'Ah-Counter': ['evaluations'],
  Grammarian: ['word', 'evaluations'],
  'Word & Quote Master': ['word'],
  'Quiz Master': ['evaluations'],
  'Debate Moderator': ['debate'],
  Photographer: ['closing'],
  'Special Session Facilitator': ['custom'],
};
const meetingTabs = ['Agenda', 'Prepare', 'Slides', 'Roles', 'Meeting details'];
const engines = { codex: 'Codex CLI', claude: 'Claude Code CLI' };
const claudeModels = [['default', 'Claude default'], ['sonnet', 'Claude Sonnet'], ['opus', 'Claude Opus'], ['haiku', 'Claude Haiku']];
const effortNames = { none: 'None', minimal: 'Minimal', low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra High', max: 'Max', ultra: 'Ultra', persistent: 'Persistent' };
const formatDate = date => date ? new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`)) : '';
const selected = (value, current) => value === current ? ' selected' : '';
const options = (items, current) => items.map(([value, label]) => `<option value="${escape(value)}"${selected(value, current)}>${escape(label)}</option>`).join('');
const iconPaths = {
  bolt: 'M14 2 3 14h7l-1 8 12-13h-8z',
  reset: 'M3 4v6h6M3 10a9 9 0 1 1 1 7',
  plus: 'M5 12h14M12 5v14',
  play: 'M6 4v16l13-8Z',
  screen: 'M3 4h18v13H3zM12 17v4m-4 0h8',
  list: 'M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5',
  image: 'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M15 8h1v1h-1z',
  download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  sparkle: 'M10 4Q10 13 2 13Q10 13 10 22Q10 13 18 13Q10 13 10 4ZM18 2v6M15 5h6',
  close: 'M6 6l12 12M18 6 6 18',
  compose: 'M12 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6M11 13l1-4 6-6 3 3-6 6-4 1Z',
  calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3 10h18M8 3v4M16 3v4',
  book: 'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14',
  people: 'M13 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM4 19v-1a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v1m1-14a3 3 0 0 1 0 6m2 3a4 4 0 0 1 2 4v1',
  document: 'M6 3h8l5 5v13H5V3Zm8 0v5h5M8 12h8m-8 4h8',
  route: 'M8 18h8a4 4 0 0 0 0-8h-4a2 2 0 0 1 0-4h4M14 4l2 2-2 2M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  gear: 'M10 3h4l.5 2.5 2 .9 2.3-1.2 2 3.5-1.8 1.7v2.2l1.8 1.7-2 3.5-2.3-1.2-2 .9-.5 2.5h-4l-.5-2.5-2-.9-2.3 1.2-2-3.5 1.8-1.7v-2.2L3.2 8.7l2-3.5 2.3 1.2 2-.9L10 3Zm5 8.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  chat: 'M20 12a8 8 0 0 1-8 8 9 9 0 0 1-3.5-.7L4 20l.7-4.5A9 9 0 0 1 4 12a8 8 0 0 1 16 0ZM8 10h8m-8 4h5',
  up: 'M12 19V5m-6 6 6-6 6 6',
  down: 'M12 5v14m-6-6 6 6 6-6',
  previous: 'm15 18-6-6 6-6',
  next: 'm9 6 6 6-6 6',
  chevron: 'm6 9 6 6 6-6',
  check: 'm5 12 4 4L19 6',
  external: 'M13 5h6v6m0-6-8 8m7 0v6H5V6h6',
};
const iconMarkup = icon => `<svg class="ui-icon" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${iconPaths[icon]}"/></svg>`;
const buttons = (action, label, value = '', className = '', icon = '') => `<button type="button" class="${className}${icon ? ' has-icon' : ''}" data-action="${action}" data-value="${escape(value)}">${icon ? iconMarkup(icon) : ''}${escape(label)}</button>`;
const iconButton = (action, label, icon, value = '') => `<button type="button" class="icon-button" data-action="${action}" data-value="${escape(value)}" aria-label="${escape(label)}" title="${escape(label)}">${iconMarkup(icon)}</button>`;
const contextChip = (action, label) => `<button type="button" class="chip has-icon" data-action="${action}" aria-label="Remove ${escape(label)} attachment" title="Remove attachment">${escape(label)}${iconMarkup('close')}</button>`;
const input = (label, name, value = '', type = 'text') => `<label>${escape(label)}<input type="${type}" name="${name}" aria-label="${escape(label)}" value="${escape(value)}"></label>`;
const select = (label, name, values, current) => `<label>${escape(label)}<select name="${name}" aria-label="${escape(label)}">${options(values, current)}</select></label>`;
const arrayOptions = values => values.map(value => [value, value]);

let profile;
let view = 'Meetings';
let guideRole = 'Toastmaster';
let guideQuery = '';
let guideFromMeeting = false;
let tab = 'Agenda';
let expandedItem;
let meetingId;
let draft;
let draftChanged = false;
let suggestedTiming = false;
let activeItem;
let deck;
let slideIndex = 0;
let showing;
let rehearsal = null;
let renderVersion = 0;
let noticeTimer;
let filter = '';
let memberStatus = '';
let memberType = '';
let openOnly = false;
let scriptId;
const speechDrafts = new Map();
let activeChat;
let engine = 'codex';
const defaultModel = 'gpt-6.3-astra';
let chatModel = defaultModel;
let chatEffort = 'low';
let codexModels = [];
let catalogStatus = '';
let catalogLoaded = false;
let streaming;
let attachMeeting = false;
let attachScript;
let attachPathways = '';
let allowPathways = false;
const wideWindow = matchMedia('(min-width: 1100px)');
let chatOpen = wideWindow.matches;
let sendText = '';
let pathwayBrowser = 'Chrome';
let pathways = [];
let activePath = '';
let progress = [];
let resources = [];
let project = '';
let pathStatus = 'Open TMI in your browser to sign in.';
let working = '';
const cliStatus = {};

function message(text, error = false) {
  clearTimeout(noticeTimer);
  notice.textContent = text;
  notice.classList.toggle('error', error);
  notice.hidden = false;
  noticeTimer = setTimeout(() => { notice.hidden = true; }, error ? 9000 : 4200);
}

function errorText(error) {
  return String(error.message || error).replace(/^Error invoking remote method '[^']+': Error: /, '');
}

function showDialog(title, body, confirm = 'Save', submit) {
  suspendedPreparation = false;
  dialog.innerHTML = `<form><header class="dialog-head"><h2>${escape(title)}</h2>${iconButton('dismiss', 'Close dialog', 'close')}</header><div class="dialog-body">${body}</div><footer>${buttons('dismiss', 'Cancel')}<button class="primary" type="submit">${escape(confirm)}</button></footer></form>`;
  if (!dialog.open) dialog.showModal();
  const form = dialog.querySelector('form');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const submitButton = form.querySelector('[type=submit]');
    submitButton.disabled = true;
    try {
      await submit(Object.fromEntries(new FormData(form)));
      if (dialog.contains(form)) dialog.close();
    } catch (error) {
      const status = form.querySelector('.dialog-body > [role=status]');
      if (status) status.textContent = errorText(error);
      else message(errorText(error), true);
    }
    finally { submitButton.disabled = false; }
  });
  return form;
}

const artwork = name => `<span class="art art-${name}" aria-hidden="true"></span>`;

function header(kicker, title, description, actions = '') {
  return `<header class="page-head">${artwork(({ Members: "topics", "My speeches": "speech", Pathways: "awards", "Role Guide": "custom", Settings: "roles" })[view] || "welcome")}<div><div class="eyebrow">${escape(kicker)}</div><h1>${escape(title)}</h1><p>${escape(description)}</p></div>${actions ? `<div class="actions">${actions}</div>` : ''}</header>`;
}

function currentMeeting() { return profile.meetings.find(item => item.id === meetingId); }

async function refreshDeck() {
  const version = ++renderVersion;
  const id = meetingId;
  const next = id ? await invoke('meeting:preview', id) : null;
  if (version !== renderVersion) return;
  deck = next;
  slideIndex = Math.max(0, Math.min(slideIndex, (deck?.slides.length || 1) - 1));
}

async function chooseMeeting(id) {
  if (draftChanged && !window.confirm('Discard unsaved agenda changes?')) { render(); return; }
  meetingId = id;
  draft = currentMeeting() ? structuredClone(currentMeeting()) : null;
  draftChanged = false;
  suggestedTiming = false;
  expandedItem = null;
  activeItem = draft?.agenda[0]?.id;
  slideIndex = 0;
  deck = null;
  const selected = draft;
  if (selected) {
    const buffered = bufferSpeeches(selected.agenda);
    suggestedTiming = buffered.some((item, i) => item.plannedMinutes !== selected.agenda[i].plannedMinutes);
    selected.agenda = buffered;
  }
  if (selected?.agenda.some(item => item.included) && !/no\s+meeting|^holiday$/i.test(selected.event)) {
    if (!selected.plannedStart || hasMissingAgendaMinutes(selected)) {
      const timed = await fillAgendaMinutes(selected);
      if (!timed) return;
      suggestedTiming = true;
      if (!selected.plannedStart) {
        selected.plannedStart = timed.plannedStart;
        selected.targetEnd ||= timed.targetEnd;
      }
    }
  }
  render();
  await refreshDeck();
  render();
}

function nextMeeting() {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  const ordered = [...profile.meetings].sort((a, b) => a.date.localeCompare(b.date));
  return ordered.find(item => item.date >= today && !/no meeting|^holiday$/i.test(item.event))?.id || ordered.at(-1)?.id;
}

async function installProfile(next) {
  profile = next;
  draftChanged = false;
  await chooseMeeting(currentMeeting()?.id || nextMeeting());
}

const fitSlides = new ResizeObserver(entries => {
  for (const { target } of entries) {
    const copy = target.querySelector('.slide-copy');
    copy.style.zoom = 1;
    if (copy.offsetHeight > target.clientHeight) copy.style.zoom = target.clientHeight / copy.offsetHeight;
  }
});

function watchSlides() {
  fitSlides.disconnect();
  root.querySelectorAll('.deck-stage .slide-body, .presenter-grid .slide-body, .projection .slide-body').forEach(body => fitSlides.observe(body));
}

function slideMarkup(slide, number, blank = false) {
  if (blank) return '<div class="slide blackout" aria-label="Audience screen blank"></div>';
  if (!slide) return '<div class="slide blank-slide"><span>No slides in this agenda</span></div>';
  const cover = ['Welcome', 'Closing', 'Debate'].includes(slide.name) && !slide.media;
  const lines = slide.name === 'Welcome' ? [slide.lines.join('   ·   ')] : slide.lines;
  return `<article data-kind="${escape(slide.name)}" class="slide${cover ? ' cover' : ''}${slide.media ? ' with-image' : ''}${lines.length > 5 ? ' dense' : ''}${slide.title.length > 52 ? ' long-title' : ''}${slide.question ? ' question-slide' : ''}">
    <div class="slide-brand">Dongtan Toastmasters</div>${cover ? '<img class="stage-art" src="clubhouse.png" alt="">' : ''}
    <div class="slide-body"><div class="slide-copy"><div class="slide-kicker">${escape(slide.name)}</div><h2>${escape(slide.title)}</h2>${lines.map(line => `<p>${escape(line)}</p>`).join('')}</div>${slide.media ? `<img class="${slide.image?.fit === 'contain' ? 'contain' : ''}" src="${escape(slide.media)}" alt="${escape(slide.image?.alt || '')}">` : ''}</div>
    ${slide.name === 'Welcome' ? '' : `<div class="slide-number">Meeting #${escape(number)}</div>`}</article>`;
}

function meetingPage() {
  const item = currentMeeting();
  const files = `<div class="meeting-source"><span class="status-dot"></span>${escape(profile.source)}${profile.google.workbook ? ` · ${escape(item?.tab)} / ${escape(item?.column)} · ${profile.google.workbook.localEdits ? 'Local draft saved' : 'Linked workbook'} · Last sync` : ''}${profile.syncedAt ? ' · ' + escape(new Date(profile.syncedAt).toLocaleString()) : ''}</div>`;
  const picker = profile.meetings.length ? `<select aria-label="Select meeting" id="meeting-select">${options([...profile.meetings].sort((a, b) => b.date.localeCompare(a.date)).map(value => [value.id, `#${value.number} · ${formatDate(value.date)}${value.event ? ' · ' + value.event : ''}`]), meetingId)}</select>` : '';
  const manage = profile.google.meeting || profile.google.workbook ? buttons('refresh', 'Refresh sheet') : buttons('new-meeting', 'New meeting', '', '', 'plus');
  const navigation = `<nav class="tabs" aria-label="Meeting workspace">${meetingTabs.map(name => `<button type="button" data-action="tab" data-value="${name}"${tab === name ? ' class="selected" aria-current="page"' : ''}>${iconMarkup(({ Prepare: "sparkle", Slides: "screen", Agenda: "list", Roles: "people", "Meeting details": "document" })[name])}${name}</button>`).join('')}</nav>`;
  const page = { Prepare: preparePage, Slides: slidesPage, Agenda: agendaPage, Roles: rolesPage, 'Meeting details': detailsPage }[tab];
  return `<header class="meeting-banner">
      <div><h1>${escape(item?.theme || item?.event || (item ? 'Club meeting' : 'No meeting selected'))}</h1>
        ${item ? `<p>${iconMarkup('calendar')}${escape(formatDate(item.date))}${item.event && item.theme ? ' · ' + escape(item.event) : ''} <span>·</span> Meeting #${escape(item.number)}</p>` : ''}
      </div>
      <div class="meeting-picker"><div class="actions">${picker}${manage}${buttons('tour', 'Try a meeting', '', 'tour-launch', 'play')}</div>${files}</div>
    </header>
    ${navigation}${item ? page(item) : '<div class="panel empty">Add a meeting or connect a spreadsheet in Settings.</div>'}`;
}

function slidesPage() {
  const slides = deck?.slides || [];
  const slide = slides[slideIndex];
  const actions = slide ? `<div class="actions">${buttons('export', 'Export PowerPoint…', '', '', 'download')}${buttons('rehearse', 'Rehearse', '', '', 'play')}${buttons('present', 'Present…', '', 'primary', 'screen')}</div>` : '';
  return `<div class="section-head deck-toolbar"><h2 id="preview-title">Slide deck <span>${slides.length}</span></h2>${actions}</div>
    <div class="slide-layout">
      <section class="deck-preview" aria-labelledby="preview-title">
        <div class="deck-stage">${slideMarkup(slide, deck?.number)}</div>
        ${slide ? `<div class="stage-tools"><div class="actions">${iconButton('slide','Previous slide','previous',Math.max(0,slideIndex-1))}<span>${slideIndex+1} / ${slides.length}</span>${iconButton('slide','Next slide','next',Math.min(slides.length-1,slideIndex+1))}</div><div class="deck-cue"><strong>Presenter cue</strong><p>${slide.imageUnavailable ? 'The selected image could not be loaded.' : escape(slide.cue)}</p></div>${slide.question ? '' : buttons('image', 'Choose image…', '', '', 'image')}</div>` : ''}
      </section>
      ${slides.length ? `<section class="deck-order" aria-label="Slide order">
        <div class="deck-list">${slides.map((entry, index) => `<button type="button" data-action="slide" data-value="${index}" class="row-button${index === slideIndex ? ' current' : ''}"${index === slideIndex ? ' aria-current="true"' : ''}><span class="row-count">${String(index + 1).padStart(2, '0')}</span><span class="thumbnail" aria-hidden="true">${slideMarkup(entry, deck.number)}</span><strong title="${escape(entry.title)}">${escape(entry.name)}</strong></button>`).join('')}</div>
      </section>` : ''}
    </div>`;
}

function memberOptions(currentId, currentName = '', role = '') {
  const eligibleTypes = profile.authority?.[role];
  const active = profile.roster.filter(member => member.id === currentId || (member.status === 'Active' && (!eligibleTypes || eligibleTypes.includes(member.type)))).map(member => [member.id, member.name + (member.status === 'Inactive' ? ' (inactive)' : '')]);
  return [['', 'Open'], ...(currentName && !active.some(row => row[0] === currentId) ? [['legacy', currentName + ' (imported)']] : []), ...active];
}

function assignmentControl(action, slot, role, name) {
  const label = name ? `${name}, change ${role} assignment` : `Assign ${role}`;
  return `<button type="button" class="has-icon role-assignee" data-action="${action}" data-value="${escape(slot)}" aria-label="${escape(label)}">${escape(name || 'Assign…')}${name ? iconMarkup('compose') : ''}</button>`;
}

function roleSlots(meeting) {
  const standing = Object.entries(meeting.roles)
    .filter(([role]) => role !== 'Debate Master')
    .map(([role, name]) => ({ slot: `role:${role}`, role, id: meeting.roleIds?.[role], name }));
  const agenda = meeting.agenda.filter(item => item.included).flatMap(item => {
    const role = { speech: 'Speaker', debate: 'Debate moderator', topics: 'Topicsmaster' }[item.type] || labels[item.type];
    const slots = [{ slot: `owner:${item.id}`, role, id: item.ownerId, name: item.owner }];
    if (item.type === 'speech') slots.push({ slot: `evaluator:${item.id}`, role: 'Evaluator', id: item.evaluatorId, name: item.evaluator });
    return slots;
  });
  return [...standing, ...agenda];
}

function matchMember(member) {
  const sameName = profile.roster.filter(entry => entry.name === member.name).length === 1;
  return ({ id, name }) => id ? id === member.id : sameName && name === member.name;
}

function roleHistory(member, meetings) {
  const matches = matchMember(member);
  const records = [];
  for (const meeting of meetings) {
    if (/no\s+meeting|^holiday$/i.test(meeting.event)) continue;
    const roles = [...new Set(roleSlots(meeting).filter(matches).map(slot => slot.role))];
    if (roles.length) records.push({ meeting, roles });
  }
  return records.sort((a, b) => b.meeting.date.localeCompare(a.meeting.date));
}

function clockMinutes(value) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value || '')) return null;
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

function agendaTime(minutes) {
  if (minutes === null) return 'TBD';
  const days = Math.floor(minutes / 1440);
  const hour = String(Math.floor(minutes % 1440 / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}${days ? ` (+${days}d)` : ''}`;
}

function meetingSchedule(meeting) {
  const start = clockMinutes(meeting.plannedStart);
  let target = clockMinutes(meeting.targetEnd);
  if (start !== null && target !== null && target < start) target += 1440;
  let cursor = start;
  const slots = new Map();
  const items = meeting.agenda.filter(item => item.included);
  for (const [index, item] of items.entries()) {
    if (index && cursor !== null) cursor = Math.ceil(cursor / 5) * 5;
    const speech = item.type === 'speech';
    const minutes = speech ? speechTiming(item).minutes : /^[1-9]\d{0,2}$/.test(item.plannedMinutes) ? Number(item.plannedMinutes) : null;
    const end = cursor === null || minutes === null ? null : cursor + minutes;
    const vote = speech && items[index + 1]?.type !== 'speech' && end !== null ? end - 2 : null;
    slots.set(item.id, { start: cursor, end, vote });
    cursor = end;
  }
  return { start, end: slots.size ? cursor : null, target, slots };
}

function scheduleSummary({ start, end, target }) {
  const parts = [`Planned meeting · ${agendaTime(start)}–${agendaTime(end)} KST`];
  if (target !== null) parts.push(`Target finish ${agendaTime(target)}`);
  if (end !== null && target !== null && end > target) parts.push(`${end - target} min over target`);
  return parts.join(' · ');
}

function agendaSlot(slot) {
  return slot ? `${agendaTime(slot.start)}–${agendaTime(slot.end)}` : '';
}

function speechNote(item, slot) {
  const timing = speechTiming(item);
  const vote = slot?.vote != null ? ' · ' + agendaTime(slot.vote) + ' Timer’s report and Best Speaker vote' : '';
  return timing.red + ' min speech · 1 min silence · ' + (timing.minutes - timing.red - 1) + ' min buffer' + vote;
}

function updateAgendaTimes() {
  const schedule = meetingSchedule(draft);
  root.querySelector('.readiness').innerHTML = readiness(schedule);
  root.querySelector('#agenda-timing-summary').textContent = scheduleSummary(schedule);
  for (const label of root.querySelectorAll('[data-agenda-time]')) {
    const slot = schedule.slots.get(label.dataset.agendaTime);
    label.textContent = slot ? agendaTime(slot.start) : 'Skipped';
    const note = label.parentElement.querySelector('.speech-note');
    if (note) note.textContent = speechNote(draft.agenda.find(item => item.id === label.dataset.agendaTime), slot);
  }
}

function hasMissingAgendaMinutes(meeting) {
  return meeting.agenda.some(item => item.included && !item.plannedMinutes);
}

async function fillAgendaMinutes(meeting) {
  const timed = await invoke('agenda:fill-timing', meeting);
  if (draft !== meeting) return null;
  const minutesByItem = new Map(timed.agenda.map(item => [item.id, item.plannedMinutes]));
  for (const item of meeting.agenda) {
    if (item.included && !item.plannedMinutes && minutesByItem.has(item.id)) item.plannedMinutes = minutesByItem.get(item.id);
  }
  return timed;
}

function localProgram(rows, meeting) {
  // Keep the club column independent of the number and order of agenda items.
  const schedule = meetingSchedule(meeting);
  const cell = (c, text = '', width = 1) => ({ c, text, width, height: 1 });
  const sections = {};
  const headings = { welcome: /^chair/i, roles: /^toastmaster/i, speech: /^prepared speech/i,
    break: /^break/i, topics: /^table topic/i, evaluations: /^evaluation/i, awards: /^awards/i, closing: /^closing/i };
  let section;
  for (const row of rows) {
    const title = row.find(x => x.c === 3)?.text || '';
    if (row.some(x => x.c === 2 && x.text)) {
      const key = Object.keys(headings).find(type => headings[type].test(title));
      section = key ? sections[key] = { title, details: [] } : null;
    } else if (section && title && section !== sections.speech) {
      section.details.push(row.filter(x => x.c !== 1));
    }
  }
  const program = [];
  const items = meeting.agenda.filter(item => item.included);
  items.forEach((item, index) => {
    const slot = schedule.slots.get(item.id);
    const time = agendaTime(slot.start);
    const block = sections[item.type];
    const lead = item.owner || meeting.roles[item.type === 'topics' ? 'Topicsmaster' : leadRoles[item.type]] || '';
    if (item.type === 'speech') {
      if (items[index - 1]?.type !== 'speech') {
        program.push([cell(2, time), cell(3, block?.title || 'Prepared speech session', 5), cell(8, meeting.roles.Toastmaster)]);
        program.push([cell(2), cell(3, 'Project'), cell(4, 'Speech title', 2), cell(6, 'Speaker'), cell(7, 'Time'), cell(8, 'Evaluator')]);
      }
      const limit = item.duration || '5 - 6 - 7';
      program.push([cell(2, time), cell(3, item.project), cell(4, item.title, 2), cell(6, item.owner), cell(7, limit), cell(8, item.evaluator)]);
      if (items[index + 1]?.type !== 'speech') {
        program.push([cell(2), cell(3, 'One minute of silence after each speech', 6)]);
        program.push([cell(2, agendaTime(slot.vote)), cell(3, 'Timer’s report and Best Speaker vote', 6)]);
      }
      return;
    }
    program.push([cell(2, time), cell(3, item.title || block?.title || labels[item.type], 5), cell(8, lead)]);
    if (block) program.push(...block.details);
  });
  return Array.from({ length: Math.max(rows.length, program.length) }, (_, i) => {
    const info = rows[i]?.filter(x => x.c === 1) || [cell(1)];
    const label = rows[i - 1]?.find(x => x.c === 1)?.text;
    const field = { Theme: 'theme', 'Theme Question': 'question', 'Word of the Day': 'word', 'Quote of the Day': 'quote' }[label];
    if (info[0] && field && meeting[field]) info[0] = { ...info[0], text: meeting[field] };
    if (info[0] && /am|pm/i.test(info[0].text) && /\d:\d\d/.test(info[0].text)) info[0] = cell(1, agendaSlot(schedule));
    return [...info, ...(program[i] || [cell(2, '', 7)])];
  });
}

function workbookAgenda(rows) {
  const program = rows.map(row => {
    const timed = row.some(cell => cell.c === 2 && cell.text) && !row.some(cell => cell.c === 6);
    const labels = row.some(cell => cell.c === 3 && cell.text === 'Project');
    return `<tr class="${timed ? 'timed' : labels ? 'speech-labels' : ''}">${row.map(({ c, text, height, width, bold }) =>
      `<td class="col-${c}${bold ? ' strong' : ''}" rowspan="${height}" colspan="${width}">${escape(text)}</td>`
    ).join('')}</tr>`;
  }).join('');
  return `<article class="agenda-sheet workbook-sheet">
    <header class="agenda-sheet-brand"><img src="toastmasters-logo.png" alt="Toastmasters International"><h2>Dongtan Toastmasters</h2></header>
    <table><colgroup><col class="club-info"><col><col><col><col><col><col><col></colgroup><tbody>${program}</tbody></table>
  </article>`;
}

function printedAgenda(meeting) {
  const schedule = meetingSchedule(meeting);
  const roles = meeting.roles;
  const sectionTitle = { welcome: 'Chair calls meeting to order', roles: 'Toastmaster calls on meeting roles',
    topics: 'Table Topics session', evaluations: 'Evaluation session', awards: 'Awards session' };
  const segmentLead = Object.fromEntries(Object.entries(leadRoles).map(([type, role]) => [type, roles[role]]));
  segmentLead.word ||= roles.Grammarian;
  segmentLead.topics = roles.Topicsmaster;
  const roleRows = standing.filter(role => !['Chairperson', 'Toastmaster'].includes(role) && roles[role])
    .map(role => `<tr><td></td><td colspan="4">${escape(role)}</td><td>${escape(roles[role])}</td></tr>`).join('');
  const items = meeting.agenda.filter(item => item.included);
  const rows = items.map((item, index) => {
    const slot = schedule.slots.get(item.id);
    const time = `<td class="agenda-sheet-slot">${agendaTime(slot.start)}<br>${agendaTime(slot.end)}</td>`;
    if (item.type === 'speech') {
      const heading = items[index - 1]?.type === 'speech' ? '' : `<tr class="agenda-sheet-section"><td></td><th colspan="4" scope="colgroup">Prepared speech session</th><td>${escape(roles.Toastmaster)}</td></tr>
        <tr class="agenda-sheet-labels"><td></td><td>Project</td><td>Speech title</td><td>Speaker</td><td>Time limit</td><td>Evaluator</td></tr>`;
      const vote = items[index + 1]?.type === 'speech' ? '' : `<tr><td>${agendaTime(slot.vote)}</td><td colspan="5">Timer’s report and Best Speaker vote</td></tr>`;
      return `${heading}<tr>${time}<td>${escape(item.project || '—')}</td><td><strong>${escape(item.title || 'Prepared speech')}</strong><br>1 min silence after speech</td><td>${escape(item.owner || 'Open')}</td><td>${escape(item.duration || '5 - 6 - 7')}</td><td>${escape(item.evaluator || 'Open')}</td></tr>${vote}`;
    }
    const title = item.title || sectionTitle[item.type] || labels[item.type];
    const lead = item.owner || segmentLead[item.type];
    return `<tr class="agenda-sheet-section">${time}<th colspan="4" scope="row">${escape(title)}</th><td>${escape(lead || '—')}</td></tr>${item.type === 'roles' ? roleRows : ''}`;
  }).join('');
  const info = [
    ['Meeting no.', meeting.number], ['Date', formatDate(meeting.date)],
    ['Planned time (KST)', agendaSlot(schedule)],
    ['Target finish', schedule.target === null ? '' : agendaTime(schedule.target)],
    ['Venue', meeting.venue], ['Theme', meeting.theme], ['Theme question', meeting.question],
    ['Word of the day', meeting.word], ['Quote of the day', meeting.quote], ['Special event', meeting.event],
  ].filter(([, value]) => value).map(([label, value]) => `<dt>${label}</dt><dd>${escape(value)}</dd>`).join('');
  return `<article class="agenda-sheet">
    <header class="agenda-sheet-brand"><img src="toastmasters-logo.png" alt="Toastmasters International"><h2>Dongtan Toastmasters</h2></header>
    <div class="agenda-sheet-body">
      <dl class="agenda-sheet-info">${info}</dl>
      <div class="agenda-sheet-program">
        <table aria-label="Meeting schedule">
          <colgroup><col class="agenda-col-time"><col class="agenda-col-project"><col class="agenda-col-title"><col class="agenda-col-person"><col class="agenda-col-limit"><col class="agenda-col-person"></colgroup>
          <thead><tr><th scope="col">Start / end</th><th colspan="4" scope="colgroup">Meeting program</th><th scope="col">Role taker</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        ${schedule.end === null ? '<p class="agenda-sheet-note">TBD marks a time that cannot be calculated yet.</p>' : ''}
      </div>
    </div>
  </article>`;
}

const leadRoles = { welcome: 'Chairperson', roles: 'Toastmaster', word: 'Word & Quote Master', evaluations: 'General Evaluator', closing: 'Chairperson', awards: 'Toastmaster' };

function leadSlot(item) {
  if (item.type === 'break') return null;
  const role = leadRoles[item.type];
  if (role && !item.owner) {
    const key = item.type === 'word' && !draft.roles[role] && draft.roles.Grammarian ? 'Grammarian' : role;
    return { key: 'role:' + key, label: key, name: draft.roles[key] };
  }
  if (item.type === 'topics' && !item.owner && draft.roles.Topicsmaster) {
    return { key: 'role:Topicsmaster', label: 'Topicsmaster', name: draft.roles.Topicsmaster };
  }
  return { key: 'owner:' + item.id, label: { speech: 'Speaker', debate: 'Debate moderator', topics: 'Topicsmaster' }[item.type] || labels[item.type], name: item.owner };
}

function timingOptions(schedule) {
  if (schedule.end === null || schedule.target === null || schedule.end <= schedule.target) return [];
  const flexible = draft.agenda.filter(item => item.included && ['topics', 'break'].includes(item.type));
  const options = [];
  for (const order of [flexible, [...flexible].reverse()]) {
    let remaining = schedule.end - schedule.target;
    const cuts = [];
    for (const item of order) {
      const minutes = Math.min(Math.ceil(remaining / 5) * 5, item.plannedMinutes - 5);
      if (minutes <= 0) continue;
      remaining = Math.max(0, remaining - minutes);
      cuts.push({ item, minutes });
    }
    if (cuts.length && !options.some(plan => plan.cuts.every(cut => cuts.some(other => other.item === cut.item && other.minutes === cut.minutes)))) {
      options.push({ cuts, remaining });
    }
  }
  return options;
}

function readiness(schedule) {
  const included = draft.agenda.filter(item => item.included);
  if (!included.length) return '<p class="muted">Add a segment or choose a starting point to build your agenda.</p>';
  const missing = new Map();
  const check = slot => { if (slot && !slot.name) missing.set(slot.key, slot.label); };
  check({ key: 'role:Toastmaster', label: 'Toastmaster', name: draft.roles.Toastmaster });
  if (included.some(item => ['speech', 'topics', 'debate', 'evaluations'].includes(item.type))) {
    check({ key: 'role:Timer', label: 'Timer', name: draft.roles.Timer });
  }
  const gaps = [];
  let speech = 0;
  for (const item of included) {
    const slot = leadSlot(item);
    if (item.type === 'speech') {
      speech++;
      if (!item.title?.trim() || !item.project?.trim() || !item.duration?.trim()) gaps.push(buttons('complete-item', 'Speech ' + speech + ' details', item.id));
      slot.label += ' ' + speech;
      check({ key: 'evaluator:' + item.id, label: 'Evaluator ' + speech, name: item.evaluator });
    }
    if (item.type === 'debate' && !item.title?.trim()) gaps.push(buttons('complete-item', 'Debate motion', item.id));
    check(slot);
  }
  const roles = [...missing].map(([key, label]) => buttons('assign-draft', label, key)).join('');
  const plans = timingOptions(schedule);
  const advice = plans.map(({ cuts, remaining }, index) => {
    const text = cuts.map(({ item, minutes }) => `${escape(item.title || labels[item.type])} from ${item.plannedMinutes} to ${item.plannedMinutes - minutes} min`).join(' and ');
    const change = `<div class="adjustment"><p>Shorten ${text}. ${remaining ? remaining + ' min still over target.' : 'This meets the target.'}</p>${buttons('apply-timing', 'Apply changes', index)}</div>`;
    return index ? `<details><summary>Show alternative</summary>${change}</details>` : change;
  }).join('');
  const late = schedule.end !== null && schedule.target !== null && schedule.end > schedule.target;
  const timing = schedule.end === null ? 'Check missing times' : schedule.target === null ? 'Set a target finish' : late ? (schedule.end - schedule.target) + ' min over target' : 'On time';
  return `<div class="readiness-head"><strong>Meeting readiness</strong><span class="tag${!late && schedule.end !== null && schedule.target !== null ? ' active-tag' : ''}">${timing}</span>
    ${roles ? `<span>Assign ${missing.size} open ${missing.size === 1 ? 'role' : 'roles'}</span>${roles}` : '<span class="tag active-tag">Key roles assigned</span>'}
    ${schedule.end === null ? buttons('agenda-fill-timing', 'Fill missing times') : schedule.target === null ? buttons('agenda-times', 'Set target') : ''}
    </div>${gaps.length ? `<div class="actions missing-details">Complete ${gaps.join('')}</div>` : ''}${advice}${late && !plans.length ? '<p>Adjust the minutes in the table. No break or Table Topics session can be shortened while keeping five minutes.</p>' : ''}`;
}

function agendaStatus() {
  return draftChanged ? 'Unsaved changes' : suggestedTiming ? 'Suggested times · Save to keep' : 'Saved';
}

function startAgenda(mode) {
  const previous = profile.meetings.filter(meeting => meeting.id !== meetingId && meeting.date <= draft.date && meeting.agenda.some(item => item.included) && !/no\s+meeting|^holiday$/i.test(meeting.event)).sort((a,b) => b.date.localeCompare(a.date));
  const ai = mode === 'ai';
  if (ai && streaming) { message('Wait for the current response or stop it first.'); return; }
  const reuse = mode === 'reuse';
  const body = ai ? `<label>Describe the meeting<textarea name="description" rows="5" required placeholder="Two prepared speeches, Table Topics and a 10-minute break. Start at 7:30 pm and finish by 9:30 pm."></textarea></label><p class="muted">Uses ${escape(chatModel || engines[engine])} for the selected meeting. Only the description and meeting times go to the model.</p>`
    : reuse ? select('Previous meeting', 'previousId', previous.map(m => [m.id, `#${m.number} · ${formatDate(m.date)} · ${m.theme}`]), previous[0]?.id) + '<p>Copy included segments, custom activity names and times. Leave out past speakers, notes and images.</p>'
    : select('Template', 'format', arrayOptions(['Regular meeting', 'Speech marathon', 'Debate meeting', 'Custom']), 'Regular meeting') + '<p>Choose Custom to start with an empty agenda.</p>';
  if (reuse && !previous.length) { message('There are no earlier meeting agendas to copy yet. Choose a template or create with AI.'); return; }
  const form = showDialog(ai ? 'Create with AI' : reuse ? 'Use a previous meeting' : 'Choose a template',
    body + '<p>This replaces the current agenda draft. The saved agenda stays unchanged until you save.</p><p role="status"></p>', ai ? 'Generate draft' : 'Use as draft', async fields => {
      const { plannedStart, targetEnd } = draft;
      if (ai && !fields.description.trim()) throw new Error('Describe the meeting first.');
      if (ai) form.querySelector('[role=status]').textContent = 'Creating your agenda…';
      const plan = await invoke(ai ? 'agenda:generate' : 'agenda:format', { ...fields, plannedStart, targetEnd, engine, model: chatModel, effort: chatEffort });
      if (!dialog.open || !dialog.contains(form)) return;
      Object.assign(draft, plan);
      activeItem = draft.agenda[0]?.id;
      expandedItem = null;
      draftChanged = true;
      render();
    });
  if (ai) dialog.addEventListener('close', () => {
    if (form.querySelector('[type=submit]').disabled) void invoke('chat:stop');
  }, { once: true });
}

function agendaPage() {
  const schedule = meetingSchedule(draft);
  const workbook = profile.google.meeting || profile.google.workbook || (profile.agendaWorkbook && draft.printSheet);
  const rows = draft.agenda.map((item, index) => {
    const id = escape(item.id);
    const lead = leadSlot(item);
    const speech = item.type === 'speech';
    const expanded = expandedItem === item.id;
    const type = labels[item.type];
    const detail = expanded ? `<tr class="segment-detail"><td colspan="6"><div class="item-panel" data-item="${id}">
      ${speech ? input('Pathways project', 'project', item.project) : ''}
      ${input(speech ? 'Speech time limit' : 'Duration note', 'duration', item.duration)}
      ${item.type === 'topics' ? `<label>Table Topics questions<textarea name="questions" rows="4" maxlength="10000" placeholder="One question per line">${escape(item.questions)}</textarea></label>` : ''}
      <label>Presenter cue<textarea name="notes" rows="2">${escape(item.notes)}</textarea></label>
      <div class="actions">${item.included ? buttons('practice-item', 'Rehearse', item.id, '', 'play') : ''}${iconButton('move-item', 'Move up', 'up', '-1')}${iconButton('move-item', 'Move down', 'down', '1')}${buttons('skip-item', item.included ? 'Skip segment' : 'Include segment')}${buttons('remove-item', 'Remove…', '', 'danger')}</div>
    </div></td></tr>` : '';
    return `<tr data-type="${item.type}" class="segment${expanded ? ' expanded' : ''}" data-item="${id}">
      <td class="agenda-slot" data-agenda-time="${id}">${item.included ? agendaTime(schedule.slots.get(item.id).start) : 'Skipped'}</td>
      <td class="activity-art">${item.included ? `<button type="button" class="practice-art" data-action="practice-item" data-value="${id}" title="Rehearse this segment" aria-label="Rehearse segment ${index+1}">${artwork(item.type)}</button>` : artwork(item.type)}</td>
      <td><input name="title" aria-label="Activity ${index+1}" placeholder="${escape(type)}" value="${escape(item.title)}">${speech ? '<small class="speech-note">' + speechNote(item, schedule.slots.get(item.id)) + '</small>' : ''}</td>
      <td>${lead ? assignmentControl('assign-draft', lead.key, lead.label, lead.name) : '—'}
        ${speech ? `<div class="evaluation">Evaluator ${assignmentControl('assign-draft', 'evaluator:' + item.id, 'Evaluator', item.evaluator)}</div>` : ''}</td>
      <td class="minutes"><input aria-label="Minutes for segment ${index+1}" type="number" min="1" max="999" step="1" name="plannedMinutes" value="${escape(item.plannedMinutes)}"> min</td>
      <td><button type="button" draggable="true" class="grip" title="Drag to reorder or open details" aria-label="Reorder segment ${index+1}" data-action="select-item" data-value="${id}">⠿</button><button type="button" class="icon-button" data-action="select-item" data-value="${id}" aria-expanded="${expanded}" title="Segment details" aria-label="Details for segment ${index+1}">${iconMarkup('chevron')}</button></td>
    </tr>${detail}`;
  }).join('');
  return `<div class="section-head agenda-start"><h2>Meeting agenda</h2><div class="actions">${buttons('start-agenda','Create with AI','ai','','sparkle')}${buttons('start-agenda','Use previous','reuse')}${buttons('start-agenda','Templates','template','', 'list')}</div></div>
    <section class="readiness" aria-live="polite">${readiness(schedule)}</section>
    <section class="agenda-board">
      <div class="agenda-tools"><button type="button" id="agenda-timing-summary" data-action="agenda-times" title="Set meeting times">${escape(scheduleSummary(schedule))}</button>
      <div class="actions">${buttons('add-item','Add speech','speech','','plus')}${buttons('segments','Add segment…')}</div></div>
      <div class="table-wrap"><table class="agenda-table"><colgroup><col class="time-col"><col class="art-col"><col><col class="person-col"><col class="min-col"><col class="move-col"></colgroup><thead><tr><th>Start</th><th></th><th>Activity</th><th>Assigned to</th><th>Minutes</th><th></th></tr></thead><tbody>${rows || '<tr><td colspan="6" class="empty">Add your first agenda item above.</td></tr>'}</tbody></table></div>
      <div class="agenda-footer"><div class="actions">${buttons('preview-agenda','Print preview…')}${workbook ? buttons('open-agenda-workbook','Workbook agenda','','','external') : ''}${buttons('agenda-fill-timing','Fill missing times')}</div>
      <div class="actions"><small id="agenda-status">${agendaStatus()}</small>${buttons('reset-agenda','Discard changes')}${buttons('save-meeting',profile.google.workbook ? 'Save & sync…' : 'Save agenda','','primary')}</div></div>
    </section>`;
}

function rolesPage() {
  const list = standing.map(role => ({ role, name: draft.roles[role], id: `role:${role}` }));
  let speechNumber = 0;
  for (const item of draft.agenda.filter(entry => entry.included)) {
    if (item.type === 'speech') {
      speechNumber += 1;
      list.push({ role: `Speaker ${speechNumber}`, name: item.owner, id: `owner:${item.id}` }, { role: `Evaluator ${speechNumber}`, name: item.evaluator, id: `evaluator:${item.id}` });
    }
    if (item.type === 'debate') list.push({ role: 'Debate moderator', name: item.owner, id: `owner:${item.id}` });
  }
  const actions = `<div class="actions">${draftChanged ? buttons('save-meeting', 'Save agenda and roles', '', 'primary') : ''}${buttons('meeting-role-guide', 'Prepare to host', 'Toastmaster')}${buttons('open-only', openOnly ? 'Show all roles' : 'Show open only')}</div>`;
  const rows = list.filter(entry => !openOnly || !entry.name).map(entry => {
    const guideName = entry.role.replace(/^Speaker \d+$/, 'Prepared Speaker').replace(/^Evaluator \d+$/, 'Speech Evaluator').replace(/^Debate moderator$/, 'Debate Moderator');
    return `<tr>
      <td>${buttons('meeting-role-guide', entry.role, guideName, 'role-guide-link')}</td>
      <td>${assignmentControl('assign', entry.id, entry.role, entry.name)}</td>
    </tr>`;
  }).join('');
  return `<div class="section-head"><div><h2>Meeting roles</h2><p>${list.filter(entry => !entry.name).length} open role slots${draftChanged ? ' · Unsaved changes' : ''}</p></div>${actions}</div><div class="table-wrap"><table><thead><tr><th scope="col">Role</th><th scope="col">Assigned to</th></tr></thead><tbody>${rows}</tbody></table></div>`;
}

function hostPreparation() {
  const meeting = draft;
  const scheduled = meeting && !/no\s+meeting|^holiday$/i.test(meeting.event);
  const items = scheduled ? meeting.agenda.filter(item => item.included) : [];
  const types = new Set(items.map(item => item.type));
  const people = meeting?.roles || {};
  const assignments = { welcome: people.Chairperson, word: people['Word & Quote Master']?.trim() || people.Grammarian,
    topics: people.Topicsmaster, evaluations: people['General Evaluator'], closing: people.Chairperson };
  const missing = [];
  if (items.length) {
    const needed = ['Toastmaster'];
    if (types.has('welcome') || types.has('closing')) needed.push('Chairperson');
    if (types.has('evaluations')) needed.push('General Evaluator');
    if (['speech', 'topics', 'debate', 'evaluations'].some(type => types.has(type))) needed.push('Timer');
    for (const role of needed) if (!people[role]?.trim()) missing.push(role);
    if (types.has('word') && !assignments.word?.trim()) missing.push('Word and quote lead');
  }
  const runOfShow = items.map((item, index) => {
    const title = item.title?.trim() || (item.type === 'welcome' && meeting.theme) || labels[item.type];
    const owner = item.owner?.trim() || assignments[item.type]?.trim();
    const duration = item.duration?.trim();
    if (item.type === 'topics' && !owner) missing.push('Topicsmaster');
    if (item.type === 'debate' && !owner) missing.push(`Debate moderator for item ${index + 1}`);
    if (item.type === 'speech') {
      const fields = [['speaker', owner], ['evaluator', item.evaluator], ['speech title', item.title], ['project', item.project], ['time limit', duration]];
      const gaps = fields.filter(([, value]) => !value?.trim()).map(([label]) => label);
      if (gaps.length) missing.push(`Item ${index + 1} · ${title}: ${gaps.join(', ')}`);
    }
    const details = item.type === 'speech'
      ? [`Speaker: ${owner || 'Open'}`, `Evaluator: ${item.evaluator?.trim() || 'Open'}`, `Project: ${item.project?.trim() || 'To confirm'}`]
      : [owner];
    return `<li><div class="host-step"><strong>${escape(title)}</strong>${duration ? `<span class="host-time">${escape(duration)}</span>` : ''}</div>
      ${details.filter(Boolean).length ? `<p class="muted">${escape(details.filter(Boolean).join(' · '))}</p>` : ''}
      <p>${escape(item.notes?.trim() || hostCues[item.type] || hostCues.custom)}</p></li>`;
  }).join('');
  const context = meeting
    ? [`Meeting #${meeting.number}`, formatDate(meeting.date), meeting.theme].filter(Boolean).join(' · ')
    : 'No meeting selected';
  const status = !scheduled ? 'Select a scheduled meeting in Meetings to see its run of show.'
    : !items.length ? 'This meeting has no included agenda items. Build the agenda to see its run of show.'
      : draftChanged ? 'Showing unsaved agenda changes. Save the agenda before rehearsing the slides.' : '';
  return `<section class="host-context" aria-label="Selected meeting">
    <div><h3>${escape(context)}</h3>${people.Toastmaster ? `<p>Host on the roster · ${escape(people.Toastmaster)}</p>` : ''}${status ? `<p>${escape(status)}</p>` : ''}</div>
    <div class="actions">${meeting ? buttons('guide-meeting', 'Open agenda', 'Agenda', 'primary') + buttons('guide-meeting', 'Review roles', 'Roles') + buttons('guide-meeting', 'Open slides', 'Slides') : buttons('nav', 'Open Meetings', 'Meetings', 'primary')}</div>
  </section>
  <div class="host-prep">
    <section class="panel"><h3>What needs attention</h3>
      ${items.length ? `<p>${missing.length ? 'Fill these gaps in Roles or Agenda, then confirm assignments directly with each person.' : 'The tracked roles and speech fields are filled. Confirm availability and details directly with each person.'}</p>
        ${missing.length ? `<ul>${missing.map(item => `<li>${escape(item)}</li>`).join('')}</ul>` : ''}`
        : '<p>Open a meeting with an agenda to check assignments and speech details.</p>'}
    </section>
    <section class="panel"><h3>Before you host</h3><ol>
      <li>Agree on the theme, start and finish times, and agenda with the Vice President Education. Share the order with role takers and agree on backups with the General Evaluator.</li>
      <li>Ask each speaker for their name pronunciation, introduction, speech title, project objective, time limit, and any tech needs. Check that each evaluator has the project form and has spoken with their speaker.</li>
      <li>Write your opening and handoffs. Rehearse the saved deck, check the clicker and Timer signals, and agree on what can be shortened if you run late.</li>
      <li>Before the start, check who has arrived, confirm changes with the Chairperson and Timer, and tell the Topicsmaster which guests have volunteered.</li>
    </ol></section>
  </div>
  ${runOfShow ? `<section class="host-run"><h3>Run of show</h3><p class="muted">Use the selected meeting’s order and recorded time limits. A presenter cue in the agenda replaces the suggested cue for that item.</p><ol>${runOfShow}</ol></section>` : ''}
  <section><h3>Sample handoffs</h3>
    <p><strong>Opening.</strong> “Thank you, [Chairperson]. Welcome, everyone. Our theme is [theme]. We’ll start with [first segment], and I’ll explain each part as we go.”</p>
    <p><strong>Introducing a speech.</strong> “[Speaker] is working on [project] and will focus on [objective]. They have [time]. Please welcome [speaker] with ‘[title].’”</p>
    <p><strong>Handing over for evaluations.</strong> “Please take a moment to finish your written feedback. [Name], our General Evaluator, will lead the next part.”</p>
  </section>
  <section><h3>If the plan changes</h3><p>If someone is absent, confirm the backup with the General Evaluator and tell the Timer and the people affected. If the meeting runs long, shorten an optional segment before cutting into an announced speech or evaluation.</p></section>
  <section class="host-follow-up"><h3>After the meeting</h3><p>Ask the General Evaluator for one improvement to your hosting and pass any follow-up items to the Vice President Education.</p>
    ${buttons('host-script', 'Open Toastmasters script and log…', '', '', 'external')}</section>`;
}

function roleMeetingContext(name) {
  if (!draft || /no\s+meeting|^holiday$/i.test(draft.event)) return '';
  const types = roleGuideSegments[name];
  const items = draft.agenda.filter(item => item.included && types.includes(item.type));
  const schedule = meetingSchedule(draft);
  const assignee = draft.roles[name];
  const meetingLabel = [`Meeting #${draft.number}`, formatDate(draft.date), draft.theme].filter(Boolean).join(' · ');
  const rows = items.map(item => {
    const title = item.title || labels[item.type];
    const details = [agendaSlot(schedule.slots.get(item.id))];
    if (item.type === 'speech') details.push(`Speaker: ${item.owner || 'Open'}`, `Evaluator: ${item.evaluator || 'Open'}`, item.duration);
    if (item.type === 'topics') {
      const count = (item.questions || '').split(/\r?\n/).filter(line => line.trim()).length;
      details.push(item.owner || draft.roles.Topicsmaster, `${count} ${count === 1 ? 'question' : 'questions'} entered`);
    }
    if (item.type === 'debate' || item.type === 'custom') details.push(item.owner);
    if (item.type === 'word') details.push(draft.word);
    const shortcut = name === 'Topicsmaster' ? 'Prepare questions' : name === 'Debate Moderator' ? 'Open debate' : '';
    return `<li><strong>${escape(title)}</strong><p class="muted">${escape(details.filter(Boolean).join(' · '))}</p>
      ${shortcut ? buttons('guide-segment', shortcut, item.id) : ''}</li>`;
  }).join('');
  return `<section class="guide-meeting-context">
    <div class="section-head"><div><h3>${escape(meetingLabel)}</h3>${assignee ? `<p>Assigned to ${escape(assignee)}</p>` : ''}</div>
      <div class="actions">${buttons('guide-meeting', 'Open agenda', 'Agenda')}${name === 'Topicsmaster' ? buttons('guide-meeting', 'Open slides', 'Slides') : ''}</div>
    </div>
    ${rows ? `<ul>${rows}</ul>` : '<p>No related segments are scheduled for this meeting.</p>'}
  </section>`;
}

function guideResults() {
  const terms = guideQuery.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const groups = roleGuide.map(([group, roles]) => [group, roles.filter(role => {
    const searchable = [group, ...role.flat(), role[0] === 'Toastmaster' ? 'host of the day run of show speaker introductions' : ''].join(' ').toLowerCase();
    return terms.every(term => searchable.includes(term));
  })]);
  const role = groups.flatMap(([, roles]) => roles).find(([name]) => name === guideRole)
    || groups.find(([, roles]) => roles.length)?.[1][0];
  if (!role) return { choices: '', detail: '<h2>No matching roles</h2><p class="role-summary muted">Try a role name or a duty such as timing.</p>' };
  const [name, summary, preparation, duties, handoff] = role;
  const group = groups.find(([, roles]) => roles.includes(role))[0];
  const choices = groups.filter(([, roles]) => roles.length).map(([label, roles]) => `<optgroup label="${escape(label)}">
    ${options(roles.map(([roleName]) => [roleName, roleName]), name)}
  </optgroup>`).join('');
  return { choices, detail: `<div class="eyebrow">${escape(group)}</div>
    <h2 id="role-title" tabindex="-1">${escape(name === 'Toastmaster' ? 'Toastmaster of the Day' : name)}</h2>
    <p class="role-summary">${escape(summary)}</p>
    ${name === 'Toastmaster' ? hostPreparation() : `${roleMeetingContext(name)}
    <section><h3>Before the meeting</h3><ul>${preparation.map(step => `<li>${escape(step)}</li>`).join('')}</ul></section>
    <section><h3>During the meeting</h3><ol>${duties.map(step => `<li>${escape(step)}</li>`).join('')}</ol></section>
    <section><h3>${name === 'Prepared Speaker' || name === 'Table Topics Speaker' ? 'How to finish' : 'Example wording'}</h3><p>${escape(handoff)}</p></section>`}` };
}

function roleGuidePage() {
  const { choices, detail } = guideResults();
  const back = guideFromMeeting ? buttons('nav', 'Back to meeting roles', 'Meetings') : '';
  return `${header('Meeting preparation', 'Role Guide', 'Find your role and see what to prepare for the meeting.', back)}
    <div class="role-guide">
      <div class="role-picker">
        <label>Find a role
          <input id="role-search" type="search" placeholder="Search by role or duty" value="${escape(guideQuery)}">
        </label>
        <label>Meeting role
          <select id="role-select"${choices ? '' : ' disabled'}>${choices || '<option>No matching roles</option>'}</select>
        </label>
      </div>
      <article id="role-detail" class="role-detail" aria-live="polite">${detail}</article>
    </div>`;
}

function updateGuide() {
  const { choices, detail } = guideResults();
  const picker = document.querySelector('#role-select');
  picker.innerHTML = choices || '<option>No matching roles</option>';
  picker.disabled = !choices;
  document.querySelector('#role-detail').innerHTML = detail;
}

const preparation = {
  theme: { icon: 'welcome', title: 'Meeting theme', role: 'Toastmaster of the Day', hint: 'What idea should members take home? Give them a question they can answer from experience.', example: 'A small risk that changed my direction. Use a warm, conversational tone.' },
  speech: { icon: 'speech', title: 'Prepared speech', role: 'Speaker', hint: 'Choose one message. Describe a real moment, what changed, and what you want the audience to do.', example: 'My first day in a new city. I want listeners to introduce themselves to a stranger.' },
  topics: { icon: 'topics', title: 'Table Topics', role: 'Topicsmaster', hint: 'Start with an easy personal story. Move to questions that invite different points of view.', example: 'Mix lighthearted prompts with a few thoughtful choices. Include first-time guests.' },
};

function preparePage() {
  return `<section class="prep-list">${Object.entries(preparation).map(([kind, task]) => `
    <article class="panel">${artwork(task.icon)}<div><div class="eyebrow">${task.role}</div><h2>${task.title}</h2><p>${task.hint}</p></div>
    ${buttons('prepare', 'Prepare', kind, 'primary', 'next')}</article>`).join('')}</section>`;
}

function prepareTask(kind, selectedId) {
  const task = preparation[kind];
  const speech = kind === 'speech';
  const theme = kind === 'theme';
  const type = theme ? 'welcome' : 'topics';
  const choices = speech ? profile.scripts : draft.agenda.filter(item => item.type === type);
  const source = choices.find(item => item.id === selectedId) || (!speech && (choices.find(item => item.included) || choices[0]));
  const editor = document.querySelector('#speech-form');
  const target = speech && editor ? scriptId : source?.id;
  const current = speech && editor ? Object.fromEntries(new FormData(editor)) : (speech && speechDrafts.get(target)) || source || {};
  const pick = !editor && (speech ? choices.length : choices.length > 1) ? select(speech ? 'Speech' : 'Agenda segment', 'source',
    [...(speech ? [['', 'New speech']] : []), ...choices.map(item => [item.id, speech ? item.title : `#${draft.agenda.indexOf(item) + 1} · ${item.title || labels[type]}${item.included ? '' : ' (skipped)'}`])], target || '') : '';
  const area = (label, name, value, rows) => `<label>${label}<textarea rows="${rows}" name="${name}">${escape(value)}</textarea></label>`;
  const brief = speech ? input('Pathways project', 'project', current.project) + input('Target time', 'duration', current.duration || '5–7 min')
    : theme ? '' : `<label>Questions to generate<input name="count" type="number" min="1" max="20" value="${Math.min(20, current.questions?.split('\n').filter(Boolean).length || 6)}"></label>`;
  const fields = speech ? input('Speech title', 'title', current.title) + area('Script', 'text', current.text, 10)
    : theme ? input('Meeting theme', 'theme', draft.theme) + input('Theme question', 'question', draft.question) + area('Host notes · opening, transitions and closing', 'notes', current.notes, 6)
    : area('Questions · one per line, up to 240 characters each', 'questions', current.questions, 7) + area('Introduction and handoff', 'notes', current.notes, 3);
  const destination = speech ? 'Save to My speeches on this computer. The script stays off the slides.'
    : [!source ? `This adds a ${labels[type]} segment.` : !source.included ? `This includes the skipped ${labels[type]} segment.` : '',
      draftChanged ? 'Saving includes pending agenda edits.' : '', profile.google.meeting ? 'This updates the connected Google Sheet.' : 'Save to this meeting and update its slides.'].join(' ');
  const form = showDialog(task.title, `<div class="prep-intro">${artwork(task.icon)}<div><strong>${task.role}</strong><p>${task.hint}</p></div></div>
    ${pick}<div class="prep-brief">${brief}</div>
    <label>Ideas for AI · optional<textarea name="ideas" rows="2" placeholder="${task.example}"></textarea></label>
    <div class="actions"><button type="button" class="has-icon" id="draft-prep">${iconMarkup('sparkle')}Draft with AI</button><small>Send these fields${kind === 'topics' ? ' and the meeting theme' : ''} to ${escape(chatModel || engines[engine])}</small></div>
    <p role="status"></p><div class="prep-fields">${fields}</div><p class="muted">${escape(destination)}</p>`,
    speech ? 'Save speech' : profile.google.meeting ? 'Update shared sheet' : 'Save to meeting', async data => {
      if (speech) {
        if (!data.text.trim()) throw new Error('Enter a speech script.');
        const saved = await invoke('script:save', { id: target, title: data.title, text: data.text, project: data.project, duration: data.duration, status: current.status });
        profile.scripts = [saved, ...profile.scripts.filter(item => item.id !== saved.id)];
        speechDrafts.delete(target);
        scriptId = saved.id;
        switchView('My speeches');
        message('Speech saved to My speeches.');
        return;
      }
      if (theme && !data.theme.trim()) throw new Error('Enter a meeting theme.');
      if (!theme && !data.questions.trim()) throw new Error('Enter at least one question.');
      if (profile.google.meeting && !window.confirm('Save these changes and the current agenda to the shared meeting sheet?')) throw new Error('No changes saved.');
      const next = structuredClone(draft);
      let item = next.agenda.find(entry => entry.id === target);
      if (!item) {
        item = await invoke('agenda:item', type);
        const end = next.agenda.findIndex(entry => ['evaluations','awards','closing'].includes(entry.type));
        next.agenda.splice(theme ? 0 : end < 0 ? next.agenda.length : end, 0, item);
      }
      item.included = true;
      item.notes = data.notes.trim();
      if (theme) {
        next.theme = data.theme.trim();
        next.question = data.question.trim();
        if (item.title === draft.theme) item.title = '';
      } else item.questions = data.questions.trim();
      await saveMeeting(next);
      message(task.title + ' saved. Slides updated.');
    });
  let modified = false;
  form.addEventListener('input', event => { if (event.target.name !== 'source') modified = true; });
  form.elements.source?.addEventListener('change', () => {
    if (modified && !window.confirm('Discard your changes and switch to another draft?')) {
      form.elements.source.value = target || '';
      return;
    }
    prepareTask(kind, form.elements.source.value);
  });
  const generate = form.querySelector('#draft-prep');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  generate.addEventListener('click', async () => {
    if (streaming) { status.textContent = 'Wait for the current response or stop it first.'; return; }
    if (!form.reportValidity()) return;
    if (engine === 'codex' && !await checkAccount()) {
      status.innerHTML = 'Connect ChatGPT before drafting. ' + buttons('account-settings', 'Open Settings');
      return;
    }
    const brief = Object.fromEntries(new FormData(form));
    delete brief.source;
    if (kind === 'topics') brief.theme = draft.theme;
    if (speech && !brief.ideas.trim() && !brief.text.trim() && !brief.title.trim()) { status.textContent = 'Add a topic or personal story first.'; return; }
    generate.disabled = submit.disabled = true;
    status.textContent = 'Drafting… Close this dialog to stop.';
    const controls = form.querySelectorAll('.dialog-body input, .dialog-body textarea, .dialog-body select');
    controls.forEach(control => control.disabled = true);
    try {
      const result = await invoke('prepare:generate', { kind, brief, engine, model: chatModel, effort: chatEffort });
      if (!dialog.contains(form) || !dialog.open) return;
      modified = true;
      const original = {};
      for (const [key, value] of Object.entries(result)) {
        original[key] = form.elements[key].value;
        form.elements[key].value = value;
      }
      status.textContent = 'Review and edit before saving. ';
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.textContent = 'Undo draft';
      undo.onclick = () => {
        for (const [key, value] of Object.entries(original)) form.elements[key].value = value;
        status.textContent = 'Previous text restored.';
      };
      status.append(undo);
      status.scrollIntoView({ block: 'nearest' });
    } catch (error) { status.textContent = errorText(error); }
    finally {
      controls.forEach(control => control.disabled = false);
      generate.disabled = submit.disabled = false;
    }
  });
  dialog.addEventListener('close', () => {
    if (generate.disabled) void invoke('chat:stop');
  }, { once: true });
}

function detailsPage(item) {
  return `<div class="panel"><h2>Meeting details</h2><dl class="details">${[['Date', formatDate(item.date)], ['Theme', item.theme], ['Theme question', item.question], ['Word of the day', item.word], ['Quote of the day', item.quote], ['Special event', item.event]].map(([label, value]) => `<dt>${label}</dt><dd>${escape(value || '—')}</dd>`).join('')}</dl></div>`;
}

function presenterPage(presentation) {
  const { deck: current, index, blank } = presentation;
  const slide = current?.slides[index];
  return `${header('Meeting #' + current.number, rehearsal ? 'Rehearsal' : 'Presenter view', rehearsal ? 'Preview the audience slide and rehearse each handoff.' : 'Audience display is live.', buttons('end-show', rehearsal ? 'End rehearsal' : 'End show…'))}<div class="presenter-grid"><div>${slideMarkup(slide, current.number, blank)}</div><aside class="panel cue">${rehearsal ? `<div class="eyebrow">Practice timer</div><strong id="elapsed" role="timer"></strong><small id="signal" role="status"></small><div class="actions">${buttons('toggle-clock', rehearsal.started != null ? 'Pause' : rehearsal.elapsed ? 'Resume' : 'Start', '', 'primary')}${buttons('reset-clock', 'Reset')}</div><hr>` : ''}<div class="eyebrow">Private presenter cue</div><h2>${escape(slide?.name)}</h2><p>${escape(slide?.cue)}</p><hr><div class="eyebrow">Up next</div><p>${escape(current.slides[index + 1]?.title || 'End of meeting')}</p></aside></div><div class="preview-actions"><select id="jump-slide" aria-label="Go to slide">${options(current.slides.map((item, index) => [index, `${index + 1} · ${item.title}`]), index)}</select><div class="actions">${buttons('show-blank', blank ? 'Resume screen' : 'Blank screen')}${buttons('show-prev', 'Previous', '', '', 'previous')}${buttons('show-next', 'Next', '', 'primary', 'next')}</div></div>`;
}

function membersPage() {
  const roster = profile.roster.filter(member => member.name.toLowerCase().includes(filter.toLowerCase()) && (!memberStatus || member.status === memberStatus) && (!memberType || member.type === memberType)).sort((a, b) => a.name.localeCompare(b.name));
  return `${header('Club directory', 'Members', profile.google.roster ? `Roster · ${profile.google.roster.name}` : 'Roster stored on this desktop.', buttons('add-member', 'Add member', '', 'primary', 'plus'))}<div class="filters"><input id="filter" aria-label="Search members" placeholder="Search members…" value="${escape(filter)}"><select id="member-status" aria-label="Member status">${options([['', 'All statuses'], ...arrayOptions(['Active', 'Inactive'])], memberStatus)}</select><select id="member-type" aria-label="Membership type">${options([['', 'All membership types'], ...arrayOptions(['Paid member', 'Guest', 'Honorary member'])], memberType)}</select></div><div class="table-wrap"><table><thead><tr><th>Name</th><th>Membership</th><th>Status</th><th>Actions</th></tr></thead><tbody>${roster.map(member => `<tr><td><span class="avatar" aria-hidden="true">${escape(member.name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join(''))}</span><strong>${escape(member.name)}</strong></td><td>${escape(member.type)}</td><td><span class="tag${member.status === 'Active' ? ' active-tag' : ''}">${escape(member.status)}</span></td><td><div class="actions">${buttons('edit-member', 'Edit', member.id)}${buttons('history', 'Role history', member.id)}${buttons('toggle-member', member.status === 'Active' ? 'Mark inactive' : 'Reactivate', member.id)}</div></td></tr>`).join('') || '<tr><td colspan="4">No matching members.</td></tr>'}</tbody></table></div>`;
}

function speechesPage() {
  const script = speechDrafts.get(scriptId) || profile.scripts.find(entry => entry.id === scriptId);
  const list = profile.scripts.filter(entry => entry.title.toLowerCase().includes(filter.toLowerCase()));
  return `${header('Personal workspace', 'My speeches', 'Draft and revisit scripts in your desktop profile.', buttons('prepare', 'Prepare speech', 'speech', '', 'sparkle') + buttons('new-script', 'New script', '', 'primary', 'plus'))}<div class="split"><div class="list-panel"><div class="list-filter"><input id="filter" aria-label="Search speeches" placeholder="Search speeches…" value="${escape(filter)}"></div>${speechDrafts.has(undefined) ? buttons('script', 'Unsaved new speech', '', 'row-button') : ''}${list.map(entry => `<button class="row-button${entry.id === scriptId ? ' current' : ''}" data-action="script" data-value="${escape(entry.id)}"><span><strong>${escape(entry.title)}</strong><small>${speechDrafts.has(entry.id) ? 'Unsaved edits' : escape(entry.status)}</small></span></button>`).join('') || '<div class="empty">No saved speeches.</div>'}</div><form id="speech-form" class="panel item-panel"><h2>${escape(script?.title || 'New script')}</h2><small id="speech-status" role="status">${speechDrafts.has(scriptId) ? 'Unsaved edits · Save before closing the app' : ''}</small>${input('Title', 'title', script?.title)}${input('Pathways project', 'project', script?.project)}${input('Target time', 'duration', script?.duration)}${select('Status', 'status', arrayOptions(['Draft', 'Delivered']), script?.status || 'Draft')}<label>Script<textarea name="text" aria-label="Script" rows="10" placeholder="Start writing your speech…">${escape(script?.text)}</textarea></label><div class="actions">${scriptId ? buttons('script-chat', 'Ask Assistant', script.id) : ''}<button class="primary" type="submit">Save script</button></div></form></div>`;
}

function modelMenu() {
  const codexChoices = [['', 'Codex default'], ...codexModels.map(entry => [entry.model, entry.displayName || entry.model])];
  const providers = [['codex', codexChoices], ['claude', claudeModels]];
  return providers.map(([provider, choices]) => `<div class="model-group">
    <h3>${engines[provider]}</h3>
    ${choices.map(([id, label]) => {
      const current = provider === engine && id === (chatModel || (engine === 'claude' ? 'default' : ''));
      return `<button type="button" data-action="choose-model" data-value="${escape(`${provider}:${id}`)}" aria-pressed="${current}">
        <span>${escape(label)}</span>${current ? iconMarkup('check') : ''}
      </button>`;
    }).join('')}
    ${provider === 'codex' && catalogStatus ? `<p class="model-status" role="status">${escape(catalogStatus)}</p>` : ''}
  </div>`).join('');
}

function modelSettings() {
  const entry = engine === 'codex' ? codexModels.find(item => item.model === chatModel) : null;
  const label = entry?.displayName || (engine === 'claude' ? claudeModels.find(([id]) => id === chatModel)?.[1] || 'Claude default' : chatModel || 'Codex default');
  const levels = (entry?.supportedReasoningEfforts || []).map(item => item.reasoningEffort);
  const effort = chatEffort || entry?.defaultReasoningEffort || levels[0];
  return { label, levels, effort, title: effortNames[effort] || effort || '' };
}

function modelPicker() {
  const { label, title } = modelSettings();
  return `<div class="model-controls">
    <button id="model-trigger" type="button" popovertarget="model-menu" title="Model and reasoning effort"${streaming ? ' disabled' : ''}>${escape(label)} <span>${escape(title)}</span></button>
    <div id="model-menu" popover aria-label="Model and reasoning effort"></div>
  </div>`;
}

function showModelPanel(list = false) {
  const menu = document.querySelector('#model-menu');
  const { label, levels, effort, title } = modelSettings();
  if (list) {
    menu.innerHTML = `<div class="model-list">${buttons('model-panel', 'Models', '', '', 'previous')}${modelMenu()}</div>`;
    return;
  }
  const index = levels.indexOf(effort);
  menu.innerHTML = `<div class="model-heading">
    ${levels.length > 1 ? iconButton('model-fast', 'Use lowest reasoning effort', 'bolt') : '<span></span>'}
    <div><strong>${escape(title || 'Model')}</strong>
    <button type="button" data-action="model-list" aria-label="Choose model, ${escape(label)}">${escape(label)}${iconMarkup('next')}</button></div>
    ${iconButton('model-reset', 'Reset to GPT-6.3 Astra · Low', 'reset')}
  </div>
  ${levels.length > 1 ? `<div class="effort-track">
    <div class="effort-dots" aria-hidden="true">${levels.map(() => '<i></i>').join('')}</div>
    <input id="model-effort" type="range" min="0" max="${levels.length - 1}" value="${Math.max(0, index)}" aria-label="Reasoning effort" aria-valuetext="${escape(title)}">
  </div>` : ''}`;
  updateEffortTrack(menu.querySelector('#model-effort'));
}

function updateEffortTrack(slider) {
  if (!slider) return;
  const progress = slider.valueAsNumber / Number(slider.max);
  slider.parentElement.style.setProperty('--fill', `calc(${progress * 100}% + ${14 - progress * 28}px)`);
}

async function loadModelCatalog() {
  if (catalogLoaded || catalogStatus === 'Loading Codex models…') return;
  catalogStatus = 'Loading Codex models…';
  if (document.querySelector('.model-list')) showModelPanel(true);
  try {
    codexModels = await invoke('chat:models');
    catalogLoaded = true;
    catalogStatus = codexModels.length ? '' : 'Codex returned no models.';
  } catch {
    catalogStatus = 'Model list unavailable. Check Codex in Settings.';
  }
  const menu = document.querySelector('#model-menu');
  if (menu) {
    const { label, title } = modelSettings();
    document.querySelector('#model-trigger').innerHTML = `${escape(label)} <span>${escape(title)}</span>`;
    if (menu.matches(':popover-open')) showModelPanel(!!menu.querySelector('.model-list'));
  }
}

function screenContext() {
  const speech = document.querySelector('#speech-form');
  const index = rehearsal?.index ?? showing?.index ?? slideIndex;
  const selected = (rehearsal?.deck || showing?.deck || deck)?.slides[index];
  const main = root.querySelector('main');
  const context = { view, text: main.innerText.slice(0, 16000) };
  const right = main.getBoundingClientRect().right;
  context.visible = [...main.querySelectorAll('h1,h2,h3,tr,.row-button,.resource')].filter(element => {
    const rect = element.getBoundingClientRect();
    return rect.bottom > 68 && rect.top < innerHeight && rect.left < right && rect.right > 0;
  }).map(element => element.innerText).join('\n').slice(0, 4000);
  if (view === 'Meetings' || view === 'Role Guide') {
    Object.assign(context, { meetingId, unsaved: draftChanged, tab: view === 'Role Guide' ? guideRole : tab });
    if (draftChanged) context.draft = draft;
    if (view === 'Meetings' && tab === 'Agenda') context.item = editItem();
    if (view === 'Meetings' && (tab === 'Slides' || rehearsal || showing) && selected) {
      context.slide = { index: index + 1, id: selected.id, title: selected.title, lines: selected.lines, cue: selected.cue, blank: rehearsal?.blank ?? showing?.blank };
    }
  }
  if (speech) context.speech = { id: scriptId, ...Object.fromEntries(new FormData(speech)) };
  if (view === 'Members') Object.assign(context, { filter, memberType, memberStatus });
  if (view === 'Pathways') Object.assign(context, { activePath, project });
  return context;
}

async function showChanges(changes, context) {
  if (!changes.length) return;
  const speech = document.querySelector('#speech-form');
  const current = speech && { id: scriptId, ...Object.fromEntries(new FormData(speech)) };
  profile = await invoke('profile');
  if (changes.some(change => change.meetingId && change.meetingId === meetingId) && !draftChanged) {
    draft = structuredClone(currentMeeting());
    if (!editItem()) activeItem = draft.agenda[0]?.id;
    await refreshDeck();
  }
  const changedScript = changes.findLast(change => change.scriptId);
  if (speech && (!changedScript || JSON.stringify(current) !== JSON.stringify(context.speech))) {
    message('Club changes saved. Your open speech draft is unchanged.');
    return;
  }
  if (speech) {
    if (changedScript.scriptId === scriptId) speechDrafts.delete(scriptId);
    scriptId = changedScript.scriptId;
  }
  const created = changes.findLast(change => change.created);
  if (created && view === 'Meetings' && !draftChanged && !showing && !rehearsal) await chooseMeeting(created.meetingId);
  else render();
  message('Club changes saved.');
}

function replyMarkup(text) {
  return escape(text).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((https:\/\/[^\s)]+)\)/g, '<button type="button" class="source-link" data-action="source" data-value="$2" title="$2">$1</button>');
}

function assistantWorkspace() {
  const chat = profile.chats.find(entry => entry.id === activeChat);
  const context = [
    attachMeeting ? contextChip('attach-meeting', `Meeting #${currentMeeting()?.number || ''}`) : buttons('attach-meeting', 'Attach meeting'),
    attachScript ? contextChip('detach-script', 'Speech script') : '',
    attachPathways ? contextChip('detach-pathways', 'Pathways findings') : buttons('pathways-link', 'Open My Pathways'),
    buttons('allow-pathways', allowPathways ? `Pathways lookup on · ${pathwayBrowser}` : 'Allow Pathways lookup', '', allowPathways ? 'chip' : ''),
  ].join('');
  const prompts = {
    Meetings: ['Which roles are still open?', 'Check the agenda timing.'],
    'Role Guide': ['Help me prepare for this role.', 'Find the official role guide online.'],
    Members: ['Summarize the active roster.', 'Who is eligible to be Timer?'],
    'My speeches': ['Give feedback on this speech.', 'Suggest three opening lines.'],
    Pathways: ['Explain my next steps.', 'Find official Pathways resources.'],
    Settings: ['Explain how to connect the meeting sheet.', 'How do I switch models?'],
  };
  const welcome = `<div class="assistant-intro"><img src="clubhouse.png" alt=""><div class="suggestions">${view === 'Meetings' && draft && !showing && !rehearsal ? '<strong>What would you like to prepare?</strong>' : ''}${view === 'Meetings' && draft && !showing && !rehearsal ? Object.entries(preparation).map(([kind, task]) => buttons('prepare', task.title, kind)).join('') : prompts[view].map(text => buttons('prompt', text, text)).join('')}</div></div>`;
  const transcript = (chat?.messages || []).map((entry, index) => {
    const speaker = { user: 'You', error: 'Connection issue', assistant: engines[chat.engine] }[entry.role];
    const review = entry.role === 'assistant' && view === 'Meetings' && currentMeeting() ? buttons('review-draft', 'Review for slide…', index) : '';
    return `<article class="message ${entry.role}"><strong>${speaker}</strong><p>${entry.role === 'assistant' ? replyMarkup(entry.text) : escape(entry.text)}</p>${review}</article>`;
  }).join('');
  const reply = streaming && streaming.id === chat?.id ? `
    <article class="message assistant"><strong>${engines[chat.engine]}</strong>
      <p id="streamed-text">${escape(streaming.text || 'Waiting for reply…')}</p>
    </article>` : '';
  return `<section class="chat">
      ${profile.chats.length ? `<select id="conversation" aria-label="Conversation"><option value="" disabled${!activeChat ? ' selected' : ''}>Recent conversations</option>${options(profile.chats.map(entry => [entry.id, entry.title]), activeChat)}</select>` : ''}
      <div class="messages" aria-live="polite">${transcript || reply ? transcript + reply : welcome}</div>
      <details class="chat-context"${attachMeeting || attachScript || attachPathways || allowPathways ? ' open' : ''}>
        <summary>Sharing ${escape(view)}${view === 'Meetings' ? ' / ' + escape(tab) : ''} with the model</summary>
        <div class="actions">${context}</div>
      </details>
      <form id="chat-form">
        <button type="button" id="account-link" data-action="account-settings"${engine !== 'codex' || ['connected','api','checking'].includes(accountState) ? ' hidden' : ''}>Connect ChatGPT in Settings</button>
        ${kakao.length ? buttons('clear-rooms', 'Remove · ' + kakao.length + (kakao.length === 1 ? ' chat' : ' chats')) : ''}
        <textarea name="message" aria-label="Message" placeholder="Ask about this meeting…" rows="2">${escape(sendText)}</textarea>
        <div class="composer-controls">${engine === 'codex' && !streaming ? buttons('read-rooms','KakaoTalk') : ''}${modelPicker()}${streaming ? buttons('stop-chat', 'Stop') : '<button type="submit" class="primary">Send</button>'}</div>
      </form>
    </section>`;
}

function pathwaysPage() {
  return `${header('Member learning', 'My Pathways', 'Read your Base Camp progress and find project resources in your browser.')}<div class="filters"><select id="pathways-browser" aria-label="Pathways browser">${options(arrayOptions(['Chrome', 'Edge']), pathwayBrowser)}</select>${buttons('tmi-open', 'Open TMI / Sign in…', '', '', 'external')}${buttons('tmi-list', 'Load paths', '', 'primary')}</div><p class="status-line" aria-live="polite">${escape(working || pathStatus)}</p><div class="split"><div class="list-panel">${pathways.map(entry => `<button type="button" class="row-button${entry.name === activePath ? ' current' : ''}" data-action="tmi-path" data-value="${escape(entry.name)}"><span><strong>${escape(entry.name)}</strong><small>${escape(entry.status)}</small></span></button>`).join('') || '<div class="empty">No paths loaded.</div>'}</div><div class="panel item-panel"><h2>${escape(activePath || 'Path details')}</h2>${activePath ? `<div class="actions">${buttons('tmi-progress', 'Read progress')}${progress.length || resources.length ? buttons('attach-findings', 'Attach findings to Assistant') : ''}</div><ul class="progress-list">${progress.map(entry => `<li>${escape(entry)}</li>`).join('')}</ul><div class="filters"><input id="project-name" aria-label="Exact project title" value="${escape(project)}" placeholder="Exact project title…">${buttons('tmi-resources', 'Find project resources', '', 'primary')}</div>${resources.map(entry => `<div class="resource"><strong>${escape(entry.title)}</strong><div class="actions">${buttons('tmi-resource', 'Open in browser', entry.url, '', 'external')}${buttons('tmi-save', 'Save PDF…', entry.url)}</div></div>`).join('')}` : '<p class="muted">Choose a path to read its progress or look up a project.</p>'}</div></div>`;
}

let accountState = 'checking';
let suspendedPreparation = false;
let kakao = [];
const accountLabels = {
  checking: 'Checking Codex…', connected: 'Connected through Codex', api: 'Codex is using an API key.',
  missing: 'Install Codex CLI, restart the app and check again.',
  disconnected: 'Connect ChatGPT to use the assistant. You can still plan meetings offline.',
  pending: 'Finish signing in through your browser. Return here when you finish.',
};

async function checkAccount(login = false) {
  if (accountState === 'pending') return false;
  if (login) { accountState = 'pending'; render(); }
  accountState = await invoke(login ? 'account:login' : 'account:status');
  if (login) { catalogLoaded = false; catalogStatus = ''; }
  if (suspendedPreparation && ['connected', 'api'].includes(accountState)) {
    suspendedPreparation = false;
    dialog.showModal();
    dialog.querySelector('[role=status]').textContent = 'Connected. Continue drafting.';
  }
  if (view === 'Settings' && !dialog.open) render();
  else if (engine === 'codex' && dock.querySelector('#account-link')) dock.querySelector('#account-link').hidden = ['connected', 'api'].includes(accountState);
  return ['connected', 'api'].includes(accountState);
}

function accountSettings() {
  if (showing || rehearsal) return message('End the presentation to open Settings.', true);
  if (!wideWindow.matches) chatOpen = false;
  switchView('Settings');
  root.querySelector('[data-action="connect-account"]')?.focus();
}

async function reviewRooms() {
  if (engine !== 'codex') return message('Select a Codex model to read KakaoTalk.', true);
  if (!['connected', 'api'].includes(accountState) && !await checkAccount()) return accountSettings();
  const chosen = new Map(kakao.map(entry => [entry.name, entry]));
  const rows = profile.kakaoRooms.map(name => `<label class="room-option">
    <input type="checkbox" value="${escape(name)}"${!chosen.size || chosen.has(name) ? ' checked' : ''}>
    <strong>${escape(name)}</strong><small></small></label>`).join('');
  const form = showDialog('Read KakaoTalk', `<p>Open each chat in a separate window and scroll to the messages you want to share.</p>
    <div class="room-options">${rows || 'Ask the assistant to add a KakaoTalk room.'}</div>
    <div class="actions"><button type="button" id="preview-rooms">Preview selected</button>${buttons('configure-rooms','Configure with assistant')}</div>
    <small>Computer Use or Windows captures each selected window. Check the images before sending. Codex may keep them in the conversation. This does not post to KakaoTalk.</small>
    <p role="status"></p><div id="room-previews"></div>`, 'Attach to next message', () => {
      kakao = inputs.filter(input => input.checked).map(input => chosen.get(input.value));
      if (!sendText.trim()) sendText = 'Summarize the visible meeting updates, roles and open questions.';
      renderChat();
    });
  const inputs = [...form.querySelectorAll('.room-option input')];
  const preview = form.querySelector('#preview-rooms');
  const submit = form.querySelector('[type=submit]');
  const status = form.querySelector('[role=status]');
  const previews = form.querySelector('#room-previews');
  let busy = false;
  function update() {
    const selected = inputs.filter(input => input.checked);
    const ready = selected.filter(input => chosen.has(input.value));
    status.textContent = `${selected.length} selected · ${ready.length} ready`;
    preview.disabled = busy || !selected.length;
    preview.textContent = busy ? 'Reading…' : ready.length ? 'Refresh previews' : 'Preview selected';
    submit.disabled = busy || !ready.length || ready.length !== selected.length;
    submit.textContent = ready.length ? `Attach ${ready.length} ${ready.length === 1 ? 'chat' : 'chats'}` : 'Attach to next message';
    previews.innerHTML = ready.map(input => {
      const { name, url, source } = chosen.get(input.value);
      return `<figure><figcaption>${escape(name)} · ${escape(source)}</figcaption><img alt="${escape(name)}" src="${escape(url)}"></figure>`;
    }).join('');
  }
  for (const input of inputs) input.onchange = () => {
    if (!input.checked) input.parentElement.querySelector('small').textContent = '';
    update();
  };
  preview.onclick = async () => {
    busy = true;
    update();
    await Promise.all(inputs.filter(input => input.checked).map(async input => {
      const name = input.value;
      const note = input.parentElement.querySelector('small');
      note.textContent = 'Reading…';
      chosen.delete(name);
      try {
        const capture = await invoke('kakao:preview', name);
        chosen.set(name, { name, ...capture });
        note.textContent = 'Ready';
      } catch (error) {
        note.textContent = errorText(error) + ' Retry or uncheck this chat.';
      }
    }));
    busy = false;
    update();
  };
  update();
}

function settingsPage() {
  return `${header('Desktop preferences', 'Settings', 'Set the appearance, connect club files, and configure the Assistant.')}<div class="settings-stack"><section class="panel">
    <div class="section-head"><div><h2>Assistant</h2><p role="status">${accountLabels[accountState]}</p></div>
      <div class="actions">${['connected','pending'].includes(accountState) ? '' : buttons('connect-account','Connect ChatGPT','','primary')}${buttons('check-account','Check connection')}</div>
    </div>
    <details class="assistant-tools"${root.querySelector('.assistant-tools')?.open ? ' open' : ''}>
      <summary>Troubleshooting</summary>
      <p class="muted">Check the installed versions if the assistant does not respond. ChatGPT uses your local Codex sign-in.</p>
      ${Object.entries(engines).map(([key, label]) => `<div class="resource"><div><strong>${label}</strong><p role="status">${escape(cliStatus[key] || 'Version not checked')}</p></div>${buttons('detect', 'Check version', key)}</div>`).join('')}
    </details>
  </section><section class="panel"><div class="resource"><div><h2>Appearance</h2><p>System follows your desktop setting. Slides keep the club palette.</p></div><select id="appearance-theme" aria-label="Color theme">${options([['system', 'System'], ['light', 'Light'], ['dark', 'Dark']], profile.theme || 'system')}</select></div></section><section class="panel"><div class="section-head"><div><h2>Google Drive &amp; Sheets</h2><p>${profile.googleConfigured ? 'Google desktop OAuth is configured.' : 'Use a shared link to read an Excel workbook. The Google file picker requires desktop OAuth.'}</p></div>${Object.keys(profile.google).length ? buttons('disconnect', 'Disconnect Google') : ''}</div><div class="resource"><div><strong>Shared workbook link</strong><p>${escape(profile.google.workbook?.name || 'Save reviews shared cells in Chrome. Items outside the sheet layout stay on this device.')}</p></div>${buttons('link-workbook','Connect by link…')}</div>${[['meeting', 'Meeting spreadsheet', 'Choose spreadsheet…'], ['roster', 'Member roster', 'Choose roster…'], ['folder', 'Slide images', 'Choose folder…']].map(([key, label, action]) => `<div class="resource"><div><strong>${label}</strong><p>${escape(profile.google[key]?.name || 'Not connected')}</p></div>${buttons('google-pick', action, key)}</div>`).join('')}<div class="resource"><div><strong>Excel import</strong><p>Load a local .xlsx copy for offline meeting setup.</p></div>${buttons('import', 'Import workbook…')}</div></section></div>`;
}

function render() {
  if (!profile) return;
  document.documentElement.dataset.theme = profile.theme || 'system';
  const main = rehearsal ? presenterPage(rehearsal) : showing ? presenterPage(showing) : { Meetings: meetingPage, 'Role Guide': roleGuidePage, Members: membersPage, 'My speeches': speechesPage, Pathways: pathwaysPage, Settings: settingsPage }[view]();
  root.innerHTML = `<div class="shell${rehearsal || showing ? ' presenting' : ''}">
    <header class="workspace-bar">
      <div class="brand">${artwork('home')}<div><strong>The Clubhouse</strong><small>Dongtan Toastmasters</small></div></div>
      ${rehearsal || showing ? '<strong>Presentation controls</strong>' : `<nav aria-label="Workspace">${navigation.map(([name, icon]) => `<button type="button" data-action="nav" title="${name}" data-value="${name}"${view === name ? ' aria-current="page"' : ''}>${iconMarkup(icon)}${name}</button>`).join('')}</nav>`}
    </header>
    <main>${main}</main>
  </div>`;
  root.querySelector('.workspace-bar').append(dock);
  watchSlides();
  if (rehearsal) updateClock();
  const current = root.querySelector('.deck-list .current');
  if (current) current.parentElement.scrollLeft = current.offsetLeft - current.parentElement.offsetLeft - current.parentElement.clientWidth / 2;
  renderChat();
}

function renderChat() {
  dock.hidden = false;
  const drawer = () => `<aside id="assistant-panel" class="assistant-drawer" aria-label="Assistant panel">
    <header><h2>${iconMarkup('sparkle')} AI Co-planner</h2><div class="actions">${iconButton('new-chat', 'New conversation', 'compose')}${iconButton('close-dock', 'Close Assistant', 'close')}</div></header>
    ${assistantWorkspace()}
  </aside>`;
  dock.innerHTML = `<button type="button" class="has-icon assistant-launch" title="Assistant" data-action="${chatOpen ? 'close-dock' : 'open-dock'}" aria-expanded="${chatOpen}"${chatOpen ? ' aria-controls="assistant-panel"' : ''}>${iconMarkup('sparkle')}${chatOpen ? 'Hide assistant' : 'Assistant'}</button>${chatOpen ? drawer() : ''}`;
  const messages = dock.querySelector('.messages');
  if (messages) {
    if (messages.querySelector('.message')) messages.scrollTop = messages.scrollHeight;
    if (!catalogStatus) void loadModelCatalog();
  }
}

function switchView(name) { window.scrollTo(0, 0); view = name; filter = ''; render(); }
function openChat() { chatOpen = true; renderChat(); void loadModelCatalog(); document.querySelector('#chat-form textarea')?.focus(); }
function editItem() { return draft.agenda.find(entry => entry.id === activeItem); }
function replaceChat(item) { profile.chats = profile.chats.map(entry => entry.id === item.id ? item : entry); }

async function saveMeeting(next = draft) {
  profile = await invoke('meeting:save', next);
  draft = structuredClone(currentMeeting());
  draftChanged = false;
  suggestedTiming = false;
  await refreshDeck();
  render();
}

function guardChanges() {
  return !draftChanged || window.confirm('Discard unsaved agenda changes?');
}

async function newChat() {
  const chat = await invoke('chat:new', { engine, model: chatModel, effort: chatEffort });
  profile.chats.unshift(chat);
  activeChat = chat.id;
  renderChat();
  return chat;
}

function memberDialog(id) {
  const member = profile.roster.find(entry => entry.id === id);
  showDialog(member ? 'Edit member' : 'Add member', input('Display name', 'name', member?.name) + select('Membership type', 'type', arrayOptions(['Paid member', 'Guest', 'Honorary member']), member?.type) + select('Status', 'status', arrayOptions(['Active', 'Inactive']), member?.status) + input('Join date', 'joined', member?.joined, 'date'), 'Save member', async data => {
    profile = await invoke('member:save', { id, ...data });
    render();
    message('Member saved.');
  });
}

function assignmentDialog(value, draftOnly = false) {
  const divider = value.indexOf(':');
  const kind = value.slice(0, divider);
  const id = value.slice(divider + 1);
  const item = kind === 'role' ? null : draft.agenda.find(entry => entry.id === id);
  const name = item ? item[kind] : draft.roles[id];
  const memberId = item ? item[`${kind}Id`] : draft.roleIds[id];
  const title = item ? (kind === 'evaluator' ? 'Evaluator' : { speech: 'Speaker', debate: 'Debate moderator', topics: 'Topicsmaster' }[item.type] || labels[item.type]) : id;
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
  const pastMeetings = profile.meetings.filter(meeting => meeting.date < today && meeting.date < draft.date);
  const roster = new Map(profile.roster.map(member => [member.id, member]));
  const opposite = kind === 'owner' ? 'evaluator' : 'owner';
  const partner = item?.type === 'speech' && { id: item[opposite + 'Id'], name: item[opposite] };
  const choices = memberOptions(memberId, name, title).filter(([key]) =>
    !partner || !roster.has(key) || !matchMember(roster.get(key))(partner));
  const current = choices.some(([key]) => key === memberId) ? memberId : choices.some(([key]) => key === 'legacy') ? 'legacy' : '';
  const importedMatches = profile.roster.filter(member => member.name === name);
  const importedMember = importedMatches.length === 1 ? importedMatches[0] : null;
  const candidate = key => key === 'legacy' ? importedMember : roster.get(key);
  const otherSlots = roleSlots(draft).filter(slot => slot.slot !== value);
  const candidates = choices.map(([key, label]) => {
    const member = candidate(key);
    const history = member ? roleHistory(member, pastMeetings) : [];
    const sameRole = history.filter(record => record.roles.includes(title));
    const otherCount = member ? otherSlots.filter(matchMember(member)).length : 0;
    const canSuggest = key !== 'legacy' && member?.status === 'Active'
      && (!profile.authority?.[title] || profile.authority[title].includes(member.type));
    return { key, label, history, lastDate: sameRole[0]?.meeting.date || '', pastCount: sameRole.length, otherCount, canSuggest };
  });
  const compareRotation = (a, b) => a.otherCount - b.otherCount
    || a.lastDate.localeCompare(b.lastDate) || a.pastCount - b.pastCount;
  const ranked = candidates.filter(entry => entry.canSuggest)
    .sort((a, b) => compareRotation(a, b) || a.label.localeCompare(b.label));
  const best = ranked[0];
  const hasRecommendation = Boolean(best && ranked.some(entry => compareRotation(best, entry) !== 0));
  const ordered = [...candidates.filter(entry => !entry.canSuggest && !entry.key), ...ranked,
    ...candidates.filter(entry => !entry.canSuggest && entry.key)];
  const histories = new Map(candidates.map(entry => [entry.key, entry.history]));
  const rows = ordered.map(({ key, label, history, lastDate, pastCount, otherCount, canSuggest }) => {
    const suggested = hasRecommendation && canSuggest && compareRotation(best, { otherCount, lastDate, pastCount }) === 0;
    const recent = history.slice(0, 2).map(record => `<span>${escape(record.roles.join(', '))} · ${escape(formatDate(record.meeting.date))}</span>`).join('');
    return `<tr>
      <td><label><input type="radio" name="memberId" value="${escape(key)}"${key === current ? ' checked' : ''}> ${escape(label)}</label>
        ${suggested ? '<small class="assignment-suggested">Suggested</small>' : ''}
        ${canSuggest ? `<small class="muted">${otherCount} other ${otherCount === 1 ? 'slot' : 'slots'} this meeting</small>` : ''}</td>
      <td>${key && candidate(key) ? `${lastDate ? escape(formatDate(lastDate)) : 'No record'}<br><small class="muted">${pastCount} past ${pastCount === 1 ? 'meeting' : 'meetings'} in this role</small>` : '—'}</td>
      <td>${recent || '—'}</td>
    </tr>`;
  }).join('');
  const form = showDialog(`Assign ${title}`, `<div class="assignment-picker">
    ${partner?.name ? `<p>${escape(partner.name)} is the ${opposite === 'owner' ? 'speaker' : 'evaluator'}. Select a different member.</p>` : ''}
    <label>Find a member<input type="search" id="assignment-search" placeholder="Search eligible members" autocomplete="off"></label>
    <p class="muted">Suggestions favor fewer assignments this meeting, then a longer gap since the last assignment for this role, then fewer past meetings in the role. Select a member to see their full recorded history.</p>
    <div class="table-wrap assignment-table"><table aria-label="Assignment candidates">
      <thead><tr><th scope="col">Member</th><th scope="col">Last as ${escape(title)}</th><th scope="col">Recent roles</th></tr></thead>
      <tbody>${rows}<tr id="assignment-no-results" hidden><td colspan="3">No matching members.</td></tr></tbody>
    </table></div>
    <section id="assignment-history" aria-live="polite"></section>
  </div>`, draftOnly ? 'Apply assignment' : 'Save assignment', async form => {
    const next = draftOnly ? draft : structuredClone(draft);
    if (form.memberId !== 'legacy') {
      const member = roster.get(form.memberId);
      if (item) {
        const nextItem = next.agenda.find(entry => entry.id === id);
        nextItem[kind] = member?.name || '';
        nextItem[`${kind}Id`] = member?.id || '';
      } else {
        next.roles[id] = member?.name || '';
        next.roleIds[id] = member?.id || '';
      }
    }
    if (draftOnly) {
      draftChanged = true;
      render();
      return;
    }
    await saveMeeting(next);
    message('Assignment saved.');
  });
  const historyPanel = form.querySelector('#assignment-history');
  function showHistory(key) {
    const member = candidate(key);
    if (!member) { historyPanel.innerHTML = ''; return; }
    const records = histories.get(key);
    const content = records.length
      ? `<ul>${records.map(({ meeting, roles }) => `<li><strong>${escape(formatDate(meeting.date))}</strong> · ${escape(roles.join(', '))}</li>`).join('')}</ul>`
      : '<p class="muted">No past assignments found for this member.</p>';
    historyPanel.innerHTML = `<h3>${escape(member.name)} · Role history</h3>${content}`;
  }
  const search = form.querySelector('#assignment-search');
  const candidateRows = [...form.querySelectorAll('.assignment-table tbody tr:not([id])')];
  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let found = false;
    candidateRows.forEach((row, index) => {
      row.hidden = Boolean(query) && (!ordered[index].key || !ordered[index].label.toLowerCase().includes(query));
      found ||= !row.hidden;
    });
    form.querySelector('#assignment-no-results').hidden = found;
  });
  form.addEventListener('change', event => {
    if (event.target.name === 'memberId') showHistory(event.target.value);
  });
  showHistory(current);
  search.focus();
}

async function chooseImage(action) {
  const slide = deck?.slides[slideIndex];
  const item = draft.agenda.find(entry => entry.id === slide?.id);
  if (!item) return;
  const chosen = action === 'clear-image' ? null : await invoke(action === 'drive-image' ? 'google:pick' : 'image:choose', action === 'drive-image' ? 'image' : undefined);
  if (action !== 'clear-image' && !chosen) return;
  if (!chosen) { item.image = null; await saveMeeting(); dialog.close(); return; }
  showDialog('Apply image to slide', `<p>${escape(chosen.name)}</p>${select('Image fit', 'fit', [['cover', 'Fill'], ['contain', 'Fit']], 'cover')}${input('Alt text', 'alt')}`, 'Apply to slide', async fields => {
    item.image = { ...chosen, ...fields };
    await saveMeeting();
  });
}

async function showControl(action) {
  if (!rehearsal) { showing = await invoke('show:control', action); render(); return; }
  if (action === 'end') {
    const y = rehearsal.returnY;
    clearInterval(rehearsal.timer);
    rehearsal = null;
    render();
    window.scrollTo(0, y);
    return;
  }
  if (action === 'blank') rehearsal.blank = !rehearsal.blank;
  const index = action === 'next' ? rehearsal.index + 1 : action === 'previous' ? rehearsal.index - 1 : action;
  if (Number.isInteger(index) && index !== rehearsal.index && rehearsal.deck.slides[index]) {
    rehearsal.index = index;
    rehearsal.elapsed = 0;
    if (rehearsal.started != null) rehearsal.started = performance.now();
  }
  render();
}

function startRehearsal(deck, index, source) {
  if (index < 0) return message('This meeting has no slide for that segment.', true);
  rehearsal = { deck, index, agenda: source.agenda, blank: false, elapsed: 0, returnY: window.scrollY };
  render();
  window.scrollTo(0, 0);
}

function updateClock() {
  const { deck, index, agenda, elapsed, started } = rehearsal;
  const seconds = Math.floor((elapsed + (started == null ? 0 : performance.now() - started)) / 1000);
  const item = agenda.find(entry => entry.id === deck.slides[index].id);
  const cards = deck.slides[index].cards;
  let signal = 'Elapsed time';
  let color = '';
  if (cards) {
    const [green, yellow, red] = cards;
    color = seconds >= red * 60 ? 'Red' : seconds >= yellow * 60 ? 'Yellow' : seconds >= green * 60 ? 'Green' : '';
    signal = (color || 'Speech') + ' · ' + cards.join('–') + ' min';
  } else if (item?.type === 'speech') {
    const { red } = speechTiming(item);
    if (seconds >= red * 60) color = 'Red';
    signal = (color ? 'Time up' : 'Speech') + ' · ' + red + ' min';
  } else if (+item?.plannedMinutes > 0) {
    if (seconds >= item.plannedMinutes * 60) color = 'Red';
    signal = (color ? 'Time up' : 'Segment') + ' · ' + item.plannedMinutes + ' min';
  }
  const clock = root.querySelector('#elapsed');
  clock.textContent = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  clock.dataset.color = color;
  const label = root.querySelector('#signal');
  if (label.textContent !== signal) label.textContent = signal;
}

async function pathwaysAction(action, value) {
  if (action === 'tmi-path') { activePath = value; progress = []; resources = []; project = ''; render(); return; }
  if (action === 'tmi-save') {
    const entry = resources.find(item => item.url === value);
    if (entry && await invoke('pathways:save', { browser: pathwayBrowser, ...entry })) message('PDF saved.');
    return;
  }
  if (action === 'tmi-resource') { await invoke('pathways:show', { browser: pathwayBrowser, url: value }); return; }
  if (working) return;
  working = 'Reading Toastmasters in the selected browser…';
  render();
  try {
    const args = { browser: pathwayBrowser, name: activePath, project: project.trim() };
    if (action === 'tmi-open') { await invoke('pathways:open', pathwayBrowser); pathStatus = 'Sign in in the browser, then return here and load your paths.'; }
    if (action === 'tmi-list') { pathways = await invoke('pathways:list', pathwayBrowser); activePath = pathways[0]?.name || ''; progress = []; resources = []; pathStatus = pathways.length ? 'Choose a path.' : 'No paths found in this account.'; }
    if (action === 'tmi-progress') { progress = await invoke('pathways:progress', args); pathStatus = progress.length ? 'Showing the project labels displayed by Base Camp.' : 'No progress labels were found for this path.'; }
    if (action === 'tmi-resources') { if (!args.project) throw new Error('Enter the exact project title.'); resources = await invoke('pathways:resources', args); pathStatus = resources.length ? 'Open a resource in your signed-in browser.' : 'No matching resource links were found.'; }
  } catch (error) { pathStatus = errorText(error); }
  finally { working = ''; render(); }
}

async function action(name, value) {
  switch (name) {
    case 'tour': openMeetingTour(); break;
    case 'dismiss': dialog.close(); break;
    case 'source': await invoke('chat:source', value); break;
    case 'prepare': prepareTask(value); break;
    case 'prompt':
      sendText = value;
      dock.querySelector('#chat-form textarea').value = value;
      dock.querySelector('#chat-form textarea').focus();
      break;
    case 'open-dock': openChat(); break;
    case 'close-dock': chatOpen = false; renderChat(); dock.querySelector('button')?.focus(); break;
    case 'nav':
      if (!showing && !rehearsal) {
        if (value === 'Role Guide') guideFromMeeting = false;
        switchView(value);
      }
      break;
    case 'meeting-role-guide':
      guideRole = value || guideRole;
      guideQuery = '';
      guideFromMeeting = true;
      switchView('Role Guide');
      document.querySelector('#role-title')?.focus();
      break;
    case 'guide-meeting':
      if (value === 'Slides' && draftChanged) {
        tab = 'Agenda';
        switchView('Meetings');
        await action('tab', value);
        break;
      }
      tab = value;
      if (value === 'Roles') openOnly = false;
      switchView('Meetings');
      root.querySelector('.tabs button.selected')?.focus();
      break;
    case 'guide-segment':
      if (!draft.agenda.some(item => item.id === value && item.included)) break;
      tab = 'Agenda';
      activeItem = expandedItem = value;
      switchView('Meetings');
      (root.querySelector('.item-panel [name="questions"]') || root.querySelector('.expanded [name="title"]'))?.focus();
      break;
    case 'host-script': await invoke('guide:host-script'); break;
    case 'tab':
      if (value === 'Slides' && draftChanged) {
        showDialog('Update the slide deck', '<p>Save the agenda to generate slides from your edits.</p>' + buttons('saved-slides', 'View saved slides without saving'), 'Save and view slides', async () => {
          await saveMeeting();
          tab = 'Slides';
          render();
        });
        break;
      }
      tab = value; render(); break;
    case 'saved-slides': dialog.close(); tab = 'Slides'; render(); break;
    case 'new-meeting': {
      const choices = [['regular', 'Regular meeting'], ['ai', 'Create with AI'], ['reuse', 'Use a previous meeting'], ['template', 'Choose a template']];
      showDialog('New meeting', input('Date', 'date', '', 'date') + input('Meeting number', 'number') + input('Theme', 'theme') + select('Start the agenda', 'mode', choices, 'regular'), 'Create meeting', async form => {
        if (!guardChanges()) return;
        const created = await invoke('meeting:new', form);
        profile = await invoke('profile');
        draftChanged = false;
        tab = 'Agenda';
        await chooseMeeting(created.id);
        if (form.mode !== 'regular') startAgenda(form.mode);
      });
      break;
    }
    case 'link-workbook':
      if (!guardChanges()) break;
      showDialog('Connect shared workbook', input('Google Sheets link', 'url', '', 'url') + '<p>Loads meeting data from the shared Excel workbook and replaces this device’s meeting list. Save opens Chrome to update supported cells after your review.</p><p role="status"></p>', 'Connect', async fields => {
        dialog.querySelector('[role=status]').textContent = 'Downloading meetings from Google Drive…';
        const next = await invoke('workbook:connect', fields.url);
        view = 'Meetings';
        tab = 'Agenda';
        await installProfile(next);
        message('Meeting workbook connected.');
      });
      break;
    case 'refresh':
      if (!guardChanges() || (profile.google.workbook?.localEdits && !window.confirm('Refresh from the workbook? Saved custom segments on older role sheets will stay. Other local edits will be replaced.'))) break;
      message('Refreshing meetings…');
      await installProfile(await invoke('google:refresh'));
      message('Spreadsheet refreshed.');
      break;
    case 'slide': {
      const scrollLeft = root.querySelector('.deck-list').scrollLeft;
      slideIndex = Number(value);
      render();
      root.querySelector('.deck-list').scrollLeft = scrollLeft;
      const selectedSlide = root.querySelector('.deck-list [aria-current="true"]');
      selectedSlide.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      selectedSlide.focus({ preventScroll: true });
      break;
    }
    case 'start-agenda': if (value === 'ai' && engine === 'codex' && !await checkAccount()) return accountSettings(); startAgenda(value); break;
    case 'complete-item': {
      expandedItem = activeItem = value;
      render();
      const item = editItem();
      const field = !item.title?.trim() ? '.expanded [name=title]' : !item.project?.trim() ? '.segment-detail [name=project]' : '.segment-detail [name=duration]';
      const input = root.querySelector(field);
      input.scrollIntoView({ block: 'center' });
      input.focus();
      break;
    }
    case 'apply-timing': {
      const plan = timingOptions(meetingSchedule(draft))[Number(value)];
      for (const { item, minutes } of plan.cuts) item.plannedMinutes -= minutes;
      draftChanged = true;
      render();
      break;
    }
    case 'segments': showDialog('Add agenda segment', select('Segment', 'segment', Object.entries(labels).filter(([key]) => key !== 'speech'), 'debate'), 'Add segment', form => action('add-item', form.segment)); break;
    case 'add-item': { const item = await invoke('agenda:item', value); draft.agenda.push(item); activeItem = expandedItem = item.id; draftChanged = true; render(); root.querySelector('.expanded [name=title]')?.focus(); break; }
    case 'select-item': activeItem = value; expandedItem = expandedItem === value ? null : value; render(); break;
    case 'open-agenda-workbook': {
      const sheet = await invoke('agenda:open-workbook', meetingId);
      if (!profile.google.meeting && !profile.google.workbook) message(`Select the “${sheet}” tab in the workbook to print.`);
      break;
    }
    case 'agenda-times':
      showDialog('Set meeting times', `<p>Use Korea Standard Time. Applying a start time fills blank durations for included segments. The target finish is optional.</p>${input('Planned start', 'plannedStart', draft.plannedStart, 'time')}${input('Target finish', 'targetEnd', draft.targetEnd, 'time')}`, 'Apply times', async times => {
        const meeting = draft;
        const needsMinutes = times.plannedStart && hasMissingAgendaMinutes(meeting);
        const changed = times.plannedStart !== (meeting.plannedStart || '') || times.targetEnd !== (meeting.targetEnd || '');
        if (!needsMinutes && !changed) return;
        if (needsMinutes && !await fillAgendaMinutes(meeting)) return;
        Object.assign(meeting, times);
        draftChanged = true;
        render();
      });
      break;
    case 'agenda-fill-timing': {
      const meeting = draft;
      const incomplete = !meeting.plannedStart || !meeting.targetEnd || hasMissingAgendaMinutes(meeting);
      if (!incomplete) {
        message('All planned times are set.');
        break;
      }
      const timed = await fillAgendaMinutes(meeting);
      if (!timed) break;
      meeting.plannedStart ||= timed.plannedStart;
      meeting.targetEnd ||= timed.targetEnd;
      draftChanged = true;
      render();
      message('Missing times filled. Review the schedule before saving.');
      break;
    }
    case 'preview-agenda': {
      const meeting = draft;
      if (/no\s+meeting|^holiday$/i.test(meeting.event) || !meeting.agenda.some(item => item.included)) {
        throw new Error('There are no scheduled segments to print.');
      }
      const status = draftChanged || suggestedTiming ? '<p class="agenda-preview-note">This preview includes unsaved agenda changes.</p>' : '';
      const rows = profile.handouts?.[meeting.id];
      const layouts = [['full', 'Full agenda · current schedule'], ['sheet', 'Original worksheet · ' + meeting.date]];
      const choice = rows?.length ? select('Preview', 'layout', [...layouts, ['draft', 'App agenda · includes local edits']], 'full') : '';
      const form = showDialog('Print preview', choice + '<p role="status"></p><div id="preview-page"></div>', 'Print…', () => output('agenda:print'));
      const page = form.querySelector('#preview-page');
      const zoom = document.createElement('button');
      zoom.type = 'button';
      form.querySelector('footer').prepend(zoom);
      function fitPage(fit) {
        page.classList.toggle('fit-page', fit);
        zoom.textContent = fit ? 'Zoom in' : 'Fit page';
        const sheet = page.querySelector('.agenda-sheet');
        const body = form.querySelector('.dialog-body');
        body.scrollTop = 0;
        page.style.removeProperty('--scale');
        const available = parseFloat(getComputedStyle(body).maxHeight) - (sheet.getBoundingClientRect().top - body.getBoundingClientRect().top) - 24;
        const scale = Math.max(0.1, Math.min(1, available / sheet.offsetHeight, page.clientWidth / sheet.offsetWidth));
        page.style.setProperty('--scale', scale);
        const height = sheet.getBoundingClientRect().height;
        if (fit && height > available && available > 0) page.style.setProperty('--scale', scale * available / height);
      }
      zoom.onclick = () => fitPage(!page.classList.contains('fit-page'));
      function display() {
        const layout = form.elements.layout?.value || 'draft';
        if (layout === 'full') {
          page.innerHTML = '<p class="agenda-preview-note">Uses the current agenda and times. The shared worksheet is unchanged.</p>' + workbookAgenda(localProgram(rows, meeting));
        } else if (layout === 'draft') {
          page.innerHTML = (!rows?.length && profile.google.workbook && meeting.tab !== '27_Roles' ? '<p class="agenda-preview-note">No matching worksheet in the last sync. Use Refresh sheet to check for a full agenda.</p>' : '') + status + printedAgenda(meeting);
        } else {
          page.innerHTML = '<p class="agenda-preview-note">From the last workbook sync. Local edits are separate.</p>' + workbookAgenda(rows);
        }
        fitPage(layout !== 'draft');
      }
      display();
      form.elements.layout?.addEventListener('change', display);
      const pdf = document.createElement('button');
      pdf.type = 'button';
      pdf.textContent = 'Save PDF…';
      form.querySelector('footer').insertBefore(pdf, form.querySelector('[type=submit]'));
      pdf.onclick = async () => {
        pdf.disabled = true;
        const note = form.querySelector('[role=status]');
        try { note.textContent = await output('agenda:pdf') ? 'PDF saved.' : ''; }
        catch (error) { note.textContent = errorText(error); }
        finally { pdf.disabled = false; }
      };
      async function output(channel) {
        await page.querySelector('img').decode();
        const print = document.createElement('div');
        print.id = 'agenda-print';
        print.append(dialog.querySelector('.agenda-sheet').cloneNode(true));
        document.body.append(print);
        try { return await invoke(channel, meeting.id); }
        finally { print.remove(); }
      }
      break;
    }
    case 'skip-item': activeItem = expandedItem; editItem().included = !editItem().included; draftChanged = true; render(); break;
    case 'move-item': {
      activeItem = expandedItem;
      const index = draft.agenda.findIndex(item => item.id === activeItem);
      const next = index + Number(value);
      if (next < 0 || next >= draft.agenda.length) break;
      const [item] = draft.agenda.splice(index, 1);
      draft.agenda.splice(next, 0, item);
      draftChanged = true;
      render();
      root.querySelector(`[data-action="move-item"][data-value="${CSS.escape(value)}"]`)?.focus();
      break;
    }
    case 'remove-item': if (window.confirm('Remove this agenda item?')) { draft.agenda = draft.agenda.filter(item => item.id !== expandedItem); expandedItem = null; activeItem = draft.agenda[0]?.id; draftChanged = true; render(); } break;
    case 'reset-agenda': await chooseMeeting(meetingId); break;
    case 'save-meeting': {
      if (profile.google.workbook) message('Checking the workbook…');
      await saveMeeting();
      const count = profile.google.workbook?.lastWrite;
      message(count == null ? 'Agenda saved.' : count ? 'Verified ' + count + ' shared cells. Other edits saved locally.' : 'Saved locally. No shared cells needed an update.');
      break;
    }
    case 'open-only': openOnly = !openOnly; render(); break;
    case 'assign': case 'assign-draft': assignmentDialog(value, name === 'assign-draft' || draftChanged); break;
    case 'image': showDialog('Choose slide image', `<div class="actions">${buttons('upload-image', 'Choose from device…')}${buttons('drive-image', 'Choose from Google Drive…')}${buttons('clear-image', 'Use template image')}</div>`, 'Done', () => {}); break;
    case 'upload-image': case 'drive-image': case 'clear-image': await chooseImage(name); break;
    case 'practice-item': {
      const preview = await invoke('agenda:rehearse', draft);
      startRehearsal(preview, preview.slides.findIndex(slide => slide.id === value), draft);
      break;
    }
    case 'rehearse': startRehearsal(deck, slideIndex, currentMeeting()); break;
    case 'toggle-clock': case 'reset-clock': {
      const now = performance.now();
      clearInterval(rehearsal.timer);
      if (name === 'reset-clock') {
        rehearsal.elapsed = 0;
        rehearsal.started = null;
      } else if (rehearsal.started != null) {
        rehearsal.elapsed += now - rehearsal.started;
        rehearsal.started = null;
      } else {
        rehearsal.started = now;
        rehearsal.timer = setInterval(updateClock, 250);
      }
      render();
      break;
    }
    case 'present': {
      const displays = await invoke('show:displays');
      showDialog('Present meeting', select('Audience display', 'display', displays.map((entry, index) => [String(entry.id), `${index + 1} · ${entry.label || (entry.primary ? 'Primary display' : 'External display')}`]), String(displays.find(entry => !entry.primary)?.id ?? displays[0]?.id)) + '<p>Use the arrow keys or a clicker to advance. Press Esc to end the show.</p>', 'Start presentation', async fields => { showing = await invoke('show:start', { id: meetingId, display: Number(fields.display), index: slideIndex }); render(); });
      break;
    }
    case 'export': { const saved = await invoke('meeting:export', meetingId); if (saved) message('PowerPoint saved.'); break; }
    case 'end-show': if (rehearsal || window.confirm('End the presentation?')) await showControl('end'); break;
    case 'show-prev': await showControl('previous'); break;
    case 'show-next': await showControl('next'); break;
    case 'show-blank': await showControl('blank'); break;
    case 'add-member': case 'edit-member': memberDialog(value || undefined); break;
    case 'toggle-member': { const member = profile.roster.find(entry => entry.id === value); const status = member.status === 'Active' ? 'Inactive' : 'Active'; if (window.confirm(`${status === 'Active' ? 'Reactivate' : 'Mark inactive'} ${member.name}?`)) { profile = await invoke('member:save', { ...member, status }); render(); message('Membership status updated.'); } break; }
    case 'history': {
      const member = profile.roster.find(entry => entry.id === value);
      const records = roleHistory(member, profile.meetings);
      const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul' }).format(new Date());
      showDialog(`${member.name} · Role history`, records.length ? records.map(record => `<div class="resource"><span>${escape(record.meeting.date)} · ${escape(record.roles.join(', '))}${record.meeting.date >= today && member.status === 'Inactive' ? ' · Review upcoming assignment' : ''}</span>${buttons('history-meeting', 'Open meeting', record.meeting.id)}</div>`).join('') : '<p>No linked roles found.</p>', 'Done', () => {});
      break;
    }
    case 'history-meeting': dialog.close(); tab = 'Roles'; switchView('Meetings'); await chooseMeeting(value); break;
    case 'new-script':
      if (speechDrafts.has(undefined) && !window.confirm('Discard your unsaved new speech and start another?')) break;
      speechDrafts.delete(undefined);
      scriptId = undefined;
      render();
      break;
    case 'script': scriptId = value || undefined; render(); break;
    case 'script-chat': attachScript = value; openChat(); break;
    case 'new-chat': kakao = []; engine = 'codex'; chatModel = defaultModel; chatEffort = 'low'; await newChat(); dock.querySelector('#chat-form textarea')?.focus(); break;
    case 'chat': {
      kakao = [];
      const chat = profile.chats.find(entry => entry.id === value);
      activeChat = chat.id;
      engine = chat.engine;
      chatModel = chat.model ?? (engine === 'codex' ? defaultModel : '');
      chatEffort = chat.effort ?? (chatModel === defaultModel ? 'low' : '');
      renderChat();
      break;
    }
    case 'model-list':
      showModelPanel(true);
      (document.querySelector('.model-list [aria-pressed=true]') || document.querySelector('.model-list [data-action=model-panel]')).focus();
      break;
    case 'model-panel':
      showModelPanel();
      document.querySelector('[data-action=model-list]').focus();
      break;
    case 'model-fast': {
      const slider = document.querySelector('#model-effort');
      slider.value = 0;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      slider.focus();
      break;
    }
    case 'model-reset':
      chatEffort = 'low';
      return action('choose-model', 'codex:' + defaultModel);
    case 'choose-model': {
      const separator = value.indexOf(':');
      const provider = value.slice(0, separator);
      const model = value.slice(separator + 1);
      if (engine !== provider) { activeChat = undefined; kakao = []; }
      if (engine !== provider || chatModel !== model) {
        chatEffort = model === defaultModel ? 'low' : provider === 'codex' ? codexModels.find(entry => entry.model === model)?.defaultReasoningEffort || '' : '';
      }
      engine = provider;
      chatModel = model;
      renderChat();
      document.querySelector('#model-menu').showPopover({ source: document.querySelector('#model-trigger') });
      (document.querySelector('#model-effort') || document.querySelector('[data-action=model-list]')).focus({ preventScroll: true });
      break;
    }
    case 'attach-meeting':
      attachMeeting = !attachMeeting;
      renderChat();
      dock.querySelector('[data-action="attach-meeting"]')?.focus();
      break;
    case 'detach-script':
      attachScript = undefined;
      renderChat();
      dock.querySelector('#chat-form textarea')?.focus();
      break;
    case 'detach-pathways':
      attachPathways = '';
      renderChat();
      dock.querySelector('[data-action="pathways-link"]')?.focus();
      break;
    case 'pathways-link': switchView('Pathways'); break;
    case 'allow-pathways':
      if (allowPathways) { allowPathways = false; renderChat(); break; }
      showDialog('Allow Pathways lookup', `<p>The selected assistant can read project progress and resource links from your signed-in ${escape(pathwayBrowser)} profile for the next message. These findings are sent to the selected model provider.</p>`, 'Allow for next message', () => { allowPathways = true; renderChat(); });
      break;
    case 'stop-chat': await invoke('chat:stop'); break;
    case 'review-draft': {
      const response = profile.chats.find(entry => entry.id === activeChat)?.messages[Number(value)];
      if (!response || !deck?.slides.length) return;
      showDialog('Review a slide draft', select('Slide', 'itemId', deck.slides.filter(item => !item.question).map(item => [item.id, item.title]), deck.slides[slideIndex]?.id) + `<label>Proposed slide title<textarea name="title" rows="4" maxlength="180">${escape(response.text.slice(0, 180))}</textarea></label>`, 'Apply to slide', async fields => { const item = draft.agenda.find(entry => entry.id === fields.itemId); item.title = fields.title.trim(); await saveMeeting(); message('Slide draft applied.'); });
      break;
    }
    case 'attach-findings': attachPathways = [activePath, ...progress, ...resources.map(entry => `${entry.title}: ${entry.url}`)].join('\n'); openChat(); break;
    case 'google-pick': if (guardChanges()) { message('Complete Google selection in your browser.'); await installProfile(await invoke('google:pick', value)); message('Google file connected.'); } break;
    case 'disconnect': if (guardChanges() && window.confirm('Disconnect Google from this desktop?')) await installProfile(await invoke('google:disconnect')); break;
    case 'import': if (guardChanges()) { const next = await invoke('workbook:import'); if (next) { await installProfile(next); message('Workbook imported.'); } } break;
    case 'read-rooms': await reviewRooms(); break;
    case 'configure-rooms':
      dialog.close();
      if (!sendText.trim()) sendText = 'Update my KakaoTalk room list to include ';
      renderChat();
      dock.querySelector('#chat-form textarea')?.focus();
      break;
    case 'clear-rooms': kakao = []; renderChat(); break;
    case 'account-settings': if (dialog.open) { suspendedPreparation = true; dialog.close(); } accountSettings(); break;
    case 'connect-account': if (await checkAccount(true)) message('Connected. You can send your request now.'); break;
    case 'check-account': await checkAccount(); break;
    case 'detect': cliStatus[value] = await invoke('cli:detect', value); render(); break;
    default: if (name.startsWith('tmi-')) await pathwaysAction(name, value);
  }
}

if (new URLSearchParams(location.search).has('projection')) {
  document.body.classList.add('projection');
  const projectView = current => { root.innerHTML = current ? slideMarkup(current.deck.slides[current.index], current.deck.number, current.blank) : ''; watchSlides(); };
  window.club.subscribe('show:update', projectView);
  invoke('show:current').then(projectView);
  window.addEventListener('keydown', event => {
    const command = { ArrowRight: 'next', PageDown: 'next', ' ': 'next', ArrowLeft: 'previous', PageUp: 'previous', Escape: 'end', b: 'blank' }[event.key];
    if (command) { event.preventDefault(); invoke('show:control', command); }
  });
} else {
  document.addEventListener('beforetoggle', event => {
    if (event.target.id === 'model-menu' && event.newState === 'open') {
      showModelPanel();
      void loadModelCatalog();
    }
  }, true);
  document.addEventListener('click', async event => {
    const button = event.target.closest('button[data-action]');
    if (!button || button.disabled) return;
    button.disabled = true;
    try { await action(button.dataset.action, button.dataset.value); }
    catch (error) { message(errorText(error), true); }
    finally { button.disabled = false; }
  });
  let draggedItem;
  root.addEventListener('dragstart', event => {
    if (!event.target.matches('.grip')) return;
    draggedItem = event.target.dataset.value;
    event.dataTransfer.setData('text/plain', draggedItem);
    event.dataTransfer.effectAllowed = 'move';
  });
  root.addEventListener('dragover', event => {
    const row = event.target.closest('tr.segment');
    if (!draggedItem || !row) return;
    event.preventDefault();
    root.querySelector('.drop-target')?.classList.remove('drop-target');
    row.classList.add('drop-target');
  });
  root.addEventListener('dragend', () => {
    draggedItem = null;
    root.querySelector('.drop-target')?.classList.remove('drop-target');
  });
  root.addEventListener('drop', event => {
    const row = event.target.closest('tr.segment');
    if (!draggedItem || !row) return;
    event.preventDefault();
    const from = draft.agenda.findIndex(item => item.id === draggedItem);
    const to = draft.agenda.findIndex(item => item.id === row.dataset.item);
    draggedItem = null;
    if (from < 0 || from === to) return;
    draft.agenda.splice(to, 0, draft.agenda.splice(from, 1)[0]);
    draftChanged = true;
    render();
  });
  document.addEventListener('change', event => {
    const target = event.target;
    const id = target.closest('[data-item]')?.dataset.item;
    if (!id || !['duration','plannedMinutes'].includes(target.name)) return;
    const item = draft.agenda.find(entry => entry.id === id);
    if (item?.type !== 'speech') return;
    item.plannedMinutes = speechTiming(item).minutes;
    root.querySelector(`tr.segment[data-item="${CSS.escape(id)}"] [name=plannedMinutes]`).value = item.plannedMinutes;
    updateAgendaTimes();
  });
  document.addEventListener('input', event => {
    const target = event.target;
    if (target.closest('[data-item]') && target.name) {
      const id = target.closest('[data-item]').dataset.item;
      const item = draft.agenda.find(entry => entry.id === id);
      activeItem = id;
      item[target.name] = target.value;
      draftChanged = true;
      root.querySelector('#agenda-status').textContent = agendaStatus();
      if (target.name === 'plannedMinutes') updateAgendaTimes();
      else if (['title','project','duration'].includes(target.name)) root.querySelector('.readiness').innerHTML = readiness(meetingSchedule(draft));
    }
    if (target.id === 'model-effort') {
      chatEffort = modelSettings().levels[target.valueAsNumber];
      const { title } = modelSettings();
      target.setAttribute('aria-valuetext', title);
      document.querySelector('.model-heading strong').textContent = title;
      document.querySelector('#model-trigger span').textContent = title;
      updateEffortTrack(target);
    }
    if (target.form?.id === 'speech-form') {
      speechDrafts.set(scriptId, { id: scriptId, ...Object.fromEntries(new FormData(target.form)) });
      document.querySelector('#speech-status').textContent = 'Unsaved edits · Save before closing the app';
    }
    if (target.name === 'message') sendText = target.value;
    if (target.id === 'project-name') project = target.value;
    if (target.id === 'role-search') {
      guideQuery = target.value;
      updateGuide();
    }
    if (target.id === 'filter') {
      const position = target.selectionStart;
      filter = target.value;
      render();
      const replacement = document.querySelector('#filter');
      replacement.focus();
      replacement.setSelectionRange(position, position);
    }
  });
  document.addEventListener('change', async event => {
    const { id, value } = event.target;
    try {
      if (id === 'conversation') await action('chat', value);
      if (id === 'meeting-select') await chooseMeeting(value);
      if (id === 'jump-slide') await showControl(Number(value));
      if (id === 'pathways-browser') { pathwayBrowser = value; pathways = []; activePath = ''; progress = []; resources = []; pathStatus = 'Open TMI in your browser to sign in.'; render(); }
      if (id === 'member-status') { memberStatus = value; render(); }
      if (id === 'member-type') { memberType = value; render(); }
      if (id === 'role-select') { guideRole = value; updateGuide(); }
      if (id === 'appearance-theme') { profile.theme = await invoke('appearance:theme', value); render(); document.querySelector('#appearance-theme').focus(); }
    } catch (error) { message(errorText(error), true); }
  });
  document.addEventListener('submit', async event => {
    const form = event.target;
    if (!['speech-form', 'chat-form'].includes(form.id)) return;
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(form));
    try {
      if (form.id === 'speech-form') {
        const script = await invoke('script:save', { id: scriptId, ...fields });
        profile.scripts = [script, ...profile.scripts.filter(entry => entry.id !== script.id)];
        speechDrafts.delete(scriptId);
        scriptId = script.id;
        render(); message('Speech saved.'); return;
      }
      if (streaming || !fields.message.trim()) return;
      if (engine === 'codex' && !await checkAccount()) return accountSettings();
      if (streaming) return;
      const roomRequest = /kakao|카톡|카카오톡/i.test(fields.message) || profile.kakaoRooms.some(name => fields.message.includes(name));
      if (engine === 'codex' && !kakao.length && roomRequest && /read|summari[sz]e|check messages|latest|읽어|요약|최근|대화 내용/i.test(fields.message)) return reviewRooms();
      const approvedRooms = kakao;
      kakao = [];
      const model = chatModel;
      const effort = chatEffort;
      const chat = profile.chats.find(entry => entry.id === activeChat) || await newChat();
      chat.messages.push({ role: 'user', text: fields.message });
      streaming = { id: chat.id, text: '' };
      const lookupBrowser = allowPathways ? pathwayBrowser : undefined;
      allowPathways = false;
      sendText = '';
      renderChat();
      try {
        const screen = screenContext();
        const result = await invoke('chat:send', { id: chat.id, message: fields.message, meetingId: attachMeeting ? meetingId : null, scriptId: attachScript, pathways: attachPathways, kakao: approvedRooms, lookupBrowser, model, effort, screen });
        replaceChat(result.chat);
        await showChanges(result.changes, screen);
      }
      catch (error) { chat.messages.push({ role: 'error', text: errorText(error) }); }
      finally { streaming = null; renderChat(); document.querySelector('.messages')?.lastElementChild?.scrollIntoView({ block: 'nearest' }); }
    } catch (error) { message(errorText(error), true); }
  });
  window.club.subscribe('show:update', current => { showing = current; render(); });
  window.club.subscribe('chat:delta', ({ id, delta }) => {
    if (streaming?.id !== id) return;
    streaming.text += delta;
    const output = document.querySelector('#streamed-text');
    if (output) { output.textContent = streaming.text; output.scrollIntoView({ block: 'nearest' }); }
  });
  window.addEventListener('keydown', event => {
    if (document.querySelector('#tour').open) return;
    if (event.key === 'Escape' && document.querySelector('#model-menu:popover-open')) return;
    if (chatOpen && (!wideWindow.matches || dock.contains(event.target)) && !dialog.open && event.key === 'Escape') { event.preventDefault(); action('close-dock'); return; }
    if (chatOpen && dock.contains(event.target)) return;
    if ((!rehearsal && !showing) || dialog.open || /INPUT|SELECT|TEXTAREA/.test(event.target.tagName)) return;
    const command = { ArrowRight: 'next', PageDown: 'next', ArrowLeft: 'previous', PageUp: 'previous', Escape: 'end', b: 'blank' }[event.key];
    if (command) { event.preventDefault(); showControl(command).catch(error => message(errorText(error), true)); }
  });
  wideWindow.addEventListener('change', () => {
    chatOpen = wideWindow.matches;
    if (profile) renderChat();
  });
  invoke('profile').then(next => installProfile(next)).then(async () => {
    if (!await checkAccount() && engine === 'codex' && view === 'Meetings' && !dialog.open && !draftChanged && !sendText && !document.querySelector('#tour').open) accountSettings();
  }).catch(error => message(errorText(error), true));
}
