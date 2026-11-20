import json, subprocess, math, array, wave, base64
rows=[l.rstrip('\n').split('\t') for l in open('script.tsv',encoding='utf-8') if l.strip()]
dur={i:float(subprocess.check_output(['soxi','-D',f'{i}.wav'])) for i,_,_ in rows}
show={i:s for i,_,s in rows}
st={}; t=0
def put(i,gap=0.35):
    global t; t+=gap; st[i]=round(t,2); t+=dur[i]
S={'intro':0}; t=0.7; put('i1'); put('i2',.3)
S['ride']=round(t+.6,2); t=S['ride']+.3
put('a1'); put('a2',.5); put('a3',.6); put('a4',.6); put('a5',.9)
S['secant']=round(t+.9,2); t=S['secant']+.3
put('b1'); put('b2',.6); put('b3',.6); put('b4',.4); put('b5',.7)
S['parab']=round(t+1.1,2); t=S['parab']+.3
put('c1'); put('c2',.6); put('c3',.6); put('c4',.6); put('c5',1.0)
S['sheet']=round(t+1.2,2); t=S['sheet']+.6
put('e1'); put('e2',.5); S['end']=round(t+2.5,2)
vo={i:[st[i],round(dur[i],3),show[i]] for i in st}
args=['sox','-q','-m']+sum([['-v','1','|sox -q %s.wav -p pad %.3f'%(i,st[i])] for i in st],[])+['-r','44100','-c','1','voice_raw.wav']
subprocess.check_call(args)
subprocess.check_call(['sox','-q','voice_raw.wav','voice.wav','pad','0','5','trim','0',str(S['end'])])
subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i','voice.wav','-b:a','64k','voice.mp3'])
w=wave.open('voice.wav'); a=array.array('h'); a.frombytes(w.readframes(w.getnframes())); sr=w.getframerate(); hop=sr//30
env=''.join(str(min(9,int(math.sqrt(sum(x*x for x in a[i:i+hop])/max(1,len(a[i:i+hop])))/32768*40))) for i in range(0,len(a),hop))
js='const S = '+json.dumps(S)+';\nconst VO = '+json.dumps(vo,ensure_ascii=False)+';\nconst ENV = \''+env+'\';\n'
open('vo.js','w',encoding='utf-8').write(js)
open('voice.b64','w').write(base64.b64encode(open('voice.mp3','rb').read()).decode())
print(S); print({k:(v[0],round(v[0]+v[1],1)) for k,v in vo.items()})
