// Does the built game start, and does every shader of it build, wherever one goes? A shader that fails is not reported by the built game: what it should draw is simply not there.
//   npm run build && node tools/smoke.mjs [seconds]
// Needs Chrome, but no graphics card: nothing is drawn. The shaders are made all the same, and those that fail do so before anything is drawn. The far rider comes over the room server (tools/together/local.mjs), which npx fetches the first time.
import fs from 'node:fs';
import path from 'node:path';
import { open } from './chrome.mjs';
import { ROOT } from './serve.mjs';
import { local } from './together/local.mjs';
import { Robot } from './together/robot.mjs';
import { VERSION } from '../src/together/wire.js';
import { PEOPLE, packLook } from '../src/together/people.js';
import { revolve, toWorld, turned } from '../src/norrsken/entrance.js';

const dist = path.join(ROOT, 'dist'), most = (+process.argv[2] || 300) * 1000, began = Date.now();
if (!fs.existsSync(path.join(dist, 'index.html'))) { console.error('no dist/: run npm run build first'); process.exit(2); }

/** Runs in the page before the game: switches drawing off, and notes in BROKEN every program that does not link. */
function withoutDrawing() {
  const gl = WebGL2RenderingContext.prototype, { getExtension, linkProgram } = gl, nothing = () => {};
  for (const k of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'drawRangeElements', 'clear', 'blitFramebuffer', 'generateMipmap']) gl[k] = nothing;
  gl.getExtension = function (name) {
    const ext = getExtension.call(this, name);
    if (ext && name === 'WEBGL_multi_draw') for (const k of ['multiDrawArraysWEBGL', 'multiDrawElementsWEBGL', 'multiDrawArraysInstancedWEBGL', 'multiDrawElementsInstancedWEBGL']) Object.defineProperty(ext, k, { value: nothing });
    return ext;
  };
  window.LINKED = 0;
  window.BROKEN = [];
  gl.linkProgram = function (program) {
    linkProgram.call(this, program);
    window.LINKED++;
    if (this.getProgramParameter(program, this.LINK_STATUS)) return;
    const shaders = this.getAttachedShaders(program), named = shaders.map(s => this.getShaderSource(s).match(/#define SHADER_NAME (.+)/)?.[1]).find(Boolean);
    window.BROKEN.push({ name: named ?? 'a shader without a name', log: [...shaders.map(s => this.getShaderInfoLog(s)), this.getProgramInfoLog(program)].join('\n').replace(/\0/g, '').trim() });
  };
}

const wrong = [], pause = ms => new Promise(ok => setTimeout(ok, ms)), left = () => most - (Date.now() - began);
const say = text => console.log(((Date.now() - began) / 1000).toFixed(0).padStart(4) + ' s  ' + text);
const room = await local({ assets: dist }), here = `http://${room.host}/`, page = await open('about:blank', { w: 480, h: 300 }), { p, errors } = page;
let known = 0;

/** Fails if something broke since it was last asked. */
async function check(place) {
  const { linked, broken } = await p.evaluate(() => ({ linked: LINKED, broken: BROKEN }));
  for (const { name, log } of broken.slice(known)) wrong.push(`${place}: ${name} does not build\n${log.split('\n').slice(0, 6).map(l => '      ' + l).join('\n')}`);
  say(`${place}: ${linked} shaders${broken.length > known ? `, ${broken.length - known} BROKEN` : ''}`);
  known = broken.length;
}

/** Waits until the map is read and the town stands. */
async function start() {
  const lost = r => { if (r.url().startsWith(here) && r.status() >= 400) wrong.push(`${r.status()} ${r.url().slice(here.length - 1)}`); };
  p.on('response', lost);
  await p.goto(here + 'index.html?ride');
  for (let told = ''; ;) {
    const now = await p.evaluate(() => ({ ready: !!window.LDN, failed: document.querySelector('.err')?.textContent, text: document.querySelector('.load p[role=status]')?.textContent })).catch(() => ({}));
    if (now.failed) wrong.push('the page says: ' + now.failed);
    if (now.text && now.text !== told) say(told = now.text);
    if (now.ready || wrong.length) break;
    if (left() < 0) { wrong.push(`still loading after ${most / 1000} s`); break; }
    await pause(200);
  }
  p.off('response', lost);
}

/** Every place that draws in its own way: [name, what to do there]. */
const PLACES = [
  ['street', () => p.evaluate(() => LDN.warm.then(() => { LDN.play.lesson?.end?.(true); LDN.A.quality('high'); }))],
  ['rain at night', () => p.evaluate(() => LDN.sky.set('night', 1))],
  ['on foot', () => p.keyboard.press('KeyZ')],
  ['pigeon', () => p.keyboard.press('Tab')],
  ['far riders', async () => {
    await p.keyboard.press('Tab');
    const me = await p.evaluate(() => { LDN.go(41.39086, 2.16795, 315); return LDN.together.self(); });
    for (const [i, metres] of [8, 25].entries()) {
      const who = PEOPLE[i], at = { x: me.x + Math.sin(me.yaw) * metres, z: me.z - Math.cos(me.yaw) * metres };
      const robot = new Robot({ host: room.host, ...at, hello: { v: VERSION, cars: true, key: crypto.randomUUID(), name: ['Marta', 'Jordi'][i], look: packLook({ ...who, person: who.id }) } });
      if (!await robot.seated) throw new Error('no seat in the room');
      setInterval(() => robot.tell({ ...at, y: me.y, yaw: me.yaw, v: 0, way: 'bike' }), 100);
    }
    await p.waitForFunction(() => LDN.together.riders?.far.mesh.visible, null, { timeout: 60000 });
  }],
  ['Norrsken House', async () => {
    const [x, z] = toWorld(revolve.x, revolve.z + 2.45);
    await p.evaluate(async ([x, z, yaw]) => { await LDN.A.to(x, z, 0); LDN.fly = null; if (!LDN.foot.active) LDN.foot.leave('drop'); LDN.foot.land(null, x, z, undefined, yaw); await LDN.there(); await LDN.below.norrsken.enter(); if (!LDN.below.norrsken.on) throw new Error('the door does not open'); }, [x, z, turned(Math.PI)]);
  }],
  ['Sagrada Família', () => p.evaluate(async () => { await LDN.below.temple.need(); await LDN.below.temple.visit(); })],
  ['station', () => p.evaluate(async () => { await LDN.below.enter({ station: 'catalunya' }); })],
  ['interview', () => p.evaluate(() => { LDN.A.interview('amenitiz', {}).catch(e => BROKEN.push({ name: 'the interview', log: e.message })); })],
];

await p.addInitScript(withoutDrawing);
await start();
if (!wrong.length) {
  await p.waitForFunction(() => LDN.below?.temple && LDN.below.norrsken && LDN.together, null, { timeout: Math.max(1, left()) }).catch(() => wrong.push('the world under the street or the other riders did not load'));
  for (const [place, go] of PLACES) {
    if (left() < 0) { wrong.push(`${place}: not reached within ${most / 1000} s`); break; }
    await go().then(() => pause(4000)).catch(e => wrong.push(`${place}: ${e.message.split('\n')[0]}`));
    await check(place);
  }
}
wrong.push(...new Set(errors.filter(e => e.startsWith('page:'))));
console.log(wrong.length ? 'BAD\n' + wrong.join('\n') : 'the game starts, and every shader builds');
await Promise.race([page.close(), pause(3000)]);
room.stop();
process.exit(wrong.length ? 1 : 0);
