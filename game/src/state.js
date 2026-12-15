// Twinlight — game state and rules.
// One run is five picture pairs. Each level hides a set of mutations in
// the right-hand picture; click either picture on a difference to mark it.

import { LEVELS, PANEL_W, PANEL_H, buildScene } from './scenes.js';
import { makeRng } from './rng.js';
import { sfx, setMuted, isMuted } from './audio.js';

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const PANEL_L = { x: 36, y: 106, w: PANEL_W, h: PANEL_H };
export const PANEL_R = { x: 656, y: 106, w: PANEL_W, h: PANEL_H };

export const BUTTONS = {
  hint: { x: 952, y: 628, w: 128, h: 54, label: 'Hint' },
  pause: { x: 1092, y: 628, w: 72, h: 54, label: 'Pause' },
  help: { x: 1172, y: 628, w: 72, h: 54, label: 'Help' },
};

const VARIANT_KINDS = new Set([
  'lighthouse', 'boat', 'house', 'tree', 'stall', 'balloon', 'umbrella',
  'clocktower', 'flower', 'ferris', 'tent', 'snowman', 'sign', 'kite',
  'planet', 'fountain', 'gift', 'lamp', 'star', 'mushroom', 'pine',
  'garland', 'lantern', 'cat', 'owl', 'duck', 'crab', 'books', 'teapot',
]);
const FLIP_KINDS = new Set([
  'boat', 'cat', 'duck', 'crab', 'bird', 'kite', 'telescope', 'sign',
  'owl', 'fish', 'butterfly', 'bee', 'house', 'bench', 'tree', 'pine',
]);
const NO_VANISH = new Set(['sun', 'moon', 'planet', 'garland', 'ferris']);
const ALT_PALETTE = ['#e4572e', '#2e9d8f', '#e9a13b', '#7a4a9e', '#2e7d8f', '#e88bb0', '#4e9d5a', '#b5502f'];

export const G = {
  phase: 'title',
  helpReturn: 'title',
  seed: 'twinlight',
  level: 0,
  meta: LEVELS[0],
  objects: [],
  rightObjects: [],
  diffs: [],
  score: 0,
  scoreAtLevelStart: 0,
  streak: 0,
  bestStreak: 0,
  clicks: 0,
  misclicks: 0,
  hintsUsed: 0,
  hintsLeft: 3,
  hintReadyAt: 0,
  hintRing: null,
  timer: 0,
  timeTotal: 1,
  runTime: 0,
  t: 0,
  frozen: false,
  message: '',
  messageUntil: 0,
  missMarks: [],
  confetti: [],
  mouse: { x: 640, y: 360, inside: false },
  cursor: { panel: 'L', x: PANEL_W / 2, y: PANEL_H / 2, active: false },
  loupe: false,
  lastTickSecond: -1,
  clearStats: null,
  muted: false,
  shake: 0,
};

function say(text, seconds = 2.6) {
  G.message = text;
  G.messageUntil = G.t + seconds;
}

function mutationOptions(obj) {
  // Landmarks (big) only ever change colour or detail: a clock tower that
  // grows by a third, or slides sideways, is not a fair hiding place.
  const opts = obj.big ? ['color'] : ['color', 'shift'];
  if (!obj.big && !NO_VANISH.has(obj.kind)) opts.push('missing', 'extra');
  if (!obj.big && obj.kind !== 'ferris' && obj.kind !== 'garland') opts.push('size');
  if (VARIANT_KINDS.has(obj.kind)) opts.push('variant', 'variant');
  if (FLIP_KINDS.has(obj.kind)) opts.push('flip');
  return opts;
}

function chooseDifferences(objects, count, rng) {
  // Greedy spread: differences should never huddle together, or one click
  // would feel like it found two. Relax the spacing only if we must.
  const pool = rng.shuffle(objects.filter((o) => o.kind !== 'garland'));
  for (const minDist of [104, 88, 72, 58]) {
    const chosen = [];
    for (const obj of pool) {
      if (chosen.length >= count) break;
      if (obj.x < 34 || obj.x > PANEL_W - 34 || obj.y < 30 || obj.y > PANEL_H - 26) continue;
      if (chosen.every((c) => Math.hypot(c.x - obj.x, c.y - obj.y) >= minDist)) chosen.push(obj);
    }
    if (chosen.length >= count) return chosen;
  }
  return pool.slice(0, count);
}

