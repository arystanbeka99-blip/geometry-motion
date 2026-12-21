import numpy as np, wave, json
SR=44100
def load(p):
    w=wave.open(p);return np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
durs={l.split()[0]:float(l.split()[1]) for l in open('durs.txt')}
txt={l.split('|')[0]:l.strip().split('|')[2] for l in open('lines.txt')}
gap={'s1':0.8,'s2':0.8,'s3':0.9,'s4':0.9,'s5':1.4,'s6':0.9}
T=0.5;events=[];sc=[]
for n in ['s1','s2','s3','s4','s5','s6','s7']:
    events.append((n,T));sc.append(T-0.3 if n!='s1' else 0);T+=durs[n]+gap.get(n,0)
DUR=round(T+3.2,2)
N=int(DUR*SR)
voice=np.zeros(N,np.float32)
for n,t in events:
    a=load(n+'.wav');s=int(t*SR);voice[s:s+len(a)]+=a[:N-s]
def add(buf,t,sig):
    s=int(t*SR);e=min(N,s+len(sig));buf[s:e]+=sig[:e-s]
def tone(f,d,amp,decay=8,harm=(1,)):
    tt=np.arange(int(d*SR))/SR;env=np.exp(-decay*tt)*np.minimum(1,tt*400)
    return amp*env*sum(np.sin(2*np.pi*f*h*tt)/(k+1) for k,h in enumerate(harm))
def whoosh(d=0.45,amp=0.10):
    n=int(d*SR);x=np.random.default_rng(1).standard_normal(n).astype(np.float32)
    k=60;x=np.convolve(x,np.ones(k)/k,'same');env=np.sin(np.pi*np.arange(n)/n)**2
    return amp*3*x*env
sfx=np.zeros(N,np.float32)
for t in sc[1:]:add(sfx,t,whoosh())
# level chimes (s3)
s3=dict(events)['s3']
for k,f in enumerate([659.25,783.99,1046.5]):add(sfx,s3+1.9+k*1.0,tone(f,0.5,0.14,6,(1,2)))
# class lights up (s5): 30 quick pops
s5=dict(events)['s5']
for k in range(30):add(sfx,s5+1.6+k*0.05,tone(700+k*25,0.1,0.06,30))
for k,f in enumerate([523.25,659.25,783.99,1046.5]):add(sfx,dict(events)['s7']+durs['s7']+0.2+k*0.12,tone(f,0.7,0.16,5,(1,2)))
# music: upbeat, 112 bpm, I-V-vi-IV in C
bpm=112;beat=60/bpm
chords=[[261.63,329.63,392.0],[196.0,246.94,293.66],[220.0,261.63,329.63],[174.61,220.0,261.63]]
mus=np.zeros(N,np.float32)
for b in range(int(DUR/beat)+1):
    ch=chords[(b//4)%4]
    for h in range(2):
        f=ch[[0,2,1,2,0,1,2,1][(2*b+h)%8]]
        add(mus,b*beat+h*beat/2,tone(f*2,0.35,0.07,9,(1,2)))
    if b%2==0:add(mus,b*beat,tone(ch[0]/2,1.0,0.11,2.5,(1,2)))
    add(mus,b*beat,tone(90,0.12,0.10,30))  # soft kick
env=np.convolve(np.abs(voice),np.ones(int(0.15*SR))/int(0.15*SR),'same')
duck=np.clip(1-env*8,0.35,1)
fade=np.minimum(1,(N-np.arange(N))/(1.2*SR))
mix=(voice+sfx+mus*duck)*fade
mix/=max(1,np.abs(mix).max()/0.95)
w=wave.open('mix.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype(np.int16).tobytes());w.close()
subs=[[round(t,3),round(t+durs[n],3),txt[n]] for n,t in events]
TL=dict(dur=DUR,scenes=[round(x,3) for x in sc],ev={n:round(t,3) for n,t in events},subs=subs)
open('../timeline.js','w').write('window.TL='+json.dumps(TL,ensure_ascii=False)+';')
print(TL['dur'],TL['scenes'])
