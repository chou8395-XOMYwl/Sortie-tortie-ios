/* Shelf & Sprout — original offline rules and certified level generation; MIT. */
(function(root){
 'use strict';
 const GOODS=[
  {id:'strawberry',label:'Strawberry',color:'#f6d9db'}, {id:'lemon',label:'Lemon',color:'#f7e9ae'},
  {id:'milk',label:'Oat milk',color:'#d3e5e5'}, {id:'donut',label:'Bakery donut',color:'#f0d8c7'},
  {id:'apple',label:'Orchard apple',color:'#efd7ca'}, {id:'grapes',label:'Grapes',color:'#e1d9eb'},
  {id:'pretzel',label:'Pretzel',color:'#e9d7b5'}, {id:'honey',label:'Wildflower honey',color:'#efdfb0'},
  {id:'avocado',label:'Avocado',color:'#dce6c3'}, {id:'cookie',label:'Cookie',color:'#ead7be'},
  {id:'cherries',label:'Cherries',color:'#efd6d1'}, {id:'cake',label:'Strawberry cake',color:'#e9d9e3'}
 ];
 const LEVEL_COUNT=180;
 const CATALOG=typeof module!=='undefined'&&module.exports?require('./levels.js'):root.SHELF_LEVELS;
 const IDS=new Set(GOODS.map(g=>g.id)),copy=x=>JSON.parse(JSON.stringify(x));
 function rng(seed){let a=(seed>>>0)||1;return()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);}
 function shuffle(xs,r){for(let i=xs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;}
 function hashString(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;}
 function configForLevel(n){const l=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(Number(n)||1)));if(l>120){const step=l-121,tier=Math.floor(step/20),base=configForLevel(41+step%20+tier*30),pattern=step%8,mystery=[3,4,6,7].includes(pattern),axis=['horizontal','vertical','center','none','horizontal','vertical','center','mixed'][pattern];return {...base,level:l,shelves:base.shelves+(mystery?3:0),normalShelves:base.shelves,types:new Set(CATALOG[l].board.flatMap(r=>[...r.front,...r.hidden.flat()]).filter(Boolean)).size,difficulty:`Remix ${step+1}`,mystery,layout:axis,conveyor:{lanes:axis==='none'?0:pattern===5||pattern===7?2:1,axis,speed:10+step*.45,reverse:step>=24&&pattern%2===1},timer:base.timer+120};}if(l>36){const tier=l<=60?0:l<=90?1:2;return {level:l,shelves:[10,12,14][tier],depth:[5,7,9][tier]+(l%10===0?1:0),types:[10,11,12][tier],timer:[420,600,780][tier],difficulty:['Hard','Expert','Master'][tier],workShelves:1};}return {difficulty:l<=8?'Gentle':l<=22?'Growing':'Seasoned',workShelves:2,shelves:l<=2?8:l<=8?10:12,depth:l===1?1:l<=3?2:l<=10?3:l<=22?4:5,types:Math.min(8,3+Math.floor(l/4)),timer:180+(l===1?1:l<=3?2:l<=10?3:l<=22?4:5)*45,level:l};}
 function count(s){return s.board.reduce((n,r)=>n+r.front.filter(Boolean).length+r.hidden.reduce((m,a)=>m+a.filter(Boolean).length,0),0);}
 function locked(s,i){return (s.board[i]?.unlockAt||0)>s.matches;}
 function settle(s){
  let hits=0;s.lastMatch=[];s.lastRevealed=[];
  for(let pass=0;pass<200;pass++){
   let changed=false;
   s.board.forEach((r,i)=>{
    if(locked(s,i))return;
    if(r.front.length===3&&r.front[0]&&r.front.every(id=>id===r.front[0])){r.front=[null,null,null];s.matches++;s.combo++;s.score+=100*s.combo;hits++;s.lastMatch.push(i);changed=true;}
    while(r.front.every(x=>!x)&&r.hidden.length){r.front=r.hidden.shift();s.lastRevealed.push(i);changed=true;}
   });
   if(!changed)break;
  }
  s.remaining=count(s);if(s.remaining===0){s.status='won';s.message='Every shelf is sorted!';}return hits;
 }
 function legal(s,ss,sc,ds,dc){
  if(s.status!=='playing')return 'Puzzle is not active';
  if(![ss,sc,ds,dc].every(Number.isInteger)||!s.board[ss]||!s.board[ds]||sc<0||sc>2||dc<0||dc>2)return 'Invalid shelf slot';
  if(sc>=s.board[ss].front.length||dc>=s.board[ds].front.length)return 'This pocket holds one item';
  if(ss===ds&&sc===dc)return 'Choose a different slot';
  if(locked(s,ss)||locked(s,ds))return 'Complete more matches to open this shelf';
  const a=s.board[ss].front,b=s.board[ds].front;
  if(!a[sc])return 'Choose an item first';
  if(b[dc]&&!b.every(Boolean))return 'Swaps require a full destination shelf';
  if(a[sc]===b[dc])return 'These products already match';
  return null;
 }
 function apply(s,ss,sc,ds,dc){
  const error=legal(s,ss,sc,ds,dc);if(error)return {ok:false,reason:error};
  const a=s.board[ss].front,b=s.board[ds].front;[a[sc],b[dc]]=[b[dc],a[sc]];s.moves++;
  const hits=settle(s);if(!hits){s.combo=0;s.message='Nicely placed. Find another set of three.';}else if(s.status==='playing')s.message=`${hits} ${hits===1?'set':'sets'} sorted. A little tidier already.`;
  return {ok:true,hits,won:s.status==='won'};
 }
 function base(board){return {board,score:0,moves:0,matches:0,combo:0,remaining:0,status:'playing',lastMatch:[],lastRevealed:[],message:'',assists:0};}
 function stateKey(s){return s.matches+'|'+s.board.map((r,i)=>(locked(s,i)?'L':'')+r.front.join(',')+';'+r.hidden.map(x=>x.join(',')).join('/')).join('|');}
 function assemble(state,id,target){
  const s=copy(state),steps=[];
  for(let n=0;n<3;n++){
   const row=s.board[target].front;let dst=row.findIndex(x=>!x);if(dst<0)dst=row.findIndex(x=>x!==id);if(dst<0)break;
   let src=null;for(let i=0;i<s.board.length&&!src;i++)if(i!==target&&!locked(s,i)){const c=s.board[i].front.indexOf(id);if(c>=0)src=[i,c];}
   if(!src)return null;
   const before=s.matches,r=apply(s,...src,target,dst);if(!r.ok)return null;steps.push({from:src,to:[target,dst]});
   if(s.matches>before)break;
  }
  return s.matches>state.matches?{state:s,steps}:null;
 }
 function excavate(state,index){
  const s=copy(state),spaces=[],steps=[];
  s.board.forEach((r,i)=>{if(i!==index&&!locked(s,i))r.front.forEach((v,c)=>{if(!v)spaces.push([i,c]);});});
  const n=s.board[index].front.filter(Boolean).length;if(!n||spaces.length<n)return null;
  const occupied=s.board[index].front.map((id,c)=>id?c:-1).filter(c=>c>=0);
  for(const c of occupied){const dst=spaces.shift();if(!dst)return null;const r=apply(s,index,c,...dst);if(!r.ok)return null;steps.push({from:[index,c],to:dst});}
  return {state:s,steps};
 }
 function solve(input,maxNodes=4000){
  const seen=new Set();let nodes=0;
  function visit(s){
   if(s.status==='won'||count(s)===0)return [];
   if(++nodes>maxNodes)return null;const key=stateKey(s);if(seen.has(key))return null;seen.add(key);
   const counts={},actions=[];
   s.board.forEach((r,i)=>{if(!locked(s,i))r.front.forEach(id=>{if(id)counts[id]=(counts[id]||0)+1;});});
   for(const [id,n] of Object.entries(counts))if(n>=3){
    const targets=s.board.map((r,i)=>({i,n:r.front.filter(x=>x===id).length,h:r.hidden.length})).filter(x=>!locked(s,x.i)&&s.board[x.i].front.length===3).sort((a,b)=>b.n-a.n||b.h-a.h);
    for(const t of targets){const a=assemble(s,id,t.i);if(a)actions.push(a);}
   }
   for(let i=0;i<s.board.length;i++)if(!locked(s,i)&&s.board[i].hidden.length){const a=excavate(s,i);if(a)actions.push(a);}
   for(const a of actions){const rest=visit(a.state);if(rest)return [...a.steps,...rest];if(nodes>maxNodes)break;}return null;
  }
  return {solution:visit(copy({board:input.board,score:input.score,moves:input.moves,matches:input.matches,combo:input.combo,remaining:input.remaining,status:input.status,message:input.message})),nodes};
 }
 function generate(config,seed){
  if(config.level>36){
   const entry=CATALOG[config.level];if(!entry)throw new Error('Missing certified level '+config.level);
   const random=rng(seed),palette=shuffle([...GOODS].map(x=>x.id),random),mapping=Object.fromEntries(GOODS.map((g,i)=>[g.id,palette[i]]));
   const board=copy(entry.board).map(r=>({...r,front:r.front.map(x=>x?mapping[x]:null),hidden:r.hidden.map(a=>a.map(x=>x?mapping[x]:null))}));
   return {board,par:entry.solution.length,total:entry.total};
  }
  for(let attempt=0;attempt<100;attempt++){
   const random=rng(seed+attempt*7919),palette=shuffle([...GOODS],random).slice(0,config.types),board=Array.from({length:config.shelves},()=>({front:[null,null,null],hidden:[],unlockAt:0})),used=config.shelves-2;
   for(let d=0;d<config.depth;d++){
    const bag=[];for(let t=0;t<used;t++)bag.push(...Array(3).fill(palette[(t+d)%palette.length].id));shuffle(bag,random);
    for(let i=0;i<used;i++){const row=bag.slice(i*3,i*3+3);if(d===0)board[i].front=row;else board[i].hidden.push(row);}
   }
   if(config.level>=9)board.at(-1).unlockAt=2;
   if(board.some(r=>r.front[0]&&r.front.every(x=>x===r.front[0])))continue;
   const state=base(board),check=solve(state,2500);if(check.solution)return {board,par:check.solution.length,total:count(state)};
  }
  // A known-solvable original fallback keeps the requested shelf count.
  const board=Array.from({length:config.shelves},()=>({front:[null,null,null],hidden:[],unlockAt:0}));
  board[0].front=['milk','lemon','honey'];board[1].front=['lemon','honey','milk'];board[2].front=['honey','milk','lemon'];
  return {board,par:solve(base(board)).solution.length,total:9};
 }
 function validSnapshot(x,shelves){
  if(!x||!Array.isArray(x.board)||x.board.length!==shelves||!['playing','won','lost'].includes(x.status))return false;
  if(!['score','moves','matches','combo','remaining','remainingSeconds','freezeSeconds'].every(k=>Number.isFinite(x[k])&&x[k]>=0))return false;
  if(typeof x.message!=='string'||x.message.length>500)return false;
  if(x.board.some(s=>!s||!Array.isArray(s.front)||!Array.isArray(s.hidden)||s.hidden.length>30||!Number.isInteger(s.unlockAt??0)||(s.unlockAt??0)<0||![s.front,...s.hidden].every(r=>Array.isArray(r)&&r.length===s.front.length&&[1,3].includes(r.length)&&r.every(id=>id===null||IDS.has(id)))))return false;
  const amounts={};x.board.forEach(r=>[...r.front,...r.hidden.flat()].forEach(id=>{if(id)amounts[id]=(amounts[id]||0)+1;}));
  return Object.values(amounts).every(n=>n%3===0)&&count(x)===x.remaining&&(x.status==='won')===(x.remaining===0);
 }
 function upgradeSnapshot(x,shelves){
  if(!x||!Array.isArray(x.board)||x.board.length>shelves||x.board.length<6||!validSnapshot(x,x.board.length))return null;
  const upgraded=copy(x);while(upgraded.board.length<shelves)upgraded.board.push({front:[null,null,null],hidden:[],unlockAt:0});return upgraded;
 }
 class ShelfEngine{
  constructor(level=1,timed=false,seed=null,mode='campaign'){
   this.level=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(Number(level)||1)));this.mode=mode;this.config=configForLevel(this.level);this.seed=seed==null?((Math.imul(this.level,104729)+9719)>>>0):seed>>>0;this.rand=rng(this.seed);this.timed=Boolean(timed);
   const generated=generate(this.config,this.seed);Object.assign(this,base(generated.board));this.total=generated.total;this.par=generated.par;this.remaining=this.total;this.remainingSeconds=this.config.timer;this.freezeSeconds=0;this.history=[];this.message='Tap a product, then a space. Three alike belong together.';
  }
  snapshot(){return copy({board:this.board,score:this.score,moves:this.moves,matches:this.matches,combo:this.combo,remaining:this.remaining,status:this.status,remainingSeconds:this.remainingSeconds,freezeSeconds:this.freezeSeconds,message:this.message,total:this.total,par:this.par,assists:this.assists});}
  restore(x){if(!validSnapshot(x,this.config.shelves))throw new Error('Invalid save');this.board=copy(x.board).map(r=>({...r,unlockAt:r.unlockAt||0}));for(const k of ['score','moves','matches','combo','remaining','status','remainingSeconds','freezeSeconds','message'])this[k]=x[k];this.total=Number.isFinite(x.total)?x.total:x.remaining+x.matches*3;this.par=Number.isFinite(x.par)?x.par:Math.max(1,x.moves);this.assists=Number.isFinite(x.assists)?x.assists:0;this.lastMatch=[];this.lastRevealed=[];}
  record(){this.history.push(this.snapshot());if(this.history.length>100)this.history.shift();}
  countRemaining(){return count(this);}
  visible(s,c){return this.board[s]?.front[c]||null;}
  depth(s,c){return (this.visible(s,c)?1:0)+(this.board[s]?.hidden.filter(row=>row[c]!=null).length||0);}
  behind(s){return this.board[s]?.hidden.length||0;}
  valid(s,c){return Number.isInteger(s)&&s>=0&&s<this.board.length&&Number.isInteger(c)&&c>=0&&c<3;}
  full(s){return this.board[s].front.every(Boolean);}
  isLocked(s){return locked(this,s);}
  settleMatches(){return settle(this);}
  moveError(ss,sc,ds,dc){return legal(this,ss,sc,ds,dc);}
  move(ss,sc,ds,dc){const error=legal(this,ss,sc,ds,dc);if(error)return {ok:false,reason:error};this.record();return apply(this,ss,sc,ds,dc);}
  undo(){if(!this.history.length)return false;const assists=this.assists+1;this.restore(this.history.pop());this.assists=assists;this.message='One step back. A fresh chance to see it.';return true;}
  tick(){if(!this.timed||this.status!=='playing')return;if(this.freezeSeconds>0){this.freezeSeconds--;return;}this.remainingSeconds=Math.max(0,this.remainingSeconds-1);if(!this.remainingSeconds){this.status='lost';this.message='Take a breath. There is always more time.';}}
  freeze(seconds=25){if(this.status!=='playing'||!this.timed||this.freezeSeconds>0)return false;this.freezeSeconds=Math.max(1,Math.min(60,seconds));this.assists++;this.message='The clock is taking a little rest.';return true;}
  shuffleVisible(){
   if(this.status!=='playing')return false;
   const stock=this.board.flatMap(r=>[...r.front,...r.hidden.flat()]).filter(Boolean);
   for(let attempt=0;attempt<100;attempt++){
    const s=this.snapshot(),bag=shuffle([...stock],this.rand);s.board.forEach(r=>{r.front=Array(r.front.length).fill(null);r.hidden=[];});
    const used=s.board.map((r,i)=>i).filter(i=>!locked(s,i)&&s.board[i].front.length===3).slice(0,-1);let cursor=0;
    while(bag.length){const row=shuffle([bag.shift()||null,bag.shift()||null,null],this.rand),r=s.board[used[cursor%used.length]];if(cursor<used.length)r.front=row;else r.hidden.push(row);cursor++;}
    if(solve(s,4000).solution){this.record();this.restore(s);this.assists++;this.message='A fresh arrangement, with a checked path to completion.';return true;}
   }
   this.message='Try Undo or Rescue to make more room.';return false;
  }
  rescue(){
   if(this.status!=='playing')return false;
   const positions=new Map();this.board.forEach((s,i)=>{if(locked(this,i))return;for(const r of [s.front,...s.hidden])r.forEach((id,c)=>{if(id){if(!positions.has(id))positions.set(id,[]);positions.get(id).push({r,c});}});});
   let choice=null;for(const [id,slots] of positions)if(slots.length>=3)this.board.forEach((s,i)=>{if(locked(this,i)||s.front.length!==3||!s.front.some(Boolean))return;const rating=s.front.filter(x=>x===id).length*100+s.front.filter(Boolean).length;if(!choice||rating>choice.rating)choice={id,s,rating};});
   if(!choice)return false;this.record();
   for(let c=0;c<3;c++)if(choice.s.front[c]!==choice.id){const donor=positions.get(choice.id).find(p=>p.r!==choice.s.front&&p.r[p.c]===choice.id);if(!donor)throw new Error('Rescue inventory invariant failed');[choice.s.front[c],donor.r[donor.c]]=[donor.r[donor.c],choice.s.front[c]];}
   this.combo=0;this.assists++;settle(this);if(this.status==='playing')this.message='A little help: one set brought together.';return true;
  }
  hint(){if(this.status!=='playing')return null;const plan=solve(this,6000).solution;if(!plan?.length)return null;this.assists++;return {...plan[0],reason:'verified path'};}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={ShelfEngine,GOODS,LEVEL_COUNT,configForLevel,hashString,solve,validSnapshot,upgradeSnapshot};
 root.SHELF_LEVEL_COUNT=LEVEL_COUNT;root.SHELF_CONFIG=configForLevel;
 root.SHELF_UPGRADE=upgradeSnapshot;root.SHELF_VALID=validSnapshot;root.ShelfEngine=ShelfEngine;root.SHELF_GOODS=GOODS;root.SHELF_HASH=hashString;
})(typeof window!=='undefined'?window:globalThis);
