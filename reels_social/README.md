# Reels — "O que um social media faz?" (edição completa)

Gravação original: 21 clipes do WhatsApp (~7 min, 480×848). Edição final: **3 min 34 s**, 1080×1920, 30 fps,
**só voz + efeitos sonoros (sem música)**: a música entra depois, pelo próprio Instagram.

## Identidade visual
- Cores: **roxo** (#7B61FF, #5B2EE0, #B9A6FF), **branco** e **preto** (#0A0910). Nenhuma outra cor de marca.
- Fontes: *Bricolage Grotesque* (títulos e legendas) + *Instrument Serif* itálica (destaques).
- Assinatura recorrente: pílula roxa nas palavras-chave, ✦, cards de vidro escuro, monograma "R" na trilha de etapas.

## Pipeline
1. `plan.json`: ordem dos clipes, tomadas descartadas (05, 13, 15, 20) e cortes manuais de repetições.
2. `edl.py`: corta silêncios, aplica os cortes manuais e **aperta pausas internas** (≥0,4 s → ~0,16 s).
3. `build_base.py`: vídeo 1080×1920 (denoise, upscale lanczos, correção de cor/luz) + voz tratada
   (passa-alta, redução de ruído, EQ de presença, de-esser, compressão, −14 LUFS).
4. `prep_data.py`: rosto por segmento + palavras com tempo exato (transcrição da voz já editada).
5. `comp/` (compositor HTML determinístico): `main.js` (câmera, PIP, legendas), `scenes.js` (roteiro visual
   ancorado em palavras da fala via `at('palavra')`), `loop.js` (render por frame).
6. `export.js` exporta `audio/cues.json` (cada efeito sonoro ligado a uma animação) → `audio/sfx.py` sintetiza →
   `audio/mix.sh` mistura voz + efeitos (ducking suave, −14 LUFS, pico −1,5 dBTP).
7. `render.js video A B OUT` (4 processos em paralelo) → ffmpeg.

## Estrutura do vídeo
Gancho (SOCIAL MEDIA atrás da pessoa, "faz?" com suspense + impacto) → crachá da profissão → notificações do
dia a dia → diagrama comunicação/marcas/empresas/pessoas → "muito mais do que postar" → perfil organizado que
vira para mostrar os bastidores → trilha de etapas 01 Planejamento (calendário) · 02 Criação (kit, flash de
foto, legenda digitando) · 03 Estratégia (4 propostas de post, criatividade × ESTRATÉGIA, semana sem objetivo)
· 04 Resultados (painel de métricas) → tipografia "o trabalho envolve…" → presença digital → ideias → conteúdos
→ comunicação → conexões → lente sobre o perfil → apresentação da marca → comentário "Eu quero" + direct → fim.

## Capa
`capa/capa_reels_1080x1920.png` (foto enviada, recortada, fundo de marca) e `capa/previa_grid_3x4.jpg`
(como aparece no grid do perfil).
