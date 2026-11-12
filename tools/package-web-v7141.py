from pathlib import Path
import re,json,hashlib,base64,shutil
r=Path('web');html=(r/'index.html').read_text()
html=re.sub(r'<link\b[^>]*href="([^"?]+)\?[^\"]+"[^>]*>',lambda m:'<style>'+(r/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"?]+)\?[^\"]+"></script>',lambda m:'<script>'+(r/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
tracks=['data:audio/mpeg;base64,'+base64.b64encode((r/f'music/habitat-{i}.mp3').read_bytes()).decode() for i in range(14)]
html=html.replace('<link rel="manifest" href="manifest.webmanifest">','')
html=html.replace('<head>','<head><script>window.SHELF_MUSIC_TRACKS='+json.dumps(tracks)+';</script>',1)
(r/'Sortie-Tortie-Playable.html').write_text(html)
p=r/'downloads.html';p.write_text(p.read_text().replace('v79-audit.md','v711-audit.md'))

files={str(p.relative_to(r)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(r.rglob('*')) if p.is_file() and p.name not in ['release-manifest.json','Sortie-Tortie-Playable.html']}
(r/'release-manifest.json').write_text(json.dumps({'version':'7.14.1','source':'web','levels':1120,'assets':len(files),'files':files},indent=2)+'\n')
shutil.rmtree('dist');shutil.copytree('web','dist')
