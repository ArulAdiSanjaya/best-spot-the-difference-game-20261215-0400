// Twinlight — staged screenshot presets (?shot=cover etc.).
// Each preset puts the game into a real, reachable state, then freezes
// the simulation so the render cannot decay before capture. Animation
// time is pinned too, so every capture of a preset is identical.

import { G, loadLevel, startRun } from './state.js';

function markFound(n) {
  G.diffs.slice(0, n).forEach((d, i) => {
    d.found = true;
    d.foundAt = G.t - 2 - i * 0.4; // settled rings, no pop mid-capture
  });
}

const PRESETS = {
  // The cover: Market Noon mid-hunt — four ringed, four still hiding,
  // streak hot, clock comfortable, hint ready.
  cover() {
    startRun();
    G.score = 1450;
    loadLevel(1);
    G.score = 1450;
    G.scoreAtLevelStart = 900;
    markFound(4);
    G.streak = 4;
    G.bestStreak = 5;
    G.clicks = 9;
    G.misclicks = 1;
    G.timer = 74;
    G.message = `Found ${G.diffs[3].label}! +175 · streak ×4 · 4 to go`;
    G.messageUntil = G.t + 99;
    G.mouse = { x: 640, y: 356, inside: false };
  },
  // Title card over the harbour picture.
  title() {
    loadLevel(0);
    G.phase = 'title';
    G.timer = G.timeTotal;
  },
  // Observatory Night with the lantern hint glowing on one difference.
  night() {
    startRun();
    loadLevel(3);
    G.score = 3680;
    G.scoreAtLevelStart = 2900;
    markFound(6);
    G.streak = 3;
    G.bestStreak = 6;
    G.clicks = 24;
    G.misclicks = 2;
    G.timer = 63;
    G.hintsLeft = 1;
    G.hintsUsed = 1;
    const target = G.diffs.find((d) => !d.found);
    G.hintRing = { diffId: target.id, x: target.x, y: target.y, until: G.t + 999 };
    G.message = 'The lantern glows around one difference… −50 points.';
    G.messageUntil = G.t + 99;
  },
  // Garden Dusk solved: every ring on show plus the clear card.
  clear() {
    startRun();
    loadLevel(2);
    G.score = 2740;
    G.scoreAtLevelStart = 1750;
    markFound(G.diffs.length);
    G.streak = 9;
    G.bestStreak = 9;
    G.clicks = 21;
    G.misclicks = 1;
    G.timer = 48;
    G.clearStats = {
      level: 3, name: G.meta.name, timeLeft: 48, timeBonus: 480,
      score: 2740, bestStreak: 9, accuracy: 95,
    };
    G.phase = 'levelclear';
    G.message = '';
    G.messageUntil = 0;
  },
};

export function applyShot(name) {
  const preset = PRESETS[name];
  if (!preset) return false;
  G.t = 12.5; // a pleasant fixed moment for waves, beams and fireflies
  preset();
  G.frozen = true;
  window.__shotReady = true;
  return true;
}
