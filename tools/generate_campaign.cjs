/* Original challenge catalog generator. No proprietary inputs. */
const fs=require('node:fs'),path=require('node:path');
const {ShelfEngine,GOODS,configForLevel,solve}=require('../src/engine');
const copy=x=>JSON.parse(JSON.stringify(x)),catalog={},metrics=[];
let seed=0x5eed2026;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
function shuffle(a){for(let i=a.length-1;i;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const template=new ShelfEngine(1);
for(let level=37;level<=120;level++){
 const cfg=configForLevel(level),tier=level<=60?0:level<=90?1:2;
 let chosen=null,accepted=0;
 for(let attempt=0;attempt<2000&&accepted<8;attempt++){
  const g=Object.assign(Object.create(ShelfEngine.prototype),copy(template));g.history=[];
  const bag=[];for(let t=0;t<(cfg.shelves-1)*cfg.depth;t++)bag.push(...Array(3).fill(GOODS[t%cfg.types].id));shuffle(bag);
  g.board=Array.from({length:cfg.shelves},()=>({front:[null,null,null],hidden:[],unlockAt:0}));
  for(let d=0;d<cfg.depth;d++)for(let i=0;i<cfg.shelves-1;i++){const row=bag.splice(0,3);if(!d)g.board[i].front=row;else g.board[i].hidden.push(row);}
  // Expert/Master distribute the three spare slots, making partial rows matter.
  if(tier){for(let i=0;i<2;i++){g.board[cfg.shelves-1].front[i]=g.board[i].front[i];g.board[i].front[i]=null;}}
  const front={};g.board.forEach(r=>r.front.forEach(id=>{if(id)front[id]=(front[id]||0)+1;}));
  if(Math.max(...Object.values(front))>Math.ceil((cfg.shelves-1)*3/cfg.types)+1)continue;
  if(g.board.some(r=>[r.front,...r.hidden].some(a=>a[0]&&a.every(x=>x===a[0]))))continue;
  g.remaining=g.countRemaining();g.total=g.remaining;g.config=cfg;
  const plan=solve(g,1800);if(!plan.solution)continue;
  const board=copy(g.board);let emptyMoves=0,maxGap=0,gap=0,firstMatch=0;
  for(const step of plan.solution){if(!g.visible(...step.to))emptyMoves++;const m=g.matches;const result=g.move(...step.from,...step.to);if(!result.ok)throw new Error(result.reason);gap++;if(g.matches>m){if(!firstMatch)firstMatch=g.moves;maxGap=Math.max(maxGap,gap);gap=0;}}
  if(g.status!=='won')throw new Error('Invalid witness');
  accepted++;
  const quality=emptyMoves*3+maxGap*5+plan.solution.length;
  if(chosen&&chosen.metrics.quality>=quality)continue;
  chosen={board,total:g.total,solution:plan.solution,metrics:{quality,emptyMoves,maxGap,firstMatch,referenceMoves:plan.solution.length,attempts:attempt+1}};
 }
 if(!chosen)throw new Error('No qualified board for level '+level);
 catalog[level]=chosen;metrics.push({level,...cfg,...chosen.metrics});
 console.log(level,cfg.difficulty,chosen.metrics);
}
const root=path.resolve(__dirname,'..');
fs.writeFileSync(path.join(root,'src/levels.js'),`/* Original generated puzzles and legal completion witnesses. MIT. */\n(function(r){const levels=${JSON.stringify(catalog)};if(typeof module!=='undefined'&&module.exports)module.exports=levels;r.SHELF_LEVELS=levels;})(typeof window!=='undefined'?window:globalThis);\n`);
fs.writeFileSync(path.join(root,'docs/campaign-metrics.json'),JSON.stringify(metrics,null,2)+'\n');
