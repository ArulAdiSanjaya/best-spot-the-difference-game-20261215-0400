// Twinlight — all drawing. Both pictures are painted by the same code;
// the right one simply receives the mutated object list, which is what
// makes the differences honest: nothing is a pasted image.

import { PANEL_W, PANEL_H } from './scenes.js';
import { VIEW_W, VIEW_H, PANEL_L, PANEL_R, BUTTONS, foundCount, remainingCount, grade } from './state.js';

const INK = 'rgba(24,28,40,0.55)';
const PAPER = '#fdf6ec';
const GOLD = '#ffd76a';
const GREEN = '#37d67a';
const RED = '#ff5a4e';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function ellipse(ctx, x, y, rx, ry, fill, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
}

function line(ctx, x1, y1, x2, y2, stroke, w = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
}

function poly(ctx, pts, fill, stroke = null) {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold', font = 'Verdana, system-ui, sans-serif') {
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

// Deterministic scatter for stars / snow / fireflies (same in both panels).
function scatter(i, salt = 0) {
  const v = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// ---------------------------------------------------------------- backgrounds
function drawBackground(ctx, G) {
  const { meta, t } = G;
  const sky = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, meta.sky[0]);
  sky.addColorStop(0.62, meta.sky[1]);
  sky.addColorStop(1, meta.sky[1]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);

  if (meta.theme === 'harbor') {
    // Distant headland + harbour wall, then the water.
    ctx.fillStyle = meta.far;
    ctx.beginPath();
    ctx.moveTo(0, 318);
    ctx.quadraticCurveTo(120, 252, 270, 300);
    ctx.quadraticCurveTo(420, 268, PANEL_W, 306);
    ctx.lineTo(PANEL_W, 340); ctx.lineTo(0, 340);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a4a';
    ctx.fillRect(0, 322, PANEL_W, 46);
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    for (let x = 8; x < PANEL_W; x += 42) ctx.fillRect(x, 322, 3, 46);
    ctx.fillRect(0, 342, PANEL_W, 3);
    const water = ctx.createLinearGradient(0, 368, 0, PANEL_H);
    water.addColorStop(0, '#2a7d96');
    water.addColorStop(1, '#14455e');
    ctx.fillStyle = water;
    ctx.fillRect(0, 368, PANEL_W, PANEL_H - 368);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 26; i++) {
      const y = 382 + (i % 6) * 20;
      const x = ((i * 97 + t * 22) % (PANEL_W + 60)) - 30;
      ctx.beginPath();
      ctx.arc(x, y, 13, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    }
    // Sun glitter path.
    ctx.fillStyle = 'rgba(255,215,106,0.20)';
    for (let i = 0; i < 12; i++) {
      const y = 378 + i * 10;
      const w = 26 + i * 7 + Math.sin(t * 2 + i) * 8;
      ctx.fillRect(148 - w / 2, y, w, 3);
    }
  } else if (meta.theme === 'market') {
    ctx.fillStyle = 'rgba(201,141,95,0.55)';
    for (let i = 0; i < 7; i++) {
      const x = i * 92 - 20;
      const h = 92 + scatter(i, 3) * 46;
      ctx.fillRect(x, 306 - h, 84, h);
      poly(ctx, [[x - 4, 306 - h], [x + 42, 306 - h - 30], [x + 88, 306 - h]], 'rgba(150,84,52,0.6)');
    }
    const ground = ctx.createLinearGradient(0, 300, 0, PANEL_H);
    ground.addColorStop(0, '#e6c491');
    ground.addColorStop(1, '#c9a06a');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 300, PANEL_W, PANEL_H - 300);
    ctx.strokeStyle = 'rgba(122,84,44,0.28)';
    ctx.lineWidth = 2;
    for (let row = 0; row < 7; row++) {
      const y = 322 + row * 27;
      for (let col = 0; col < 12; col++) {
        const x = col * 52 + (row % 2) * 26;
        ctx.beginPath();
        ctx.ellipse(x, y, 24, 11, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ellipse(ctx, 294, 452, 150, 30, 'rgba(181,80,47,0.20)');
    ellipse(ctx, 294, 452, 104, 20, 'rgba(46,125,143,0.18)');
  } else if (meta.theme === 'garden') {
    ctx.fillStyle = meta.far;
    ctx.beginPath();
    ctx.moveTo(0, 330);
    for (let x = 0; x <= PANEL_W; x += 42) {
      ctx.quadraticCurveTo(x + 21, 288 + scatter(x, 5) * 22, x + 42, 330);
    }
    ctx.lineTo(PANEL_W, 352); ctx.lineTo(0, 352);
    ctx.closePath(); ctx.fill();
    const lawn = ctx.createLinearGradient(0, 330, 0, PANEL_H);
    lawn.addColorStop(0, '#3a7d52');
    lawn.addColorStop(1, '#24543a');
    ctx.fillStyle = lawn;
    ctx.fillRect(0, 330, PANEL_W, PANEL_H - 330);
    poly(ctx, [[262, 392], [326, 392], [368, PANEL_H], [220, PANEL_H]], '#d8c49a');
    ctx.fillStyle = 'rgba(122,84,44,0.25)';
    for (let i = 0; i < 5; i++) ctx.fillRect(258 - i * 7, 412 + i * 19, 72 + i * 14, 3);
    ellipse(ctx, 110, 448, 104, 30, 'rgba(90,52,36,0.45)');
    ellipse(ctx, 482, 448, 104, 30, 'rgba(90,52,36,0.45)');
    // Fireflies, identical in both panels.
    for (let i = 0; i < 22; i++) {
      const x = scatter(i, 7) * PANEL_W + Math.sin(t * 0.7 + i * 2.1) * 9;
      const y = 210 + scatter(i, 8) * 250 + Math.cos(t * 0.9 + i) * 7;
      const glow = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.4 + i * 1.7));
      circle(ctx, x, y, 5.5, `rgba(255,233,168,${0.16 * glow})`);
      circle(ctx, x, y, 1.8, `rgba(255,243,196,${glow})`);
    }
  } else if (meta.theme === 'night') {
    for (let i = 0; i < 110; i++) {
      const x = scatter(i, 11) * PANEL_W;
      const y = scatter(i, 12) * 300;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.2 + i));
      circle(ctx, x, y, scatter(i, 13) > 0.85 ? 2 : 1.2, `rgba(255,246,216,${tw})`);
    }
    ctx.fillStyle = meta.far;
    ctx.beginPath();
    ctx.moveTo(0, 352);
    ctx.quadraticCurveTo(150, 286, 320, 338);
    ctx.quadraticCurveTo(470, 300, PANEL_W, 344);
    ctx.lineTo(PANEL_W, 380); ctx.lineTo(0, 380);
    ctx.closePath(); ctx.fill();
    const ground = ctx.createLinearGradient(0, 352, 0, PANEL_H);
    ground.addColorStop(0, '#24404e');
    ground.addColorStop(1, '#14242f');
    ctx.fillStyle = ground;
    ctx.fillRect(0, 352, PANEL_W, PANEL_H - 352);
    poly(ctx, [[236, 392], [292, 392], [330, PANEL_H], [196, PANEL_H]], 'rgba(216,201,160,0.30)');
    ctx.strokeStyle = 'rgba(120,190,150,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 34; i++) {
      const x = scatter(i, 14) * PANEL_W;
      const y = 396 + scatter(i, 15) * 96;
      line(ctx, x, y, x - 3, y - 9, 'rgba(120,190,150,0.5)', 2);
      line(ctx, x + 4, y, x + 7, y - 8, 'rgba(120,190,150,0.5)', 2);
    }
  } else {
    // winter
    ctx.fillStyle = 'rgba(143,176,216,0.65)';
    for (let i = 0; i < 9; i++) {
      const x = 24 + i * 68;
      const h = 74 + scatter(i, 21) * 40;
      poly(ctx, [[x - 26, 330], [x, 330 - h], [x + 26, 330]], 'rgba(90,130,170,0.55)');
    }
    const snow = ctx.createLinearGradient(0, 318, 0, PANEL_H);
    snow.addColorStop(0, '#ffffff');
    snow.addColorStop(1, '#d8e6f4');
    ctx.fillStyle = snow;
    ctx.fillRect(0, 318, PANEL_W, PANEL_H - 318);
    ellipse(ctx, 452, 466, 118, 26, 'rgba(150,195,230,0.55)');
    ellipse(ctx, 452, 462, 118, 24, 'rgba(210,235,250,0.7)');
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
      const x = (scatter(i, 22) * PANEL_W + t * 14 + Math.sin(t + i) * 6) % PANEL_W;
      const y = (scatter(i, 23) * PANEL_H + t * 34) % PANEL_H;
      circle(ctx, x, y, 1.6 + scatter(i, 24) * 1.8, 'rgba(255,255,255,0.85)');
    }
  }
}

// ---------------------------------------------------------------- objects
function shadow(ctx, w) {
  ellipse(ctx, 0, w * 0.62, w, w * 0.2, 'rgba(20,26,36,0.20)');
}

