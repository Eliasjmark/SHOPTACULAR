"""Arkivera ett färdigtestat bygge. Skriv aldrig över en gammal version."""
from pathlib import Path
import hashlib
import json
import re
import zipfile

version = 'v' + json.loads(Path('package.json').read_text())['version']
assert re.fullmatch(r'v\d+\.\d+\.\d+',version)
game = Path('dist/index.html').read_bytes()
assert version[1:].encode() in game
out = Path('docs') / version
shots = ('title', 'studio', 'broadcast', 'results')
images = {p: Path('.test',p+'.jpg').read_bytes() for p in shots}
out.mkdir(parents=True,exist_ok=False)
(out/'index.html').write_bytes(game)
for name, data in images.items():
    (out/(name+'.jpg')).write_bytes(data)
name = 'SHOPTACULAR-'+version
with zipfile.ZipFile(out/(name+'.zip'),'w',compression=zipfile.ZIP_DEFLATED) as z:
    z.writestr(name+'.html',game)
    z.writestr('START.txt', 'Packa upp båda filerna. Öppna '+name+'.html i en datorwebbläsare med WebGL 2.\nVälj GO LIVE. När produkten är klar kan du trycka Enter för att börja direkt.\nVälj repliker med 1, 2, 3. E demonstrerar. Tab byter roll. Esc pausar.\n')
with zipfile.ZipFile(out/(name+'.zip')) as z:
    assert z.testzip() is None and z.read(name+'.html')==game
print(version,hashlib.sha256(game).hexdigest())
versions = sorted((p.name for p in Path('docs').glob('v*') if (p/'index.html').is_file()),
                  key=lambda v:tuple(map(int,v[1:].split('.'))),reverse=True)
rows = ''.join(f'<article><img src="{v}/studio.jpg" alt="Studion i {v}"><h2>{v}</h2><a href="{v}/index.html">Spela</a> <a href="{v}/SHOPTACULAR-{v}.zip">Ladda ner ZIP</a></article>' for v in versions)
Path('docs/index.html').write_text('''<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SHOPTACULAR! • Spelversioner</title>
<style>body{background:#3a2618;color:#ffe9c7;font:20px system-ui;margin:4% auto;width:min(92%,900px)}h1{font-size:clamp(28px,8vw,72px);color:#f2c14e;letter-spacing:1px;font-style:italic;text-shadow:4px 4px #d9341c;margin-bottom:0}article{border-left:8px solid #e86a33;background:#5b3a29;padding:24px;margin:36px 0}img{width:100%}a{display:inline-block;background:#ffe9c7;padding:12px 20px;margin:4px;color:#3a2618;font-weight:bold;text-decoration:none}a:first-of-type,a:hover{background:#f2c14e}</style>
<h1>SHOPTACULAR!</h1><p>Välj en version. Spela på dator med WebGL 2 eller ladda ner en kopia som fungerar offline.</p>'''+rows+'</html>')
