import { row, cue } from './card.js';
/** The one switch for the day the two people of Remotely agree to be seen: true shows the heads of the private build (their names stand in the table of the cut). Their files never leave this computer. */
const REAL = false;
const CAST = { rosie: 'rosie', ...(REAL ? { lluc: 'm06r', iu: 'sm4r' } : { lluc: 'marc', iu: 'bm5b' }) };

const me = row('interview'), at = name => cue('interview', name), END = at('mug') + 5.25, [ORDER, WHO, NIGHT, IN, HERE] = me.lines.map(l => l.at), [LAY, TAP, LIST, PICK, HIRED, MUG] = ['ticket', 'tap', 'list', 'pick', 'hired', 'mug'].map(at);
/** Where the picture changes, in seconds. */
const LLUC = 1.70, SLIP = 3.13, WAIT = 4.63, ROSIE = 6.07, NOBODY = 7.93, BUG = 9.47, IU = 11.37, SLIDE = 12.70, DOZEN = 14.07, CALL = 15.60;
const key = (t, p, look, mm, focus) => ({ t, p, look, mm, focus }), said = (who, t, to, text, more) => ({ kind: 'line', who, t, len: to - t, text, ...more });
const spoken = l => ({ ...l, lips: l.words.replace('144', 'one hundred and forty four') });

