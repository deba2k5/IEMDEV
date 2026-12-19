"""Render the 20s IEMDEV registration reel (1080x1920, 30fps) with a synthesized soundtrack.
Needs:  python -m http.server 5180 (from the IEMDEV folder), playwright, numpy, imageio-ffmpeg.
Output: assets/posters/iemdev-registration-reel.mp4"""
import sys, pathlib, tempfile, subprocess, wave
import numpy as np
from playwright.sync_api import sync_playwright
import imageio_ffmpeg

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:5180'
FPS, DUR, SR = 30, 20.0, 44100
OUT = ROOT / 'assets' / 'posters' / 'iemdev-registration-reel.mp4'
tmp = pathlib.Path(tempfile.mkdtemp(prefix='iemdev-reel-'))

# ---------------- soundtrack ----------------
N = int(DUR * SR); mixL = np.zeros(N); verb = np.zeros(N)
tt = np.arange(N) / SR
rng = np.random.default_rng(7)
def add(sig, t0, bus=mixL, g=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N: bus[i:j] += sig[:j - i] * g
def env(n, a=0.002, d=0.3):
    x = np.arange(n) / SR; return np.minimum(1, x / a) * np.exp(-x / d)
def note(f): return 440 * 2 ** ((f - 69) / 12)
def kick(g=1.0):
    n = int(.45 * SR); x = np.arange(n) / SR; f = 50 + 120 * np.exp(-x * 30)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 7) * g
def snare(g=.5):
    n = int(.25 * SR); x = np.arange(n) / SR; nz = rng.standard_normal(n)
    nz = nz - np.concatenate([[0], nz[:-1]]) * .6
    return (nz * .6 + np.sin(2 * np.pi * 190 * x) * .5) * np.exp(-x * 18) * g
def hat(g=.12, d=30):
    n = int(.08 * SR); nz = rng.standard_normal(n); nz = nz - np.concatenate([[0], nz[:-1]])
    return nz * np.exp(-np.arange(n) / SR * d) * g
def pluck(m, d=.35, g=.25):
    n = int(d * 3 * SR); x = np.arange(n) / SR; f = note(m)
    s = np.sign(np.sin(2 * np.pi * f * x)) * .35 + np.sin(2 * np.pi * f * 2 * x) * .4 + np.sin(2 * np.pi * f * x) * .6
    return s * env(n, .002, d) * g
def bell(m, d=1.2, g=.3):
    n = int(d * 3 * SR); x = np.arange(n) / SR; f = note(m)
    s = np.sin(2 * np.pi * f * x) + .5 * np.sin(2 * np.pi * f * 2.76 * x) * np.exp(-x * 4) + .25 * np.sin(2 * np.pi * f * 5.4 * x) * np.exp(-x * 8)
    return s * env(n, .001, d) * g
def bass(m, d, g=.35):
    n = int(d * SR); x = np.arange(n) / SR; f = note(m)
    s = np.tanh(2.2 * (np.sin(2 * np.pi * f * x) + .3 * np.sin(2 * np.pi * f * 2 * x)))
    return s * np.minimum(1, x / .005) * np.minimum(1, (d - x) / .03) * g
def whoosh(d=.45, g=.35, up=True):
    n = int(d * SR); x = np.linspace(0, 1, n); nz = rng.standard_normal(n)
    k = (x if up else 1 - x); out = np.zeros(n); y = 0.0
    a = .02 + .5 * k ** 2
    for i in range(n): y += a[i] * (nz[i] - y); out[i] = y
    return out * (np.sin(np.pi * x) ** 1.5) * g * 3
def impact(g=1.0):
    n = int(1.6 * SR); x = np.arange(n) / SR; f = 32 + 90 * np.exp(-x * 9)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 2.2)
    nz = rng.standard_normal(n) * np.exp(-x * 9) * .5
    return (boom + nz) * g
def pad(ms, d, g=.12):
    n = int(d * SR); x = np.arange(n) / SR; s = np.zeros(n)
    for m in ms:
        for det in (-.07, 0, .07): s += np.sin(2 * np.pi * note(m + det) * x + rng.random() * 6)
    return s / (3 * len(ms)) * np.minimum(1, x / .4) * np.minimum(1, (d - x) / .8).clip(0) * g * 3

