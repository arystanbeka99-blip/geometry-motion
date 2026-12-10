/* =====================================================================
   QED Math Space — Конструктор рабочих листов (тариф «Премиум»)
   Оформление (3 стиля), уровни A/B/C, чертежи, формулы LaTeX с проверкой,
   генератор похожих заданий с ответами, дескрипторы и печать в PDF.
   ===================================================================== */
(function(){
'use strict';

/* ---------- математика для генератора ---------- */
const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const RN=(a,b)=>{let x;do x=R(a,b);while(x===0);return x};
const pick=a=>a[Math.floor(Math.random()*a.length)];
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1};
const frac=(m,n)=>{if(n<0){m=-m;n=-n}const g=gcd(m,n);m/=g;n/=g;return n===1?String(m):(m<0?'-':'')+`\\dfrac{${Math.abs(m)}}{${n}}`};
const dec=x=>String(+x.toFixed(4)).replace('.',',');
const decM=x=>dec(x).replace(',','{,}'); // внутри формулы: 3{,}5 без пробела
// многочлен: [[коэф, 'x^{2}'], [коэф,'x'], [коэф,'']]
const poly=terms=>{let s='';terms.forEach(([k,v])=>{if(!k)return;const a=Math.abs(k);const body=v?(a===1?'':a)+v:String(a);s+=(s?(k<0?' - ':' + '):(k<0?'-':''))+body});return s||'0'};
const sg=k=>k<0?`- ${-k}`:`+ ${k}`;

/* шаблоны: gen() → {text, ans, fig?} */
const TPL=[
 {id:'lin',topic:'Уравнения',name:'Линейное уравнение',lv:'A',pts:1,desc:'Решает линейное уравнение',gen(){let a,c;do{a=R(2,9);c=R(1,8)}while(a===c);const x=RN(-9,9),b=R(-15,15),d=(a-c)*x+b;
   return {text:`Решите уравнение: $${poly([[a,'x'],[b,'']])} = ${poly([[c,'x'],[d,'']])}$.`,ans:`$x=${x}$`}}},
 {id:'quad',topic:'Уравнения',name:'Квадратное уравнение',lv:'A',pts:2,desc:'Находит дискриминант (1) и корни уравнения (1)',gen(){let p,q;do{p=RN(-9,9);q=RN(-9,9)}while(p===q);const a=pick([1,1,1,2]);
   return {text:`Решите уравнение: $${poly([[a,'x^{2}'],[-a*(p+q),'x'],[a*p*q,'']])} = 0$.`,ans:`$x_1=${Math.min(p,q)},\\ x_2=${Math.max(p,q)}$`}}},
 {id:'disc',topic:'Уравнения',name:'Дискриминант',lv:'A',pts:1,desc:'Вычисляет дискриминант',gen(){const a=RN(-5,5),b=R(-9,9),c=RN(-9,9);
   return {text:`Найдите дискриминант квадратного уравнения $${poly([[a,'x^{2}'],[b,'x'],[c,'']])} = 0$.`,ans:`$D=${b*b-4*a*c}$`}}},
 {id:'vieta',topic:'Уравнения',name:'Теорема Виета',lv:'B',pts:2,desc:'Применяет теорему Виета: сумма (1) и произведение корней (1)',gen(){let p,q;do{p=RN(-9,9);q=RN(-9,9)}while(p===q);
   return {text:`Не решая уравнение $${poly([[1,'x^{2}'],[-(p+q),'x'],[p*q,'']])} = 0$, найдите сумму и произведение его корней.`,ans:`$x_1+x_2=${p+q},\\ x_1x_2=${p*q}$`}}},
 {id:'sys',topic:'Уравнения',name:'Система линейных уравнений',lv:'B',pts:2,desc:'Выражает переменную (1) и находит решение системы (1)',gen(){const x=RN(-6,6),y=RN(-6,6);let a1,b1,a2,b2;do{a1=RN(-5,5);b1=RN(-5,5);a2=RN(-5,5);b2=RN(-5,5)}while(a1*b2-a2*b1===0);
   return {text:`Решите систему уравнений: $\\begin{cases} ${poly([[a1,'x'],[b1,'y']])} = ${a1*x+b1*y} \\\\ ${poly([[a2,'x'],[b2,'y']])} = ${a2*x+b2*y} \\end{cases}$`,ans:`$(${x};\\ ${y})$`,lines:4}}},
 {id:'irr',topic:'Уравнения',name:'Иррациональное уравнение',lv:'B',pts:2,desc:'Возводит в квадрат (1) и проверяет корень (1)',gen(){const b=R(1,7),a=R(-10,10);
   return {text:`Решите уравнение: $\\sqrt{${poly([[1,'x'],[a,'']])}} = ${b}$.`,ans:`$x=${b*b-a}$`}}},
 {id:'qineq',topic:'Неравенства',name:'Квадратное неравенство',lv:'B',pts:2,desc:'Находит корни (1) и записывает промежуток (1)',gen(){let p,q;do{p=R(-8,8);q=R(-8,8)}while(p===q);if(p>q)[p,q]=[q,p];const lt=Math.random()<.5;
   return {text:`Решите неравенство: $${poly([[1,'x^{2}'],[-(p+q),'x'],[p*q,'']])} ${lt?'<':'\\ge'} 0$.`,ans:lt?`$x\\in(${p};\\ ${q})$`:`$x\\in(-\\infty;\\ ${p}]\\cup[${q};\\ +\\infty)$`}}},
 {id:'linq',topic:'Неравенства',name:'Линейное неравенство',lv:'A',pts:1,desc:'Решает линейное неравенство',gen(){const a=RN(-6,6),x=R(-8,8),b=R(-12,12);const s=pick(['>','<']);const c=a*x+b;const flip=a<0;const r=flip?(s==='>'?'<':'>'):s;
   return {text:`Решите неравенство: $${poly([[a,'x'],[b,'']])} ${s} ${c}$.`,ans:r==='>'?`$x\\in(${x};\\ +\\infty)$`:`$x\\in(-\\infty;\\ ${x})$`}}},
 {id:'pow',topic:'Выражения',name:'Свойства степени',lv:'A',pts:1,desc:'Применяет свойства степени',gen(){const a=pick([2,3,5]);const k=a===2?R(1,5):a===3?R(1,3):R(1,2);let m,n,p;do{m=R(k+2,k+8);n=R(2,7);p=m+n-k}while(p===m||p===n);
   return {text:`Найдите значение выражения: $\\dfrac{${a}^{${m}}\\cdot ${a}^{${n}}}{${a}^{${p}}}$.`,ans:`$${a**k}$`}}},
 {id:'sqrt',topic:'Выражения',name:'Арифметический корень',lv:'A',pts:1,desc:'Выносит множитель из-под корня',gen(){const k=R(2,9),m=pick([2,3,5,6,7]);
   return {text:`Упростите: $\\sqrt{${k*k*m}}$.`,ans:`$${k}\\sqrt{${m}}$`}}},
 {id:'pct',topic:'Выражения',name:'Проценты',lv:'A',pts:1,desc:'Находит процент от числа',gen(){const P=R(4,40)*500,p=pick([10,15,20,25,30,40]);
   return {text:`Товар стоил ${P.toLocaleString('ru')} ₸. На него сделали скидку ${p}%. Сколько стоит товар после скидки?`,ans:`${(P*(100-p)/100).toLocaleString('ru')} ₸`}}},
 {id:'pballs',topic:'Вероятность',name:'Вероятность: шары',lv:'A',pts:1,desc:'Находит вероятность по классическому определению',gen(){const m=R(2,9),n=R(2,9);const c=pick([['красных','синих'],['белых','чёрных'],['зелёных','жёлтых']]);
   return {text:`В коробке ${m} ${c[0]} и ${n} ${c[1]} шаров. Наугад вынимают один шар. Найдите вероятность того, что он окажется ${c[0].replace('ых','ым').replace('их','им')}.`,ans:`$${frac(m,m+n)}$`}}},
 {id:'pdef',topic:'Вероятность',name:'Вероятность: брак',lv:'A',pts:2,desc:'Находит число годных деталей (1) и вероятность (1)',gen(){const N=pick([10,12,15,20,25,40,50]),k=R(1,Math.floor(N/4));
   return {text:`В коробке ${N} деталей, из них ${k} бракованных. Найдите вероятность того, что наугад взятая деталь окажется годной.`,ans:`$${frac(N-k,N)}$`}}},
 {id:'ptwo',topic:'Вероятность',name:'Независимые события',lv:'B',pts:2,desc:'Записывает произведение вероятностей (1) и вычисляет ответ (1)',gen(){const p1=R(5,9)/10,p2=R(5,9)/10;const both=Math.random()<.6;
   return {text:`Два стрелка независимо стреляют по одному разу. Вероятность попадания первого равна ${dec(p1)}, второго — ${dec(p2)}. Найдите вероятность того, что ${both?'оба попадут в цель':'оба промахнутся'}.`,ans:dec(both?p1*p2:(1-p1)*(1-p2))}}},
 {id:'pdice',topic:'Вероятность',name:'Две игральные кости',lv:'B',pts:2,desc:'Перечисляет благоприятные исходы (1) и находит вероятность (1)',gen(){const s=R(3,11);let c=0;for(let i=1;i<=6;i++)for(let j=1;j<=6;j++)if(i+j===s)c++;
   return {text:`Бросают две игральные кости. Найдите вероятность того, что сумма выпавших очков равна ${s}.`,ans:`$${frac(c,36)}$`}}},
 {id:'ap',topic:'Прогрессии',name:'Арифметическая прогрессия: член',lv:'A',pts:1,desc:'Применяет формулу n-го члена',gen(){const a=R(-10,15),d=RN(-5,6),n=R(6,25);
   return {text:`В арифметической прогрессии $a_1 = ${a}$, $d = ${d}$. Найдите $a_{${n}}$.`,ans:`$${a+(n-1)*d}$`}}},
 {id:'aps',topic:'Прогрессии',name:'Арифметическая прогрессия: сумма',lv:'B',pts:2,desc:'Находит последний член (1) и сумму (1)',gen(){const a=R(-10,15),d=RN(-4,6),n=R(6,20);
   return {text:`Найдите сумму первых ${n} членов арифметической прогрессии, если $a_1 = ${a}$, $d = ${d}$.`,ans:`$S_{${n}}=${n*(2*a+(n-1)*d)/2}$`}}},
 {id:'gp',topic:'Прогрессии',name:'Геометрическая прогрессия',lv:'A',pts:1,desc:'Применяет формулу n-го члена геометрической прогрессии',gen(){const b=pick([1,2,3,-2,5,-1]),q=pick([2,3,-2,-3]),n=R(4,7);
   return {text:`В геометрической прогрессии $b_1 = ${b}$, $q = ${q}$. Найдите $b_{${n}}$.`,ans:`$${b*q**(n-1)}$`}}},
 {id:'trig',topic:'Тригонометрия',name:'Простейшее тригонометрическое уравнение',lv:'B',pts:1,desc:'Решает простейшее тригонометрическое уравнение',gen(){const t=pick([
   ['\\cos x = \\frac{1}{2}','x=\\pm\\frac{\\pi}{3}+2\\pi n,\\ n\\in\\mathbb{Z}'],['\\sin x = \\frac{1}{2}','x=(-1)^n\\frac{\\pi}{6}+\\pi n,\\ n\\in\\mathbb{Z}'],['\\cos x = \\frac{\\sqrt{2}}{2}','x=\\pm\\frac{\\pi}{4}+2\\pi n,\\ n\\in\\mathbb{Z}'],
   ['\\sin x = -1','x=-\\frac{\\pi}{2}+2\\pi n,\\ n\\in\\mathbb{Z}'],['\\operatorname{tg} x = 1','x=\\frac{\\pi}{4}+\\pi n,\\ n\\in\\mathbb{Z}'],['\\cos x = 0','x=\\frac{\\pi}{2}+\\pi n,\\ n\\in\\mathbb{Z}'],['2\\cos x - 1 = 0','x=\\pm\\frac{\\pi}{3}+2\\pi n,\\ n\\in\\mathbb{Z}'],['\\operatorname{tg} x = \\sqrt{3}','x=\\frac{\\pi}{3}+\\pi n,\\ n\\in\\mathbb{Z}']]);
   return {text:`Решите уравнение: $${t[0]}$.`,ans:`$${t[1]}$`}}},
 {id:'cquad',topic:'Геометрия',name:'Вписанный четырёхугольник',lv:'A',pts:1,desc:'Применяет свойство вписанного четырёхугольника',gen(){const A=R(55,130);
   return {text:`Угол $A$ четырёхугольника $ABCD$, вписанного в окружность, равен $${A}^\\circ$. Найдите угол $C$ этого четырёхугольника. Ответ дайте в градусах.`,ans:`$${180-A}^\\circ$`,fig:{t:'cquad'}}}},
 {id:'ctrap',topic:'Геометрия',name:'Вписанная трапеция',lv:'A',pts:1,desc:'Использует свойства вписанной трапеции',gen(){const A=R(40,85);
   return {text:`Угол $A$ трапеции $ABCD$ с основаниями $AD$ и $BC$, вписанной в окружность, равен $${A}^\\circ$. Найдите угол $B$ этой трапеции. Ответ дайте в градусах.`,ans:`$${180-A}^\\circ$`,fig:{t:'ctrap'}}}},
 {id:'rtri',topic:'Геометрия',name:'Радиус описанной окружности',lv:'B',pts:2,desc:'Находит гипотенузу (1) и радиус описанной окружности (1)',gen(){const [a,b,c]=pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[7,24,25],[20,21,29],[9,12,15],[12,16,20],[9,40,41],[21,72,75]]);
   return {text:`В треугольнике $ABC$ известно, что $AC = ${a}$, $BC = ${b}$, угол $C$ равен $90^\\circ$. Найдите радиус описанной около этого треугольника окружности.`,ans:`$${decM(c/2)}$`,fig:{t:'rtri'}}}},
 {id:'pyth',topic:'Геометрия',name:'Теорема Пифагора',lv:'A',pts:1,desc:'Применяет теорему Пифагора',gen(){const [a,b,c]=pick([[3,4,5],[6,8,10],[5,12,13],[8,15,17],[7,24,25],[9,12,15],[12,16,20]]);
   return {text:`Катеты прямоугольного треугольника равны ${a} и ${b}. Найдите гипотенузу.`,ans:`$${c}$`,fig:{t:'tri'}}}},
 {id:'sqd',topic:'Геометрия',name:'Площадь квадрата по диагонали',lv:'A',pts:1,desc:'Находит площадь квадрата через диагональ',gen(){const d=R(2,14);
   return {text:`Диагональ квадрата $ABCD$ равна ${d}. Найдите площадь квадрата.`,ans:`$${decM(d*d/2)}$`,fig:{t:'square'}}}},
 {id:'parab',topic:'Функции',name:'Вершина параболы',lv:'B',pts:2,desc:'Находит координаты вершины параболы',gen(){const h=R(-3,3),k=R(-3,3),a=pick([1,-1]);
   return {text:`Найдите координаты вершины параболы $y = ${poly([[a,'x^{2}'],[-2*a*h,'x'],[a*h*h+k,'']])}$.`,ans:`$(${h};\\ ${k})$`,fig:{t:'parab',a,h,k}}}},
 /* ---- 5–6 класс ---- */
 {id:'simpleEq',topic:'Уравнения',name:'Простое уравнение',lv:'A',pts:1,desc:'Находит неизвестное, выполняя обратные действия',gen(){const a=R(2,9),x=R(2,15),b=R(1,30);
   return {text:`Решите уравнение: $${a}x + ${b} = ${a*x+b}$.`,ans:`$x=${x}$`}}},
 {id:'frAdd',topic:'Дроби',name:'Сложение дробей',lv:'A',pts:1,desc:'Приводит дроби к общему знаменателю и складывает',gen(){let a,b,c,d;do{b=R(2,10);d=R(2,10);a=R(1,b-1);c=R(1,d-1)}while(b===d||gcd(a,b)!==1||gcd(c,d)!==1);
   return {text:`Вычислите: $\\dfrac{${a}}{${b}} + \\dfrac{${c}}{${d}}$.`,ans:`$${frac(a*d+c*b,b*d)}$`}}},
 {id:'frSub',topic:'Дроби',name:'Вычитание дробей',lv:'A',pts:1,desc:'Приводит дроби к общему знаменателю и вычитает',gen(){let a,b,c,d;do{b=R(2,10);d=R(2,10);a=R(1,b-1);c=R(1,d-1)}while(b===d||a*d<=c*b||gcd(a,b)!==1||gcd(c,d)!==1);
   return {text:`Вычислите: $\\dfrac{${a}}{${b}} - \\dfrac{${c}}{${d}}$.`,ans:`$${frac(a*d-c*b,b*d)}$`}}},
 {id:'frRed',topic:'Дроби',name:'Сокращение дробей',lv:'A',pts:1,desc:'Находит общий делитель и сокращает дробь',gen(){let p,q;do{q=R(2,9);p=R(1,q-1)}while(gcd(p,q)!==1);const k=R(2,9);
   return {text:`Сократите дробь: $\\dfrac{${p*k}}{${q*k}}$.`,ans:`$\\dfrac{${p}}{${q}}$`}}},
 {id:'frMul',topic:'Дроби',name:'Умножение и деление дробей',lv:'B',pts:2,desc:'Умножает и делит обыкновенные дроби',gen(){const b=R(2,9),d=R(2,9),a=R(1,9),c=R(1,9);const div=Math.random()<.5;
   return {text:`Вычислите: $\\dfrac{${a}}{${b}} ${div?':':'\\cdot'} \\dfrac{${c}}{${d}}$.`,ans:`$${div?frac(a*d,b*c):frac(a*c,b*d)}$`}}},
 {id:'decOp',topic:'Дроби',name:'Десятичные дроби',lv:'A',pts:1,desc:'Выполняет действия с десятичными дробями',gen(){const x=R(11,99)/10,y=R(101,999)/100;const op=pick(['+','-','\\cdot']);const r=op==='+'?x+y:op==='-'?Math.max(x,y)-Math.min(x,y):x*y;const [p,q]=op==='-'?[Math.max(x,y),Math.min(x,y)]:[x,y];
   return {text:`Вычислите: $${decM(p)} ${op} ${decM(q)}$.`,ans:`$${decM(r)}$`}}},
 {id:'pctOf',topic:'Проценты и пропорции',name:'Процент от числа',lv:'A',pts:1,desc:'Находит процент от числа',gen(){const p=pick([5,10,15,20,25,30,40,50,60,75]),N=R(2,40)*20;
   return {text:`Найдите ${p}% от числа ${N}.`,ans:`$${decM(N*p/100)}$`}}},
 {id:'propEq',topic:'Проценты и пропорции',name:'Пропорция',lv:'A',pts:1,desc:'Применяет основное свойство пропорции',gen(){const a=R(2,9),c=R(2,9),k=R(2,6);const b=c*k,x=a*k;
   return {text:`Решите пропорцию: $\\dfrac{x}{${a}} = \\dfrac{${b}}{${c}}$.`,ans:`$x=${x}$`}}},
 {id:'pctUp',topic:'Проценты и пропорции',name:'Повышение цены',lv:'B',pts:2,desc:'Находит новую цену после повышения на процент',gen(){const p=pick([5,10,15,20,25,30]),P=R(4,60)*100;
   return {text:`Цена товара была ${P.toLocaleString('ru')} ₸. Её повысили на ${p}%. Сколько стоит товар теперь?`,ans:`$${(P*(100+p)/100).toLocaleString('ru')}$ ₸`}}},
 {id:'motion',topic:'Текстовые задачи',name:'Задача на движение',lv:'B',pts:2,desc:'Использует скорость сближения: $t = S : (v_1 + v_2)$',gen(){const v1=R(4,9)*10,v2=R(4,9)*10,t=R(2,5);
   return {text:`Из двух городов, расстояние между которыми ${(v1+v2)*t} км, одновременно навстречу друг другу выехали два автомобиля. Скорость первого ${v1} км/ч, второго ${v2} км/ч. Через сколько часов они встретятся?`,ans:`$${t}$ ч`}}},
 {id:'work',topic:'Текстовые задачи',name:'Совместная работа',lv:'C',pts:2,desc:'Складывает производительности и находит время совместной работы',gen(){const [a,b,t]=pick([[3,6,2],[4,12,3],[6,12,4],[10,15,6],[12,24,8],[6,3,2],[20,30,12]]);
   return {text:`Первый мастер выполняет работу за ${a} ч, второй — за ${b} ч. За сколько часов они выполнят эту работу, работая вместе?`,ans:`$${t}$ ч`}}},
 {id:'rect',topic:'Геометрия',name:'Площадь и периметр прямоугольника',lv:'A',pts:1,desc:'Применяет формулы $S = ab$ и $P = 2(a+b)$',gen(){const a=R(3,15),b=R(2,12);
   return {text:`Стороны прямоугольника равны ${a} см и ${b} см. Найдите его площадь и периметр.`,ans:`$S=${a*b}$ см², $P=${2*(a+b)}$ см`}}},
 {id:'circLen',topic:'Геометрия',name:'Длина окружности и площадь круга',lv:'B',pts:2,desc:'Применяет формулы $C = 2\\pi r$ и $S = \\pi r^2$ при $\\pi \\approx 3{,}14$',gen(){const r=R(2,10);
   return {text:`Радиус круга равен ${r} см. Найдите длину окружности и площадь круга ($\\pi \\approx 3{,}14$).`,ans:`$C \\approx ${decM(2*3.14*r)}$ см, $S \\approx ${decM(3.14*r*r)}$ см²`}}},
 /* ---- 7–8 класс ---- */
 {id:'expand',topic:'Выражения',name:'Квадрат суммы и разности',lv:'A',pts:1,desc:'Применяет формулы сокращённого умножения',gen(){const a=RN(-9,9);
   return {text:`Раскройте скобки: $(x ${sg(a)})^{2}$.`,ans:`$${poly([[1,'x^{2}'],[2*a,'x'],[a*a,'']])}$`}}},
 {id:'diffsq',topic:'Выражения',name:'Разность квадратов',lv:'B',pts:2,desc:'Раскладывает разность квадратов на множители',gen(){const a=R(2,12),k=pick([1,1,2,3]);
   return {text:`Разложите на множители: $${k===1?'':k*k}x^{2} - ${a*a}$.`,ans:`$(${k===1?'':k}x - ${a})(${k===1?'':k}x + ${a})$`}}},
 {id:'sqrtMul',topic:'Выражения',name:'Произведение корней',lv:'A',pts:1,desc:'Применяет свойство $\\sqrt{a}\\cdot\\sqrt{b} = \\sqrt{ab}$',gen(){const [a,b]=pick([[2,8],[3,12],[2,18],[5,20],[3,27],[2,32],[6,24],[5,45],[7,28]]);
   return {text:`Найдите значение выражения: $\\sqrt{${a}} \\cdot \\sqrt{${b}}$.`,ans:`$${Math.sqrt(a*b)}$`}}},
 {id:'linVal',topic:'Функции',name:'Значение линейной функции',lv:'A',pts:1,desc:'Подставляет значение аргумента в формулу функции',gen(){const k=RN(-5,5),b=R(-9,9),x=RN(-6,6);
   return {text:`Функция задана формулой $y = ${poly([[k,'x'],[b,'']])}$. Найдите значение $y$ при $x = ${x}$.`,ans:`$y=${k*x+b}$`}}},
 {id:'linPt',topic:'Функции',name:'Точка на графике',lv:'B',pts:2,desc:'Проверяет, принадлежит ли точка графику функции',gen(){const k=RN(-4,4),b=R(-6,6),x=RN(-5,5);const on=Math.random()<.5;const y=k*x+b+(on?0:RN(-3,3));
   return {text:`Принадлежит ли точка $A(${x};\\ ${y})$ графику функции $y = ${poly([[k,'x'],[b,'']])}$?`,ans:on?'Да':'Нет'}}},
 {id:'triArea',topic:'Геометрия',name:'Площадь треугольника',lv:'A',pts:1,desc:'Применяет формулу $S = \\frac12 a h$',gen(){let a,h;do{a=R(3,16);h=R(2,12)}while((a*h)%2);
   return {text:`Основание треугольника равно ${a} см, а высота, проведённая к нему, — ${h} см. Найдите площадь треугольника.`,ans:`$${a*h/2}$ см²`,fig:{t:'tri'}}}},
 {id:'trapArea',topic:'Геометрия',name:'Площадь трапеции',lv:'B',pts:2,desc:'Применяет формулу $S = \\frac{a+b}{2}\\cdot h$',gen(){let a,b,h;do{a=R(6,16);b=R(2,a-1);h=R(2,10)}while(((a+b)*h)%2);
   return {text:`Основания трапеции равны ${a} см и ${b} см, высота — ${h} см. Найдите площадь трапеции.`,ans:`$${(a+b)*h/2}$ см²`,fig:{t:'ctrap'}}}},
 /* ---- 10–11 класс ---- */
 {id:'log',topic:'Логарифмы',name:'Значение логарифма',lv:'A',pts:1,desc:'Применяет определение логарифма',gen(){const a=pick([2,3,5,10]),n=R(2,a===2?6:a===10?4:4);
   return {text:`Вычислите: $\\log_{${a}} ${a**n}$.`,ans:`$${n}$`}}},
 {id:'logSum',topic:'Логарифмы',name:'Сумма логарифмов',lv:'B',pts:2,desc:'Применяет свойство $\\log_a x + \\log_a y = \\log_a xy$',gen(){const [a,n]=pick([[2,4],[2,5],[3,3],[3,4],[5,2],[6,2],[10,2],[10,3]]);const t=a**n;let x;do x=pick([2,3,4,5,6,8,9,10,12,15,16,20,25,27,50,100]);while(t%x||x===t||x===1);
   return {text:`Вычислите: $\\log_{${a}} ${x} + \\log_{${a}} ${t/x}$.`,ans:`$${n}$`}}},
 {id:'expEq',topic:'Показательные уравнения',name:'Показательное уравнение',lv:'B',pts:2,desc:'Приводит обе части к одному основанию',gen(){const b=pick([2,3,5]),n=R(2,b===2?7:4),k=RN(-3,3);
   return {text:`Решите уравнение: $${b}^{x ${sg(k)}} = ${b**n}$.`,ans:`$x=${n-k}$`}}},
 {id:'deriv',topic:'Производная',name:'Значение производной',lv:'B',pts:2,desc:'Находит производную многочлена и её значение в точке',gen(){const a=RN(-3,3),b=R(-5,5),c=R(-9,9),x=RN(-3,3);
   return {text:`Найдите значение производной функции $f(x) = ${poly([[a,'x^{3}'],[b,'x^{2}'],[c,'x']])}$ в точке $x_0 = ${x}$.`,ans:`$${3*a*x*x+2*b*x+c}$`}}},
];
// для каких классов подходит каждый вид заданий
const GR={lin:[7,9],quad:[8,9],disc:[8,9],vieta:[8,9],sys:[7,9],irr:[8,11],qineq:[9,9],linq:[8,9],pow:[7,9],sqrt:[8,9],pct:[6,9],pballs:[7,9],pdef:[7,9],ptwo:[9,9],pdice:[9,9],ap:[9,9],aps:[9,9],gp:[9,9],trig:[10,11],cquad:[8,9],ctrap:[8,9],rtri:[8,9],pyth:[8,9],sqd:[8,9],parab:[8,9],
  simpleEq:[5,6],frAdd:[5,6],frSub:[5,6],frRed:[5,6],frMul:[6,6],decOp:[5,6],pctOf:[5,6],propEq:[6,6],pctUp:[6,7],motion:[5,7],work:[6,8],rect:[5,6],circLen:[6,6],
  expand:[7,7],diffsq:[7,8],sqrtMul:[8,8],linVal:[7,7],linPt:[7,8],triArea:[8,8],trapArea:[8,8],log:[10,11],logSum:[10,11],expEq:[10,11],deriv:[10,11]};
