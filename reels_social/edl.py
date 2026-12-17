"""Gera a lista de cortes (EDL) a partir da detecção de silêncio + transcrição,
e remapeia as palavras para a timeline final."""
import json, subprocess, re, sys, os
S = sys.argv[1]           # scratchpad com raw/, wav/, tx/
FPS = 30
PAD_IN, PAD_OUT = 0.12, 0.16
CLIP_GAP_EXTRA = 0.05     # respiro um pouco maior entre clipes

def silences(wav):
    out = subprocess.run(['ffmpeg','-hide_banner','-i',wav,'-af','silencedetect=noise=-38dB:d=0.25','-f','null','-'],
                         capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', out)]
    en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', out)]
    return list(zip(st, en + [None]*(len(st)-len(en))))

def dur(f):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))

segments, words_out = [], []
t_out = 0.0
PLAN = json.load(open("plan.json"))
CUTS = PLAN["cuts"]
for n in PLAN["order"]:
    D = dur(f'{S}/raw/{n}.mp4')
    sil = [(a, b if b is not None else D) for a, b in silences(f'{S}/wav/{n}.wav')]
    # regiões de fala = complemento dos silêncios
    regs, cur = [], 0.0
    for a, b in sil:
        if a > cur: regs.append([cur, a])
        cur = b
    if cur < D: regs.append([cur, D])
    words = [w for s in json.load(open(f'{S}/tx/{n}.json')) for w in s['words']]
    def has_word(r):
        for w in words:
            mid = (w['s'] + w['e']) / 2
            ov = min(r[1], w['e']) - max(r[0], w['s'])
            if r[0] <= mid <= r[1] or ov > 0.3: return True
        return False
    regs = [r for r in regs if has_word(r)]
    # remoções manuais (repetições, frases recomeçadas): subtrai intervalos [a,b] do clipe
    for c in [c for c in CUTS if c[0] == n]:
        out = []
        for a, b in regs:
            if c[2] <= a or c[1] >= b: out.append([a, b]); continue
            if c[1] > a: out.append([a, c[1]])
            if c[2] < b: out.append([c[2], b])
        regs = [r for r in out if r[1] - r[0] > .08]
    # palavras dentro dos cortes manuais não entram na timeline
    words = [w for w in words if not any(c[0] == n and c[1] <= (w['s'] + w['e']) / 2 <= c[2] for c in CUTS)]
    # padding + merge
    pr = []
    for a, b in regs:
        a, b = max(0, a - PAD_IN), min(D, b + PAD_OUT)
        if pr and a - pr[-1][1] < 0.12: pr[-1][1] = b
        else: pr.append([a, b])
    for c in [c for c in CUTS if c[0] == n]:   # cortes manuais são exatos (sem padding)
        out = []
        for a, b in pr:
            if c[2] <= a or c[1] >= b: out.append([a, b]); continue
            if c[1] > a: out.append([a, c[1]])
            if c[2] < b: out.append([c[2], b])
        pr = [r for r in out if r[1] - r[0] > .08]
    # aperta pausas internas (respiros longos): energia < p90-24 dB por >= .40 s -> deixa ~.16 s
    import wave as _wv, numpy as _np
    _wf = _wv.open(f'{S}/wav/{n}.wav'); _a = _np.frombuffer(_wf.readframes(_wf.getnframes()), dtype=_np.int16).astype(_np.float32) / 32768
    _h = 320; _m = len(_a) // _h; _r = 20 * _np.log10(_np.sqrt((_a[:_m * _h].reshape(_m, _h) ** 2).mean(1)) + 1e-6)
    _thr = _np.percentile(_r, 90) - 24
    tight = []
    for a, b in pr:
        ia, ib = int(a * 50), int(b * 50); low = _r[ia:ib] < _thr; cur = a; k = 0
        while k < len(low):
            if low[k]:
                j = k
                while j < len(low) and low[j]: j += 1
                if (j - k) / 50 >= .40 and k > 0 and j < len(low):
                    tight.append([cur, a + k / 50 + .08]); cur = a + j / 50 - .08
                k = j
            else: k += 1
        tight.append([cur, b])
    pr = tight
    for k, (a, b) in enumerate(pr):
        if k == len(pr) - 1: b = min(D, b + CLIP_GAP_EXTRA)
        a = round(a * FPS) / FPS
        d = max(1, round((b - a) * FPS)) / FPS
        segments.append({'clip': n, 'src_in': a, 'dur': d, 'out_in': t_out})
        t_out += d
    # remapeia palavras
    for w in words:
        best = None
        for sg in [s for s in segments if s['clip'] == n]:
            a, b = sg['src_in'], sg['src_in'] + sg['dur']
            ov = min(b, w['e']) - max(a, w['s'])
            if best is None or ov > best[0]: best = (ov, sg)
        sg = best[1]
        a = sg['src_in']
        s = max(w['s'], a) - a + sg['out_in']
        e = min(w['e'], a + sg['dur']) - a + sg['out_in']
        words_out.append({'w': w['w'].strip(), 's': round(s, 3), 'e': round(max(e, s + 0.08), 3), 'clip': n})

# corrige inícios inflados: palavra não começa antes do fim da anterior
for k in range(1, len(words_out)):
    if words_out[k]['s'] < words_out[k-1]['e'] - 0.02:
        words_out[k]['s'] = words_out[k-1]['e']
json.dump({'fps': FPS, 'duration': round(t_out, 3), 'segments': segments, 'words': words_out},
          open('timeline.json', 'w'), ensure_ascii=False, indent=1)
print(f'{len(segments)} segmentos, duração {t_out:.2f}s')
for s in segments: print(s['clip'], f"{s['src_in']:.2f}+{s['dur']:.2f} -> {s['out_in']:.2f}")