function applyMutations(objects, chosen, rng, levelIndex) {
  const typeBag = rng.shuffle(['color', 'missing', 'variant', 'shift', 'extra', 'size', 'flip', 'variant', 'color', 'shift', 'missing', 'variant', 'size']);
  const diffs = [];
  const rightById = new Map(objects.map((o) => [o.id, { ...o }]));
  const leftHidden = new Set();

  chosen.forEach((obj, i) => {
    const options = mutationOptions(obj);
    let type = typeBag[i % typeBag.length];
    if (!options.includes(type)) type = rng.pick(options);
    const right = rightById.get(obj.id);
    const diff = {
      id: i + 1, objId: obj.id, type, label: obj.label,
      x: obj.x, y: obj.y, found: false, foundAt: -10,
      r: Math.max(24, obj.r * (0.92 - levelIndex * 0.045)),
    };
    if (type === 'color') {
      right.c = obj.alt || rng.pick(ALT_PALETTE.filter((c) => c !== obj.c));
    } else if (type === 'missing') {
      rightById.delete(obj.id);
    } else if (type === 'extra') {
      leftHidden.add(obj.id);
    } else if (type === 'size') {
      const f = rng.chance(0.5) ? 0.7 : 1.38;
      right.s = obj.s * f;
      right.r = obj.r * f;
    } else if (type === 'shift') {
      const ang = rng.range(0, Math.PI * 2);
      const dist = rng.range(21, 30);
      right.x = Math.max(30, Math.min(PANEL_W - 30, obj.x + Math.cos(ang) * dist));
      right.y = Math.max(28, Math.min(PANEL_H - 24, obj.y + Math.sin(ang) * dist));
      diff.x = (obj.x + right.x) / 2;
      diff.y = (obj.y + right.y) / 2;
      diff.r = Math.max(diff.r, dist * 0.95);
    } else if (type === 'flip') {
      right.flip = !obj.flip;
    } else if (type === 'variant') {
      right.variant = obj.variant + 1;
    }
    diffs.push(diff);
  });

  return {
    diffs,
    leftObjects: objects.filter((o) => !leftHidden.has(o.id)),
    rightObjects: [...rightById.values()],
  };
}

export function loadLevel(levelIndex) {
  const rng = makeRng(`${G.seed}::level-${levelIndex + 1}`);
  const { meta, objects } = buildScene(levelIndex, rng);
  const chosen = chooseDifferences(objects, meta.diffs, rng);
  const { diffs, leftObjects, rightObjects } = applyMutations(objects, chosen, rng, levelIndex);
  G.level = levelIndex;
  G.meta = meta;
  G.objects = leftObjects;
  G.rightObjects = rightObjects;
  G.diffs = diffs;
  G.timer = meta.time;
  G.timeTotal = meta.time;
  G.hintsLeft = meta.hints;
  G.hintReadyAt = 0;
  G.hintRing = null;
  G.missMarks = [];
  G.streak = 0;
  G.scoreAtLevelStart = G.score;
  G.lastTickSecond = -1;
  G.cursor = { panel: 'L', x: PANEL_W / 2, y: PANEL_H / 2, active: false };
}

export function foundCount() { return G.diffs.filter((d) => d.found).length; }
export function remainingCount() { return G.diffs.length - foundCount(); }

export function startRun() {
  G.score = 0;
  G.clicks = 0;
  G.misclicks = 0;
  G.hintsUsed = 0;
  G.bestStreak = 0;
  G.runTime = 0;
  G.confetti = [];
  loadLevel(0);
  G.phase = 'playing';
  say(`Level 1 — ${G.meta.name}. Find ${G.diffs.length} differences!`, 3.4);
  sfx.start();
}

export function retryLevel() {
  G.score = G.scoreAtLevelStart;
  loadLevel(G.level);
  G.phase = 'playing';
  say(`${G.meta.name} again — ${G.diffs.length} differences, fresh clock.`, 3);
  sfx.start();
}

export function nextLevel() {
  if (G.level >= LEVELS.length - 1) return;
  loadLevel(G.level + 1);
  G.phase = 'playing';
  say(`Level ${G.level + 1} — ${G.meta.name}. ${G.diffs.length} differences hide here.`, 3.4);
  sfx.start();
}

function spawnConfetti(n = 90) {
  const colors = ['#ffd76a', '#e4572e', '#2e9d8f', '#e88bb0', '#7fc4d8', '#b48ce8'];
  for (let i = 0; i < n; i++) {
    G.confetti.push({
      x: 120 + Math.random() * (VIEW_W - 240),
      y: -20 - Math.random() * 160,
      vx: (Math.random() - 0.5) * 60,
      vy: 90 + Math.random() * 130,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 7,
      w: 6 + Math.random() * 7,
      c: colors[i % colors.length],
    });
  }
}

function completeLevel() {
  const timeBonus = Math.round(G.timer) * 10;
  G.score += timeBonus;
  G.clearStats = {
    level: G.level + 1,
    name: G.meta.name,
    timeLeft: Math.ceil(G.timer),
    timeBonus,
    score: G.score,
    bestStreak: G.bestStreak,
    accuracy: G.clicks ? Math.round(((G.clicks - G.misclicks) / G.clicks) * 100) : 100,
  };
  if (G.level >= LEVELS.length - 1) {
    G.phase = 'win';
    spawnConfetti(160);
    sfx.win();
  } else {
    G.phase = 'levelclear';
    spawnConfetti(90);
    sfx.levelClear();
  }
}

