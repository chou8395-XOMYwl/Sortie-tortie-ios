/* Regression tests for the real UI gesture handlers with a minimal DOM/event model.
   In particular, model touch's implicit capture before the explicit board capture.
   https://www.w3.org/TR/pointerevents/#process-pending-pointer-capture */
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const app=fs.readFileSync(require.resolve('../src/app.js'),'utf8');
const start=app.indexOf(' // Keep the original grab point');
const end=app.indexOf(' // Conveyor shelves',start);
assert.ok(start>=0&&end>start,'gesture section is present');
function fixture({blocked=false,reduced=false}={}){
 const ghosts=[],animations=[],moves=[],messages=[],events={board:{},document:{},window:{}};
 let currentCapture=null,pendingCapture=null,hit=null;
 function classes(){const s=new Set();return{add:(...a)=>a.forEach(x=>s.add(x)),remove:(...a)=>a.forEach(x=>s.delete(x)),contains:x=>s.has(x)};}
 function listen(kind){return(type,fn)=>{(events[kind][type]??=[]).push(fn);};}
 const rect=x=>({left:x,top:0,width:50,height:60});
 function product(s,x,item){return{dataset:{s:String(s),c:'0'},disabled:false,classList:classes(),closest(){return this;},getBoundingClientRect:()=>rect(x),querySelector:()=>item?{getBoundingClientRect:()=>rect(x)}:null};}
 const source=product(0,0,true),destination=product(1,100,false);hit=destination;
 const board={addEventListener:listen('board'),setPointerCapture(){pendingCapture=board;},hasPointerCapture(){return pendingCapture===board;},releasePointerCapture(){if(pendingCapture===board)pendingCapture=null;},querySelectorAll(){return[source,destination].filter(e=>e.classList.contains('drag-over')||e.classList.contains('drop-blocked'));}};
 const document={addEventListener:listen('document'),elementFromPoint:()=>hit,body:{append:g=>ghosts.push(g)},createElement(){const g={classList:classes(),style:{},setAttribute(){},remove(){const i=ghosts.indexOf(g);if(i>=0)ghosts.splice(i,1);},animate(frames,options){let resolve,reject;const finished=new Promise((a,b)=>{resolve=a;reject=b;});const a={frames,options,finished,resolve,cancel:()=>reject(new Error('cancelled'))};animations.push(a);return a;}};return g;}};
 const context=vm.createContext({document,board,window:{addEventListener:listen('window'),matchMedia:()=>({matches:reduced}),SHELF_ART:()=>'<svg></svg>'},game:{status:'playing',visible:(s)=>s===0?'apple':null,moveError:()=>blocked?'Complete more matches to open this shelf':null},takeMove:(...m)=>moves.push(m),toast:s=>messages.push(s),Date,Math});
 vm.runInContext('let pointerStart=null,suppressClickUntil=0;'+app.slice(start,end)+'\nthis.state=()=>({pointerStart,settlingDrag,suppressClickUntil});this.abort=cancelDrag;',context);
 function dispatch(kind,type,e){for(const fn of events[kind][type]||[])fn(e);}
 function capture(){
  if(currentCapture!==pendingCapture){const old=currentCapture;currentCapture=pendingCapture;if(old)dispatch('board','lostpointercapture',{pointerId:1,target:old});}
 }
 function event(type,{touch=false,x=25,y=30}={}){
  if(type==='pointerdown'&&touch)pendingCapture=source;
  capture();const e={pointerId:1,pointerType:touch?'touch':'mouse',isPrimary:true,button:0,target:source,clientX:x,clientY:y,preventDefault(){}};
  dispatch(type==='pointerdown'?'board':'document',type,e);
  if(type==='pointerup'||type==='pointercancel'){pendingCapture=null;capture();}
 }
 async function finish(){for(const a of animations)a.resolve();await Promise.resolve();await Promise.resolve();}
 return{source,destination,ghosts,animations,moves,messages,state:context.state,event,finish,abort:context.abort,setHit:t=>{hit=t;},loseCapture(){pendingCapture=null;capture();}};
}
function drag(h,touch){h.event('pointerdown',{touch});h.event('pointermove',{touch,x:45});h.event('pointermove',{touch,x:125});}
test('touch implicit-capture handoff must not cancel a drag',async()=>{
 const h=fixture();drag(h,true);
 assert.ok(h.state().pointerStart?.active,'drag remains active after the source lost implicit capture');
 assert.equal(h.animations.length,0,'no return animation before the finger lifts');
 h.event('pointerup',{touch:true,x:125});await h.finish();
 assert.equal(h.moves.length,1);assert.deepEqual(h.moves[0],[0,0,1,0]);assert.equal(h.ghosts.length,0);assert.equal(h.state().settlingDrag,null);
});
test('mouse drag commits exactly once after its landing animation',async()=>{
 const h=fixture();drag(h,false);h.event('pointerup',{x:125});assert.equal(h.moves.length,0);await h.finish();assert.equal(h.moves.length,1);assert.equal(h.ghosts.length,0);
});
test('blocked touch drop returns home without a move',async()=>{
 const h=fixture({blocked:true});drag(h,true);h.event('pointerup',{touch:true,x:125});await h.finish();assert.equal(h.moves.length,0);assert.equal(h.ghosts.length,0);assert.equal(h.messages[0],'Complete more matches to open this shelf');assert.equal(h.animations[0].options.duration,280);
});
test('actual board capture loss cancels instead of committing',async()=>{
 const h=fixture();drag(h,true);h.loseCapture();await h.finish();assert.equal(h.moves.length,0);assert.equal(h.ghosts.length,0);assert.equal(h.state().pointerStart,null);
});
test('pointercancel cleans up, and the next touch drag works',async()=>{
 const h=fixture();drag(h,true);h.event('pointercancel',{touch:true});await h.finish();assert.equal(h.moves.length,0);assert.equal(h.ghosts.length,0);drag(h,true);h.event('pointerup',{touch:true,x:125});await h.finish();assert.equal(h.moves.length,1);
});
test('a tap leaves click handling unsuppressed',async()=>{
 const h=fixture();h.event('pointerdown',{touch:true});h.event('pointerup',{touch:true});await h.finish();assert.equal(h.ghosts.length,0);assert.equal(h.moves.length,0);assert.equal(h.state().suppressClickUntil,0);
});
test('reduced motion and outside-board returns do not strand a ghost',async()=>{
 const h=fixture({reduced:true});drag(h,true);h.setHit(null);h.event('pointerup',{touch:true,x:200});await h.finish();assert.equal(h.moves.length,0);assert.equal(h.animations[0].options.duration,0);assert.equal(h.ghosts.length,0);
});
test('rerender cancellation cannot commit a stale animated move',async()=>{
 const h=fixture();drag(h,false);h.event('pointerup',{x:125});h.abort();await h.finish();assert.equal(h.moves.length,0);assert.equal(h.ghosts.length,0);assert.equal(h.state().settlingDrag,null);
});
