// ---------- Music theory helpers ----------

const STEP_SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function noteToMidi(note) {
  const m = /^([A-G])(#?)(\d)$/.exec(note);
  if (!m) throw new Error(`Bad note: ${note}`);
  const [, letter, sharp, octaveStr] = m;
  const octave = parseInt(octaveStr, 10);
  return 12 * (octave + 1) + STEP_SEMITONE[letter] + (sharp ? 1 : 0);
}

function noteToFreq(note) {
  const midi = noteToMidi(note);
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function friendlyName(note) {
  return note.replace('#', '♯').replace(/\d/, '');
}

// ---------- Synth ----------

class PianoSynth {
  constructor() {
    this.ctx = null;
  }
  ensureCtx() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  }
  play(note, duration = 0.5) {
    const ctx = this.ensureCtx();
    const freq = noteToFreq(note);
    const t0 = ctx.currentTime;

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.value = freq;

    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.value = freq * 2;

    const gain1 = ctx.createGain();
    gain1.gain.setValueAtTime(0, t0);
    gain1.gain.linearRampToValueAtTime(0.3, t0 + 0.01);
    gain1.gain.exponentialRampToValueAtTime(0.001, t0 + duration + 0.1);

    const gain2 = ctx.createGain();
    gain2.gain.setValueAtTime(0.08, t0);
    gain2.gain.exponentialRampToValueAtTime(0.0001, t0 + duration * 0.6 + 0.05);

    osc1.connect(gain1).connect(ctx.destination);
    osc2.connect(gain2).connect(ctx.destination);
    osc1.start(t0);
    osc2.start(t0);
    osc1.stop(t0 + duration + 0.15);
    osc2.stop(t0 + duration + 0.15);
  }
}

// ---------- Song data ----------
// Each note is [noteName, beats]

const SONGS = [
  {
    id: 'hot-cross-buns',
    title: 'Hot Cross Buns',
    composer: 'Traditional',
    difficulty: 1,
    notes: [
      ['E4', 1], ['D4', 1], ['C4', 2],
      ['E4', 1], ['D4', 1], ['C4', 2],
      ['C4', 0.5], ['C4', 0.5], ['C4', 0.5], ['C4', 0.5],
      ['D4', 0.5], ['D4', 0.5], ['D4', 0.5], ['D4', 0.5],
      ['E4', 1], ['D4', 1], ['C4', 2],
    ],
  },
  {
    id: 'twinkle',
    title: 'Twinkle, Twinkle, Little Star',
    composer: 'Traditional',
    difficulty: 1,
    notes: [
      ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
      ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2],
      ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
      ['G4', 1], ['G4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 2],
      ['C4', 1], ['C4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['A4', 1], ['G4', 2],
      ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['D4', 1], ['D4', 1], ['C4', 2],
    ],
  },
  {
    id: 'mary-lamb',
    title: 'Mary Had a Little Lamb',
    composer: 'Traditional',
    difficulty: 1,
    notes: [
      ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1], ['E4', 2],
      ['D4', 1], ['D4', 1], ['D4', 2],
      ['E4', 1], ['G4', 1], ['G4', 2],
      ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1], ['E4', 1], ['E4', 1],
      ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 1], ['C4', 2],
    ],
  },
  {
    id: 'london-bridge',
    title: 'London Bridge',
    composer: 'Traditional',
    difficulty: 1,
    notes: [
      ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['D4', 1], ['E4', 1], ['F4', 2],
      ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['G4', 1], ['C4', 2],
    ],
  },
  {
    id: 'happy-birthday',
    title: 'Happy Birthday',
    composer: 'Traditional',
    difficulty: 2,
    notes: [
      ['G4', 0.5], ['G4', 0.5], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.5], ['G4', 0.5], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.5], ['G4', 0.5], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', 0.5], ['F5', 0.5], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2],
    ],
  },
  {
    id: 'jingle-bells',
    title: 'Jingle Bells',
    composer: 'James Lord Pierpont',
    difficulty: 2,
    notes: [
      ['E4', 1], ['E4', 1], ['E4', 2],
      ['E4', 1], ['E4', 1], ['E4', 2],
      ['E4', 1], ['G4', 1], ['C4', 1], ['D4', 1], ['E4', 4],
      ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1], ['F4', 1], ['E4', 1], ['E4', 1], ['E4', 0.5], ['E4', 0.5],
      ['E4', 1], ['D4', 1], ['D4', 1], ['E4', 1], ['D4', 2], ['G4', 2],
    ],
  },
  {
    id: 'ode-to-joy',
    title: 'Ode to Joy',
    composer: 'Ludwig van Beethoven',
    difficulty: 2,
    notes: [
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['E4', 1.5], ['D4', 0.5], ['D4', 2],
      ['E4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1],
      ['C4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['D4', 1.5], ['C4', 0.5], ['C4', 2],
    ],
  },
  {
    id: 'fur-elise',
    title: 'Für Elise (opening)',
    composer: 'Ludwig van Beethoven',
    difficulty: 3,
    notes: [
      ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5], ['B4', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['A4', 2],
      ['E4', 0.5], ['G#4', 0.5], ['B4', 0.5], ['C5', 1], ['E5', 1],
      ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5], ['D#5', 0.5], ['E5', 0.5], ['B4', 0.5], ['D5', 0.5], ['C5', 0.5],
      ['A4', 2],
    ],
  },
];

