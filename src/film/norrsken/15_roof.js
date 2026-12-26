import { row, cue } from './card.js';
import { toOwn, toWorld } from '../../norrsken/entrance.js';
import { through } from './revolving.js';
import end from './16_end.js';
const { beats } = row('roof'),
  len = beats * 0.6,
  CHEERS = cue('roof', 'cheers'),
  LIFT = cue('roof', 'lift'),
  FLOOR = 19.5,
  LAND = 1.9,
  SUN = [214, 5.2];
/** The first picture of `end` in metres of the house: there this flight arrives. */
const [last] = end.cam.keys,
  own = ([x, y, z]) => { const [a, b] = toOwn(x, z); return [a, y, b]; },
  GOAL = own(last.p(last.t)),
  SEEN = own(last.look(last.t));
const RAD = Math.PI / 180,
  MIDDLE = [20.9, 2.6];
/** One of the round: angle and distance from the middle of the toast. */
const round = (cast, angle, far = 0.66, more) => {
  const a = angle * RAD, u = [Math.cos(a), Math.sin(a)], at = [MIDDLE[0] + u[0] * far, MIDDLE[1] + u[1] * far];
  const mug = through([[0, [at[0] - u[0] * 0.33, FLOOR + 1.13, at[1] - u[1] * 0.33]], [CHEERS - 0.24, [at[0] - u[0] * 0.36, FLOOR + 1.2, at[1] - u[1] * 0.36]], [CHEERS, [MIDDLE[0] + u[0] * 0.075, FLOOR + 1.42, MIDDLE[1] + u[1] * 0.075]], [CHEERS + 0.16, [MIDDLE[0] + u[0] * 0.13, FLOOR + 1.43, MIDDLE[1] + u[1] * 0.13]], [LIFT - 0.1, [MIDDLE[0] + u[0] * 0.3, FLOOR + 1.62, MIDDLE[1] + u[1] * 0.3]], [LIFT + 0.7, [MIDDLE[0] + u[0] * 0.34, FLOOR + 1.86, MIDDLE[1] + u[1] * 0.34]]]);
  return { cast, at, yaw: Math.atan2(-u[0], u[1]) / RAD, mug, ...more };
};
const others = (cast, x, z, yaw, more) => { const a = yaw * RAD, f = [Math.sin(a), -Math.cos(a)], r = [Math.cos(a), Math.sin(a)], p = (h, k, s) => [x + f[0] * k + r[0] * s, FLOOR + h, z + f[1] * k + r[1] * s]; return { cast, at: [x, z], yaw, mug: through([[0, p(1.12, 0.3, 0.14)], [CHEERS + 0.1, p(1.16, 0.32, 0.14)], [CHEERS + 0.7, p(1.7, 0.3, 0.2)], [LIFT + 0.8, p(1.84, 0.26, 0.22)]]), ...more }; };
const ROUND = [round('nuria', 168), round('marc', 214), round('bm5b', 262), others('f03', 18.9, 1.95, 82), others('m11', 18.7, 2.9, 88), others('f15', 17.6, 3.2, 80), others('sm1', 17.3, 2.2, 95), others('m10', 22.2, 4.6, 250), others('sf2', 16.2, 2.6, 85)];
const HERS = round('rosie', 112);
const LENS = [[0, [23.9, 21.02, 1.85]], [LIFT - 0.3, [24.2, 21.1, 1.72]]];
/** Backwards and up: how far the lens is from the middle grows by ratio, as in the zoom. */
const fly = t => {
  if (t <= LIFT - 0.3) return through(LENS)(t);
  const u = (t - LIFT + 0.3) / (len - LIFT + 0.3), a = LENS[1][1], e = 0.12 * u + 0.88 * u ** 2.1, d0 = Math.hypot(a[0] - MIDDLE[0], a[2] - MIDDLE[1]), d1 = Math.hypot(GOAL[0] - MIDDLE[0], GOAL[2] - MIDDLE[1]), w0 = Math.atan2(a[2] - MIDDLE[1], a[0] - MIDDLE[0]), w1 = Math.atan2(GOAL[2] - MIDDLE[1], GOAL[0] - MIDDLE[0]);
  const d = d0 * (d1 / d0) ** e, w = w0 + (w1 - w0) * Math.min(1, u * 1.15) ** 1.2 * (u >= 1 ? 1 : 1), k = Math.min(1, w1 === w0 ? 1 : (w - w0) / (w1 - w0));
  return [MIDDLE[0] + d * Math.cos(w0 + (w1 - w0) * k), 19.5 + (a[1] - 19.5) * ((GOAL[1] - 19.5) / (a[1] - 19.5)) ** e, MIDDLE[1] + d * Math.sin(w0 + (w1 - w0) * k)];
};
const gaze = through([[0, [20.6, 20.86, 2.75]], [LIFT - 0.3, [20.6, 20.9, 2.75]], [LIFT + 0.6, [21.6, 20.2, 3.1]], [len, SEEN]]);
const world = f => t => { const [x, y, z] = f(t), [a, b] = toWorld(x, z); return [a, y, b]; };
const mugOf = q => ({ make: async () => (await import('../mug.js')).mug({ coffee: true }), at: t => { const p = q.mug(t); return [p[0], p[1] - 0.05, p[2]]; }, turn: () => [0, (90 - q.yaw) * RAD + 1.2, 0] });
export default {
  id: 'roof', file: '15_roof', beats, time: [[0, 'sunset'], [LIFT, 'sunset'], [len, 'lit']], sun: { az: 214 }, ev: [[0, 0.1], [LIFT, 0.1], [len, 0.25]], warmth: 0.2, haze: 0.5, take: 6, sea: 1, lights: 1, stars: 0.6, cells: { reach: 3600, max: 150 }, centre: [1570, 1985],
  cam: { f: 0, fine: 2, hand: [[0, 0.25], [LIFT, 0.1], [len, 0.04]], close: 0.1, keys: Array.from({ length: 37 }, (_, i) => ({ t: i * 0.1, p: world(fly), look: world(gaze), mm: i < 15 ? 26 : 26 - (i - 15) / 21 })) },
  build: [['terrace', {
    sun: SUN,
    light: { day: [[0, [1.0, 0.86, 0.84]], [LIFT, [1.0, 0.86, 0.84]], [len, [0.05, 0.055, 0.1]]], lamp: [[0, 1.2], [len, 1.5]], sun: [[0, [8.4, 4.1, 1.55]], [LIFT, [8.4, 4.1, 1.55]], [LIFT + 1, [0, 0, 0]]], glow: 1.2, room: [[0, 0.5], [len, 0.12]] },
    lead: { who: 'rosie', at: HERS.at, y: FLOOR, yaw: HERS.yaw, look: [[0, [20.3, 21.0, 2.7], 0.2]], pose: { smile: 0.8 }, hands: { R: { grip: 'mug', at: Array.from({ length: 37 }, (_, i) => { const p = HERS.mug(i * 0.1); return [i * 0.1, [p[0] + 0.03, p[1], p[2] + 0.035]]; }), palm: [[0, [-0.6, 0, -0.8]]], fingers: [[0, [-0.75, 0.3, 0.6]]] } } },
    people: ROUND.map(q => ({ cast: q.cast, at: q.at, y: FLOOR, yaw: q.yaw, look: [[-1, [20.9, 21.05, 2.6]], [CHEERS + 0.35, [22, 21.1, 2.4]]], mood: [[-1, 'smile', 0.8], [CHEERS, 'delight', 0.7]], do: [[-1, 'attentive']], arms: [[-1, 'mug', 'R'], [-1, 'hang', 'L']], reach: { R: t => [1, q.mug(t), 'palm'] } })),
    things: [...ROUND, HERS].map(mugOf),
  }]],
};
