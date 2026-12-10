#!/bin/bash
# Uso: mix.sh VOICE SFX MUSIC|none OUT.wav
set -e
V=$1; X=$2; M=$3; OUT=$4; T=$(mktemp -d)
SFXCHAIN="acompressor=threshold=-24dB:ratio=3:attack=2:release=80:makeup=1,volume=4dB"
if [ "$M" = "none" ]; then
  FC="[0:a]aformat=channel_layouts=stereo,apad=whole_dur=128.6[v];[1:a]$SFXCHAIN[s];[v][s]amix=inputs=2:normalize=0:duration=first,atrim=0:128.6[o]"
  IN="-i $V -i $X"
else
  FC="[0:a]aformat=channel_layouts=stereo,apad=whole_dur=128.6,asplit=2[v][vk];[2:a]volume=-6dB[m];[m][vk]sidechaincompress=threshold=0.012:ratio=4:attack=25:release=450:knee=4[md];[1:a]$SFXCHAIN[s];[v][md][s]amix=inputs=3:normalize=0:duration=first,atrim=0:128.6[o]"
  IN="-i $V -i $X -i $M"
fi
ffmpeg -v error -y $IN -filter_complex "$FC" -map "[o]" -ar 48000 $T/pre.wav
R=$(ffmpeg -hide_banner -i $T/pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
g(){ echo "$R" | python3 -c "import json,sys;print(json.load(sys.stdin)['$1'])"; }
ffmpeg -v error -y -i $T/pre.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(g input_i):measured_TP=$(g input_tp):measured_LRA=$(g input_lra):measured_thresh=$(g input_thresh):offset=$(g target_offset):linear=true,aresample=48000" $OUT
rm -rf $T
