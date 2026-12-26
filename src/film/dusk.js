// Three kinds of words for the film of Norrsken House (src/film/words.js draws them):
//   dusk   { text, size, at, kept, whole }  capitals in the colours of a sunset, like the names of the companies in the interviews (src/play/interview/ui.js, .title). \n starts a new line; kept: so many letters stood there before a cut and do not rise again; whole: the line this one grows into, which gives the letters their place
//   place  { text, size, at, dot }          a name as on a map; at: a place in the picture, or a function of the shot's second that follows a spot in the city; dot: a small ring marks that spot
//   note   { text, size, at, lamp }          a plain line under them; lamp: the second after which the little light before it turns green, as on the card reader at the gates
import { clamp } from '../data.js';
const ANTON = "Anton, 'Archivo Narrow', 'Arial Narrow', sans-serif", CABIN = "Cabin, 'Gill Sans', Optima, sans-serif", SKY = [[0, '#ffd9a0'], [.31, '#ff9d5c'], [.645, '#f7547f'], [1, '#b14bca']], CAP = .85;
/** 0 to 1, fast at first and then ever slower, in d seconds. */
const settle = (t, d) => { const u = clamp(t / d, 0, 1); return u >= 1 ? 1 : 1 - 2 ** (-9 * u); };

/** Letters of one line from x on, their feet at y, f pixels high; at first `low`, and shown from the top down as far as k. Their soft shadow comes with them, whole: cut off with the letters it would leave an edge in the picture. */
function line(g, s, x, y, f, k) {
  const w = g.measureText(s).width, low = (1 - k) * f * .42, aside = x + w + 3 * f; g.save(); g.globalAlpha *= k; g.shadowColor = 'rgba(18, 4, 31, .8)'; g.shadowBlur = f * .22; g.shadowOffsetX = aside; g.shadowOffsetY = f * .06; g.fillStyle = '#000'; g.fillText(s, x - aside, y + low); g.restore();
  g.save(); if (k < 1) { g.beginPath(); g.rect(x - f, y - CAP * f - f, w + 2 * f, f + (CAP + .3) * f * k); g.clip(); } g.translate(0, low); g.fillStyle = '#1c0730'; g.fillText(s, x, y + f * .018);
  const c = g.createLinearGradient(0, y - CAP * f, 0, y); for (const q of SKY) c.addColorStop(...q); g.fillStyle = c; g.fillText(s, x, y); g.restore();
}

export const DUSK = {
  dusk(g, q, t, out, X) {
    const f = X(q.size ?? .12), [ax, ay] = q.at || [.5, .9], L = q.text.toUpperCase().split('\n'), k = settle(t, .42); g.font = `400 ${f}px ${ANTON}`; g.letterSpacing = `${f * .006}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    for (const [i, s] of L.entries()) { const y = X(.5625 * ay) - (L.length - 1 - i) * f * 1.02, x = X(ax) - g.measureText(i === 0 && q.whole ? q.whole.toUpperCase() : s).width / 2, old = i === 0 && q.kept ? s.slice(0, q.kept) : ''; if (old) line(g, old, x, y, f, 1); if (old.length < s.length) line(g, s.slice(old.length), x + (old ? g.measureText(old).width : 0), y, f, k); }
  },
  note(g, q, t, out, X) {
    const f = X(q.size ?? .03), [x, y] = q.at || [.5, .5], k = settle(t, .35); g.globalAlpha *= clamp(t / .15, 0, 1); g.translate(X(x), X(.5625 * y) + (1 - k) * f * .3); g.font = `${q.lamp ? 600 : 700} ${f}px ${q.lamp ? CABIN : "'Archivo Narrow', 'Arial Narrow', sans-serif"}`; g.letterSpacing = `${f * .03}px`; g.textAlign = 'center'; g.shadowColor = 'rgba(8, 6, 26, .85)'; g.shadowBlur = f * .45; g.fillStyle = '#fff'; g.fillText(q.text, 0, 0);
    if (q.lamp) { const on = t >= q.lamp, c = -g.measureText(q.text).width / 2 - f * .75; g.shadowColor = on ? '#39ff9c' : 'transparent'; g.shadowBlur = on ? f * (.5 + .9 * Math.exp(-(t - q.lamp) * 5)) : 0; g.fillStyle = on ? '#5dffae' : 'rgba(255, 255, 255, .35)'; g.beginPath(); g.arc(c, -f * .33, f * .19, 0, 7); g.fill(); }
  },
  place(g, q, t, out, X) {
    const f = X(q.size ?? .02), [x, y] = typeof q.at === 'function' ? q.at(q.t + t) : q.at || [.5, .5], k = settle(t, .3), up = q.dot ? f * 1.5 : 0; g.globalAlpha *= clamp(t / .1, 0, 1); g.translate(X(x), X(.5625 * y)); g.lineJoin = 'round'; g.shadowColor = 'rgba(8, 12, 24, .75)'; g.shadowBlur = f * .5;
    if (q.dot) { g.strokeStyle = '#fff'; g.lineWidth = f * .11; g.beginPath(); g.moveTo(0, -f * .3); g.lineTo(0, -f * .3 - up * .55 * k); g.stroke(); g.beginPath(); g.arc(0, 0, f * .26 * (2 - k), 0, 7); g.stroke(); }
    g.font = `600 ${f}px ${CABIN}`; const gap = f * (q.wide ?? .22); g.letterSpacing = `${gap}px`; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.strokeStyle = 'rgba(14, 18, 32, .55)'; g.lineWidth = f * .16; g.strokeText(q.text, gap / 2, -up); g.shadowColor = 'transparent'; g.fillStyle = '#fff'; g.fillText(q.text, gap / 2, -up);
  },
};
