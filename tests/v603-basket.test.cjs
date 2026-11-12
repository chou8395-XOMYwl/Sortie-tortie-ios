const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),cp=require('node:child_process');
const {createRequire}=require('node:module'),{ShelfEngine}=require('../web/engine.js');
test('all campaign single-item holders are bonus baskets; normal shelves stay stocked',()=>{
 for(let n=1;n<=800;n++){const g=new ShelfEngine(n);assert.equal(g.config.mystery,false);for(const s of g.board){if(s.front.length===1)assert.ok(s.staging||s.deliveryBasket,`ordinary pocket at ${n}`);else assert.ok(s.front.some(Boolean),`empty shelf at ${n}`);}}
});
test('previous-release pocket save and history migrate without losing stock',()=>{
 const source=cp.execFileSync('git',['show','53ae35e42a54f5de182b625be587dc1366d64f6f:web/engine.js'],{encoding:'utf8'});
 const sandbox={module:{exports:{}},require:createRequire(require.resolve('../web/engine.js'))};vm.runInNewContext(source,sandbox);const Old=sandbox.module.exports.ShelfEngine;
 const old=new Old(176);const route=old.certifiedSolution;for(const m of route.slice(0,5))assert.ok(old.move(...m.from,...m.to).ok);old.tick(7);
 const g=new ShelfEngine(176);g.restore(old.snapshot());assert.equal(g.remaining,old.remaining);assert.equal(g.spentSeconds,7);assert.equal(g.moves,5);assert.ok(g.board.every(s=>s.front.length===3||s.staging||s.deliveryBasket));
 for(const m of route.slice(5))assert.ok(g.move(...m.from,...m.to).ok);assert.equal(g.status,'won');
});
test('basket cannot overwrite stock, survives restore, and retires on retrieval',()=>{
 const g=new ShelfEngine(8),b=g.board.length-1,source=g.board.findIndex((s,i)=>i!==b&&!g.isLocked(i)&&s.front.some(Boolean)),c=g.board[source].front.findIndex(Boolean);
 assert.ok(g.move(source,c,b,0).ok);const occupied=g.board.findIndex((s,i)=>i!==b&&!g.isLocked(i)&&s.front.some(Boolean));assert.equal(g.move(b,0,occupied,g.board[occupied].front.findIndex(Boolean)).ok,false);
 const h=new ShelfEngine(8);h.restore(g.snapshot());assert.ok(h.move(b,0,source,c).ok);assert.equal(h.board[b].retired,true);assert.equal(h.move(source,c,b,0).ok,false);assert.ok(h.undo());assert.equal(h.board[b].retired,false);
});
