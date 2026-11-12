/* Only animate visible map scenes. Motion never intercepts portal gestures. */
(function(root){
 let observer=null;
 function mount(host){observer?.disconnect();observer=null;if(!host)return;
  const scenes=host.querySelectorAll('.living-vignette,.region-panorama');
  if(!('IntersectionObserver' in root)){scenes.forEach(e=>e.classList.add('map-motion-active'));return;}
  observer=new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('map-motion-active',e.isIntersecting)),{rootMargin:'60px'});
  scenes.forEach(e=>observer.observe(e));
 }
 document.addEventListener('visibilitychange',()=>document.documentElement.classList.toggle('map-motion-paused',document.hidden));
 root.SORTIE_MAP_MOTION={mount};
})(window);
