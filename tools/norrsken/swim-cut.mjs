const clamp = t => Math.max(0, Math.min(1, t));
const curve = (a, b, t) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mix = (a, b, t) => a + t * (b - a);
const overlap = .012;

function pattern(p, arm, male) {
  const x = Math.abs(p.x), { y, z } = p;
  if (male) return Math.min(y - .704, .998 - y, .21 - x);
  if (y < 1.08) {
    const back = curve(-.045, .066, z);
    const opening = mix(.793, .74, back) + mix(.112, .155, back) * curve(.028, .179, x);
    return Math.min(.938 + .03 * curve(.02, .166, x) - y, y - opening, .21 - x);
  }
  const back = curve(.02, .083, z);
  const band = y - 1.176;
  const neck = mix(1.283 + .062 * curve(0, .107, x), 1.236, back);
  const outside = 1.357 - .13 * curve(.106, .164, x);
  const edge = Math.min(neck, outside) - y;
  const strap = .012 - Math.abs(x - .095 - .009 * curve(1.302, 1.44, y));
  return Math.min(band, Math.max(edge, strap), (.46 - arm) * .12, 1.487 - y);
}

function between(a, b, t) {
  const weights = new Map(a[1].map(([i, w]) => [i, w * (1 - t)]));
  for (const [i, w] of b[1]) weights.set(i, (weights.get(i) ?? 0) + w * t);
  const use = [...weights].sort((a, b) => b[1] - a[1]).slice(0, 4), total = use.reduce((v, w) => v + w[1], 0);
  return [a[0].clone().lerp(b[0], t), use.map(([i, w]) => [i, w / total]), mix(a[2], b[2], t), mix(a[3], b[3], t)];
}

/** Cut once in bind space. Each triangle becomes skin or cloth, never a layer under another surface. */
export function tailor(samples, faces, male, add, indices) {
  const distance = ([p, , arm]) => pattern(p, arm, male) - (male ? overlap : 0);
  const midpoints = new Map(), cuts = new Map(), skin = new Map(), fabric = new Map();
  const panel = [], seams = new Set(), neighbors = new Map();
  function split(i, j, middle) {
    if (i > j) return split(j, i, middle);
    const cache = middle ? midpoints : cuts, key = i * 65536 + j;
    if (cache.has(key)) return cache.get(key);
    const a = samples[i], b = samples[j];
    let t = .5;
    if (!middle) {
      let low = 0, high = 1;
      for (let k = 0; k < 12; k++) {
        if ((distance(between(a, b, t)) > 0) === (distance(a) > 0)) low = t; else high = t;
        t = (low + high) / 2;
      }
    }
    const n = samples.push(between(a, b, t)) - 1;
    if (!middle) seams.add(n);
    cache.set(key, n);
    return n;
  }
  function body(i) {
    if (skin.has(i)) return skin.get(i);
    const [p, weights, arm, light] = samples[i];
    if (pattern(p, arm, male) > overlap + .0001) throw Error(`Skin under swimwear at ${p.toArray()}`);
    const v = add(p, weights, 0, Math.round(light));
    skin.set(i, v);
    return v;
  }
  function sew(verts, cloth) {
    for (let i = 2; i < verts.length; i++) {
      const tri = [verts[0], verts[i - 1], verts[i]];
      if (!cloth) indices.push(...tri.map(body));
      else {
        for (const v of tri) {
          if (!neighbors.has(v)) neighbors.set(v, new Set());
          for (const u of tri) if (u !== v) neighbors.get(v).add(u);
        }
        panel.push(tri);
      }
    }
  }
  function clip(tri) {
    const sides = [[], []];
    for (let k = 0; k < 3; k++) {
      const i = tri[k], j = tri[(k + 1) % 3], front = distance(samples[i]) > 0;
      sides[+front].push(i);
      if (front === (distance(samples[j]) > 0)) continue;
      const v = split(i, j, false);
      sides[0].push(v);
      sides[1].push(v);
    }
    sew(sides[0], false);
    if (!male) sew(sides[1], true);
  }
  function length(i, j) {
    const p = samples[i][0], q = samples[j][0], y = (p.y + q.y) / 2;
    if (male || y < .711 || y > 1.5 || Math.abs(p.x + q.x) > .38) return 0;
    const d = p.distanceTo(q);
    if (d < (y > 1.28 ? .014 : .023)) return 0;
    return Math.min(Math.abs(distance(samples[i])), Math.abs(distance(samples[j]))) < d ? d : 0;
  }
  function divide(a, b, c) {
    const ab = length(a, b), bc = length(b, c), ca = length(c, a);
    if (!ab && !bc && !ca) return clip([a, b, c]);
    if (bc > ab && bc >= ca) [a, b, c] = [b, c, a];
    else if (ca > ab) [a, b, c] = [c, a, b];
    const m = split(a, b, true);
    divide(a, m, c);
    divide(m, b, c);
  }
  for (const face of faces) divide(...face);
  if (male) return;
  const material = new Map();
  for (const i of neighbors.keys()) material.set(i, samples[i][0].clone());
  for (let pass = 0; pass < 5; pass++) {
    const next = new Map();
    for (const [i, adjacent] of neighbors) {
      if (seams.has(i)) continue;
      const p = material.get(i), mean = p.clone().setScalar(0);
      for (const j of adjacent) mean.add(material.get(j));
      next.set(i, mean.multiplyScalar(1 / adjacent.size).lerp(p, .48));
    }
    for (const [i, p] of next) material.set(i, p);
  }
  for (const [i, p] of material) {
    const [source, weights] = samples[i], t = curve(0, .014, distance(samples[i]));
    p.x += .002 * t * Math.sign(p.x) * curve(.05, .16, Math.abs(p.x));
    p.z += .004 * t * Math.tanh((p.z - .016) * 28);
    const edge = Math.min(.03, Math.max(0, distance(samples[i])));
    fabric.set(i, add(p, weights, source.y > 1.08 ? 1 : 2, Math.round(245 - 28 * (1 - t)), edge));
  }
  for (const tri of panel) indices.push(...tri.map(i => fabric.get(i)));
}
