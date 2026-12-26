import { row, cue } from './card.js';
import { LOOK, MORNING } from './indoors.js';
import { through } from './revolving.js';
const { beats, lines } = row('fika'),
  at = name => cue('fika', name),
  CUP = at('cup'),
  TURN = at('turn'),
  WHO = 1.5,
  RIM = 3.45,
  RAD = Math.PI / 180,
  [LINE] = lines;
const HERE = [27.0, 5.42],
  NURIA = [28.15, 4.15],
  yaw = through([[-0.2, 128], [0.35, 172], [TURN - 0.1, 176], [TURN + 0.5, 48], [6, 46]]),
  walk = through([[-0.4, [26.15, 4.55]], [0, [26.52, 4.95]], [0.32, [26.9, 5.32]], [0.5, HERE], [6, HERE]]);
/** A place and a direction told from Rosie: to her right, up, ahead. */
const dir = (t, [r, u, f]) => { const a = yaw(t) * RAD; return [Math.cos(a) * r + Math.sin(a) * f, u, Math.sin(a) * r - Math.cos(a) * f]; },
  place = (t, v) => { const [x, y, z] = dir(t, v), [px, pz] = walk(t); return [px + x, y, pz + z]; },
  mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k),
  ease = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
/** The middle of the cup: over the counter in the barista's hand, then in hers, before her chest and up to her lips. */
const given = through([[-0.4, [27.75, 1.22, 6.62]], [0.05, [27.62, 1.25, 6.5]], [CUP, [27.08, 1.25, 5.98]], [CUP + 0.4, [27.04, 1.24, 5.85]]]),
  hers = through([[CUP, [-0.02, 1.25, 0.5]], [1.3, [0.06, 1.17, 0.36]], [3.1, [0.05, 1.18, 0.34]], [3.75, [0.0, 1.385, 0.2]], [5.4, [0.0, 1.38, 0.2]]]),
  cup = t => mix(given(t), place(t, hers(t)), ease((t - CUP) / 0.4));
const guests = async stage => (await import('../guests.js')).guests(
  [
    { cast: 'dm1', at: [27.68, 6.98], yaw: -24, look: [[-1, [27.3, 1.2, 6.1]], [CUP - 0.1, [27, 1.5, 5.4]]], mood: [[-1, 'politeSmile', 0.8]], do: [[-1, 'attentive']], arms: [[-1, 'mug', 'R'], [-1, 'hang', 'L']], reach: { R: t => [1 - ease((t - CUP - 0.02) / 0.45), given(Math.min(t, CUP)), 'palm'] } },
    { cast: 'nuria', voice: 'Nuria', at: NURIA, yaw: 222, look: [[-1, [27.05, 1.5, 5.4]]], mood: [[-1, 'listening', 0.6], [LINE.at + 1.2, 'worry', 0.35]], do: [[-1, 'upright'], [LINE.at + 1.3, 'headTilt', 0.5]], arms: [[-1, 'hang'], [LINE.at + 1, 'open', 'R']], lines },
  ],
  [{ make: async () => (await import('../house_things.js')).mug({ color: 0x24544a }), at: cup, turn: t => [0, -yaw(t) * RAD - 0.9, 0] }]
)(stage);
/** She turns on the spot: her feet are not in the picture. */
const turning = ({ named }) => { const p = named.get('rosie'), was = p.where; p.where = t => ({ ...was(t), yaw: yaw(t) * RAD }); };
export default {
  id: 'fika', file: '10_fika', beats, set: 'house', grain: 0.6, look: LOOK,
  cam: { hand: 0.35, f: 0, close: 0.05, keys: [{ t: 0, p: [29.3, 1.52, 7.5], look: [26.85, 1.27, 5.25], mm: 33 }, { t: WHO, p: [29.15, 1.5, 7.35], look: [26.85, 1.29, 5.3], mm: 36 }] },
  cuts: [
    { t: WHO, cam: { hand: 0.3, f: 0, close: 0.05, keys: [{ t: 0, p: [27.5, 1.52, 5.85], look: [28.14, 1.43, 4.15], mm: 44 }, { t: 1.95, p: [27.54, 1.52, 5.72], look: [28.14, 1.44, 4.15], mm: 46 }] } },
    { t: RIM, cam: { hand: 0.3, f: 0, close: 0.05, keys: [{ t: 0, p: [28.3, 1.47, 4.42], look: [26.98, 1.42, 5.44], mm: 58 }, { t: 1.95, p: [28.22, 1.47, 4.48], look: [26.98, 1.43, 5.44], mm: 60 }] } },
  ],
  words: [
    { kind: 'line', who: 'Núria', t: LINE.at, len: 1.0, text: 'Got a minute?' },
    { kind: 'line', who: 'Núria', t: LINE.at + 1.05, len: 3.6, text: 'We’re trying to work out how a bakery ordered a month’s worth of croissants.' },
  ],
  play: {
    hour: MORNING, floor: 0, crowd: { share: 1.3, take: 3, staff: 0, keep: [[27.6, 7, 1], [28.15, 4.1, 1.0]] }, mirror: [27.3, 1.5, 5],
    players: [{
      who: 'rosie', way: walk, look: [[0, [27.5, 1.35, 6.7], 0.2], [LINE.at + 0.3, [28.15, 1.55, 4.15], 0.2]], pose: { smile: 0.3 },
      hands: { R: { grip: 'mug', point: [7.5, 4.1, -3.2], at: cup, palm: t => dir(t, [-1, 0.05, 0.1]), fingers: t => dir(t, [-0.1, 0.35, 0.95]), pole: t => dir(t, [0.7, -1, -0.2]), k: [[CUP - 0.4, 0], [CUP - 0.02, 1]] } },
    }],
    build: [turning, guests],
  },
};
