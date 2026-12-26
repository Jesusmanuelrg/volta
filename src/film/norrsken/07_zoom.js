// The zoom, one move without a cut: from the cross of the Sagrada Familia over the city and Barceloneta down to the revolving door of Norrsken House.
import { row, cue } from './card.js';
import { dive } from './dive.js';
import { MORNING } from './morning.js';
const DOOR = [1555.6, 1.9, 1986], { beats } = row('zoom'), at = name => cue('zoom', name);
/** Cells of the city that stand in full, by their numbers: the blocks under the first half of the move. Those with sea stay with the horizon, whose water is one sheet from the beach to the skyline. */
const BLOCKS = []; for (let x = -3; x <= 3; x++) for (let z = -6; z <= -2; z++) BLOCKS.push(`${x}_${z}`);
export default {
  id: 'zoom', file: '07_zoom', beats, time: [[0, 'dawn']], sun: MORNING, ev: .1, take: 2, warmth: .2, haze: .2, sea: 1, cells: { reach: 0, ring: 0, max: 150, add: BLOCKS }, centre: [1520, 1990],
  build: [['grade', { con: 1.6, sat: 1.35, cool: 1.2, warm: .4, bloom: .06, key: .5 }]],
  cam: { f: 0, fine: 2, hand: .05, keys: dive(DOOR, [
    { t: 0, far: 4075, from: -17.2, high: 214, yaw: 0, down: 11, mm: 27 },
    { t: at('rush'), far: 3950, from: -16.8, high: 300, yaw: -2, down: 30, mm: 24, roll: 2 },
    { t: at('stop1'), far: 3100, from: -14, high: 700, yaw: -3, down: 24, mm: 24, rest: .8 },
    { t: at('stop2'), far: 1250, from: -7, high: 250, yaw: -4, down: 15, mm: 24, rest: .8 },
    { t: at('stop3'), far: 44, from: -73, high: 9, yaw: 0, down: 7, mm: 24, rest: .6 },
    { t: beats * .6, far: 9.5, from: -118, high: 1.65, yaw: 0, down: -2, mm: 24, rest: 1 }]) },
};
