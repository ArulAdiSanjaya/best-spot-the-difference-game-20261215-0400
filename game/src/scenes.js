// Twinlight — the five picture pairs.
// Every scene is a hand-composed list of drawn objects in panel space
// (588 x 500). The left picture draws the list as-is; the right picture
// draws the same list with a handful of mutations applied (see state.js).
// Positions get a small seeded jitter so ?seed= reshuffles the details
// without ever breaking the composition.

export const PANEL_W = 588;
export const PANEL_H = 500;

export const LEVELS = [
  {
    name: 'Harbor Dawn', place: 'the little port of Brinemere',
    diffs: 6, time: 100, hints: 3, theme: 'harbor',
    sky: ['#2e5f8a', '#f2b880'], far: '#3d6e8f', ground: '#1d5f74',
    blurb: 'Fishing boats, gulls and one very smug cat.',
  },
  {
    name: 'Market Noon', place: 'the square at Tallowgate',
    diffs: 8, time: 115, hints: 3, theme: 'market',
    sky: ['#7ec8e3', '#fdf3d8'], far: '#c98d5f', ground: '#d9b380',
    blurb: 'Awnings, fruit piles and a clock that lies.',
  },
  {
    name: 'Garden Dusk', place: 'the walled garden behind the library',
    diffs: 9, time: 125, hints: 3, theme: 'garden',
    sky: ['#4a4e8f', '#f0a868'], far: '#3c5a4a', ground: '#2f6b46',
    blurb: 'Fireflies, mushrooms and the fountain keeper.',
  },
  {
    name: 'Observatory Night', place: 'the hill above Cinderwick',
    diffs: 11, time: 140, hints: 2, theme: 'night',
    sky: ['#101736', '#3a4a8f'], far: '#232c52', ground: '#1c2b3a',
    blurb: 'Planets, lanterns and an owl on duty.',
  },
  {
    name: 'Winter Fair', place: 'the frozen green at Hollymere',
    diffs: 13, time: 155, hints: 2, theme: 'winter',
    sky: ['#5a7fb8', '#e8f0fa'], far: '#8fb0d8', ground: '#eef4fb',
    blurb: 'The big wheel, hot chestnuts and thirteen lies.',
  },
];

const RADIUS = {
  sun: 40, moon: 36, cloud: 44, bird: 24, balloon: 36, kite: 32,
  lighthouse: 46, boat: 54, house: 56, tree: 46, pine: 42, lamp: 28,
  barrel: 26, crate: 26, cat: 26, flower: 21, bush: 32, stall: 58,
  clocktower: 50, umbrella: 38, snowman: 36, gift: 24, lantern: 24,
  telescope: 38, planet: 36, star: 19, fish: 24, sign: 28, bench: 36,
  fountain: 46, mushroom: 24, butterfly: 21, ferris: 74, tent: 50,
  bee: 17, pumpkin: 26, rock: 28, anchor: 26, crab: 24, duck: 26,
  owl: 24, fence: 38, shell: 19, garland: 40, books: 24, teapot: 24,
};

let nextId = 1;
function O(kind, x, y, s, c, c2, opts = {}) {
  return {
    id: nextId++, kind, x, y, s: s || 1, c, c2: c2 || '#ffffff',
    alt: opts.alt || null, flip: !!opts.flip, variant: opts.variant || 0,
    big: !!opts.big, still: !!opts.still,
    r: (RADIUS[kind] || 26) * (s || 1),
    label: opts.label || kind,
  };
}

// Small seeded jitter, applied to everything except big landmarks so the
// skyline never wobbles into nonsense.
function jitter(objects, rng, amt = 4) {
  for (const o of objects) {
    if (o.big || o.still) continue;
    o.x += rng.range(-amt, amt);
    o.y += rng.range(-amt, amt);
  }
  return objects;
}

