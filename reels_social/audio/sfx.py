"""Efeitos sonoros sintetizados (sem música) para o vídeo Social Media.
Os tempos vêm de cues.json, exportado pelo compositor (cada efeito ligado a uma animação)."""
import numpy as np, sys, json, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000
CUES = json.load(open(sys.argv[1])); DUR = CUES['duration']
rng = np.random.default_rng(7)
N = int(SR * (DUR + 1))
out = np.zeros((N, 2))

def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, f, 'lowpass', fs=SR, output='sos'), x)
def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(0, t - a) / d)
def place(sig, t, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig * gain
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
        sig = np.stack([sig * l * 1.41, sig * r * 1.41], 1)
    j = min(N, i + len(sig)); out[i:j] += sig[:j - i]

def whoosh(d=0.7, f0=300, f1=4000, big=False):
    n = int(SR * d); x = rng.normal(0, 1, n); t = np.linspace(0, 1, n)
    # varredura de filtro: processa em blocos
    y = np.zeros(n); B = 512
    for k in range(0, n, B):
        u = t[k]; fc = f0 * (f1 / f0) ** (np.sin(np.pi * u * .5))
        y[k:k + B] = bp(x[k:k + B], max(60, fc * .6), min(20000, fc * 1.6))
    shape = np.sin(np.pi * t) ** (1.6 if big else 2.2)
    y = y * shape; y /= np.abs(y).max() + 1e-9
    st = np.stack([y * (1 - .4 * t), y * (.6 + .4 * t)], 1)  # move da esquerda p/ direita
    return st
def sub(d=0.9, f0=90, f1=38):
    n = int(SR * d); t = np.arange(n) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 9); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, .004, .32)
def pop(f=900, d=.12):
    n = int(SR * d); t = np.arange(n) / SR
    fr = f * (1 + 1.2 * np.exp(-t * 60)); ph = 2 * np.pi * np.cumsum(fr) / SR
    return np.sin(ph) * env(n, .002, .035)
def tick(f=3200):
    n = int(SR * .03); return hp(rng.normal(0, 1, n), f) * env(n, .0005, .006)
def chime(f=1318.5, d=1.6):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for k, (m, a, dd) in enumerate([(1, 1, .7), (2.0, .4, .35), (3.01, .25, .2), (4.2, .15, .12)]):
        y += a * np.sin(2 * np.pi * f * m * t + k) * np.exp(-t / dd)
    for k, df in enumerate([1, 1.5, 2]):  # brilhos
        y += .12 * np.sin(2 * np.pi * f * 2 * df * t) * np.exp(-t / .15) * (t > .05 * k)
    return y * env(n, .003, 10) / 1.8
def thud():
    n = int(SR * .35); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 70 * t) * np.exp(-t / .09) + .5 * lp(rng.normal(0, 1, n), 800) * np.exp(-t / .03))
def scratch(d=.35):
    n = int(SR * d); t = np.linspace(0, 1, n)
    return bp(rng.normal(0, 1, n), 1500, 6000) * np.sin(np.pi * t) ** .7 * .6
def riser(d=1.4):
    n = int(SR * d); t = np.linspace(0, 1, n); y = np.zeros(n); x = rng.normal(0, 1, n); B = 512
    for k in range(0, n, B):
        fc = 400 * (12 ** t[k]); y[k:k + B] = bp(x[k:k + B], fc * .7, min(20000, fc * 1.4))
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (t * 1.5)) / SR) * .25
    return (y / (np.abs(y).max() + 1e-9) + tone) * t ** 2.2
def downtone():
    n = int(SR * .5); t = np.arange(n) / SR
    return np.sin(2 * np.pi * np.cumsum(600 * np.exp(-t * 3)) / SR) * env(n, .005, .18) * .6


def click(f=2200):
    n = int(SR * .03); t = np.arange(n) / SR
    return (hp(rng.normal(0, 1, n), 1500) * np.exp(-t / .002) * .7 + np.sin(2 * np.pi * f * t) * np.exp(-t / .006))
def key():
    n = int(SR * .06); t = np.arange(n) / SR
    body = bp(rng.normal(0, 1, n), 1200, 3800) * np.exp(-t / .008)
    thump = np.sin(2 * np.pi * rng.uniform(160, 220) * t) * np.exp(-t / .012) * .5
    top = hp(rng.normal(0, 1, n), 5000) * np.exp(-t / .0015) * .6
    return body + thump + top
def notif(f1=1318.5, f2=1975.5):
    n = int(SR * .7); t = np.arange(n) / SR; y = np.zeros(n)
    for f, d in ((f1, 0), (f2, .11)):
        u = np.maximum(0, t - d); g = (t >= d)
        y += g * (np.sin(2 * np.pi * f * u) + .3 * np.sin(2 * np.pi * 2 * f * u) + .1 * np.sin(2 * np.pi * 3.9 * f * u)) * np.exp(-u / .16)
    return y * .5
def blip(f, d=.05):
    n = int(SR * d); t = np.arange(n) / SR
    return np.sin(2 * np.pi * f * t) * np.sin(np.pi * np.minimum(1, t / d)) ** .5 * np.exp(-t / (d * .6))
