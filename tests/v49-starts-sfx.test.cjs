const test=require('node:test'),assert=require('node:assert/strict');
const {ShelfEngine,GOODS}=require('../web/engine.js');
const {SFX}=require('../web/whimsy-audio.js');
test('each item has its own match sound signature',()=>{assert.equal(new Set(GOODS.map(g=>JSON.stringify(SFX[g.id]))).size,GOODS.length);});
test('a swap reports both actual matched item types',()=>{
 const g=new ShelfEngine(1);g.board=[{front:['apple','apple','lemon'],hidden:[]},{front:['lemon','lemon','apple'],hidden:[]}];g.total=g.remaining=6;
 const result=g.move(0,2,1,2);assert.equal(result.hits,2);assert.deepEqual(result.items,['apple','lemon']);assert.equal(g.status,'won');
});
test('harder starts are deterministic and keep the opening certificate out of player history',()=>{
 for(const level of [1,9,36,176,528,636,769,794,800]){const a=new ShelfEngine(level),b=new ShelfEngine(level);assert.deepEqual(a.board,b.board);assert.ok(a.board.every(s=>s.front.some(Boolean)));assert.equal(a.history.length,0);assert.equal(a.moves,0);assert.ok(a.certifiedSolution.length>0);}
});
