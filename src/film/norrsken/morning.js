// What the shots of the city share: one morning, one film stock, and one sentence that is written over them word by word, always in the same place.
import { row } from './card.js';
/** A low sun over the sea in clear air; `az` and `el` may differ by a little, as the front of a house asks for it. */
export const morning = (az = 98, el = 11) => ({ az, el, amb: 1.3, si: 7, pg: [1.5, 1.35, 1.55] });
export const grade = more => ['grade', { con: 1.55, sat: 1.3, cool: 1.2, warm: .4, bloom: .06, key: .52, ...more }];
export const LOOK = { time: [[0, 'dawn']], warmth: .2, haze: .3, leaves: 0 };
/** The words over a shot. kept: letters that stood there before the cut; whole: the line they grow into. until: the second at which they go; left out, they stay to the last picture. */
export const over = (id, text, { t = 0, kept = 0, whole, until } = {}) => { const end = row(id).beats * .6; return { kind: 'dusk', t, len: (until ?? end) - t, hold: until ? 0 : 1, text, kept, whole, size: .105, at: [.5, .93] }; };