const PAINTERS = {
  sun(ctx, o, t) {
    ctx.save();
    ctx.rotate(t * 0.05);
    ctx.fillStyle = 'rgba(255,196,64,0.75)';
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      poly(ctx, [[30, -6], [46, 0], [30, 6]], 'rgba(255,196,64,0.75)');
    }
    ctx.restore();
    const g = ctx.createRadialGradient(-8, -8, 4, 0, 0, 34);
    g.addColorStop(0, o.c2); g.addColorStop(1, o.c);
    circle(ctx, 0, 0, 31, g);
    ctx.strokeStyle = 'rgba(180,110,20,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 31, 0, Math.PI * 2); ctx.stroke();
    if (o.variant % 2 === 1) {
      rr(ctx, -22, -9, 18, 12, 5); ctx.fillStyle = '#2e3a46'; ctx.fill();
      rr(ctx, 4, -9, 18, 12, 5); ctx.fill();
      line(ctx, -4, -5, 4, -5, '#2e3a46', 3);
    } else {
      ctx.strokeStyle = '#8a5a14'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(-10, -3, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, -3, 4.5, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
    ctx.strokeStyle = '#8a5a14'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(0, 4, 11, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    circle(ctx, -17, 7, 4.5, 'rgba(255,140,90,0.55)');
    circle(ctx, 17, 7, 4.5, 'rgba(255,140,90,0.55)');
  },
  moon(ctx, o) {
    ctx.beginPath();
    ctx.arc(0, 0, 30, -Math.PI / 3, Math.PI / 3, true);
    ctx.quadraticCurveTo(-8, 0, 15, -26);
    ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = 'rgba(150,130,80,0.55)'; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, -16, -12, 5, 'rgba(190,170,120,0.55)');
    circle(ctx, -18, 8, 4, 'rgba(190,170,120,0.5)');
    circle(ctx, -12, 16, 3.4, 'rgba(190,170,120,0.45)');
    if (o.variant % 2 === 1) {
      ctx.save(); ctx.translate(26, -22); ctx.scale(0.55, 0.55);
      PAINTERS.star(ctx, { c: GOLD, c2: '#fff6d8', variant: 0 }, 0);
      ctx.restore();
    }
  },
  cloud(ctx, o) {
    ellipse(ctx, 0, 12, 40, 12, o.c2);
    circle(ctx, -28, 4, 19, o.c);
    circle(ctx, -6, -8, 25, o.c);
    circle(ctx, 18, -4, 21, o.c);
    circle(ctx, 36, 6, 15, o.c);
    ellipse(ctx, 2, 10, 38, 11, o.c);
    ellipse(ctx, -10, -16, 17, 9, 'rgba(255,255,255,0.55)');
  },
  bird(ctx, o, t) {
    const flap = Math.sin(t * 7 + o.x) * 7;
    ellipse(ctx, 0, 2, 17, 10, o.c, -0.15);
    ellipse(ctx, 3, 5, 11, 6.5, o.c2, -0.15);
    circle(ctx, 15, -4, 7.5, o.c);
    poly(ctx, [[21, -5], [33, -2], [21, 1]], '#e9a13b');
    circle(ctx, 17, -6, 1.7, '#1c2430');
    poly(ctx, [[-14, 0], [-27, -6], [-24, 4], [-27, 9]], o.c);
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.quadraticCurveTo(2, -16 - flap, 14, -12 - flap);
    ctx.quadraticCurveTo(6, -4, 4, 2);
    ctx.closePath();
    ctx.fillStyle = shade(o.c, 42); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
  },
  balloon(ctx, o, t) {
    const sway = Math.sin(t * 1.3 + o.x * 0.05) * 3;
    ctx.save(); ctx.translate(sway, Math.sin(t * 1.7 + o.x) * 2.5);
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(-8, 44, 2, 58);
    ctx.strokeStyle = 'rgba(60,60,80,0.7)'; ctx.lineWidth = 1.8; ctx.stroke();
    ellipse(ctx, 0, 0, 25, 30, o.c);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 30, 0, 0, Math.PI * 2); ctx.clip();
    if (o.variant % 2 === 1) {
      ctx.fillStyle = o.c2;
      ctx.fillRect(-25, -30, 13, 60);
      ctx.fillRect(12, -30, 13, 60);
    } else {
      ellipse(ctx, 0, 6, 11, 24, o.c2);
    }
    ellipse(ctx, -9, -13, 7, 11, 'rgba(255,255,255,0.5)', -0.4);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 0, 25, 30, 0, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[-5, 29], [5, 29], [0, 37]], o.c);
    ctx.restore();
  },
  kite(ctx, o, t) {
    const sway = Math.sin(t * 1.6 + o.x * 0.04) * 4;
    ctx.save(); ctx.translate(sway, 0); ctx.rotate(Math.sin(t * 1.2 + o.x) * 0.07);
    poly(ctx, [[0, -34], [24, -4], [0, 30], [-24, -4]], o.c, INK);
    poly(ctx, [[0, -34], [24, -4], [0, -4]], o.c2);
    poly(ctx, [[0, 30], [-24, -4], [0, -4]], 'rgba(255,255,255,0.35)');
    line(ctx, 0, -34, 0, 30, INK, 1.6);
    line(ctx, -24, -4, 24, -4, INK, 1.6);
    ctx.beginPath();
    ctx.moveTo(0, 30);
    ctx.quadraticCurveTo(12, 52, -4, 74);
    ctx.strokeStyle = 'rgba(60,60,80,0.75)'; ctx.lineWidth = 1.8; ctx.stroke();
    const bows = o.variant % 2 === 1 ? 2 : 4;
    for (let i = 0; i < bows; i++) {
      const bx = Math.sin(i * 1.4) * 7;
      const by = 42 + i * 11;
      poly(ctx, [[bx, by], [bx - 8, by - 5], [bx - 8, by + 5]], o.c2);
      poly(ctx, [[bx, by], [bx + 8, by - 5], [bx + 8, by + 5]], o.c);
    }
    ctx.restore();
  },
  lighthouse(ctx, o, t) {
    shadow(ctx, 34);
    poly(ctx, [[-30, 74], [-16, 46], [18, 46], [32, 74]], '#6a7a88');
    const stripes = o.variant % 2 === 1 ? 4 : 3;
    for (let i = 0; i < stripes; i++) {
      const y0 = 52 - i * (86 / stripes);
      const y1 = 52 - (i + 1) * (86 / stripes);
      const w0 = 21 - i * 2.2;
      const w1 = 21 - (i + 1) * 2.2;
      poly(ctx, [[-w0, y0], [w0, y0], [w1, y1], [-w1, y1]], i % 2 ? o.c2 : o.c, INK);
    }
    rr(ctx, -17, -52, 34, 12, 3); ctx.fillStyle = '#2e3a46'; ctx.fill();
    const beam = 0.5 + 0.5 * Math.sin(t * 0.8);
    ctx.save();
    ctx.globalAlpha = 0.07 + beam * 0.06;
    poly(ctx, [[0, -62], [-150, -92], [-150, -30]], GOLD);
    poly(ctx, [[0, -62], [150, -30], [150, -92]], GOLD);
    ctx.restore();
    rr(ctx, -11, -72, 22, 20, 3); ctx.fillStyle = '#ffe9a8'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    circle(ctx, 0, -62, 6, '#fff6d8');
    poly(ctx, [[-15, -72], [0, -90], [15, -72]], '#2e3a46');
    rr(ctx, -6, 26, 12, 26, 5); ctx.fillStyle = '#4a3320'; ctx.fill();
    circle(ctx, 0, -14, 5, '#ffe9a8');
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, -14, 5, 0, Math.PI * 2); ctx.stroke();
  },
  boat(ctx, o, t) {
    const bob = Math.sin(t * 1.8 + o.x * 0.05) * 2.4;
    ctx.save(); ctx.translate(0, bob); ctx.rotate(Math.sin(t * 1.4 + o.x) * 0.018);
    line(ctx, 0, 6, 0, -62, '#6a4a2c', 4);
    poly(ctx, [[3, -60], [3, 2], [40, 2]], o.c2, INK);
    if (o.variant % 2 === 0) {
      ctx.save();
      ctx.beginPath(); ctx.moveTo(3, -60); ctx.lineTo(3, 2); ctx.lineTo(40, 2); ctx.closePath(); ctx.clip();
      ctx.fillStyle = o.c;
      ctx.fillRect(0, -34, 44, 11);
      ctx.restore();
    }
    poly(ctx, [[-3, -52], [-3, 2], [-30, 2]], 'rgba(255,255,255,0.85)', INK);
    poly(ctx, [[0, -62], [18, -56], [0, -50]], o.c);
    poly(ctx, [[-48, 8], [48, 8], [36, 34], [-34, 34]], o.c, INK);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillRect(-48, 8, 96, 6);
    for (const px of [-26, -6, 14, 32]) {
      circle(ctx, px, 22, 4.6, '#ffe9a8');
      ctx.strokeStyle = INK; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(px, 22, 4.6, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(-30, 40, 16, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(28, 42, 18, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
  },
  house(ctx, o, t) {
    shadow(ctx, 52);
    rr(ctx, -46, -16, 92, 66, 3); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    poly(ctx, [[-56, -14], [0, -56], [56, -14]], o.c2, INK);
    ctx.fillStyle = 'rgba(0,0,0,0.13)';
    poly(ctx, [[0, -56], [56, -14], [30, -14]], 'rgba(0,0,0,0.13)');
    rr(ctx, 26, -52, 13, 24, 2); ctx.fillStyle = '#8a6a5a'; ctx.fill();
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.35 + i / 3) % 1;
      circle(ctx, 32 + p * 12, -58 - p * 26, 4 + p * 6, `rgba(255,255,255,${0.55 - p * 0.45})`);
    }
    rr(ctx, -11, 12, 22, 38, 9); ctx.fillStyle = '#6a4a2c'; ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
    circle(ctx, 6, 32, 2.4, GOLD);
    const lit = o.variant % 2 === 1 ? 1 : 2;
    [[-34, 2], [24, 2]].forEach(([wx, wy], i) => {
      rr(ctx, wx, wy, 20, 22, 2);
      ctx.fillStyle = i < lit ? '#ffd76a' : '#9fc4d8';
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      line(ctx, wx + 10, wy, wx + 10, wy + 22, INK, 1.6);
      line(ctx, wx, wy + 11, wx + 20, wy + 11, INK, 1.6);
    });
    circle(ctx, 0, -28, 8, '#ffe9a8');
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -28, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e88bb0';
    for (const fx of [-36, -26, 28, 38]) circle(ctx, fx, 48, 4, fx % 2 ? '#e88bb0' : '#e4572e');
  },
  tree(ctx, o) {
    shadow(ctx, 36);
    poly(ctx, [[-7, 52], [-3, 4], [4, 4], [8, 52]], o.c2);
    line(ctx, 0, 16, -24, -8, o.c2, 6);
    line(ctx, 1, 10, 26, -14, o.c2, 6);
    circle(ctx, -30, -22, 27, o.c);
    circle(ctx, 30, -26, 28, o.c);
    circle(ctx, 0, -48, 34, o.c);
    circle(ctx, -12, -58, 18, 'rgba(255,255,255,0.16)');
    circle(ctx, 18, -40, 15, 'rgba(0,0,0,0.12)');
    if (o.variant % 2 === 0) {
      const fruit = [[-34, -34], [-8, -62], [22, -52], [38, -22], [-18, -16], [8, -28], [30, -38]];
      for (const [fx, fy] of fruit) {
        circle(ctx, fx, fy, 5, '#e4572e');
        circle(ctx, fx - 1.6, fy - 1.6, 1.7, 'rgba(255,255,255,0.75)');
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const fx = -38 + scatter(i, o.x) * 76;
        const fy = -70 + scatter(i, o.y) * 52;
        circle(ctx, fx, fy, 3, 'rgba(255,255,255,0.28)');
      }
    }
  },
  pine(ctx, o) {
    shadow(ctx, 30);
    rr(ctx, -5, 34, 10, 20, 2); ctx.fillStyle = o.c2; ctx.fill();
    const tiers = [[44, 38], [36, 8], [27, -22], [17, -50]];
    tiers.forEach(([w, y], i) => {
      poly(ctx, [[-w, y], [0, y - 40], [w, y]], i % 2 ? o.c : shade(o.c, 14), INK);
      poly(ctx, [[-w * 0.55, y - 18], [0, y - 40], [w * 0.55, y - 18]], 'rgba(255,255,255,0.35)');
    });
    if (o.variant % 2 === 1) {
      const cols = ['#e4572e', GOLD, '#7fc4d8', '#e88bb0'];
      for (let i = 0; i < 10; i++) {
        const y = -58 + i * 10;
        const x = Math.sin(i * 2.4) * (8 + i * 2.6);
        circle(ctx, x, y, 3.6, cols[i % 4]);
      }
      ctx.save(); ctx.translate(0, -96); ctx.scale(0.5, 0.5);
      PAINTERS.star(ctx, { c: GOLD, c2: '#fff6d8', variant: 0 }, 0);
      ctx.restore();
    }
  },
  lamp(ctx, o, t) {
    shadow(ctx, 16);
    line(ctx, 0, 48, 0, -34, o.c, 5);
    poly(ctx, [[-12, 50], [12, 50], [6, 38], [-6, 38]], o.c);
    const lit = o.variant % 2 === 0;
    if (lit) {
      const flicker = 0.9 + Math.sin(t * 9 + o.x) * 0.08;
      circle(ctx, 0, -44, 26 * flicker, 'rgba(255,215,106,0.20)');
      circle(ctx, 0, -44, 15, 'rgba(255,215,106,0.28)');
    }
    poly(ctx, [[-11, -58], [11, -58], [8, -32], [-8, -32]], lit ? o.c2 : '#8a97a5');
    ctx.strokeStyle = o.c; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-11, -58); ctx.lineTo(11, -58); ctx.lineTo(8, -32); ctx.lineTo(-8, -32);
    ctx.closePath(); ctx.stroke();
    poly(ctx, [[-14, -58], [0, -70], [14, -58]], o.c);
    circle(ctx, 0, -72, 3, o.c);
  },
  barrel(ctx, o) {
    shadow(ctx, 22);
    ctx.beginPath();
    ctx.moveTo(-18, -24);
    ctx.quadraticCurveTo(-24, 0, -18, 26);
    ctx.lineTo(18, 26);
    ctx.quadraticCurveTo(24, 0, 18, -24);
    ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ellipse(ctx, 0, -24, 18, 6, shade(o.c, 22));
    ctx.strokeStyle = o.c2; ctx.lineWidth = 4;
    for (const y of [-12, 4, 18]) {
      ctx.beginPath();
      ctx.moveTo(-21, y);
      ctx.quadraticCurveTo(0, y + 5, 21, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 2;
    for (const x of [-9, 0, 9]) line(ctx, x, -22, x, 24, 'rgba(0,0,0,0.18)', 2);
  },
  crate(ctx, o) {
    shadow(ctx, 26);
    rr(ctx, -26, -16, 52, 42, 3); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = o.c2; ctx.lineWidth = 3; ctx.stroke();
    line(ctx, -26, -2, 26, -2, o.c2, 3);
    line(ctx, -26, 12, 26, 12, o.c2, 3);
    line(ctx, -26, -16, 26, 26, 'rgba(122,84,44,0.4)', 3);
    const goods = o.variant % 2 === 1 ? ['#e9a13b', '#f2c14e', '#e9a13b'] : ['#e4572e', '#c9402a', '#e8843c'];
    goods.forEach((c, i) => {
      circle(ctx, -14 + i * 14, -20, 8.5, c);
      circle(ctx, -16.5 + i * 14, -23, 2.6, 'rgba(255,255,255,0.7)');
    });
  },
  cat(ctx, o, t) {
    shadow(ctx, 22);
    const tailUp = o.variant % 2 === 0;
    ctx.beginPath();
    if (tailUp) {
      ctx.moveTo(14, 18);
      ctx.quadraticCurveTo(34, 10, 30, -18 + Math.sin(t * 2.4 + o.x) * 3);
    } else {
      ctx.moveTo(14, 20);
      ctx.quadraticCurveTo(36, 26, 40, 14);
    }
    ctx.strokeStyle = o.c; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
    ellipse(ctx, 0, 12, 19, 17, o.c);
    ellipse(ctx, -2, 16, 10, 11, o.c2);
    circle(ctx, -2, -12, 15, o.c);
    poly(ctx, [[-15, -20], [-13, -34], [-4, -24]], o.c, INK);
    poly(ctx, [[3, -24], [11, -34], [13, -19]], o.c, INK);
    poly(ctx, [[-12, -22], [-11, -29], [-6, -23]], '#e8a0b4');
    poly(ctx, [[5, -23], [9, -29], [10, -21]], '#e8a0b4');
    const blink = (t + o.x * 0.01) % 3.4 > 3.25;
    if (blink) {
      line(ctx, -11, -12, -5, -12, '#2c2c38', 2);
      line(ctx, 2, -12, 8, -12, '#2c2c38', 2);
    } else {
      circle(ctx, -8, -12, 2.6, '#2c2c38');
      circle(ctx, 5, -12, 2.6, '#2c2c38');
      circle(ctx, -8.8, -13, 0.9, '#ffffff');
      circle(ctx, 4.2, -13, 0.9, '#ffffff');
    }
    poly(ctx, [[-3.5, -6], [0.5, -6], [-1.5, -3]], '#e88bb0');
    ctx.strokeStyle = 'rgba(60,40,30,0.6)'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      line(ctx, s * 8 - 1, -5, s * 20 - 1, -7, 'rgba(60,40,30,0.55)', 1.4);
      line(ctx, s * 8 - 1, -2, s * 19 - 1, -1, 'rgba(60,40,30,0.55)', 1.4);
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 3;
    for (const x of [-13, 9]) {
      ctx.beginPath(); ctx.arc(x, 8, 7, -0.6, 0.9); ctx.stroke();
    }
    ellipse(ctx, -10, 27, 8, 4.5, o.c);
    ellipse(ctx, 9, 27, 8, 4.5, o.c);
  },
  flower(ctx, o, t) {
    const sway = Math.sin(t * 1.8 + o.x * 0.09) * 2;
    ctx.save(); ctx.translate(sway, 0);
    line(ctx, 0, 26, 0, -4, '#2f7d46', 3.4);
    ellipse(ctx, -8, 14, 9, 4, '#3e9d5a', -0.6);
    ellipse(ctx, 8, 18, 9, 4, '#35904e', 0.6);
    const petals = o.variant % 2 === 1 ? 7 : 5;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, Math.cos(a) * 10, -12 + Math.sin(a) * 10, 8, 5.6, o.c, a);
    }
    circle(ctx, 0, -12, 6, o.c2);
    circle(ctx, -2, -14, 1.6, 'rgba(180,110,20,0.7)');
    circle(ctx, 2.4, -10, 1.6, 'rgba(180,110,20,0.7)');
    ctx.restore();
  },
  bush(ctx, o) {
    shadow(ctx, 32);
    circle(ctx, -24, 8, 21, o.c);
    circle(ctx, 24, 8, 21, o.c);
    circle(ctx, 0, -8, 26, o.c);
    circle(ctx, -10, -18, 13, 'rgba(255,255,255,0.15)');
    const dots = o.variant % 2 === 1 ? 4 : 9;
    for (let i = 0; i < dots; i++) {
      const x = -30 + scatter(i, o.x + 2) * 60;
      const y = -24 + scatter(i, o.y + 2) * 38;
      circle(ctx, x, y, 4, o.c2);
      circle(ctx, x - 1.2, y - 1.2, 1.3, 'rgba(255,255,255,0.8)');
    }
  },
  stall(ctx, o) {
    shadow(ctx, 56);
    line(ctx, -48, 48, -48, -30, '#7a5a3a', 6);
    line(ctx, 48, 48, 48, -30, '#7a5a3a', 6);
    rr(ctx, -52, 14, 104, 36, 3); ctx.fillStyle = '#a87c4e'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    line(ctx, -52, 26, 52, 26, 'rgba(90,58,32,0.55)', 3);
    line(ctx, -52, 38, 52, 38, 'rgba(90,58,32,0.55)', 3);
    const goods = ['#e4572e', '#e9a13b', '#4e9d5a', '#e88bb0', '#7a4a9e'];
    for (let pile = 0; pile < 3; pile++) {
      const px = -32 + pile * 32;
      for (let i = 0; i < 5; i++) {
        const gx = px - 11 + (i % 3) * 11;
        const gy = 8 - Math.floor(i / 3) * 10;
        circle(ctx, gx, gy, 7, goods[(pile * 2 + i) % goods.length]);
        circle(ctx, gx - 2, gy - 2.4, 2, 'rgba(255,255,255,0.65)');
      }
    }
    const stripes = o.variant % 2 === 1 ? 4 : 7;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-60, -26);
    ctx.lineTo(-46, -58);
    ctx.lineTo(46, -58);
    ctx.lineTo(60, -26);
    for (let i = 6; i >= 0; i--) {
      ctx.arc(-51 + i * 17, -26, 8.5, 0, Math.PI, false);
    }
    ctx.closePath();
    ctx.clip();
    for (let i = 0; i < stripes; i++) {
      ctx.fillStyle = i % 2 ? o.c2 : o.c;
      ctx.fillRect(-62 + i * (124 / stripes), -62, 124 / stripes + 1, 44);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(-62, -34, 124, 16);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-60, -26); ctx.lineTo(-46, -58); ctx.lineTo(46, -58); ctx.lineTo(60, -26);
    ctx.stroke();
  },
  clocktower(ctx, o) {
    shadow(ctx, 36);
    rr(ctx, -27, -58, 54, 128, 3); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(0,0,0,0.10)';
    ctx.fillRect(8, -58, 19, 128);
    for (let y = -44; y < 62; y += 18) line(ctx, -27, y, 27, y, 'rgba(90,58,32,0.30)', 2);
    poly(ctx, [[-34, -56], [0, -98], [34, -56]], o.c2, INK);
    line(ctx, 0, -98, 0, -112, '#2e3a46', 3);
    poly(ctx, [[0, -112], [17, -106], [0, -100]], '#e4572e');
    circle(ctx, 0, -34, 21, PAPER);
    ctx.strokeStyle = '#2e3a46'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, -34, 21, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      circle(ctx, Math.sin(a) * 16.5, -34 - Math.cos(a) * 16.5, i % 3 === 0 ? 2 : 1.2, '#2e3a46');
    }
    const hourA = o.variant % 2 === 1 ? 4.4 : 0.9;
    const minA = o.variant % 2 === 1 ? 1.2 : 5.5;
    line(ctx, 0, -34, Math.sin(hourA) * 11, -34 - Math.cos(hourA) * 11, '#2e3a46', 3.6);
    line(ctx, 0, -34, Math.sin(minA) * 16, -34 - Math.cos(minA) * 16, '#2e3a46', 2.6);
    circle(ctx, 0, -34, 2.6, '#b5502f');
    rr(ctx, -9, 34, 18, 36, 8); ctx.fillStyle = '#5a3a22'; ctx.fill();
    rr(ctx, -8, -2, 16, 20, 7); ctx.fillStyle = '#ffd76a'; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
  },
  umbrella(ctx, o) {
    shadow(ctx, 30);
    line(ctx, 0, 44, 0, -16, '#6a4a2c', 4);
    ctx.beginPath(); ctx.arc(6, 44, 7, 0, Math.PI); ctx.strokeStyle = '#6a4a2c'; ctx.lineWidth = 4; ctx.stroke();
    const segs = o.variant % 2 === 1 ? 4 : 6;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI + (i / segs) * Math.PI;
      const a1 = Math.PI + ((i + 1) / segs) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.arc(0, -18, 44, a0, a1);
      ctx.closePath();
      ctx.fillStyle = i % 2 ? o.c2 : o.c;
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
    }
    line(ctx, 0, -62, 0, -70, '#6a4a2c', 3.4);
    circle(ctx, 0, -71, 3.4, o.c);
  },
  snowman(ctx, o) {
    shadow(ctx, 30);
    circle(ctx, 0, 30, 27, o.c);
    circle(ctx, 0, -6, 20, o.c);
    circle(ctx, 0, -34, 15, o.c);
    ctx.strokeStyle = 'rgba(120,150,190,0.65)'; ctx.lineWidth = 2;
    for (const [y, r] of [[30, 27], [-6, 20], [-34, 15]]) {
      ctx.beginPath(); ctx.arc(0, y, r, 0, Math.PI * 2); ctx.stroke();
    }
    line(ctx, -17, -12, -40, -30, '#6a4a2c', 4);
    line(ctx, -32, -24, -42, -38, '#6a4a2c', 3);
    line(ctx, 17, -12, 40, -26, '#6a4a2c', 4);
    line(ctx, 32, -21, 44, -32, '#6a4a2c', 3);
    circle(ctx, -5, -38, 2.2, '#2c2c38');
    circle(ctx, 5, -38, 2.2, '#2c2c38');
    poly(ctx, [[0, -34], [17, -31], [0, -29]], '#e8843c');
    ctx.strokeStyle = '#2c2c38'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(0, -31, 7, Math.PI * 0.2, Math.PI * 0.75); ctx.stroke();
    rr(ctx, -13, -56, 26, 9, 3); ctx.fillStyle = '#2e3a46'; ctx.fill();
    rr(ctx, -9, -74, 18, 20, 3); ctx.fillStyle = '#2e3a46'; ctx.fill();
    ctx.fillStyle = o.c2; ctx.fillRect(-9, -60, 18, 6);
    rr(ctx, -15, -22, 30, 9, 4); ctx.fillStyle = o.c2; ctx.fill();
    rr(ctx, 6, -16, 9, 22, 3); ctx.fillStyle = shade(o.c2, -18); ctx.fill();
    const buttons = o.variant % 2 === 1 ? 2 : 3;
    for (let i = 0; i < buttons; i++) circle(ctx, 0, 2 + i * 13, 2.8, '#2c2c38');
  },
  gift(ctx, o) {
    shadow(ctx, 22);
    rr(ctx, -21, -8, 42, 34, 3); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, -24, -19, 48, 13, 3); ctx.fillStyle = shade(o.c, 18); ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = o.c2;
    ctx.fillRect(-4, -19, 8, 45);
    if (o.variant % 2 === 0) {
      ellipse(ctx, -9, -26, 9, 5.5, o.c2, -0.6);
      ellipse(ctx, 9, -26, 9, 5.5, o.c2, 0.6);
      circle(ctx, 0, -24, 4, shade(o.c2, -22));
    }
  },
  lantern(ctx, o, t) {
    const sway = Math.sin(t * 1.5 + o.x * 0.06) * 2.5;
    ctx.save(); ctx.translate(sway, 0);
    line(ctx, 0, -44, 0, -26, 'rgba(60,50,40,0.8)', 2);
    circle(ctx, 0, 0, 30, 'rgba(255,215,106,0.16)');
    ellipse(ctx, 0, 0, 21, 26, o.c);
    ctx.strokeStyle = 'rgba(90,40,20,0.45)'; ctx.lineWidth = 2;
    for (const f of [-0.66, -0.33, 0, 0.33, 0.66]) {
      ctx.beginPath();
      ctx.ellipse(f * 14, 0, Math.max(2, 21 * (1 - Math.abs(f))), 26, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ellipse(ctx, 0, -4, 10, 15, 'rgba(255,233,168,0.75)');
    if (o.variant % 2 === 1) {
      ctx.save(); ctx.translate(0, 0); ctx.scale(0.42, 0.42);
      PAINTERS.star(ctx, { c: '#b53a1e', c2: '#b53a1e', variant: 0 }, 0);
      ctx.restore();
    }
    rr(ctx, -9, -31, 18, 7, 2); ctx.fillStyle = '#4a3320'; ctx.fill();
    rr(ctx, -9, 24, 18, 7, 2); ctx.fillStyle = '#4a3320'; ctx.fill();
    line(ctx, 0, 31, 0, 42, '#b53a1e', 3);
    circle(ctx, 0, 45, 3.4, GOLD);
    ctx.restore();
  },
  telescope(ctx, o) {
    shadow(ctx, 34);
    line(ctx, 0, 8, -26, 48, '#5a4632', 5);
    line(ctx, 0, 8, 26, 48, '#5a4632', 5);
    line(ctx, 0, 8, 0, 50, '#6a5138', 5);
    ctx.save();
    ctx.rotate(-0.62);
    rr(ctx, -44, -11, 84, 22, 9); ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    rr(ctx, 28, -13, 16, 26, 5); ctx.fillStyle = o.c2; ctx.fill();
    ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, 44, 0, 4, 10, '#bfe6f4');
    rr(ctx, -56, -6, 14, 12, 4); ctx.fillStyle = o.c2; ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.fillRect(-40, -8, 70, 5);
    for (const x of [-22, 8]) {
      ctx.fillStyle = o.c2;
      ctx.fillRect(x, -12, 6, 24);
    }
    ctx.restore();
    circle(ctx, 0, 8, 7, o.c2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 8, 7, 0, Math.PI * 2); ctx.stroke();
  },
  planet(ctx, o) {
    circle(ctx, 0, 0, 34, 'rgba(255,233,200,0.14)');
    const g = ctx.createRadialGradient(-10, -10, 5, 0, 0, 30);
    g.addColorStop(0, o.c2); g.addColorStop(1, o.c);
    circle(ctx, 0, 0, 28, g);
    ctx.save();
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(-28, -14, 56, 7);
    ctx.fillRect(-28, 4, 56, 9);
    ctx.fillStyle = 'rgba(0,0,0,0.14)';
    ctx.fillRect(-28, 16, 56, 12);
    circle(ctx, 10, -6, 6, 'rgba(180,90,60,0.5)');
    ctx.restore();
    if (o.variant % 2 === 0) {
      ctx.save();
      ctx.rotate(-0.32);
      ctx.strokeStyle = 'rgba(246,217,192,0.9)';
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.ellipse(0, 4, 46, 13, 0, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
      ctx.strokeStyle = 'rgba(220,180,140,0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, 4, 54, 16, 0, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      ctx.restore();
    }
  },
  star(ctx, o, t) {
    const tw = 1 + Math.sin(t * 2.6 + o.x) * 0.08;
    ctx.save(); ctx.scale(tw, tw);
    circle(ctx, 0, 0, 19, 'rgba(255,233,168,0.22)');
    const points = o.variant % 2 === 1 ? 4 : 5;
    const pts = [];
    for (let i = 0; i < points * 2; i++) {
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const r = i % 2 ? 7 : 17;
      pts.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    poly(ctx, pts, o.c, 'rgba(180,130,30,0.6)');
    circle(ctx, 0, 0, 3.4, o.c2);
    ctx.restore();
  },
  fish(ctx, o, t) {
    const leap = Math.sin(t * 2.2 + o.x * 0.05) * 3;
    ctx.save(); ctx.translate(0, leap); ctx.rotate(-0.35);
    poly(ctx, [[-16, 0], [-32, -13], [-30, 12]], o.c2, INK);
    ellipse(ctx, 2, 0, 24, 13, o.c);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(2, 0, 24, 13, 0, 0, Math.PI * 2); ctx.stroke();
    if (o.variant % 2 === 0) {
      ctx.strokeStyle = o.c2; ctx.lineWidth = 4.4;
      for (const x of [-6, 4]) {
        ctx.beginPath(); ctx.arc(x, 0, 10, -1.1, 1.1); ctx.stroke();
      }
    }
    poly(ctx, [[0, -11], [10, -20], [14, -9]], o.c2);
    circle(ctx, 16, -3, 2.8, '#1c2430');
    circle(ctx, 15, -4, 1, '#ffffff');
    ctx.strokeStyle = 'rgba(30,60,80,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(20, 3, 4, Math.PI * 0.1, Math.PI * 0.7); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(0, 22, 18, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    for (const dx of [-14, 0, 15]) circle(ctx, dx, 12 + Math.abs(dx) * 0.3, 2, 'rgba(255,255,255,0.8)');
  },
  sign(ctx, o) {
    shadow(ctx, 16);
    line(ctx, 0, 42, 0, -22, o.c, 6);
    poly(ctx, [[-30, -36], [22, -36], [34, -24], [22, -12], [-30, -12]], shade(o.c, 26), INK);
    ctx.save();
    ctx.translate(-4, -24);
    ctx.scale(0.62, 0.62);
    const sym = o.variant % 3;
    if (sym === 0) PAINTERS.star(ctx, { c: o.c2, c2: o.c2, variant: 0 }, 0);
    else if (sym === 1) {
      ctx.strokeStyle = o.c2; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(-9, 2, 9, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
      ctx.beginPath(); ctx.arc(10, 2, 9, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.bezierCurveTo(-20, -2, -11, -16, 0, -7);
      ctx.bezierCurveTo(11, -16, 20, -2, 0, 14);
      ctx.fillStyle = '#e4572e'; ctx.fill();
    }
    ctx.restore();
    circle(ctx, -24, -24, 2.2, '#4a3320');
  },
  bench(ctx, o) {
    shadow(ctx, 38);
    ctx.fillStyle = o.c;
    for (const y of [-26, -14]) { rr(ctx, -42, y, 84, 8, 3); ctx.fill(); }
    rr(ctx, -44, 2, 88, 9, 3); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.6;
    for (const y of [-26, -14, 2]) { rr(ctx, y === 2 ? -44 : -42, y, y === 2 ? 88 : 84, y === 2 ? 9 : 8, 3); ctx.stroke(); }
    line(ctx, -36, -30, -36, 26, o.c2, 6);
    line(ctx, 36, -30, 36, 26, o.c2, 6);
    line(ctx, -40, 26, -30, 26, o.c2, 5);
    line(ctx, 30, 26, 40, 26, o.c2, 5);
    if (o.variant % 2 === 1) {
      rr(ctx, -16, -8, 30, 10, 3); ctx.fillStyle = '#b5502f'; ctx.fill();
      ctx.fillStyle = PAPER; ctx.fillRect(-13, -6, 24, 6);
    }
  },
  fountain(ctx, o, t) {
    shadow(ctx, 52);
    ellipse(ctx, 0, 40, 58, 17, shade(o.c, -16));
    ellipse(ctx, 0, 34, 58, 17, o.c);
    ellipse(ctx, 0, 33, 48, 12.5, o.c2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 33, 34, 8, 0, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[-9, 34], [-5, -6], [5, -6], [9, 34]], o.c, INK);
    ellipse(ctx, 0, -10, 27, 9, o.c);
    ellipse(ctx, 0, -12, 22, 6.5, o.c2);
    line(ctx, 0, -12, 0, -34, o.c, 6);
    circle(ctx, 0, -40, 8, shade(o.c, 16));
    const arcs = o.variant % 2 === 1 ? 3 : 5;
    ctx.strokeStyle = 'rgba(190,230,250,0.9)'; ctx.lineWidth = 2.6;
    for (let i = 0; i < arcs; i++) {
      const dir = arcs === 1 ? 0 : -1 + (i / (arcs - 1)) * 2;
      ctx.beginPath();
      ctx.moveTo(0, -44);
      ctx.quadraticCurveTo(dir * 30, -58, dir * 44, 26);
      ctx.stroke();
      const p = (t * 0.9 + i / arcs) % 1;
      const px = dir * 44 * p;
      const py = -44 + (26 + 44) * p * p - 16 * Math.sin(p * Math.PI);
      circle(ctx, px, py, 2.4, 'rgba(220,245,255,0.95)');
    }
    ctx.strokeStyle = 'rgba(190,230,250,0.8)'; ctx.lineWidth = 2.2;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(dir * 22, -8);
      ctx.quadraticCurveTo(dir * 38, 8, dir * 42, 30);
      ctx.stroke();
    }
  },
  mushroom(ctx, o) {
    shadow(ctx, 20);
    poly(ctx, [[-8, 26], [-5, -2], [5, -2], [9, 26]], PAPER, INK);
    ctx.beginPath();
    ctx.arc(0, 0, 26, Math.PI, 0);
    ctx.quadraticCurveTo(0, 10, -26, 0);
    ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    const spots = o.variant % 2 === 1 ? 3 : 6;
    const spotPts = [[-14, -12], [2, -19], [15, -10], [-6, -7], [10, -20], [-19, -5]];
    for (let i = 0; i < spots; i++) {
      circle(ctx, spotPts[i][0], spotPts[i][1], 3.6, o.c2);
    }
    ctx.strokeStyle = '#2f7d46'; ctx.lineWidth = 2.4;
    for (const dx of [-16, -10, 12, 18]) line(ctx, dx, 27, dx - 3, 17, '#2f7d46', 2.4);
  },
  butterfly(ctx, o, t) {
    const flap = 0.45 + Math.abs(Math.sin(t * 9 + o.x)) * 0.55;
    ctx.save(); ctx.translate(0, Math.sin(t * 2.4 + o.x) * 3);
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.scale(s * flap, 1);
      ellipse(ctx, 15, -9, 15, 10, o.c, -0.55);
      ellipse(ctx, 13, 8, 12, 8.5, shade(o.c, -22), 0.5);
      if (o.variant % 2 === 0) {
        circle(ctx, 18, -11, 4, o.c2);
        circle(ctx, 13, 8, 3, o.c2);
      }
      ctx.restore();
    }
    ellipse(ctx, 0, 0, 3.6, 13, '#3a3a46');
    circle(ctx, 0, -14, 4.4, '#3a3a46');
    ctx.strokeStyle = '#3a3a46'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(-8, -26, -13, -25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -17); ctx.quadraticCurveTo(8, -26, 13, -25); ctx.stroke();
    circle(ctx, -13, -25, 2, o.c);
    circle(ctx, 13, -25, 2, o.c);
    ctx.restore();
  },
  ferris(ctx, o, t) {
    shadow(ctx, 56);
    line(ctx, 0, 0, -46, 92, '#5a6678', 7);
    line(ctx, 0, 0, 46, 92, '#5a6678', 7);
    line(ctx, -30, 60, 30, 60, '#5a6678', 4);
    const rot = t * 0.07;
    ctx.strokeStyle = o.c; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(0, 0, 66, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(90,102,120,0.8)'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(0, 0, 50, 0, Math.PI * 2); ctx.stroke();
    const cabinCols = ['#e4572e', '#2e9d8f', GOLD, '#e88bb0', '#2e7d8f', '#7a4a9e', '#4e9d5a', '#e8843c'];
    for (let i = 0; i < 8; i++) {
      const a = rot + (i / 8) * Math.PI * 2;
      const x = Math.cos(a) * 66;
      const y = Math.sin(a) * 66;
      line(ctx, 0, 0, x, y, 'rgba(90,102,120,0.75)', 2.6);
      ctx.save();
      ctx.translate(x, y + 12);
      line(ctx, 0, -12, 0, -4, '#5a6678', 3);
      rr(ctx, -13, -5, 26, 20, 6);
      ctx.fillStyle = cabinCols[i];
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
      rr(ctx, -8, -1, 16, 9, 3);
      ctx.fillStyle = o.variant % 2 === 1 && i % 2 === 0 ? '#8a97a5' : '#ffe9a8';
      ctx.fill();
      ctx.restore();
    }
    circle(ctx, 0, 0, 11, o.c2);
    ctx.strokeStyle = INK; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.scale(0.6, 0.6);
    PAINTERS.star(ctx, { c: '#b5502f', c2: '#fff6d8', variant: 0 }, 0);
    ctx.restore();
  },
  tent(ctx, o) {
    shadow(ctx, 52);
    poly(ctx, [[-56, 48], [0, -52], [56, 48]], o.c, INK);
    poly(ctx, [[0, -52], [56, 48], [18, 48]], 'rgba(0,0,0,0.14)');
    if (o.variant % 2 === 1) {
      poly(ctx, [[-17, 48], [0, -6], [17, 48]], '#3a2c20');
      poly(ctx, [[-17, 48], [0, -6], [-3, 48]], shade(o.c, 26));
    } else {
      poly(ctx, [[-17, 48], [0, -6], [17, 48]], shade(o.c, -20), INK);
      line(ctx, 0, -6, 0, 48, INK, 2);
    }
    line(ctx, 0, -52, 0, -70, '#6a4a2c', 3.4);
    poly(ctx, [[0, -70], [22, -63], [0, -56]], o.c2);
    const cols = ['#e4572e', GOLD, '#2e9d8f', '#e88bb0'];
    for (let i = 0; i < 7; i++) {
      const x = -48 + i * 16;
      const y = 34 - Math.abs(i - 3) * -4 + Math.sin(i) * 2;
      poly(ctx, [[x - 6, y - 14], [x + 6, y - 14], [x, y]], cols[i % 4]);
    }
  },
  bee(ctx, o, t) {
    ctx.save(); ctx.translate(Math.sin(t * 3 + o.x) * 3, Math.cos(t * 4.2 + o.x) * 2.4);
    const wing = Math.sin(t * 34 + o.x) * 0.5;
    ellipse(ctx, -3, -13, 11, 6, 'rgba(220,240,250,0.8)', -0.7 + wing * 0.3);
    ellipse(ctx, 7, -13, 10, 5.4, 'rgba(220,240,250,0.65)', -0.4 - wing * 0.3);
    ellipse(ctx, 0, 0, 17, 12, o.c);
    ctx.save();
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = o.c2;
    const stripes = o.variant % 2 === 1 ? 2 : 3;
    for (let i = 0; i < stripes; i++) ctx.fillRect(-11 + i * 9, -13, 5.4, 26);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.7;
    ctx.beginPath(); ctx.ellipse(0, 0, 17, 12, 0, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[-16, -3], [-24, 0], [-16, 3]], '#3a3a46');
    circle(ctx, 12, -3, 2.4, '#2c2c38');
    ctx.strokeStyle = 'rgba(60,40,30,0.7)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(13, 2, 4, Math.PI * 0.1, Math.PI * 0.7); ctx.stroke();
    ctx.restore();
  },
  pumpkin(ctx, o) {
    shadow(ctx, 26);
    ellipse(ctx, 0, 4, 27, 21, o.c);
    ctx.strokeStyle = 'rgba(150,70,20,0.55)'; ctx.lineWidth = 2.4;
    for (const f of [-0.62, -0.3, 0, 0.3, 0.62]) {
      ctx.beginPath();
      ctx.ellipse(f * 20, 4, Math.max(3, 27 * (1 - Math.abs(f))), 21, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    poly(ctx, [[-3, -15], [2, -27], [8, -24], [4, -14]], o.c2, INK);
    if (o.variant % 2 === 1) {
      ellipse(ctx, 14, -18, 11, 5.4, '#4e9d5a', 0.5);
    }
    ellipse(ctx, -10, -4, 7, 10, 'rgba(255,255,255,0.30)', -0.4);
  },
  rock(ctx, o) {
    shadow(ctx, 28);
    poly(ctx, [[-30, 20], [-22, -8], [-4, -22], [18, -14], [30, 8], [24, 20]], o.c, INK);
    poly(ctx, [[-4, -22], [18, -14], [8, 6], [-10, 2]], shade(o.c, 20));
    poly(ctx, [[-22, -8], [-10, 2], [-14, 20], [-30, 20]], shade(o.c, -16));
    if (o.variant % 2 === 1) {
      circle(ctx, 6, -12, 4, '#4e9d5a');
      circle(ctx, -12, -2, 3, '#4e9d5a');
    }
  },
  anchor(ctx, o) {
    shadow(ctx, 22);
    ctx.strokeStyle = o.c; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -30, 8, 0, Math.PI * 2); ctx.stroke();
    line(ctx, 0, -22, 0, 30, o.c, 6.4);
    line(ctx, -19, -12, 19, -12, o.c, 5.4);
    ctx.beginPath();
    ctx.arc(0, 2, 27, Math.PI * 0.12, Math.PI * 0.88);
    ctx.strokeStyle = o.c; ctx.lineWidth = 6.4; ctx.stroke();
    poly(ctx, [[-27, 10], [-36, 22], [-18, 24]], o.c);
    poly(ctx, [[27, 10], [36, 22], [18, 24]], o.c);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2;
    line(ctx, -2, -18, -2, 24, 'rgba(255,255,255,0.35)', 2);
  },
  crab(ctx, o, t) {
    const wave = Math.sin(t * 3 + o.x) * 0.12;
    ctx.strokeStyle = shade(o.c, -24); ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(s * 14, 6 + i * 3);
        ctx.quadraticCurveTo(s * 28, 2 + i * 6, s * 32, 14 + i * 4);
        ctx.stroke();
      }
    }
    ellipse(ctx, 0, 2, 21, 14, o.c);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 2, 21, 14, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, 0, 7, 13, 7, o.c2);
    for (const s of [-1, 1]) {
      const raised = o.variant % 2 === 1 && s === 1;
      ctx.save();
      ctx.translate(s * 20, raised ? -20 : -8);
      ctx.rotate(s * (raised ? -0.5 + wave : 0.25));
      circle(ctx, 0, 0, 10, o.c);
      poly(ctx, [[s * 2, -6], [s * 16, -13], [s * 13, 0]], shade(o.c, 16), INK);
      ctx.restore();
      line(ctx, s * 14, 0, s * 20, raised ? -14 : -4, shade(o.c, -24), 5);
    }
    line(ctx, -6, -10, -7, -19, shade(o.c, -24), 3.4);
    line(ctx, 6, -10, 7, -19, shade(o.c, -24), 3.4);
    circle(ctx, -7, -21, 4, PAPER);
    circle(ctx, 7, -21, 4, PAPER);
    circle(ctx, -7, -21, 2, '#2c2c38');
    circle(ctx, 7, -21, 2, '#2c2c38');
  },
  duck(ctx, o, t) {
    const bob = Math.sin(t * 2 + o.x * 0.05) * 1.8;
    ctx.save(); ctx.translate(0, bob);
    shadow(ctx, 24);
    poly(ctx, [[-18, -2], [-32, -13], [-28, 4]], shade(o.c, -14), INK);
    ellipse(ctx, 0, 4, 24, 15, o.c);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 4, 24, 15, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, -3, 2, 14, 8.5, shade(o.c, -18), -0.25);
    circle(ctx, 17, -13, 11, o.c);
    ctx.strokeStyle = INK; ctx.stroke();
    ellipse(ctx, 29, -10, 8, 4.6, o.c2);
    circle(ctx, 19, -16, 2.2, '#2c2c38');
    circle(ctx, 18.2, -16.8, 0.8, '#ffffff');
    if (o.variant % 2 === 1) {
      poly(ctx, [[8, -21], [17, -30], [26, -21]], '#e4572e');
      circle(ctx, 17, -31, 3.4, GOLD);
    }
    ctx.restore();
  },
  owl(ctx, o, t) {
    ellipse(ctx, 0, 2, 19, 24, o.c);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 2, 19, 24, 0, 0, Math.PI * 2); ctx.stroke();
    ellipse(ctx, 0, 10, 12, 14, o.c2);
    poly(ctx, [[-16, -16], [-19, -30], [-6, -21]], o.c, INK);
    poly(ctx, [[16, -16], [19, -30], [6, -21]], o.c, INK);
    ellipse(ctx, -17, 4, 6, 15, shade(o.c, -22), 0.24);
    ellipse(ctx, 17, 4, 6, 15, shade(o.c, -22), -0.24);
    const blink = (t + o.x * 0.013) % 4.2 > 4.05;
    for (const s of [-1, 1]) {
      circle(ctx, s * 8, -11, 7.6, PAPER);
      if (blink || o.variant % 2 === 1) {
        line(ctx, s * 8 - 4.6, -11, s * 8 + 4.6, -11, '#2c2c38', 2.4);
      } else {
        circle(ctx, s * 8, -11, 3.6, '#2c2c38');
        circle(ctx, s * 8 - 1.2, -12.4, 1.2, '#ffffff');
      }
    }
    poly(ctx, [[-3.4, -4], [3.4, -4], [0, 1.6]], '#e9a13b');
    ctx.strokeStyle = 'rgba(90,64,40,0.55)'; ctx.lineWidth = 2;
    for (const y of [6, 13, 20]) {
      ctx.beginPath(); ctx.arc(0, y - 4, 8, Math.PI * 0.25, Math.PI * 0.75); ctx.stroke();
    }
    line(ctx, -8, 25, -8, 30, '#e9a13b', 3);
    line(ctx, 8, 25, 8, 30, '#e9a13b', 3);
  },
  fence(ctx, o) {
    ctx.fillStyle = o.c;
    for (let i = 0; i < 5; i++) {
      const x = -38 + i * 19;
      poly(ctx, [[x - 6, 26], [x - 6, -16], [x, -25], [x + 6, -16], [x + 6, 26]], o.c, 'rgba(90,58,32,0.5)');
    }
    ctx.fillStyle = o.c2;
    ctx.fillRect(-44, -8, 88, 7);
    ctx.fillRect(-44, 12, 88, 7);
    if (o.variant % 2 === 1) {
      circle(ctx, 0, -18, 5, '#e88bb0');
      circle(ctx, -19, -14, 4, GOLD);
      circle(ctx, 19, -14, 4, '#e4572e');
    }
  },
  shell(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(0, 16);
    ctx.arc(0, 16, 24, Math.PI * 1.08, Math.PI * 1.92);
    ctx.closePath();
    ctx.fillStyle = o.c; ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = o.c2; ctx.lineWidth = 2.4;
    for (let i = -3; i <= 3; i++) {
      const a = -Math.PI / 2 + i * 0.36;
      line(ctx, 0, 15, Math.cos(a) * 23, 15 + Math.sin(a) * 23, o.c2, 2.4);
    }
    ctx.beginPath(); ctx.arc(0, 15, 14, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    if (o.variant % 2 === 1) circle(ctx, 0, 8, 5, '#ffffff');
  },
  garland(ctx, o) {
    ctx.beginPath();
    ctx.moveTo(-105, -16);
    ctx.quadraticCurveTo(0, 34, 105, -16);
    ctx.strokeStyle = o.c; ctx.lineWidth = 6; ctx.stroke();
    const cols = ['#e4572e', GOLD, '#7fc4d8', '#e88bb0', '#4e9d5a'];
    for (let i = 0; i < 11; i++) {
      const p = i / 10;
      const x = -105 + p * 210;
      const y = -16 + Math.sin(p * Math.PI) * 38;
      circle(ctx, x, y - 4, 6.5, shade(o.c, 18));
      const ci = o.variant % 2 === 1 ? (i + 2) % cols.length : i % cols.length;
      circle(ctx, x, y + 6, 5, cols[ci]);
      circle(ctx, x - 1.6, y + 4.2, 1.6, 'rgba(255,255,255,0.85)');
    }
  },
  books(ctx, o) {
    shadow(ctx, 22);
    const cols = o.variant % 2 === 1 ? [o.c2, GOLD, o.c] : [o.c, o.c2, GOLD];
    const widths = [46, 40, 34];
    cols.forEach((c, i) => {
      const y = 16 - i * 13;
      rr(ctx, -widths[i] / 2 + (i % 2 ? 3 : -2), y - 12, widths[i], 13, 2.4);
      ctx.fillStyle = c; ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.7; ctx.stroke();
      ctx.fillStyle = PAPER;
      ctx.fillRect(-widths[i] / 2 + (i % 2 ? 3 : -2) + 4, y - 9.4, widths[i] - 8, 3);
    });
    ctx.save(); ctx.translate(14, -30); ctx.rotate(0.24);
    rr(ctx, -4, -16, 8, 20, 2); ctx.fillStyle = '#e4572e'; ctx.fill();
    ctx.restore();
  },
  teapot(ctx, o, t) {
    shadow(ctx, 24);
    ellipse(ctx, 0, 6, 25, 19, o.c);
    ctx.strokeStyle = INK; ctx.lineWidth = 1.9;
    ctx.beginPath(); ctx.ellipse(0, 6, 25, 19, 0, 0, Math.PI * 2); ctx.stroke();
    poly(ctx, [[-22, 0], [-40, -14], [-35, 4], [-21, 10]], o.c, INK);
    ctx.beginPath();
    ctx.arc(27, 4, 12, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.strokeStyle = o.c; ctx.lineWidth = 6; ctx.stroke();
    ellipse(ctx, 0, -13, 13, 5.4, shade(o.c, 20));
    circle(ctx, 0, -19, 4.4, o.c2);
    ctx.fillStyle = o.c2;
    ctx.fillRect(-25, 2, 50, 5);
    if (o.variant % 2 === 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6;
      for (const dx of [-6, 3]) {
        ctx.beginPath();
        ctx.moveTo(dx, -24);
        ctx.bezierCurveTo(dx - 5, -34, dx + 6, -40, dx + Math.sin(t * 2 + dx) * 3, -50);
        ctx.stroke();
      }
    }
  },
};

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, v));
  const r = clamp((n >> 16) + amt);
  const g = clamp(((n >> 8) & 0xff) + amt);
  const b = clamp((n & 0xff) + amt);
  return `rgb(${r},${g},${b})`;
}

