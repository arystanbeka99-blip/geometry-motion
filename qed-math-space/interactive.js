/* =====================================================================
   QED Math Space — Интерактивные задания
   5 тренажёров × 3 уровня: Угломер, Дроби, Единичная окружность,
   Графики, Координатная плоскость. Перетаскивание, авто-проверка,
   подсказки, результаты ученика, режим «на весь экран» для урока.
   Доступ: учитель «Премиум»; ученики учителя с подпиской.
   ===================================================================== */
(function(){
'use strict';
const NS='http://www.w3.org/2000/svg';
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const RN=(a,b)=>{let x;do x=R(a,b);while(x===0);return x};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const D2R=Math.PI/180;
const K=(ru,kz)=>localStorage.getItem('qed:lang')==='kz'?kz:ru;
function E(tag,at={},parent){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(parent)parent.appendChild(e);return e}
function svgPt(svg,ev){const p=svg.createSVGPoint();p.x=ev.clientX;p.y=ev.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function draggable(svg,node,onMove,onEnd){node.style.cursor='grab';node.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();document.body.style.cursor='grabbing';
  const mv=ev=>{ev.preventDefault();onMove(svgPt(svg,ev))};const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);removeEventListener('pointercancel',up);document.body.style.cursor='';onEnd&&onEnd()};
  addEventListener('pointermove',mv,{passive:false});addEventListener('pointerup',up);addEventListener('pointercancel',up)})}
