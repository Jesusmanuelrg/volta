import { row, cue } from './card.js';
import { LOOK, MORNING } from './indoors.js';
const { beats } = row('up'),
  SIGN = cue('up', 'sign'),
  BEAT = 0.6,
  STEP = BEAT / 2,
  MIDDLE = 11.78;
/** The open stairs of the Orbit (tools/norrsken/orbit.mjs): two flights of eleven treads with a landing between them. */
const GO = 0.2723,
  RISE = 0.17273,
  tread = n => (n < 0 ? [50.52 + GO * (n + 0.5), 4.1] : n < 11 ? [50.52 + GO * (n + 0.5), 4.1 + RISE * (n + 1)] : n < 15 ? [53.52 + (n - 10.6) * 0.27, 6.0] : n < 26 ? [54.515 + GO * (n - 14.5), 6.0 + RISE * (n - 14)] : [57.51 + 0.36 * (n - 25.6), 7.9]);
const falls = (from, first, n, by) => Array.from({ length: n }, (_, i) => { const [x, y] = tread(first + i * by); return [from + i * STEP, x + 0.03, y, MIDDLE]; });
const climbing = async s => (await import('../climb.js')).climb([
  { from: -1, yaw: 90, cycle: STEP, falls: falls(-0.6, 0, 7, 2) },
  { from: BEAT, yaw: 90, cycle: STEP, falls: falls(0, 15, 9, 2) },
])(s);
export default {
  id: 'up', file: '11_up', beats, set: 'house', grain: 0.6, look: LOOK,
  cam: { hand: 0.5, f: 0, close: 0.05, keys: [{ t: 0, p: [52.0, 5.0, 14.3], look: [51.7, 4.95, 11.7], mm: 34 }, { t: BEAT, p: [53.0, 5.5, 14.2], look: [52.8, 5.55, 11.7], mm: 34 }] },
  cuts: [
    { t: BEAT, cam: { hand: 0.5, f: 0, close: 0.05, keys: [{ t: 0, p: [59.7, 9.2, 13.3], look: [56.3, 8.3, 11.7], mm: 26 }, { t: BEAT, p: [60.3, 9.35, 13.1], look: [57.6, 9.1, 11.75], mm: 28 }] } },
    { t: SIGN, cam: { hand: 0.4, f: 0, close: 0.05, keys: [{ t: 0, p: [65.6, 9.5, 4.0], look: [74, 9.45, 1.1], mm: 27 }, { t: BEAT, p: [67.2, 9.5, 3.5], look: [74, 9.5, 1.0], mm: 29 }] } },
  ],
  play: {
    hour: MORNING, floor: 2, floors: [1, 2], crowd: { share: 1.2, take: 2 },
    players: [{ who: 'rosie', at: [52, MIDDLE], floor: 2, yaw: 90, look: [[-1, [62, 9.8, 11.6], 0.1]], pose: { smile: 0.4 } }],
    build: [climbing],
  },
};