TPL.forEach(t=>t.gr=GR[t.id]||[5,11]);
if(window.QED_GEO)TPL.push(...QED_GEO.tpl());
// слова в теме листа → подходящие виды заданий
// слова в теме листа → подходящие виды заданий. Сначала точные совпадения, общие — только если точных нет.
const KW=[[/сложен|сложит|сумм[а-я]* дроб/,['frAdd'],/дроб/],[/вычитан|разност[ьи] дроб/,['frSub'],/дроб/],[/умножен|делен/,['frMul'],/дроб/],[/сокращ[а-я]* дроб|сократ/,['frRed']],[/десятичн/,['decOp']],[/обыкновен/,['frAdd','frSub','frRed','frMul']],
  [/процент/,['pctOf','pct','pctUp']],[/пропорц/,['propEq']],[/движен|скорост/,['motion']],[/совместн|производительн|на работу/,['work']],
  [/квадратн[а-я]* уравн|дискрим/,['quad','disc','vieta']],[/виет/,['vieta']],[/систем/,['sys']],[/иррацион/,['irr']],[/линейн[а-я]* уравн|простейш[а-я]* уравн|простые уравн/,['lin','simpleEq']],
  [/показательн/,['expEq']],[/тригоном|синус|косинус|\bsin|\bcos/,['trig']],[/логарифм|\blog/,['log','logSum']],[/производн/,['deriv']],[/неравен/,['linq','qineq']],
  [/степен/,['pow']],[/корн|корен|радикал|√/,['sqrt','sqrtMul']],[/сокращ[её]нн[а-я]* умнож|квадрат сумм|квадрат разност|разност[ьи] квадрат|разлож|множител/,['expand','diffsq']],
  [/вероятн/,['pballs','pdef','ptwo','pdice']],[/арифметическ[а-я]* прогр/,['ap','aps']],[/геометрическ[а-я]* прогр/,['gp']],[/парабол|квадратичн/,['parab']],[/линейн[а-я]* функц/,['linVal','linPt']],
  [/площад|периметр/,['rect','triArea','trapArea','sqd']],[/окружн|круг/,['circLen','cquad','ctrap','rtri']],[/пифагор|прямоугольн[а-я]* треуг/,['pyth','rtri']],[/трапец/,['trapArea','ctrap']],[/треугольн/,['triArea','pyth','rtri']]];