const C={ink:'#1d2433',teal:'#0f766e',acc:'#f59e0b',blue:'#2563eb',pink:'#ec4899',grid:'#e3e8f0',ok:'#16a34a',bad:'#dc2626',fill:'rgba(15,118,110,.10)'};
const parseNum=s=>{s=String(s||'').trim().replace(',','.').replace(/\s/g,'').replace('−','-').replace('°','');if(!s)return NaN;
  const m=s.match(/^(-?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);if(m)return +m[1]/+m[2];return +s};
const near=(a,b,t=1e-6)=>Math.abs(a-b)<=t;

/* ---------- общие рисовалки ---------- */
function angAt(P,A,B){const v1=[A.x-P.x,A.y-P.y],v2=[B.x-P.x,B.y-P.y];const c=(v1[0]*v2[0]+v1[1]*v2[1])/(Math.hypot(...v1)*Math.hypot(...v2));return Math.acos(Math.max(-1,Math.min(1,c)))/D2R}
function arc(g,P,A,B,r,color,label){const a1=Math.atan2(A.y-P.y,A.x-P.x),a2=Math.atan2(B.y-P.y,B.x-P.x);let d=a2-a1;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  const x1=P.x+r*Math.cos(a1),y1=P.y+r*Math.sin(a1),x2=P.x+r*Math.cos(a1+d),y2=P.y+r*Math.sin(a1+d);
  E('path',{d:`M${P.x},${P.y} L${x1},${y1} A${r},${r} 0 0 ${d>0?1:0} ${x2},${y2} Z`,fill:color,'fill-opacity':.22,stroke:color,'stroke-width':2},g);
  if(label!=null){const m=a1+d/2;const t=E('text',{x:P.x+(r+20)*Math.cos(m),y:P.y+(r+20)*Math.sin(m)+5,'text-anchor':'middle','font-size':16,'font-weight':700,fill:color},g);t.textContent=label}}
function txt(g,x,y,s,at={}){const t=E('text',Object.assign({x,y,'font-size':16,fill:C.ink,'font-family':'Times New Roman,serif','font-style':'italic','text-anchor':'middle'},at),g);t.textContent=s;return t}
function handle(g,x,y,color=C.teal){const h=E('g',{},g);E('circle',{cx:x,cy:y,r:16,fill:color,'fill-opacity':.15},h);E('circle',{cx:x,cy:y,r:7,fill:color,stroke:'#fff','stroke-width':2},h);return h}
function grid(g,ox,oy,s,nx,ny){for(let i=-nx;i<=nx;i++)E('line',{x1:ox+i*s,y1:oy-ny*s,x2:ox+i*s,y2:oy+ny*s,stroke:C.grid,'stroke-width':1},g);for(let j=-ny;j<=ny;j++)E('line',{x1:ox-nx*s,y1:oy+j*s,x2:ox+nx*s,y2:oy+j*s,stroke:C.grid,'stroke-width':1},g);
  E('line',{x1:ox-nx*s-6,y1:oy,x2:ox+nx*s+6,y2:oy,stroke:C.ink,'stroke-width':1.6},g);E('line',{x1:ox,y1:oy+ny*s+6,x2:ox,y2:oy-ny*s-6,stroke:C.ink,'stroke-width':1.6},g);
  E('path',{d:`M${ox+nx*s+6},${oy-5}L${ox+nx*s+14},${oy}L${ox+nx*s+6},${oy+5}M${ox-5},${oy-ny*s-6}L${ox},${oy-ny*s-14}L${ox+5},${oy-ny*s-6}`,fill:'none',stroke:C.ink,'stroke-width':1.6},g);
  for(let i=-nx;i<=nx;i++)if(i)txt(g,ox+i*s,oy+17,i,{'font-size':11,'font-style':'normal',fill:'#64748b'});for(let j=-ny;j<=ny;j++)if(j)txt(g,ox-12,oy-j*s+4,j,{'font-size':11,'font-style':'normal',fill:'#64748b'});
  txt(g,ox-10,oy+16,'0',{'font-size':11,'font-style':'normal'});txt(g,ox+nx*s+12,oy+18,'x');txt(g,ox+12,oy-ny*s-8,'y')}

/* =====================================================================
   ТРЕНАЖЁРЫ: gen(level) → task {q, input?, choices?, setup(svg,ui), check(val) → true/false, hint, sol}
   ===================================================================== */
const TR={};

/* ---------- 1. Угломер ---------- */
TR.angle={name:'Угломер',ic:'📐',sub:'Двигай вершины — следи за углами',color:'#f59e0b',
 lv:{A:'Сумма углов треугольника',B:'Построй угол и равнобедренный треугольник',C:'Вписанный и центральный углы'},
 gen(L){
  if(L==='A'){
    if(Math.random()<.55){const a=R(30,95),b=R(25,150-a);return {q:K(`В треугольнике $ABC$: $\\angle A = ${a}^\\circ$, $\\angle B = ${b}^\\circ$. Найдите $\\angle C$.`,`$ABC$ үшбұрышында $\\angle A = ${a}^\\circ$, $\\angle B = ${b}^\\circ$. $\\angle C$ табыңыз.`),input:'°',
      setup:(svg)=>triStage(svg,{fixed:[a,b],hideC:true}),check:v=>near(parseNum(v),180-a-b,.01),hint:K('Сумма углов треугольника равна $180^\\circ$.','Үшбұрыш бұрыштарының қосындысы $180^\\circ$-қа тең.'),sol:`$\\angle C = 180^\\circ - ${a}^\\circ - ${b}^\\circ = ${180-a-b}^\\circ$`}}
    const x=R(25,120);let st;return {q:K(`Перемещайте вершины так, чтобы $\\angle C = ${x}^\\circ$.`,`Төбелерді $\\angle C = ${x}^\\circ$ болатындай жылжытыңыз.`),setup:(svg)=>{st=triStage(svg,{});return st},check:()=>Math.abs(st.ang()[2]-x)<=1,hint:K('Чем ближе вершина $C$ к стороне $AB$, тем больше угол $C$.','$C$ төбесі $AB$ қабырғасына неғұрлым жақын болса, $C$ бұрышы соғұрлым үлкен.'),sol:K(`Нужно, чтобы на дуге у вершины $C$ было $${x}^\\circ$ (допускается ±1°).`,`$C$ төбесіндегі доғада $${x}^\\circ$ болуы керек (±1° рұқсат).`)}}
  if(L==='B'){
    if(Math.random()<.5){const t=R(20,140);t%2?0:0;const top=t%2?t+1:t;return {q:K(`В равнобедренном треугольнике угол при вершине равен $${top}^\\circ$. Найдите угол при основании.`,`Тең бүйірлі үшбұрыштың төбесіндегі бұрышы $${top}^\\circ$. Табанындағы бұрышты табыңыз.`),input:'°',
      setup:(svg)=>isoStage(svg,{top,show:'top'}),check:v=>near(parseNum(v),(180-top)/2,.01),hint:K('Углы при основании равны, а сумма всех углов — $180^\\circ$.','Табанындағы бұрыштар тең, ал барлық бұрыштардың қосындысы — $180^\\circ$.'),sol:`$(180^\\circ - ${top}^\\circ) : 2 = ${(180-top)/2}^\\circ$`}}
    const b=R(25,75);let st;return {q:K(`Двигайте вершину $C$ вверх-вниз: постройте равнобедренный треугольник с углом при основании $${b}^\\circ$.`,`$C$ төбесін жоғары-төмен жылжытыңыз: табанындағы бұрышы $${b}^\\circ$ болатын тең бүйірлі үшбұрыш салыңыз.`),setup:(svg)=>{st=isoStage(svg,{drag:true});return st},check:()=>Math.abs(st.base()-b)<=1,hint:K('Выше вершина — больше углы при основании.','Төбе жоғары болған сайын табанындағы бұрыштар үлкейеді.'),sol:K(`Угол при основании $${b}^\\circ$, угол при вершине $${180-2*b}^\\circ$.`,`Табанындағы бұрыш $${b}^\\circ$, төбесіндегі бұрыш $${180-2*b}^\\circ$.`)}}
  const c=2*R(25,80);if(Math.random()<.5)return {q:K(`Центральный угол $AOB$ равен $${c}^\\circ$. Найдите вписанный угол $ACB$, опирающийся на ту же дугу. Подвигайте точку $C$ — меняется ли угол?`,`$AOB$ центрлік бұрышы $${c}^\\circ$. Сол доғаға тірелетін $ACB$ іштей сызылған бұрышын табыңыз. $C$ нүктесін жылжытып көріңіз — бұрыш өзгере ме?`),input:'°',
    setup:(svg)=>circStage(svg,{central:c}),check:v=>near(parseNum(v),c/2,.01),hint:K('Вписанный угол равен половине центрального, опирающегося на ту же дугу.','Іштей сызылған бұрыш сол доғаға тірелетін центрлік бұрыштың жартысына тең.'),sol:`$\\angle ACB = ${c}^\\circ : 2 = ${c/2}^\\circ$`};
  let st;const w=R(20,75);return {q:K(`Перемещайте точки $A$ и $B$ по окружности так, чтобы вписанный угол $ACB$ был равен $${w}^\\circ$.`,`$A$ және $B$ нүктелерін шеңбер бойымен $ACB$ іштей сызылған бұрышы $${w}^\\circ$ болатындай жылжытыңыз.`),setup:(svg)=>{st=circStage(svg,{central:100,dragAB:true});return st},check:()=>Math.abs(st.insc()-w)<=1,hint:K('Вписанный угол — половина центрального. Нужен центральный угол $'+(2*w)+'^\\circ$.','Іштей сызылған бұрыш — центрлік бұрыштың жартысы. Центрлік бұрыш $'+(2*w)+'^\\circ$ болуы керек.'),sol:K(`Центральный угол $AOB = ${2*w}^\\circ$, вписанный $= ${w}^\\circ$.`,`Центрлік бұрыш $AOB = ${2*w}^\\circ$, іштей сызылған $= ${w}^\\circ$.`)};
 }};
function triStage(svg,{fixed,hideC}){
  const g=E('g',{},svg);let P;
  if(fixed){const [a,b]=fixed;const A={x:90,y:330},B={x:470,y:330};const ta=Math.tan(a*D2R),tb=Math.tan(b*D2R);const x=(B.x*tb+A.x*ta)/(ta+tb);P=[A,B,{x,y:330-(x-A.x)*ta}];if(P[2].y<40){const k=(330-40)/(330-P[2].y);P=P.map(p=>({x:A.x+(p.x-A.x)*k,y:330-(330-p.y)*k}))}}
  else P=[{x:110,y:320},{x:450,y:330},{x:260,y:90}];
  function paint(){g.innerHTML='';const [A,B,Cc]=P;const an=[angAt(A,B,Cc),angAt(B,Cc,A),angAt(Cc,A,B)];
    E('polygon',{points:P.map(p=>p.x+','+p.y).join(' '),fill:C.fill,stroke:C.ink,'stroke-width':2.4,'stroke-linejoin':'round'},g);
    arc(g,A,B,Cc,36,C.acc,Math.round(an[0])+'°');arc(g,B,Cc,A,36,C.blue,Math.round(an[1])+'°');arc(g,Cc,A,B,30,C.pink,hideC?'?':Math.round(an[2])+'°');
    ['A','B','C'].forEach((n,i)=>{const p=P[i],o=P[(i+1)%3],q=P[(i+2)%3];const mx=(o.x+q.x)/2,my=(o.y+q.y)/2,l=Math.hypot(p.x-mx,p.y-my)||1;txt(g,p.x+(p.x-mx)/l*24,p.y+(p.y-my)/l*24+6,n,{'font-size':20})});
    if(!fixed)P.forEach((p,i)=>{const h=handle(g,p.x,p.y,[C.acc,C.blue,C.pink][i]);draggable(svg,h,q=>{P[i]={x:Math.max(20,Math.min(540,q.x)),y:Math.max(20,Math.min(380,q.y))};paint()})});
    if(!hideC){const s=Math.round(an[0])+Math.round(an[1])+Math.round(an[2]);const t=txt(g,280,30,`${Math.round(an[0])}° + ${Math.round(an[1])}° + ${Math.round(an[2])}° = ${180}°`,{'font-style':'normal','font-weight':700,fill:C.teal});}
  }
  paint();return {ang:()=>[angAt(P[0],P[1],P[2]),angAt(P[1],P[2],P[0]),angAt(P[2],P[0],P[1])]}
}
function isoStage(svg,{top,drag,show}){
  const g=E('g',{},svg);const A={x:110,y:330},B={x:450,y:330};let h=top?Math.min(290,170/Math.tan(top/2*D2R)):180;
  function paint(){g.innerHTML='';const Cc={x:280,y:330-h};const b=angAt(A,B,Cc),t=angAt(Cc,A,B);
    E('polygon',{points:[A,B,Cc].map(p=>p.x+','+p.y).join(' '),fill:C.fill,stroke:C.ink,'stroke-width':2.4},g);
    [[A,Cc],[B,Cc]].forEach(([p,q])=>{const mx=(p.x+q.x)/2,my=(p.y+q.y)/2,a=Math.atan2(q.y-p.y,q.x-p.x)+Math.PI/2;E('line',{x1:mx-7*Math.cos(a),y1:my-7*Math.sin(a),x2:mx+7*Math.cos(a),y2:my+7*Math.sin(a),stroke:C.ink,'stroke-width':2},g)});
    arc(g,A,B,Cc,34,C.acc,show==='top'?'?':Math.round(b)+'°');arc(g,B,Cc,A,34,C.acc,show==='top'?'?':Math.round(b)+'°');arc(g,Cc,A,B,28,C.pink,Math.round(t)+'°');
    txt(g,A.x-16,A.y+18,'A',{'font-size':20});txt(g,B.x+16,B.y+18,'B',{'font-size':20});txt(g,Cc.x,Cc.y-18,'C',{'font-size':20});
    if(drag){const hd=handle(g,Cc.x,Cc.y,C.pink);draggable(svg,hd,q=>{h=Math.max(20,Math.min(320,330-q.y));paint()})}}
  paint();return {base:()=>angAt(A,B,{x:280,y:330-h})}
}
function circStage(svg,{central,dragAB}){
  const g=E('g',{},svg);const O={x:280,y:205},r=150;let a1=(90+central/2)*D2R,a2=(90-central/2)*D2R,ac=-90*D2R+0.3;
  const P=a=>({x:O.x+r*Math.cos(a),y:O.y-r*Math.sin(a)});
  function paint(){g.innerHTML='';const A=P(a1),B=P(a2),Cc=P(ac);E('circle',{cx:O.x,cy:O.y,r,fill:'none',stroke:C.ink,'stroke-width':2},g);
    E('polyline',{points:[A,O,B].map(p=>p.x+','+p.y).join(' '),fill:'none',stroke:C.blue,'stroke-width':2.2},g);E('polyline',{points:[A,Cc,B].map(p=>p.x+','+p.y).join(' '),fill:'none',stroke:C.pink,'stroke-width':2.2},g);
    const cen=angAt(O,A,B),ins=angAt(Cc,A,B);arc(g,O,A,B,30,C.blue,dragAB?Math.round(cen)+'°':central+'°');arc(g,Cc,A,B,30,C.pink,dragAB?Math.round(ins)+'°':'?');
    E('circle',{cx:O.x,cy:O.y,r:3.5,fill:C.ink},g);txt(g,O.x+14,O.y+18,'O',{'font-size':18});
    [[A,'A',v=>a1=v],[B,'B',v=>a2=v],[Cc,'C',v=>ac=v]].forEach(([p,n,set])=>{txt(g,O.x+(p.x-O.x)*1.14,O.y+(p.y-O.y)*1.14+6,n,{'font-size':20});
      if(n==='C'||dragAB){const hd=handle(g,p.x,p.y,n==='C'?C.pink:C.blue);draggable(svg,hd,q=>{let v=Math.atan2(O.y-q.y,q.x-O.x);set(v);
        // C не должна попасть на дугу AB (внутрь центрального угла)
        paint()})}});
  }
  paint();return {insc:()=>angAt(P(ac),P(a1),P(a2)),cen:()=>angAt(O,P(a1),P(a2))}
}

/* ---------- 2. Дроби ---------- */
TR.frac={name:'Дроби',ic:'🍕',sub:'Закрашивай доли и сравнивай',color:'#ec4899',
 lv:{A:'Доли круга и полоски',B:'Равные дроби, сокращение',C:'Сложение и сравнение'},
 gen(L){
  if(L==='A'){const n=pick([3,4,5,6,8,10,12]),k=R(1,n-1);const pie=Math.random()<.5;let st;
    return {q:K(`Закрасьте $\\dfrac{${k}}{${n}}$ ${pie?'круга':'полоски'}. Нажимайте на части.`,`${pie?'Дөңгелектің':'Жолақтың'} $\\dfrac{${k}}{${n}}$ бөлігін бояңыз. Бөліктерді басыңыз.`),setup:svg=>{st=fracStage(svg,{n,pie});return st},check:()=>st.count()===k,hint:K(`Знаменатель ${n} — на сколько частей разделили, числитель ${k} — сколько частей взяли.`,`Бөлім ${n} — неше бөлікке бөлінді, алым ${k} — неше бөлік алынды.`),sol:K(`Нужно закрасить ${k} из ${n} частей.`,`${n} бөліктің ${k} бөлігін бояу керек.`)}}
  if(L==='B'){if(Math.random()<.5){const d=pick([2,3,4,5]),m=pick([2,3,4]);const a=R(1,d-1);const n=d*m;let st;
      return {q:K(`Полоска разделена на ${n} частей. Закрасьте часть, равную $\\dfrac{${a}}{${d}}$.`,`Жолақ ${n} бөлікке бөлінген. $\\dfrac{${a}}{${d}}$-ге тең бөлігін бояңыз.`),setup:svg=>{st=fracStage(svg,{n,pie:false});return st},check:()=>st.count()===a*m,hint:`$\\dfrac{${a}}{${d}} = \\dfrac{${a}\\cdot ${m}}{${d}\\cdot ${m}}$`,sol:K(`$\\dfrac{${a}}{${d}} = \\dfrac{${a*m}}{${n}}$ — закрасить ${a*m} частей.`,`$\\dfrac{${a}}{${d}} = \\dfrac{${a*m}}{${n}}$ — ${a*m} бөлікті бояу керек.`)}}
    const n=pick([6,8,9,10,12,15,16]);let k;do k=R(1,n-1);while(gcd(k,n)===1);const g=gcd(k,n);
    return {q:K(`Какая часть фигуры закрашена? Запишите несократимую дробь (например, 2/3).`,`Фигураның қандай бөлігі боялған? Қысқартылмайтын бөлшек түрінде жазыңыз (мысалы, 2/3).`),input:'дробь',setup:svg=>fracStage(svg,{n,pie:Math.random()<.5,pre:k,lock:true}),check:v=>{const m=String(v).replace(/\s/g,'').match(/^(\d+)\/(\d+)$/);return !!m&&+m[1]*n===k*+m[2]&&gcd(+m[1],+m[2])===1},hint:K(`Закрашено ${k} из ${n}. Сократите на ${g}.`,`${n} бөліктің ${k}-і боялған. ${g}-ге қысқартыңыз.`),sol:`$\\dfrac{${k}}{${n}} = \\dfrac{${k/g}}{${n/g}}$`}}
  if(Math.random()<.55){const n=pick([6,8,10,12]);const ds=[2,3,4,5,6].filter(d=>n%d===0);const d1=pick(ds),d2=pick(ds);const a=R(1,d1-1),b=R(1,d2-1);const tot=a*n/d1+b*n/d2;if(tot>n)return TR.frac.gen(L);let st;
    return {q:K(`Покажите на полоске из ${n} частей сумму $\\dfrac{${a}}{${d1}} + \\dfrac{${b}}{${d2}}$.`,`${n} бөлікті жолақта $\\dfrac{${a}}{${d1}} + \\dfrac{${b}}{${d2}}$ қосындысын көрсетіңіз.`),setup:svg=>{st=fracStage(svg,{n,pie:false});return st},check:()=>st.count()===tot,hint:K(`Приведите к знаменателю ${n}: $\\dfrac{${a*n/d1}}{${n}} + \\dfrac{${b*n/d2}}{${n}}$.`,`${n} бөліміне келтіріңіз: $\\dfrac{${a*n/d1}}{${n}} + \\dfrac{${b*n/d2}}{${n}}$.`),sol:`$\\dfrac{${a*n/d1}}{${n}} + \\dfrac{${b*n/d2}}{${n}} = \\dfrac{${tot}}{${n}}$`}}
  let p,q,r,s;do{q=R(3,9);s=R(3,9);p=R(1,q-1);r=R(1,s-1)}while(p*s===r*q||q===s);const big=p/q>r/s?`${p}/${q}`:`${r}/${s}`;
  return {q:K(`Какая дробь больше: $\\dfrac{${p}}{${q}}$ или $\\dfrac{${r}}{${s}}$? Сравните полоски.`,`Қай бөлшек үлкен: $\\dfrac{${p}}{${q}}$ әлде $\\dfrac{${r}}{${s}}$? Жолақтарды салыстырыңыз.`),choices:[`${p}/${q}`,`${r}/${s}`],setup:svg=>fracStage(svg,{n:q,pie:false,pre:p,lock:true,second:{n:s,k:r}}),check:v=>v===big,hint:K('Сравните, какая закрашенная часть полоски длиннее.','Жолақтың қай боялған бөлігі ұзын екенін салыстырыңыз.'),sol:`$\\dfrac{${p}}{${q}} \\approx ${(p/q).toFixed(2)}$, $\\dfrac{${r}}{${s}} \\approx ${(r/s).toFixed(2)}$ — ${K('больше '+big,big+' үлкен')}.`};
 }};
function fracStage(svg,{n,pie,pre=0,lock,second}){
  const g=E('g',{},svg);const on=new Array(n).fill(false);for(let i=0;i<pre;i++)on[i]=true;
  const cnt=E('text',{x:280,y:385,'text-anchor':'middle','font-size':18,'font-weight':700,fill:C.teal},svg);
  function paint(){g.innerHTML='';const col=C.pink;
    if(pie){const O={x:280,y:190},r=150;for(let i=0;i<n;i++){const a1=-Math.PI/2+i*2*Math.PI/n,a2=a1+2*Math.PI/n;const p=E('path',{d:n===1?`M${O.x-r},${O.y}a${r},${r} 0 1 0 ${2*r},0a${r},${r} 0 1 0 ${-2*r},0`:`M${O.x},${O.y}L${O.x+r*Math.cos(a1)},${O.y+r*Math.sin(a1)}A${r},${r} 0 0 1 ${O.x+r*Math.cos(a2)},${O.y+r*Math.sin(a2)}Z`,fill:on[i]?col:'#fff',stroke:C.ink,'stroke-width':2},g);if(!lock){p.style.cursor='pointer';p.onclick=()=>{on[i]=!on[i];paint()}}}}
    else{const rows=second?[[n,on,90,lock],[second.n,new Array(second.n).fill(0).map((_,i)=>i<second.k),230,true]]:[[n,on,150,lock]];
      rows.forEach(([m,arr,y,lk],ri)=>{const w=480/m;for(let i=0;i<m;i++){const rc=E('rect',{x:40+i*w,y,width:w,height:70,fill:arr[i]?(ri?C.blue:col):'#fff',stroke:C.ink,'stroke-width':2},g);if(!lk){rc.style.cursor='pointer';rc.onclick=()=>{arr[i]=!arr[i];paint()}}}})}
    const k=on.filter(Boolean).length;cnt.textContent=lock?'':K(`Закрашено: ${k} из ${n}`,`Боялды: ${n}-ден ${k}`);
  }
  paint();return {count:()=>on.filter(Boolean).length}
}

/* ---------- 3. Единичная окружность ---------- */
const TRIG=[[0,'1','0'],[30,'\\frac{\\sqrt3}{2}','\\frac12'],[45,'\\frac{\\sqrt2}{2}','\\frac{\\sqrt2}{2}'],[60,'\\frac12','\\frac{\\sqrt3}{2}'],[90,'0','1'],[120,'-\\frac12','\\frac{\\sqrt3}{2}'],[135,'-\\frac{\\sqrt2}{2}','\\frac{\\sqrt2}{2}'],[150,'-\\frac{\\sqrt3}{2}','\\frac12'],[180,'-1','0'],[210,'-\\frac{\\sqrt3}{2}','-\\frac12'],[225,'-\\frac{\\sqrt2}{2}','-\\frac{\\sqrt2}{2}'],[240,'-\\frac12','-\\frac{\\sqrt3}{2}'],[270,'0','-1'],[300,'\\frac12','-\\frac{\\sqrt3}{2}'],[315,'\\frac{\\sqrt2}{2}','-\\frac{\\sqrt2}{2}'],[330,'\\frac{\\sqrt3}{2}','-\\frac12']];
TR.trig={name:'Единичная окружность',ic:'⭕',sub:'Синус и косинус на круге',color:'#2563eb',
 lv:{A:'Углы на окружности',B:'Значения sin и cos',C:'Решение уравнений на круге'},
 gen(L){
  if(L==='A'){const a=pick(TRIG)[0]||pick([30,45,60]);const neg=Math.random()<.25&&a<180;const target=neg?-a:a;let st;
    return {q:K(`Перемещайте точку $P$ так, чтобы угол $\\alpha = ${target}^\\circ$.`,`$P$ нүктесін $\\alpha = ${target}^\\circ$ болатындай жылжытыңыз.`),setup:svg=>{st=unitStage(svg,{});return st},check:()=>((st.deg()-target)%360+360)%360===0,hint:neg?K('Отрицательный угол откладывается по часовой стрелке.','Теріс бұрыш сағат тілі бағытымен өлшенеді.'):K('Угол отсчитывается от оси $Ox$ против часовой стрелки.','Бұрыш $Ox$ осінен сағат тіліне қарсы өлшенеді.'),sol:K(`Точка $P$ на угле $${target}^\\circ$.`,`$P$ нүктесі $${target}^\\circ$ бұрышта.`)}}
  if(L==='B'){const t=pick(TRIG.filter(x=>x[0]%90));const f=Math.random()<.5?'cos':'sin';const right=f==='cos'?t[1]:t[2];const pool=['\\frac12','-\\frac12','\\frac{\\sqrt3}{2}','-\\frac{\\sqrt3}{2}','\\frac{\\sqrt2}{2}','-\\frac{\\sqrt2}{2}'];
    const ch=[right,...pool.filter(x=>x!==right).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);
    return {q:K(`Найдите $\\${f} ${t[0]}^\\circ$. Подвигайте точку и посмотрите на её ${f==='cos'?'абсциссу (x)':'ординату (y)'}.`,`$\\${f} ${t[0]}^\\circ$ табыңыз. Нүктені жылжытып, оның ${f==='cos'?'абсциссасына (x)':'ординатасына (y)'} қараңыз.`),choices:ch.map(x=>'$'+x+'$'),setup:svg=>unitStage(svg,{start:t[0],show:true}),check:v=>v==='$'+right+'$',hint:f==='cos'?K('$\\cos\\alpha$ — координата $x$ точки $P$.','$\\cos\\alpha$ — $P$ нүктесінің $x$ координатасы.'):K('$\\sin\\alpha$ — координата $y$ точки $P$.','$\\sin\\alpha$ — $P$ нүктесінің $y$ координатасы.'),sol:`$\\${f} ${t[0]}^\\circ = ${right}$`}}
  const eq=pick([['\\sin\\alpha = \\frac12',[30,150]],['\\cos\\alpha = \\frac12',[60,300]],['\\sin\\alpha = -\\frac{\\sqrt2}{2}',[225,315]],['\\cos\\alpha = -\\frac{\\sqrt3}{2}',[150,210]],['\\sin\\alpha = \\frac{\\sqrt3}{2}',[60,120]],['\\cos\\alpha = -\\frac{\\sqrt2}{2}',[135,225]],['\\sin\\alpha = -\\frac12',[210,330]],['\\cos\\alpha = 0',[90,270]]]);let st;
  return {q:K(`Отметьте на окружности <b>все</b> точки, для которых $${eq[0]}$ (нажимайте на окружность; повторное нажатие убирает точку).`,`Шеңберде $${eq[0]}$ болатын <b>барлық</b> нүктелерді белгілеңіз (шеңберді басыңыз; қайта басу нүктені өшіреді).`),setup:svg=>{st=unitStage(svg,{multi:true});return st},check:()=>{const m=st.marks().slice().sort((a,b)=>a-b);return m.length===eq[1].length&&m.every((x,i)=>x===eq[1][i])},hint:K('Проведите прямую $x$ = … или $y$ = … и найдите, где она пересекает окружность.','$x$ = … немесе $y$ = … түзуін жүргізіп, оның шеңбермен қиылысатын жерін табыңыз.'),sol:K(`$\\alpha = ${eq[1][0]}^\\circ$ и $\\alpha = ${eq[1][1]}^\\circ$ (в пределах одного оборота).`,`$\\alpha = ${eq[1][0]}^\\circ$ және $\\alpha = ${eq[1][1]}^\\circ$ (бір айналым шегінде).`)};
 }};
function unitStage(svg,{start=40,show,multi}){
  const g=E('g',{},svg);const O={x:280,y:200},r=150;let deg=start;const marks=new Set();
  const P=d=>({x:O.x+r*Math.cos(d*D2R),y:O.y-r*Math.sin(d*D2R)});
  function paint(){g.innerHTML='';
    E('line',{x1:O.x-r-30,y1:O.y,x2:O.x+r+30,y2:O.y,stroke:C.ink,'stroke-width':1.5},g);E('line',{x1:O.x,y1:O.y+r+25,x2:O.x,y2:O.y-r-25,stroke:C.ink,'stroke-width':1.5},g);
    txt(g,O.x+r+38,O.y+5,'x');txt(g,O.x+10,O.y-r-28,'y');txt(g,O.x+r+10,O.y+18,'1',{'font-style':'normal','font-size':13});txt(g,O.x-r-12,O.y+18,'−1',{'font-style':'normal','font-size':13});txt(g,O.x-10,O.y-r-6,'1',{'font-style':'normal','font-size':13});
    const circ=E('circle',{cx:O.x,cy:O.y,r,fill:'none',stroke:C.ink,'stroke-width':2.2},g);
    for(let d=0;d<360;d+=15){const a=P(d),b={x:O.x+(r-(d%45?5:9))*Math.cos(d*D2R),y:O.y-(r-(d%45?5:9))*Math.sin(d*D2R)};E('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#94a3b8','stroke-width':1.4},g);
      if((d%30===0||d%45===0)&&d%90)txt(g,O.x+(r+22)*Math.cos(d*D2R),O.y-(r+22)*Math.sin(d*D2R)+4,d+'°',{'font-size':11,'font-style':'normal',fill:'#64748b'})}
    if(multi){const hit=E('circle',{cx:O.x,cy:O.y,r,fill:'none',stroke:'transparent','stroke-width':34,style:'cursor:pointer'},g);hit.addEventListener('pointerdown',e=>{const q=svgPt(svg,e);let d=Math.round(Math.atan2(O.y-q.y,q.x-O.x)/D2R/15)*15;d=(d+360)%360;marks.has(d)?marks.delete(d):marks.add(d);paint()});
      marks.forEach(d=>{const p=P(d);E('circle',{cx:p.x,cy:p.y,r:9,fill:C.pink,stroke:'#fff','stroke-width':2},g)});
      const t=E('text',{x:280,y:392,'text-anchor':'middle','font-size':15,fill:C.teal,'font-weight':700},g);t.textContent=marks.size?K('Отмечено: ','Белгіленді: ')+[...marks].sort((a,b)=>a-b).map(d=>d+'°').join(', '):K('Нажмите на окружность','Шеңберді басыңыз');return}
    const p=P(deg);const a0=0,sweep=((deg%360)+360)%360;
    E('path',{d:`M${O.x},${O.y}L${O.x+30},${O.y}A30,30 0 ${(deg>=0?sweep:360-sweep)>180?1:0} ${deg>=0?0:1} ${O.x+30*Math.cos(deg*D2R)},${O.y-30*Math.sin(deg*D2R)}Z`,fill:C.acc,'fill-opacity':.3,stroke:C.acc},g);
    E('line',{x1:O.x,y1:O.y,x2:p.x,y2:p.y,stroke:C.blue,'stroke-width':2.4},g);
    E('line',{x1:p.x,y1:p.y,x2:p.x,y2:O.y,stroke:C.pink,'stroke-width':2,'stroke-dasharray':'5 4'},g);E('line',{x1:p.x,y1:p.y,x2:O.x,y2:p.y,stroke:C.teal,'stroke-width':2,'stroke-dasharray':'5 4'},g);
    E('line',{x1:O.x,y1:O.y,x2:p.x,y2:O.y,stroke:C.teal,'stroke-width':4,'stroke-opacity':.6},g);E('line',{x1:O.x,y1:O.y,x2:O.x,y2:p.y,stroke:C.pink,'stroke-width':4,'stroke-opacity':.6},g);
    const hd=handle(g,p.x,p.y,C.blue);txt(g,p.x+(p.x-O.x)*.12,p.y+(p.y-O.y)*.12-12,'P',{'font-size':18});
    draggable(svg,hd,q=>{let d=Math.atan2(O.y-q.y,q.x-O.x)/D2R;d=Math.round(d/15)*15;const prev=deg;let k=Math.round((prev-d)/360);deg=d+360*k;paint()});
    const info=E('text',{x:20,y:28,'font-size':15,fill:C.ink,'font-weight':700},g);info.textContent=`α = ${deg}°   cos α ≈ ${Math.cos(deg*D2R).toFixed(3).replace('-0.000','0.000')}   sin α ≈ ${Math.sin(deg*D2R).toFixed(3).replace('-0.000','0.000')}`;
  }
  paint();return {deg:()=>deg,marks:()=>[...marks]}
}

