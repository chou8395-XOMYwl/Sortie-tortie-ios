const test=require('node:test'),assert=require('node:assert/strict');
const maps=require('../web/map-art.js'),life=require('../web/map-life.js');
test('each region has three residents, ten landmarks, and 30 varied scenes',()=>{
 for(const r of maps.regions){
  assert.equal(new Set(life.residents[r.kind]).size,3);
  assert.equal(new Set(life.places[r.kind]).size,10);
  const scenes=Array.from({length:30},(_,i)=>life.vignette(r,i));
  assert.equal(new Set(scenes).size,30);
  for(const scene of scenes){assert.ok(!scene.includes('undefined'));assert.match(scene,/data-place=/);}
  assert.equal((maps.trail(r).match(/data-vignette=/g)||[]).length,40);
 }
});
