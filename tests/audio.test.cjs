const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs');
const Audio=require('../src/audio.js');
class Media {
 constructor(){this.paused=true;this.listeners={};this.calls=0;this.behavior='ok';this.currentTime=0;}
 addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
 emit(type){for(const fn of this.listeners[type]||[])fn();}
 play(){
  this.calls++;
  if(this.behavior==='blocked')return Promise.reject(Object.assign(new Error('gesture required'),{name:'NotAllowedError'}));
  if(this.behavior==='pending')return new Promise(resolve=>{this.resolve=resolve;});
  this.paused=false;this.emit('playing');return Promise.resolve();
 }
 pause(){this.paused=true;this.emit('pause');}
 load(){}
}
test('saved music preference does not falsely claim playback before a gesture',async()=>{
 const m=new Media(),a=new Audio(m);await a.setPlaying(true);assert.equal(m.calls,0);assert.equal(a.playing,false);assert.equal(a.state,'ready');
});
test('play is called synchronously within the activation handler',async()=>{
 const m=new Media(),a=new Audio(m);const p=a.setPlaying(true,{gesture:true});assert.equal(m.calls,1);assert.equal(await p,true);assert.equal(a.playing,true);assert.equal(m.loop,true);
});
test('blocked playback stays retryable instead of showing music on',async()=>{
 const m=new Media(),a=new Audio(m);m.behavior='blocked';assert.equal(await a.setPlaying(true,{gesture:true}),false);assert.equal(a.state,'blocked');assert.equal(a.playing,false);
 await a.setPlaying(true);assert.equal(m.calls,1,'no repeated automatic blocked attempts');m.behavior='ok';assert.equal(await a.setPlaying(true,{gesture:true}),true);
});
test('repeated render/gesture while starting does not duplicate play requests',async()=>{
 const m=new Media(),a=new Audio(m);m.behavior='pending';const p=a.setPlaying(true,{gesture:true});const q=a.setPlaying(true,{gesture:true});assert.equal(p,q);assert.equal(m.calls,1);m.paused=false;m.emit('playing');m.resolve();await p;
});
test('pause during a pending start cannot resurrect music',async()=>{
 const m=new Media(),a=new Audio(m);m.behavior='pending';const p=a.setPlaying(true,{gesture:true});await a.setPlaying(false);m.paused=false;m.emit('playing');m.resolve();await p;assert.equal(m.paused,true);assert.equal(a.playing,false);assert.equal(a.state,'off');
});
test('pause and return resume the same loop position',async()=>{
 const m=new Media(),a=new Audio(m);await a.setPlaying(true,{gesture:true});m.currentTime=8;await a.setPlaying(false);assert.equal(m.paused,true);assert.equal(await a.setPlaying(true),true);assert.equal(m.currentTime,8);
});
test('external playback interruption makes the control show Play again',async()=>{
 const m=new Media(),a=new Audio(m);await a.setPlaying(true,{gesture:true});m.pause();assert.equal(a.playing,false);assert.equal(a.state,'ready');assert.equal(await a.setPlaying(true,{gesture:true}),true);
});
test('late failure from an old request does not override a newer start',async()=>{
 const m=new Media(),a=new Audio(m);let reject;
 m.play=()=>new Promise((_,r)=>{reject=r;});const old=a.setPlaying(true,{gesture:true});await a.setPlaying(false);
 m.play=()=>{m.paused=false;m.emit('playing');return Promise.resolve();};await a.setPlaying(true,{gesture:true});reject(new Error('old failure'));await old;assert.equal(a.playing,true);
});
test('effects resume interrupted Web Audio and do not gate music',async()=>{
 let calls=0;global.AudioContext=class{constructor(){this.state='interrupted';}resume(){calls++;this.state='running';return Promise.resolve();}};
 const m=new Media(),a=new Audio(m);assert.equal(await a.unlock(),true);assert.equal(calls,1);await a.setPlaying(true,{gesture:true});assert.equal(a.playing,true);delete global.AudioContext;
});
test('bundled music is a non-silent mono PCM waveform with headroom',()=>{
 const b=fs.readFileSync(require.resolve('../src/pantry-parade.wav'));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WAVE');assert.equal(b.readUInt16LE(22),1);assert.equal(b.readUInt32LE(24),22050);assert.equal(b.readUInt16LE(34),16);
 let squares=0,peak=0;for(let i=44;i<b.length;i+=2){const n=b.readInt16LE(i)/32768;peak=Math.max(peak,Math.abs(n));squares+=n*n;}
 const count=(b.length-44)/2,rms=Math.sqrt(squares/count);assert.ok(count/22050>18);assert.ok(rms>.04&&rms<.15);assert.ok(peak>.4&&peak<.6);
});