/* ---------- 4. Графики ---------- */
TR.graph={name:'Графики',ic:'📈',sub:'Совмести график с пунктиром',color:'#0f766e',
 lv:{A:'Прямая y = kx + b',B:'Парабола y = (x − m)² + n',C:'Парабола y = a(x − m)² + n'},
 gen(L){let st;
  if(L==='A'){const k=pick([-3,-2,-1,-.5,.5,1,2,3]),b=R(-4,4);return {q:K(`Подберите $k$ и $b$ так, чтобы прямая $y = kx + b$ совпала с пунктирной.`,`$y = kx + b$ түзуі пунктирмен сәйкес келетіндей $k$ мен $b$ таңдаңыз.`),setup:svg=>{st=graphStage(svg,{type:'lin',target:{k,b}});return st},check:()=>st.ok(),hint:K('$b$ — точка пересечения с осью $Oy$. $k$ — на сколько поднимается прямая при шаге 1 вправо.','$b$ — $Oy$ осімен қиылысу нүктесі. $k$ — оңға 1 қадам жасағанда түзу қаншаға көтеріледі.'),sol:`$y = ${k===1?'':k===-1?'-':String(k).replace('.',',')}x ${b<0?'- '+(-b):'+ '+b}$`}}
  const a=L==='B'?1:pick([-2,-1,-.5,.5,2]),m=R(-3,3),n=R(-3,3);return {q:K(`Подберите параметры так, чтобы парабола совпала с пунктирной. Запомните: вершина — точка $(m;\\ n)$.`,`Парабола пунктирмен сәйкес келетіндей параметрлерді таңдаңыз. Есте сақтаңыз: төбесі — $(m;\\ n)$ нүктесі.`),setup:svg=>{st=graphStage(svg,{type:L==='B'?'par1':'par',target:{a,m,n}});return st},check:()=>st.ok(),hint:L==='B'?K('Найдите вершину пунктирной параболы.','Пунктир параболаның төбесін табыңыз.'):K('Сначала совместите вершину, потом подберите $a$: при $|a|>1$ парабола уже, при $a<0$ ветви вниз.','Алдымен төбелерін сәйкестендіріңіз, сосын $a$ таңдаңыз: $|a|>1$ болса парабола тарырақ, $a<0$ болса тармақтары төмен.'),sol:`$y = ${a===1?'':a===-1?'-':String(a).replace('.',',')}(x ${m<0?'+ '+(-m):'- '+m})^2 ${n<0?'- '+(-n):'+ '+n}$`};
 }};
