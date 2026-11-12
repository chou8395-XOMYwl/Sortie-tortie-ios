const assert=require('node:assert/strict');
const {ShelfEngine,solve,validSnapshot,LEVEL_COUNT}=require('../web/engine.js');
const catalog=require('../web/levels.js');
let moves=0,solutions=0;
for(let l=1;l<=LEVEL_COUNT;l++){
 for(const seed of [null,7654321+l]){
  const g=new ShelfEngine(l,false,seed);
  assert.ok(validSnapshot(g.snapshot(),g.config.shelves),`initial save ${l}`);
  const solution=g.certifiedSolution;
  assert.ok(g.board.every(r=>r.front.some(Boolean)),`stocked start ${l}`);
  assert.ok(solution,`solution ${l}`);
  const before=g.snapshot();g.restore(before);assert.deepEqual(g.snapshot(),before);
  for(let k=0;k<solution.length;k++){
   const m=solution[k],n=g.remaining,r=g.move(...m.from,...m.to);
   assert.ok(r.ok,`level ${l} step ${k}: ${r.reason}`);
   assert.equal(n-g.remaining,r.hits*3); moves++;
   if(k===0){g.undo();assert.deepEqual(g.board,before.board);assert.ok(g.move(...m.from,...m.to).ok);}
  }
  assert.equal(g.status,'won',`complete ${l}`);assert.equal(g.remaining,0);
  assert.ok(validSnapshot(g.snapshot(),g.config.shelves),`end save ${l}`);
  if(l>180)assert.ok(g.contractDelivered.every(Boolean),`orders ${l}`);
  solutions++;
 }
 if(l%100===0)console.log(`Checked ${l}/${LEVEL_COUNT}`);
}
console.log(JSON.stringify({levels:LEVEL_COUNT,solutions,moves,result:'PASS'}));
