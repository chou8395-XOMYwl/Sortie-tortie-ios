/* Sortie-Tortie UI. Offline, accessible, no account or tracking. */
(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 const GOODS=Object.fromEntries(window.SHELF_GOODS.map(x=>[x.id,x]));
 const APP_VERSION='7.15.1';
 const key='shelf-and-sprout-save-v5',LEVEL_COUNT=window.SHELF_LEVEL_COUNT;
 const chapters=[[1,36,'Original'],[37,60,'Hard'],[61,90,'Expert'],[91,120,'Master'],[121,140,'Remix I'],[141,160,'Remix II'],[161,180,'Remix III'],...Array.from({length:10},(_,w)=>[181+w*62,242+w*62,window.SHELF_CONFIG(181+w*62).difficulty]),...Array.from({length:4},(_,w)=>[801+w*80,880+w*80,window.SHELF_CONFIG(801+w*80).difficulty])];
 let chapter=0;
 const progress=window.SHELF_PROGRESS, rescues=window.SORTIE_RESCUE, animalIds=window.SHELF_GOODS.slice(0,10).map(g=>g.id);
 let storyIntroSeen=false,storySeen=new Set();
 let lastWide=false,fitFrame=0;
 let page='map',elapsed=0,eligible=true,clockLast=performance.now();
 const dayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');};
 function read(){try{const value=JSON.parse(localStorage.getItem(key)||localStorage.getItem('shelf-and-sprout-save-v4')||localStorage.getItem('shelf-and-sprout-save-v3')||localStorage.getItem('shelf-and-sprout-save-v2')||'{}');return value&&typeof value==='object'&&!Array.isArray(value)?value:{};}catch{return {};}}
 let prefs=read();
 let shop=window.SORTIE_SHOP.clean(prefs.shop);window.SORTIE_SHOP.set(shop);
 const seenMechanics=new Set(Array.isArray(prefs.seenMechanics)?prefs.seenMechanics:[]);
 let importingProgress=false,hapticsOn=prefs.haptics!==false;
 let tortieProfile=window.SORTIE_TORTIE.setProfile(prefs.tortieProfile||{});
 let tortieLevel=Number.isInteger(prefs.tortieLevel)&&prefs.tortieLevel>=1&&prefs.tortieLevel<=LEVEL_COUNT?prefs.tortieLevel:(Number(prefs.level)||1),mapCompanion=null;
 let level=Math.min(LEVEL_COUNT,Math.max(1,Math.floor(Number(prefs.level))||1));
 let unlocked=Math.min(LEVEL_COUNT,Math.max(1,Math.floor(Number(prefs.unlocked))||1));
 let timed=true, mode=['campaign','daily','surprise'].includes(prefs.mode)?prefs.mode:'campaign';
 let bestScore=Number(prefs.bestScore)||0;
 let medals=prefs.medals&&typeof prefs.medals==='object'&&!Array.isArray(prefs.medals)?Object.fromEntries(Object.entries(prefs.medals).filter(([n,v])=>v===true&&+n>=181&&+n<=LEVEL_COUNT)):{};
 // Before v4.3, saves tracked only the furthest unlocked level. Approximate
 // historic completions once so existing players keep their earned rewards.
 // New saves record every distinct cleared level, including replayed chapters.
 const oldCompleted=Array.from({length:Math.max(0,unlocked-1)},(_,i)=>i+1);
 let clearedLevels=new Set(Array.isArray(prefs.clearedLevels)
   ?prefs.clearedLevels.filter(x=>Number.isInteger(x)&&x>=1&&x<=LEVEL_COUNT)
   :oldCompleted);
 if(unlocked===800&&clearedLevels.has(800))unlocked=801;
 storyIntroSeen=prefs.storyIntroSeen===true;storySeen=new Set(Array.isArray(prefs.storySeen)?prefs.storySeen.filter(x=>Number.isInteger(x)&&x>=0&&x<140):Array.from({length:140},(_,i)=>i).filter(i=>rescues.freed(clearedLevels,Math.floor(i/10),i%10)));
 let records=progress.sanitize(prefs.levelRecords);
 for(const n of clearedLevels)if(!records[n])records[n]={stars:1,bestSeconds:null};
 elapsed=Number.isFinite(prefs.runSeconds)&&prefs.runSeconds>=0?prefs.runSeconds:0;eligible=prefs.runEligible!==false&&(!prefs.session||Number.isFinite(prefs.runSeconds)||prefs.session.moves===0&&prefs.session.remaining===prefs.session.total);
 let petArtPref=['classic','birds','cameo','dogs'].includes(prefs.petArtPref)?prefs.petArtPref:'cameo';
 let seed=Number.isFinite(Number(prefs.seed))?Number(prefs.seed):null;
 if(mode==='daily'&&prefs.dailyDate!==dayKey()){const d=dayKey();level=(window.SHELF_HASH(d)%LEVEL_COUNT)+1;seed=window.SHELF_HASH('daily-'+d);prefs.session=null;prefs.history=[];}
 let dailyDate=mode==='daily'?dayKey():null;
 let game=new window.ShelfEngine(level,timed,seed,mode);
 if((prefs.version===9) && prefs.session && prefs.session.board && (level<=180||prefs.version>=5)){
  try{const expanded=prefs.session.board.length<game.config.shelves;game.restore(window.SHELF_UPGRADE(prefs.session,game.config.shelves));if(Array.isArray(prefs.history))game.history=prefs.history.map(h=>window.SHELF_UPGRADE(h,game.config.shelves)).filter(Boolean).slice(-100);if(expanded)game.message='Your saved game gained empty shelves. Restart for the larger stocked puzzle.';}catch(e){game=new window.ShelfEngine(level,timed,seed,mode);}
 }
 if(prefs.version!==9){elapsed=0;eligible=true;}
 let soundOn=prefs.sound!==false,musicOn=prefs.music!==false;
 const soundtrack=new window.ShelfAudio($('backgroundMusic'));
 let sceneFrame=null;const storyAudio=new window.SORTIE_STORY_AUDIO(soundtrack.effects);
 soundtrack.setVolume(prefs.volume??.75);
 $('volumeRange').value=Math.round(soundtrack.volume*100);
 $('volumeValue').textContent=Math.round(soundtrack.volume*100)+'%';
 soundtrack.setWorld(level);
 soundtrack.onChange=updateMusicButton;
 let selected=null,hint=null,toastTimer=null,dialogShown=false,pointerStart=null,suppressClickUntil=0;
 const board=$('board'),boardShell=$('boardShell');
 const attach=(id,fn)=>$(id).addEventListener('click',fn);

 function completedCampaignLevels(){return clearedLevels.size;}
 function petCameoUnlocked(){return completedCampaignLevels()>=Math.ceil(LEVEL_COUNT*0.2);}
 function fullDogUnlocked(){return completedCampaignLevels()>=Math.ceil(LEVEL_COUNT*0.5);}
 function birdArtUnlocked(){return completedCampaignLevels()>=80;}
 function effectivePetArtMode(){if(petArtPref==='classic')return 'classic';if(petArtPref==='birds'&&birdArtUnlocked())return 'birds';if(birdArtUnlocked()&&!petCameoUnlocked())return 'birds';return fullDogUnlocked()?(petArtPref==='dogs'?'dogs':'cameo'):(petCameoUnlocked()?'cameo':'classic');}
 function applyPetArtMode(){if(window.SHELF_SET_ART_MODE)window.SHELF_SET_ART_MODE(effectivePetArtMode());}
 function rescueWorld(){return Math.floor((level-1)/80);}
 function goodsLabel(id){return window.SORTIE_RESCUE_ART.casts[rescueWorld()][animalIds.indexOf(id)]?.name||id;}
 function animalArt(id){const w=rescueWorld(),i=animalIds.indexOf(id);return i<0?'':window.SORTIE_RESCUE_ART.svg(w,i,rescues.freed(clearedLevels,w,i));}
 function petProgressMarkup(compact=false,w=rescueWorld(),interactive=false){
  const count=rescues.count(clearedLevels,w),next=rescues.next(clearedLevels,w),cast=window.SORTIE_RESCUE_ART.casts[w];
  const friendCard=(a,i)=>{
   const freed=rescues.freed(clearedLevels,w,i),tag=interactive?'button':'div',levelToFree=w*80+(i+1)*8;
   return `<${tag} class="rescue-friend ${freed?'freed':''} ${interactive?'rescue-friend-action':''}" ${interactive?`type="button" data-rescue="${w*10+i}" ${freed?'':'disabled'} aria-label="${freed?'Replay the rescue of ':'Unlock the rescue of '}${a.name}${freed?'':' at level '+levelToFree}"`:''}>${window.SORTIE_RESCUE_ART.svg(w,i,freed)}<span class="rescue-friend-name">${a.name}</span><span class="rescue-friend-meta">${freed?(interactive?'↻ Replay story':'Home again ♥'):'Returns at level '+levelToFree}</span><span class="rescue-friend-blurb">${freed?a.action:'Still tucked in ribbon magic'}</span></${tag}>`;
  };
  return `<section class="rescue-progress" aria-label="Animal rescue progress"><h3>${count} / 10 friends free</h3><p>${next?cast[next.index].name+' is still wrapped in ribbon magic · '+next.remaining+' more levels to bring them home.':'Every friend is free. The habitat feels peaceful and whole again.'}</p><progress max="10" value="${count}" aria-label="${count} of 10 animals rescued"></progress>${compact?'':`<div class="rescue-grid">${cast.map(friendCard).join('')}</div>`}</section>`;
 }
 function showPetProgress(){
  $('toggleDogArt').hidden=true;
  const host=$('petProgressContent');
  host.innerHTML='<button class="btn secondary" id="replayOpening">Replay cozy opening</button>'+window.SORTIE_MAPS.regions.map((r,w)=>`<details class="rescue-journal" ${w===rescueWorld()?'open':''}><summary>${r.name} · ${rescues.count(clearedLevels,w)}/10 friends home</summary>${petProgressMarkup(false,w,true)}</details>`).join('');
  $('replayOpening').onclick=()=>window.SORTIE_SCENES.opening(showPetProgress);
  host.querySelectorAll('[data-rescue]:not([disabled])').forEach(b=>b.onclick=()=>window.SORTIE_SCENES.rescue(Math.floor(+b.dataset.rescue/10),+b.dataset.rescue%10,showPetProgress));
  openDialog('petProgressDialog');
 }

 for(const [key,values] of Object.entries(window.SORTIE_TORTIE.options)){
  const el=$('tortie'+key[0].toUpperCase()+key.slice(1));el.replaceChildren(...values.map(value=>{const o=document.createElement('option');o.value=value;o.textContent=({sunhat:'Sun hat',partyhat:'Party hat',party:'Party',bowtie:'Bow tie',none:'None'}[value]||value[0].toUpperCase()+value.slice(1));return o;}));
 }
 function buddyDraft(){return {name:$('tortieName').value,shell:$('tortieShell').value,skin:$('tortieSkin').value,accessory:$('tortieAccessory').value,pattern:$('tortiePattern').value,eyewear:$('tortieEyewear').value,headwear:$('tortieHeadwear').value};}
 function previewBuddy(){const p=window.SORTIE_TORTIE.normalize(buddyDraft());$('tortiePreview').innerHTML=window.SORTIE_TORTIE.svg(p)+'<strong>'+window.SORTIE_TORTIE.escape(p.name)+'</strong>';}
 function fillBuddy(p){for(const key of ['name',...Object.keys(window.SORTIE_TORTIE.options)])$('tortie'+key[0].toUpperCase()+key.slice(1)).value=p[key];previewBuddy();}
 function showShop(){
  let d=$('starShop');if(!d){d=document.createElement('dialog');d.id='starShop';d.className='modal';document.body.append(d);}
  const S=window.SORTIE_SHOP;
  d.innerHTML='<section class="dialog star-shop"><header><h2>Tortie’s treasure nook</h2><button id="closeShop" class="btn secondary">Done</button></header><p class="shop-wallet">★ '+S.balance(shop,records)+' stars to spend</p><p>Earn stars by finishing new levels or improving your best rating. Treasures are yours forever.</p><div class="shop-grid">'+S.catalog.map(item=>{const preview=S.clean(shop);preview[item.kind]=item.id;S.set({});const svg=window.SORTIE_TORTIE.svg(tortieProfile);S.set(shop);const image=svg.replace('</svg>',S.art(preview)+'</svg>');const owned=shop.owned.includes(item.id),equipped=shop[item.kind]===item.id;return '<article><div class="shop-preview">'+image+'</div><h3>'+item.name+'</h3><p>'+item.description+'</p><button class="btn secondary" data-treasure="'+item.id+'" '+(!owned&&S.balance(shop,records)<item.price?'disabled':'')+'>'+(equipped?'Unequip':owned?'Equip':'Buy · ★ '+item.price)+'</button></article>';}).join('')+'</div><p id="shopStatus" role="status"></p></section>';
  $('closeShop').onclick=()=>{closeDialog('starShop');if(page==='home'||page==='map')route();else render();};
  d.querySelectorAll('[data-treasure]').forEach(b=>b.onclick=()=>{const before=shop,item=S.catalog.find(i=>i.id===b.dataset.treasure);try{shop=shop[item.kind]===item.id?{...shop,[item.kind]:null}:S.buy(shop,item.id,records);if(save()===false){shop=before;throw Error('Purchase was not saved. Please check device storage.');}S.set(shop);showShop();$('shopStatus').textContent=shop[item.kind]?'Treasure equipped!':'Treasure tucked safely away.';}catch(e){$('shopStatus').textContent=e.message;}});
  openDialog('starShop');
 }
 function editBuddy(){fillBuddy(tortieProfile);openDialog('tortieDialog');}
 $('tortieForm').addEventListener('input',previewBuddy);
 $('tortieForm').addEventListener('submit',e=>{e.preventDefault();tortieProfile=window.SORTIE_TORTIE.setProfile(buddyDraft());save();closeDialog('tortieDialog');if(page==='map'||page==='home')route();toast(tortieProfile.name+' is ready for adventure!');});
 attach('cancelTortie',()=>closeDialog('tortieDialog'));
 attach('randomTortie',()=>{const p=buddyDraft();for(const [k,vs] of Object.entries(window.SORTIE_TORTIE.options))p[k]=vs[Math.floor(Math.random()*vs.length)];fillBuddy(p);});
 attach('previewTortieWin',()=>{const saved=window.SORTIE_TORTIE.getProfile();window.SORTIE_TORTIE.setProfile(buddyDraft());$('tortiePreview').innerHTML=window.SORTIE_TORTIE.celebration(3);window.SORTIE_TORTIE.setProfile(saved);woohoo();});
 attach('resetTortie',()=>fillBuddy(window.SORTIE_TORTIE.normalize()));
 attach('editTortiePause',()=>{closeDialog('pauseDialog');editBuddy();});
 let pendingImport=null;
 function openTransfer(){save();pendingImport=null;$('transferCode').value='';$('transferStatus').textContent='';$('applyProgress').hidden=true;try{$('undoImport').hidden=!localStorage.getItem('shelf-and-sprout-before-import');}catch{$('undoImport').hidden=true;}openDialog('transferDialog');}
 attach('transferPause',openTransfer);attach('closeTransfer',()=>closeDialog('transferDialog'));
 $('transferCode').addEventListener('input',()=>{pendingImport=null;$('applyProgress').hidden=true;});
 attach('exportProgress',()=>{save();try{$('transferCode').value=window.SORTIE_TRANSFER.encode(saveData());$('transferStatus').textContent='Code ready. Copy it, then open Transfer progress on your other device.';pendingImport=null;$('applyProgress').hidden=true;}catch{$('transferStatus').textContent='Could not read your saved progress. Device storage may be unavailable.';}});
 attach('copyProgress',async()=>{const code=$('transferCode').value;if(!code){$('transferStatus').textContent='Create a progress code first.';return;}try{if(window.SORTIE_NATIVE)await window.SORTIE_NATIVE.copy(code);else await navigator.clipboard.writeText(code);$('transferStatus').textContent='Copied! Paste this code on your other device.';}catch{$('transferCode').focus();$('transferCode').select();$('transferStatus').textContent='Select and copy the code using your device’s copy menu.';}});
 attach('pasteProgress',async()=>{try{$('transferCode').value=window.SORTIE_NATIVE?await window.SORTIE_NATIVE.paste():await navigator.clipboard.readText();pendingImport=null;$('applyProgress').hidden=true;$('transferStatus').textContent='Pasted. Tap Review import to check it.';}catch{$('transferCode').focus();$('transferStatus').textContent='Paste into the code box using your device’s paste menu.';}});
 function reviewTransfer(){try{pendingImport=window.SORTIE_TRANSFER.decode($('transferCode').value);$('transferStatus').textContent=pendingImport.clearedLevels.length+' cleared levels · unlocked through '+pendingImport.unlocked+' · companion '+pendingImport.tortieProfile.name+'. Importing will replace progress on this device.';$('applyProgress').hidden=false;}catch(e){pendingImport=null;$('applyProgress').hidden=true;$('transferStatus').textContent=e.message;}}
 attach('reviewProgress',reviewTransfer);
 attach('undoImport',()=>{try{$('transferCode').value=window.SORTIE_TRANSFER.encode(JSON.parse(localStorage.getItem('shelf-and-sprout-before-import')));reviewTransfer();}catch{$('transferStatus').textContent='The previous backup could not be read.';}});
 attach('applyProgress',()=>{if(!pendingImport)return;try{save();localStorage.setItem('shelf-and-sprout-before-import',localStorage.getItem(key));localStorage.setItem(key,JSON.stringify(pendingImport));importingProgress=true;location.reload();}catch{$('transferStatus').textContent='Import was not saved. Check that device storage is available.';}});
 $('hapticsOption').hidden=!window.SORTIE_NATIVE?.isNative;$('hapticsToggle').checked=hapticsOn;$('hapticsToggle').addEventListener('change',e=>{hapticsOn=e.target.checked;save();});
 let saveWarningShown=false;
 function saveData(){return {version:9,shop,storyIntroSeen,storySeen:[...storySeen],seenMechanics:[...seenMechanics],haptics:hapticsOn,level,tortieLevel,tortieProfile,levelRecords:records,runSeconds:elapsed,runEligible:eligible,unlocked,clearedLevels:[...clearedLevels].sort((a,b)=>a-b),timed,mode,seed:game.seed,dailyDate,bestScore,medals,petArtPref,sound:soundOn,music:musicOn,volume:soundtrack.volume,session:game.snapshot(),history:game.history.slice(-75)};}
 function save(){
  if(importingProgress)return;
  try{localStorage.setItem(key,JSON.stringify(saveData()));saveWarningShown=false;return true;}
  catch(e){if(!saveWarningShown){saveWarningShown=true;toast('Progress could not be saved on this device. Free some storage and use Download backup in the Cozy menu.',9000);}return false;}
 }
 function clearSelections(){selected=null;hint=null;}
 function makeProduct(id,s,c){
  const item=GOODS[id],el=document.createElement('button');el.type='button';
  el.className='product';el.dataset.s=s;el.dataset.c=c;el.draggable=false;el.disabled=game.isLocked(s);
  const beneath=game.behind(s),pocket=game.board[s].front.length===1;
  const itemName=id?goodsLabel(id):'';
  el.setAttribute('aria-label',`Clearing ${s+1}, slot ${c+1}: ${game.isLocked(s)?'locked':item?itemName:'empty'}${beneath?(pocket?', hidden mystery stock':', '+beneath+' hidden shelf '+(beneath===1?'row':'rows')):''}`);
  if(item){el.style.setProperty('--item-bg',item.color);el.innerHTML=`<span class="product-art" aria-hidden="true">${animalArt(id)}</span>`;}
  else{el.classList.add('empty');el.replaceChildren();}
  if(selected?.[0]===s&&selected?.[1]===c)el.classList.add('picked');
  if(hint?.from[0]===s&&hint?.from[1]===c)el.classList.add('hint-from');
  if(hint?.to[0]===s&&hint?.to[1]===c)el.classList.add('hint-to');
  el.addEventListener('click',()=>{if(Date.now()<suppressClickUntil)return;choose(s,c);});
  return el;
 }
 function choose(s,c){
  if(game.status!=='playing'||game.isLocked(s))return;
  if(!selected){if(!game.visible(s,c))return toast('Select an animal to move first.');selected=[s,c];if(!hint||hint.from[0]!==s||hint.from[1]!==c)hint=null;render();return;}
  if(selected[0]===s&&selected[1]===c){clearSelections();render();return;}
  takeMove(selected[0],selected[1],s,c);
 }
 function takeMove(a,b,s,c){
  updateRunClock();const matchGood=game.visible(a,b);
  if(game.status!=='playing'){render();showEnd();return;}
  const res=game.move(a,b,s,c);elapsed=game.spentSeconds;clearSelections();
  if(!res.ok){render();toast(res.reason);return;}
  if(res.hits){if(hapticsOn)window.SORTIE_NATIVE?.match();(res.items?.length?res.items:[matchGood]).forEach((id,i)=>setTimeout(()=>chime(id),i*160));boardShell.classList.remove('celebrate');void boardShell.offsetWidth;boardShell.classList.add('celebrate');}
  if(game.status==='won')complete();
  save();render();if(game.status!=='playing')showEnd();
 }
 function complete(){
  elapsed=game.spentSeconds;
  if(mode==='campaign')tortieLevel=level;
  const priorCompleted=completedCampaignLevels();
  if(mode==='campaign')progress.record(records,game.level,elapsed,levelGoals(game.level),eligible);
  if(mode==='campaign'){clearedLevels.add(game.level);unlocked=Math.max(unlocked,Math.min(LEVEL_COUNT,game.level+1));
   const c=game.config.rules?.contract;if(c&&game.contractDelivered.every(Boolean)&&game.moves<=c.moveGoal)medals[game.level]=true;}
  bestScore=Math.max(bestScore,game.score);

 }
 function formatTime(n){n=Math.ceil(n);return `${Math.floor(n/60)}:${String(n%60).padStart(2,'0')}`;}
 function wideBoard(){return window.innerWidth>600&&window.innerHeight<550;}
 function lockPlay(on){document.body.classList.toggle('play-fixed',on);document.documentElement.classList.toggle('play-fixed',on);document.documentElement.style.setProperty('--play-height',(window.visualViewport?.height||window.innerHeight)+'px');}
 function sizeGoods(){
  const slots=[...board.querySelectorAll('.shelf:not(.special-basket) .product')];if(!slots.length||page!=='play')return;
  // Size ordinary items first, then let the basket follow that size.
  for(let pass=0;pass<4;pass++){
   const size=Math.max(16,Math.min(96,...slots.map(e=>Math.min(e.clientWidth-1,(e.clientHeight-2)*.8))));
   board.style.setProperty('--uniform-good-width',size+'px');board.style.setProperty('--uniform-good-height',size*1.25+'px');
   const lockedBasket=board.querySelector('.special-basket.locked');const dock=lockedBasket?34:Math.ceil(size*1.25+10);board.style.setProperty('--basket-dock-height',dock+'px');board.style.setProperty('--basket-dock-width',Math.max(48,Math.ceil(size+12))+'px');
  }
 }
 new ResizeObserver(()=>requestAnimationFrame(sizeGoods)).observe(board);
 function fitLanding(){const el=document.querySelector('.level-landing');if(page!=='level'||!el)return;el.style.transform='none';const host=$('journey'),header=host.querySelector('.journey-header'),available=host.clientHeight-parseFloat(getComputedStyle(host).paddingTop)-parseFloat(getComputedStyle(host).paddingBottom)-header.offsetHeight-8;const scale=Math.min(1,available/el.offsetHeight);el.style.transform=`scale(${Math.max(.1,scale)})`;}
 function fitResize(){cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(()=>{lockPlay(page==='play');if(page==='play'&&lastWide!==wideBoard())render();fitLanding();});}
 window.addEventListener('sortieorientation',()=>{clockLast=performance.now();cancelDrag();syncAudio();fitResize();});
 window.addEventListener('resize',fitResize);window.visualViewport?.addEventListener('resize',fitResize);
 document.addEventListener('touchmove',e=>{if(page==='play'&&!e.target.closest('dialog'))e.preventDefault();},{passive:false});
 document.addEventListener('wheel',e=>{if(page==='play'&&!e.target.closest('dialog'))e.preventDefault();},{passive:false});
 function render(){
  document.body.dataset.habitat=window.SORTIE_MAPS.regions[rescueWorld()].kind;
  boardShell.dataset.milestone=level%10===0&&mode==='campaign'?'true':'false';
  cancelDrag();
  const focused=document.activeElement?.matches('.product')?[document.activeElement.dataset.s,document.activeElement.dataset.c]:null;
  lastWide=wideBoard();board.style.setProperty('--board-cols',lastWide?4:2);
  board.style.setProperty('--shelf-rows',Math.ceil(game.board.length/(lastWide?4:2)));
  $('mobileLevel').textContent=`${mode==='campaign'?'Level '+game.level:mode==='daily'?'Daily':'Surprise'} · ${game.remaining} left`;
  const worldInfo=window.SHELF_WORLD_INFO(level);
  document.body.dataset.world=String(worldInfo.index);
  document.body.style.setProperty('--world-accent',worldInfo.accent);
  document.body.style.setProperty('--world-soft',worldInfo.soft);
  $('musicBtn').title=`${worldInfo.name}: ${worldInfo.track} · tap to pause/play`;
  $('levelValue').textContent=mode==='campaign'?String(game.level):mode==='daily'?'Daily':'Surprise';
  $('levelPrefix').textContent=mode==='campaign'?'Level':'';
  $('levelKind').textContent=mode==='campaign'?`✧ ${worldInfo.name} · ${game.config.difficulty}${level>180&&((level-181)%62===61)?' ★ Finale':''} · ${game.board.length} shelves · ${game.config.types} types · up to ${game.config.stockLayers||game.config.depth} layers`:mode==='daily'?`Daily puzzle · ${dailyDate}`:'A fresh, one-of-a-kind puzzle';
  const contract=game.config.rules?.contract,bar=$('contractBar');boardShell.classList.toggle('has-contract',!!contract);
  bar.hidden=!contract;
  if(contract){bar.title=contract.title+' · Match the requested animals on the marked clearings to earn bonus points. Meet the move goal for a saved delivery badge.';
   const completed=game.contractDelivered.filter(Boolean).length;
   const label=contract.finale?'🏆 FINALE':contract.milestone?'🌼 MILESTONE':'🍃 DELIVERY';
   $('contractTitle').textContent=`${label} · ${completed}/${contract.orders.length} orders`;
   $('contractGoal').textContent=`★ ${game.moves}/${contract.moveGoal} moves`;
   $('contractOrders').textContent=contract.orders.map((o,i)=>`${game.contractDelivered[i]?'✓':'○'} S${o.shelf+1} ${goodsLabel(o.id)}`).join(' · ');
  }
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
  $('freezeBtn').disabled=false;
  $('levelSelectBtn').textContent='Levels';
  $('musicBtn').setAttribute('data-world-title',worldInfo.name);
  updatePetButton();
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
   if(game.config.rules?.inboundOnly?.includes(i)){shelf.classList.add('inbound-shelf');const mark=document.createElement('span');mark.className='mechanic-mark';mark.textContent='⇠ IN';mark.title='Receiving dock: goods can enter but cannot leave';shelf.append(mark);}
   if(game.config.rules?.fragileShelves?.includes(i)){shelf.classList.add('fragile-shelf');const mark=document.createElement('span');mark.className='mechanic-mark';mark.textContent='◇ FRAGILE';mark.title='Only move goods into empty spaces here';shelf.append(mark);}
   if(game.config.rules?.filterShelves?.[i]){shelf.classList.add('filter-shelf');const mark=document.createElement('span');mark.className='mechanic-mark';const label=goodsLabel(game.config.rules.filterShelves[i]);mark.textContent='☷ '+label;mark.title='Accepts only '+label; shelf.append(mark);}
   if(game.config.rules?.outboundOnly?.includes(i)){shelf.classList.add('outbound-shelf');const mark=document.createElement('span');mark.className='mechanic-mark';mark.textContent='⇢ OUT';mark.title='Dispatch only: goods can leave this shelf, not enter';shelf.append(mark);}
   if(game.config.rules?.bonusShelves?.includes(i)){shelf.classList.add('bonus-shelf');const mark=document.createElement('span');mark.className='mechanic-mark';mark.textContent='★ +150';mark.title='Gold shelf: 150 bonus points for matching here';shelf.append(mark);}
   if(s.front.length===1){shelf.classList.add('mystery-pocket');tag.textContent=s.retired?'USED':s.staging?'NOOK':s.deliveryBasket?'DELIVERY':'POCKET';shelf.setAttribute('aria-label',s.staging?'One-use resting nook':s.deliveryBasket?'Delivery basket':`Pocket ${i+1}`);if(s.staging||s.deliveryBasket)shelf.classList.add('special-basket');if(s.retired)shelf.classList.add('retired-basket');}
   if(s.hidden.length&&s.front.length===3){const back=document.createElement('div');back.className='shelf-preview';back.setAttribute('aria-hidden','true');back.innerHTML=s.hidden[0].map(id=>'<span>'+(id?animalArt(id):'')+'</span>').join('');shelf.prepend(back);}
   if(game.isLocked(i)&&!s.retired){shelf.classList.add('locked');const cover=document.createElement('div');cover.className='shelf-lock';cover.innerHTML=s.deliveryBasket?'<span aria-hidden="true">🔒</span>':'<span aria-hidden="true">♧</span><b>'+Math.max(0,s.unlockAt-game.matches)+' matches to open</b>';shelf.append(cover);}
   if(game.lastRevealed?.includes(i))shelf.classList.add('row-reveal');
   if(s.hidden.length){const badge=document.createElement('span');badge.className='shelf-depth';badge.textContent=s.front.length===1?'? hidden':`${s.hidden.length} behind`;shelf.append(badge);}
   board.append(shelf);
  });
  setupBelts();renderExpedition();sizeGoods();requestAnimationFrame(sizeGoods);
  $('soundBtn').textContent=soundOn?'Sound on':'Sound off';
  $('soundBtn').setAttribute('aria-pressed',String(soundOn));
  syncAudio();
  if(focused)board.querySelector(`[data-s="${focused[0]}"][data-c="${focused[1]}"]`)?.focus({preventScroll:true});
 }
 function hintMessage(h){const item=goodsLabel(game.visible(...h.from)),action=game.visible(...h.to)?'Swap':'Move';return `${action} ${item} to shelf ${h.to[0]+1}. ${h.reveals?'This clears a set and reveals hidden stock.':h.hits?'This completes a matching set.':'This sets up a verified path to the next matches.'}`;}
 function toast(s,duration=2000){const e=$('toast');e.textContent=s;e.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>e.classList.remove('visible'),duration);}
 function openDialog(id){updateRunClock();const d=$(id);for(const other of document.querySelectorAll('dialog[open]'))if(other!==d)closeDialog(other.id);d.classList.add('open');d.setAttribute('aria-hidden','false');if(!d.open)d.showModal();const heading=d.querySelector('.dialog h2');if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}cancelDrag();syncAudio();}
 const expeditionBar=document.createElement('div');expeditionBar.id='expeditionBar';expeditionBar.className='expedition-bar';$('boardViewport').before(expeditionBar);
 const guide=document.createElement('dialog');guide.id='mechanicGuide';guide.className='modal';guide.innerHTML='<section class="dialog"><h2>How this level works</h2><p id="mechanicGuideText"></p><p>Three stars: first third of the time limit. Two stars: first two-thirds. Finish before zero for one star.</p><button class="btn" id="closeMechanicGuide">Back to play</button></section>';document.body.append(guide);attach('closeMechanicGuide',()=>closeDialog('mechanicGuide'));
 const mechanicPictures={conveyor:['🍎 🍋','→','▰'],locks:['🍎 🍎 🍎','→','🔓'],filters:['🍓','→','🍓 only'],fragile:['🍎','→','empty slot'],outbound:['📦','→','shelf'],inbound:['shelf','→','📦'],gold:['🍎 🍎 🍎','→','★'],switch:['🍎 → 🍎','↕','🍎'],linked:['① ⇄ ②','3 matches','↔'],delivery:['🍓 🍓 🍓','→','🧺'],carousel:['🍎 ↗','↻','↙ 🍋'],elevator:['🍎','↕','▰'],basket:['🍎 → 🧺','→ empty slot','✓'],bridge:['🍋 🍋 🍋','→','🌉'],garden:['🍓 🍓 🍓','→','🌼'],efficiency:['👆','≤ move budget','★'],rush:['🍓 → 🍋 → 🍎','in order','📦']};
 const extraGuideTips={conveyor:'Belts keep moving while you drag. Aim at a highlighted slot; use Next shelves to bring more stock into view.',locks:'Complete matches to unlock shelves. The label shows how many more matches you need.',filters:'A filtered shelf accepts only its pictured item.',fragile:'Fragile shelves accept items into empty slots only. You cannot swap into an occupied slot.',outbound:'Items can leave an OUT shelf, but you cannot move items into it.',inbound:'Items can enter an IN shelf, but cannot leave it. Make matching sets there.',gold:'Matching on a gold shelf awards bonus points.'};
 function guideFeatures(){const f=game.expedition.features.filter(k=>mechanicPictures[k]),r=game.config.rules||{};if(game.config.conveyor?.lanes&&!f.some(k=>['switch','carousel','elevator'].includes(k)))f.push('conveyor');if(game.board.some(s=>s.unlockAt>game.matches))f.push('locks');for(const [key,rule] of [['filters','filterShelves'],['fragile','fragileShelves'],['outbound','outboundOnly'],['inbound','inboundOnly'],['gold','bonusShelves']])if(Object.keys(r[rule]||{}).length)f.push(key);return f;}
 function showMechanicGuide(first){
  const features=guideFeatures();
  guide.querySelector('h2').textContent=first?'A new twist!':'How this level works';
  guide.querySelector('.mechanic-examples')?.remove();
  const examples=document.createElement('div');examples.className='mechanic-examples';
  for(const f of features){const card=document.createElement('section');card.className='mechanic-example';const title=document.createElement('strong');title.textContent=window.SORTIE_EXPEDITION.names[f]||({conveyor:'Moving belts',locks:'Locked shelves',filters:'Filtered shelves',fragile:'Fragile shelves',outbound:'One-way OUT',inbound:'One-way IN',gold:'Gold shelves'})[f];const picture=document.createElement('div');picture.className='mechanic-picture';picture.setAttribute('aria-hidden','true');for(const part of mechanicPictures[f]){const span=document.createElement('span');span.textContent=part;picture.append(span);}card.append(title,picture);examples.append(card);}
  guide.querySelector('h2').after(examples);$('mechanicGuideText').textContent=features.length?features.map(f=>extraGuideTips[f]||window.SORTIE_EXPEDITION.tips[f]).join(' '):game.config.mechanicTip;
  $('closeMechanicGuide').textContent=first?'Got it — let’s sort!':'Back to play';openDialog('mechanicGuide');
  for(const f of features)seenMechanics.add(f);save();
 }
 function maybeIntroduce(){if(game.status==='playing'&&guideFeatures().some(f=>!seenMechanics.has(f)))showMechanicGuide(true);}

 function renderExpedition(){
  const e=game.expedition;board.dataset.expedition=e.kind;expeditionBar.replaceChildren();
  const title=document.createElement('strong');title.textContent=e.title;expeditionBar.append(title);
  if(e.features.includes('switch')){const b=document.createElement('button');b.type='button';b.textContent=e.route?'⇄ Route: between shelves':'⇄ Route: across';b.onclick=()=>{updateRunClock();if(game.switchRoute()){clearSelections();save();render();}};expeditionBar.append(b);}
  if(e.features.includes('linked')){const a=board.querySelector('[data-shelf="0"]'),b=board.querySelector('[data-shelf="1"]');for(const el of [a,b])el?.classList.add('linked-shelf');if(a&&b&&a.parentElement===b.parentElement&&Math.floor(game.matches/3)%2){for(const key of ['gridColumn','gridRow']){const v=a.style[key];a.style[key]=b.style[key];b.style[key]=v;}const mark=document.createTextNode('');a.before(mark);b.replaceWith(a);mark.replaceWith(b);}const t=document.createElement('span');t.textContent='🔗 Shift in '+(3-game.matches%3)+' matches';expeditionBar.append(t);}
  if(e.orders.length){const line=document.createElement('span');line.className='expedition-orders';line.setAttribute('aria-label',`Orders ${e.orderIndex} of ${e.orders.length}`);line.innerHTML=e.orders.map((id,i)=>`<span class="order-token ${i<e.orderIndex?'packed':i===e.orderIndex?'current':''}" title="${goodsLabel(id)}">${i<e.orderIndex?'✓':animalArt(id)}<small>${i+1}</small></span>`).join('');expeditionBar.append(line);}
  if(e.plots.length){const garden=document.createElement('span');garden.className='garden-plots';garden.innerHTML=e.plots.map(id=>`<span class="garden-plot ${e.bloomed.includes(id)?'bloomed':''}" title="Match ${goodsLabel(id)}">${e.bloomed.includes(id)?'🌼':animalArt(id)}</span>`).join('');expeditionBar.append(garden);}
  if(e.features.includes('bridge')){const t=document.createElement('span');t.className='bridge-state';t.textContent=e.bridgeMoves?'🌉 Open: '+e.bridgeMoves+' moves':'🌉 Closed: crossing costs 1s';expeditionBar.append(t);board.querySelectorAll('.shelf:not(.special-basket)').forEach(el=>{const i=+el.dataset.shelf;el.classList.add(i<e.split?'bank-a':'bank-b');el.querySelector('.shelf-tag').textContent=(i<e.split?'A':'B')+' · '+(i+1);});}
  if(e.moveLimit){const t=document.createElement('span');t.textContent='Moves '+game.moves+' / '+e.moveLimit;expeditionBar.append(t);}
  if(e.features.includes('basket')){const t=document.createElement('span');t.textContent=game.board.some(s=>s.staging&&s.retired)?'Nook used':'🧺 One-use resting nook';expeditionBar.append(t);}
 }
 function closeDialog(id){const d=$(id);d.classList.remove('open');d.setAttribute('aria-hidden','true');if(d.open)d.close();syncAudio();}
 function reset(nextLevel=level,nextMode=mode,nextSeed=null){
  mapCompanion?.destroy();mapCompanion=null;
  if(nextMode==='campaign'&&!progress.canEnter(nextLevel,unlocked)){go('level/'+nextLevel);return;}
  elapsed=0;eligible=true;clockLast=performance.now();page='play';document.documentElement.classList.remove('landing-fixed');document.body.classList.remove('landing-fixed','home-open');lockPlay(true);document.title=`Level ${nextLevel} · Sortie-Tortie`;window.scrollTo(0,0);document.body.classList.remove('journey-open');$('journey').hidden=true;document.querySelector('main.shell').hidden=false;
  history.replaceState(null,'',nextMode==='campaign'?'#play/'+nextLevel:'#bonus');
  beltTravel=0;beltTime=0;beltPaused=false;level=nextLevel;mode=nextMode;seed=nextSeed;dailyDate=mode==='daily'?dayKey():null;
  game=new window.ShelfEngine(level,timed,seed,mode);seed=game.seed;applyPetArtMode();soundtrack.setWorld(level);
  clearSelections();dialogShown=false;closeDialog('endDialog');closeDialog('levelDialog');closeDialog('pauseDialog');
  save();render();$('boardViewport').scrollTop=0;maybeIntroduce();
 }
 function showEnd(){
  if(dialogShown)return; if(game.status==='won'&&mode==='campaign'){const w=rescueWorld(),i=Array.from({length:10},(_,j)=>j).find(j=>rescues.freed(clearedLevels,w,j)&&!storySeen.has(w*10+j));if(i!==undefined){dialogShown=true;window.SORTIE_SCENES.rescue(w,i,()=>{storySeen.add(w*10+i);dialogShown=false;save();showEnd();});return;}}dialogShown=true;const win=game.status==='won';elapsed=game.spentSeconds;
  const contract=game.config.rules?.contract,done=game.contractDelivered.filter(Boolean).length;
  const medal=!!(win&&contract&&done===contract.orders.length&&game.moves<=contract.moveGoal);
  const earnedStars=eligible?progress.award(elapsed,levelGoals(level)):1;
  $('dialogEmoji').innerHTML=win?window.SORTIE_TORTIE.celebration(earnedStars):'⏳';
  $('dialogTitle').textContent=medal&&contract.finale?'Grand finale complete!':medal?'Little bonus complete!':win?'Puzzle softly sorted!':'Time is up';
  $('dialogText').textContent=win?(contract?`Sorted ${game.matches} sets. Special requests: ${done}/${contract.orders.length}. ${game.moves<=contract.moveGoal?'Cozy efficiency goal reached!':'Replay if you want to beat the move goal.'} Another gentle trail awaits.`:`You cleared ${game.matches} sets in ${game.moves} moves. A sweet little win, all yours.`):game.message;
  $('dialogMetric').hidden=win&&mode==='campaign';
  $('dialogScore').textContent=win&&mode==='campaign'?'★'.repeat(eligible?progress.award(elapsed,levelGoals(level)):1)+' · '+formatTime(elapsed):game.score.toLocaleString();
  if(win&&mode==='campaign')$('dialogText').textContent=`${eligible?'Completed in '+formatTime(elapsed)+'.':'Saved attempt completed. Replay for a fresh timed star run.'} ${level<LEVEL_COUNT?'Level '+(level+1)+' is unlocked!':'All 1120 levels are complete!'} Your best stars stay tucked safely away.`;
  const cheer=window.SORTIE_DELIGHT.victory(earnedStars,level,game.moves);if(win)$('dialogTitle').textContent=cheer.title;
  $('victoryPun').textContent=win?cheer.quip.replaceAll('Tortie',tortieProfile.name).replaceAll('shelf','spell'):'';$('endPets').innerHTML=win&&mode==='campaign'?petProgressMarkup(true):'';const victoryMoments=$('victoryMoments');if(victoryMoments){if(win&&mode==='campaign'&&level%8===0){const world=rescueWorld(),friendIndex=Math.floor((level-1)%80/8),friend=window.SORTIE_RESCUE_ART.casts[world][Math.min(9,friendIndex)],rescueLevel=level%8===0;const next=rescueLevel?rescues.next(clearedLevels,world):{remaining:(8-((level-1)%8)-1),index:friendIndex};$('victoryBadgeLine').textContent=rescueLevel?'✦ Rescue chapter complete':'✦ Cozy trail progress';$('victoryReward').textContent=rescueLevel?`${friend.name} is home again. ${friend.action}. ${window.SORTIE_MAPS.regions[world].name} grows brighter with every rescue.`:`${friend.name} is along this chapter path. ${Math.max(0,next?.remaining||0)} more ${Math.max(0,next?.remaining||0)===1?'level':'levels'} until the next friend comes home.`;$('victoryPreview').innerHTML=rescueLevel?window.SORTIE_RESCUE_ART.svg(world,Math.min(9,friendIndex),true):'';victoryMoments.hidden=false;}else victoryMoments.hidden=true;}
  const result=progress.result(elapsed,levelGoals(level),records[level]?.bestSeconds,eligible);
  $('runResults').hidden=!(win&&mode==='campaign');
  if(win&&mode==='campaign'){
   $('resultStars').textContent='★'.repeat(result.stars)+'☆'.repeat(3-result.stars);$('resultStars').setAttribute('aria-label',result.stars+' of 3 stars this run');
   $('resultTime').textContent=eligible?formatTime(elapsed):'Untimed';$('resultBest').textContent=result.bestSeconds===null?'—':formatTime(result.bestSeconds);
   $('resultAdvice').textContent=!eligible?'Restart this level if you want a fresh timed star attempt.':result.nextStars?`Float through ${result.secondsToSave} ${result.secondsToSave===1?'second':'seconds'} faster for ${result.nextStars} stars.`:'All three stars! Calm heart, speedy feet.';
  }
  $('dialogScore').parentElement.hidden=win&&mode==='campaign';
  $('retrySameBtn').hidden=!win;
  $('nextBtn').textContent=win?(mode==='campaign'?(level<LEVEL_COUNT?'Next level →':'Back to portals'):'New puzzle ✨'):'Retry same puzzle';
  openDialog('endDialog');if(win)woohoo();
 }
 function chooseLevelMenu(selectedChapter=null){go('map/'+(selectedChapter===null?Math.ceil(level/80):Math.ceil(chapters[selectedChapter][0]/80)));}

 const topActions=document.querySelector('.top-actions');
 const petBtn=document.createElement('button');
 petBtn.type='button';petBtn.id='petModeBtn';petBtn.className='pill-btn';petBtn.textContent='🐾 Pets locked';petBtn.title='Unlock pet art as you progress through the campaign.';
 topActions.insertBefore(petBtn,$('howBtn'));
 function updatePetButton(){petBtn.textContent='♡ Rescues';petBtn.setAttribute('aria-label','Animal rescue journal');petBtn.title='Rescued friends and replayable stories';}
 petBtn.setAttribute('aria-haspopup','dialog');
 petBtn.addEventListener('click',showPetProgress);
 attach('closePetProgress',()=>closeDialog('petProgressDialog'));
 attach('toggleDogArt',()=>{petArtPref=effectivePetArtMode()==='dogs'?'cameo':'dogs';applyPetArtMode();save();render();showPetProgress();});

 attach('newBtn',()=>{if(game.moves&&game.status==='playing'&&!confirm('Restart this puzzle from the beginning?'))return;reset(level,mode,game.seed);});
 attach('hintBtn',()=>{hint=game.hint();selected=null;render();save();toast(hint?hintMessage(hint):'Try Shuffle or Rescue to open a fresh path.',6500);});
 attach('undoBtn',()=>{if(game.undo()){clearSelections();save();render();}else toast('Nothing to undo yet.');});
 attach('shuffleBtn',()=>{updateRunClock();if(!game.shuffleVisible())toast(game.message);clearSelections();if(game.status==='won')complete();save();render();if(game.status!=='playing')showEnd();});
 attach('rescueBtn',()=>{updateRunClock();if(game.rescue()){(game.lastMatchedItems||[]).forEach((id,i)=>setTimeout(()=>chime(id),i*160));clearSelections();if(game.status==='won')complete();save();render();if(game.status!=='playing')showEnd();}else toast('No rescue available. Try a different move.');});
 attach('freezeBtn',()=>showMechanicGuide(false));
 attach('retrySameBtn',()=>reset(level,mode,game.seed));
 attach('nextBtn',()=>{if(game.status==='won'&&mode==='campaign')go(level<LEVEL_COUNT?'level/'+(level+1):'map/14');else if(game.status==='won')reset(37+Math.floor(Math.random()*(LEVEL_COUNT-36)),'surprise',(Math.random()*4294967295)>>>0);else reset(level,mode,game.seed);});
 attach('campaignBtn',()=>go('map/'+Math.ceil(unlocked/80)));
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
 function clearDropMarks(){board.querySelectorAll('.drag-over,.drop-blocked,.drop-swap,.drop-place').forEach(b=>b.classList.remove('drag-over','drop-blocked','drop-swap','drop-place'));}
 function markAvailable(p){board.querySelectorAll('.product').forEach(b=>b.classList.toggle('drop-available',!game.moveError(p.s,p.c,+b.dataset.s,+b.dataset.c)));}
 function cleanDrag(p){if(!p)return;if(p.frame)cancelAnimationFrame(p.frame);p.animation?.cancel();p.swapAnimation?.cancel();p.ghost?.remove();p.swapGhost?.remove();p.target?.classList.remove('dragging');p.button.classList.remove('dragging');clearDropMarks();board.querySelectorAll('.drop-available').forEach(b=>b.classList.remove('drop-available'));if(board.hasPointerCapture?.(p.id))board.releasePointerCapture(p.id);}
 function cancelDrag(){const p=pointerStart,q=settlingDrag;pointerStart=null;settlingDrag=null;cleanDrag(p);cleanDrag(q);}
 // On touch screens a shelf may move a few pixels after the finger last
 // hovered it. Keep an intended *legal* moving target in reach briefly so
 // dropping on the edge of a belt doesn't fail unpredictably.
 function dropTarget(x,y,p=null){
  const direct=document.elementFromPoint(x,y)?.closest('#board .product');
  if(direct)return direct;
  if(!p?.active||!['touch','pen'].includes(p.pointerType))return null;
  function distanceTo(button){
   if(!button?.isConnected||button.disabled)return Infinity;
   const r=button.getBoundingClientRect(),track=button.closest('.conveyor-track');
   // Only assist drops in a visible moving lane, never outside the board.
   if(!track)return Infinity;
   const clip=track.getBoundingClientRect();
   if(x<clip.left-8||x>clip.right+8||y<clip.top-8||y>clip.bottom+8)return Infinity;
   return Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));
  }
  if(p.lastHover&&!game.moveError(p.s,p.c,+p.lastHover.dataset.s,+p.lastHover.dataset.c)&&distanceTo(p.lastHover)<=30)return p.lastHover;
  // Also forgive minor finger placement around a visible slot's border.
  let best=null,minimum=20;
  for(const b of board.querySelectorAll('.conveyor-track .product')){
   if(game.moveError(p.s,p.c,+b.dataset.s,+b.dataset.c))continue;
   const d=distanceTo(b);
   if(d<minimum){best=b;minimum=d;}
  }
  return best;
 }
 function dragPosition(p,x,y){p.left=x-p.offsetX;p.top=y-p.offsetY;p.ghost.style.transform=`translate3d(${p.left}px,${p.top}px,0)`;}
 board.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.product');if(pointerStart||settlingDrag||!e.isPrimary||!b||b.disabled||game.status!=='playing'||e.button!==0||!game.visible(+b.dataset.s,+b.dataset.c))return;
  const r=b.querySelector('.product-art').getBoundingClientRect();
  pointerStart={s:+b.dataset.s,c:+b.dataset.c,x:e.clientX,y:e.clientY,id:e.pointerId,button:b,active:false,width:r.width,height:r.height,offsetX:e.clientX-r.left,offsetY:e.clientY-r.top,pointerType:e.pointerType,lastHover:null};
 });
 document.addEventListener('pointermove',e=>{
  const p=pointerStart;if(!p||p.id!==e.pointerId)return;
  if(!p.active&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>6){
   board.setPointerCapture(e.pointerId);p.active=true;p.ghost=document.createElement('div');p.ghost.className='drag-ghost';p.ghost.setAttribute('aria-hidden','true');p.ghost.innerHTML=animalArt(game.visible(p.s,p.c));
   p.ghost.style.width=p.width+'px';p.ghost.style.height=p.height+'px';document.body.append(p.ghost);p.button.classList.add('dragging');markAvailable(p);
  }
  if(p.active){e.preventDefault();dragPosition(p,e.clientX,e.clientY);clearDropMarks();const t=dropTarget(e.clientX,e.clientY,p);if(t){if(!game.moveError(p.s,p.c,+t.dataset.s,+t.dataset.c))p.lastHover=t;const error=game.moveError(p.s,p.c,+t.dataset.s,+t.dataset.c);t.classList.add(error?'drop-blocked':'drag-over');if(!error)t.classList.add(game.visible(+t.dataset.s,+t.dataset.c)?'drop-swap':'drop-place');}}
 },{passive:false});
 // Animate toward an item’s *current* location. Conveyor targets continue moving
 // during both a drag and its release, so fixed destination coordinates go stale.
 function movingArtPosition(button,width,height){
  const art=button.querySelector('.product-art');
  const r=(art||button).getBoundingClientRect();
  return {x:art?r.left:r.left+(r.width-width)/2,y:art?r.top:r.top+(r.height-height)/2};
 }
 function settleMovingDrag(p,destination,duration,swap){
  const from={x:p.left,y:p.top};
  const swapStart=swap?movingArtPosition(destination,p.swapWidth,p.swapHeight):null;
  return new Promise(resolve=>{
   const begin=performance.now();
   function frame(now){
    if(settlingDrag!==p){resolve(false);return;}
    const t=Math.min(1,(now-begin)/Math.max(duration,1));
    const eased=1-(1-t)**3;
    const to=movingArtPosition(destination,p.width,p.height);
    p.ghost.style.transform=`translate3d(${from.x+(to.x-from.x)*eased}px,${from.y+(to.y-from.y)*eased}px,0)`;
    if(swap&&p.swapGhost){
     const home=movingArtPosition(p.button,p.swapWidth,p.swapHeight);
     p.swapGhost.style.transform=`translate3d(${swapStart.x+(home.x-swapStart.x)*eased}px,${swapStart.y+(home.y-swapStart.y)*eased}px,0)`;
    }
    if(t<1)p.frame=requestAnimationFrame(frame);else{p.frame=null;resolve(true);}
   }
   p.frame=requestAnimationFrame(frame);
  });
 }
 async function finishDrag(p,t,cancelled=false){
  pointerStart=null;
  if(!p.active){cleanDrag(p);return;}
  settlingDrag=p;suppressClickUntil=Date.now()+500;clearDropMarks();
  const error=cancelled||!t?'Drop onto an available slot.':game.moveError(p.s,p.c,+t.dataset.s,+t.dataset.c);
  const destination=error?p.button:t;
  const art=!error&&t.querySelector('.product-art');
  if(art){
   p.target=t;t.classList.add('dragging');p.swapGhost=document.createElement('div');
   p.swapGhost.className='drag-ghost settling';p.swapGhost.setAttribute('aria-hidden','true');
   p.swapGhost.innerHTML=animalArt(game.visible(+t.dataset.s,+t.dataset.c));
   p.swapWidth=art.getBoundingClientRect().width;p.swapHeight=art.getBoundingClientRect().height;
   p.swapGhost.style.width=p.swapWidth+'px';p.swapGhost.style.height=p.swapHeight+'px';document.body.append(p.swapGhost);
  }
  p.ghost.classList.add('settling');
  const completed=await settleMovingDrag(p,destination,reducedMotion()?0:error?220:160,Boolean(art));
  if(!completed||settlingDrag!==p)return;
  settlingDrag=null;cleanDrag(p);
  if(error){if(!cancelled&&(!t||t!==p.button))toast(error);return;}
  takeMove(p.s,p.c,+t.dataset.s,+t.dataset.c);
 }
 document.addEventListener('pointerup',e=>{const p=pointerStart;if(p?.id===e.pointerId)finishDrag(p,dropTarget(e.clientX,e.clientY,p));});
 document.addEventListener('pointercancel',e=>{const p=pointerStart;if(p?.id===e.pointerId)finishDrag(p,null,true);});
 // Touch starts with implicit capture on the product. Moving capture to the
 // board emits a bubbling loss event from that product, not a cancelled drag.
 // Only a loss from the board itself ends the gesture.
 board.addEventListener('lostpointercapture',e=>{const p=pointerStart;if(e.target===board&&p?.id===e.pointerId)finishDrag(p,null,true);});
 window.addEventListener('blur',cancelDrag);window.addEventListener('resize',()=>{cancelDrag();requestAnimationFrame(()=>{refreshBeltGeometry();positionBelts();});});
 // Conveyor shelves keep stable engine identities while their DOM positions travel.
 let beltTravel=0,beltTime=0,beltPaused=false,beltLast=0,beltTracks=[],beltGeometry=[];
 let beltResizeFrame=0;
 const beltResizeObserver=typeof ResizeObserver==='undefined'?null:new ResizeObserver(()=>{
  if(!beltTracks.length)return;
  cancelAnimationFrame(beltResizeFrame);beltResizeFrame=requestAnimationFrame(()=>{refreshBeltGeometry();positionBelts();sizeGoods();});
 });
 function refreshBeltGeometry(){
  beltGeometry=beltTracks.map(track=>({track,vertical:track.dataset.axis==='vertical',
   width:track.clientWidth,height:track.clientHeight,shelves:[...track.children]}));
  // Dimensions do not change until the container resizes. Keep animation
  // frames transform-only so Safari need not recalculate shelf layout at 60Hz.
  for(const {track,vertical,width,height,shelves} of beltGeometry){
   const cell=(vertical?height:width)/2;
   if(track.classList.contains('carousel-track')){shelves.forEach(s=>{s.style.width=width*.43+'px';s.style.height=height*.44+'px';});continue;}
   shelves.forEach(s=>{s.style.width=(vertical?width-12:cell-12)+'px';s.style.height=vertical?(cell-(lastWide?6:12))+'px':'';});
  }
 }
 function setupBelts(){
  let cfg=game.config.conveyor||{lanes:0,axis:'none'};if(game.expedition.features.includes('switch'))cfg={...cfg,axis:game.expedition.route?'center':'horizontal'};beltResizeObserver?.disconnect();beltTracks=[];beltGeometry=[];board.classList.toggle('conveyor-board',!!cfg);board.classList.remove('vertical-board');board.classList.remove('roomy-side-shelves');
  $('beltControls').hidden=!game.config.conveyor;$('beltPause').hidden=!cfg.lanes;$('beltStep').hidden=!cfg.lanes;$('beltControls').querySelector('span').textContent=cfg.lanes?((game.config.rules?.theme?game.config.rules.theme+' · ':'')+'↔ '+(cfg.motion==='surge'?'Surging':cfg.motion==='stopgo'?'Start / stop':cfg.motion==='matchflip'?'Match-flip':cfg.motion==='switchback'?'Reversing':'Moving')+' belts · '+cfg.lanes+' lane'+(cfg.lanes>1?'s':'')):('✦ '+(game.config.rules?.theme||'Mystery')+' · stock and sort');
  const vertical=['vertical','center','split'].includes(cfg.axis),pocketCount=game.board.filter(s=>s.front.length===1).length;
  board.classList.toggle('vertical-board',vertical);
  board.classList.toggle('roomy-side-shelves',vertical&&!lastWide&&cfg.lanes!==2&&cfg.axis==='center');
  const groups=cfg.lanes===0?[]:cfg.lanes===1?[[2,3,4]]:[[2,3,4],[7,8,9]];
  groups.forEach((ids,lane)=>{
   const shelves=ids.map(i=>board.querySelector(`[data-shelf="${i}"]`));
   const track=document.createElement('section');track.className='conveyor-track';if(game.expedition.features.includes('carousel')){track.classList.add('carousel-track');track.style.gridRow='span 3';}if(game.expedition.features.includes('elevator'))track.classList.add('elevator-track');track.dataset.axis=vertical||cfg.axis==='mixed'&&lane===1?'vertical':'horizontal';track.setAttribute('aria-label',`Conveyor ${lane+1} ${track.dataset.axis}`);
   board.insertBefore(track,shelves[0]);shelves.forEach(el=>track.append(el));beltTracks.push(track);
  });
  const pockets=[...board.querySelectorAll('.mystery-pocket')];
  if(pockets.length){const tray=document.createElement('section');tray.className='pocket-tray';tray.style.gridTemplateColumns=`repeat(${pockets.length},minmax(0,1fr))`;tray.setAttribute('aria-label','Resting nook');pockets.forEach(s=>tray.append(s));const help=document.createElement('span');help.className='basket-help';help.textContent=pockets.some(s=>s.classList.contains('retired-basket'))?'Nook used — nice planning!':game.board.some(s=>s.deliveryBasket)&&!game.expedition.ordersDone?'Complete the orders to unlock this nook.':'Rest 1 animal. Return it to an empty slot.';tray.append(help);board.append(tray);}
  const stationary=[...board.children].filter(s=>s.classList.contains('shelf'));
  const columns=lastWide?4:2;let rows=Math.ceil(stationary.length/columns)+groups.length+(pocketCount?1:0);if(cfg.axis==='mixed'){
   // The wide vertical lane needs enough room to expose two legible rows.
   beltTracks[1].style.gridRow='span 3';rows+=2;
  }
  if(vertical){const middleColumns=lastWide?(cfg.lanes===2?2:3):(cfg.lanes===2?1:2),verticalColumns=lastWide?4:3;board.style.setProperty('--vertical-cols',verticalColumns);rows=Math.ceil(stationary.length/middleColumns);beltTracks.forEach((t,i)=>{t.style.gridColumn=cfg.lanes===2?(i===0?'1':String(verticalColumns)):cfg.axis==='center'?'2':'1';t.style.gridRow=`1 / span ${rows}`;});stationary.forEach((s,i)=>{s.style.gridColumn=cfg.lanes===2?String(2+i%middleColumns):cfg.axis==='center'?String((lastWide?[1,3,4]:[1,3])[i%middleColumns]):String(2+i%middleColumns);s.style.gridRow=String(1+Math.floor(i/middleColumns));});rows+=pocketCount?1:0;}
  if(!vertical){rows=0;let fill=0;for(const child of board.children){if(child.classList.contains('shelf')){if(++fill===columns){rows++;fill=0;}}else{if(fill){rows++;fill=0;}rows+=child.style.gridRow==='span 3'?3:1;}}if(fill)rows++;}
  if(lastWide&&!vertical){
   const shelfRows=Math.ceil(stationary.length/4),trackRows=game.expedition.features.includes('carousel')||beltTracks.some(t=>t.dataset.axis==='vertical')?2:1;
   stationary.forEach((s,i)=>{s.style.gridColumn=String(1+i%4);s.style.gridRow=String(1+Math.floor(i/4));});
   beltTracks.forEach((t,i)=>{t.style.gridColumn=beltTracks.length===1?'1 / span 4':`${1+i*2} / span 2`;t.style.gridRow=`${shelfRows+1} / span ${trackRows}`;});
   const tray=board.querySelector('.pocket-tray');if(tray)tray.style.gridRow=String(shelfRows+(beltTracks.length?trackRows:0)+1);
   rows=shelfRows+(beltTracks.length?trackRows:0)+(pocketCount?1:0);
  }
  board.style.setProperty('--shelf-rows',rows);board.classList.toggle('has-basket',pockets.length>0);
  $('beltPause').textContent=beltPaused?'▶ Run belts':'Ⅱ Hold belts';
  if(hint){const lane=beltTracks.findIndex(t=>t.querySelector(`[data-shelf="${hint.from[0]}"]`));if(lane>=0){const t=beltTracks[lane],i=[...t.children].findIndex(s=>+s.dataset.shelf===hint.from[0]);beltTravel=(1-i)*((t.dataset.axis==='vertical'?t.clientHeight:t.clientWidth)/2)*(lane%2?-1:1);}}
  refreshBeltGeometry();positionBelts();
  beltTracks.forEach(track=>beltResizeObserver?.observe(track));
 }
 function positionBelts(){
  // Reading layout on each animation frame caused repeated forced reflows.
  // Track geometry now updates on render and actual resize only.
  beltGeometry.forEach(({track,vertical,width,height,shelves},lane)=>{
   const cell=(vertical?height:width)/2,total=cell*3,direction=lane%2?-1:1;
   if(track.classList.contains('carousel-track')){shelves.forEach((s,i)=>{const a=beltTravel/90+i*Math.PI*2/3;s.style.transform=`translate3d(${width*.285+Math.cos(a)*width*.265}px,${height*.28+Math.sin(a)*height*.26}px,0)`;s.style.zIndex=String(Math.round(5+Math.sin(a)*3));});return;}
   if(cell<=0)return;
   shelves.forEach((s,i)=>{const x=((i*cell+beltTravel*direction)%total+total)%total-cell;
    s.style.transform=vertical?`translate3d(6px,${x+6}px,0)`:`translate3d(${x+6}px,0,0)`;
   });
  });
 }
 function beltFrame(now){
  const dt=beltLast?Math.min(.05,(now-beltLast)/1000):0;beltLast=now;
  if(page==='play'&&!window.SORTIE_PORTRAIT_BLOCKED&&game.config.conveyor&&!beltPaused&&!document.hidden&&!document.querySelector('dialog[open]')&&game.status==='playing'&&!reducedMotion()){
   const cfg=game.config.conveyor;
   // Smooth reversals in Overdrive, using only active playing time.
   beltTime+=dt;let factor=1;const motion=cfg.motion||'steady';
   if(game.expedition.features.includes('elevator'))factor=(beltTime%6<1?0:1.3)*(Math.floor(beltTime/18)%2?-1:1);
   if(motion==='surge')factor=1+.55*Math.sin(beltTime*.9);
   if(motion==='stopgo')factor=(beltTime%8)<2.0?0:1.25;
   if(motion==='matchflip')factor=game.matches%2?-1:1;
   if(motion==='switchback'||cfg.reverse)factor*=Math.floor(beltTime/12)%2?-1:1;
   beltTravel+=dt*cfg.speed*factor;positionBelts();
  }
  requestAnimationFrame(beltFrame);
 }
 attach('beltPause',()=>{beltPaused=!beltPaused;$('beltPause').textContent=beltPaused?'▶ Run belts':'Ⅱ Hold belts';});
 attach('beltStep',()=>{if(pointerStart||settlingDrag)return;clearSelections();beltTravel+=(beltTracks[0]?(beltTracks[0].dataset.axis==='vertical'?beltTracks[0].clientHeight:beltTracks[0].clientWidth):300)/2;render();toast('Next shelves brought into reach.');});
 board.addEventListener('focusin',e=>{if(!e.target.closest('.conveyor-track')||!e.target.matches(':focus-visible'))return;beltPaused=true;$('beltPause').textContent='▶ Run belts';const track=e.target.closest('.conveyor-track'),lane=beltTracks.indexOf(track),i=[...track.children].indexOf(e.target.closest('.shelf'));beltTravel=(1-i)*((track.dataset.axis==='vertical'?track.clientHeight:track.clientWidth)/2)*(lane%2?-1:1);positionBelts();track.scrollLeft=0;});
 requestAnimationFrame(beltFrame);
 function levelGoals(n){return progress.targets(n===level?game.timeLimit:new window.ShelfEngine(n).timeLimit);}
 function updateRunClock(){
  const now=performance.now(),delta=Math.max(0,(now-clockLast)/1000);clockLast=now;
  if(page==='play'&&!window.SORTIE_PORTRAIT_BLOCKED&&window.SORTIE_NATIVE?.active!==false&&!document.hidden&&game.status==='playing'&&!document.querySelector('dialog[open]'))game.tick(delta);
  elapsed=game.spentSeconds;const goals=levelGoals(level);
  $('runClock').textContent=`⏳ ${formatTime(game.remainingSeconds)} left · ★★★ ${formatTime(goals.three)} · ★★ ${formatTime(goals.two)} · ★ ${formatTime(goals.full)}`;
  $('clock').textContent=formatTime(game.remainingSeconds);$('modeBadge').textContent='⏳ '+formatTime(game.remainingSeconds);$('clockBox').classList.toggle('urgent',game.remainingSeconds<=25);
 }
 let progressTicks=0;
 setInterval(()=>{updateRunClock();if(page==='play'&&game.status==='lost'&&!dialogShown){save();render();showEnd();}else if(page==='play'&&game.status==='playing'&&++progressTicks%20===0)save();},250);
 function go(path){updateRunClock();save();if(location.hash==='#'+path)route();else location.hash=path;}
 function stars(n){const value=records[n]?.stars||0;return '★'.repeat(value)+'☆'.repeat(3-value);}
 function route(){
  const returningToMap=page==='level'||page==='play';
  mapCompanion?.destroy();mapCompanion=null;
  updateRunClock();cancelDrag();for(const d of document.querySelectorAll('dialog[open]'))closeDialog(d.id);
  window.SORTIE_MAP_MOTION?.mount(null);
  const parts=location.hash.slice(1).split('/'),type=parts[0],n=Number(parts[1]);document.documentElement.classList.remove('landing-fixed');document.body.classList.remove('landing-fixed','home-open');
  if(!type||type==='home'){
   page='home';lockPlay(false);document.body.classList.add('journey-open','home-open');document.querySelector('main.shell').hidden=true;
   const host=$('journey');host.hidden=false;let freed=0;for(let w=0;w<14;w++)freed+=rescues.count(clearedLevels,w);
   host.innerHTML=window.SORTIE_HOME.markup({profile:tortieProfile,stars:Object.values(records).reduce((sum,r)=>sum+r.stars,0),freed,cleared:clearedLevels.size,unlocked});
   $('homeCustomize').onclick=editBuddy;$('homeJournal').onclick=showPetProgress;$('homeBackup').onclick=openTransfer;$('homeShop').onclick=showShop;
   document.title='Home · Sortie-Tortie';clockLast=performance.now();syncAudio();save();return;
  }
  if(type==='play'&&progress.canEnter(n,unlocked)){
   page='play';lockPlay(true);$('journey').hidden=true;document.querySelector('main.shell').hidden=false;document.body.classList.remove('journey-open');
   if(level!==n||mode!=='campaign')reset(n,'campaign');else{render();if(game.status!=='playing')showEnd();}
   document.title=`Level ${n} · Sortie-Tortie`;clockLast=performance.now();syncAudio();maybeIntroduce();return;
  }
  if(type==='bonus'&&mode!=='campaign'){page='play';lockPlay(true);$('journey').hidden=true;document.querySelector('main.shell').hidden=false;document.body.classList.remove('journey-open');syncAudio();return;}
  page=type==='level'||type==='play'?'level':'map';lockPlay(false);document.body.classList.add('journey-open');document.querySelector('main.shell').hidden=true;
  const host=$('journey');host.hidden=false;host.replaceChildren();host.innerHTML='<header class="journey-header"><a href="#home" class="journey-brand" aria-label="Sortie-Tortie">'+window.SORTIE_BRAND.logo()+'</a><button id="ambientMusic" class="ambient-music" type="button" aria-label="Play background music">♫ Play</button><a href="#home" class="home-nav-button"><span aria-hidden="true">⌂</span> Home</a></header>';
  if(page==='level'){document.documentElement.classList.add('landing-fixed');document.body.classList.add('landing-fixed');
   const target=Number.isInteger(n)&&n>=1&&n<=LEVEL_COUNT?n:1,cfg=(target===level?game:new window.ShelfEngine(target)).config,world=window.SORTIE_MAPS.forLevel(target),goals=levelGoals(target),open=progress.canEnter(target,unlocked),record=records[target];
   host.innerHTML+=`<section class="level-landing"><a class="back-map" href="#map/${Math.ceil(target/80)}">← Back to trail map</a><p class="journey-eyebrow">${world.name} · ${rescues.arc(Math.floor((target-1)/80),target)} · ${cfg.difficulty}</p><div class="portal-orb large ${open?'':'locked'}" aria-hidden="true">${open?target:'🔒'}</div><h1>Level ${target}</h1><p class="rescue-note">${target%8===0?"Bring "+window.SORTIE_RESCUE_ART.casts[Math.floor((target-1)/80)][Math.floor((target-1)%80/8)].name+" home by finishing this rescue chapter.":"Follow the ribbon glow · next friend returns at level "+(Math.ceil(target/8)*8)}</p><p class="earned-stars" aria-label="${record?.stars||0} of 3 stars">${stars(target)}</p><p>${cfg.shelves} clearings · up to ${cfg.stockLayers||cfg.depth} stock layers${cfg.conveyor?.lanes?' · Gentle moving conveyors':''}</p>${cfg.mechanicTip?`<p class="mechanic-tip">${cfg.mechanicTip}</p>`:''}<div class="star-targets"><span><b>★★★</b> ${formatTime(goals.three)} or faster</span><span><b>★★</b> ${formatTime(goals.two)} or faster</span><span><b>★</b> Before ${formatTime(goals.full)} — time limit</span></div><p>${record?.bestSeconds!=null?'Personal best: '+formatTime(record.bestSeconds):record?'Previously cleared. Replay to set a gentler, speedier time.':'A fresh little puzzle is waiting.'}</p><button id="enterPortal" class="journey-primary" ${open?'':'disabled'}>${open?(level===target&&mode==='campaign'&&game.status==='playing'&&game.moves?'Continue journey':'Begin this little journey'):'Beat level '+(target-1)+' to unlock'}</button><p class="journey-small">${!eligible&&level===target&&game.status==='playing'?'This saved attempt predates timing. Finish for one star, or restart in-game to earn speed stars.<br>':''}Only time spent playing counts.<br>Replay for brighter stars; your best is saved.</p></section>`;
   tortieLevel=target;fitLanding();requestAnimationFrame(fitLanding);
   $('enterPortal').addEventListener('click',()=>{if(level===target&&mode==='campaign'&&game.status==='playing')go('play/'+target);else reset(target,'campaign');});
   document.title=`Level ${target} portal · Sortie-Tortie`;
  }else{
   const atlas=window.SORTIE_MAPS,section=Math.max(1,Math.min(14,Math.floor(n)||Math.ceil(unlocked/80))),region=atlas.regions[section-1],first=region.first,last=region.last,count=clearedLevels.size,totalStars=Object.values(records).reduce((sum,r)=>sum+r.stars,0);
   host.style.setProperty('--map-sky',region.sky);host.style.setProperty('--map-land',region.land);host.style.setProperty('--map-ink',region.ink);host.style.setProperty('--map-path',region.path);
   const regionCleared=[...clearedLevels].filter(l=>l>=first&&l<=last).length;
   const regionRestore=rescues.count(clearedLevels,section-1)/10;host.innerHTML+=`<div class="atlas-progress"><span>✿ ${count}/${LEVEL_COUNT} cleared</span><span>★ ${totalStars}/${LEVEL_COUNT*3} stars</span><a href="#level/${unlocked}">Keep wandering at ${unlocked} →</a></div><details class="map-selector"><summary>Choose habitat</summary><nav class="region-strip" aria-label="Choose one of fourteen maps">${atlas.regions.map((r,idx)=>`<a href="#map/${r.number}" class="region-card ${r.number===section?'selected':''}" ${r.number===section?'aria-current="page"':''} aria-label="Map ${r.number}: ${r.name}, levels ${r.first} to ${r.last}${r.first>unlocked?', locked':''}">${atlas.scene(r,rescues.count(clearedLevels,idx)/10)}<span>${r.name}</span><small>${r.first>unlocked?'🔒 ':''}${r.first}–${r.last} · ${rescues.count(clearedLevels,idx)}/10 friends</small></a>`).join('')}</nav></details><section class="region-hero"><div class="region-panorama">${atlas.scene(region,regionRestore)}</div><div class="region-caption"><p class="journey-eyebrow">HABITAT ${section} OF 14 · LEVELS ${first}–${last}</p><h1>${region.name}</h1><p>${rescues.chapters[section-1]}</p><div class="region-completion"><progress max="80" value="${regionCleared}" aria-label="Region completion"></progress><span>${regionCleared}/80 cleared · ${rescues.count(clearedLevels,section-1)}/10 friends home</span></div><p class="journey-small habitat-restoration">The more friends you bring home here, the warmer and brighter this habitat becomes.</p></div></section><nav class="trail-jumps" aria-label="Jump along this map"><span>Drift along the trail</span>${[0,20,40,60].map((offset,ix)=>`<button type="button" data-jump="${first+offset}">${rescues.arcTitles[section-1][ix]} · ${first+offset}–${first+offset+19}</button>`).join('')}</nav><section class="portal-path scenic-trail" aria-label="${region.name} level trail, levels ${first} through ${last}">${atlas.trail(region,regionRestore)}</section><footer class="map-finish"><span>✦ End of ${region.name} ✦</span>${section<14?`<a class="journey-primary" href="#map/${section+1}">Drift into ${atlas.regions[section].name} →</a>`:'<p>The trail grows quiet. Every habitat is safe, peaceful, and glowing again.</p>'}</footer>`;
   const petPanel=document.createElement('div');petPanel.innerHTML=petProgressMarkup(true,section-1)+'<div class="map-buddy-actions"><button type="button" class="pet-map-open">Rescue journal →</button><button type="button" class="btn secondary edit-buddy">🐢 Customize Tortie</button><button type="button" class="btn secondary transfer-map">Transfer progress</button></div>';host.querySelector('.region-hero').after(petPanel);petPanel.querySelector('.pet-map-open').addEventListener('click',showPetProgress);petPanel.querySelector('.edit-buddy').addEventListener('click',editBuddy);petPanel.querySelector('.transfer-map').addEventListener('click',openTransfer);
   const friends=document.createElement('div');friends.className='map-friends';friends.setAttribute('aria-label','Freed habitat friends');friends.innerHTML=window.SORTIE_RESCUE_ART.casts[section-1].map((a,i)=>rescues.freed(clearedLevels,section-1,i)?window.SORTIE_RESCUE_ART.svg(section-1,i,true):'').join('');host.querySelector('.region-panorama').append(friends);
   const path=host.querySelector('.portal-path');
   for(let i=first;i<=last;i++){const open=progress.canEnter(i,unlocked),a=document.createElement('a'),point=atlas.point(i-first,region.number);a.href='#level/'+i;a.id='portal-'+i;a.className='portal-card'+(i%8===0?' rescue-portal':'')+(open?'':' is-locked')+(i===unlocked?' next-portal':'')+(clearedLevels.has(i)?' cleared-portal':'');a.style.left=(point.x/640*100)+'%';a.style.top=(point.y-34)+'px';a.setAttribute('aria-label',`Level ${i}, ${open?'unlocked':'locked'}, ${records[i]?.stars||0} stars`);a.innerHTML=`<span class="portal-orb">${i}</span><span class="portal-stars">${open?stars(i):'🔒'}</span>${i===unlocked?'<small>NEXT STOP</small>':i%8===0?'<small>✦ RESCUE</small>':''}`;path.append(a);}
   mapCompanion=window.SORTIE_TORTIE.mount(path,{region,start:tortieLevel>=first&&tortieLevel<=last?tortieLevel:first,onArrive:target=>{tortieLevel=target;go('level/'+target);}});
   host.querySelectorAll('[data-jump]').forEach(b=>b.addEventListener('click',()=>host.querySelector('#portal-'+b.dataset.jump).scrollIntoView({block:'center',behavior:reducedMotion()?'auto':'smooth'})));

   document.title=region.name+' · Sortie-Tortie';window.SORTIE_MAP_MOTION?.mount(host);

  }
  host.querySelector('h1')?.setAttribute('tabindex','-1');host.querySelector('h1')?.focus({preventScroll:true});window.scrollTo(0,0);if(page==='map'&&returningToMap){const current=host.querySelector('#portal-'+tortieLevel);if(current&&Number(current.style.top.replace('px',''))>300)current.scrollIntoView({block:'center'});}clockLast=performance.now();syncAudio();save();
 }
 window.addEventListener('hashchange',route);
 function updateMusicButton(){
  const playing=soundtrack.playing,starting=soundtrack.state==='starting';
  $('musicBtn').textContent=playing?'♫ Music on':starting?'♫ Starting':'♫ Play';
  $('musicBtn').setAttribute('aria-pressed',String(playing));
  $('musicBtn').setAttribute('aria-label',playing?'Pause background music':'Play background music');
  $('musicBtn').title=playing?'Pause background music':'Tap to play background music';
  $('musicBtn').dataset.state=soundtrack.state;
  const ambient=$('ambientMusic');if(ambient){ambient.textContent=playing?'♫ On':starting?'♫ …':'♫ Play';ambient.setAttribute('aria-pressed',String(playing));ambient.setAttribute('aria-label',playing?'Pause background music':'Play background music');ambient.title=playing?'Pause background music':'Play background music';}

 }
 function syncAudio(gesture=false){storyAudio.update(sceneFrame,soundOn&&!document.hidden&&window.SORTIE_NATIVE?.active!==false);soundtrack.setEffectsActive(!document.hidden&&window.SORTIE_NATIVE?.active!==false);soundtrack.setWorld(window.SORTIE_AUDIO_LEVEL(page,location.hash,level,unlocked));return soundtrack.setPlaying(musicOn&&window.SORTIE_NATIVE?.active!==false&&!window.SORTIE_PORTRAIT_BLOCKED&&!document.hidden&&(sceneFrame?!sceneFrame.paused:(page!=='play'||game.status==='playing')&&!(page==='play'?document.querySelector('dialog[open]'):document.querySelector('#storyDialog[open]'))),{gesture});}
 function woohoo(){if(soundOn)soundtrack.unlock().then(ok=>{if(ok&&soundOn)soundtrack.woohoo();});}
 function chime(id){const animal=window.SORTIE_RESCUE_ART.casts[rescueWorld()][animalIds.indexOf(id)];if(soundOn&&animal)soundtrack.unlock().then(ok=>{if(ok&&soundOn)soundtrack.chime(id,effectivePetArtMode(),animal);});}
 function unlockAudio(e){
  if(e.target.closest?.('#musicBtn,#ambientMusic,.audio-settings'))return;
  syncAudio(true);
  if(soundOn)soundtrack.unlock();
 }
 // Completed taps are activation gestures on iPhone; touch-down alone is not.
 document.addEventListener('pointerdown',unlockAudio,{capture:true,passive:true});
 document.addEventListener('pointerup',unlockAudio,{capture:true,passive:true});
 document.addEventListener('click',unlockAudio,{capture:true});
 document.addEventListener('touchend',unlockAudio,{passive:true});
 document.addEventListener('keydown',unlockAudio);
 function toggleMusic(){
  musicOn=!(soundtrack.playing||soundtrack.state==='starting');
  if(soundOn)soundtrack.unlock();
  syncAudio(true).then(playing=>{if(musicOn&&!playing&&['blocked','error'].includes(soundtrack.state))toast('Audio could not start. Tap Play again, or open this game in Safari.');});
  save();
 }
 attach('musicBtn',toggleMusic);
 document.addEventListener('click',e=>{if(e.target.closest('#ambientMusic'))toggleMusic();});
 $('detailsContent').append(document.querySelector('main.shell .hero'),document.querySelector('main.shell .quick-picks'),document.querySelector('main.shell .bottom-note'));
 attach('viewBtn',()=>openDialog('detailsDialog'));attach('closeDetailsBtn',()=>closeDialog('detailsDialog'));
 attach('soundBtn',()=>{soundOn=!soundOn;render();save();if(soundOn)soundtrack.restartEffects().then(()=>chime(animalIds[0]));});
 attach('endMapBtn',()=>go('map/'+Math.ceil(level/80)));
 attach('pauseBtn',()=>openDialog('pauseDialog'));attach('resumeBtn',()=>{closeDialog('pauseDialog');syncAudio(true);});
 $('volumeRange').addEventListener('input',e=>{soundtrack.setVolume(Number(e.target.value)/100);$('volumeValue').textContent=Math.round(soundtrack.volume*100)+'%';save();});
 attach('testMatchBtn',()=>{syncAudio(true);soundtrack.restartEffects().then(ok=>{if(ok&&soundOn)soundtrack.chime(animalIds[0],effectivePetArtMode(),window.SORTIE_RESCUE_ART.casts[rescueWorld()][0]);$('audioTestStatus').textContent=!soundOn?'Sound effects are off. Turn Sound on first.':soundtrack.volume===0?'Volume is muted. Raise the slider and try again.':ok?'Effects restarted. Listen for the animal call.':'Effects could not restart. Tap again to retry.';});});
 attach('testAudioBtn',()=>{soundtrack.testSound().then(ok=>{$('audioTestStatus').textContent=!ok?'Playback was blocked. Open in Safari and tap Test sound again.':soundtrack.volume===0?'Volume is muted. Raise the slider and test again.':'Playing a music test clip. Use your phone’s media-volume buttons if needed.';});});
 for(const d of document.querySelectorAll('dialog'))d.addEventListener('close',()=>{if(d.open)return;d.classList.remove('open');d.setAttribute('aria-hidden','true');syncAudio();});
 $('endDialog').addEventListener('cancel',e=>e.preventDefault());
 board.addEventListener('keydown',e=>{const b=e.target.closest('.product');if(!b||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const all=[...board.querySelectorAll('.product:not(:disabled)')],i=all.indexOf(b),columns=getComputedStyle(board).gridTemplateColumns.split(' ').length,delta={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3*columns,ArrowDown:3*columns}[e.key];all[Math.max(0,Math.min(all.length-1,i+delta))]?.focus();});
 window.addEventListener('sortie-app-state',e=>{updateRunClock();clockLast=performance.now();save();cancelDrag();if(!e.detail.active&&page==='play'&&game.status==='playing')openDialog('pauseDialog');syncAudio();});
 document.addEventListener('visibilitychange',()=>{clockLast=performance.now();save();cancelDrag();syncAudio();});window.addEventListener('pagehide',()=>{updateRunClock();save();cancelDrag();storyAudio.stop();soundtrack.setEffectsActive(false);soundtrack.setPlaying(false);});window.addEventListener('pageshow',()=>{clockLast=performance.now();syncAudio();});

 const menu=document.createElement('div');menu.className='pause-tools';menu.setAttribute('aria-label','More game controls');
 $('pauseTitle').after(menu);
 for(const id of ['shuffleBtn','rescueBtn','newBtn','viewBtn','howBtn','petModeBtn']){const button=$(id);if(!button)continue;menu.append(button);button.addEventListener('click',()=>closeDialog('pauseDialog'),{capture:true});}
 document.querySelector('.top-actions').append($('pauseBtn'));$('pauseBtn').textContent='Cozy menu';$('pauseBtn').className='pill-btn';
 $('transferPause').textContent='Save or restore your cozy trail';
 const homeButton=document.createElement('button');homeButton.className='btn secondary';homeButton.textContent='Back home';homeButton.onclick=()=>go('home');$('resumeBtn').after(homeButton);
 const downloadBackup=document.createElement('button');downloadBackup.type='button';downloadBackup.className='btn secondary';downloadBackup.textContent='Download backup';$('exportProgress').after(downloadBackup);
 downloadBackup.onclick=()=>{save();try{const data=window.SORTIE_TRANSFER.encode(saveData());const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));const link=document.createElement('a');link.href=url;link.download='Sortie-Tortie-progress-'+dayKey()+'.json';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);$('transferStatus').textContent='Backup created. Keep the downloaded file somewhere safe.';}catch{$('transferStatus').textContent='Could not create a backup. Try Create progress code instead.';}};
 const importFile=document.createElement('input');importFile.type='file';importFile.accept='.json,application/json';importFile.id='backupFile';const importLabel=document.createElement('label');importLabel.htmlFor='backupFile';importLabel.textContent='Restore from a backup file';importLabel.className='backup-file-label';$('transferCode').before(importLabel,importFile);
 importFile.onchange=async()=>{const file=importFile.files?.[0];if(!file)return;if(file.size>500000){$('transferStatus').textContent='This backup file is too large.';return;}try{$('transferCode').value=await file.text();reviewTransfer();}catch{$('transferStatus').textContent='The backup could not be read.';}importFile.value='';};

 const version=document.createElement('p');version.className='app-version';version.textContent='Sortie-Tortie · v'+APP_VERSION;$('resumeBtn').after(version);
 const updateButton=document.createElement('button');updateButton.type='button';updateButton.className='btn secondary';updateButton.textContent='Check for updates';version.after(updateButton);
 updateButton.onclick=async()=>{updateButton.disabled=true;try{const response=await fetch('release-manifest.json',{cache:'no-store'});if(!response.ok)throw Error();const release=await response.json();if(!/^\d+\.\d+\.\d+$/.test(release.version))throw Error();const newer=release.version!==APP_VERSION;version.textContent=newer?'A fresh update is ready. Your progress will be saved.':'You’re up to date · v'+APP_VERSION;if(newer){updateButton.textContent='Save & reload update';updateButton.onclick=()=>{if(save()!==false)location.reload();};}}catch{version.textContent='Could not check right now. Try again when connected.';}finally{updateButton.disabled=false;}};
 $('brandMark').innerHTML=window.SHELF_MARK();
 document.querySelector('.brand h1').innerHTML=window.SORTIE_BRAND.logo();document.querySelector('.brand h1').setAttribute('aria-label','Sortie-Tortie');
 window.SORTIE_SCENES.init({open:openDialog,close:closeDialog,audio(frame){sceneFrame=frame;syncAudio();},enableAudio(){soundOn=true;musicOn=true;syncAudio(true);save();$('storyAudio').textContent='♪ Sound enabled';}});render();save();route();if(!storyIntroSeen)window.SORTIE_SCENES.opening(()=>{storyIntroSeen=true;save();if(page==='play'&&game.status!=='playing')showEnd();});
})();
