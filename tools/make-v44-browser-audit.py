from pathlib import Path
p=Path(__file__).resolve().parents[1]/'dist'; src=p.parent/'web'
s=(src/'app.js').read_text().replace('let prefs=read();',"let prefs={level:Number(new URLSearchParams(location.search).get('level'))||1,music:false,unlocked:800,storyIntroSeen:true,clearedLevels:Array.from({length:Math.max(0,(Number(new URLSearchParams(location.search).get('level'))||1)-1)},(_,i)=>i+1)};").replace('function save(){','function save(){return;')
s=s.replace('render();save();route();'," window.auditGame={load:n=>{page='play';reset(n,'campaign');},win:()=>{for(const m of game.certifiedSolution){const result=game.move(...m.from,...m.to);if(!result.ok)throw Error(result.reason);}complete();render();showEnd();},state:()=>({shelves:game.board.length,moves:game.moves,remaining:game.remaining,travel:beltTravel,drag:!!pointerStart,settling:!!settlingDrag,audio:soundtrack.playing}),};\n render();save();route();reset(level,'campaign');")
s=s.replace(' window.auditGame='," let auditTravel=0,auditPrevious=0;setInterval(()=>{if(pointerStart?.active||settlingDrag)auditTravel+=Math.abs(beltTravel-auditPrevious);auditPrevious=beltTravel;document.body.dataset.audit=JSON.stringify({shelves:game.board.length,moves:game.moves,remaining:game.remaining,travel:beltTravel,dragTravel:auditTravel,drag:!!pointerStart,settling:!!settlingDrag,audio:soundtrack.playing,scheduled:soundtrack.scheduled});},20);window.auditGame=")
s=s.replace('function maybeIntroduce(){','function maybeIntroduce(){return;')
(p/'qa-app.js').write_text(s)
(p/'qa-game.html').write_text((src/'index.html').read_text().replace('src="app.js?v=7.0.0"','src="qa-app.js"').replace('<head>','<head><script>window.auditErrors=[];addEventListener("error",e=>auditErrors.push(e.message));addEventListener("unhandledrejection",e=>auditErrors.push(String(e.reason)));</script>'))
(p/'qa-audit.html').write_text('''<!doctype html><meta charset="utf-8"><title>800-level rendering audit</title>
<style>body{font:14px system-ui;background:#eee}iframe{border:1px solid #888;display:block}pre{white-space:pre-wrap;max-height:250px;overflow:auto}</style>
<button id="run" disabled>Audit 56 layouts</button>
<label>Level <input id="level" value="176" type="number"></label>
<select id="size"><option value="390,844">390 × 844 phone</option><option value="320,568">320 × 568 phone</option><option value="844,390">844 × 390 landscape</option><option value="430,932">430 × 932 phone</option><option value="1100,850">1100 × 850 desktop</option></select>
<button id="show">Show level</button><pre id="report">Ready</pre><iframe id="game" width="390" height="844" src="qa-game.html?level=176"></iframe>
<script>
const frame=document.querySelector('iframe'),out=document.querySelector('#report'),problems=[];let checked=0;
frame.addEventListener('load',()=>{document.querySelector('#run').disabled=!frame.contentWindow.auditGame;});
const tick=()=>new Promise(r=>setTimeout(r,100));
const rect=e=>e.getBoundingClientRect();
function check(n,w,h){const d=frame.contentDocument,win=frame.contentWindow,errors=[];
 if(d.documentElement.scrollWidth>w+2)errors.push('horizontal overflow');
 const shelves=[...d.querySelectorAll('#board .shelf')];if(shelves.length!==win.auditGame.state().shelves)errors.push('missing shelves');
 for(const b of d.querySelectorAll('.product')){const r=rect(b),s=rect(b.closest('.shelf')),a=b.querySelector('.product-art');
  if(r.width<18||r.height<18)errors.push('tiny slot '+b.dataset.s+':'+r.width.toFixed(1)+'x'+r.height.toFixed(1));
  if(r.left<s.left-2||r.right>s.right+2||r.top<s.top-2||r.bottom>s.bottom+2)errors.push('slot outside shelf '+b.dataset.s);
  if(a){const ar=rect(a);if(ar.width<15.9||ar.height<15.9)errors.push('tiny art '+b.dataset.s);if(ar.left<r.left-2||ar.right>r.right+2||ar.top<r.top-2||ar.bottom>r.bottom+2)errors.push('art outside slot '+b.dataset.s);}
 }
 if(win.auditErrors.length)errors.push(...win.auditErrors);
 if(errors.length)problems.push({level:n,size:[w,h],errors:[...new Set(errors)]});checked++;
}
document.querySelector('#show').onclick=async()=>{const [w,h]=document.querySelector('#size').value.split(',').map(Number);frame.width=w;frame.height=h;frame.contentWindow.auditGame.load(+document.querySelector('#level').value);await tick();out.textContent='Manual review '+document.querySelector('#level').value;};
document.querySelector('#run').onclick=async()=>{document.querySelector('#run').disabled=true;try{for(const [w,h] of [[390,844],[320,568],[844,390],[1100,850]]){frame.width=w;frame.height=h;await tick();for(const n of [1,3,5,8,9,10,16,20,40,80,81,176,400,800]){frame.contentWindow.auditGame.load(n);await tick();check(n,w,h);if(true)out.textContent=JSON.stringify({checked,failures:problems.length,current:n,size:[w,h],sample:problems.slice(0,4)},null,2);}}
 out.textContent=JSON.stringify({done:true,checked,failures:problems.length,problems},null,2);document.body.dataset.complete='true';}catch(e){out.textContent='ERROR '+e.stack;}document.querySelector('#run').disabled=false;};
</script>''')
