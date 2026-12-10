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
for i in range(1, 14):
    n = f'{i:02d}'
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
    # padding + merge
    pr = []
    for a, b in regs:
        a, b = max(0, a - PAD_IN), min(D, b + PAD_OUT)
        if pr and a - pr[-1][1] < 0.12: pr[-1][1] = b
        else: pr.append([a, b])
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
