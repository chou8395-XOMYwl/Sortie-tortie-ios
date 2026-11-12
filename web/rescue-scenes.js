/* Cinematic, skippable story scenes with autoplay and richer animation. */
(function(r){
 let hooks,frames=[],position=0,done,autoTimer=0,paused=false,remaining=0,frameStarted=0;
 const $=id=>document.getElementById(id);
 function tortie(sister=false){
  return r.SORTIE_TORTIE.svg(sister?{name:'Tangle',shell:'lavender',skin:'lilac',headwear:'wizard',pattern:'spiral',accessory:'none'}:r.SORTIE_TORTIE.getProfile());
 }
 function sparkleRow(n=7,symbol='✦'){return Array.from({length:n},(_,i)=>`<span class="story-particle p${i%5}">${symbol}</span>`).join('');}
 function creature(w,i,freed=false,cls='story-creature'){return `<div class="${cls}">${r.SORTIE_RESCUE_ART.svg(w,i,freed)}</div>`;}
 function backdrop(region,restore=0){return `<div class="story-backdrop tint-${region.kind}">${r.SORTIE_MAPS.scene(region,restore)}</div>`;}
 function ribbon(count=3){return `<div class="story-ribbon-cluster">${Array.from({length:count},(_,i)=>`<span class="story-ribbon arc${i+1}"></span>`).join('')}</div>`;}
 function friendLine(world){return `<div class="story-friend-line">${r.SORTIE_RESCUE_ART.casts[world].map((_,j)=>`<span class="story-mini-friend">${r.SORTIE_RESCUE_ART.svg(world,j,true)}</span>`).join('')}</div>`;}
 function stage(parts){return `<div class="story-cinematic"><div class="storybook-cloud cloud-a"></div><div class="storybook-cloud cloud-b"></div>${parts.join('')}<div class="storybook-foreground"><i></i><i></i><i></i><i></i><i></i></div></div>`;}
 function wishBook(){return `<svg viewBox="0 0 120 90" aria-hidden="true"><path d="M8 23Q34 12 60 28Q86 12 112 23V76Q87 65 60 80Q34 65 8 76Z" fill="#7444be" stroke="#4e3285" stroke-width="3"/><path class="wish-page left-page" d="M14 14Q35 7 60 23V70Q35 55 14 66Z" fill="#fff5c7"/><path class="wish-page right-page" d="M60 23Q85 7 106 14V66Q85 55 60 70Z" fill="#fffbe7"/><path d="M60 23V72M22 28l27 5M22 39l27 5M22 50l20 4" fill="none" stroke="#d7aa65" stroke-width="3" stroke-linecap="round"/><path d="m84 28 4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1Z" fill="#ffb836"/><path d="M59 69v17l7-4 7 4V68" fill="#ff7caa"/></svg>`;}
 function bubble(text,side='left'){return `<span class="story-speech ${side}">${text}</span>`;}

 function petals(n=8){return `<div class="story-petal-field">${Array.from({length:n},(_,i)=>`<span class="story-petal petal${i%6}">${i%2?'✿':'❀'}</span>`).join('')}</div>`;}
 function glowDots(n=9){return `<div class="story-glow-dots">${Array.from({length:n},(_,i)=>`<span class="story-glow-dot d${i%5}"></span>`).join('')}</div>`;}
 function promiseCards(items){return `<div class="story-goal-cards">${items.map(x=>`<span>${x}</span>`).join('')}</div>`;}
 function openingFrames(){
  const meadow=r.SORTIE_MAPS.regions[0];
  return [
   {duration:5000,tag:'A beginning in Clover Commons',title:'Tortie and Tangle found a wishing book.',text:'A little sneeze. A flutter of pages. Tortie and Tangle found a very ticklish wishing book!',sky:meadow.sky,art:stage([
    backdrop(meadow,.25),
    '<div class="story-ground-glow"></div>',
    petals(8),
    `<div class="story-character left protagonist enter">${tortie()}</div>`,
    `<div class="story-character right rival enter delay-2">${tortie(true)}</div>`,
    '<div class="story-book-large hover-glow">'+wishBook()+'</div>',
    `<div class="story-sparkle-band">${sparkleRow(8)}</div>`
   ])},
   {duration:5200,tag:'A lovely little wish',title:'Everyone gathered close to listen.',text:'Pip brought a flower. Puddle brought a splash. Nobody wanted this lovely afternoon to end.',sky:meadow.sky,art:stage([
    backdrop(meadow,.35),
    `<div class="story-character left protagonist wave">${tortie()}</div>`,
    `<div class="story-character right rival hover-friend">${tortie(true)}</div>`,
    `<div class="story-creature-row">${[r.SORTIE_RESCUE_ART.svg(0,0,true),r.SORTIE_RESCUE_ART.svg(0,3,true),r.SORTIE_RESCUE_ART.svg(0,8,true)].map(x=>`<span class="story-row-friend">${x}</span>`).join('')}</div>`,
    bubble('Best day ever!'),
    glowDots(8)
   ])},
   {duration:5600,tag:'One tangled wish',title:'Tangle wished their animal friends would never leave.',text:'“I wish our friends would stay forever!” whispered Tangle. Oh, crumbs. The book took that a little too literally.',sky:'#eadff6',art:stage([
    backdrop(meadow,.1),
    `<div class="story-character right rival cast">${tortie(true)}</div>`,
    `<div class="story-character left protagonist react">${tortie()}</div>`,
    '<div class="story-book-large burst">'+wishBook()+'</div>',
    ribbon(4),
    creature(0,0,false,'story-creature center captive pulse'),
    `<div class="story-sparkle-band intense">${sparkleRow(10)}</div>`
   ])},
   {duration:5600,tag:'Ten habitats under a spell',title:'Purple ribbons swept through every world.',text:'Whoosh! The wish raced across ten habitats, tying little lavender bows around paws, wings, and whiskers.',sky:'#eef2ff',art:stage([
    '<div class="story-world-trail illustrated">'+r.SORTIE_MAPS.regions.slice(0,10).map((region,idx)=>`<span class="story-world-chip chip${idx%5}" style="--portal-color:${region.sky}">${r.SORTIE_RESCUE_ART.svg(idx,idx%10,false)}</span>`).join('')+'</div>',
    ribbon(5),
    `<div class="story-creature-row">${[r.SORTIE_RESCUE_ART.svg(0,0,false),r.SORTIE_RESCUE_ART.svg(1,2,false),r.SORTIE_RESCUE_ART.svg(4,0,false),r.SORTIE_RESCUE_ART.svg(8,5,false)].map(x=>`<span class="story-row-friend">${x}</span>`).join('')}</div>`,
    '<div class="story-portal-beam"></div>'
   ])},
   {duration:5200,tag:'Tortie begins the adventure',title:'“We’ll untangle this—gently, together.”',text:'“One knot at a time,” said Tortie. Match three animal friends, solve eight levels, and bring one friend home.',sky:meadow.sky,art:stage([
    backdrop(meadow,.65),
    `<div class="story-character left protagonist stride">${tortie()}</div>`,
    creature(0,0,true,'story-creature right free cheer'),
    promiseCards(['Match 3','Free a friend','Restore each habitat']),
    petals(10),
    `<div class="story-sparkle-band">${sparkleRow(9)}</div>`
   ])}
  ];
 }
 function rescueFrames(w,i){
  const a=r.SORTIE_RESCUE_ART.casts[w][i],region=r.SORTIE_MAPS.regions[w],restore=Math.min(1,(i+1)/10);
  const list=[
   {duration:5000,tag:`${region.name} · Rescue ${i+1} / 10`,title:`${a.name} is almost free.`,text:`Tortie finds ${a.name} behind one last bow. “Hold still, little friend. I have just the paws for this!”`,sky:region.sky,art:stage([
    backdrop(region,Math.max(.05,restore-.18)),
    `<div class="story-character left protagonist stride">${tortie()}</div>`,
    creature(w,i,false,'story-creature right captive pulse'),
    ribbon(3),
    '<div class="story-knot"><i></i><b></b></div>',
    bubble('I found you!'),
    glowDots(7),
    `<div class="story-sparkle-band">${sparkleRow(7)}</div>`
   ])},
   {duration:5400,tag:'Ribbon magic breaks apart',title:`The spell lifts from ${a.name}!`,text:`A tug, a twinkle… POP! The bow becomes a shower of petals. ${a.name} is all wiggles and wonder.`,sky:region.sky,art:stage([
    backdrop(region,Math.max(.18,restore-.08)),
    `<div class="story-character left protagonist celebrate">${tortie()}</div>`,
    `<div class="story-transformer"><div class="before">${r.SORTIE_RESCUE_ART.svg(w,i,false)}</div><div class="after">${r.SORTIE_RESCUE_ART.svg(w,i,true)}</div></div>`,
    '<div class="story-magic-ring"></div><div class="rescue-heart-burst"><i>♥</i><i>✦</i><i>♥</i><i>✿</i><i>✦</i></div>',
    ribbon(2),
    glowDots(10),
    `<div class="story-sparkle-band intense">${sparkleRow(12)}</div>`
   ])},
   {duration:4800,tag:'The whole habitat softens',title:`${region.name} brightens a little more.`,text:`Flowers peek out. Tiny wings flutter. Another little corner of the world remembers how to smile.`,sky:region.sky,art:stage([
    backdrop(region,restore),
    `<div class="story-character left protagonist wave">${tortie()}</div>`,
    creature(w,i,true,'story-creature right free cheer'),
    petals(9),
    '<div class="story-banner restore">A little more light returns</div>',
    `<div class="story-sparkle-band">${sparkleRow(8,'❀')}</div>`
   ])},
   {duration:4800,tag:'A friend returns home',title:`${a.name} is free!`,text:`${a.name} ${a.action}. This rescued friend now appears happy in your puzzles and lives freely in ${region.name}.`,sky:region.sky,art:stage([
    backdrop(region,restore),
    `<div class="story-character left protagonist wave">${tortie()}</div>`,
    creature(w,i,true,'story-creature right free hop'),
    '<div class="story-banner">Friend home again!</div>',
    bubble('A shell-sized hug!'),
    '<div class="reunion-heart">♥</div>',
    `<div class="story-sparkle-band">${sparkleRow(8)}</div>`
   ])}
  ];
  if(i===9){
   list.push({duration:5600,tag:w===9?'A new beginning':'Habitat restored',title:w===9?'Tangle listens at last.':`${region.name} feels like home again.`,text:w===9?'Tortie finds Tangle waiting in the moonblooms, unsure and sorry. For the first time, the wish feels ready to be understood instead of held onto.':r.SORTIE_RESCUE.finales[w],sky:region.sky,art:stage([
    backdrop(region,1),
    `<div class="story-character left protagonist hug ${w===9?'finale':''}">${tortie()}</div>`,
    w===9?`<div class="story-character right rival soften">${tortie(true)}</div>`:'',
    friendLine(w),
    w===9?'<div class="story-banner restore">The last ribbon loosens</div>':'<div class="story-banner restore">Habitat restored!</div>',
    petals(12),
    `<div class="story-sparkle-band intense">${sparkleRow(14)}</div>`
   ])});
   if(w===9)list.push({duration:6400,tag:'The wish becomes a welcome',title:'A wish made right',text:'Tangle finally sees what Tortie has seen all along: friendship is not something to trap, but something to care for and trust. The siblings hug, untie the last ribbon, and let every world breathe freely again.',sky:region.sky,art:stage([
    backdrop(region,1),
    `<div class="story-character left protagonist hug finale">${tortie()}</div>`,
    `<div class="story-character right rival soften">${tortie(true)}</div>`,
    friendLine(w),
    '<div class="story-hug-heart">❤</div>',
    promiseCards(['Every habitat restored','Every friend home','The story ends softly']),
    `<div class="story-sparkle-band intense">${sparkleRow(16,'❀')}</div>`
   ])});
  }
  return list;
 }
 function init(h){
  hooks=h;
  const d=document.createElement('dialog');
  d.id='storyDialog';d.className='modal';d.setAttribute('aria-labelledby','storyTitle');
  d.innerHTML='<section class="dialog story-dialog story-animated"><div class="story-top"><span id="storyPage"></span><div class="story-controls"><button id="storyPause" class="btn secondary" type="button">Pause</button><button id="storySkip" class="btn secondary" type="button">Skip scene</button></div></div><div class="story-progress"><span id="storyProgressBar"></span></div><div class="story-stage" id="storyStage" aria-hidden="true"></div><p class="journey-eyebrow" id="storyTag"></p><h2 id="storyTitle" tabindex="-1"></h2><p id="storyText"></p><button id="storyNext" class="btn" type="button">Next →</button></section>';
  document.body.append(d);
  $('storySkip').onclick=finish;
  const audio=document.createElement('button');audio.id='storyAudio';audio.className='btn secondary';audio.textContent='♪ Enable sound';audio.onclick=()=>hooks.enableAudio?.();d.querySelector('.story-controls').prepend(audio);
  $('storyPause').onclick=()=>{
   paused=!paused;$('storyPause').textContent=paused?'Resume':'Pause';
   d.classList.toggle('scene-paused',paused);
   if(paused){clearTimeout(autoTimer);remaining=Math.max(300,remaining-(performance.now()-frameStarted));}
   else scheduleAdvance(remaining||currentFrame().duration||8800,false);
   notifyAudio();
  };
  $('storyNext').onclick=advance;
  d.addEventListener('cancel',e=>{e.preventDefault();finish();});
 }
 function notifyAudio(){hooks.audio?.({kind:frames[0]?.tag==='A beginning in Clover Commons'?'opening':'rescue',index:position,paused});}
 function currentFrame(){return frames[position]||{};}
 function scheduleAdvance(ms,restart=true){
  clearTimeout(autoTimer);frameStarted=performance.now();remaining=ms;
  if(restart){
   const bar=$('storyProgressBar');bar.style.animation='none';bar.getBoundingClientRect();
   bar.style.animation=`story-timeline ${ms}ms linear both`;
  }
  if(!r.matchMedia('(prefers-reduced-motion: reduce)').matches)autoTimer=setTimeout(()=>{if(!paused)advance();},ms);
 }
 function show(f,cb){clearTimeout(autoTimer);frames=f;position=0;done=cb;paused=false;remaining=0;const d=$('storyDialog');d.classList.remove('scene-paused');draw();hooks.open('storyDialog');}
 function draw(){
  const f=currentFrame(),el=$('storyStage');
  el.className='story-stage '+(f.kind||'')+' '+(frames.length===5&&frames[0].tag==='A beginning in Clover Commons'?'opening-shot-':'rescue-shot-')+position;
  el.innerHTML=f.art;
  el.style.background=f.sky||'#e8efce';
  $('storyTitle').textContent=f.title||'';
  $('storyText').textContent=f.text||'';
  $('storyTag').textContent=f.tag||'Tortie & the tangled wish';
  $('storyPage').textContent=`${position+1} / ${frames.length}`;
  $('storyNext').textContent=position===frames.length-1?'Continue adventure':'Next →';
  $('storyPause').textContent='Pause';
  $('storyDialog').classList.remove('scene-paused');
  $('storyTitle').focus({preventScroll:true});
  scheduleAdvance(Math.max(8600,f.duration||0));notifyAudio();
 }
 function advance(){clearTimeout(autoTimer);if(position<frames.length-1){position++;paused=false;draw();}else finish();}
 function finish(){hooks.audio?.(null);clearTimeout(autoTimer);paused=false;$('storyDialog').classList.remove('scene-paused');hooks.close('storyDialog');const cb=done;done=null;cb?.();}
 function opening(cb){show(openingFrames(),cb);}
 function rescue(w,i,cb){show(rescueFrames(w,i),cb);}
 r.SORTIE_SCENES={init,opening,rescue};
})(window);
