import json, subprocess, sys
rows=[l.rstrip('\n').split('\t') for l in open('script.tsv',encoding='utf-8') if l.strip()]
dur={i:float(subprocess.check_output(['soxi','-D',f'{i}.wav'])) for i,_,_ in rows}
show={i:s for i,_,s in rows}
st={}; t=1.0
def put(i,gap=0.35):
    global t; t+=gap; st[i]=round(t,2); t+=dur[i]
t=0.7; put('i1'); put('i2',.3)
S={'intro':0}; S['dist']=round(t+.6,2); t=S['dist']+.3
for i in ['d1','d2','d3','d4']: put(i)
put('d5',.4); t+=1.1; put('d6',.1)
S['sq']=round(t+.8,2); t=S['sq']+.2
for i in ['s1','s2','s3']: put(i)
put('s4',.9); put('s5'); put('s6')
S['diff']=round(t+1.2,2); t=S['diff']+.2
for i in ['f1','f2','f3','f4']: put(i)
put('f5',.6); put('f6')
S['sheet']=round(t+1.4,2); t=S['sheet']+.5
put('e1'); S['end']=round(t+2.5,2)
vo={i:[st[i],round(dur[i],3),show[i]] for i in st}
open('vo.js','w',encoding='utf-8').write('const S = '+json.dumps(S)+';\nconst VO = '+json.dumps(vo,ensure_ascii=False)+';\n')
# дорожка голоса
args=['sox','-q','-m']
for i in st: args+=['-v','1', '|sox -q %s.wav -p pad %.3f'%(i,st[i])]
args+=['-r','44100','-c','1','voice_raw.wav']
subprocess.check_call(args)
subprocess.check_call(['sox','-q','voice_raw.wav','voice.wav','pad','0','5','trim','0',str(S['end'])])
print(S)
