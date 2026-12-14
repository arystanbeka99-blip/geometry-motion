import numpy as np, wave, sys
SR=44100; DUR=50.0
A=sys.argv[1]
STARTS=[0.5,6.32,14.76,19.70,25.25,30.19,36.31]
def readwav(p):
    w=wave.open(p); sr=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16).astype(np.float32)/32768
    if sr!=SR: t=np.arange(int(len(x)*SR/sr))/SR; x=np.interp(t,np.arange(len(x))/sr,x)
    return x
N=int(DUR*SR); voice=np.zeros(N,np.float32)
for i,s in enumerate(STARTS):
    x=readwav(f"{A}/l{i}.wav"); a=int(s*SR); voice[a:a+len(x)]+=x[:N-a]
voice*=0.9/np.abs(voice).max()
# music: cheerful plucked arpeggios, I-V-vi-IV in C, 110 bpm
bpm=110; beat=60/bpm; music=np.zeros(N,np.float32)
def note(f,t0,dur,amp,kind='pluck'):
    a=int(t0*SR); n=int(dur*SR); n=min(n,N-a)
    if n<=0: return
    t=np.arange(n)/SR
    if kind=='pluck': y=(np.sin(2*np.pi*f*t)+.35*np.sin(4*np.pi*f*t)+.12*np.sin(8*np.pi*f*t))*np.exp(-t*7)
    else: y=np.sin(2*np.pi*f*t)*np.exp(-t*2.5)
    y*=np.minimum(1,t*200); music[a:a+n]+=amp*y
mf=lambda m:440*2**((m-69)/12)
chords=[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]]
pat=[0,1,2,3,2,1,2,3]
t=0;bar=0
while t<DUR:
    ch=chords[bar%4]
    for k in range(8): note(mf(ch[pat[k]]+12),t+k*beat/2,0.6,0.22)
    note(mf(ch[0]-12),t,1.2,0.35,'bass'); note(mf(ch[0]-12),t+2*beat,1.2,0.3,'bass')
    if bar%2==1:  # little melody sparkle
        for k,m in enumerate([ch[3]+12,ch[2]+12,ch[3]+12]): note(mf(m+12),t+beat*(2.5+k*.5),.5,.08)
    t+=4*beat; bar+=1
env=np.minimum(1,np.arange(N)/SR/1.5)*np.minimum(1,(DUR-np.arange(N)/SR)/2.5)
music*=env; music*=0.16/np.abs(music).max()
# duck music under voice
v=np.abs(voice); k=int(.25*SR); vs=np.convolve(v,np.ones(k)/k,'same'); duck=1-0.45*np.clip(vs*12,0,1)
music*=duck
# bee buzz sfx
def buzz(t0,d,amp=.06):
    a=int(t0*SR); n=int(d*SR); t=np.arange(n)/SR
    f=190+12*np.sin(2*np.pi*6*t); ph=2*np.cumsum(f)/SR
    saw=(ph%2)-1; saw=np.convolve(saw,np.ones(6)/6,'same')
    e=np.sin(np.pi*np.clip(t/d,0,1))**.7*(0.75+.25*np.sin(2*np.pi*28*t))
    music[a:a+n]+=amp*saw*e
pass
# pop sfx for big reveals
def pop(t0,f=880,amp=.12):
    a=int(t0*SR); n=int(.12*SR); t=np.arange(n)/SR; music[a:a+n]+=amp*np.sin(2*np.pi*(f+2400*t)*t)*np.exp(-t*40)
for t0 in [3.5,15.7,18.0,21.0,22.5,26.5,28.3,34.3,40.2]: pop(t0)
def swish(t0,d=.45,amp=.10,rise=False):
    a=int(t0*SR); n=int(d*SR); n=min(n,N-a); t=np.arange(n)/SR
    rng=np.random.default_rng(int(t0*100)); x=rng.standard_normal(n)
    k=24 if not rise else 8; x=np.convolve(x,np.ones(k)/k,'same')
    e=np.sin(np.pi*np.clip(t/d,0,1))**(2 if not rise else 1.2)
    if rise: x*=0.5+0.5*t/d
    music[a:a+n]+=amp*x*e
for t0 in [6.6,9.3,12.2]: swish(t0)
for t0,d in [(14.8,1.0),(17.5,.8),(19.7,1.3),(25.3,1.3),(30.2,2.3)]: swish(t0,d,.09,True)
mix=voice+music; mix*=0.95/np.abs(mix).max()
w=wave.open(sys.argv[2],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype(np.int16).tobytes()); w.close()
print("ok",len(mix)/SR)
