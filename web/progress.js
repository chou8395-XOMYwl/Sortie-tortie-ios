/* Original campaign progression and time-based awards. */
(function(root){
 const valid=n=>Number.isInteger(n)&&n>=1&&n<=1120;
 function targets(limit){const full=Math.max(1,Number(limit)||60);return {three:full/3,two:full*2/3,full};}
 function award(seconds,goals){return seconds<=goals.three?3:seconds<=goals.two?2:1;}
 function sanitize(raw){return Object.fromEntries(Object.entries(raw&&typeof raw==='object'?raw:{}).filter(([n,v])=>valid(+n)&&v&&Number.isInteger(v.stars)&&v.stars>=1&&v.stars<=3&&(v.bestSeconds===null||Number.isFinite(v.bestSeconds)&&v.bestSeconds>=0)).map(([n,v])=>[n,{stars:v.stars,bestSeconds:v.bestSeconds}]));}
 function record(records,n,seconds,goals,eligible=true){const old=records[n],stars=eligible?award(seconds,goals):1;records[n]={stars:Math.max(old?.stars||0,stars),bestSeconds:eligible?Math.min(old?.bestSeconds??Infinity,seconds):old?.bestSeconds??null};return stars;}
 function canEnter(n,unlocked){return valid(n)&&n<=unlocked;}
 function result(seconds,goals,bestSeconds,eligible=true){
  const stars=eligible?award(seconds,goals):1;
  const target=stars===1?goals.two:stars===2?goals.three:null;
  return {stars,bestSeconds:Number.isFinite(bestSeconds)?bestSeconds:null,nextStars:eligible&&target!==null?stars+1:null,secondsToSave:eligible&&target!==null?Math.max(1,Math.ceil(seconds-target)):null};
 }
 const api={targets,award,sanitize,record,canEnter,result};root.SHELF_PROGRESS=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
