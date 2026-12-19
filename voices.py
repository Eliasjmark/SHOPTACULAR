"""Bygg alla engelska röster lokalt med FFmpeg och Flite. Kör från projektroten."""
import json, subprocess, tempfile
from pathlib import Path

data=json.loads(Path('src/show.json').read_text())
clips={}
pcm=bytearray()
rate=16000

def speak(key,line,voice,tempo):
    # Textfilen håller skiljetecken utanför FFmpegs filtersyntax.
    with tempfile.TemporaryDirectory(dir='.') as tmp:
        path=Path(tmp)/'line.txt'
        path.write_text(line)
        raw=subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',
             f'flite=textfile={path}:voice={voice}', '-af',
             f'highpass=f=100,lowpass=f=6300,atempo={tempo},dynaudnorm=f=80:g=3:p=0.87:m=7,alimiter=limit=0.9',
             '-ar',str(rate),'-ac','1','-f','s16le','-'])
    assert len(raw)>2500
    pcm.extend(bytes(3200))
    clips[key]=[round(len(pcm)/(rate*2),4),round(len(raw)/(rate*2),4)]
    pcm.extend(raw)
    pcm.extend(bytes(3200))

for i,p in enumerate(data['products']):
    for j,line in enumerate(p['lines']):
        speak(f'p{i}.{j}',line,'rms',1.04+j*.018)
    dollars,cents=f"{p['price']:.2f}".split('.')
    speak(f'p{i}.5',f'Tonight only, {dollars} dollars and {int(cents)} cents!', 'rms',1.14)
    speak(f'oops{i}',p['reaction'],'awb' if i==18 else 'slt',1.10)
for k,line in data['voices'].items():
    speak(k,line,{'missing':'slt','late':'awb','cancel':'kal16','packed':'awb','oh':'rms','hey':'awb'}.get(k,'slt'),1.03)
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','s16le','-ar',str(rate),'-ac','1','-i','-',
                '-b:a','32k','-map_metadata','-1','src/voices.mp3'],input=pcm,check=True)
Path('src/voices.json').write_text(json.dumps(clips,indent=2)+'\n')
print(len(clips),'repliker,',len(pcm)/(rate*2),'sekunder')
