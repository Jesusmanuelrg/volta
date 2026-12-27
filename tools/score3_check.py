"""Measures what tools/score3.py made, for nobody here can listen.

  uv run --with numpy,scipy,numba,pillow tools/score3_check.py                 loudness of every shot, cues against attacks, words against the rest, a chart
  uv run --with numpy,scipy,numba,pillow,mlx-whisper tools/score3_check.py hear    also what a speech recogniser understands in the finished mix
"""
import difflib
import json
import os
import re
import sys
import numpy as np
from score2_band import both, hp, lp, shape
from score2_proof import chart
from score3_desk import Table, loudnorm
from score3_ear import RATE, attacks, line, load, loudness

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'work', 'film', 'norrsken')
STARTS = dict(
    music='inside.chord sagrada.cross zoom.rush zoom.stop1 zoom.stop2 card.beep up.steps up.sign interview.hired roof.lift end.name end.beep',
    noises='sea.gull card.open fika.steam fika.cup interview.tap interview.list interview.move interview.move2 interview.pick spa.splash spa.hum spa.eye mugs.clink roof.cheers end.under end.address',
)
STOPS = 'zoom.stop3'


def steepest(sound, second, reach=.055):
    """Milliseconds from `second` to the first strong attack near it: the first place where the loudness between two moments 5 ms apart grows nearly as much as anywhere in the neighbourhood."""
    lead = .06
    a = max(0, int((second - reach - lead) * RATE))
    x = shape(sound[:, a:int((second + reach + lead) * RATE)], hp(300, 3))
    e = np.sqrt(np.convolve(np.sum(x ** 2, 0), np.ones(240) / 240, 'same'))[::24]
    rise = e[10:] - e[:-10]
    where = a / RATE + (np.arange(len(rise)) + 5) * 24 / RATE - second
    near = np.abs(where) < reach
    rise, where = rise[near], where[near]
    k = int(np.argmax(rise > .7 * rise.max()))
    k += int(np.argmax(rise[k:k + 12]))
    return where[k] * 1000, rise[k]


def quiet(sound, second, d=.5):
    return loudness(sound[:, int((second + .012) * RATE):int((second + d) * RATE)])


def middle(sound):
    return shape(sound, both(hp(400, 4), lp(4000, 4)))


def words_over_rest(voice, rest, a, b):
    """Decibels of the voice over all else between 400 and 4000 Hz: on average, and in the worst tenth of its loud moments."""
    k = 4800
    cut = lambda x: np.sum(middle(x[:, int(a * RATE):int(b * RATE)]) ** 2, 0)
    v, r = cut(voice), cut(rest)
    n = len(v) // k * k
    v, r = v[:n].reshape(-1, k).mean(1), r[:n].reshape(-1, k).mean(1)
    loud = v > v.max() * .03
    return 10 * np.log10(v.mean() / (r.mean() + 1e-12)), np.percentile(10 * np.log10(v[loud] / (r[loud] + 1e-12)), 10)


def plain(text):
    text = text.lower().replace('’', '').replace("'", '').replace('one hundred and forty-four', '144')
    return ' '.join(re.sub(r'[^a-z0-9 ]', ' ', text).split())


def hear(mix, lines):
    import mlx_whisper
    from scipy.signal import resample_poly
    for row in lines:
        a, b = max(0, row['start'] - .25), row['start'] + min(row['needs'], row['most']) + .35
        x = resample_poly(mix.mean(0)[int(a * RATE):int(b * RATE)], 1, 3).astype(np.float32)
        said = mlx_whisper.transcribe(x, path_or_hf_repo='mlx-community/whisper-large-v3-turbo', language='en')['text'].strip()
        print('  %s %3d%%  %s' % (row['id'], 100 * difflib.SequenceMatcher(None, plain(row['words']), plain(said)).ratio(), said))


def main():
    table = Table(os.path.join(ROOT, 'tools', 'norrsken.cut.json'))
    lines = json.load(open(os.path.join(OUT, 'voices.json')))['lines']
    B = table.beat
    when = {'%s.%s' % (shot, name): beat * B for shot, name, beat in table.cues()}
    for name in ('score', 'score-b'):
        path = os.path.join(OUT, name + '.wav')
        if not os.path.exists(path):
            continue
        mix = load(path)
        stems = {k: load(os.path.join(OUT, '%s-%s.wav' % (name, k))) for k in ('music', 'noises', 'voices')}
        print('\n%s: %.2f LUFS, true peak %.2f dB, range %.1f LU' % ((name,) + loudnorm(path)))
        print('  loudness: ' + ', '.join('%s %.1f' % (s['id'], loudness(mix[:, int(s['at'] * B * RATE):int((s['at'] + s['beats']) * B * RATE)])) for s in table.shots))
        late = [(cue, *steepest(stems[stem], when[cue])) for stem, cues in STARTS.items() for cue in cues.split()]
        print('  attack against cue, ms: ' + ', '.join('%s %+.0f' % (c, ms) for c, ms, _ in late))
        print('  more than 15 ms off: ' + (', '.join('%s %+.0f' % (c, ms) for c, ms, _ in late if abs(ms) > 15) or 'none'))
        print('  after %s: %.0f LUFS' % (STOPS, quiet(mix, when[STOPS])))
        found = attacks(stems['music'][:, int(table.start('roof') * B * RATE):int(table.start('end') * B * RATE)])
        grid = B / 4
        off = (found + grid / 2) % grid - grid / 2
        print('  roof: %.1f attacks a second, %.0f ms from the sixteenths in the median' % (len(found) / (table.by['roof']['beats'] * B), 1000 * np.median(np.abs(off))))
        rest = stems['music'] + stems['noises']
        for row in lines:
            mean, worst = words_over_rest(stems['voices'], rest, row['start'], row['start'] + min(row['needs'], row['most']))
            print('  %s (%s): %.1f dB over the rest, %.1f in its weakest tenth' % (row['id'], row['from'], mean, worst))
        for part, (a, b) in dict(morning=('sea', 'sagrada'), roof=('roof', 'roof')).items():
            print('  ' + line(part, stems['music'][:, int(table.start(a) * B * RATE):int(table.end(b) * B * RATE)]))
        chart(path, name, OUT, table.shots, B, [dict(at=row['start'], most=row['most']) for row in lines])
        if 'hear' in sys.argv:
            hear(mix, lines)


if __name__ == '__main__':
    main()
