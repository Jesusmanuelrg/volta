import { row, cue } from './card.js';
/** The one switch for the day the two people of Remotely agree to be seen. false: the invented people of the public game. */
const REAL = false;
const CAST = { rosie: 'rosie', ...(REAL ? { lluc: 'm06r', iu: 'sm4r' } : { lluc: 'marc', iu: 'bm5b' }) };

const me = row('interview'), at = name => cue('interview', name), [ASK, WHO, NIGHT, IN, HERE] = me.lines.map(l => l.at), PICK = at('pick'), MUG = at('mug'), LIST = at('list'), TAP = at('tap');
const key = (t, p, look, mm, focus) => ({ t, p, look, mm, focus });
export default {
  id: 'interview', file: '12_interview', beats: me.beats, set: 'remotely', time: [[0, 'dawn']], ev: 0, halation: .4,
  look: { con: 1.5, sat: 1.04, cool: .6, warm: .3, bloom: .05, key: .30 },
  play: {
    cast: CAST, lines: me.lines.map(l => l.id === 'n1' ? { ...l, lips: l.words.replace('144', 'one forty four') } : l.id === 'n5' ? { ...l, lips: l.words.replace('144', 'one forty four') } : l),
    ticket: { lay: .35, rest: 1.25 }, tap: TAP, mug: { from: [.46, 0, -.32], to: [.14, 0, .26], push: MUG, free: MUG + .55, stop: MUG + 1.25 },
    people: {
      lluc: { voice: 'Lluc', look: [[0, 'ticket'], [.9, 'rosie']], mood: [[0, 'listening']], do: [[0, 'leanIn']], arms: [[-9, 'desk', 'L'], [-9, 'lay', 'R'], [1.4, 'desk', 'R'], [TAP - .5, 'tap', 'R'], [TAP + .6, 'desk', 'R'], [MUG - 1, 'cup', 'R'], [MUG + .6, 'desk', 'R']] },
      iu: { voice: 'Iu', look: [[0, 'rosie']], mood: [[0, 'listening']], do: [[0, 'upright']], arms: [[-9, ['tableCalm', 'folded']]] },
      rosie: { voice: 'you', look: [[0, 'lluc']], mood: [[0, 'listening']], do: [[0, 'upright']], arms: [[-9, 'lap']] },
    },
  },
  words: [],
  cam: { f: 0, hand: .1, close: .05, keys: [key(0, [2.75, 1.95, 3.35], [-.35, 1.02, -.55], 27)] },
};
void ASK, WHO, NIGHT, IN, HERE, PICK, LIST;