const KW_GEN=[[/дроб/,['frAdd','frSub','frRed','frMul','decOp']],[/текстов|задач[аи] на/,['motion','work','pct','pctUp']],[/уравнен/,['simpleEq','lin','quad','disc','vieta','sys','irr']],
  [/выражен|упрост/,['pow','sqrt','expand','diffsq','sqrtMul']],[/прогресс/,['ap','aps','gp']],[/функци|график/,['linVal','linPt','parab']],[/геометр|фигур|четыр[её]хуг/,['rect','triArea','trapArea','pyth','sqd','cquad','ctrap','rtri']]];
function matchTopic(text){const s=String(text||'').toLowerCase();const out=new Set();
  KW.forEach(([re,ids,need])=>{if(re.test(s)&&(!need||need.test(s)))ids.forEach(i=>out.add(i))});
  if(!out.size)KW_GEN.forEach(([re,ids])=>{if(re.test(s))ids.forEach(i=>out.add(i))});
  return out}
const TOPICS_W=[...new Set(TPL.map(t=>t.topic))];
const tplById=id=>TPL.find(t=>t.id===id);
function genTask(t){const r=t.gen();return {id:uid(),text:r.text,ans:r.ans||'',fig:r.fig||null,lines:r.lines||(r.fig?2:3),half:false,pts:t.pts,desc:t.desc,tpl:t.id}}

/* ---------- чертежи (SVG) ---------- */
const lab=(x,y,t)=>`<text x="${x}" y="${y}" font-family="Times New Roman,serif" font-style="italic" font-size="15" fill="#1d2433" text-anchor="middle" dominant-baseline="middle">${t}</text>`;
const pol=(r,a,cx=100,cy=100)=>[cx+r*Math.cos(a*Math.PI/180),cy-r*Math.sin(a*Math.PI/180)];
const SV=(inner,w=200,h=200)=>`<svg class="wsfig" viewBox="0 0 ${w} ${h}" width="${w*0.8}" height="${h*0.8}" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1d2433" stroke-width="1.6" stroke-linejoin="round">${inner}</g></svg>`;
const ptsL=(P,names,cx=100,cy=100)=>P.map((p,i)=>{const dx=p[0]-cx,dy=p[1]-cy,l=Math.hypot(dx,dy)||1;return lab(p[0]+dx/l*14,p[1]+dy/l*14,names[i])}).join('');
const FIG={
 none:{name:'Без чертежа'},
 cquad:{name:'Четырёхугольник в окружности',svg(){const P=[200,120,25,-60].map(a=>pol(78,a));return SV(`<circle cx="100" cy="100" r="78"/><polygon points="${P.map(p=>p.join(',')).join(' ')}"/>`+`<g stroke="none">${ptsL(P,'ABCD'.split(''))}</g>`)}},
 ctrap:{name:'Трапеция в окружности',svg(){const P=[200,125,55,-20].map(a=>pol(78,a));return SV(`<circle cx="100" cy="100" r="78"/><polygon points="${P.map(p=>p.join(',')).join(' ')}"/>`+`<g stroke="none">${ptsL(P,['A','B','C','D'])}</g>`)}},
 rtri:{name:'Прямоугольный треугольник в окружности',svg(){const A=pol(78,180),B=pol(78,0),C=pol(78,125);return SV(`<circle cx="100" cy="100" r="78"/><polygon points="${[A,B,C].map(p=>p.join(',')).join(' ')}"/><circle cx="100" cy="100" r="2" fill="#1d2433"/>`+`<g stroke="none">${ptsL([A,B,C],['A','B','C'])}${lab(100,112,'O')}</g>`)}},
 tri:{name:'Треугольник ABC',svg(){const P=[[30,165],[175,165],[70,40]];return SV(`<polygon points="${P.map(p=>p.join(',')).join(' ')}"/>`+`<g stroke="none">${ptsL(P,['A','B','C'],92,123)}</g>`)}},
 square:{name:'Квадрат с диагональю',svg(){const P=[[40,160],[40,40],[160,40],[160,160]];return SV(`<polygon points="${P.map(p=>p.join(',')).join(' ')}"/><line x1="40" y1="160" x2="160" y2="40"/>`+`<g stroke="none">${ptsL(P,['A','B','C','D'])}</g>`)}},
 circle:{name:'Окружность с центром O',svg(){const A=pol(78,30);return SV(`<circle cx="100" cy="100" r="78"/><line x1="100" y1="100" x2="${A[0]}" y2="${A[1]}"/><circle cx="100" cy="100" r="2" fill="#1d2433"/><g stroke="none">${lab(92,110,'O')}${lab(A[0]+10,A[1]-8,'A')}${lab(125,95,'R')}</g>`)}},
 parab:{name:'Парабола на координатной плоскости',svg(f){const a=f&&f.a||1,h=f&&f.h||0,k=f&&f.k||0;const s=16,cx=100,cy=100;let g='';for(let i=-5;i<=5;i++){g+=`<line x1="${cx+i*s}" y1="12" x2="${cx+i*s}" y2="188" stroke="#d8dde8" stroke-width=".7"/><line x1="12" y1="${cy+i*s}" x2="188" y2="${cy+i*s}" stroke="#d8dde8" stroke-width=".7"/>`}
   let d='';for(let x=-5.5;x<=5.5;x+=.1){const y=a*(x-h)**2+k;if(Math.abs(y)>5.8)continue;d+=(d?'L':'M')+(cx+x*s).toFixed(1)+','+(cy-y*s).toFixed(1)}
   return SV(g+`<line x1="8" y1="${cy}" x2="194" y2="${cy}"/><line x1="${cx}" y1="194" x2="${cx}" y2="6"/><path d="M188,${cy-4}L194,${cy}L188,${cy+4}M${cx-4},12L${cx},6L${cx+4},12"/><path d="${d}" stroke="#2563eb" stroke-width="2.2"/><g stroke="none">${lab(190,cy+12,'x')}${lab(cx+10,10,'y')}${lab(cx-8,cy+10,'0')}${lab(cx+s,cy+10,'1')}</g>`)}},
 sine:{name:'График y = sin x',svg(){const cx=20,cy=100;let d='';for(let x=0;x<=6.6;x+=.05)d+=(d?'L':'M')+(cx+x*26).toFixed(1)+','+(cy-Math.sin(x)*50).toFixed(1);
   return SV(`<line x1="8" y1="${cy}" x2="194" y2="${cy}"/><line x1="${cx}" y1="190" x2="${cx}" y2="10"/><path d="${d}" stroke="#2563eb" stroke-width="2.2"/><g stroke="none">${lab(190,cy+12,'x')}${lab(cx+10,12,'y')}${lab(cx-8,cy+10,'0')}${lab(cx+Math.PI*26,cy+12,'π')}</g>`)}},
 unit:{name:'Единичная окружность',svg(){const A=pol(70,50);return SV(`<line x1="10" y1="100" x2="190" y2="100"/><line x1="100" y1="190" x2="100" y2="10"/><circle cx="100" cy="100" r="70"/><line x1="100" y1="100" x2="${A[0]}" y2="${A[1]}" stroke="#2563eb"/><line x1="${A[0]}" y1="${A[1]}" x2="${A[0]}" y2="100" stroke-dasharray="4 3"/><path d="M125,100 A25,25 0 0 0 ${pol(25,50)[0]},${pol(25,50)[1]}" stroke="#f59e0b" stroke-width="2"/><g stroke="none">${lab(118,90,'α')}${lab(A[0]+12,A[1]-8,'P')}${lab(92,110,'0')}${lab(178,110,'1')}${lab(188,92,'x')}${lab(110,12,'y')}</g>`)}},
};
const figSVG=f=>f&&f.t==='geo'&&window.QED_GEO?QED_GEO.figWS(f):f&&FIG[f.t]&&FIG[f.t].svg?FIG[f.t].svg(f):'';

