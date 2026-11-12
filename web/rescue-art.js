/* Original storybook animals. Ten residents per habitat; no external image assets. */
(function(root){
 'use strict';
 const extraShapes=root.SORTIE_EXPANSION_SHAPES||(typeof require==='function'?require('./expansion-shapes.js'):()=>null);
 const shapes=root.SORTIE_SPECIES_SHAPES||(typeof require==='function'?require('./species-shapes.js'):()=>null);
 const data=[
 [['Clover rabbit','rabbit','#dfad89'],['Puddle duck','duck','#f0d169'],['Buttercup lamb','sheep','#f7eed8'],['Wildflower fawn','deer','#d6a47a'],['Pip field mouse','mouse','#c69c82'],['Honeybee','bee','#e8bd55'],['Pond frog','frog','#86b572'],['Daisy pony','horse','#bc8c6f'],['Garden butterfly','butterfly','#d69dc8'],['Little piglet','pig','#eaa7af']],
 [['Orchard fox','fox','#da9863'],['Ruby cardinal','cardinal','#aa7a62'],['Apricot tiger cub','tiger','#e39a62'],['Sky bluebird','bluebird','#72a9d0'],['Spotted woodpecker','woodpecker','#596776'],['Peach dormouse','mouse','#d8b088'],['Golden oriole','oriole','#e7bf4e'],['Apple chipmunk','chipmunk','#b9865d'],['Green parakeet','parakeet','#92bd70'],['White crane','crane','#f3f0dd']],
 [['Moss snail','snail','#b49bc2'],['Fern salamander','lizard','#91b97d'],['Chestnut hedgehog','hedgehog','#a27e64'],['Dewdrop frog','frog','#76b6a5'],['Velvet moth','moth','#cfacc3'],['Mushroom shrew','shrew','#b7a297'],['Glow beetle','beetle','#7ea4ab'],['Spotted fawn','deer','#cda07b'],['Hollow badger','badger','#96999b'],['Firefly','firefly','#c4bb6e']],
 [['Pearl seal','seal','#a5c2cd'],['Coral crab','crab','#df8d79'],['Sunny starfish','starfish','#e5b679'],['Ribbon seahorse','seahorse','#d7a0b8'],['Tiny octopus','octopus','#bf9dc8'],['Reef clownfish','fish','#eb9963'],['Tide dolphin','dolphin','#83b6ce'],['Harbor capybara','capybara','#b69a78'],['Sea otter','otter','#aa8d75'],['Green sea turtle','turtle','#81b395']],
 [['Rose axolotl','axolotl','#dfa8c4'],['Amethyst bat','bat','#a193bd'],['Crystal firefly','firefly','#9cbdd0'],['Cave lemur','lemur','#b6a3cf'],['Silver cave fish','fish','#a3cbd3'],['Pebble mole','mole','#a99ca5'],['Moon cave shrimp','shrimp','#d8a2ba'],['Gem spider','spider','#9a91bd'],['Cave gecko','gecko','#a8b896'],['Opal snail','snail','#94b7b2']],
 [['Maple squirrel','squirrel','#c78d61'],['Russet deer','deer','#bc9470'],['Acorn raccoon','raccoon','#93958f'],['Copper owl','owl','#b99577'],['Woodland porcupine','porcupine','#a48b70'],['Autumn red panda','redpanda','#c97d62'],['Brook beaver','beaver','#ae8c6a'],['Chestnut bear','bear','#b99978'],['Maple panda cub','panda','#d7d6d2'],['Harvest turkey','turkey','#ae8271']],
 [['Snow fox','fox','#e6e5df'],['Aurora narwhal','narwhal','#6d8294'],['Snowy owl','owl','#e7e7db'],['Polar cub','bear','#f2eadb'],['Snow hare','rabbit','#e6e7de'],['Little puffin','puffin','#63758a'],['Baby walrus','walrus','#b09c93'],['Reindeer calf','reindeer','#c1a791'],['Copper ermine','stoat','#e9e6db'],['Snow leopard','leopard','#d4d1c4']],
 [['Fennec fox','fennec','#e4c295'],['Dune camel','camel','#c6a273'],['Oasis gecko','gecko','#c1c493'],['Sand meerkat','meerkat','#c7ad86'],['Desert jerboa','jerboa','#d8bc94'],['Golden scarab','beetle','#bcaa6b'],['Tiny armadillo','armadillo','#b8a38e'],['Desert tortoise','turtle','#b1a475'],['Hummingbird','hummingbird','#86b7a3'],['Sand cat','cat','#d5bf98']],
 [['Cloud lamb','sheep','#ece8f4'],['Rainbow toucan','toucan','#667c9c'],['Peacock','peacock','#71b6b3'],['Little cockatoo','cockatoo','#f1e7ca'],['Violet swallow','swallow','#9292be'],['Rose flamingo','flamingo','#dda3b8'],['Cloud alpaca','alpaca','#e2cdbf'],['Dawn kingfisher','kingfisher','#74b9c8'],['Rainbow lorikeet','lorikeet','#90b68d'],['Golden eagle','eagle','#b3a17d']],
 [['Moon rabbit','rabbit','#c7bddc'],['Starry owl','owl','#a99ac0'],['Luna moth','moth','#a7c8b4'],['Moon kitten','cat','#a9a7c5'],['Sleepy koala','koala','#abaebc'],['Silver wolf pup','wolf','#a6adb9'],['Night skunk','skunk','#85839b'],['Twilight bat','bat','#ad97bb'],['Moon swan','swan','#eee5ec'],['Moonlit lynx','lynx','#bd9fc9']]
,
[["Savanna elephant", "elephant", "#81b6ed"], ["Zigzag zebra", "zebra", "#f9f5e8"], ["Sunshine lion", "lion", "#ffc434"], ["Rosy ostrich", "ostrich", "#ee75a5"], ["Golden cheetah", "cheetah", "#fba337"], ["Waterlily hippo", "hippo", "#a77ae5"], ["Forest gorilla", "gorilla", "#46577b"], ["Amber gazelle", "gazelle", "#d99a6d"], ["Acacia giraffe", "giraffe", "#f7d65b"], ["Lookout meerkat", "meerkat", "#cb8051"]],
[["Sapphire Siamese", "siamese", "#f2dcb2"], ["Marshmallow Persian", "persian", "#fff5ef"], ["Copper Maine Coon", "mainecoon", "#bd6a36"], ["Golden Bengal", "bengal", "#f9b426"], ["Peach Sphynx", "sphynx", "#f6a0b1"], ["Lilac Scottish Fold", "scottishfold", "#bba3e8"], ["Cloud Ragdoll", "ragdoll", "#9fd5f2"], ["Midnight Tuxedo", "tuxedo", "#34425b"], ["Confetti Calico", "calico", "#ffbd73"], ["Velvet Russian Blue", "russianblue", "#5988b0"]],
[["Toffee Yorkie", "yorkie", "#d99d55"], ["Black Mini Schnauzer", "schnauzer", "#353944"], ["Pumpkin Corgi", "corgi", "#fa953a"], ["Dotty Dalmatian", "dalmatian", "#f9f8ee"], ["Rose Poodle", "poodle", "#f69dc7"], ["Cocoa Dachshund", "dachshund", "#9b603b"], ["Frost Husky", "husky", "#79b6d9"], ["Honey Golden Retriever", "goldenretriever", "#f8ce58"], ["Maple Shiba", "shiba", "#db6e3e"], ["Biscuit Pug", "pug", "#dbbc91"]],
[["Petal Fairy", "fairy", "#fa84d4"], ["Emerald Dragon", "dragon", "#45d594"], ["Stardust Unicorn", "unicorn", "#f7eafa"], ["Cheshire Cat", "cheshire", "#aa70ed"], ["Clover Centaur", "centaur", "#cf8859"], ["Willow Elf", "elf", "#5ac7b3"], ["Ruby Dwarf", "dwarf", "#e66c63"], ["Moonbeam Werewolf", "werewolf", "#7586d9"], ["Cloud Pegasus", "pegasus", "#87dafa"], ["Flying Monkey", "flyingmonkey", "#e1b356"]]
 ];
 const vibrantPalettes=[["#b98aff", "#ffd52b", "#fff8df", "#f59b37", "#52c6e8", "#ffbe16", "#65d94a", "#fb68ac", "#6762ef", "#ff8eab"], ["#ff8438", "#e94b55", "#ffa921", "#319feb", "#273958", "#c8a1ff", "#ffcf27", "#b46d39", "#64d541", "#fffbea"], ["#b075ef", "#58d879", "#c07a36", "#25c5c7", "#fa7abc", "#ffb871", "#237de2", "#e9ac46", "#566c85", "#e7ef32"], ["#91dcf6", "#ff604b", "#ffca36", "#ff6aa8", "#a56aeb", "#ff8c22", "#329ee6", "#c78c4f", "#9d6841", "#35c49a"], ["#ff87c5", "#9d65ec", "#37d6df", "#e3beff", "#68b6fc", "#9b7dba", "#ffb35a", "#5854d9", "#a8e345", "#37bc9f"], ["#ffad26", "#ef8aaf", "#7eaddb", "#b59afa", "#9c6358", "#ed552c", "#4dc6aa", "#cc8e4d", "#fffbea", "#b73b81"], ["#56cbef", "#a77bfa", "#fff7da", "#ffb4cb", "#65dfba", "#263a62", "#b9754e", "#f4bd31", "#ef6c32", "#7d9eed"], ["#ffd58b", "#d99942", "#54d2ad", "#bd7c3f", "#e3a5cc", "#2dadd0", "#b77fb8", "#8fac36", "#19c8b5", "#f4bd51"], ["#f5dfff", "#26375c", "#12bbb5", "#fff8dc", "#8052df", "#ff6ba6", "#ffc4a0", "#20b6ef", "#50cf45", "#b68136"], ["#b7a0ff", "#f3ba37", "#7ae7c3", "#f37bb3", "#99c9dd", "#6473df", "#343a62", "#c352be", "#fcf4ff", "#ed9755"]];
 data.forEach((list,w)=>list.forEach((animal,i)=>animal[2]=vibrantPalettes[w]?.[i]||animal[2]));
 const actions={narwhal:'twirls a tiny tusk through sparkling water',rabbit:'bounces into the clover',duck:'splashes into a sparkling puddle',sheep:'skips beside Tortie',bee:'buzzes a happy thank-you',mouse:'offers Tortie a tiny flower',ladybug:'opens bright little wings',frog:'leaps into a joyful splash',horse:'prances in a happy circle',butterfly:'flutters around Tortie',pig:'wiggles a curly tail',fox:'bounds through the flowers',bird:'sings a bright little song',snail:'leaves a trail of sparkles',lizard:'scampers into the sunshine',hedgehog:'uncurls into a happy smile',moth:'dances around a flower',shrew:'pops up with a grateful squeak',beetle:'spreads shimmering wings',deer:'takes a little victory leap',badger:'gives Tortie a gentle nuzzle',firefly:'lights up the whole clearing',seal:'claps tiny flippers',crab:'does a sideways victory dance',starfish:'twirls among the bubbles',seahorse:'curls a happy little tail',octopus:'waves all eight arms',fish:'makes a sparkling splash',dolphin:'leaps over a wave',otter:'offers a smooth little pebble',turtle:'gives Tortie a shell bump',axolotl:'wiggles feathery gills',bat:'swoops in a joyful loop',cricket:'plays a cheerful tune',mole:'pops out to say hello',shrimp:'swims through a ring of bubbles',spider:'spins a tiny heart',gecko:'waves a sticky little paw',squirrel:'bounds toward the treetops',raccoon:'waves both little paws',owl:'ruffles fluffy feathers',porcupine:'shakes out soft little quills',redpanda:'curls a striped tail around Tortie',beaver:'splashes a broad little tail',bear:'gives Tortie a soft bear hug',turkey:'fans out beautiful feathers',penguin:'slides into a happy wobble',walrus:'wiggles a whiskery smile',reindeer:'tosses little antlers',stoat:'dances through the snow',leopard:'pounces into a pile of snow',fennec:'perks up enormous ears',camel:'trots toward the oasis',meerkat:'stands tall to thank Tortie',jerboa:'springs into the air',armadillo:'uncurls for a tiny hug',cat:'purrs beside Tortie',alpaca:'bounces on fluffy feet',koala:'climbs into a cozy hug',wolf:'howls a happy little song',skunk:'waves a splendid fluffy tail',swan:'opens shimmering wings',pangolin:'uncurls into the moonlight',tiger:'bounds into a proud little pounce',capybara:'wades over with a peaceful smile',lemur:'swings a striped tail in delight',panda:'rolls happily onto soft paws',lynx:'flicks tasseled ears in the moonlight'};
 const birds=new Set(['robin','cardinal','bluebird','woodpecker','oriole','parakeet','crane','sandpiper','goldfinch','puffin','toucan','peacock','cockatoo','swallow','flamingo','hummingbird','kingfisher','lorikeet','eagle']);
 const casts=data.map((list,w)=>list.map(([name,type,color],i)=>({id:`animal-${w}-${i}`,name,type,color,variant:i,action:actions[type]||(w>=10?'twirls with joy and snuggles beside Tortie':actions.bird)})));
 const e=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`,c=(x,y,r,fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`,p=(d,fill,stroke='',sw=2)=>`<path d="${d}" fill="${fill}"${stroke?` stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"`:''}/>`;
 function svg(world,index,freed){const a=casts[Math.max(0,Math.min(casts.length-1,world|0))][Math.max(0,Math.min(9,index|0))],t=a.type,col=a.color,cream='#fff2d7',ink='#51475d',pink='#edb0b9',dark='#716475';let b='',faceY=45,faceX=40,eyeGap=9;
 const face=(x,y,gap=9)=>e(x-gap,y,4.2,5.6,'#302b4b')+e(x+gap,y,4.2,5.6,'#302b4b')+e(x-gap,y+2,2.5,2.6,'#7650a1')+e(x+gap,y+2,2.5,2.6,'#7650a1')+c(x-gap-1.3,y-2,1.65,'#ffffff')+c(x+gap-1.3,y-2,1.65,'#ffffff')+c(x-gap+1.5,y+1.2,.8,'#fffaf1')+c(x+gap+1.5,y+1.2,.8,'#fffaf1')+e(x-gap-4,y+7,4.7,2.5,'#ff91b4')+e(x+gap+4,y+7,4.7,2.5,'#ff91b4')+(freed?p(`M${x-3} ${y+8}q3 4 6 0q0 6-3 6t-3-6`,'#ab426e')+e(x,y+11,1.8,1,'#ffb3ce'):p(`M${x-3} ${y+10}q3-2 6 0`,'none',ink,1.4));
 const feet=(color=col)=>e(29,87,10,5,color)+e(51,87,10,5,color);
 const body=(color=col)=>e(40,70,22,20,color)+e(40,72,13,14,cream)+feet(color);
 const roundhead=(color=col)=>e(40,43,25,23,color);
 const pointedears=(color=col)=>p('M17 32 17 9 34 25M46 25 63 9 63 33',color)+p('M21 26 21 17 29 27M51 27 59 17 59 26',pink);
 const roundears=(color=col)=>c(21,25,11,color)+c(59,25,11,color)+c(21,25,6,pink)+c(59,25,6,pink);
 const whiskers=()=>p('M27 53 15 50m12 7-12 2m38-6 12-3m-12 7 12 2','none',dark,1.3);
 const custom=extraShapes(t,col)||shapes(t,col);
 if(custom){b=custom.b;faceX=custom.x;faceY=custom.y;eyeGap=custom.gap;}else if(t==='rabbit'){
  b+=c(65,76,10,cream)+e(39,73,21,17,col)+e(24,87,14,6,col)+e(55,87,13,6,col)
   +p('M22 36Q13 1 25 3Q36 3 34 33Z',col)+p('M46 30Q45 0 62 8Q76 15 64 30L57 23 58 16 53 33Z',col)
   +p('M25 27 25 10M53 24Q53 10 61 15','none',pink,4)+e(40,48,26,24,col)+e(40,61,15,9,cream)
   +e(22,72,7,11,col)+e(57,72,7,11,col)+p('M37 57q3-4 6 0l-3 3Z','#e4699e');faceY=47;
 }else if(t==='mouse'){
  b+=p('M53 80Q78 89 73 65Q72 56 65 64','none','#f485b5',3)+e(40,77,16,13,col)+e(30,88,7,4,pink)+e(50,88,7,4,pink)
   +c(18,26,16,col)+c(62,26,16,col)+c(18,26,11,'#ffc4d9')+c(62,26,11,'#ffc4d9')
   +p('M15 46Q15 26 40 27Q65 26 65 46Q65 64 40 72Q15 64 15 46Z',col)+e(40,61,12,8,cream)+c(40,56,3.5,'#ed709d')+whiskers();faceY=47;eyeGap=11;
 }else if(t==='horse'){
  b+=p('M57 66Q81 49 72 85Q63 76 60 82Z','#a652d5')+e(41,73,24,13,col)
   +p('M22 76v12m13-10 3 10m12-10v10m10-12 5 10','none',col,7)
   +p('M19 90h7m10 0h7m4 0h7m9-2h7','none','#79469d',4)
   +p('M22 69 22 42 43 40 48 73Z',col)+p('M20 28 18 8 29 23M38 22 46 9 48 31',col)
   +e(34,37,20,23,col)+e(30,52,20,12,'#ffd5e9')
   +p('M19 29Q14 8 38 17Q57 15 53 45L44 54 44 30 35 34 34 23Z','#a652d5')
   +c(19,53,1.5,'#9a628d')+c(30,55,1.5,'#9a628d');faceX=30;faceY=37;eyeGap=7;
 }else if(t==='sheep'){
  b+=p('M26 76v12m28-12v12','none','#725c85',7);
  for(const [x,y,rr] of [[24,68,16],[40,75,17],[57,66,16],[19,46,13],[59,46,13],[25,28,13],[41,23,14],[55,28,13]])b+=c(x,y,rr,col);
  b+=e(40,49,19,24,'#8a73ad')+e(17,40,10,6,'#8a73ad')+e(63,40,10,6,'#8a73ad')+c(29,25,8,cream)+c(42,22,9,cream)+c(53,27,8,cream);faceY=46;
 }else if(t==='pig'){
  b+=p('M63 70q17-15 12 0-4 11-9 1','none',col,3)+e(40,72,29,19,col)
   +p('M19 80v9m13-8v8m17-8v8m12-9v9','none',col,7)+p('M16 91h7m6 0h7m10 0h7m5 0h7','none','#ce548e',3)
   +p('M19 37 11 16Q28 12 31 33M49 33Q52 12 69 16L61 37',col)+p('M16 20 23 31 26 19M54 19 57 31 64 20','#ffb9d1')
   +e(40,44,27,25,col)+e(40,59,16,10,'#f9629b')+e(34,58,2.5,4,'#b83b79')+e(46,58,2.5,4,'#b83b79');faceY=39;eyeGap=11;
 }else if(t==='duck'){
  b+=p('M17 66 4 56 10 78Z',col)+e(40,69,28,21,col)+e(34,71,17,12,'#fff5ac')+e(48,38,22,23,col)
   +p('M35 21Q29 7 41 14L47 20',col)+e(19,69,9,15,col)+p('M35 84 22 91h17m13-7 12 7H47','none','#ff9736',4)
   +e(52,50,14,6,'#ff9736');faceX=47;faceY=37;eyeGap=8;
 }else if(birds.has(t)||['duck','penguin','owl','swan','turkey'].includes(t)){
  const long=['crane','sandpiper','flamingo','swan'].includes(t),tiny=t==='hummingbird';
  if(t==='peacock'){for(let k=0;k<7;k++){let angle=(k-3)*.28,x=40+Math.sin(angle)*27,y=37-Math.cos(angle)*13;b+=e(x,y,8,22,'#27cbab')+e(x,y-7,4,7,'#336fe3')+c(x,y-8,2,'#e4cd78');}}
  if(t==='turkey'){for(let k=0;k<7;k++)b+=p(`M40 75Q${-7+k*15} ${10+Math.abs(k-3)*5} ${16+k*8} 30Q${22+k*7} 45 40 75` ,k%2?'#c79574':'#e1b882');}
  if(t==='swallow')b+=p('M33 79 21 96 42 86 61 96 48 76','#817dab');
  if(t==='parakeet'||t==='lorikeet')b+=p('M35 75 34 97 48 87 47 73','#639c91');
  if(long){b+=p('M35 71v17m13-17v17M30 89h10m3 0h10','none','#c69378',2.5)+e(43,63,22,15,col)+p('M28 65Q16 37 32 27Q49 20 46 40L42 60Z',col);faceX=31;faceY=33;eyeGap=5;b+=e(49,62,12,8,t==='flamingo'?'#cb7e9b':cream)+p('M19 36 4 41 21 42','#d8a766');}
  else{b+=p('M30 79v9m20-9v9M25 89h10m10 0h10','none','#c9a062',2.4)+e(40,62,25,25,col)+e(40,65,16,19,['woodpecker','penguin','puffin','owl','eagle'].includes(t)?cream:t==='robin'?'#dc9376':t==='bluebird'?'#efc791':cream)+e(40,38,23,21,col);faceY=37;
   b+=e(18,61,7,17,col)+e(62,61,7,17,col);
   if(['owl','puffin','woodpecker','penguin'].includes(t))b+=e(29,37,11,13,cream)+e(51,37,11,13,cream);
   if(t==='cardinal')b+=p('M25 24 38 6 45 23 50 15 53 31',col)+p('M22 35q18-10 36 0l-8 15H30Z','#986475');
   if(t==='woodpecker')b+=p('M24 26Q39 4 53 24Z','#ff3f63')+p('M17 55 26 62l-3 7-8-6m48-8-9 7 3 7 8-6',cream);
   if(t==='cockatoo')b+=p('M28 23 22 7 36 19 34 3 44 19 51 6 52 25','#e4c976');
   if(t==='eagle')b+=p('M19 35Q40 7 62 35L55 52 40 48 25 52Z',cream);
   if(t==='lorikeet')b+=e(40,37,21,20,'#5362eb')+e(40,64,15,17,'#ff9337');
   if(t==='kingfisher')b+=p('M23 25 35 14 55 25',col)+e(40,65,14,17,'#d9a075');
   if(t==='goldfinch')b+=p('M21 28Q40 13 59 28L54 33H26Z',dark)+p('M16 54 26 61 23 68 15 62M64 54 54 61 57 68 65 62',dark);
   if(t==='toucan')b+=p('M43 37Q78 20 76 43Q65 54 43 47Z','#ffd42e')+p('M64 30Q79 28 76 43L64 47Z','#ff754c');
   else if(t==='puffin')b+=p('M34 44 54 43 40 55Z','#e5a365')+p('M42 44 54 43 45 51Z','#e7cf83');
   else if(t==='hummingbird')b+=p('M52 40 78 33 55 44','#8a8179');
   else b+=p('M35 45 45 45 40 51Z','#dfb16e');
  }
 }else if(['butterfly','moth','bee','ladybug','beetle','firefly','cricket','spider'].includes(t)){
  if(['butterfly','moth'].includes(t)){b+=e(21,41,17,23,col)+e(59,41,17,23,col)+e(24,70,15,18,col)+e(56,70,15,18,col)+e(21,41,10,14,cream)+e(59,41,10,14,cream)+c(24,70,7,pink)+c(56,70,7,pink)+e(40,59,9,29,dark);faceY=37;eyeGap=4;b+=c(40,37,12,col);}
  else if(t==='spider'){b+=p('M25 51 10 36 5 45m20 15L6 55 3 66m23 2L9 76 7 87m48-36 15-15 5 9m-20 15 19-5 3 11m-23 2 17 8 2 11','none',col,5)+e(40,66,22,20,col)+c(40,43,19,col);faceY=44;}
  else{b+=p('M28 47 12 39m16 18L9 58m20 10L14 79m38-32 16-8M52 57l19 1m-20 10 15 11','none',dark,3);
   if(['bee','firefly'].includes(t))b+=e(21,42,13,18,'#dce9e4')+e(59,42,13,18,'#dce9e4');
   b+=e(40,65,22,25,col);if(t==='bee')b+=p('M20 58h40v8H20Zm3 17h34v8H23Z','#9b805a');if(t==='ladybug')b+=p('M40 43v45','none',dark,2)+c(29,56,5,dark)+c(52,62,5,dark)+c(30,76,4,dark);if(t==='beetle')b+=p('M40 45v45','none',cream,2)+p('M21 52q19 14 38 0','none',cream,2);if(t==='firefly')b+=e(40,78,15,12,'#f0d77b');if(t==='cricket')b+=p('M23 66 8 78 20 88m37-22 15 12-12 10','none',col,5);b+=c(40,35,17,col);faceY=35;eyeGap=6;}
  b+=p('M34 26 29 16m17 10 5-10','none',dark,2)+c(29,16,2,dark)+c(51,16,2,dark);
 }else if(t==='frog'){
  b+=e(40,72,23,18,col)+e(40,74,15,13,cream)+e(17,80,12,8,col)+e(63,80,12,8,col)+e(40,48,28,23,col)+c(24,31,11,col)+c(56,31,11,col)+e(24,32,7,8,cream)+e(56,32,7,8,cream);faceY=34;eyeGap=16;
 }else if(t==='snail'){
  b+=e(40,82,32,9,'#b6be8e')+c(48,61,24,col)+p('M52 76c-25 1-27-30-7-31 21-1 20 25 5 24-13-1-12-16-2-16','none',cream,3)+p('M16 79V47q0-12 12-12t12 12v32Z','#b5c294')+p('M21 39 17 26m17 13 5-13','none','#b5c294',5);faceX=28;faceY=49;eyeGap=6;
 }else if(['fish','dolphin','seahorse','shrimp'].includes(t)){
  if(t==='fish'){b+=p('M19 57 4 41v33Z',col)+e(43,56,28,24,col)+p('M31 35 40 22 52 35M32 78 42 88 52 77',col)+p('M32 35v42m20-41v39','none',cream,6);faceX=55;faceY=52;eyeGap=5;}
  if(t==='dolphin'){b+=p('M21 77Q5 46 31 31Q56 20 62 43L76 52 58 59Q50 78 26 76L15 90 11 77Z',col)+p('M33 33 39 17 48 34M39 64 51 80 50 58',col)+e(36,63,14,9,cream);faceX=43;faceY=44;eyeGap=6;}
  if(t==='seahorse'){b+=p('M38 56q-18 19 0 28 19 8 15-6-2-8-9-4','none',col,10)+p('M30 56 18 60 26 69 36 65',col)+p('M28 29 27 18 40 24 47 15 49 28',col)+e(41,41,19,19,col)+p('M53 37h19v10H52Z',col)+p('M36 58q8 5 7 13','none',cream,4);faceX=40;faceY=40;eyeGap=6;}
  if(t==='shrimp'){b+=p('M50 32q-35 4-27 37 8 24 30 6','none',col,17)+p('M53 75 69 70 65 87 50 83',col)+p('M26 50 15 43m12 19-16-2m22 13-16 6','none',cream,3)+c(47,34,15,col)+p('M49 23q9-14 20-8M44 22Q35 7 22 16','none',col,2);faceX=47;faceY=33;eyeGap=5;}
 }else if(t==='starfish'){b+=p('M40 18Q45 17 51 39L72 44Q78 47 58 62L61 85Q60 93 40 77L19 89Q13 91 21 62L4 47Q1 42 29 39Z',col)+e(40,55,16,18,'#f5d5a0');faceY=49;}
 else if(t==='crab'){b+=p('M20 64 7 68m15 5L9 82m51-18 13 4m-15 5 13 9','none',col,4)+p('M20 59 10 44m50 15 10-15','none',col,5)+p('M11 47Q-2 45 5 27L12 35 19 27Q24 43 11 47M69 47Q56 45 62 27L69 35 76 27Q83 43 69 47',col)+e(40,66,25,19,col)+p('M30 51V40m20 11V40','none',col,6);faceY=44;eyeGap=10;}
 else if(t==='octopus'){for(let k=0;k<4;k++)b+=p(`M${21+k*12} 66q-5 21 ${k<2?-10:10} 19`,'none',col,9);b+=e(40,47,27,30,col)+e(35,34,14,11,'#d9bfdc');faceY=49;}
 else if(t==='axolotl'){b+=p('M23 40 8 24m13 20L3 42m20 6L8 60m49-20 15-16m-13 20 18-2m-20 6 15 12','none',pink,6)+body()+e(40,43,26,23,col)+p('M57 71q23 13 7-10','none',col,7);}
 else if(t==='tiger'){
  // Tiger: round ears, broad shoulders, striped cheek tufts and a curling tail.
  b+=p('M57 78Q76 73 69 47Q66 37 59 44','none',col,10)
   +p('M67 64l7-5m-11 0 8-6','none','#65473e',3)
   +e(40,72,27,19,col)+e(40,75,15,13,cream)
   +e(22,86,10,6,col)+e(58,86,10,6,col)
   +c(20,27,10,col)+c(60,27,10,col)+c(20,27,5,pink)+c(60,27,5,pink)
   +e(40,42,26,23,col)+e(40,55,17,11,cream)
   +p('M34 20l3 12m9-12-3 12M18 37l11 7M62 37 51 44M18 51l10 2m34-2-10 2M25 69l6 7m24-7-6 7','none','#695044',3.5)
   +p('M37 53l3 4 3-4Z','#80544b')+p('M40 57v3m0 0-5 3m5-3 5 3','none','#80544b',1.4);
  faceY=41;eyeGap=10;
 }else if(t==='capybara'){
  // Capybara: broad low body, tiny round ears and unusually large blunt muzzle.
  b+=e(41,74,32,18,col)+e(18,85,11,6,'#9e8265')+e(63,85,11,6,'#9e8265')
   +c(20,28,7,col)+c(60,28,7,col)+c(20,28,3,pink)+c(60,28,3,pink)
   +e(40,45,28,25,col)+e(40,60,22,13,'#ddbc91')
   +e(34,58,8,6,'#e8c89d')+e(47,58,8,6,'#e8c89d')
   +c(40,53,3,'#715b4a')+p('M40 56v4m0 0-4 2m4-2 4 2','none','#715b4a',1.5);
  faceY=43;eyeGap=11;
 }else if(t==='lemur'){
  // Lemur: distinctive oversized eyes, long banded tail and pointed tufted ears.
  b+=p('M57 79Q78 76 70 45Q65 26 57 35','none','#5c5877',11)
   +p('M69 60l-10-3m9 14-10-3m13-20-9-2','none','#f6e9df',7)
   +e(40,72,21,19,col)+e(40,76,12,13,cream)+feet()
   +p('M19 39 8 13 28 24M52 24 72 13 61 40',col)
   +p('M17 32 13 20 24 31m33 0 10-11-5 13',pink)
   +e(40,44,26,25,col)
   +e(29,42,12,15,'#605678')+e(51,42,12,15,'#605678')
   +e(40,59,13,8,cream)+p('M37 54l3 4 3-4Z','#80617c');
  faceY=42;eyeGap=11;
 }else if(t==='panda'){
  // Panda: broad black legs/arms, fluffy white cheeks and unmistakable eye patches.
  b+=e(25,80,12,12,'#525365')+e(55,80,12,12,'#525365')
   +e(17,65,10,16,'#525365')+e(63,65,10,16,'#525365')
   +e(40,70,23,20,'#f4eee8')+e(40,73,14,14,cream)
   +c(19,26,12,'#535368')+c(61,26,12,'#535368')
   +e(40,43,26,24,'#f7f3e9')
   +e(29,42,10,13,'#55536b')+e(51,42,10,13,'#55536b')
   +e(40,58,13,10,cream)+c(40,54,4,'#575363');
  faceY=42;eyeGap=11;
 }else if(t==='lynx'){
  // Lynx: high ear tufts, full cheeks and a short bobbed tail.
  b+=e(40,73,24,18,col)+e(25,86,10,5,col)+e(55,86,10,5,col)
   +p('M18 37 11 8 29 26M51 26 69 8 62 37',col)
   +p('M16 23 12 4m48 19 8-19','none','#6a577a',3)
   +e(40,44,27,23,col)+e(22,57,12,11,cream)+e(58,57,12,11,cream)
   +e(40,57,12,8,cream)+p('M38 52l2 3 2-3Z','#80617c')
   +p('M25 58 14 54m11 8-13 1m43-5 12-4m-12 8 13 1','none','#6a577a',1.5);
  faceY=43;eyeGap=10;
 } else if(['lizard','gecko','turtle','armadillo','pangolin'].includes(t)){
  b+=p('M58 70Q84 55 69 46','none',col,8)+body();
  if(t==='turtle'||t==='armadillo'||t==='pangolin'){b+=e(40,67,25,22,col)+e(40,64,19,18,t==='turtle'?'#789d7e':cream)+p('M26 55h28M23 65h34M26 75h28','none',col,2);if(t==='turtle')b+=p('M40 47v34M26 55l28 20M54 55 26 75','none',col,2);}
  b+=e(40,38,22,20,col);faceY=37;
  if(t==='gecko')b+=p('M22 66 9 68m3-5v10m46-7 13 2m-3-5v10','none',col,4)+c(29,26,3,cream)+c(49,23,2,cream);
  if(t==='lizard')b+=c(27,62,3,'#ddca7e')+c(50,72,4,'#ddca7e')+c(38,22,3,'#ddca7e');
 }else if(t==='bat'){b+=p('M29 45Q14 22 3 34L7 66Q14 53 20 66L30 74M51 45Q66 22 77 34L73 66Q66 53 60 66L50 74',col)+p('M12 39 26 59M68 39 54 59','none',cream,1.8)+body()+pointedears()+roundhead();}
 else if(['seal','walrus','otter'].includes(t)){b+=e(40,68,23,22,col)+e(17,74,12,7,col)+e(63,74,12,7,col)+p('M32 86 22 94 41 90 59 94 49 84',col)+roundhead()+e(40,53,15,10,cream)+whiskers();if(t==='walrus')b+=p('M33 54 33 71q4 3 5-17m5 0 1 17q4 3 4-17',cream);}
 else{
  if(['squirrel','redpanda','raccoon','skunk','beaver','stoat'].includes(t)){b+=p('M54 76Q84 35 60 27Q43 26 55 43Q66 54 49 73Z',t==='skunk'?dark:col);if(t==='beaver')b+=e(61,77,12,17,dark);else b+=p('M62 34 58 40m8 6-8 3m5 10-9 1','none',cream,4);}
  if(['hedgehog','porcupine'].includes(t)){b+=p('M14 71 9 56 15 50 9 38 20 34 20 20 31 26 40 13 49 26 61 20 61 34 72 39 65 50 72 58 65 76Z',dark);}
  b+=body();
  if(['rabbit','jerboa'].includes(t))b+=e(27,21,8,22,col)+e(53,21,8,22,col)+e(27,18,4,15,pink)+e(53,18,4,15,pink);
  else if(['fox','fennec','cat','wolf','leopard','redpanda','tiger','lemur'].includes(t))b+=t==='fennec'?p('M16 39 6 5Q26 3 33 32M47 32Q54 3 74 5L64 39',col)+p('M17 30 13 13 27 31M53 31 67 13 63 30',pink):pointedears();
  else if(['deer','reindeer','horse','camel','alpaca'].includes(t))b+=e(19,30,8,14,col)+e(61,30,8,14,col);
  else b+=roundears();
  if(t==='deer'||t==='reindeer')b+=p('M26 25 22 8m0 6-8-4m41 15L59 8m0 6 8-4','none','#a58a6c',3);
  b+=roundhead();
  if(t==='alpaca')b+=e(40,40,19,26,col);
  if(['fox','fennec','wolf','redpanda','tiger','lemur'].includes(t))b+=p('M17 39Q26 43 40 58Q54 43 63 39L58 57Q40 72 22 57Z',cream);
  if(['badger','raccoon','skunk'].includes(t))b+=p('M18 38Q40 28 62 38L59 50 21 50Z',dark)+p('M36 21h8l-1 33h-6Z',cream);
  if(['mouse','shrew','mole'].includes(t)){b+=e(40,54,t==='shrew'?17:11,9,cream)+c(40,53,3,pink);if(t==='shrew')b+=p('M22 43 10 53 26 57',col);}
  if(['pig','horse','camel','alpaca','meerkat'].includes(t))b+=e(40,56,14,10,t==='pig'?pink:cream)+c(35,56,1.5,dark)+c(45,56,1.5,dark);
  if(t==='pig')b+=p('M60 71q14-11 11 1-3 8-8 1','none',col,3);
  if(t==='sheep'||t==='alpaca'){for(let i=0;i<5;i++)b+=c(20+i*10,27+(i%2? -3:0),9,cream);b+=e(40,48,17,17,col);}
  if(t==='koala')b+=c(17,28,13,cream)+c(63,28,13,cream)+e(40,48,6,9,dark);
  if(t==='chipmunk')b+=p('M37 21h6v36h-6Z',cream)+p('M20 34 27 51m33-17-7 17','none',dark,3);
  if(t==='leopard')for(const [x,y]of [[25,29],[55,29],[20,48],[61,48],[25,69],[56,73]])b+=c(x,y,3,dark);
  if(t==='tiger'){for(const x of [22,31,40,49,58])b+=p(`M${x} 27v43`,'none',dark,2.2);b+=p('M18 39h7m30 0h7M22 74h6m25 0h6','none',dark,2);}
  if(t==='panda')b+=c(22,28,11,dark)+c(58,28,11,dark)+e(31,45,8,10,dark)+e(49,45,8,10,dark)+e(40,51,14,12,cream);
  if(t==='lemur')b+=p('M54 76Q84 35 62 30Q53 28 56 38Q60 49 51 62','none','#ffffff',3)+p('M55 76Q84 35 61 30Q48 28 55 42Q62 55 50 73Z','none',dark,7)+e(40,55,15,11,cream);
  if(t==='capybara')b+=e(40,55,17,11,cream)+e(20,30,5,7,col)+e(60,30,5,7,col);
  if(t==='deer')b+=c(27,65,2,cream)+c(52,65,2,cream)+c(55,73,2,cream);
  if(t==='horse')b+=p('M32 22Q40 9 50 22L43 35 36 28 30 34Z',dark);
  if(['cat','leopard','stoat','tiger','capybara'].includes(t))b+=whiskers();
  if(t==='beaver')b+=p('M34 57h12v8H34Z',cream)+p('M40 57v8','none',dark,1);
 }
 b+=face(faceX,faceY,Math.max(6,eyeGap));
 let out=`<svg data-resident="${a.id}" data-species="${t}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 100" aria-hidden="true" focusable="false"><ellipse cx="40" cy="93" rx="26" ry="4" fill="#78677c" opacity=".15"/><g${freed?'':' style="opacity:.98"'}>${b}</g>${freed?p('M68 12l2 5 5 2-5 2-2 5-2-5-5-2 5-2Z','#edd58e'):p('M9 71q29 14 62-3','none','#b39acb',3)+p('M12 73q-8-19 1-31m55 31q8-19-1-31','none','#b39acb',2)}</svg>`;
 return root.SORTIE_SOFT_ART?root.SORTIE_SOFT_ART(out):out;
 }
 const api={casts,svg};root.SORTIE_RESCUE_ART=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
