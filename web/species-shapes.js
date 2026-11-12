/* Original miniature character silhouettes. Shared only within anatomical families;
   pose, appendages, markings and proportions retain each species' visual identity. */
(function(root){
 const E=(x,y,rx,ry,f)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`,C=(x,y,r,f)=>E(x,y,r,r,f),P=(d,f,s='',w=2)=>`<path d="${d}" fill="${f}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
 function shape(t,col){const milk='#fff7e8',pink='#ff8fbc',ink='#333655';let b='',x=40,y=43,gap=10;
 const nose=(xx,yy)=>P(`M${xx-3} ${yy}q3-3 6 0l-3 3Z`,ink);
 if(['fox','fennec','wolf','cat','leopard'].includes(t)){
  const cat=t==='cat',wolf=t==='wolf',fox=t==='fox'||t==='fennec';
  b+=fox?P('M47 79Q80 91 76 53Q73 36 58 40Q65 50 56 60Q46 65 47 79Z',col)+P('M76 53Q73 36 58 40Q65 50 58 57Z',milk):P('M57 78Q79 79 69 54','none',col,9);
  b+=E(37,74,22,wolf?19:15,col)+E(24,86,11,6,col)+E(52,86,11,6,col)+E(37,73,11,12,milk);
  b+=t==='fennec'?P('M17 42Q0 25 5 4Q30 5 32 33M48 33Q50 5 75 4Q80 25 63 42',col):P('M16 36 12 10 32 26M48 26 68 10 64 36',col);
  b+=P('M20 29 18 18 28 29M52 29 62 18 60 29',pink);
  b+=fox?P('M13 38Q18 23 40 24Q62 23 67 38L72 49 58 51 40 65 22 51 8 49Z',col):E(40,43,cat?25:27,cat?24:21,col);
  if(fox||wolf)b+=P('M15 43 31 48 40 60 49 48 65 43Q58 65 40 65Q22 65 15 43',milk);
  if(cat)b+=P('M34 20 36 31m8-11-1 11','none','#ad538c',3)+E(40,57,13,8,milk);
  if(t==='leopard'){for(const [xx,yy]of [[25,25],[55,25],[17,43],[63,43],[23,72],[58,75]])b+=P(`M${xx-2} ${yy}q-1-5 4-3q5 4 0 6`,'none',ink,2.3);b+=E(40,56,13,8,milk);}
  b+=nose(40,53);y=41;
 }else if(t==='bear'||t==='koala'){
  b+=E(40,73,29,20,col)+E(19,82,12,10,col)+E(61,82,12,10,col)+E(40,76,15,12,milk)+E(12,65,8,14,col)+E(68,65,8,14,col);
  b+=C(18,25,t==='koala'?16:11,col)+C(62,25,t==='koala'?16:11,col)+C(18,25,7,pink)+C(62,25,7,pink)+E(40,45,29,25,col)+E(40,60,17,10,milk);
  b+=t==='koala'?E(40,51,6,10,ink):nose(40,54);y=43;gap=12;
 }else if(['stoat','otter','seal','walrus','narwhal'].includes(t)){
  if(t==='narwhal'){
   b+=P('M24 67Q4 75 4 55Q16 57 20 48Q8 23 43 29Q73 30 72 58Q69 82 39 79Z',col)+P('M57 34 73 5 64 42',milk)+P('M63 30 67 31m-1-6 4 1','none','#dcc0f6',1.5)+P('M38 65Q23 90 21 68',col)+E(48,68,18,9,'#e9d9ff');x=49;y=48;gap=10;
  }else if(t==='stoat'){
   b+=P('M23 83Q2 81 6 64','none',col,8)+P('M6 64 6 59','none',ink,8)+E(43,76,29,12,col)+E(57,58,15,23,col)+E(26,86,9,4,col)+E(63,86,9,4,col)+C(45,27,7,col)+C(68,28,7,col)+E(56,43,20,18,col)+E(57,52,12,8,milk)+nose(57,48);x=56;y=39;gap=8;
  }else if(t==='otter'){
   b+=P('M56 80Q81 86 72 57','none',col,8)+E(40,70,19,24,col)+E(40,73,12,18,milk)+E(23,70,7,13,col)+E(56,70,7,13,col)+C(22,28,8,col)+C(58,28,8,col)+E(40,44,24,21,col)+E(40,56,16,9,milk)+nose(40,52)+E(30,88,9,5,col)+E(51,88,9,5,col)+E(40,76,9,7,'#86bdcc');
  }else{
   b+=E(39,72,30,17,col)+P('M14 75 1 86 25 84M62 75 78 87 54 84',col)+E(t==='walrus'?40:31,47,t==='walrus'?28:24,25,col)+E(t==='walrus'?40:31,60,18,11,milk);
   x=t==='walrus'?40:31;y=43;gap=10;b+=nose(x,54)+P(`M${x-9} 58l-13-4m13 9-13 2m31-7 13-4m-13 9 13 2`,'none',ink,1);
   if(t==='walrus')b+=P('M29 61Q27 84 34 79L37 61M43 61 46 79Q53 84 51 61',milk);
  }
 }else if(['deer','reindeer','camel','alpaca','meerkat','jerboa'].includes(t)){
  if(t==='jerboa'){
   b+=P('M52 78Q80 81 69 60','none',col,3)+C(69,60,5,milk)+E(40,73,17,16,col)+E(21,88,17,5,col)+E(58,88,17,5,col)+E(24,21,8,20,col)+E(56,21,8,20,col)+E(24,19,4,14,pink)+E(56,19,4,14,pink)+E(40,48,24,21,col)+E(40,61,12,7,milk)+nose(40,56);y=44;
  }else if(t==='meerkat'){
   b+=P('M53 83Q69 92 72 78','none',col,5)+E(40,66,13,24,col)+E(40,69,8,18,milk)+E(28,66,5,12,col)+E(52,66,5,12,col)+E(30,88,9,4,col)+E(50,88,9,4,col)+C(22,25,7,col)+C(58,25,7,col)+E(40,38,23,19,col)+E(29,38,8,10,'#795251')+E(51,38,8,10,'#795251')+nose(40,48);y=37;
  }else{
   const ant=t==='deer'||t==='reindeer';
   b+=E(46,70,27,14,col)+P('M25 77v12m13-12v12m16-12v12m12-14v14','none',col,5)+P('M24 90h4m8 0h4m12 0h4m8 0h4','none',ink,3);
   if(t==='camel')b+=P('M35 65Q36 30 50 51Q61 29 65 63Z',col);
   b+=P('M20 69 19 39 39 36 44 73Z',col)+E(29,33,18,21,col)+E(17,49,15,9,milk)+E(13,20,10,5,col)+E(44,20,10,5,col);
   if(ant)b+=P('M21 17 17 3m1 7-9-3m28 10 5-14m-2 7 9-3','none',t==='reindeer'?'#885134':'#c88737',3)+C(45,64,2,milk)+C(58,68,2,milk)+C(51,74,2,milk);
   if(t==='alpaca'){for(const [xx,yy]of [[19,16],[29,13],[39,17],[48,60],[60,64]])b+=C(xx,yy,8,milk);}
   x=27;y=34;gap=7;b+=nose(16,47);
  }
 }else if(['squirrel','chipmunk','redpanda','raccoon','skunk','beaver','hedgehog','porcupine','badger','shrew','mole'].includes(t)){
  if(t==='squirrel'||t==='redpanda'||t==='skunk'){
   b+=P('M49 82Q84 63 72 24Q65 6 51 21Q39 34 59 46Q67 58 46 66Z',col);
   if(t==='skunk')b+=P('M57 23Q71 30 67 47Q77 64 51 78','none',milk,9);
   else if(t==='redpanda')b+=P('M58 27 72 32m-16 7 17 7m-17 7 16 7','none',ink,6);
  }
  if(t==='beaver')b+=E(62,75,14,20,'#563a58')+P('M55 61 69 85m0-24L55 85','none','#b07976',2);
  if(t==='hedgehog'||t==='porcupine')b+=P('M8 72 4 52 14 47 8 34 23 33 23 15 37 24 45 10 52 27 69 19 66 40 78 45 69 58 77 73Z',col);
  b+=E(40,74,t==='badger'?29:22,17,col)+E(25,87,10,5,col)+E(55,87,10,5,col);
  if(t==='hedgehog'||t==='porcupine'){b+=E(37,62,25,20,milk)+P('M14 57 5 67 23 71',milk);x=32;y=59;gap=8;}
  else if(t==='shrew'||t==='mole'){
   b+=E(40,55,25,25,col)+P('M23 53 5 65 28 70',milk)+C(7,64,3,pink)+E(16,78,12,7,pink)+E(64,78,12,7,pink);x=32;y=51;gap=8;
  }else{
   b+=C(21,27,9,col)+C(59,27,9,col)+E(40,46,26,23,col)+E(40,60,15,9,milk);
   if(['raccoon','badger'].includes(t))b+=P('M15 38 32 34 40 43 48 34 65 38 60 53 46 51 40 46 34 51 20 53Z',ink);
   if(t==='raccoon')b+=P('M58 78Q79 72 68 50','none',col,10)+P('M67 54l8 3m-7 8 7 3','none',ink,5);
   if(t==='chipmunk')b+=P('M35 24h10v31H35Z',milk)+E(18,57,9,10,milk)+E(62,57,9,10,milk);
   if(t==='redpanda')b+=P('M15 43 28 40 34 54 23 58M65 43 52 40 46 54 57 58',milk);
   if(t==='skunk'||t==='badger')b+=P('M35 23h10l-2 32h-6Z',milk);
   if(t==='beaver')b+=P('M33 62h14v10H33Z',milk)+P('M40 62v10','none',ink,1);
   b+=nose(40,55);y=44;
  }
 }else if(['turtle','armadillo','pangolin','lizard','gecko'].includes(t)){
  if(t==='turtle'||t==='armadillo'||t==='pangolin'){
   b+=E(25,84,10,5,col)+E(58,84,10,5,col)+P('M61 75 78 80 65 68',col)+E(47,63,28,23,col);
   if(t==='turtle')b+=E(47,60,21,18,'#34876d')+P('M39 48 53 48 60 61 53 74 39 74 32 61Z','none','#baf0a2',3)+P('M39 48 32 41m21 7 9-6M60 61h10M53 74l6 7M39 74l-5 7','none','#baf0a2',2);
   else b+=P('M36 44Q27 61 36 81M47 41Q37 62 47 85M59 44Q48 64 59 81','none',milk,3);
   b+=E(21,65,18,18,col)+E(10,71,9,7,milk);x=20;y=60;gap=7;
  }else{
   b+=P('M53 72Q83 82 72 49Q69 40 64 44','none',col,8)+E(39,70,24,13,col)+P('M24 66 12 78m42-12 10 12M13 74l-6 2m7 2-5 5m53-9 8 2m-8 2 5 5','none',col,5)+E(28,45,24,23,col)+E(28,58,16,8,milk);
   if(t==='gecko')b+=C(16,27,8,col)+C(40,27,8,col)+C(49,68,3,milk)+C(58,73,2,milk);
   else b+=P('M48 60 52 49 56 62 62 56 65 68','#ffd352')+C(20,25,3,'#ffd352')+C(42,64,3,'#ffd352');
   x=28;y=42;gap=11;
  }
 }else if(t==='owl'){
  b+=P('M15 65Q-1 60 5 35L25 49M65 65Q81 60 75 35L55 49',col)+P('M22 70 26 90 36 80 40 93 45 80 55 89 59 68',col)+E(40,59,25,26,col)+P('M17 36 14 12 33 22Q40 18 47 22L66 12 63 36',col)+E(40,40,27,25,col);
  b+=P('M40 31Q18 14 17 39Q17 60 40 56Q63 60 63 39Q62 14 40 31',milk)+P('M36 51 44 51 40 58','#f9a638');
  for(const xx of [29,40,51])b+=P(`M${xx-3} 68l3 4 3-4`,'none','#b2a0c7',2);y=39;gap=12;
 }else if(t==='puffin'){
  b+=E(39,68,22,23,col)+E(41,70,14,19,milk)+P('M22 55Q4 62 9 82L30 75',col)+P('M29 86 20 92h20m12-6 12 6H45','none','#ff792a',4)+E(40,38,24,24,col)+P('M32 21Q59 17 60 40Q57 57 36 55Q21 43 32 21',milk)+P('M53 35Q77 29 77 46L54 51Z','#ff7730')+P('M66 34 67 48','none','#ffe348',4);x=40;y=38;gap=8;
 }else if(['cardinal','bluebird','woodpecker','oriole','parakeet','toucan','cockatoo','swallow','hummingbird','kingfisher','lorikeet','eagle'].includes(t)){
  const flight=['swallow','hummingbird','eagle'].includes(t),parrot=['parakeet','lorikeet','cockatoo'].includes(t);
  if(flight)b+=P('M28 53Q5 19 2 32Q5 52 22 69M51 53Q76 16 78 29Q78 52 58 69',col)+P('M33 77 22 96 41 86 59 96 49 76',col);
  else b+=P(parrot?'M33 70 27 96 48 88 52 67':'M26 66 9 82 31 79',col)+P('M32 79v10m17-10v10','none','#e39b39',3);
  b+=E(40,64,flight?17:22,23,col)+E(43,67,12,17,t==='bluebird'?'#ffb455':t==='kingfisher'?'#ff8d32':t==='lorikeet'?'#ffe238':milk)+E(42,36,22,22,t==='lorikeet'?'#3d5fe5':col);
  if(!flight)b+=P('M21 49Q5 74 29 80L36 59Z',t==='woodpecker'?ink:col)+P('M20 60 29 68m-7 0 6 5','none',milk,2);
  if(t==='cardinal')b+=P('M28 22 42 3 44 19 55 12 59 30',col)+P('M25 39Q42 29 59 39L51 51H33Z','#633c68');
  if(t==='woodpecker')b+=P('M25 24 40 4 56 25','#ff3857')+P('M24 32 30 43m26-12-3 12','none',milk,4);
  if(t==='cockatoo')b+=P('M29 21 20 6 34 15 35 1 43 16 54 5 53 25','#ffcd20');
  if(t==='eagle')b+=E(42,37,21,20,milk);
  if(t==='toucan')b+=P('M48 34Q79 12 78 44Q66 52 48 46Z','#ffce20')+P('M67 24Q80 24 78 43L66 47Z','#ff7536');
  else if(t==='hummingbird'||t==='kingfisher')b+=P('M56 36 79 30 59 42',ink);
  else b+=P('M37 45 47 45 43 53','#ffa533');
  x=42;y=35;gap=t==='hummingbird'?7:9;
 }else return null;
 return {b,x,y,gap};
 }
 root.SORTIE_SPECIES_SHAPES=shape;if(typeof module!=='undefined')module.exports=shape;
})(typeof window!=='undefined'?window:globalThis);
