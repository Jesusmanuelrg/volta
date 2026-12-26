import * as THREE from 'three';
import { actor } from '../people/head/motion.js';
import { Resident } from './resident.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), SIDES = ['L', 'R'];

/** A person of the library at a table, close to the lens, whose hands can lie on things. Everything of Resident, and:
 * lang and lips of a line: its language, and how it is spoken if that is not how it is written ("one forty four");
 * reach: { L, R }: functions of time -> [how far 0..1, place of the wrist in the world]. An arm of the score without `on` keeps that place exactly, one with `on` is drawn to the table. */
export class Sitter extends Resident {
  /** spot: (who or place, t) -> a point of the world; a point with `face: true` is somebody's face, and the eyes wander over it. */
  set(t, spot) {
    const { drive } = this.one, { q } = this, about = { seat: q.sit, table: q.sit ? .74 : 0, seed: q.seed };
    this.face.updateWorldMatrix(true, false); this.part ||= this.study(spot, about); drive.show(this.part, t, about);
    const far = SIDES.map(k => q.reach?.[k]?.(t)); if (!far.some(r => r?.[0])) return;
    drive.show(this.part, t, { ...about, more: { at: far.map((r, i) => r?.[0] ? this.wrist(i).lerp(V(...drive.toOwn(r[1].toArray())), r[0]).toArray() : null) } });
  }
  /** The score, told from where the eyes are while sitting: heads turn too far down when they are thought to be those of somebody who stands. */
  study(spot, about) {
    const { drive } = this.one, { q } = this, places = {}, look = q.look.map(([s, who, ...more], i) => { const p = spot(who, s); places['p' + i] = { at: drive.toOwn(p.toArray()), face: !!p.face }; return [s, 'p' + i, ...more]; });
    const score = { ...drive.score, seed: q.seed, wanders: false, places, look: [[-9, 'p0'], ...look], mood: q.mood || [], do: q.do || [], arms: q.arms || [], blink: q.blink || [], laugh: q.laugh || [], say: this.lines.map(l => ({ at: l.at, text: l.lips ?? l.words, lang: l.lang ?? 'en', seconds: l.sound.secs, energy: q.energy ?? 1, loud: u => l.sound.loud[Math.max(0, Math.min(l.sound.loud.length - 1, Math.round(u * 60)))] ?? 0 })) };
    drive.show(actor(score), 0, about); const [a, b] = drive.score.eyes, M = drive.M, from = [0, 1, 2].map(r => [0, 1, 2].reduce((s, k) => s + M[60 + r * 4 + k] * (a[k] + b[k]) / 2, M[60 + r * 4 + 3]));
    return actor({ ...score, from });
  }
  /** The wrist (0 left, 1 right) in the person's own space. */
  wrist(i) { const { M, body } = this.one.drive, h = i ? 13 : 9, j = body.J[h], o = h * 12; return V(...[0, 1, 2].map(r => M[o + r * 4] * j[0] + M[o + r * 4 + 1] * j[1] + M[o + r * 4 + 2] * j[2] + M[o + r * 4 + 3])); }
  /** The middle of the palm, where a hand holds things, in the world. */
  palm(side) { const { M } = this.one.drive, o = (side === 'R' ? 22 : 23) * 12; return this.face.localToWorld(V(M[o + 3], M[o + 7], M[o + 11])); }
  /** The tip of a finger in the world: 0 thumb, 1 index ... 4 little. */
  tip(side, finger) { const b = this.one.h.bones, last = b[`${side} Finger${finger}2`], before = b[`${side} Finger${finger}1`], a = V().setFromMatrixPosition(before.matrixWorld), c = V().setFromMatrixPosition(last.matrixWorld); return c.add(c.clone().sub(a).setLength(finger ? .020 : .026)); }
  /** Between the eyes, in the world. */
  middle() { return this.one.h.middle(); }
}
