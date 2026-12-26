// First light: low over the water towards the beach, a gull slips past the lens, then up until all the city lies there to its hills.
import { row } from './card.js';
import { morning, grade, over, LOOK } from './morning.js';
const boat = (x, z, yaw, id = 'sailing_boat') => [id, [x, z], yaw, { y: -1.7, scale: 1 }];
export default {
  id: 'sea', file: '01_sea', beats: row('sea').beats, ...LOOK, sun: morning(), ev: .2, take: 3, sea: 1, cells: { reach: 3600, max: 150 },
  dress: [boat(2060, 2230, 300), boat(2010, 2050, 322), boat(1905, 2120, 285)],
  build: [grade(), ['gulls', [[2262, 5.2, 2532, 316, 95, .25], [1990, 20, 2180, 300, 9, .2], [1960, 26, 2110, 310, 8, 0], [2010, 17, 2140, 330, 8, .1]]]],
  words: [over('sea', 'Every morning', { t: .3 })],
  cam: { f: 0, fine: 2, hand: .1, keys: [
    { t: 0, p: [2300, 2.2, 2560], look: [1500, 78, 1150], mm: 27, roll: -3 },
    { t: .6, p: [2170, 7, 2290], look: [1330, 70, 700], mm: 26, roll: 0 },
    { t: 1.2, p: [1965, 48, 1850], look: [1000, 40, -300], mm: 26, roll: 3 },
    { t: 1.8, p: [1700, 135, 1290], look: [700, 20, -1100], mm: 27, roll: 2 }], ends: [1, 1] },
};
