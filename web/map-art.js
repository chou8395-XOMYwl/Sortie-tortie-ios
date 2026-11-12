/* Original vector landscapes for the Sortie-Tortie atlas. */
(function(root){
 if(typeof module!=='undefined'&&!root.SORTIE_MAP_LIFE)root.SORTIE_MAP_LIFE=require('./map-life.js');
 const regions=[
 ['Clover Commons','Dewy meadows, clover paths, duck ponds, and a hush of wildflowers where little friends love to wander.','#d9f8bc','#8ed778','#48694a','#f7edbe','meadow'],
 ['Apricot Orchard','Apricot carts, fluttering birds, warm orchard lanes, and glowing groves that feel like a golden afternoon.','#ffe3ac','#bed773','#795b3f','#fff0c7','orchard'],
 ['Mushroom Hollow','Lantern-lit paths, giant mushroom caps, and sleepy garden corners where every sound feels soft and tiny.','#e8dafa','#88bfa3','#4c5967','#e9c5ae','mushroom'],
 ['Pearlwater Coast','Shell beaches, calm tidepools, and breezy seaside nooks full of otters, splashes, and sun-warmed sand.','#c1f4fa','#58c8c8','#356c7b','#f4dfb7','coast'],
 ['Crystal Caverns','Glittering pools, geode glows, and echoing crystal chambers that sparkle like a dream underfoot.','#ddd0ff','#a792e4','#665385','#f0d6ef','crystal'],
 ['Maplewood Vale','Amber leaves, pumpkin carts, and cozy woodland clearings full of rustling branches and soft autumn light.','#ffe1a7','#edb66c','#825c42','#fce8b9','autumn'],
 ['Snowbell Summit','Frosty paths, sled tracks, lodge lights, and cozy snowfields where every breath feels crisp and bright.','#cceffc','#9ccde8','#4e7186','#f7fcff','snow'],
 ['Saffron Sands','Warm dunes, palm-shaded oases, and ancient sandy trails glowing under a calm saffron sky.','#ffe6aa','#f1b96e','#946445','#fff0cc','desert'],
 ['Cloudberry Isles','Floating gardens, rainbow breezes, soft cloud paths, and sky islands that drift like a lullaby.','#ccecfb','#b1b9ef','#626a96','#fff2d2','sky'],
 ['Moonflower Gardens','Moonflower arches, starry ponds, and silver garden paths where the night feels magical, quiet, and kind.','#dbd2fa','#a99bdf','#665180','#efdbed','moon'],
 ['Golden Savannah','Acacia crowns, amber grass, sparkling waterholes, and a great African animal home beneath a peach-gold sky.','#ffe5a1','#d4c55b','#795d37','#fff0bc','safari'],
 ['Purrlight Village','A pastel rooftop village of sunbeam balconies, yarn gardens, and fish-shaped fountains, made for curious little cats.','#ffd8ed','#9adfba','#735780','#fff2d9','cats'],
 ['Wagging Willow','A bright riverside park with dogwood blossoms, agility gardens, cozy kennels, and room for every happy tail.','#ccefff','#9dde81','#486b69','#ffe9b8','dogs'],
 ['Starlore Sanctuary','Floating castles, singing crystals, enchanted mushrooms, and rainbow waterfalls shelter a whole storybook of magical friends.','#d8c6ff','#a9b5ef','#62528e','#fff0c6','fantasy']
 ].map((r,i)=>({number:i+1,name:r[0],description:r[1],sky:r[2],land:r[3],ink:r[4],path:r[5],kind:r[6],first:i*80+1,last:i*80+80}));
 function motif(kind){
  const tree='<path d="M58 80v45" stroke="#795c45" stroke-width="10"/><circle cx="58" cy="58" r="35" fill="#7da26a"/><circle cx="37" cy="72" r="25" fill="#91b778"/><circle cx="79" cy="72" r="25" fill="#7da26a"/>';
  const pine='<path d="M56 15 19 76h17L12 109h88L77 76h17Z" fill="#568374"/><path d="M56 15 38 45h37Z M28 84h56l-7-8H36Z" fill="#eef6ef"/><path d="M56 109v18" stroke="#7a6b5c" stroke-width="9"/>';
  return ({
   safari:'<path d="M60 121V61m0 23L29 53m31 18 37-26" fill="none" stroke="#966340" stroke-width="8"/><path d="M5 54Q-2 34 30 33Q43 7 62 29Q97 10 111 35Q127 56 91 59L22 63Z" fill="#78a856"/><path d="M11 51Q47 33 106 43" fill="none" stroke="#a6cb6e" stroke-width="9"/>',
   cats:'<path d="M18 124V58l20-24 20 24 20-24 24 24v66Z" fill="#f5b4d3"/><path d="m12 59 26-31 24 31m-4 0 20-31 31 31" fill="none" stroke="#a58be1" stroke-width="10"/><path d="M50 124V96a13 13 0 0 1 26 0v28" fill="#fff1ce"/><g fill="#fff7e5"><circle cx="36" cy="77" r="9"/><circle cx="87" cy="77" r="9"/></g><path d="M29 75h14m37 0h14" stroke="#a58be1" stroke-width="3"/>',
   dogs:'<path d="M58 121V42" stroke="#94714f" stroke-width="9"/><path d="M8 44Q58-12 113 43Q88 39 91 99M25 43Q13 80 25 105M47 33Q34 62 41 90M73 34Q88 64 76 95" fill="none" stroke="#70b782" stroke-width="13" stroke-linecap="round"/><g fill="#ffb1d6"><circle cx="24" cy="64" r="6"/><circle cx="76" cy="53" r="6"/><circle cx="44" cy="36" r="6"/></g>',
   fantasy:'<path d="M21 123V55h27V33h27v22h27v68Z" fill="#d7a4ed"/><path d="M13 55 34 16 55 55M40 33 61 0 82 33M81 55 103 15 121 55Z" fill="#8069ca"/><path d="M48 123V93q14-25 28 0v30" fill="#fff2c4"/><g fill="#75e2e2"><rect x="28" y="68" width="10" height="17" rx="5"/><rect x="87" y="68" width="10" height="17" rx="5"/></g><path d="m61 7 3 9 10 3-10 3-3 10-3-10-9-3 9-3Z" fill="#fff7b3"/>',
   meadow:tree+'<path d="M17 120h85" stroke="#a6bd78" stroke-width="6"/><circle cx="21" cy="112" r="5" fill="#fff1bb"/><circle cx="94" cy="112" r="5" fill="#f4c9bc"/>',
   orchard:tree+'<g fill="#e7a65f"><circle cx="35" cy="62" r="8"/><circle cx="73" cy="48" r="8"/><circle cx="67" cy="80" r="8"/></g>',
   mushroom:'<path d="M48 64h22l8 60H41Z" fill="#f5e7ce"/><path d="M9 67Q58-23 111 67Q58 89 9 67" fill="#b9798a"/><g fill="#f7e8d2"><ellipse cx="43" cy="44" rx="10" ry="6"/><ellipse cx="75" cy="55" rx="8" ry="5"/></g><path d="M85 104h9v25h-9Z" fill="#eee2ce"/><path d="M69 105Q89 67 111 105Z" fill="#d3a380"/>',
   coast:'<path d="m39 119 8-94h25l11 94Z" fill="#fff5df"/><path d="M46 51h28l2 17H44Z M42 89h37l1 17H40Z" fill="#ce8f83"/><path d="M41 26V12h36v14" fill="#547486"/><path d="m38 12 21-12 22 12Z" fill="#537081"/><path d="M10 126q30-13 55 0t48 0" fill="none" stroke="#69a9bb" stroke-width="5"/>',
   crystal:'<path d="m13 92 15-48 30 25 9-62 30 33 14 52-48 40Z" fill="#9e8fcd"/><path d="m67 7-9 62 5 63 19-65Z" fill="#ded5f3"/><path d="m82 67 15-27 14 52-48 40Z" fill="#b7b4df"/><path d="M28 44 13 92l50 40-27-42Z" fill="#c6bce7"/><path d="m105 15 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z" fill="#fff6db"/>',
   autumn:'<path d="M58 70v55" stroke="#926748" stroke-width="10"/><circle cx="58" cy="52" r="34" fill="#c48655"/><circle cx="36" cy="73" r="26" fill="#d5a15e"/><circle cx="81" cy="74" r="25" fill="#d38f65"/><ellipse cx="23" cy="118" rx="16" ry="12" fill="#d38a4c"/><path d="m22 107 2-8" stroke="#6e8153" stroke-width="4"/>',
   snow:pine,
   desert:'<path d="M49 126V42q0-15 13-15t13 15v84Z" fill="#8da17a"/><path d="M53 81H29V59 M71 95h24V69" fill="none" stroke="#8da17a" stroke-width="15" stroke-linecap="round"/><path d="M62 39v80" stroke="#bac195" stroke-width="3"/><ellipse cx="61" cy="128" rx="47" ry="7" fill="#d7af7b"/>',
   sky:'<path d="m15 89 37 48 39-48Z" fill="#b9a9cc"/><ellipse cx="54" cy="87" rx="44" ry="15" fill="#9fbd9c"/><path d="M32 83V51h45v32Z" fill="#fff1d5"/><path d="m23 52 31-30 33 30Z" fill="#d4a19e"/><rect x="48" y="65" width="13" height="22" rx="6" fill="#9b9bb7"/><path d="M83 32q-6-18 10-17 4-18 19-8 19 0 11 25Z" fill="#fffaf1"/>',
   moon:'<ellipse cx="60" cy="101" rx="51" ry="27" fill="#a596be"/><ellipse cx="44" cy="94" rx="12" ry="7" fill="#c8bcdc"/><ellipse cx="79" cy="108" rx="9" ry="5" fill="#8c7eab"/><path d="M77 10a27 27 0 1 0 22 42A24 24 0 0 1 77 10" fill="#fff0bf"/><path d="M24 20v16m-8-8h16" stroke="#fff6d7" stroke-width="3"/>'
  })[kind];
 }
 function landmark(r){
  if(r.kind==='safari')return '<ellipse cx="63" cy="114" rx="57" ry="20" fill="#4fcdcf"/><path d="M25 113h26m13 8h28" stroke="#d6ffff" stroke-width="4"/><path d="M14 102 27 77 43 90 50 106M83 105 92 77 110 92 117 107" fill="#cc9961"/><path d="M64 90V34m0 16 28-13m-28 2-23-9" stroke="#957044" stroke-width="5"/><path d="M30 31Q63-6 104 29Q111 43 81 42H44Z" fill="#7faf5c"/>';
  if(r.kind==='cats')return '<path d="M21 122V65h86v57Z" fill="#ffe4a3"/><path d="m11 65 19-37 18 18 35-18 34 37Z" fill="#bc8adb"/><path d="M45 121V93q18-22 36 0v28" fill="#916d9e"/><g fill="#fff9e8"><circle cx="40" cy="77" r="7"/><circle cx="89" cy="77" r="7"/></g><path d="M58 54q7 9 14 0" stroke="#775584" stroke-width="3" fill="none"/><path d="m20 100-17-5m17 13-17 4m105-12 17-5m-17 13 17 4" stroke="#cba3cb" stroke-width="3"/>';
  if(r.kind==='dogs')return '<path d="M14 123V63h99v60Z" fill="#ffdca5"/><path d="m4 66 59-47 60 47Z" fill="#ee9a96"/><path d="M44 123V94q19-32 38 0v29" fill="#aa827d"/><path d="M52 51h22" stroke="#fff8e4" stroke-width="9"/><g fill="#fff8e4"><circle cx="50" cy="46" r="7"/><circle cx="50" cy="56" r="7"/><circle cx="76" cy="46" r="7"/><circle cx="76" cy="56" r="7"/></g><path d="M9 123h110" stroke="#96c875" stroke-width="8"/>';
  if(r.kind==='fantasy')return motif('fantasy');
  if(r.kind==='coast')return '<path d="M13 104h99l-22 24H35Z" fill="#bd8972"/><path d="M60 104V10" stroke="#6d7e81" stroke-width="5"/><path d="M53 19 16 94h37Z" fill="#fff5db"/><path d="M68 32v62h40Z" fill="#e3c49b"/><path d="M8 136q25-10 50 0t55 0" fill="none" stroke="#6ca9b8" stroke-width="4"/>';
  if(r.kind==='orchard')return '<path d="M6 126Q61 61 116 126" fill="none" stroke="#b4956c" stroke-width="20"/><path d="M7 91Q61 37 115 91M14 87v28m22-43v20m25-28v18m25-10v20m23-5v28" fill="none" stroke="#927b5a" stroke-width="6"/><path d="M10 137q30-9 50 0t55 0" fill="none" stroke="#91bfb2" stroke-width="5"/>';
  if(['crystal','sky','moon'].includes(r.kind))return motif(r.kind);
  if(r.kind==='desert')return '<path d="M13 126V35q48-56 96 0v91H82V52Q61 28 40 52v74Z" fill="#c8966d"/><path d="M13 83h27m42 0h27M13 56h27m42 0h27" stroke="#e7c39b" stroke-width="4"/>';
  if(r.kind==='mushroom')return motif('mushroom')+'<rect x="51" y="94" width="15" height="30" rx="7" fill="#a58a77"/>';
  const roof=r.kind==='snow'?'#fbfcf6':r.kind==='autumn'?'#aa7454':'#bb8b79';
  return '<path d="M20 125V67h82v58Z" fill="#f6e9ca"/><path d="m10 68 51-42 52 42Z" fill="'+roof+'"/><rect x="50" y="95" width="20" height="30" rx="8" fill="#9b9c7d"/><g fill="#cfb378"><rect x="30" y="80" width="13" height="14" rx="3"/><rect x="78" y="80" width="13" height="14" rx="3"/></g><path d="M61 26V2M61 26l24-13M61 26l-24-13" stroke="#8c8268" stroke-width="4"/>';
 }
 function scene(r,restore=0){return root.SORTIE_MAP_LIFE.panorama(r,motif,landmark,restore);}
 const paths=[[320,430,470,400,270,175,160,245],[270,170,180,320,450,470,360,210],[330,450,390,250,170,240,390,460],[260,190,250,400,475,400,270,185],[320,440,320,180,230,390,460,340],[350,240,160,245,400,480,390,270],[300,170,300,460,340,190,280,450],[260,410,470,330,180,170,300,450],[320,460,400,230,170,280,440,380],[300,180,260,420,470,350,210,170]];
 const point=(i,region=1)=>({x:paths[(region-1)%paths.length][i%8],y:90+i*108});
 function trail(r,restore=0){
  const height=80*108+130;let d='',decoration='',terrain='';
  for(let i=0;i<80;i++){const q=point(i,r.number);if(!i)d=`M${q.x} ${q.y}`;else{const prev=point(i-1,r.number);d+=` C${prev.x} ${prev.y+54} ${q.x} ${q.y-54} ${q.x} ${q.y}`;}
   if(i%2===0){const index=i/2,x=q.x>320?10+(index%3)*12:440+(index%3)*12;decoration+=`<span class="trail-decoration living-vignette" style="left:${x/640*100}%;top:${q.y-24}px">${root.SORTIE_MAP_LIFE.vignette(r,index,restore)}</span>`;}
   if(i%8===0)terrain+=`<path d="M0 ${q.y+150}Q150 ${q.y+60} 310 ${q.y+145}T640 ${q.y+165}v135Q420 ${q.y+190} 260 ${q.y+220}T0 ${q.y+275}Z" fill="${r.sky}" opacity=".7"/>`;
  }
  return `<svg class="trail-art" viewBox="0 0 640 ${height}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><rect width="640" height="${height}" fill="${r.land}" opacity=".34"/>${terrain}<path d="${d}" fill="none" stroke="${r.ink}" stroke-opacity=".12" stroke-width="31"/><path d="${d}" fill="none" stroke="${r.path}" stroke-width="24"/><path d="${d}" fill="none" stroke="${r.ink}" stroke-opacity=".28" stroke-width="2" stroke-dasharray="3 10"/></svg>${decoration}`;
 }
 root.SORTIE_MAPS={regions,scene,trail,point,forLevel:n=>regions[Math.min(regions.length-1,Math.max(0,Math.floor((n-1)/80)))]};
 if(typeof module!=='undefined')module.exports=root.SORTIE_MAPS;
})(typeof window!=='undefined'?window:globalThis);
