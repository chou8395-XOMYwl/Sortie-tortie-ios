import { cp, mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';
const root=resolve(import.meta.dirname,'..'),out=resolve(root,'native-web');
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp(resolve(root,'web'),out,{recursive:true});
// The native app ships the same game logic, but does not embed the enormous
// single-file offline download or historical audit text pages.
await rm(resolve(out,'downloads.html'),{force:true});
await rm(resolve(out,'Sortie-Tortie-Playable.html'),{force:true});
for (const filename of await readdir(out)) {
  if (/^v\d+-audit\.md$/i.test(filename)) await rm(resolve(out, filename),{force:true});
}
let html=await readFile(resolve(out,'index.html'),'utf8');
// Avoid presenting a dead downloads.html link inside the installed native app.
html=html.replace(/<footer class="project-footer"><a href="downloads\.html">[\s\S]*?<\/a><\/footer>/, '');
html=html.replace('<script src="artwork.js','<script src="native.js"></script><script src="artwork.js');
await writeFile(resolve(out,'index.html'),html);
await build({entryPoints:[resolve(root,'native/bootstrap.js')],bundle:true,format:'iife',target:'safari16',outfile:resolve(out,'native.js'),minify:true});
console.log('Prepared offline iOS assets (game only, no website archives).');
