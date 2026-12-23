import re
s=open('/home/user/geometry-motion/function-range.html',encoding='utf-8').read()
s=re.sub(r'<title>.*?</title>','<title>12 × 14: шесть способов умножения</title>',s)
a=s.index('// VO-BEGIN'); b=s.index('// VO-END')
s=s[:a]+'// VO-BEGIN\n'+open('vo.js',encoding='utf-8').read()+s[b:]
a=s.index('const allIds'); b=s.index('// ===================== музыка')
s=s[:a]+open('scenes.js',encoding='utf-8').read()+'\n'+s[b:]
old_fx=s[s.index("  for (const at of [V('r1')"):s.index('  // финал')]
new_fx="""  for (const at of [AT('s2', .72), AT('s3', .85), AT('s4', .85), AT('s5', .78), AT('s6', .8), AT('s7', .85)]) { add(at, gen(.25, (t, i) => noise[(i * 13) % sr] * Math.exp(-t * 16)), 0, .3); for (const [d, m] of [[0, 79], [.07, 84], [.14, 91]]) add(at + d, gen(.6, t => Math.sin(2 * Math.PI * hz(m) * t) * Math.exp(-t * 6)), .2, .2); }
"""
s=s.replace(old_fx,new_fx)
s=re.sub(r"const VOICE_MP3 = '[^']*';","const VOICE_MP3 = '"+open('voice.b64').read().strip()+"';",s)
s=s.replace('background:#ff8a1f;','background:#2f7a4f;')
open('/home/user/geometry-motion/multiply-12x14.html','w',encoding='utf-8').write(s)
print('ok')
