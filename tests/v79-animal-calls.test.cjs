const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const calls=require('../web/animal-calls.js'),{casts}=require('../web/rescue-art.js');
test('all 100 residents have mapped, distinct, finite, bounded calls',()=>{
 const hashes=new Set();let count=0;
 for(const animal of casts.flat()){
  assert.ok(calls.kindFor[animal.type],animal.type);const s=calls.synthesize(animal);
  assert.ok(s.duration>0&&s.duration<1.5);assert.ok(s.data.some(v=>Math.abs(v)>.01));assert.ok(s.data.every(v=>Number.isFinite(v)&&Math.abs(v)<=.32));
  hashes.add(crypto.createHash('sha256').update(Buffer.from(s.data.buffer)).digest('hex'));count++;
 }
 assert.equal(count,100);assert.equal(hashes.size,100);
});
test('recognizable animal categories include cow, duck, horse, pig and owl',()=>{
 for(const [type,kind] of Object.entries({cow:'moo',duck:'quack',horse:'neigh',pig:'oink',owl:'hoot',frog:'croak'}))assert.equal(calls.describe({type}).kind,kind);
});
test('play respects mute, suspension, caps cascades and reuses buffers',()=>{
 let buffers=0;const audio={volume:.5,master:{},effectTypes:[],context:{state:'running',currentTime:0,createBuffer(c,n){buffers++;return {getChannelData(){return new Float32Array(n)}}},createBufferSource(){return {connect(){},disconnect(){},start(){},stop(){this.onended?.()}}},createGain(){return {gain:{},connect(){},disconnect(){}}}}};
 const animal=casts[0][0];for(let i=0;i<10;i++)assert.ok(calls.play(audio,animal));
 assert.equal(buffers,1);assert.equal(audio._animalVoices.size,3);assert.equal(audio.effectTypes[0],'animal:'+animal.id);
 audio.volume=0;assert.equal(calls.play(audio,animal),false);audio.volume=.5;audio.context.state='suspended';assert.equal(calls.play(audio,animal),false);
});
