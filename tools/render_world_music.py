"""Render the game's original score into 17 normalized, loopable media tracks."""
from pathlib import Path
import re,ast,math,wave,tempfile,subprocess,json
import numpy as np
p=Path(__file__).resolve().parents[1];s=(p/'web/whimsy-audio.js').read_text()
def arr(n):return ast.literal_eval(re.search(r'const '+n+r'=(\[.*?\]);',s,re.S)[1])
motifs,tempos,roots,leads,prog=[arr(n) for n in ['motifs','TEMPOS','ROOTS','LEADS','PROG']]
folder=p/'web/music';folder.mkdir(exist_ok=True);rate=22050;results=[]
for w in range(17):
 step=60/tempos[w]/2;length=64*step;count=round(length*rate);mix=np.zeros(count)
 def note(n,t,d,a,kind='sine'):
  time=np.arange(round((d+.09)*rate))/rate;f=440*2**((n-69)/12);phase=2*np.pi*f*time
  sound=np.sin(phase) if kind=='sine' else 2/np.pi*np.arcsin(np.sin(phase))
  env=np.minimum(time/.017,1)*np.exp(-time/(d*.42));env*=np.minimum(np.maximum(d+.09-time,0)/.06,1)
  np.add.at(mix,(np.arange(len(time))+round(t*rate))%count,sound*env*a)
 t=0;swing=1.06 if w in [5,7] else 1
 for i in range(64):
  k=i%16;bar=i//16;m=motifs[w][k];chord=roots[w]-12+prog[w][bar];scale=[0,2,3,7,9] if w in [2,3,8,12,16] else [0,2,4,7,9]
  if m>=0:
   melody=roots[w]+scale[m%5]+12*(m//5);note(melody,t,.52 if w==12 else .30,.052,leads[w])
   if k in [3,7,11,15] and w%3==0:note(melody+12,t+.06,.18,.016)
  if k%4==0:note(chord,t,.53,.045)
  if k%4==2:note(chord+7,t,.34,.027,'triangle')
  if k%8==0:note(chord+12,t,.9,.020)
  if w>=14 and k%2:note(chord+19,t,.11,.010,'triangle')
  if k%2:note(chord+19,t,.12,.018,'triangle')
  if k%4==0:note(chord-12,t,.14,.055)
  if k%4==2:note(chord+24,t,.055,.012,'triangle')
  t+=step*(swing if k%2 else 2-swing)
 mix*=.72/max(abs(mix));pcm=(mix*32767).astype('<i2')
 with tempfile.TemporaryDirectory() as tmp:
  wav=Path(tmp)/'track.wav'
  with wave.open(str(wav),'wb') as out:out.setparams((1,2,rate,len(pcm),'NONE','not compressed'));out.writeframes(pcm.tobytes())
  subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i',str(wav),'-codec:a','libmp3lame','-b:a','64k',str(folder/f'world-{w}.mp3')],check=True)
 results.append({'world':w,'seconds':round(length,2),'rms':round(float(np.sqrt(np.mean(mix**2))),4),'peak':round(float(max(abs(mix))),3)})
(p/'tests/music-assets.json').write_text(json.dumps(results,indent=2));print('Rendered 17 original tracks')