function graphStage(svg,{type,target}){
  const g=E('g',{},svg);const ox=280,oy=200,s=28;const lim={k:[-4,4,.5],b:[-5,5,1],a:[-3,3,.5],m:[-5,5,1],n:[-5,5,1]};
  const cur=type==='lin'?{k:1,b:0}:{a:1,m:0,n:0};const keys=Object.keys(cur);
  const f=(p,x)=>type==='lin'?p.k*x+p.b:p.a*(x-p.m)**2+p.n;
  const path=p=>{let d='';for(let x=-9.5;x<=9.5;x+=.05){const y=f(p,x);if(Math.abs(y)>7.5){d+=' ';continue}d+=(d&&!d.endsWith(' ')?'L':'M')+(ox+x*s).toFixed(1)+','+(oy-y*s).toFixed(1)}return d.replace(/ M/g,'M').trim()};
  const ui=document.createElement('div');ui.className='ia-sliders';
  function paint(){g.innerHTML='';grid(g,ox,oy,s,9,6);E('path',{d:path(target),fill:'none',stroke:C.acc,'stroke-width':4,'stroke-dasharray':'9 7','stroke-linecap':'round'},g);
    E('path',{d:path(cur),fill:'none',stroke:C.blue,'stroke-width':3},g);
    if(type!=='lin'){E('circle',{cx:ox+cur.m*s,cy:oy-cur.n*s,r:6,fill:C.blue},g)}
    const eq=E('text',{x:20,y:28,'font-size':17,'font-weight':700,fill:C.blue},g);const fm=v=>String(v).replace('.',',');
    const kx=cur.k===1?'':cur.k===-1?'−':fm(cur.k);eq.textContent=type==='lin'?`y = ${cur.k===0?'':kx+'x '} ${cur.b<0?'− '+(-cur.b):'+ '+cur.b}`:`y = ${cur.a===1?'':fm(cur.a)}(x ${cur.m<0?'+ '+(-cur.m):'− '+cur.m})² ${cur.n<0?'− '+(-cur.n):'+ '+cur.n}`;eq.textContent=eq.textContent.replace(/\s+/g,' ').replace('= + ','= ').replace('= − ','= −');}
  ui.innerHTML=keys.filter(k=>!(type==='par1'&&k==='a')).map(k=>`<label><b>${k}</b><input type="range" min="${lim[k][0]}" max="${lim[k][1]}" step="${lim[k][2]}" value="${cur[k]}" data-k="${k}"><span>${cur[k]}</span></label>`).join('');
  ui.querySelectorAll('input').forEach(i=>i.oninput=()=>{cur[i.dataset.k]=+i.value;i.nextElementSibling.textContent=String(i.value).replace('.',',');paint()});
  paint();return {ui,ok:()=>keys.every(k=>near(cur[k],target[k],1e-9))}
}

