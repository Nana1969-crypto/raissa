"""Trilha original lo-fi/chill (96 BPM) composta por síntese, com arranjo
acompanhando a estrutura do vídeo."""
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR = 48000; DUR = 128.6; N = int(SR * DUR)
BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
rng = np.random.default_rng(11)
mf = lambda m: 440 * 2 ** ((m - 69) / 12)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'lowpass', fs=SR, output='sos'), x, axis=0)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'highpass', fs=SR, output='sos'), x, axis=0)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'bandpass', fs=SR, output='sos'), x, axis=0)
tr = {k: np.zeros((N, 2)) for k in ['keys', 'pad', 'bass', 'kick', 'snare', 'hat', 'vinyl', 'arp']}
def add(track, sig, t, gain=1, pan=0):
    i = int(t * SR)
    if i >= N: return
    if sig.ndim == 1:
        l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
        sig = np.stack([sig * l, sig * r], 1)
    j = min(N, i + len(sig)); tr[track][i:j] += sig[:j - i] * gain

CHORDS = [  # Fmaj9, Em11, Dm9, Cmaj9
    ([53, 57, 60, 64, 67], 41), ([52, 55, 59, 62, 69], 40), ([50, 53, 57, 60, 64], 38), ([48, 52, 55, 59, 62], 36)]

def rhodes(f, d, vel=1):
    n = int(SR * d); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t / 1.8) + .28 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / .5)
         + .06 * np.sin(2 * np.pi * 7.1 * f * t) * np.exp(-t / .04))
    y *= (1 + .12 * np.sin(2 * np.pi * 4.6 * t)) * np.minimum(1, t / .004)
    rel = np.ones(n); r = int(SR * .25); rel[-r:] = np.linspace(1, 0, r)
    return y * rel * vel
def padnote(f, d):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-.004, .004):
        for k in range(1, 7): y += np.sin(2 * np.pi * f * (1 + det) * k * t + k) / k ** 1.3
    a = np.minimum(1, t / .9) * np.minimum(1, (d - t) / .9).clip(0, 1)
    return y * a
def bassnote(f, d):
    n = int(SR * d); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * f * t) + .22 * np.sin(2 * np.pi * 2 * f * t) + .06 * np.sin(2 * np.pi * 3 * f * t)
    return np.tanh(1.4 * y) * np.minimum(1, t / .006) * np.exp(-t / 1.2) * np.minimum(1, (d - t) / .05).clip(0, 1)
def kick():
    n = int(SR * .45); t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t * 28); y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .16)
    return np.tanh(2 * y) + .15 * hp(rng.normal(0, 1, n), 3000) * np.exp(-t / .004)
def snare():
    n = int(SR * .4); t = np.arange(n) / SR
    nz = bp(rng.normal(0, 1, n), 900, 6000) * np.exp(-t / .11)
    return .8 * nz + .45 * np.sin(2 * np.pi * 185 * t) * np.exp(-t / .05)
def hat(op=False):
    n = int(SR * (.25 if op else .07)); t = np.arange(n) / SR
    return hp(rng.normal(0, 1, n), 7000) * np.exp(-t / (.07 if op else .018))

# seções: (início, fim) com bateria
GROOVE = [(9.375, 93.6), (98.95, 124.6)]
in_groove = lambda t: any(a <= t < b for a, b in GROOVE)
nbars = int(DUR / BAR) + 1
for b in range(nbars):
    t0 = b * BAR; ch, root = CHORDS[b % 4]
    if t0 > 126.0: break
    last = t0 + BAR > 124.6
    # pad
    add('pad', sum(padnote(mf(m + 12), BAR + .6) for m in ch[1:4]), t0, .05)
    # piano elétrico: ataque no 1 e no "e" do 3
    dur = (DUR - t0) if last else BAR
    for k, m in enumerate(ch):
        add('keys', rhodes(mf(m), min(dur, 4.0), .9), t0 + k * .012, .16, pan=-.3 + k * .15)
    if not last:
        for k, m in enumerate(ch[2:]):
            add('keys', rhodes(mf(m), BAR * .4, .55), t0 + 2.5 * BEAT + k * .01, .14, pan=.1 * k)
    # baixo (só com groove)
    if in_groove(t0 + .01) or in_groove(t0 + 2 * BEAT):
        add('bass', bassnote(mf(root), 1.4 * BEAT), t0, .5)
        add('bass', bassnote(mf(root), .8 * BEAT), t0 + 2.5 * BEAT, .38)
        add('bass', bassnote(mf(root + 7), .5 * BEAT), t0 + 3.5 * BEAT, .25)
    # bateria
    for s in range(8):  # colcheias com swing
        tb = t0 + s * BEAT / 2 + (BEAT * .08 if s % 2 else 0)
        if tb >= DUR: break
        g = in_groove(tb)
        if s in (0, 5) and g: add('kick', kick(), tb, .55)
        if s in (2, 6) and g: add('snare', snare(), tb, .30, pan=.05)
        if g or tb < 9.375:
            add('hat', hat(s == 7 and b % 2), tb, (.10 if s % 2 else .16) * (1 if g else .6), pan=.35)
# arpejo suave no "o segredo" (respiro sem bateria) e no final
for (a, bnd) in [(93.6, 98.9), (124.6, 128.6)]:
    tt = a; k = 0
    while tt < bnd - .2:
        b = int(tt / BAR); ch, _ = CHORDS[b % 4]
        add('arp', rhodes(mf(ch[[0, 2, 4, 3][k % 4]] + 12), .9, .6), tt, .10, pan=[-.4, .4][k % 2])
        tt += BEAT / 2; k += 1
# acorde final (Fmaj9) segurando na logo
for k, m in enumerate(CHORDS[0][0]): add('keys', rhodes(mf(m), 3.8, 1.0), 124.7 + k * .03, .18, pan=-.3 + k * .15)
add('pad', sum(padnote(mf(m + 12), 4.0) for m in CHORDS[0][0][1:4]), 124.6, .06)
add('bass', bassnote(mf(41), 3.5), 124.7, .4)
# vinil
crk = np.zeros(N); idx = rng.integers(0, N, 1800); crk[idx] = rng.normal(0, 1, 1800)
add('vinyl', hp(crk, 2000) * .35 + lp(rng.normal(0, 1, N), 6000) * .006, 0, 1)

# mix por faixa
k = lp(tr['keys'], 5200); p = lp(tr['pad'], 2200); bass = lp(tr['bass'], 600)
dr = lp(tr['kick'] + tr['snare'] + tr['hat'], 7500); arp = lp(tr['arp'], 4500)
mix = k + p + bass + dr + arp + tr['vinyl'] * .5
# reverb
ir_n = int(SR * 2.2); ir = rng.normal(0, 1, (ir_n, 2)) * np.exp(-np.arange(ir_n) / SR / .55)[:, None]; ir = lp(ir, 5000); ir /= np.sqrt((ir ** 2).sum(0))
send = k + p * 1.2 + arp + tr['snare'] * .6
wet = np.stack([fftconvolve(send[:, c], ir[:, c])[:N] for c in range(2)], 1)
mix = mix + .28 * wet
# fade in curto e fade out final
t = np.arange(N) / SR
mix *= np.minimum(1, t / .4)[:, None] * np.clip((DUR - t) / 2.2, 0, 1)[:, None] ** 1.5
mix = np.tanh(mix * 1.2) / 1.2
mix /= np.abs(mix).max(); mix *= 10 ** (-3 / 20)
w = wave.open(sys.argv[1], 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((mix * 32767).astype('<i2').tobytes()); w.close(); print('music ok')
