/* Shelf & Sprout UI. Offline, accessible, no account or tracking. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const GOODS=Object.fromEntries(window.SHELF_GOODS.map(x=>[x.id,x]));
 const key='shelf-and-sprout-save-v3',LEVEL_COUNT=window.SHELF_LEVEL_COUNT;
 const chapters=[[1,36,'Original'],[37,60,'Hard'],[61,90,'Expert'],[91,120,'Master'],[121,140,'Remix I'],[141,160,'Remix II'],[161,180,'Remix III']];
 let chapter=0;
 const dayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 function read(){try{return JSON.parse(localStorage.getItem(key)||localStorage.getItem('shelf-and-sprout-save-v2')||'{}');}catch{return {};}}
 let prefs=read();
 let level=Math.min(LEVEL_COUNT,Math.max(1,Number(prefs.level)||1));
 let unlocked=Math.min(LEVEL_COUNT,Math.max(1,Number(prefs.unlocked)||1));
 let timed=Boolean(prefs.timed), mode=['campaign','daily','surprise'].includes(prefs.mode)?prefs.mode:'campaign';
 let bestScore=Number(prefs.bestScore)||0;
 let seed=Number.isFinite(Number(prefs.seed))?Number(prefs.seed):null;
 if(mode==='daily'&&prefs.dailyDate!==dayKey()){const d=dayKey();level=(window.SHELF_HASH(d)%LEVEL_COUNT)+1;seed=window.SHELF_HASH('daily-'+d);prefs.session=null;prefs.history=[];}
 let dailyDate=mode==='daily'?dayKey():null;
 let game=new window.ShelfEngine(level,timed,seed,mode);
 if([2,3].includes(prefs.version) && prefs.session && prefs.session.board){
  try{const expanded=prefs.session.board.length<game.config.shelves;game.restore(window.SHELF_UPGRADE(prefs.session,game.config.shelves));if(Array.isArray(prefs.history))game.history=prefs.history.map(h=>window.SHELF_UPGRADE(h,game.config.shelves)).filter(Boolean).slice(-100);if(expanded)game.message='Your saved game gained empty shelves. Restart for the larger stocked puzzle.';}catch(e){game=new window.ShelfEngine(level,timed,seed,mode);}
 }
 let soundOn=Boolean(prefs.sound),musicOn=prefs.music!==false;
 const soundtrack=new window.ShelfAudio($('backgroundMusic'));
 soundtrack.onChange=updateMusicButton;
 let selected=null,hint=null,toastTimer=null,dialogShown=false,pointerStart=null,suppressClickUntil=0;
 const board=$('board'),boardShell=$('boardShell');
 const attach=(id,fn)=>$(id).addEventListener('click',fn);
 function save(){
  try{localStorage.setItem(key,JSON.stringify({version:3,level,unlocked,timed,mode,seed:game.seed,dailyDate,bestScore,sound:soundOn,music:musicOn,session:game.snapshot(),history:game.history.slice(-75)}));}
  catch(e){/* privacy mode may disable local storage */}
 }
 function clearSelections(){selected=null;hint=null;}
 function makeProduct(id,s,c){
  const item=GOODS[id],el=document.createElement('button');el.type='button';
  el.className='product';el.dataset.s=s;el.dataset.c=c;el.draggable=false;el.disabled=game.isLocked(s);
  const beneath=game.behind(s),pocket=game.board[s].front.length===1;
  el.setAttribute('aria-label',`Shelf ${s+1}, slot ${c+1}: ${game.isLocked(s)?'locked':item?item.label:'empty'}${beneath?(pocket?', hidden mystery stock':', '+beneath+' hidden shelf '+(beneath===1?'row':'rows')):''}`);
  if(item){el.style.setProperty('--item-bg',item.color);el.innerHTML=`<span class="product-art" aria-hidden="true">${window.SHELF_ART(id)}</span>`;}
  else{el.classList.add('empty');el.innerHTML='<span class="empty-dot" aria-hidden="true">+</span>';}
  if(selected?.[0]===s&&selected?.[1]===c)el.classList.add('picked');
  if(hint?.from[0]===s&&hint?.from[1]===c)el.classList.add('hint-from');
  if(hint?.to[0]===s&&hint?.to[1]===c)el.classList.add('hint-to');
  el.addEventListener('click',()=>{if(Date.now()<suppressClickUntil)return;choose(s,c);});
  return el;
 }
 function choose(s,c){
  if(game.status!=='playing'||game.isLocked(s))return;
  if(!selected){if(!game.visible(s,c))return toast('Select a good to move first.');selected=[s,c];if(!hint||hint.from[0]!==s||hint.from[1]!==c)hint=null;render();return;}
  if(selected[0]===s&&selected[1]===c){clearSelections();render();return;}
  takeMove(selected[0],selected[1],s,c);
 }
 function takeMove(a,b,s,c){
  const res=game.move(a,b,s,c);clearSelections();
  if(!res.ok){render();toast(res.reason);return;}
  if(res.hits){chime('match');boardShell.classList.remove('celebrate');void boardShell.offsetWidth;boardShell.classList.add('celebrate');}
  if(game.status==='won')complete();
  save();render();if(game.status!=='playing')showEnd();
 }
 function complete(){
  if(mode==='campaign')unlocked=Math.max(unlocked,Math.min(LEVEL_COUNT,game.level+1));
  bestScore=Math.max(bestScore,game.score);
 }
 function formatTime(n){return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
 function render(){
  cancelDrag();
  const focused=document.activeElement?.matches('.product')?[document.activeElement.dataset.s,document.activeElement.dataset.c]:null;
  board.style.setProperty('--shelf-rows',Math.ceil(game.board.length/2));
  $('mobileLevel').textContent=`${mode==='campaign'?'Level '+game.level:mode==='daily'?'Daily':'Surprise'} · ${game.remaining} left`;
  $('levelValue').textContent=mode==='campaign'?String(game.level):mode==='daily'?'Daily':'Surprise';
  $('levelPrefix').textContent=mode==='campaign'?'Level':'';
  $('levelKind').textContent=mode==='campaign'?`${game.config.difficulty} · ${game.board.length} shelves · ${game.config.types} types · ${game.config.depth} ${game.config.depth===1?'layer':'layers'}`:mode==='daily'?`Daily puzzle · ${dailyDate}`:'A fresh, one-of-a-kind puzzle';
  $('scoreValue').textContent=game.score.toLocaleString();
  $('matchesValue').textContent=game.matches;
  $('movesValue').textContent=game.moves;
  $('bestValue').textContent=bestScore.toLocaleString();
  $('modeBadge').textContent=timed?(game.freezeSeconds?'❄️ '+formatTime(game.remainingSeconds):'⏳ '+formatTime(game.remainingSeconds)):'☁️ Relaxed';
  $('timerToggle').textContent=timed?'Switch to calm mode':'Switch to timed mode';
  $('clock').textContent=timed?formatTime(game.remainingSeconds):'∞';
  $('clockBox').classList.toggle('urgent',timed&&game.remainingSeconds<=25);
  $('remainingValue').textContent=game.remaining;
  $('message').textContent=game.message;
  $('undoBtn').disabled=!game.history.length;
  for(const b of ['hintBtn','shuffleBtn','rescueBtn'])$(b).disabled=game.status!=='playing';
  $('freezeBtn').disabled=game.status!=='playing'||!timed||game.freezeSeconds>0;
  $('levelSelectBtn').textContent=`🗺️ Levels · ${LEVEL_COUNT}`;
  const total=game.total;
  $('progressBar').style.width=`${(100*(total-game.remaining)/total).toFixed(1)}%`;
  $('progressLabel').textContent=`${Math.round(100*(total-game.remaining)/total)}% sorted`;
  board.replaceChildren();
  game.board.forEach((s,i)=>{
   const shelf=document.createElement('section');shelf.className='shelf';shelf.dataset.shelf=i;shelf.setAttribute('aria-label',`Shelf ${i+1}`);
   if(game.lastMatch.includes(i))shelf.classList.add('match-glow');
   const items=document.createElement('div');items.className='shelf-items';
   for(let c=0;c<s.front.length;c++)items.append(makeProduct(game.visible(i,c),i,c));
   const slab=document.createElement('div');slab.className='shelf-slab';
   const tag=document.createElement('span');tag.className='shelf-tag';tag.textContent=`${String(i+1).padStart(2,'0')}`;
   shelf.append(items,slab,tag);
   if(s.front.length===1){shelf.classList.add('mystery-pocket');tag.textContent='?';shelf.setAttribute('aria-label',`Mystery pocket ${i+1}`);}
   if(s.hidden.length&&s.front.length===3){const back=document.createElement('div');back.className='shelf-preview';back.setAttribute('aria-hidden','true');back.innerHTML=s.hidden[0].map(id=>'<span>'+(id?window.SHELF_ART(id):'')+'</span>').join('');shelf.prepend(back);}
   if(game.isLocked(i)){shelf.classList.add('locked');const cover=document.createElement('div');cover.className='shelf-lock';cover.innerHTML='<span aria-hidden="true">♧</span><b>'+Math.max(0,s.unlockAt-game.matches)+' matches to open</b>';shelf.append(cover);}
   if(game.lastRevealed?.includes(i))shelf.classList.add('row-reveal');
   if(s.hidden.length){const badge=document.createElement('span');badge.className='shelf-depth';badge.textContent=s.front.length===1?'? hidden':`${s.hidden.length} behind`;shelf.append(badge);}
   board.append(shelf);
  });
  setupBelts();
  $('soundBtn').textContent=soundOn?'Sound on':'Sound off';
  $('soundBtn').setAttribute('aria-pressed',String(soundOn));
  syncAudio();
  if(focused)board.querySelector(`[data-s="${focused[0]}"][data-c="${focused[1]}"]`)?.focus({preventScroll:true});
 }
 function toast(s){const e=$('toast');e.textContent=s;e.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('visible'),2000);}
 function openDialog(id){const d=$(id);for(const other of document.querySelectorAll('dialog[open]'))if(other!==d)closeDialog(other.id);d.classList.add('open');d.setAttribute('aria-hidden','false');if(!d.open)d.showModal();cancelDrag();syncAudio();}
 function closeDialog(id){const d=$(id);d.classList.remove('open');d.setAttribute('aria-hidden','true');if(d.open)d.close();syncAudio();}
 function reset(nextLevel=level,nextMode=mode,nextSeed=null){
  beltTravel=0;beltTime=0;beltPaused=false;level=nextLevel;mode=nextMode;seed=nextSeed;dailyDate=mode==='daily'?dayKey():null;
  game=new window.ShelfEngine(level,timed,seed,mode);seed=game.seed;
  clearSelections();dialogShown=false;closeDialog('endDialog');closeDialog('levelDialog');closeDialog('pauseDialog');
  save();render();
 }
 function showEnd(){
  if(dialogShown)return;dialogShown=true;const win=game.status==='won';
  $('dialogEmoji').textContent=win?'🎉':'⏳';
  $('dialogTitle').textContent=win?'Shelf sorted!':'Time is up';
  $('dialogText').textContent=win?`You cleared ${game.matches} sets in ${game.moves} moves. All yours — no ads, ever.`:'Your pantry can wait. Add a free minute or continue without a clock.';
  $('dialogScore').textContent=game.score.toLocaleString();
  $('nextBtn').textContent=win?(mode==='campaign'&&level<LEVEL_COUNT?'Next level →':'New puzzle ✨'):'Add 60 seconds';
  openDialog('endDialog');
 }
 function chooseLevelMenu(page=null){
  chapter=page??chapters.findIndex(([a,b])=>level>=a&&level<=b);
  const tabs=$('chapterTabs');tabs.replaceChildren();
  chapters.forEach(([a,b,name],i)=>{const button=document.createElement('button');button.type='button';button.textContent=`${name} ${a}–${b}`;button.className='chapter-tab';button.setAttribute('aria-pressed',String(i===chapter));button.addEventListener('click',()=>chooseLevelMenu(i));tabs.append(button);});
  const grid=$('levelGrid');grid.replaceChildren();
  const [first,last]=chapters[chapter];
  for(let l=first;l<=last;l++){
   const b=document.createElement('button');b.type='button';b.className='level-choice';
   if(l===level&&mode==='campaign')b.classList.add('current');
   b.textContent=String(l);b.title=`Level ${l} · ${window.SHELF_CONFIG(l).difficulty}`;
   b.addEventListener('click',()=>{reset(l,'campaign');toast(`Level ${l} · ${game.config.difficulty}`);});grid.append(b);
  }
  $('chapterNote').textContent=chapter>=4?'Mixed layouts every level: horizontal and vertical belts, center lanes and mystery pockets. Later remixes add speed, reversals and deeper hidden stock.':'Original sorting puzzles. Choose any level to replay.';
  openDialog('levelDialog');
 }
 attach('newBtn',()=>{if(game.moves&&game.status==='playing'&&!confirm('Restart this puzzle from the beginning?'))return;reset(level,mode,game.seed);});
 attach('hintBtn',()=>{hint=game.hint();selected=null;render();save();toast(hint?'Move the gold product into the green space.':'Try Shuffle or Rescue to open a fresh path.');});
 attach('undoBtn',()=>{if(game.undo()){clearSelections();save();render();}else toast('Nothing to undo yet.');});
 attach('shuffleBtn',()=>{game.shuffleVisible();clearSelections();if(game.status==='won')complete();save();render();if(game.status==='won')showEnd();});
 attach('rescueBtn',()=>{if(game.rescue()){clearSelections();if(game.status==='won')complete();save();render();if(game.status==='won')showEnd();}else toast('No rescue available. Try a different move.');});
 attach('freezeBtn',()=>{if(game.freeze())toast('❄️ Time frozen for 25 seconds!');save();render();});
 attach('timerToggle',()=>{timed=!timed;game.timed=timed;game.freezeSeconds=0;game.remainingSeconds=Math.max(60,game.remainingSeconds);save();render();toast(timed?'A little challenge.':'No clock. Take your time.');});
 attach('nextBtn',()=>{if(game.status==='won'&&mode==='campaign'&&level<LEVEL_COUNT)reset(level+1,'campaign');else if(game.status==='won')reset(37+Math.floor(Math.random()*(LEVEL_COUNT-36)),'surprise',(Math.random()*4294967295)>>>0);else{game.status='playing';game.remainingSeconds=60;game.assists++;dialogShown=false;closeDialog('endDialog');save();render();}});
 attach('dialogRelaxed',()=>{timed=false;game.timed=false;if(game.status==='lost'){game.status='playing';dialogShown=false;closeDialog('endDialog');save();render();}else reset(level,mode,game.seed);toast('Relaxed mode enabled.');});
 attach('campaignBtn',()=>{reset(Math.min(level,unlocked),'campaign');toast('Campaign mode.');});
 attach('dailyBtn',()=>{const d=dayKey();const n=(window.SHELF_HASH(d)%LEVEL_COUNT)+1;reset(n,'daily',window.SHELF_HASH('daily-'+d));toast('Today’s puzzle is ready.');});
 attach('surpriseBtn',()=>{reset(37+Math.floor(Math.random()*(LEVEL_COUNT-36)),'surprise',(Math.random()*4294967295)>>>0);toast('Fresh puzzle!');});
 attach('levelSelectBtn',()=>chooseLevelMenu());
 attach('hardBtn',()=>chooseLevelMenu(1));
 attach('closeLevelBtn',()=>closeDialog('levelDialog'));
 attach('howBtn',()=>openDialog('rulesDialog'));
 attach('closeRulesBtn',()=>closeDialog('rulesDialog'));
 for(const id of ['rulesDialog','levelDialog'])$(id).addEventListener('click',e=>{if(e.target===$(id))closeDialog(id);});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){for(const id of ['rulesDialog','levelDialog'])closeDialog(id);clearSelections();render();}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!document.querySelector('dialog[open]')){e.preventDefault();$('undoBtn').click();}
 });
 // Keep the original grab point, capture the pointer, and animate every release.
 let settlingDrag=null;
 const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 function clearDropMarks(){board.querySelectorAll('.drag-over,.drop-blocked').forEach(b=>b.classList.remove('drag-over','drop-blocked'));}
 function cleanDrag(p){if(!p)return;p.animation?.cancel();p.swapAnimation?.cancel();p.ghost?.remove();p.swapGhost?.remove();p.target?.classList.remove('dragging');p.button.classList.remove('dragging');clearDropMarks();if(board.hasPointerCapture?.(p.id))board.releasePointerCapture(p.id);}
 function cancelDrag(){const p=pointerStart,q=settlingDrag;pointerStart=null;settlingDrag=null;cleanDrag(p);cleanDrag(q);}
 function dropTarget(x,y){return document.elementFromPoint(x,y)?.closest('#board .product');}
 function dragPosition(p,x,y){p.left=x-p.offsetX;p.top=y-p.offsetY;p.ghost.style.transform=`translate3d(${p.left}px,${p.top}px,0)`;}
 board.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.product');if(pointerStart||settlingDrag||!e.isPrimary||!b||b.disabled||game.status!=='playing'||e.button!==0||!game.visible(+b.dataset.s,+b.dataset.c))return;
  const r=b.querySelector('.product-art').getBoundingClientRect();
  pointerStart={s:+b.dataset.s,c:+b.dataset.c,x:e.clientX,y:e.clientY,id:e.pointerId,button:b,active:false,width:r.width,height:r.height,offsetX:e.clientX-r.left,offsetY:e.clientY-r.top};
 });
 document.addEventListener('pointermove',e=>{
  const p=pointerStart;if(!p||p.id!==e.pointerId)return;
  if(!p.active&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>6){
   board.setPointerCapture(e.pointerId);p.active=true;p.ghost=document.createElement('div');p.ghost.className='drag-ghost';p.ghost.setAttribute('aria-hidden','true');p.ghost.innerHTML=window.SHELF_ART(game.visible(p.s,p.c));
   p.ghost.style.width=p.width+'px';p.ghost.style.height=p.height+'px';document.body.append(p.ghost);p.button.classList.add('dragging');
  }
  if(p.active){e.preventDefault();dragPosition(p,e.clientX,e.clientY);clearDropMarks();const t=dropTarget(e.clientX,e.clientY);if(t)t.classList.add(game.moveError(p.s,p.c,+t.dataset.s,+t.dataset.c)?'drop-blocked':'drag-over');}
 },{passive:false});
 async function finishDrag(p,t,cancelled=false){
  pointerStart=null;
  if(!p.active){cleanDrag(p);return;}
  settlingDrag=p;suppressClickUntil=Date.now()+500;clearDropMarks();
  const error=cancelled||!t?'Drop onto an available slot.':game.moveError(p.s,p.c,+t.dataset.s,+t.dataset.c);
  const destination=error?p.button:t;
  const r=destination.getBoundingClientRect();
  const art=destination.querySelector('.product-art')?.getBoundingClientRect();
  const x=art?art.left:r.left+(r.width-p.width)/2,y=art?art.top:r.top+(r.height-p.height)/2;
  const duration=reducedMotion()?0:error?280:150;
  if(!error&&art){
   p.target=t;t.classList.add('dragging');p.swapGhost=document.createElement('div');p.swapGhost.className='drag-ghost settling';p.swapGhost.setAttribute('aria-hidden','true');p.swapGhost.innerHTML=window.SHELF_ART(game.visible(+t.dataset.s,+t.dataset.c));
   p.swapGhost.style.width=art.width+'px';p.swapGhost.style.height=art.height+'px';document.body.append(p.swapGhost);
   const home=p.button.querySelector('.product-art').getBoundingClientRect();
   p.swapAnimation=p.swapGhost.animate([{transform:`translate3d(${art.left}px,${art.top}px,0)`},{transform:`translate3d(${home.left}px,${home.top}px,0)`}],{duration,easing:'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  }
  p.ghost.classList.add('settling');
  p.animation=p.ghost.animate([{transform:`translate3d(${p.left}px,${p.top}px,0)`},{transform:`translate3d(${x}px,${y}px,0)`}],{duration,easing:error?'cubic-bezier(.22,.8,.25,1)':'cubic-bezier(.2,.7,.3,1)',fill:'forwards'});
  try{await p.animation.finished;}catch{return;}
  if(settlingDrag!==p)return;
  settlingDrag=null;cleanDrag(p);
  if(error){if(!cancelled&&(!t||t!==p.button))toast(error);return;}
  takeMove(p.s,p.c,+t.dataset.s,+t.dataset.c);
 }
 document.addEventListener('pointerup',e=>{const p=pointerStart;if(p?.id===e.pointerId)finishDrag(p,dropTarget(e.clientX,e.clientY));});
 document.addEventListener('pointercancel',e=>{const p=pointerStart;if(p?.id===e.pointerId)finishDrag(p,null,true);});
 // Touch starts with implicit capture on the product. Moving capture to the
 // board emits a bubbling loss event from that product, not a cancelled drag.
 // Only a loss from the board itself ends the gesture.
 board.addEventListener('lostpointercapture',e=>{const p=pointerStart;if(e.target===board&&p?.id===e.pointerId)finishDrag(p,null,true);});
 window.addEventListener('blur',cancelDrag);window.addEventListener('resize',cancelDrag);
 // Conveyor shelves keep stable engine identities while their DOM positions travel.
 let beltTravel=0,beltTime=0,beltPaused=false,beltLast=0,beltTracks=[];
 function setupBelts(){
  const cfg=game.config.conveyor;beltTracks=[];board.classList.toggle('conveyor-board',!!cfg);board.classList.remove('vertical-board');
  $('beltControls').hidden=!cfg;if(!cfg)return;$('beltPause').hidden=!cfg.lanes;$('beltStep').hidden=!cfg.lanes;$('beltControls').querySelector('span').textContent=cfg.lanes?'↔ Moving stock · mystery mix':'? Mystery pockets · reveal one at a time';
  const vertical=['vertical','center'].includes(cfg.axis),pocketCount=game.board.filter(s=>s.front.length===1).length;
  board.classList.toggle('vertical-board',vertical);
  const groups=cfg.lanes===0?[]:cfg.lanes===1?[[2,3,4]]:[[2,3,4],[7,8,9]];
  groups.forEach((ids,lane)=>{
   const shelves=ids.map(i=>board.querySelector(`[data-shelf="${i}"]`));
   const track=document.createElement('section');track.className='conveyor-track';track.dataset.axis=vertical||cfg.axis==='mixed'&&lane===1?'vertical':'horizontal';track.setAttribute('aria-label',`Conveyor ${lane+1} ${track.dataset.axis}`);
   board.insertBefore(track,shelves[0]);shelves.forEach(el=>track.append(el));beltTracks.push(track);
  });
  const pockets=[...board.querySelectorAll('.mystery-pocket')];
  if(pockets.length){const tray=document.createElement('section');tray.className='pocket-tray';tray.setAttribute('aria-label','Mystery pockets: move the front item to reveal the next');pockets.forEach(s=>tray.append(s));board.append(tray);}
  const stationary=[...board.children].filter(s=>s.classList.contains('shelf'));
  let rows=Math.ceil(stationary.length/2)+groups.length+(pocketCount?1:0);if(cfg.axis==='mixed'){beltTracks[1].style.gridRow='span 2';rows++;}
  if(vertical){rows=Math.ceil(stationary.length/(cfg.lanes===2?1:2));beltTracks.forEach((t,i)=>{t.style.gridColumn=cfg.lanes===2?(i===0?'1':'3'):cfg.axis==='center'?'2':'1';t.style.gridRow=`1 / span ${rows}`;});stationary.forEach((s,i)=>{s.style.gridColumn=cfg.lanes===2?'2':cfg.axis==='center'?(i%2?'3':'1'):String(2+i%2);s.style.gridRow=String(1+Math.floor(i/(cfg.lanes===2?1:2)));});rows+=pocketCount?1:0;}
  board.style.setProperty('--shelf-rows',rows);
  $('beltPause').textContent=beltPaused?'▶ Run belts':'Ⅱ Hold belts';
  if(hint){const lane=beltTracks.findIndex(t=>t.querySelector(`[data-shelf="${hint.from[0]}"]`));if(lane>=0){const t=beltTracks[lane],i=[...t.children].findIndex(s=>+s.dataset.shelf===hint.from[0]);beltTravel=(1-i)*((t.dataset.axis==='vertical'?t.clientHeight:t.clientWidth)/2)*(lane%2?-1:1);}}
  positionBelts();
 }
 function positionBelts(){
  beltTracks.forEach((track,lane)=>{
   const vertical=track.dataset.axis==='vertical',cell=(vertical?track.clientHeight:track.clientWidth)/2,total=cell*3,direction=lane%2?-1:1;
   [...track.children].forEach((s,i)=>{const x=((i*cell+beltTravel*direction)%total+total)%total-cell;
    s.style.width=(vertical?track.clientWidth-12:cell-12)+'px';s.style.height=vertical?(cell-12)+'px':'';s.style.transform=vertical?`translate3d(6px,${x+6}px,0)`:`translate3d(${x+6}px,0,0)`;
   });
  });
 }
 function beltFrame(now){
  const dt=beltLast?Math.min(.05,(now-beltLast)/1000):0;beltLast=now;
  if(game.config.conveyor&&!beltPaused&&!pointerStart&&!settlingDrag&&!selected&&!hint&&!document.hidden&&!document.querySelector('dialog[open]')&&game.status==='playing'&&!reducedMotion()){
   const cfg=game.config.conveyor;
   // Smooth reversals in Overdrive, using only active playing time.
   beltTime+=dt;beltTravel+=dt*cfg.speed*(cfg.reverse&&Math.floor(beltTime/12)%2?-1:1);positionBelts();
  }
  requestAnimationFrame(beltFrame);
 }
 attach('beltPause',()=>{beltPaused=!beltPaused;$('beltPause').textContent=beltPaused?'▶ Run belts':'Ⅱ Hold belts';});
 attach('beltStep',()=>{if(pointerStart||settlingDrag)return;clearSelections();beltTravel+=(beltTracks[0]?(beltTracks[0].dataset.axis==='vertical'?beltTracks[0].clientHeight:beltTracks[0].clientWidth):300)/2;render();toast('Next shelves brought into reach.');});
 board.addEventListener('focusin',e=>{if(!e.target.closest('.conveyor-track')||!e.target.matches(':focus-visible'))return;beltPaused=true;$('beltPause').textContent='▶ Run belts';const track=e.target.closest('.conveyor-track'),lane=beltTracks.indexOf(track),i=[...track.children].indexOf(e.target.closest('.shelf'));beltTravel=(1-i)*((track.dataset.axis==='vertical'?track.clientHeight:track.clientWidth)/2)*(lane%2?-1:1);positionBelts();track.scrollLeft=0;});
 requestAnimationFrame(beltFrame);
 let clockTicks=0;
 setInterval(()=>{
  if(game.status!=='playing'||!timed||document.hidden||document.querySelector('dialog[open]'))return;
  game.tick();$('clock').textContent=formatTime(game.remainingSeconds);
  $('modeBadge').textContent=game.freezeSeconds?'❄️ '+formatTime(game.remainingSeconds):'⏳ '+formatTime(game.remainingSeconds);
  $('clockBox').classList.toggle('urgent',game.remainingSeconds<=25);$('freezeBtn').disabled=game.freezeSeconds>0;
  if(++clockTicks%10===0)save();
  if(game.status!=='playing'){save();render();showEnd();}
 },1000);
 function updateMusicButton(){
  const playing=soundtrack.playing,starting=soundtrack.state==='starting';
  $('musicBtn').textContent=playing?'♫ Music on':starting?'♫ Starting':'♫ Play';
  $('musicBtn').setAttribute('aria-pressed',String(playing));
  $('musicBtn').setAttribute('aria-label',playing?'Pause background music':'Play background music');
  $('musicBtn').title=playing?'Pause background music':'Tap to play background music';
  $('musicBtn').dataset.state=soundtrack.state;
 }
 function syncAudio(gesture=false){return soundtrack.setPlaying(musicOn&&!document.hidden&&game.status==='playing'&&!document.querySelector('dialog[open]'),{gesture});}
 function chime(){if(soundOn)soundtrack.chime();}
 function unlockAudio(e){
  if(e.target.closest?.('#musicBtn'))return;
  if(soundOn)soundtrack.unlock();
  syncAudio(true);
 }
 // Completed taps are activation gestures on iPhone; touch-down alone is not.
 document.addEventListener('click',unlockAudio);
 document.addEventListener('touchend',unlockAudio,{passive:true});
 document.addEventListener('keydown',unlockAudio);
 attach('musicBtn',()=>{
  musicOn=!(soundtrack.playing||soundtrack.state==='starting');
  if(soundOn)soundtrack.unlock();
  syncAudio(true).then(playing=>{if(musicOn&&!playing&&['blocked','error'].includes(soundtrack.state))toast('Audio could not start. Tap Play again, or open this game in Safari.');});
  save();
 });
 attach('viewBtn',()=>{const details=document.body.classList.toggle('phone-details');$('viewBtn').textContent=details?'Full board':'Details';$('viewBtn').setAttribute('aria-pressed',String(details));});
 attach('soundBtn',()=>{soundOn=!soundOn;render();save();if(soundOn)soundtrack.unlock().then(()=>chime('match'));});
 attach('pauseBtn',()=>openDialog('pauseDialog'));attach('resumeBtn',()=>closeDialog('pauseDialog'));
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{d.classList.remove('open');d.setAttribute('aria-hidden','true');syncAudio();});
 $('endDialog').addEventListener('cancel',e=>e.preventDefault());
 board.addEventListener('keydown',e=>{const b=e.target.closest('.product');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const all=[...board.querySelectorAll('.product:not(:disabled)')],i=all.indexOf(b),columns=getComputedStyle(board).gridTemplateColumns.split(' ').length,delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3*columns,ArrowDown:3*columns}[e.key];all[Math.max(0,Math.min(all.length-1,i+delta))]?.focus();});
 document.addEventListener('visibilitychange',()=>{save();cancelDrag();syncAudio();});window.addEventListener('pagehide',()=>{save();cancelDrag();soundtrack.setPlaying(false);});window.addEventListener('pageshow',()=>syncAudio());
 $('brandMark').innerHTML=window.SHELF_MARK();
 render();save();if(game.status!=='playing')showEnd();
})();
