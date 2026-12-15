// Lantern Row — game state, input and the main loop.
// Modes: menu → playing → level-complete → … → win (or time-up → retry).
// Clicks land on either twin panel and are tested against the scene's
// difference registry; a find rings both panels, builds combo score and
// toasts what changed. Screenshot modes (?shot=cover|station|aquarium|win)
// freeze a deterministic mid-game tableau for the entry's contact sheet.

import { SCENES, PANEL_W, PANEL_H } from './scenes.js';
import {
  VIEW_W, VIEW_H, PANEL_X, PANEL_Y,
  drawBackdrop, drawHeader, drawPlayfield, drawToast,
  drawMenu, drawLevelComplete, drawWin, drawTimeUp,
} from './render.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const g = canvas.getContext('2d');

const DIFFICULTIES = {
  stroll: { seconds: 240, hints: 3, label: 'Stroll' },
  dash: { seconds: 120, hints: 2, label: 'Dash' },
};

const state = {
  mode: 'menu',
  difficulty: 'stroll',
  levelIndex: 0,
  scene: SCENES[0],
  foundIds: new Set(),
  wrongMarks: [],
  wrongClicks: 0,
  score: 0,
  combo: 0,
  lastFindAt: 0,
  lastFoundAt: 0,
  lastFoundId: null,
  hints: 3,
  hintTarget: null,
  hintUntil: 0,
  secondsLeft: 240,
  levelElapsed: 0,
  lastBonus: 0,
  shake: 0,
  toast: null,
  bestScore: Number(localStorage.getItem('lantern-row-best') || 0),
  menuButtons: [],
  primaryButton: null,
  frozenTime: null,
};

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.scene = SCENES[index];
  state.foundIds = new Set();
  state.wrongMarks = [];
  state.wrongClicks = 0;
  state.combo = 0;
  state.hintTarget = null;
  state.hints = DIFFICULTIES[state.difficulty].hints;
  state.secondsLeft = DIFFICULTIES[state.difficulty].seconds;
  state.levelElapsed = 0;
  state.toast = null;
  if (!keepScore) state.score = 0;
  state.mode = 'playing';
}

function startRun(difficulty) {
  state.difficulty = difficulty;
  startLevel(0, false);
  sfx.click();
}

function remainingDifferences() {
  return state.scene.differences.filter((d) => !state.foundIds.has(d.id));
}

function useHint(now) {
  if (state.mode !== 'playing' || state.hints <= 0) return;
  const left = remainingDifferences();
  if (!left.length) return;
  state.hints -= 1;
  state.hintTarget = left[Math.floor(Math.random() * left.length)];
  state.hintUntil = now + 3400;
  state.combo = 0;
  sfx.hint();
}

function completeLevel(now) {
  state.lastBonus = Math.round(state.secondsLeft) * 5;
  state.score += state.lastBonus;
  if (state.levelIndex + 1 >= SCENES.length) {
    state.mode = 'win';
    if (state.score > state.bestScore) {
      state.bestScore = state.score;
      localStorage.setItem('lantern-row-best', String(state.bestScore));
    }
    sfx.win();
  } else {
    state.mode = 'level-complete';
    sfx.levelComplete();
  }
  state.toast = null;
  void now;
}

function registerFind(difference, now) {
  state.foundIds.add(difference.id);
  state.combo = now - state.lastFindAt < 6000 ? state.combo + 1 : 1;
  state.lastFindAt = now;
  state.lastFoundAt = now;
  state.lastFoundId = difference.id;
  const points = 100 * state.combo;
  state.score += points;
  if (state.hintTarget && state.hintTarget.id === difference.id) state.hintTarget = null;
  state.toast = { text: `✓ ${difference.label}  +${points}`, at: now };
  sfx.found(state.combo);
  if (state.foundIds.size >= state.scene.differences.length) {
    setTimeout(() => completeLevel(now), 650);
  }
}

function registerWrong(x, y, now) {
  state.wrongMarks.push({ x, y, at: now });
  state.wrongClicks += 1;
  state.combo = 0;
  state.secondsLeft = Math.max(0, state.secondsLeft - 5);
  state.shake = 5;
  state.toast = { text: '✗ Nothing different there — −5 seconds', at: now };
  sfx.wrong();
}

function panelPoint(x, y) {
  for (let i = 0; i < 2; i++) {
    const ox = PANEL_X[i];
    if (x >= ox && x <= ox + PANEL_W && y >= PANEL_Y && y <= PANEL_Y + PANEL_H) {
      return { px: x - ox, py: y - PANEL_Y };
    }
  }
  return null;
}

function insideButton(x, y, button) {
  return button && x >= button.x && x <= button.x + button.w && y >= button.y && y <= button.y + button.h;
}

