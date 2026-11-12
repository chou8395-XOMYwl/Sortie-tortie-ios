/* Original short cinematic cues; cancellable and shared with the game's volume. */
(function(root){
 const melodies=[[72,79,84,88,91],[76,79,83,88,86],[60,63,67,75,84],[84,79,75,67,60],[72,76,79,84,91]];
 class StoryAudio{
  constructor(effects){this.effects=effects;this.nodes=[];this.key=null;this.epoch=0;}
  stop(){this.epoch++;this.key=null;for(const n of this.nodes){try{n.stop();n.disconnect();}catch{}}this.nodes=[];}
  async update(frame,enabled){
   if(!frame||frame.paused||!enabled){this.stop();return;}
   const key=frame.kind+':'+frame.index;if(this.key===key)return;
   this.stop();this.key=key;const epoch=this.epoch;
   const ok=await this.effects.unlock();if(epoch!==this.epoch)return;if(!ok){this.key=null;return;}
   const c=this.effects.context;if(!c||c.state!=='running'){this.key=null;return;}
   const notes=melodies[frame.index%melodies.length],t=c.currentTime+.03;
   const tone=(note,at,duration,volume,slide=0)=>{const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(440*2**((note-69)/12),at);if(slide)o.frequency.exponentialRampToValueAtTime(440*2**((note+slide-69)/12),at+duration);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(volume,at+.03);g.gain.exponentialRampToValueAtTime(.0001,at+duration);o.connect(g);g.connect(this.effects.master);o.onended=()=>{o.disconnect();g.disconnect();};o.start(at);o.stop(at+duration+.02);this.nodes.push(o);};
   notes.forEach((n,i)=>tone(n,t+i*.19,.65,.035));
   // Book sparkles, friendly answers, a winding spell, sweeping ribbons, hopeful finale.
   if(frame.index===2||frame.index===3)tone(frame.index===2?48:88,t+.7,1.3,.025,frame.index===2?24:-22);
   else notes.slice().reverse().forEach((n,i)=>tone(n+12,t+2.4+i*.22,.45,.018));
   tone(notes[0]-12,t+4,1.4,.018);tone(notes[2]-12,t+4,1.4,.015);
  }
 }
 root.SORTIE_STORY_AUDIO=StoryAudio;if(typeof module!=='undefined')module.exports={StoryAudio,melodies};
})(typeof window==='undefined'?globalThis:window);