/* ---------- проверка формул ---------- */
function texIssues(s){
  const out=[];const t=String(s||'');
  const parts=t.replace(/\\\$/g,'').split('$');
  if(parts.length%2===0)out.push('нечётное число знаков $ — формула не закрыта');
  parts.forEach((p,i)=>{if(i%2===0)return;let b=0;for(const ch of p.replace(/\\[{}]/g,'')){if(ch==='{')b++;if(ch==='}')b--;if(b<0)break}
    if(b!==0)out.push(`скобки { } не совпадают в формуле «${p.slice(0,30)}»`);
    if(/(^|[^\\a-zA-Z])(sqrt|frac|cdot|sin|cos|tg|pi|alpha|le|ge|infty)\b/.test(p.replace(/\\(operatorname|text|mathrm)\{[^}]*\}/g,'').replace(/\\[a-zA-Z]+/g,'')))out.push(`пропущен «\\» перед командой в «${p.slice(0,30)}»`);
    if(/\\(left|right)/.test(p)&&(p.match(/\\left/g)||[]).length!==(p.match(/\\right/g)||[]).length)out.push('\\left и \\right не в паре');});
  if(parts.length%2===1)parts.forEach((p,i)=>{if(i%2===0&&/\\(frac|sqrt|cdot|le|ge|pi)\b/.test(p))out.push('команда LaTeX вне $…$ — обведите формулу знаками $')});
  return out;
}
// типичные ошибки исправляем автоматически
function texFix(s){return String(s||'').replace(/\$([^$]*)\$/g,(m,p)=>'$'+p.replace(/\*/g,'\\cdot ').replace(/<=/g,'\\le ').replace(/>=/g,'\\ge ').replace(/!=/g,'\\ne ').replace(/(^|[^\\a-zA-Z])sqrt\s*\(([^()]*)\)/g,'$1\\sqrt{$2}').replace(/(^|[^\\])\b(sin|cos|pi)\b/g,'$1\\$2')+'$')}