function harbor(rng) {
  nextId = 1;
  const o = [
    O('sun', 148, 80, 1.05, '#ffd76a', '#fff3c4', { alt: '#ffb84d', label: 'the morning sun' }),
    O('cloud', 250, 64, 1, '#ffffff', '#f6d9c0', { alt: '#ffe9d2', label: 'a dawn cloud' }),
    O('cloud', 452, 96, 0.8, '#fff4e6', '#f2c9a8', { label: 'a small cloud' }),
    O('cloud', 540, 52, 0.62, '#ffffff', '#f6d9c0', { label: 'a far cloud' }),
    O('bird', 180, 120, 1, '#33526b', '#ffffff', { label: 'a gull' }),
    O('bird', 330, 92, 0.8, '#33526b', '#ffffff', { flip: true, label: 'a gull' }),
    O('bird', 492, 150, 0.9, '#40627e', '#ffffff', { label: 'a gull' }),
    O('bird', 70, 168, 0.7, '#40627e', '#ffffff', { flip: true, label: 'a gull' }),
    O('lighthouse', 516, 238, 1.15, '#e4572e', '#fdf6ec', { big: true, label: 'the lighthouse' }),
    O('house', 92, 268, 1, '#f4e3c8', '#b5502f', { big: true, label: 'the harbour house' }),
    O('house', 214, 282, 0.82, '#dbe9f2', '#3d6e8f', { big: true, label: 'the blue cottage' }),
    O('tree', 316, 272, 0.95, '#3e7d4e', '#7a4a2b', { label: 'the harbour pine' }),
    O('lamp', 160, 330, 1, '#2e3a46', '#ffd76a', { label: 'a dock lamp' }),
    O('lamp', 428, 330, 1, '#2e3a46', '#ffd76a', { label: 'a dock lamp' }),
    O('boat', 150, 402, 1.15, '#b5502f', '#fdf6ec', { label: 'the red fishing boat' }),
    O('boat', 356, 428, 0.95, '#2e7d8f', '#ffe9a8', { flip: true, label: 'the teal boat' }),
    O('boat', 500, 386, 0.62, '#e9a13b', '#fdf6ec', { label: 'the little dinghy' }),
    O('barrel', 56, 356, 1, '#8a5a33', '#5f3d22', { alt: '#a06a3a', label: 'a barrel' }),
    O('barrel', 96, 362, 0.85, '#96653a', '#5f3d22', { label: 'a barrel' }),
    O('crate', 262, 356, 1, '#c99a5b', '#8a5a33', { label: 'a fish crate' }),
    O('crate', 470, 352, 0.9, '#c99a5b', '#8a5a33', { label: 'a fish crate' }),
    O('cat', 300, 348, 1, '#e8843c', '#fdf6ec', { alt: '#5a5a66', label: 'the dock cat' }),
    O('anchor', 392, 350, 1, '#46586a', '#2e3a46', { label: 'the old anchor' }),
    O('fish', 228, 452, 1, '#7fc4d8', '#2e7d8f', { label: 'a leaping fish' }),
    O('fish', 452, 462, 0.85, '#f2b880', '#b5502f', { flip: true, label: 'a leaping fish' }),
    O('crab', 84, 462, 1, '#e4572e', '#b53a1e', { alt: '#c9402a', label: 'a crab' }),
    O('shell', 520, 458, 1, '#f6c9d8', '#e88bb0', { label: 'a shell' }),
    O('sign', 196, 338, 0.9, '#7a4a2b', '#fdf6ec', { label: 'the pier sign' }),
    O('bush', 36, 322, 0.9, '#3e7d4e', '#e4572e', { label: 'a harbour bush' }),
    O('rock', 548, 340, 1, '#7d8a96', '#5a6672', { label: 'a harbour rock' }),
    O('kite', 392, 128, 0.9, '#e4572e', '#ffd76a', { alt: '#2e9d8f', label: 'a kite' }),
    O('balloon', 54, 164, 0.7, '#e88bb0', '#fdf6ec', { label: 'a stray balloon' }),
  ];
  for (let i = 0; i < 6; i++) {
    o.push(O('flower', 40 + i * 26 + rng.range(-3, 3), 316 + rng.range(-2, 2), 0.7,
      ['#e4572e', '#ffd76a', '#e88bb0'][i % 3], '#fff3c4', { label: 'a dock flower' }));
  }
  return jitter(o, rng);
}

