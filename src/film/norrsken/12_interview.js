import { row, cue } from './card.js';
/** The one switch for the day the two people of Remotely agree to be seen: true shows the heads of the private build (their names stand in the table of the cut). Their files never leave this computer. */
const REAL = false;
const CAST = { rosie: 'rosie', ...(REAL ? { lluc: 'm06r', iu: 'sm4r' } : { lluc: 'marc', iu: 'bm5b' }) };

const me = row('interview'), at = name => cue('interview', name), END = at('mug') + 5.25, [ORDER, WHO, NIGHT, IN, HERE] = me.lines.map(l => l.at), [LAY, TAP, LIST, PICK, HIRED, MUG] = ['ticket', 'tap', 'list', 'pick', 'hired', 'mug'].map(at);
/** Where the picture changes: seconds, laid on the thirtieths on which the camera cuts, so that words leave with their picture. */
const [LLUC, SLIP, WAIT, ROSIE, NOBODY, BUG, IU, SLIDE, DOZEN, CALL] = [1.70, 3.13, 4.63, 6.07, 7.93, 9.47, 11.37, 12.70, 14.07, 15.60].map(t => Math.round(t * 30) / 30);
/** The recordings, phrase by phrase as they are spoken: [from, to, words], seconds from the start of each line. */
const PHRASES = {
  n1: [[0, 1.23, 'One dozen croissants.'], [1.67, 3.10, 'Our test kitchen got a ticket for'], [3.14, 4.58, 'one hundred and forty four.']], n2: [[0, 1.60, 'So who got the croissants?']],
  n3: [[0, .72, 'The night shift.'], [1.36, 2.95, 'They’ve asked us to leave the bug in.']], n4: [[0, .56, 'You’re in.']],
  n5: [[0, .70, 'Here’s your mug.'], [.92, 2.52, 'I ordered a dozen for the team.'], [2.94, 4.62, 'If we get one hundred and forty four,'], [4.82, 5.50, 'you’re on call.']],
};
const key = (t, p, look, mm, focus) => ({ t, p, look, mm, focus });
const said = (who, t, to, text, more) => ({ kind: 'line', who, t, len: to - t, text, ...more });