export default {
  id: 'interview', file: '12_interview', beats: me.beats, set: 'remotely', time: [[0, 'dawn']], ev: .45, halation: .35,
  look: { con: 1.42, sat: 1.06, cool: .35, warm: .25, bloom: .05, key: .30 },
  play: {
    cast: CAST, lines: me.lines.map(spoken), env: .5,
    ticket: { from: [.30, 0, -.20], to: [.12, 0, .02], lay: LAY + .08, rest: 1.25 }, tap: TAP, mug: { from: [.44, 0, -.34], to: [.12, 0, .26], push: MUG + .02, free: MUG + .44, stop: MUG + 1.28, take: CALL, held: [-.02, 1.00, .66], low: HERE + 4.8, sink: .03 },
    people: {
      lluc: { voice: 'Lluc', energy: .9,
        look: [[0, 'ticket'], [.95, 'rosie'], [TAP - .35, 'ticket'], [WAIT - .2, 'rosie'], [NIGHT + 1.02, 'iu'], [NIGHT + 1.75, 'rosie'], [MUG - .2, 'mug'], [MUG + .75, 'rosie']],
        mood: [[-1, 'listening', .7], [WAIT, 'didYouSee', .35], [ROSIE + 1.2, 'noComment', .35, .4], [NIGHT + .1, 'listening', .35], [NIGHT + 1.0, 'heldSmile', .40, .5], [BUG + 1.6, 'noComment', .5, .3], [MUG, 'politeSmile', .6], [HERE + 2.0, 'heldSmile', .45, .5]],
        do: [[-1, 'overTheTable', .85], [1.35, 'attentive'], [TAP - .75, 'overTheTable', .85, .5], [WAIT - .1, 'attentive'], [NIGHT + .55, 'smallNod', .5], [NIGHT + 2.6, 'shrug', .35], [MUG - 1, 'overTheTable', .70, .2], [MUG + .5, 'attentive', 1, .8]],
        arms: [[-9, 'foldLow', 'L'], [-9, 'lay', 'R'], [1.45, 'foldHigh', 'R'], [TAP - .7, 'tap', 'R', { seconds: .4 }], [WAIT, 'foldHigh', 'R'], [MUG - 1, 'cup', 'R', { seconds: .1 }], [MUG + .75, 'foldHigh', 'R']],
        blink: [.92, 2.9, WAIT + .35, NIGHT - .28, NIGHT + 1.1, BUG + 1.9, MUG + .8, HERE + 2.75] },
      iu: { voice: 'Iu', energy: .85,
        look: [[0, 'rosie'], [.5, 'ticket'], [1.5, 'rosie'], [TAP + .2, 'ticket'], [WAIT + .1, 'rosie'], [NIGHT + 1.30, 'lluc'], [NIGHT + 2.35, 'rosie'], [MUG + .1, 'mug'], [MUG + 1.5, 'rosie']],
        mood: [[-1, 'listening', .5], [WHO + .9, 'oneBrow', .35, .4], [NIGHT + 1.5, 'noComment', .5, .4], [IN - .3, 'heldSmile', .35, .4], [IN + .45, 'politeSmile', .7, .5]],
        do: [[-1, 'upright'], [WAIT, 'attentive', .8], [NIGHT + 1.6, 'upright'], [IN - .10, 'smallNod', .9], [IN + .3, 'attentive']], arms: [[-9, ['tableCalm', 'folded'], 'both', { from: 2 }]],
        blink: [1.1, 3.4, WAIT + .8, NIGHT + 1.35, IN - .35, IN + 1.0] },
      rosie: { voice: 'you', energy: .9,
        look: [[0, 'ticket'], [1.3, 'lluc'], [SLIP, 'ticket'], [WHO - .45, 'lluc'], [NIGHT + .5, 'lluc'], [IN - .1, 'iu'], [MUG, 'mug'], [CALL - .9, 'lluc'], [HERE + 3.55, 'ticket'], [HERE + 4.62, 'lluc']],
        mood: [[-1, 'listening', .4], [WHO - .5, 'thinking', .28, .3], [WHO + .1, 'listening', .15, .3], [WHO + 1.5, 'didYouSee', .3, .4], [IN + .4, 'smile', .5], [CALL - 1, 'smile', .72, .5], [HERE + 3.75, 'heldSmile', .6, .55], [HERE + 4.70, 'crime', .50, .30]],
        do: [[-1, 'upright'], [WHO - .4, 'attentive', 1.1], [WHO + .2, 'chinUp', .3], [CALL - 1, 'upright'], [HERE + 4.78, 'chinUp', .35]], arms: [[-9, 'lap'], [CALL - 1, 'warm', 'both', { seconds: .1 }]],
        blink: [.45, SLIP + .3, WHO - .10, WHO + 1.62, CALL + .5, HERE + 3.52, HERE + 5.30] },
    },
  },
  words: [
    said('Lluc', ORDER, ORDER + 1.45, 'One dozen croissants.'), said('Lluc', ORDER + 1.6, LIST, 'Our test kitchen got a ticket for 144.'), said('Lluc', LIST, ROSIE, 'Our test kitchen got a ticket for 144.', { aside: 1 }),
    { kind: 'choice', t: LIST, len: ROSIE - LIST, hold: 1, live: 9, steps: [at('move') - LIST, at('move2') - LIST], list: [['What did Lucía get besides a raise?', 'honest'], ['Which part would you build without AI?', 'bold'], ['So who got the croissants?', 'funny']] },
    said('You', WHO, WHO + 1.75, 'So who got the croissants?'), said('Lluc', NIGHT, NIGHT + 1.0, 'The night shift.'), said('Lluc', NIGHT + 1.1, NIGHT + 3.0, 'They’ve asked us to leave the bug in.'),
    said('Iu', IN, HIRED + .02, 'You’re in.'), { kind: 'mission', t: HIRED, len: SLIDE - HIRED, hold: 1, live: 9, y: .70, text: 'Mission passed', under: 'Respect +75' },
    said('Lluc', HERE, HERE + .95, 'Here’s your mug.'), said('Lluc', HERE + 1.0, HERE + 2.75, 'I ordered a dozen for the team.'), said('Lluc', HERE + 2.85, END, 'If we get 144, you’re on call.', { hold: 1 }),
  ],
  cam: { f: 4, hand: .10, close: .05, keys: [key(0, [1.55, 1.50, 3.00], [-.34, 1.13, -.90], 38, 4.0), key(LLUC, [1.44, 1.48, 2.78], [-.30, 1.12, -.90], 39, 3.8)] },
  cuts: [
    { t: LLUC, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'lluc' }, keys: [key(0, [.30, 1.33, 1.03], [.57, 1.285, -.80], 72), key(1.45, [.31, 1.33, .95], [.57, 1.285, -.80], 72)] } },
    { t: SLIP, cam: { f: 4, fine: 2, close: .05, hand: .06, without: ['rosie'], lit: { key: 1.2 }, keys: [key(0, [.05, .98, .40], [.115, .748, .012], 56), key(1.5, [.06, .97, .37], [.115, .748, .015], 56)] } },
    { t: WAIT, cam: { f: 2.8, fine: 3, close: .05, hand: .10, without: ['rosie'], keys: [key(0, [.56, 1.40, 2.00], [.34, 1.12, -.82], 36), key(1.5, [.56, 1.40, 1.90], [.34, 1.12, -.82], 36)] } },
    { t: ROSIE, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['lluc', 'iu'], lit: { face: 'rosie' }, keys: [key(0, [.80, 1.27, -.68], [0, 1.195, .935], 72), key(1.9, [.77, 1.27, -.60], [0, 1.195, .935], 72)] } },
    { t: NOBODY, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'lluc' }, keys: [key(0, [.33, 1.33, .72], [.575, 1.30, -.80], 80), key(1.6, [.34, 1.33, .64], [.575, 1.30, -.80], 80)] } },
    { t: BUG, cam: { f: 2.8, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'iu' }, keys: [key(0, [.42, 1.39, 2.10], [.02, 1.20, -.82], 60), key(1.9, [.42, 1.39, 2.02], [.02, 1.20, -.82], 60)] } },
    { t: IU, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'iu' }, keys: [key(0, [.18, 1.34, .80], [-.52, 1.225, -.825], 60), key(1.35, [.16, 1.34, .72], [-.52, 1.225, -.825], 60)] } },
    { t: SLIDE, cam: { f: 3.2, fine: 3, close: .03, hand: .08, without: ['rosie'], lit: { key: 1.2 }, keys: [key(0, [-.02, .885, .66], [.30, .83, -.10], 44, .92), key(.75, [-.02, .885, .66], [.24, .82, .05], 44, .66), key(1.4, [-.02, .885, .66], [.15, .80, .22], 44, .43)] } },
    { t: DOZEN, cam: { f: 2.8, fine: 3, close: .05, hand: .10, lit: { face: 'lluc' }, keys: [key(0, [.17, 1.44, 1.78], [.44, 1.20, -.80], 58, 2.6), key(1.6, [.17, 1.44, 1.72], [.44, 1.20, -.80], 58, 2.55)] } },
    { t: CALL, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['lluc', 'iu'], lit: { face: 'rosie' }, keys: [key(0, [.72, 1.28, -.60], [-.01, 1.165, .92], 60), key(2.4, [.64, 1.28, -.42], [-.01, 1.17, .92], 60)] } },
  ],
};
