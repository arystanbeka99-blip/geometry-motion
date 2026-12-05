import json, subprocess, math, array, wave, base64
rows=[l.rstrip('\n').split('\t') for l in open('script.tsv',encoding='utf-8') if l.strip()]
dur={i:float(subprocess.check_output(['soxi','-D',f'{i}.wav'])) for i,_,_,_ in rows}
who={i:w for i,w,_,_ in rows}; show={i:s for i,_,_,s in rows}
st={}; t=0
def put(i,gap=0.35):
    global t; t+=gap; st[i]=round(t,2); t+=dur[i]
S={'intro':0}; t=1.0; put('n0')
S['rat']=round(t+.8,2); t=S['rat']+.3; put('r1'); put('n1',.5)
S['mon']=round(t+.9,2); t=S['mon']+.3; put('m1'); put('n2',.5)
S['cat']=round(t+.9,2); t=S['cat']+.3; put('c1'); put('n3',.5)
S['cen']=round(t+1.0,2); t=S['cen']+.3; put('n4'); put('m2',.5)
S['inc']=round(t+1.0,2); t=S['inc']+.3; put('n5'); put('r2',.5)
S['iso']=round(t+1.0,2); t=S['iso']+.3; put('n6'); put('c2',1.2); put('r3',.15); put('m3',.15); put('n7',.8)
S['sheet']=round(t+1.0,2); t=S['sheet']+.3; put('n8'); S['end']=round(t+2.5,2)
vo={i:[st[i],round(dur[i],3),show[i],who[i]] for i in st}
def mix(ids,out):
    if not ids: return
    tmp='tmp_'+out
    if len(ids)==1: subprocess.check_call(['sox','-q',ids[0]+'.wav',tmp,'pad','%.3f'%st[ids[0]]])
    else: subprocess.check_call(['sox','-q','-m']+sum([['-v','1','|sox -q %s.wav -p pad %.3f'%(i,st[i])] for i in ids],[])+['-r','44100','-c','1',tmp])
    subprocess.check_call(['sox','-q',tmp,out,'pad','0','8','trim','0',str(S['end'])])
mix(list(st),'voice.wav')
def envOf(f):
    w=wave.open(f); a=array.array('h'); a.frombytes(w.readframes(w.getnframes())); sr=w.getframerate(); hop=sr//30
    return ''.join(str(min(9,int(math.sqrt(sum(x*x for x in a[i:i+hop])/max(1,len(a[i:i+hop])))/32768*40))) for i in range(0,len(a),hop))
envs={}
for w in sorted(set(who.values())):
    mix([i for i in st if who[i]==w],w+'.wav'); envs[w]=envOf(w+'.wav')
subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i','voice.wav','-b:a','64k','voice.mp3'])
open('vo.js','w',encoding='utf-8').write('const S = '+json.dumps(S)+';\nconst VO = '+json.dumps(vo,ensure_ascii=False)+';\nconst ENVS = '+json.dumps(envs)+';\nconst ENV = ENVS.N;\n')
open('voice.b64','w').write(base64.b64encode(open('voice.mp3','rb').read()).decode())
print(S); print({k:(v[0],round(v[0]+v[1],1),v[3]) for k,v in vo.items()})
