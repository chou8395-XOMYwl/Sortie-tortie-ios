/* Four additional 80-level journeys. Original 1–800 entries remain unchanged.
   New boards permute all slot positions; their constructive routes transform with them. */
(function(root){
 function extend(levels,palettes,deadlines){
  const titles=['Savannah Trails','Purrlight Puzzles','Willow Walkies','Starlore Spells'];
  for(let n=801;n<=1120;n++){
   if(levels[n])continue;
   const source=481+((n-801)*73%320),entry=levels[source],original=palettes[source];
   const shifts=entry.board.map((_,i)=>(n+i*7)%3);
   const rotate=(row,i)=>{if(row.length!==3)return [...row];const out=[];row.forEach((v,c)=>out[(c+shifts[i])%3]=v);return out;};
   const slot=([i,c])=>[i,entry.board[i].front.length===3?(c+shifts[i])%3:c];
   levels[n]={...entry,board:entry.board.map((s,i)=>({...s,front:rotate(s.front,i),hidden:s.hidden.map(row=>rotate(row,i))})),solution:entry.solution.map(m=>({from:slot(m.from),to:slot(m.to)})),meta:{...entry.meta,difficulty:titles[Math.floor((n-801)/80)],expansionSource:source}};
   palettes[n]={colors:original.colors.map(c=>(c+n)%10),solution:original.solution.map(m=>({from:slot(m.from),to:slot(m.to)}))};
   deadlines[n-1]=deadlines[source-1];
  }
  return levels;
 }
 if(typeof module!=='undefined'&&module.exports)module.exports=extend;
 else extend(root.SHELF_LEVELS,root.SORTIE_RESCUE_PALETTES,root.SORTIE_RESCUE_DEADLINES);
})(typeof window==='undefined'?globalThis:window);
