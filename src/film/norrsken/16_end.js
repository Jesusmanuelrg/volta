// The end: blue hour over the beach. The camera goes on up and back from the roof until the house lies among the lights, the harbour and the hill behind it, and there it nearly stands.
import { row, cue } from './card.js';
import { dive } from './dive.js';
import { LENGTH, party } from './party.js';
/** Where people find the game. */
export const ADDRESS = 'tourbarcelona.live';
const beats = row('end').beats, end = beats * .6, at = name => cue('end', name), beat = .6, NAME = 'Norrsken House';
const line = (kind, t, text, size, y, more) => ({ kind, t, len: end - t, hold: 1, live: 9, text, size, at: [.5, y], ...more });
export default {
  id: 'end', file: '16_end', beats, time: [[0, 'lit']], sun: { az: 214 }, ev: .25, warmth: .2, haze: .5, take: 6, sea: 1, lights: 1, stars: .6, cells: { reach: 3600, max: 150 }, centre: [1570, 1985], build: [party([214, 5.2], LENGTH)],
  words: [line('dusk', at('name'), NAME, .088, .2), line('dusk', at('name') + beat, 'Now playable.', .088, .365), line('note', at('under'), 'See you at FIKA.', .034, .47), line('note', at('address'), ADDRESS, .026, .93, { lamp: at('beep') - at('address') })],
  cam: { f: 0, fine: 2, hand: .04, keys: dive([1590, 12, 2000], [
    { t: 0, far: 80, from: 50, high: 40, yaw: 6, down: 17, mm: 25 },
    { t: 1.2, far: 128, from: 47, high: 60, yaw: 10, down: 13, mm: 26 },
    { t: 2.4, far: 156, from: 44, high: 70, yaw: 11, down: 11.5, mm: 27, rest: .6 },
    { t: end, far: 168, from: 43, high: 74, yaw: 11, down: 11.5, mm: 27, rest: .7 }]) },
};