function market(rng) {
  nextId = 1;
  const o = [
    O('sun', 524, 70, 0.95, '#ffd76a', '#fff3c4', { label: 'the noon sun' }),
    O('cloud', 120, 58, 0.9, '#ffffff', '#dceef8', { label: 'a cloud' }),
    O('cloud', 330, 84, 0.7, '#ffffff', '#dceef8', { label: 'a cloud' }),
    O('bird', 226, 110, 0.8, '#5a6a7a', '#ffffff', { label: 'a pigeon' }),
    O('bird', 448, 128, 0.7, '#5a6a7a', '#ffffff', { flip: true, label: 'a pigeon' }),
    O('clocktower', 294, 196, 1.2, '#c98d5f', '#8a4a2b', { big: true, label: 'the clock tower' }),
    O('house', 84, 230, 1.05, '#f7e8ce', '#b5502f', { big: true, label: 'the baker\u2019s house' }),
    O('house', 500, 234, 1, '#f2d8d8', '#7a4a6b', { big: true, label: 'the pink house' }),
    O('house', 178, 252, 0.8, '#dbe9f2', '#3d6e8f', { big: true, label: 'the blue house' }),
    O('house', 410, 254, 0.78, '#e6f0d8', '#4e7d3e', { big: true, label: 'the green house' }),
    O('stall', 104, 368, 1.1, '#e4572e', '#fdf6ec', { big: true, alt: '#2e9d8f', label: 'the fruit stall' }),
    O('stall', 294, 382, 1.15, '#2e7d8f', '#fdf6ec', { big: true, alt: '#e9a13b', label: 'the cloth stall' }),
    O('stall', 484, 368, 1.1, '#7a4a9e', '#fdf6ec', { big: true, alt: '#e4572e', label: 'the spice stall' }),
    O('tree', 196, 330, 0.9, '#4e9d5a', '#7a4a2b', { label: 'the square tree' }),
    O('tree', 398, 332, 0.85, '#3e8d4e', '#7a4a2b', { label: 'the square tree' }),
    O('lamp', 36, 330, 1, '#2e3a46', '#ffe9a8', { label: 'a square lamp' }),
    O('lamp', 552, 330, 1, '#2e3a46', '#ffe9a8', { label: 'a square lamp' }),
    O('umbrella', 196, 418, 1, '#e9a13b', '#fdf6ec', { alt: '#e4572e', label: 'a market umbrella' }),
    O('umbrella', 398, 422, 0.9, '#2e9d8f', '#fdf6ec', { label: 'a market umbrella' }),
    O('barrel', 52, 440, 1, '#8a5a33', '#5f3d22', { label: 'a barrel' }),
    O('crate', 150, 452, 1, '#c99a5b', '#8a5a33', { label: 'an apple crate' }),
    O('crate', 448, 452, 1, '#c99a5b', '#8a5a33', { label: 'a melon crate' }),
    O('cat', 294, 458, 0.95, '#5a5a66', '#fdf6ec', { alt: '#e8843c', label: 'the market cat' }),
    O('sign', 240, 446, 0.9, '#7a4a2b', '#fdf6ec', { label: 'a price sign' }),
    O('sign', 352, 448, 0.85, '#7a4a2b', '#ffe9a8', { flip: true, label: 'a price sign' }),
    O('pumpkin', 96, 462, 1, '#e8843c', '#4e7d3e', { label: 'a pumpkin' }),
    O('pumpkin', 500, 464, 0.85, '#e8843c', '#4e7d3e', { label: 'a pumpkin' }),
    O('balloon', 150, 140, 0.85, '#e4572e', '#fdf6ec', { alt: '#2e7d8f', label: 'a balloon' }),
    O('balloon', 438, 156, 0.75, '#ffd76a', '#e4572e', { label: 'a balloon' }),
    O('kite', 66, 150, 0.8, '#2e9d8f', '#ffd76a', { label: 'a kite' }),
    O('bench', 294, 330, 0.9, '#8a5a33', '#5f3d22', { label: 'the square bench' }),
    O('bush', 24, 300, 0.85, '#4e9d5a', '#e88bb0', { label: 'a square bush' }),
    O('bush', 564, 302, 0.85, '#4e9d5a', '#ffd76a', { label: 'a square bush' }),
    O('duck', 196, 466, 0.9, '#fdf6ec', '#e9a13b', { label: 'a lost duck' }),
    O('books', 356, 340, 0.9, '#b5502f', '#2e7d8f', { label: 'a stack of books' }),
  ];
  for (let i = 0; i < 5; i++) {
    o.push(O('flower', 60 + i * 118, 486, 0.75,
      ['#e88bb0', '#ffd76a', '#e4572e', '#b48ce8', '#ffffff'][i], '#fff3c4',
      { label: 'a square flower' }));
  }
  return jitter(o, rng);
}

