import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Quaternion, Vector3 } from 'three';
import { INDEX } from '../../src/hero/rig.js';
import { REST } from '../../src/hero/body.js';
import { tailor } from './swim-cut.mjs';
import { detail } from './swim-detail.mjs';

const pack = (T, a) => Buffer.from(T.from(a).buffer).toString('base64');
const unpack = s => new Uint16Array(Uint8Array.from(Buffer.from(s, 'base64')).buffer);
const clamp = t => Math.max(0, Math.min(1, t));
const ease = t => t * t * (3 - 2 * t);
const ramp = (a, b, x) => ease(clamp((x - a) / (b - a)));
const point = name => REST[INDEX[name]];
const bone = (name, weight) => [INDEX[name], weight];
const V = (x, y, z) => new Vector3(x, y, z);

function segment(start, end, a, b) {
  const axis = end.clone().sub(start), target = point(b).clone().sub(point(a));
  const ratio = target.length() / axis.length();
  const turn = new Quaternion().setFromUnitVectors(axis.normalize(), target.normalize());
  return p => {
    const v = p.clone().sub(start);
    v.addScaledVector(axis, v.dot(axis) * (ratio - 1));
    return v.applyQuaternion(turn).add(point(a));
  };
}

/** A-pose landmarks in metres on the realistic bodies in Blender Studio's CC0 Human Base Meshes 1.4.1. */
function limbs(male, side) {
  const s = side === 'R' ? 1 : -1;
  const mirror = ([x, y, z]) => V(s * x, y, z);
  const shoulder = mirror(male ? [.164, 1.341, .002] : [.144, 1.319, .004]);
  const elbow = mirror(male ? [.294, 1.091, 0] : [.237, 1.064, .028]);
  const wrist = mirror(male ? [.376, .882, -.063] : [.343, .865, -.025]);
  const knuckle = mirror(male ? [.421, .792, -.092] : [.399, .771, -.05]);
  const hip = mirror(male ? [.089, .886, -.018] : [.092, .887, -.013]);
  const knee = mirror(male ? [.139, .448, .017] : [.109, .453, .007]);
  const ankle = mirror(male ? [.172, .073, .059] : [.12, .079, .043]);
  const upper = segment(shoulder, elbow, 'arm' + side, 'fore' + side);
  const lower = segment(elbow, wrist, 'fore' + side, 'hand' + side);
  const palm = segment(wrist, knuckle, 'hand' + side, 'middle1' + side);
  const thigh = segment(hip, knee, 'thigh' + side, 'shin' + side);
  const shin = segment(knee, ankle, 'shin' + side, 'foot' + side);
  return {
    arm(p, trunk, share) {
      const bend = ramp(elbow.y + .053, elbow.y - .046, p.y);
      const grip = ramp(wrist.y + .045, wrist.y - .018, p.y);
      const q = upper(p).lerp(lower(p), bend).lerp(palm(p), grip);
      const w = [bone('chest', 1 - share), bone('arm' + side, share * (1 - bend)), bone('fore' + side, share * bend * (1 - grip)), bone('hand' + side, share * grip)];
      return [trunk.lerp(q, share), w, 0];
    },
    leg(p) {
      const bend = ramp(knee.y + .084, knee.y - .056, p.y), sole = ramp(ankle.y + .061, ankle.y - .017, p.y);
      const foot = p.clone().sub(ankle).add(point('foot' + side));
      const heel = male ? .186 : .131;
      foot.x -= s * (heel - Math.abs(ankle.x) + Math.max(.02 - p.z, 0) * (male ? .22 : .16));
      foot.y = .003 + Math.max(0, p.y + (male ? .005 : -.003)) * (male ? 1.15 : 1.08);
      const q = thigh(p).lerp(shin(p), bend).lerp(foot, sole);
      const tuck = male ? ramp(.659, .726, q.y) * .12 : 0;
      q.x += (s * .093 - q.x) * tuck;
      q.z *= 1 - tuck;
      return [q, [bone('thigh' + side, 1 - bend), bone('shin' + side, bend * (1 - sole)), bone('foot' + side, sole)], 0];
    },
  };
}

function waist(p, fabric, male) {
  const fall = ramp(.877, .991, p.y) * ramp(1.102, .995, p.y);
  if (!fall) return;
  const rx = (male ? .164 : .147) + (.994 - p.y) * .21;
  const rz = (male ? .113 : .102) + (.994 - p.y) * .145;
  const radius = Math.hypot(p.x / rx, (p.z - .003) / rz);
  const scale = 1 + fall * ((fabric ? 1.025 : .99) / radius - 1);
  p.x *= scale;
  p.z = .003 + (p.z - .003) * scale;
}

