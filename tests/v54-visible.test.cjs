const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {configForLevel,ShelfEngine}=require('../web/engine.js');
test('all 800 levels expose front goods without fog rules',()=>{for(let n=1;n<=800;n++)assert.equal(configForLevel(n).rules?.fogShelves?.length||0,0,`level ${n}`);});
test('single-item pockets and conveyor mechanics remain',()=>{const g=new ShelfEngine(124);assert.ok(g.board.some(s=>s.front.length===1&&s.hidden.length));assert.equal(configForLevel(3).conveyor.lanes,1);});
test('UI has no cover-rendering or peek-before-drag path',()=>{const app=fs.readFileSync('web/app.js','utf8');assert.ok(!/covered\(|covered-art|revealedFog|fog-shelf/.test(app));assert.ok(app.includes('window.SHELF_ART(id)'));});