// ---------- Keyboard layout ----------

const WHITE_STEPS = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
const HAS_SHARP = { C: true, D: true, E: false, F: true, G: true, A: true, B: false };

function buildKeyRange() {
  const whites = [];
  for (const octave of [4, 5]) {
    for (const step of WHITE_STEPS) whites.push(`${step}${octave}`);
  }
  whites.push('C6');
  return whites;
}

const WHITE_KEYS = buildKeyRange();

const COMPUTER_KEY_MAP = {
  a: 'C4', s: 'D4', d: 'E4', f: 'F4', g: 'G4', h: 'A4', j: 'B4',
  k: 'C5', l: 'D5', ';': 'E5', "'": 'F5',
  w: 'C#4', e: 'D#4', t: 'F#4', y: 'G#4', u: 'A#4',
  o: 'C#5', p: 'D#5',
};
const REVERSE_KEY_MAP = Object.fromEntries(
  Object.entries(COMPUTER_KEY_MAP).map(([k, v]) => [v, k])
);

// ---------- App state ----------

const synth = new PianoSynth();
const scores = JSON.parse(localStorage.getItem('piano-adventures-scores') || '{}');

let currentSong = null;
let mode = 'idle'; // 'idle' | 'listening' | 'practicing'
let practiceIndex = 0;
let mistakes = 0;
let listenTimers = [];

// ---------- DOM ----------

const songListEl = document.getElementById('song-list');
const titleEl = document.getElementById('current-song-title');
const metaEl = document.getElementById('current-song-meta');
const starsEl = document.getElementById('stars');
const progressBar = document.getElementById('progress-bar');
const bannerEl = document.getElementById('banner');
const btnListen = document.getElementById('btn-listen');
const btnPractice = document.getElementById('btn-practice');
const btnStop = document.getElementById('btn-stop');
const tempoInput = document.getElementById('tempo');
const tempoValue = document.getElementById('tempo-value');
const nextNoteEl = document.getElementById('next-note');
const pianoEl = document.getElementById('piano');

// ---------- Rendering ----------

function starString(n) {
  return '⭐'.repeat(n) + '☆'.repeat(3 - n);
}

function renderSongList() {
  songListEl.innerHTML = '';
  for (const song of SONGS) {
    const card = document.createElement('button');
    card.className = 'song-card';
    card.dataset.songId = song.id;
    const best = scores[song.id] || 0;
    card.innerHTML = `
      <span class="title">${song.title}</span>
      <span class="composer">${song.composer} · ${'★'.repeat(song.difficulty)}${'☆'.repeat(3 - song.difficulty)}</span>
      <span class="card-stars">${best ? starString(best) : 'Not played yet'}</span>
    `;
    card.addEventListener('click', () => selectSong(song.id));
    songListEl.appendChild(card);
  }
}

