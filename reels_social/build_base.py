"""Renderiza a base: vídeo cortado 1080x1920 (upscale+grade) e voz tratada."""
import json, subprocess, sys
S = sys.argv[1]
tl = json.load(open('timeline.json'))
segs = tl['segments']
clips = sorted({s['clip'] for s in segs})
inputs = []
for c in clips: inputs += ['-i', f'{S}/raw/{c}.mp4']
idx = {c: k for k, c in enumerate(clips)}
fc, vl, al = [], [], []
for k, s in enumerate(segs):
    i = idx[s['clip']]; a = s['src_in']; d = s['dur']
    fc.append(f"[{i}:v]trim=start={a:.4f}:duration={d:.4f},setpts=PTS-STARTPTS,fps=30,"
              f"trim=end_frame={round(d*30)},setpts=PTS-STARTPTS[v{k}]")
    fo = max(0, d - 0.012)
    fc.append(f"[{i}:a]atrim=start={a:.4f}:duration={d:.4f},asetpts=PTS-STARTPTS,"
              f"afade=t=in:d=0.012,afade=t=out:st={fo:.4f}:d=0.012[a{k}]")
    vl.append(f'[v{k}]'); al.append(f'[a{k}]')
n = len(segs)
fc.append(''.join(vl) + f'concat=n={n}:v=1:a=0,'
          'hqdn3d=1.4:1.4:4:4,scale=1088:1922:flags=lanczos,crop=1080:1920,'
          'unsharp=5:5:0.55:3:3:0.0,'
          'eq=brightness=0.035:contrast=1.08:saturation=1.04:gamma=1.06,curves=master=\'0/0.02 0.25/0.23 0.75/0.79 1/0.98\','
          "colorbalance=rs=-0.01:gs=-0.005:bs=0.02:rm=0.005:bm=0.01:rh=-0.015:bh=0.01,format=yuv420p[vout]")
fc.append(''.join(al) + f'concat=n={n}:v=0:a=1,'
          'highpass=f=75,afftdn=nr=10:nf=-42:tn=1,'
          'equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,equalizer=f=9000:t=q:w=1:g=1,'
          'deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,'
          'aresample=48000[aout]')
open(f'{S}/fc.txt', 'w').write(';\n'.join(fc))
cmd = ['ffmpeg', '-v', 'error', '-y', *inputs, '-filter_complex_script', f'{S}/fc.txt',
       '-map', '[vout]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', '-an', f'{S}/base_video.mp4',
       '-map', '[aout]', '-c:a', 'pcm_s16le', f'{S}/voice_pre.wav']
subprocess.run(cmd, check=True)
# loudnorm 2 passadas (Instagram ~ -14 LUFS)
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f'{S}/voice_pre.wav', '-af',
                    'loudnorm=I=-14:TP=-1.5:LRA=9:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
af = (f"loudnorm=I=-14:TP=-1.5:LRA=9:measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
      f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true,aresample=48000")
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/voice_pre.wav', '-af', af, f'{S}/voice.wav'], check=True)
print('ok', m['input_i'])