function garden(rng) {
  nextId = 1;
  const o = [
    O('sun', 500, 92, 0.9, '#ffb84d', '#ffe9c4', { alt: '#ff9d5c', label: 'the setting sun' }),
    O('moon', 84, 70, 0.8, '#f4ead0', '#d8c9a0', { label: 'the early moon' }),
    O('cloud', 250, 66, 0.9, '#8a7fb8', '#f0a868', { label: 'a dusk cloud' }),
    O('cloud', 396, 110, 0.7, '#7a6fae', '#e8986a', { label: 'a dusk cloud' }),
    O('bird', 170, 120, 0.8, '#3a3a5e', '#f0a868', { label: 'a swift' }),
    O('bird', 330, 150, 0.7, '#3a3a5e', '#f0a868', { flip: true, label: 'a swift' }),
    O('fountain', 294, 356, 1.25, '#9fb8c8', '#7fc4d8', { big: true, label: 'the fountain' }),
    O('tree', 84, 262, 1.25, '#2f6b46', '#5f3d22', { label: 'the old apple tree' }),
    O('tree', 504, 266, 1.15, '#356b4a', '#5f3d22', { label: 'the pear tree' }),
    O('house', 294, 236, 0.9, '#e8dcc8', '#6b4a7a', { big: true, label: 'the library' }),
    O('lamp', 170, 330, 1, '#2e3a46', '#ffd76a', { label: 'a garden lamp' }),
    O('lamp', 418, 330, 1, '#2e3a46', '#ffd76a', { label: 'a garden lamp' }),
    O('bench', 150, 428, 1, '#7a5a3a', '#5f3d22', { label: 'the reading bench' }),
    O('bench', 442, 428, 1, '#7a5a3a', '#5f3d22', { flip: true, label: 'the reading bench' }),
    O('cat', 214, 452, 1, '#3a3a46', '#fdf6ec', { alt: '#e8843c', label: 'the library cat' }),
    O('mushroom', 66, 420, 1.1, '#e4572e', '#fdf6ec', { alt: '#7a4a9e', label: 'a mushroom' }),
    O('mushroom', 522, 424, 0.95, '#e4572e', '#fdf6ec', { label: 'a mushroom' }),
    O('mushroom', 120, 462, 0.8, '#e88bb0', '#fdf6ec', { label: 'a mushroom' }),
    O('butterfly', 196, 240, 1, '#b48ce8', '#ffd76a', { alt: '#e88bb0', label: 'a butterfly' }),
    O('butterfly', 404, 210, 0.9, '#7fc4d8', '#fdf6ec', { flip: true, label: 'a butterfly' }),
    O('bee', 140, 300, 1, '#ffd76a', '#3a3a46', { label: 'a bee' }),
    O('bee', 452, 300, 0.9, '#ffd76a', '#3a3a46', { flip: true, label: 'a bee' }),
    O('bush', 36, 352, 1, '#2f6b46', '#e88bb0', { label: 'a rose bush' }),
    O('bush', 552, 352, 1, '#2f6b46', '#ffd76a', { label: 'a rose bush' }),
    O('sign', 294, 452, 0.9, '#7a4a2b', '#fdf6ec', { label: 'the garden sign' }),
    O('teapot', 376, 456, 1, '#7a4a9e', '#fdf6ec', { alt: '#2e9d8f', label: 'a forgotten teapot' }),
    O('books', 104, 466, 0.95, '#2e7d8f', '#b5502f', { label: 'a stack of books' }),
    O('lantern', 240, 300, 0.9, '#e9a13b', '#ffe9a8', { label: 'a paper lantern' }),
    O('lantern', 352, 296, 0.85, '#e4572e', '#ffe9a8', { label: 'a paper lantern' }),
    O('duck', 294, 414, 0.8, '#fdf6ec', '#e9a13b', { label: 'the fountain duck' }),
    O('fence', 120, 340, 1, '#a8845c', '#7a5a3a', { label: 'a fence run' }),
    O('fence', 472, 340, 1, '#a8845c', '#7a5a3a', { label: 'a fence run' }),
    O('pumpkin', 486, 466, 0.9, '#e8843c', '#4e7d3e', { label: 'a pumpkin' }),
    O('rock', 40, 470, 0.9, '#7d8a96', '#5a6672', { label: 'a garden rock' }),
  ];
  const petals = ['#e88bb0', '#ffd76a', '#b48ce8', '#ffffff', '#e4572e', '#7fc4d8'];
  for (let i = 0; i < 8; i++) {
    o.push(O('flower', 44 + i * 72 + rng.range(-6, 6), 392 + (i % 2) * 66,
      0.8, petals[i % petals.length], '#fff3c4', { label: 'a garden flower' }));
  }
  return jitter(o, rng);
}