function drawObject(ctx, o, t) {
  const painter = PAINTERS[o.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.s * (o.flip ? -1 : 1), o.s);
  painter(ctx, o, t);
  ctx.restore();
}

// ---------------------------------------------------------------- panels
function drawMarkers(ctx, G, side) {
  for (const d of G.diffs) {
    if (d.found) {
      const age = G.t - d.foundAt;
      const pop = age < 0.32 ? 1 + Math.sin((age / 0.32) * Math.PI) * 0.35 : 1;
      const r = Math.min(54, Math.max(27, d.r * 0.78)) * pop;
      ctx.save();
      ctx.translate(d.x, d.y);
      circle(ctx, 0, 0, r, 'rgba(55,214,122,0.13)');
      ctx.strokeStyle = GREEN;
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)';
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, r - 4.4, 0, Math.PI * 2); ctx.stroke();
      const bx = r * 0.72;
      const by = -r * 0.72;
      circle(ctx, bx, by, 11, GREEN);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(bx, by, 11, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.4, by + 4);
      ctx.lineTo(bx + 5.4, by - 4.4);
      ctx.stroke();
      ctx.restore();
    } else if (G.phase === 'gameover') {
      const r = Math.min(54, Math.max(27, d.r * 0.78));
      ctx.save();
      ctx.setLineDash([7, 6]);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 3.4;
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
  }
  if (G.hintRing && G.phase === 'playing') {
    const pulse = 1 + Math.sin(G.t * 7) * 0.13;
    const r = 46 * pulse;
    ctx.save();
    circle(ctx, G.hintRing.x, G.hintRing.y, r + 14, 'rgba(255,215,106,0.16)');
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -G.t * 34;
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.arc(G.hintRing.x, G.hintRing.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
  for (const m of G.missMarks) {
    if (m.panel !== side) continue;
    const age = G.t - m.at;
    const a = Math.max(0, 1 - age / 0.9);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = RED;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    const r = 13;
    line(ctx, m.x - r, m.y - r, m.x + r, m.y + r, RED, 5);
    line(ctx, m.x + r, m.y - r, m.x - r, m.y + r, RED, 5);
    ctx.restore();
  }
}

function drawSceneContents(ctx, G, side) {
  drawBackground(ctx, G);
  const objects = side === 'L' ? G.objects : G.rightObjects;
  const FOREGROUND = new Set(['owl', 'bird', 'butterfly', 'bee', 'balloon', 'kite']);
  const sorted = objects.slice().sort((a, b) =>
    (a.y + (FOREGROUND.has(a.kind) ? 400 : 0)) - (b.y + (FOREGROUND.has(b.kind) ? 400 : 0)));
  for (const o of sorted) drawObject(ctx, o, G.t);
  drawMarkers(ctx, G, side);
}

function drawPanel(ctx, G, panel, side, label) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 6;
  rr(ctx, panel.x - 5, panel.y - 5, panel.w + 10, panel.h + 10, 16);
  ctx.fillStyle = '#f4ead8';
  ctx.fill();
  ctx.restore();
  ctx.save();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.clip();
  ctx.translate(panel.x, panel.y);
  drawSceneContents(ctx, G, side);
  ctx.restore();
  rr(ctx, panel.x, panel.y, panel.w, panel.h, 12);
  ctx.strokeStyle = 'rgba(20,28,40,0.65)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Label chip.
  ctx.save();
  rr(ctx, panel.x + 12, panel.y + 12, side === 'L' ? 112 : 128, 30, 15);
  ctx.fillStyle = 'rgba(18,26,38,0.78)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  text(ctx, label, panel.x + 12 + (side === 'L' ? 56 : 64), panel.y + 28, 14, GOLD);
  ctx.restore();
}

