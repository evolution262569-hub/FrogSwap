from pathlib import Path
import base64,re,mimetypes,sys
root=Path(__file__).resolve().parent.parent
html=(root/'index.html').read_text();css=(root/'ui/interface.css').read_text();js='\n'.join((root/f).read_text() for f in ['gameplay/rules.js','main.js','characters/spritePlayer.js','ui/interface.js']);js=re.sub(r'^import .*?;\s*','',js,flags=re.M);js=re.sub(r'\bexport\s+(?=(const|class|function|async)\b)','',js)
assets={}
for p in (root/'assets').rglob('*'):
 if p.is_file() and p.suffix in ['.png','.webp']:
  k=p.relative_to(root).as_posix();assets[k]='data:'+mimetypes.guess_type(p)[0]+';base64,'+base64.b64encode(p.read_bytes()).decode()
for k,v in assets.items():
 html=html.replace('src="'+k+'"','src="'+v+'"');css=css.replace('../'+k,v)
# Embed paths in JS in the same module; dynamic frame URLs are the only dynamic asset references.
js=js.replace('return `assets/frames/${name}.png`;', 'return embeddedFrames[name];')
import json
js='const embeddedFrames='+json.dumps({n:assets[f'assets/frames/{n}.png'] for n in ['mint','gold','rust','blue']})+';\n'+js
for k,v in assets.items():
 if 'frog_preview' in k:js=js.replace(k,v)
html=html.replace('<link rel="stylesheet" href="ui/interface.css">','<style>'+css+'</style>').replace('<script type="module" src="ui/interface.js"></script>','<script type="module">'+js+'</script>');out=Path(sys.argv[1]) if len(sys.argv)>1 else root/'preview.html';out.write_text(html)
