"""Package the audited v4.4 static source; no dependencies or remote assets."""
from pathlib import Path
import re, shutil, zipfile, json, hashlib, base64
p=Path(__file__).parent; web=p/'web'; out=p/'dist'; out.mkdir(exist_ok=True)
for src in web.iterdir():
 if src.is_file():shutil.copy2(src,out/src.name)
 elif src.is_dir():shutil.copytree(src,out/src.name,dirs_exist_ok=True)
html=(web/'index.html').read_text()
tracks=['data:audio/mpeg;base64,'+base64.b64encode((web/f'music/world-{i}.mp3').read_bytes()).decode() for i in range(17)]
html=html.replace('<head>','<head><script>window.SHELF_MUSIC_TRACKS='+json.dumps(tracks)+';</script>')
html=re.sub(r'<link[^>]+href="([^"/]+\.css)(?:\?[^" ]*)?"[^>]*>',lambda m:'<style>'+ (web/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"/]+\.js)(?:\?[^" ]*)?"></script>',lambda m:'<script>'+ (web/m[1]).read_text()+'</script>',html)
(out/'Sortie-Tortie-Playable.html').write_text(html)
with zipfile.ZipFile(out/'Sortie-Tortie-v5.5.zip','w',zipfile.ZIP_DEFLATED) as z:
 for src in sorted(web.rglob('*')):
  if src.is_file():z.write(src,str(src.relative_to(web)))
 z.write(p/'README.md','README.md')
with zipfile.ZipFile(out/'Sortie-Tortie-Source.zip','w',zipfile.ZIP_DEFLATED) as z:
 for folder in ['web','src','tests','tools','docs','native','ios']:
  for src in sorted((p/folder).rglob('*')):
   if src.is_file() and '__pycache__' not in str(src) and not any(x in src.parts for x in ['public','xcuserdata','.build','DerivedData']):z.write(src,str(src.relative_to(p)))
 for name in ['README.md','LICENSE','build.py','package.json','package-lock.json','capacitor.config.json','START-HERE-iOS.md','Setup-iOS.command']:z.write(p/name,name)
if (p/'docs/v44-audit.md').exists():shutil.copy2(p/'docs/v44-audit.md',out/'v44-audit.md')
(out/'release-manifest.json').write_text(json.dumps({'version':'7.0.0-polish','levels':800,'files':{str(s.relative_to(web)):hashlib.sha256(s.read_bytes()).hexdigest() for s in sorted(web.rglob('*')) if s.is_file()}},indent=2))
print('Built audited 800-level release and current downloads')

# Preserve existing download URLs with the renamed release contents.
for old,new in [("Shelf-and-Sprout-Playable.html","Sortie-Tortie-Playable.html"),("Shelf-and-Sprout-v4.4.zip","Sortie-Tortie-v5.5.zip"),("Shelf-and-Sprout-Source.zip","Sortie-Tortie-Source.zip")]:shutil.copy2(out/new,out/old)

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v4.6.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v4.7.zip")
shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v4.8.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v4.9.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v5.0.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v5.1.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v5.2.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v5.3.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v5.4.zip")

shutil.copy2(out/"Sortie-Tortie-v5.5.zip",out/"Sortie-Tortie-v6.0.zip")
