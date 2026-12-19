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
shots = ('title','studio','mystery','customer','scandal','chain','vip','honours','team-results')
images = {p: Path('.test',p+'.jpg').read_bytes() for p in shots}
out.mkdir(parents=True,exist_ok=False)
(out/'index.html').write_bytes(game)
for name, data in images.items():
    (out/(name+'.jpg')).write_bytes(data)
music = sorted(Path('dist/music').glob('*.mp3'))
assert len(music)==2
(out/'music').mkdir()
for f in music:
    (out/'music'/f.name).write_bytes(f.read_bytes())
name = 'SHOPTACULAR-'+version
with zipfile.ZipFile(out/(name+'.zip'),'w',compression=zipfile.ZIP_DEFLATED) as z:
    z.writestr(name+'.html',game)
    for f in music:
        z.write(f,'music/'+f.name,compress_type=zipfile.ZIP_STORED)
    z.writestr('START.txt', 'Packa upp allt. Behåll mappen music bredvid spelet. Öppna '+name+'.html i en datorwebbläsare med WebGL 2.\nKlicka för att aktivera musik. M tystar musiken. Välj QUICK SHOW och tryck 8 för Studio Mayhem. LOADER väljer T för att packa om en felmärkt låda eller Y för att returnera den. E vid lastbilen och arbetsbänken, sedan T som HOST i bild. T låter CAMERA filma en olycka och CO-HOST lugna en kund på nära håll. Vid CHAIN RISK, följ instruktionen innan tiden tar slut. Röster slås på och av i SETTINGS. I CAREER bör du anställa Doris eller själv vara LOADER. Hämta lådor med E vid lastbilen, matcha etiketten med 1–3 och leverera med E vid lagret. Använd samma webbläsare och fil för ditt sparspel. När produkten är klar kan du trycka Enter för att börja direkt.\nVälj repliker med 1, 2, 3. E demonstrerar. Tab byter roll. Som CAMERA går du med WASD, filmar med piltangenter och zoomar med Z/X. V visar tv-bilden. Håll F för grepp och tryck R för att knuffa eller kasta. Esc pausar i sololäge.\nSpela med vänner via https://eliasjmark.github.io/SHOPTACULAR/ och PLAY WITH FRIENDS. Välj CREATE ROOM och COPY INVITE. Gästerna väljer I’M READY, sedan väljer värden START SHOW. Onlinespel kräver internet.\n')
with zipfile.ZipFile(out/(name+'.zip')) as z:
    assert z.testzip() is None and z.read(name+'.html')==game
    for f in music: assert z.read('music/'+f.name)==f.read_bytes()
print(version,hashlib.sha256(game).hexdigest())
versions = sorted((p.name for p in Path('docs').glob('v*') if (p/'index.html').is_file()),
                  key=lambda v:tuple(map(int,v[1:].split('.'))),reverse=True)
def preview(v):
    return 'customer.jpg' if (Path('docs')/v/'customer.jpg').exists() else 'gasp.jpg' if (Path('docs')/v/'gasp.jpg').exists() else 'crowd.jpg' if (Path('docs')/v/'crowd.jpg').exists() else 'lobby.jpg' if (Path('docs')/v/'lobby.jpg').exists() else 'studio.jpg'

rows = ''.join(f'<article><img src="{v}/{preview(v)}" alt="Spelbild från {v}"><h2>{v}</h2><a href="{v}/index.html">Spela</a> <a href="{v}/SHOPTACULAR-{v}.zip">Ladda ner ZIP</a></article>' for v in versions)
Path('docs/index.html').write_text('''<!doctype html><html lang="sv"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>SHOPTACULAR! • Spelversioner</title>
<style>body{background:#3a2618;color:#ffe9c7;font:20px system-ui;margin:4% auto;width:min(92%,900px)}h1{font-size:clamp(28px,8vw,72px);color:#f2c14e;letter-spacing:1px;font-style:italic;text-shadow:4px 4px #d9341c;margin-bottom:0}article{border-left:8px solid #e86a33;background:#5b3a29;padding:24px;margin:36px 0}img{width:100%}a{display:inline-block;background:#ffe9c7;padding:12px 20px;margin:4px;color:#3a2618;font-weight:bold;text-decoration:none}a:first-of-type,a:hover{background:#f2c14e}</style>
<h1>SHOPTACULAR!</h1><p>Välj en version. Spela på dator med WebGL 2. Från v0.3.0 finns Play with Friends för 1–6 spelare online. Solospelet fungerar även offline.</p>'''+rows+'</html>')

# Huvudadressen för GitHub Pages följer den senaste spelbara versionen.
latest = versions[0]
Path('index.html').write_text('''<!doctype html>
<html lang="sv">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>SHOPTACULAR! • Channel 34</title>
  <style>
    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;
    background:#2b1a12;color:#ffe9c7;font:18px/1.5 system-ui,sans-serif}
    main{max-width:680px;padding:24px}h1{font-size:clamp(28px,7vw,64px);font-style:italic;
    color:#f2c14e;text-shadow:4px 4px #d9341c;letter-spacing:1px;margin:0}
    img{width:100%;border:5px solid #7a4a2e;border-radius:20px;display:block;margin:18px 0}
    a{color:#ffe9c7;font-weight:bold;display:inline-block;padding:10px 0;margin-right:20px}
    a:first-of-type{background:#f2c14e;color:#3a2618;text-decoration:none;padding:10px 20px;border-radius:4px}
  </style>
</head>
<body>
  <main>
    <h1>SHOPTACULAR!</h1>
    <p id="status">Spelet kräver JavaScript och WebGL 2.</p>
    <a id="play" href="./docs/VERSION/index.html">Spela VERSION</a>
    <a href="./docs/">Alla versioner</a>
    <script>
      const statusText = document.getElementById('status');
      let supported = false;
      try { supported = !!document.createElement('canvas').getContext('webgl2'); } catch {}
      if (supported) {
        statusText.textContent = 'Startar Channel 34 …';
        location.replace(document.getElementById('play').href + location.search + location.hash);
      } else {
        statusText.textContent = 'WebGL 2 är avstängt eller saknas i den här webbläsaren. Öppna sidan på en dator med grafikacceleration aktiverad och ladda om.';
      }
    </script>
    <img src="./docs/VERSION/title.jpg" alt="Startmenyn i SHOPTACULAR!">
  </main>
</body>
</html>
'''.replace('VERSION',latest), encoding='utf-8')
