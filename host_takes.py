"""Render the separate Channel 34 tone tracks. Run from the repository root.
python host_takes.py MODEL_DIR OUTPUT_DIR [--product 30 31 32]
See README for Python dependencies. Never writes to the original voice bank.
"""
import argparse
import io
import json
from pathlib import Path
import subprocess

from kokoro_onnx import Kokoro
import imageio_ffmpeg as ff
import numpy as np
import onnxruntime as rt
import parselmouth as pm
from parselmouth.praat import call
import scipy.signal as sg
import soundfile as sf

sr = 24000

# Interpunktion, betoning och uttal. Textremsorna ligger i pitch-book.js.
alt={
    (0,0):'Listen to that motor! There goes a WHOLE tray of ice!',
    (0,2):'The bananas went in wearing jackets... Look at them now!',
    (0,3):'This blender could whip Lake Michigan... into a milkshake!',
    (0,4):'That foam on the ceiling? Our deluxe froth setting!',
    (0,5):"I've HAD it with lumps! Give those peaches the works!",
    (0,6):'How do you like your shake tonight? Thick, or extra thick?',
    (0,7):'At our church picnic, I blended one peach. The pie table cleared out!',
    (2,3):"It'll find crumbs you dropped in nineteen forty-eight!",
    (4,4):"Those loose springs... are the spare pair you ordered.",
    (8,2):'My mop leads. I just try to keep up!',
    (12,2):"It follows me everywhere! I've started carrying lawn treats.",
    (15,4):"That missing stock... is the cat's performance fee.",
    (16,7):"Dad took the chair for a test drive. We woke him up... for New Year's!",
    (20,2):'One kernel just landed in my pocket... Intermission snack!',
    (25,2):'It counted my paycheck in half a second... I felt that.',
    (26,7):'Aunt Flo tried it before the dance. Her wig got there first!',
    (29,4):'That buzzing... is the factory choir.'
}

def style(k, tone):
    m, f, p = (k.get_voice_style("am_" + n) for n in ["michael", "fenrir", "puck"])
    heart = k.get_voice_style("af_heart")
    base = .52*f + .41*m + .07*p
    # Samma klang med olika betoning.
    expressive=[.85*f+.15*heart,m,.6*p+.25*f+.15*heart,.79*f+.21*heart,.72*m+.28*p,1.05*f-.05*p,.64*f+.16*heart+.2*m,.5*m+.5*p][tone]
    mix=base.copy()
    mix[...,128:]=.18*base[...,128:]+.82*expressive[...,128:]
    return mix

def inflect(x, tone):
    if tone==1: return x
    snd=pm.Sound(x,sampling_frequency=sr)
    man=call(snd,"To Manipulation",0.01,70,335)
    curve=call(man,"Extract pitch tier")
    n=call(curve,"Get number of points")
    z=np.array([[call(curve,"Get time from index",i+1),call(curve,"Get value at index",i+1)] for i in range(n)])
    if len(z)<20: return x
    time,pitch=z.T
    normal=np.median(pitch)
    p=(time-time[0])/(time[-1]-time[0])
    # Rör grundtonen i halvtonssteg men bevara formanter och rena konsonanter.
    h=[1.95,0,1.08,1.42,.34,1.73,.8,.42][tone]
    amount=[.39,0,.26,.38,.16,.44,.22,.11][tone]
    arc=[1.35*np.sin(p*3*np.pi),0,.8*np.sin(4*p*np.pi),1.75*np.sin(p*np.pi),
         .94*np.cos(p*3*np.pi),1.52-2.6*p,1.85*np.clip((p-.83)*6,0,1),.6*np.cos(3*p*np.pi)][tone]
    diff=h+arc+amount*np.clip(12*np.log2(pitch/normal),-5,6)
    target=pitch*2**(diff/12)
    call(curve,"Remove points between",0,100)
    for t,hz in zip(time,target): call(curve,"Add point",t,hz)
    call([curve,man],"Replace pitch tier")
    return call(man,"Get resynthesis (overlap-add)").values[0]

