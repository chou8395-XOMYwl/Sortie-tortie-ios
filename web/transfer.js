/* Explicit, local-only progress transfer between the website and the iOS app. */
(function(root){
 'use strict';
 const KEY='shelf-and-sprout-save-v5';
 const level=n=>Number.isInteger(n)&&n>=1&&n<=1120;
 function clean(input){
  if(!input||typeof input!=='object'||Array.isArray(input)||!level(input.level)||!level(input.unlocked))throw Error('This is not a valid Sortie-Tortie save.');
  if(!Array.isArray(input.clearedLevels)||input.clearedLevels.length>1120||input.clearedLevels.some(n=>!level(n)))throw Error('The level progress is invalid.');
  const tortie=root.SORTIE_TORTIE||require('./tortie.js'),progress=root.SHELF_PROGRESS||require('./progress.js');
  const data={version:9,storyIntroSeen:input.storyIntroSeen===true,storySeen:Array.isArray(input.storySeen)?input.storySeen.filter(x=>Number.isInteger(x)&&x>=0&&x<140):Array.from({length:140},(_,i)=>i).filter(i=>Array.from({length:8},(_,j)=>i*8+j+1).every(n=>input.clearedLevels.includes(n))),level:input.level,unlocked:input.unlocked,clearedLevels:[...new Set(input.clearedLevels)],levelRecords:progress.sanitize(input.levelRecords),tortieLevel:level(input.tortieLevel)?input.tortieLevel:input.level,tortieProfile:tortie.normalize(input.tortieProfile||{}),mode:'campaign',history:[],runSeconds:0,runEligible:true};
  for(const flag of ['sound','music','haptics'])data[flag]=input[flag]!==false;
  data.seenMechanics=Array.isArray(input.seenMechanics)?input.seenMechanics.filter(x=>typeof x==='string'&&x.length<40).slice(0,30):[];data.timed=!!input.timed;data.volume=Number.isFinite(input.volume)?Math.min(1,Math.max(0,input.volume)):.75;
  data.petArtPref=['classic','birds','cameo','dogs'].includes(input.petArtPref)?input.petArtPref:'cameo';data.bestScore=Number.isFinite(input.bestScore)?Math.max(0,input.bestScore):0;
  data.medals=Object.fromEntries(Object.entries(input.medals||{}).filter(([k,v])=>level(+k)&&v===true));
  data.shop=(root.SORTIE_SHOP||require('./shop.js')).clean(input.shop);
  // Transfer earned progress, not a potentially incompatible in-flight board.
  return data;
 }
 function encode(save){return JSON.stringify({format:'sortie-tortie-progress',version:1,save:clean(save)});}
 function decode(text){if(typeof text!=='string'||text.length>500000)throw Error('This transfer is too large.');let data;try{data=JSON.parse(text);}catch{throw Error('Paste the complete progress code.');}if(data.format!=='sortie-tortie-progress'||data.version!==1)throw Error('This is not a supported Sortie-Tortie progress code.');return clean(data.save);}
 const api={KEY,clean,encode,decode};root.SORTIE_TRANSFER=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
