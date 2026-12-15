// Lantern Row — scene builders and the difference registry.
// A scene is a dense list of prop records (see props.js) painted back to
// front. The right-hand panel is the same list with the scene's registered
// differences applied: one prop removed, recoloured, moved, flipped, resized
// or added. Every difference carries the click target (x, y, radius) and a
// player-facing label, so gameplay, hints and the found-counter all read
// from this one registry.

export const PANEL_W = 612;
export const PANEL_H = 396;

export function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const prop = (id, kind, x, y, s, c, c2, extra = {}) =>
  ({ id, kind, x, y, s, c, c2, v: 0, flip: false, ...extra });

function starfield(rng, count, colour, maxY = 190) {
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push(prop(`star-${i}`, 'star',
      14 + rng() * (PANEL_W - 28), 10 + rng() * maxY,
      0.55 + rng() * 0.9, colour, colour, { v: i }));
  }
  return stars;
}

function bubbleField(rng, count) {
  const bubbles = [];
  for (let i = 0; i < count; i++) {
    bubbles.push(prop(`bubble-${i}`, 'bubble',
      16 + rng() * (PANEL_W - 32), 24 + rng() * 300,
      0.5 + rng() * 1.1, '#c8f0ff', '#c8f0ff'));
  }
  return bubbles;
}

// ---------------------------------------------------------------- scene 1
function buildNightMarket() {
  const rng = seededRandom(20261215);
  const objects = [
    ...starfield(rng, 46, '#fff3c4'),
    prop('moon', 'moon', 540, 58, 1, '#fdf3c9', '#33205e'),
    prop('bldg-a', 'building', 66, 168, 0.92, '#2c2150', '#ffd98a', { v: 1 }),
    prop('bldg-b', 'building', 196, 152, 1.08, '#38265e', '#ffe9a8', { v: 2 }),
    prop('bldg-c', 'building', 338, 164, 0.98, '#2a1f4c', '#ffd98a', { v: 3 }),
    prop('bldg-d', 'building', 470, 150, 1.12, '#3d2a66', '#fff0b3', { v: 0 }),
    prop('bldg-e', 'building', 580, 176, 0.84, '#2c2150', '#ffd98a', { v: 2 }),
    prop('lights-a', 'stringLights', 130, 96, 1.15, '#ff5d5d', '#ffd166', { v: 0 }),
    prop('lights-b', 'stringLights', 330, 78, 1.3, '#4ecdc4', '#ffd166', { v: 2 }),
    prop('lights-c', 'stringLights', 520, 104, 1.05, '#ff6b9d', '#ffd166', { v: 4 }),
    prop('stall-noodle', 'stall', 118, 268, 1.12, '#e63946', '#8a5a2b', { label: 'NOODLES' }),
    prop('stall-tea', 'stall', 322, 258, 1.22, '#2a9d8f', '#7a4a26', { label: 'TEA HOUSE' }),
    prop('stall-candy', 'stall', 516, 270, 1.08, '#f4845f', '#8a5a2b', { label: 'CANDY' }),
    prop('lantern-1', 'lantern', 52, 128, 1.05, '#ff5964', '#ffd166', { glyph: '福' }),
    prop('lantern-2', 'lantern', 238, 112, 0.92, '#ffb703', '#e63946', { glyph: '喜' }),
    prop('lantern-3', 'lantern', 428, 122, 1.1, '#ff8fab', '#7b2d8b', { glyph: '春' }),
    prop('lantern-4', 'lantern', 566, 150, 0.88, '#4ecdc4', '#ffd166', { glyph: '月' }),
    prop('lantern-5', 'lantern', 168, 176, 0.72, '#f7f06d', '#e63946', { glyph: '安' }),
    prop('lantern-6', 'lantern', 386, 182, 0.76, '#ff5964', '#ffd166', { glyph: '乐' }),
    prop('fruit-oranges', 'fruitPile', 84, 330, 1.05, '#ff9f1c', '#e63946'),
    prop('fruit-apples', 'fruitPile', 196, 338, 0.95, '#e63946', '#ffd166'),
    prop('fruit-pears', 'fruitPile', 452, 334, 1, '#a7c957', '#ff9f1c'),
    prop('jar-1', 'jar', 268, 322, 1.05, '#2a9d8f', '#ffd166', { glyph: '茶' }),
    prop('jar-2', 'jar', 304, 330, 0.85, '#4361ee', '#ff8fab', { glyph: '酒' }),
    prop('jar-3', 'jar', 556, 326, 0.95, '#9b5de5', '#ffd166', { glyph: '蜜' }),
    prop('crate-1', 'crate', 30, 356, 0.95, '#a9713d', '#7a4a26'),
    prop('crate-2', 'crate', 232, 360, 0.85, '#8a5a2b', '#5f3c1a'),
    prop('crate-3', 'crate', 404, 362, 0.9, '#a9713d', '#7a4a26'),
    prop('umbrella', 'umbrella', 352, 300, 0.92, '#e63946', '#fff3e0'),
    prop('signpost', 'signPost', 578, 292, 0.95, '#7b2d8b', '#2a9d8f', { label: 'MARKET', label2: '← TEA' }),
    prop('bicycle', 'bicycle', 140, 356, 0.92, '#e63946', '#ffd166'),
    prop('cat', 'cat', 486, 356, 1.05, '#f4845f', '#fff3e0'),
    prop('person-a', 'person', 252, 318, 1, '#ff6b9d', '#2b2d5c', { v: 1, hair: '#1d1428' }),
    prop('person-b', 'person', 414, 326, 0.95, '#4ecdc4', '#5c2e2e', { flip: true, v: 2 }),
    prop('person-c', 'person', 60, 300, 0.82, '#ffd166', '#2a9d8f', { v: 0 }),
  ];
  return objects;
}

