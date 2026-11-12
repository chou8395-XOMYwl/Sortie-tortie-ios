const test=require('node:test'),assert=require('node:assert/strict');
const p=require('../web/progress.js');
test('stars use inclusive time boundaries and every finish earns at least one',()=>{const g=p.targets(90);assert.equal(p.award(g.three,g),3);assert.equal(p.award(g.three+.01,g),2);assert.equal(p.award(g.two,g),2);assert.equal(p.award(g.two+.01,g),1);});
test('replays improve and never lower saved stars or best time',()=>{const r={};const g=p.targets(90);p.record(r,1,200,g);p.record(r,1,20,g);p.record(r,1,400,g);assert.deepEqual(r[1],{stars:3,bestSeconds:20});});
test('historic sessions earn completion credit without inventing a speed record',()=>{const r={};p.record(r,1,1,p.targets(90),false);assert.deepEqual(r[1],{stars:1,bestSeconds:null});});
test('locked and invalid level routes are rejected',()=>{for(const n of [0,2,800,801,1.5,NaN])assert.equal(p.canEnter(n,1),false);assert.equal(p.canEnter(1,1),true);assert.equal(p.canEnter(800,800),true);});
test('corrupt records are discarded while valid records survive',()=>{assert.deepEqual(p.sanitize({1:{stars:2,bestSeconds:60},2:{stars:99,bestSeconds:0},3:{stars:3,bestSeconds:-1},900:{stars:1,bestSeconds:0}}),{1:{stars:2,bestSeconds:60}});});
test('all 800 levels have finite ordered goals scaled to their solutions',()=>{require('../web/levels.js');require('../web/levels-extended.js')(global.SHELF_LEVELS);const {ShelfEngine}=require('../web/engine.js');for(let n=1;n<=800;n++){const g=p.targets(new ShelfEngine(n).timeLimit);assert.ok(Number.isFinite(g.three)&&g.three>=20&&g.two>g.three);}});
