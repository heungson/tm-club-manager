let voiceLevel;
function openMeetingTour() {
  const tour = document.querySelector('#tour');
  const story = tour.querySelector('#tour-story');
  const play = tour.querySelector('#tour-play');
  const next = tour.querySelector('#tour-next');
  const back = tour.querySelector('#tour-back');
  const nav = tour.querySelector('nav');
  const audio = tour.querySelector('audio');
  const sound = tour.querySelector('#tour-sound');
  if (!voiceLevel) {
    const context = new AudioContext();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaElementSource(audio).connect(analyser).connect(context.destination);
    const samples = new Float32Array(analyser.fftSize);
    voiceLevel = () => {
      analyser.getFloatTimeDomainData(samples);
      let power = 0;
      for (const sample of samples) power += sample * sample;
      return Math.min(1, Math.sqrt(power / samples.length) * 12);
    };
  }
  const canvas = tour.querySelector('canvas');
  const hint = tour.querySelector('.tour-stage small');
  const fallback = tour.querySelector('.tour-stage svg');
  let room;
  let closed = false;
  const scenes = [
    ['welcome', 'Welcome', 'Mina · President', 'Your first meeting',
      'Welcome to Dongtan Toastmasters! Take a seat. Tonight we’ll share stories about small acts of courage. You can join in or just listen.',
      [['I’ll join in', 'Great! You can try a short Table Topic later.'], ['I’ll listen', 'Make yourself comfortable. You can hear a sample answer later.']]],
    ['roles', 'Roles', 'Jay · Toastmaster', 'Small acts of courage',
      'I’ll guide us tonight. Sam will show timing signals. Nari will listen for vivid language and count filler words. After the speeches, we’ll hear what worked.'],
    ['word', 'Word', 'Nari · Grammarian', 'Dare',
      'To dare is to try something that scares you. “I dared to ask for help.” Listen for the word tonight, or try it in your own answer.'],
    ['speech', 'Speech', 'Leo · Prepared speaker', 'The empty chair',
      'For a month, I ate lunch at my desk. Every day I walked past the same empty chair. Every day I invented a reason to keep walking. On Friday, I stopped. My soup was shaking in its bowl. I finally dared to ask, “Is this seat taken?” The man looked up. “I was hoping you’d ask.” Now, every Friday, we save a chair for someone new.',
      [['Applaud Leo', 'Leo takes a bow. What detail from his story will you remember?']]],
    ['break', 'Break', 'Jay · Toastmaster', 'Meet your neighbor',
      'We’ve heard a prepared story. Before we try speaking without a script, turn to a neighbor. What would you like to ask?',
      [['How did you start?', '“I started by keeping time. I gave my first speech a month later.”'], ['What if I go blank?', '“Take a breath. Repeat the question, then tell one small story.”']]],
    ['topics', 'Table Topics', 'Sam · Topicsmaster', 'What would you dare to try?',
      'What would you dare to try? You have twenty seconds. You can also listen to an example. We won’t record you.',
      [['Try 20 seconds', ''], ['Hear an example', '“I’d dare to sing in public. My first audience would be the three friends who already sing along in my car.”']]],
    ['evaluations', 'Feedback', 'Jay · Evaluator', 'Give Leo feedback',
      'Leo, you turned a lunch break into a story about belonging. I loved the way you came back to the chair at the end. Try holding a beat of silence before the stranger answers. Let us wonder what he’ll say. What stayed with you?',
      [['The empty chair', '“Leo, that chair helped me picture your loneliness. Pause before the reply so we can feel the risk you took.”'], ['The dialogue', '“Hearing the man’s exact words made me smile. Try a different voice for each person to make the exchange even clearer.”']]],
    ['roles', 'Reports', 'Nari · General Evaluator', 'What we noticed',
      'Leo finished in time and used our word, “dared.” His pauses gave us time to picture the scene. Next time, let’s give guests a moment to think before Table Topics.'],
    ['awards', 'Awards', 'Jay · Toastmaster', 'A round of applause',
      'Tonight’s storytelling award goes to Leo. And let’s thank every guest who came through the door for the first time!',
      [['Join the applause', 'The room cheers. Leo invites a new guest to take the empty seat.']]],
    ['closing', 'Close', 'Mina · President', 'There’s a seat for you',
      'Thank you for visiting Dongtan Toastmasters. What would you like to try at your first meeting?',
      [['Visit as a guest', 'Ask the host about the next meeting. You can listen first.'], ['Try a role', 'Tell the host you’d like to help as Timer. Ask to see the timing cards.'], ['Give a speech', 'Start with a story only you can tell. Ask a club member about the Ice Breaker.']]],
  ];
  let index = 0;
  let autoplay = false;
  let advance, countdown;
  const guest = tour.querySelector('.guest');
  const motion = matchMedia('(prefers-reduced-motion: no-preference)');
  const answers = new Map();
  nav.innerHTML = scenes.map(([art, label], i) => `<button data-scene="${i}"><span class="art art-${art}"></span>${label}</button>`).join('');

  function narrate(choice) {
    clearTimeout(advance);
    audio.pause();
    room?.speak(false);
    const clips = [];
    if (choice === undefined) clips.push(0);
    const selected = story.querySelector('[aria-pressed=true]')?.dataset.choice;
    if (scenes[index][4]?.[selected]?.[1]) clips.push(+selected + 1);
    function playClip() {
      if (closed) return;
      room?.speak(false);
      if (!clips.length) {
        if (autoplay) advance = setTimeout(() => move(index + 1, true), 1800);
        return;
      }
      audio.src = 'narration/' + index + '-' + clips.shift() + '.mp3';
      audio.onplaying = () => room?.speak(true);
      audio.onended = playClip;
      audio.play().catch(error => {
        if (error.name === 'AbortError' || closed) return;
        sound.textContent = 'Audio unavailable';
        if (autoplay) advance = setTimeout(() => move(index + 1, true), 15000);
      });
    }
    playClip();
  }

  function draw(choice) {
    clearTimeout(advance);
    clearInterval(countdown);
    const [art, label, speaker, title, line, choices = []] = scenes[index];
    const listen = answers.get(0) === 1;
    const sample = autoplay || (listen && art === 'topics');
    const selected = answers.get(index) ?? (sample && choices.length ? (art === 'topics' ? 1 : 0) : undefined);
    const last = index === scenes.length - 1;
    const host = speaker.split(' ')[0];
    if (!room && motion.matches && tour.dataset.host !== host) {
      guest.animate([{ transform: 'translateY(9px)', opacity: 0 }, { transform: 'none', opacity: 1 }], 320);
    }
    tour.dataset.host = host;
    for (const button of nav.children) button.setAttribute('aria-current', +button.dataset.scene === index ? 'step' : 'false');
    back.disabled = !index;
    next.textContent = last ? 'Start again' : index ? 'Next →' : 'Take a seat →';
    play.textContent = autoplay ? 'Pause autoplay' : 'Autoplay';
    tour.querySelector('#tour-count').textContent = `${index + 1} / ${scenes.length} · ${label}`;
    story.innerHTML = `<div class="eyebrow">${speaker}</div><h1>${title}</h1><p>${line}</p>
      <div class="actions">${choices.map(([text], i) => `<button data-choice="${i}" aria-pressed="${selected === i}">${text}</button>`).join('')}</div>
      <div class="tour-answer">${choices[selected]?.[1] || ''}</div>`;
    room?.scene(index, host);
    narrate(choice);
  }

  function move(to, automatic = false) {
    autoplay = automatic;
    if (to >= scenes.length) answers.clear();
    index = Math.max(0, to % scenes.length);
    draw();
  }

  story.onclick = event => {
    const button = event.target.closest('[data-choice]');
    if (!button) return;
    const choice = +button.dataset.choice;
    autoplay = false;
    answers.set(index, choice);
    draw(choice);
    story.querySelectorAll('button')[choice].focus();
    const art = scenes[index][0];
    if (motion.matches && (art === 'speech' || art === 'awards')) {
      room?.bow();
      if (!room) guest.animate([{ transform: 'none' }, { transform: 'translateY(12px)' }, { transform: 'none' }], 650);
    }
    if (art === 'topics' && choice === 0) {
      answers.delete(index);
      const output = story.querySelector('.tour-answer');
      output.setAttribute('role', 'timer');
      const end = performance.now() + 20000;
      output.textContent = '20 seconds · Start with one idea.';
      countdown = setInterval(() => {
        const left = Math.ceil((end - performance.now()) / 1000);
        output.textContent = left > 0 ? left + (left === 1 ? ' second · ' : ' seconds · ') + (left > 5 ? 'Give an example.' : 'Finish your thought.') : 'Time! Thank you for sharing.';
        room?.signal(left);
        if (left <= 0) clearInterval(countdown);
      }, 1000);
    }
  };
  nav.onclick = event => {
    const button = event.target.closest('[data-scene]');
    if (button) move(+button.dataset.scene);
  };
  back.onclick = () => move(index - 1);
  next.onclick = () => move(index + 1);
  sound.onclick = () => {
    audio.muted = !audio.muted;
    sound.textContent = audio.muted ? 'Unmute' : 'Mute';
  };
  tour.querySelector('#tour-replay').onclick = () => draw();
  play.onclick = () => {
    if (!autoplay) return move(index, true);
    autoplay = false;
    clearTimeout(advance);
    play.textContent = 'Autoplay';
  };
  tour.onkeydown = event => {
    if (event.key === 'ArrowRight') next.click();
    if (event.key === 'ArrowLeft') back.click();
  };
  tour.querySelector('#tour-exit').onclick = () => tour.close();
  tour.onclose = () => {
    clearTimeout(advance);
    clearInterval(countdown);
    closed = true;
    audio.pause();
    audio.onplaying = audio.onended = null;
    room?.dispose();
    canvas.hidden = hint.hidden = true;
    fallback.style.display = '';
    delete tour.dataset.host;
    document.querySelector('.tour-launch')?.focus();
  };
  draw();
  tour.showModal();
  next.focus();
  import('./room.js').then(({ createRoom }) => {
    if (closed) return;
    room = createRoom(canvas, voiceLevel);
    canvas.hidden = hint.hidden = false;
    fallback.style.display = 'none';
    room.scene(index, tour.dataset.host);
    room.speak(!audio.paused);
  }).catch(() => { /* Keep the illustrated stage on devices without WebGL. */ });
}
