/* =====================================================================
   QED Math Space — два языка: русский и қазақша.
   Интерфейс пишется по-русски, а этот модуль на лету переводит текст на
   экране по словарю i18n-kz.js (точные фразы + шаблоны с числами).
   Язык хранится в localStorage «qed:lang». Смена языка перезагружает страницу.
   ===================================================================== */
(function(){
'use strict';
const KEY='qed:lang';
const saved=localStorage.getItem(KEY);
const lang=saved==='kz'?'kz':'ru';
window.QED_LANG=lang;
document.documentElement.lang=lang==='kz'?'kk':'ru';
window.setLang=function(l){localStorage.setItem(KEY,l==='kz'?'kz':'ru');location.reload()};
const inFrame=window.top!==window;

/* ---------- выбор языка при первом входе + кнопка в меню ---------- */
function chooser(){
  if(inFrame||saved||document.getElementById('langPick'))return;
  const d=document.createElement('div');d.id='langPick';
  d.innerHTML=`<div class="lp-card"><div class="lp-ttl">Тілді таңдаңыз · Выберите язык</div>
    <button data-l="kz"><b>Қазақша</b><span>Қазақ тілінде жалғастыру</span></button>
    <button data-l="ru"><b>Русский</b><span>Продолжить на русском</span></button></div>`;
  d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const l=b.dataset.l;if(l==='ru'){localStorage.setItem(KEY,'ru');d.remove()}else setLang('kz')});
  document.body.appendChild(d);
}
function langButton(){
  if(inFrame)return;
  const host=document.querySelector('.sb-small');
  if(host&&!host.querySelector('.lang-sw')){
    const b=document.createElement('button');b.className='nv lang-sw';b.type='button';
    b.innerHTML=`<span style="width:20px;text-align:center">🌐</span><span>${lang==='kz'?'Русский тілі':'Қазақ тілі'}</span>`;
    b.onclick=()=>setLang(lang==='kz'?'ru':'kz');host.insertBefore(b,host.firstChild);
  }
  // для гостей (без бокового меню) — маленький переключатель в углу
  let f=document.getElementById('langFloat');
  if(!host){if(!f){f=document.createElement('button');f.id='langFloat';f.type='button';f.textContent=lang==='kz'?'РУС':'ҚАЗ';f.title=lang==='kz'?'Русский язык':'Қазақ тілі';f.onclick=()=>setLang(lang==='kz'?'ru':'kz');document.body.appendChild(f)}}
  else if(f)f.remove();
}
const css=document.createElement('style');
css.textContent=`#langPick{position:fixed;inset:0;z-index:99999;background:rgba(20,35,43,.35);backdrop-filter:blur(8px);display:grid;place-items:center;padding:20px}
#langPick .lp-card{background:rgba(255,255,255,.92);border-radius:26px;padding:26px;width:min(380px,100%);box-shadow:0 30px 80px rgba(16,60,66,.25);display:grid;gap:12px}
#langPick .lp-ttl{font-family:Oswald,sans-serif;text-transform:uppercase;font-size:1.25rem;text-align:center;margin-bottom:4px}
#langPick button{border:1px solid rgba(20,35,43,.1);background:#fff;border-radius:18px;padding:14px 18px;text-align:left;cursor:pointer;display:grid;gap:2px;font:inherit}
#langPick button b{font-size:1.1rem}#langPick button span{color:#5f7680;font-size:.85rem}
#langPick button:hover{border-color:#0f9488;box-shadow:0 0 0 3px rgba(15,148,136,.15)}
#langFloat{position:fixed;right:14px;bottom:14px;z-index:9000;border:1px solid rgba(20,35,43,.12);background:rgba(255,255,255,.85);backdrop-filter:blur(10px);border-radius:999px;padding:8px 14px;font:700 13px Manrope,sans-serif;letter-spacing:.06em;cursor:pointer;box-shadow:0 6px 20px rgba(16,60,66,.12)}`;
document.head.appendChild(css);

if(lang!=='kz'){
  const boot=()=>{chooser();langButton();new MutationObserver(()=>langButton()).observe(document.body,{childList:true,subtree:true})};
  document.readyState==='loading'?document.addEventListener('DOMContentLoaded',boot):boot();
  return;
}

