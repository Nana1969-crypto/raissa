# Reels — "Se eu fosse começar um Instagram do zero, faria isso!"

Pipeline de edição usado para gerar `saida/reels_instagram_do_zero.mp4` (1080×1920, 30 fps, só voz — sem música).

1. `edl.py` — corta silêncios/respirações a partir da detecção de silêncio + transcrição (Whisper) e gera `timeline.json`.
2. `build_base.py` — monta o vídeo cortado com upscale, nitidez e correção de cor, e trata a voz (redução de ruído, EQ de clareza, compressão, loudness −14 LUFS).
3. `prep_data.py` — junta a timeline com a posição do rosto em cada trecho (`comp/data.js`).
4. `comp/` — compositor HTML/JS determinístico (`renderFrame(f)`): câmera digital, legendas sincronizadas, títulos de etapas e motion graphics.
5. `render.js` — renderiza os frames com Playwright; depois `ffmpeg` junta frames + voz.

Paleta e tipografia derivadas da logo (`../midia/logos`): violeta/lavanda, Playfair Display + Inter Display.
