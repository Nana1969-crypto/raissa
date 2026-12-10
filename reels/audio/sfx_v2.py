"""Efeitos sonoros v2 sintetizados e sincronizados com as animações do compositor."""
import numpy as np, sys
from scipy.signal import butter, sosfilt, fftconvolve
import wave
SR = 48000; DUR = 128.6
rng = np.random.default_rng(3)
N = int(SR * DUR)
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

# ===================== cues (tempos do compositor) =====================
# abertura
place(sub(1.2, 110, 36), 0.0, .5); place(chime(1760, 1.8), 0.02, .09)
# v3 — gancho "NÃO POSTE NADA antes de ver isso": impacto + pop + traço
place(thud(), 0.0, .42); place(pop(620, .14), 0.06, .26); place(pop(990), 0.14, .2)
place(whoosh(.4, 1200, 8000), 0.30, .07); place(tick(2600), 0.32, .10)
place(sub(.9, 120, 36), 2.05, .55); place(whoosh(.5, 400, 7000), 1.80, .16); place(chime(1318.5), 2.15, .14)   # "zero" gigante + tremor
place(whoosh(.45, 500, 6000), 2.98, .10)
# transições de etapa (no tempo forte da música)
for tc in [9.40, 33.17, 55.83, 79.37]:
    place(whoosh(.75, 250, 5000, True), tc - .40, .30); place(sub(.9), tc - .02, .40)
# entradas de cards
for t in [3.1, 7.05, 13.33, 17.87, 29.4, 60.5, 71.7, 86.13, 94.8, 98.95, 104.93, 113.6]:
    place(whoosh(.45, 500, 6000), t - .12, .11)
place(whoosh(.6, 300, 4500, True), 36.05, .20); place(whoosh(.55, 300, 3000), 117.6, .16)
# digitação no "Nova publicação"
for i in range(len('Sobre o que eu posto hoje?')):
    place(key(), 13.45 + .3 + i / 19 + rng.uniform(-.006, .006), rng.uniform(.16, .24), pan=rng.uniform(-.25, .25))
# pops de texto/cards
pops = [(3.35, 880), (3.47, 988), (3.59, 1108), (4.55, 760),
        (7.25, 660), (7.45, 740), (7.65, 830), (7.85, 990), (21.33, 1180),
        (37.4, 1046), (39.1, 1046), (40.0, 1046), (42.8, 1046), (52.7, 990), (54.15, 1108),
        (63.2, 660), (64.25, 740), (66.3, 830), (68.4, 990), (87.43, 990), (92.0, 760),
        (98.95, 660), (99.81, 740), (101.1, 830), (101.55, 1046), (105.0, 520), (106.6, 990)]
for k, (t, f) in enumerate(pops): place(pop(f), t, .28, pan=((k % 3) - 1) * .25)
# cliques em elementos de interface
for t in [18.79, 20.36, 23.40]: place(click(2400), t, .30); place(chime(2093, .5), t + .02, .05)   # checks
place(click(1800), 37.23, .32)                                                           # foto de perfil
for i in range(5): place(click(1900 + i * 120), 38.93 + i * .13, .26, pan=-.4 + i * .2)     # destaques
for i in range(9): place(tick(2500), 42.69 + i * .07, .2, pan=-.3 + (i % 3) * .3)          # feed
for i in range(8): place(click(2100 + i * 60), 72.0 + i * .2, .22, pan=-.5 + (i % 7) / 6)  # calendário
for i in range(8): place(tick(3500), 73.92 + i * .08, .14)
for t in [114.83, 115.59, 116.85]: place(click(2000), t, .32)                              # botões CTA
for t in [118.41, 119.09, 121.9]: place(click(2300), t, .28)                               # enviar para
# teclado da bio
tt = 40.1
while tt < 41.8: place(key(), tt, rng.uniform(.12, .2), pan=rng.uniform(-.2, .2)); tt += rng.uniform(.04, .075)
# notificações
for t in [54.55, 102.45, 103.2, 103.95, 122.05]: place(notif(), t + .05, .22)
# selo + timer
place(thud(), 47.92, .35); place(chime(1567.98, 1.2), 47.95, .10)
for t in [51.7, 52.7, 53.7]: place(tick(1800), t, .35); place(blip(1975, .06), t, .10)
# palavras-chave de cada etapa (título acende)
for t in [11.54, 58.08, 84.07]: place(chime(1760, .9), t, .08)
# impactos
place(thud(), 30.17, .25)                                   # ≠
place(thud(), 76.84, .45); place(scratch(), 77.9, .22)        # carimbo "postar por postar"
place(sub(.6), 109.59, .32)                                   # "lugar nenhum"
# gráfico: blips subindo, depois glitch + descida no "abandonar"
for i in range(7): place(blip(660 * 2 ** (i / 7)), 86.6 + i * (2.0 / 6), .12)
place(glitch(), 89.44, .22); place(downtone(), 89.5, .2)
for i in range(7): place(blip(990 * 2 ** (-i / 6), .04), 89.44 + i * (2.2 / 7), .06)
# presença digital
place(chime(1318.5, 2.0), 97.05, .14); place(sub(.7), 97.11, .22)
# CTA
place(pop(520, .16), 114.83, .3); place(chime(1760, .8), 114.85, .09); place(whoosh(.4, 800, 7000), 116.8, .16)
# encerramento
place(riser(1.4), 123.8, .16); place(sub(1.4, 100, 34), 125.15, .42); place(chime(1046.5, 3.0), 125.2, .13); place(chime(2093, 2.0), 126.25, .09)

# reverb curto para "colar" os efeitos
ir_n = int(SR * 1.2); ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-np.arange(ir_n) / SR / .28)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
wet = np.stack([fftconvolve(out[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = out + .18 * wet
mix /= max(1e-9, np.abs(mix).max()); mix *= 10 ** (-6 / 20)  # pico -6 dBFS (nível final no mix)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('sfx ok')
