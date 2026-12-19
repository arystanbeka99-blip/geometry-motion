import numpy as np, wave, json, sys, os
SR=44100
def load(p):
    w=wave.open(p);a=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768;return a
durs={l.split()[0]:float(l.split()[1]) for l in open('durs.txt')}
# ---- timeline ----
T=0.4; events=[('intro',T)]; T+=durs['intro']+0.6
qs=[]
for i in range(1,13):
    q=f'q{i}';a=f'a{i}'
    st=T; events.append((q,st))
    think=st+durs[q]+0.25
    rev=think+5.0
    events.append((a,rev+0.15))
    end=rev+max(2.2,durs[a]+1.0)
    qs.append(dict(start=round(st,3),think=round(think,3),reveal=round(rev,3),end=round(end,3)))
    T=end
outro=T+0.3; events.append(('outro',outro))
DUR=round(outro+durs['outro']+1.6,2)
N=int(DUR*SR)
voice=np.zeros(N,np.float32)
for name,t in events:
    a=load(name+'.wav');s=int(t*SR);voice[s:s+len(a)]+=a[:max(0,N-s)]
# ---- sfx ----
sfx=np.zeros(N,np.float32)
def add(buf,t,sig):
    s=int(t*SR);e=min(N,s+len(sig));buf[s:e]+=sig[:e-s]
def tone(f,d,amp,decay=8,harm=(1,)):
    tt=np.arange(int(d*SR))/SR;env=np.exp(-decay*tt)*np.minimum(1,tt*400)
    return amp*env*sum(np.sin(2*np.pi*f*h*tt)/(k+1) for k,h in enumerate(harm))
tick=lambda hi=False:tone(1800 if hi else 1200,0.07,0.25,60)
for q in qs:
    for k in range(5):add(sfx,q["think"]+k,tick(k==4))
    add(sfx,q['reveal'],tone(1046.5,1.2,0.22,3.5,(1,2,3)));add(sfx,q['reveal'],tone(1568,1.0,0.12,4))
    add(sfx,q['start'],tone(660,0.12,0.12,25))
# whoosh-ish intro and outro chime
for k,f in enumerate([523.25,659.25,783.99,1046.5]):add(sfx,outro+durs['outro']+0.1+k*0.12,tone(f,0.6,0.18,5,(1,2)))
# ---- music ----
bpm=100;beat=60/bpm
chords=[[261.63,329.63,392.0],[196.0,246.94,293.66],[220.0,261.63,329.63],[174.61,220.0,261.63]]
mus=np.zeros(N,np.float32)
nb=int(DUR/beat)+1
for b in range(nb):
    ch=chords[(b//4)%4]
    f=ch[[0,1,2,1][b%4]]
    add(mus,b*beat,tone(f*2,0.5,0.10,6,(1,2)))
    if b%4==0:add(mus,b*beat,tone(ch[0]/2,1.8,0.12,1.5,(1,2)))
# duck under voice
env=np.abs(voice);k=int(0.15*SR);env=np.convolve(env,np.ones(k)/k,'same')
duck=np.clip(1-env*8,0.35,1)
mix=voice*1.0+sfx+mus*duck*0.9
# think time: music softer to focus
mix=mix/ max(1,np.abs(mix).max()/0.95)
out=(mix*32767).astype(np.int16)
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes(out.tobytes());w.close()
# mouth envelope per frame (30fps) from voice
fps=30;hop=SR//fps
mouth=[int(min(9,np.sqrt(np.mean(voice[i*hop:(i+1)*hop]**2))*60)) for i in range(int(DUR*fps))]
txt={l.split('|')[0]:l.strip().split('|')[1] for l in open('lines.txt')}
subs=[[round(t,3),round(t+durs[n],3),txt[n]] for n,t in events]
TL=dict(dur=DUR,intro=[0.4,0.4+durs['intro']],outro=[outro,outro+durs['outro']],qs=qs,subs=subs,mouth=''.join(map(str,mouth)))
open('../timeline.js','w').write('window.TL='+json.dumps(TL,ensure_ascii=False)+';')
json.dump(dict(dur=DUR,intro=[0.4,0.4+durs['intro']],outro=[outro,outro+durs['outro']],qs=qs,mouth=''.join(map(str,mouth))),open('../timeline.json','w'))
print('DUR',DUR,'outro',outro)