/* ---------- 5. Координатная плоскость ---------- */
TR.coord={name:'Координаты',ic:'📍',sub:'Отмечай точки на плоскости',color:'#7c3aed',
 lv:{A:'Точка по координатам',B:'Симметричные точки',C:'Середина отрезка'},
 gen(L){let st;const pt=()=>[RN(-7,7),RN(-5,5)];
  if(L==='A'){const [x,y]=pt();return {q:K(`Отметьте точку $A(${x};\\ ${y})$.`,`$A(${x};\\ ${y})$ нүктесін белгілеңіз.`),setup:svg=>{st=coordStage(svg,{});return st},check:()=>st.at(x,y),hint:K('Сначала по оси $Ox$ (вправо/влево), потом по оси $Oy$ (вверх/вниз).','Алдымен $Ox$ осі бойымен (оңға/солға), сосын $Oy$ осі бойымен (жоғары/төмен).'),sol:`$x = ${x}$, $y = ${y}$.`}}
  if(L==='B'){const [x,y]=pt();const k=pick(['Ox','Oy','O']);const t=k==='Ox'?[x,-y]:k==='Oy'?[-x,y]:[-x,-y];
    return {q:K(`Отметьте точку, симметричную точке $A(${x};\\ ${y})$ относительно ${k==='O'?'начала координат':'оси $'+k+'$'}.`,`$A(${x};\\ ${y})$ нүктесіне ${k==='O'?'координаттар басына':'$'+k+'$ осіне'} қатысты симметриялы нүктені белгілеңіз.`),setup:svg=>{st=coordStage(svg,{given:[[x,y,'A']]});return st},check:()=>st.at(t[0],t[1]),hint:k==='Ox'?K('Меняется знак $y$.','$y$ таңбасы өзгереді.'):k==='Oy'?K('Меняется знак $x$.','$x$ таңбасы өзгереді.'):K('Меняются знаки обеих координат.','Екі координатаның да таңбасы өзгереді.'),sol:`$(${t[0]};\\ ${t[1]})$`}}
  let A,B;do{A=pt();B=pt()}while((A[0]+B[0])%2||(A[1]+B[1])%2||(A[0]===B[0]&&A[1]===B[1]));const M=[(A[0]+B[0])/2,(A[1]+B[1])/2];
  return {q:K(`Отметьте середину отрезка $AB$, где $A(${A[0]};\\ ${A[1]})$, $B(${B[0]};\\ ${B[1]})$.`,`$AB$ кесіндісінің ортасын белгілеңіз, мұндағы $A(${A[0]};\\ ${A[1]})$, $B(${B[0]};\\ ${B[1]})$.`),setup:svg=>{st=coordStage(svg,{given:[[A[0],A[1],'A'],[B[0],B[1],'B']],seg:true});return st},check:()=>st.at(M[0],M[1]),hint:K('Координаты середины — средние арифметические координат концов.','Ортаның координаттары — ұштары координаттарының арифметикалық ортасы.'),sol:`$M\\left(\\dfrac{${A[0]}+${B[0]<0?'('+B[0]+')':B[0]}}{2};\\ \\dfrac{${A[1]}+${B[1]<0?'('+B[1]+')':B[1]}}{2}\\right) = (${M[0]};\\ ${M[1]})$`};
 }};
