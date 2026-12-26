"""How loud each spoken line of a shot is, sixty times a second, for the lips of who says it.

    uv run --with numpy tools/film/mouths.py                  the first film
    CUT=norrsken uv run --with numpy tools/film/mouths.py     the film for the people of Norrsken

The second reads tools/norrsken.cut.json and writes public/data/film-voices-norrsken.json. Its recordings are the game's own lines (`clip`), found in the folder CLIPS and,
where the film needs only their first words (`keep`: seconds), cut there in the silence. Each is laid as <id>.wav into the folder VOICES, for the sound as well.

Lines and their times stand in tools/score2.cut.json ("lines" of a shot). A recording at work/film2/voices/<id>.wav or .mp3 is measured;
until there is one, the Mac's own voice reads the line as a stand-in, kept as robot/<id>.stand-in.wav so that tools/score2.py plays what the lips follow.
The voice in the door phone (d1) is the Mac's Catalan one, lowered to a man's; it is made once, by `uv run --with numpy,praat-parselmouth tools/film/mouths.py`, and kept. Writes public/data/film-voices.json: { id: { secs, loud: [0..1, ...], from } }.
"""
import json, os, subprocess, tempfile, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FILM = os.environ.get('CUT', '')
TABLE = os.path.join(ROOT, 'tools', (FILM or 'score2') + '.cut.json')
OUT = os.path.join(ROOT, 'public', 'data', 'film-voices' + (FILM and '-' + FILM) + '.json')
MAIN = os.path.expanduser('~/Code/bicing-bcn/work')
CLIPS = os.environ.get('CLIPS', os.path.join(MAIN, 'voices', 'out'))
VOICES = os.environ.get('VOICES', os.path.join(MAIN, 'film-norrsken', 'voices')) if FILM else os.path.join(ROOT, 'work', 'film2', 'voices')
ROBOT = os.path.join(VOICES, 'robot')
STAND_IN = {'Marta': 'Moira', 'Oriol': 'Daniel', 'Voice': 'Fred', 'Nuria': 'Moira'}
RATE, STEP = 24000, 400  # 60 values a second


def samples(path):
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', path, '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    return np.frombuffer(raw, np.float32)


def trimmed(x):
    on = np.flatnonzero(np.abs(x) > .02 * np.abs(x).max())
    return x[on[0]:on[-1] + 1]


def keep(x, id):
    os.makedirs(ROBOT, exist_ok=True)
    with wave.open(os.path.join(ROBOT, id + '.stand-in.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE)
        w.writeframes((x / np.abs(x).max() * 26000).astype('<i2').tobytes())


def loudspeaker(x):
    """Small, overdriven, 400 to 3000 Hz: the grille of a door phone."""
    def band(y):
        w = np.maximum(np.fft.rfftfreq(len(y) * 2, 1 / RATE), 1)
        return np.fft.irfft(np.fft.rfft(y, len(y) * 2) / np.sqrt((1 + (400 / w) ** 6) * (1 + (w / 3000) ** 8)), len(y) * 2)[:len(y)]
    y = band(x)
    return band(np.tanh(y / np.percentile(np.abs(y), 98) * 1.3))


def door_phone(line, folder):
    path = os.path.join(ROBOT, line['id'] + '.stand-in.wav')
    if not os.path.exists(path):
        import parselmouth
        from parselmouth.praat import call
        said = os.path.join(folder, 'door.aiff')
        subprocess.run(['say', '-v', 'Montse', '-r', '175', '-o', said, 'Hola, ' + line['words'].lower()], check=True)  # alone, the short question is swallowed
        x = trimmed(samples(said))
        quiet = np.convolve(np.abs(x), np.ones(1200) / 1200, 'same')[len(x) // 5:len(x) * 3 // 4]
        x = trimmed(x[len(x) // 5 + int(np.argmin(quiet)):])
        man = call(parselmouth.Sound(x.astype(np.float64), RATE), 'Change gender', 100, 500, .90, 122, 1.15, 1.0)
        keep(loudspeaker(man.values[0]), line['id'])
    return trimmed(samples(path)), 'stand-in'


def cut_short(line):
    """The first `keep` seconds of a recording at full quality, faded out over the last 40 ms, beginning at its first sound. Returns the path of the .wav."""
    path = os.path.join(VOICES, line['id'] + '.wav')
    clip = os.path.join(CLIPS, line['clip'] + '.mp3')
    raw = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', clip, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], check=True, capture_output=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    x = x[max(0, np.flatnonzero(np.abs(x) > .02 * np.abs(x).max())[0] - 240):int(line.get('keep', len(x) / 48000) * 48000)]
    x[:240] *= np.linspace(0, 1, 240)
    x[-1920:] *= np.cos(np.linspace(0, np.pi / 2, 1920)) ** 2
    os.makedirs(VOICES, exist_ok=True)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(48000)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    return path


def spoken(line, folder):
    if FILM and 'clip' in line:
        return samples(cut_short(line)), 'recording'
    if 'clip' in line:  # one of the game's own voices
        return trimmed(samples(os.path.join(ROOT, 'public', 'data', 'voices', line['clip'] + '.mp3'))), 'recording'
    for end in ('.wav', '.mp3'):
        path = os.path.join(VOICES, line['id'] + end)
        if os.path.exists(path):
            return trimmed(samples(path)), 'recording'
    if line['id'] == 'd1':
        return door_phone(line, folder)
    for words_a_minute in range(170, 340, 15):  # quicker until it fits its place in the cut
        path = os.path.join(folder, line['id'] + '.aiff')
        subprocess.run(['say', '-v', STAND_IN[line['who']], '-r', str(words_a_minute), '-o', path, line['words']], check=True)
        x = trimmed(samples(path))
        if len(x) / RATE <= line['most']:
            break
    keep(x, line['id'])
    return x, 'stand-in'


def loudness(x):
    n = int(np.ceil(len(x) / STEP))
    x = np.pad(x, (0, n * STEP - len(x)))
    rms = np.sqrt((x.reshape(n, STEP) ** 2).mean(1))
    return np.clip(rms / np.percentile(rms, 92), 0, 1)


cut = json.load(open(TABLE))
out = {}
with tempfile.TemporaryDirectory() as folder:
    for line in (l for s in cut['shots'] for l in s.get('lines', [])):
        x, source = spoken(line, folder)
        out[line['id']] = {'secs': round(len(x) / RATE, 3), 'loud': [round(float(v), 2) for v in loudness(x)], 'from': source}
        print(line['id'], line['who'], line['words'], '| %.2f s of %.2f, %s' % (len(x) / RATE, line['most'], source))
json.dump(out, open(OUT, 'w'))
