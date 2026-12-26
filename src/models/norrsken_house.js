import { glazed, MODULE as M, PANE, ROWS } from './_norrsken_skin.js';

const YAW = 1.0823,
  DEEP = 27.4,
  WEST = -95.1,
  EAST = 101,
  JOINT = 23.5375,
  BACK = { beach: 1.25, city: 0.45 },
  /** Where the uppermost storey ends: towards the city beach as built, towards the south as the club has it inside. */
  CLUB = { x0: -78, x1: 92 },
  NOTCH = { south: [10.3, 16.6], north: [10.5, 22.1] },
  CUBE = [
    [25.8, 44],
    [54, 64.5],
    [33.5, 92.8],
    [5.1, 72.3],
  ],
  LOFT = 34.2;
const southAt = z => EAST - z * 0.729,
  northAt = z => (z < 10.5 ? WEST + z * 1.4 : -80.4 + ((z - 10.5) * 23.4) / 16.9);
const c = Math.cos(YAW),
  s = Math.sin(YAW),
  toMap = ([x, z]) => [x * c - z * s, x * s + z * c];
const BODY = [
  [WEST, 0],
  [EAST, 0],
  [southAt(DEEP), DEEP],
  [-57, DEEP],
];

export const meta = {
  id: 'norrsken_house',
  name: 'Norrsken House Barcelona',
  about: 'Ricardo Bofill drew it in 2013 as a clothes maker’s head office; its green glass pales storey by storey towards the sky.',
  kind: 'landmark',
  at: [41.36937365, 2.18878863],
  covers: [BODY.map(toMap), CUBE.map(toMap)],
};

