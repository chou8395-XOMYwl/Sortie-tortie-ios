/* Original music is bundled as PCM audio; Web Audio is only used for effects.
   Start media.play() synchronously inside a click/touchend/keydown handler. */
(function(root){
 'use strict';
 class ShelfAudio {
  constructor(media){
   this.media=media;this.context=null;this.requested=false;this.hasPlayed=false;
   this.state='ready';this.pending=null;this.request=0;this.onChange=()=>{};
   media.loop=true;
   media.addEventListener('playing',()=>{
    if(!this.requested){media.pause();return;}
    this.hasPlayed=true;this.state='playing';this.onChange();
   });
   media.addEventListener('pause',()=>{this.state=this.requested?'ready':'off';this.onChange();});
   media.addEventListener('waiting',()=>{if(this.requested){this.state='starting';this.onChange();}});
   media.addEventListener('error',()=>{this.state='error';this.onChange();});
  }
  get playing(){return this.state==='playing'&&!this.media.paused;}
  setPlaying(on,{gesture=false}={}){
   this.requested=on;
   if(!on){
    this.request++;this.pending=null;this.media.pause();this.state='off';this.onChange();return Promise.resolve(false);
   }
   if(this.playing)return Promise.resolve(true);
   if(this.pending)return this.pending;
   // A saved preference is not permission to autoplay. Retry blocked playback
   // only on another gesture, and keep the Play button available.
   if(!gesture&&(!this.hasPlayed||['blocked','error'].includes(this.state))){this.onChange();return Promise.resolve(false);}
   const request=++this.request;
   if(this.state==='error')this.media.load();
   this.state='starting';this.onChange();
   let started;
   try{started=this.media.play();}catch(error){started=Promise.reject(error);}
   this.pending=Promise.resolve(started).then(()=>{
    if(request!==this.request)return false;
    if(!this.requested||this.media.paused){this.state='ready';this.onChange();return false;}
    this.hasPlayed=true;this.state='playing';this.onChange();return true;
   },error=>{
    if(request===this.request){this.state=error?.name==='NotAllowedError'?'blocked':'error';this.onChange();}
    return false;
   }).finally(()=>{if(request===this.request)this.pending=null;});
   return this.pending;
  }
  async unlock(){
   try{
    if(!this.context||this.context.state==='closed'){
     const Audio=root.AudioContext||root.webkitAudioContext;if(!Audio)return false;
     this.context=new Audio();
    }
    // Safari can report interrupted as well as suspended after an app switch.
    if(this.context.state!=='running')await this.context.resume();
    return this.context.state==='running';
   }catch{return false;}
  }
  chime(){
   const c=this.context;if(c?.state!=='running')return;
   [523,659,784].forEach((hz,i)=>{
    const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.07;
    o.frequency.setValueAtTime(hz,t);g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.24);
    o.connect(g);g.connect(c.destination);o.onended=()=>{o.disconnect();g.disconnect();};o.start(t);o.stop(t+.26);
   });
  }
 }
 root.ShelfAudio=ShelfAudio;
 if(typeof module!=='undefined'&&module.exports)module.exports=ShelfAudio;
})(typeof window!=='undefined'?window:globalThis);
