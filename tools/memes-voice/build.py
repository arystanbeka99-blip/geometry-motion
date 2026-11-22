import json, subprocess, math, array, wave, base64
rows=[l.rstrip('\n').split('\t') for l in open('script.tsv',encoding='utf-8') if l.strip()]
dur={i:float(subprocess.check_output(['soxi','-D',f'{i}.wav'])) for i,_,_,_ in rows}
who={i:w for i,w,_,_ in rows}; show={i:s for i,_,_,s in rows}
st={}; t=0
def put(i,gap=0.35):
    global t; t+=gap; st[i]=round(t,2); t+=dur[i]
S={'intro':0}; t=0.7; put('b0')
S['ep1']=round(t+.6,2); t=S['ep1']+.3
put('b1'); put('t1',.6); put('s1',.4); put('t2',.6); put('s2',.3); put('b2',.7); put('b3',.6); put('m1',.9); put('b4',.6)
S['ep2']=round(t+1.2,2); t=S['ep2']+.3
put('b5'); put('q1',.5); put('r1',.3); put('b6',.6); put('b7',.8); put('b8',.8); put('r2',.4); put('b9',.6)
S['sheet']=round(t+.8,2); t=S['sheet']+.4
put('b10'); S['end']=round(t+2.5,2)
vo={i:[st[i],round(dur[i],3),show[i],who[i]] for i in st}
def mix(ids,out):
    args=['sox','-q','-m']+sum([['-v','1','|sox -q %s.wav -p pad %.3f'%(i,st[i])] for i in ids],[])+['-r','44100','-c','1','tmp_'+out]
    if len(ids)==1: args=['sox','-q',ids[0]+'.wav','tmp_'+out,'pad','%.3f'%st[ids[0]]]
    subprocess.check_call(args)
    subprocess.check_call(['sox','-q','tmp_'+out,out,'pad','0','8','trim','0',str(S['end'])])
mix(list(st),'voice.wav')
mix([i for i in st if who[i]=='B'],'barsik.wav')
subprocess.check_call(['ffmpeg','-loglevel','error','-y','-i','voice.wav','-b:a','64k','voice.mp3'])
w=wave.open('barsik.wav'); a=array.array('h'); a.frombytes(w.readframes(w.getnframes())); sr=w.getframerate(); hop=sr//30
env=''.join(str(min(9,int(math.sqrt(sum(x*x for x in a[i:i+hop])/max(1,len(a[i:i+hop])))/32768*40))) for i in range(0,len(a),hop))
open('vo.js','w',encoding='utf-8').write('const S = '+json.dumps(S)+';\nconst VO = '+json.dumps(vo,ensure_ascii=False)+';\nconst ENV = \''+env+'\';\n')
open('voice.b64','w').write(base64.b64encode(open('voice.mp3','rb').read()).decode())
print(S); print({k:(v[0],round(v[0]+v[1],1),v[3]) for k,v in vo.items()})