export function build(k, detail) {
  const { THREE, box, cyl, prism, put, merge } = k,
    far = detail > 0,
    parts = {},
    G = { position: [], normal: [], aPane: [], aEdge: [] };
  const add = (slot, ...g) => (parts[slot] ||= []).push(...g.flat(4).filter(Boolean));

  /** One pane between two points of the plan, seen from the side on which `from` lies to the left. */
  const pane = (a, b, y0, y1, u0, u1, kind, seed) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = [-(b[1] - a[1]) / l, 0, (b[0] - a[0]) / l],
      P = [
        [a[0], y0, a[1], u0, y0],
        [b[0], y0, b[1], u1, y0],
        [b[0], y1, b[1], u1, y1],
        [a[0], y1, a[1], u0, y1],
      ];
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z, u, v] = P[i];
      G.position.push(x * c - z * s, y, x * s + z * c);
      G.normal.push(n[0] * c - n[2] * s, 0, n[0] * s + n[2] * c);
      G.aPane.push(u, v, kind, seed);
      G.aEdge.push(u0, u1, y0, y1);
    }
  };
  let count = 0;
  /** A wall from a to b, left to right for who stands before it. cuts: where its panes meet, in metres from a; of(column, row): the pane, or null for an opening. */
  const wall = (a, b, cuts, rows, of, u = 0) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      at = t => [a[0] + ((b[0] - a[0]) * t) / l, a[1] + ((b[1] - a[1]) * t) / l];
    for (let i = 0; i < cuts.length - 1; i++)
      for (let r = 0; r < rows.length - 1; r++) {
        const kind = of(i, r);
        if (kind === null) continue;
        count++;
        pane(at(cuts[i]), at(cuts[i + 1]), rows[r], rows[r + 1], u + cuts[i], u + cuts[i + 1], kind, kind === PANE.hall ? (a[1] ? 1 : -1) : count % 997);
      }
  };
  const cut = (...w) => w.reduce((L, q) => [...L, L.at(-1) + q], [0]);
  const LOW = ROWS.slice(0, 9),
    HIGH = ROWS.slice(8);

  /** What stands in row r of an ordinary column of the long sides. j: columns from the pillar beside the hall, positive towards the south. */
  const long = (j, r, beach) => {
    if (j <= -1 && j >= -7) return r < 7 ? PANE.hall : PANE.pale;
    const loggia = (j >= 33 && j <= 35) || (j >= -55 && j <= -53);
    if (loggia && (r === 4 || r === 6)) return null;
    if (loggia && r === 5) return PANE.milk;
    if (r === 3) return PANE.green;
    if (r === 7) return PANE.pale;
    if (r > 3) return j % 4 === 0 ? PANE.pale : PANE.office;
    if (j % 2 === 0) return PANE.low;
    return r === 0 && beach && [3, 11, 19, 27, -19, -25, -29, -37, -39, -45, -47].includes(j) ? PANE.door : PANE.office;
  };
  /** The joints of a long side between two places, and which column lies between them. */
  const joints = (x0, x1) => {
    const X = [x0];
    for (let j = Math.ceil((x0 - JOINT) / M + 1e-6); JOINT + j * M < x1 - 1e-3; j++) X.push(JOINT + j * M);
    return [...X, x1];
  };
  const column = (a, b) => Math.floor(((a + b) / 2 - JOINT) / M);
  const side = (x0, x1, z, rows, of, beach) => {
    const X = joints(x0, x1),
      n = X.length - 1;
    if (beach)
      wall([x1, z], [x0, z], X.map((_, i) => x1 - X[n - i]), rows, (i, r) => of(column(X[n - i], X[n - i - 1]), r), -(x1 - JOINT - M));
    else wall([x0, z], [x1, z], X.map(x => x - x0), rows, (i, r) => of(column(X[i], X[i + 1]), r), x0 - JOINT);
  };
  side(WEST, EAST, 0, LOW, (j, r) => long(j, r, true), true);
  side(-57, southAt(DEEP), DEEP, LOW, (j, r) => long(j, r, false), false);

  /** The slanting ends: panes in threes from floor to floor, an open corner with a column at the point. plan: p a panel, l the open corner, w a window. */
  const end = (a, b, plan) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      own = plan.reduce((t, [, w]) => t + w, 0);
    wall(a, b, cut(...plan.map(([, w]) => (w * l) / own)), LOW, (i, r) => {
      const [what] = plan[i];
      if (r === 3) return PANE.green;
      if (r === 7) return PANE.pale;
      if (what === 'p') return r < 3 ? PANE.low : PANE.pale;
      if (what === 'l' && r > 3) return r === 5 ? PANE.milk : null;
      return PANE.office;
    });
  };
  const P = [['p', 1]],
    W = Array(3).fill(['w', 1]),
    L = Array(3).fill(['l', 1]),
    [n0, n1] = NOTCH.south;
  end([southAt(n0), n0], [EAST, 0], [['p', 0.5], ...['w'].map(q => [q, 1]), ...P, ...L, ['p', 0.6]]);
  end([southAt(DEEP), DEEP], [southAt(n1), n1], [['p', 0.65], ...W, ...P, ['w', 1], ['p', 0.65]]);
  end([WEST, 0], [-80.4, 10.5], [['p', 0.85], ...L, ...P, ...W, ['p', 0.65]]);
  end([-64.4, 22.1], [-57, DEEP], [['p', 0.65], ...W, ['p', 0.65]]);
  const flat = (a, b, tone) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / M));
    wall(a, b, Array.from({ length: n + 1 }, (_, i) => (l * i) / n), LOW, tone ?? ((i, r) => (r < 3 ? PANE.low : r === 3 ? PANE.green : PANE.pale)));
  };
  flat([84, n0], [southAt(n0), n0]);
  flat([southAt(n1), n1], [84, n1]);
  flat([84, n1], [84, n0], () => PANE.dark);
  flat([-80.4, 10.5], [-70, 10.5]);
  flat([-70, 10.5], [-70, 18.1], () => PANE.dark);
  flat([-70, 18.1], [-64.4, 22.1]);

  const top = [
    [CLUB.x0, BACK.beach],
    [CLUB.x1, BACK.beach],
    [CLUB.x1, 8.3],
    [southAt(8.3) - 0.6, 8.3],
    [southAt(DEEP - BACK.city) - 0.6, DEEP - BACK.city],
    [-58, DEEP - BACK.city],
  ];
  side(CLUB.x0, CLUB.x1, BACK.beach, HIGH, (j, r) => (r ? PANE.white : PANE.office), true);
  side(-58, top[4][0], DEEP - BACK.city, HIGH, (j, r) => (r ? PANE.white : PANE.office), false);
  const crown = (a, b, solid) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = Math.max(1, Math.round(l / M));
    wall(a, b, Array.from({ length: n + 1 }, (_, i) => (l * i) / n), HIGH, (i, r) => (r || solid ? PANE.white : PANE.office));
  };
  crown(top[4], top[3]);
  crown([CLUB.x1, 8.3], [CLUB.x1, BACK.beach]);
  crown(top[0], [-70.5, 10.5]);
  crown([-64, 21.6], top[5]);

  const STEEL = 0x8f8d86,
    CONCRETE = 0xb9b4a8,
    bar = (slot, a, b, y, h, d, hex) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      add(slot, put(box(l, h, d, hex), { at: [(a[0] + b[0]) / 2, y, (a[1] + b[1]) / 2], rot: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }));
    },
    ring = [...BODY.slice(0, 2), [southAt(n0), n0], [84, n0], [84, n1], [southAt(n1), n1], ...BODY.slice(2), [-64.4, 22.1], [-70, 18.1], [-70, 10.5], [-80.4, 10.5]];
  const grown = [
    [-79, BACK.beach],
    [southAt(1.25) - 0.4, BACK.beach],
    [southAt(26.6) - 0.4, DEEP - BACK.city],
    [-58, DEEP - BACK.city],
    [-64, 21.6],
    [-70, 18.1],
    [-70, 10.5],
    [-70.5, 10.5],
  ];
  add('stone', prism(ring, 15.56, 15.62, 0xa9a69c));
  add('stone', prism(grown, 19.2, 19.5, 0xc9c5ba));
  for (const [a, b] of [
    [ring[0], ring[1]],
    [ring[1], ring[2]],
    [ring[5], ring[6]],
    [ring[6], ring[7]],
    [ring[7], ring[8]],
    [ring[11], ring[0]],
  ])
    bar('metal', a, b, 15.64, 0.1, 0.34, 0x4a4b49);
  const kerb = [
    [grown[0], grown[1]],
    [grown[1], grown[2]],
    [grown[2], grown[3]],
    [grown[3], grown[4]],
    [grown[7], grown[0]],
  ];
  for (const [a, b] of kerb) {
    bar('metal', a, b, 19.56, 0.12, 0.3, 0xd2d5d0);
    bar('clear', a, b, 20.16, 0.95, 0.024, 0xbfd8d2);
    bar('metal', a, b, 20.64, 0.03, 0.05, STEEL);
  }

  for (const [tip, sign] of [
    [EAST, 1],
    [WEST, -1],
  ]) {
    const inner = sign > 0 ? 92.4 : -86.4,
      z1 = 7.6,
      floor = [
        [inner, 0.05],
        [tip - sign * 0.35, 0.05],
        [(sign > 0 ? southAt(z1) : northAt(z1)) - sign * 0.12, z1],
        [inner, z1],
      ];
    for (const y of [7.9, 11.7]) {
      add('stone', prism(floor, y - 0.35, y + 0.02, 0x8a8172));
      add('stone', cyl(0.32, 0.32, 2.5, CONCRETE, far ? 8 : 18, tip - sign * 5.4, y + 1.25, 2.6));
      add('clear', box(M * 3, 1.05, 0.024, 0xbfd8d2, tip - sign * 4.15, y + 0.56, 0.06));
    }
    add('stone', prism(floor, 10.32, 10.42, 0x6d6149), prism(floor, 13.7, 13.8, 0x6d6149));
    add('stone', box(0.2, 6, z1, 0x9b9486, inner, 10.8, z1 / 2));
    add('stone', box(Math.abs(tip - inner) - 4, 6, 0.2, 0x9b9486, inner + sign * 1.6, 10.8, z1));
  }

  const cube = CUBE.map((a, i) => [a, CUBE[(i + 1) % 4]]);
  cube.forEach(([a, b], i) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      n = 16,
      rows = [0];
    for (let f = 0; f < 9; f++) rows.push(f * 3.8 + 2.5, f * 3.8 + 3.8);
    rows.push(LOFT + 1);
    wall(b, a, Array.from({ length: n + 1 }, (_, q) => (l * q) / n), rows, (q, r) => {
      const open = r === 16 && ((q >= 2 && q <= 7) || q === 14);
      return r === rows.length - 2 ? PANE.sky : open ? PANE.dark : r % 2 ? PANE.sky : PANE.blue;
    }, i * 100);
  });
  add('stone', prism(CUBE, LOFT, LOFT + 0.2, 0xa9a9a4));
  for (const [a, b] of cube) bar('metal', a, b, LOFT + 1.03, 0.1, 0.24, 0x9fb0b4);
  add('metal', put(box(7, 2.2, 5, 0xb9bcba), { at: [29.6, LOFT + 1.2, 68.4], rot: [0, -0.63, 0] }));

  for (const L of Object.values(parts)) for (const g of L) put(g, { rot: [0, -YAW, 0] });
  const g = new THREE.BufferGeometry();
  for (const [name, a] of Object.entries(G)) g.setAttribute(name, new THREE.Float32BufferAttribute(a, a.length / (G.position.length / 3)));
  return { parts, extra: [{ geo: g, mat: glazed(k) }] };
}
