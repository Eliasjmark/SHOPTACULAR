"""Build the voice bank from ElevenLabs takes.

Usage: python3 voices.py voices/script.json TAKES_DIR

voices/script.json lists every clip: key, ElevenLabs voice_id, the prompt with audio tags
and the subtitle. Each take is stored in TAKES_DIR as <md5(voice_id|prompt)[:12]>.mp3.
The script trims silence, evens out loudness and writes src/voices.mp3, src/voices.json
(clip offsets) and src/lines.json (subtitles).
"""
from pathlib import Path
import sys, json, hashlib, subprocess
import numpy as np

script, takes = Path(sys.argv[1]), Path(sys.argv[2])
entries = json.loads(script.read_text())
rate = 24000
clips, text, pcm = {}, {}, bytearray()

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(rate),
                          "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32)

missing = []
for e in entries:
    name = hashlib.md5((e["voice"] + "|" + e["prompt"]).encode()).hexdigest()[:12] + ".mp3"
    if not (takes / name).exists():
        missing.append(e["key"])
        continue
    raw = load(takes / name)
    loud = np.flatnonzero(abs(raw) > 0.012)
    raw = raw[max(0, loud[0] - 960):loud[-1] + 2400]
    assert len(raw) > 4800 and np.isfinite(raw).all(), e["key"]
    rms = np.sqrt(np.mean(raw[abs(raw) > 0.02] ** 2))
    raw = np.tanh(raw * min(0.16 / rms, 5))
    pcm.extend(bytes(4800))
    clips[e["key"]] = [round(len(pcm) / (rate * 2), 5), round(len(raw) / rate, 5)]
    pcm.extend((raw * 31000).astype("<i2").tobytes())
    pcm.extend(bytes(4800))
    text[e["key"]] = e["text"]
assert not missing, "missing takes: " + ", ".join(missing)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1", "-i", "-",
                "-af", "highpass=f=68", "-b:a", "32k", "-map_metadata", "-1", "src/voices.mp3"],
               input=bytes(pcm), check=True)
Path("src/voices.json").write_text(json.dumps(clips, indent=0) + "\n")
Path("src/lines.json").write_text(json.dumps(text, indent=0, ensure_ascii=False) + "\n")
print(len(clips), "clips", round(len(pcm) / (rate * 2)), "seconds")
