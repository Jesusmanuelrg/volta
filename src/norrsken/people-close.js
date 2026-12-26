import { Vector3 } from 'three';
import { turned } from './entrance.js';

const cast = { remotely: 'nuria', enginy: 'm04', 'alinia-ai': 'f06', cooltra: 'm11', 'delfos-energy': 'f04' };
const women = ['f03', 'f07', 'f15'], men = ['m16', 'm20', 'm01'];
const female = p => p.id === 'mum' || /woman|_f$/.test(p.id);
const faceOf = p => cast[p.firm?.id] ?? (female(p) ? women : men)[p.n % 3];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);

function portrait(house, p, eye) {
  const F = house.foot, portrait = innerWidth < innerHeight, compact = innerWidth < 900 && innerHeight >= 500;
  const angle = { enginy: -.81, 'delfos-energy': Math.PI / 12 }[p.firm?.id];
  const yaw = angle == null ? Math.atan2(p.x - F.pos.x, F.pos.z - p.z) : turned(angle);
  const sx = Math.sin(yaw), sz = -Math.cos(yaw), y = house.y + house.house.levels.get(house.id).info.y + eye;
  const d = Math.min(1.04, house.floors.room(p.x, y, p.z, -sx, -sz, 1.12) - .035);
  if (d < .5) return;
  const shift = compact ? 0 : .105 * innerWidth / innerHeight;
  return {
    from: [p.x - sx * d, y + .036, p.z - sz * d],
    at: [p.x - sz * shift, y - (portrait ? .28 : compact ? .25 : .107), p.z + sx * shift],
    fov: 2 * Math.atan((portrait ? .58 : .417) / d) * 180 / Math.PI,
    width: innerWidth, height: innerHeight,
  };
}

/** A single actor replaces a crowd row, never the row's owner. A late load cannot attach to a later visit. */
export function closeUp(house) {
  const F = house.foot, eye = new Vector3(), screen = new Vector3();
  let slot, speaker, shot, line, ended = false;

  function clear() {
    if (shot && F.shot === shot) F.shot = null;
    shot = speaker = line = null;
    slot?.actor?.hush();
  }

  async function load(next) {
    let actor;
    try {
      const [{ Actor }, { face }] = await Promise.all([import('../play/interview/actors.js'), import('../people/face.js')]);
      if (slot !== next) return;
      actor = await Actor.load(next.id, { face, seed: next.person.n + 9, mood: 'warm, quick' });
      actor.do('rest');
      actor.settle(.7);
      await house.G.firsts.ready(actor.root, house.scene);
      if (slot !== next) return;
      next.actor = actor;
      actor = null;
    } catch (error) {
      console.warn('Norrsken conversation', next.id, error);
    } finally { actor?.dispose(); }
  }

  function choose(p) {
    const id = p && faceOf(p);
    if (slot?.id === id && p) {
      slot.person = p;
      return;
    }
    slot?.actor?.dispose();
    slot = p && { id, person: p };
    if (slot) load(slot);
  }

  function focus(p) {
    if (ended) return;
    choose(p);
    speaker = p;
  }

  function reveal(next) {
    if (next.cutting) return;
    next.cutting = true;
    house.fade(() => { next.ready = next.person; }).finally(() => { next.cutting = false; });
  }

  function draw(here, camera, dt) {
    if (speaker && (!F.ask.now?.chat || !here.includes(speaker))) clear();
    if (!speaker) {
      const old = slot?.person;
      if (old && (!here.includes(old) || distance(old, F.pos) > 14)) choose(null);
      if (!slot) {
        const near = here.find(p => p.firm && distance(p, F.pos) < 11);
        if (near) choose(near);
      }
    }
    const actor = slot?.actor, p = slot?.person;
    if (!actor) return;
    const talking = speaker === p, d = distance(p, F.pos);
    if (slot.shown !== p) {
      screen.set(p.x, house.y + house.house.levels.get(house.id).info.y + 1, p.z).project(camera);
      const inView = screen.z < 1 && Math.abs(screen.x) < 1.25;
      if ((d < 3.5 || inView) && !house.busy && slot.ready !== p) {
        actor.root.visible = false;
        if (talking) reveal(slot);
        return;
      }
      actor.place(p.x, p.z, p.yaw * 180 / Math.PI, p.sit, 0);
      actor.root.position.y = house.y + house.house.levels.get(house.id).info.y;
      eye.copy(camera.position);
      actor.look = eye;
      house.scene.add(actor.root);
      slot.shown = p;
      actor.do('rest');
      actor.settle(.5);
    }
    if (talking && (!shot || shot.width !== innerWidth || shot.height !== innerHeight)) {
      shot = portrait(house, p, actor.headAt().y - actor.root.position.y);
      if (shot) {
        F.shot = shot;
        F.blend = null;
      }
    }
    if (shot) {
      eye.fromArray(shot.from);
      const { sun } = house.stage, dx = eye.x - shot.at[0], dz = eye.z - shot.at[2];
      sun.position.set(p.x + dx * 10 - dz * 5, eye.y + 6, p.z + dz * 10 + dx * 5);
      F.bike.hero.show(false);
    } else eye.set(F.pos.x, F.y + 1.63, F.pos.z);
    if (talking && line !== F.ask.now.text) {
      line = F.ask.now.text;
      actor.hush();
      actor.do('talk');
      if (line) actor.speak(line, Math.max(1.15, line.split(/\s+/).length / 2.85));
    }
    const target = Math.atan2(eye.x - p.x, p.z - eye.z);
    const turn = Math.atan2(Math.sin(target - p.yaw), Math.cos(target - p.yaw));
    const facing = talking || (!p.sit && d < 2.6) ? p.yaw + (p.sit ? Math.max(-.45, Math.min(.45, turn)) : turn) : p.yaw;
    const gap = facing + actor.root.rotation.y;
    actor.root.rotation.y -= Math.atan2(Math.sin(gap), Math.cos(gap)) * (talking ? 1 : 1 - Math.exp(-8 * dt));
    actor.root.visible = talking || distance(p, camera.position) > .58;
    actor.far(talking ? 1 : d);
    actor.update(dt);
    return p;
  }

  function leave() {
    ended = true;
    clear();
    choose(null);
  }
  return { focus, draw, leave };
}
