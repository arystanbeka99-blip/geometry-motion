/* =====================================================================
   QED Math Space — Геометрия: вспомогательные линии (7–9 класс)
   Генераторы задач с точными чертежами: каждое задание строится по
   случайным числам, к нему есть подсказка-«вспомогательная линия»,
   решение и ответ. Используется в разделе «Геометрия», в уроках,
   тестах, рабочих листах и рабочей тетради.
   ===================================================================== */
(function(){
'use strict';
const RAD=Math.PI/180;
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const dir=d=>[Math.cos(d*RAD),Math.sin(d*RAD)];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],mul=(a,k)=>[a[0]*k,a[1]*k];
const mid=(a,b)=>mul(add(a,b),.5),lerp=(a,b,t)=>add(a,mul(sub(b,a),t));
function X(P,u,Q,v){const d=u[0]*v[1]-u[1]*v[0];const t=((Q[0]-P[0])*v[1]-(Q[1]-P[1])*v[0])/d;return add(P,mul(u,t))}
const XL=(A,B,C,D)=>X(A,sub(B,A),C,sub(D,C));
const foot=(P,A,B)=>{const u=sub(B,A);const t=((P[0]-A[0])*u[0]+(P[1]-A[1])*u[1])/(u[0]**2+u[1]**2);return add(A,mul(u,t))};
const ct=d=>1/Math.tan(d*RAD);
const dg=x=>x+'^\\circ';
const nf=x=>String(Math.round(x*100)/100).replace('.','{,}'); // число внутри формулы
const na=x=>{const s=String(Math.round(x*100)/100);return s.includes('.')?[s,s.replace('.',',')]:[s]};
const degAlts=x=>[String(x),x+'°',x+'^\\circ'];

/* ---------------- чертёж ---------------- */
const INK='#1d2433',AUX='#2563eb',QC='#ea580c';
function render(sc,o={}){
  const P=sc.P,g=x=>typeof x==='string'?P[x]:x;
  const ext=Object.values(P).slice();
  (sc.it||[]).forEach(i=>{if(i[0]==='c'){const C=g(i[1]),r=i[2];ext.push([C[0]-r,C[1]-r],[C[0]+r,C[1]+r])}});
  const xs=ext.map(p=>p[0]),ys=ext.map(p=>p[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const pad=o.pad||28,maxW=o.W||300,maxH=o.H||220;
  let s=(maxW-2*pad)/Math.max(x1-x0,1e-6);if((y1-y0)*s>maxH-2*pad)s=(maxH-2*pad)/Math.max(y1-y0,1e-6);
  const W=Math.round((x1-x0)*s+2*pad),H=Math.round((y1-y0)*s+2*pad);
  const T=p=>{p=g(p);return [+(pad+(p[0]-x0)*s).toFixed(1),+(pad+(y1-p[1])*s).toFixed(1)]};
  const pv=Object.values(P);const cen=T([pv.reduce((a,p)=>a+p[0],0)/pv.length,pv.reduce((a,p)=>a+p[1],0)/pv.length]);
  const un=(a,b)=>{const d=[b[0]-a[0],b[1]-a[1]];const l=Math.hypot(d[0],d[1])||1;return [d[0]/l,d[1]/l]};
  const F=p=>p[0].toFixed(1)+','+p[1].toFixed(1);
  let main='',back='',front='';
  const txt=(p,t,{size=16,it=true,col=INK,bold=false}={})=>`<text x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" font-family="${it?"'Times New Roman',serif":'Arial,sans-serif'}" ${it?'font-style="italic"':''} font-size="${size}" ${bold?'font-weight="700"':''} fill="${col}" stroke="#fff" stroke-width="3" paint-order="stroke" text-anchor="middle" dominant-baseline="central">${t}</text>`;
  (sc.it||[]).forEach(it=>{
    const k=it[0];let op=(typeof it[it.length-1]==='object'&&!Array.isArray(it[it.length-1]))?it[it.length-1]:{};
    const isA=!!op.aux;const col=op.col||(isA?AUX:INK);const dash=(isA||op.dash)?' stroke-dasharray="6 4"':'';
    let out='',toBack=false;
    if(k==='s'){let A=T(it[1]),B=T(it[2]);if(op.ext){const u=un(A,B);const L=Math.hypot(B[0]-A[0],B[1]-A[1]);A=[A[0]-u[0]*L*op.ext[0],A[1]-u[1]*L*op.ext[0]];B=[B[0]+u[0]*L*op.ext[1],B[1]+u[1]*L*op.ext[1]]}
      out=`<line x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}" stroke="${col}" stroke-width="${op.w||(isA?1.7:1.9)}"${dash}/>`}
    else if(k==='p'){out=`<polygon points="${it[1].map(p=>F(T(p))).join(' ')}" fill="${op.fill||'none'}" stroke="${col}" stroke-width="1.9" stroke-linejoin="round"${dash}/>`}
    else if(k==='f'){out=`<polygon points="${it[1].map(p=>F(T(p))).join(' ')}" fill="${it[2]||'#bfdbfe'}" fill-opacity="${op.op||.55}" stroke="none"/>`;toBack=true}
    else if(k==='c'){const C=T(it[1]);out=`<circle cx="${C[0]}" cy="${C[1]}" r="${(it[2]*s).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${isA?1.6:1.9}"${dash}/>`}
    else if(k==='sf'){const O=T(it[1]),A=T(it[2]),B=T(it[3]);const r=Math.hypot(A[0]-O[0],A[1]-O[1]);let d=Math.atan2(B[1]-O[1],B[0]-O[0])-Math.atan2(A[1]-O[1],A[0]-O[0]);while(d<=-Math.PI)d+=2*Math.PI;while(d>Math.PI)d-=2*Math.PI;
      out=`<path d="M${F(A)}A${r.toFixed(1)},${r.toFixed(1)} 0 0 ${d>0?1:0} ${F(B)}Z" fill="${it[4]||'#cbd5e1'}" fill-opacity=".8" stroke="none"/>`;toBack=true}
    else if(k==='a'){const V=T(it[1]),A=T(it[2]),B=T(it[3]),lb=it[4]||'';
      let a1=Math.atan2(A[1]-V[1],A[0]-V[0]),a2=Math.atan2(B[1]-V[1],B[0]-V[0]);let d=a2-a1;while(d<=-Math.PI)d+=2*Math.PI;while(d>Math.PI)d-=2*Math.PI;
      const r=op.r||(Math.abs(d)<.5?26:Math.abs(d)<1?21:17);const pt=(a,rr)=>[V[0]+rr*Math.cos(a),V[1]+rr*Math.sin(a)];
      const arc=rr=>`M${F(pt(a1,rr))}A${rr},${rr} 0 0 ${d>0?1:0} ${F(pt(a2,rr))}`;
      const c=op.q?QC:col;
      if(op.q)out+=`<path d="M${F(V)}L${F(pt(a1,r))}A${r},${r} 0 0 ${d>0?1:0} ${F(pt(a2,r))}Z" fill="#fed7aa" fill-opacity=".65" stroke="none"/>`;
      out+=`<path d="${arc(r)}" fill="none" stroke="${c}" stroke-width="1.5"/>`;if(op.n===2)out+=`<path d="${arc(r+4)}" fill="none" stroke="${c}" stroke-width="1.5"/>`;
      if(lb){const m=a1+d/2;const dd=r+(String(lb).length>2?15:11)+(Math.abs(d)<.45?7:0);out+=txt(pt(m,dd),String(lb).replace('^\\circ','°'),{size:12.5,it:false,col:c,bold:!!op.q})}}
    else if(k==='r'){const V=T(it[1]),u=un(V,T(it[2])),w=un(V,T(it[3])),z=9;out=`<path d="M${F([V[0]+u[0]*z,V[1]+u[1]*z])}L${F([V[0]+u[0]*z+w[0]*z,V[1]+u[1]*z+w[1]*z])}L${F([V[0]+w[0]*z,V[1]+w[1]*z])}" fill="none" stroke="${col}" stroke-width="1.4"/>`}
    else if(k==='t'){const A=T(it[1]),B=T(it[2]),n=it[3]||1,u=un(A,B),nr=[-u[1],u[0]],M=[(A[0]+B[0])/2,(A[1]+B[1])/2];for(let j=0;j<n;j++){const o2=(j-(n-1)/2)*4;const C=[M[0]+u[0]*o2,M[1]+u[1]*o2];out+=`<line x1="${(C[0]+nr[0]*5).toFixed(1)}" y1="${(C[1]+nr[1]*5).toFixed(1)}" x2="${(C[0]-nr[0]*5).toFixed(1)}" y2="${(C[1]-nr[1]*5).toFixed(1)}" stroke="${col}" stroke-width="1.5"/>`}}
    else if(k==='>'){const A=T(it[1]),B=T(it[2]),n=it[3]||1,t=op.t||.8,u=un(A,B),nr=[-u[1],u[0]];const M=[A[0]+(B[0]-A[0])*t,A[1]+(B[1]-A[1])*t];for(let j=0;j<n;j++){const C=[M[0]+u[0]*j*5,M[1]+u[1]*j*5];out+=`<path d="M${F([C[0]-u[0]*6+nr[0]*4,C[1]-u[1]*6+nr[1]*4])}L${F(C)}L${F([C[0]-u[0]*6-nr[0]*4,C[1]-u[1]*6-nr[1]*4])}" fill="none" stroke="${col}" stroke-width="1.5"/>`}}
    else if(k==='d'){const A=T(it[1]);out=`<circle cx="${A[0]}" cy="${A[1]}" r="2.7" fill="${col}"/>`}
    else if(k==='L'){const A=T(it[1]);const dd=op.dist||14;const d=it[3];const p=typeof d==='number'?[A[0]+dd*Math.cos(d*RAD),A[1]-dd*Math.sin(d*RAD)]:(()=>{const u=un(cen,A);return [A[0]+u[0]*dd,A[1]+u[1]*dd]})();out=txt(p,it[2],{col:isA?AUX:INK,it:op.it!==false,size:op.size||16})}
    if(isA){if(toBack)back+=out;else front+=out}else main+=out;
  });
  Object.entries(sc.lab||{}).forEach(([n,d])=>{const A=T(n);const p=typeof d==='number'?[A[0]+14*Math.cos(d*RAD),A[1]-14*Math.sin(d*RAD)]:(()=>{const u=un(cen,A);return [A[0]+u[0]*14,A[1]+u[1]*14]})();main+=txt(p,n)});
  const ax=o.aux===undefined?'toggle':o.aux;
  const wrapA=x=>!x||ax===false?'':ax==='toggle'?`<g class="gaux">${x}</g>`:x;
  const sc2=o.scale||1;
  return `<svg class="geofig" viewBox="0 0 ${W} ${H}" width="${Math.round(W*sc2)}" height="${Math.round(H*sc2)}" xmlns="http://www.w3.org/2000/svg" stroke-linecap="round">${wrapA(back)}${main}${wrapA(front)}</svg>`;
}

/* ---------------- темы (как в книге: признак → линия → результат) ---------------- */
const TOPICS=[
 {k:'par',ic:'∥',name:'Параллельные прямые',sub:'Излом между параллельными',idea:'Если между двумя параллельными прямыми есть «излом» — точка, в которой ломаная меняет направление, — проведите через эту точку прямую, параллельную данным. Угол при изломе разобьётся на два угла, и каждый из них равен накрест лежащему углу.',life:'Видишь «стрелку» между параллельными прямыми — проводи параллельную через её вершину.'},
 {k:'tri',ic:'△',name:'Углы треугольника',sub:'Продлить сторону, соединить точки',idea:'Если фигура «невыпуклая» (бумеранг, восьмёрка, ломаная), достройте её до треугольника: продлите сторону до пересечения или соедините точки. Затем используйте сумму углов треугольника (180°) и внешний угол (сумма двух углов, не смежных с ним).',life:'Внешний угол треугольника = сумма двух внутренних, не смежных с ним. Это самый частый ход.'},
 {k:'cong',ic:'≅',name:'Равные треугольники',sub:'Удвоить медиану, перпендикуляр от биссектрисы',idea:'Есть медиана — продлите её на такую же длину: появятся два равных треугольника, и стороны «переедут» в один треугольник. Есть биссектриса — опустите перпендикуляр из её точки на сторону угла: точка биссектрисы равноудалена от сторон угла.',life:'Медиана → удвой её. Биссектриса → опусти перпендикуляр на другую сторону.'},
 {k:'rt',ic:'⊾',name:'Прямоугольный треугольник',sub:'Медиана к гипотенузе, серединный перпендикуляр',idea:'Середина гипотенузы — центр описанной окружности: медиана к гипотенузе равна её половине. Две прямоугольные фигуры с общей гипотенузой лежат на одной окружности. Точка на серединном перпендикуляре равноудалена от концов отрезка — соедините её с ними.',life:'Видишь середину гипотенузы — проводи медиану. Видишь серединный перпендикуляр — соединяй точку с концами отрезка.'},
 {k:'quad',ic:'▱',name:'Четырёхугольники и трапеция',sub:'Средняя линия, перенос диагонали, поворот',idea:'Середины сторон → средние линии треугольников (параллельны стороне и равны её половине). В трапеции полезно перенести диагональ параллельно самой себе или провести диагональ, чтобы увидеть средние линии. В квадрате с углом 45° поверните треугольник на 90°.',life:'Есть середины — ищи средние линии. Трапеция — переноси диагональ.'},
 {k:'circ',ic:'◯',name:'Окружность',sub:'Радиус, перпендикуляр к хорде, угол на диаметр',idea:'К хорде — перпендикуляр из центра (делит её пополам). В точку касания — радиус (перпендикулярен касательной). Есть диаметр — соедините точку окружности с его концами: угол 90°. Есть вписанный угол — проведите радиусы, получится центральный угол и равнобедренные треугольники.',life:'Хорда → перпендикуляр из центра. Касательная → радиус в точку касания. Диаметр → угол 90°.'},
 {k:'sim',ic:'∼',name:'Подобные треугольники',sub:'Параллельная прямая, высота из прямого угла',idea:'Прямая, параллельная стороне треугольника, отсекает подобный треугольник. Высота из прямого угла делит треугольник на два подобных ему. Диагонали трапеции образуют подобные треугольники с коэффициентом, равным отношению оснований.',life:'Параллельные прямые → равные углы → подобие → пропорция.'},
 {k:'trig',ic:'sin',name:'Тригонометрия в треугольнике',sub:'Нет прямого угла — опусти высоту',idea:'Если в треугольнике есть угол 30°, 45°, 60° или 120°, но нет прямого угла, опустите высоту: появятся прямоугольные треугольники, в которых работают синус, косинус и катет против угла 30°.',life:'Нет прямого угла — сделай его сам: опусти высоту.'}];
const TK=Object.fromEntries(TOPICS.map(t=>[t.k,t]));

/* ---------------- генераторы ---------------- */
// gen() → массив чисел (параметры), make(p) → {text, ans(TeX), alts, sol, hint, sc, opts?, ok?}
const GENS=[
/* ===== Параллельные прямые ===== */
{id:'par5',t:'par',lv:'A',name:'Секущая и параллельные',res:'Соответственные и накрест лежащие углы равны, односторонние в сумме 180°',
 gen:()=>[R(40,75),R(0,3)],
 make([al,k]){const L=2.2,P1=[0,2],P2=[-2*ct(al),0];const u=dir(al);
  const P={P1,P2,a0:[-3.4,2],a1:[2.4,2],b0:[-3.4,0],b1:[2.4,0],U:add(P1,mul(u,.9)),Dn:sub(P2,mul(u,.9)),Lf:[-9,0],Rt:[9,0]};
  const ref={P1L:[P1[0]-1,2],P1D:sub(P1,u),P2R:[P2[0]+1,0],P2U:add(P2,u),P2L:[P2[0]-1,0],P2D:sub(P2,u)};Object.assign(P,ref);
  const tp=[['P2R','P2U','накрест лежащий',al,'Углы 1 и 2 — накрест лежащие при параллельных прямых $a$ и $b$ и секущей $c$, поэтому они равны.'],
           ['P2L','P2D','соответственный',al,'Углы 1 и 2 — соответственные при параллельных прямых $a$ и $b$ и секущей $c$, поэтому они равны.'],
           ['P2L','P2U','односторонний',180-al,'Углы 1 и 2 — односторонние: их сумма равна $180^\\circ$.'],
           ['P2R','P2D','вертикальный к одностороннему',180-al,'Угол 2 вертикален углу, который вместе с углом 1 образует пару односторонних углов, их сумма $180^\\circ$.']][k];
  delete P.Lf;delete P.Rt;
  const it=[['s','a0','a1'],['s','b0','b1'],['s','U','Dn',{ext:[.15,.15]}],['a','P1','P1L','P1D','1'],['a','P2',tp[0],tp[1],'2',{q:1}],
    ['a','P2','P2L','P2D',dg(al),{aux:1,r:30}],['L','a1','a',90,{it:true}],['L','b1','b',90,{it:true}],['L','U','c',0]];
  return {text:`Прямые $a$ и $b$ параллельны, $c$ — секущая. $\\angle 1 = ${dg(al)}$. Найдите $\\angle 2$.`,ans:dg(tp[3]),alts:degAlts(tp[3]),
   hint:`Найдите угол при прямой $b$, соответственный углу 1, — он тоже равен $${dg(al)}$.`,sol:`${tp[4]} $\\angle 2 = ${dg(tp[3])}$.`,sc:{P,it,lab:{}}}}},
{id:'par1',t:'par',lv:'A',name:'Излом между параллельными',res:'∠AEC = ∠BAE + ∠DCE',
 gen:()=>[R(25,70),R(25,70)],
 make([a,c]){const A=[0,2],E=[ct(a),1],C=[ct(a)-ct(c),0];const x0=Math.min(A[0],C[0])-.9,x1=Math.max(E[0],A[0],C[0])+1.1;
  const P={A,B:[x1,2],C,D:[x1,0],E,A0:[x0,2],C0:[x0,0],K:[x0,1],K2:[x1,1]};
  const it=[['s','A0','B'],['s','C0','D'],['s','A','E'],['s','E','C'],['>','A0','B',1],['>','C0','D',1],['d','E'],
   ['a','A','B','E',dg(a)],['a','C','D','E',dg(c)],['a','E','A','C','?',{q:1}],['s','K','K2',{aux:1}],['L','K','K',90,{aux:1}],['a','E','K','A','',{aux:1,r:30}],['a','E','K','C','',{aux:1,r:34,n:2}]];
  return {text:`Прямые $AB$ и $CD$ параллельны, $\\angle BAE = ${dg(a)}$, $\\angle DCE = ${dg(c)}$. Найдите угол $AEC$.`,ans:dg(a+c),alts:degAlts(a+c),
   hint:`Проведите через точку $E$ прямую $EK \\parallel AB$. Она параллельна и $CD$.`,
   sol:`Проведём $EK \\parallel AB \\parallel CD$. $\\angle AEK = \\angle BAE = ${dg(a)}$ и $\\angle CEK = \\angle DCE = ${dg(c)}$ (накрест лежащие углы). Значит, $\\angle AEC = ${a}^\\circ + ${c}^\\circ = ${dg(a+c)}$.`,
   sc:{P,it,lab:{A:90,B:90,C:-90,D:-90,E:0}}}}},
{id:'par3',t:'par',lv:'A',name:'Угольник между параллельными',res:'∠1 + ∠2 = угол угольника',
 gen:()=>{const th=pick([30,45,60,90]);return [th,R(8,th-8)]},
 make([th,x]){const a=x,c=th-x;const A=[0,2],E=[ct(a),1],C=[ct(a)-ct(c),0];const x0=Math.min(A[0],C[0])-1,x1=Math.max(E[0],A[0],C[0])+1.1;
  const P={A,C,E,a0:[x0,2],a1:[x1,2],b0:[x0,0],b1:[x1,0],K:[x0,1],K2:[x1,1]};
  const it=[['f',['E','A','C'],'#e9d5ff',{op:.7}],['s','a0','a1'],['s','b0','b1'],['p',['E','A','C']],['a','A','a1','E','1'],['a','C','b1','E','2',{q:1}],['a','E','A','C',dg(th)],
   ['L','a1','a',90],['L','b1','b',-90],['s','K','K2',{aux:1}]];
  return {text:`Вершину угла $${dg(th)}$ угольника положили между параллельными прямыми $a$ и $b$, как на рисунке. $\\angle 1 = ${dg(x)}$. Найдите $\\angle 2$.`,ans:dg(th-x),alts:degAlts(th-x),
   hint:`Проведите через вершину угольника прямую, параллельную $a$ и $b$.`,
   sol:`Прямая через вершину, параллельная $a$ и $b$, делит угол $${dg(th)}$ на два угла: один равен $\\angle 1$, другой — $\\angle 2$ (накрест лежащие). Поэтому $\\angle 1 + \\angle 2 = ${dg(th)}$ и $\\angle 2 = ${th}^\\circ - ${x}^\\circ = ${dg(th-x)}$.`,
   sc:{P,it,lab:{}}}}},
{id:'par2',t:'par',lv:'B',name:'Точка снаружи полосы',res:'∠AEC = ∠DCE − ∠BAE',
 gen:()=>{const a=R(95,125);return [a,a+R(20,40)]},
 make([a,c]){const A=[0,2],E=[3*ct(a),-1],C=[3*ct(a)-ct(c),0],M=[2*ct(a),0];const x0=Math.min(E[0],M[0],C[0],0)-.7,x1=Math.max(A[0],C[0])+1.4;
  const P={A,B:[x1,2],C,D:[x1,0],E,M,A0:[x0,2]};
  const it=[['s','A0','B'],['s','C','D'],['s','A','E'],['s','E','C'],['>','A0','B',1],['>','C','D',1,{t:.7}],['a','A','B','E',dg(a)],['a','C','D','E',dg(c)],['a','E','A','C','?',{q:1,r:34}],
   ['s','M','C',{aux:1}],['L','M','M',135,{aux:1}],['a','M','D','E',dg(a),{aux:1,r:15}]];
  return {text:`$AB \\parallel CD$, $\\angle BAE = ${dg(a)}$, $\\angle DCE = ${dg(c)}$. Найдите угол $AEC$.`,ans:dg(c-a),alts:degAlts(c-a),
   hint:`Продлите отрезок $DC$ за точку $C$ до пересечения с $AE$ в точке $M$.`,
   sol:`Продлим $DC$ до пересечения с $AE$ в точке $M$. $\\angle CME = \\angle BAE = ${dg(a)}$ (соответственные углы). Угол $DCE$ — внешний угол треугольника $CME$, поэтому $\\angle AEC = \\angle DCE - \\angle CME = ${c}^\\circ - ${a}^\\circ = ${dg(c-a)}$.`,
   sc:{P,it,lab:{A:90,B:90,C:60,D:-90,E:-90}}}}},
{id:'par4',t:'par',lv:'C',name:'Два излома',res:'Сумма углов «вправо» = сумма углов «влево»',
 gen:()=>[R(35,60),R(25,50),R(30,60)],
 make([a,b,c]){const A=[0,3],E=[ct(a),2],F=[ct(a)-ct(b),1],C=[F[0]+ct(c),0];const all=[A,E,F,C];const x0=Math.min(...all.map(p=>p[0]))-1,x1=Math.max(...all.map(p=>p[0]))+1;
  const P={A,B:[x1,3],C,D:[x0,0],E,F,A0:[x0,3],C1:[x1,0],K0:[x0,2],K1:[x1,2],N0:[x0,1],N1:[x1,1]};
  const it=[['s','A0','B'],['s','D','C1'],['>','A0','B',1],['>','D','C1',1],['s','A','E'],['s','E','F'],['s','F','C'],['a','A','B','E',dg(a)],['a','E','A','F',dg(a+b)],['a','C','D','F',dg(c)],['a','F','E','C','?',{q:1}],
   ['s','K0','K1',{aux:1}],['s','N0','N1',{aux:1}]];
  return {text:`$AB \\parallel CD$, $\\angle BAE = ${dg(a)}$, $\\angle AEF = ${dg(a+b)}$, $\\angle DCF = ${dg(c)}$. Найдите угол $EFC$.`,ans:dg(b+c),alts:degAlts(b+c),
   hint:`Проведите через точки $E$ и $F$ прямые, параллельные $AB$.`,
   sol:`Проведём через $E$ и $F$ прямые, параллельные $AB$. Угол $AEF$ делится на $${dg(a)}$ (накрест лежащий с $\\angle BAE$) и $${a+b}^\\circ - ${a}^\\circ = ${dg(b)}$. Угол $EFC$ делится на $${dg(b)}$ (накрест лежащий с предыдущим) и $${dg(c)}$ (накрест лежащий с $\\angle DCF$). $\\angle EFC = ${b}^\\circ + ${c}^\\circ = ${dg(b+c)}$.`,
   sc:{P,it,lab:{A:90,B:90,C:-90,D:-90,E:0,F:180}}}}},
/* ===== Углы треугольника ===== */
{id:'tri3',t:'tri',lv:'A',name:'Внешний угол треугольника',res:'Внешний угол = сумма двух внутренних, не смежных с ним',
 gen:()=>{const x=R(30,70);return [x,R(30,Math.min(80,140-x))]},
 make([x,y]){const Cg=180-x-y;const A=[0,0],C=[6,0];const B=X(A,dir(x),C,dir(180-Cg));const D=[9.3,0];const E=add(C,mul(dir(x),2.6));
  const P={A,B,C,D,E};
  const it=[['p',['A','B','C']],['s','C','D'],['a','A','C','B',dg(x)],['a','B','A','C',dg(y)],['a','C','D','B','?',{q:1,r:22}],['s','C','E',{aux:1}],['L','E','E',45,{aux:1}],['>','A','B',1,{aux:1,t:.5}],['>','C','E',1,{aux:1,t:.6}]];
  return {text:`В треугольнике $ABC$ $\\angle A = ${dg(x)}$, $\\angle B = ${dg(y)}$. Точка $D$ лежит на продолжении стороны $AC$ за точку $C$. Найдите угол $BCD$.`,ans:dg(x+y),alts:degAlts(x+y),
   hint:`Проведите через $C$ прямую $CE \\parallel AB$.`,
   sol:`Проведём $CE \\parallel AB$. $\\angle ECD = \\angle A = ${dg(x)}$ (соответственные), $\\angle BCE = \\angle B = ${dg(y)}$ (накрест лежащие). $\\angle BCD = ${x}^\\circ + ${y}^\\circ = ${dg(x+y)}$ — внешний угол равен сумме двух внутренних, не смежных с ним.`,
   sc:{P,it,lab:{A:-120,B:100,C:-90,D:-90}}}}},
{id:'tri1',t:'tri',lv:'B',name:'«Бумеранг»',res:'∠BDC = ∠A + ∠ABD + ∠ACD',
 gen:()=>{const b=R(55,75),g=R(50,70);return [b,g,R(15,b-30),R(15,g-30)]},
 make([be,ga,b,c]){const B=[0,0],C=[10,0];const A=X(B,dir(be),C,dir(180-ga));const D=X(B,dir(be-b),C,dir(180-ga+c));const E=XL(B,D,A,C);const Aa=180-be-ga;
  const P={A,B,C,D,E};
  const it=[['p',['A','B','C']],['s','B','D'],['s','D','C'],['d','D'],['a','A','B','C',dg(Aa)],['a','B','A','D',dg(b),{r:30}],['a','C','A','D',dg(c),{r:30}],['a','D','B','C','?',{q:1}],
   ['s','D','E',{aux:1}],['L','E','E','a',{aux:1}]];
  return {text:`Точка $D$ лежит внутри треугольника $ABC$. $\\angle BAC = ${dg(Aa)}$, $\\angle ABD = ${dg(b)}$, $\\angle ACD = ${dg(c)}$. Найдите угол $BDC$.`,ans:dg(Aa+b+c),alts:degAlts(Aa+b+c),
   hint:`Продлите $BD$ до пересечения со стороной $AC$ в точке $E$ и дважды используйте внешний угол треугольника.`,
   sol:`Продлим $BD$ до пересечения с $AC$ в точке $E$. $\\angle BEC$ — внешний угол $\\triangle ABE$: $\\angle BEC = ${Aa}^\\circ + ${b}^\\circ = ${dg(Aa+b)}$. $\\angle BDC$ — внешний угол $\\triangle DEC$: $\\angle BDC = ${Aa+b}^\\circ + ${c}^\\circ = ${dg(Aa+b+c)}$.`,
   sc:{P,it,lab:{A:90,B:-135,C:-45,D:90}}}}},
{id:'tri2',t:'tri',lv:'A',name:'«Восьмёрка»',res:'∠A + ∠B = ∠C + ∠D',
 gen:()=>{const f=R(50,90);const a=R(35,145-f);let c;do c=R(35,150-f);while(c===a);return [f,a,c]},
 make([f,a,c]){const b=180-f-a,d=180-f-c;const O=[0,0];const A=mul(dir(180-f/2),4*Math.sin(b*RAD)),B=mul(dir(180+f/2),4*Math.sin(a*RAD)),C=mul(dir(-f/2),3.6*Math.sin(d*RAD)),D=mul(dir(f/2),3.6*Math.sin(c*RAD));
  const P={A,B,C,D,O};
  const it=[['s','A','C'],['s','B','D'],['s','A','B'],['s','C','D'],['a','A','O','B',dg(a)],['a','B','O','A',dg(b)],['a','C','O','D',dg(c)],['a','D','O','C','?',{q:1}],
   ['a','O','A','B','',{aux:1,r:14}],['a','O','C','D','',{aux:1,r:14}]];
  return {text:`Отрезки $AC$ и $BD$ пересекаются в точке $O$. $\\angle BAC = ${dg(a)}$, $\\angle ABD = ${dg(b)}$, $\\angle ACD = ${dg(c)}$. Найдите угол $BDC$.`,ans:dg(d),alts:degAlts(d),
   hint:`Углы $AOB$ и $COD$ вертикальные. Чему равна сумма двух других углов в каждом из треугольников?`,
   sol:`$\\angle AOB = \\angle COD$ (вертикальные). В треугольниках $AOB$ и $COD$ сумма двух оставшихся углов одинакова: $\\angle A + \\angle B = \\angle C + \\angle D$. $\\angle BDC = ${a}^\\circ + ${b}^\\circ - ${c}^\\circ = ${dg(d)}$.`,
   sc:{P,it,lab:{A:'a',B:'a',C:'a',D:'a',O:-90}}}}},
/* ===== Равные треугольники ===== */
{id:'cong1',t:'cong',lv:'B',name:'Удвоение медианы',res:'|AC − AB| < 2AD < AC + AB',
 gen:()=>{const m=R(3,8),n=m+2*R(1,3);const lo=(n-m)/2,hi=(n+m)/2;return [m,n,R(55,85),R(lo+1,hi-1),R(0,23)]},
 make([m,n,ang,val,sh]){const lo=(n-m)/2,hi=(n+m)/2;const A=[0,0],C=[n,0],B=mul(dir(ang),m),D=mid(B,C),E=sub(mul(D,2),A);
  const P={A,B,C,D,E};
  const it=[['p',['A','B','C']],['s','A','D'],['t','B','D',1],['t','D','C',1],['s','D','E',{aux:1}],['s','C','E',{aux:1}],['t','A','D',2,{aux:1}],['t','D','E',2,{aux:1}],['L','E','E',0,{aux:1}]];
  const vals=[lo,hi,val,hi+1+(sh%3)];const order=[0,1,2,3].sort((x,y)=>((x*7+sh)%5)-((y*7+sh)%5));const opts=order.map(i=>`$${vals[i]}$`);const ok=order.indexOf(2);
  return {text:`В треугольнике $ABC$ $AB = ${m}$, $AC = ${n}$, $AD$ — медиана. Какое из чисел может быть длиной медианы $AD$?`,opts,ok,ans:String(val),alts:[String(val)],
   hint:`Продлите медиану $AD$ за точку $D$ на такую же длину: $DE = AD$, и соедините $E$ с $C$.`,
   sol:`Продлим $AD$ на $DE = AD$. $\\triangle ABD = \\triangle ECD$ (две стороны и угол между ними), поэтому $CE = AB = ${m}$. В $\\triangle ACE$: $AC - CE < AE < AC + CE$, т. е. $${n-m} < 2AD < ${n+m}$, откуда $${lo} < AD < ${hi}$. Подходит только $${val}$.`,
   sc:{P,it,lab:{A:-135,B:90,C:-45,D:45}}}}},
{id:'cong2',t:'cong',lv:'B',name:'Биссектриса и перпендикуляр',res:'Точка биссектрисы равноудалена от сторон угла',
 gen:()=>[R(1,3)],
 make([k]){const C=[0,0],A=[0,6],B=[8,0],D=[3,0],E=foot(D,A,B);const P={A,B,C,D,E};
  const it=[['p',['A','B','C']],['s','A','D'],['r','C','A','B'],['a','A','C','D','',{r:24}],['a','A','D','B','',{r:28}],['s','D','E',{aux:1}],['r','E','D','B',{aux:1}],['L','E','E',45,{aux:1}]];
  return {text:`В треугольнике $ABC$ $\\angle C = 90^\\circ$, $AD$ — биссектриса, $CD = ${3*k}$, $AB = ${10*k}$. Найдите площадь треугольника $ABD$.`,ans:String(15*k*k),alts:[String(15*k*k)],
   hint:`Опустите перпендикуляр $DE$ из точки $D$ на гипотенузу $AB$.`,
   sol:`Опустим $DE \\perp AB$. Точка биссектрисы равноудалена от сторон угла, поэтому $DE = DC = ${3*k}$. $S_{ABD} = \\frac12 \\cdot AB \\cdot DE = \\frac12 \\cdot ${10*k} \\cdot ${3*k} = ${15*k*k}$.`,
   sc:{P,it,lab:{A:90,B:-30,C:-135,D:-90}}}}},
/* ===== Прямоугольный треугольник ===== */
{id:'rt1',t:'rt',lv:'A',name:'Медиана к гипотенузе',res:'CM = AM = BM = AB/2',
 gen:()=>[R(25,65)],
 make([al]){const C=[0,0],A=[6,0],B=[0,6*Math.tan(al*RAD)],M=mid(A,B);const P={A,B,C,M};
  const it=[['p',['A','B','C']],['s','C','M'],['r','C','A','B'],['d','M'],['t','A','M',1],['t','M','B',1],['a','A','B','C',dg(al)],['a','M','B','C','?',{q:1}],['t','C','M',1,{aux:1}],['c',M,Math.hypot(3,3*Math.tan(al*RAD)),{aux:1}]];
  return {text:`В треугольнике $ABC$ $\\angle C = 90^\\circ$, $\\angle A = ${dg(al)}$, $M$ — середина гипотенузы $AB$. Найдите угол $BMC$.`,ans:dg(2*al),alts:degAlts(2*al),
   hint:`Медиана, проведённая к гипотенузе, равна её половине: $CM = AM$. Какой треугольник получился?`,
   sol:`Точки $A$, $B$, $C$ лежат на окружности с центром $M$, поэтому $CM = AM = BM$. $\\triangle AMC$ — равнобедренный, $\\angle ACM = \\angle A = ${dg(al)}$. $\\angle BMC$ — внешний угол $\\triangle AMC$: $\\angle BMC = 2 \\cdot ${al}^\\circ = ${dg(2*al)}$.`,
   sc:{P,it,lab:{A:-45,B:90,C:-135,M:45}}}}},
{id:'rt2',t:'rt',lv:'C',name:'Общая гипотенуза',res:'B и D лежат на окружности с диаметром AC',
 gen:()=>{const v=R(0,1);if(v){const b=R(12,18);return [1,b,30-b,2*R(3,10)]}const b=R(15,40);return [0,b,R(15,40),0]},
 make([v,b1,d1,x]){const M=[0,0],A=[-3,0],C=[3,0],B=mul(dir(180-2*b1),3),D=mul(dir(180+2*d1),3);const be=b1+d1;const P={A,B,C,D,M};
  const it=[['s','A','B'],['s','B','C'],['s','A','D'],['s','D','C'],['s','A','C'],['d','M'],['r','B','A','C'],['r','D','A','C'],['a','A','B','D',dg(be),{r:24}],
   ['c','M',3,{aux:1}],['s','M','B',{aux:1}],['s','M','D',{aux:1}],['a','M','B','D','',{aux:1,r:14}]];
  if(v)it.push(['s','B','D',{col:QC}]);
  const base=`$\\angle ABC = \\angle ADC = 90^\\circ$, $M$ — середина $AC$, $\\angle BAD = ${dg(be)}$.`;
  const s1=`Медианы $BM$ и $DM$ прямоугольных треугольников $ABC$ и $ADC$ равны половине гипотенузы: $MA = MB = MC = MD$. Значит, $B$ и $D$ лежат на окружности с центром $M$ и диаметром $AC$. Угол $BAD$ — вписанный, угол $BMD$ — центральный, поэтому $\\angle BMD = 2\\angle BAD = ${dg(2*be)}$.`;
  return v?{text:`${base} $AC = ${x}$. Найдите $BD$.`,ans:String(x/2),alts:[String(x/2)],hint:`Проведите медианы $BM$ и $DM$ и окружность с центром $M$.`,sol:`${s1} В $\\triangle BMD$ $MB = MD$ и $\\angle BMD = 60^\\circ$, значит он равносторонний: $BD = MB = \\frac{AC}{2} = ${x/2}$.`,sc:{P,it,lab:{A:180,B:90,C:0,D:-90,M:-60}}}
   :{text:`${base} Найдите угол $BMD$.`,ans:dg(2*be),alts:degAlts(2*be),hint:`Проведите медианы $BM$ и $DM$. Где лежат точки $A$, $B$, $C$, $D$?`,sol:s1,sc:{P,it,lab:{A:180,B:90,C:0,D:-90,M:-60}}}}},
{id:'rt3',t:'rt',lv:'B',name:'Серединный перпендикуляр',res:'BE = CE — соедините точку с концами отрезка',
 gen:()=>[R(0,4)],
 make([i]){const [a,b,x]=[[4,8,5],[3,9,5],[8,16,10],[6,18,10],[9,27,15]][i];const A=[0,0],B=[0,a],C=[b,0],D=mid(B,C),E=[b-x,0];const P={A,B,C,D,E};
  const it=[['p',['A','B','C']],['r','A','B','C'],['s','D','E'],['r','D','E','C'],['t','B','D',1],['t','D','C',1],['d','E'],['s','B','E',{aux:1}],['t','B','E',2,{aux:1}],['t','E','C',2,{aux:1}]];
  return {text:`В треугольнике $ABC$ $\\angle A = 90^\\circ$, $AB = ${a}$, $AC = ${b}$. Серединный перпендикуляр к стороне $BC$ пересекает $AC$ в точке $E$. Найдите $CE$.`,ans:String(x),alts:[String(x)],
   hint:`Соедините точку $E$ с точкой $B$. Чему равен $BE$?`,
   sol:`Соединим $B$ и $E$. Точка $E$ лежит на серединном перпендикуляре к $BC$, поэтому $BE = CE = x$, а $AE = ${b} - x$. По теореме Пифагора в $\\triangle ABE$: $x^2 = ${a}^2 + (${b} - x)^2$, откуда $x = \\frac{${a}^2 + ${b}^2}{2 \\cdot ${b}} = ${x}$.`,
   sc:{P,it,lab:{A:-135,B:90,C:-45,D:45,E:-90}}}}},
/* ===== Четырёхугольники ===== */
{id:'quad2',t:'quad',lv:'A',name:'Средняя линия трапеции',res:'EF = (AD + BC) / 2',
 gen:()=>{const b=R(8,20);let a;do a=R(3,b-3);while((a+b)%2);return [a,b,R(0,1)]},
 make([a,b,v]){const h=b*.45,s=(b-a)*.35;const A=[0,0],D=[b,0],B=[s,h],C=[s+a,h],E=mid(A,B),F=mid(C,D),Q=mid(A,C);const P={A,B,C,D,E,F};
  const it=[['p',['A','B','C','D']],['s','E','F'],['t','A','E',1],['t','E','B',1],['t','C','F',2],['t','F','D',2],['s','A','C',{aux:1}],['d',Q,{aux:1}]];
  const m=(a+b)/2;
  return v?{text:`Средняя линия трапеции равна $${m}$, большее основание равно $${b}$. Найдите меньшее основание.`,ans:String(a),alts:[String(a)],hint:`Средняя линия трапеции равна полусумме оснований.`,
     sol:`Проведём диагональ $AC$: отрезки средней линии — средние линии треугольников $ABC$ и $ACD$, поэтому $EF = \\frac{AD + BC}{2}$. $${m} = \\frac{${b} + BC}{2}$, $BC = 2 \\cdot ${m} - ${b} = ${a}$.`,sc:{P,it,lab:{A:-135,B:120,C:60,D:-45,E:180,F:0}}}
   :{text:`Основания трапеции $ABCD$ равны $${a}$ и $${b}$. Найдите длину её средней линии $EF$.`,ans:String(m),alts:[String(m)],hint:`Проведите диагональ $AC$ — она разделит $EF$ на две средние линии треугольников.`,
     sol:`Диагональ $AC$ пересекает $EF$ в точке $P$. $EP$ — средняя линия $\\triangle ABC$: $EP = \\frac{${a}}{2}$. $PF$ — средняя линия $\\triangle ACD$: $PF = \\frac{${b}}{2}$. $EF = \\frac{${a} + ${b}}{2} = ${m}$.`,sc:{P,it,lab:{A:-135,B:120,C:60,D:-45,E:180,F:0}}}}},
{id:'quad1',t:'quad',lv:'B',name:'Середины сторон четырёхугольника',res:'KL ∥ AC, KL = AC/2',
 gen:()=>[R(6,16),R(6,16),R(0,9)],
 make([d1,d2,z]){const A=[0,0],B=[1+z%3,4+z%2],C=[7+z%2,5],D=[8,.5+z%2*.5];const K=mid(A,B),L=mid(B,C),M=mid(C,D),N=mid(D,A);const P={A,B,C,D,K,L,M,N};
  const it=[['p',['A','B','C','D']],['p',['K','L','M','N'],{col:'#7c3aed'}],['d','K'],['d','L'],['d','M'],['d','N'],['s','A','C',{aux:1}],['s','B','D',{aux:1}]];
  return {text:`Диагонали четырёхугольника $ABCD$ равны $${d1}$ и $${d2}$. $K$, $L$, $M$, $N$ — середины его сторон. Найдите периметр четырёхугольника $KLMN$.`,ans:String(d1+d2),alts:[String(d1+d2)],
   hint:`Проведите диагонали $AC$ и $BD$. Чем являются отрезки $KL$, $LM$, $MN$, $NK$ в получившихся треугольниках?`,
   sol:`$KL$ и $NM$ — средние линии треугольников $ABC$ и $ADC$, поэтому $KL = NM = \\frac{AC}{2}$. Аналогично $LM = KN = \\frac{BD}{2}$. $P_{KLMN} = AC + BD = ${d1} + ${d2} = ${d1+d2}$.`,
   sc:{P,it,lab:{A:'a',B:'a',C:'a',D:'a',K:150,L:90,M:-20,N:-90}}}}},
{id:'quad3',t:'quad',lv:'B',name:'Середины диагоналей трапеции',res:'PQ = (AD − BC) / 2',
 gen:()=>{const a=R(3,9);return [a,a+2*R(2,6)]},
 make([a,b]){const h=b*.42,s=(b-a)*.4;const A=[0,0],D=[b,0],B=[s,h],C=[s+a,h],Pp=mid(A,C),Q=mid(B,D),E=mid(A,B),F=mid(C,D);const P={A,B,C,D,P:Pp,Q,E,F};
  const it=[['p',['A','B','C','D']],['s','A','C'],['s','B','D'],['d','P'],['d','Q'],['s','P','Q',{col:QC,w:2.6}],['s','E','F',{aux:1}],['L','E','E',180,{aux:1}],['L','F','F',0,{aux:1}]];
  return {text:`Основания трапеции $ABCD$: $BC = ${a}$, $AD = ${b}$. $P$ и $Q$ — середины диагоналей $AC$ и $BD$. Найдите $PQ$.`,ans:String((b-a)/2),alts:[String((b-a)/2)],
   hint:`Середины диагоналей лежат на средней линии $EF$ трапеции.`,
   sol:`Середины диагоналей лежат на средней линии $EF$. $EP$ — средняя линия $\\triangle ABC$: $EP = \\frac{BC}{2} = ${nf(a/2)}$. $EQ$ — средняя линия $\\triangle ABD$: $EQ = \\frac{AD}{2} = ${nf(b/2)}$. $PQ = EQ - EP = \\frac{${b} - ${a}}{2} = ${(b-a)/2}$.`,
   sc:{P,it,lab:{A:-135,B:120,C:60,D:-45,P:-80,Q:-100}}}}},
{id:'quad4',t:'quad',lv:'C',name:'Трапеция: перенос диагонали',res:'CE ∥ BD → △ACE с основанием AD + BC',
 gen:()=>{const a=R(2,6);return [a,a+2*R(1,4)]},
 make([a,b]){const h=(a+b)/2;const A=[-b/2,0],D=[b/2,0],B=[-a/2,h],C=[a/2,h],E=[b/2+a,0],O=XL(A,C,B,D);const P={A,B,C,D,E};
  const it=[['p',['A','B','C','D']],['s','A','C'],['s','B','D'],['r',O,'C','D'],['s','C','E',{aux:1}],['s','D','E',{aux:1}],['L','E','E',-60,{aux:1}],['r','C','A','E',{aux:1}]];
  return {text:`Диагонали равнобедренной трапеции $ABCD$ перпендикулярны, основания $BC = ${a}$ и $AD = ${b}$. Найдите площадь трапеции.`,ans:String(h*h),alts:[String(h*h)],
   hint:`Проведите через $C$ прямую $CE \\parallel BD$ до пересечения с продолжением $AD$.`,
   sol:`Проведём $CE \\parallel BD$. $BCED$ — параллелограмм: $DE = BC = ${a}$, $CE = BD = AC$, $\\angle ACE = 90^\\circ$. Треугольник $ACE$ — равнобедренный прямоугольный с гипотенузой $AE = ${a+b}$, его высота $h = \\frac{AE}{2} = ${h}$. Площадь трапеции равна площади $\\triangle ACE$: $S = \\frac{${a} + ${b}}{2} \\cdot ${h} = ${h*h}$.`,
   sc:{P,it,lab:{A:-135,B:135,C:45,D:-90}}}}},
{id:'quad5',t:'quad',lv:'C',name:'Квадрат и угол 45°',res:'Поворот на 90°: EF = BE + DF',
 gen:()=>[R(5,15),R(12,33)],
 make([s,th]){const A=[0,0],B=[0,s],C=[s,s],D=[s,0];const E=[s*Math.tan(th*RAD),s],F=[s,s*Math.tan((45-th)*RAD)],G=[-s*Math.tan((45-th)*RAD),s];const P={A,B,C,D,E,F,G};
  const it=[['p',['A','B','C','D']],['s','A','E'],['s','A','F'],['s','E','F'],['a','A','E','F','45°'],['s','G','B',{aux:1}],['s','A','G',{aux:1}],['L','G','G',120,{aux:1}]];
  return {text:`$ABCD$ — квадрат со стороной $${s}$. Точки $E$ и $F$ лежат на сторонах $BC$ и $CD$, $\\angle EAF = 45^\\circ$. Найдите периметр треугольника $CEF$.`,ans:String(2*s),alts:[String(2*s)],
   hint:`Поверните треугольник $ADF$ вокруг точки $A$ на $90^\\circ$ так, чтобы $D$ перешла в $B$.`,
   sol:`Повернём $\\triangle ADF$ вокруг $A$ на $90^\\circ$: получим $\\triangle ABG$, $BG = DF$, $AG = AF$, $\\angle GAE = 45^\\circ$. $\\triangle AGE = \\triangle AFE$, поэтому $EF = GE = BE + DF$. $P_{CEF} = CE + CF + BE + DF = BC + CD = ${2*s}$.`,
   sc:{P,it,lab:{A:-135,B:135,C:45,D:-45,E:90,F:0}}}}},
/* ===== Окружность ===== */
{id:'circ1',t:'circ',lv:'A',name:'Хорда и расстояние до центра',res:'R² = d² + (AB/2)²',
 gen:()=>[R(0,7),R(0,2)],make(){}},
{id:'circ2',t:'circ',lv:'A',name:'Касательные из одной точки',res:'Радиус в точку касания ⊥ касательной',
 gen:()=>{const v=R(0,1);return v?[1,R(0,6)]:[0,R(30,110)]},
 make([v,x]){let r=3,th=x,pa=0,po=0;if(v){const t=[[3,5,4],[5,13,12],[8,17,15],[6,10,8],[7,25,24],[9,15,12],[12,13,5]][x];[r,po,pa]=t;th=2*Math.asin(r/po)/RAD}
  const sc0=3/r;const rr=3,d=rr/Math.sin(th/2*RAD);const O=[0,0],Pp=[d,0],A=mul(dir(90-th/2),rr),B=mul(dir(-(90-th/2)),rr);const P={O,P:Pp,A,B};
  const it=[['c','O',rr],['d','O'],['s','P','A'],['r','A','O','P',{aux:1}],['s','O','A',{aux:1}]];
  if(!v){it.push(['s','P','B'],['a','P','A','B',dg(th)],['s','O','B',{aux:1}],['r','B','O','P',{aux:1}],['a','O','A','B','?',{q:1}]);
   return {text:`$PA$ и $PB$ — касательные к окружности с центром $O$, $A$ и $B$ — точки касания. $\\angle APB = ${dg(th)}$. Найдите угол $AOB$.`,ans:dg(180-th),alts:degAlts(180-th),
    hint:`Проведите радиусы $OA$ и $OB$ в точки касания.`,
    sol:`Радиус, проведённый в точку касания, перпендикулярен касательной: $\\angle OAP = \\angle OBP = 90^\\circ$. Сумма углов четырёхугольника $OAPB$ равна $360^\\circ$, поэтому $\\angle AOB = 180^\\circ - ${th}^\\circ = ${dg(180-th)}$.`,sc:{P,it,lab:{O:180,P:0,A:90,B:-90}}}}
  it.push(['s','O','P']);
  return {text:`Из точки $P$ к окружности с центром $O$ и радиусом $${r}$ проведена касательная $PA$ ($A$ — точка касания). $PO = ${po}$. Найдите $PA$.`,ans:String(pa),alts:[String(pa)],
   hint:`Проведите радиус $OA$ в точку касания.`,sol:`$OA \\perp PA$, поэтому $\\triangle OAP$ прямоугольный: $PA = \\sqrt{PO^2 - OA^2} = \\sqrt{${po}^2 - ${r}^2} = ${pa}$.`,sc:{P,it,lab:{O:180,P:0,A:90}}}}},
{id:'circ3',t:'circ',lv:'B',name:'Угол, опирающийся на диаметр',res:'Вписанный угол на диаметр = 90°',
 gen:()=>[R(20,65),R(55,125)],
 make([al,fc]){const r=3,O=[0,0],A=[-r,0],B=[r,0],D=mul(dir(180+2*al),r),C=mul(dir(fc),r);const P={A,B,C,D,O};
  const it=[['c','O',r],['s','A','B'],['d','O'],['s','B','D'],['s','B','C'],['s','C','D'],['a','B','A','D',dg(al),{r:30}],['a','C','B','D','?',{q:1}],['s','A','D',{aux:1}],['r','D','A','B',{aux:1}]];
  return {text:`$AB$ — диаметр окружности, точки $C$ и $D$ лежат на окружности по разные стороны от $AB$. $\\angle ABD = ${dg(al)}$. Найдите угол $BCD$.`,ans:dg(90-al),alts:degAlts(90-al),
   hint:`Соедините $A$ и $D$. Чему равен угол $ADB$?`,
   sol:`Соединим $A$ и $D$: $\\angle ADB = 90^\\circ$ (опирается на диаметр), значит $\\angle BAD = 90^\\circ - ${al}^\\circ = ${dg(90-al)}$. Углы $BCD$ и $BAD$ опираются на одну дугу $BD$, поэтому $\\angle BCD = ${dg(90-al)}$.`,
   sc:{P,it,lab:{A:180,B:0,C:'a',D:'a',O:90}}}}},
{id:'circ4',t:'circ',lv:'B',name:'Вписанный и центральный угол',res:'Центральный угол = 2 · вписанный, △AOB — равнобедренный',
 gen:()=>[R(25,70),R(-35,35)],
 make([al,sh]){const r=3,O=[0,0],A=mul(dir(-90-al),r),B=mul(dir(-90+al),r),C=mul(dir(90+sh),r);const P={A,B,C,O};
  const it=[['c','O',r],['p',['A','B','C']],['d','O'],['s','O','A',{w:1.3}],['s','O','B',{w:1.3}],['a','C','A','B',dg(al)],['a','A','O','B','?',{q:1,r:24}],['a','O','A','B',dg(2*al),{aux:1,r:14}]];
  return {text:`Точки $A$, $B$, $C$ лежат на окружности с центром $O$, $\\angle ACB = ${dg(al)}$. Найдите угол $OAB$.`,ans:dg(90-al),alts:degAlts(90-al),
   hint:`Найдите центральный угол $AOB$ и рассмотрите треугольник $AOB$.`,
   sol:`Центральный угол вдвое больше вписанного, опирающегося на ту же дугу: $\\angle AOB = 2 \\cdot ${al}^\\circ = ${dg(2*al)}$. $\\triangle AOB$ — равнобедренный ($OA = OB$): $\\angle OAB = \\frac{180^\\circ - ${2*al}^\\circ}{2} = ${dg(90-al)}$.`,
   sc:{P,it,lab:{A:'a',B:'a',C:'a',O:150}}}}},
{id:'circ6',t:'circ',lv:'B',name:'Площадь сегмента',res:'S сегмента = S сектора − S треугольника',
 gen:()=>R(0,1)?[90,pick([2,4,6,8]),R(0,23)]:[60,pick([6,12]),R(0,23)],
 make([th,r,sh]){const O=[0,0],A=mul(dir(90+th/2),3),B=mul(dir(90-th/2),3);const P={O,A,B};
  let ok,wr;if(th===90){const q=r*r/4,h=r*r/2;ok=`${q}\\pi - ${h}`;wr=[`${q}\\pi`,`${q}\\pi + ${h}`,`${h}\\pi - ${h}`]}else{const q=r*r/6,h=r*r/4;ok=`${q}\\pi - ${h}\\sqrt{3}`;wr=[`${q}\\pi`,`${2*q}\\pi - ${h}\\sqrt{3}`,`${q}\\pi - ${2*h}\\sqrt{3}`]}
  const all=[ok,...wr];const order=[0,1,2,3].sort((x,y)=>((x*5+sh)%7)-((y*5+sh)%7));
  const it=[['sf','O','A','B'],['c','O',3],['d','O'],['s','A','B'],['s','O','A'],['s','O','B'],['a','O','B','A',dg(th)],['f',['O','A','B'],'#bfdbfe',{aux:1}]];
  return {text:`Радиус окружности с центром $O$ равен $${r}$, $\\angle AOB = ${dg(th)}$. Найдите площадь закрашенного сегмента.`,opts:order.map(i=>`$${all[i]}$`),ok:order.indexOf(0),ans:ok,alts:[ok],
   hint:`Сегмент = сектор $AOB$ минус треугольник $AOB$.`,
   sol:`$S_{сектора} = \\frac{${th}}{360}\\pi R^2 = ${th===90?r*r/4:r*r/6}\\pi$, $S_{\\triangle AOB} = \\frac12 R^2 \\sin ${th}^\\circ = ${th===90?r*r/2:r*r/4+'\\sqrt{3}'}$. $S = ${ok}$.`,
   sc:{P,it,lab:{O:-90,A:150,B:30}}}}},
/* ===== Подобие ===== */
{id:'sim2',t:'sim',lv:'A',name:'Прямая, параллельная стороне',res:'DE ∥ BC → △ADE ∼ △ABC',
 gen:()=>[R(2,6),R(1,6),R(1,3)],
 make([x,y,k]){const A=[2.6,5],B=[0,0],C=[7.4,0],t=x/(x+y),D=lerp(A,B,t),E=lerp(A,C,t);const P={A,B,C,D,E};
  const it=[['f',['A','D','E'],'#bfdbfe',{aux:1}],['p',['A','B','C']],['s','D','E'],['>','D','E',1,{t:.55}],['>','B','C',1,{t:.55}]];
  return {text:`В треугольнике $ABC$ $DE \\parallel BC$, $D \\in AB$, $E \\in AC$. $AD = ${x}$, $DB = ${y}$, $BC = ${(x+y)*k}$. Найдите $DE$.`,ans:String(x*k),alts:[String(x*k)],
   hint:`Треугольник $ADE$ подобен треугольнику $ABC$. Найдите коэффициент подобия.`,
   sol:`$\\triangle ADE \\sim \\triangle ABC$ (углы при параллельных прямых равны). $\\frac{DE}{BC} = \\frac{AD}{AB} = \\frac{${x}}{${x+y}}$, $DE = ${(x+y)*k} \\cdot \\frac{${x}}{${x+y}} = ${x*k}$.`,
   sc:{P,it,lab:{A:90,B:-135,C:-45,D:180,E:0}}}}},
{id:'sim1',t:'sim',lv:'B',name:'Высота из прямого угла',res:'CH² = AH · BH, AC² = AH · AB',
 gen:()=>R(0,1)?[0,R(0,9)]:[1,R(0,6)],
 make([v,i]){let ah,hb,ans,txt,sol;
  if(!v){[ah,hb,ans]=[[4,9,6],[1,4,2],[2,8,4],[9,16,12],[3,12,6],[4,16,8],[1,9,3],[16,9,12],[4,25,10],[8,2,4]][i];
   txt=`Найдите $CH$.`;sol=`$\\triangle ACH \\sim \\triangle CBH$ (по двум углам), поэтому $\\frac{CH}{AH} = \\frac{BH}{CH}$, $CH^2 = AH \\cdot BH = ${ah*hb}$, $CH = ${ans}$.`}
  else{[ah,hb,ans]=[[4,5,6],[9,16,15],[16,9,20],[1,3,2],[4,12,8],[9,7,12],[2,6,4]][i];txt=`Найдите $AC$.`;sol=`$\\triangle ACH \\sim \\triangle ABC$ (общий угол $A$ и прямой угол), поэтому $\\frac{AC}{AB} = \\frac{AH}{AC}$, $AC^2 = AH \\cdot AB = ${ah} \\cdot ${ah+hb} = ${ans*ans}$, $AC = ${ans}$.`}
  const H=[0,0],A=[-ah,0],B=[hb,0],C=[0,Math.sqrt(ah*hb)];const P={A,B,C,H};
  const it=[['f',['A','C','H'],'#bfdbfe',{aux:1}],['f',['C','B','H'],'#fed7aa',{aux:1}],['p',['A','B','C']],['s','C','H'],['r','C','A','B'],['r','H','C','B']];
  return {text:`В прямоугольном треугольнике $ABC$ ($\\angle C = 90^\\circ$) $CH$ — высота, $AH = ${ah}$, $BH = ${hb}$. ${txt}`,ans:String(ans),alts:[String(ans)],
   hint:`Высота из прямого угла делит треугольник на два треугольника, подобных исходному.`,sol,sc:{P,it,lab:{A:-135,B:-45,C:90,H:-90}}}}},
{id:'sim3',t:'sim',lv:'B',name:'Диагонали трапеции',res:'△BOC ∼ △DOA, k = AD / BC',
 gen:()=>{const a=R(2,6);return [a,R(a+2,12),R(1,2)]},
 make([a,b,k]){const h=b*.42,s=(b-a)*.45;const A=[0,0],D=[b,0],B=[s,h],C=[s+a,h],O=XL(A,C,B,D);const P={A,B,C,D,O};
  const it=[['f',['B','O','C'],'#fed7aa',{aux:1}],['f',['A','O','D'],'#bfdbfe',{aux:1}],['p',['A','B','C','D']],['s','A','C'],['s','B','D'],['d','O']];
  return {text:`Основания трапеции $ABCD$: $BC = ${a}$, $AD = ${b}$. Диагональ $AC = ${(a+b)*k}$, диагонали пересекаются в точке $O$. Найдите $AO$.`,ans:String(b*k),alts:[String(b*k)],
   hint:`Треугольники $BOC$ и $DOA$ подобны. Чему равно отношение $AO : OC$?`,
   sol:`$\\triangle BOC \\sim \\triangle DOA$ (накрест лежащие углы при $BC \\parallel AD$). $\\frac{AO}{OC} = \\frac{AD}{BC} = \\frac{${b}}{${a}}$, поэтому $AO = ${(a+b)*k} \\cdot \\frac{${b}}{${a+b}} = ${b*k}$.`,
   sc:{P,it,lab:{A:-135,B:120,C:60,D:-45,O:-90}}}}},
/* ===== Тригонометрия ===== */
{id:'trig1',t:'trig',lv:'B',name:'Углы 45° и 30°: опустить высоту',res:'AH = AB · sin B, AC = AH / sin C',
 gen:()=>[R(0,1),R(2,9)],
 make([v,k]){const bA=v?30:45,cA=v?45:30;const h=1;const A=[0,h],B=[-h*ct(bA),0],C=[h*ct(cA),0],H=[0,0];const P={A,B,C,H};
  const it=[['p',['A','B','C']],['a','B','C','A',dg(bA)],['a','C','A','B',dg(cA)],['s','A','H',{aux:1}],['r','H','A','C',{aux:1}],['L','H','H',-90,{aux:1}]];
  if(!v)return {text:`В треугольнике $ABC$ $\\angle B = 45^\\circ$, $\\angle C = 30^\\circ$, $AB = ${k}\\sqrt{2}$. Найдите $AC$.`,ans:String(2*k),alts:[String(2*k)],
   hint:`Опустите высоту $AH$ на сторону $BC$.`,sol:`Проведём высоту $AH$. В $\\triangle ABH$: $AH = AB \\sin 45^\\circ = ${k}\\sqrt{2} \\cdot \\frac{\\sqrt{2}}{2} = ${k}$. В $\\triangle ACH$ катет $AH$ лежит против угла $30^\\circ$: $AC = 2AH = ${2*k}$.`,sc:{P,it,lab:{A:90,B:-135,C:-45}}};
  return {text:`В треугольнике $ABC$ $\\angle B = 30^\\circ$, $\\angle C = 45^\\circ$, $AB = ${2*k}$. Найдите $AC$.`,ans:`${k}\\sqrt{2}`,alts:[`${k}√2`,`${k}sqrt2`,`${k}sqrt(2)`,`${k}*√2`],
   hint:`Опустите высоту $AH$ на сторону $BC$.`,sol:`Проведём высоту $AH$. В $\\triangle ABH$ катет $AH$ лежит против угла $30^\\circ$: $AH = \\frac{AB}{2} = ${k}$. В $\\triangle ACH$: $AC = \\frac{AH}{\\sin 45^\\circ} = ${k}\\sqrt{2}$.`,sc:{P,it,lab:{A:90,B:-135,C:-45}}}}},
{id:'trig2',t:'trig',lv:'C',name:'Угол 60° или 120°: опустить высоту',res:'BH = AB/2, AH = AB·√3/2',
 gen:()=>R(0,1)?[60,R(0,9)]:[120,R(0,5)],
 make([B0,i]){const [a,b,c]=B0===60?[[3,8,7],[5,8,7],[8,3,7],[8,5,7],[7,15,13],[8,15,13],[15,7,13],[15,8,13],[5,21,19],[16,21,19]][i]:[[3,5,7],[5,3,7],[7,8,13],[8,7,13],[5,16,19],[16,5,19]][i];
  const B=[0,0],C=[b,0],A=mul(dir(B0),a),H=[A[0],0];const P={A,B,C,H};
  const it=[['p',['A','B','C']],['a','B','C','A',dg(B0)],['s','A','H',{aux:1}],['r','H','A','C',{aux:1}],['L','H','H',-90,{aux:1}]];if(B0===120)it.push(['s','H','B',{aux:1}]);
  const hc=B0===60?b-a/2:b+a/2;
  return {text:`В треугольнике $ABC$ $AB = ${a}$, $BC = ${b}$, $\\angle B = ${dg(B0)}$. Найдите $AC$.`,ans:String(c),alts:[String(c)],
   hint:B0===60?`Опустите высоту $AH$ на сторону $BC$: в $\\triangle ABH$ угол $BAH$ равен $30^\\circ$.`:`Опустите высоту $AH$ на продолжение стороны $CB$: угол $ABH$ равен $60^\\circ$.`,
   sol:`Проведём высоту $AH$${B0===120?' к продолжению стороны $CB$':''}. В $\\triangle ABH$ $\\angle BAH = 30^\\circ$, поэтому $BH = \\frac{AB}{2} = ${nf(a/2)}$, $AH = \\frac{${a}\\sqrt{3}}{2}$. $HC = ${b} ${B0===60?'-':'+'} ${nf(a/2)} = ${nf(hc)}$. $AC^2 = AH^2 + HC^2 = ${nf(3*a*a/4)} + ${nf(hc*hc)} = ${c*c}$, $AC = ${c}$.`,
   sc:{P,it,lab:{A:90,B:B0===60?-135:-60,C:-45}}}}},
{id:'trig3',t:'trig',lv:'A',name:'Площадь через высоту (30° и 150°)',res:'Катет против 30° = половине гипотенузы',
 gen:()=>{let a,b;do{a=R(3,14);b=R(3,14)}while((a*b)%4);return [a,b,R(0,1)?30:150]},
 make([a,b,C0]){const C=[0,0],B=[a,0],A=mul(dir(C0),b),H=[A[0],0];const P={A,B,C,H};
  const it=[['p',['A','B','C']],['a','C','B','A',dg(C0)],['s','A','H',{aux:1}],['r','H','A','B',{aux:1}],['L','H','H',-90,{aux:1}]];if(C0===150)it.push(['s','H','C',{aux:1}]);
  return {text:`В треугольнике $ABC$ $CA = ${b}$, $CB = ${a}$, $\\angle C = ${dg(C0)}$. Найдите площадь треугольника.`,ans:nf(a*b/4).replace('{,}',','),alts:na(a*b/4),
   hint:`Опустите высоту $AH$ на прямую $CB$.`,
   sol:`Проведём высоту $AH$ к прямой $CB$. В прямоугольном $\\triangle ACH$ угол при вершине $C$ равен $30^\\circ$, катет $AH$ лежит против него: $AH = \\frac{CA}{2} = ${nf(b/2)}$. $S = \\frac12 \\cdot CB \\cdot AH = \\frac12 \\cdot ${a} \\cdot ${nf(b/2)} = ${nf(a*b/4)}$.`,
   sc:{P,it,lab:{A:90,B:-45,C:C0===30?-135:-60}}}}}
];
// circ1: три варианта вопроса
GENS.find(g=>g.id==='circ1').make=function([i,v]){const [r,h,d]=[[5,4,3],[10,8,6],[13,12,5],[13,5,12],[17,15,8],[17,8,15],[25,24,7],[10,6,8]][i];const O=[0,0],A=[-h,-d],B=[h,-d],H=[0,-d];const P={O,A,B,H};
  const it=[['c','O',r],['s','A','B'],['d','O'],['s','O','H',{aux:1}],['s','O','A',{aux:1}],['r','H','O','B',{aux:1}],['L','H','H',-90,{aux:1}]];
  const s0=`Опустим перпендикуляр $OH$ на хорду: он делит её пополам, $AH = ${h}$. Из прямоугольного $\\triangle AOH$: $OA^2 = OH^2 + AH^2$.`;
  const V=[{text:`Радиус окружности с центром $O$ равен $${r}$, хорда $AB = ${2*h}$. Найдите расстояние от центра до хорды.`,ans:String(d),sol:`${s0} $OH = \\sqrt{${r}^2 - ${h}^2} = ${d}$.`},
   {text:`Хорда $AB$ окружности с центром $O$ равна $${2*h}$, расстояние от центра до хорды равно $${d}$. Найдите радиус окружности.`,ans:String(r),sol:`${s0} $R = \\sqrt{${d}^2 + ${h}^2} = ${r}$.`},
   {text:`Радиус окружности с центром $O$ равен $${r}$, расстояние от центра до хорды $AB$ равно $${d}$. Найдите длину хорды $AB$.`,ans:String(2*h),sol:`$OH \\perp AB$ и делит хорду пополам. Из $\\triangle AOH$: $AH = \\sqrt{${r}^2 - ${d}^2} = ${h}$, $AB = 2AH = ${2*h}$.`}][v];
  return Object.assign(V,{alts:[V.ans],hint:`Опустите перпендикуляр $OH$ из центра на хорду и проведите радиус $OA$.`,sc:{P,it,lab:{O:90,A:-150,B:-30}}})};
const GK=Object.fromEntries(GENS.map(g=>[g.id,g]));
TOPICS.forEach(t=>t.gens=GENS.filter(g=>g.t===t.k));

/* ---------------- задание: параметры ↔ текст ---------------- */
function inst(gid,p){const g=GK[gid];if(!g)return null;p=p||g.gen();const r=g.make(p);return Object.assign({gid,p,g,topic:TK[g.t]},r)}
const marker=(gid,p,aux)=>`<div class="gfig" data-g="${gid}:${p.join(',')}"${aux?' data-aux="1"':''}></div>`;
const parseM=s=>{const [gid,ps]=String(s).split(':');return {gid,p:(ps||'').split(',').filter(x=>x!=='').map(Number)}};
function figOf(s,o){const {gid,p}=parseM(s);const g=GK[gid];if(!g)return '';try{return render(g.make(p).sc,o)}catch(e){return ''}}
// в DOM: подставить чертежи вместо меток
function expand(root){(root&&root.querySelectorAll?root:document).querySelectorAll('.gfig[data-g]:not([data-done])').forEach(el=>{el.setAttribute('data-done','1');el.innerHTML=figOf(el.dataset.g,{aux:el.dataset.aux?true:'toggle'})})}
// в строке (для печати)
const expandStr=html=>String(html||'').replace(/<div class="gfig" data-g="([^"]+)"( data-aux="1")?><\/div>/g,(m,g,a)=>`<div class="gfig">${figOf(g,{aux:!!a})}</div>`);
// вопрос для тестов/уроков (формат app.js)
function toQ(I){const base={id:(window.uid?uid():String(Date.now())),topic:'Геометрия: '+I.topic.name,pts:I.g.lv==='A'?1:2,src:'Геометрия · '+I.g.name,
   text:`${marker(I.gid,I.p)}${I.text}`,sol:`${marker(I.gid,I.p,1)}<p><b>Подсказка:</b> ${I.hint}</p><p>${I.sol}</p>`,ans:`$${I.ans}$`};
  if(I.opts)return Object.assign(base,{type:'choice',options:I.opts,answer:'ABCD'[I.ok]});
  return Object.assign(base,{type:'text',options:null,answer:[...new Set([I.ans,...(I.alts||[])])].join('|')})}
function toBank(I){const q=toQ(I);return {id:'G-'+I.gid+'-'+I.p.join('_'),src:'G',v:0,num:'∠',gname:I.g.name,text:q.text,options:q.options,answer:q.answer,topic:q.topic,type:q.type,pts:q.pts,ans:q.ans,sol:q.sol}}
const normG=s=>String(s??'').toLowerCase().replace(/\$/g,'').replace(/\^\\circ|°|градус[а-я]*/g,'').replace(/\\sqrt\{?(\d+)\}?/g,'√$1').replace(/sqrt\(?(\d+)\)?/g,'√$1').replace(/[\s{}\\*]/g,'').replace(/,/g,'.');
const checkG=(I,given)=>{const g=normG(given);return !!g&&[I.ans,...(I.alts||[])].some(a=>normG(a)===g)};

/* ---------------- доступ ---------------- */
const FREE_T='par';
function full(){const u=App.user;if(!u)return false;if(u.role==='admin'||(App.isAdmin&&App.isAdmin()))return true;if(u.role==='teacher')return !!(App.isPremium&&App.isPremium());if(u.role==='student')return !!(window.Cloud&&Cloud.bankState==='ok')||typeof mfFull==='function'&&mfFull();return false}
const canT=k=>k===FREE_T||full();

/* ---------------- стили ---------------- */
const CSS=`.gfig svg,.geofig{max-width:100%;height:auto}.gfig{margin:6px 0 10px}.gfig .gaux{display:none}.gfig.aux .gaux,.geo-card.aux .gaux{display:inline}
.geo-top{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-bottom:16px}
.geo-t{border:2px solid var(--bd,#e2e8f0);background:#fff;border-radius:18px;padding:10px 12px;text-align:left;cursor:pointer;display:flex;gap:10px;align-items:center;font:inherit}
.geo-t .ic{width:38px;height:38px;border-radius:12px;background:#ede9fe;color:#5b21b6;display:grid;place-items:center;font-weight:800;font-family:'Times New Roman',serif;font-size:19px;flex:none}
.geo-t b{display:block;font-size:13.5px;line-height:1.2}.geo-t small{color:#64748b;font-size:11.5px}.geo-t.on{border-color:#7c3aed;background:#faf5ff}.geo-t.lock{opacity:.7}
.geo-wrap{display:grid;grid-template-columns:1fr 300px;gap:16px;align-items:start}@media(max-width:1000px){.geo-wrap{grid-template-columns:1fr}}
.geo-idea{background:linear-gradient(135deg,#faf5ff,#fefce8);border:1px solid #e9d5ff}.geo-idea .pillY{display:inline-block;background:#fde047;border-radius:10px;padding:3px 12px;font-weight:800;font-size:13px;margin-bottom:6px}
.geo-card{margin-bottom:14px}.geo-body{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.geo-body .fg{flex:none;max-width:320px;background:#fff;border-radius:14px;border:1px solid #eef2f7;padding:4px}.geo-body .tx{flex:1;min-width:220px;line-height:1.65}
.geo-card .gaux{display:none}.geo-card.aux .gaux{display:inline}
.geo-ans{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px;align-items:center}.geo-ans .inp{max-width:170px}.geo-opt{border:2px solid #e2e8f0;border-radius:12px;padding:6px 14px;background:#fff;cursor:pointer;font:inherit}.geo-opt.ok{border-color:#16a34a;background:#dcfce7}.geo-opt.no{border-color:#ef4444;background:#fee2e2}
.geo-fb{margin-top:8px;font-weight:700}.geo-sol{margin-top:10px;padding:12px 14px;border-radius:14px;background:#f8fafc;border-left:4px solid #7c3aed;line-height:1.65}
.geo-acts{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.geo-set .it{display:flex;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid #f1f5f9;font-size:13.5px}.geo-set .it span{flex:1}
.geo-lock{text-align:center;padding:34px 20px}`;
function css(){if(document.getElementById('geoCss'))return;const s=document.createElement('style');s.id='geoCss';s.textContent=CSS;document.head.appendChild(s)}

/* ---------------- раздел «Геометрия» ---------------- */
const st=()=>store.get('geo',{t:'par'});
const SET=()=>store.get('geoSet',[]);const setSET=a=>store.set('geoSet',a);
const CUR={};
const isT=()=>App.user&&(App.user.role==='teacher'||App.user.role==='admin');
const I_GEO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20L12 4l9 16z"/><path d="M8 20a4 4 0 0 1 1.4-3"/><path d="M12 4v16" stroke-dasharray="2 2.5"/></svg>';
if(typeof NAV_T!=='undefined'){const i=NAV_T.findIndex(x=>x[0]==='generator');NAV_T.splice(i+1,0,['geometry','Геометрия',I_GEO])}
if(typeof NAV_S!=='undefined'){const i=NAV_S.findIndex(x=>x[0]==='mathfort');NAV_S.splice(i+1,0,['geometry','Геометрия',I_GEO])}
if(typeof NAV_G!=='undefined'){const i=NAV_G.findIndex(x=>x[0]==='generator');NAV_G.splice(i+1,0,['geometry','Геометрия',I_GEO])}
if(typeof TITLES!=='undefined')TITLES.geometry='Геометрия';

function cardHTML(I,n){const g=I.g;
  return `<div class="card geo-card" data-gid="${g.id}"><div class="row sp" style="margin-bottom:8px"><b>${n}. ${esc(g.name)}</b><span class="row" style="gap:6px"><span class="pill">Уровень ${g.lv}</span></span></div>
   <div class="geo-body"><div class="fg">${render(I.sc)}</div><div class="tx">${I.text}
    ${I.opts?`<div class="geo-ans">${I.opts.map((o,k)=>`<button class="geo-opt" data-o="${k}"><b>${'ABCD'[k]})</b> ${o}</button>`).join('')}</div>`
     :`<div class="geo-ans"><input class="inp" data-in placeholder="Ваш ответ"><button class="btn pri sm" data-chk>Проверить</button></div>`}
    <div class="geo-fb" data-fb></div></div></div>
   <div class="geo-acts"><button class="btn sm" data-hint>💡 Вспомогательная линия</button><button class="btn sm" data-sol>📖 Решение</button><button class="btn sm" data-new>↻ Другие числа</button>
    ${isT()?`<button class="btn sm" data-add>＋ В набор</button>${App.data&&App.data.live?'<button class="btn sm" data-live>＋ В текущий урок</button>':''}`:''}</div>
   <div class="geo-sol" data-solbox hidden></div></div>`}
function bindCard(el,I,n){
  const box=()=>el.querySelector('[data-solbox]');const fb=el.querySelector('[data-fb]');
  const showHint=()=>{el.classList.add('aux');const b=box();b.hidden=false;if(!b.dataset.h){b.innerHTML=`<b>💡 Подсказка.</b> ${I.hint}`;b.dataset.h='1';typeset(b)}};
  el.querySelector('[data-hint]').onclick=()=>{if(el.classList.contains('aux')&&box().dataset.s!=='1'){el.classList.remove('aux');box().hidden=true;box().dataset.h='';return}showHint()};
  el.querySelector('[data-sol]').onclick=()=>{el.classList.add('aux');const b=box();b.hidden=false;b.dataset.s='1';b.innerHTML=`<p><b>💡 Подсказка.</b> ${I.hint}</p><p><b>📖 Решение.</b> ${I.sol}</p><p><b>Ответ:</b> $${I.ans}$</p>`;typeset(b)};
  el.querySelector('[data-new]').onclick=()=>{const J=inst(I.gid);CUR[I.gid]=J.p;const d=document.createElement('div');d.innerHTML=cardHTML(J,n);const ne=d.firstElementChild;el.replaceWith(ne);bindCard(ne,J,n);typeset(ne)};
  const win=()=>{fb.innerHTML='<span style="color:var(--ok,#16a34a)">✓ Верно! Отлично.</span>';if(App.user&&App.user.role==='student'&&App.data&&Array.isArray(App.data.results)){const k='geo:'+I.gid+':'+I.p.join(',');if(!App.data.results.some(r=>r.gk===k)){App.data.results.unshift({id:(window.uid?uid():String(Date.now())),gk:k,title:'Геометрия: '+I.g.name,from:'Геометрия',at:Date.now(),res:{correct:1,total:1}});App.save()}}};
  let tries=0;const lose=()=>{tries++;fb.innerHTML=`<span style="color:var(--no,#ef4444)">✗ Пока неверно.</span> ${tries>=2?'Посмотрите вспомогательную линию 💡':'Попробуйте ещё раз.'}`;if(tries>=2)showHint()};
  const chk=el.querySelector('[data-chk]');if(chk){const inp=el.querySelector('[data-in]');const go=()=>checkG(I,inp.value)?win():lose();chk.onclick=go;inp.onkeydown=e=>{if(e.key==='Enter')go()}}
  el.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=+b.dataset.o;if(k===I.ok){b.classList.add('ok');win()}else{b.classList.add('no');lose()}});
  const ad=el.querySelector('[data-add]');if(ad)ad.onclick=()=>{const s=SET();if(s.length>=40){toast('В наборе уже 40 заданий');return}s.push({g:I.gid,p:I.p});setSET(s);toast('Добавлено в набор ✓');paintSet()};
  const lv=el.querySelector('[data-live]');if(lv)lv.onclick=()=>{const L=App.data.live;if(!L)return;L.questions.push(toQ(I));L.parts.forEach(p=>p.marks.push(null));App.save();toast('Задание добавлено в текущий урок ✓')};
}
function paintSet(){const box=document.getElementById('geoSet');if(!box)return;const s=SET();
  box.innerHTML=`<div class="row sp"><b>Мой набор</b><span class="pill">${s.length}</span></div>
   ${s.length?`<div class="geo-set" style="margin:8px 0;max-height:300px;overflow:auto">${s.map((x,j)=>{const g=GK[x.g];return g?`<div class="it"><b>${j+1}.</b><span>${esc(g.name)}<br><small class="muted">${esc(TK[g.t].name)}</small></span><button class="iconbtn" data-rm="${j}" title="Убрать">✕</button></div>`:''}).join('')}</div>`
    :`<p class="small muted" style="margin:8px 0">Нажимайте «＋ В набор» у заданий. Из набора можно распечатать рабочий лист, сохранить тест или начать урок.</p>`}
   <input class="inp" id="geoTitle" placeholder="Название (например, «Параллельные прямые»)" value="${esc(store.get('geoTitle',''))}" style="margin-bottom:8px">
   <div style="display:grid;gap:6px"><button class="btn pri" data-sa="sheet" ${s.length?'':'disabled'}>🖨 Рабочий лист (PDF)</button><button class="btn" data-sa="test" ${s.length?'':'disabled'}>💾 Сохранить как тест</button>
   <button class="btn" data-sa="lesson" ${s.length?'':'disabled'}>▶ Начать урок с набором</button><button class="btn ghost sm" data-sa="clear" ${s.length?'':'disabled'}>🗑 Очистить</button></div>`;
  box.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const a=SET();a.splice(+b.dataset.rm,1);setSET(a);paintSet()});
  const ti=box.querySelector('#geoTitle');ti.oninput=()=>store.set('geoTitle',ti.value);
  box.querySelectorAll('[data-sa]').forEach(b=>b.onclick=()=>{const a=b.dataset.sa;const list=SET().map(x=>inst(x.g,x.p)).filter(Boolean);const title=ti.value.trim()||'Геометрия: вспомогательные линии';
    if(a==='clear'){setSET([]);paintSet();return}
    if(a==='sheet'){printSheet(list,title);return}
    const mk=()=>({id:uid(),title,created:Date.now(),questions:list.map(toQ),source:'geometry'});
    if(typeof limitOk==='function'&&!limitOk('tests'))return;
    const t=mk();App.data.tests.unshift(t);App.save();
    if(a==='test'){toast('Тест сохранён в «Тестах» ✓ Его можно отправить ученикам ссылкой или задать как ДЗ');App.go('tests');return}
    if(a==='lesson'){startLesson(t.id)}});
}
VIEWS.geometry=v=>{css();const S=st();if(!TK[S.t])S.t='par';const T=TK[S.t];const ok=canT(T.k);
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Геометрия · 7–9 класс</div><h1 class="ptitle">Вспомогательные линии</h1></div>
    ${isT()?`<div class="row" style="gap:8px"><button class="btn" id="gWb">📘 Рабочая тетрадь</button></div>`:''}</div>
   <div class="geo-top">${TOPICS.map(t=>`<button class="geo-t ${t.k===T.k?'on':''} ${canT(t.k)?'':'lock'}" data-t="${t.k}"><span class="ic">${t.ic}</span><span><b>${t.name}${canT(t.k)?'':' 🔒'}</b><small>${!full()&&t.k===FREE_T&&App.user?'🎁 Открыто бесплатно':t.gens.length+' '+plural(t.gens.length,'тип задач','типа задач','типов задач')}</small></span></button>`).join('')}</div>
   <div class="${isT()?'geo-wrap':''}"><div>
    <div class="card geo-idea" style="margin-bottom:14px"><span class="pillY">Главная идея</span><h3 style="margin:4px 0 6px">${T.name}: ${T.sub.toLowerCase()}</h3><p style="margin:0;line-height:1.6">${T.idea}</p>
     <p class="small" style="margin:8px 0 0"><b>Лайфхак:</b> ${T.life}</p></div>
    <div id="geoList">${ok?'':`<div class="card geo-lock"><div style="font-size:42px">🔒</div><h3>Тема доступна в «Премиум»</h3><p class="muted">${isT()?'Бесплатно открыта тема «Параллельные прямые». С тарифом «Премиум» — все 8 тем, рабочие листы, рабочая тетрадь и задания в уроки для всех ваших учеников.':'Эта тема откроется, когда ваш учитель подключит «Премиум». Тема «Параллельные прямые» открыта бесплатно.'}</p>${isT()?'<button class="btn pri" id="gPrem">⭐ Подключить «Премиум»</button>':''}</div>`}</div></div>
    ${isT()?`<div><div class="card" id="geoSet" style="position:sticky;top:12px"></div></div>`:''}</div>`;
  $$('[data-t]',v).forEach(b=>b.onclick=()=>{S.t=b.dataset.t;store.set('geo',S);VIEWS.geometry(v)});
  const pr=$('#gPrem',v);if(pr)pr.onclick=()=>typeof openSubscription==='function'?openSubscription():null;
  const wb=$('#gWb',v);if(wb)wb.onclick=()=>workbookDialog();
  if(ok){const list=$('#geoList',v);T.gens.forEach((g,j)=>{const I=inst(g.id,CUR[g.id]);CUR[g.id]=I.p;const d=document.createElement('div');d.innerHTML=cardHTML(I,j+1);const el=d.firstElementChild;list.appendChild(el);bindCard(el,I,j+1)})}
  paintSet();typeset(v);
};

/* ---------------- выбор задания для урока/теста ---------------- */
window.geoPick=function(onPick){css();let t=st().t;if(!TK[t])t='par';
  const m=modal(`<div class="mh"><h3>📐 Геометрия: вспомогательные линии</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div class="chips" id="gpT" style="margin-bottom:10px"></div><div id="gpL"></div></div><div class="mf"><button class="btn" data-close>Готово</button></div>`,{wide:true});
  const paint=()=>{$('#gpT',m).innerHTML=TOPICS.map(x=>`<button class="chip ${x.k===t?'on':''}" data-k="${x.k}" style="padding:6px 11px">${x.ic} ${x.name}${canT(x.k)?'':' 🔒'}</button>`).join('');
    $$('#gpT [data-k]',m).forEach(b=>b.onclick=()=>{t=b.dataset.k;paint()});
    if(!canT(t)){$('#gpL',m).innerHTML=`<div class="geo-lock"><div style="font-size:36px">🔒</div><p>Тема доступна в «Премиум». Бесплатно открыта тема «Параллельные прямые».</p></div>`;return}
    const L=TK[t].gens.map(g=>inst(g.id));
    $('#gpL',m).innerHTML=L.map((I,j)=>`<div class="pitem" style="margin-bottom:10px;align-items:flex-start"><div style="flex:none;width:170px">${render(I.sc,{aux:false,W:170,H:140})}</div><div class="t" style="max-height:none"><div class="small muted">${esc(I.g.name)} · уровень ${I.g.lv}</div>${I.text}</div><button class="btn sm pri" data-pk="${j}">＋</button></div>`).join('');
    $$('[data-pk]',m).forEach(b=>b.onclick=()=>{onPick(toBank(L[+b.dataset.pk]));b.textContent='✓';b.disabled=true});typeset($('#gpL',m))};
  paint()};

/* ---------------- печать: оформление QED ---------------- */
const LOGO=`<svg viewBox="0 0 120 120" width="64" height="64"><defs><radialGradient id="qg" cx=".4" cy=".35"><stop offset="0" stop-color="#8b5cf6"/><stop offset="1" stop-color="#5b21b6"/></radialGradient></defs><circle cx="60" cy="60" r="56" fill="url(#qg)" stroke="#c4b5fd" stroke-width="3"/><circle cx="60" cy="60" r="44" fill="none" stroke="#7c3aed" stroke-width="2" opacity=".6"/><text x="60" y="50" text-anchor="middle" font-family="Montserrat,Arial" font-weight="800" font-size="25" fill="#fff">QED</text><path d="M38 62 Q60 80 82 62" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="72" r="3" fill="#fde047"/><text x="60" y="94" text-anchor="middle" font-family="Montserrat,Arial" font-weight="700" font-size="9" letter-spacing="2" fill="#ede9fe">MATH SPACE</text><path d="M24 22l2 5 5 .5-4 3 1.2 5-4.2-2.6-4.2 2.6 1.2-5-4-3 5-.5z" fill="#fde047"/><path d="M96 20l1.6 4 4 .4-3 2.5 1 4-3.6-2.1-3.6 2.1 1-4-3-2.5 4-.4z" fill="#fde047"/></svg>`;
const BG=`background-image:url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><g fill="none" stroke="#e5e7eb" stroke-width="1.2"><path d="M0 80 L160 0 L300 120 L420 40"/><path d="M0 260 L120 180 L300 320 L420 230"/><path d="M160 0 L120 180 L300 120 L300 320"/><path d="M0 420 L120 180"/><path d="M420 230 L300 120"/></g></svg>')}")`;
const PCSS=`@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact}body{font-family:'Open Sans',Arial,sans-serif;color:#1f2937;font-size:13.5px}
.pg{width:210mm;min-height:297mm;padding:14mm 14mm 16mm;position:relative;page-break-after:always;break-after:page;${BG};background-size:420px}.pg:last-child{page-break-after:auto}
.hd{display:flex;align-items:center;gap:14px;margin-bottom:14px}.hd .pl{background:#fde047;border-radius:12px;padding:6px 16px;font-weight:800;font-size:17px}.hd .who{margin-left:auto;text-align:right;font-size:11.5px;color:#6b7280}
h1{font-size:25px;margin:6px 0 14px;font-weight:800}h2{font-size:19px;margin:0 0 10px}
.cd{border:2px solid #5b21b6;border-radius:18px;padding:14px 16px;margin:0 0 14px;background:#fff;page-break-inside:avoid;break-inside:avoid;position:relative}
.cd .lb{display:inline-block;background:#fde047;border-radius:10px;padding:3px 12px;font-weight:800;font-size:13px;margin:-2px 0 8px}.cd .lb.v{background:#5b21b6;color:#fff}
.tip{border:1.5px dashed #eab308;background:#fefce8;border-radius:14px;padding:10px 14px;font-weight:600;page-break-inside:avoid}
table.tb{width:100%;border-collapse:collapse}table.tb th{background:#ede9fe;font-weight:700;padding:6px;border:1px solid #c4b5fd;font-size:12.5px}table.tb td{border:1px solid #ddd6fe;padding:6px;vertical-align:middle;text-align:center;font-size:12.5px}
.tk{display:flex;gap:12px;align-items:flex-start;padding:10px 0;border-bottom:1px dashed #ddd6fe;page-break-inside:avoid;break-inside:avoid}.tk:last-child{border-bottom:0}.tk .n{width:28px;height:28px;border-radius:50%;background:#5b21b6;color:#fff;font-weight:800;display:grid;place-items:center;flex:none}
.tk .t{flex:1;line-height:1.6}.tk .f{flex:none}.ansb{display:inline-block;margin-top:6px;border:1.5px solid #c4b5fd;border-radius:8px;padding:4px 10px;min-width:120px;color:#6b7280;font-size:12px}
.opts{display:flex;gap:14px;flex-wrap:wrap;margin-top:4px}.st{display:flex;gap:10px;margin:6px 0;line-height:1.6}.st .n{width:22px;height:22px;border-radius:50%;background:#5b21b6;color:#fff;font-weight:800;display:grid;place-items:center;flex:none;font-size:12px;margin-top:2px}
.cover{display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:30mm}.cover .big{font-size:34px;font-weight:800;line-height:1.2;margin:18px 0 10px}.cover .yl{background:#fde047;padding:4px 14px;border-radius:10px;font-weight:800;font-size:22px}
.chip{display:inline-block;background:#5b21b6;color:#fff;border-radius:999px;padding:6px 16px;font-weight:700;margin:4px}.keyg{columns:2;font-size:13px}.keyg div{break-inside:avoid;margin:0 0 6px}
.foot{position:absolute;bottom:8mm;left:14mm;right:14mm;font-size:10.5px;color:#9ca3af;display:flex;justify-content:space-between}`;
function openPrint(title,body){const w=window.open('','_blank');if(!w){toast('Разрешите всплывающие окна для печати');return}
  w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${esc(title)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800&family=Open+Sans:wght@400;600;700;800&display=swap">
   <script>window.MathJax={tex:{inlineMath:[['$','$']]},startup:{pageReady:()=>MathJax.startup.defaultPageReady().then(()=>document.fonts.ready).then(()=>setTimeout(()=>print(),500))}}<\/script>
   <script src="${baseURL().replace(/[^/]*$/,'')}vendor/mathjax/tex-chtml.js"><\/script><style>${PCSS}</style></head><body>${body}</body></html>`);w.document.close()}
const who=()=>{const n=App.user?(App.name?App.name():''):'';return n||AUTHOR};
const hd=pl=>`<div class="hd">${LOGO.replace('width="64" height="64"','width="54" height="54"')}<span class="pl">${pl}</span><div class="who"><b>${esc(who())}</b><br>QED Math Space</div></div>`;
const pfoot=t=>`<div class="foot"><span>${esc(t)}</span><span>QED Math Space · qedmath.netlify.app</span></div>`;
const taskBlock=(I,n,o={})=>`<div class="tk"><div class="n">${n}</div><div class="t">${I.text}${I.opts?`<div class="opts">${I.opts.map((x,k)=>`<span><b>${'ABCD'[k]})</b> ${x}</span>`).join('')}</div>`:''}<div><span class="ansb">Ответ: </span></div></div><div class="f">${render(I.sc,{aux:false,W:o.W||250,H:o.H||190})}</div></div>`;
function printSheet(list,title){
  const per=5;const pages=[];for(let i=0;i<list.length;i+=per)pages.push(list.slice(i,i+per));
  const body=pages.map((pg,pi)=>`<div class="pg">${hd('Рабочий лист')}${pi===0?`<h1>${esc(title)}</h1><div style="margin:-6px 0 12px;color:#6b7280">Ф. И.: ____________________________ &nbsp; Класс: ______ &nbsp; Дата: __________</div>`:''}
    <div class="cd"><span class="lb">${pi===0?'Задания':'Задания (продолжение)'}</span>${pg.map((I,j)=>taskBlock(I,pi*per+j+1)).join('')}</div>${pfoot(title)}</div>`).join('')
   +`<div class="pg">${hd('Ответы и решения')}<h1>Ответы — ${esc(title)}</h1>${list.map((I,j)=>`<div class="cd"><span class="lb v">№${j+1} · ${esc(I.g.name)}</span><div style="display:flex;gap:14px;align-items:flex-start"><div style="flex:1;line-height:1.6"><p style="margin:0 0 6px"><b>Вспомогательная линия:</b> ${I.hint}</p><p style="margin:0 0 6px">${I.sol}</p><b>Ответ: $${I.ans}$</b></div><div>${render(I.sc,{aux:true,W:190,H:150})}</div></div></div>`).join('')}${pfoot(title)}</div>`;
  openPrint(title,body)}
function workbookDialog(){const s=st();const m=modal(`<div class="mh"><h3>📘 Рабочая тетрадь по геометрии</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
  <p class="small muted">Тетрадь в стиле QED: обложка, для каждой темы — «Главная идея», таблица «признак → вспомогательная линия → результат», разбор примера и задания для самостоятельной работы. В конце — ответы. Числа в заданиях каждый раз новые.</p>
  <label class="lb">Темы</label><div style="display:grid;gap:4px">${TOPICS.map(t=>`<label class="chk"><input type="checkbox" value="${t.k}" ${t.k===s.t&&canT(t.k)?'checked':''} ${canT(t.k)?'':'disabled'}><span>${t.ic} ${t.name}${canT(t.k)?'':' 🔒'}</span></label>`).join('')}</div>
  <label class="lb" style="margin-top:10px">Класс</label><input class="inp" id="wbG" value="7–9 класс"><label class="lb">Заданий для самостоятельной работы в каждой теме</label><select class="inp" id="wbN"><option>3</option><option selected>4</option><option>6</option></select></div>
  <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="wbGo">🖨 Сформировать PDF</button></div>`);
  $('#wbGo',m).onclick=()=>{const ks=$$('input:checked',m).map(c=>c.value);if(!ks.length){toast('Выберите хотя бы одну тему');return}printWorkbook(ks,{grade:$('#wbG',m).value,n:+$('#wbN',m).value});m.close()}}
function printWorkbook(keys,o={}){const n=o.n||4;const title='Геометрия: вспомогательные линии';const ans=[];let num=0;
  let body=`<div class="pg"><div class="cover">${LOGO.replace('width="64" height="64"','width="150" height="150"')}<div style="margin-top:26px"><span class="yl">Рабочая тетрадь</span></div><div class="big">Геометрия:<br>вспомогательные линии</div>
    <div><span class="chip">${esc(o.grade||'7–9 класс')}</span><span class="chip" style="background:#7c3aed">Геометрия</span></div>
    <div class="cd" style="margin-top:26px;text-align:left;width:150mm"><span class="lb">Содержание</span>${keys.map((k,i)=>`<div class="st"><span class="n">${i+1}</span><span><b>${TK[k].name}</b> — ${TK[k].sub.toLowerCase()}</span></div>`).join('')}</div>
    <div style="margin-top:14px;font-size:15px"><b>${esc(who())}</b></div><div style="margin-top:28px;font-size:14px;color:#6b7280">Ученик: ______________________________</div></div>${pfoot(title)}</div>`;
  keys.forEach((k,ti)=>{const T=TK[k];const ex=inst(T.gens[0].id);
    body+=`<div class="pg">${hd('Рабочая тетрадь')}<h1>Тема ${ti+1}. ${T.name}</h1>
     <div class="cd"><span class="lb">Главная идея</span><div style="line-height:1.6">${T.idea}</div></div>
     <div class="cd"><span class="lb">Признак → вспомогательная линия → результат</span><table class="tb"><thead><tr><th>Что видим</th><th>Что проводим</th><th>Что получаем</th></tr></thead><tbody>
     ${T.gens.map(g=>{const I=inst(g.id);return `<tr><td>${render(I.sc,{aux:false,W:150,H:105})}<div style="font-size:11.5px;margin-top:2px"><b>${esc(g.name)}</b></div></td><td>${render(I.sc,{aux:true,W:150,H:105})}</td><td style="text-align:left">${esc(g.res)}</td></tr>`}).join('')}</tbody></table></div>${pfoot(T.name)}</div>`;
    body+=`<div class="pg">${hd('Рабочая тетрадь')}<h2>Разбор примера</h2><div class="cd"><span class="lb v">${esc(ex.g.name)}</span><div style="display:flex;gap:16px;align-items:flex-start"><div style="flex:1;line-height:1.65">${ex.text}${ex.opts?`<div class="opts">${ex.opts.map((x,k)=>`<span><b>${'ABCD'[k]})</b> ${x}</span>`).join('')}</div>`:''}
      <div class="st"><span class="n">1</span><span><b>Вспомогательная линия.</b> ${ex.hint}</span></div><div class="st"><span class="n">2</span><span><b>Решение.</b> ${ex.sol}</span></div>
      <div style="margin-top:8px;border:2px solid #16a34a;background:#f0fdf4;border-radius:12px;padding:6px 12px;display:inline-block"><b>Ответ: $${ex.ans}$</b></div></div><div>${render(ex.sc,{aux:true,W:230,H:180})}</div></div></div>
     <h2>Реши сам</h2><div class="cd"><span class="lb">Задания</span>${Array.from({length:n},(_,j)=>{const g=T.gens[(j+1)%T.gens.length];const I=inst(g.id);num++;ans.push([num,I]);return taskBlock(I,num,{W:220,H:160})}).join('')}</div>
     <div class="tip">Лайфхак: ${T.life}</div>${pfoot(T.name)}</div>`});
  body+=`<div class="pg">${hd('Ответы')}<h1>Ответы</h1><div class="cd"><div class="keyg">${ans.map(([k,I])=>`<div><b>${k}.</b> $${I.ans}$ <span style="color:#6b7280">— ${I.hint.replace(/<[^>]+>/g,'')}</span></div>`).join('')}</div></div>${pfoot(title)}</div>`;
  openPrint('Рабочая тетрадь — '+title,body)}

/* ---------------- шаблоны для «Рабочих листов» (sheets.js) ---------------- */
function tpl(){return GENS.map(g=>({id:'geo_'+g.id,topic:'Геометрия: '+TK[g.t].name,name:g.name,lv:g.lv,pts:g.lv==='A'?1:2,desc:'Использует вспомогательное построение: '+g.res,gr:[7,9],
  gen(){const I=inst(g.id);return {text:I.text+(I.opts?' '+I.opts.map((x,k)=>`${'ABCD'[k]}) ${x}`).join('; ')+'.':''),ans:`$${I.ans}$`,fig:{t:'geo',g:g.id,p:I.p}}}}))}
const figWS=f=>{const g=GK[f.g];if(!g)return '';try{return render(g.make(f.p).sc,{aux:false,W:210,H:170}).replace('class="geofig"','class="wsfig geofig"')}catch(e){return ''}};

window.QED_GEO={render,inst,toQ,toBank,expand,expandStr,tpl,figWS,printWorkbook,printSheet,GENS,TOPICS,checkG};
})();