function night(rng) {
  nextId = 1;
  const o = [
    O('moon', 104, 86, 1.15, '#f4ead0', '#d8c9a0', { alt: '#ffe9b8', label: 'the moon' }),
    O('planet', 452, 92, 1.05, '#e8a87c', '#f6d9c0', { alt: '#8fb8d8', label: 'the ringed planet' }),
    O('planet', 318, 66, 0.6, '#8fb8d8', '#dbe9f2', { label: 'a small planet' }),
    O('cloud', 230, 120, 0.85, '#2c3866', '#46589e', { label: 'a night cloud' }),
    O('cloud', 530, 168, 0.7, '#2c3866', '#46589e', { label: 'a night cloud' }),
    O('house', 150, 300, 1.15, '#d8d2e8', '#3a4a8f', { big: true, label: 'the observatory' }),
    O('telescope', 356, 330, 1.2, '#c9a44a', '#7a5a2b', { label: 'the great telescope' }),
    O('pine', 56, 330, 1.15, '#1f4a3a', '#3a2a1e', { label: 'a hill pine' }),
    O('pine', 528, 322, 1.25, '#1f4a3a', '#3a2a1e', { label: 'a hill pine' }),
    O('pine', 452, 356, 0.9, '#26543f', '#3a2a1e', { label: 'a hill pine' }),
    O('owl', 528, 246, 1, '#8a6a4a', '#f4ead0', { alt: '#6a5a8a', label: 'the duty owl' }),
    O('lamp', 250, 392, 1, '#2e3a46', '#ffd76a', { label: 'a path lamp' }),
    O('lamp', 478, 416, 0.95, '#2e3a46', '#ffd76a', { label: 'a path lamp' }),
    O('lantern', 120, 428, 1, '#e9a13b', '#ffe9a8', { label: 'a lantern' }),
    O('lantern', 300, 452, 0.9, '#e4572e', '#ffe9a8', { label: 'a lantern' }),
    O('lantern', 420, 466, 0.85, '#2e9d8f', '#ffe9a8', { label: 'a lantern' }),
    O('cat', 210, 462, 0.95, '#2c2c38', '#f4ead0', { alt: '#8a6a4a', label: 'the astronomer\u2019s cat' }),
    O('bench', 150, 404, 0.95, '#5a4632', '#3a2a1e', { label: 'the stargazing bench' }),
    O('sign', 356, 430, 0.9, '#7a4a2b', '#f4ead0', { label: 'the hill sign' }),
    O('books', 96, 466, 0.9, '#3a4a8f', '#b5502f', { label: 'a stack of star charts' }),
    O('mushroom', 540, 452, 0.9, '#7a4a9e', '#f4ead0', { label: 'a glow mushroom' }),
    O('mushroom', 44, 446, 0.8, '#4a6ab8', '#f4ead0', { label: 'a glow mushroom' }),
    O('rock', 268, 344, 0.9, '#5a6678', '#3a4452', { label: 'a hill rock' }),
    O('bush', 36, 392, 0.9, '#1f4a3a', '#b48ce8', { label: 'a night bush' }),
    O('kite', 196, 180, 0.75, '#b48ce8', '#ffd76a', { label: 'a night kite' }),
    O('balloon', 548, 84, 0.65, '#e88bb0', '#fdf6ec', { label: 'a stray balloon' }),
    O('bird', 372, 156, 0.75, '#8fa8d8', '#f4ead0', { label: 'a nightjar' }),
    O('fence', 120, 362, 0.95, '#6a5138', '#4a3826', { label: 'a fence run' }),
    O('teapot', 486, 462, 0.9, '#3a4a8f', '#f4ead0', { label: 'a cocoa pot' }),
  ];
  for (let i = 0; i < 10; i++) {
    o.push(O('star', 36 + i * 58 + rng.range(-14, 14), 44 + rng.range(0, 150),
      rng.range(0.42, 0.72), '#ffe9a8', '#fff6d8', { label: 'a bright star' }));
  }
  return jitter(o, rng, 3);
}

