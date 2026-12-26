// The way of the zoom from the cross of the Sagrada Familia to the revolving door of Norrsken House, as camera keys. Shot sagrada ends where it begins.
import { row, cue } from './card.js';
import { dive } from './dive.js';
const at = name => cue('zoom', name);
/** The middle of the revolving door, on the glass, at the height of the eyes. */
export const DOOR = [1555.6, 1.9, 1986];
export const WAY = dive(DOOR, [
  { t: 0, far: 4075, from: -17.2, high: 214, yaw: 0, down: 11, mm: 27, rest: .85 },
  { t: at('rush'), far: 3950, from: -16.8, high: 290, yaw: -2, down: 28, mm: 25, roll: 2 },
  { t: at('stop1'), far: 3100, from: -14, high: 700, yaw: -3, down: 24, mm: 24, rest: .8 },
  { t: at('stop2'), far: 1250, from: -7, high: 250, yaw: -4, down: 15, mm: 24, rest: .8 },
  { t: at('stop3'), far: 44, from: -73, high: 9, yaw: 0, down: 7, mm: 24, rest: .6 },
  { t: row('zoom').beats * .6, far: 9.5, from: -118, high: 1.65, yaw: 0, down: -2, mm: 24, rest: 1 }]);