// ---------------------------------------------------------------- HUD
function drawButton(ctx, b, opts = {}) {
  const { active = true, accent = false, sub = null, sweep = 0 } = opts;
  ctx.save();
  rr(ctx, b.x, b.y, b.w, b.h, 13);
  ctx.fillStyle = accent ? '#e9a13b' : 'rgba(34,48,66,0.92)';
  ctx.fill();
  if (sweep > 0) {
    ctx.save();
    rr(ctx, b.x, b.y, b.w, b.h, 13);
    ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.fillRect(b.x, b.y, b.w * sweep, b.h);
    ctx.restore();
  }
  ctx.strokeStyle = accent ? '#ffd76a' : 'rgba(160,190,220,0.55)';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 13);
  ctx.stroke();
  ctx.globalAlpha = active ? 1 : 0.45;
  text(ctx, b.label, b.x + b.w / 2, b.y + (sub ? 20 : b.h / 2 + 1), 17, accent ? '#33240a' : PAPER);
  if (sub) text(ctx, sub, b.x + b.w / 2, b.y + 40, 12.5, accent ? '#5a4210' : '#a9c4de', 'center', 'bold');
  ctx.restore();
}

function fmtTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawHud(ctx, G) {
  // Top bar.
  text(ctx, 'TWINLIGHT', 40, 34, 27, PAPER, 'left', 'bold', 'Georgia, serif');
  text(ctx, `Level ${G.level + 1} of 5 · ${G.meta.name}`, 40, 66, 16, '#a9c4de', 'left');
  text(ctx, G.meta.place, 40, 88, 13, '#7d99b5', 'left', 'normal');

  // Remaining counter — the number the whole game turns on.
  const remain = remainingCount();
  const total = G.diffs.length;
  const cx = VIEW_W / 2;
  rr(ctx, cx - 196, 14, 392, 72, 18);
  ctx.fillStyle = 'rgba(18,26,38,0.88)';
  ctx.fill();
  ctx.strokeStyle = remain === 0 ? GREEN : 'rgba(255,215,106,0.8)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  text(ctx, remain === 0 ? 'ALL FOUND!' : `${remain} difference${remain === 1 ? '' : 's'} remain`,
    cx, 40, 27, remain === 0 ? GREEN : GOLD);
  // Found pips inside the counter.
  const pipGap = 26;
  const startX = cx - ((total - 1) * pipGap) / 2;
  for (let i = 0; i < total; i++) {
    const found = G.diffs[i] && G.diffs[i].found;
    circle(ctx, startX + i * pipGap, 68, 7.5, found ? GREEN : 'rgba(255,255,255,0.18)');
    ctx.strokeStyle = found ? '#d8ffe6' : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(startX + i * pipGap, 68, 7.5, 0, Math.PI * 2); ctx.stroke();
    if (found) {
      ctx.strokeStyle = '#0d3a20'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX + i * pipGap - 3.4, 68);
      ctx.lineTo(startX + i * pipGap - 0.8, 70.8);
      ctx.lineTo(startX + i * pipGap + 3.8, 65.2);
      ctx.stroke();
    }
  }

  // Score / streak / timer on the right.
  text(ctx, 'SCORE', 1036, 26, 12.5, '#7d99b5', 'right');
  text(ctx, String(G.score), 1036, 52, 30, PAPER, 'right');
  if (G.streak >= 2) {
    text(ctx, `streak ×${G.streak}`, 1036, 80, 15, '#ffb84d', 'right');
  } else {
    text(ctx, `best streak ×${G.bestStreak}`, 1036, 80, 13, '#7d99b5', 'right', 'normal');
  }
  const lowTime = G.timer <= 15 && G.phase === 'playing';
  const timerColor = lowTime ? (Math.sin(G.t * 8) > 0 ? RED : '#ffb0a8') : PAPER;
  text(ctx, 'TIME', 1240, 26, 12.5, '#7d99b5', 'right');
  text(ctx, fmtTime(G.timer), 1240, 52, 30, timerColor, 'right');
  rr(ctx, 1072, 72, 168, 10, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, G.timer / G.timeTotal));
  if (frac > 0) {
    rr(ctx, 1072, 72, 168 * frac, 10, 5);
    ctx.fillStyle = lowTime ? RED : frac < 0.35 ? '#e9a13b' : GREEN;
    ctx.fill();
  }

  // Bottom bar: message + controls + buttons.
  if (G.message && G.t < G.messageUntil) {
    text(ctx, G.message, 40, 646, 18, PAPER, 'left');
  } else if (G.phase === 'playing') {
    text(ctx, 'Click either picture where they differ.', 40, 646, 17, '#c8d8ea', 'left');
  }
  text(ctx, 'Hold SHIFT for the brass loupe · H hint · P pause · M mute · arrows + SPACE also mark',
    40, 676, 13.5, '#7d99b5', 'left', 'normal');

  const hintCooling = Math.max(0, G.hintReadyAt - G.t);
  drawButton(ctx, BUTTONS.hint, {
    accent: G.hintsLeft > 0 && hintCooling <= 0,
    active: G.hintsLeft > 0,
    sub: G.hintsLeft <= 0 ? 'none left' : hintCooling > 0 ? `ready in ${Math.ceil(hintCooling)}s` : `${G.hintsLeft} left · −50`,
    sweep: hintCooling > 0 ? 1 - hintCooling / 10 : 0,
  });
  drawButton(ctx, { ...BUTTONS.pause, label: G.phase === 'paused' ? 'Resume' : 'Pause' });
  drawButton(ctx, BUTTONS.help);
}