function coordStage(svg,{given=[],seg}){
  const g=E('g',{},svg);const ox=280,oy=200,s=28;let P=null;
  function paint(){g.innerHTML='';grid(g,ox,oy,s,9,6);
    if(seg)E('line',{x1:ox+given[0][0]*s,y1:oy-given[0][1]*s,x2:ox+given[1][0]*s,y2:oy-given[1][1]*s,stroke:C.ink,'stroke-width':2.4},g);
    given.forEach(([x,y,n])=>{E('circle',{cx:ox+x*s,cy:oy-y*s,r:6,fill:C.ink},g);txt(g,ox+x*s+12,oy-y*s-10,n,{'font-size':18})});
    if(P){E('circle',{cx:ox+P[0]*s,cy:oy-P[1]*s,r:8,fill:C.pink,stroke:'#fff','stroke-width':2},g);const t=E('text',{x:20,y:28,'font-size':16,'font-weight':700,fill:C.pink},g);t.textContent=K('Отмечено: ','Белгіленді: ')+`(${P[0]}; ${P[1]})`}}
  svg.addEventListener('pointerdown',e=>{const q=svgPt(svg,e);const x=Math.round((q.x-ox)/s),y=Math.round((oy-q.y)/s);if(Math.abs(x)>9||Math.abs(y)>6)return;P=[x,y];paint()});svg.style.cursor='crosshair';
  paint();return {at:(x,y)=>!!P&&P[0]===x&&P[1]===y}
}