function buildPiano() {
  pianoEl.innerHTML = '';
  for (const note of WHITE_KEYS) {
    const key = document.createElement('div');
    key.className = 'white-key';
    key.dataset.note = note;
    const shortcut = REVERSE_KEY_MAP[note];
    key.innerHTML = `<span class="key-label">${friendlyName(note)}${shortcut ? `<br>${shortcut}` : ''}</span>`;
    attachKeyEvents(key, note);
    pianoEl.appendChild(key);
  }

  for (let i = 0; i < WHITE_KEYS.length - 1; i++) {
    const whiteNote = WHITE_KEYS[i];
    const m = /^([A-G])(\d)$/.exec(whiteNote);
    const step = m[1];
    if (!HAS_SHARP[step]) continue;
    const octave = m[2];
    const sharpNote = `${step}#${octave}`;
    const key = document.createElement('div');
    key.className = 'black-key';
    key.dataset.note = sharpNote;
    key.dataset.after = whiteNote;
    const shortcut = REVERSE_KEY_MAP[sharpNote];
    key.innerHTML = `<span class="key-label">${shortcut || ''}</span>`;
    attachKeyEvents(key, sharpNote);
    pianoEl.appendChild(key);
  }

  requestAnimationFrame(layoutBlackKeys);
}

function layoutBlackKeys() {
  const pianoRect = pianoEl.getBoundingClientRect();
  document.querySelectorAll('.black-key').forEach((bk) => {
    const whiteEl = pianoEl.querySelector(`.white-key[data-note="${bk.dataset.after}"]`);
    if (!whiteEl) return;
    const wRect = whiteEl.getBoundingClientRect();
    const width = wRect.width * 0.62;
    const centerX = wRect.right - pianoRect.left;
    bk.style.width = `${width}px`;
    bk.style.left = `${centerX - width / 2}px`;
  });
}

function attachKeyEvents(el, note) {
  const trigger = (ev) => {
    ev.preventDefault();
    handleKeyPress(note);
  };
  el.addEventListener('mousedown', trigger);
  el.addEventListener('touchstart', trigger, { passive: false });
}

function keyElementsFor(note) {
  return pianoEl.querySelectorAll(`[data-note="${note}"]`);
}

function flash(note, className, duration) {
  const els = keyElementsFor(note);
  els.forEach((el) => el.classList.add(className));
  if (duration) {
    setTimeout(() => els.forEach((el) => el.classList.remove(className)), duration);
  }
}

function clearFlash(className) {
  document.querySelectorAll(`.${className}`).forEach((el) => el.classList.remove(className));
}

// ---------- Song selection ----------

function selectSong(songId) {
  stopAll();
  currentSong = SONGS.find((s) => s.id === songId);
  document.querySelectorAll('.song-card').forEach((c) => {
    c.classList.toggle('active', c.dataset.songId === songId);
  });
  titleEl.textContent = currentSong.title;
  metaEl.textContent = `${currentSong.composer} · ${currentSong.notes.length} notes`;
  starsEl.textContent = scores[songId] ? starString(scores[songId]) : '';
  progressBar.style.width = '0%';
  nextNoteEl.textContent = '–';
  hideBanner();
  btnListen.disabled = false;
  btnPractice.disabled = false;
  btnStop.disabled = true;
}

// ---------- Listen mode ----------

