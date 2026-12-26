/** What a pane of the skin is: enamelled glass in four tones, clear glass before an office, the tall glass of the hall, and the blue glass of the house next door. */
export const PANE = { low: 0, green: 1, pale: 2, white: 3, milk: 4, office: 5, door: 6, hall: 7, blue: 8, sky: 9, dark: 10 };
/** Heights in metres at which the rows of panes meet, from the pavement to the kerb of the roof. */
export const ROWS = [0, 2.6, 4, 6.05, 7.9, 10.4, 11.7, 13.75, 15.6, 18.2, 19.5];
/** Width of one pane: a quarter of the way from column to column. */
export const MODULE = 2.125;

const PARS = /* glsl */ `
varying vec4 vPane; flat varying vec4 vEdge;
float nSeed(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float nBand(float x, float w, float f) { return clamp((min(x + f * .5, w) - max(x - f * .5, -w)) / f, 0., 1.); }
float nBars(float x, float step_, float w, float f) { vec2 e = vec2(x + f * .5, x - f * .5) + w * .5, I = floor(e / step_) * w + min(mod(e, step_), w); return clamp((I.x - I.y) / f, 0., 1.); }
struct Pane { float kind, seed, clear, f0, line; vec2 f; vec3 paint; };
Pane pane;
vec3 nRamp(float k) { return k < .5 ? vec3(.165, .390, .170) : k < 1.5 ? vec3(.180, .400, .225) : k < 2.5 ? vec3(.470, .610, .520) : k < 3.5 ? vec3(.700, .735, .690) : vec3(.250, .400, .450); }
void nPane() {
  float k = floor(vPane.z + .5); vec2 p = vPane.xy;
  pane.kind = k; pane.seed = vPane.w; pane.clear = step(4.5, k);
  pane.f = max(vec2(length(vec2(dFdx(p.x), dFdy(p.x))), length(vec2(dFdx(p.y), dFdy(p.y)))), 1e-4);
  float dx = min(p.x - vEdge.x, vEdge.y - p.x), dy = min(p.y - vEdge.z, vEdge.w - p.y), thin = k == 7. ? .012 : .028;
  pane.line = 1. - (1. - nBand(dx, thin, pane.f.x)) * (1. - nBand(dy, thin * 1.25, pane.f.y));
  if (k == 6.) { vec2 q = vec2(abs(p.x - .5 * (vEdge.x + vEdge.y)), p.y - vEdge.z); pane.line = max(pane.line, 1. - (1. - nBand(q.x, .05, pane.f.x)) * (1. - nBand(q.y, .09, pane.f.y)) * (1. - nBand(dx, .09, pane.f.x)) * (1. - nBand(vEdge.w - p.y, .1, pane.f.y))); }
  float tone = .97 + .06 * nSeed(vec2(pane.seed, 3.));
  pane.paint = k < 4.5 ? nRamp(k) * tone : k > 7.5 && k < 8.5 ? vec3(.030, .075, .095) * tone : k > 8.5 && k < 9.5 ? vec3(.16, .27, .32) * tone : vec3(.010, .013, .014);
  pane.f0 = k < 4.5 ? .06 : k == 7. ? .10 : k > 9.5 ? .04 : k > 7.5 ? .30 : .27;
  vec3 steel = k == 6. ? vec3(.62, .64, .63) : k > 7.5 ? vec3(.20, .24, .26) : vec3(.33, .325, .30);
  pane.paint = mix(pane.paint, steel, pane.line);
}
#ifdef LIGHT_PARS
/** Light from inside: a room behind the glass, found by following the view to its ceiling, its floor and its back wall. d: the view along the wall, up, and into the house. */
vec3 nRoom(vec2 p, vec3 d) {
  float k = pane.kind, tall = k > 7.5 ? 3.8 : 0., sill, lid;
  if (tall > 0.) { sill = floor(p.y / tall) * tall; lid = sill + 3.25; } else { sill = p.y < 4.1 ? 0. : p.y < 7.9 ? 4.1 : p.y < 11.7 ? 7.9 : p.y < 15.6 ? 11.7 : 15.6; lid = sill + (sill < 1. ? 3.55 : 3.3); }
  vec3 noon = lSky * (1. - .96 * uNight), warm = vec3(1., .69, .38);
  if (p.y > lid) return noon * vec3(.20, .24, .25) + warm * uNight * .02;
  float bay = floor(p.x / 8.5), id = nSeed(vec2(bay, sill * 3. + 11. + floor(tall))), awake = step(.24, id), z = .12, far = 7.4, near = max(max(pane.f.x, pane.f.y), 1e-3), sharp = smoothstep(.5, .12, near);
  float lampOn = mix(.35, awake * (.62 + .5 * fract(id * 7.)), uNight);
  vec3 dir = vec3(d.xy, max(d.z, .06)); float t = far / dir.z; int hit = 0;
  if (dir.y > 1e-3) { float c = (lid - p.y) / dir.y; if (c < t) { t = c; hit = 1; } } else if (dir.y < -1e-3) { float c = (sill - p.y) / dir.y; if (c < t) { t = c; hit = 2; } }
  vec3 q = vec3(p, 0.) + dir * t; float deep = q.z; vec3 fall = noon * (1.05 * exp(-deep * .34) + .10), lamp = warm * lampOn * mix(.30, 1.0, uNight);
  vec3 c;
  if (hit == 1) { float g = nBars(q.x, 2.83, 1.25, max(pane.f.x * (1. + deep * .2), .02)) * nBars(q.z - 1.6, 2.3, .16, max(pane.f.y * 4., .03)); c = vec3(.62, .60, .56) * (fall * .55 + lamp * .55); c += mix(vec3(1., .95, .86) * 1.1, warm * 3.2, uNight) * lampOn * 1.6 * mix(.022, g, sharp); }
  else if (hit == 2) c = mix(vec3(.17, .155, .14), vec3(.26, .19, .12), step(.6, fract(id * 5.))) * (fall * 1.15 + lamp * .75);
  else { float h = q.y - sill, part = floor(q.x / 3.2), w = nSeed(vec2(part, sill + 5.)); vec3 wall = w < .35 ? vec3(.55, .52, .47) : w < .6 ? vec3(.42, .27, .15) : w < .8 ? vec3(.30, .34, .33) : vec3(.62, .60, .56); wall = mix(wall, vec3(.07, .12, .05), .75 * step(.78, nSeed(vec2(floor(q.x / 1.3), sill))) * smoothstep(1.9, 1.1, h)); c = wall * (fall * 1.2 + lamp * (.55 + .4 * smoothstep(0., 3., h))); }
  { float s = 1.7 / dir.z; if (s < t) { vec3 o = vec3(p, 0.) + dir * s; float h = o.y - sill, slot = o.x / 1.12, w = nSeed(vec2(floor(slot), sill + 1.)), top = .74 + (w > .35 ? .42 * step(.18, fract(slot)) * step(fract(slot), .78) : 0.) + (w > .82 ? .28 * step(.3, fract(slot)) * step(fract(slot), .62) : 0.); float in_ = smoothstep(top + near, top - near, h) * smoothstep(-.02, .05, h) * (h > .70 ? 1. : .55); c = mix(c, (h > .70 ? vec3(.05, .052, .055) : vec3(.20, .17, .14)) * (fall + lamp * .5), in_ * sharp); } }
  if (sill > 15. || tall > 0.) { float s = .95 / dir.z, x = p.x + dir.x * s - 1.0625, a = abs(x - 8.5 * floor(x / 8.5 + .5)); c = mix(c, vec3(.60, .60, .57) * (noon * .8 + lamp * .6) * (1. - .5 * pow(min(a / .3, 1.), 2.)), smoothstep(.3 + near, .3 - near, a) * step(s, t)); }
  if (k < 7.5) { float b = nSeed(vec2(pane.seed, 41.)); if (b < .26) { float drop = vEdge.w - (vEdge.w - vEdge.z) * (.35 + 2.2 * b); vec2 s = p + dir.xy / dir.z * .14; float in_ = smoothstep(.10 - pane.f.x, .10 + pane.f.x, min(s.x - vEdge.x, vEdge.y - s.x)) * smoothstep(drop - pane.f.y, drop + pane.f.y, s.y); c = mix(c, vec3(.60, .60, .55) * (noon * .72 + lamp * .55), in_); } }
  return c;
}
/** Down the hall, through to the glass at its other end: galleries on one side, woven lamps, the white rods that carry the panes. side: 1 as seen from the city, -1 from the beach. */
vec3 nHall(vec2 p, vec3 d, float side) {
  vec3 noon = lSky * (1. - .96 * uNight), warm = vec3(1., .70, .40), dir = vec3(d.xy, max(d.z, .05)), from; float mid = 1.0625 - 8.5 * side; dir.x *= side; from = vec3((p.x - mid) * side, p.y, 0.);
  float glow = mix(.35, 1.15, uNight), far = 27., lid = 15.1, sill = 0., first = from.x + dir.x / dir.z; bool gallery = first < -1.1; vec3 c, rod = from + dir * (.42 / dir.z);
  if (gallery) { from += dir / dir.z; far = 9.; sill = from.y < 4.1 ? 0. : from.y < 7.9 ? 4.1 : from.y < 11.7 ? 7.9 : 11.7; lid = sill + 3.2; }
  float t = far / dir.z, edge = from.y - sill; int hit = 0;
  if (gallery && (edge > 3.2 || edge < .1 && sill > 1.)) { t = 0.; hit = 4; }
  else { if (dir.y > 1e-3) { float w = (lid - from.y) / dir.y; if (w < t) { t = w; hit = 1; } } else if (dir.y < -1e-3) { float w = (sill - from.y) / dir.y; if (w < t) { t = max(w, 0.); hit = 2; } }
    if (!gallery && dir.x > 1e-3) { float w = (7.4 - from.x) / dir.x; if (w < t) { t = w; hit = 3; } } else if (!gallery && dir.x < -1e-3) { float w = (-1.1 - from.x) / dir.x; if (w < t) { t = w; hit = 5; } } }
  vec3 q = from + dir * t; float deep = q.z, open_ = exp(-min(deep, 27. - deep) * .16), h = q.y < 4.1 ? q.y : q.y < 7.9 ? q.y - 4.1 : q.y < 11.7 ? q.y - 7.9 : q.y - 11.7; vec3 e = noon * (.50 * open_ + .12) + warm * glow * .26;
  if (hit == 0 && !gallery) { float m = max(nBars(q.x, 2.125, .12, .14), nBars(q.y, 3.8, .14, .16)), rise_ = normalize(dir).y; vec3 out_ = rise_ > 0. ? mix(noon * 1.15, noon * vec3(.42, .72, 1.2), smoothstep(0., .5, rise_)) : side > 0. ? mix(noon * vec3(.95, .74, .5), noon * vec3(.12, .42, .62), smoothstep(-.10, -.03, rise_)) : noon * vec3(.40, .39, .36); c = mix(out_ * .62, vec3(.4) * e, m); }
  else if (hit == 0) { float w = nSeed(vec2(floor(q.x / 2.6), sill + 3.)); c = (w < .4 ? vec3(.50, .47, .42) : w < .7 ? vec3(.33, .21, .12) : vec3(.12, .14, .14)) * (e * 1.1 + warm * glow * .22); c = mix(c, vec3(.05, .09, .035) * (e + noon * .2), step(.7, nSeed(vec2(floor(q.x / 1.1), sill))) * smoothstep(2., 1.3, h)); }
  else if (hit == 1) c = vec3(.42, .41, .39) * e + (gallery ? warm * glow * 1.4 * nBars(q.x, 2.4, .5, .1) * nBars(q.z - 1., 2.6, .16, .1) : vec3(0.));
  else if (hit == 2) c = vec3(.24, .145, .08) * (e + noon * .35 * exp(-deep * .3));
  else if (hit == 3) { float slab = min(smoothstep(3.25, 3.35, h) + smoothstep(.12, .02, h), 1.), w = nSeed(vec2(floor(q.z / 3.1), floor(q.y / 3.8))); c = mix(w > .55 ? vec3(.40, .27, .15) : vec3(.10, .12, .12), vec3(.62, .61, .57), slab) * e + warm * glow * .22 * (1. - slab); }
  else if (hit == 4) c = vec3(.68, .67, .63) * (noon * .55 + warm * glow * .22);
  else { float slab = h > 3.3 || h < .05 ? 1. : 0.; c = mix(vec3(.17, .16, .145) * e + warm * glow * .14, vec3(.68, .67, .62) * e * 1.2, max(slab, .45 * step(h, 1.05))); }
  if (gallery) { float rail = nBand(edge - 1.12, .03, max(pane.f.y, .01)); c = mix(c * (edge < 1.12 && edge > .1 && sill > 1. ? vec3(.82, .9, .9) : vec3(1.)), vec3(.5) * (noon * .5 + warm * glow * .2), rail * step(1., sill)); }
  else for (int i = 0; i < 6; i++) { float a = float(i); vec3 o = vec3(-.2 + 6.6 * nSeed(vec2(a, 2.)), 5.2 + 8.2 * nSeed(vec2(a, 7.)), 2.2 + 8.5 * nSeed(vec2(a, 4.))) - from; float r = .5 + .3 * nSeed(vec2(a, 9.)), l = length(dir), s = dot(o, dir) / (l * l), g = length(o - dir * s) / r; if (s > 0. && s < t && g < 1.) { float ball = sqrt(1. - g * g); c = mix(vec3(.50, .30, .13) * (e * 1.1 + warm * uNight * 1.4) * (.45 + .55 * ball), c, smoothstep(.9, 1., g)); } }
  float w = nBars(rod.x * side + mid, 2.125, .13, max(pane.f.x, .004)); return mix(c, vec3(.66, .66, .63) * (noon * .55 + warm * glow * .26), w * .92);
}
#endif
`;