function torso(p, male) {
  const y = .984 + (p.y - .943) * (male ? 1.06 : 1.13);
  const x = Math.abs(p.x);
  const q = V(p.x, y, p.z + (male ? .036 : .044));
  q.y -= ramp(1.34, 1.45, y) * ramp(.052, .135, x) * .008;
  const neck = ramp(1.409, 1.518, y) * ramp(.12, .069, x);
  const radius = Math.hypot(q.x, q.z - .024);
  const width = (male ? .068 : .061) - .013 * ramp(1.508, 1.554, y);
  const collar = 1 + neck * (width / radius - 1);
  q.x *= collar;
  q.z = .024 + (q.z - .024) * collar;
  if (male && y < 1.13) {
    waist(q, false, male);
    const inset = 1 - .16 * ramp(.997, .964, y);
    q.x *= inset;
    q.z *= inset;
  }
  const chest = ramp(1.086, 1.201, y), spine = ramp(.995, 1.106, y), head = ramp(1.45, 1.575, y);
  return [q, [bone('hips', 1 - spine), bone('spine', spine * (1 - chest)), bone('chest', chest * (1 - head)), bone('neck', head)], 0];
}

function fingers(groups, right) {
  const side = right ? 'R' : 'L';
  const weights = new Map();
  for (const group of groups) {
    const index = Math.floor((group - 64) / 4);
    const finger = ['little', 'ring', 'middle', 'index', 'thumb'][right ? index : 9 - index];
    const name = group < 64 ? 'hand' : finger + Math.min(3, 1 + group % 4);
    weights.set(name, (weights.get(name) ?? 0) + 1 / groups.size);
  }
  return [...weights].map(([name, weight]) => bone(name + side, weight));
}

function swim([points, triangles, shade], male) {
  const parts = points.map(() => new Set()), links = points.map(() => new Set());
  for (const [group, a, b, c] of triangles) {
    for (const i of [a, b, c]) parts[i].add(group);
    links[a].add(b).add(c);
    links[b].add(a).add(c);
    links[c].add(a).add(b);
  }
  const pair = { R: limbs(male, 'R'), L: limbs(male, 'L') };
  const roots = new Set(points.map((p, i) => parts[i].has(19) ? i : -1));
  roots.delete(-1);
  for (const i of roots) for (const j of links[i]) roots.add(j);
  let arm = parts.map(groups => {
    const limb = [...groups].some(g => [9, 10, 11, 12, 20, 21].includes(g) || g >= 64);
    return limb ? groups.has(1) ? .5 : 1 : 0;
  });
  for (let n = 0; n < 6; n++) arm = arm.map((v, i) => (v + [...links[i]].reduce((sum, j) => sum + arm[j], 0) / links[i].size) * .5);
  const samples = points.map(([x, y, z], i) => {
    const p = V(x, y, z), side = pair[x < 0 ? 'L' : 'R'];
    if (!roots.has(i) && y < .82) return side.leg(p);
    if (!male && y < .942 && !arm[i]) {
      const [leg] = side.leg(p);
      if (y < .625) return side.leg(p);
      const [hip] = torso(p, false);
      hip.z -= .016 * ramp(.945, .785, y);
      hip.lerp(leg, ramp(.86, .645, y));
      const thigh = ramp(.911, .726, y) * (.5 + .5 * ramp(0, .057, Math.abs(x)));
      return [hip, [bone('hips', 1 - thigh), bone(x < 0 ? 'thighL' : 'thighR', thigh)], 0];
    }
    const body = torso(p, male);
    if (arm[i] < .005) return body;
    const result = side.arm(p, body[0], arm[i]);
    result[2] = arm[i];
    if ([...parts[i]].some(group => group >= 64)) result[1] = fingers(parts[i], x > 0);
    return result;
  });
  const P = [], SI = [], SW = [], fabric = [], ix = [], ao = [], hem = [];
  const add = (p, weights, material, light = 255, edge = .03) => {
    const n = P.length;
    const W = weights.filter(([, w]) => w > 0).sort((a, b) => b[1] - a[1]);
    let left = 255;
    for (let k = 0; k < 4; k++) {
      const w = k >= W.length ? 0 : k === W.length - 1 ? left : Math.min(left, Math.round(W[k][1] * 255));
      SI.push(W[k]?.[0] ?? 0);
      SW.push(w);
      left -= w;
    }
    if (left || !Number.isFinite(p.lengthSq())) throw new Error('Bad swim vertex ' + n);
    P.push(p);
    fabric.push(material);
    ao.push(light);
    hem.push(Math.round(edge * 8000));
    return n;
  };
  for (const [i, sample] of samples.entries()) {
    const light = [...links[i]].reduce((sum, j) => sum + shade[j], 0) / links[i].size;
    sample.push(.55 * shade[i] + .45 * light);
  }
  const kept = i => roots.has(i) || points[i][1] < .82;
  tailor(samples, triangles.map(t => t.slice(1)).filter(t => t.every(kept)), male, add, ix);
  const border = new Map();
  for (let k = 0; k < ix.length; k += 3) {
    const a = ix[k], b = ix[k + 1], c = ix[k + 2];
    for (const [from, to] of [[a, b], [b, c], [c, a]]) {
      if (P[from].y < 1.39 || P[to].y < 1.39 || Math.max(Math.abs(P[from].x), Math.abs(P[to].x)) > .082) continue;
      if (!border.delete(to * 65536 + from)) border.set(from * 65536 + to, [from, to]);
    }
  }
  const linksAtNeck = new Map(border.values()), rim = [];
  let at = linksAtNeck.keys().next().value;
  while (linksAtNeck.has(at)) {
    rim.push(at);
    const next = linksAtNeck.get(at);
    linksAtNeck.delete(at);
    at = next;
  }
  if (rim.length !== border.size || at !== rim[0] || rim.length < 16) throw Error('Open neck contour');
  if (male) trunks(add, ix);
  if (P.length > 65535) throw Error('Swimmer needs 32-bit indices');
  const data = { rim, pos: pack(Int16Array, P.flatMap(p => p.toArray().map(x => Math.round(x * 10000)))), si: pack(Uint8Array, SI), sw: pack(Uint8Array, SW), fabric: pack(Uint8Array, fabric), ao: pack(Uint8Array, ao), edge: pack(Uint8Array, hem), ix: pack(Uint16Array, ix) };
  const file = `public/data/wear/swim${male ? '-m' : ''}.json`;
  fs.writeFileSync(file, JSON.stringify(data));
  console.log(file, P.length, 'vertices', ix.length / 3, 'triangles');
}

