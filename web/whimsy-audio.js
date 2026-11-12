/* Habitat-based soundtrack plus procedural item sound design. Music uses bundled local loops; no external streams or dependencies. */
(function(root){
 'use strict';
 const WORLD_NAMES=['Clover Commons','Apricot Orchard','Mushroom Hollow','Pearlwater Coast','Crystal Caverns','Maplewood Vale','Snowbell Summit','Saffron Sands','Cloudberry Isles','Moonflower Gardens','Golden Savannah','Purrlight Village','Wagging Willow','Starlore Sanctuary'];
 const COLORS=['#83b779','#e5ae6d','#a895c4','#7bbdcb','#ae9bdd','#c78a65','#8fb9cc','#d6ac70','#a6bde9','#a995ce','#e6aa45','#d38bb8','#78bdb2','#a48aef'];
 const SOFT=['#f0f7de','#fff1d8','#f0eaf8','#e1f6f8','#f0eafa','#faeddd','#eaf8fd','#fff1d9','#e8f1fe','#f4eafe','#fff0ca','#fff0f8','#e9faf1','#eee8ff'];
 // A habitat occupies 80 consecutive campaign levels; no legacy difficulty-range grouping.
 const worldForLevel=n=>Math.min(13,Math.max(0,Math.floor(((Number.isFinite(Number(n))?Number(n):1)-1)/80)));
 // Select scenery music independently of the last played puzzle.
 function sceneLevel(page,hash,level,unlocked=1){
  const n=Math.floor(Number(String(hash).split('/')[1]));
  if(page==='home')return 1;
  if(page==='map')return (Math.max(1,Math.min(14,n||Math.ceil(unlocked/80)))-1)*80+1;
  if(page==='level')return Math.max(1,Math.min(1120,n||1));
  return level;
 }
 root.SORTIE_AUDIO_LEVEL=sceneLevel;
 const TRACK_TITLES=["Cloverlight Dance", "Apricot Sunbeams", "Lanterns in the Moss", "Pearlwater Postcard", "A Thousand Tiny Stars", "Maple Tea at Four", "Snowbell Wishes", "Saffron Moonrise", "Cloudberry Carousel", "Moonflower Lullaby", "Acacia Sunrise", "Velvet Paw Waltz", "Willow Walkies", "Starlore Reverie"];
 root.SHELF_WORLD_INFO=n=>{const index=worldForLevel(n);return {index,track:TRACK_TITLES[index],name:WORLD_NAMES[index],accent:COLORS[index],soft:SOFT[index]};};
 // Procedural fallback arrangement data retained for sound effects and compatibility.
 // The published soundtrack now uses bundled habitat loops, one musical identity per map,
 // while keeping local generation for item chimes and celebration effects.
 const motifs=[
 [0,2,4,5,4,2,1,-1,2,4,6,5,4,2,0,-1],
 [0,3,4,6,5,4,2,-1,3,4,6,7,6,4,3,-1],
 [4,2,1,-1,3,4,5,3,2,-1,1,3,4,2,0,-1],
 [0,-1,3,4,5,3,4,-1,2,3,5,6,4,3,1,-1],
 [1,3,5,3,4,6,5,-1,2,4,5,7,5,4,2,-1],
 [0,2,-1,4,3,1,3,-1,5,4,2,4,6,3,1,-1],
 [0,3,6,4,5,2,4,-1,3,5,7,5,4,2,0,-1],
 [0,2,4,2,5,4,2,-1,1,3,5,3,6,4,2,-1],
 [4,-1,3,1,2,-1,0,2,4,5,-1,3,2,1,0,-1],
 [0,-1,2,3,4,2,5,-1,3,5,4,6,5,3,1,-1],
 [0,3,5,4,6,5,3,-1,2,4,7,6,5,4,2,-1],
 [0,2,4,6,7,5,4,-1,3,5,7,8,6,4,2,-1],
 [4,-1,2,1,3,-1,2,0,2,4,3,-1,1,2,0,-1],
 [0,4,2,5,3,6,4,-1,1,5,3,7,4,6,2,-1],
 [0,3,5,7,5,3,4,6,2,4,6,8,6,4,3,-1],
 [2,4,6,3,5,7,4,-1,1,3,5,2,4,6,8,-1],
 [0,4,7,9,7,5,4,-1,3,6,8,10,8,6,4,0]
 ];
 const TEMPOS=[124,132,116,120,134,128,140,138,112,130,144,128,110,138,150,136,148];
 const ROOTS=[60,62,57,65,64,59,67,60,57,62,64,65,57,60,67,62,60];
 const SCALE=[0,2,4,7,9];
 const SCALE_MYST=[0,2,3,7,9];
 const LEADS=['sine','triangle','sine','triangle','sine','triangle','triangle','triangle','sine','triangle','triangle','sine','sine','triangle','triangle','triangle','sine'];
 const FOGGY=new Set([2,3,8,12,16]);
 const PROG=[[0,5,3,4],[0,3,5,4],[0,4,5,3],[0,5,4,3],[0,4,3,5],[0,5,3,4],[0,3,4,5],[0,5,4,3],[0,3,4,5],[0,4,3,5],[0,5,3,4],[0,5,4,3],[0,3,5,4],[0,4,5,3],[0,5,3,4],[0,3,5,4],[0,5,3,4]];
 const SFX={
  strawberry:{notes:[76,79,83],wave:'sine',dur:.15},lemon:{notes:[84,88,91],wave:'triangle',dur:.12},
  milk:{notes:[62,69,74],wave:'sine',dur:.21},donut:{notes:[72,76,79,84],wave:'sine',dur:.13},
  apple:{notes:[66,72,78],wave:'triangle',dur:.12},grapes:{notes:[81,84,88,91],wave:'sine',dur:.11},
  pretzel:{notes:[60,67,72],wave:'triangle',dur:.10},honey:{notes:[64,69,76,81],wave:'sine',dur:.22},
  avocado:{notes:[60,64,69],wave:'sine',dur:.18},cookie:{notes:[72,79,84],wave:'triangle',dur:.10},
  cherries:{notes:[84,88,91,96],wave:'sine',dur:.085},cake:{notes:[76,81,84,88,93],wave:'sine',dur:.13}
 };
 const DOG_SFX={yorkie:[80,92,87,96],miniSchnauzer:[68,80,75,84]};
 const DOG_MAP={strawberry:'goldenRetriever',lemon:'corgi',milk:'beagle',donut:'dalmatian',apple:'dachshund',grapes:'shibaInu',pretzel:'miniSchnauzer',honey:'borderCollie',avocado:'frenchBulldog',cookie:'yorkie',cherries:'poodle',cake:'australianShepherd'};
 const midiFreq=m=>440*Math.pow(2,(m-69)/12);
 function degree(root,n,mystery=false){const sc=mystery?SCALE_MYST:SCALE;return root+sc[((n%5)+5)%5]+12*Math.floor(n/5);}
 class ShelfAudio{
  constructor(){this.volume=.75;this.context=null;this.master=null;this.musicBus=null;this.noiseBuffer=null;this.state='ready';this.requested=false;this.hasPlayed=false;this.onChange=()=>{};this.world=0;this.timer=null;this.nextTime=0;this.step=0;this.scheduled=0;this.effectTypes=[];this.playedWorlds=[];this._unlockPromise=null;this.active=true;this._needsReset=false;this._hasUnlocked=false;this._clockProbe=null;}
  get playing(){return this.state==='playing'&&this.context?.state==='running'&&!!this.timer;}
  setWorld(level){const w=worldForLevel(level);if(w===this.world)return;
   const wasPlaying=this.playing;
   if(wasPlaying)this.stopMusic();
   this.world=w;this.step=0;this.nextTime=0;
   if(wasPlaying)this.beginMusic();
  }
  setVolume(value){
   const n=Number(value);this.volume=Number.isFinite(n)?Math.max(0,Math.min(1,n)):.75;
   if(this.master&&this.context){const p=this.master.gain,t=this.context.currentTime;p.cancelScheduledValues(t);p.setTargetAtTime(this.volume*1.5,t,.025);}
   return this.volume;
  }
  requestPlaybackSession(){
   // Feature-detected Audio Session API: request media playback on supported iPhones.
   try{if(root.navigator?.audioSession)root.navigator.audioSession.type='playback';}catch{}
  }
  contextReady(){if(this.context&&this.context.state!=='closed')return this.context;
   const Audio=root.AudioContext||root.webkitAudioContext;
   if(!Audio){this.state='error';this.onChange();return null;}
   try{const c=this.context=new Audio();this.master=c.createGain();this.master.gain.value=this.volume*1.5;this.master.connect(c.destination);
    c.onstatechange=()=>{
     if(c!==this.context)return;
     if(c.state!=='running'){if(c.state==='interrupted'||this._hasUnlocked)this._needsReset=true;this.stopMusic();this.state=this.requested?'blocked':'off';this.onChange();}
     else if(this.requested)this.beginMusic();
    };return c;}
   catch{this.state='error';this.onChange();return null;}
  }
  retireContext(){
   const c=this.context;this.stopMusic();this.context=null;this.master=null;this.noiseBuffer=null;this._animalBuffers?.clear();this._animalVoices?.clear();this._unlockPromise=null;this._needsReset=false;this._hasUnlocked=false;this._clockProbe=null;
   if(c){c.onstatechange=null;try{Promise.resolve(c.close()).catch(()=>{});}catch{}}
  }
  setActive(active){active=!!active;if(active===this.active)return Promise.resolve(false);this.active=active;if(!active)this.retireContext();return Promise.resolve(active);}
  restart(){this.retireContext();return this.unlock();}
  unlock(){
   if(!this.active)return Promise.resolve(false);
   this.requestPlaybackSession();
   const now=root.performance?.now?.()??Date.now(),old=this.context,probe=this._clockProbe;
   // Some iOS interruptions report running while the audio clock stops advancing.
   if(old?.state==='running'&&probe&&now-probe.wall>1000&&old.currentTime<=probe.audio+.001)this._needsReset=true;
   if(this._needsReset||old?.state==='interrupted'||old?.state==='closed')this.retireContext();
   const c=this.contextReady();if(!c)return Promise.resolve(false);
   const ready=()=>{if(c!==this.context||!this.active)return false;this._hasUnlocked=true;this._needsReset=false;this._clockProbe={wall:root.performance?.now?.()??Date.now(),audio:c.currentTime};if(this.requested&&this.state!=='playing')this.beginMusic();return true;};
   if(c.state==='running')return Promise.resolve(ready());
   if(this._unlockPromise)return this._unlockPromise;
   // Prime output synchronously inside the gesture, before waiting on resume().
   try{if(c.createBufferSource&&c.createBuffer){const source=c.createBufferSource();source.buffer=c.createBuffer(1,1,c.sampleRate||44100);source.connect(c.destination);source.onended=()=>source.disconnect();source.start(0);}}catch{}
   let resume;try{resume=c.resume();}catch{this._needsReset=true;return Promise.resolve(false);}
   const pending=new Promise(resolve=>{
    let settled=false;const finish=ok=>{if(settled)return;settled=true;clearTimeout(timer);if(c===this.context&&!ok)this._needsReset=true;resolve(ok&&ready());};
    const timer=setTimeout(()=>finish(false),700);
    Promise.resolve(resume).then(()=>finish(c===this.context&&this.active&&c.state==='running'),()=>finish(false));
   });
   this._unlockPromise=pending;pending.then(()=>{if(this._unlockPromise===pending)this._unlockPromise=null;});return pending;
  }
  setPlaying(on,{gesture=false}={}){
   if(on&&gesture)this.requestPlaybackSession();
   this.requested=!!on;
   if(!on){this.stopMusic();this.state='off';this.onChange();return Promise.resolve(false);}
   if(this.playing)return Promise.resolve(true);
   if(!gesture&&(!this.hasPlayed||['blocked','error'].includes(this.state))){this.state=this.hasPlayed?'ready':'blocked';this.onChange();return Promise.resolve(false);}
   const c=this.contextReady();if(!c)return Promise.resolve(false);
   if(c.state==='running'){this.beginMusic();return Promise.resolve(true);}
   if(!gesture){this.state='blocked';this.onChange();return Promise.resolve(false);}
   this.state='starting';this.onChange();
   try{return Promise.resolve(c.resume()).then(()=>{if(this.requested&&c.state==='running'){this.beginMusic();return true;}this.state='blocked';this.onChange();return false;}).catch(()=>{this.state='blocked';this.onChange();return false;});}
   catch{this.state='blocked';this.onChange();return Promise.resolve(false);}
  }
  beginMusic(restart=false){const c=this.contextReady();if(!c||c.state!=='running'||!this.requested)return;
   if(restart)this.stopMusic();if(this.timer)return;
   this.musicBus=c.createGain();this.musicBus.gain.value=.8;this.musicBus.connect(this.master);
   this.nextTime=c.currentTime+.06;this.step=0;this.state='playing';this.hasPlayed=true;
   this.playedWorlds.push(this.world);this.queueMusic();
   this.timer=setInterval(()=>this.queueMusic(),90);this.onChange();
  }
  stopMusic(){if(this.timer){clearInterval(this.timer);this.timer=null;}
   if(this.musicBus&&this.context){const bus=this.musicBus,t=this.context.currentTime;bus.gain.setTargetAtTime(.0001,t,.035);this.musicBus=null;
    // Disconnect old audio graphs after the fade, including after many rapid
    // world switches. Otherwise hundreds of silent buses accumulate in Safari.
    setTimeout(()=>{try{bus.disconnect();}catch{}},450);
   }
   this.nextTime=0;this.step=0;
  }
  voice(note,t,duration=.22,loud=.055,wave='sine',bus=null,slide=0){const c=this.context;if(!c||c.state!=='running')return;
   const o=c.createOscillator(),gain=c.createGain(),freq=midiFreq(note);
   o.type=wave;o.frequency.setValueAtTime(freq,t);
   if(slide)o.frequency.exponentialRampToValueAtTime(freq*Math.pow(2,slide/12),t+duration*.8);
   gain.gain.setValueAtTime(.00001,t);
   gain.gain.exponentialRampToValueAtTime(Math.max(.00002,loud),t+.017);
   gain.gain.exponentialRampToValueAtTime(.00001,t+duration+.07);
   o.connect(gain);gain.connect(bus||this.master);o.onended=()=>{o.disconnect();gain.disconnect();};
   o.start(t);o.stop(t+duration+.09);this.scheduled++;
  }
  queueMusic(){const c=this.context;if(!this.requested||!this.musicBus||c?.state!=='running')return;
   const w=this.world,swing=(w===5||w===7)?1.06:1,stepDur=60/TEMPOS[w]/2;
   // Limited lookahead: if throttled in background, skip stale steps rather than
   // scheduling hundreds of late oscillators all at once.
   if(this.nextTime<c.currentTime-.25)this.nextTime=c.currentTime+.04;
   let safety=0;
   while(this.nextTime<c.currentTime+.24&&safety++<8){
    const k=this.step%16,bar=Math.floor(this.step/16)%4,t=this.nextTime,m=motifs[w][k],rootNote=ROOTS[w],mysterious=FOGGY.has(w);
    const chordRoot=rootNote-12+PROG[w][bar];
    if(m>=0){
     const melody=degree(rootNote,m,mysterious);
     this.voice(melody,t,.30+(w===12?.22:0),.052,LEADS[w],this.musicBus);
     if([3,7,11,15].includes(k)&&w%3===0)this.voice(melody+12,t+.06,.18,.016,'sine',this.musicBus);
    }
    if(k%4===0){this.voice(chordRoot,t,.53,.045,'sine',this.musicBus);}
    if(k%4===2){this.voice(chordRoot+7,t,.34,.027,'triangle',this.musicBus);}
    if(k%8===0){this.voice(chordRoot+12,t,.9,.020,'sine',this.musicBus);}
    if(w>=14&&k%2===1)this.voice(chordRoot+19,t,.11,.010,'triangle',this.musicBus);
    if(k%2===1)this.voice(chordRoot+19,t,.12,.018,'triangle',this.musicBus);
    if(k%4===0)this.voice(chordRoot-12,t,.14,.055,'sine',this.musicBus);
    if(k%4===2)this.voice(chordRoot+24,t,.055,.012,'triangle',this.musicBus);
    this.step++;this.nextTime+=stepDur*(k%2?swing:(2-swing));
   }
  }
  tinyCrunch(t,volume=.02,pitch=1400){
   const c=this.context;if(!c||c.state!=='running'||typeof c.createBuffer!=='function'||typeof c.createBufferSource!=='function')return;
   if(!this.noiseBuffer){const rate=c.sampleRate||44100,buffer=c.createBuffer(1,Math.floor(rate*.11),rate),data=buffer.getChannelData(0);let seed=1234567;
    for(let i=0;i<data.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;data[i]=(seed/2147483648-1)*(.7+.3*(i%3));}this.noiseBuffer=buffer;}
   const src=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain();src.buffer=this.noiseBuffer;filter.type='bandpass';filter.frequency.value=pitch;filter.Q.value=.7;
   gain.gain.setValueAtTime(Math.max(.00001,volume),t);gain.gain.exponentialRampToValueAtTime(.00001,t+.075);
   src.connect(filter);filter.connect(gain);gain.connect(this.master);
   src.onended=()=>{src.disconnect();filter.disconnect();gain.disconnect();};src.start(t);src.stop(t+.078);
  }
  texture(id,t,dogName){
   if(dogName){const high=dogName==='yorkie';this.voice(high?86:dogName==='miniSchnauzer'?67:74,t,.105,.032,'triangle',this.master,-4);this.voice(high?92:dogName==='miniSchnauzer'?75:81,t+.085,.095,.024,'sine',this.master,-2);return;}
   switch(id){
    case 'strawberry':this.voice(90,t,.085,.034,'sine',this.master,-3);break;
    case 'lemon':this.voice(97,t+.04,.17,.022,'sine',this.master,3);break;
    case 'milk':this.voice(51,t,.19,.031,'sine',this.master,-4);break;
    case 'donut':this.voice(90,t+.05,.12,.018,'triangle',this.master,2);break;
    case 'apple':this.tinyCrunch(t,.023,950);break;
    case 'grapes':[0,.06,.13].forEach((x,i)=>this.voice(79+i*3,t+x,.10,.019,'sine',this.master,-3));break;
    case 'pretzel':this.tinyCrunch(t,.027,1800);this.tinyCrunch(t+.09,.014,1900);break;
    case 'honey':this.voice(57,t,.28,.023,'sine',this.master,4);break;
    case 'avocado':this.voice(55,t,.23,.020,'sine',this.master,-3);break;
    case 'cookie':this.tinyCrunch(t,.023,1700);this.tinyCrunch(t+.055,.014,1200);break;
    case 'cherries':this.voice(93,t,.08,.025,'sine',this.master,-2);this.voice(97,t+.08,.08,.022,'sine',this.master,-2);break;
    case 'cake':this.voice(100,t+.11,.19,.015,'sine',this.master,2);break;
   }
  }
  // Original two-syllable cartoon voice: moving vocal formants make “woo-hoo”.
  woohoo(){
   const c=this.context;if(!c||c.state!=='running'||this.volume===0)return false;
   const t=c.currentTime+.03;
   for(const [offset,duration,start,peak,end] of [[0,.31,390,610,520],[.36,.57,480,770,570]]){
    const at=t+offset,o=c.createOscillator(),envelope=c.createGain();o.type='sawtooth';
    o.frequency.setValueAtTime(start,at);o.frequency.exponentialRampToValueAtTime(peak,at+duration*.4);o.frequency.exponentialRampToValueAtTime(end,at+duration);
    envelope.gain.setValueAtTime(.0001,at);envelope.gain.exponentialRampToValueAtTime(.12,at+.055);envelope.gain.setValueAtTime(.12,at+duration*.65);envelope.gain.exponentialRampToValueAtTime(.0001,at+duration);
    const nodes=[];
    for(const [formant,q,level] of [[620,5,1],[1250,7,.48],[2600,9,.1]]){
     const f=c.createBiquadFilter(),g=c.createGain();f.type='bandpass';f.Q.value=q;
     f.frequency.setValueAtTime(formant*.7,at);f.frequency.exponentialRampToValueAtTime(formant,at+.08);f.frequency.exponentialRampToValueAtTime(formant*.8,at+duration);g.gain.value=level;
     o.connect(f);f.connect(g);g.connect(envelope);nodes.push(f,g);
    }
    envelope.connect(this.master);o.onended=()=>{o.disconnect();envelope.disconnect();nodes.forEach(n=>n.disconnect());};o.start(at);o.stop(at+duration+.03);
   }
   this.effectTypes.push('tortie-woohoo');return true;
  }
  chime(id='cherries',artMode='classic',animal=null){
   if(animal&&root.SORTIE_ANIMAL_CALLS)return root.SORTIE_ANIMAL_CALLS.play(this,animal);
   const c=this.context;if(!c||c.state!=='running')return;
   const dogName=artMode==='dogs'?DOG_MAP[id]:artMode==='cameo'&&(id==='cookie'||id==='pretzel')?DOG_MAP[id]:null;
   const kind=SFX[id]||SFX.cherries;
   const notes=dogName?(DOG_SFX[dogName]||kind.notes.map(n=>n+3)):kind.notes;
   this.effectTypes.push(dogName||id);
   const t=c.currentTime+.009;
   notes.forEach((note,i)=>this.voice(note,t+i*(dogName?.066:.047),kind.dur+(notes.length-i)*.02,.10,kind.wave,this.master,dogName?(i%2?1:-.5):0));
   this.texture(id,t,dogName);
  }
 }
 // Music uses the browser's native media pipeline; synthesis remains for item effects.
 class MediaShelfAudio{
  constructor(element){
   this.media=element||new root.Audio();this.effects=new ShelfAudio();this.volume=.75;this.world=0;this.state='ready';this.requested=false;this.hasPlayed=false;this.onChange=()=>{};this.generation=0;this.testPlayer=null;
   this.media.loop=true;this.media.preload='none';this.media.setAttribute('playsinline','');
   this.sources=root.SHELF_MUSIC_TRACKS||Array.from({length:14},(_,i)=>`music/habitat-${i}.mp3?v=7.14.0`);this.media.src=this.sources[0];
   this.media.addEventListener('playing',()=>{if(!this.requested){this.media.pause();return;}this.hasPlayed=true;this.state='playing';this.onChange();});
   this.media.addEventListener('waiting',()=>{if(this.requested){this.state='starting';this.onChange();}});
   this.media.addEventListener('pause',()=>{this.state=this.requested?'blocked':'off';this.onChange();});
   this.media.addEventListener('error',()=>{this.state='error';this.onChange();});
  }
  get playing(){return this.requested&&this.state==='playing'&&!this.media.paused&&!this.media.ended;}
  setWorld(level){const next=worldForLevel(level);if(next===this.world)return;const resume=this.requested;this.generation++;this.world=next;this.media.src=this.sources[next];this.state='ready';if(resume)this.setPlaying(true);}
  setVolume(value){this.volume=this.effects.setVolume(value);this.media.volume=this.volume;this.media.muted=this.volume===0;if(this.testPlayer){this.testPlayer.volume=this.volume;this.testPlayer.muted=this.volume===0;}return this.volume;}
  unlock(){return this.effects.unlock();}
  setEffectsActive(active){return this.effects.setActive(active);}
  restartEffects(){return this.effects.restart();}
  setPlaying(on,{gesture=false}={}){
   this.requested=!!on;
   if(!on){this.generation++;this.media.pause();this.state='off';this.onChange();return Promise.resolve(false);}
   if(this.playing)return Promise.resolve(true);
   if(!gesture&&!this.hasPlayed){this.state='blocked';this.onChange();return Promise.resolve(false);}
   if(gesture)this.effects.requestPlaybackSession();
   const generation=++this.generation;this.state='starting';this.onChange();
   // play() is called synchronously inside the user's tap, without waiting for AudioContext.resume().
   try{return Promise.resolve(this.media.play()).then(()=>{if(generation!==this.generation||!this.requested)return false;this.hasPlayed=true;this.state=this.media.paused?'blocked':'playing';this.onChange();return this.playing;}).catch(()=>{if(generation===this.generation){this.state=this.media.error?'error':'blocked';this.onChange();}return false;});}
   catch{this.state='blocked';this.onChange();return Promise.resolve(false);}
  }
  testSound(){
   this.testPlayer?.pause();const player=this.testPlayer=new root.Audio(this.sources[this.world]);player.volume=this.volume;player.muted=this.volume===0;this.effects.requestPlaybackSession();
   try{return Promise.resolve(player.play()).then(()=>{setTimeout(()=>player.pause(),2500);return true;}).catch(()=>false);}catch{return Promise.resolve(false);}
  }
  chime(id,mode,animal){return this.effects.chime(id,mode,animal);}
  woohoo(){return this.effects.woohoo();}
 }
 root.ShelfAudio=MediaShelfAudio;
 if(typeof module!=='undefined'&&module.exports)module.exports={ShelfAudio,MediaShelfAudio,worldForLevel,sceneLevel,WORLD_NAMES,SFX};
})(typeof window!=='undefined'?window:globalThis);
