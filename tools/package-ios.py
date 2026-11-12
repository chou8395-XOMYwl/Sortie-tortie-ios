"""Create a portable development handoff, excluding credentials and installed dependencies."""
from pathlib import Path
import zipfile
root=Path(__file__).resolve().parents[1]
out=root/'dist/Sortie-Tortie-iOS-Project.zip'
with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED) as z:
 for folder in ['web','native','native-web','ios','tests']:
  for p in sorted((root/folder).rglob('*')):
   if p.is_file() and not any(x in p.parts for x in ['node_modules','.build','DerivedData','xcuserdata','Pods','build','.git']):
    z.write(p,'Sortie-Tortie-iOS/'+str(p.relative_to(root)))
 for name in ['package.json','package-lock.json','capacitor.config.json','START-HERE-iOS.md','Setup-iOS.command','LICENSE','tools/prepare-ios.mjs']:
  z.write(root/name,'Sortie-Tortie-iOS/'+name)
print(out)
