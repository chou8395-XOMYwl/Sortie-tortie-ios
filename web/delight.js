/* Cozy victory copy and rescue milestones. */
(function(root){
const titles=[
 ['Soft and shell-steady!','A cozy little win!','Tucked in and sorted!','Gentle paws, great job!','A lovely little finish!','Slow, sweet, and done!','A calm-and-clever clear!','That felt just right!'],
 ['Shell yeah, that was lovely!','A golden little glow-up!','Tortie is twirling!','So tidy, so dreamy!','A bright and breezy finish!','Sweet moves, sleepy pro!','That was delightfully neat!','A soft sparkle of a clear!'],
 ['Shell-abration time!','Dreamy, speedy, lovely!','Three stars and a happy shell!','Absolutely glow-worthy!','That was meditative magic!','A starry little masterpiece!','Fast feet, calm heart!','Tortie is glowing with pride!']
];
const quips=['Tortie does a tiny happy wiggle.','The ribbons feel a little lighter already.','That clearing looks extra cozy now.','A gentle breath, a tidy board, and a happy shell.','One more sweet step along the trail.','Everything feels softer after a win like that.','Tortie would frame this moment with flowers if possible.','Another tiny bit of magic put right.'];
function victory(stars,level,moves){const tier=Math.max(1,Math.min(3,stars))-1,index=Math.abs(level*3+moves)%8;return {title:titles[tier][index],quip:quips[(index+level)%quips.length]};}
function pets(count){count=Math.max(0,Math.min(1120,Math.floor(Number(count)||0)));const goal=count<80?80:count<160?160:400;return {count,goal,value:Math.min(count,goal),remaining:Math.max(0,goal-count),birds:count>=80,cameo:count>=160,all:count>=400};}
root.SORTIE_DELIGHT={victory,pets,titles,quips};if(typeof module!=='undefined')module.exports=root.SORTIE_DELIGHT;
})(typeof window!=='undefined'?window:globalThis);
