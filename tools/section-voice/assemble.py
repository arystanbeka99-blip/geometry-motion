import re
s=open('/home/user/geometry-motion/function-range.html',encoding='utf-8').read()
s=re.sub(r'<title>.*?</title>','<title>Сечение тетраэдра: метод следов (10 класс)</title>',s)
a=s.index('// VO-BEGIN'); b=s.index('// VO-END')
s=s[:a]+'// VO-BEGIN\n'+open('vo.js',encoding='utf-8').read()+s[b:]
a=s.index('const allIds'); b=s.index('// ===================== музыка')
s=s[:a]+open('scenes.js',encoding='utf-8').read()+'\n'+s[b:]
old_fx=s[s.index("  for (const at of [V('r1')"):s.index('  // финал')]
new_fx="""  for (const at of [V('k1'), V('k2'), V('k3'), V('k4')]) for (const [d, m] of [[0, 88], [.12, 93]]) add(at - .15 + d, gen(.1, t => Math.sign(Math.sin(2 * Math.PI * hz(m) * t)) * .3 * Math.exp(-t * 20)), .3, .25);
  add(V('b6') + .3, gen(.5, t => Math.sign(Math.sin(2 * Math.PI * 110 * t)) * .35 * Math.exp(-t * 5)), 0, .35);
  for (const at of [V('b7') + 5.8, V('b9') + 5.2, V('b10') + 4.2]) { add(at, gen(.25, (t, i) => noise[(i * 13) % sr] * Math.exp(-t * 16)), 0, .3); for (const [d, m] of [[0, 79], [.07, 84], [.14, 91]]) add(at + d, gen(.6, t => Math.sin(2 * Math.PI * hz(m) * t) * Math.exp(-t * 6)), .2, .2); }
"""
s=s.replace(old_fx,new_fx)
s=re.sub(r"const VOICE_MP3 = '[^']*';","const VOICE_MP3 = '"+open('voice.b64').read().strip()+"';",s)
s=s.replace('background:#ff8a1f;','background:#8a4dff;')
open('/home/user/geometry-motion/section.html','w',encoding='utf-8').write(s)
print('ok',len(s))
