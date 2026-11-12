/* Sortie-Tortie — original offline rules and certified level generation; MIT. */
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
 const expedition=typeof module!=='undefined'&&module.exports?require('./expedition.js'):root.SORTIE_EXPEDITION;
 const rescuePalettes=typeof module!=='undefined'&&module.exports?require('./rescue-palettes.js'):root.SORTIE_RESCUE_PALETTES;
 const rescueDeadlines=typeof module!=='undefined'&&module.exports?require('./rescue-deadlines.js'):root.SORTIE_RESCUE_DEADLINES;
 const LEVEL_COUNT=1120;
 const CATALOG=typeof module!=='undefined'&&module.exports?require('./levels.js'):root.SHELF_LEVELS;
 if(typeof module!=='undefined'&&module.exports)require('./levels-extended.js')(CATALOG);
 if(typeof module!=='undefined'&&module.exports)require('./habitat-levels.js')(CATALOG,rescuePalettes,rescueDeadlines);
 const IDS=new Set(GOODS.map(g=>g.id)),copy=x=>JSON.parse(JSON.stringify(x));
 function rng(seed){let a=(seed>>>0)||1;return()=>((a=(Math.imul(a,1664525)+1013904223)>>>0)/4294967296);}
 function shuffle(xs,r){for(let i=xs.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[xs[i],xs[j]]=[xs[j],xs[i]];}return xs;}
 function hashString(s){let h=2166136261;for(const ch of s)h=Math.imul(h^ch.charCodeAt(0),16777619);return h>>>0;}
 function rawConfigForLevel(n){const l=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(Number(n)||1)));if(l>180){const e=CATALOG[l],m=e.meta,ref=configForLevel(m.source);return {...ref,level:l,shelves:e.board.length,normalShelves:m.normal,depth:Math.max(...e.board.map(x=>x.hidden.length))+1,types:new Set(e.board.flatMap(r=>[...r.front,...r.hidden.flat()]).filter(Boolean)).size,difficulty:m.difficulty,workShelves:1,mystery:m.pockets>0,layout:m.layout,conveyor:{lanes:m.lanes,axis:m.layout,motion:m.motion,speed:m.speed,reverse:m.reverse},rules:m.rules,timer:Math.min(1200,ref.timer+100+m.world*45)};}if(l>120){const step=l-121,tier=Math.floor(step/20),base=configForLevel(41+step%20+tier*30),pattern=step%8,mystery=[3,4,6,7].includes(pattern),axis=['horizontal','vertical','center','none','horizontal','vertical','center','mixed'][pattern];return {...base,level:l,shelves:base.shelves+(mystery?3:0),normalShelves:base.shelves,types:new Set(CATALOG[l].board.flatMap(r=>[...r.front,...r.hidden.flat()]).filter(Boolean)).size,difficulty:`Remix ${step+1}`,mystery,layout:axis,conveyor:{lanes:axis==='none'?0:pattern===5||pattern===7?2:1,axis,speed:10+step*.45,reverse:step>=24&&pattern%2===1},timer:base.timer+120};}if(l>36){const tier=l<=60?0:l<=90?1:2;return {level:l,shelves:[10,12,14][tier],depth:[5,7,9][tier]+(l%10===0?1:0),types:[10,11,12][tier],timer:[420,600,780][tier],difficulty:['Hard','Expert','Master'][tier],workShelves:1};}return earlyMechanics({difficulty:l<=8?'Sprouting challenge':l<=22?'Growing':'Seasoned',workShelves:2,shelves:l<=2?8:l<=8?10:12,depth:l<=3?2:l<=10?3:l<=22?4:5,types:Math.min(10,4+Math.floor(l/3)),timer:180+(l===1?1:l<=3?2:l<=10?3:l<=22?4:5)*45,level:l});}
 // Covered front items have been retired; retain all other shelf rules.
 function configForLevel(n){const c=rawConfigForLevel(n);if(c.level>=37&&c.level<=120)earlyMechanics(c);if(c.rules)c.rules={...c.rules,fogShelves:[]};if(c.conveyor)c.conveyor={...c.conveyor,speed:Math.min(85,c.conveyor.speed*1.18)};c.mystery=false;c.normalShelves=c.shelves;return c;}
 function earlyMechanics(c){
  if(c.level===1)return c;
  if(c.level===2){c.normalShelves=c.shelves;c.layout='horizontal';c.conveyor={lanes:1,axis:'horizontal',motion:'steady',speed:17};c.rules={theme:'First delivery',fogShelves:[]};c.mechanicTip='The belt keeps moving while you drag. Match three on a shelf.';return c;}
  const step=c.level-3,pattern=step%8,axis=['horizontal','none','center','vertical','none','horizontal','center','mixed'][pattern];
  c.layout=axis;c.normalShelves=c.shelves;
  c.conveyor={lanes:axis==='none'?0:pattern===5||pattern===7?2:1,axis,motion:pattern===3?'surge':pattern===6?'matchflip':pattern===7?'switchback':'steady',speed:19+Math.floor(step/8)*3,reverse:pattern===0||pattern===5};
  c.rules={theme:['Rolling picnic','Clearing shuffle','Garden express','Hidden trail','Golden clearings','Double delivery','Secret garden','Crossing paths'][pattern],fogShelves:[],bonusShelves:pattern===4?[0,5]:[]};
  c.mechanicTip=axis==='none'?(pattern===4?'Golden shelves award extra points for matches.':'Swap goods between shelves to gather matching sets.'):(axis==='center'?'A vertical belt travels between two banks of shelves.':axis==='mixed'?'Horizontal and vertical belts share the board.':'Items keep moving while you drag. Aim for the moving slots.');
  return c;
 }
 function count(s){return s.board.reduce((n,r)=>n+r.front.filter(Boolean).length+r.hidden.reduce((m,a)=>m+a.filter(Boolean).length,0),0);}
 function locked(s,i){return !!s.board[i]?.retired||(s.board[i]?.deliveryBasket&&!s.expedition?.ordersDone)||(s.board[i]?.unlockAt||0)>s.matches;}
 function settle(s){
  let hits=0;s.lastMatch=[];s.lastMatchedItems=[];s.lastRevealed=[];
  for(let pass=0;pass<200;pass++){
   let changed=false;
   s.board.forEach((r,i)=>{
    if(locked(s,i))return;
    if(r.front.length===3&&r.front[0]&&r.front.every(id=>id===r.front[0])){
     if(Array.isArray(s.contractDelivered)){
      const orders=s.config?.rules?.contract?.orders||[];orders.forEach((o,j)=>{if(o.shelf===i&&o.id===r.front[0]&&!s.contractDelivered[j]){s.contractDelivered[j]=true;s.score+=250;}});
     }
     expeditionMatch(s,r.front[0]);s.lastMatchedItems.push(r.front[0]);r.front=[null,null,null];s.matches++;s.combo++;s.score+=100*s.combo;if(s.config?.rules?.bonusShelves?.includes(i))s.score+=150;hits++;s.lastMatch.push(i);changed=true;}
    while(r.front.every(x=>!x)&&r.hidden.length){r.front=r.hidden.shift();s.lastRevealed.push(i);changed=true;}
   });
   if(!changed)break;
  }
  s.remaining=count(s);if(s.remaining===0){s.status='won';s.message='Every shelf is sorted!';
   if(Array.isArray(s.contractDelivered)&&!s.contractFinished){
    const contract=s.config?.rules?.contract,all=s.contractDelivered.length>0&&s.contractDelivered.every(Boolean);
    s.contractFinished=true;if(all){s.score+=500;if(contract&&s.moves<=contract.moveGoal){s.score+=750;s.message='Every shelf sorted — dispatch medal earned!';}else s.message='Every shelf sorted — priority orders completed!';}
   }
  }return hits;
 }
 function legal(s,ss,sc,ds,dc){
  if(s.status!=='playing')return 'Puzzle is not active';
  if(![ss,sc,ds,dc].every(Number.isInteger)||!s.board[ss]||!s.board[ds]||sc<0||sc>2||dc<0||dc>2)return 'Invalid shelf slot';
  if(sc>=s.board[ss].front.length||dc>=s.board[ds].front.length)return 'This pocket holds one item';
  if(ss===ds&&sc===dc)return 'Choose a different slot';
  if(locked(s,ss)||locked(s,ds))return 'Complete more matches to open this shelf';
  const a=s.board[ss].front,b=s.board[ds].front;
  if(!a[sc])return 'Choose an item first';
  if(s.config?.rules?.outboundOnly?.includes(ds))return 'One-way dock: goods can only leave this shelf';
  if(s.config?.rules?.inboundOnly?.includes(ss))return 'Receiving dock: goods cannot leave this shelf';
  if(s.config?.rules?.fragileShelves?.includes(ds)&&b[dc])return 'Fragile zone: only empty spaces accept goods';
  if(s.config?.rules?.filterShelves?.[ds]&&s.config.rules.filterShelves[ds]!==a[sc])return 'Filtered bay: this shelf accepts a different product';
  if(s.board[ss].staging&&b[dc])return 'Retrieve the basket item into an empty slot';
  if(s.board[ds].staging&&b[dc])return 'The basket is already occupied';
  if(a[sc]===b[dc])return 'These products already match';
  return null;
 }
 function apply(s,ss,sc,ds,dc){
  const error=legal(s,ss,sc,ds,dc);if(error)return {ok:false,reason:error};
  const a=s.board[ss].front,b=s.board[ds].front;[a[sc],b[dc]]=[b[dc],a[sc]];s.moves++;
  if(s.board[ss].staging&&!a[sc])s.board[ss].retired=true;
  const hits=settle(s);expeditionMove(s,ss,ds,hits);if(!hits&&s.status==='playing'){s.combo=0;s.message='Nicely placed. Find another set of three.';}else if(s.status==='playing')s.message=`${hits} ${hits===1?'set':'sets'} sorted. A little tidier already.`;
  return {ok:true,hits,items:[...s.lastMatchedItems],won:s.status==='won'};
 }
 function base(board){return {board,score:0,moves:0,matches:0,combo:0,remaining:0,status:'playing',lastMatch:[],lastRevealed:[],message:'',assists:0};}
 function stateKey(s){return (s.expedition?JSON.stringify([s.expedition,s.moves,s.remainingSeconds]):'')+'|'+s.matches+'|'+s.board.map((r,i)=>(locked(s,i)?'L':'')+r.front.join(',')+';'+r.hidden.map(x=>x.join(',')).join('/')).join('|');}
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
  function visit(s){if(s.status==='lost')return null;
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
  return {solution:visit(copy({board:input.board,score:input.score,moves:input.moves,matches:input.matches,combo:input.combo,remaining:input.remaining,status:input.status,message:input.message,config:input.config,expedition:input.expedition,timeLimit:input.timeLimit,spentSeconds:input.spentSeconds,remainingSeconds:input.remainingSeconds})),nodes};
 }
 // Reversible opening scramble: every new board retains a constructive solution.
 function harderOpening(board,config,seed){
  const initialEmpty=board.map((r,i)=>r.front.every(x=>!x)?i:-1).filter(i=>i>=0);
  // An empty locked reserve cannot be occupied reversibly. Open only these reserves;
  // gates on stocked shelves and the rest of each level's mechanics remain intact.
  initialEmpty.forEach(i=>board[i].unlockAt=0);
  const rules=config.rules;
  if(rules){rules.inboundOnly=(rules.inboundOnly||[]).filter(i=>!initialEmpty.includes(i));for(const i of initialEmpty)if(rules.filterShelves)delete rules.filterShelves[i];}
  const state={...base(board),config},reverse=[],random=rng(seed^0x51a7);
  function attempt(a,b,c,d){
   if(legal(state,a,b,c,d))return false;
   const before=copy(state.board),trial=copy(state);const r=apply(trial,a,b,c,d);
   if(!r.ok||r.hits||trial.lastRevealed.length||legal(trial,c,d,a,b))return false;
   const back=copy(trial),undo=apply(back,c,d,a,b);
   if(!undo.ok||undo.hits||JSON.stringify(back.board)!==JSON.stringify(before))return false;
   state.board=trial.board;reverse.unshift({from:[c,d],to:[a,b]});return true;
  }
  for(const target of initialEmpty){
   for(let slot=0;slot<Math.min(2,board[target].front.length);slot++){
    let placed=false;
    for(const donor of shuffle(state.board.map((_,i)=>i),random)){
     if(donor===target||state.board[donor].front.filter(Boolean).length<2)continue;
     for(let c=0;c<state.board[donor].front.length;c++)if(attempt(donor,c,target,slot)){placed=true;break;}
     if(placed)break;
    }
   }
  }
  for(let n=0;n<240&&reverse.length<24;n++){
   const a=Math.floor(random()*board.length),c=Math.floor(random()*board.length);
   if(a===c||!state.board[a].front.every(Boolean)||!state.board[c].front.every(Boolean))continue;
   attempt(a,Math.floor(random()*state.board[a].front.length),c,Math.floor(random()*state.board[c].front.length));
  }
  if(state.board.some(r=>r.front.every(x=>!x)))throw Error('Unable to stock opening '+config.level);
  return {board:state.board,reverse};
 }
 // An extra mixed stock layer has an executable prefix to the base certificate.
 function extraStock(board,config,seed){
  const random=rng(seed^0x70571),r=config.rules||{};
  const blocked=new Set([...(r.outboundOnly||[]),...(r.inboundOnly||[]),...(r.fragileShelves||[]),...Object.keys(r.filterShelves||{}).map(Number),...(r.contract?.orders||[]).map(o=>o.shelf)]);
  const eligible=shuffle(board.map((s,i)=>s.front.length===3&&!s.unlockAt&&!blocked.has(i)?i:-1).filter(i=>i>=0),random);
  const used=eligible.slice(0,Math.min(config.level<9?6:config.level<37?8:10,eligible.length-eligible.length%2));
  const palette=shuffle(GOODS.slice(0,10).map(g=>g.id),random),solution=[],reverse=[];
  for(let k=0;k<used.length;k+=2){const a=used[k],b=used[k+1],x=palette[k%10],y=palette[(k+1)%10];
   board[a].hidden.unshift([...board[a].front]);board[b].hidden.unshift([...board[b].front]);
   board[a].front=[x,x,y];board[b].front=[y,y,x];solution.push({from:[a,2],to:[b,2]});
  }
  const triple=a=>a[0]&&a.every(x=>x===a[0]);
  for(let n=0;n<200&&reverse.length<24;n++){
   const a=used[Math.floor(random()*used.length)],b=used[Math.floor(random()*used.length)],c=Math.floor(random()*3),d=Math.floor(random()*3);
   if(a===b||board[a].front[c]===board[b].front[d])continue;
   [board[a].front[c],board[b].front[d]]=[board[b].front[d],board[a].front[c]];
   if(triple(board[a].front)||triple(board[b].front)){[board[a].front[c],board[b].front[d]]=[board[b].front[d],board[a].front[c]];continue;}
   reverse.unshift({from:[a,c],to:[b,d]});
  }
  for(const shelf of board)if(shelf.unlockAt)shelf.unlockAt+=used.length;
  return {solution:[...reverse,...solution],added:used.length*3};
 }
 // Add early gates only where the constructive route already earns their keys.
 function earlyGates(board,config,solution){
  if(config.level<4||config.level>36||![1,3,4,7].includes((config.level-3)%8))return;
  const state={...base(copy(board)),config},first=new Map();
  for(const m of solution){for(const i of [m.from[0],m.to[0]])if(!first.has(i))first.set(i,state.matches);const r=apply(state,...m.from,...m.to);if(!r.ok)return;}
  const candidates=[...first].filter(([i,m])=>m>=2&&!board[i].unlockAt).sort((a,b)=>b[1]-a[1]);
  for(const [i,m] of candidates.slice(0,config.level<10?1:2))board[i].unlockAt=Math.min(m,config.level<10?2:4);
  if(candidates.length)config.mechanicTip='Complete matches to open the locked shelves. Plan around the stock you can reach.';
 }
 function expandOrdinaryPockets(board){return board.map(s=>s.front.length===1&&!s.staging&&!s.deliveryBasket?{...s,front:[s.front[0],null,null],hidden:s.hidden.map(r=>[r[0],null,null])}:s);}
 function generate(config,seed){
  if(config.level>36&&!config.quick){
   const entry=CATALOG[config.level];if(!entry)throw new Error('Missing certified level '+config.level);
   const rp=rescuePalettes[config.level];const random=rng(seed),palette=shuffle(GOODS.slice(0,10).map(x=>x.id),random),mapping=Object.fromEntries(GOODS.map((g,i)=>[g.id,palette[rp.colors[i]]]));
   const board=expandOrdinaryPockets(copy(entry.board)).map(r=>({...r,front:r.front.map(x=>x?mapping[x]:null),hidden:r.hidden.map(a=>a.map(x=>x?mapping[x]:null))}));
   return {board,par:rp.solution.length,total:entry.total,mapping,solution:rp.solution};
  }
  for(let attempt=0;attempt<100;attempt++){
   const random=rng(seed+attempt*7919),palette=shuffle(GOODS.slice(0,10),random).slice(0,Math.min(10,config.types)),board=Array.from({length:config.shelves},()=>({front:[null,null,null],hidden:[],unlockAt:0})),used=config.shelves-2;
   for(let d=0;d<config.depth;d++){
    const bag=[];for(let t=0;t<used;t++)bag.push(...Array(3).fill(palette[(t+d)%palette.length].id));shuffle(bag,random);
    for(let i=0;i<used;i++){const row=bag.slice(i*3,i*3+3);if(d===0)board[i].front=row;else board[i].hidden.push(row);}
   }
   if(config.level>=9)board.at(-1).unlockAt=2;
   if(board.some(r=>r.front[0]&&r.front.every(x=>x===r.front[0])))continue;
   const state=base(board),check=solve(state,2500);if(check.solution)return {board,par:check.solution.length,total:count(state),solution:check.solution};
  }
  // A known-solvable original fallback keeps the requested shelf count.
  const board=Array.from({length:config.shelves},()=>({front:[null,null,null],hidden:[],unlockAt:0}));
  board[0].front=['milk','lemon','honey'];board[1].front=['lemon','honey','milk'];board[2].front=['honey','milk','lemon'];
  const solution=solve(base(board)).solution;return {board,par:solution.length,total:9,solution};
 }
 function expeditionMatch(s,id){const e=s.expedition;if(!e)return;e.packed[id]=(e.packed[id]||0)+1;while(e.orderIndex<e.orders.length&&(e.packed[e.orders[e.orderIndex]]||0)>0){e.packed[e.orders[e.orderIndex]]--;e.orderIndex++;}e.ordersDone=e.orderIndex===e.orders.length;if(e.plots.includes(id)&&!e.bloomed.includes(id))e.bloomed.push(id);}
 function expeditionMove(s,from,to,hits){const e=s.expedition;if(!e)return;if(e.features.includes('bridge')){const cross=(from<e.split)!==(to<e.split);if(cross&&e.bridgeMoves<=0){s.spentSeconds+=1;s.remainingSeconds=Math.max(0,s.timeLimit-s.spentSeconds);e.tolls++;}e.bridgeMoves=hits?3:Math.max(0,e.bridgeMoves-1);}if((e.moveLimit&&s.moves>e.moveLimit)||s.remainingSeconds<=0){s.status='lost';s.message=e.moveLimit&&s.moves>e.moveLimit?'Move budget exhausted. Try a tighter plan!':'Time is up. Try a new plan!';}}
 function setupExpedition(g){const p=g.config.expedition,trace={...base(copy(g.board)),config:g.config},matched=[];let bridgeBudget=0,bridgeMoves=0;const split=Math.ceil(g.board.length/2);for(const m of g.certifiedSolution){const r=apply(trace,...m.from,...m.to);if(!r.ok)throw Error('Invalid route '+g.level);matched.push(...trace.lastMatchedItems);if(p.features.includes('bridge')){if((m.from[0]<split)!==(m.to[0]<split)&&bridgeMoves<=0)bridgeBudget+=1;bridgeMoves=r.hits?3:Math.max(0,bridgeMoves-1);}}const orders=p.features.some(f=>['delivery','rush'].includes(f))?matched.slice(0,p.kind==='rush'?6:p.kind==='finale'?5:3):[];
 g.expedition={...p,route:0,orders,orderIndex:0,ordersDone:!orders.length,packed:{},plots:p.features.includes('garden')?[...new Set(matched)].slice(0,4):[],bloomed:[],bridgeMoves:0,tolls:0,split:Math.ceil(g.board.length/2),moveLimit:p.kind==='efficiency'?Math.ceil(g.par*1.2):0};
 if(p.features.includes('basket')||orders.length){g.board.push({front:[null],hidden:[],unlockAt:0,staging:!orders.length,deliveryBasket:!!orders.length,retired:false});g.config.shelves=g.board.length;}
 g.timeLimit=g.level>800?Math.max(90,Math.ceil(g.par*2+bridgeBudget+24)):rescueDeadlines[g.level-1];g.config.timer=g.timeLimit;g.spentSeconds=0;g.remainingSeconds=g.timeLimit;g.freezeSeconds=0;}
 function validSnapshot(x,shelves){
  if(!x||!Array.isArray(x.board)||x.board.length!==shelves||!['playing','won','lost'].includes(x.status))return false;
  if(!['score','moves','matches','combo','remaining','remainingSeconds','freezeSeconds'].every(k=>Number.isFinite(x[k])&&x[k]>=0))return false;
  if(typeof x.message!=='string'||x.message.length>500)return false;
  if(x.contractDelivered!==undefined&&(!Array.isArray(x.contractDelivered)||x.contractDelivered.length>10||!x.contractDelivered.every(v=>typeof v==='boolean')))return false;
  if(x.contractFinished!==undefined&&typeof x.contractFinished!=='boolean')return false;
  if(x.board.some(s=>!s||!Array.isArray(s.front)||!Array.isArray(s.hidden)||s.hidden.length>30||!Number.isInteger(s.unlockAt??0)||(s.unlockAt??0)<0||![s.front,...s.hidden].every(r=>Array.isArray(r)&&r.length===s.front.length&&[1,3].includes(r.length)&&r.every(id=>id===null||IDS.has(id)))))return false;
  const amounts={};x.board.forEach(r=>[...r.front,...r.hidden.flat()].forEach(id=>{if(id)amounts[id]=(amounts[id]||0)+1;}));
  return Object.values(amounts).every(n=>n%3===0)&&count(x)===x.remaining&&(x.status!=='won'||x.remaining===0)&&(x.status!=='playing'||x.remaining>0);
 }
 function upgradeSnapshot(x,shelves){
  if(!x||!Array.isArray(x.board)||x.board.length>shelves||x.board.length<6||!validSnapshot(x,x.board.length))return null;
  const upgraded=copy(x);upgraded.board=expandOrdinaryPockets(upgraded.board);while(upgraded.board.length<shelves)upgraded.board.push({front:[null,null,null],hidden:[],unlockAt:0});return upgraded;
 }
 class ShelfEngine{
  constructor(level=1,timed=false,seed=null,mode='campaign'){
   this.level=Math.max(1,Math.min(LEVEL_COUNT,Math.floor(Number(level)||1)));this.mode=mode;this.config=expedition.configure(copy(configForLevel(this.level)));this.seed=seed==null?((Math.imul(this.level,104729)+9719)>>>0):seed>>>0;this.rand=rng(this.seed);this.timed=true;
   const generated=generate(this.config,this.seed);
   if(generated.mapping&&this.config.rules){const m=generated.mapping,r=this.config.rules;this.config={...this.config,rules:{...r,
    filterShelves:Object.fromEntries(Object.entries(r.filterShelves||{}).map(([i,id])=>[i,m[id]])),
    contract:r.contract?{...r.contract,orders:r.contract.orders.map(o=>({...o,id:m[o.id]}))}:undefined}};}
   const opening=harderOpening(generated.board,this.config,this.seed);this.openingSolution=opening.reverse;this.certifiedSolution=[...opening.reverse,...generated.solution];generated.board=opening.board;generated.par+=opening.reverse.length;
   const extra=extraStock(generated.board,this.config,this.seed);this.certifiedSolution=[...extra.solution,...this.certifiedSolution];this.addedStock=extra.added;generated.total+=extra.added;generated.par+=extra.solution.length;this.config.stockLayers=Math.max(...generated.board.map(s=>s.hidden.length+1));this.config.types=new Set(generated.board.flatMap(s=>[...s.front,...s.hidden.flat()]).filter(Boolean)).size;
   earlyGates(generated.board,this.config,this.certifiedSolution);
   Object.assign(this,base(generated.board));this.contractDelivered=(this.config.rules?.contract?.orders||[]).map(()=>false);this.contractFinished=false;this.total=generated.total;this.par=generated.par;this.remaining=this.total;this.remainingSeconds=this.config.timer;this.freezeSeconds=0;this.history=[];this.message='Match three and beat the clock.';setupExpedition(this);
  }
  snapshot(){return copy({board:this.board,score:this.score,moves:this.moves,matches:this.matches,combo:this.combo,remaining:this.remaining,status:this.status,remainingSeconds:this.remainingSeconds,freezeSeconds:this.freezeSeconds,message:this.message,total:this.total,par:this.par,assists:this.assists,contractDelivered:this.contractDelivered,contractFinished:this.contractFinished,expedition:this.expedition,timeLimit:this.timeLimit,spentSeconds:this.spentSeconds});}
  restore(x){x={...x,board:expandOrdinaryPockets(x.board)};if(!validSnapshot(x,this.config.shelves))throw new Error('Invalid save');this.board=copy(x.board).map(r=>({...r,unlockAt:r.unlockAt||0}));for(const k of ['score','moves','matches','combo','remaining','status','remainingSeconds','freezeSeconds','message'])this[k]=x[k];this.total=Number.isFinite(x.total)?x.total:x.remaining+x.matches*3;this.par=Number.isFinite(x.par)?x.par:Math.max(1,x.moves);this.assists=Number.isFinite(x.assists)?x.assists:0;
   const orderCount=this.config.rules?.contract?.orders?.length||0;this.contractDelivered=Array.isArray(x.contractDelivered)&&x.contractDelivered.length===orderCount&&x.contractDelivered.every(v=>typeof v==='boolean')?[...x.contractDelivered]:Array(orderCount).fill(false);this.contractFinished=Boolean(x.contractFinished);this.lastMatch=[];this.lastRevealed=[];if(x.expedition)this.expedition=copy(x.expedition);this.spentSeconds=Math.max(0,Number(x.spentSeconds)||0);this.remainingSeconds=Math.max(0,this.timeLimit-this.spentSeconds);this.timed=true;}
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
  undo(){if(this.status!=='playing'||!this.history.length)return false;const assists=this.assists+1,spent=this.spentSeconds;this.restore(this.history.pop());this.spentSeconds=spent;this.remainingSeconds=Math.max(0,this.timeLimit-spent);this.assists=assists;this.message='One step back. A fresh chance to see it.';return true;}
  tick(seconds=1){if(this.status!=='playing')return;this.spentSeconds+=Math.max(0,Number(seconds)||0);this.remainingSeconds=Math.max(0,this.timeLimit-this.spentSeconds);if(this.remainingSeconds===0){this.status='lost';this.message='Time is up. Try a new plan!';}}
  freeze(){return false;}
  switchRoute(){if(this.status!=='playing'||!this.expedition.features.includes('switch'))return false;this.expedition.route=1-this.expedition.route;return true;}
  shuffleVisible(){
   if(this.status!=='playing')return false;
   if(this.expedition.features.some(f=>['basket','delivery','rush','efficiency','garden','bridge'].includes(f))){this.message='This objective keeps its original stock. Use Undo or restart.';return false;}
   const stock=this.board.flatMap(r=>[...r.front,...r.hidden.flat()]).filter(Boolean);
   for(let attempt=0;attempt<100;attempt++){
    const s=this.snapshot(),bag=shuffle([...stock],this.rand);s.board.forEach(r=>{r.front=Array(r.front.length).fill(null);r.hidden=[];});
    const used=s.board.map((r,i)=>i).filter(i=>!locked(s,i)&&s.board[i].front.length===3).slice(0,-1);let cursor=0;
    while(bag.length){const row=shuffle([bag.shift()||null,bag.shift()||null,null],this.rand),r=s.board[used[cursor%used.length]];if(cursor<used.length)r.front=row;else r.hidden.push(row);cursor++;}
    s.config=this.config;if(solve(s,4000).solution){delete s.config;this.record();this.restore(s);this.assists++;this.message='A fresh arrangement, with a checked path to completion.';return true;}
   }
   this.message='Try Undo or Rescue to make more room.';return false;
  }
  rescue(){
   if(this.status!=='playing')return false;
   const positions=new Map();this.board.forEach((s,i)=>{if(locked(this,i)||s.staging)return;for(const r of [s.front,...s.hidden])r.forEach((id,c)=>{if(id){if(!positions.has(id))positions.set(id,[]);positions.get(id).push({r,c});}});});
   let choice=null;for(const [id,slots] of positions)if(slots.length>=3)this.board.forEach((s,i)=>{if(locked(this,i)||s.front.length!==3||!s.front.some(Boolean))return;const rating=s.front.filter(x=>x===id).length*100+s.front.filter(Boolean).length;if(!choice||rating>choice.rating)choice={id,s,rating};});
   if(!choice)return false;this.record();
   for(let c=0;c<3;c++)if(choice.s.front[c]!==choice.id){const donor=positions.get(choice.id).find(p=>p.r!==choice.s.front&&p.r[p.c]===choice.id);if(!donor)throw new Error('Rescue inventory invariant failed');[choice.s.front[c],donor.r[donor.c]]=[donor.r[donor.c],choice.s.front[c]];}
   this.combo=0;this.assists++;this.moves++;const hits=settle(this);expeditionMove(this,0,0,hits);if(this.status==='playing')this.message='A little help: one set brought together.';return true;
  }
  hint(){if(this.status!=='playing')return null;const plan=solve(this,6000).solution;if(!plan?.length)return null;const preview={...this.snapshot(),config:this.config};const before=preview.board.reduce((n,s)=>n+s.hidden.length,0);const outcome=apply(preview,...plan[0].from,...plan[0].to);this.assists++;return {...plan[0],reason:'verified path',hits:outcome.hits||0,reveals:preview.board.reduce((n,s)=>n+s.hidden.length,0)<before};}
 }
 if(typeof module!=='undefined'&&module.exports)module.exports={ShelfEngine,GOODS,LEVEL_COUNT,configForLevel,hashString,solve,validSnapshot,upgradeSnapshot};
 root.SHELF_LEVEL_COUNT=LEVEL_COUNT;root.SHELF_CONFIG=configForLevel;
 root.SHELF_UPGRADE=upgradeSnapshot;root.SHELF_VALID=validSnapshot;root.ShelfEngine=ShelfEngine;root.SHELF_GOODS=GOODS;root.SHELF_HASH=hashString;
})(typeof window!=='undefined'?window:globalThis);
