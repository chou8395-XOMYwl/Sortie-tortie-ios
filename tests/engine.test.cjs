const test=require('node:test'),assert=require('node:assert/strict');
const {ShelfEngine,solve,validSnapshot,configForLevel,LEVEL_COUNT,upgradeSnapshot}=require('../src/engine.js');
const cp=x=>JSON.parse(JSON.stringify(x));
function inventory(g){const r={};g.board.flatMap(s=>[...s.front,...s.hidden.flat()]).forEach(id=>{if(id)r[id]=(r[id]||0)+1;});return r;}
function complete(g){const p=solve(g,8000);assert.ok(p.solution,'has a legal completion witness');for(const x of p.solution){const before=g.remaining,r=g.move(...x.from,...x.to);assert.ok(r.ok,r.reason);assert.equal(before-g.remaining,r.hits*3);}assert.equal(g.status,'won');assert.equal(g.countRemaining(),0);return p;}
function fixture(rows){const g=new ShelfEngine(1);g.board=Array.from({length:g.config.shelves},(_,i)=>rows[i]||{front:[null,null,null],hidden:[],unlockAt:0});g.remaining=g.countRemaining();g.total=g.remaining;return g;}
const row=(front,hidden=[],unlockAt=0)=>({front,hidden,unlockAt});
test('36 campaign puzzles have executable legal solutions without rescue',()=>{for(let l=1;l<=36;l++){const g=new ShelfEngine(l);assert.equal(g.remaining,(g.config.shelves-2)*3*g.config.depth);assert.ok(validSnapshot(g.snapshot(),g.config.shelves));assert.ok(g.board.every(s=>!s.front[0]||!s.front.every(x=>x===s.front[0])));complete(g);}});
test('100 additional seeds are deterministic and independently completable',()=>{for(let i=1;i<=100;i++){const a=new ShelfEngine(1+i%36,false,i*92171),b=new ShelfEngine(1+i%36,false,i*92171);assert.deepEqual(a.board,b.board);complete(a);}});
test('a single empty front slot leaves hidden stock unchanged',()=>{const g=fixture([row(['milk','lemon','honey'],[['cake','cake','milk']]),row([null,null,null])]);g.move(0,0,1,0);assert.deepEqual(g.board[0].front,[null,'lemon','honey']);assert.equal(g.behind(0),1);});
test('emptying the entire front row reveals the next row',()=>{const g=fixture([row(['milk',null,null],[['cake','honey','lemon']]),row([null,null,null])]);g.move(0,0,1,0);assert.deepEqual(g.board[0].front,['cake','honey','lemon']);assert.equal(g.behind(0),0);});
test('matching requires three identical products on the same shelf',()=>{const g=fixture([row(['milk','milk',null]),row(['milk','lemon','honey']),row(['cake','cake','cake'])]);assert.equal(g.settleMatches(),1);assert.deepEqual(g.board[0].front,['milk','milk',null]);});
test('a full-shelf swap can clear both participating rows',()=>{const g=fixture([row(['milk','milk','lemon']),row(['lemon','lemon','milk'])]);const r=g.move(0,2,1,2);assert.equal(r.hits,2);assert.equal(g.status,'won');assert.equal(g.moves,1);});
test('partial-target swap is rejected without mutation; its empty slot accepts a move',()=>{const g=fixture([row(['milk','lemon','honey']),row(['cake',null,'cake'])]),before=g.snapshot();assert.equal(g.move(0,0,1,0).ok,false);assert.deepEqual(g.snapshot(),before);assert.ok(g.move(0,0,1,1).ok);});
test('same-shelf swaps are supported; invalid and no-effect moves are rejected',()=>{const g=fixture([row(['milk','lemon','honey']),row(['milk',null,null])]);for(const a of [[0,0,0,0],[1,1,0,0],[99,0,0,0],[0,0,1,0]])assert.equal(g.move(...a).ok,false);assert.ok(g.move(0,0,0,1).ok);});
test('locked work shelf opens at two matches and restored state retains its prior lock',()=>{const g=fixture([row(['milk','milk','lemon']),row(['lemon','lemon','milk']),row([null,null,null],[],2)]);assert.ok(g.isLocked(2));assert.equal(g.move(0,0,2,0).ok,false);g.move(0,2,1,2);assert.equal(g.isLocked(2),false);assert.ok(g.undo());assert.equal(g.isLocked(2),true);});
test('complete hidden rows can cascade after reveal',()=>{const g=fixture([row(['milk','milk','milk'],[['cake','cake','cake'],['lemon','lemon','lemon']])]);assert.equal(g.settleMatches(),3);assert.equal(g.status,'won');});
test('undo restores board, score, layers and timer',()=>{const g=new ShelfEngine(12,true),before=g.snapshot(),first=solve(g).solution[0];g.move(...first.from,...first.to);g.freeze();g.tick();assert.ok(g.undo());assert.deepEqual(g.board,before.board);assert.equal(g.score,before.score);assert.equal(g.remainingSeconds,before.remainingSeconds);assert.equal(g.assists,2);});
test('40 shuffles conserve all remaining products and have legal completions',()=>{for(let l=1;l<=40;l++){const g=new ShelfEngine(1+l%36,false,l*45),first=solve(g).solution[0];g.move(...first.from,...first.to);if(g.status==='won')continue;const inv=inventory(g),score=g.score,matches=g.matches;assert.ok(g.shuffleVisible());assert.deepEqual(inventory(g),inv);assert.equal(g.score,score);assert.equal(g.matches,matches);complete(g);}});
test('shuffle works with the final single triple',()=>{const g=fixture([row(['milk',null,null]),row(['milk',null,null]),row(['milk',null,null])]);assert.ok(g.shuffleVisible());assert.equal(g.remaining,3);complete(g);});
test('timer freezes, resumes, expires, and leaves calm mode untouched',()=>{const g=new ShelfEngine(1,true),calm=new ShelfEngine(1);g.remainingSeconds=2;assert.ok(g.freeze(3));assert.equal(g.freeze(),false);for(let i=0;i<3;i++)g.tick();assert.equal(g.remainingSeconds,2);g.tick();g.tick();assert.equal(g.status,'lost');for(let i=0;i<500;i++)calm.tick();assert.equal(calm.status,'playing');});
test('malformed saves are rejected and valid snapshots round trip',()=>{const g=new ShelfEngine(9),snap=g.snapshot();for(const mutate of [s=>s.board[0].front.push('milk'),s=>s.board[0].front[0]='<script>',s=>s.remaining++,s=>s.status='won',s=>s.board[0].hidden='bad',s=>s.moves=NaN]){const s=cp(snap);mutate(s);assert.equal(validSnapshot(s,g.config.shelves),false);}g.restore(cp(snap));assert.deepEqual(g.snapshot(),snap);});
test('rescue reduces inventory only by complete triples',()=>{const g=new ShelfEngine(15),before=inventory(g),n=g.remaining;assert.ok(g.rescue());assert.ok(g.remaining<n);const after=inventory(g);for(const [id,c] of Object.entries(before))assert.equal((c-(after[id]||0))%3,0);});
test('solver excavation stops at a newly revealed row on a partial shelf',()=>{const g=fixture([row(['milk',null,null],[['lemon','honey','cake']]),row(['milk','lemon','honey']),row(['milk','lemon','honey']),row(['cake','cake',null])]);complete(g);});
test('84 new campaign boards and alternate seeds replay their stored legal witnesses',()=>{
 const levels=require('../src/levels.js');assert.equal(LEVEL_COUNT,180);assert.equal(Object.keys(levels).length,144);
 const distinct=new Set();
 for(let l=37;l<=120;l++){
  const entry=levels[l];distinct.add(JSON.stringify(entry.board));
  for(const seed of [null,99000+l]){
   const g=new ShelfEngine(l,false,seed),cfg=configForLevel(l);
   assert.equal(g.level,l);assert.equal(g.board.length,cfg.shelves);assert.equal(g.remaining,(cfg.shelves-1)*3*cfg.depth);
   assert.equal(Object.keys(inventory(g)).length,cfg.types);
   assert.equal(g.board.flatMap(r=>r.front).filter(x=>x===null).length,3);
   assert.equal(g.board.filter(r=>r.front.every(x=>x===null)).length,l>=61?0:1);
   assert.ok(validSnapshot(g.snapshot(),cfg.shelves));
   assert.ok(g.board.every(r=>[r.front,...r.hidden].every(a=>!a[0]||!a.every(x=>x===a[0]))),'no pre-completed triples');
   for(const step of entry.solution){const before=g.remaining,r=g.move(...step.from,...step.to);assert.ok(r.ok,`level ${l}: ${r.reason}`);assert.equal(before-g.remaining,r.hits*3);}
   assert.equal(g.status,'won');assert.equal(g.assists,0);assert.equal(g.remaining,0);
  }
 }
 assert.equal(distinct.size,84);
});
test('hard chapters support solver hints, reshuffle, undo and valid saves',()=>{
 for(const l of [37,60,61,90,91,120]){
  const g=new ShelfEngine(l),before=g.snapshot(),hint=g.hint();assert.ok(hint);assert.ok(g.move(...hint.from,...hint.to).ok);
  const save=g.snapshot(),restored=new ShelfEngine(l);restored.restore(save);assert.deepEqual(restored.snapshot(),save);
  assert.ok(g.undo());assert.deepEqual(g.board,before.board);
  const stock=inventory(g);assert.ok(g.shuffleVisible());assert.deepEqual(inventory(g),stock);complete(g);
 }
});

