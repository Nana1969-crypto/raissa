#!/bin/bash
# Uso: mix.sh VOZ.wav SFX.wav SAIDA.wav  — só voz + efeitos (sem música), -14 LUFS
set -e
V=$1; X=$2; OUT=$3; T=$(mktemp -d)
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $V)
SFXCHAIN="acompressor=threshold=-24dB:ratio=3:attack=2:release=80:makeup=1,volume=2.5dB"
# a voz "abaixa" levemente os efeitos quando fala (ducking suave), para nunca competir
FC="[0:a]aformat=channel_layouts=stereo,apad=whole_dur=$D,asplit=2[v][vk];[1:a]$SFXCHAIN[s0];[s0][vk]sidechaincompress=threshold=0.03:ratio=2.5:attack=10:release=250[s];[v][s]amix=inputs=2:normalize=0:duration=first,atrim=0:$D[o]"
ffmpeg -v error -y -i $V -i $X -filter_complex "$FC" -map "[o]" -ar 48000 $T/pre.wav
R=$(ffmpeg -hide_banner -i $T/pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i $T/pre.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" $OUT
rm -rf $T