# 0-2s: cold open — drone, ticks, riser, chimes on each line
add(pad([45, 52, 57], 2.2, .5), 0)
for k in range(8): add(hat(.08, 60), k * .25)
add(whoosh(1.9, .25), .1)
for t0, m in [(.15, 81), (.55, 84), (.95, 88)]: add(bell(m, 1.0, .22), t0, verb)
# 2.0 logo slam
add(impact(1.0), 2.0); add(bell(93, 2.0, .3), 2.0, verb); add(kick(1.1), 2.0)
# groove 2.0 - 14.5 (120 bpm, beat .5s) in A minor: Am F C G
prog = [45, 41, 48, 43]; beat = .5
for b in range(4, 33):
    t0 = b * beat
    if t0 >= 14.5: break
    add(kick(.95), t0)
    if t0 >= 4.0 and b % 2 == 1: add(snare(.42), t0)
    for h in range(2): add(hat(.07 if h else .1), t0 + h * .25)
    root = prog[(b // 4) % 4]
    if t0 >= 3.0:
        add(bass(root, .22), t0); add(bass(root + 12 if b % 2 else root, .2, .25), t0 + .25)
# arpeggio sparkle
arp = [69, 72, 76, 79, 81, 79, 76, 72]
for k in range(int((14.5 - 4.0) / .125)):
    t0 = 4.0 + k * .125; root = prog[(int(t0 / beat) // 4) % 4]
    add(pluck(arp[k % 8] + (root - 45) % 12 // 3, .12, .09), t0, verb, 1)
# event reveals: whoosh into each cut + rising bell per event
for i in range(7):
    t0 = 4.0 + i * 1.5
    add(whoosh(.35, .3), t0 - .32); add(bell([81, 83, 84, 86, 88, 91, 93][i], 1.0, .26), t0, verb); add(impact(.35), t0)
# montage 14.5-16.5: snare roll accelerating + riser, then a breath
add(impact(.5), 14.5); add(whoosh(1.85, .35), 14.5)
t0 = 14.5; step = .25
while t0 < 16.38:
    add(snare(.18 + (t0 - 14.5) * .12), t0); add(kick(.5), t0) if step >= .25 else None
    t0 += step; step = max(.0625, step * .86)
# 16.5 final drop
add(impact(1.25), 16.5); add(kick(1.2), 16.5)
add(pad([57, 60, 64, 71], 3.5, .55), 16.5, verb)
add(bass(33, 1.6, .45), 16.5)
for k, m in enumerate([81, 84, 88, 93]): add(bell(m, 1.8, .22), 16.5 + .25 + k * .25, verb)
for b in range(34, 40):
    tb = b * beat; add(kick(.6), tb); add(hat(.08), tb + .25)
    if b % 2: add(snare(.3), tb)
add(bell(105, 2.5, .25), 18.0, verb)
# reverb (feedback combs) on the verb bus
wet = np.zeros(N)
for dl, fb in [(.0297, .78), (.0371, .76), (.0411, .74), (.0437, .72)]:
    d = int(dl * SR); y = verb.copy()
    for i in range(d, N, d):
        j = min(N, i + d); y[i:j] += y[i - d:j - d] * fb
    wet += y
mix = mixL + verb * .7 + wet * .12
mix *= np.minimum(1, (DUR - tt) / .8).clip(0)
mix = np.tanh(mix * 1.1); mix /= np.abs(mix).max() * 1.05
st = np.stack([mix, np.roll(mix, int(.012 * SR)) * .9 + mix * .1], 1)
with wave.open(str(tmp / 'a.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('audio ok')

# ---------------- frames ----------------
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
    pg.goto(f'{BASE}/posters/reel.html?render=1'); pg.wait_for_function('window.reelReady', timeout=60000)
    for f in range(int(DUR * FPS)):
        pg.evaluate(f'renderAt({f / FPS})')
        pg.screenshot(path=str(tmp / f'f{f:04d}.jpg'), type='jpeg', quality=94)
        if f % 60 == 0: print('frame', f, flush=True)
    b.close()

ff = imageio_ffmpeg.get_ffmpeg_exe()
subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', str(tmp / 'f%04d.jpg'), '-i', str(tmp / 'a.wav'),
                '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p', '-color_range', 'tv', '-af', 'volume=-1dB', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-profile:v', 'high', '-movflags', '+faststart',
                '-c:a', 'aac', '-b:a', '192k', '-shortest', str(OUT)], check=True)
print('saved', OUT, round(OUT.stat().st_size / 1e6, 1), 'MB'); print('frames in', tmp)
