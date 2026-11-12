from pathlib import Path
import re,json,hashlib,base64,shutil
r=Path('web');html=(r/'index.html').read_text()
html=re.sub(r'<link\b[^>]*href="([^"?]+)\?[^\"]+"[^>]*>',lambda m:'<style>'+(r/m[1]).read_text()+'</style>',html)
html=re.sub(r'<script src="([^"?]+)\?[^\"]+"></script>',lambda m:'<script>'+(r/m[1]).read_text().replace('</script','<\\/script')+'</script>',html)
tracks=['data:audio/mpeg;base64,'+base64.b64encode((r/f'music/habitat-{i}.mp3').read_bytes()).decode() for i in range(10)]
html=html.replace('<head>','<head><script>window.SHELF_MUSIC_TRACKS='+json.dumps(tracks)+';</script>',1)
(r/'Sortie-Tortie-Playable.html').write_text(html)
p=r/'downloads.html';p.write_text(p.read_text().replace('v79-audit.md','v710-audit.md'))
(r/'v710-audit.md').write_text('''# Sortie-Tortie v7.10.0 — distinctive habitat friends

Original vector silhouette redraws, larger glossy eyes, rosy cheeks, soft dimensional lighting, and higher-contrast habitat palettes. Snowbell penguin replaced by Aurora narwhal in the same stable rescue slot; Winter stoat renamed Copper ermine. All 100 resident IDs retained. The narwhal uses its animal-call mapping, not the former bird sound.

Ten maps now use actual resident artwork across their trails and panoramas, with gentle animation, brighter palettes, and habitat-specific scenery. Reduced-motion styles stop resident motion. Gameplay engine, level configurations, deadlines and save schema unchanged.

Validation: 13 automated character/audio/map/rescue tests passed, including coverage of all 800 level identities/deadlines. All 200 trapped/freed SVG states parsed as XML. Browser artwork review and snow panorama checked; 390×844 iframe map/game layout inspected and an actual pony match cleared 51 to 48 items. This is browser viewport testing, not physical iPhone Safari or native-app certification. Sounds remain original synthesized cartoon calls, not field recordings.
''')
files={str(p.relative_to(r)):hashlib.sha256(p.read_bytes()).hexdigest() for p in sorted(r.rglob('*')) if p.is_file() and p.name not in ['release-manifest.json','Sortie-Tortie-Playable.html']}
(r/'release-manifest.json').write_text(json.dumps({'version':'7.10.0','source':'web','levels':800,'assets':len(files),'files':files},indent=2)+'\n')
shutil.rmtree('dist');shutil.copytree('web','dist')
