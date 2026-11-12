/* Original vector mascot, shared by victory celebrations and the portal trail. */
(function(root){
 'use strict';
 const palettes={clover:['#719e73','#a7c58b'],berry:['#b775a7','#edb5d6'],lagoon:['#579da6','#9ad9dc'],sunshine:['#cf9a46','#f4d384']};
 Object.assign(palettes,{lavender:['#8e7bb9','#d1bced'],coral:['#d87f73','#ffc1aa'],ocean:['#477da9','#8fc9f0'],cocoa:['#906c55','#d9b897'],midnight:['#465475','#8c9bc1'],rose:['#c06186','#ffb8ce'],lime:['#8ea849','#d6e98a'],pearl:['#b6a7bf','#f2e4f7']});
 const skins={mint:'#c3e5a3',peach:'#f4cfaa',sky:'#b7def3'};
 Object.assign(skins,{lilac:'#d9c1ef',butter:'#f6e4a2',rose:'#f4c0cf',aqua:'#a8e4d6',cocoa:'#c99e7e'});
 const options={shell:Object.keys(palettes),skin:Object.keys(skins),accessory:['flower','bow','crown','none','sunhat','partyhat','beanie','mushroom','sprout','chef','wizard','butterfly','tiara'],pattern:['classic','stars','hearts','dots','stripes','flower','moon','rainbow','diamond','spiral'],eyewear:['none','round','sunglasses','heart','monocle','sleepy'],headwear:['none','sunhat','partyhat','beanie','mushroom','chef','wizard','tiara','headphones','curls','swoop','pigtails','mohawk','bun']};
 let profile={name:'Tortie',shell:'clover',skin:'mint',accessory:'flower',pattern:'classic'};
 const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function normalize(p={}){return {name:typeof p.name==='string'?p.name.replace(/[\u0000-\u001f]/g,'').trim().slice(0,24)||'Tortie':'Tortie',shell:Object.prototype.hasOwnProperty.call(palettes,p.shell)?p.shell:'clover',skin:Object.prototype.hasOwnProperty.call(skins,p.skin)?p.skin:'mint',accessory:options.accessory.includes(p.accessory)?p.accessory:p.accessory==='headphones'?'none':'flower',pattern:options.pattern.includes(p.pattern)?p.pattern:'classic',eyewear:options.eyewear.includes(p.eyewear)?p.eyewear:'none',headwear:options.headwear.includes(p.headwear)?p.headwear:p.accessory==='headphones'?'headphones':'none'};}
 function setProfile(p){profile=normalize(p);return {...profile};}
 function getProfile(){return {...profile};}
 function decorate(raw,p){
  p=normalize(p);const colors=palettes[p.shell];let out=raw.replaceAll('#719e73',colors[0]).replaceAll('#a7c58b',colors[1]);
  for(const color of ['#c3e5a3','#b7d996','#b9dc98'])out=out.replaceAll(color,skins[p.skin]);
  if(p.accessory!=='flower')out=out.replace('class="tortie-flower"','class="tortie-flower" style="display:none"');
  let extra=p.accessory==='bow'?'<path d="M91 54Q63 29 67 54q-2 23 24 7 29 17 27-7 4-25-27 0Z" fill="#ef95b4" stroke="#9b5672" stroke-width="3"/><circle cx="92" cy="57" r="6" fill="#ffe3e9"/>':p.accessory==='crown'?'<path d="m66 55-4-25 17 11 13-23 12 23 18-11-5 25Z" fill="#ffe082" stroke="#b58535" stroke-width="3"/>':'';
  const hats={
   sunhat:'<ellipse cx="91" cy="52" rx="36" ry="8" fill="#f5d58a"/><path d="M69 49q0-29 22-29t22 29Z" fill="#ffe9ad"/><path d="M70 43h42" stroke="#e9a0aa" stroke-width="7"/>',
   partyhat:'<path d="m69 53 23-43 23 43Z" fill="#d1b3ed"/><path d="m80 33 24 9m-29 2 32 9" stroke="#fff0b5" stroke-width="5"/><circle cx="92" cy="10" r="7" fill="#ffb4c6"/>',
   beanie:'<path d="M64 49q0-32 28-32t28 32" fill="#8fcbd0"/><rect x="62" y="42" width="60" height="13" rx="6" fill="#c5eef0"/><circle cx="92" cy="14" r="9" fill="#f7c7d7"/>',
   mushroom:'<path d="M83 51V34h18v17" fill="#fff1cf"/><path d="M56 35Q91-14 127 35Z" fill="#eb858d"/><g fill="#fff5dc" stroke="none"><circle cx="77" cy="25" r="6"/><circle cx="104" cy="24" r="7"/><circle cx="93" cy="12" r="4"/></g>',
   sprout:'<path d="M92 54V28" fill="none"/><path d="M92 36Q60 39 69 15q24 0 23 21M93 29q-1-24 23-23 7 24-23 23" fill="#a2cf79"/>',
   chef:'<path d="M72 52V34q-21-10-8-24 10-9 22 0 13-20 26-1 23-3 21 16-2 12-20 12v15Z" fill="#fffbed"/>',
   wizard:'<path d="m68 51 19-47 26 47Z" fill="#8f83c2"/><ellipse cx="91" cy="52" rx="34" ry="7" fill="#b6a2dd"/><path d="m91 22 3 7 7 1-6 5 2 7-6-4-6 4 2-7-6-5 7-1Z" fill="#ffeab1" stroke="none"/>',
   headphones:'<path d="M135 92q-3-48 37-41 27 5 26 40" fill="none" stroke="#c59cda" stroke-width="9"/><rect x="127" y="79" width="14" height="25" rx="7" fill="#e7bce5"/><rect x="193" y="79" width="14" height="25" rx="7" fill="#e7bce5"/>',
   butterfly:'<path d="M92 44Q54 7 65 44q-8 23 27 8 33 15 27-8 11-37-27 0" fill="#b7d8f0"/><path d="M92 38v20m0-20-7-8m7 8 7-8" stroke="#8b6ba6"/>',
   tiara:'<path d="m63 51 8-21 12 13 10-24 11 24 12-13 7 21Z" fill="#e2d9f5"/><g fill="#ee9fc1" stroke="none"><circle cx="93" cy="35" r="5"/><circle cx="74" cy="43" r="3"/><circle cx="113" cy="43" r="3"/></g>'};
  extra+=hats[p.accessory]||'';
  const patterns={stars:'<text x="91" y="104" text-anchor="middle" font-size="32">★</text>',hearts:'<text x="91" y="104" text-anchor="middle" font-size="32">♥</text>',dots:'<circle cx="80" cy="79" r="5"/><circle cx="104" cy="83" r="5"/><circle cx="90" cy="106" r="5"/>',stripes:'<path d="m71 84 43 12m-40 1 33 11" fill="none" stroke="currentColor" stroke-width="6"/>',flower:'<path d="M90 90q-22-27-24-4-2 16 24 11-7 26 9 18 14-8-2-20 25-1 16-17-10-13-23 12"/><circle cx="91" cy="94" r="6" fill="#efad79"/>',moon:'<path d="M102 69c-36-3-40 48-4 44-23-12-17-32 4-44"/>',rainbow:'<path d="M66 103a25 25 0 0 1 50 0" fill="none" stroke="#f5b0c0" stroke-width="9"/><path d="M74 103a17 17 0 0 1 34 0" fill="none" stroke="#ffe298" stroke-width="7"/><path d="M81 103a10 10 0 0 1 20 0" fill="none" stroke="#b2e6e3" stroke-width="6"/>',diamond:'<path d="m91 69 22 22-22 24-21-24Z"/><path d="m91 77 13 14-13 15-12-15Z" fill="#d7bbef"/>',spiral:'<path d="M92 94q-12-9-15 4t19 14q24-4 14-26-12-24-36-7" fill="none" stroke="currentColor" stroke-width="5"/>'};
  extra+='<g fill="#fff4cf" color="#fff4cf" stroke="none">'+(patterns[p.pattern]||'')+'</g>';
  const glasses={round:'<g fill="none" stroke="#79658a"><circle cx="153" cy="97" r="12"/><circle cx="184" cy="96" r="12"/><path d="m165 96 7-1"/></g>',sunglasses:'<path d="m138 90 28 0-3 17h-20Zm33 0h28l-4 17h-20Z" fill="#49465d"/><path d="m163 95 10 0m-29-1 10 6m34-7 9 6" stroke="#bce8ec"/>',heart:'<path d="M153 94c-15-16-26 3 0 17 26-16 13-33 0-17m31-1c-15-16-26 3 0 17 26-16 13-33 0-17" fill="#ef92b2" stroke="#af627f"/>',monocle:'<circle cx="184" cy="96" r="13" fill="none" stroke="#cfab58"/><path d="M195 105q14 32-5 40" fill="none" stroke="#cfab58" stroke-width="2"/>',sleepy:'<path d="M137 88q29-11 62 0l-2 22q-14 4-28-3-16 9-30 2Z" fill="#c8b5e5"/><path d="m144 97 13 3m21-3 13 3" stroke="#786390"/>'};
  extra+=glasses[p.eyewear]||'';
  const hair={
   curls:'<g fill="#946445" stroke="#684c39"><circle cx="140" cy="70" r="10"/><circle cx="151" cy="61" r="11"/><circle cx="165" cy="58" r="11"/><circle cx="180" cy="62" r="11"/><circle cx="192" cy="71" r="10"/></g>',
   swoop:'<path d="M131 80q-3-26 28-28 24-3 39 21-18-3-28-14-9 24-39 21Z" fill="#e5b46e" stroke="#a47742"/><path d="M142 71q14-1 23-14" fill="none" stroke="#ffe0a4"/>',
   pigtails:'<g fill="#a9744d" stroke="#785135"><path d="M132 75q-24-14-21 9 2 13 23 8m63-17q23-13 19 10-2 13-20 8"/><path d="M132 76q2-33 34-25 25 0 34 27-27-1-36-17-9 15-32 15Z"/></g><path d="m129 78 5 8m64-8-3 8" stroke="#ed9ec3" stroke-width="6"/>',
   mohawk:'<path d="m149 65 3-21 10 9 5-22 9 19 10-12 0 29Z" fill="#b09cde" stroke="#786a9c"/>',
   bun:'<circle cx="171" cy="42" r="15" fill="#75503c" stroke="#503d32"/><path d="M134 75q-2-29 32-24 29-2 34 25-22-7-33-14-14 13-33 13Z" fill="#946b4c" stroke="#684d39"/><path d="m156 51 28 3" stroke="#f1acbe" stroke-width="5"/>'};
  const headArt=p.headwear==='headphones'?hats.headphones:hair[p.headwear]||(hats[p.headwear]?'<g transform="translate(100 24) scale(.72)">'+hats[p.headwear]+'</g>':'');
  // Place headwear inside the head group so it follows Tortie's head animations.
  out=out.replace('stroke-width="2.8"/></g>', 'stroke-width="2.8"/><g class="tortie-headwear">'+headArt+'</g></g>');
  return out.replace('</g></svg>',extra+(root.SORTIE_SHOP?.art()||'')+'</g></svg>');
 }
 function svg(p=profile){return decorate(`<svg class="tortie-art" viewBox="0 0 220 180" aria-hidden="true" focusable="false">
 <ellipse class="tortie-shadow" cx="109" cy="159" rx="74" ry="10" fill="#385942" opacity=".12"/>
 <g class="tortie-body" stroke="#456549" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">
 <path d="m41 118-21 9 24 8" fill="#b7d996"/>
 <g class="tortie-foot back"><path d="M57 125q-13 27 5 29h16q8-6-1-25" fill="#b9dc98"/><path d="M63 147v5m7-5v5" fill="none"/></g>
 <g class="tortie-foot front"><path d="M126 123q-10 31 8 31h17q10-7-4-27" fill="#b9dc98"/><path d="M138 147v5m7-5v5" fill="none"/></g>
 <path d="M41 121Q33 61 86 49q52-10 66 56l-5 23q-61 27-106-7Z" fill="#719e73"/>
 <path d="m85 57-25 29 14 31 37 3 23-28-21-31Z" fill="#a7c58b"/><path d="m60 86-19-4m33 35-13 15m50-12 9 15m14-43 11-6m-60-29 2-7" fill="none" stroke="#4f7e59"/>
 <path d="M40 118q53 26 109 3l2 12q-61 27-112-4Z" fill="#e7d59a"/>
 <g class="tortie-head"><path d="M139 129q-16-12-13-35c2-24 23-38 45-32 28 5 36 27 31 45-6 24-37 37-63 22Z" fill="#c3e5a3"/>
 <path d="M138 80q12-16 29-12" fill="none" stroke="#e8f5cf" stroke-width="6"/>
 <g class="tortie-eyes" fill="#304b39" stroke="none"><ellipse cx="153" cy="97" rx="6.5" ry="9"/><ellipse cx="184" cy="96" rx="6.5" ry="9"/><circle cx="155" cy="94" r="2.5" fill="white"/><circle cx="186" cy="93" r="2.5" fill="white"/></g>
 <g fill="#f3ada6" stroke="none" opacity=".9"><ellipse cx="141" cy="110" rx="10" ry="6"/><ellipse cx="195" cy="108" rx="9" ry="6"/></g>
 <path d="M161 111q8 10 16-1" fill="none" stroke-width="2.8"/></g>
 <g class="tortie-wave"><path d="M127 126q-14-10-16 0-2 10 16 15 16-3 13-11" fill="#c3e5a3"/></g>
 <g class="tortie-flower" stroke="none"><path d="M84 57q8-10 13-23" fill="none" stroke="#456549"/><ellipse cx="85" cy="45" rx="10" ry="5" fill="#cedf9c" transform="rotate(25 85 45)"/><g fill="#ffd5cf"><ellipse cx="98" cy="25" rx="6" ry="9"/><ellipse cx="88" cy="32" rx="9" ry="6"/><ellipse cx="92" cy="42" rx="6" ry="9" transform="rotate(32 92 42)"/><ellipse cx="104" cy="41" rx="6" ry="9" transform="rotate(-32 104 41)"/><ellipse cx="108" cy="31" rx="9" ry="6"/></g><circle cx="98" cy="34" r="6" fill="#f3bc59"/></g>
 </g></svg>`,p);}
 const moods=[null,{name:'wave',caption:'Slow and steady wins the shelf!',label:'Tortie gives you a happy wave'},{name:'dance',caption:'Turtley terrific footwork!',label:'Tortie does a bouncy happy dance'},{name:'party',caption:'Three stars! Shell-ebrate!',label:'Tortie leaps with joy in a shower of confetti'}];
 function celebration(stars){const n=Math.max(1,Math.min(3,Math.floor(Number(stars))||1)),m=moods[n];return `<div class="tortie-celebration tortie-${m.name}" data-stars="${n}" role="img" aria-label="${n} ${n===1?'star':'stars'}. ${escape(m.label.replaceAll("Tortie",profile.name))}."><div class="tortie-stage">${n===3?Array.from({length:16},(_,i)=>`<i class="tortie-confetti" style="--i:${i};--color:${['#f2b7b1','#e9bf57','#95bf9b','#b4a1d2'][i%4]}" aria-hidden="true">${i%3===0?'★':'✦'}</i>`).join(''):''}<div class="tortie-hearts" aria-hidden="true">${n===1?'♥':'✧ ♥ ✧'}</div>${svg()}</div><span class="tortie-caption" aria-hidden="true">${m.caption}</span></div>`;}
 // Sample the same cubic curves used to draw each map, including reverse travel.
 function position(index,region){const i=Math.max(0,Math.min(79,index)),a=Math.floor(i),t=i-a,p=root.SORTIE_MAPS.point(a,region),q=root.SORTIE_MAPS.point(Math.min(79,a+1),region),u=1-t;return {x:u*u*u*p.x+3*u*u*t*p.x+3*u*t*t*q.x+t*t*t*q.x+70,y:u*u*u*p.y+3*u*u*t*(p.y+54)+3*u*t*t*(q.y-54)+t*t*t*q.y-22};}
 function mount(path,{region,start,onArrive}){
  const first=region.first;let current=Math.max(0,Math.min(79,start-first)),frame=0,generation=0,disposed=false;
  const avatar=document.createElement('div');avatar.className='map-tortie';avatar.setAttribute('role','img');avatar.setAttribute('aria-label',profile.name+', your trail companion');avatar.innerHTML=svg()+'<span>'+escape(profile.name)+'</span>';path.append(avatar);
  const status=document.createElement('span');status.className='tortie-status';status.setAttribute('role','status');path.append(status);
  function place(i){const p=position(i,region.number);avatar.style.left=p.x/640*100+'%';avatar.style.top=p.y+'px';}place(current);
  function travel(target){
   if(disposed)return;const destination=Math.max(0,Math.min(79,target-first)),from=current,token=++generation;cancelAnimationFrame(frame);
   path.querySelectorAll('.tortie-destination').forEach(a=>a.classList.remove('tortie-destination'));path.querySelector('#portal-'+target)?.classList.add('tortie-destination');
   avatar.classList.add('walking');avatar.classList.toggle('facing-left',position(destination,region.number).x<position(from,region.number).x);status.textContent=profile.name+' is heading to level '+target+'.';
   const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches,duration=reduced?0:Math.min(1900,650+Math.abs(destination-from)*85),began=performance.now();
   function tick(now){if(disposed||token!==generation)return;const t=duration?Math.min(1,(now-began)/duration):1,ease=t*t*(3-2*t);current=from+(destination-from)*ease;place(current);if(t<1)frame=requestAnimationFrame(tick);else{avatar.classList.remove('walking');status.textContent=profile.name+' reached level '+target+'.';onArrive(target);}}
   if(reduced)tick(performance.now());else frame=requestAnimationFrame(tick);
  }
  function click(e){const a=e.target.closest('.portal-card');if(!a||!path.contains(a)||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();travel(Number(a.id.slice(7)));}
  path.addEventListener('click',click);
  return {travel,destroy(){disposed=true;generation++;cancelAnimationFrame(frame);path.removeEventListener('click',click);avatar.remove();status.remove();}};
 }
 root.SORTIE_TORTIE={svg,celebration,position,mount,normalize,setProfile,getProfile,escape,options};if(typeof module!=='undefined')module.exports=root.SORTIE_TORTIE;
})(typeof window!=='undefined'?window:globalThis);
