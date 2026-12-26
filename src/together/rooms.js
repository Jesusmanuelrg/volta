import { packLook, unpackLook } from './people.js';
import { patchOf, put, get, PATCH, BYTES, RATE, VERSION } from './wire.js';
import { Track } from './track.js';

/** Metres before the edge of a patch from which one also listens to the next one, and metres beyond which one lets go of it again: so nobody appears or vanishes at an edge. Who stands within 150 m of somebody always shares a room with them. */
const RIDER = { join: 150, keep: 200 }, CAR = { join: 220, keep: 255 };
const QUIET = 2000, KNOCK = 20_000, FIRST = 2000, LONGEST_WAIT = 90_000, BIT = 1000 / RATE - 8;

/** The patches to be in at x, z, given those one is in already ("cx_cz"). The first is the one underfoot. */
export function wanted(x, z, have = new Set(), way) {
  const { join, keep } = way === 'car' ? CAR : RIDER;
  const [cx, cz] = patchOf(x, z), L = [`${cx}_${cz}`]; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { if (!i && !j) continue; const k = `${cx + i}_${cz + j}`, dx = i < 0 ? x - cx * PATCH : i ? (cx + 1) * PATCH - x : 0, dz = j < 0 ? z - cz * PATCH : j ? (cz + 1) * PATCH - z : 0; if (Math.max(dx, dz) < (have.has(k) ? keep : join)) L.push(k); } return L;
}

/** The lines to the rooms round the rider, and everybody who is heard through them. If no room answers it goes on trying, ever more seldom, and nobody hears of it. */
export class Rooms {
  /** url(patch): the address of a room; rider(): { name, person, top, bottom, shoes, helmet } of who sits here; Line: WebSocket, or something like it for a test. */
  constructor({ url, rider, Line = globalThis.WebSocket, now = () => performance.now() }) { Object.assign(this, { url, rider, Line, now }); this.lines = new Map(); this.people = new Map(); this.key = [...crypto.getRandomValues(new Uint8Array(18))].map(v => v.toString(16).padStart(2, '0')).join(''); this.sent = null; this.sentAt = -1e9; this.fails = 0; this.again = 0; this.buffer = new DataView(new ArrayBuffer(BYTES)); }
  /** Where one is and what one does, as put() of wire.js wants it; to be called about ten times a second. Tells it to the rooms: at once while something changes, every two seconds while all stands still. */
  tell(s, waiting = false) {
    const now = this.now(), want = wanted(s.x, s.z, new Set(this.lines.keys()), s.way); for (const k of want) if (!this.lines.has(k) && now >= this.again) this.open(k); for (const [k, l] of this.lines) if (!want.includes(k)) this.close(k, l);
    if (waiting) return;
    const same = this.sent && ['x', 'y', 'z', 'yaw', 'lean', 'steer', 'pitch', 'way', 'flags', 'count'].every(k => Math.abs(s[k] - this.sent[k]) < .015 || s[k] === this.sent[k]); if (now - this.sentAt < (same ? QUIET : BIT)) return; this.sent = { ...s }; this.sentAt = now;
    for (const l of this.lines.values()) if (l.ready && l.ws.bufferedAmount < 2000) { put(this.buffer, 0, { ...s, t: now }, l.cx, l.cz); l.ws.send(this.buffer.buffer.slice(0)); }
  }
  open(k) {
    const [cx, cz] = k.split('_').map(Number); let ws; try { ws = new this.Line(this.url(k)); } catch { this.failed(); return; } ws.binaryType = 'arraybuffer'; const l = { ws, cx, cz, ready: false, slots: new Map() }; this.lines.set(k, l);
    ws.onopen = () => { ws.send(this.hello()); l.knock = setInterval(() => ws.readyState === 1 && ws.send('p'), KNOCK); }; ws.onmessage = e => { try { typeof e.data === 'string' ? this.word(l, e.data) : this.news(l, e.data); } catch (x) { console.warn('together:', x.message); } }; ws.onerror = () => {}; ws.onclose = e => { clearInterval(l.knock); if (this.lines.get(k) !== l) return; this.lines.delete(k); this.empty(l); this.failed(l.ready); };
  }
  /** After a line broke: the next try 2 s later, then 4, 8 ... 90, with a little chance in it so that not everybody comes back at once. */
  failed(was) { this.fails = was ? 0 : this.fails + 1; this.again = this.now() + Math.min(LONGEST_WAIT, FIRST * 2 ** this.fails) * (.7 + Math.random() * .6); }
  close(k, l) { this.lines.delete(k); clearInterval(l.knock); this.empty(l); try { l.ws.close(1000); } catch {} }
  hello() { const rider = this.rider(); return JSON.stringify({ v: VERSION, key: this.key, name: rider.name, look: packLook(rider) }); }
  /** One's own looks or name have changed. */
  changed() { for (const l of this.lines.values()) if (l.ready) l.ws.send(this.hello()); }
  word(l, text) {
    if (text === 'q') return; const w = JSON.parse(text); if (w.you !== undefined) { l.ready = true; l.prior = w.all.map(r => r.id); this.fails = 0; for (const r of w.all) this.comes(l, r); this.sentAt = -1e9; }
    if (w.in) { if (!l.slots.has(w.in.slot)) this.sentAt = -1e9; this.comes(l, w.in); } if (w.out !== undefined) this.goes(l, w.out);
  }
  comes(l, r) { this.goes(l, r.slot, r.id); l.slots.set(r.slot, r.id); let p = this.people.get(r.id); if (!p) this.people.set(r.id, p = { id: r.id, track: new Track(), via: new Set() }); p.via.add(l); p.track.back(); p.looks = { id: r.id, name: r.name, ...unpackLook(r.look) }; }
  /** Whoever sat on this slot has left this room; if no other room has them they fade. */
  goes(l, slot, but) { const id = l.slots.get(slot); if (id === undefined || id === but) return; l.slots.delete(slot); const p = this.people.get(id); p?.via.delete(l); if (p && !p.via.size) p.track.leave(this.now()); }
  empty(l) { for (const slot of [...l.slots.keys()]) this.goes(l, slot); }
  news(l, bytes) { const d = new DataView(bytes), n = d.getUint8(1), now = this.now(); for (let i = 0, at = 2; i < n; i++, at += 1 + BYTES) this.people.get(l.slots.get(d.getUint8(at)))?.track.push(get(d, at + 1, l.cx, l.cz), now); }
  /** Everybody to be shown now: [{ id, looks, ...where they are }], see at() of track.js. */
  see(out = []) { const now = this.now(); out.length = 0; for (const [id, p] of this.people) { if (p.track.over(now)) { if (!p.via.size) this.people.delete(id); continue; } const o = p.track.at(now); if (o && o.alpha > 0) { o.id = id; o.looks = p.looks; out.push(o); } } return out; }
  /** Ends it all. */
  leave() { for (const [k, l] of [...this.lines]) this.close(k, l); this.people.clear(); }
}