function onPointerDown(event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW_W;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW_H;
  const now = performance.now();
  if (state.mode === 'menu') {
    if (insideButton(x, y, state.menuButtons[0])) startRun('stroll');
    else if (insideButton(x, y, state.menuButtons[1])) startRun('dash');
    return;
  }
  if (state.mode === 'level-complete' || state.mode === 'win' || state.mode === 'time-up') {
    if (insideButton(x, y, state.primaryButton)) advance();
    return;
  }
  if (state.mode !== 'playing') return;
  if (x >= 1098 && x <= 1264 && y >= 10 && y <= 52) {
    useHint(now);
    return;
  }
  const point = panelPoint(x, y);
  if (!point) return;
  const hit = remainingDifferences().find((d) =>
    Math.hypot(point.px - d.x, point.py - d.y) <= Math.max(d.r, 26));
  if (hit) registerFind(hit, now);
  else registerWrong(x, y, now);
}

function advance() {
  if (state.mode === 'level-complete') startLevel(state.levelIndex + 1, true);
  else if (state.mode === 'win') startRun(state.difficulty);
  else if (state.mode === 'time-up') startLevel(state.levelIndex, true);
  sfx.click();
}

function onKeyDown(event) {
  const now = performance.now();
  const key = event.key.toLowerCase();
  if (key === 'm') {
    const muted = sfx.toggleMute();
    state.toast = { text: muted ? '🔇 Sound off' : '🔊 Sound on', at: now };
    return;
  }
  if (state.mode === 'menu') {
    if (key === '1') startRun('stroll');
    if (key === '2') startRun('dash');
    return;
  }
  if (key === ' ' || key === 'enter') {
    if (state.mode !== 'playing') advance();
    event.preventDefault();
    return;
  }
  if (key === 'h') useHint(now);
  if (key === 'r' && state.mode !== 'menu') startLevel(state.levelIndex, true);
  if (['1', '2', '3', '4'].includes(key) && state.mode === 'playing') {
    startLevel(Number(key) - 1, true);
  }
}

canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('keydown', onKeyDown);

// ------------------------------------------------------------- shot tableau
function applyShotMode() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (!shot) return;
  state.frozenTime = 42000;
  const tableau = (level, foundCount, secondsLeft, score, combo) => {
    startLevel(level, false);
    state.mode = 'playing';
    state.secondsLeft = secondsLeft;
    state.score = score;
    state.combo = combo;
    state.hints = 2;
    for (const d of state.scene.differences.slice(0, foundCount)) {
      state.foundIds.add(d.id);
    }
    state.lastFoundId = state.scene.differences[foundCount - 1]?.id ?? null;
    state.lastFoundAt = state.frozenTime - 400;
    state.toast = {
      text: `✓ ${state.scene.differences[foundCount - 1].label}  +${100 * combo}`,
      at: state.frozenTime - 500,
    };
  };
  if (shot === 'cover') tableau(0, 3, 187, 600, 3);
  else if (shot === 'station') tableau(1, 4, 154, 1450, 2);
  else if (shot === 'aquarium') tableau(2, 5, 121, 2300, 4);
  else if (shot === 'garden') tableau(3, 2, 203, 2900, 2);
  else if (shot === 'menu') { startLevel(0, false); state.mode = 'menu'; state.bestScore = 3400; }
  else if (shot === 'win') {
    tableau(3, 8, 96, 3650, 3);
    state.mode = 'win';
    state.bestScore = 3400;
    state.toast = null;
  }
}
applyShotMode();

// ------------------------------------------------------------------- loop
let previous = performance.now();
function frame(now) {
  const time = state.frozenTime ?? now;
  const dt = Math.min(0.05, (now - previous) / 1000);
  previous = now;
  if (state.mode === 'playing' && state.frozenTime === null) {
    state.secondsLeft -= dt;
    state.levelElapsed += dt;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      state.mode = 'time-up';
      sfx.timeUp();
    }
  }
  if (state.hintTarget && time > state.hintUntil) state.hintTarget = null;
  state.wrongMarks = state.wrongMarks.filter((m) => time - m.at < 700);
  state.shake = Math.max(0, state.shake - dt * 26);

  drawBackdrop(g, time);
  const headerState = {
    scene: state.scene,
    found: state.foundIds.size,
    total: state.scene.differences.length,
    secondsLeft: state.secondsLeft,
    score: state.score,
    combo: state.combo,
    hints: state.hints,
    levelIndex: state.levelIndex,
    levelCount: SCENES.length,
    mode: state.mode,
  };
  drawHeader(g, headerState, time);
  if (state.mode === 'menu') drawMenu(g, state, time);
  else if (state.mode === 'level-complete') drawLevelComplete(g, state, time);
  else if (state.mode === 'win') drawWin(g, state, time);
  else if (state.mode === 'time-up') drawTimeUp(g, state, time);
  else drawPlayfield(g, state, time);
  if (state.mode === 'playing') drawToast(g, state.toast, time);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
