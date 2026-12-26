import * as THREE from 'three';
import { ARMS } from '../people/head/motion.js';
import { office as meeting } from '../play/interview/office.js';
import { Place, SEAT, TABLE, THING, at } from '../play/interview/room.js';
import { view } from '../play/interview/view.js';
import { alone } from './office.js';
import { Sitter } from './sitter.js';
import { mug } from './mug.js';
import { ticket } from './ticket.js';
import { smooth, track } from './track.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TOP = TABLE.h;

/** Hands on things. Without `on`: the wrist is where the stage says. */
const all = (a, b) => [0, 1, 2, 3].map(() => [a, b]);
ARMS.lay = { p: [-.05, -.24, .50], n: [.05, -1, 0], e: [.8, -.6, -.3], f: [-.15, -.30, 1], c: [[.10, .16], [.10, .18], [.14, .22], [.20, .28]] };
ARMS.tap = { p: [-.05, -.22, .50], n: [-.10, -1, 0], e: [.8, -.6, -.3], f: [-.15, -.20, 1], c: [[.02, .10], [.75, 1.0], [.95, 1.15], [1.0, 1.2]] };
ARMS.cup = { p: [-.05, -.25, .42], n: [-1, -.05, .1], e: [.5, -1, -.35], f: [-.1, .05, 1], c: [[.30, .55], [.34, .60], [.38, .64], [.44, .70]] };

/** Where the heads are while they sit; every gaze goes there. */
const HEADS = { lluc: V(.51, 1.215, -.80), iu: V(-.47, 1.235, -.80), rosie: V(0, 1.185, .84) };
for (const p of Object.values(HEADS)) p.face = true;

/** Takes away what the game lays on the table of every interview: here only things lie that have a part. */
function clear(P) {
  const over = (x, y, z) => Math.abs(x) < TABLE.w / 2 + .02 && Math.abs(z - TABLE.z) < TABLE.d / 2 + .02 && y > TOP - .004 && y < 1.15, box = new THREE.Box3(), c = V();
  for (const slot in P.parts) P.parts[slot] = P.parts[slot].filter(g => { g.computeBoundingBox(); box.copy(g.boundingBox).getCenter(c); return !(over(c.x, box.min.y + .001, c.z) && box.max.y < 1.15); });
  for (const m of [...P.g.children]) if (m.isMesh && over(m.position.x, m.position.y, m.position.z)) m.removeFromParent();
}
/** Whose place is whose: a laptop, a notebook, water. */
function lay(P, lid) {
  THING.laptop(P, -.60, -.30, Math.PI + .10, TOP, P.screenTex, lid); THING.paper(P, -.12, -.34, .16, TOP, 2); THING.notebook(P, .66, -.12, -.35, TOP, 0x24364f);
  THING.glassOf(P, -.92, -.10, TOP); THING.glassOf(P, -.36, .34, TOP); THING.jug(P, -.98, .12, TOP);
}
/** One picture of the room for all that shines in it. */
function mirror(L, scene, hidden) {
  const pm = new THREE.PMREMGenerator(L.renderer), tone = L.renderer.toneMapping, target = L.renderer.getRenderTarget(); let env = null;
  for (const o of hidden) o.visible = false; L.renderer.toneMapping = THREE.NoToneMapping;
  for (let i = 0; i < 2; i++) { const next = pm.fromScene(scene, .01, .05, 6000, { size: 256, position: V(0, 1.25, .1) }); env?.dispose(); env = next; scene.environment = env.texture; }
  L.renderer.setRenderTarget(target); L.renderer.toneMapping = tone; pm.dispose(); for (const o of hidden) o.visible = true; return env;
}
/** The lamps of a portrait as the game sets them: a large key from the side of the sun and above, a rim from behind, a dim fill. face: whose; lit: { key, rim, fill, sky } measures of it, side: 1 or -1 when the sun shall not decide. Without a face the room's own lamps. */
function lamps(P, face, from, lit = {}) {
  const [key, rim, fill] = P.lamps, { key: k = 1, rim: r = 1, fill: f = 1, sky = 1 } = lit;
  if (!face) { for (const { s, at, to, k: own, a } of P.lamps) { s.position.copy(at); s.target.position.copy(to); s.intensity = own * k; s.angle = a; } P.hemi.intensity = P.skyK * sky; return; }
  const d = from.clone().sub(face).setY(0).normalize(), e = V(-d.z, 0, d.x), sun = lit.side ?? (P.sun.position.clone().setY(0).dot(e) < 0 ? -1 : 1), put = ({ s }, ahead, aside, up, angle, strength) => { s.position.copy(face).addScaledVector(d, ahead).addScaledVector(e, aside * sun).add(V(0, up, 0)); s.target.position.copy(face); s.angle = angle; s.intensity = strength; };
  put(key, .95, 1.25, .85, .42, key.k * .56 * k); put(rim, -1.25, -.75, .75, .5, rim.k * .5 * r); put(fill, 1.5, -.9, .12, .5, key.k * .17 * f); P.hemi.intensity = P.skyK * .62 * sky;
}