/* =====================================================================
   ЭКРАН
   ===================================================================== */
const N_TASKS=6;
const CSS=`.ia-tabs{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}.ia-tab{border:2px solid transparent;border-radius:16px;padding:12px;background:#fff;cursor:pointer;text-align:left;box-shadow:0 2px 10px rgba(0,0,0,.05)}
.ia-tab.on{border-color:var(--c)}.ia-tab .ic{font-size:26px}.ia-tab b{display:block;margin-top:4px}.ia-tab small{color:#64748b}
.ia-main{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(280px,.75fr);gap:16px;align-items:start}.ia-stage{background:#fff;border-radius:18px;padding:8px;box-shadow:0 4px 20px rgba(15,23,42,.07)}.ia-stage svg{width:100%;height:auto;display:block;touch-action:none;user-select:none}
.ia-q{font-size:18px;line-height:1.5;margin:6px 0 12px}.ia-dots{display:flex;gap:6px;margin:8px 0}.ia-dots i{width:22px;height:8px;border-radius:4px;background:#e2e8f0}.ia-dots i.ok{background:#16a34a}.ia-dots i.bad{background:#f87171}.ia-dots i.cur{background:var(--c)}
.ia-fb{margin-top:10px;padding:10px 12px;border-radius:12px;font-weight:600}.ia-fb.ok{background:#dcfce7;color:#166534}.ia-fb.bad{background:#fee2e2;color:#991b1b}.ia-fb.hint{background:#fef3c7;color:#92400e;font-weight:500}
.ia-ch{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ia-ch button{padding:12px;border-radius:12px;border:2px solid #e2e8f0;background:#fff;font-size:18px;cursor:pointer}.ia-ch button.on{border-color:var(--c);background:#f8fafc}
.ia-sliders{display:grid;gap:8px;margin-top:10px}.ia-sliders label{display:grid;grid-template-columns:28px 1fr 44px;align-items:center;gap:8px;font-size:16px}.ia-sliders input{width:100%}.ia-sliders span{font-weight:700;text-align:right}
.ia-lv{display:flex;gap:6px;flex-wrap:wrap}.ia-lv button{border-radius:999px;border:2px solid #e2e8f0;background:#fff;padding:6px 12px;cursor:pointer;font-weight:700}.ia-lv button.on{background:var(--c);color:#fff;border-color:var(--c)}
.ia-done{text-align:center;padding:30px}.ia-done .big{font-size:54px;font-weight:900;color:var(--c)}
body.ia-full .sidebar,body.ia-full .mtop,body.ia-full #foot,body.ia-full .phead{display:none!important}body.ia-full .ia-q{font-size:24px}
@media(max-width:900px){.ia-main{grid-template-columns:1fr}}`;
function injectCSS(){if(document.getElementById('iaCss'))return;const st=document.createElement('style');st.id='iaCss';st.textContent=CSS;document.head.appendChild(st)}
function access(){const u=App.user;if(!u)return false;if(u.role==='teacher')return !!(App.isPremium&&App.isPremium());
  if(window.Cloud&&Cloud.on)return Cloud.bankState==='ok';return BANK.length>0}
const I_IA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/></svg>';
[[NAV_T,'mathfort'],[NAV_S,'mathfort'],[NAV_G,'mathfort']].forEach(([nav,after])=>{const i=nav.findIndex(x=>x[0]===after);nav.splice(i+1,0,['inter','Интерактив',I_IA])});TITLES.inter='Интерактив';