def mix(x,tone):
    # Lätt förhöjning av närvaro, varmt mellanregister, kort efterklang.
    x=inflect(x,tone)
    def filt(x,f,b): return sg.sosfilt(sg.butter(2,f,b,fs=sr,output='sos'),x)
    x=filt(x,73,'highpass')
    x=x+.155*filt(x,[1650,3950],'bandpass')+.09*filt(x,[110,230],'bandpass')
    rms=np.sqrt(sg.fftconvolve(x*x,np.ones(930)/930,mode='same').clip(min=1e-8))
    x*=np.minimum(1.38,(.082/np.maximum(rms,.002))**.35)
    x*=.143/np.sqrt(np.mean(x[np.abs(x)>.018]**2))
    t=np.arange(int(.29*sr))/sr
    rng=np.random.default_rng(1974)
    room=filt(rng.standard_normal(len(t)),4900,'lowpass')*np.exp(-22*t)*(t>.016)
    room*=.078/np.linalg.norm(room)
    for d,level in [(12,.061),(19,-.045),(27,.033),(35,.028)]: room[24*d]+=level
    room[0]=1
    x=sg.fftconvolve(x,room)
    x=np.tanh(x*1.14)*.92
    x*= [1,.93,1,.99,.96,1.06,.96,.98][tone]
    pos=np.flatnonzero(abs(x)>.008)
    x=x[max(0,pos[0]-600):pos[-1]+3100]
    x[:150]*=np.linspace(0,1,150)
    x[-550:]*=np.linspace(1,0,550)
    return x

def pcm(x):
    # Samma 16-bitars mellanformat som vid separat inspelning och mix.
    wave = io.BytesIO()
    sf.write(wave, x, sr, format="WAV", subtype="PCM_16")
    wave.seek(0)
    return sf.read(wave)[0]

def cast(k, voice, text, tone):
    # Publik och kunder har egna röster. Bara programledaren får tonlägenas satsmelodi.
    if voice:
        x, rate = k.create(text, voice=voice, speed=1.06, lang="en-us")
        tone = 1
    else:
        x, rate = k.create(text, voice=style(k, tone), speed=[1.035, .967, 1.005, .96, 1.001, 1.025, .972, .994][tone], lang="en-us")
    assert rate == sr
    return pcm(mix(pcm(x), tone))

