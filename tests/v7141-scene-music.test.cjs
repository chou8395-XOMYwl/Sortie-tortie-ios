const test=require('node:test'),a=require('node:assert/strict');
const {sceneLevel,worldForLevel,MediaShelfAudio}=require('../web/whimsy-audio.js');
test('home, every habitat and level portals choose the visible scenery',()=>{
 a.equal(sceneLevel('home','#home',1041),1);
 for(let i=1;i<=14;i++){a.equal(worldForLevel(sceneLevel('map','#map/'+i,1)),i-1);a.equal(worldForLevel(sceneLevel('level','#level/'+(i*80),1)),i-1);}
 a.equal(sceneLevel('play','#play/900',900),900);a.equal(sceneLevel('map','#map',1,801),801);
});
test('moving from map to its level preserves track; new habitat switches track',()=>{
 const media={setAttribute(){},addEventListener(){},pause(){this.paused=true;},paused:true};const m=new MediaShelfAudio(media);
 m.setWorld(801);const source=media.src;a.match(source,/habitat-10.mp3/);m.setWorld(880);a.equal(media.src,source);m.setWorld(881);a.match(media.src,/habitat-11.mp3/);m.setWorld(1);a.match(media.src,/habitat-0.mp3/);
});
