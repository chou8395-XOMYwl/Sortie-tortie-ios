/* Sortie-Tortie Expedition v4.1: 620 certified puzzles with varied foundations
   and reversible prelude scrambles. Original levels 1–180 are preserved. */
(function(root){
 'use strict';
 function extend(levels){
  if(levels[800])return levels;
  const names=['Freight Yard','Fog Market','Lock & Key','Switchback Junction','Golden Depot','Night Shift','Crossroads','Overdrive','Clockwork','Grand Finale'];
  function random(seed){let x=seed>>>0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
  function shuffle(array,rng){for(let i=array.length-1;i>0;i--){let j=Math.floor(rng()*(i+1));[array[j],array[i]]=[array[i],array[j]];}return array;}
  const layouts=['horizontal','center','vertical','mixed','double','none','split','horizontal','mixed','center','vertical','double','none','mixed','split','horizontal'];
  const motions=['steady','surge','steady','switchback','stopgo','steady','matchflip','surge','stopgo','switchback'];
  const palettes=['strawberry','lemon','milk','donut','apple','grapes','pretzel','honey','avocado','cookie','cherries','cake'];
  for(let n=181;n<=800;n++){
   const pos=n-181,world=Math.floor(pos/62),local=pos%62,rng=random((Math.imul(n,0x9e3779b1)^0x7b3f51d7)>>>0);
   // Broaden strategic source structures with progression: early expedition stages
   // use familiar remix shelves, later worlds mix earlier multi-layer campaigns.
   const bases=[[121,160],[121,180],[91,180],[61,180],[37,180],
                [121,180],[37,180],[61,180],[37,180],[91,180]];
   const [min,max]=bases[world];
   const source=min+((local*17+world*23+Math.floor(local/7)*11)%(max-min+1));
   const original=levels[source];if(!original)throw Error('Missing source puzzle '+source);
   const board=original.board,normal=board.filter(s=>s.front.length===3).length,pockets=board.length-normal;
   // Preserve normal slots before pockets, so every conveyor arrangement remains usable.
   const ordered=[...shuffle(Array.from({length:normal},(_,i)=>i),rng),...shuffle(Array.from({length:pockets},(_,i)=>normal+i),rng)];
   const shelfMap=new Map(ordered.map((old,index)=>[old,index]));
   const columnMap=board.map(s=>s.front.length===1?[0]:shuffle([0,1,2],rng));
   const goods=shuffle([...palettes],rng),itemMap=Object.fromEntries(palettes.map((id,i)=>[id,goods[i]]));
   function rework(row,old){const p=columnMap[old],mapped=Array(row.length).fill(null);row.forEach((id,i)=>mapped[p[i]]=id?itemMap[id]:null);return mapped;}
   const transformed=ordered.map(old=>({front:rework(board[old].front,old),hidden:board[old].hidden.map(row=>rework(row,old)),unlockAt:0}));
   const certificate=original.solution.map(({from,to})=>({from:[shelfMap.get(from[0]),columnMap[from[0]][from[1]]],to:[shelfMap.get(to[0]),columnMap[to[0]][to[1]]]}));
   // Strategically distinct starting boards. Swap products among occupied normal
   // shelves, preventing any automatic triple completion. Every swap is undone
   // in reverse before the source's proven path, yielding a *new* witnessed
   // board rather than a purely cosmetic shelf/colour permutation.
   const prelude=[];
   const occupied=()=>transformed.flatMap((r,i)=>r.front.length===3&&r.front.every(Boolean)?
       r.front.map((v,c)=>v?[i,c]:null).filter(Boolean):[]);
   const opportunities=occupied();
   const scrambles=Math.min(17,2+world+Math.floor(local/15));
   for(let k=0;k<scrambles;k++){
    let placed=false;
    for(let tries=0;tries<80&&!placed;tries++){
     const a=opportunities[Math.floor(rng()*opportunities.length)];
     const b=opportunities[Math.floor(rng()*opportunities.length)];
     if(!a||!b||a[0]===b[0])continue;
     const ra=transformed[a[0]].front,rb=transformed[b[0]].front;
     if(!ra[a[1]]||!rb[b[1]]||ra[a[1]]===rb[b[1]])continue;
     [ra[a[1]],rb[b[1]]]=[rb[b[1]],ra[a[1]]];
     const tripled=[ra,rb].some(row=>row[0]&&row.every(x=>x===row[0]));
     if(tripled){[ra[a[1]],rb[b[1]]]=[rb[b[1]],ra[a[1]]];continue;}
     prelude.push({from:a,to:b});placed=true;
    }
   }
   // The inverse swaps re-establish the exact transformed source board.
   certificate.unshift(...prelude.reverse());
   // Look at the recorded solution to place constraints that cannot make it insoluble.
   const counts=Array.from({length:transformed.length},()=>({source:0,dest:0,first:Infinity}));
   let matches=0;const events=[];const matching=transformed.map(s=>({front:[...s.front],hidden:s.hidden.map(x=>[...x])}));
   for(const move of certificate){
    for(const [slot,type] of [[move.from,'source'],[move.to,'dest']]){const stat=counts[slot[0]];stat[type]++;stat.first=Math.min(stat.first,matches);}
    const a=matching[move.from[0]].front,b=matching[move.to[0]].front;
    counts[move.to[0]].received??=new Set();counts[move.to[0]].received.add(a[move.from[1]]);
    if(b[move.to[1]])counts[move.to[0]].swapDrops=(counts[move.to[0]].swapDrops||0)+1;
    [a[move.from[1]],b[move.to[1]]]=[b[move.to[1]],a[move.from[1]]];
    for(let t=0;t<40;t++){
     let changed=false;
     for(const shelf of matching){
      if(shelf.front.length===3&&shelf.front[0]&&shelf.front.every(x=>x===shelf.front[0])){events.push({shelf:matching.indexOf(shelf),id:shelf.front[0],match:matches});shelf.front=[null,null,null];matches++;changed=true;}
      while(shelf.front.every(x=>!x)&&shelf.hidden.length){shelf.front=shelf.hidden.shift();changed=true;}
     }
     if(!changed)break;
    }
   }
   const phase=local%16,layout=layouts[(phase+world*3)%layouts.length],motion=motions[(local+world)%motions.length];
   const rules={theme:names[world],motion,layout};
   if(world>=1||local>=22){
    const candidates=shuffle(counts.map((c,i)=>({i,first:c.first})).filter(c=>Number.isFinite(c.first)&&c.first>=1),rng);
    const cap=Math.min(1+Math.floor(world/3),3);
    for(const c of candidates.slice(0,cap))transformed[c.i].unlockAt=Math.min(c.first,1+Math.floor(world/3));
    rules.gates=transformed.map((s,i)=>s.unlockAt?i:-1).filter(i=>i>=0);
   }
   if(world>=1){
    const choices=shuffle(Array.from({length:normal},(_,i)=>i),rng);
    rules.fogShelves=choices.slice(0,Math.min(1+Math.floor(world/3),4));
   }
   if(world>=2){
    const candidates=shuffle(counts.map((c,i)=>({i,...c})).filter(c=>c.source>0&&c.dest===0),rng);
    rules.outboundOnly=candidates.slice(0,Math.min(1+Math.floor(world/4),2)).map(x=>x.i);
   }
   if(world>=3){
    const choices=shuffle(counts.map((c,i)=>({i,...c})).filter(c=>c.dest>0&&transformed[c.i].front.length===3),rng);
    rules.bonusShelves=choices.slice(0,Math.min(1+Math.floor(world/4),3)).map(x=>x.i);
   }
   if(world>=5&&local%5===0)rules.fogShelves=[]; // Breather levels interwoven with intense stages.
   if(world>=4&&local%7===0)rules.gates=[]; // Gating stays varied, not repetitive.
   if(!rules.gates?.length)transformed.forEach(r=>r.unlockAt=0);
   // Certificate-safe hard mechanics. Their eligibility follows the entire
   // witnessed winning path, including each item's actual destination.
   const available=shuffle(counts.map((c,i)=>({i,...c})),rng);
   if(world>=2&&local%3===0){
    const eligible=available.filter(c=>!c.source&&c.dest>0&&!rules.outboundOnly?.includes(c.i));
    if(eligible.length)rules.inboundOnly=[eligible[0].i];
   }
   if(world>=3&&local%2===0){
    const eligible=available.filter(c=>c.dest>0&&!c.swapDrops&&!rules.outboundOnly?.includes(c.i));
    if(eligible.length)rules.fragileShelves=[eligible[0].i];
   }
   if(world>=4&&local%2===1){
    const eligible=available.filter(c=>c.dest>0&&c.received?.size===1&&!rules.outboundOnly?.includes(c.i));
    if(eligible.length)rules.filterShelves={[eligible[0].i]:[...eligible[0].received][0]};
   }
   // Optional shipping contracts change where players aim to complete sets.
   // Missing an order never traps the player: the standard clear still wins.
   // A witnessed solution completes every named order and the efficiency goal.
   const finale=local===61, milestone=local===30, target=finale?3:milestone?2:world>=4?2:1;
   const seenOrder=new Set(),availableOrders=shuffle(events.filter(e=>e.id),rng).filter(e=>{
    const key=e.shelf+':'+e.id;if(seenOrder.has(key))return false;seenOrder.add(key);return true;
   });
   const orders=availableOrders.slice(0,target).map(e=>({shelf:e.shelf,id:e.id}));
   // A modest efficiency margin. Not required for unlocking the next level.
   const moveGoal=Math.ceil(certificate.length*(finale?1.15:milestone?1.2:1.35))+2;
   rules.contract={title:finale?`${names[world]} · Grand Dispatch`:milestone?`${names[world]} · Checkpoint`:
    world>=4?'Priority Dispatch':'Special Order',orders,moveGoal,finale,milestone};

   const lanes=layout==='none'?0:['mixed','split','double'].includes(layout)?2:1;
   const meta={world,source,normal,pockets,layout,motion,lanes,rules,scrambles:prelude.length,
    speed:Math.min(52,20+world*2.0+local*.13),reverse:motion==='switchback',
    difficulty:names[world]};
   levels[n]={board:transformed,solution:certificate,total:original.total,meta};
  }
  return levels;
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=extend;
 else if(root.SHELF_LEVELS)extend(root.SHELF_LEVELS);
})(typeof window!=='undefined'?window:globalThis);
