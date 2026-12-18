# Reels — "O que um social media faz?" (edição completa)

**Versão 2 (atual):** vídeo em alta enviado pela Raíssa (export do Canva, 1080×1920, 3 min 54 s, arquivo único).
Edição final: **3 min 17 s**, 1080×1920, 30 fps, **só voz + efeitos sonoros (sem música)**: a música entra depois,
pelo próprio Instagram. Versão 1: 21 clipes do WhatsApp em 480×848 (plano em `plan_v4_clipes_antigos.json`).

## Imagens reais: perfil de exemplo
Pedido da v2: "imagens reais", vídeo "como se eu mesma tivesse feito", começando pela parte do perfil.
O fio condutor é uma **cafeteria fictícia, "Lumi Café" (@lumi.cafe)**: um perfil ilustrativo, sem pessoas posando,
com **fotos reais do Pexels** (licença Pexels: uso livre, inclusive comercial, sem atribuição obrigatória), obtidas do
conjunto público `RayyanAhmed9477/pexels-advertisement-photography` (Hugging Face). Ficam em `comp/assets/fotos/`.
As fotos com marcas de terceiros visíveis foram descartadas. O perfil tem o selo "perfil ilustrativo".
Onde aparecem: gravação de tela do perfil (rola, guias de "feed planejado", cada post vira e mostra o trabalho por
trás), calendário editorial com miniaturas, um post sendo criado (ideia → foto → arte → legenda → curtidas),
4 posts com propostas diferentes, painel de resultados do post e lente sobre o mesmo perfil no final.

## Identidade visual
- Cores: **roxo** (#7B61FF, #5B2EE0, #B9A6FF), **branco** e **preto** (#0A0910). Nenhuma outra cor de marca.
- Fontes: *Bricolage Grotesque* (títulos e legendas) + *Instrument Serif* itálica (destaques).
- Assinatura recorrente: pílula roxa nas palavras-chave, ✦, cards de vidro escuro, monograma "R" na trilha de etapas.

## Pipeline
1. `plan.json`: ordem dos clipes e cortes manuais de repetições (v2: frase recomeçada "outro, para apresentar
   um… para apresentar um produto" e uma hesitação "e…" + pausa longa).
2. `edl.py`: corta silêncios, aplica os cortes manuais e **aperta pausas internas** (≥0,4 s → ~0,16 s).
3. `build_base.py`: vídeo 1080×1920 (fonte em alta: só correção leve de cor/luz, sem upscale; clipes antigos:
   denoise + upscale lanczos) + voz tratada
   (passa-alta, redução de ruído, EQ de presença, de-esser, compressão, −14 LUFS).
4. `tools/face.py` (rosto) e `tools/matte.py` (recorte da pessoa, MODNet) rodam sobre os frames da base.
   `prep_data.py`: rosto por segmento + palavras com tempo exato (transcrição da voz já editada).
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
