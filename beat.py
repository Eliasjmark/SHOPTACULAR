"""Räkna fram basslagen i menylåten så att startmenyn kan pulsera i takt. Kör från projektroten."""
import base64, json, subprocess
import numpy as np

rate, fps = 11025, 30
raw = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', 'music/shop-tacular.mp3',
                               '-ac', '1', '-ar', str(rate), '-f', 's16le', '-'])
x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
hop, size = rate / fps, 1024
window = np.hanning(size)
freqs = np.fft.rfftfreq(size, 1 / rate)
bass = (freqs > 35) & (freqs < 160)
count = int((len(x) - size) / hop)
energy = np.array([np.sum(np.abs(np.fft.rfft(x[int(i * hop):int(i * hop) + size] * window))[bass]) for i in range(count)])
energy = np.log1p(energy * 4)
# Ett slag är en tydlig ökning av basen. Pulsen klingar av ungefär som en studiolampa.
flux = np.maximum(0, np.diff(energy, prepend=energy[0]))
pulse, level = np.zeros(count), 0.0
for i, f in enumerate(flux):
    level = max(f, level * 0.8)
    pulse[i] = level
pulse = np.clip(pulse / np.percentile(pulse, 97), 0, 1)
data = bytes(np.round(pulse * 255).astype(np.uint8))
open('src/beat.json', 'w').write(json.dumps({'fps': fps, 'pulse': base64.b64encode(data).decode()}) + '\n')
print(count / fps, 's', len(data), 'byte')