// ---------------------------------------------------------------- overlays
export function overlayButtons(G) {
  const cx = VIEW_W / 2;
  if (G.phase === 'title') {
    return [
      { id: 'start', x: cx - 130, y: 556, w: 260, h: 58, label: 'Start hunting' },
      { id: 'help', x: cx - 130, y: 626, w: 260, h: 46, label: 'How to play' },
    ];
  }
  if (G.phase === 'help') return [{ id: 'back', x: cx - 110, y: 596, w: 220, h: 54, label: 'Back' }];
  if (G.phase === 'paused') {
    return [
      { id: 'resume', x: cx - 120, y: 396, w: 240, h: 56, label: 'Resume' },
      { id: 'restart', x: cx - 120, y: 466, w: 240, h: 50, label: 'Restart run' },
    ];
  }
  if (G.phase === 'levelclear') {
    return [{ id: 'next', x: cx - 140, y: 520, w: 280, h: 58, label: `Next: level ${G.level + 2}` }];
  }
  if (G.phase === 'gameover') {
    return [
      { id: 'retry', x: cx - 130, y: 500, w: 260, h: 58, label: 'Try this picture again' },
      { id: 'restart', x: cx - 130, y: 570, w: 260, h: 48, label: 'Restart whole run' },
    ];
  }
  if (G.phase === 'win') {
    return [{ id: 'again', x: cx - 130, y: 548, w: 260, h: 58, label: 'Play again' }];
  }
  return [];
}

