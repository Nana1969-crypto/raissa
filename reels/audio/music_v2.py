"""Trilha original v2 — chill house elegante (~111 BPM) com mapa de tempo:
cada transição do vídeo cai exatamente no 1º tempo de um compasso."""
import numpy as np, sys, json, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 128.6; N = int(SR * DUR)
rng = np.random.default_rng(21)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=0)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'bandpass', fs=SR, output='sos'), x, axis=0)

# ---- mapa de tempo -------------------------------------------------------
BOUND = [0, 9.40, 33.17, 55.83, 79.37, 93.47, 98.95, 110.9, 124.9]
STYLE = ['intro', 'A', 'A2', 'A3', 'A4', 'break', 'drop', 'cta']
B0 = 0.5357
beats = []  # (t, beat_in_bar, section, beat_len)
for i, st in enumerate(STYLE):
    a, b = BOUND[i], BOUND[i + 1]; nb = round((b - a) / B0); bl = (b - a) / nb
    for k in range(nb): beats.append((a + k * bl, k % 4, st, bl, k, nb))
json.dump([{'t': round(t, 4), 'bib': bib, 'sec': s} for t, bib, s, *_ in beats], open(sys.argv[2], 'w'))

tr = {k: np.zeros((N, 2)) for k in ['kick', 'clap', 'hat', 'shk', 'bass', 'chord', 'pad', 'arp', 'fx']}
def add(track, sig, t, gain=1, pan=0):
    i = int(round(t * SR))
    if i >= N or i < 0: return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
        sig = np.stack([sig * l, sig * r], 1)
    j = min(N, i + len(sig)); tr[track][i:j] += sig[:j - i] * gain

# ---- instrumentos --------------------------------------------------------
def kick():
    n = int(SR * .38); t = np.arange(n) / SR
    f = 50 + 120 * np.exp(-t * 35); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .14)
    return np.tanh(1.8 * y) + .12 * hp(rng.normal(0, 1, n), 4000) * np.exp(-t / .003)
def clap():
    n = int(SR * .35); t = np.arange(n) / SR; y = np.zeros(n)
    for d in (0, .009, .018): y += (t >= d) * np.exp(-np.maximum(0, t - d) / (.012 if d < .018 else .11))
    return bp(rng.normal(0, 1, n), 900, 3800) * y
def hat(d=.05): n = int(SR * .2); t = np.arange(n) / SR; return hp(rng.normal(0, 1, n), 8000) * np.exp(-t / d)
def shaker(): n = int(SR * .06); t = np.arange(n) / SR; return bp(rng.normal(0, 1, n), 5000, 11000) * np.sin(np.pi * np.minimum(1, t / .05)) * np.exp(-t / .02)
def crash(d=1.6):
    n = int(SR * d); t = np.arange(n) / SR
    y = hp(rng.normal(0, 1, n), 4500) * np.exp(-t / .55)
    for f in (3150, 4410, 5870, 7020): y += .08 * np.sin(2 * np.pi * f * t + f) * np.exp(-t / .4)
    return y
def pluck(f, d, bright=1.0):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for k in range(1, 14):
        if f * k > 16000: break
        y += np.sin(2 * np.pi * f * k * t + k * .7) / k * np.exp(-t * (3 + k * 1.6 / bright))
    y += .5 * np.sin(2 * np.pi * f * 1.003 * t) * np.exp(-t * 2.5)
    rel = np.ones(n); r = min(n, int(SR * .05)); rel[-r:] = np.linspace(1, 0, r)
    return y * rel * np.minimum(1, t / .002)
def padnote(f, d):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-.005, 0, .005):
        for k in range(1, 8): y += np.sin(2 * np.pi * f * (1 + det) * k * t + k * 1.3 + det * 900) / k ** 1.5
    return y * np.minimum(1, t / .8) * np.clip((d - t) / .8, 0, 1)
def sub(f, d):
    n = int(SR * d); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + .35 * np.sin(2 * np.pi * 2 * f * t)
    return np.tanh(1.3 * y) * np.minimum(1, t / .004) * np.clip((d - t) / .02, 0, 1)
def riser(d):
    n = int(SR * d); u = np.linspace(0, 1, n); x = rng.normal(0, 1, n); y = np.zeros(n); B = 1024
    for k in range(0, n, B):
        fc = 300 * 25 ** u[k]; y[k:k + B] = bp(x[k:k + B], fc * .6, min(20000, fc * 1.5))
    return y / (np.abs(y).max() + 1e-9) * u ** 2.5

