"""Original 32-bar habitat compositions. Run with numpy and ffmpeg installed."""
from pathlib import Path
import numpy as np,wave,tempfile,subprocess,json,hashlib
ROOT=Path(__file__).resolve().parents[1]; RATE=24000
SCORES=[
('Cloverlight Dance',88,60,'major','flute',[0,5,3,4,0,2,3,4],[4,2,0,1,2,4,5,4,2,1,0,2,3,2,1,0]),
('Apricot Sunbeams',96,62,'major','marimba',[0,3,5,4,0,5,3,4],[0,2,4,6,5,4,2,3,4,2,1,0,2,3,1,0]),
('Lanterns in the Moss',82,62,'dorian','celesta',[0,3,6,4,0,5,3,4],[0,4,2,1,0,2,5,4,3,2,1,4,2,1,0,0]),
('Pearlwater Postcard',92,65,'major','marimba',[0,4,5,3,0,2,3,4],[2,4,5,4,2,0,1,2,4,6,5,2,3,2,1,0]),
('A Thousand Tiny Stars',76,64,'lydian','celesta',[0,1,5,4,0,3,1,4],[4,6,5,2,3,4,2,0,1,3,4,6,5,2,1,0]),
('Maple Tea at Four',86,57,'major','piano',[0,5,3,4,2,5,3,4],[2,1,0,4,5,4,2,1,3,2,0,2,1,4,1,0]),
('Snowbell Wishes',80,67,'major','bells',[0,3,0,4,5,2,3,4],[4,2,4,6,5,4,2,0,1,3,2,4,5,2,1,0]),
('Saffron Moonrise',94,62,'dorian','flute',[0,3,6,4,0,5,3,4],[0,1,2,4,3,2,1,0,4,5,4,2,3,1,2,0]),
('Cloudberry Carousel',98,65,'lydian','harp',[0,4,5,1,3,0,1,4],[0,4,5,6,4,2,3,4,5,6,8,6,5,4,2,0]),
('Moonflower Lullaby',74,60,'minor','piano',[0,5,3,6,0,3,5,4],[4,2,0,1,2,4,3,2,5,4,2,1,3,2,1,0]),
('Acacia Sunrise',98,62,'major','marimba',[0,4,3,0,5,3,2,4],[0,4,2,5,4,2,0,1,2,5,4,6,4,2,1,0]),
('Velvet Paw Waltz',90,65,'major','piano',[0,5,1,4,0,3,5,4],[2,4,3,2,0,1,2,4,6,5,3,2,4,2,1,0]),
('Willow Walkies',104,60,'major','flute',[0,3,4,0,5,2,3,4],[0,2,4,2,5,4,6,5,4,2,1,0,2,3,1,0]),
('Starlore Reverie',84,64,'lydian','celesta',[0,1,5,4,0,3,1,4],[0,3,4,6,5,4,2,1,4,6,8,6,5,3,2,0])]
results=[]
import sys
new_only='--new-only' in sys.argv
if new_only:results=json.loads((ROOT/'web/music/score-notes.json').read_text())['tracks'][:10]
for world,(title,bpm,tonic,mode,lead,prog,motif) in enumerate(SCORES):
 if new_only and world<10:continue
 scale={'major':[0,2,4,5,7,9,11],'dorian':[0,2,3,5,7,9,10],'lydian':[0,2,4,6,7,9,11],'minor':[0,2,3,5,7,8,10]}[mode]
 beat=60/bpm;seconds=128*beat;N=round(seconds*RATE);mix=np.zeros((N,2));rng=np.random.default_rng(7110+world)
 def pitch(d,o=0):return tonic+12*o+12*(d//7)+scale[d%7]
 def note(midi,start,duration,amp,kind,pan=0):
  release={'pad':.7,'flute':.2,'bass':.12}.get(kind,.4);d=duration+release;t=np.arange(round(d*RATE))/RATE;f=440*2**((midi-69)/12);phase=2*np.pi*f*t
  if kind=='flute':
   ph=phase+.028*np.sin(2*np.pi*5*t)*np.minimum(t/.3,1);v=np.sin(ph)+.15*np.sin(2*ph)+.045*np.sin(3*ph);env=np.minimum(t/.065,1)*np.exp(-t/(duration*2))*np.minimum(np.maximum(d-t,0)/release,1)
  elif kind=='pad':v=(np.sin(phase)+np.sin(phase*1.0015)+.18*np.sin(phase*2))/2.18;env=np.minimum(t/.32,1)*np.minimum(np.maximum(d-t,0)/release,1)
  elif kind=='bass':v=np.sin(phase)+.16*np.sin(phase*2);env=np.minimum(t/.025,1)*np.exp(-t/(duration*.65))*np.minimum(np.maximum(d-t,0)/release,1)
  else:
   hs={'piano':[(1,1),(2,.32),(3,.12),(4,.04)],'harp':[(1,1),(2,.2),(3,.1)],'marimba':[(1,1),(4,.17),(10,.025)],'celesta':[(1,1),(2,.3),(3,.1),(5,.04)],'bells':[(1,1),(2,.23),(2.76,.07),(4,.035)]}[kind]
   v=sum(a*np.sin(phase*h)*np.exp(-t*(.5+h*.25)) for h,a in hs);env=np.minimum(t/.008,1)*np.exp(-t/{'piano':.8,'harp':.6,'marimba':.35,'celesta':.75,'bells':1.1}[kind])*np.minimum(np.maximum(d-t,0)/.08,1)
  v=v*env*amp;ix=(np.arange(len(t))+round(start*RATE))%N;mix[ix,0]+=v*np.sqrt((1-pan)/2);mix[ix,1]+=v*np.sqrt((1+pan)/2)
 for bar in range(32):
  section=bar//8;local=bar%8;root=prog[local];start=bar*4*beat
  for deg in [root,root+2,root+4,root+6]:note(pitch(deg,-1),start,3.8*beat,.018,'pad',-.22 if deg%2 else .22)
  note(pitch(root,-2),start,1.6*beat,.075,'bass');note(pitch(root+4,-2),start+2*beat,1.4*beat,.048,'bass')
  for k,deg in enumerate([root,root+4,root+2,root+6,root+4,root+2,root+7,root+4]):
   if section==3 and local==7 and k>4:continue
   note(pitch(deg),start+k*.5*beat,.6*beat,.029 if k%2 else .037,'harp' if lead!='harp' else 'piano',-.42 if k%2 else .42)
  for k,pos in enumerate([0,1,2.5,3]):
   if local%2==1 and k==3:continue
   deg=motif[(local*2+k)%len(motif)]
   if section==1:deg+=2 if local<4 else 1
   if section==2 and k==2:deg+=7
   if section==3 and local>=6:deg=([3,2,1,0] if local==6 else [0,2,0,0])[k]
   note(pitch(deg,1),start+pos*beat,(1.4 if k==2 and local%2 else .76)*beat,.09 if lead=='flute' else .12,lead,.06)
  if section in [1,2] and local%2==1:note(pitch(root+4,1),start+3.5*beat,.7*beat,.035,'bells' if world in [4,6,8,9] else 'flute',-.35)
  if world in [0,1,3,5,7,8]:
   for off in [1,3]:
    tt=np.arange(int(.075*RATE))/RATE;v=np.convolve(rng.normal(0,1,len(tt)),np.ones(7)/7,'same')*np.exp(-tt/.018)*.025;ix=(np.arange(len(v))+round((start+off*beat)*RATE))%N;mix[ix,0]+=v*.7;mix[ix,1]+=v*.7
 dry=mix.copy()
 for delay,gain in [(.13,.12),(.23,.10),(.37,.08),(.51,.05)]:mix+=np.roll(dry[:,::-1],round(delay*RATE),axis=0)*gain
 mix=np.tanh(mix*1.25);mix*=.73/max(np.max(np.abs(mix)),1e-9);fade=int(.008*RATE);mix[:fade]*=np.linspace(0,1,fade)[:,None];mix[-fade:]*=np.linspace(1,0,fade)[:,None]
 target=ROOT/f'web/music/habitat-{world}.mp3'
 with tempfile.TemporaryDirectory() as temp:
  wav=Path(temp)/'score.wav'
  with wave.open(str(wav),'wb') as out:out.setparams((2,2,RATE,N,'NONE','not compressed'));out.writeframes((mix*32767).astype('<i2').tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','96k','-metadata',f'title={title}','-metadata','artist=Sortie-Tortie Original Score',str(target)],check=True)
 results.append({'habitat':world,'title':title,'bpm':bpm,'seconds':round(seconds,2),'lead':lead,'peak':.73,'rms':round(float(np.sqrt(np.mean(mix**2))),4),'sha256':hashlib.sha256(target.read_bytes()).hexdigest()});print(f'{world+1}/14 {title}',flush=True)
(ROOT/'web/music/score-notes.json').write_text(json.dumps({'version':'7.14.0','credits':'Original compositions and synthesized instruments. No third-party samples.','tracks':results},indent=2)+'\n')
(ROOT/'tests/v714-music-audit.json').write_text(json.dumps(results,indent=2)+'\n')