function card(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  rr(ctx, x, y, w, h, 22);
  ctx.fillStyle = 'rgba(20,30,46,0.96)';
  ctx.fill();
  ctx.restore();
  rr(ctx, x, y, w, h, 22);
  ctx.strokeStyle = 'rgba(255,215,106,0.75)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
}

function drawOverlayButtons(ctx, G) {
  for (const b of overlayButtons(G)) {
    drawButton(ctx, b, { accent: b.id !== 'help' && b.id !== 'restart' });
  }
}

const LEVEL_ROWS = [
  ['1 · Harbor Dawn', '6 differences · 1:40'],
  ['2 · Market Noon', '8 differences · 1:55'],
  ['3 · Garden Dusk', '9 differences · 2:05'],
  ['4 · Observatory Night', '11 differences · 2:20'],
  ['5 · Winter Fair', '13 differences · 2:35'],
];

function drawTitle(ctx, G) {
  ctx.fillStyle = 'rgba(10,16,26,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  card(ctx, cx - 330, 44, 660, 648);
  text(ctx, 'TWINLIGHT', cx, 104, 58, GOLD, 'center', 'bold', 'Georgia, serif');
  text(ctx, 'a spot-the-difference hunt in five pictures', cx, 144, 18, '#c8d8ea', 'center', 'normal', 'Georgia, serif');
  text(ctx, 'Two near-identical pictures. Somewhere, small lies are hiding:', cx, 184, 16.5, PAPER, 'center', 'normal');
  text(ctx, 'a colour swapped, a cat missing, a clock telling the wrong time.', cx, 208, 16.5, PAPER, 'center', 'normal');
  text(ctx, 'Click either picture on a difference to ring it in green.', cx, 238, 16.5, '#a9e8c0', 'center', 'bold');
  LEVEL_ROWS.forEach(([name, info], i) => {
    const y = 282 + i * 40;
    rr(ctx, cx - 262, y - 17, 524, 34, 9);
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.10)';
    ctx.fill();
    text(ctx, name, cx - 238, y + 1, 16.5, PAPER, 'left');
    text(ctx, info, cx + 238, y + 1, 15, '#a9c4de', 'right', 'normal');
  });
  text(ctx, 'Streaks pay more. Misclicks cost points and seconds. The lantern hint costs 50.', cx, 508, 14.5, '#7d99b5', 'center', 'normal');
  text(ctx, 'Add ?seed=word to the address for a repeatable hunt.', cx, 532, 13.5, '#5f7c99', 'center', 'normal');
  drawOverlayButtons(ctx, G);
}