/* ---------- словарь ---------- */
const D=window.QED_KZ||{};
const norm=s=>s.replace(/\s+/g,' ').trim();
const exact=new Map();const pats=[];
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
for(const k in D){
  if(k.includes('{}')){
    const parts=k.split('{}');const lit=parts.join('');const letters=(lit.match(/[А-Яа-яЁё]/g)||[]).length;
    pats.push({re:new RegExp('^'+parts.map(esc).join('(.*?)')+'$'),v:D[k],weak:letters<4,len:lit.length});
  }else exact.set(k,D[k]);
}
pats.sort((a,b)=>b.len-a.len);
const NUMISH=/^[\d\s.,:%₸+\-−–/()]*$/;
function fill(v,args){let i=0;return v.replace(/\{(\d*)\}/g,(m,n)=>{const a=n===''?args[i++]:args[+n];return a==null?'':a})}
// отдельные слова: месяцы, дни недели, единицы — когда текст состоит только из них и чисел
const W={января:'қаңтар',февраля:'ақпан',марта:'наурыз',апреля:'сәуір',мая:'мамыр',июня:'маусым',июля:'шілде',августа:'тамыз',сентября:'қыркүйек',октября:'қазан',ноября:'қараша',декабря:'желтоқсан',
 январь:'қаңтар',февраль:'ақпан',март:'наурыз',апрель:'сәуір',май:'мамыр',июнь:'маусым',июль:'шілде',август:'тамыз',сентябрь:'қыркүйек',октябрь:'қазан',ноябрь:'қараша',декабрь:'желтоқсан',
 понедельник:'дүйсенбі',вторник:'сейсенбі',среда:'сәрсенбі',четверг:'бейсенбі',пятница:'жұма',суббота:'сенбі',воскресенье:'жексенбі',
 ПН:'ДС',ВТ:'СС',СР:'СР',ЧТ:'БС',ПТ:'ЖМ',СБ:'СБ',ВС:'ЖС',Пн:'Дс',Вт:'Сс',Ср:'Ср',Чт:'Бс',Пт:'Жм',Сб:'Сб',Вс:'Жс',
 урок:'сабақ',урока:'сабақ',уроков:'сабақ',занятие:'сабақ',занятия:'сабақ',занятий:'сабақ',ученик:'оқушы',ученика:'оқушы',учеников:'оқушы',
 задание:'тапсырма',задания:'тапсырма',заданий:'тапсырма',вариант:'нұсқа',варианта:'нұсқа',вариантов:'нұсқа',карточка:'карточка',карточки:'карточка',карточек:'карточка',
 мин:'мин',ч:'сағ',сек:'сек',дн:'күн',день:'күн',дня:'күн',дней:'күн',неделя:'апта',недели:'апта',недель:'апта',месяц:'ай',месяца:'ай',месяцев:'ай',год:'жыл',г:'ж',
 сегодня:'бүгін',завтра:'ертең',вчера:'кеше',Сегодня:'Бүгін',Завтра:'Ертең',Вчера:'Кеше',в:'',из:'/',балл:'балл',балла:'балл',баллов:'балл',раз:'рет',
 платёж:'төлем',платежа:'төлем',платежей:'төлем',работа:'жұмыс',работы:'жұмыс',работ:'жұмыс',тест:'тест',теста:'тест',тестов:'тест',пропуск:'келмеді',пропуска:'келмеді',пропусков:'келмеді',класс:'сынып',выбор:'таңдау',короткий:'қысқа',ответ:'жауап',прошли:'өтті',развёрнутое:'толық',решение:'шешім',файл:'файл',файла:'файл',файлов:'файл'};
function words(t){
  const ws=t.match(/[А-Яа-яЁё]+/g);if(!ws)return null;
  if(!ws.every(w=>w in W))return null;
  return t.replace(/[А-Яа-яЁё]+/g,w=>W[w]).replace(/\s{2,}/g,' ').trim();
}
function tr1(t){
  let r=exact.get(t);if(r!=null)return r;
  for(const p of pats){const m=t.match(p.re);if(!m)continue;const args=m.slice(1);
    if(p.weak&&!args.every(a=>NUMISH.test(a)||(/[А-Яа-яЁё]/.test(a)&&tr1(norm(a))!=null)))continue;
    return fill(p.v,args.map(a=>{const x=/[А-Яа-яЁё]/.test(a)?tr1(norm(a)):null;return x==null?a:x}));}
  const w=words(t);if(w!=null)return w;
  let m=t.match(/^(\d+) класс(?:а|ов)?$/);if(m)return m[1]+'-сынып';
  if(t.includes(' · ')){const ps=t.split(' · ');let ok=false;const out=ps.map(x=>{const y=tr1(x.trim());if(y!=null){ok=true;return y}return x});
    if(ok)return out.join(' · ');}
  return null;
}
function tr(s){
  if(!s||!/[А-Яа-яЁё]/.test(s))return null;
  const t=norm(s);if(!t)return null;
  let r=tr1(t);
  if(r==null&&t.includes('\n'))return null;
  if(r==null){ // строки с несколькими предложениями через перевод строки
    return null}
  if(r===t)return null;
  const a=s.match(/^\s*/)[0],b=s.match(/\s*$/)[0];
  return (a?' ':'')+r+(b?' ':'');
}
window.t=s=>{const r=tr1(norm(String(s)));return r==null?s:r};
const trMulti=s=>String(s).split('\n').map(l=>{const r=tr(l);return r==null?l:r.trim()}).join('\n');