/** The meeting room of Remotely, second floor of Norrsken House, as the game builds it. S.play: { cast: { lluc, iu, rosie }: people of src/people/head/looks.js, people: { lluc, iu, rosie }: scores as in Sitter, lines,
 * ticket: { lay, rest }, tap, mug: { push, free, stop } }: seconds. A camera of the shot may say `lit`: { face, key, rim, fill, sky, side }. */
export async function remotely(L, S) {
  const back = alone(), scene = new THREE.Scene(), q = S.play, [firms, sound] = await Promise.all(['companies', 'film-voices-norrsken'].map(n => fetch(`./data/${n}.json`).then(r => r.json()))), firm = firms.find(c => c.id === 'remotely'), P = new Place('film-remotely');
  meeting(P, { look: firm.look, name: firm.name, color: firm.color, people: 2, posters: ['Drafts only', 'Ask about the range', 'Who has the keys?'], boardTitle: 'Breakfast for 12', logo: `./data/logos/${firm.logo}`, level: firm.level }, firm.room);
  clear(P); lay(P); P.done(); scene.add(P.g); const out = await view(scene, false); out.show(P.out);
  const cup = await mug(), slip = await ticket(); scene.add(cup, slip);
  const ways = hands(q), seat = { lluc: SEAT.b, iu: SEAT.a, rosie: SEAT.you }, people = Object.fromEntries(await Promise.all(Object.entries(q.people).map(async ([id, score], i) => { const [x, z, yaw] = seat[id]; return [id, await new Sitter({ cast: q.cast[id], at: [x, z], yaw, sit: SEAT.h, seed: 5 + i * 4, ...score, reach: ways[id] }, q.lines.filter(l => l.who === score.voice).map(l => ({ ...l, sound: sound[l.id] }))).load(L.renderer)]; })));
  for (const p of Object.values(people)) scene.add(p.face);
  const env = mirror(L, scene, Object.values(people).map(p => p.face)); scene.environmentIntensity = q.env ?? .32;
  const places = { ticket: () => V(ways.slip(9).x, TOP, ways.slip(9).z + .01), mug: t => ways.cup(t).add(V(0, .05, 0)), table: () => V(.1, TOP, -.2), nowhere: () => V(-.6, .9, .1) }, spot = (n, t) => Array.isArray(n) ? V(...n) : HEADS[n] ?? places[n](t);
  return { scene, people, P, dispose() { back(); out.dispose(); P.dispose(); env.dispose(); for (const p of Object.values(people)) p.face.dispose(); scene.clear(); },
    arrange(t, cam) {
      const { lit, without = [] } = L.film.eye.cam(t); for (const [id, p] of Object.entries(people)) { p.face.visible = !without.includes(id); if (p.face.visible) p.set(t, spot); }
      lamps(P, lit?.face ? HEADS[lit.face] : null, cam.position, lit); out.update(cam); slip.position.copy(ways.slip(t)); slip.rotation.set(ways.tip(t), ways.turn(t), 0, 'YXZ'); cup.position.copy(ways.cup(t)); cup.rotation.y = q.mug.turn ?? 0;
    } };
}

/** The way of ticket, mug and the hand that moves them, all from the same numbers, so that neither floats. */
function hands({ ticket: k, tap, mug: m }) {
  const slide = track([[k.lay, 0], [k.rest, 1]]), fall = t => smooth((k.lay - t) / .5), from = V(.32, 0, -.22), to = V(.09, 0, .05), slip = t => from.clone().lerp(to, slide(t)).add(V(.05 * fall(t), TOP + .0004 + .13 * fall(t), -.05 * fall(t)));
  const a = V(...m.from), b = V(...m.to), u = t => { const go = m.free - m.push, glide = m.stop - m.free, top = 1 / (go / 2 + glide / 2), x = Math.min(Math.max(t - m.push, 0), go + glide); return x < go ? top * x * x / go / 2 : top * (go / 2 + (x - go) - (x - go) ** 2 / glide / 2); }, cup = t => a.clone().lerp(b, u(t)).setY(TOP);
  const hold = (t, on, off, s = .22) => smooth((t - on + s) / s) * (1 - smooth((t - off) / s));
  return { slip, cup, tip: t => .55 * fall(t), turn: t => .10 + .25 * (1 - slide(t)),
    lluc: { R: t => { if (t < tap - .9) return [hold(t, -1, k.rest + .12), slip(t).add(V(.028, .062, -.215))]; if (t < m.push - 1) return [hold(t, tap - .25, tap + .55, .3), slip(9).add(V(.030, .070 + .030 * (1 - hold(t, tap, tap + .12, .11)), -.215))]; return [hold(t, -1, m.free + .02, .3), cup(t).add(V(-.040, .062, -.100))]; } } };
}
void at;
