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
