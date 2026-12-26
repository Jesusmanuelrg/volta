import { row, cue } from './card.js';
const { beats } = row('spa'),
  [COUCH, HUM, EYE] = ['couch', 'hum', 'eye'].map(name => cue('spa', name)),
  FLOOR = -4.3,
  WATER = -4.42,
  LEDGE = FLOOR + 1.15,
  BED = [55.3, FLOOR + 0.4, 12.95],
  FACE = [55.3, -3.32, 13.52],
  OUT = 1.2;
/** How high the eye is: down with the splash, a while over the stone, up through the water. */
const DIVE = [
  [0, [50.9, WATER - 0.03, 8.2], [48.6, WATER - 0.5, 5.4]],
  [0.3, [50.8, WATER - 0.52, 8.0], [47.4, WATER - 0.9, 3.4]],
  [0.75, [50.65, WATER - 0.55, 7.7], [46.4, WATER - 0.75, 1.9]],
  [OUT, [50.5, WATER, 7.35], [45.9, WATER + 0.12, 1.2]],
  [1.5, [50.4, WATER + 0.52, 7.1], [45.7, WATER + 0.55, 1.0]],
  [COUCH, [50.35, WATER + 0.66, 6.95], [45.6, WATER + 0.62, 1.0]],
];
const part = (name, ...a) => async ctx => (await import('./spa_rest.js'))[name](...a)(ctx);

export default {
  id: 'spa', file: '13_spa', beats, set: 'house', grain: 0.6,
  look: { con: 1.42, sat: 1.12, warm: 0.12, bloom: 0.09, key: 0.3, open: 0.6 },
  cam: { hand: 0.25, f: 0, close: 0.03, keys: DIVE.map(([t, p, look]) => ({ t, p, look, mm: 22 })) },
  cuts: [
    { t: COUCH, cam: { hand: 0.12, f: 2.8, fine: 2, close: 0.05, keys: [
      { t: 0, p: [55.5, -2.5, 12.74], look: [55.39, -3.29, 13.6], mm: 36, focus: 1.15 },
      { t: HUM - COUCH, p: [55.48, -2.53, 12.79], look: [55.39, -3.29, 13.6], mm: 36, focus: 1.1 },
    ] } },
    { t: HUM, cam: { hand: 0.08, f: 4, fine: 2, close: 0.03, keys: [
      { t: 0, p: [55.43, -2.78, 13.44], look: [55.42, -3.14, 13.8], mm: 48 },
      { t: EYE - HUM, p: [55.43, -2.8, 13.46], look: [55.42, -3.14, 13.8], mm: 48 },
    ] } },
    { t: EYE, cam: { hand: 0.08, f: 2.8, fine: 2, close: 0.05, keys: [{ t: 0, p: [55.42, -2.86, 13.1], look: [55.34, -3.36, 13.54], mm: 46, focus: 0.66 }] } },
  ],
  play: {
    hour: 'night', floor: -1, floors: [-1], mirror: [55.4, -2.9, 12.6], focus: FACE,
    build: [
      part('rosie', { at: BED, floor: FLOOR, lean: 34, head: { turn: -0.2, nod: 0.12, tip: 0.05 }, wakes: EYE, sees: [55.6, -2.95, 13.3] }),
      part('cup', { at: [55.52, LEDGE, 13.82], yaw: 12 }),
      part('phone', { at: [55.385, LEDGE, 13.81], to: [55.403, LEDGE, 13.812], yaw: 180, bright: 0.55, hum: HUM, seconds: 0.9 }),
      part('swimmer', { at: [46.1, -5.74, 3.7], yaw: 205, from: OUT, to: COUCH }),
      part('lamps', [
        { p: [56.5, -2.0, 12.4], at: FACE, colour: 0xffd9ae, k: 1.6, angle: 0.5, shade: 1 },
        { p: [54.6, -2.7, 13.9], at: FACE, colour: 0xffc98f, k: 1.2, angle: 0.6 },
      ]),
      async ctx => (await import('./spa_water.js')).water(ctx, {
        from: -1, to: COUCH, eye: t => [0, DIVE.findLast(k => k[0] <= t + 0.001)[1][1], 0], plunge: { t: 0, at: [50.9, WATER, 8.0] }, rise: { t: OUT, at: [50.45, WATER, 7.3] },
        breath: [[0.45, 50.62, -5.0, 7.45], [0.8, 50.3, -4.95, 7.2, 18]],
      }),
    ],
  },
};
