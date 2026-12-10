"""Junta timeline + rosto por segmento em comp/data.js para o compositor."""
import json, statistics as st, sys
S = sys.argv[1]
tl = json.load(open('timeline.json'))
raw = json.load(open(f'{S}/faces_raw.json'))
for s in tl['segments']:
    a = round(s['out_in'] * 30); b = a + round(s['dur'] * 30)
    seated = s['clip'] not in ('01', '13')
    pts = [x for x in raw if a <= x[0] < b and x[1] is not None and (not seated or x[2] > 900)]
    if not pts:  # vizinho do mesmo clipe
        pts = [x for x in raw if x[1] is not None and (not seated or x[2] > 900)
               and any(abs(x[0] - round(o['out_in'] * 30)) < 400 for o in tl['segments'] if o['clip'] == s['clip'])]
    s['cx'] = round(st.median(p[1] for p in pts)); s['cy'] = round(st.median(p[2] for p in pts))
    s['fw'] = round(st.median(p[3] for p in pts))
open('comp/data.js', 'w').write('window.TL=' + json.dumps(tl, ensure_ascii=False) + ';')
for s in tl['segments']: print(s['clip'], s['out_in'], s['cx'], s['cy'], s['fw'])
