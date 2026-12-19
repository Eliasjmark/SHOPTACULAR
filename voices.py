"""Rebuild the offline voice bank with Kokoro-82M v1.0, using local model files only."""
from pathlib import Path
from functools import lru_cache
import sys, json, hashlib, subprocess
import numpy as np
import onnxruntime as rt
from kokoro_onnx.tokenizer import Tokenizer

model, directory = map(Path, sys.argv[1:3])
assert hashlib.sha256(model.read_bytes()).hexdigest() == "fbae9257e1e05ffc727e951ef9b9c98418e6d79f1c9b6b13bd59f5c9028a1478"
options = rt.SessionOptions()
options.intra_op_num_threads = 4
net = rt.InferenceSession(str(model),options,providers=["CPUExecutionProvider"])
tokenizer = Tokenizer()
data = json.loads(Path("src/show.json").read_text())
clips, pcm = {}, bytearray()
rate = 24000

@lru_cache(None)
def style(name):
    return np.fromfile(directory/(name+".bin"),dtype=np.float32).reshape(-1,256)

def say(key, text, actor, pace):
    phonemes = tokenizer.phonemize(text,lang="en-gb" if actor.startswith("b") else "en-us")
    tokens = tokenizer.tokenize(phonemes)
    voice = style(actor)
    if actor == "am_michael":
        voice = voice*.78 + style("am_puck")*.22
    n = len(tokens)
    raw = net.run(None,{"input_ids":np.array([[0,*tokens,0]],np.int64),
                       "style":voice[n:n+1],"speed":np.array([pace],np.float32)})[0].flatten()
    indices = np.flatnonzero(abs(raw)>.006)
    raw = raw[max(0,indices[0]-1440):indices[-1]+2400]
    assert len(raw) > 2800 and np.isfinite(raw).all(), key
    raw = np.tanh(raw * min(.133/np.sqrt(np.mean(raw**2)), 5))
    pcm.extend(bytes(6000))
    clips[key] = [round(len(pcm)/(rate*2),5),round(len(raw)/rate,5)]
    pcm.extend((raw*31000).astype('<i2').tobytes())
    pcm.extend(bytes(6000))
    print(key,actor,len(raw)/rate,text,flush=True)

for i,p in enumerate(data["products"]):
    for j,line in enumerate(p["lines"]):
        say(f"p{i}.{j}",line,"am_michael",[1.02,1.04,1.09,1,1.05][j])
    dollars,cents=f"{p['price']:.2f}".split('.')
    say(f"p{i}.5",f"Tonight only, {dollars} dollars and {int(cents)} cents!","am_michael",1.07)
    say(f"oops{i}",p["reaction"],["af_heart","am_puck","bf_emma","af_bella"][i%4],1.09)
cast = dict(missing="bf_emma",late="af_bella",cancel="bm_george",saved="af_heart",
            calm="bf_emma",packed="af_kore",oh="am_puck",hey="am_fenrir",yay="af_bella",
            police="am_fenrir",warning="af_kore",protest="af_bella",rival="bm_george",signed="bf_emma")
for k,line in data["voices"].items():
    say(k,line,cast.get(k,"af_heart"),1.03)
subprocess.run(["ffmpeg","-v","error","-y","-f","s16le","-ar",str(rate),"-ac","1","-i","-",
                "-af","highpass=f=68","-b:a","64k","-map_metadata","-1","src/voices.mp3"],input=pcm,check=True)
Path("src/voices.json").write_text(json.dumps(clips,indent=2)+"\n")
print(len(clips),"lines",len(pcm)/(rate*2),"seconds")