export default {
  id: 'interview', file: '12_interview', beats: me.beats, set: 'remotely', time: [[0, 'dawn']], ev: .8, halation: .35,
  look: { con: 1.5, sat: 1.07, cool: .2, warm: .22, bloom: .06, key: .42 },
  play: {
    cast: CAST, lines: me.lines.map(l => ({ ...l, phrases: PHRASES[l.id] })), env: .5, bright: 1.6,
    ticket: { from: [.24, 0, -.28], to: [.055, 0, -.150], lay: LAY + .08, rest: 1.20 }, tap: TAP, mug: { stand: [.45, 0, -.33], from: [.28, 0, -.43], to: [.185, 0, .22], push: MUG + .02, free: MUG + .44, stop: MUG + 1.28, take: CALL, held: [-.05, 1.05, .68], low: HERE + 4.85, sink: .018 },
    people: {
      lluc: { voice: 'Lluc', energy: 1.15,
        look: [[0, 'ticket'], [.95, 'rosie'], [TAP - .35, 'ticket'], [WAIT - .2, 'rosie'], [NIGHT + 1.02, 'iu'], [NIGHT + 1.75, 'rosie'], [MUG - .2, 'mug'], [MUG + .75, 'rosie']],
        mood: [[-1, 'listening', .7], [WAIT, 'didYouSee', .35], [ROSIE + 1.2, 'noComment', .35, .4], [NIGHT + .1, 'listening', .35], [NIGHT + 1.0, 'heldSmile', .40, .5], [BUG + 1.6, 'noComment', .5, .3], [MUG, 'politeSmile', .6], [HERE + .9, 'listening', .5, .3], [HERE + 1.75, 'heldSmile', .75, .45]],
        do: [[-1, 'overTheTable', 1.25], [1.32, 'attentive'], [SLIP - .05, 'overTheTable', 1.8, .2], [WAIT - .12, 'attentive', 1, .8], [NIGHT + .55, 'smallNod', .5], [NIGHT + 2.6, 'shrug', .35], [MUG - 1, 'overTheTable', 1.45, .2], [MUG + .5, 'attentive', 1, .8]],
        arms: [[-9, 'desk', 'L'], [-9, 'lay', 'R'], [1.35, 'foldLow', 'L'], [1.45, 'foldHigh', 'R'], [SLIP - .05, 'desk', 'L', { seconds: .2 }], [WAIT, 'foldLow', 'L', { seconds: .8 }], [SLIP - .05, 'tap', 'R', { seconds: .3 }], [WAIT - .05, 'foldHigh', 'R', { seconds: .7 }], [MUG - 1, 'desk', 'L', { seconds: .1 }], [MUG - 1, 'cup', 'R', { seconds: .1 }], [MUG + .75, 'foldHigh', 'R'], [MUG + .70, 'foldLow', 'L']],
        blink: [.92, 2.47, WAIT + .35, NIGHT - .28, BUG + 1.15, MUG + .45, HERE + 2.40] },
      iu: { voice: 'Iu', energy: 1.1,
        look: [[0, 'rosie'], [.5, 'ticket'], [1.5, 'rosie'], [TAP + .2, 'ticket'], [WAIT + .1, 'rosie'], [NIGHT + 1.30, 'lluc'], [NIGHT + 2.35, 'rosie'], [MUG + .1, 'mug'], [MUG + 1.5, 'rosie']],
        mood: [[-1, 'listening', .5], [WHO + .9, 'oneBrow', .35, .4], [NIGHT + 1.5, 'noComment', .5, .4], [IN - .3, 'heldSmile', .35, .4], [IN + .45, 'politeSmile', .7, .5]],
        do: [[-1, 'upright'], [WAIT, 'attentive', .8], [NIGHT + 1.6, 'upright'], [IN - .10, 'smallNod', .9], [IN + .3, 'attentive']], arms: [[-9, ['tableCalm', 'folded'], 'both', { from: 2 }]],
        blink: [1.1, 3.4, WAIT + .8, NIGHT - .6, BUG + .25, IN + .75] },
      rosie: { voice: 'you', energy: 1.05, lids: 1,
        look: [[0, 'ticket'], [1.3, 'lluc'], [SLIP, 'ticket'], [WHO - .45, 'lluc'], [NIGHT + .5, 'lluc'], [IN - .1, 'iu'], [MUG, 'mug'], [CALL - .9, 'lluc'], [HERE + 3.98, 'ticket'], [HERE + 4.42, 'lluc'], [HERE + 4.92, 'mug']],
        mood: [[-1, 'listening', .4], [WHO - .5, 'thinking', .28, .3], [WHO + .1, 'listening', .15, .3], [WHO + 1.5, 'didYouSee', .3, .4], [IN + .4, 'smile', .5], [CALL - 1, 'smile', .85, .5], [HERE + 3.80, { smile: .45, didYouSee: .6 }, 1, .45], [HERE + 4.45, { politeSmile: .35, worry: .40 }, 1, .35], [HERE + 4.95, { noComment: .65, worry: .50 }, 1, .25]],
        do: [[-1, 'upright'], [WHO - .4, 'attentive', 1.1], [WHO + .2, 'chinUp', .3], [CALL - 1, 'upright'], [HERE + 4.40, 'headTilt', .5, .5]], arms: [[-9, 'lap'], [CALL - 1, 'warm', 'both', { seconds: .1 }]],
        blink: [.45, SLIP + .3, WHO - .65, WHO + 1.52, NIGHT + 1.2, IU, SLIDE + .8, CALL + .5] },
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
    { t: SLIP, cam: { f: 4, fine: 2, close: .05, hand: .06, without: ['rosie'], lit: { key: .8, sun: .6 }, keys: [key(0, [-.04, .975, .26], [.055, .755, -.128], 55), key(1.5, [-.03, .965, .23], [.055, .755, -.128], 55)] } },
    { t: WAIT, cam: { f: 2.8, fine: 3, close: .05, hand: .10, without: ['rosie'], keys: [key(0, [.56, 1.40, 2.00], [.34, 1.12, -.82], 36), key(1.5, [.56, 1.40, 1.90], [.34, 1.12, -.82], 36)] } },
    { t: ROSIE, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['lluc', 'iu'], lit: { face: 'rosie' }, keys: [key(0, [.80, 1.27, -.68], [0, 1.195, .935], 72), key(1.9, [.77, 1.27, -.60], [0, 1.195, .935], 72)] } },
    { t: NOBODY, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'lluc' }, keys: [key(0, [.33, 1.33, .72], [.575, 1.30, -.80], 80), key(1.6, [.34, 1.33, .64], [.575, 1.30, -.80], 80)] } },
    { t: BUG, cam: { f: 2.8, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'both', wide: 1.9, key: 1.35 }, keys: [key(0, [.42, 1.39, 2.10], [.02, 1.225, -.82], 63), key(1.9, [.42, 1.39, 2.02], [.02, 1.225, -.82], 63)] } },
    { t: IU, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['rosie'], lit: { face: 'iu' }, keys: [key(0, [.18, 1.34, .80], [-.52, 1.225, -.825], 60), key(1.35, [.16, 1.34, .72], [-.52, 1.225, -.825], 60)] } },
    { t: SLIDE, cam: { f: 3.2, fine: 3, close: .03, hand: .08, without: ['rosie'], lit: { key: .7, sun: .45 }, keys: [key(0, [.02, .885, .68], [.225, .83, -.16], 44, 1.10), key(.75, [.02, .885, .68], [.205, .82, .03], 44, .74), key(1.4, [.02, .885, .68], [.18, .805, .19], 44, .50)] } },
    { t: DOZEN, cam: { f: 2.8, fine: 3, close: .05, hand: .10, lit: { face: 'lluc' }, keys: [key(0, [.24, 1.42, 1.80], [.47, 1.255, -.80], 80, 2.62), key(1.6, [.24, 1.42, 1.72], [.47, 1.255, -.80], 80, 2.54)] } },
    { t: CALL, cam: { f: 2.4, fine: 3, close: .05, hand: .10, without: ['lluc', 'iu'], lit: { face: 'rosie' }, keys: [key(0, [.72, 1.27, -.64], [.02, 1.165, .90], 64), key(2.4, [.64, 1.27, -.46], [.015, 1.172, .90], 64)] } },
  ],
};
