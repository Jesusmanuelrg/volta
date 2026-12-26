/** How a rider travels over the net: 18 bytes, the same on the page, on the server and in the tests. Places are told from the corner of the patch whose room carries them, so that two bytes reach two centimetres. */
export const PATCH = 768, OVER = 256, BYTES = 18, RATE = 10, VERSION = 2;
/** What a rider is doing. below: in the metro; inside: in a house, at an interview. Those two are not seen in the street. */
export const WAYS = ['bike', 'foot', 'wing', 'below', 'inside', 'car'];
/** Things that happen once. Their count goes up with each, so that a lost packet repeats nothing and hides nothing. */
export const DEEDS = ['', 'bell', 'finger', 'trick', 'hop'];
/** Bits: off the ground, pedalling, on one wheel, walking the bike, sitting, running. */
export const FLAGS = { air: 1, pedal: 2, wheel: 4, push: 8, sit: 16, run: 32 };
export const CAR_FLAGS = { brake: 1, flash: 2, slide: 4 };
const speedScale = way => way === 'car' ? 2 : 4;
const TURN = Math.PI * 2, clamp = (v, a, b) => v > a ? v < b ? v : b : a, whole = (v, a, b) => Math.round(clamp(v, a, b));
export const patchOf = (x, z) => [Math.floor(x / PATCH), Math.floor(z / PATCH)];

/** Writes a rider into 18 bytes of a DataView. s: { t: ms of the sender's own clock, x, y, z: metres, yaw, lean, steer, pitch: radians, v: metres a second, crank: radians, way, flags, deed, count }; cx, cz: the patch. */
export function put(d, at, s, cx, cz) {
  d.setUint16(at, Math.round(s.t) & 65535, true);
  d.setUint16(at + 2, whole((s.x - cx * PATCH + OVER) * 50, 0, 65535), true); d.setUint16(at + 4, whole((s.z - cz * PATCH + OVER) * 50, 0, 65535), true); d.setUint16(at + 6, whole((s.y + 60) * 80, 0, 65535), true);
  d.setUint16(at + 8, Math.round((s.yaw / TURN % 1 + 1) * 65536) & 65535, true);
  d.setInt8(at + 10, whole(s.v * speedScale(s.way), -127, 127)); d.setInt8(at + 11, whole((s.lean || 0) * 100, -127, 127)); d.setInt8(at + 12, whole((s.steer || 0) * 100, -127, 127)); d.setInt8(at + 13, whole((s.pitch || 0) * 60, -127, 127));
  d.setUint8(at + 14, s.way === 'car' ? 0 : Math.round(((s.crank || 0) / TURN % 1 + 1) * 256) & 255); d.setUint8(at + 15, Math.max(0, WAYS.indexOf(s.way))); d.setUint8(at + 16, s.flags & 63); d.setUint8(at + 17, Math.max(0, DEEDS.indexOf(s.deed || '')) | (s.count & 31) << 3);
}
/** Reads what put() wrote. */
export function get(d, at, cx, cz) {
  const deed = d.getUint8(at + 17), way = WAYS[d.getUint8(at + 15)];
  return { t: d.getUint16(at, true), x: d.getUint16(at + 2, true) / 50 - OVER + cx * PATCH, z: d.getUint16(at + 4, true) / 50 - OVER + cz * PATCH, y: d.getUint16(at + 6, true) / 80 - 60, yaw: d.getUint16(at + 8, true) / 65536 * TURN, v: d.getInt8(at + 10) / speedScale(way), lean: d.getInt8(at + 11) / 100, steer: d.getInt8(at + 12) / 100, pitch: d.getInt8(at + 13) / 60, crank: d.getUint8(at + 14) / 256 * TURN, way, flags: d.getUint8(at + 16), deed: DEEDS[deed & 7] || '', count: deed >> 3 };
}
/** Is this what put() could have written? For the server, which passes the bytes on unread. */
export const sound = (d, at) => d.getUint8(at + 15) < WAYS.length && d.getUint8(at + 16) < 64 && (d.getUint8(at + 17) & 7) < DEEDS.length;
