# Reels — "Se eu fosse começar um Instagram do zero, faria isso!"

Pipeline de edição usado para gerar `saida/reels_instagram_do_zero.mp4` (1080×1920, 30 fps, só voz — sem música).

1. `edl.py` — corta silêncios/respirações a partir da detecção de silêncio + transcrição (Whisper) e gera `timeline.json`.
2. `build_base.py` — monta o vídeo cortado com upscale, nitidez e correção de cor, e trata a voz (redução de ruído, EQ de clareza, compressão, loudness −14 LUFS).
3. `prep_data.py` — junta a timeline com a posição do rosto em cada trecho (`comp/data.js`).
4. `comp/` — compositor HTML/JS determinístico (`renderFrame(f)`): câmera digital, legendas sincronizadas, títulos de etapas e motion graphics.
5. `render.js` — renderiza os frames com Playwright; depois `ffmpeg` junta frames + voz.

Paleta e tipografia derivadas da logo (`../midia/logos`): violeta/lavanda, Playfair Display + Inter Display.

## v2 (`saida/reels_v2_*`)
- `audio/music_v2.py` — trilha original chill house (~111 BPM) com **mapa de tempo**: as transições 01–04, o break ("o segredo") e o drop ("Planejamento…") caem no 1º tempo do compasso; grade exportada em `comp/beats.json`.
- `audio/sfx_v2.py` — efeitos amarrados a ações visuais (teclado, notificações, cliques de interface, blips de dados, glitch, impactos).
- `audio/mix.sh` — ducking da música pela voz, corte de médios na trilha, loudness −14 LUFS.
- Compositor: texto gigante atrás da pessoa (recorte MODNet), pílulas nas palavras-chave, notificações, "Nova publicação" digitando, tremor de impacto, light leaks e pulso no tempo forte.

## v3 — gancho de abertura (0–2 s)
- Frame 0 já completo (funciona como "capa animada" no feed): **NÃO** gigante atrás da pessoa (máscara MODNet), **POSTE NADA / antes de ver isso**, etiqueta "4 passos antes do 1º post" e a fala em karaokê para quem assiste sem som.
- Câmera abre de 1.26× para 1.06× em 0,9 s; tremor curto no 1º frame; clarão estourado do início removido (luz agora passa na troca NÃO → *zero*).
- SFX: impacto no "NÃO", pops na etiqueta/destaque, traço no sublinhado, whoosh na saída.
- Saídas: `saida/reels_v3_COM_MUSICA_E_EFEITOS.mp4` e `saida/reels_v3_SEM_MUSICA_para_musica_do_Instagram.mp4`.
