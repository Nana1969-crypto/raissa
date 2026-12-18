"""Renderiza a base: vídeo cortado 1080x1920 (correção de cor; upscale só nos clipes antigos) e voz tratada."""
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
H = int(subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=height',
                                 '-of', 'csv=p=0', f'{S}/raw/{clips[0]}.mp4']).split()[0])
if H >= 1900:   # fonte já em 1080x1920 (vídeo em alta): sem upscale, correção leve que preserva a aparência natural
    grade = ('hqdn3d=0.6:0.6:2:2,unsharp=5:5:0.25:3:3:0.0,'
             'eq=brightness=0.01:contrast=1.05:saturation=1.03:gamma=1.02,curves=master=\'0/0.01 0.25/0.235 0.75/0.775 1/0.99\','
             'colorbalance=rs=-0.006:bs=0.012:rh=-0.008:bh=0.006,')
else:           # clipes antigos em 480x848: limpeza + upscale lanczos
    grade = ('hqdn3d=1.4:1.4:4:4,scale=1088:1922:flags=lanczos,crop=1080:1920,'
             'unsharp=5:5:0.55:3:3:0.0,'
             'eq=brightness=0.035:contrast=1.08:saturation=1.04:gamma=1.06,curves=master=\'0/0.02 0.25/0.23 0.75/0.79 1/0.98\','
             'colorbalance=rs=-0.01:gs=-0.005:bs=0.02:rm=0.005:bm=0.01:rh=-0.015:bh=0.01,')
fc.append(''.join(vl) + f'concat=n={n}:v=1:a=0,' + grade + 'format=yuv420p[vout]')
fc.append(''.join(al) + f'concat=n={n}:v=0:a=1,'
          'highpass=f=75,afftdn=nr=10:nf=-42:tn=1,'
          'equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,equalizer=f=9000:t=q:w=1:g=1,'
          'deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,'
          'aresample=48000[aout]')
VOICE = ('highpass=f=75,afftdn=nr=10:nf=-42:tn=1,'
         'equalizer=f=250:t=q:w=1.2:g=-2,equalizer=f=3200:t=q:w=1.5:g=2.5,equalizer=f=9000:t=q:w=1:g=1,'
         'deesser=i=0.35,acompressor=threshold=-20dB:ratio=3:attack=8:release=120:makeup=2,aresample=48000')
if len(clips) == 1:
    # arquivo único (vídeo em alta): seleciona os frames por número (streaming, pouca memória)
    # e corta o áudio em numpy com micro-fades de 12 ms em cada emenda
    import numpy as np, wave
    rng = [(round(s['src_in'] * 30), round(s['src_in'] * 30) + round(s['dur'] * 30)) for s in segs]
    expr = '+'.join(f'between(n,{a},{b - 1})' for a, b in rng)
    open(f'{S}/vf.txt', 'w').write(f"select='{expr}',setpts=N/30/TB," + grade + 'format=yuv420p')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/raw/{clips[0]}.mp4', '-filter_script:v', f'{S}/vf.txt',
                    '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '12', f'{S}/base_video.mp4'], check=True)
    SR = 48000
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{S}/raw/{clips[0]}.mp4', '-vn', '-ac', '1', '-ar', str(SR),
                          '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.float32)
    F = int(.012 * SR); ramp = np.linspace(0, 1, F, dtype=np.float32)
    parts = []
    for a, b in rng:
        y = x[round(a / 30 * SR):round(b / 30 * SR)].copy()
        y = np.pad(y, (0, round((b - a) / 30 * SR) - len(y)))
        y[:F] *= ramp; y[-F:] *= ramp[::-1]; parts.append(y)
    y = np.concatenate(parts)
    w = wave.open(f'{S}/voice_cut.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{S}/voice_cut.wav', '-af', VOICE, '-c:a', 'pcm_s16le',
                    f'{S}/voice_pre.wav'], check=True)
else:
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