/* ---------- оформление ---------- */
const ORN_G=`<svg xmlns='http://www.w3.org/2000/svg' width='44' height='30' viewBox='0 0 44 30'><g fill='none' stroke='#f2b81f' stroke-width='3.2' stroke-linecap='round'><path d='M22 26V12M22 12c-3-6-12-7-13 0c-1 5 6 6 7 2M22 12c3-6 12-7 13 0c1 5-6 6-7 2'/><path d='M0 26h44'/></g></svg>`;
const BORDER=`<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'><rect width='24' height='24' fill='#7a2e1f'/><path d='M12 1L23 12L12 23L1 12Z' fill='#d9a441'/><path d='M12 6L18 12L12 18L6 12Z' fill='#1f5c5a'/><circle cx='12' cy='12' r='2' fill='#f6e7c1'/></svg>`;
const url=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const THEMES={
 sky:{name:'Небо и орнамент',sw:'linear-gradient(135deg,#8ad3ee 60%,#f6c445 60%)'},
 classic:{name:'Классика',sw:'linear-gradient(135deg,#fbf6ea 55%,#7a2e1f 55% 70%,#d9a441 70%)'},
 pop:{name:'Яркий',sw:'linear-gradient(135deg,#7c3aed 0 33%,#ec4899 33% 66%,#22d3ee 66%)'},
 mint:{name:'QED мята',sw:'linear-gradient(135deg,#0f766e 50%,#ccfbf1 50%)'},
};
const WS_CSS=`
.ws{--ink:#13234b;width:794px;min-height:1123px;box-sizing:border-box;position:relative;background:#fff;color:var(--ink);font:15.5px/1.45 'Montserrat','Segoe UI',Arial,sans-serif;overflow:hidden;margin:0 auto}
.ws *{box-sizing:border-box}.ws .wtx{white-space:normal}.ws mjx-container{font-size:108%!important}
.ws .row2{display:grid;grid-template-columns:1fr 1fr;gap:0 26px}.ws .row2>.task+.task{border-left:1.5px dashed #b9c0cc;padding-left:22px}
.ws .task{position:relative;page-break-inside:avoid;break-inside:avoid}.ws .tbody{display:flex;gap:14px;align-items:flex-start}.ws .tbody .wtx{flex:1}.ws .wsfig{flex:none}
.ws .lines div{height:34px;border-bottom:1.5px solid #c9d1de}.ws .fld{display:inline-block;border-bottom:1.5px solid currentColor;min-width:150px;height:18px;vertical-align:bottom}
.ws .fbx .lines{margin-left:0}.ws .key{page-break-before:always;break-before:page;padding:40px}.ws .key h3{margin:0 0 14px}.ws .key div{margin:6px 0}
/* небо */
.ws.sky{font-weight:600;padding-bottom:80px}.ws.sky .hd{background:#8ad3ee;padding:30px 44px 50px;position:relative}.ws.sky .sub{font-weight:800;font-size:22px;letter-spacing:.02em;text-transform:uppercase}
.ws.sky h1{font-size:44px;line-height:1.05;font-weight:900;margin:8px 0 0;max-width:560px}.ws.sky .h2{font-size:18px;margin-top:8px;font-weight:700;opacity:.85}
.ws.sky .deco{position:absolute;right:34px;top:26px;width:170px;height:170px}
.ws.sky .var{position:relative;margin-top:-34px;display:flex;align-items:flex-end}.ws.sky .var b{background:#f6c445;padding:10px 46px 8px 40px;font-size:30px;font-weight:900;clip-path:polygon(0 0,100% 0,88% 100%,0 100%)}.ws.sky .var i{flex:1;border-bottom:2px solid var(--ink);margin:0 40px 6px 10px}
.ws.sky .who{display:flex;gap:30px;padding:16px 44px 0;font-weight:700}.ws.sky .who span{flex:1;display:flex;gap:8px}.ws.sky .who .fld{flex:1;min-width:60px}
.ws.sky .lvl{margin:22px 44px 0;font-weight:900;font-size:19px;display:flex;align-items:center;gap:10px}.ws.sky .lvl em{font-style:normal;background:#f6c445;padding:3px 12px}.ws.sky .lvl:after{content:'';flex:1;border-bottom:2px solid #8ad3ee}
.ws.sky .task{padding:18px 44px 14px;border-bottom:1.5px solid var(--ink)}.ws.sky .row2 .task{border-bottom:0}.ws.sky .row2{border-bottom:1.5px solid var(--ink);padding:0 44px}.ws.sky .row2 .task{padding:18px 0 14px}
.ws.sky .wn{background:#f6c445;font-weight:900;font-size:22px;min-width:38px;height:38px;display:grid;place-items:center;flex:none}.ws.sky .wtx{font-weight:700;font-size:17px}.ws.sky .lines{margin:6px 0 0 52px}.ws.sky .lines div{border-color:var(--ink)}
.ws.sky .desc{margin:26px 22px 0;border:1.5px solid var(--ink)}.ws.sky .desc h4{background:#8ad3ee;margin:0;padding:10px 18px;font-size:22px;font-weight:900}.ws.sky .desc .dr{display:flex;border-top:1.5px solid var(--ink)}.ws.sky .desc .dr span{flex:1;padding:8px 18px;font-weight:600}.ws.sky .desc .dr b{width:120px;background:#f6c445;border-left:1.5px solid var(--ink);display:grid;place-items:center;font-size:24px;font-weight:900}
.ws.sky .tot{display:flex;justify-content:flex-end;margin:22px 22px 0}.ws.sky .tot b{background:#f6c445;padding:10px 30px 8px 60px;font-size:28px;font-weight:900;clip-path:polygon(12% 0,100% 0,100% 100%,0 100%)}
.ws.sky .orn{position:absolute;left:0;right:0;bottom:0;height:46px;background:${url(ORN_G)} repeat-x center/44px 30px}
.ws.sky .fbx{margin:18px 22px 0;border:1.5px solid var(--ink);padding:10px 18px}.ws.sky .fbx .lines{margin:0}
/* классика */
.ws.classic{--ink:#1d3b3a;background:#fbf6ea;font-family:'PT Serif',Georgia,'Times New Roman',serif;border:18px solid transparent;border-image:${url(BORDER)} 8 round;padding:10px 34px 60px}
.ws.classic .hd{text-align:center;padding-top:14px;position:relative}.ws.classic .sub{font-weight:700;font-size:19px;letter-spacing:.06em;text-transform:uppercase}
.ws.classic .rope{height:8px;margin:10px auto;width:300px;background:repeating-linear-gradient(-55deg,#c8932e 0 3px,#f1d58a 3px 6px);border-radius:4px;position:relative}.ws.classic .rope:after{content:'❖';position:absolute;left:50%;top:50%;transform:translate(-50%,-52%);color:#9b3a24;font-size:16px;background:#fbf6ea;padding:0 4px}
.ws.classic h1{font-size:40px;margin:6px 0 0;font-weight:700;text-shadow:0 2px 0 rgba(0,0,0,.08)}.ws.classic .h2{font-style:italic;color:#6b6a2a;font-size:21px;font-weight:700}
.ws.classic .deco{position:absolute;right:-6px;top:0;width:110px;height:130px}
.ws.classic .who{display:flex;gap:24px;margin:16px 6px 0}.ws.classic .who span{display:flex;gap:8px;flex:1}.ws.classic .who .fld{flex:1;min-width:60px}.ws.classic .var{text-align:center;font-weight:700;margin-top:4px}
.ws.classic .lvl{display:flex;align-items:center;margin:22px 0 8px}.ws.classic .lvl em{font-style:normal;font-weight:700;font-size:18px;background:#fff8e1;border:2px solid #c8932e;border-radius:14px;padding:4px 16px;box-shadow:0 2px 0 #e7cf8f}.ws.classic .lvl:after{content:'';flex:1;height:6px;margin-left:6px;background:repeating-linear-gradient(-55deg,#c8932e 0 3px,#f1d58a 3px 6px);border-radius:3px}
.ws.classic .task{padding:8px 6px 6px}.ws.classic .wn{font-weight:700;min-width:26px}.ws.classic .lines div{border-color:#bfb8a3;border-bottom-width:1px;height:30px}
.ws.classic .desc{margin-top:22px}.ws.classic .desc h4{display:inline-block;margin:0 0 10px;font-size:19px;background:#fff8e1;border:2px solid #c8932e;border-radius:14px;padding:4px 16px}.ws.classic .desc .dr{display:flex;gap:8px;margin:4px 0 4px 20px}.ws.classic .desc .dr span:before{content:'● ';color:#6b6a2a}.ws.classic .desc .dr b{font-style:italic;font-weight:400;white-space:nowrap}
.ws.classic .tot{text-align:right;font-weight:700;font-size:21px;margin-top:18px}.ws.classic .fbx{margin-top:14px}
/* яркий */
.ws.pop{font-family:'Rubik','Montserrat',Arial,sans-serif;padding:34px 46px 60px}
.ws.pop .wblob{position:absolute;z-index:0}.ws.pop>*{position:relative;z-index:1}.ws.pop .wblob{z-index:0}
.ws.pop .top{display:flex;gap:22px;align-items:flex-start}.ws.pop .hd{flex:1}.ws.pop h1{font:900 58px/0.95 'Arial Black','Rubik',Impact,sans-serif;letter-spacing:-.02em;margin:0;color:#14183a;text-transform:uppercase}
.ws.pop .sub{display:inline-block;margin-top:10px;background:#6d28d9;color:#fff;font-weight:900;text-transform:uppercase;font-size:21px;padding:8px 18px;transform:rotate(-2deg);box-shadow:6px 6px 0 #a78bfa;line-height:1.15}.ws.pop .h2{margin-top:14px;font-weight:700;color:#6d28d9}
.ws.pop .who{width:300px;border:3px solid #22d3ee;border-radius:18px;padding:14px 16px;display:grid;gap:12px;background:#fff;font-size:14.5px}.ws.pop .who span{display:flex;gap:6px}.ws.pop .who .fld{flex:1;min-width:40px;border-bottom-width:1.5px}
.ws.pop .lvlbox{border:3px solid var(--c);border-radius:20px;margin-top:34px;padding:22px 20px 12px;background:#fff;position:relative}.ws.pop .lvl{position:absolute;top:-18px;left:22px}.ws.pop .lvl em{font-style:normal;background:var(--c);color:#fff;font-weight:900;text-transform:uppercase;font-size:19px;padding:5px 18px;border-radius:10px 10px 10px 0}
.ws.pop .task{padding:6px 0 8px}.ws.pop .wn{background:var(--c);color:#fff;border-radius:50%;min-width:30px;height:30px;display:grid;place-items:center;font-weight:900;flex:none}.ws.pop .lines div{border-bottom:1.5px dashed #b9c4d6;height:30px}.ws.pop .lines{margin-left:44px}
.ws.pop .bot{display:grid;grid-template-columns:1.6fr 1fr;gap:18px;margin-top:30px}.ws.pop .desc,.ws.pop .score{border:3px solid #6d28d9;border-radius:18px;padding:22px 18px 12px;position:relative;background:#fff}
.ws.pop .desc h4,.ws.pop .score h4{position:absolute;top:-17px;left:16px;margin:0;background:#6d28d9;color:#fff;padding:4px 14px;border-radius:9px;text-transform:uppercase;font-size:17px;font-weight:900}
.ws.pop .desc .dr{display:flex;gap:10px;font-size:13.5px;margin:5px 0}.ws.pop .desc .dr span{flex:1}.ws.pop .desc .dr span:before{content:'• '}.ws.pop .desc .dr b{white-space:nowrap}
.ws.pop .score .wsc{display:flex;align-items:center;gap:10px;font-weight:900;font-size:26px}.ws.pop .score .wsc i{display:inline-block;width:80px;height:42px;border:3px solid #6d28d9;border-radius:12px}.ws.pop .score .lines{margin-left:0}.ws.pop .score .lines div{height:26px;border-bottom:1.5px dotted #9aa}
/* мята */
.ws.mint{--ink:#10302c;padding:0 0 60px}.ws.mint .hd{background:linear-gradient(135deg,#0f766e,#14b8a6);color:#fff;padding:30px 44px 34px;border-radius:0 0 40px 0}.ws.mint .sub{font-weight:800;letter-spacing:.12em;text-transform:uppercase;font-size:13px;opacity:.85}.ws.mint h1{font-size:40px;font-weight:900;margin:6px 0 0}.ws.mint .h2{opacity:.9}
.ws.mint .deco{position:absolute;right:30px;top:22px;font:italic 700 60px Georgia,serif;opacity:.25}.ws.mint .who{display:flex;gap:24px;padding:18px 44px 0}.ws.mint .who span{flex:1;display:flex;gap:8px}.ws.mint .who .fld{flex:1;min-width:50px}.ws.mint .var{padding:6px 44px 0;font-weight:800;color:#0f766e}
.ws.mint .lvl{margin:24px 44px 6px;font-weight:900;color:#0f766e;font-size:18px;border-bottom:2px solid #99f6e4;padding-bottom:4px}.ws.mint .lvl em{font-style:normal}.ws.mint .task{padding:8px 44px}.ws.mint .row2{padding:0 44px}.ws.mint .row2 .task{padding:8px 0}
.ws.mint .wn{background:#ccfbf1;color:#0f766e;border-radius:10px;min-width:32px;height:32px;display:grid;place-items:center;font-weight:900;flex:none}.ws.mint .lines{margin-left:46px}
.ws.mint .desc{margin:24px 44px 0;background:#f0fdfa;border-radius:18px;padding:14px 20px}.ws.mint .desc h4{margin:0 0 6px;color:#0f766e}.ws.mint .desc .dr{display:flex;gap:10px;margin:4px 0}.ws.mint .desc .dr span{flex:1}.ws.mint .tot{text-align:right;margin:14px 44px 0;font-weight:900;font-size:20px}.ws.mint .fbx{margin:14px 44px 0}
.ws .wbrand{position:absolute;bottom:12px;right:22px;font-size:10px;opacity:.45;font-family:Arial,sans-serif}.ws.sky .wbrand{bottom:50px}
`;
const POP_C=['#22b8cf','#ec4899','#f5b301','#7c3aed','#10b981'];
const BLOBS=`<svg class="wblob" style="left:-60px;top:-40px" width="260" height="220" viewBox="0 0 260 220"><path d="M30 20C120-30 230 30 200 110S60 220 20 150S-30 60 30 20Z" fill="#c4b5fd" opacity=".55"/></svg>
<svg class="wblob" style="right:-70px;top:320px" width="200" height="320" viewBox="0 0 200 320"><path d="M120 10C200 40 210 160 170 240S40 330 30 250S40 120 60 60S90 0 120 10Z" fill="#67e8f9" opacity=".45"/></svg>
<svg class="wblob" style="left:-80px;bottom:120px" width="220" height="260" viewBox="0 0 220 260"><path d="M60 20C150 0 210 90 180 170S50 270 20 190S10 30 60 20Z" fill="#f9a8d4" opacity=".45"/></svg>
<svg class="wblob" style="right:-50px;bottom:-50px" width="260" height="200" viewBox="0 0 260 200"><path d="M80 30C170 0 270 60 240 140S90 220 40 160S20 50 80 30Z" fill="#fde68a" opacity=".7"/></svg>
<svg class="wblob" style="right:26px;top:250px" width="60" height="60" viewBox="0 0 60 60"><path d="M30 6L54 50H6Z" fill="none" stroke="#ec4899" stroke-width="4" stroke-linejoin="round"/></svg>
<svg class="wblob" style="left:12px;top:470px" width="56" height="70" viewBox="0 0 56 70"><g stroke="#7c3aed" stroke-width="3" fill="none" stroke-linecap="round"><path d="M10 60V8M4 16L10 8L16 16M10 60H52M44 54L52 60L44 66"/><path d="M14 50C24 10 36 10 46 40"/></g></svg>
<svg class="wblob" style="right:22px;top:610px" width="50" height="60" viewBox="0 0 50 60"><text x="4" y="50" font-size="54" font-weight="900" fill="#f5b301" font-family="Georgia,serif">π</text></svg>`;
const DECO={
 sky:`<svg class="deco" viewBox="0 0 170 170"><circle cx="85" cy="85" r="78" fill="#1e3a8a"/><circle cx="85" cy="85" r="66" fill="none" stroke="#f6c445" stroke-width="3" stroke-dasharray="2 6"/><g fill="none" stroke="#f6c445" stroke-width="7" stroke-linecap="round"><path d="M85 120V70M85 70c-8-22-44-26-46 0c-2 18 22 20 24 6M85 70c8-22 44-26 46 0c2 18-22 20-24 6"/><path d="M60 128h50"/></g></svg>`,
 classic:`<svg class="deco" viewBox="0 0 110 130"><g stroke="#c8932e" stroke-width="2.4" fill="#e9b949" stroke-linecap="round"><path d="M30 128C40 80 60 50 92 20" fill="none"/>${[0,1,2,3,4,5].map(i=>`<ellipse cx="${84-i*8}" cy="${28+i*13}" rx="5" ry="10" transform="rotate(${40} ${84-i*8} ${28+i*13})"/><ellipse cx="${74-i*8}" cy="${22+i*13}" rx="5" ry="10" transform="rotate(${-20} ${74-i*8} ${22+i*13})"/>`).join('')}</g></svg>`,
 pop:'',mint:'<div class="deco">∑ π √</div>'};