function drawHelp(ctx, G) {
  ctx.fillStyle = 'rgba(10,16,26,0.68)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  card(ctx, cx - 360, 64, 720, 604);
  text(ctx, 'How to play', cx, 118, 38, GOLD, 'center', 'bold', 'Georgia, serif');
  const rows = [
    ['Click / tap', 'Mark a difference — clicking either picture works.'],
    ['Found', '+100 points, +25 per streak step. Ring on both pictures.'],
    ['Misclick', '−25 points, −3 seconds, streak broken. Look first!'],
    ['Hint (H)', 'Lantern rings one hidden difference. −50, 10s recharge.'],
    ['SHIFT', 'Hold for the brass loupe magnifier at your mouse.'],
    ['Arrows / WASD', 'Move the brass cursor. TAB swaps picture, SPACE marks.'],
    ['P / ESC', 'Pause.   M — mute.   R — restart the run.'],
    ['Clock', 'Beat it for a time bonus of 10 points per second left.'],
    ['The lies', 'Colour swaps, missing/extra things, size & position shifts,'],
    ['', 'mirrored poses, changed details: stripes, windows, hands…'],
  ];
  rows.forEach(([k, v], i) => {
    const y = 172 + i * 40;
    text(ctx, k, cx - 322, y, 16.5, GOLD, 'left');
    text(ctx, v, cx - 104, y, 15.5, PAPER, 'left', 'normal');
  });
  drawOverlayButtons(ctx, G);
}