let skin = null;
/** The one material of both houses. aPane: metres along the wall, height, kind, seed of the pane; aEdge: the edges of the pane, left, right, below, above. */
export function glazed(k) {
  if (skin) return skin;
  const m = (skin = new k.THREE.MeshStandardMaterial({ roughness: 0.1, metalness: 0 }));
  m.name = 'norrsken skin';
  m.onBeforeCompile = s => {
    s.uniforms.uNight = k.U.uNight;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 aPane, aEdge; varying vec4 vPane; flat varying vec4 vEdge;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPane = aPane; vEdge = aEdge;');
    const night = /uniform float uNight/.test(s.fragmentShader) ? '' : 'uniform float uNight;\n';
    s.fragmentShader = s.fragmentShader
      .replace('#include <lights_physical_pars_fragment>', `#include <lights_physical_pars_fragment>\n${night}${PARS}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nnPane(); diffuseColor.rgb = pane.paint;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(pane.clear > .5 ? .045 : .09, .42, pane.line);')
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        { vec3 up_ = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), al_ = normalize(cross(up_, normal)); vec2 tilt = vec2(nSeed(vec2(pane.seed, 1.)), nSeed(vec2(pane.seed, 2.))) - .5, lo = fract((vPane.xy - vEdge.xz) / max(vEdge.yw - vEdge.xz, .01)) - .5; float near_ = smoothstep(.9, .1, max(pane.f.x, pane.f.y)); normal = normalize(normal + (al_ * (tilt.x * .010 + lo.x * .006) + up_ * (tilt.y * .007 + lo.y * .004)) * near_ * (1. - pane.line)); }`
      )
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = vec3(mix(pane.f0, .12, pane.line));')
      .replace(
        '#include <lights_fragment_maps>',
        `#include <lights_fragment_maps>
        #ifdef LIGHT_PARS
        { vec3 rw = reflect(-geometryViewDir, geometryNormal) * mat3(viewMatrix); vec3 ground_ = (lSky * .30 + lSunC * max(lSun.y, 0.) * .075) * vec3(1., .96, .90) + vec3(1., .66, .34) * uNight * .02; radiance = mix(radiance, ground_, smoothstep(.0, -.10, rw.y) * .85); }
        #endif`
      )
      .replace(
        '#include <opaque_fragment>',
        `#ifdef LIGHT_PARS
        if (pane.clear > .5) { vec3 in_ = -normalize(vViewPosition), up_ = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz), al_ = normalize(cross(up_, faceN0)); vec3 d_ = vec3(dot(in_, al_), dot(in_, up_), -dot(in_, faceN0)); vec3 room = pane.kind > 6.5 && pane.kind < 7.5 ? nHall(vPane.xy, d_, step(0., vPane.w) * 2. - 1.) : pane.kind > 9.5 ? (lSky * .05 * (1. - uNight) + vec3(1., .7, .4) * uNight * .03) : nRoom(vPane.xy, d_);
          float graze = pow(1. - clamp(d_.z, 0., 1.), 5.); outgoingLight += room * (pane.kind > 7.5 ? vec3(.36, .55, .62) : vec3(.80, .93, .92)) * (1. - pane.f0 - (1. - pane.f0) * graze) * (1. - pane.line); }
        #endif
        metalnessFactor = 1.; diffuseColor.rgb = vec3(mix(pane.f0, .1, pane.line));
        #include <opaque_fragment>`
      )
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nvec3 faceN0 = normal;');
  };
  m.customProgramCacheKey = () => 'norrsken-skin';
  return m;
}
