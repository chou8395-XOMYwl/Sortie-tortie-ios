const test=require('node:test'),assert=require('node:assert/strict');
const art=require('../web/rescue-art.js'),life=require('../web/map-life.js'),atlas=require('../web/map-art.js'),calls=require('../web/animal-calls.js');
test('all 100 progress identities and both character states remain valid',()=>{
 art.casts.forEach((cast,w)=>{assert.equal(cast.length,10);assert.equal(new Set(cast.map(a=>a.color)).size,10);cast.forEach((a,i)=>{assert.equal(a.id,`animal-${w}-${i}`);assert.ok(calls.kindFor[a.type]);for(const freed of [false,true])assert.doesNotMatch(art.svg(w,i,freed),/NaN|undefined/);});});
});
test('snow replacement preserves unlock slot and changes both silhouette and voice',()=>{
 const a=art.casts[6][1];assert.equal(a.id,'animal-6-1');assert.equal(a.type,'narwhal');assert.equal(calls.describe(a).kind,'whistle');assert.match(art.svg(6,1,false),/data-species="narwhal"/);
});
test('each habitat uses its ten actual residents throughout the trail',()=>{
 atlas.regions.forEach((r,w)=>{for(let i=0;i<10;i++){const scene=life.vignette(r,i,.5);assert.match(scene,new RegExp(`data-resident="animal-${w}-${i}"`));assert.match(scene,new RegExp(`data-species="${art.casts[w][i].type}"`));}assert.match(atlas.scene(r,.5),/habitat-details/);});
});
