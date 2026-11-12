from pathlib import Path
import re,json,hashlib,base64,shutil
r=Path('web');p=r/'index.html';p.write_text(p.read_text().replace('7.7.0','7.8.0'))
html=p.read_text()
html=re.sub(r'<link\b[^>]*href="([^"?]+)\?[^\"]+"[^>]*>',lambda m:'<style>'+ (r/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"?]+)\?[^\"]+"></script>',lambda m:'<script>'+(r/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
tracks=['data:audio/mpeg;base64,'+base64.b64encode((r/f'music/habitat-{i}.mp3').read_bytes()).decode() for i in range(10)]
html=html.replace('<head>','<head><script>window.SHELF_MUSIC_TRACKS='+json.dumps(tracks)+';</script>',1)
(r/'Sortie-Tortie-Playable.html').write_text(html)
p=r/'downloads.html';p.write_text(p.read_text().replace('v77-audit.md','v78-audit.md'))
(r/'v78-audit.md').write_text('# Sortie-Tortie v7.8.0 visual refresh\n\n100 brighter resident palettes; distinct rabbit, mouse, pony, sheep and duck silhouettes; cardinal, cave firefly and opal snail replacements. Original vector art, unchanged animal IDs and unlock positions. Animated wishing book, story reactions, ribbon release and reunion choreography. Reduced-motion and pause controls retained.\n\n12 existing rescue/progression/save tests passed, including all 800 levels. Gameplay, levels, deadlines and save code unchanged. Physical iPhone audio/touch and native submission remain unverified.\n')
files={str(p.relative_to(r)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(r.rglob('*')) if p.is_file() and p.name not in ['release-manifest.json','Sortie-Tortie-Playable.html','v77-audit.md','v78-audit.md']}
(r/'release-manifest.json').write_text(json.dumps({'version':'7.8.0','source':'web','levels':800,'assets':len(files),'files':files},indent=2)+'\n')
shutil.rmtree('dist');shutil.copytree('web','dist')
