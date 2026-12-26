import { clamp } from '../data.js';
import { smooth } from './track.js';
const NARROW = "'Archivo Narrow', 'Arial Narrow', sans-serif", ROUND = "Cabin, 'Gill Sans', Optima, sans-serif", GOLD = '#ffb21e', PAPER = [247, 245, 238], INK = [20, 22, 26];
const TONE = { honest: [74, 163, 223], bold: [232, 98, 44], funny: [224, 161, 27], safe: [139, 143, 150], bluff: [168, 105, 201] };
/** How much larger than in a window 1280 wide: a film is also seen on a phone. */
const LARGER = 1.16;
const rgb = (c, k = 1, a = 1) => `rgba(${c.map(v => Math.min(255, Math.round(v * k))).join()}, ${a})`, mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

/** The cursor: how far card i is lit at second t. steps: the seconds at which it goes one down. */
const lit = (i, steps, t) => { const here = k => k < 0 ? 0 : 1 - smooth((t - (steps[k] ?? 1e9)) / .1), come = i ? smooth((t - steps[i - 1]) / .1) : 1; return come * here(i); };
/** A line in one or two rows of about the same length, no wider than `most`. */
function balanced(g, text, most) { if (g.measureText(text).width <= most) return [text]; const words = text.split(' '), wide = k => Math.max(g.measureText(words.slice(0, k).join(' ')).width, g.measureText(words.slice(k).join(' ')).width), at = words.slice(1).map((_, k) => k + 1).reduce((a, b) => wide(b) < wide(a) ? b : a); return [words.slice(0, at).join(' '), words.slice(at).join(' ')]; }
const shaded = (g, text, x, y, px) => { g.shadowColor = 'rgba(0, 0, 0, .8)'; g.shadowOffsetY = px; g.shadowBlur = px * 8; g.fillText(text, x, y); g.shadowOffsetY = 0; g.shadowBlur = px * 3; g.fillText(text, x, y); };

/** Words of an interview as the game draws them now (src/play/interview/ui.js), for `words` of a shot:
 * line { who, text, aside }: a subtitle, or beside the open list on the left;
 * choice { list: [[text, tone], ...], steps }: the dark cards, the cursor on the first and one down at every second of `steps`, counted from t;
 * mission { text, under, y }: the big letters after an interview; y: their height in the picture. */
export const DIALOGUE = {
  line(g, q, t, _, X) {
    const px = X(LARGER / 1280), size = 25 * px, you = q.who === 'You', left = X(.05); g.globalAlpha *= clamp(t / .08, 0, 1); g.textBaseline = 'alphabetic'; g.textAlign = q.aside ? 'left' : 'center'; g.font = `500 ${size}px ${ROUND}`;
    const rows = balanced(g, q.text, q.aside ? X(.36) : X(.64)), x = q.aside ? left : X(.5), foot = X(.5625 * (q.aside ? .885 : .900)); g.fillStyle = '#fff'; rows.forEach((row, i) => shaded(g, row, x, foot - (rows.length - 1 - i) * size * 1.32, px));
    g.font = `700 ${16.6 * px}px ${NARROW}`; g.letterSpacing = `${.33 * px}px`; g.fillStyle = you ? '#a9d3ff' : GOLD; shaded(g, q.who, x, foot - (rows.length - 1) * size * 1.32 - size * 1.10, px); g.letterSpacing = '0px';
  },
  choice(g, q, t, _, X) {
    const px = X(LARGER / 1280), W = 520 * px, H = 46 * px, gap = 6 * px, x = X(.95) - W, foot = X(.5625 * .89), n = q.list.length; g.globalAlpha *= clamp(t / .1, 0, 1); g.textBaseline = 'middle';
    q.list.forEach(([text, tone], i) => {
      const on = lit(i, q.steps, t), y = foot - (n - i) * H - (n - 1 - i) * gap, middle = y + H / 2, key = 26 * px, kx = x + 12 * px;
      g.fillStyle = `rgba(16, 18, 22, ${.85 * (1 - on)})`; g.beginPath(); g.roundRect(x, y, W, H, 14 * px); g.fill(); g.fillStyle = rgb(PAPER, 1, on); g.fill();
      g.fillStyle = `rgba(255, 255, 255, ${.12 * (1 - on)})`; g.fillRect(kx, middle - key / 2, key, key); g.fillStyle = rgb(TONE[tone], 1, on); g.fillRect(kx, middle - key / 2, key, key);
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = `700 ${15 * px}px ${NARROW}`; g.fillText(String(i + 1), kx + key / 2, middle + .8 * px);
      g.fillStyle = rgb(mix([255, 255, 255], INK, on)); g.textAlign = 'left'; g.font = `500 ${18.56 * px}px ${ROUND}`; g.fillText(text, kx + key + 12 * px, middle + .8 * px);
      g.fillStyle = rgb(TONE[tone], 1.45 - .83 * on); g.textAlign = 'right'; g.font = `500 ${14 * px}px ${ROUND}`; g.fillText(tone, x + W - 14 * px, middle + .8 * px);
    });
  },
  mission(g, q, t, _, X) {
    const u = clamp(t / .5, 0, 1), slam = 1 - (1 - u) ** 3 * Math.cos(u * 4.2), y = X(.5625 * (q.y ?? .5)), come = clamp(t / .15, 0, 1), dark = g.createLinearGradient(0, y - X(.17), 0, y + X(.17));
    for (const [at, a] of [[0, 0], [.32, .62], [.68, .62], [1, 0]]) dark.addColorStop(at, `rgba(0, 0, 0, ${a * come})`); g.fillStyle = dark; g.fillRect(0, y - X(.17), X(1), X(.34)); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.save(); g.globalAlpha *= come; g.translate(X(.5), y); const s = 2.3 - 1.3 * slam; g.scale(s, s); g.font = `700 ${X(.12)}px ${NARROW}`; g.fillStyle = GOLD; g.fillText(q.text.toUpperCase(), 0, 0); g.restore();
    if (q.under) { const r = smooth((t - .22) / .3); g.globalAlpha *= r; g.font = `700 ${X(.036)}px ${NARROW}`; g.fillStyle = '#fff'; g.fillText(q.under, X(.5), y + X(.078) + X(.014) * (1 - r)); }
  },
};