// ---------------------------------------------------------------- scene 2
function buildSteamStation() {
  const rng = seededRandom(777001);
  const objects = [
    ...starfield(rng, 30, '#dbeafe', 130),
    prop('moon', 'moon', 74, 54, 0.9, '#fdf3c9', '#1b3350', { v: 1 }),
    prop('bldg-a', 'building', 150, 150, 1, '#243447', '#ffd98a', { v: 2 }),
    prop('bldg-b', 'building', 286, 138, 1.14, '#2b3f57', '#ffe9a8', { v: 1 }),
    prop('clock', 'clockTower', 528, 168, 1.06, '#5b4a68', '#2a9d8f', { hour: 9, minute: 25 }),
    prop('lights-a', 'stringLights', 220, 84, 1.25, '#ffd166', '#ffd166', { v: 1 }),
    prop('lights-b', 'stringLights', 442, 70, 1.1, '#ff8fab', '#ffd166', { v: 3 }),
    prop('train', 'train', 252, 252, 1.06, '#1d6f77', '#ffd166', { label: 'NIGHT OWL EXPRESS', v: 0 }),
    prop('lamp-1', 'lampPost', 44, 300, 1.05, '#ffd98a', '#ffd98a'),
    prop('lamp-2', 'lampPost', 452, 296, 1, '#ffd98a', '#ffd98a'),
    prop('lamp-3', 'lampPost', 586, 306, 0.92, '#ffd98a', '#ffd98a'),
    prop('bench', 'bench', 128, 344, 1.05, '#8a5a2b', '#5f3c1a'),
    prop('suitcase-red', 'suitcase', 216, 348, 1.02, '#c1121f', '#ffd166', { label: 'PARIS' }),
    prop('suitcase-teal', 'suitcase', 300, 356, 0.88, '#2a9d8f', '#fff3e0', { label: 'KYOTO' }),
    prop('suitcase-gold', 'suitcase', 516, 352, 0.94, '#e9a13b', '#7b2d8b', { label: 'OSLO' }),
    prop('crate-1', 'crate', 372, 356, 0.9, '#a9713d', '#7a4a26'),
    prop('crate-2', 'crate', 36, 362, 0.82, '#8a5a2b', '#5f3c1a'),
    prop('jar-1', 'jar', 404, 344, 0.8, '#4361ee', '#ffd166', { glyph: '駅' }),
    prop('signpost', 'signPost', 84, 262, 0.92, '#1d6f77', '#c1121f', { label: 'PLATFORM 9', label2: '← TICKETS' }),
    prop('cat', 'cat', 348, 322, 0.95, '#4a4e69', '#e8e8f0', { flip: true }),
    prop('person-a', 'person', 168, 322, 1, '#e63946', '#243447', { v: 2 }),
    prop('person-b', 'person', 478, 330, 0.96, '#f4845f', '#2b2d5c', { flip: true, v: 1, hair: '#3a2314' }),
    prop('person-c', 'person', 566, 340, 0.84, '#ffd166', '#1d6f77', { v: 0 }),
    prop('bicycle', 'bicycle', 262, 366, 0.8, '#2a9d8f', '#ffd166'),
  ];
  return objects;
}