export function grade() {
  const acc = G.clicks ? (G.clicks - G.misclicks) / G.clicks : 1;
  if (G.score >= 5200 && acc >= 0.85) return 'S — Twinlight Master';
  if (G.score >= 4300) return 'A — Sharp-eyed';
  if (G.score >= 3400) return 'B — Keen observer';
  if (G.score >= 2400) return 'C — Warming up';
  return 'D — The pictures win this time';
}

// Click in panel space on either picture. Returns what happened.
export function markAt(panel, x, y) {
  if (G.phase !== 'playing') return 'ignored';
  G.clicks++;
  let best = null;
  let bestDist = Infinity;
  for (const d of G.diffs) {
    if (d.found) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  if (best) {
    best.found = true;
    best.foundAt = G.t;
    const gained = 100 + Math.min(G.streak, 10) * 25;
    G.score += gained;
    G.streak++;
    G.bestStreak = Math.max(G.bestStreak, G.streak);
    if (G.hintRing && G.hintRing.diffId === best.id) G.hintRing = null;
    sfx.found(G.streak);
    const left = remainingCount();
    if (left === 0) {
      say('That was the last one!', 2);
      completeLevel();
    } else {
      say(`Found ${best.label}! +${gained}${G.streak >= 3 ? `  ·  streak ×${G.streak}` : ''}  ·  ${left} to go`, 2.4);
    }
    return 'found';
  }
  // Misclick: small score and time penalty, streak broken.
  G.misclicks++;
  G.streak = 0;
  G.score = Math.max(0, G.score - 25);
  G.timer = Math.max(0, G.timer - 3);
  G.shake = 0.28;
  G.missMarks.push({ panel, x, y, at: G.t });
  sfx.miss();
  say('Not there — −25 points, −3 seconds.', 1.8);
  if (G.timer <= 0) gameOver();
  return 'miss';
}

export function useHint() {
  if (G.phase !== 'playing') return false;
  if (G.hintsLeft <= 0) { say('No hints left in this picture.', 2); return false; }
  if (G.t < G.hintReadyAt) {
    say(`The lantern needs ${Math.ceil(G.hintReadyAt - G.t)}s to recharge.`, 1.8);
    return false;
  }
  const unfound = G.diffs.filter((d) => !d.found);
  if (!unfound.length) return false;
  const target = unfound[Math.floor(Math.random() * unfound.length)];
  G.hintsLeft--;
  G.hintsUsed++;
  G.score = Math.max(0, G.score - 50);
  G.hintReadyAt = G.t + 10;
  G.hintRing = { diffId: target.id, x: target.x, y: target.y, until: G.t + 2.8 };
  sfx.hint();
  say('The lantern glows around one difference… −50 points.', 2.4);
  return true;
}

function gameOver() {
  G.phase = 'gameover';
  G.clearStats = {
    level: G.level + 1,
    name: G.meta.name,
    found: foundCount(),
    total: G.diffs.length,
    score: G.score,
  };
  sfx.gameOver();
}

export function toggleMute() {
  G.muted = !G.muted;
  setMuted(G.muted);
  say(G.muted ? 'Sound off.' : 'Sound on.', 1.4);
  return G.muted;
}
export function mutedNow() { return isMuted(); }

export function update(dt) {
  if (G.frozen) return;
  G.t += dt;
  if (G.shake > 0) G.shake = Math.max(0, G.shake - dt);
  G.missMarks = G.missMarks.filter((m) => G.t - m.at < 0.9);
  if (G.hintRing && G.t > G.hintRing.until) G.hintRing = null;
  for (const c of G.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vr * dt;
  }
  G.confetti = G.confetti.filter((c) => c.y < VIEW_H + 30);

  if (G.phase === 'playing') {
    G.runTime += dt;
    G.timer -= dt;
    const sec = Math.ceil(G.timer);
    if (sec <= 10 && sec > 0 && sec !== G.lastTickSecond) {
      G.lastTickSecond = sec;
      sfx.tick();
    }
    if (G.timer <= 0) {
      G.timer = 0;
      gameOver();
    }
  }
}

export function debugState() {
  return {
    phase: G.phase,
    level: G.level + 1,
    levelName: G.meta.name,
    found: foundCount(),
    total: G.diffs.length,
    remaining: remainingCount(),
    score: G.score,
    streak: G.streak,
    bestStreak: G.bestStreak,
    timer: Math.round(G.timer * 10) / 10,
    hintsLeft: G.hintsLeft,
    clicks: G.clicks,
    misclicks: G.misclicks,
    muted: G.muted,
    cursor: { ...G.cursor },
    diffs: G.diffs.map((d) => ({ id: d.id, x: Math.round(d.x), y: Math.round(d.y), r: Math.round(d.r), type: d.type, label: d.label, found: d.found })),
    panelL: { ...PANEL_L },
    panelR: { ...PANEL_R },
  };
}
