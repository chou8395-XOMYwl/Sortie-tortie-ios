const test=require('node:test'),assert=require('node:assert/strict');const {ShelfEngine}=require('../web/engine.js');
function game(rules){let g=new ShelfEngine(1);g.config.rules=rules;g.board[0].front=['milk','lemon','honey'];g.board[1].front=[null,null,null];return g;}
test('directional, fragile and filtered bays reject prohibited drops',()=>{
 let g=game({outboundOnly:[1]});assert.match(g.moveError(0,0,1,0),/only leave/);
 g=game({inboundOnly:[0]});assert.match(g.moveError(0,0,1,0),/cannot leave/);
 g=game({filterShelves:{1:'lemon'}});assert.match(g.moveError(0,0,1,0),/different product/);assert.equal(g.moveError(0,1,1,0),null);
 g=game({fragileShelves:[1]});g.board[1].front=['cake','cake','honey'];assert.match(g.moveError(0,0,1,0),/empty spaces/);
});
test('one-item pockets reject nonexistent slots and reveal their hidden stock',()=>{const g=new ShelfEngine(124),i=g.board.findIndex(s=>s.front.length===1),before=g.board[i].hidden.length;assert.match(g.moveError(i,1,0,0),/one item/);let target=g.board.findIndex(s=>s.front.length===3&&s.front.includes(null));assert.ok(g.move(i,0,target,g.board[target].front.indexOf(null)).ok);assert.equal(g.board[i].hidden.length,before-1);});
