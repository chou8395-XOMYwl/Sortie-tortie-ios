/* Original silhouette and coat designs for the four expansion habitats. */
(function(root){
const E=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`,C=(x,y,r,c)=>E(x,y,r,r,c),P=(d,c,s='',w=2)=>`<path d="${d}" fill="${c}"${s?` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
function shape(t,col){const cream='#fff6e5',ink='#34394d',pink='#ff9bb9';let b='',x=40,y=43,gap=10;
const legs=(c=col)=>P('M20 73v15m13-14v14m19-14v14m13-15v15','none',c,7);
const paws=(c=col)=>E(27,87,11,6,c)+E(53,87,11,6,c);
const muzzle=(xx=40,yy=56,c=cream)=>E(xx,yy,13,8,c)+P(`M${xx-3} ${yy-3}q3-3 6 0l-3 3Z`,ink);
const wings=(c='#bdedff')=>P('M30 59Q-1 16 5 55Q0 80 31 75M50 59Q81 16 75 55Q80 80 49 75',c)+P('M9 42 27 65M71 42 53 65','none',cream,2);
const catBody=(fluffy=false)=>P('M55 77Q81 81 68 55','none',col,fluffy?13:7)+E(40,73,fluffy?26:20,18,col)+paws()+E(40,76,12,12,cream);
const catHead=(ear=true)=> (ear?P('M15 35 11 9 32 25M48 25 69 9 65 35',col)+P('M19 26 17 17 27 27M53 27 63 17 61 26',pink):'')+E(40,43,26,23,col);
const whiskers=()=>P('M27 56 13 52m14 8-14 2m40-6 14-4m-14 8 14 2','none',ink,1.2);
const spots=(c=ink)=>[[20,31],[57,27],[16,48],[63,48],[22,72],[56,77]].map(([a,d])=>C(a,d,2.6,c)).join('');
if(t==='elephant'){
 b=E(40,71,29,19,col)+paws()+E(13,43,13,25,col)+E(67,43,13,25,col)+E(13,43,7,18,'#a4d3fb')+E(67,43,7,18,'#a4d3fb')+E(40,40,25,24,col)+P('M33 52V74Q32 92 49 81','none',col,12)+P('M23 56q-4 14 7 10M57 56q4 14-7 10',cream);y=39;gap=13;
}else if(t==='hippo'){
 b=E(40,72,29,20,col)+paws()+C(22,22,8,col)+C(58,22,8,col)+E(40,43,28,25,col)+E(40,62,31,16,'#c49af5')+C(24,58,2.5,'#78548e')+C(56,58,2.5,'#78548e')+P('M25 73v6h6v-6m18 0v6h6v-6',cream);y=42;gap=12;
}else if(t==='gorilla'){
 b=E(40,69,28,22,col)+E(14,68,12,21,col)+E(66,68,12,21,col)+paws()+C(16,36,7,col)+C(64,36,7,col)+E(40,39,27,27,col)+P('M18 37Q18 25 31 30L40 34 49 30Q62 25 62 37L59 58Q40 73 21 58Z','#a0b1ce')+E(40,67,16,12,'#8097b8')+muzzle(40,56,'#bac7da');y=40;
}else if(t==='lion'){
 b=P('M59 77Q79 78 70 58','none',col,5)+C(70,56,7,'#d77626')+E(40,73,23,16,col)+paws()+P('M40 9 48 15 60 12 63 23 73 28 69 40 75 50 66 57 65 70 52 70 40 77 28 70 15 70 14 57 5 50 11 40 7 28 17 23 20 12 32 15Z','#e78b26')+C(21,28,7,col)+C(59,28,7,col)+E(40,43,24,23,col)+muzzle();
}else if(t==='ostrich'){
 b=E(43,67,28,20,'#55476a')+E(55,68,16,14,col)+P('M30 81v10l-8 2m28-12v10l9 2','none','#f4a47c',4)+P('M28 63V32','none',col,11)+C(28,25,18,col)+P('M39 28 60 34 40 39','#ffc44b')+P('M18 10 15 4m12 5 1-6','none',col,3);x=28;y=23;gap=7;
}else if(t==='giraffe'||t==='gazelle'){
 const tall=t==='giraffe';b=E(46,73,26,13,col)+legs()+P('M23 72V32h15l7 40Z',col)+E(29,tall?25:37,19,17,col)+E(13,tall?15:28,9,5,col)+E(46,tall?15:28,9,5,col)+P(tall?'M22 12V5m15 7V5':'M22 24 16 4m21 20 8-20','none',tall?'#ae7245':'#665657',4)+muzzle(26,tall?34:46);if(tall){b+=C(22,4,4,'#ae7245')+C(37,4,4,'#ae7245');for(const [a,d]of[[29,50],[34,64],[48,68],[61,75]])b+=P(`M${a-4} ${d-3}l7-2 3 6-7 4-4-3Z`,'#c38a37');}else b+=P('M39 68 65 69','none',cream,4);x=27;y=tall?23:35;gap=7;
}else if(t==='zebra'||t==='cheetah'){
 b=P('M61 69Q78 59 73 78','none',col,4)+E(43,72,28,14,col)+legs()+P('M20 68V38h20l7 34Z',col)+E(30,34,22,22,col)+E(14,15,6,11,col)+E(46,15,6,11,col)+muzzle(24,49);
 if(t==='zebra')b+=P('M22 14 25 24m10-11-2 12M11 30l9 4m32-4-9 4M21 62l13 6m5-9 5 16m11-13 4 15m6-11 3 11','none',ink,4)+P('M42 18 49 56 41 59 37 18',ink);
 else b+=spots()+P('M18 35 19 43m21-8-2 8','none',ink,2);x=29;y=33;gap=8;
}else if(['siamese','persian','mainecoon','bengal','sphynx','scottishfold','ragdoll','tuxedo','calico','russianblue'].includes(t)){
 const fluffy=['persian','mainecoon','ragdoll'].includes(t);b=catBody(fluffy);
 if(t==='sphynx')b+=P('M15 37Q-2 5 7 3L33 26M47 26 73 3Q82 5 65 37',col)+P('M15 29 10 11 28 29M52 29 70 11 65 29',pink)+catHead(false);
 else if(t==='scottishfold')b+=P('M16 29Q4 17 12 12L32 24M48 24 68 12Q76 17 64 29',col)+catHead(false);
 else b+=catHead();
 if(t==='siamese')b+=P('M16 31 13 10 31 25M49 25 67 10 64 31','#66515d')+E(40,46,20,19,'#8d726b')+E(40,57,11,7,'#b6a099');
 if(t==='persian')b+=P('M15 34 6 42 12 48 5 55 15 61 18 70 30 66 40 73 50 66 62 70 65 61 75 55 68 48 74 42 65 34 60 56 20 56Z',col)+E(40,61,13,9,'#ffddd5');
 if(t==='mainecoon')b+=P('M12 16 9 2 24 15M56 15 71 2 68 16',col)+P('M15 48 7 54 14 59 11 65 24 67 40 77 56 67 69 65 66 59 73 54 65 48','#e8ad6f')+P('M30 23 33 32m7-11v10m10-8-3 9','none','#774a38',3);
 if(t==='bengal')b+=spots('#835229')+P('M24 28q-3-6 3-5q6 2 1 6m24-2q-3-6 3-5q6 2 1 6','none','#835229',2);
 if(t==='sphynx')b+=P('M29 28q11-5 22 0m-20 5q9-4 18 0M28 72q12 6 24 0','none','#d57d9b',1.5);
 if(t==='ragdoll')b+=E(22,35,9,15,'#7d87c4')+E(58,35,9,15,'#7d87c4')+P('M40 25 25 58Q40 70 55 58Z',cream);
 if(t==='tuxedo')b+=P('M40 26 31 50 21 57Q40 75 59 57L49 50Z',cream)+paws(cream);
 if(t==='calico')b+=E(20,33,10,16,'#4b4763')+E(58,37,11,17,'#ee8b38')+P('M40 25 30 57Q40 70 50 57Z',cream)+E(58,73,8,11,'#4b4763');
 if(t==='russianblue')b+=P('M16 35 40 21 64 35 57 57 40 66 23 57Z',col)+E(40,59,13,7,'#a0d4e7');
 b+=muzzle(40,57,t==='siamese'?'#b6a099':cream)+whiskers();y=43;
}else if(['yorkie','schnauzer','corgi','dalmatian','poodle','dachshund','husky','goldenretriever','shiba','pug'].includes(t)){
 const long=t==='dachshund',headX=long?24:40; x=headX;y=42;
 b=E(long?43:40,73,long?32:21,15,col)+P(long?'M16 77v12m15-12v12m25-12v12m13-12v12':'M26 75v13m28-13v13','none',col,long?6:10)+P(long?'M71 69q8-11 5-17':'M59 76q16-6 9-15','none',col,5);
 if(t==='yorkie')b+=E(42,72,20,13,'#69798d');
 if(['yorkie','corgi','husky','shiba'].includes(t))b+=P('M16 35 12 6 33 27M47 27 68 6 64 35',col)+P('M20 27 18 15 29 29M51 29 62 15 60 27',pink);
 else if(t==='pug')b+=P('M14 25 18 48 31 28M49 28 62 48 66 25','#68514d');
 else b+=E(headX-22,43,t==='dachshund'?8:9,22,t==='schnauzer'?'#242a33':col)+E(headX+22,43,9,22,t==='schnauzer'?'#242a33':col);
 b+=E(headX,42,t==='pug'?27:23,23,col);
 if(t==='yorkie')b+=P('M18 27 21 18 31 21 40 17 49 21 59 18 62 27 54 23 50 41 40 34 30 41 26 23Z','#f5d094')+P('M20 47 15 60 27 62 31 69 40 63 49 69 53 62 65 60 60 47Z','#ecc388');
 if(t==='schnauzer')b+=P('M17 34q11-10 18 0m10 0q7-10 18 0','none','#7b818b',4)+P('M19 49 13 60 22 59 23 67 32 64 40 72 48 64 57 67 58 59 67 60 61 49Z','#666d79')+E(40,53,9,7,'#454b58');
 if(t==='corgi'||t==='shiba')b+=P('M40 24 33 45 19 51 23 59 40 66 57 59 61 51 47 45Z',cream)+E(40,76,11,10,cream);
 if(t==='dalmatian')b+=E(20,37,8,15,ink)+E(62,45,7,20,ink)+C(53,26,5,ink)+C(52,74,6,ink)+C(28,70,4,ink);
 if(t==='husky')b+=P('M40 24 30 43 17 35 19 52 40 66 61 52 63 35 50 43Z',cream);
 if(t==='pug')b+=E(40,52,20,15,'#76615f')+P('M29 27q11-6 22 0','none','#a3866f',2);
 if(t==='poodle'){for(const [a,d,r]of[[15,45,10],[65,45,10],[25,21,11],[40,18,12],[55,21,11],[25,86,9],[55,86,9],[67,59,8]])b+=C(a,d,r,'#ffc3e3');}
 if(t==='goldenretriever')b+=P('M18 48 10 59 17 61 15 67 28 65 40 75 52 65 65 67 63 61 70 59 62 48Z','#ffe7a0');
 b+=muzzle(headX,56,t==='schnauzer'?'#777f8e':t==='pug'?'#76615f':cream);if(t==='dachshund')gap=8;
}else if(['unicorn','pegasus','centaur'].includes(t)){
 const human=t==='centaur';if(t==='pegasus')b+=wings();b+=P('M59 65Q83 53 73 85L60 78Z',human?'#92543e':'#c280ee')+E(45,72,27,13,col)+legs();
 if(human){b+=P('M19 65V43h23l5 22Z','#6dd4a2')+E(30,29,19,21,'#ffcfab')+P('M12 31Q6 3 30 5Q53 1 50 37L39 21 18 20 15 39Z','#99573d')+P('M19 46 10 62m31-16 10 12','none','#ffcfab',6);x=30;y=29;gap=8;}
 else{b+=P('M19 68V34h20l9 38Z',col)+P('M17 24 15 7 28 22M36 22 45 8 48 30',col)+E(31,35,20,23,col)+E(24,51,17,10,cream)+P('M20 24Q18 5 37 15Q60 11 52 51L42 57 44 27 34 31 31 21Z','#c280ee');if(t==='unicorn')b+=P('M28 17 37 1 40 22','#ffd36a')+P('M32 11 38 14','none','#e5a24d',1.5);x=29;y=35;gap=7;}
}else if(t==='dragon'){
 b=wings('#b39aee')+P('M57 77Q83 78 74 51Q65 72 56 64Z',col)+E(40,72,24,19,col)+paws()+E(40,74,13,15,'#ffdf84')+P('M18 28 13 10 30 22M50 22 67 10 62 28','#ffe5a2')+E(40,41,28,24,col)+E(40,57,24,12,'#8be8b7')+C(28,56,2,'#339d7a')+C(52,56,2,'#339d7a')+P('M34 18 40 6 46 18','#ffe5a2');y=40;gap=12;
}else if(t==='cheshire'){
 b=P('M54 76Q82 91 73 47Q69 33 62 48','none',col,12)+P('M68 47l8 2m-6 9 8 2m-7 9 6 3','none','#ec8acf',5)+catBody()+catHead()+P('M22 25l8 8m28-8-8 8M21 72h12m17 5h13','none','#ec8acf',5)+P('M20 53Q40 64 60 53Q54 73 40 71Q26 73 20 53',cream)+P('M27 58v8m9-6v10m9-10v10m9-12v8','none','#ac8ac4',1.3);y=41;
}else if(t==='werewolf'){
 b=E(40,72,27,18,col)+paws()+P('M14 37 8 8 31 25M49 25 72 8 66 37',col)+E(40,42,27,24,col)+P('M13 43 5 50 13 54 7 62 20 62 29 70 40 64 51 70 60 62 73 62 67 54 75 50 67 43 51 51 40 59 29 51Z','#bac7f8')+P('M27 58v7l5-4m16 0 5 4v-7',cream)+muzzle(40,55,'#d8dfff');
}else if(t==='fairy'||t==='elf'||t==='dwarf'){
 const skin=t==='elf'?'#ffd7b3':t==='dwarf'?'#f9c597':'#ffe0c7';if(t==='fairy')b+=wings('#baf8ed');
 b=P('M29 68v20m22-20v20','none',skin,5)+P(t==='dwarf'?'M20 51h40l5 31H15Z':'M30 49h20l16 31H14Z',col)+P('M25 56 13 68m42-12 12 12','none',skin,5)+P('M20 35 7 28 17 45M60 35 73 28 63 45',skin)+E(40,34,23,23,skin);
 if(t==='dwarf')b+=P('M16 30Q12 6 40 3Q68 7 64 30Z',col)+P('M18 45 14 56 22 55 24 65 40 74 56 65 58 55 66 56 62 45 52 51 40 47 28 51Z',cream)+P('M18 79h44','none','#6f4c5f',4)+P('M35 76h10v7H35Z','#ffd04f');
 else b+=P('M17 34Q9 8 33 10Q49 1 63 20L64 43 53 26 39 20 25 29 19 43Z',t==='elf'?'#668d50':'#cb6ecd');
 if(t==='fairy')b+=P('M67 61 72 43','none','#cf9c4e',2)+P('M72 35 74 41 80 42 75 46 76 52 71 48 66 51 67 45 63 41 69 41Z','#ffe887');
 if(t==='elf')b+=P('M17 20 49 1 61 22Z','#4eb995')+C(50,7,3,'#ffda6b');x=40;y=34;gap=9;
}else if(t==='flyingmonkey'){
 b=wings('#8eb8f4')+P('M55 80Q82 92 72 65','none',col,6)+E(40,72,19,19,col)+paws()+C(15,35,12,col)+C(65,35,12,col)+C(15,35,7,pink)+C(65,35,7,pink)+E(40,39,25,25,col)+P('M20 35Q20 20 33 30L40 35 47 30Q60 20 60 35L58 56Q40 71 22 56Z','#fff0c8')+P('M32 15q5-15 13-6l-2 8',col);y=41;
}else return null;
return {b,x,y,gap};
}
root.SORTIE_EXPANSION_SHAPES=shape;if(typeof module!=='undefined')module.exports=shape;
})(typeof window!=='undefined'?window:globalThis);
