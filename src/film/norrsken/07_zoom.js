// The zoom, one move without a cut: from the cross of the Sagrada Familia over the city and Barceloneta down to the revolving door of Norrsken House.
import { row, cue } from './card.js';
import { onto } from './dive.js';
import { WAY } from './way.js';
import { morning, grade, over, LOOK } from './morning.js';
const at = name => cue('zoom', name), name = (stop, before, len, text, size, wide, spot, more) => ({ kind: 'place', t: at(stop) - before, len, live: 9, text, size, wide, at: onto(WAY, spot), ...more });
export default {
  id: 'zoom', file: '07_zoom', beats: row('zoom').beats, ...LOOK, sun: morning(98.01), ev: .2, take: 2, sea: 1, cells: { reach: 3600, max: 150 }, centre: [1520, 1990],
  build: [grade()],
  words: [name('stop1', .3, .9, 'BARCELONA', .03, .4, [760, 40, 330]), name('stop2', .3, .75, 'LA BARCELONETA', .024, .3, [1530, 25, 1130]), name('stop3', .55, .6, 'NORRSKEN HOUSE', .022, .22, [1556, 18, 1985], { dot: 1 }), over('zoom', 'to get here.', { t: at('stop3') })],
  cam: { f: 0, fine: 2, hand: [[0, .06], [4, .05], [4.8, .02]], keys: WAY },
};