// ---------------------------------------------------------------- scene 3
function buildCoralAquarium() {
  const rng = seededRandom(424242);
  const objects = [
    ...bubbleField(rng, 42),
    prop('turtle', 'turtle', 452, 96, 1.12, '#2a9d8f', '#ffd166'),
    prop('jelly-pink', 'jellyfish', 108, 92, 1.08, '#ff8fab', '#ffc2d4'),
    prop('jelly-violet', 'jellyfish', 300, 66, 0.88, '#9b5de5', '#cdb4f6'),
    prop('jelly-teal', 'jellyfish', 556, 150, 0.96, '#4ecdc4', '#b8f1ec'),
    prop('fish-clown', 'fish', 196, 150, 1.12, '#ff9f1c', '#ffffff'),
    prop('fish-blue', 'fish', 372, 176, 1.02, '#4361ee', '#ffd166', { flip: true }),
    prop('fish-pink', 'fish', 96, 216, 0.94, '#ff6b9d', '#fff3e0'),
    prop('fish-gold', 'fish', 512, 232, 1.06, '#ffd166', '#e63946', { flip: true }),
    prop('fish-teal', 'fish', 268, 238, 0.86, '#2ec4b6', '#ffffff'),
    prop('fish-violet', 'fish', 160, 282, 0.8, '#9b5de5', '#ffd166', { flip: true }),
    prop('fish-red', 'fish', 420, 292, 0.9, '#e63946', '#ffe9a8'),
    prop('coral-red', 'coral', 70, 330, 1.15, '#ff5964', '#ffb3c6'),
    prop('coral-orange', 'coral', 540, 336, 1.05, '#ff9f1c', '#ffd166'),
    prop('coral-violet', 'coral', 330, 348, 0.92, '#9b5de5', '#e0aaff'),
    prop('seaweed-a', 'seaweed', 150, 330, 1.1, '#2e7d46', '#2e7d46'),
    prop('seaweed-b', 'seaweed', 462, 338, 1, '#35965a', '#35965a'),
    prop('seaweed-c', 'seaweed', 250, 350, 0.85, '#27703f', '#27703f'),
    prop('chest', 'treasureChest', 306, 344, 1.12, '#7a4a26', '#ffd166'),
    prop('jar-1', 'jar', 196, 352, 0.82, '#2a9d8f', '#ffd166', { glyph: '海' }),
    prop('crate-1', 'crate', 404, 360, 0.85, '#6b4a2f', '#4a2e1a'),
  ];
  return objects;
}

// ---------------------------------------------------------------- scene 4
function buildRooftopGarden() {
  const rng = seededRandom(909090);
  const objects = [
    prop('sun', 'sun', 86, 76, 1.05, '#ffb703', '#ffb703'),
    prop('cloud-a', 'cloud', 268, 62, 1.1, '#ffffff', '#ffffff'),
    prop('cloud-b', 'cloud', 468, 88, 0.92, '#fdfdfd', '#ffffff'),
    prop('cloud-c', 'cloud', 566, 44, 0.72, '#ffffff', '#ffffff'),
    prop('bldg-a', 'building', 120, 212, 0.9, '#8d6e9e', '#fff3c4', { v: 1 }),
    prop('bldg-b', 'building', 512, 206, 0.96, '#7d5f92', '#fff3c4', { v: 3 }),
    prop('kite', 'kite', 388, 104, 1.05, '#e63946', '#ffd166'),
    prop('lights-a', 'stringLights', 300, 150, 1.3, '#ff6b9d', '#ffd166', { v: 2 }),
    prop('umbrella', 'umbrella', 176, 262, 1.02, '#2a9d8f', '#fff3e0'),
    prop('bench', 'bench', 300, 330, 1.1, '#a9713d', '#7a4a26'),
    prop('pot-1', 'plantPot', 64, 338, 1.08, '#c1553b', '#ff6b9d', { v: 1 }),
    prop('pot-2', 'plantPot', 140, 350, 0.92, '#2a9d8f', '#ffd166', { v: 1 }),
    prop('pot-3', 'plantPot', 452, 344, 1.02, '#4361ee', '#ff8fab', { v: 1 }),
    prop('pot-4', 'plantPot', 548, 356, 0.88, '#e9a13b', '#e63946', { v: 0 }),
    prop('pot-5', 'plantPot', 238, 358, 0.8, '#9b5de5', '#ffffff', { v: 1 }),
    prop('watering', 'wateringCan', 386, 348, 1.02, '#2ec4b6', '#ffd166'),
    prop('bird-robin', 'bird', 300, 300, 1.02, '#4361ee', '#ff9f1c'),
    prop('bird-pink', 'bird', 96, 272, 0.9, '#ff6b9d', '#fff3e0', { flip: true }),
    prop('butterfly-1', 'butterfly', 222, 196, 1, '#9b5de5', '#ff8fab', { v: 2 }),
    prop('butterfly-2', 'butterfly', 478, 188, 0.9, '#ff9f1c', '#4361ee', { v: 5 }),
    prop('cat', 'cat', 356, 356, 1, '#e8e3d8', '#f4845f'),
    prop('person-a', 'person', 204, 320, 0.98, '#ffd166', '#7b2d8b', { v: 1, hair: '#1d1428' }),
    prop('person-b', 'person', 496, 318, 0.94, '#4ecdc4', '#5c2e2e', { flip: true, v: 2 }),
    prop('fruit-lemons', 'fruitPile', 110, 362, 0.88, '#f7f06d', '#a7c957'),
    prop('jar-1', 'jar', 570, 312, 0.85, '#e63946', '#ffd166', { glyph: '花' }),
  ];
  return objects;
}