def spoken_price(price):
    # Beloppet skrivs ut för jämnt uttal.
    tens = {20: "twenty", 30: "thirty", 40: "forty", 50: "fifty", 60: "sixty", 70: "seventy", 80: "eighty", 90: "ninety"}
    ones = ["", "-one", "-two", "-three", "-four", "-five", "-six", "-seven", "-eight", "-nine"]
    whole, cents = divmod(round(price * 100), 100)
    assert 20 <= whole < 100 and cents == 99
    return tens[whole // 10 * 10] + ones[whole % 10] + " ninety-nine"

def extras(product, item, extra, voices):
    """(nyckel, röst eller None för Host, text, uttal, tonläge)"""
    price, say = f"${item['price']:.2f}", spoken_price(item["price"])
    out = [(f"p{product}.{j}", None, t, t, [0, 3, 2, 3, 0][j]) for j, t in enumerate(item["lines"])]
    for n, (t, tone) in enumerate([("Tonight only, {}!", 0), ("All of this... for just {}!", 3),
                                   ("Only {}! Operators are standing by!", 0)]):
        out.append((f"p{product}.5" + (f"~{n}" if n else ""), None, t.format(price), t.format(say), tone))
    for name, tones in [("intro", [0, 3]), ("save", [2, 0])]:
        for n, t in enumerate(extra[name]):
            out.append((f"{name}{product}" + (f"~{n}" if n else ""), None, t, t, tones[n]))
    for name in ["oops", "ask", "thanks"]:
        for n, (who, t) in enumerate(extra[name]):
            out.append((f"{name}{product}" + (f"~{n}" if n else ""), voices[who], t, t, 1))
    return out

def render(k, product, lines, path, more=()):
    parts, row, clips = [], [], {}
    gap = np.zeros(3600)
    offset = 0
    for tone, text in enumerate(lines):
        take = alt.get((product, tone), text).replace("mic ", "mike ")
        rate = [1.035, .967, 1.005, .96, 1.001, 1.025, .972, .994][tone]
        if len(take) > 70:
            rate += .04
        x, sample_rate = k.create(take, voice=style(k, tone), speed=rate, lang="en-us")
        assert sample_rate == sr
        y = pcm(mix(pcm(x), tone))
        offset += len(gap)
        row.append([round(offset / sr, 5), round(len(y) / sr, 5)])
        parts.extend([gap, y])
        offset += len(y)
    for key, voice, text, take, tone in more:
        y = cast(k, voice, take.replace("mic ", "mike "), tone)
        offset += len(gap)
        clips[key] = [product, round(offset / sr, 5), round(len(y) / sr, 5), text]
        parts.extend([gap, y])
        offset += len(y)
    raw = np.concatenate([*parts, gap])
    subprocess.run([ff.get_ffmpeg_exe(), "-hide_banner", "-loglevel", "error", "-y",
                    "-ar", str(sr), "-ac", "1", "-f", "f32le", "-i", "-",
                    "-b:a", "64k" if product < 33 else "48k", "-map_metadata", "-1", str(path)],
                   input=raw.astype("<f4").tobytes(), check=True)
    decoded, rate = sf.read(path)
    assert rate == sr and abs(len(decoded) - len(raw)) <= 1152
    names = [f"{product}.{tone}" for tone in range(len(row))] + list(clips)
    for name, (at, duration) in zip(names, row + [c[1:3] for c in clips.values()]):
        start, end = round(at * sr), round((at + duration) * sr)
        part = decoded[start:end]
        assert np.isfinite(part).all() and .04 < part.std() < .18
        assert max(abs(part)) <= 1.02 and 1 < duration < 7, (name, max(abs(part)), duration)
        assert np.corrcoef(part, raw[start:end])[0, 1] > .95
    return row, clips

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("models", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--product", type=int, nargs="+")
    args = parser.parse_args()
    book = json.loads(subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {scripts} from './src/pitch-book.js'; console.log(JSON.stringify(scripts))"
    ]))
    if args.product is not None and any(i not in range(len(book)) for i in args.product):
        parser.error("Unknown product")
    args.output.mkdir(parents=True, exist_ok=True)
    opt = rt.SessionOptions()
    opt.intra_op_num_threads = 4
    opt.inter_op_num_threads = 1
    opt.add_session_config_entry("session.intra_op.allow_spinning", "0")
    session = rt.InferenceSession(str(args.models / "kokoro-v1.0.onnx"), opt, providers=["CPUExecutionProvider"])
    k = Kokoro.from_session(session, str(args.models / "voices-v1.0.bin"))
    cuts = json.loads(Path("src/host/cuts.json").read_text()) if args.product is not None else [None] * len(book)
    # De 30 första varorna har sina övriga repliker i src/voices.mp3.
    # Senare varor har alla repliker i sin egen fil, från samma rösttjänst.
    show = json.loads(Path("src/show.json").read_text())["products"]
    script = json.loads(Path("voices/kokoro.json").read_text())
    extra_path = Path("src/host/extra.json")
    bank = json.loads(extra_path.read_text()) if extra_path.exists() else {}
    for i, row in enumerate(book):
        if args.product is None or i in args.product:
            path = args.output / f"{i:02d}.mp3"
            extra = script["products"].get(str(i))
            more = extras(i, show[i], extra, script["voices"]) if extra else []
            while len(cuts) <= i:
                cuts.append(None)
            cuts[i], clips = render(k, i, row[1:], path, more)
            bank = {key: v for key, v in bank.items() if v[0] != i} | clips
            print(path, flush=True)
            # Spara efter varje vara så att ett avbrott inte kostar det som redan är klart.
            (args.output / "cuts.json").write_text("[\n  " + ",\n  ".join(json.dumps(row) for row in cuts) + "\n]\n")
            (args.output / "extra.json").write_text("{\n" + ",\n".join(
                json.dumps(key) + ": " + json.dumps(v, ensure_ascii=False) for key, v in bank.items()) + "\n}\n")

if __name__ == "__main__":
    main()