function winter(rng) {
  nextId = 1;
  const o = [
    O('sun', 84, 76, 0.85, '#ffe9b8', '#fff6d8', { label: 'the pale sun' }),
    O('cloud', 250, 62, 0.9, '#ffffff', '#d8e6f4', { label: 'a snow cloud' }),
    O('cloud', 470, 92, 0.75, '#ffffff', '#d8e6f4', { label: 'a snow cloud' }),
    O('ferris', 160, 248, 1.25, '#b5502f', '#ffd76a', { big: true, label: 'the big wheel' }),
    O('house', 452, 262, 1, '#f4e3c8', '#7a3a2b', { big: true, label: 'the fair house' }),
    O('house', 336, 286, 0.8, '#dbe9f2', '#3d5a7a', { big: true, label: 'the blue house' }),
    O('tent', 500, 384, 1.05, '#2e7d5a', '#fdf6ec', { big: true, alt: '#b5502f', label: 'the chestnut tent' }),
    O('stall', 84, 404, 1, '#e4572e', '#fdf6ec', { big: true, label: 'the cocoa stall' }),
    O('stall', 268, 412, 0.95, '#2e7d8f', '#fdf6ec', { big: true, alt: '#7a4a9e', label: 'the toy stall' }),
    O('snowman', 392, 420, 1.15, '#ffffff', '#e4572e', { alt: '#f2f6fc', label: 'the fair snowman' }),
    O('pine', 36, 300, 1.1, '#2a5a44', '#3a2a1e', { label: 'a snowy pine' }),
    O('pine', 556, 306, 1.05, '#2a5a44', '#3a2a1e', { label: 'a snowy pine' }),
    O('pine', 300, 330, 0.85, '#32654c', '#3a2a1e', { label: 'a snowy pine' }),
    O('lamp', 196, 356, 1, '#2e3a46', '#ffd76a', { label: 'a fair lamp' }),
    O('lamp', 452, 344, 0.95, '#2e3a46', '#ffd76a', { label: 'a fair lamp' }),
    O('garland', 294, 150, 1.3, '#2e7d5a', '#e4572e', { still: true, label: 'the garland' }),
    O('gift', 150, 464, 1, '#b5502f', '#ffd76a', { alt: '#2e7d8f', label: 'a gift box' }),
    O('gift', 330, 468, 0.9, '#2e7d5a', '#e4572e', { label: 'a gift box' }),
    O('gift', 540, 462, 0.95, '#7a4a9e', '#ffd76a', { label: 'a gift box' }),
    O('cat', 228, 462, 0.95, '#e8843c', '#ffffff', { alt: '#5a5a66', label: 'the fair cat' }),
    O('barrel', 36, 452, 0.95, '#8a5a33', '#5f3d22', { label: 'a barrel' }),
    O('crate', 452, 464, 0.95, '#c99a5b', '#8a5a33', { label: 'a crate' }),
    O('sign', 392, 330, 0.9, '#7a4a2b', '#fdf6ec', { label: 'the fair sign' }),
    O('lantern', 120, 330, 0.9, '#e9a13b', '#ffe9a8', { label: 'a lantern' }),
    O('lantern', 500, 300, 0.85, '#e4572e', '#ffe9a8', { label: 'a lantern' }),
    O('bird', 356, 120, 0.8, '#b5502f', '#ffffff', { label: 'a robin' }),
    O('bird', 520, 156, 0.7, '#8a6a4a', '#ffffff', { flip: true, label: 'a robin' }),
    O('balloon', 64, 168, 0.75, '#e4572e', '#fdf6ec', { label: 'a balloon' }),
    O('bench', 196, 420, 0.9, '#7a5a3a', '#5f3d22', { label: 'the fair bench' }),
    O('mushroom', 560, 420, 0.8, '#e4572e', '#ffffff', { label: 'a toadstool' }),
    O('duck', 486, 452, 0.85, '#fdf6ec', '#e9a13b', { label: 'a skating duck' }),
    O('books', 96, 466, 0.85, '#b5502f', '#2e7d5a', { label: 'a stack of carol books' }),
    O('teapot', 268, 356, 0.9, '#b5502f', '#fdf6ec', { label: 'the cocoa pot' }),
    O('star', 294, 92, 1, '#ffd76a', '#fff6d8', { label: 'the fair star' }),
  ];
  for (let i = 0; i < 6; i++) {
    o.push(O('flower', 60 + i * 96, 488, 0.65, '#e88bb0', '#fff3c4',
      { label: 'a winter flower' }));
  }
  return jitter(o, rng, 3);
}

const BUILDERS = { harbor, market, garden, night, winter };

export function buildScene(levelIndex, rng) {
  const meta = LEVELS[levelIndex];
  return { meta, objects: BUILDERS[meta.theme](rng) };
}
