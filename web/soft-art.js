/* Lightweight original toy-like lighting for existing vectors. No raster assets. */
(function(root){
 let serial=0;
 const mix=(hex,target,amount)=>'#'+hex.match(/../g).map((c,i)=>Math.round(parseInt(c,16)*(1-amount)+target[i]*amount).toString(16).padStart(2,'0')).join('');
 function shade(svg){
  const prefix='soft'+(++serial)+'-',colors=new Map();
  const body=svg.replace(/fill="(#([a-f\d]{6}))"/gi,(m,color,hex)=>{
   const values=hex.match(/../g).map(c=>parseInt(c,16));
   if(Math.max(...values)<85||Math.min(...values)>245)return m;
   if(!colors.has(hex))colors.set(hex,prefix+colors.size);
   return `fill="url(#${colors.get(hex)})"`;
  });
  const defs=[...colors].map(([hex,id])=>`<linearGradient id="${id}" x1="15%" y1="0%" x2="80%" y2="100%"><stop offset="0" stop-color="${mix(hex,[255,255,255],.39)}"/><stop offset=".42" stop-color="#${hex}"/><stop offset="1" stop-color="${mix(hex,[44,34,85],.26)}"/></linearGradient>`).join('');
  return body.replace(/(<svg\b[^>]*>)/,`$1<defs>${defs}</defs>`);
 }
 root.SORTIE_SOFT_ART=shade;if(typeof module!=='undefined')module.exports=shade;
})(typeof window!=='undefined'?window:globalThis);
