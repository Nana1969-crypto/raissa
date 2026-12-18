"""Gera comp/data.js: segmentos (com rosto) + palavras com tempo exato.
As palavras vêm da transcrição da VOZ JÁ EDITADA (verify.json), que tem o tempo
correto de cada palavra na timeline final."""
import json, statistics as st, sys, re
S = sys.argv[1]
tl = json.load(open('timeline.json'))
raw = json.load(open(f'{S}/faces_raw.json'))
# rosto real: ignora o reflexo no espelho (lado esquerdo) e detecções pequenas
good = [x for x in raw if x[1] is not None and x[1] > 330 and x[3] > 170]
for s in tl['segments']:
    a = round(s['out_in'] * 30); b = a + round(s['dur'] * 30)
    pts = [x for x in good if a - 3 <= x[0] < b + 3]
    if not pts: pts = sorted(good, key=lambda x: abs(x[0] - (a + b) / 2))[:6]
    s['cx'] = round(st.median(p[1] for p in pts)); s['cy'] = round(st.median(p[2] for p in pts))
    s['fw'] = round(st.median(p[3] for p in pts))

# palavras da voz final
FIX = {'mídia': 'media', 'mídia?': 'media?', 'mídia,': 'media,', 'Mídia': 'Media'}
words = []
for seg in json.load(open(f'{S}/verify.json')):
    for w, a, b in seg['w']:
        w = w.strip()
        if not w: continue
        words.append({'w': w, 's': round(a, 3), 'e': round(b, 3)})
# trechos re-transcritos isoladamente (mais precisos)
import os
if os.path.exists(f'{S}/words_override.json'):
    for o in json.load(open(f'{S}/words_override.json')):
        words = [w for w in words if not (o['a'] <= w['s'] < o['b'])] + [{'w': x[0], 's': x[1], 'e': x[2]} for x in o['w']]
    words.sort(key=lambda w: w['s'])
for w in words:
    w['w'] = FIX.get(w['w'], w['w'])
# v2: "des…pertar" tem uma micro pausa no meio e o reconhecimento ouve "apertar" (a tomada antiga confirma "despertar");
# no início, "Você já ouviu falar" (transcrição do áudio original)
for i, w in enumerate(words):
    if w['w'].lower() == 'apertar': w['w'] = 'despertar'
    if w['w'] == 'viu' and i and words[i - 1]['w'] == 'já': w['w'] = 'ouviu'
# correções pontuais de reconhecimento
for i, w in enumerate(words):
    if w['w'] == 'Sua' and i + 1 < len(words) and words[i + 1]['w'].lower().startswith('criatividade'):
        words[i + 1]['s'] = w['s']; w['drop'] = True; words[i + 1]['w'] = 'Criatividade'
words = [w for w in words if not w.get('drop')]
for i in range(1, len(words) - 1):   # "Eu quero" é o texto a comentar
    if words[i - 1]['w'].lower().startswith('embaixo') and words[i]['w'] == 'Eu' and words[i + 1]['w'] == 'quero':
        words[i]['w'] = '“Eu'; words[i + 1]['w'] = 'quero”'
# maiúscula após ponto final, minúscula no meio de frase
for i in range(1, len(words)):
    prev = words[i - 1]['w']
    if re.search(r'[.!?]$', prev): words[i]['w'] = words[i]['w'][:1].upper() + words[i]['w'][1:]
    elif words[i]['w'][:1].isupper() and words[i]['w'] not in ('Instagram', 'Eu', '“Eu') and words[i]['w'][1:2].islower():
        words[i]['w'] = words[i]['w'][:1].lower() + words[i]['w'][1:]
# duração mínima e sem sobreposição
for i, w in enumerate(words):
    if w['e'] - w['s'] < .08: w['e'] = w['s'] + .08
    if i and w['s'] < words[i - 1]['e'] - .02: w['s'] = words[i - 1]['e']
tl['words'] = words
nf = round(tl['duration'] * 30)
open('comp/data.js', 'w').write('window.TL=' + json.dumps(tl, ensure_ascii=False) + f';window.NF_VIDEO={nf};')
print(len(tl['segments']), 'segmentos', len(words), 'palavras', nf, 'frames')
print(' '.join(w['w'] for w in words))