const lines=n=>n?`<div class="lines">${'<div></div>'.repeat(n)}</div>`:'';
const txHTML=s=>esc(s).replace(/\n/g,'<br>');
function sheetHTML(S,{key=false}={}){
  const th=THEMES[S.theme]?S.theme:'sky';
  const total=S.sections.reduce((a,sec)=>a+sec.tasks.reduce((b,t)=>b+(+t.pts||0),0),0);
  let n=0;
  const taskH=(t,i)=>{n++;return `<div class="task" data-ti="${t.id}"><div class="tbody"><div class="wn">${S.numStyle==='dot'?n+'.':n}</div><div class="wtx">${txHTML(t.text)}</div>${figSVG(t.fig)}</div>${lines(+t.lines||0)}</div>`};
  const tasksH=tasks=>{let h='';for(let i=0;i<tasks.length;i++){const t=tasks[i];if(t.half&&tasks[i+1]&&tasks[i+1].half){h+=`<div class="row2">${taskH(t)}${taskH(tasks[i+1])}</div>`;i++}else h+=taskH(t)}return h};
  const lvlName=sec=>`${esc(sec.name||'')}${S.showPts&&sec.tasks.length?` • ${sec.tasks.reduce((a,t)=>a+(+t.pts||0),0)} ${plural(sec.tasks.reduce((a,t)=>a+(+t.pts||0),0),'балл','балла','баллов')}`:''}`;
  const head=S.fields||{};
  const who=[head.name&&`<span>Имя, фамилия: <i class="fld"></i></span>`,head.klass&&`<span>Класс: <i class="fld"></i></span>`,head.date&&`<span>Дата: <i class="fld"></i></span>`].filter(Boolean).join('');
  const descRows=S.sections.flatMap(sec=>sec.tasks.filter(t=>t.desc).map(t=>`<div class="dr"><span>${txHTML(t.desc)} —</span><b>${+t.pts||0} б.</b></div>`)).join('');
  const fb=S.feedback?`<div class="fbx"><b>Обратная связь:</b>${lines(2)}</div>`:'';
  let body='';
  if(th==='pop'){
    body=`${BLOBS}<div class="top"><div class="hd"><h1>${esc(S.kicker||'Рабочий лист')}</h1><div class="sub">${esc(S.title||'')}</div>${S.subtitle?`<div class="h2">${esc(S.subtitle)}</div>`:''}${S.variant?`<div class="h2">${esc(S.variant)}</div>`:''}</div>${who?`<div class="who">${who}</div>`:''}</div>
     ${S.sections.map((sec,i)=>sec.tasks.length?`<div class="lvlbox" style="--c:${POP_C[i%POP_C.length]}"><div class="lvl"><em>${lvlName(sec)}</em></div>${tasksH(sec.tasks)}</div>`:'').join('')}
     <div class="bot">${descRows?`<div class="desc"><h4>Дескрипторы:</h4>${descRows}</div>`:'<div></div>'}<div class="score"><h4>Баллы:</h4><div class="wsc"><i></i>/${total}</div>${S.feedback?`<h4 style="position:static;display:inline-block;margin-top:12px">Обратная связь:</h4>${lines(3)}`:''}</div></div>`;
  }else{
    const hd=th==='classic'?`<div class="hd">${DECO.classic}<div class="sub">${esc(S.kicker||'Рабочий лист')}${S.subject?' • '+esc(S.subject):''}</div><div class="rope"></div><h1>${esc(S.title||'')}</h1>${S.subtitle?`<div class="h2">${esc(S.subtitle)}</div>`:''}<div class="rope"></div>${S.variant?`<div class="var">${esc(S.variant)}</div>`:''}</div>`
      :`<div class="hd">${DECO[th]||''}<div class="sub">${esc(S.subject||S.kicker||'')}</div><h1>${esc(S.title||'')}</h1>${S.subtitle?`<div class="h2">${esc(S.subtitle)}</div>`:''}</div>${th==='sky'&&S.variant?`<div class="var"><b>${esc(S.variant)}</b><i></i></div>`:th==='mint'&&S.variant?`<div class="var">${esc(S.variant)}</div>`:''}`;
    const multi=S.sections.filter(s=>s.tasks.length).length>1||S.sections[0]&&S.sections[0].name;
    body=`${hd}${who?`<div class="who">${who}</div>`:''}
     ${S.sections.map(sec=>sec.tasks.length?`${multi&&sec.name?`<div class="lvl"><em>${lvlName(sec)}</em></div>`:''}${tasksH(sec.tasks)}`:'').join('')}
     ${descRows?`<div class="desc"><h4>Дескрипторы</h4>${descRows}</div>`:''}${fb}<div class="tot">${th==='sky'?`<b>Итого ____ / ${total}</b>`:`Итого ______ / ${total} ${plural(total,'балл','балла','баллов')}`}</div>${th==='sky'?'<div class="orn"></div>':''}`;
  }
  const keyH=key?`<div class="ws ${th} keyp" style="min-height:auto"><div class="key"><h3>Ответы — ${esc(S.title||'')} ${S.variant?'('+esc(S.variant)+')':''}</h3>${(()=>{let k=0;return S.sections.flatMap(sec=>sec.tasks.map(t=>{k++;return `<div><b>${k}.</b> ${t.ans?txHTML(t.ans):'—'}</div>`})).join('')})()}</div></div>`:'';
  return `<div class="ws ${th}">${body}<div class="wbrand">${esc(SCHOOL)} · qedmath</div></div>${keyH}`;
}

/* ---------- данные ---------- */
const blankSheet=()=>({id:uid(),title:'Новая тема',subtitle:'',kicker:'Рабочий лист',subject:'Алгебра / 9 класс',variant:'Вариант 1',theme:'sky',fields:{name:true,klass:true,date:true},feedback:false,showPts:true,answerKey:true,
  sections:[{id:uid(),name:'Уровень A',tasks:[]},{id:uid(),name:'Уровень B',tasks:[]},{id:uid(),name:'Уровень C',tasks:[]}],created:Date.now(),updated:Date.now()});
function sampleSheet(theme='sky'){
  const S=blankSheet();S.title='Вероятность события';S.subtitle='и её свойства';S.subject='Алгебра / 9 класс';S.theme=theme;
  const g=id=>{const t=genTask(tplById(id));return t};
  S.sections[0].tasks=[g('pdef'),g('pballs')];S.sections[1].tasks=[g('ptwo'),g('pdice')];S.sections[2].tasks=[{id:uid(),text:'Приведите пример двух несовместных событий и объясните, почему они несовместны.',lines:3,pts:1,desc:'Приводит пример несовместных событий',ans:'Например, при броске монеты: «выпал орёл» и «выпала решка».'}];
  return S;
}
const SH=()=>(App.data.sheets=App.data.sheets||[]);
const canUse=()=>App.isPremium&&App.isPremium();

