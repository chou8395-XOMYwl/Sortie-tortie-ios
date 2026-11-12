const test=require('node:test'),a=require('node:assert/strict');
const E=require('../web/engine.js'),T=require('../web/transfer.js'),P=require('../web/progress.js'),R=require('../web/rescue-story.js');
test('all 320 new puzzles finish with objectives within their hard deadline',()=>{
 const layouts=new Set(),mechanics=new Set();
 for(let n=801;n<=1120;n++){
  const g=new E.ShelfEngine(n);layouts.add(g.config.layout);mechanics.add(g.expedition.kind);
  a.ok(g.timeLimit>=90);a.ok(new Set(g.board.flatMap(s=>[...s.front,...s.hidden.flat()]).filter(Boolean)).size<=10);
  for(const m of g.certifiedSolution){g.tick(1);const r=g.move(...m.from,...m.to);a.ok(r.ok,`${n}: ${r.reason}`);}
  a.equal(g.status,'won','level '+n);a.equal(g.remaining,0);a.ok(g.expedition.ordersDone);a.equal(g.expedition.bloomed.length,g.expedition.plots.length);a.ok(E.validSnapshot(g.snapshot(),g.board.length));
 }
 a.ok(layouts.size>=6);a.ok(mechanics.size>=10);
});
test('expanded saves retain purchases, stars, journal and character',()=>{
 const s={level:1120,unlocked:1120,clearedLevels:[800,808,1120],levelRecords:{800:{stars:3,bestSeconds:11},1120:{stars:2,bestSeconds:24}},storySeen:[99,100,139],tortieProfile:{name:'Moss'},shop:{owned:['knight'],outfit:'knight'}};
 const b=T.decode(T.encode(s));a.deepEqual(b.clearedLevels,s.clearedLevels);a.deepEqual(b.levelRecords,s.levelRecords);a.deepEqual(b.storySeen,s.storySeen);a.equal(b.shop.outfit,'knight');a.equal(b.tortieProfile.name,'Moss');a.ok(P.canEnter(1120,1120));a.ok(!P.canEnter(1121,1120));
 const old=T.clean({...s,level:800,unlocked:800,clearedLevels:[800]});a.equal(old.level,800);
});
test('each new habitat frees exactly ten friends in eight-level groups',()=>{
 for(let w=10;w<14;w++){const s=new Set();for(let i=0;i<80;i++){s.add(w*80+i+1);a.equal(R.count(s,w),Math.floor((i+1)/8));}a.equal(R.count(s,w-1),0);a.equal(R.next(s,w),null);}
});
