from pathlib import Path
import runpy
p=Path(__file__).resolve().parents[1]
runpy.run_path(str(p/'tools/make-v44-browser-audit.py'))
f=p/'dist/qa-audit.html';s=f.read_text()
s=s.replace("const tick=()=>", "function size(w,h){frame.width=w;frame.height=h;const style=frame.contentDocument.documentElement.style;for(const [side,value] of Object.entries(w===390?{top:59,bottom:34,left:0,right:0}:w===844?{top:0,bottom:21,left:47,right:47}:{top:0,bottom:0,left:0,right:0}))style.setProperty('--app-safe-'+side,value+'px');}\nconst tick=()=>")
s=s.replace('frame.width=w;frame.height=h;frame.contentWindow.auditGame.load', 'size(w,h);frame.contentWindow.auditGame.load').replace('frame.width=w;frame.height=h;await tick();for', 'size(w,h);await tick();for')
s=s.replace(" if(win.auditErrors.length)", """ if(w<=600||w<=950&&h<=500){
 const heading=rect(d.querySelector('.board-heading')),view=rect(d.querySelector('#boardViewport')),outer=rect(d.querySelector('#boardShell')),top=rect(d.querySelector('.top'));
 if(heading.height>55)errors.push('stretched heading '+heading.height);
 const controls=[...d.querySelector('#boardShell').children].filter(e=>e.id!=='boardViewport'&&!e.hidden);const last=rect(controls.at(-1));
 if(view.top-last.bottom>12||view.top<last.bottom-1)errors.push('gap before shelves '+(view.top-last.bottom));
 if(view.height<80)errors.push('unusable shelf viewport '+view.height);
 for(const button of d.querySelectorAll('.top-actions button')){const b=rect(button);if(b.left<top.left-1||b.right>top.right+1||b.top<top.top-1||b.bottom>top.bottom+1)errors.push('header control overflow '+button.id);}
 if(top.top<parseFloat(win.getComputedStyle(d.documentElement).getPropertyValue('--app-safe-top'))+5)errors.push('status bar overlap');
 if(d.documentElement.scrollHeight>h+2)errors.push('whole page scroll '+d.documentElement.scrollHeight);
 }
 if(win.auditErrors.length)""")
f.write_text(s)

s=f.read_text().replace(" if(win.auditErrors.length)", """ const board=d.querySelector('#board'),view=d.querySelector('#boardViewport'),v=rect(view);
 if(view.scrollHeight>view.clientHeight+2||view.scrollWidth>view.clientWidth+2)errors.push('board viewport overflow '+view.scrollHeight+'/'+view.clientHeight);
 if(!d.body.classList.contains('play-fixed'))errors.push('unlocked play page');
 for(const shelf of shelves.filter(e=>!e.closest('.conveyor-track'))){const r=rect(shelf);if(r.top<v.top-2||r.bottom>v.bottom+2||r.left<v.left-2||r.right>v.right+2)errors.push('offscreen stationary shelf '+shelf.dataset.shelf);}
 if(win.auditErrors.length)""")
f.write_text(s)

# Measure settled geometry; decorative reveal transforms are audited separately.
g=p/'dist/qa-game.html'
g.write_text(g.read_text().replace('</head>','<style>.row-reveal .product-art{animation:none!important}.product{transition:none!important}</style></head>'))

# Wait for responsive layout and ResizeObserver callbacks before measuring.
f.write_text(f.read_text().replace('setTimeout(r,5)','setTimeout(r,120)'))