/* ---------- стили в приложении ---------- */
const APP_CSS=`.aulist{max-height:300px;overflow:auto;border:1px solid #e2e8f0;border-radius:12px;padding:6px 10px;margin-top:4px}.aulist .ttl{font-weight:700;font-size:13px;margin:8px 0 4px;color:#475569}.aulist .chip small{opacity:.6;margin-left:3px}.wsed{display:grid;grid-template-columns:minmax(360px,1fr) minmax(0,1.15fr);gap:18px;align-items:start}
.wsprev{position:sticky;top:14px;background:#e9edf3;border-radius:18px;padding:14px;overflow:auto;max-height:calc(100vh - 40px)}.wsprev .scale{transform-origin:top left}
.wsprev .ws{box-shadow:0 10px 40px rgba(20,30,60,.18)}.wsprev .keyp{margin-top:18px}
.wtask{border:1px solid rgba(0,0,0,.08);border-radius:14px;padding:10px;margin:8px 0;background:#fff}.wtask textarea{width:100%;min-height:64px;font:14px/1.4 ui-monospace,Menlo,monospace}
.wtask .tb{display:flex;flex-wrap:wrap;gap:4px;margin-bottom:6px}.wtask .tb button{border:1px solid rgba(0,0,0,.1);background:#f7f8fa;border-radius:8px;padding:3px 7px;font-size:13px;cursor:pointer;min-width:30px}
.wtask .tb button:hover{background:#e6f6f3}.wtask .opts{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:6px;font-size:13px}.wtask .opts .inp{padding:5px 8px;font-size:13px;width:auto}
.wtask .warn{color:#c2410c;font-size:12.5px;margin-top:4px}.wsec{border:1px dashed rgba(0,0,0,.15);border-radius:16px;padding:10px;margin-top:12px}
.thsw{display:flex;gap:8px;flex-wrap:wrap}.thsw button{border:2px solid transparent;border-radius:12px;padding:4px;background:#fff;cursor:pointer;display:flex;align-items:center;gap:6px;font-size:13px}.thsw button.on{border-color:#0f766e}.thsw i{width:30px;height:30px;border-radius:8px;display:block}
.wslist{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px}.wsthumb{height:290px;overflow:hidden;border-radius:12px;background:#e9edf3;position:relative;cursor:pointer}.wsthumb .ws{transform:scale(.27);transform-origin:top left;position:absolute;left:4px;top:4px;pointer-events:none}
.tplgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.tplgrid button{text-align:left;border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:10px;background:#fff;cursor:pointer}.tplgrid button:hover{border-color:#0f766e;background:#f0fdfa}
@media(max-width:1000px){.wsed{grid-template-columns:1fr}.wsprev{position:static;max-height:none}}`;
function injectCSS(){if(document.getElementById('wsCss'))return;const st=document.createElement('style');st.id='wsCss';st.textContent=WS_CSS+APP_CSS;document.head.appendChild(st);
  if(!document.getElementById('wsFont')){const l=document.createElement('link');l.id='wsFont';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=PT+Serif:ital,wght@0,400;0,700;1,400;1,700&family=Rubik:wght@400;600;800;900&display=swap';document.head.appendChild(l)}}

/* ---------- навигация ---------- */
const I_SHEET='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/></svg>';
const ci=NAV_T.findIndex(x=>x[0]==='cards');NAV_T.splice(ci+1,0,['sheets','Рабочие листы',I_SHEET]);TITLES.sheets='Рабочие листы';

/* ---------- экран: список ---------- */
VIEWS.sheets=v=>{
  injectCSS();
  if(App.sheetEdit){const S=SH().find(x=>x.id===App.sheetEdit);if(S)return editor(v,S);App.sheetEdit=null}
  if(!canUse()){
    const demo=sampleSheet(App.wsDemo||'pop');
    v.innerHTML=`<div class="phead"><div><div class="eyebrow">Премиум</div><h1 class="ptitle">Рабочие листы</h1><div class="muted">Красивые листы с уровнями A/B/C, чертежами, формулами и дескрипторами — за пару минут</div></div></div>
     <div class="card glass lock-card"><div class="lock-ic">🔒</div><div class="grow"><b class="display xs">Тариф «Премиум»</b><p class="muted">Конструктор рабочих листов: 4 стиля оформления, генератор похожих заданий с ответами, готовые чертежи, проверка формул, печать и PDF. Ниже — пример листа.</p></div><button class="btn pri" onclick="openSubscription('premium')">⭐ Подключить Премиум</button></div>
     <div class="thsw" style="margin:14px 0">${Object.entries(THEMES).map(([k,t])=>`<button class="${k===(App.wsDemo||'pop')?'on':''}" data-th="${k}"><i style="background:${t.sw}"></i>${t.name}</button>`).join('')}</div>
     <div class="wsprev" style="position:static;max-height:none"><div class="scale">${sheetHTML(demo)}</div></div>`;
    $$('[data-th]',v).forEach(b=>b.onclick=()=>{App.wsDemo=b.dataset.th;VIEWS.sheets(v)});
    fitPrev(v);typeset(v);return;
  }
  const L=SH().slice().sort((a,b)=>(b.updated||0)-(a.updated||0));
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Премиум</div><h1 class="ptitle">Рабочие листы</h1><div class="muted">Уровни A/B/C, чертежи, формулы, дескрипторы и ответы</div></div><span class="grow"></span>
    <button class="btn" id="wsAuto">✨ Собрать автоматически</button><button class="btn pri" id="wsNew">＋ Новый лист</button></div>
   ${L.length?`<div class="wslist">${L.map(S=>`<div class="card glass" style="padding:10px"><div class="wsthumb" data-open="${S.id}">${sheetHTML(S)}</div><b style="display:block;margin-top:8px">${esc(S.title)}</b><div class="small muted">${esc(S.variant||'')} · ${THEMES[S.theme]?THEMES[S.theme].name:''}</div>
     <div class="row" style="margin-top:6px;gap:6px"><button class="btn sm" data-open="${S.id}">✎ Открыть</button><button class="btn sm" data-print="${S.id}">🖨</button><button class="btn sm" data-copy="${S.id}" title="Похожий вариант">🎲</button><button class="btn sm" data-del="${S.id}">🗑</button></div></div>`).join('')}</div>`
   :`<div class="card glass">${empty('Пока нет листов','Создайте первый лист: выберите стиль, добавьте задания вручную или из генератора — платформа сама посчитает баллы и составит дескрипторы.')}</div>`}`;
  $('#wsNew',v).onclick=()=>{const S=blankSheet();SH().push(S);App.save();App.sheetEdit=S.id;VIEWS.sheets(v)};
  $('#wsAuto',v).onclick=()=>autoModal(v);
  $$('[data-open]',v).forEach(b=>b.onclick=()=>{App.sheetEdit=b.dataset.open;VIEWS.sheets(v);window.scrollTo(0,0)});
  $$('[data-print]',v).forEach(b=>b.onclick=()=>printSheet(SH().find(x=>x.id===b.dataset.print)));
  $$('[data-copy]',v).forEach(b=>b.onclick=()=>{const S=similar(SH().find(x=>x.id===b.dataset.copy));SH().push(S);App.save();toast('Создан похожий вариант: '+S.variant);VIEWS.sheets(v)});
  $$('[data-del]',v).forEach(b=>b.onclick=()=>{if(!confirm('Удалить лист?'))return;App.data.sheets=SH().filter(x=>x.id!==b.dataset.del);App.save();VIEWS.sheets(v)});
  typeset(v);
};
function similar(S0){
  const S=JSON.parse(JSON.stringify(S0));S.id=uid();S.created=S.updated=Date.now();
  const m=(S.variant||'').match(/(\d+)\s*$/);S.variant=m?S.variant.replace(/(\d+)\s*$/,String(+m[1]+1)):(S.variant||'Вариант')+' 2';
  S.sections.forEach(sec=>sec.tasks=sec.tasks.map(t=>{if(t.tpl&&tplById(t.tpl)){const r=tplById(t.tpl).gen();return Object.assign({},t,{id:uid(),text:r.text,ans:r.ans||'',fig:r.fig||t.fig})}return Object.assign({},t,{id:uid()})}));
  return S;
}
function autoModal(v){
  const m=modal(`<div class="mh"><h3>✨ Собрать лист автоматически</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="grid2"><div><label class="lb">Тема листа — напишите, что нужно</label><input class="inp" id="auT" placeholder="Например: Сложение дробей, Квадратные уравнения, Площадь" autocomplete="off"></div>
    <div><label class="lb">Класс</label><select class="inp" id="auK"><option value="">Любой</option>${[5,6,7,8,9,10,11].map(k=>`<option value="${k}">${k} класс</option>`).join('')}</select></div></div>
   <div class="small muted" id="auHint" style="margin-top:6px">По теме и классу я сам отмечу подходящие виды заданий. Можно добавить или убрать вручную.</div>
   <label class="lb">Виды заданий <span id="auCnt" class="muted"></span></label><div id="auList" class="aulist"></div>
   <div class="grid3" style="margin-top:10px"><div><label class="lb">Уровень A</label><input class="inp" type="number" id="auA" value="3" min="0" max="8"></div><div><label class="lb">Уровень B</label><input class="inp" type="number" id="auB" value="2" min="0" max="8"></div><div><label class="lb">Уровень C</label><input class="inp" type="number" id="auC" value="1" min="0" max="8"></div></div>
   <label class="lb">Стиль</label><div class="thsw" id="auTh">${Object.entries(THEMES).map(([k,t],i)=>`<button class="${i===0?'on':''}" data-th="${k}"><i style="background:${t.sw}"></i>${t.name}</button>`).join('')}</div>
   <label class="lb">Сколько вариантов</label><input class="inp" type="number" id="auV" value="1" min="1" max="6" style="max-width:120px">
  </div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="auGo">Собрать</button></div>`);
  let th='sky';const sel=new Set();let manual=false;
  const grade=()=>+$('#auK',m).value||0;
  const fits=t=>!grade()||(t.gr[0]<=grade()&&grade()<=t.gr[1]);
  function paint(){const list=TPL.filter(fits);const tops=[...new Set(list.map(t=>t.topic))];
    [...sel].forEach(id=>{const t=tplById(id);if(!t||!fits(t))sel.delete(id)});
    $('#auList',m).innerHTML=tops.length?tops.map(tp=>`<div class="ttl">${esc(tp)}</div><div class="chips">${list.filter(t=>t.topic===tp).map(t=>`<button class="chip ${sel.has(t.id)?'on':''}" data-id="${t.id}" title="${esc(t.gr[0]===t.gr[1]?t.gr[0]+' класс':t.gr[0]+'–'+t.gr[1]+' класс')}">${esc(t.name)} <small>${t.lv}</small></button>`).join('')}</div>`).join(''):'<div class="muted">Для этого класса пока нет готовых заданий.</div>';
    $('#auCnt',m).textContent=sel.size?`· выбрано: ${sel.size}`:'';
    $$('#auList [data-id]',m).forEach(b=>b.onclick=()=>{manual=true;const id=b.dataset.id;sel.has(id)?sel.delete(id):sel.add(id);paint()});
    const q=$('#auT',m).value.trim();const h=$('#auHint',m);
    if(q&&!sel.size)h.innerHTML='⚠️ Для темы «'+esc(q)+'»'+(grade()?' в '+grade()+' классе':'')+' готовых заданий не нашлось. Отметьте виды заданий ниже вручную или создайте пустой лист и впишите свои задания.';
    else if(sel.size)h.textContent='✓ Отмечены задания по теме. Можно добавить или убрать вручную.';
    else h.textContent='По теме и классу я сам отмечу подходящие виды заданий. Можно добавить или убрать вручную.'}
  const auto=()=>{if(manual)return;sel.clear();matchTopic($('#auT',m).value).forEach(id=>{const t=tplById(id);if(t&&fits(t))sel.add(id)});paint()};
  $('#auT',m).oninput=()=>{manual=false;auto()};
  $('#auK',m).onchange=()=>{manual=false;auto()};
  $$('#auTh [data-th]',m).forEach(b=>b.onclick=()=>{th=b.dataset.th;$$('#auTh button',m).forEach(x=>x.classList.toggle('on',x===b))});
  paint();setTimeout(()=>$('#auT',m).focus(),50);
  $('#auGo',m).onclick=()=>{
    if(!sel.size){toast('Выберите хотя бы один вид заданий — по теме или вручную');return}
    const pool=TPL.filter(t=>sel.has(t.id));
    const want={A:+$('#auA',m).value||0,B:+$('#auB',m).value||0,C:+$('#auC',m).value||0};
    const used={};
    const take=(lv,k)=>{let p=pool.filter(t=>t.lv===lv);if(lv==='C')p=pool.filter(t=>t.lv==='C'||t.lv==='B');if(!p.length)p=pool;
      const sh=p.slice().sort((a,b)=>(used[a.id]||0)-(used[b.id]||0)||Math.random()-.5);const out=[];
      for(let i=0;i<k;i++){const t=sh[i%sh.length];used[t.id]=(used[t.id]||0)+1;out.push(genTask(t))}
      if(lv==='C')out.forEach(t=>{t.pts=(+t.pts||1)+1});return out};
    const S=blankSheet();const q=$('#auT',m).value.trim();S.title=q?q.charAt(0).toUpperCase()+q.slice(1):'Самостоятельная работа';S.theme=th;
    if(grade())S.subject='Математика / '+grade()+' класс';
    S.sections[0].tasks=take('A',want.A);S.sections[1].tasks=take('B',want.B);S.sections[2].tasks=take('C',want.C);
    SH().push(S);let last=S;for(let i=1;i<(+$('#auV',m).value||1);i++){last=similar(last);SH().push(last)}
    App.save();m.close();App.sheetEdit=S.id;VIEWS.sheets(v);toast('Лист собран — проверьте и распечатайте');
  };
}

/* ---------- редактор ---------- */
const TEXB=[['a/b','\\frac{a}{b}'],['√','\\sqrt{x}'],['ⁿ√','\\sqrt[3]{x}'],['x²','x^{2}'],['xₙ','x_{n}'],['·','\\cdot '],['≤','\\le '],['≥','\\ge '],['≠','\\ne '],['±','\\pm '],['∞','\\infty'],['π','\\pi'],['°','^\\circ'],['∠','\\angle '],['△','\\triangle '],['∈','\\in '],['∪','\\cup '],['{ система','\\begin{cases} x+y=5 \\\\ xy=6 \\end{cases}'],['sin','\\sin x'],['log','\\log_{a} b'],['|x|','\\left|x\\right|']];
function insertTex(ta,snip){const s=ta.selectionStart,e=ta.selectionEnd,val=ta.value;const before=val.slice(0,s);const inMath=(before.replace(/\\\$/g,'').split('$').length-1)%2===1;const ins=inMath?snip:'$'+snip+'$';ta.value=before+ins+val.slice(e);const pos=s+ins.length-(inMath?0:1);ta.focus();ta.setSelectionRange(pos,pos);ta.dispatchEvent(new Event('input'))}
function editor(v,S){
  injectCSS();
  const save=()=>{S.updated=Date.now();App.save()};
  v.innerHTML=`<div class="phead"><div><button class="btn sm" id="wsBack">← Все листы</button></div><span class="grow"></span><button class="btn" id="wsSim">🎲 Похожий вариант</button><button class="btn" id="wsAll">🔄 Новые числа</button><button class="btn pri" id="wsPrint">🖨 Печать / PDF</button></div>
   <div class="wsed"><div>
    <div class="card glass"><div class="grid2"><div><label class="lb">Тема (крупный заголовок)</label><input class="inp" data-f="title" value="${esc(S.title)}"></div><div><label class="lb">Подзаголовок</label><input class="inp" data-f="subtitle" value="${esc(S.subtitle||'')}" placeholder="Например: Область допустимых значений"></div>
      <div><label class="lb">Предмет / класс</label><input class="inp" data-f="subject" value="${esc(S.subject||'')}"></div><div><label class="lb">Вариант</label><input class="inp" data-f="variant" value="${esc(S.variant||'')}"></div>
      <div><label class="lb">Надпись сверху</label><input class="inp" data-f="kicker" value="${esc(S.kicker||'')}"></div></div>
     <label class="lb">Стиль оформления</label><div class="thsw" id="wsTh">${Object.entries(THEMES).map(([k,t])=>`<button class="${k===S.theme?'on':''}" data-th="${k}"><i style="background:${t.sw}"></i>${t.name}</button>`).join('')}</div>
     <div class="chips" style="margin-top:10px">${[['name','Имя'],['klass','Класс'],['date','Дата']].map(([k,t])=>`<label class="chk"><input type="checkbox" data-fl="${k}" ${S.fields[k]?'checked':''}><span>${t}</span></label>`).join('')}
      <label class="chk"><input type="checkbox" data-b="showPts" ${S.showPts?'checked':''}><span>Баллы у уровней</span></label><label class="chk"><input type="checkbox" data-b="feedback" ${S.feedback?'checked':''}><span>Обратная связь</span></label><label class="chk"><input type="checkbox" data-b="answerKey" ${S.answerKey?'checked':''}><span>Лист с ответами</span></label></div></div>
    <div id="wsSecs"></div>
    <button class="btn sm" id="wsAddSec" style="margin-top:10px">＋ Раздел / уровень</button>
    <p class="small muted" style="margin-top:12px">Формулы пишутся между знаками $…$, например <code>$x^{2}-5x+6=0$</code>. Кнопки над полем вставляют формулу сами. Ошибки в формулах подсвечиваются.</p>
   </div><div class="wsprev" id="wsPrev"><div class="scale"></div></div></div>`;
  const prev=$('#wsPrev .scale',v);let tm;
  const paintPrev=()=>{clearTimeout(tm);tm=setTimeout(async()=>{prev.innerHTML=sheetHTML(S,{key:S.answerKey});fitPrev(v);
    if(window.MathJax&&MathJax.typesetPromise){try{await MathJax.typesetPromise([prev])}catch(e){}}
    // ошибки MathJax → под заданием
    $$('.task',prev).forEach(el=>{const id=el.dataset.ti;const w=$(`[data-warn="${id}"]`,v);if(!w)return;const errs=$$('mjx-merror,[data-mjx-error]',el).map(x=>x.getAttribute('data-mjx-error')||x.textContent);const t=findTask(id);const own=t?texIssues(t.text):[];
      const all=[...own,...errs.map(x=>'MathJax: '+x)];w.innerHTML=all.length?'⚠️ '+all.map(esc).join('; ')+` <button class="btn sm" data-fix="${id}">Исправить</button>`:'';const fx=$('[data-fix]',w);if(fx)fx.onclick=()=>{t.text=texFix(t.text);save();paintSecs();paintPrev()}})},250)};
  const findTask=id=>{for(const s of S.sections){const t=s.tasks.find(x=>x.id===id);if(t)return t}return null};
  const figOpts=f=>Object.entries(FIG).map(([k,x])=>`<option value="${k}" ${(f&&f.t||'none')===k?'selected':''}>${x.name}</option>`).join('');
  const paintSecs=()=>{
    $('#wsSecs',v).innerHTML=S.sections.map((sec,si)=>`<div class="wsec" data-sec="${si}"><div class="row" style="gap:6px"><input class="inp" data-sn="${si}" value="${esc(sec.name||'')}" placeholder="Название раздела (можно пусто)" style="font-weight:700"><button class="btn sm" data-sd="${si}" title="Удалить раздел">✕</button></div>
      ${sec.tasks.map((t,ti)=>`<div class="wtask"><div class="tb">${TEXB.map(([l,s],k)=>`<button data-tx="${k}" data-ta="${t.id}" title="${esc(s)}">${l}</button>`).join('')}</div>
        <textarea class="inp" data-tt="${t.id}" placeholder="Условие задания">${esc(t.text)}</textarea><div class="warn" data-warn="${t.id}"></div>
        <div class="opts"><span>Строк:</span><select class="inp" data-tl="${t.id}">${[0,1,2,3,4,5,6,8].map(x=>`<option ${+t.lines===x?'selected':''}>${x}</option>`).join('')}</select>
         <span>Баллы:</span><input class="inp" type="number" min="0" max="20" data-tp="${t.id}" value="${+t.pts||0}" style="width:60px">
         <label class="chk"><input type="checkbox" data-th2="${t.id}" ${t.half?'checked':''}><span>½ ширины</span></label>
         <select class="inp" data-tf="${t.id}">${figOpts(t.fig)}</select></div>
        <div class="opts"><input class="inp" data-tdsc="${t.id}" value="${esc(t.desc||'')}" placeholder="Дескриптор (за что баллы)" style="flex:1;min-width:160px"><input class="inp" data-tans="${t.id}" value="${esc(t.ans||'')}" placeholder="Ответ" style="width:150px"></div>
        <div class="opts">${t.tpl?`<button class="btn sm" data-re="${t.id}">🎲 Похожее</button>`:''}<button class="btn sm" data-up="${si}:${ti}">↑</button><button class="btn sm" data-dn="${si}:${ti}">↓</button><button class="btn sm" data-dup="${si}:${ti}">⧉</button><button class="btn sm" data-rm="${si}:${ti}">🗑</button></div></div>`).join('')}
      <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-add="${si}">＋ Своё задание</button><button class="btn sm pri" data-gen="${si}">✨ Из генератора</button></div></div>`).join('');
    const T=findTask;
    $$('[data-sn]',v).forEach(i=>i.oninput=()=>{S.sections[+i.dataset.sn].name=i.value;save();paintPrev()});
    $$('[data-sd]',v).forEach(b=>b.onclick=()=>{if(S.sections[+b.dataset.sd].tasks.length&&!confirm('Удалить раздел вместе с заданиями?'))return;S.sections.splice(+b.dataset.sd,1);save();paintSecs();paintPrev()});
    $$('[data-tt]',v).forEach(i=>i.oninput=()=>{T(i.dataset.tt).text=i.value;save();paintPrev()});
    $$('[data-tx]',v).forEach(b=>b.onclick=()=>insertTex($(`[data-tt="${b.dataset.ta}"]`,v),TEXB[+b.dataset.wtx][1]));
    $$('[data-tl]',v).forEach(i=>i.onchange=()=>{T(i.dataset.tl).lines=+i.value;save();paintPrev()});
    $$('[data-tp]',v).forEach(i=>i.oninput=()=>{T(i.dataset.tp).pts=+i.value||0;save();paintPrev()});
    $$('[data-th2]',v).forEach(i=>i.onchange=()=>{T(i.dataset.th2).half=i.checked;save();paintPrev()});
    $$('[data-tf]',v).forEach(i=>i.onchange=()=>{const t=T(i.dataset.tf);t.fig=i.value==='none'?null:Object.assign({},t.fig&&t.fig.t===i.value?t.fig:{},{t:i.value});save();paintPrev()});
    $$('[data-tdsc]',v).forEach(i=>i.oninput=()=>{T(i.dataset.tdsc).desc=i.value;save();paintPrev()});
    $$('[data-tans]',v).forEach(i=>i.oninput=()=>{T(i.dataset.tans).ans=i.value;save();paintPrev()});
    $$('[data-re]',v).forEach(b=>b.onclick=()=>{const t=T(b.dataset.re);const r=tplById(t.tpl).gen();Object.assign(t,{text:r.text,ans:r.ans||'',fig:r.fig||t.fig});save();paintSecs();paintPrev()});
    const mv=(k,d)=>{const [si,ti]=k.split(':').map(Number);const a=S.sections[si].tasks;const j=ti+d;if(j<0||j>=a.length)return;[a[ti],a[j]]=[a[j],a[ti]];save();paintSecs();paintPrev()};
    $$('[data-up]',v).forEach(b=>b.onclick=()=>mv(b.dataset.up,-1));$$('[data-dn]',v).forEach(b=>b.onclick=()=>mv(b.dataset.dn,1));
    $$('[data-dup]',v).forEach(b=>b.onclick=()=>{const [si,ti]=b.dataset.dup.split(':').map(Number);const a=S.sections[si].tasks;const c=Object.assign({},JSON.parse(JSON.stringify(a[ti])),{id:uid()});if(c.tpl&&tplById(c.tpl)){const r=tplById(c.tpl).gen();Object.assign(c,{text:r.text,ans:r.ans||'',fig:r.fig||c.fig})}a.splice(ti+1,0,c);save();paintSecs();paintPrev()});
    $$('[data-rm]',v).forEach(b=>b.onclick=()=>{const [si,ti]=b.dataset.rm.split(':').map(Number);S.sections[si].tasks.splice(ti,1);save();paintSecs();paintPrev()});
    $$('[data-add]',v).forEach(b=>b.onclick=()=>{S.sections[+b.dataset.add].tasks.push({id:uid(),text:'',lines:3,pts:1,desc:'',ans:'',half:false,fig:null});save();paintSecs();paintPrev();const ta=$$('[data-tt]',$(`[data-sec="${b.dataset.add}"]`,v)).pop();if(ta)ta.focus()});
    $$('[data-gen]',v).forEach(b=>b.onclick=()=>pickTpl(t=>{S.sections[+b.dataset.gen].tasks.push(genTask(t));save();paintSecs();paintPrev()}));
  };
  $$('[data-f]',v).forEach(i=>i.oninput=()=>{S[i.dataset.f]=i.value;save();paintPrev()});
  $$('[data-fl]',v).forEach(i=>i.onchange=()=>{S.fields[i.dataset.fl]=i.checked;save();paintPrev()});
  $$('[data-b]',v).forEach(i=>i.onchange=()=>{S[i.dataset.b]=i.checked;save();paintPrev()});
  $$('#wsTh [data-th]',v).forEach(b=>b.onclick=()=>{S.theme=b.dataset.th;$$('#wsTh button',v).forEach(x=>x.classList.toggle('on',x===b));save();paintPrev()});
  $('#wsAddSec',v).onclick=()=>{S.sections.push({id:uid(),name:'Уровень '+'ABCDEFG'[S.sections.length]||'',tasks:[]});save();paintSecs();paintPrev()};
  $('#wsBack',v).onclick=()=>{App.sheetEdit=null;VIEWS.sheets(v)};
  $('#wsPrint',v).onclick=()=>printSheet(S);
  $('#wsSim',v).onclick=()=>{const N=similar(S);SH().push(N);App.save();App.sheetEdit=N.id;VIEWS.sheets(v);toast('Создан '+N.variant+' — числа новые, ответы пересчитаны')};
  $('#wsAll',v).onclick=()=>{let k=0;S.sections.forEach(sec=>sec.tasks.forEach(t=>{if(t.tpl&&tplById(t.tpl)){const r=tplById(t.tpl).gen();Object.assign(t,{text:r.text,ans:r.ans||'',fig:r.fig||t.fig});k++}}));save();paintSecs();paintPrev();toast(k?'Числа обновлены в '+k+' заданиях':'Новые числа есть только у заданий из генератора')};
  window.addEventListener('resize',()=>fitPrev(v),{once:true});
  paintSecs();paintPrev();
}
function fitPrev(v){const p=$('.wsprev',v);if(!p)return;const sc=$('.scale',p);const w=p.clientWidth-28;sc.style.zoom=Math.min(1,w/794)}
function pickTpl(onPick){
  const m=modal(`<div class="mh"><h3>✨ Генератор заданий</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p class="small muted">Каждое задание создаётся с новыми числами и правильным ответом. Кнопка «🎲 Похожее» у задания меняет числа.</p>
   ${TOPICS_W.map(tp=>`<div class="ttl" style="margin-top:10px">${esc(tp)}</div><div class="tplgrid">${TPL.filter(t=>t.topic===tp).map(t=>{const ex=t.gen();return `<button data-tp="${t.id}"><b>${esc(t.name)}</b> <span class="pill">${t.lv}</span><div class="small muted" style="margin-top:4px">${txHTML(ex.text)}</div></button>`}).join('')}</div>`).join('')}
  </div>`,{wide:true});
  $$('[data-tp]',m).forEach(b=>b.onclick=()=>{onPick(tplById(b.dataset.tp));b.style.borderColor='#0f766e';toast('Задание добавлено')});
  typeset(m);
}
function printSheet(S){
  if(!S)return;const w=window.open('','_blank');if(!w){toast('Разрешите всплывающие окна для печати');return}
  w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${esc(S.title)} — ${esc(S.variant||'')}</title>
   <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@500;600;700;800;900&family=PT+Serif:ital,wght@0,400;0,700;1,400;1,700&family=Rubik:wght@400;600;800;900&display=swap">
   <script>window.MathJax={tex:{inlineMath:[['$','$']]},startup:{pageReady:()=>MathJax.startup.defaultPageReady().then(()=>document.fonts.ready).then(()=>setTimeout(()=>print(),400))}}<\/script>
   <script src="${baseURL().replace(/[^/]*$/,'')}vendor/mathjax/tex-chtml.js"><\/script>
   <style>@page{size:A4;margin:0}html,body{margin:0;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}${WS_CSS}.ws{margin:0}.keyp{page-break-before:always;break-before:page}</style></head>
   <body>${sheetHTML(S,{key:S.answerKey})}</body></html>`);
  w.document.close();
}
window.QED_sheetHTML=sheetHTML;window.QED_WS_CSS=WS_CSS;
window.QED_TPL=TPL;window.QED_matchTopic=matchTopic;window.QED_texIssues=texIssues;
if(/sheets/.test(location.hash))setTimeout(route,0);
})();