test('every campaign level has more shelves than the previous release',()=>{for(let l=1;l<=120;l++){const old=l>36?6:l<=2?6:l<=8?8:10;assert.ok(configForLevel(l).shelves>old);}});
test('older saves and undo snapshots gain empty shelves without losing inventory or progress',()=>{
 const g=new ShelfEngine(1),old=g.snapshot();old.board=old.board.slice(0,-2);const original=cp(old);
 assert.ok(validSnapshot(old,6));const upgraded=upgradeSnapshot(old,8);assert.ok(validSnapshot(upgraded,8));assert.deepEqual(old,original);assert.deepEqual(upgraded.board.slice(0,6),old.board);assert.equal(upgraded.remaining,old.remaining);assert.equal(upgraded.score,old.score);assert.ok(upgraded.board.slice(6).every(r=>r.front.every(x=>x===null)&&!r.hidden.length));g.restore(upgraded);complete(g);
 assert.equal(upgradeSnapshot({...old,remaining:999},8),null);assert.equal(upgradeSnapshot(upgraded,6),null);
});

test('all 60 conveyor stages retain legal completion witnesses and progressive configurations',()=>{const catalog=require('../src/levels.js');for(let l=121;l<=180;l++){const g=new ShelfEngine(l);assert.ok(g.config.conveyor);assert.ok(validSnapshot(g.snapshot(),g.config.shelves));for(const m of catalog[l].solution)assert.ok(g.move(...m.from,...m.to).ok,`level ${l}`);assert.equal(g.status,'won');}assert.equal(configForLevel(121).layout,'horizontal');assert.equal(configForLevel(122).layout,'vertical');assert.equal(configForLevel(123).layout,'center');assert.ok(configForLevel(124).mystery);});

test('mystery pockets reveal singly, cannot match alone, and survive undo/save/rescue',()=>{const g=new ShelfEngine(124),i=g.board.findIndex(s=>s.front.length===1),before=g.snapshot();assert.ok(i>=0);assert.equal(g.settleMatches(),0);const dst=g.board.findIndex(s=>s.front.length===3&&s.front.includes(null));assert.ok(g.move(i,0,dst,g.board[dst].front.indexOf(null)).ok);assert.equal(g.board[i].hidden.length,before.board[i].hidden.length-1);assert.equal(g.moveError(i,1,dst,0),'This pocket holds one item');assert.ok(g.undo());assert.ok(validSnapshot(g.snapshot(),g.config.shelves));assert.equal(g.board[i].front.length,1);g.rescue();assert.equal(g.board[i].front.length,1);assert.ok(validSnapshot(g.snapshot(),g.config.shelves));});
