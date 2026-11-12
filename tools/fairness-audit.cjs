/* Constructive-route audit, not a prediction of human play times. */
const {ShelfEngine}=require('../web/engine.js'),fs=require('node:fs');
const rows=[];
for(let n=1;n<=800;n++){
 const g=new ShelfEngine(n),moves=g.certifiedSolution.length;
 const empty=g.board.filter(s=>s.front.length===3&&!s.front.some(Boolean)).length;
 const lanes=g.config.conveyor?.lanes||0;let beltMoves=0;
 const ids=lanes===2?[2,3,4,7,8,9]:lanes?[2,3,4]:[];
 for(const m of g.certifiedSolution){if(ids.includes(m.from[0])||ids.includes(m.to[0]))beltMoves++;g.tick(1);const r=g.move(...m.from,...m.to);if(!r.ok)throw Error(`Level ${n}: ${r.reason}`);}
 if(g.status!=='won')throw Error(`Level ${n}: ${g.status}`);
 const toll=g.spentSeconds-moves;
 rows.push({level:n,moves,emptyShelves:empty,beltMoves,bridgeSeconds:toll,limit:g.timeLimit,three:g.timeLimit/3,secondsPerMoveForThree:+((g.timeLimit/3-toll)/moves).toFixed(3),oneSecondRoute:g.spentSeconds});
}
const report={scope:'800 default campaign seeds. Constructive routes at 1 second per move including bridge tolls. Conveyor travel is UI-only: belt move counts flag exposure, not measured waiting. Star feasibility is not human playtesting.',levels:rows.length,won:rows.length,emptyStarts:rows.filter(x=>x.emptyShelves).length,nonPositiveThreeStarBudget:rows.filter(x=>x.secondsPerMoveForThree<=0).length,threeStarSecondsPerMove:{min:Math.min(...rows.map(x=>x.secondsPerMoveForThree)),max:Math.max(...rows.map(x=>x.secondsPerMoveForThree))},rows};
if(report.emptyStarts||report.nonPositiveThreeStarBudget)throw Error('Fairness invariant failed');
fs.writeFileSync('reports/fairness-6.3.0.json',JSON.stringify(report,null,2));console.log(JSON.stringify({...report,rows:undefined}));