const ST={t:'angle',L:'A',i:0,res:[],task:null};
function newRun(){ST.i=0;ST.res=[];ST.task=null}
VIEWS.inter=v=>{
  injectCSS();const tr=TR[ST.t];v.style.setProperty('--c',tr.color);
  const head=`<div class="phead"><div><div class="eyebrow">${App.user&&App.user.role==='teacher'?'Премиум':'По подписке учителя'}</div><h1 class="ptitle">Интерактивные задания</h1><div class="muted">Двигай, закрашивай, отмечай — проверка сразу</div></div><span class="grow"></span>
    ${App.user&&App.user.role==='teacher'?`<button class="btn" id="iaLink">🔗 Ученику</button>`:''}<button class="btn" id="iaFull">⛶ На весь экран</button></div>`;
  const tabs=`<div class="ia-tabs">${Object.entries(TR).map(([k,t])=>`<button class="ia-tab ${k===ST.t?'on':''}" style="--c:${t.color}" data-t="${k}"><span class="ic">${t.ic}</span><b>${t.name}</b><small>${t.sub}</small></button>`).join('')}</div>`;
  if(!access()){
    v.innerHTML=head.replace(/<button class="btn" id="iaLink">.*?<\/button>|<button class="btn" id="iaFull">.*?<\/button>/g,'')+tabs.replace(/data-t="/g,'data-x="')+`<div class="card glass lock-card"><div class="lock-ic">🔒</div><div class="grow"><b class="display xs">${!App.user?'Войдите, чтобы открыть интерактив':App.user.role==='teacher'?'Тариф «Премиум»':'Откроется с подпиской вашего учителя'}</b><p class="muted">5 интерактивных тренажёров × 3 уровня: Угломер, Дроби, Единичная окружность, Графики, Координаты. Задания генерируются заново каждый раз, проверка автоматическая, есть подсказки и решения. Для урока — режим «на весь экран».</p></div>${!App.user?`<button class="btn pri" onclick="openAuth('reg')">Регистрация</button>`:App.user.role==='teacher'?`<button class="btn pri" onclick="openSubscription('premium')">⭐ Подключить Премиум</button>`:''}</div>`;
    return}
  if(!ST.task&&ST.i<N_TASKS)ST.task=tr.gen(ST.L);
  const done=ST.i>=N_TASKS;
  v.innerHTML=head+tabs+`<div class="ia-main" style="--c:${tr.color}"><div class="ia-stage">${done?'':'<svg viewBox="0 0 560 400" id="iaSvg"></svg>'}</div>
   <div class="card glass"><div class="row sp"><b>${tr.ic} <span>${tr.name}</span></b><div class="ia-lv">${['A','B','C'].map(l=>`<button class="${l===ST.L?'on':''}" data-l="${l}" title="${esc(tr.lv[l])}">${l}</button>`).join('')}</div></div>
    <div class="small muted" style="margin-top:4px">Уровень ${ST.L}: ${esc(tr.lv[ST.L])}</div>
    <div class="ia-dots">${Array.from({length:N_TASKS},(_,i)=>`<i class="${ST.res[i]===true?'ok':ST.res[i]===false?'bad':i===ST.i?'cur':''}"></i>`).join('')}</div>
    ${done?`<div class="ia-done"><div class="big">${ST.res.filter(Boolean).length} / ${N_TASKS}</div><p>${ST.res.filter(Boolean).length===N_TASKS?'Отлично! Все задания верно 🎉':ST.res.filter(Boolean).length>=4?'Хороший результат 👍':'Попробуйте ещё раз — задания будут новые'}</p>
      <div class="row" style="justify-content:center;gap:8px"><button class="btn pri" id="iaAgain">🔄 Ещё раз</button>${ST.L!=='C'?`<button class="btn" id="iaNext">Уровень ${String.fromCharCode(ST.L.charCodeAt(0)+1)} →</button>`:''}</div></div>`
    :`<div class="ia-q" id="iaQ">${ST.task.q}</div><div id="iaUi"></div>
    ${ST.task.input?`<div class="row" style="gap:8px"><input class="inp" id="iaIn" placeholder="Ответ${ST.task.input==='°'?' (в градусах)':ST.task.input==='дробь'?', например 2/3':''}" style="flex:1;font-size:18px" autocomplete="off"></div>`:''}
    ${ST.task.choices?`<div class="ia-ch">${ST.task.choices.map((c,i)=>`<button data-c="${i}">${c.includes('$')?c:'$\\dfrac{'+c.split('/')[0]+'}{'+c.split('/')[1]+'}$'}</button>`).join('')}</div>`:''}
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn pri" id="iaChk">✓ Проверить</button><button class="btn" id="iaHint">💡 Подсказка</button><button class="btn" id="iaSkip">Дальше →</button></div><div id="iaFb"></div>`}
   </div></div>`;
  $$('[data-t]',v).forEach(b=>b.onclick=()=>{ST.t=b.dataset.t;newRun();VIEWS.inter(v)});
  $$('[data-l]',v).forEach(b=>b.onclick=()=>{ST.L=b.dataset.l;newRun();VIEWS.inter(v)});
  $('#iaFull',v).onclick=()=>{document.body.classList.toggle('ia-full');if(document.body.classList.contains('ia-full')){document.documentElement.requestFullscreen&&document.documentElement.requestFullscreen().catch(()=>{});toast('Esc — выйти из полноэкранного режима')}else if(document.fullscreenElement)document.exitFullscreen()};
  const lk=$('#iaLink',v);if(lk)lk.onclick=()=>{const link=baseURL()+'#ia='+ST.t+':'+ST.L;const m=modal(`<div class="mh"><h3>🔗 Интерактив для ученика</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p>Ученик откроет «${esc(tr.name)}», уровень ${ST.L}. Нужен вход в аккаунт ученика — интерактив открыт ученикам учителей с подпиской. Результат сохранится в «Мои результаты».</p><input class="inp" readonly value="${esc(link)}" onclick="this.select()"></div><div class="mf"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent('Интерактивное задание: '+link)}">WhatsApp</a><button class="btn pri" id="iaCp">📋 Скопировать</button></div>`);$('#iaCp',m).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link);toast('Ссылка скопирована')}};
  if(done){$('#iaAgain',v).onclick=()=>{newRun();VIEWS.inter(v)};const nx=$('#iaNext',v);if(nx)nx.onclick=()=>{ST.L=String.fromCharCode(ST.L.charCodeAt(0)+1);newRun();VIEWS.inter(v)};typeset(v);return}
  const svg=$('#iaSvg',v),T=ST.task;let choice=null,tries=0;
  const st=T.setup(svg);if(st&&st.ui)$('#iaUi',v).appendChild(st.ui);
  $$('[data-c]',v).forEach(b=>b.onclick=()=>{choice=T.choices[+b.dataset.c];$$('[data-c]',v).forEach(x=>x.classList.toggle('on',x===b))});
  const fb=(cls,html)=>{const f=$('#iaFb',v);f.innerHTML=`<div class="ia-fb ${cls}">${html}</div>`;typeset(f)};
  const finish=ok=>{ST.res[ST.i]=ok;ST.i++;ST.task=null;
    if(ST.i>=N_TASKS&&App.user&&App.user.role==='student'&&App.data){App.data.results=App.data.results||[];App.data.results.unshift({id:uid(),title:`${tr.name} · уровень ${ST.L}`,res:{correct:ST.res.filter(Boolean).length,total:N_TASKS},from:'Интерактив',at:Date.now()});App.save()}
    setTimeout(()=>VIEWS.inter(v),ok?700:0)};
  $('#iaChk',v).onclick=()=>{const val=T.input?$('#iaIn',v).value:choice;if((T.input||T.choices)&&(val==null||val===''))return fb('hint','Сначала дайте ответ.');
    tries++;if(T.check(val)){fb('ok','✓ Верно! '+(T.sol?'<div class="small" style="font-weight:400;margin-top:4px">'+T.sol+'</div>':''));$('#iaChk',v).disabled=true;finish(tries===1)}
    else if(tries<2)fb('bad','Пока неверно. Попробуйте ещё раз.<div style="font-weight:400;margin-top:4px">💡 '+T.hint+'</div>');
    else{fb('bad','Неверно. Правильно: '+T.sol);$('#iaChk',v).disabled=true;$('#iaSkip',v).textContent='Следующее →';$('#iaSkip',v).onclick=()=>finish(false)}};
  $('#iaHint',v).onclick=()=>fb('hint','💡 '+T.hint);
  $('#iaSkip',v).onclick=()=>{fb('bad','Решение: '+T.sol);$('#iaChk',v).disabled=true;$('#iaSkip',v).textContent='Следующее →';$('#iaSkip',v).onclick=()=>finish(false)};
  const inp=$('#iaIn',v);if(inp)inp.onkeydown=e=>{if(e.key==='Enter')$('#iaChk',v).click()};
  typeset(v);
};
// ссылка вида #ia=angle:B
function fromHash(){const m=location.hash.match(/^#ia=([a-z]+)(?::([ABC]))?/);if(!m||!TR[m[1]])return;ST.t=m[1];if(m[2])ST.L=m[2];newRun();location.hash='#/inter'}
addEventListener('hashchange',fromHash);fromHash();
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('ia-full'))document.body.classList.remove('ia-full')});
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)document.body.classList.remove('ia-full')});
window.QED_TR=TR;
if(/#\/inter/.test(location.hash))setTimeout(route,0);
})();
