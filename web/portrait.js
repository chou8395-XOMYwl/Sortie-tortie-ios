/* Browsers that enforce manifest/screen locks use portrait. iPhone Safari gets
   a blocking rotate-back screen; the game clock and belts pause underneath. */
(function(){
 const notice=document.createElement('section');notice.id='portraitNotice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');notice.innerHTML='<div class="turn-phone" aria-hidden="true">↻ ▯</div><h2>Tortie likes to stand tall!</h2><p>Turn your phone upright to keep playing.</p><p>Your game is paused while you turn.</p>';document.body.append(notice);
 function update(){const phone=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0;const blocked=phone&&innerWidth>innerHeight&&innerHeight<=600;const changed=window.SORTIE_PORTRAIT_BLOCKED!==blocked;window.SORTIE_PORTRAIT_BLOCKED=blocked;document.body.classList.toggle('portrait-required',blocked);notice.setAttribute('aria-hidden',String(!blocked));if(changed)dispatchEvent(new Event('sortieorientation'));}
 function lock(){try{screen.orientation?.lock?.('portrait').catch(()=>{});}catch{}}
 addEventListener('resize',update);screen.orientation?.addEventListener('change',update);addEventListener('orientationchange',update);document.addEventListener('pointerdown',lock,{once:true});update();
})();
