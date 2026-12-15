// Twinlight — boot, input and the frame loop.
// The game is drawn on a fixed 1280x720 stage and letterboxed to fit
// whatever window it finds itself in; mouse coordinates are mapped back
// into stage space so clicks land where they look like they land.

import {
  G, VIEW_W, VIEW_H, PANEL_L, PANEL_R, BUTTONS,
  loadLevel, startRun, retryLevel, nextLevel, markAt, useHint,
  toggleMute, update, debugState, remainingCount,
} from './state.js';
import { PANEL_W, PANEL_H } from './scenes.js';
import { draw, overlayButtons } from './render.js';
import { applyShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const params = new URLSearchParams(location.search);
G.seed = params.get('seed') || 'twinlight';
loadLevel(0);
G.phase = 'title';
const shot = params.get('shot');
if (shot) applyShot(shot);

let view = { scale: 1, ox: 0, oy: 0 };
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  view = {
    scale,
    ox: (canvas.width - VIEW_W * scale) / 2,
    oy: (canvas.height - VIEW_H * scale) / 2,
  };
}
window.addEventListener('resize', resize);
resize();

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  const px = (event.clientX - rect.left) * (canvas.width / rect.width);
  const py = (event.clientY - rect.top) * (canvas.height / rect.height);
  return { x: (px - view.ox) / view.scale, y: (py - view.oy) / view.scale };
}

function announce() {
  const d = debugState();
  status.textContent = d.phase === 'playing'
    ? `${d.levelName}: ${d.remaining} of ${d.total} differences remain. Score ${d.score}.`
    : `Twinlight: ${d.phase}. Score ${d.score}.`;
}

function pressOverlay(id) {
  sfx.unlock();
  if (id === 'start' || id === 'again') startRun();
  else if (id === 'help') { G.helpReturn = G.phase; G.phase = 'help'; sfx.click(); }
  else if (id === 'back') { G.phase = G.helpReturn === 'help' ? 'title' : G.helpReturn; sfx.click(); }
  else if (id === 'resume') { G.phase = 'playing'; sfx.click(); }
  else if (id === 'restart') startRun();
  else if (id === 'retry') retryLevel();
  else if (id === 'next') nextLevel();
  announce();
}

function inside(b, x, y) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

canvas.addEventListener('pointermove', (event) => {
  const p = toStage(event);
  G.mouse = { x: p.x, y: p.y, inside: true };
  G.cursor.active = false;
});
canvas.addEventListener('pointerleave', () => { G.mouse.inside = false; });

canvas.addEventListener('pointerdown', (event) => {
  sfx.unlock();
  const p = toStage(event);
  G.mouse = { x: p.x, y: p.y, inside: true };

  for (const b of overlayButtons(G)) {
    if (inside(b, p.x, p.y)) { pressOverlay(b.id); return; }
  }
  if (G.phase === 'playing' || G.phase === 'paused') {
    if (inside(BUTTONS.hint, p.x, p.y)) { if (G.phase === 'playing') useHint(); announce(); return; }
    if (inside(BUTTONS.pause, p.x, p.y)) {
      G.phase = G.phase === 'paused' ? 'playing' : 'paused';
      sfx.click();
      return;
    }
    if (inside(BUTTONS.help, p.x, p.y)) {
      G.helpReturn = G.phase;
      G.phase = 'help';
      sfx.click();
      return;
    }
  }
  if (G.phase !== 'playing') return;
  for (const [side, panel] of [['L', PANEL_L], ['R', PANEL_R]]) {
    if (p.x >= panel.x && p.x <= panel.x + panel.w && p.y >= panel.y && p.y <= panel.y + panel.h) {
      markAt(side, p.x - panel.x, p.y - panel.y);
      announce();
      return;
    }
  }
});

const held = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'tab'].includes(key)) {
    event.preventDefault();
  }
  sfx.unlock();
  if (key === 'shift') { G.loupe = true; return; }
  if (event.repeat) return;
  held.add(key);

  if (key === 'm') { toggleMute(); return; }
  if (G.phase === 'title' && (key === 'enter' || key === ' ')) { startRun(); announce(); return; }
  if (G.phase === 'help' && (key === 'escape' || key === 'enter' || key === '?')) {
    pressOverlay('back');
    return;
  }
  if (G.phase === 'levelclear' && (key === 'enter' || key === ' ')) { nextLevel(); announce(); return; }
  if (G.phase === 'gameover' && (key === 'enter' || key === ' ')) { retryLevel(); announce(); return; }
  if (G.phase === 'win' && (key === 'enter' || key === ' ')) { startRun(); announce(); return; }
  if (key === 'r' && G.phase !== 'title') { startRun(); announce(); return; }
  if (key === '?') { G.helpReturn = G.phase; G.phase = 'help'; return; }

  if (G.phase === 'playing') {
    if (key === 'p' || key === 'escape') { G.phase = 'paused'; sfx.click(); return; }
    if (key === 'h') { useHint(); announce(); return; }
    if (key === 'tab') {
      G.cursor.panel = G.cursor.panel === 'L' ? 'R' : 'L';
      G.cursor.active = true;
      sfx.click();
      return;
    }
    if (key === ' ' || key === 'enter') {
      G.cursor.active = true;
      markAt(G.cursor.panel, G.cursor.x, G.cursor.y);
      announce();
      return;
    }
  } else if (G.phase === 'paused' && (key === 'p' || key === 'escape' || key === 'enter')) {
    G.phase = 'playing';
    sfx.click();
  }
});
window.addEventListener('keyup', (event) => {
  const key = event.key.toLowerCase();
  held.delete(key);
  if (key === 'shift') G.loupe = false;
});
window.addEventListener('blur', () => {
  held.clear();
  G.loupe = false;
  if (G.phase === 'playing' && !G.frozen) G.phase = 'paused';
});

function moveCursor(dt) {
  if (G.phase !== 'playing') return;
  const speed = 340 * dt;
  let dx = 0;
  let dy = 0;
  if (held.has('arrowleft') || held.has('a')) dx -= speed;
  if (held.has('arrowright') || held.has('d')) dx += speed;
  if (held.has('arrowup') || held.has('w')) dy -= speed;
  if (held.has('arrowdown') || held.has('s')) dy += speed;
  if (dx || dy) {
    G.cursor.active = true;
    G.cursor.x = Math.max(8, Math.min(PANEL_W - 8, G.cursor.x + dx));
    G.cursor.y = Math.max(8, Math.min(PANEL_H - 8, G.cursor.y + dy));
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  moveCursor(dt);
  update(dt);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0e1622';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  draw(ctx, G);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

// Test/debug surface: the play-test drives real mouse and keyboard events
// and reads this to verify the game answered correctly.
window.__game = {
  debug: debugState,
  remaining: remainingCount,
  test: {
    setTimer(seconds) { G.timer = seconds; },
    setLevel(index) { loadLevel(index); G.phase = 'playing'; },
  },
};
