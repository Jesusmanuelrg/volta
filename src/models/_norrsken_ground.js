import { clump } from './_norrsken_leaves.js';

const oblong = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];
/** The terrace of FIKA on the beach side, with a way through before its door. */
const DECK = { x0: 24, x1: 46.6, z0: -4.4, z1: -0.1, gap: [29.2, 33.6] },
  TABLES = [26.1, 28.1, 35, 37.6, 40.2, 42.8, 45.4],
  /** The low wall along the promenade, in lengths with ways through between them. */
  WALL = [
    [-60, -47],
    [-43, -31],
    [-27, -15],
    [-11, 1],
    [5, 17],
  ],
  BENCHES = [
    [-55, -23.2],
    [-23.2, -23.2],
    [8.8, -23.2],
  ],
  HEDGE = [
    [30.4, 36.6],
    [39.8, 43.2],
    [49.3, 49.6],
  ],
  ROUND = { x: 56.2, z: 54.2, r: 5.7 },
  SHADES = [
    [28.6, 41.2, 1.3],
    [31.1, 39.6, 1.3],
    [33.4, 42, 1.3],
    [30.6, 43.8, 1.8],
    [34.2, 45, 1.3],
    [52.7, 52, 1.25],
    [54.8, 50.8, 1.25],
    [57.3, 51, 1.25],
    [59.1, 53, 1.25],
    [58.5, 55.5, 1.25],
    [56.4, 57.5, 1.25],
    [52.4, 55.3, 1.25],
  ];
/** What stops a bicycle or a walker round the house: outlines in metres of the house. */
export const STANDING = [
  ...WALL.map(([a, b]) => oblong(a, -26.9, b, -26.4)),
  ...BENCHES.map(([x, z]) => oblong(x - 1.5, z - 0.35, x + 1.5, z + 0.35)),
  oblong(DECK.x0, DECK.z0 - 0.2, DECK.gap[0], DECK.z0 + 0.3),
  oblong(DECK.gap[1], DECK.z0 - 0.2, DECK.x1, DECK.z0 + 0.3),
  ...TABLES.map(x => oblong(x - 0.5, -2.8, x + 0.5, -1.8)),
  ...HEDGE.slice(1).map((b, i) => {
    const a = HEDGE[i],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [((b[1] - a[1]) / l) * 0.45, (-(b[0] - a[0]) / l) * 0.45];
    return [
      [a[0] + u, a[1] + v],
      [b[0] + u, b[1] + v],
      [b[0] - u, b[1] - v],
      [a[0] - u, a[1] - v],
    ];
  }),
];