/* ---------- перевод DOM ---------- */
const SKIP=new Set(['SCRIPT','STYLE','TEXTAREA','CODE','PRE','NOSCRIPT']);
const ATTRS=['placeholder','title','aria-label','alt'];
const mine=new WeakSet();
function skipEl(el){for(let e=el;e&&e.nodeType===1;e=e.parentElement){if(SKIP.has(e.tagName)||e.isContentEditable||e.hasAttribute('data-noi18n')||e.tagName==='MJX-CONTAINER'||e.classList.contains('MathJax'))return true}return false}
function doText(n){if(mine.has(n))return;const p=n.parentElement;if(!p||skipEl(p))return;const r=tr(n.nodeValue);if(r!=null){mine.add(n);n.nodeValue=r}}
function doAttrs(el){for(const a of ATTRS){const v=el.getAttribute&&el.getAttribute(a);if(v&&/[А-Яа-яЁё]/.test(v)){const r=tr(v);if(r!=null)el.setAttribute(a,r.trim())}}
  if(el.tagName==='INPUT'&&(el.type==='button'||el.type==='submit')&&/[А-Яа-яЁё]/.test(el.value)){const r=tr(el.value);if(r!=null)el.value=r.trim()}}
function walk(root){
  if(root.nodeType===3){doText(root);return}
  if(root.nodeType!==1)return;
  if(root.tagName==='TEXTAREA'||root.tagName==='INPUT')doAttrs(root);
  if(skipEl(root))return;
  doAttrs(root);
  const it=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT,{acceptNode:n=>{if(n.nodeType===1&&n.tagName==='TEXTAREA')doAttrs(n);return n.nodeType===1&&(SKIP.has(n.tagName)||n.hasAttribute('data-noi18n')||n.tagName==='MJX-CONTAINER')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT}});
  let n;while((n=it.nextNode())){if(n.nodeType===3)doText(n);else doAttrs(n)}
}
const mo=new MutationObserver(recs=>{
  for(const r of recs){
    if(r.type==='childList')r.addedNodes.forEach(walk);
    else if(r.type==='characterData'){if(mine.has(r.target)){mine.delete(r.target);continue}doText(r.target)}
    else if(r.type==='attributes')doAttrs(r.target);
  }
  langButton();
});

/* ---------- окна браузера, даты ---------- */
const _c=window.confirm,_a=window.alert,_p=window.prompt;
window.confirm=m=>_c.call(window,trMulti(m));
window.alert=m=>_a.call(window,trMulti(m));
window.prompt=(m,d)=>_p.call(window,trMulti(m),d);
const fixLoc=l=>(!l||/^ru/i.test(String(l)))?'kk-KZ':l;
['toLocaleDateString','toLocaleString','toLocaleTimeString'].forEach(f=>{const o=Date.prototype[f];Date.prototype[f]=function(l,opt){return o.call(this,fixLoc(l),opt)}});
const KZM=['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'];
function patchArrays(){ // массивы месяцев и дней недели внутри платформы
  try{if(typeof MONTHS!=='undefined'){MONTHS.splice(0,12,...KZM)}}catch(e){}
  try{if(typeof MONTHS_N!=='undefined'){MONTHS_N.splice(0,12,...KZM)}}catch(e){}
  try{if(typeof WD!=='undefined'&&WD.length===7){WD.splice(0,7,'ДС','СС','СР','БС','ЖМ','СБ','ЖС')}}catch(e){}
}
patchArrays();

function start(){
  walk(document.body);
  const t=document.querySelector('title');if(t){const r=tr(t.textContent);if(r)t.textContent=r.trim()}
  mo.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  langButton();
}
document.readyState==='loading'?document.addEventListener('DOMContentLoaded',start):start();
})();