def glitch():
    n = int(SR * .28); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(7):
        a = int(rng.uniform(0, .24) * SR); l = int(rng.uniform(.01, .03) * SR)
        y[a:a + l] += np.sign(np.sin(2 * np.pi * rng.uniform(200, 900) * t[:l])) * .5
    return bp(y, 300, 6000) * np.exp(-t / .12)


def shutter():
    n = int(SR * .16); t = np.arange(n) / SR
    a = hp(rng.normal(0, 1, n), 2500) * np.exp(-t / .006)
    b = np.zeros(n); i = int(.07 * SR); m = n - i; tt = np.arange(m) / SR
    b[i:] = hp(rng.normal(0, 1, m), 1800) * np.exp(-tt / .012) * .8
    thump = np.sin(2 * np.pi * 120 * t) * np.exp(-t / .02) * .4
    return a + b + thump
def suspense(d=1.6):
    # tensão: pulso grave + agudo cintilante crescente, termina seco
    n = int(SR * d); t = np.arange(n) / SR; u = t / d
    drone = np.sin(2 * np.pi * 55 * t) * .6 + np.sin(2 * np.pi * 82.4 * t) * .35
    puls = (np.sin(2 * np.pi * (2 + 6 * u) * t) > 0) * 1.0
    shimmer = bp(rng.normal(0, 1, n), 5000, 9000) * .25
    tone = np.sin(2 * np.pi * np.cumsum(880 * 2 ** (u * .5)) / SR) * .12
    return (drone * (.5 + .5 * puls) + shimmer + tone) * u ** 1.6
def impact():
    n = int(SR * 1.3); t = np.arange(n) / SR
    f = 38 + 70 * np.exp(-t * 12); body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .35)
    crack = hp(rng.normal(0, 1, n), 1200) * np.exp(-t / .03) * .7
    tail = bp(rng.normal(0, 1, n), 300, 3000) * np.exp(-t / .25) * .25
    return body + crack + tail
def swipe(d=.22, up=True):
    n = int(SR * d); t = np.linspace(0, 1, n); x = rng.normal(0, 1, n); y = np.zeros(n); B = 256
    for k in range(0, n, B):
        u = t[k] if up else 1 - t[k]; fc = 1200 * (6 ** u); y[k:k + B] = bp(x[k:k + B], fc * .7, min(20000, fc * 1.5))
    return y * np.sin(np.pi * t) ** 1.5 / (np.abs(y).max() + 1e-9)
def sent():
    n = int(SR * .35); t = np.arange(n) / SR
    f = 600 + 900 * (1 - np.exp(-t * 18)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, .003, .07) * .8
def ding(f=1760):
    n = int(SR * 1.0); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / .1)) * np.exp(-t / .3) * .6
def bubble(f=700):
    n = int(SR * .09); t = np.arange(n) / SR
    fr = f * (1 + 2.0 * t / .09); return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.sin(np.pi * t / .09) * .8
def revcym(d=1.0):
    n = int(SR * d); t = np.linspace(0, 1, n)
    return hp(rng.normal(0, 1, n), 4000) * t ** 3 * .7

# ===================== cues =====================
G = {'whoosh': lambda: whoosh(.55, 400, 6000), 'whooshBig': lambda: whoosh(.8, 250, 5000, True),
     'pop': pop, 'popLow': lambda: pop(560, .14), 'popHi': lambda: pop(1250), 'click': click, 'tick': tick,
     'key': key, 'notif': notif, 'chime': chime, 'thud': thud, 'sub': sub, 'riser': riser, 'glitch': glitch,
     'downtone': downtone, 'shutter': shutter, 'suspense': suspense, 'impact': impact, 'swipe': swipe,
     'swipeDown': lambda: swipe(.22, False), 'sent': sent, 'ding': ding, 'bubble': bubble, 'revcym': revcym,
     'scratch': scratch, 'blip': lambda: blip(1320)}
for c in CUES['cues']:
    t, name, gain = c[0], c[1], c[2]; pan = c[3] if len(c) > 3 else 0.0
    arg = c[4] if len(c) > 4 else None
    if name == 'blipf': sig = blip(arg)
    elif name == 'popf': sig = pop(arg)
    elif name == 'suspenseD': sig = suspense(arg)
    elif name == 'riserD': sig = riser(arg)
    else: sig = G[name]()
    # efeitos que terminam no tempo (suspense/riser/revcym): cue marca o FIM
    if name in ('suspense', 'suspenseD', 'riser', 'riserD', 'revcym'): t = t - len(sig) / SR
    place(sig, max(0, t), gain, pan)

ir_n = int(SR * 1.0); ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-np.arange(ir_n) / SR / .22)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(out[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = out + .14 * wet
mix = mix[:int(SR * DUR)]
mix /= max(1e-9, np.abs(mix).max()); mix *= 10 ** (-6 / 20)
w = wave.open(sys.argv[2], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('sfx ok', len(CUES['cues']), 'cues')