/** What lies and stands on the ground round the house. lay(outline, height, colour): a flat piece that follows the ground. */
export function ground(k, { add, lay, far, cube }) {
  const { box, cyl, hash, put } = k;
  lay(oblong(-57, 27.5, 79, 32.6), 0.012, 0xb9ae9c);
  lay(oblong(-95, -7.4, 101, -4.5), 0.006, 0x9d968b);
  const tones = [0xb8a68c, 0xb0a08a, 0xbdae97, 0xa9977d, 0xd3cabb, 0x9a6d50];
  const inside = (P, x, z) => {
    let c = false;
    P.forEach(([ax, az], i) => {
      const [bx, bz] = P[(i + 1) % P.length];
      if (az > z !== bz > z && x < ((bx - ax) * (z - az)) / (bz - az) + ax) c = !c;
    });
    return c;
  };
  const court = [
    [-35, 32.6],
    [75.5, 32.6],
    [62, 50],
    [47, 47],
    [30, 35],
    [25, 43],
    [4, 71],
    [-1, 58],
  ];
  for (let i = 0; i < 41; i++) {
    const x = -35 + i * 2.72;
    for (let z = 32.75, j = 0; z < 71; j++) {
      const l = 2.6 + 3.4 * hash(i, j),
        t = hash(i + 50, j);
      if (inside(court, x + 0.3, z) && inside(court, x + 2.4, z) && inside(court, x + 0.3, z + l) && inside(court, x + 2.4, z + l)) lay(oblong(x + 0.04, z + 0.03, x + 2.68, z + l - 0.03), 0.012, tones[t < 0.3 ? 0 : t < 0.5 ? 1 : t < 0.66 ? 2 : t < 0.74 ? 3 : t < 0.88 ? 4 : 5]);
      z += l;
    }
  }

  lay(oblong(DECK.x0, DECK.z0, DECK.x1, DECK.z1), 0.02, 0x7a5a42);
  const plank = 0.145;
  if (!far) for (let z = DECK.z0 + plank; z < DECK.z1; z += plank) lay(oblong(DECK.x0, z - 0.006, DECK.x1, z + 0.006), 0.024, 0x2e211a);
  const leaves = (x, z, y, r, h) => add('matte', clump(k, [x, y, z], r, h, far ? 14 : 64, far ? 0.6 : 0.2, [0x4e6a34, 0x5b7a3c, 0x446030]));
  for (const [a, b] of [
    [DECK.x0, DECK.gap[0]],
    [DECK.gap[1], DECK.x1],
  ]) {
    add('timber', box(b - a, 0.52, 0.42, 0x8a6a4e, (a + b) / 2, 0.26, DECK.z0 + 0.05));
    for (let x = a + 0.35; x < b; x += 0.62) leaves(x, DECK.z0 + 0.05, 0.42, 0.34, 0.5);
  }
  TABLES.forEach((x, i) => {
    add('metal', cyl(0.03, 0.03, 2.5, 0x4a4a48, 8, x, 1.25, -2.3));
    add('cloth', put(box(2.5, 0.05, 2.5, 0xe6e0d2), { at: [x, 2.52, -2.3], rot: [0, 0, 0] }), box(2.52, 0.16, 0.03, 0xdcd5c5, x, 2.43, -1.05), box(2.52, 0.16, 0.03, 0xdcd5c5, x, 2.43, -3.55));
    if (far) return;
    add('paint', cyl(0.42, 0.42, 0.03, 0x2c2b29, 20, x, 0.74, -2.3), cyl(0.26, 0.26, 0.03, 0x2c2b29, 14, x, 0.015, -2.3));
    for (let c = 0; c < 4; c++) {
      const a = (c / 4) * Math.PI * 2 + 0.6 + i,
        at = { at: [x + Math.cos(a) * 0.82, 0, -2.3 + Math.sin(a) * 0.82], rot: [0, -a, 0] },
        hex = 0x5b4636;
      add('timber', put(box(0.42, 0.035, 0.42, hex, 0, 0.45, 0), at), put(box(0.03, 0.36, 0.42, hex, 0.21, 0.68, 0), at));
      add('paint', ...[-0.18, 0.18].flatMap(u => [-0.18, 0.18].map(w => put(cyl(0.014, 0.014, 0.45, 0x2c2b29, 5, u, 0.225, w), at))));
    }
  });

  for (const [a, b] of WALL) add('stone', box(b - a, 0.46, 0.5, 0xb7ae9e, (a + b) / 2, 0.23, -26.65), box(b - a + 0.06, 0.06, 0.58, 0xcac2b2, (a + b) / 2, 0.47, -26.65));
  for (const [x, z] of BENCHES) {
    for (let i = 0; i < 4; i++) add('timber', box(3, 0.045, 0.1, 0x6b4a33, x, 0.45, z - 0.2 + i * 0.13));
    for (let i = 0; i < 3; i++) add('timber', box(3, 0.1, 0.04, 0x6b4a33, x, 0.6 + i * 0.13, z + 0.3));
    for (const s of [-1.2, 1.2]) add('metal', box(0.06, 0.45, 0.5, 0x6d6f6e, x + s, 0.225, z), box(0.06, 0.5, 0.05, 0x6d6f6e, x + s, 0.65, z + 0.33));
  }

  lay([HEDGE[0], HEDGE[1], HEDGE[2], [52, 62.4], cube[0]], 0.016, 0x7f6252);
  lay(Array.from({ length: 24 }, (_, i) => [ROUND.x + Math.cos((i / 24) * Math.PI * 2) * ROUND.r, ROUND.z + Math.sin((i / 24) * Math.PI * 2) * ROUND.r]), 0.018, 0x84604f);
  for (let i = 0; i < 2; i++) {
    const [a, b] = [HEDGE[i], HEDGE[i + 1]],
      l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = 0.3; s < l; s += 0.75) leaves(a[0] + ((b[0] - a[0]) * s) / l, a[1] + ((b[1] - a[1]) * s) / l, 0, 0.55, 1.35);
  }
  for (let i = 0; i < 26; i++) {
    const a = -2.75 + i * 0.13;
    leaves(ROUND.x + Math.cos(a) * ROUND.r, ROUND.z + Math.sin(a) * ROUND.r, 0, 0.55, 1.35);
  }
  for (const [x, z, r] of SHADES) add('cloth', cyl(0.06, r, 0.5, 0xb3201f, far ? 8 : 10, x, 2.6, z)), add('metal', cyl(0.03, 0.03, 2.4, 0xb9b7b0, 6, x, 1.2, z));
}
