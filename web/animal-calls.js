/* Original synthesized animal calls, not recordings. Quiet wildlife uses gentle
   movement/water textures. Stable resident IDs vary pitch and rhythm per animal. */
(function(root){
 'use strict';
 const groups={
  quack:'duck',bleat:'sheep alpaca',neigh:'horse',oink:'pig',croak:'frog',hoot:'owl',
  chirp:'robin cardinal bluebird woodpecker oriole parakeet crane sandpiper goldfinch puffin toucan peacock cockatoo swallow flamingo hummingbird kingfisher lorikeet eagle swan turkey penguin',
  squeak:'mouse shrew mole rabbit jerboa hedgehog squirrel chipmunk porcupine stoat armadillo pangolin skunk',
  meow:'cat lynx leopard tiger',bark:'fox fennec wolf dog',growl:'bear panda redpanda badger raccoon koala',
  grunt:'camel capybara deer reindeer',chatter:'lemur otter beaver meerkat',seal:'seal walrus',whistle:'dolphin narwhal',
  buzz:'bee beetle firefly cricket',flutter:'butterfly moth bat',water:'fish shrimp octopus seahorse starfish crab axolotl',
  rustle:'snail turtle lizard gecko spider',moo:'cow'
 };
 const kindFor={};for(const [kind,types] of Object.entries(groups))for(const type of types.split(' '))kindFor[type]=kind;
 for(const [kind,types] of Object.entries({meow:'siamese persian mainecoon bengal sphynx scottishfold ragdoll tuxedo calico russianblue cheshire cheetah',bark:'yorkie schnauzer corgi dalmatian poodle dachshund husky goldenretriever shiba pug werewolf',neigh:'zebra unicorn centaur pegasus',growl:'lion gorilla dragon',grunt:'hippo gazelle giraffe dwarf',chatter:'flyingmonkey',chirp:'ostrich fairy elf',trumpet:'elephant'}))for(const type of types.split(' '))kindFor[type]=kind;
 const hash=s=>[...s].reduce((v,c)=>(Math.imul(v,31)+c.charCodeAt(0))>>>0,7);
 const presets={
  trumpet:[620,.55,1,0,.4],quack:[310,.18,3,.075,.5],bleat:[370,.63,1,0,.8],neigh:[720,.60,1,0,.35],oink:[170,.19,2,.11,.5],croak:[160,.23,2,.08,.6],hoot:[410,.25,2,.12,.2],
  chirp:[1750,.14,3,.07,.12],squeak:[1250,.13,2,.08,.15],meow:[560,.62,1,0,.8],bark:[260,.15,2,.11,1],growl:[145,.5,1,0,.8],grunt:[180,.24,2,.09,.6],chatter:[1200,.10,3,.06,.2],seal:[270,.22,2,.1,.8],whistle:[2300,.30,2,.05,.1],buzz:[210,.55,1,0,.4],flutter:[500,.12,3,.04,0],water:[630,.13,3,.07,0],rustle:[700,.10,3,.06,0],moo:[140,.70,1,0,.7]
 };
 function describe(animal){const type=animal?.type||'rabbit';return {type,kind:kindFor[type]||'rustle',seed:hash(animal?.id||type)};}
 const phrases={oink:'oink-oink',croak:'ribbit',buzz:'bzzz-bzzz',moo:'moo',meow:'meow',quack:'quack-quack',bleat:'baa',bark:'yip-yip',grunt:'hup-hup',growl:'rrr-hmm',seal:'arf-arf'};
 function characterVoice(animal,sampleRate){
  const {type,kind,seed}=describe(animal),rate=Math.max(8000,Math.min(48000,sampleRate)),variation=.94+(seed%1601)/10000;
  const duration=kind==='croak'?.66:kind==='buzz'?.65:kind==='moo'?.73:kind==='meow'?.69:.62,data=new Float32Array(Math.ceil((duration+.04)*rate));let phase=0,rng=seed||1;
  const vowel=(u,a,b)=>a.map((v,i)=>v+(b[i]-v)*u);
  for(let n=0;n<data.length;n++){
   const t=n/rate;if(t>=duration)continue;let u=t/duration,env=1,f=260,forms=[500,1300,2600],air=0;
   if(kind==='oink'){const q=t%.32;if(q>.27)continue;u=q/.27;f=(310-85*u+30*Math.sin(Math.PI*u))*variation;forms=vowel(Math.min(1,u*1.7),[440,880,2350],[390,1950,2850]);env=Math.sin(Math.PI*u)**.6;air=u>.84?.12:0;}
   else if(kind==='croak'){const second=t>.30,q=second?t-.34:t;if(q<0)continue;u=q/(second?.32:.30);if(u>=1)continue;f=(second?260-70*u:290-35*u)*variation;forms=second?[420,1900,2700]:vowel(Math.min(1,u*3),[390,1100,1700],[430,1900,2700]);env=Math.sin(Math.PI*u)**.65*(second?1:.85);if(!second&&u<.2)env*=.65+.35*Math.sin(t*2*Math.PI*35);air=u>.88?.17:0;}
   else if(kind==='buzz'){const q=t%.35;if(q>.29)continue;u=q/.29;f=(220+70*Math.sin(Math.PI*u))*variation;forms=[330,1200,2450];env=Math.sin(Math.PI*u)**.5;air=.14;}
   else if(kind==='moo'){f=(190+55*Math.sin(Math.PI*u))*variation;forms=vowel(u,[280,750,2000],[350,850,2200]);env=Math.sin(Math.PI*u)**.6;}
   else if(kind==='meow'){f=(270+140*Math.sin(Math.PI*u))*variation;forms=vowel(u,[370,2100,2800],[700,1100,2500]);env=Math.sin(Math.PI*u)**.65;}
   else if(kind==='bleat'){f=(315+20*Math.sin(t*2*Math.PI*12))*variation;forms=[720,1400,2600];env=Math.sin(Math.PI*u)**.65*(.82+.18*Math.sin(t*2*Math.PI*12));}
   else{const q=t%.32;if(q>.26)continue;u=q/.26;f=(kind==='quack'?340:kind==='bark'?440:260)*(1-.28*u)*variation;forms=kind==='quack'?[650,1500,2800]:kind==='bark'?[380,1900,2750]:[460,1100,2300];env=Math.sin(Math.PI*u)**.65;air=.025;}
   phase+=2*Math.PI*f/rate;let value=0,norm=0;
   for(let h=1;h<=18;h++){const hz=h*f;let amp=.15/h;for(let j=0;j<3;j++)amp+=Math.exp(-.5*((hz-forms[j])/[150,220,290][j])**2)*[1,.55,.22][j]/Math.sqrt(h);value+=Math.sin(phase*h)*amp;norm+=amp;}
   rng=(Math.imul(rng,1664525)+1013904223)>>>0;value=value/Math.max(1,norm)+(rng/2147483648-1)*air;
   data[n]=Math.tanh(value*2.5)*env*Math.min(1,t/.012,(duration-t)/.035)*.30;
  }
  return {data,sampleRate:rate,kind,type,duration:duration+.04,phrase:phrases[kind]};
 }
 function synthesize(animal,sampleRate=22050){
  if(phrases[describe(animal).kind])return characterVoice(animal,sampleRate);
  const {type,kind,seed}=describe(animal);let [base,dur,count,gap,rough]=presets[kind];
  // These calls have characteristic rhythms rather than a transposed musical chord.
  if(type==='woodpecker'){base=1050;dur=.035;count=7;gap=.035;}
  if(type==='cardinal'){base=2400;dur=.17;count=3;gap=.045;}
  if(type==='crane'||type==='swan'){base=530;dur=.28;count=2;gap=.07;}
  if(type==='penguin'||type==='flamingo'){base=700;dur=.19;count=3;gap=.055;}
  if(type==='turkey'){base=440;dur=.07;count=6;gap=.035;}
  if(type==='peacock'){base=1150;dur=.43;count=1;}
  if(type==='cockatoo'||type==='parakeet'||type==='lorikeet'){base=1250;rough=.3;}
  const variation=.91+(seed%2301)/10000,rate=Math.max(8000,Math.min(48000,sampleRate));base*=variation;
  const length=count*(dur+gap)+.06,data=new Float32Array(Math.ceil(length*rate));let phase=0,rng=seed||1;
  for(let n=0;n<data.length;n++){
   const time=n/rate,pulse=Math.floor(time/(dur+gap)),local=time-pulse*(dur+gap),u=local/dur;
   if(pulse>=count||u>=1)continue;
   const envelope=Math.min(1,local/.014)*Math.min(1,(dur-local)/.045)*Math.pow(Math.sin(Math.PI*u),.35);
   let f=base,mod=1;
   if(kind==='trumpet'){f*=.7+.7*Math.sin(Math.PI*u);mod=.8+.2*Math.sin(2*Math.PI*18*time);}
   if(kind==='quack')f*=1.4-.75*u;
   if(kind==='croak'){f*=1.12-.32*u;mod=.55+.45*Math.sin(2*Math.PI*32*time);}
   if(kind==='bleat'){f*=1+.075*Math.sin(2*Math.PI*19*time);mod=.67+.33*Math.sin(2*Math.PI*19*time);}
   if(kind==='neigh'){f*=u<.3?1+u*2:1.6-(u-.3)*1.6;mod=u<.3?1:.55+.45*Math.sin(2*Math.PI*24*time);}
   if(kind==='meow')f*=.7+.8*Math.sin(Math.PI*u);
   if(kind==='moo')f*=.8+.32*Math.sin(Math.PI*u);
   if(kind==='oink'||kind==='grunt'||kind==='bark'||kind==='seal')f*=1.45-.75*u;
   if(kind==='growl'){f*=1+.09*Math.sin(2*Math.PI*24*time);mod=.75+.25*Math.sin(2*Math.PI*34*time);}
   if(kind==='hoot')f*=1+.08*Math.sin(Math.PI*u);
   if(kind==='chirp'||kind==='squeak'||kind==='chatter'||kind==='whistle')f*=1+.35*Math.sin((u*(type==='cardinal'?1:2)+pulse*.23)*Math.PI);
   if(kind==='buzz'){f*=1+.05*Math.sin(2*Math.PI*11*time);mod=.75+.25*Math.sin(2*Math.PI*35*time);}
   phase+=2*Math.PI*f/rate;rng=(Math.imul(rng,1664525)+1013904223)>>>0;const noise=rng/2147483648-1;
   let v=Math.sin(phase);
   if(!['hoot','whistle','squeak'].includes(kind))v+=rough*(.5*Math.sin(phase*2)+.3*Math.sin(phase*3)+.15*Math.sin(phase*5));
   if(['quack','oink','bark','growl','seal','grunt'].includes(kind))v+=noise*.13;
   if(kind==='flutter'||kind==='rustle')v=noise*.45*(.4+.6*Math.sin(2*Math.PI*28*time)**2);
   if(kind==='water')v=Math.sin(2*Math.PI*base*local*Math.exp(-u*1.7))*.7+noise*.04;
   if(type==='woodpecker')v=noise*.5+Math.sin(phase)*.35;
   data[n]=Math.tanh(v)*envelope*mod*.32;
  }
  return {data,sampleRate:rate,kind,type,duration:length};
 }
 function play(audio,animal){
  const c=audio.context;if(!c||c.state!=='running'||!audio.master||audio.volume===0)return false;
  const key=animal.id||animal.type;audio._animalBuffers??=new Map();audio._animalVoices??=new Set();
  let buffer=audio._animalBuffers.get(key);
  if(!buffer){const result=synthesize(animal);buffer=c.createBuffer(1,result.data.length,result.sampleRate);buffer.getChannelData(0).set(result.data);if(audio._animalBuffers.size>=20)audio._animalBuffers.delete(audio._animalBuffers.keys().next().value);audio._animalBuffers.set(key,buffer);}
  // Cap cascades so a multi-match cannot become an excessively loud chorus.
  if(audio._animalVoices.size>=3){const oldest=audio._animalVoices.values().next().value;try{oldest.stop();}catch{}audio._animalVoices.delete(oldest);}
  const src=c.createBufferSource(),gain=c.createGain();src.buffer=buffer;gain.gain.value=.65;src.connect(gain);gain.connect(audio.master);audio._animalVoices.add(src);
  src.onended=()=>{audio._animalVoices.delete(src);src.disconnect();gain.disconnect();};src.start(c.currentTime+.008);audio.effectTypes.push('animal:'+key);return true;
 }
 const api={describe,synthesize,play,kindFor};root.SORTIE_ANIMAL_CALLS=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