function trunks(add, ix) {
  const shorts = JSON.parse(fs.readFileSync('public/data/wear/shorts-m.json')).play;
  const pos = unpack(shorts.pos), si = Buffer.from(shorts.si, 'base64'), sw = Buffer.from(shorts.sw, 'base64'), kind = Buffer.from(shorts.kind, 'base64');
  const seams = new Map();
  const cut = Array.from(kind, (k, i) => {
    if (k !== 3) return null;
    const p = new Vector3(...[0, 1, 2].map(j => shorts.min[j] + pos[3 * i + j] * (shorts.max[j] - shorts.min[j]) / 65535));
    const key = p.toArray().join(',');
    if (seams.has(key)) return seams.get(key);
    p.y = .704 + .294 * clamp((p.y - .613) / .381);
    waist(p, true, true);
    const waistband = ramp(.866, .969, p.y);
    const weights = new Map();
    for (let j = 0; j < 4; j++) if (sw[4 * i + j]) weights.set(si[4 * i + j], sw[4 * i + j] / 255 * (1 - waistband));
    weights.set(INDEX.hips, (weights.get(INDEX.hips) ?? 0) + waistband);
    const n = add(p, [...weights], 3);
    seams.set(key, n);
    return n;
  });
  for (const i of unpack(shorts.ix)) if (cut[i] !== null) ix.push(cut[i]);
}

const bundle = process.argv[2] ?? 'work/norrsken/ref/base-mesh/human-base-meshes-bundle-v1.4.1/human_base_meshes_bundle.blend';
const output = execFileSync('blender', ['-b', '--factory-startup', '--disable-autoexec', bundle, '--python-exit-code', '1', '-P', 'tools/norrsken/swim-base.py'], { encoding: 'utf8', maxBuffer: 8e6 });
const models = output.split('\n').filter(line => line.startsWith('SWIM:')).map(line => JSON.parse(line.slice(5)));
if (models.length !== 2) throw new Error('Expected the two realistic Blender Studio bodies');
swim(models[0], false);
swim(models[1], true);
await detail();