function playListen() {
  if (!currentSong) return;
  stopAll();
  mode = 'listening';
  btnStop.disabled = false;
  btnListen.disabled = true;
  btnPractice.disabled = true;

  const bpm = parseInt(tempoInput.value, 10);
  const beatSeconds = 60 / bpm;
  let t = 0;

  currentSong.notes.forEach(([note, beats], i) => {
    const duration = beats * beatSeconds;
    const timer = setTimeout(() => {
      synth.play(note, duration * 0.9);
      flash(note, 'active', duration * 900);
      progressBar.style.width = `${((i + 1) / currentSong.notes.length) * 100}%`;
    }, t * 1000);
    listenTimers.push(timer);
    t += duration;
  });

  const endTimer = setTimeout(() => {
    mode = 'idle';
    btnListen.disabled = false;
    btnPractice.disabled = false;
    btnStop.disabled = true;
    progressBar.style.width = '0%';
  }, t * 1000 + 100);
  listenTimers.push(endTimer);
}

function stopAll() {
  listenTimers.forEach((t) => clearTimeout(t));
  listenTimers = [];
  clearFlash('active');
  clearFlash('target');
  clearFlash('wrong');
  mode = 'idle';
  btnStop.disabled = true;
  if (currentSong) {
    btnListen.disabled = false;
    btnPractice.disabled = false;
  }
}

// ---------- Practice mode ----------

function startPractice() {
  if (!currentSong) return;
  stopAll();
  mode = 'practicing';
  practiceIndex = 0;
  mistakes = 0;
  btnStop.disabled = false;
  btnListen.disabled = true;
  btnPractice.disabled = true;
  progressBar.style.width = '0%';
  hideBanner();
  showTarget();
}

function showTarget() {
  clearFlash('target');
  const [note] = currentSong.notes[practiceIndex];
  flash(note, 'target');
  nextNoteEl.textContent = friendlyName(note);
}

function finishPractice() {
  clearFlash('target');
  const stars = mistakes === 0 ? 3 : mistakes <= 3 ? 2 : 1;
  const prevBest = scores[currentSong.id] || 0;
  if (stars > prevBest) {
    scores[currentSong.id] = stars;
    localStorage.setItem('piano-adventures-scores', JSON.stringify(scores));
  }
  starsEl.textContent = starString(scores[currentSong.id]);
  showBanner(`🎉 You played "${currentSong.title}"! ${starString(stars)}`, 'success');
  nextNoteEl.textContent = 'Done! 🎉';
  mode = 'idle';
  btnListen.disabled = false;
  btnPractice.disabled = false;
  btnStop.disabled = true;
  renderSongList();
  document.querySelector(`.song-card[data-song-id="${currentSong.id}"]`)?.classList.add('active');
}

function showBanner(text, kind) {
  bannerEl.textContent = text;
  bannerEl.className = `banner ${kind}`;
}
function hideBanner() {
  bannerEl.className = 'banner hidden';
}

// ---------- Key press handling ----------

function handleKeyPress(note) {
  synth.play(note, 0.5);
  flash(note, 'active', 200);

  if (mode !== 'practicing') return;

  const [expected] = currentSong.notes[practiceIndex];
  if (note === expected) {
    practiceIndex++;
    progressBar.style.width = `${(practiceIndex / currentSong.notes.length) * 100}%`;
    if (practiceIndex >= currentSong.notes.length) {
      finishPractice();
    } else {
      showTarget();
    }
  } else {
    mistakes++;
    flash(note, 'wrong', 300);
  }
}

// ---------- Computer keyboard ----------

window.addEventListener('keydown', (ev) => {
  if (ev.repeat) return;
  const note = COMPUTER_KEY_MAP[ev.key.toLowerCase()];
  if (!note) return;
  handleKeyPress(note);
});

// ---------- Controls ----------

btnListen.addEventListener('click', playListen);
btnPractice.addEventListener('click', startPractice);
btnStop.addEventListener('click', stopAll);
tempoInput.addEventListener('input', () => {
  tempoValue.textContent = `${tempoInput.value} bpm`;
});

let resizeRaf = null;
window.addEventListener('resize', () => {
  if (resizeRaf) cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(layoutBlackKeys);
});

// ---------- Init ----------

renderSongList();
buildPiano();
