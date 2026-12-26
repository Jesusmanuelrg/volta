import { H } from '../land.js';
import { toWorld, turned } from './entrance.js';

/** A companion uses the same crowd row and clothes at both ends of a break. Keep the row if the desk floor unloads. */
export function breaks(house, free) {
  let desk, friend, destination;

  function part() {
    if (friend && !desk) free.push(friend.row);
    desk = friend = null;
  }

  function release(p) {
    if (p === desk) desk = null;
    else free.push(p.row);
  }

  function accompany(person, floor, [x, z], facing, coffee) {
    part();
    const [X, Z] = toWorld(x, z), yaw = turned(facing);
    const L = coffee ? 'coffee' : null;
    desk = person;
    destination = floor;
    friend = {
      ...person, x: X, z: Z, y: house.y + house.house.levels.get(floor).info.y - H(X, Z), yaw, home: [X, Z, yaw],
      mode: 'stand', sit: 0, L, R: null, has: coffee ? ['coffeeL'] : [], gaze: undefined, s0: { ...person.s0, L, R: null },
    };
    return friend;
  }

  function active(floor, list) {
    if (!friend) return list;
    const present = list.filter(p => p !== desk);
    if (destination === floor) present.push(friend);
    return present;
  }
  return { accompany, part, release, active };
}