// ------------------------------------------------------- difference registry
// kind: remove | recolour | move | flip | resize | add | variant
const diff = (id, label, x, y, r, change) => ({ id, label, x, y, r, change });

export const SCENES = [
  {
    id: 'night-market',
    name: 'Lantern Night Market',
    tagline: 'Level 1 · the market at full glow',
    sky: ['#191233', '#33205e', '#5b2a6e'],
    ground: '#241543',
    groundLine: '#ffd166',
    build: buildNightMarket,
    differences: [
      diff('d-moon', 'The moon became a crescent', 540, 58, 30, { kind: 'variant', target: 'moon', v: 1 }),
      diff('d-lantern-teal', 'A teal lantern turned red', 566, 150, 30, { kind: 'recolour', target: 'lantern-4', c: '#ff5964' }),
      diff('d-cat', 'The market cat wandered off', 486, 356, 34, { kind: 'remove', target: 'cat' }),
      diff('d-sign', 'The tea sign points the other way', 578, 292, 40, { kind: 'recolour', target: 'signpost', c: '#e63946' }),
      diff('d-jar', 'A honey jar vanished', 556, 326, 28, { kind: 'remove', target: 'jar-3' }),
      diff('d-umbrella', 'The umbrella changed colour', 352, 276, 48, { kind: 'recolour', target: 'umbrella', c: '#4361ee' }),
      diff('d-bicycle', 'The bicycle rolled away', 140, 356, 46, { kind: 'move', target: 'bicycle', dx: 44, dy: 0 }),
      diff('d-lantern-glyph', 'A lantern glyph changed', 238, 112, 28, { kind: 'glyph', target: 'lantern-2', glyph: '冬' }),
    ],
  },
  {
    id: 'steam-station',
    name: 'Night Owl Station',
    tagline: 'Level 2 · last train, nine twenty-five',
    sky: ['#0d1b2e', '#1b3350', '#2c4a6e'],
    ground: '#16263a',
    groundLine: '#8fa3b8',
    build: buildSteamStation,
    differences: [
      diff('d-clock', 'The station clock jumped an hour', 528, 156, 34, { kind: 'clock', target: 'clock', hour: 10, minute: 25 }),
      diff('d-train-label', 'The train renamed itself', 252, 268, 44, { kind: 'label', target: 'train', label: 'MORNING LARK' }),
      diff('d-suitcase', 'A red suitcase turned violet', 216, 348, 40, { kind: 'recolour', target: 'suitcase-red', c: '#7b2d8b' }),
      diff('d-cat', 'The platform cat slipped away', 348, 322, 32, { kind: 'remove', target: 'cat' }),
      diff('d-lamp', 'A platform lamp went dark', 452, 238, 34, { kind: 'recolour', target: 'lamp-2', c: '#5a6b7d' }),
      diff('d-moon', 'The crescent moon filled in', 74, 54, 28, { kind: 'variant', target: 'moon', v: 0 }),
      diff('d-bicycle', 'The bicycle changed colour', 262, 366, 42, { kind: 'recolour', target: 'bicycle', c: '#e63946' }),
      diff('d-sticker', 'A suitcase sticker changed city', 516, 352, 36, { kind: 'label', target: 'suitcase-gold', label: 'ROME' }),
    ],
  },
  {
    id: 'coral-aquarium',
    name: 'Coral Aquarium',
    tagline: 'Level 3 · treasure under glass',
    sky: ['#062a4a', '#0a4a72', '#0e6e8c'],
    ground: '#c2a878',
    groundLine: '#ffe9a8',
    build: buildCoralAquarium,
    differences: [
      diff('d-turtle', 'The turtle swam the other way', 452, 96, 46, { kind: 'flip', target: 'turtle' }),
      diff('d-jelly', 'A pink jellyfish turned violet', 108, 92, 38, { kind: 'recolour', target: 'jelly-pink', c: '#9b5de5' }),
      diff('d-clown', 'The clownfish lost a stripe colour', 196, 150, 34, { kind: 'recolour', target: 'fish-clown', c: '#2ec4b6' }),
      diff('d-chest', 'The treasure chest sank out of sight', 306, 344, 48, { kind: 'move', target: 'chest', dx: 0, dy: 26 }),
      diff('d-goldfish', 'A goldfish vanished', 512, 232, 34, { kind: 'remove', target: 'fish-gold' }),
      diff('d-coral', 'Red coral turned teal', 70, 312, 42, { kind: 'recolour', target: 'coral-red', c: '#2ec4b6' }),
      diff('d-jar', 'The sea jar changed glyph', 196, 352, 28, { kind: 'glyph', target: 'jar-1', glyph: '魚' }),
      diff('d-violet-fish', 'A violet fish grew', 160, 282, 30, { kind: 'resize', target: 'fish-violet', s: 1.25 }),
    ],
  },
  {
    id: 'rooftop-garden',
    name: 'Rooftop Garden',
    tagline: 'Level 4 · kites over the city',
    sky: ['#7ec8e3', '#a8dcf0', '#fdf0c0'],
    ground: '#5e8c4a',
    groundLine: '#ffd166',
    build: buildRooftopGarden,
    differences: [
      diff('d-kite', 'The kite swapped its colours', 388, 104, 40, { kind: 'recolour', target: 'kite', c: '#4361ee' }),
      diff('d-sun', 'The sun stopped smiling', 86, 76, 44, { kind: 'variant', target: 'sun', v: 3 }),
      diff('d-cat', 'The garden cat hid', 356, 356, 34, { kind: 'remove', target: 'cat' }),
      diff('d-pot', 'A flower pot changed colour', 64, 338, 38, { kind: 'recolour', target: 'pot-1', c: '#4361ee' }),
      diff('d-bird', 'The robin flew off', 300, 300, 32, { kind: 'move', target: 'bird-robin', dx: -52, dy: -34 }),
      diff('d-butterfly', 'A butterfly vanished', 478, 188, 28, { kind: 'remove', target: 'butterfly-2' }),
      diff('d-umbrella', 'The parasol turned pink', 176, 238, 48, { kind: 'recolour', target: 'umbrella', c: '#ff6b9d' }),
      diff('d-watering', 'The watering can turned red', 386, 348, 40, { kind: 'recolour', target: 'watering', c: '#e63946' }),
    ],
  },
];

// Apply one registered change to a cloned object list.
export function applyDifference(objects, difference) {
  const { change } = difference;
  const target = objects.find((o) => o.id === change.target);
  if (!target) return objects;
  switch (change.kind) {
    case 'remove': return objects.filter((o) => o.id !== change.target);
    case 'recolour': target.c = change.c; break;
    case 'move': target.x += change.dx; target.y += change.dy; break;
    case 'flip': target.flip = !target.flip; break;
    case 'resize': target.s = change.s; break;
    case 'variant': target.v = change.v; break;
    case 'glyph': target.glyph = change.glyph; break;
    case 'label': target.label = change.label; break;
    case 'clock': target.hour = change.hour; target.minute = change.minute; break;
    default: break;
  }
  return objects;
}

export function panelObjects(scene, altered) {
  let objects = scene.build().map((o) => ({ ...o }));
  if (altered) {
    for (const difference of scene.differences) {
      objects = applyDifference(objects, difference);
    }
  }
  return objects;
}