function drawPaused(ctx, G) {
  ctx.fillStyle = 'rgba(10,16,26,0.62)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  card(ctx, cx - 250, 216, 500, 330);
  text(ctx, 'Paused', cx, 284, 44, GOLD, 'center', 'bold', 'Georgia, serif');
  text(ctx, `${G.meta.name} — ${remainingCount()} of ${G.diffs.length} differences still hiding.`,
    cx, 332, 16.5, '#c8d8ea', 'center', 'normal');
  text(ctx, 'The clock is holding its breath.', cx, 360, 15, '#7d99b5', 'center', 'normal');
  drawOverlayButtons(ctx, G);
}

function statRow(ctx, cx, y, label, value) {
  text(ctx, label, cx - 190, y, 17, '#a9c4de', 'left', 'normal');
  text(ctx, value, cx + 190, y, 18, PAPER, 'right');
}

function drawLevelClear(ctx, G) {
  ctx.fillStyle = 'rgba(10,16,26,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  const s = G.clearStats || {};
  card(ctx, cx - 300, 150, 600, 448);
  text(ctx, 'Picture solved!', cx, 212, 44, GREEN, 'center', 'bold', 'Georgia, serif');
  text(ctx, `${s.name} — every difference ringed.`, cx, 254, 17, '#c8d8ea', 'center', 'normal');
  statRow(ctx, cx, 306, 'Time left', fmtTime(s.timeLeft || 0));
  statRow(ctx, cx, 344, 'Time bonus', `+${s.timeBonus || 0}`);
  statRow(ctx, cx, 382, 'Best streak', `×${s.bestStreak || 0}`);
  statRow(ctx, cx, 420, 'Accuracy so far', `${s.accuracy || 100}%`);
  line(ctx, cx - 190, 452, cx + 190, 452, 'rgba(255,215,106,0.5)', 2);
  statRow(ctx, cx, 482, 'Score', String(s.score || G.score));
  drawOverlayButtons(ctx, G);
}

function drawGameOver(ctx, G) {
  ctx.fillStyle = 'rgba(26,10,12,0.58)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  const s = G.clearStats || {};
  card(ctx, cx - 310, 156, 620, 482);
  text(ctx, 'Time\u2019s up', cx, 222, 46, RED, 'center', 'bold', 'Georgia, serif');
  text(ctx, `${s.name} keeps its secrets — for now.`, cx, 264, 17, '#e8c8c4', 'center', 'normal');
  text(ctx, `You found ${s.found} of ${s.total}. The rest are ringed in dashed red`, cx, 306, 16.5, PAPER, 'center', 'normal');
  text(ctx, 'behind this card. Study them, then try again.', cx, 332, 16.5, PAPER, 'center', 'normal');
  statRow(ctx, cx, 386, 'Score kept', String(G.scoreAtLevelStart));
  statRow(ctx, cx, 424, 'Best streak', `×${G.bestStreak}`);
  drawOverlayButtons(ctx, G);
}

function drawWin(ctx, G) {
  ctx.fillStyle = 'rgba(10,20,16,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const cx = VIEW_W / 2;
  card(ctx, cx - 320, 110, 640, 520);
  text(ctx, 'All five pictures solved!', cx, 176, 42, GOLD, 'center', 'bold', 'Georgia, serif');
  text(ctx, grade(), cx, 224, 24, GREEN, 'center', 'bold', 'Georgia, serif');
  const acc = G.clicks ? Math.round(((G.clicks - G.misclicks) / G.clicks) * 100) : 100;
  statRow(ctx, cx, 286, 'Final score', String(G.score));
  statRow(ctx, cx, 326, 'Differences found', '47 of 47');
  statRow(ctx, cx, 366, 'Best streak', `×${G.bestStreak}`);
  statRow(ctx, cx, 406, 'Accuracy', `${acc}%  (${G.misclicks} misclick${G.misclicks === 1 ? '' : 's'})`);
  statRow(ctx, cx, 446, 'Hints used', String(G.hintsUsed));
  statRow(ctx, cx, 486, 'Hunting time', fmtTime(G.runTime));
  drawOverlayButtons(ctx, G);
}

// ---------------------------------------------------------------- frame
function drawCursorAndLoupe(ctx, G) {
  if (G.phase !== 'playing') return;
  // Keyboard brass cursor.
  if (G.cursor.active) {
    const panel = G.cursor.panel === 'L' ? PANEL_L : PANEL_R;
    const x = panel.x + G.cursor.x;
    const y = panel.y + G.cursor.y;
    ctx.save();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - 25, y, x - 10, y, GOLD, 2.6);
    line(ctx, x + 10, y, x + 25, y, GOLD, 2.6);
    line(ctx, x, y - 25, x, y - 10, GOLD, 2.6);
    line(ctx, x, y + 10, x, y + 25, GOLD, 2.6);
    circle(ctx, x, y, 2.4, GOLD);
    ctx.restore();
  }
  // Mouse ring + optional loupe.
  const { x, y, inside } = G.mouse;
  if (!inside) return;
  const inL = x >= PANEL_L.x && x <= PANEL_L.x + PANEL_L.w && y >= PANEL_L.y && y <= PANEL_L.y + PANEL_L.h;
  const inR = x >= PANEL_R.x && x <= PANEL_R.x + PANEL_R.w && y >= PANEL_R.y && y <= PANEL_R.y + PANEL_R.h;
  if (!inL && !inR) return;
  if (G.loupe) {
    const panel = inL ? PANEL_L : PANEL_R;
    const side = inL ? 'L' : 'R';
    const lx = x - panel.x;
    const ly = y - panel.y;
    const R = 96;
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 16;
    circle(ctx, x, y, R, '#101820');
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, R - 5, 0, Math.PI * 2); ctx.clip();
    ctx.translate(x, y);
    ctx.scale(1.9, 1.9);
    ctx.translate(-lx, -ly);
    drawSceneContents(ctx, G, side);
    ctx.restore();
    ctx.strokeStyle = '#c9a44a';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(x, y, R - 2, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,216,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, R - 7, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x + R * 0.68, y + R * 0.68, x + R * 1.08, y + R * 1.08, '#8a6a2c', 13);
    circle(ctx, x, y, 2.6, 'rgba(255,215,106,0.95)');
  } else {
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(x, y, 14, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,28,40,0.55)';
    ctx.beginPath(); ctx.arc(x, y, 15.8, 0, Math.PI * 2); ctx.stroke();
    circle(ctx, x, y, 1.8, 'rgba(255,255,255,0.9)');
    ctx.restore();
  }
}

export function draw(ctx, G) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  bg.addColorStop(0, '#1b2a3e');
  bg.addColorStop(1, '#0e1622');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 60; i++) {
    const x = scatter(i, 31) * VIEW_W;
    const y = scatter(i, 32) * VIEW_H;
    circle(ctx, x, y, 1.1, 'rgba(200,216,234,0.16)');
  }
  ctx.save();
  if (G.shake > 0) {
    const m = G.shake * 14;
    ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m);
  }
  drawPanel(ctx, G, PANEL_L, 'L', 'ORIGINAL');
  drawPanel(ctx, G, PANEL_R, 'R', 'THE TWIN ?');
  // Versus badge between the panels.
  circle(ctx, VIEW_W / 2, 356, 21, '#e9a13b');
  ctx.strokeStyle = '#fff3c4'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(VIEW_W / 2, 356, 21, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'vs', VIEW_W / 2, 357, 17, '#33240a', 'center', 'bold', 'Georgia, serif');
  ctx.restore();

  if (G.phase !== 'title' && G.phase !== 'help') drawHud(ctx, G);
  drawCursorAndLoupe(ctx, G);

  if (G.phase === 'title') drawTitle(ctx, G);
  else if (G.phase === 'help') drawHelp(ctx, G);
  else if (G.phase === 'paused') drawPaused(ctx, G);
  else if (G.phase === 'levelclear') drawLevelClear(ctx, G);
  else if (G.phase === 'gameover') drawGameOver(ctx, G);
  else if (G.phase === 'win') drawWin(ctx, G);

  for (const c of G.confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.c;
    ctx.fillRect(-c.w / 2, -c.w / 4, c.w, c.w / 2);
    ctx.restore();
  }
}