CH = [([53, 57, 60, 64, 67], 41), ([55, 59, 62, 64, 67], 43), ([52, 55, 59, 62, 67], 40), ([57, 60, 64, 67, 71], 45)]  # Fmaj9 G6 Em7 Am9
bar_no = 0; kicks = []
for idx, (t, bib, st, bl, k, nb) in enumerate(beats):
    if bib == 0: bar_no += 1
    ch, root = CH[(bar_no - 1) % 4]
    last_bar = k >= nb - 4; last_beat = k == nb - 1
    drums = st in ('A', 'A2', 'A3', 'A4', 'drop', 'cta')
    # bateria
    if drums and not (last_beat and st != 'cta'):
        add('kick', kick(), t, .9); kicks.append(t)
    if drums and bib in (1, 3) and not last_beat: add('clap', clap(), t, .42)
    if drums: add('hat', hat(), t + bl / 2, .16, .3)
    if drums or (st == 'intro' and t > 4.6):
        for s in range(4): add('shk', shaker(), t + s * bl / 4 + (bl * .03 if s % 2 else 0), (.06 if s % 2 else .1), -.3)
    # virada: claps em semicolcheias no último tempo antes da transição
    if last_beat and st in ('intro', 'A', 'A2', 'A3', 'A4', 'break'):
        for s in range(4): add('clap', clap(), t + s * bl / 4, .12 + .08 * s)
    # baixo off-beat (bombeando)
    if drums: add('bass', sub(mf(root), bl * .38), t + bl / 2, .55)
    # acordes (pluck): 1º tempo + contratempos do 3 e do 4
    if bib == 0:
        bright = .45 if st in ('intro', 'break') else 1.0
        for j, m in enumerate(ch): add('chord', pluck(mf(m), bl * 1.6, bright), t + j * .006, .07, -.35 + j * .17)
        if st not in ('break',):
            for off in (2.5, 3.5):
                for j, m in enumerate(ch[1:]): add('chord', pluck(mf(m), bl * .5, bright), t + off * bl + j * .005, .045, -.2 + j * .15)
        add('pad', sum(padnote(mf(m + 12), bl * 4.4) for m in ch[1:4]), t, .028 if drums else .05)
    # arpejo nas seções A2, A4 e drop
    if st in ('A2', 'A4', 'drop', 'break'):
        pat = [0, 2, 4, 3]
        for s in range(4):
            m = ch[pat[(k * 4 + s) % 4]] + 12
            add('arp', pluck(mf(m), bl * .4, .7), t + s * bl / 4, .035 if st != 'break' else .05, (-.45, .45)[s % 2])
    # risers + prato invertido antes das transições
    if k == nb - 8 and st in ('intro', 'A', 'A2', 'A3', 'A4', 'break', 'cta'):
        d = 8 * bl if st != 'break' else 8 * bl; add('fx', riser(d), t, .10 if st != 'break' else .16, 0)
    if k == 0 and st in ('A', 'A2', 'A3', 'A4', 'drop'):
        add('fx', crash(), t, .16)
        rc = crash(1.0)[::-1]; add('fx', rc, t - 1.0, .07)
# final: acorde segurando na logo
for j, m in enumerate(CH[0][0]): add('chord', pluck(mf(m), 3.6, .6), 124.9 + j * .02, .09, -.3 + j * .15)
add('pad', sum(padnote(mf(m + 12), 3.7) for m in CH[0][0][1:4]), 124.9, .07)
add('bass', sub(mf(41), 2.0) * np.exp(-np.arange(int(SR * 2.0)) / SR / .8), 124.9, .5)
add('fx', crash(2.5), 124.9, .12)

# ---- sidechain (pump) ----------------------------------------------------
pump = np.ones(N); kt = (np.array(kicks) * SR).astype(int)
env = 1 - .6 * np.exp(-np.arange(int(SR * .3)) / SR / .085)
for i in kt:
    j = min(N, i + len(env)); pump[i:j] = np.minimum(pump[i:j], env[:j - i])
t_ax = np.arange(N) / SR
# filtro de abertura da intro e do break
def sweep(x, a, b, f0, f1):
    y = x.copy(); i0, i1 = int(a * SR), int(b * SR); B = 2048
    for k in range(i0, i1, B):
        u = (k - i0) / (i1 - i0); fc = f0 * (f1 / f0) ** u
        y[k:k + B] = lp(x[k:k + B], fc)
    return y
mel = (tr['chord'] + tr['pad'] + tr['arp'])
mel = sweep(mel, 0, 9.40, 700, 9000); mel = sweep(mel, 93.47, 98.95, 900, 7000)
mix = (lp(tr['kick'], 3000) + tr['clap'] + tr['hat'] + tr['shk'] + lp(tr['bass'], 700) * pump[:, None] * 1.0
       + mel * pump[:, None] + tr['fx'])
# reverb
ir_n = int(SR * 2.0); ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-np.arange(ir_n) / SR / .5)[:, None]; ir = lp(ir, 6000); ir /= np.sqrt((ir ** 2).sum(0))
send = tr['clap'] * .8 + mel * .9 + tr['fx'] * .5
mix += .22 * np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
# EQ: abre espaço para a voz (corte em 1.2–4 kHz) e tira lama em 250 Hz
def peak(x, f0, gdb, q):
    A = 10 ** (gdb / 40); w = 2 * np.pi * f0 / SR; al = np.sin(w) / (2 * q)
    b = [1 + al * A, -2 * np.cos(w), 1 - al * A]; a = [1 + al / A, -2 * np.cos(w), 1 - al / A]
    from scipy.signal import lfilter
    return lfilter(np.array(b) / a[0], np.array(a) / a[0], x, axis=0)
mix = peak(mix, 2400, -4.5, .7); mix = peak(mix, 250, -2, 1)
mix *= np.minimum(1, t_ax / .9)[:, None] * (np.clip((DUR - t_ax) / 2.4, 0, 1) ** 1.6)[:, None]
mix = np.tanh(mix * 1.1) / 1.1; mix /= np.abs(mix).max(); mix *= 10 ** (-3 / 20)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close()
print('music v2 ok', len(beats), 'beats')
