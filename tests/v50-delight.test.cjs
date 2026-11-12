const test=require('node:test'),assert=require('node:assert/strict'),d=require('../web/delight.js');
test('24 distinct victory titles',()=>assert.equal(new Set(d.titles.flat()).size,24));
test('pet milestone boundaries',()=>{for(const n of [0,79,80,159,160,399,400,800]){const p=d.pets(n);assert.equal(p.cameo,n>=160);assert.equal(p.all,n>=400);assert.equal(p.remaining,Math.max(0,(n<80?80:n<160?160:400)-n));}});
