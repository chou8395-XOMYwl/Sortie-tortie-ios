/* Cozy rescue campaign progression; eight cleared puzzles free one friend. */
(function(r){
const chapters=[
 'A sleepy ribbon spell has settled over Clover Commons. Stroll through the clover, breathe deep, and help ten tiny friends feel light again.',
 'Apricot Orchard is glowing softly at golden hour. Follow the fluttering ribbons and guide its bright little residents back into the sunshine.',
 'Mushroom Hollow is all lantern glow and hush. Wander gently beneath the caps and help each shy forest friend wiggle free.',
 'Pearlwater Coast hums with salt air and slow waves. Untangle the shoreline spell and let the sea breeze carry happy splashes home again.',
 'Crystal Caverns twinkle like a bedtime story. Follow the shimmer, loosen the knots, and bring courage back to every cave friend.',
 'Maplewood Vale is cozy, golden, and waiting for a little kindness. One by one, help its woodland neighbors return to warm leaf-pile joy.',
 'Snowbell Summit has gone still beneath the spell. Leave soft tracks in the snow and bring warmth, laughter, and little happy hops back to the lodge trail.',
 'Saffron Sands glows with calm desert light. Drift from dune to oasis, following tiny footprints until each traveler feels free again.',
 'Cloudberry Isles float like a dream above the world. Help every winged and woolly friend find their rhythm so the sky can feel playful again.',
 'Moonflower Gardens is the last and gentlest chapter. Tangle is waiting among the moonblooms, and this journey is about healing the wish with love.',
 'Beyond the old ribbon trail lies Golden Savannah. Tortie and Tangle travel together now, helping elephants, lions, and their neighbors untangle the last wandering wisps of the spell.',
 'Purrlight Village glows with rooftop lanterns and sleepy sunbeams. Ten very different cats are waiting for a gentle paw, a soft purr, and a place in Tortie’s growing circle of friends.',
 'At Wagging Willow, every path ends in a wagging tail. Tortie and Tangle follow playful pawprints through blossom gardens, freeing ten loyal friends for the biggest park picnic yet.',
 'Starlore Sanctuary shimmers beyond a rainbow gate. Fairies, dragons, and storybook friends have gathered here; together, Tortie and Tangle will turn every lingering ribbon into a wish for kindness.'
];
const finales=[
 'Clover Commons feels sunny and soft again. Picnic blankets are out, petals are dancing, and a new ribbon trail glows toward Apricot Orchard.',
 'The orchard rustles with birdsong and warm breezes. Tortie finds a note from Tangle tucked beside an apricot basket: “I only wanted everyone to stay.”',
 'Lanterns sway, frogs chirp, and Mushroom Hollow feels brave again. Tortie keeps Tangle\'s note close and follows the next glimmer onward.',
 'The coast sparkles with playful splashes and shell songs. Tortie smiles: friendship feels happiest when it has room to roam.',
 'Crystal light dances over the cavern walls. In one reflection, Tortie sees Tangle looking lonely, and the journey becomes even more tender.',
 'Maplewood Vale gathers around Tortie in a cozy ring of friends. Beneath the leaves, there is already a place waiting for Tangle too.',
 'Warm pawprints cross the snow toward the next path. Snowbell Summit is laughing again, and Tortie knows the story is leading closer to home.',
 'The oasis blooms with gold and green. Tortie writes in the sand, “You can still come home, even after wandering.”',
 'The birds lift Tortie\'s message into the sky and carry it all the way to Moonflower Gardens, where the last ribbon is waiting to soften.',
 'Tangle whispers, “I was afraid everyone would leave.” Tortie gives the gentlest hug. “Love doesn\'t have to hold on so tightly.” Together, they loosen the last ribbon, let the wish breathe, and welcome every friend home.',
 'Golden Savannah rings with happy trumpets and tiny roars. Under an acacia tree, Tangle ties a ribbon into a gift bow instead of a knot. A warm breeze points the way to a village full of purrs.',
 'The rooftops of Purrlight Village sparkle with lanterns. Cats curl up together, and Tortie learns that every friend can have a different way of saying thank you.',
 'Wagging Willow bursts into a joyful parade of paws. Tangle throws the first ball, Tortie leads the picnic, and a rainbow doorway opens beyond the willows.',
 'The sanctuary glows with dragon lanterns and fairy light. Tortie and Tangle send their kind wishes across all fourteen habitats. Every friend is home, every story belongs, and there is always room for one more adventure.'
];
const arcTitles=[
 ['Morning Dew','Petal Paths','Ribbon Riddle','Homecoming Picnic'],
 ['Sunrise Market','Songbird Grove','Golden Maze','Apricot Glow'],
 ['Lantern Trail','Mossy Hideaway','Whispering Hollow','Glow-Home Dance'],
 ['Shell Path','Tidepool Drift','Seafoam Secret','Sunset Splash'],
 ['Echo Pool','Shimmer Steps','Glimmer Grotto','Crystal Calm'],
 ['Leafy Lane','Acorn Hideout','Maple Mystery','Harvest Home'],
 ['Frosty Steps','Lodge Lights','Snowy Secret','Bell-Song Home'],
 ['Warm Dunes','Palm Shade','Starlit Ruins','Oasis Bloom'],
 ['Cloud Path','Balloon Breeze','Sky Garden','Rainbow Roost'],
 ['Moonlit Steps','Silver Arbor','Wish Garden','Soft Reunion'],
 ['Acacia Sunrise','Waterhole Wonders','Golden Grasslands','Savannah Serenade'],
 ['Sunbeam Steps','Yarn Garden','Lantern Rooftops','Purrfect Homecoming'],
 ['Pawprint Path','Blossom Park','Willow Picnic','Happy Tails Parade'],
 ['Rainbow Gate','Dragon Lanterns','Enchanted Library','A Thousand Kind Wishes']
];
const has=(s,n)=>s instanceof Set?s.has(n):s.includes(n);
function freed(s,w,i){return Array.from({length:8},(_,j)=>w*80+i*8+j+1).every(n=>has(s,n));}
function count(s,w){return Array.from({length:10},(_,i)=>freed(s,w,i)).filter(Boolean).length;}
function next(s,w){for(let i=0;i<10;i++)if(!freed(s,w,i))return {index:i,level:w*80+(i+1)*8,remaining:Array.from({length:8},(_,j)=>w*80+i*8+j+1).filter(n=>!has(s,n)).length};return null;}
function arc(world,level){const local=((level-1)%80);const index=Math.max(0,Math.min(3,Math.floor(local/20)));return arcTitles[world]?.[index]||['Arrival','Discovery','Mystery','Restoration'][index];}
const api={chapters,finales,arcTitles,arc,freed,count,next};r.SORTIE_RESCUE=api;if(typeof module!=='undefined')module.exports=api;
})(typeof window==='undefined'?globalThis:window);
