/* =====================================================================
   QED Math Space — платформа для репетиторов
   Автор: Акерке Кайсаровна (Арыстанбек Ақерке Қайсарқызы)
   Всё хранится в браузере (localStorage). Сервер не нужен.
   ===================================================================== */
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const fmtTime=s=>`${Math.floor(s/60)}:${pad(s%60)}`;
const fmtDate=d=>{d=new Date(d);return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()}`};
const fmtDT=d=>{d=new Date(d);return `${fmtDate(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`};
const MONTHS=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONTHS_N=['январь','февраль','март','апрель','май','июнь','июль','август','сентябрь','октябрь','ноябрь','декабрь'];
const WD=['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
const LETTERS='ABCDE';
const AUTHOR='Акерке Кайсаровна';
const AUTHOR_FULL='Арыстанбек Ақерке Қайсарқызы';
const SCHOOL='QED Math Space';
const LIMITS={students:3,boards:3,tests:20};

const store={
  get(k,d){try{const v=localStorage.getItem('qed:'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set(k,v){try{localStorage.setItem('qed:'+k,JSON.stringify(v))}catch(e){toast('Память браузера заполнена — удалите старые доски или сделайте резервную копию')}},
  del(k){localStorage.removeItem('qed:'+k)}
};
// unicode-safe base64 для ссылок
const b64e=obj=>{const b=new TextEncoder().encode(JSON.stringify(obj));let s='';b.forEach(c=>s+=String.fromCharCode(c));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const b64d=str=>{str=str.replace(/-/g,'+').replace(/_/g,'/');const s=atob(str);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++)b[i]=s.charCodeAt(i);return JSON.parse(new TextDecoder().decode(b))};
async function sha(s){try{const h=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('qed:'+s));return [...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')}catch(e){let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return 'x'+h}}
function toast(msg,ms=2600){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),ms)}
function typeset(el){if(window.MathJax&&MathJax.typesetPromise){MathJax.typesetPromise(el?[el]:undefined).catch(()=>{})}else setTimeout(()=>typeset(el),400)}
function copy(text,msg='Скопировано'){(navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(()=>toast(msg)).catch(()=>{const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast(msg)}catch(e){prompt('Скопируйте:',text)}t.remove()})}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=typeof content==='string'&&content.startsWith('data:')?content:URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),100)}
const baseURL=()=>location.href.split('#')[0];

/* ===================== ЖИРАФ — талисман QED ===================== */
function giraffe(opts={}){
  const {pointer=false,look=false,cls=''}=opts;
  return `<svg class="gir ${cls}" viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg" aria-label="Жираф Кьюди">
  <ellipse cx="110" cy="222" rx="62" ry="7" fill="#1e1338" opacity=".08"/>
  <path d="M62 230 C62 192 80 176 110 176 C140 176 158 192 158 230 Z" fill="#F6C453"/>
  <ellipse cx="88" cy="204" rx="10" ry="8" fill="#D98F2B" opacity=".75"/><ellipse cx="135" cy="214" rx="12" ry="8" fill="#D98F2B" opacity=".75"/>
  <rect x="88" y="128" width="44" height="60" rx="18" fill="#F6C453"/>
  <ellipse cx="102" cy="150" rx="7" ry="6" fill="#D98F2B" opacity=".75"/><ellipse cx="121" cy="168" rx="8" ry="6" fill="#D98F2B" opacity=".75"/>
  <path d="M110 128 l-6 10 l6 8 l6 -8z" fill="#8B5A2B" opacity=".6"/>
  ${pointer?`<g><line x1="150" y1="190" x2="204" y2="112" stroke="#8B5A2B" stroke-width="5" stroke-linecap="round"/><circle cx="204" cy="112" r="4" fill="#fbbf24"/><ellipse cx="150" cy="192" rx="11" ry="9" fill="#F6C453" stroke="#E0A63A" stroke-width="2"/></g>`:''}
  <g class="${look?'':''}">
   <line x1="84" y1="56" x2="74" y2="24" stroke="#E0A63A" stroke-width="9" stroke-linecap="round"/>
   <line x1="136" y1="56" x2="146" y2="24" stroke="#E0A63A" stroke-width="9" stroke-linecap="round"/>
   <circle cx="73" cy="22" r="9" fill="#8B5A2B"/><circle cx="147" cy="22" r="9" fill="#8B5A2B"/>
   <ellipse cx="46" cy="76" rx="20" ry="9" fill="#F6C453" stroke="#E0A63A" stroke-width="2" transform="rotate(-24 46 76)"/>
   <ellipse cx="174" cy="76" rx="20" ry="9" fill="#F6C453" stroke="#E0A63A" stroke-width="2" transform="rotate(24 174 76)"/>
   <ellipse cx="48" cy="76" rx="10" ry="4" fill="#F4A6B8" transform="rotate(-24 48 76)"/>
   <ellipse cx="172" cy="76" rx="10" ry="4" fill="#F4A6B8" transform="rotate(24 172 76)"/>
   <ellipse cx="110" cy="90" rx="56" ry="50" fill="#F6C453"/>
   <ellipse cx="74" cy="62" rx="9" ry="7" fill="#D98F2B" opacity=".7"/><ellipse cx="150" cy="70" rx="7" ry="6" fill="#D98F2B" opacity=".7"/><ellipse cx="62" cy="100" rx="6" ry="8" fill="#D98F2B" opacity=".6"/>
   <ellipse cx="110" cy="116" rx="38" ry="25" fill="#FBE3A8"/>
   <ellipse cx="98" cy="112" rx="4" ry="3" fill="#A86A22"/><ellipse cx="122" cy="112" rx="4" ry="3" fill="#A86A22"/>
   <path d="M96 124 Q110 136 124 124" stroke="#7a4a1a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
   <ellipse cx="66" cy="106" rx="9" ry="6" fill="#F4A6B8" opacity=".8"/><ellipse cx="154" cy="106" rx="9" ry="6" fill="#F4A6B8" opacity=".8"/>
   <circle cx="88" cy="82" r="13" fill="#fff"/><circle cx="132" cy="82" r="13" fill="#fff"/>
   <circle cx="${look?92:90}" cy="84" r="8" fill="#1e1338"/><circle cx="${look?136:134}" cy="84" r="8" fill="#1e1338"/>
   <circle cx="${look?95:93}" cy="80" r="3" fill="#fff"/><circle cx="${look?139:137}" cy="80" r="3" fill="#fff"/>
   <path d="M76 66 Q88 60 98 66" stroke="#7a4a1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M122 66 Q132 60 144 66" stroke="#7a4a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
   <g transform="rotate(-8 110 40)">
    <rect x="86" y="38" width="48" height="14" rx="4" fill="#4c1d95"/>
    <polygon points="110,18 160,34 110,50 60,34" fill="#6d28d9"/>
    <text x="110" y="39" text-anchor="middle" font-family="Georgia,serif" font-style="italic" font-weight="700" font-size="14" fill="#fff">∎</text>
    <path d="M150 32 L156 58" stroke="#fbbf24" stroke-width="3"/><circle cx="156" cy="60" r="5" fill="#fbbf24"/>
   </g>
  </g></svg>`;
}

/* ===================== ИКОНКИ ===================== */
const I={
  gen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/></svg>',
  tests:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="3"/><path d="M8 12l3 3 5-6"/></svg>',
  lesson:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 4.5v15l12-7.5z"/></svg>',
  hw:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  stu:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M17 14.5c2.4 0 4 1.5 4.5 4"/></svg>',
  board:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 13l3-3 2 2 4-4M12 16v4M8 20h8"/></svg>',
  msg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5h16v11H9l-5 4z"/></svg>',
  cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
  help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 015 .9c0 1.7-2.5 2.1-2.5 3.8M12 17.2v.1"/></svg>',
  mf:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6M8.5 11h7"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/></svg>',
  set:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 01-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 010-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 014 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 010 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>',
  out:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/></svg>',
  in:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4h4v16h-4M10 8l4 4-4 4M14 12H4"/></svg>',
  res:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
};

/* ===================== БАНК ЗАДАНИЙ MathFort 9 ===================== */
const BANK=[];
(function buildBank(){
  const add=(src,v,arr)=>arr&&arr.forEach((t,i)=>{
    const ex=t[4]||{};
    BANK.push({id:`${src}${v}-${i+1}`,src,v:+v,num:i+1,text:t[0],options:t[1]||null,answer:t[2]||null,topic:t[3]||'Разное',
      type:t[1]?'choice':'open',pts:ex.pts||1,ans:ex.ans||'',sol:ex.sol||''});
  });
  const Vv=window.MF_V||{},Ss=window.MF_S||{};
  Object.keys(Vv).forEach(v=>add('T',v,Vv[v]));
  Object.keys(Ss).forEach(v=>add('C',v,Ss[v]));
})();
const srcName=b=>b.src==='T'?(b.v===31?'Экзамен 2024–25':`Тренировочный ${b.v}`):`Сборник, вар. ${b.v}`;
const bankToQ=b=>({id:uid(),bank:b.id,type:b.type,text:b.text,options:b.options?b.options.slice():null,answer:b.answer,topic:b.topic,pts:b.pts,ans:b.ans,sol:b.sol,src:srcName(b)+', №'+b.num});
const TOPICS=(()=>{const m={};BANK.forEach(b=>{m[b.topic]=(m[b.topic]||0)+1});return Object.entries(m).sort((a,b)=>b[1]-a[1])})();
const TOPIC_IC={'Степень':'xⁿ','Корни':'√','ФСУ':'(a+b)²','Иррациональность':'√̅','Квад. уравнения':'x²','Натур. числа':'ℕ','Обл. определения':'D(y)','Вероятность':'🎲','Тригонометрия':'sin','Последовательности':'aₙ','Периодическая дробь':'0,(3)','Парабола':'∪','Неравенства':'≤','Проценты':'%','Статистика':'Me','Текстовая задача':'📝','Модуль':'|x|','Тождества':'≡','Дроби':'a/b','Уравнения':'=','Системы неравенств':'{','Многочлены':'P(x)','Алгебраические дроби':'P/Q','Функции':'f(x)','Одночлены':'axⁿ','Комбинаторика':'n!'};

/* ===================== СОСТОЯНИЕ ===================== */
const App={
  user:null,data:null,route:'generator',
  users(){return store.get('users',[])},
  saveUsers(u){store.set('users',u)},
  load(){
    const sid=store.get('session',null);
    this.user=sid?this.users().find(u=>u.id===sid)||null:null;
    this.data=this.user?this.loadData(this.user.id):null;
    this.applyTheme();
  },
  loadData(id){
    const d=store.get('data:'+id,null)||{};
    return Object.assign({tests:[],students:[],groups:[],homework:[],events:[],boards:[],lessons:[],messages:{},read:{},tips:{},plan:'free',inbox:[],results:[],live:null},d);
  },
  save(){if(this.user)store.set('data:'+this.user.id,this.data)},
  saveUser(){const us=this.users();const i=us.findIndex(u=>u.id===this.user.id);if(i>=0){us[i]=this.user;this.saveUsers(us)}},
  isTeacher(){return this.user&&this.user.role==='teacher'},
  isPro(){return this.data&&this.data.plan==='pro'},
  name(u=this.user){return u?[u.first,u.last].filter(Boolean).join(' '):'Гость'},
  applyTheme(){document.body.classList.remove('th-green','th-pink','th-orange');const c=this.user&&this.user.color;if(c&&c!=='violet')document.body.classList.add('th-'+c)},
  openNav(){document.body.classList.add('nav')},
  closeNav(){document.body.classList.remove('nav')},
  go(r){location.hash='#/'+r},
};

/* ===================== НАВИГАЦИЯ ===================== */
const NAV_T=[['generator','Генератор',I.gen],['tests','Тесты',I.tests],['lessons','Уроки',I.lesson],['homework','Домашние задания',I.hw],['students','Ученики',I.stu],['board','Доска',I.board],['messages','Сообщения',I.msg],['calendar','Календарь',I.cal],['mathfort','MathFort 9',I.mf],['help','Помощь',I.help]];
const NAV_S=[['mytasks','Мои задания',I.hw],['mathfort','MathFort 9',I.mf],['results','Мои результаты',I.res],['messages','Сообщения',I.msg],['calendar','Расписание',I.cal],['generator','Генератор',I.gen],['help','Помощь',I.help]];
const NAV_G=[['generator','Генератор',I.gen],['mathfort','MathFort 9',I.mf],['help','Помощь',I.help]];
const TITLES={generator:'Генератор',tests:'Тесты',lessons:'Уроки',homework:'Домашние задания',students:'Ученики',board:'Доска',messages:'Сообщения',calendar:'Календарь',mathfort:'MathFort 9',help:'Помощь',mytasks:'Мои задания',results:'Мои результаты'};

function unreadCount(){
  if(!App.user)return 0;
  let n=NEWS.filter(x=>!(App.data.read.news||[]).includes(x.id)).length;
  Object.entries(App.data.messages||{}).forEach(([k,arr])=>{const r=App.data.read[k]||0;n+=arr.filter(m=>m.from!=='me'&&m.at>r).length});
  return n;
}
function renderSidebar(){
  const u=App.user;
  const nav=!u?NAV_G:u.role==='teacher'?NAV_T:NAV_S;
  const unread=unreadCount();
  const hwNew=u&&u.role==='student'?myInbox().filter(h=>h.status==='assigned').length:0;
  $('#sidebar').innerHTML=`
   <div class="sb-logo" onclick="App.go('${u?(u.role==='teacher'?'generator':'mytasks'):'generator'}')"><div class="lg">∎</div><div>${SCHOOL}<small>платформа для репетиторов</small></div></div>
   <nav class="sb-nav">${nav.map(([r,t,ic])=>`<button class="nv ${App.route===r?'on':''}" onclick="App.go('${r}')">${ic}<span>${t}</span>${r==='messages'&&unread?`<span class="cnt">${unread}</span>`:''}${r==='mytasks'&&hwNew?`<span class="cnt">${hwNew}</span>`:''}</button>`).join('')}</nav>
   ${u?`<div class="sb-user" onclick="openSettings()"><div class="av" style="${u.avatar?`background-image:url(${u.avatar});color:transparent`:''}">${esc((u.first||'?')[0].toUpperCase())}</div><div style="min-width:0"><div class="nm">${esc(App.name())}${App.isPro()?'<span class="pro-badge">PRO</span>':''}</div><div class="rl">${u.role==='teacher'?'Учитель':'Ученик'}</div></div></div>
   <div class="sb-small">${u.role==='teacher'?`<button class="nv" onclick="openSubscription()">${I.star}<span>Подписка</span></button>`:''}<button class="nv" onclick="openSettings()">${I.set}<span>Настройки</span></button><button class="nv" onclick="logout()">${I.out}<span>Выйти</span></button></div>`
   :`<div class="sb-sep"></div><button class="nv" style="background:rgba(255,255,255,.14)" onclick="openAuth('login')">${I.in}<span>Войти / Регистрация</span></button>`}`;
  $('#mtopTitle').textContent=TITLES[App.route]||SCHOOL;
}
function renderFooter(){
  $('#foot').innerHTML=`© 2026 ${SCHOOL} · Автор платформы: ${AUTHOR} · <a onclick="openSubscription()">Тарифы</a> · <a onclick="openDoc('terms')">Соглашение</a> · <a onclick="openDoc('privacy')">Конфиденциальность</a>`;
}

function route(){
  const h=location.hash||'';
  if(h.startsWith('#hw=')||h.startsWith('#t=')){openSharedLink(h);return}
  let r=h.replace(/^#\/?/,'')||'';
  const u=App.user;
  const allowed=(!u?NAV_G:u.role==='teacher'?NAV_T:NAV_S).map(x=>x[0]);
  if(!r||!allowed.includes(r))r=u?(u.role==='teacher'?'generator':'mytasks'):'generator';
  App.route=r;
  App.closeNav();
  renderSidebar();
  const v=$('#view');
  v.innerHTML='';
  removeTip();
  (VIEWS[r]||VIEWS.generator)(v);
  window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);

/* ===================== ПОДСКАЗКИ ЖИРАФА ===================== */
function showTip(key,text){
  if(!App.user)return;
  if(App.data.tips[key])return;
  removeTip();
  const d=document.createElement('div');d.className='tip';d.id='tipBox';
  d.innerHTML=`<div class="bub">${text}<button class="btn sm" onclick="dismissTip('${key}')">Ок, понятно</button></div>${giraffe({pointer:true,cls:'gir-wave'})}`;
  document.body.appendChild(d);
}
function removeTip(){const t=$('#tipBox');if(t)t.remove()}
function dismissTip(k){App.data.tips[k]=1;App.save();removeTip()}
function empty(title,text,btn=''){return `<div class="empty">${giraffe({cls:'gir-wave'})}<h3>${title}</h3><p>${text}</p>${btn?`<div style="margin-top:14px">${btn}</div>`:''}</div>`}

/* ===================== МОДАЛКИ ===================== */
function modal(html,{wide=false,onClose}={}){
  const root=$('#modalRoot');
  const back=document.createElement('div');back.className='mback';
  back.innerHTML=`<div class="modal ${wide?'wide':''}">${html}</div>`;
  back.addEventListener('mousedown',e=>{if(e.target===back){close()}});
  root.appendChild(back);
  function close(){back.remove();onClose&&onClose()}
  back.close=close;
  $$('[data-close]',back).forEach(b=>b.onclick=close);
  typeset(back);
  return back;
}
function closeModals(){$('#modalRoot').innerHTML=''}
function confirmBox(text,ok,okText='Удалить'){
  const m=modal(`<div class="mh"><h3>Подтвердите</h3></div><div class="mb">${text}</div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn dan" id="cfOk">${okText}</button></div>`);
  $('#cfOk',m).onclick=()=>{m.close();ok()};
}
function needLogin(msg='Войдите, чтобы сохранять варианты и работать с учениками'){openAuth('login',msg)}
function needTeacher(){if(!App.user){needLogin();return false}if(!App.isTeacher()){toast('Доступно в кабинете учителя');return false}return true}
function limitOk(kind){
  if(App.isPro())return true;
  const n=kind==='students'?App.data.students.filter(s=>!s.isTest).length:App.data[kind].length;
  if(n>=LIMITS[kind]){toast(`На бесплатном тарифе — до ${LIMITS[kind]}. Оформите подписку для безлимита`);openSubscription();return false}
  return true;
}

/* ===================== АВТОРИЗАЦИЯ ===================== */
function openAuth(tab='login',banner='Войдите, чтобы сохранять варианты и работать с учениками'){
  closeModals();
  let role='teacher';
  const m=modal(`<div class="mh"><div style="flex:1;text-align:center;font-weight:900;font-size:1.2rem">∎ ${SCHOOL}</div><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="authban">${giraffe()}<span>🔒 ${esc(banner)}</span></div>
   <div class="seg" style="width:100%;display:grid;grid-template-columns:1fr 1fr"><button id="tLogin">Войти</button><button id="tReg">Регистрация</button></div>
   <div id="authBody"></div></div>`);
  const body=$('#authBody',m);
  function paint(){
    $('#tLogin',m).style.cssText=tab==='login'?'color:var(--p);background:var(--pp)':'';
    $('#tReg',m).style.cssText=tab==='reg'?'color:var(--p);background:var(--pp)':'';
    if(tab==='login'){
      body.innerHTML=`<label class="lb">Email</label><input class="inp" id="aEmail" type="email" placeholder="teacher@school.kz" autocomplete="email">
       <label class="lb">Пароль</label><input class="inp" id="aPass" type="password" placeholder="••••••••" autocomplete="current-password">
       <div class="row sp" style="margin:8px 0 14px"><span></span><a class="small" style="cursor:pointer" id="aForgot">Забыли пароль?</a></div>
       <button class="btn pri" style="width:100%;padding:13px" id="aGo">Войти</button>`;
      $('#aForgot',m).onclick=()=>toast('Аккаунты хранятся на этом устройстве. Сбросить пароль можно, создав новый аккаунт или восстановив резервную копию.',5000);
    }else{
      body.innerHTML=`<div class="roles"><div class="role ${role==='teacher'?'on':''}" data-r="teacher">${I.board.replace('<svg','<svg width="24" height="24" style="color:var(--p)"')}<b>Учитель</b><span>Создаю и задаю тесты</span></div><div class="role ${role==='student'?'on':''}" data-r="student">${I.stu.replace('<svg','<svg width="24" height="24" style="color:var(--p)"')}<b>Ученик</b><span>Выполняю задания</span></div></div>
       <label class="lb">Фамилия</label><input class="inp" id="aLast" placeholder="Иванова">
       <label class="lb">Имя</label><input class="inp" id="aFirst" placeholder="Мария">
       <label class="lb">Отчество</label><input class="inp" id="aMid" placeholder="Ивановна">
       <label class="lb">Email</label><input class="inp" id="aEmail" type="email" placeholder="teacher@school.kz">
       <label class="lb">Пароль</label><input class="inp" id="aPass" type="password" placeholder="не менее 6 символов" autocomplete="new-password">
       <label class="chk" style="margin:14px 0"><input type="checkbox" id="aAgree"><span>Регистрируясь, я принимаю <a onclick="openDoc('privacy')">Политику конфиденциальности</a> и <a onclick="openDoc('terms')">Пользовательское соглашение</a>.</span></label>
       <button class="btn pri" style="width:100%;padding:13px" id="aGo">Создать аккаунт</button>`;
      $$('.role',m).forEach(r=>r.onclick=()=>{role=r.dataset.r;$$('.role',m).forEach(x=>x.classList.toggle('on',x===r))});
    }
    $('#aGo',m).onclick=submit;
    $$('input',body).forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')submit()});
  }
  async function submit(){
    const email=($('#aEmail',m).value||'').trim().toLowerCase(),pass=$('#aPass',m).value||'';
    if(!/^\S+@\S+\.\S+$/.test(email)){toast('Введите корректный email');return}
    const users=App.users();
    if(tab==='login'){
      const u=users.find(x=>x.email===email);
      if(!u||u.pass!==await sha(pass)){toast('Неверный email или пароль');return}
      store.set('session',u.id);m.close();App.load();toast('С возвращением, '+(u.first||'')+'!');afterLogin();
    }else{
      const last=$('#aLast',m).value.trim(),first=$('#aFirst',m).value.trim(),mid=$('#aMid',m).value.trim();
      if(!first){toast('Введите имя');return}
      if(pass.length<6){toast('Пароль — не менее 6 символов');return}
      if(!$('#aAgree',m).checked){toast('Нужно принять соглашение');return}
      if(users.find(x=>x.email===email)){toast('Такой email уже зарегистрирован');return}
      const u={id:uid(),role,last,first,mid,email,pass:await sha(pass),subject:'Алгебра',color:'violet',created:Date.now()};
      users.push(u);App.saveUsers(users);store.set('session',u.id);m.close();App.load();
      toast(role==='teacher'?'Добро пожаловать в QED Math Space! 🦒':'Аккаунт ученика создан! 🦒');
      afterLogin();
    }
  }
  $('#tLogin',m).onclick=()=>{tab='login';paint()};
  $('#tReg',m).onclick=()=>{tab='reg';paint()};
  paint();
}
function afterLogin(){
  renderFooter();
  if(App.pendingSave){const p=App.pendingSave;App.pendingSave=null;if(App.isTeacher())p()}
  if(App.pendingResult){const r=App.pendingResult;App.pendingResult=null;saveStudentResult(r)}
  location.hash='#/'+(App.isTeacher()?(App.route==='generator'?'generator':App.route):'mytasks');
  route();
}
function logout(){store.del('session');App.load();toast('Вы вышли из аккаунта');location.hash='#/generator';route()}

/* ===================== ПЛЕЕР (решение тестов) ===================== */
/* mode: 'practice' — сразу показывает верно/неверно и решение (тренажёр MathFort)
         'test'     — ответы проверяются в конце (домашние задания, ссылки)          */
const normAns=s=>String(s??'').toLowerCase().replace(/\$/g,'').replace(/\\dfrac|\\frac/g,'').replace(/[\s{}\\]/g,'').replace(/,/g,'.').replace(/ё/g,'е');
function checkText(q,given){
  if(!given)return false;
  const g=normAns(given);
  return String(q.answer||'').split('|').some(a=>normAns(a)===g&&g!=='');
}
function play(cfg){
  const qs=cfg.questions;
  const P={i:0,ans:qs.map(()=>({given:null,ok:null,done:false})),t:0,paused:false,draw:false};
  const root=$('#overlayRoot');
  const el=document.createElement('div');el.className='player';
  el.innerHTML=`<div class="ph"><div class="ph1">
     <button class="iconbtn" id="pExit" title="Выйти">←</button>
     <div class="grow" style="min-width:0"><div style="font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(cfg.title||'Тест')}</div><div class="small muted" id="pSub"></div></div>
     <span class="tnum" id="pTime">0:00</span>
     <button class="iconbtn" id="pPause" title="Пауза">⏸</button>
     <button class="iconbtn" id="pDraw" title="Рисовать поверх задания">✏️</button>
    </div>
    <div class="pdots" id="pDots"></div>
    <div class="dtools" id="pTools"></div></div>
   <div class="pbody" id="pBody"><div class="pin" id="pIn"></div><div class="drawlayer" id="pLayer"><canvas id="pCan"></canvas></div></div>`;
  root.appendChild(el);
  document.body.style.overflow='hidden';
  const timer=setInterval(()=>{if(!P.paused&&!P.finished){P.t++;$('#pTime',el).textContent=fmtTime(P.t)}},1000);
  $('#pExit',el).onclick=()=>{if(P.finished||confirm('Выйти? Прогресс этой попытки не сохранится.'))close()};
  $('#pPause',el).onclick=()=>{P.paused=!P.paused;$('#pPause',el).textContent=P.paused?'▶':'⏸';$('#pIn',el).style.filter=P.paused?'blur(8px)':''};
  function close(){clearInterval(timer);el.remove();document.body.style.overflow='';cfg.onClose&&cfg.onClose()}
  // ---- рисование поверх задания ----
  const can=$('#pCan',el),ctx=can.getContext('2d');let dcol='#7c3aed',dsz=3,erase=false,drawing=false;
  function fitCan(){const b=$('#pBody',el);const h=Math.max(b.scrollHeight,b.clientHeight);can.width=b.clientWidth*devicePixelRatio;can.height=h*devicePixelRatio;$('#pLayer',el).style.height=h+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
  const pos=e=>{const r=can.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  can.onpointerdown=e=>{drawing=true;can.setPointerCapture(e.pointerId);const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y)};
  can.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=dcol;ctx.lineWidth=erase?22:dsz;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineTo(p.x,p.y);ctx.stroke()};
  can.onpointerup=()=>{drawing=false};
  $('#pTools',el).innerHTML=['#7c3aed','#1e1338','#dc2626','#16a34a','#2563eb','#f59e0b'].map(c=>`<span class="cdot" data-c="${c}" style="background:${c}"></span>`).join('')+
    `<button class="btn sm" data-s="2">тонко</button><button class="btn sm" data-s="5">толсто</button><button class="btn sm" id="pEr">Ластик</button><button class="btn sm dan" id="pClr">Очистить</button><span class="small muted">Рисунок очищается при переходе к следующему заданию</span>`;
  $$('#pTools .cdot',el).forEach(d=>d.onclick=()=>{dcol=d.dataset.c;erase=false;$$('#pTools .cdot',el).forEach(x=>x.classList.toggle('on',x===d));$('#pEr',el).classList.remove('pri')});
  $$('#pTools [data-s]',el).forEach(b=>b.onclick=()=>{dsz=+b.dataset.s});
  $('#pEr',el).onclick=()=>{erase=!erase;$('#pEr',el).classList.toggle('pri',erase)};
  $('#pClr',el).onclick=()=>ctx.clearRect(0,0,can.width,can.height);
  $('#pDraw',el).onclick=()=>{P.draw=!P.draw;$('#pLayer',el).classList.toggle('on',P.draw);$('#pTools',el).classList.toggle('on',P.draw);$('#pDraw',el).style.background=P.draw?'var(--pl)':'';if(P.draw)fitCan()};

  function dots(){
    $('#pDots',el).innerHTML=qs.map((q,j)=>{const a=P.ans[j];let c='';if(j===P.i)c='cur';else if(cfg.mode==='practice'&&a.done)c=a.ok===true?'ok':a.ok===false?'no':'ans';else if(a.given!=null&&a.given!=='')c='ans';return `<span class="pdot ${c}" data-j="${j}" title="Задание ${j+1}"></span>`}).join('');
    $$('#pDots .pdot',el).forEach(d=>d.onclick=()=>{if(cfg.mode==='test'||P.ans[+d.dataset.j].done||+d.dataset.j<=P.i){P.i=+d.dataset.j;show()}});
    const okN=P.ans.filter(a=>a.ok===true).length,noN=P.ans.filter(a=>a.ok===false).length;
    $('#pSub',el).textContent=`Задание ${P.i+1} из ${qs.length}`+(cfg.mode==='practice'?` · ✓ ${okN} · ✗ ${noN}`:'');
  }
  function show(){
    const q=qs[P.i],a=P.ans[P.i];
    if(P.draw){ctx.clearRect(0,0,can.width,can.height)}
    let h=`<div class="row" style="margin-bottom:10px"><span class="pill">${esc(q.topic||'Задание')}</span>${q.src?`<span class="pill gr">${esc(q.src)}</span>`:''}${q.type==='open'&&q.pts>1?`<span class="pill am">${q.pts} балл.</span>`:''}</div>
      <div class="card"><div class="qtext">${q.text}</div></div>`;
    if(q.type==='choice'){
      h+=`<div class="ans">${q.options.map((o,k)=>{const L=LETTERS[k];let c='';
        if(cfg.mode==='practice'&&a.done){if(L===q.answer)c='ok';else if(L===a.given)c='no'}else if(a.given===L)c='sel';
        return `<button class="abtn ${c}" data-l="${L}" ${cfg.mode==='practice'&&a.done?'disabled':''}><b>${L}</b><span>${o}</span></button>`}).join('')}</div>`;
    }else if(q.type==='text'){
      h+=`<div class="ans"><input class="inp" id="pTxt" placeholder="Введите ответ" value="${esc(a.given||'')}" ${cfg.mode==='practice'&&a.done?'disabled':''}>${cfg.mode==='practice'&&!a.done?'<button class="btn pri" id="pChk">Проверить</button>':''}</div>`;
    }else{ // open
      if(cfg.mode==='test') h+=`<div class="ans"><textarea class="inp" id="pTxt" placeholder="Запишите ответ и ход решения (можно кратко)">${esc(a.given||'')}</textarea><div class="small muted">Развёрнутое решение проверит учитель. Можно также решить на бумаге и отправить фото в сообщениях.</div></div>`;
      else if(!a.done) h+=`<div class="ans"><div class="small muted">Решите задачу в тетради или на экране (✏️), затем откройте решение и оцените себя.</div><button class="btn pri" id="pSol">Показать решение</button></div>`;
    }
    if(cfg.mode==='practice'&&a.done){
      if(q.type==='open'){
        h+=`<div class="solbox"><div class="ttl" style="margin-bottom:6px">Решение</div>${q.sol||''}<div class="solans">Ответ: ${q.ans||''}</div></div>`;
        if(a.ok==null)h+=`<div class="ans"><div class="small muted">Сверьте свой ответ — вы решили верно?</div><button class="btn" style="border-color:#16a34a;color:#166534" id="pYes">✓ Да, решил(а) верно</button><button class="btn dan" id="pNo">✗ Нет, ошибся(ась)</button></div>`;
        else h+=`<div class="fb ${a.ok?'ok':'no'}">${a.ok?'Отлично! Засчитано 🦒':'Ничего — разберите решение и попробуйте похожую задачу'}</div>`;
      }else{
        h+=`<div class="fb ${a.ok?'ok':'no'}">${a.ok?'✓ Верно!':'✗ Неверно. Правильный ответ: '+(q.type==='choice'?q.answer:esc(String(q.answer).split('|')[0]))}</div>`;
        if(q.sol)h+=`<div class="solbox">${q.sol}</div>`;
      }
    }
    const last=P.i===qs.length-1;
    h+=`<div class="row" style="margin-top:16px;position:relative;z-index:6">${P.i>0?'<button class="btn" id="pPrev">← Назад</button>':''}<span class="grow"></span>
      ${cfg.mode==='test'?(last?'<button class="btn pri" id="pFin">Завершить и отправить</button>':'<button class="btn pri" id="pNext">Далее →</button>')
       :(a.done&&(q.type!=='open'||a.ok!=null)?(last?'<button class="btn pri" id="pFin">Результаты</button>':'<button class="btn pri" id="pNext">Следующее →</button>'):'')}</div>`;
    const pin=$('#pIn',el);pin.innerHTML=h;
    $$('.abtn',pin).forEach(b=>b.onclick=()=>{
      a.given=b.dataset.l;
      if(cfg.mode==='practice'){a.done=true;a.ok=a.given===q.answer;cfg.onAnswer&&cfg.onAnswer(q,a.ok)}
      show();
    });
    const t=$('#pTxt',pin);if(t)t.oninput=()=>{a.given=t.value;dots()};
    const chk=$('#pChk',pin);if(chk)chk.onclick=()=>{a.given=t.value;a.done=true;a.ok=checkText(q,a.given);cfg.onAnswer&&cfg.onAnswer(q,a.ok);show()};
    const sol=$('#pSol',pin);if(sol)sol.onclick=()=>{a.done=true;show()};
    const y=$('#pYes',pin);if(y)y.onclick=()=>{a.ok=true;cfg.onAnswer&&cfg.onAnswer(q,true);show()};
    const n=$('#pNo',pin);if(n)n.onclick=()=>{a.ok=false;cfg.onAnswer&&cfg.onAnswer(q,false);show()};
    const pv=$('#pPrev',pin);if(pv)pv.onclick=()=>{P.i--;show()};
    const nx=$('#pNext',pin);if(nx)nx.onclick=()=>{P.i++;show()};
    const fn=$('#pFin',pin);if(fn)fn.onclick=finish;
    dots();typeset(pin);
    $('#pBody',el).scrollTop=0;
    if(P.draw)setTimeout(fitCan,300);
  }
  function finish(){
    if(cfg.mode==='test'){
      const empty=P.ans.filter(a=>a.given==null||a.given==='').length;
      if(empty&&!confirm(`Без ответа: ${empty}. Всё равно завершить?`))return;
      qs.forEach((q,j)=>{const a=P.ans[j];if(q.type==='choice')a.ok=a.given===q.answer;else if(q.type==='text')a.ok=checkText(q,a.given);else a.ok=null});
    }
    P.finished=true;
    const res={title:cfg.title,at:Date.now(),time:P.t,total:qs.length,
      correct:P.ans.filter(a=>a.ok===true).length,
      pending:P.ans.filter(a=>a.ok==null).length,
      answers:qs.map((q,j)=>({qid:q.id,topic:q.topic,given:P.ans[j].given,ok:P.ans[j].ok}))};
    const pct=Math.round(res.correct/Math.max(1,qs.length-res.pending)*100)||0;
    const extra=cfg.onFinish?cfg.onFinish(res)||'':'';
    $('#pLayer',el).classList.remove('on');$('#pTools',el).classList.remove('on');
    $('#pDots',el).innerHTML='';$('#pSub',el).textContent='Результаты';
    $('#pIn',el).innerHTML=`<div class="res card">${giraffe({cls:'gir-wave'}).replace('<svg','<svg style="width:120px"')}
      <div class="h1" style="margin:6px 0 2px">${pct>=85?'Превосходно!':pct>=60?'Хорошая работа!':pct>=40?'Неплохо!':'Есть над чем поработать'}</div>
      <div class="muted small">${esc(cfg.title||'')}</div>
      <div class="big">${res.correct}/${qs.length}</div>
      <div class="muted small">${res.pending?`ещё ${res.pending} — на проверке у учителя · `:''}время ${fmtTime(res.time)}</div>
      <div class="revlist">${qs.map((q,j)=>{const a=P.ans[j];return `<div class="rev ${a.ok===true?'ok':a.ok===false?'no':'na'}">${a.ok===true?'✓':a.ok===false?'✗':'•'} Задание ${j+1} · ${esc(q.topic||'')}${a.ok===false&&q.type==='choice'?` · ответ ${q.answer}`:''}</div>`}).join('')}</div>
      ${extra}
      <div class="row" style="justify-content:center;margin-top:10px">${cfg.retry!==false?'<button class="btn" id="pAgain">↻ Ещё раз</button>':''}<button class="btn pri" id="pDone">Готово</button></div></div>`;
    $('#pDone',el).onclick=close;
    const ag=$('#pAgain',el);if(ag)ag.onclick=()=>{close();play(cfg)};
    $$('[data-copy]',el).forEach(b=>b.onclick=()=>copy(b.dataset.copy,'Код скопирован — отправьте его учителю'));
  }
  show();
  return {close};
}

/* ===================== ГЕНЕРАТОР ===================== */
const G=store.get('gen',null)||{src:'T',onlyReal:false,list:[],title:'',num:null,cur:{}};
function saveG(){store.set('gen',{src:G.src,onlyReal:G.onlyReal,list:G.list,title:G.title,num:G.num,cur:G.cur})}
function genPool(num){return BANK.filter(b=>b.num===num&&(G.src==='all'||b.src===G.src)&&(!G.onlyReal||b.src==='C'||b.v<=5||b.v===31))}
function genNums(){const s=new Set(BANK.filter(b=>G.src==='all'||b.src===G.src).map(b=>b.num));return [...s].sort((a,b)=>a-b)}
const rnd=a=>a[Math.floor(Math.random()*a.length)];
function genPart(kind){
  const nums=genNums().filter(n=>kind==='A'?n<=10:kind==='B'?n>10:true);
  const picked=[];
  nums.forEach(n=>{const pool=genPool(n);if(pool.length)picked.push(rnd(pool).id)});
  if(!picked.length){toast('Для этого источника нет заданий такого типа');return}
  G.list=picked;G.title=G.title||(kind==='A'?'Вариант · Блок А':kind==='B'?'Вариант · Блок В':'Полный вариант');saveG();
  toast(`Собран вариант: ${picked.length} заданий`);
  VIEWS.generator($('#view'));
}
const VIEWS={};
VIEWS.generator=v=>{
  const nums=genNums();
  if(G.num&&!nums.includes(G.num))G.num=null;
  const cur=G.num?BANK.find(b=>b.id===G.cur[G.num])||null:null;
  v.innerHTML=`<div class="gen"><div>
   <div class="card"><div class="ttl">Экзамен</div>
    <div class="chips"><button class="chip on">Итоговая аттестация · 9 класс</button><button class="chip soon">ЕНТ · 11 класс <span class="tag">Скоро</span></button></div>
    <div class="ttl" style="margin-top:16px">Предмет</div>
    <div class="chips"><button class="chip on">Алгебра</button><button class="chip soon">Геометрия <span class="tag">Скоро</span></button><button class="chip soon">Физика <span class="tag">Скоро</span></button></div>
    <div class="ttl" style="margin-top:16px">Банк заданий MathFort 9</div>
    <div class="chips">${[['T','📘 Тренировочные варианты'],['C','📕 Сборник'],['all','Все задания']].map(([k,t])=>`<button class="chip ${G.src===k?'on':''}" data-src="${k}">${t}</button>`).join('')}</div>
   </div>
   <div class="card"><div class="ttl">Сгенерировать вариант</div>
    <label class="row" style="margin-bottom:12px;cursor:pointer"><span class="toggle"><input type="checkbox" id="gReal" ${G.onlyReal?'checked':''}><span></span></span><b class="small">Только задания из экзамена и сборника (без автогенерации)</b></label>
    <div class="parts"><div class="part" data-part="A"><i style="background:#3b82f6"></i><span>Блок А <b>· тесты</b></span>→</div><div class="part" data-part="B"><i style="background:#16a34a"></i><span>Блок В <b>· задачи</b></span>→</div><div class="part" data-part="F"><i style="background:#ef4444"></i><span>Полный вариант</span>→</div></div>
   </div>
   <div class="card"><div class="ttl">Составить самостоятельно</div>
    <div class="compose"><div class="nums">${nums.map(n=>`<button class="num ${G.num===n?'on':''} ${G.list.some(id=>BANK.find(b=>b.id===id)?.num===n)?'has':''} ${n===11?'sepb':''}" data-n="${n}" title="${n<=10?'Блок А':'Блок В'}">${n}</button>`).join('')}</div>
    <div class="example">${cur?`<div class="row sp" style="margin-bottom:10px"><div class="row"><span class="pill">№${cur.num} · ${esc(cur.topic)}</span><span class="pill gr">${esc(srcName(cur))}</span></div>
      <div class="row"><button class="iconbtn" id="gAnother" title="Другой пример">↻</button><button class="btn pri sm" id="gAdd">＋ В вариант</button></div></div>
      <div class="qtext">${cur.text}</div>
      ${cur.options?`<div class="opts">${cur.options.map((o,k)=>`<div class="opt ${LETTERS[k]===cur.answer&&G.showAns?'right':''}"><b>${LETTERS[k]}</b><span>${o}</span></div>`).join('')}</div>`:''}
      <div style="margin-top:12px"><button class="btn sm" id="gAns">${G.showAns?'Скрыть ответ':'Показать ответ'}</button></div>
      ${G.showAns&&!cur.options?`<div class="solbox">${cur.sol}<div class="solans">Ответ: ${cur.ans}</div></div>`:''}
      <div class="small muted" style="margin-top:auto;padding-top:12px">В банке ${genPool(cur.num).length} заданий №${cur.num}. Кнопка ↻ покажет другой пример.</div>`
     :`<div style="margin:auto;text-align:center" class="muted">← Выберите номер задания из списка<br><span class="small">№1–10 — Блок А (тесты), №11–20 — Блок В (задачи)</span></div>`}</div></div>
   </div></div>
   <div class="gen-side"><div class="card">
    <div class="row sp"><b>Предпросмотр</b><span class="pill">${G.list.length} заданий</span></div>
    <input class="inp titleinp" id="gTitle" placeholder="✎ Название варианта…" value="${esc(G.title)}">
    ${G.list.length?`<div class="plist">${G.list.map((id,j)=>{const b=BANK.find(x=>x.id===id);if(!b)return '';return `<div class="pitem"><span class="n">${j+1}</span><div class="t">${b.text}</div><div class="x"><button data-up="${j}" title="Выше">▲</button><button data-rm="${j}" title="Убрать">✕</button><button data-dn="${j}" title="Ниже">▼</button></div></div>`}).join('')}</div>`
     :`<div class="empty" style="padding:20px 6px">${giraffe({look:true})}<p class="small">Выберите номер задания в блоке «Составить самостоятельно», кнопка ↻ покажет другой пример, ＋ добавит его в вариант</p></div>`}
    <div class="row"><button class="btn ghost sm" id="gClear" ${G.list.length?'':'disabled'}>🗑 Очистить</button><span class="grow"></span><button class="btn pri" id="gStart" ${G.list.length?'':'disabled'}>▶ Начать</button></div>
    <div class="row" style="margin-top:8px"><button class="btn sm grow" id="gSave" ${G.list.length?'':'disabled'}>💾 Сохранить в кабинете</button><button class="btn sm" id="gPrint" ${G.list.length?'':'disabled'}>🖨 Печать</button></div>
   </div></div></div>`;
  $$('[data-src]',v).forEach(b=>b.onclick=()=>{G.src=b.dataset.src;G.num=null;saveG();VIEWS.generator(v)});
  $('#gReal',v).onchange=e=>{G.onlyReal=e.target.checked;saveG();VIEWS.generator(v)};
  $$('[data-part]',v).forEach(b=>b.onclick=()=>genPart(b.dataset.part));
  $$('.num',v).forEach(b=>b.onclick=()=>{const n=+b.dataset.n;G.num=n;G.showAns=false;if(!G.cur[n]||!genPool(n).some(x=>x.id===G.cur[n]))G.cur[n]=rnd(genPool(n)).id;saveG();VIEWS.generator(v)});
  const an=$('#gAnother',v);if(an)an.onclick=()=>{const pool=genPool(G.num).filter(b=>b.id!==G.cur[G.num]);if(pool.length)G.cur[G.num]=rnd(pool).id;G.showAns=false;saveG();VIEWS.generator(v)};
  const ad=$('#gAdd',v);if(ad)ad.onclick=()=>{const id=G.cur[G.num];if(G.list.includes(id)){toast('Это задание уже в варианте');return}G.list.push(id);saveG();toast('Добавлено в вариант');VIEWS.generator(v)};
  const sa=$('#gAns',v);if(sa)sa.onclick=()=>{G.showAns=!G.showAns;VIEWS.generator(v)};
  $('#gTitle',v).oninput=e=>{G.title=e.target.value;saveG()};
  $$('[data-rm]',v).forEach(b=>b.onclick=()=>{G.list.splice(+b.dataset.rm,1);saveG();VIEWS.generator(v)});
  $$('[data-up]',v).forEach(b=>b.onclick=()=>{const j=+b.dataset.up;if(j>0){[G.list[j-1],G.list[j]]=[G.list[j],G.list[j-1]];saveG();VIEWS.generator(v)}});
  $$('[data-dn]',v).forEach(b=>b.onclick=()=>{const j=+b.dataset.dn;if(j<G.list.length-1){[G.list[j+1],G.list[j]]=[G.list[j],G.list[j+1]];saveG();VIEWS.generator(v)}});
  $('#gClear',v).onclick=()=>{G.list=[];G.title='';saveG();VIEWS.generator(v)};
  const mk=()=>({id:uid(),title:G.title||'Вариант от '+fmtDate(Date.now()),created:Date.now(),questions:G.list.map(id=>bankToQ(BANK.find(b=>b.id===id))).filter(Boolean),source:'generator'});
  $('#gStart',v).onclick=()=>{const t=mk();play({title:t.title,questions:t.questions,mode:'practice'})};
  $('#gPrint',v).onclick=()=>printTest(mk());
  $('#gSave',v).onclick=()=>{
    const doSave=()=>{if(!limitOk('tests'))return;const t=mk();App.data.tests.unshift(t);App.save();toast('Вариант сохранён в «Тестах»');G.list=[];G.title='';saveG();App.go('tests')};
    if(!App.user){App.pendingSave=doSave;needLogin();return}
    if(!App.isTeacher()){toast('Сохранять варианты может учитель');return}
    doSave();
  };
  typeset(v);
  showTip('gen','Привет! Я жираф Кьюди 🦒 Здесь собирают варианты из банка MathFort 9: выберите блок — я подберу задачи автоматически, или выбирайте задания вручную по номерам.');
};

/* ===================== ТЕСТЫ ===================== */
VIEWS.tests=v=>{
  const q=(App.tq||'').toLowerCase();
  const list=App.data.tests.filter(t=>!q||t.title.toLowerCase().includes(q));
  v.innerHTML=`<div class="toolbar"><input class="inp search" id="tSearch" placeholder="Найти вариант по названию…" value="${esc(App.tq||'')}"><span class="grow"></span>
    <span class="small muted">${App.isPro()?'':`Сохранено ${App.data.tests.length} из ${LIMITS.tests}`}</span>
    <button class="btn" id="tBank">🗄 Банк вопросов</button><button class="btn pri" id="tNew">＋ Собрать тест самостоятельно</button></div>
   ${list.length?`<div class="tlist">${list.map(t=>{const hw=App.data.homework.filter(h=>h.testId===t.id).length;const open=t.questions.filter(x=>x.type==='open').length;return `<div class="card tcard">
     <div class="row sp"><span class="pill">${t.questions.length} заданий</span><span class="small muted">${fmtDate(t.created)}</span></div>
     <h4>${esc(t.title)}</h4>
     <div class="small muted">${[...new Set(t.questions.map(x=>x.topic))].slice(0,5).map(esc).join(' · ')}</div>
     <div class="small muted">${open?`Развёрнутых задач: ${open} · `:''}${hw?`Выдано как ДЗ: ${hw}`:'Ещё не выдавался'}</div>
     <div class="acts"><button class="btn sm pri" data-a="play" data-id="${t.id}">▶ Пройти</button><button class="btn sm" data-a="lesson" data-id="${t.id}">Урок</button><button class="btn sm" data-a="hw" data-id="${t.id}">ДЗ</button><button class="btn sm" data-a="link" data-id="${t.id}">🔗 Ссылка</button><button class="btn sm" data-a="edit" data-id="${t.id}">✎</button><button class="btn sm" data-a="print" data-id="${t.id}">🖨</button><button class="btn sm" data-a="dup" data-id="${t.id}" title="Копия">⧉</button><button class="btn sm dan" data-a="del" data-id="${t.id}">🗑</button></div>
    </div>`}).join('')}</div>`
   :empty(q?'Ничего не найдено':'Нет сохранённых вариантов','Создайте вариант в генераторе и сохраните его — или соберите тест самостоятельно.',`<button class="btn pri" onclick="App.go('generator')">Перейти в генератор</button>`)}`;
  $('#tSearch',v).oninput=e=>{App.tq=e.target.value;const pos=e.target.selectionStart;VIEWS.tests(v);const s=$('#tSearch',v);s.focus();s.setSelectionRange(pos,pos)};
  $('#tNew',v).onclick=()=>{if(limitOk('tests'))editTest(null)};
  $('#tBank',v).onclick=()=>openBank(null);
  $$('[data-a]',v).forEach(b=>b.onclick=()=>{
    const t=App.data.tests.find(x=>x.id===b.dataset.id);if(!t)return;
    ({play:()=>play({title:t.title,questions:t.questions,mode:'practice'}),
      lesson:()=>startLesson(t.id),
      hw:()=>assignHW(t),
      link:()=>shareTest(t),
      edit:()=>editTest(t),
      print:()=>printTest(t),
      dup:()=>{if(!limitOk('tests'))return;const c=JSON.parse(JSON.stringify(t));c.id=uid();c.title+=' (копия)';c.created=Date.now();App.data.tests.unshift(c);App.save();VIEWS.tests(v)},
      del:()=>confirmBox(`Удалить «${esc(t.title)}»?`,()=>{App.data.tests=App.data.tests.filter(x=>x!==t);App.save();VIEWS.tests(v)})})[b.dataset.a]();
  });
  showTip('tests','Тесты можно сгенерировать из банка в разделе «Генератор» или собрать самостоятельно: свои вопросы с вариантами, коротким ответом или развёрнутым решением. Формулы пишутся в $...$, например $x^2+\\sqrt{2}$.');
};
function blankQ(){return {id:uid(),type:'choice',text:'',options:['','','',''],answer:'A',topic:'',pts:1,ans:'',sol:''}}
function editTest(t){
  const isNew=!t;
  const T=t?JSON.parse(JSON.stringify(t)):{id:uid(),title:'',created:Date.now(),questions:[blankQ()],source:'manual'};
  const m=modal(`<div class="mh"><h3>${isNew?'Новый тест':'Редактирование теста'}</h3><button class="xbtn" data-close>✕</button></div>
    <div class="mb"><label class="lb">Название</label><input class="inp" id="eTitle" value="${esc(T.title)}" placeholder="Например: Квадратные уравнения — проверочная">
    <div class="small muted" style="margin-top:8px">Формулы — в знаках доллара: <code>$\\dfrac{1}{2}$</code>, <code>$x^2$</code>, <code>$\\sqrt{5}$</code>. Для короткого ответа можно указать несколько верных вариантов через «|».</div>
    <div id="eList"></div>
    <div class="row" style="margin-top:12px"><button class="btn" id="eAdd">＋ Вопрос</button><button class="btn" id="eBank">🗄 Из банка MathFort 9</button></div></div>
    <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="eSave">Сохранить</button></div>`,{wide:true});
  function paint(){
    $('#eList',m).innerHTML=T.questions.map((q,j)=>`<div class="card" style="margin-top:12px" data-j="${j}">
      <div class="row sp"><b>Вопрос ${j+1}</b><div class="row"><select class="inp" data-f="type" style="width:auto;padding:6px 10px">
        <option value="choice" ${q.type==='choice'?'selected':''}>Выбор ответа</option><option value="text" ${q.type==='text'?'selected':''}>Короткий ответ</option><option value="open" ${q.type==='open'?'selected':''}>Развёрнутое решение</option></select>
        <button class="iconbtn" data-up title="Выше">▲</button><button class="iconbtn" data-dn title="Ниже">▼</button><button class="iconbtn" data-del title="Удалить" style="color:var(--no)">✕</button></div></div>
      <label class="lb">Условие</label><textarea class="inp" data-f="text" rows="2">${esc(q.text)}</textarea>
      ${q.type==='choice'?`<label class="lb">Варианты ответа (отметьте верный)</label>${q.options.map((o,k)=>`<div class="row" style="margin-bottom:6px;flex-wrap:nowrap"><input type="radio" name="r${q.id}" data-ans="${LETTERS[k]}" ${q.answer===LETTERS[k]?'checked':''} style="accent-color:var(--p);width:18px;height:18px"><b style="width:18px">${LETTERS[k]}</b><input class="inp" data-opt="${k}" value="${esc(o)}"></div>`).join('')}
        ${q.options.length<5?'<button class="btn sm" data-addopt>＋ вариант</button>':''}`:''}
      ${q.type==='text'?`<label class="lb">Правильный ответ</label><input class="inp" data-f="answer" value="${esc(q.answer||'')}" placeholder="например: 15 | 15,0">`:''}
      ${q.type==='open'?`<label class="lb">Ответ (для проверки)</label><input class="inp" data-f="ans" value="${esc(q.ans||'')}"><label class="lb">Баллы</label><input class="inp" type="number" min="1" max="20" data-f="pts" value="${q.pts||1}" style="width:100px">`:''}
      <div class="grid2"><div><label class="lb">Тема</label><input class="inp" data-f="topic" value="${esc(q.topic||'')}" list="topicList"></div>
      <div><label class="lb">Решение (необязательно)</label><input class="inp" data-f="sol" value="${esc(q.sol||'')}"></div></div>
    </div>`).join('')+`<datalist id="topicList">${TOPICS.map(t=>`<option value="${esc(t[0])}">`).join('')}</datalist>`;
    $$('[data-j]',m).forEach(c=>{
      const q=T.questions[+c.dataset.j];
      $$('[data-f]',c).forEach(i=>{i.oninput=i.onchange=()=>{const f=i.dataset.f;q[f]=f==='pts'?+i.value:i.value;if(f==='type'){if(q.type==='choice'&&!q.options)q.options=['','','',''];if(q.type==='choice'&&!LETTERS.includes(q.answer))q.answer='A';if(q.type==='text'&&LETTERS.includes(q.answer))q.answer='';paint()}}});
      $$('[data-opt]',c).forEach(i=>i.oninput=()=>{q.options[+i.dataset.opt]=i.value});
      $$('[data-ans]',c).forEach(i=>i.onchange=()=>{q.answer=i.dataset.ans});
      const ao=$('[data-addopt]',c);if(ao)ao.onclick=()=>{q.options.push('');paint()};
      $('[data-del]',c).onclick=()=>{T.questions.splice(+c.dataset.j,1);paint()};
      $('[data-up]',c).onclick=()=>{const j=+c.dataset.j;if(j>0){[T.questions[j-1],T.questions[j]]=[T.questions[j],T.questions[j-1]];paint()}};
      $('[data-dn]',c).onclick=()=>{const j=+c.dataset.j;if(j<T.questions.length-1){[T.questions[j+1],T.questions[j]]=[T.questions[j],T.questions[j+1]];paint()}};
    });
  }
  paint();
  $('#eAdd',m).onclick=()=>{T.questions.push(blankQ());paint();m.querySelector('.modal').scrollTop=1e6};
  $('#eBank',m).onclick=()=>openBank(b=>{T.questions.push(bankToQ(b));paint();toast('Добавлено: №'+b.num+' · '+b.topic)});
  $('#eSave',m).onclick=()=>{
    T.title=$('#eTitle',m).value.trim()||'Мой тест';
    T.questions=T.questions.filter(q=>q.text.trim());
    if(!T.questions.length){toast('Добавьте хотя бы один вопрос с условием');return}
    for(const q of T.questions){if(q.type==='choice'&&q.options.filter(o=>o.trim()).length<2){toast('В вопросе с выбором нужно минимум 2 варианта');return}if(q.type==='choice')q.options=q.options.map(o=>o.trim()?o:'—');if(!q.topic)q.topic='Разное'}
    const i=App.data.tests.findIndex(x=>x.id===T.id);if(i>=0)App.data.tests[i]=T;else App.data.tests.unshift(T);
    App.save();m.close();toast('Тест сохранён');if(App.route==='tests')VIEWS.tests($('#view'));
  };
}
function openBank(onPick){
  let topic='',src='all',q='',page=0;
  const m=modal(`<div class="mh"><h3>🗄 Банк вопросов MathFort 9</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="row" style="margin-bottom:10px"><input class="inp grow" id="bQ" placeholder="Поиск по тексту…"><select class="inp" id="bSrc" style="width:auto"><option value="all">Все источники</option><option value="T">Тренировочные</option><option value="C">Сборник</option></select></div>
   <div class="chips" id="bTopics" style="margin-bottom:12px"></div><div id="bList"></div></div>
   <div class="mf">${onPick?'':`<button class="btn pri" id="bToGen">Открыть генератор</button>`}<button class="btn" data-close>Готово</button></div>`,{wide:true});
  $('#bTopics',m).innerHTML=`<button class="chip sm on" data-t="">Все темы</button>`+TOPICS.map(([t,n])=>`<button class="chip" data-t="${esc(t)}">${esc(t)} <span class="muted small">${n}</span></button>`).join('');
  $$('#bTopics .chip',m).forEach(c=>{c.style.padding='6px 11px';c.onclick=()=>{topic=c.dataset.t;page=0;$$('#bTopics .chip',m).forEach(x=>x.classList.toggle('on',x===c));paint()}});
  $('#bQ',m).oninput=e=>{q=e.target.value.toLowerCase();page=0;paint()};
  $('#bSrc',m).onchange=e=>{src=e.target.value;page=0;paint()};
  const tg=$('#bToGen',m);if(tg)tg.onclick=()=>{m.close();App.go('generator')};
  function paint(){
    const all=BANK.filter(b=>(!topic||b.topic===topic)&&(src==='all'||b.src===src)&&(!q||b.text.toLowerCase().includes(q)));
    const items=all.slice(0,(page+1)*25);
    $('#bList',m).innerHTML=`<div class="small muted" style="margin-bottom:8px">Найдено: ${all.length}</div>`+items.map(b=>`<div class="pitem" style="margin-bottom:8px"><span class="n">${b.num}</span><div class="t" style="max-height:none"><div class="small muted">${esc(srcName(b))} · ${esc(b.topic)}</div>${b.text}</div>${onPick?`<button class="btn sm pri" data-pick="${b.id}">＋</button>`:`<button class="btn sm" data-gen="${b.id}" title="В предпросмотр генератора">＋ в вариант</button>`}</div>`).join('')+
      (all.length>items.length?`<button class="btn" id="bMore" style="width:100%">Показать ещё</button>`:'');
    $$('[data-pick]',m).forEach(x=>x.onclick=()=>{onPick(BANK.find(b=>b.id===x.dataset.pick));x.textContent='✓';x.disabled=true});
    $$('[data-gen]',m).forEach(x=>x.onclick=()=>{if(!G.list.includes(x.dataset.gen)){G.list.push(x.dataset.gen);saveG()}x.textContent='✓ добавлено';x.disabled=true});
    const mo=$('#bMore',m);if(mo)mo.onclick=()=>{page++;paint()};
    typeset($('#bList',m));
  }
  paint();
}
function printTest(t){
  const w=window.open('','_blank');
  if(!w){toast('Разрешите всплывающие окна для печати');return}
  const body=t.questions.map((q,j)=>`<div class="q"><b>${j+1}.</b> ${q.text}${q.type==='choice'?`<div class="o">${q.options.map((o,k)=>`<span>${LETTERS[k]}) ${o}</span>`).join('')}</div>`:q.type==='open'?'<div class="lines"></div>':'<div class="ln">Ответ: ________________</div>'}</div>`).join('');
  const key=t.questions.map((q,j)=>`<span>${j+1}) ${q.type==='choice'?q.answer:q.type==='text'?esc(String(q.answer).split('|')[0]):(q.ans||'см. решение')}</span>`).join('');
  w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${esc(t.title)}</title>
   <script>window.MathJax={tex:{inlineMath:[['$','$']]},startup:{pageReady:()=>MathJax.startup.defaultPageReady().then(()=>setTimeout(()=>print(),300))}}<\/script>
   <script src="${baseURL().replace(/[^/]*$/,"")}vendor/mathjax/tex-chtml.js"><\/script>
   <style>body{font-family:Arial,sans-serif;max-width:780px;margin:24px auto;color:#111;font-size:15px}h1{font-size:20px;margin:0}.hd{display:flex;justify-content:space-between;border-bottom:2px solid #6d28d9;padding-bottom:8px;margin-bottom:16px}.q{margin:0 0 16px;page-break-inside:avoid;line-height:1.7}.o{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin-top:6px}.lines{height:110px;border-bottom:1px dashed #999;background:repeating-linear-gradient(transparent,transparent 26px,#ddd 27px)}.key{page-break-before:always}.key span{display:inline-block;margin:4px 16px 4px 0}.f{color:#666;font-size:12px;margin-top:20px}</style></head>
   <body><div class="hd"><div><h1>${esc(t.title)}</h1><div>Ф.И. ученика: ______________________ Дата: ________</div></div><div style="text-align:right;color:#6d28d9;font-weight:bold">∎ ${SCHOOL}<br><span style="font-weight:normal;color:#666;font-size:12px">${esc(AUTHOR)}</span></div></div>
   ${body}<div class="key"><h1>Ответы — ${esc(t.title)}</h1>${key}</div><div class="f">Подготовлено на платформе ${SCHOOL}</div></body></html>`);
  w.document.close();
}
function testLink(t,extra={}){
  const pay={v:1,title:t.title,q:t.questions.map(q=>({id:q.id,type:q.type,text:q.text,options:q.options,answer:q.answer,topic:q.topic,pts:q.pts,ans:q.ans,sol:q.sol})),from:App.name(),tid:App.user?App.user.id:null,...extra};
  return baseURL()+'#t='+b64e(pay);
}
function shareTest(t){
  const link=testLink(t,{practice:1});
  const m=modal(`<div class="mh"><h3>🔗 Ссылка на тест</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><p class="small muted">Ученик откроет тест по ссылке без регистрации и сразу увидит, где ошибся. Чтобы собирать результаты, используйте «ДЗ» — тогда у каждого ученика будет своя ссылка и код результата.</p>
   <div class="linkbox" style="margin-top:12px"><input class="inp" readonly value="${esc(link)}"><button class="btn pri" id="sCopy">Копировать</button></div>
   <div class="row" style="margin-top:12px"><a class="btn" target="_blank" href="https://wa.me/?text=${encodeURIComponent(t.title+': '+link)}">WhatsApp</a><a class="btn" target="_blank" href="https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(t.title)}">Telegram</a></div></div>`);
  $('#sCopy',m).onclick=()=>copy(link,'Ссылка скопирована');
}

/* ===================== ОТКРЫТИЕ ССЫЛКИ УЧЕНИКОМ ===================== */
function openSharedLink(h){
  let pay;
  try{pay=b64d(h.replace(/^#(t|hw)=/,''))}catch(e){toast('Ссылка повреждена');location.hash='#/';return}
  renderSidebar();
  const v=$('#view');
  const me=App.user;
  const qs=pay.q.map(q=>({...q,src:''}));
  v.innerHTML=`<div class="card" style="max-width:620px;margin:30px auto;text-align:center">${giraffe({cls:'gir-wave'}).replace('<svg','<svg style="width:150px"')}
    <div class="small muted">${pay.hw?'Домашнее задание':'Тест'} от ${esc(pay.from||'учителя')}</div>
    <div class="h1" style="margin:4px 0 6px">${esc(pay.title)}</div>
    <div class="muted">${qs.length} заданий${pay.deadline?` · сдать до ${fmtDate(pay.deadline)}`:''}</div>
    ${pay.note?`<div class="solbox" style="text-align:left">${esc(pay.note)}</div>`:''}
    ${pay.hw&&!me?`<label class="lb" style="text-align:left">Ваше имя и фамилия</label><input class="inp" id="shName" value="${esc(pay.sname||'')}">`:''}
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn pri" id="shGo" style="padding:13px 30px">▶ Начать</button></div>
    ${!me?`<p class="small muted" style="margin-top:14px">Есть аккаунт ученика? <a style="cursor:pointer" onclick="openAuth('login','Войдите, чтобы результаты сохранились в вашем кабинете')">Войти</a></p>`:''}</div>`;
  $('#shGo',v).onclick=()=>{
    const sname=(me?App.name():($('#shName',v)||{}).value)||pay.sname||'Ученик';
    play({title:pay.title,questions:qs,mode:pay.hw?'test':'practice',retry:!pay.hw,
      onFinish:res=>{
        if(!pay.hw)return '';
        const code='QED1.'+b64e({hw:pay.hw,tid:pay.tid,name:sname,title:pay.title,res});
        const delivered=deliverResult(pay.tid,pay.hw,res,sname);
        if(me&&me.role==='student')saveStudentResult({title:pay.title,res,hw:pay.hw,from:pay.from});
        return delivered?`<div class="fb ok">Результат автоматически отправлен учителю ✓</div>`
          :`<div class="solbox" style="text-align:left"><b>Отправьте этот код учителю</b> (в WhatsApp/Telegram) — так он получит ваш результат:<div class="code" style="margin-top:8px">${code}</div><button class="btn sm pri" style="margin-top:8px" data-copy="${code}">Скопировать код</button></div>`;
      },
      onClose:()=>{location.hash='#/';}});
  };
}
// если учитель зарегистрирован на этом же устройстве — результат попадает к нему сразу
function deliverResult(tid,hwId,res,sname){
  if(!tid)return false;
  const d=store.get('data:'+tid,null);if(!d)return false;
  const h=(d.homework||[]).find(x=>x.id===hwId);if(!h)return false;
  h.result=res;h.status='submitted';h.submitted=Date.now();
  store.set('data:'+tid,d);
  if(App.user&&App.user.id===tid)App.data=App.loadData(tid);
  return true;
}
function saveStudentResult(r){if(!App.user||App.user.role!=='student'){App.pendingResult=r;return}App.data.results.unshift({id:uid(),...r,at:Date.now()});App.save()}

/* ===================== ДОМАШНИЕ ЗАДАНИЯ ===================== */
const stuName=s=>s?[s.last,s.first].filter(Boolean).join(' '):'—';
const getStu=id=>App.data.students.find(s=>s.id===id);
function assignHW(t){
  if(!App.data.students.length){toast('Сначала добавьте учеников (или «Тестового ученика»)');App.go('students');return}
  const d=new Date();d.setDate(d.getDate()+7);
  const m=modal(`<div class="mh"><h3>Задать как ДЗ</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="pill" style="margin-bottom:10px">${esc(t.title)} · ${t.questions.length} заданий</div>
   ${App.data.groups.length?`<label class="lb">Группы</label><div class="chips">${App.data.groups.map(g=>`<button class="chip" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>`:''}
   <label class="lb">Ученики</label><div style="max-height:220px;overflow:auto;border:1.5px solid var(--bd);border-radius:12px;padding:6px 10px">${App.data.students.map(s=>`<label class="chk" style="padding:6px 0"><input type="checkbox" value="${s.id}"><span>${esc(stuName(s))}${s.isTest?' <span class="pill gr">тест</span>':''}</span></label>`).join('')}</div>
   <div class="grid2"><div><label class="lb">Срок сдачи</label><input class="inp" type="date" id="hDue" value="${d.toISOString().slice(0,10)}"></div><div><label class="lb">Комментарий</label><input class="inp" id="hNote" placeholder="Например: повторить §12"></div></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="hGo">Выдать</button></div>`);
  $$('[data-g]',m).forEach(b=>b.onclick=()=>{const g=App.data.groups.find(x=>x.id===b.dataset.g);$$('input[type=checkbox]',m).forEach(c=>{if(g.studentIds.includes(c.value))c.checked=true});b.classList.add('on')});
  $('#hGo',m).onclick=()=>{
    const ids=$$('input[type=checkbox]:checked',m).map(c=>c.value);
    if(!ids.length){toast('Выберите учеников');return}
    const due=$('#hDue',m).value,note=$('#hNote',m).value.trim();
    const made=ids.map(sid=>{const h={id:uid(),testId:t.id,test:JSON.parse(JSON.stringify(t)),studentId:sid,created:Date.now(),deadline:due?new Date(due+'T23:59').getTime():null,note,status:'assigned',result:null,grade:'',comment:''};App.data.homework.unshift(h);return h});
    App.save();m.close();
    made.filter(h=>getStu(h.studentId)?.isTest).forEach(h=>simulateTestStudent(h));
    showHWLinks(made);
  };
}
function hwLink(h){const s=getStu(h.studentId);return testLink(h.test,{hw:h.id,sname:stuName(s),deadline:h.deadline,note:h.note})}
function showHWLinks(list){
  const m=modal(`<div class="mh"><h3>✓ Задание выдано</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><p class="small muted" style="margin-bottom:10px">Отправьте каждому ученику его ссылку. Если у ученика есть аккаунт на этой платформе (на этом устройстве) с тем же email — задание уже появилось в его кабинете. После решения ученик пришлёт код результата — вставьте его в «Домашние задания → Принять результат».</p>
   ${list.map(h=>{const s=getStu(h.studentId);return `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><b class="grow">${esc(stuName(s))}</b>${s&&s.isTest?'<span class="small muted">решит сам за ~10 сек 🤖</span>':`<button class="btn sm" data-l="${h.id}">Копировать ссылку</button>${s&&s.phone?`<a class="btn sm" target="_blank" href="https://wa.me/${s.phone.replace(/\D/g,'')}?text=${encodeURIComponent('Домашнее задание: '+h.test.title+'\n'+hwLink(h))}">WhatsApp</a>`:''}`}</div>`}).join('')}</div>
   <div class="mf"><button class="btn pri" data-close>Готово</button></div>`);
  $$('[data-l]',m).forEach(b=>b.onclick=()=>copy(hwLink(App.data.homework.find(h=>h.id===b.dataset.l)),'Ссылка скопирована'));
}
function simulateTestStudent(h){
  setTimeout(()=>{
    const d=store.get('data:'+App.user.id,null);if(!d)return;
    const hh=d.homework.find(x=>x.id===h.id);if(!hh||hh.status!=='assigned')return;
    const ans=hh.test.questions.map(q=>{const good=Math.random()<.72;
      if(q.type==='choice'){const wrong=LETTERS.slice(0,q.options.length).replace(q.answer,'');return {qid:q.id,topic:q.topic,given:good?q.answer:wrong[Math.floor(Math.random()*wrong.length)],ok:good}}
      if(q.type==='text')return {qid:q.id,topic:q.topic,given:good?String(q.answer).split('|')[0]:'?',ok:good};
      return {qid:q.id,topic:q.topic,given:good?'Решение в тетради, ответ: '+(q.ans||'').replace(/\$/g,''):'не успел(а)',ok:null}});
    hh.result={title:hh.test.title,at:Date.now(),time:300+Math.floor(Math.random()*900),total:ans.length,correct:ans.filter(a=>a.ok===true).length,pending:ans.filter(a=>a.ok==null).length,answers:ans};
    hh.status='submitted';hh.submitted=Date.now();
    store.set('data:'+App.user.id,d);App.data=d;
    toast('🤖 Тестовый ученик сдал «'+hh.test.title+'»');
    if(App.route==='homework')VIEWS.homework($('#view'));
  },9000);
}
const HW_ST={assigned:['Не сдано','am'],submitted:['Ждёт проверки',''],checked:['Проверено','ok']};
function hwScore(h){if(!h.result)return '—';const r=h.result;return `${r.correct}/${r.total}${r.pending?` <span class="small muted">(+${r.pending} на проверке)</span>`:''}`}
VIEWS.homework=v=>{
  const f=App.hwf||'all';
  const now=Date.now();
  const all=App.data.homework;
  const list=all.filter(h=>f==='all'||h.status===f||(f==='late'&&h.status==='assigned'&&h.deadline&&h.deadline<now));
  const cnt=k=>all.filter(h=>h.status===k).length;
  v.innerHTML=`<div class="toolbar"><div class="tabs" style="margin:0;border:none">${[['all','Все',all.length],['submitted','Ждут проверки',cnt('submitted')],['assigned','Не сдано',cnt('assigned')],['checked','Проверено',cnt('checked')],['late','Просрочено',all.filter(h=>h.status==='assigned'&&h.deadline&&h.deadline<now).length]].map(([k,t,n])=>`<button class="tab ${f===k?'on':''}" data-f="${k}">${t} <span class="muted">${n}</span></button>`).join('')}</div><span class="grow"></span><button class="btn" id="hwImp">📥 Принять результат по коду</button><button class="btn pri" onclick="App.go('tests')">＋ Задать ДЗ</button></div>
  ${list.length?`<div class="card" style="padding:6px 10px;overflow-x:auto"><table class="table"><thead><tr><th>Ученик</th><th>Работа</th><th>Выдано</th><th>Срок</th><th>Статус</th><th>Результат</th><th>Оценка</th><th></th></tr></thead><tbody>
   ${list.map(h=>{const s=getStu(h.studentId);const late=h.status==='assigned'&&h.deadline&&h.deadline<now;const st=HW_ST[h.status];return `<tr>
    <td><b>${esc(stuName(s))}</b></td><td>${esc(h.test.title)}${h.note?`<div class="small muted">${esc(h.note)}</div>`:''}</td><td class="small">${fmtDate(h.created)}</td>
    <td class="small">${h.deadline?fmtDate(h.deadline):'—'}</td><td><span class="pill ${late?'no':st[1]}">${late?'Просрочено':st[0]}</span></td><td>${hwScore(h)}</td><td><b>${esc(h.grade||'')}</b></td>
    <td style="white-space:nowrap">${h.status!=='assigned'?`<button class="btn sm pri" data-chk="${h.id}">${h.status==='checked'?'Открыть':'Проверить'}</button>`:`<button class="btn sm" data-lnk="${h.id}">🔗</button>`} <button class="btn sm dan" data-del="${h.id}">🗑</button></td></tr>`}).join('')}
   </tbody></table></div>`
   :empty('Нет домашних заданий','Нажмите «ДЗ» на любом варианте в «Тестах», чтобы отправить задание ученикам.',`<button class="btn pri" onclick="App.go('tests')">Перейти в Тесты</button>`)}`;
  $$('[data-f]',v).forEach(b=>b.onclick=()=>{App.hwf=b.dataset.f;VIEWS.homework(v)});
  $('#hwImp',v).onclick=importResult;
  $$('[data-lnk]',v).forEach(b=>b.onclick=()=>copy(hwLink(App.data.homework.find(h=>h.id===b.dataset.lnk)),'Ссылка для ученика скопирована'));
  $$('[data-chk]',v).forEach(b=>b.onclick=()=>checkHW(App.data.homework.find(h=>h.id===b.dataset.chk)));
  $$('[data-del]',v).forEach(b=>b.onclick=()=>confirmBox('Удалить это задание?',()=>{App.data.homework=App.data.homework.filter(h=>h.id!==b.dataset.del);App.save();VIEWS.homework(v)}));
  showTip('hw','Здесь все работы учеников: что ждёт проверки, что не сдано и что уже проверено. Тестовые вопросы проверяются автоматически, развёрнутые задачи — вами.');
};
function importResult(){
  const m=modal(`<div class="mh"><h3>📥 Принять результат</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><p class="small muted">Вставьте код, который прислал ученик (начинается с <b>QED1.</b>)</p><textarea class="inp" id="iCode" rows="4" placeholder="QED1.…"></textarea></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="iGo">Принять</button></div>`);
  $('#iGo',m).onclick=()=>{
    const raw=$('#iCode',m).value.trim().replace(/\s/g,'');
    if(!raw.startsWith('QED1.')){toast('Это не код результата');return}
    let p;try{p=b64d(raw.slice(5))}catch(e){toast('Код повреждён — попросите ученика скопировать его целиком');return}
    const h=App.data.homework.find(x=>x.id===p.hw);
    if(!h){toast('Задание не найдено — возможно, оно было удалено или выдано с другого аккаунта');return}
    h.result=p.res;h.status='submitted';h.submitted=Date.now();App.save();m.close();
    toast('Результат '+(p.name||'ученика')+' принят ✓');VIEWS.homework($('#view'));checkHW(h);
  };
}
function checkHW(h){
  const r=h.result;if(!r)return;
  const qs=h.test.questions;
  const m=modal(`<div class="mh"><h3>${esc(stuName(getStu(h.studentId)))} — ${esc(h.test.title)}</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="kpis"><div class="kpi"><b id="ckSc">${r.correct}/${r.total}</b><span>верно</span></div><div class="kpi"><b>${fmtTime(r.time||0)}</b><span>время</span></div><div class="kpi"><b>${fmtDate(r.at)}</b><span>сдано</span></div></div>
   ${qs.map((q,j)=>{const a=r.answers.find(x=>x.qid===q.id)||{};return `<div class="card" style="padding:12px;margin-top:8px"><div class="row sp"><b>${j+1}. <span class="small muted">${esc(q.topic)}</span></b>
     <div class="row"><button class="btn sm ${a.ok===true?'pri':''}" data-ok="${q.id}" data-v="1">✓</button><button class="btn sm ${a.ok===false?'dan':''}" data-ok="${q.id}" data-v="0">✗</button></div></div>
     <div class="qtext" style="font-size:.92rem">${q.text}</div>
     <div class="small" style="margin-top:6px">Ответ ученика: <b>${q.type==='choice'&&a.given?a.given+') '+(q.options[LETTERS.indexOf(a.given)]||''):esc(a.given||'— нет ответа —')}</b></div>
     <div class="small muted">Правильно: ${q.type==='choice'?q.answer+') '+q.options[LETTERS.indexOf(q.answer)]:q.type==='text'?esc(q.answer):(q.ans||'')}</div></div>`}).join('')}
   <div class="grid2"><div><label class="lb">Оценка / баллы</label><input class="inp" id="ckG" value="${esc(h.grade||'')}" placeholder="5 или 18/20"></div><div><label class="lb">Комментарий ученику</label><input class="inp" id="ckC" value="${esc(h.comment||'')}"></div></div></div>
   <div class="mf"><button class="btn" data-close>Закрыть</button><button class="btn pri" id="ckGo">Отметить как проверено</button></div>`,{wide:true});
  $$('[data-ok]',m).forEach(b=>b.onclick=()=>{
    let a=r.answers.find(x=>x.qid===b.dataset.ok);if(!a){a={qid:b.dataset.ok,given:null,ok:null};r.answers.push(a)}
    a.ok=b.dataset.v==='1';
    r.correct=r.answers.filter(x=>x.ok===true).length;r.pending=r.answers.filter(x=>x.ok==null).length;
    $$(`[data-ok="${b.dataset.ok}"]`,m).forEach(x=>{x.classList.remove('pri','dan');if(x===b)x.classList.add(a.ok?'pri':'dan')});
    $('#ckSc',m).textContent=`${r.correct}/${r.total}`;App.save();
  });
  $('#ckGo',m).onclick=()=>{h.grade=$('#ckG',m).value.trim()||`${r.correct}/${r.total}`;h.comment=$('#ckC',m).value.trim();h.status='checked';h.checked=Date.now();App.save();m.close();toast('Работа проверена ✓');if(App.route==='homework')VIEWS.homework($('#view'))};
}

/* ===================== УЧЕНИКИ ===================== */
VIEWS.students=v=>{
  const q=(App.sq||'').toLowerCase();
  const list=App.data.students.filter(s=>!q||stuName(s).toLowerCase().includes(q));
  v.innerHTML=`<div class="toolbar"><input class="inp search" id="sSearch" placeholder="Найти ученика…" value="${esc(App.sq||'')}"><span class="grow"></span>
   ${App.isPro()?'':`<span class="small muted">${App.data.students.filter(s=>!s.isTest).length} из ${LIMITS.students}</span>`}
   <button class="btn" id="sGroup">＋ Группа</button><button class="btn" id="sTest">Тестовый ученик</button><button class="btn pri" id="sAdd">＋ Добавить ученика</button></div>
   ${App.data.groups.length?`<div class="chips" style="margin-bottom:14px">${App.data.groups.map(g=>`<button class="chip" data-grp="${g.id}">👥 ${esc(g.name)} <span class="muted small">${g.studentIds.length}</span></button>`).join('')}</div>`:''}
   ${list.length?`<div class="card" style="padding:6px 10px;overflow-x:auto"><table class="table"><thead><tr><th>Ученик</th><th>Класс / цель</th><th>Расписание</th><th>ДЗ</th><th>Средний результат</th><th>Баланс</th></tr></thead><tbody>
    ${list.map(s=>{const st=stuStats(s);return `<tr data-s="${s.id}" style="cursor:pointer"><td><div class="stu"><div class="av">${esc((s.first||s.last||'?')[0])}</div><div><b>${esc(stuName(s))}</b>${s.isTest?' <span class="pill gr">тест</span>':''}<div class="small muted">${esc(s.email||s.phone||'')}</div></div></div></td>
     <td class="small">${esc(s.grade||'')}${s.goal?`<div class="muted">${esc(s.goal)}</div>`:''}</td><td class="small">${esc(s.schedule||'—')}</td>
     <td class="small">${st.hwDone}/${st.hwAll}</td><td style="min-width:120px">${st.avg==null?'<span class="muted small">нет данных</span>':`<div class="bar"><i style="width:${st.avg}%"></i></div><span class="small">${st.avg}%</span>`}</td>
     <td class="small"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance>0?'+':''}${st.balance.toLocaleString('ru')} ₸</b></td></tr>`}).join('')}</tbody></table></div>`
   :`<div class="empty">${giraffe({cls:'gir-wave'})}<h3>Пока нет учеников</h3><p>Нажмите «＋ Добавить ученика», чтобы добавить своего первого ученика</p></div>`}`;
  $('#sSearch',v).oninput=e=>{App.sq=e.target.value;const p=e.target.selectionStart;VIEWS.students(v);const s=$('#sSearch',v);s.focus();s.setSelectionRange(p,p)};
  $('#sAdd',v).onclick=()=>{if(limitOk('students'))editStudent(null)};
  $('#sTest',v).onclick=()=>{
    if(App.data.students.some(s=>s.isTest)){toast('Тестовый ученик уже есть');return}
    App.data.students.push({id:uid(),isTest:true,last:'Тестовый',first:'Ученик',grade:'9 класс',goal:'Попробовать все функции',schedule:'Пн, Ср 17:00',price:5000,payments:[],created:Date.now()});
    App.save();toast('Тестовый ученик добавлен 🤖 — он сам решает ДЗ и участвует в уроках');VIEWS.students(v);
  };
  $('#sGroup',v).onclick=()=>editGroup(null);
  $$('[data-grp]',v).forEach(b=>b.onclick=()=>editGroup(App.data.groups.find(g=>g.id===b.dataset.grp)));
  $$('[data-s]',v).forEach(r=>r.onclick=()=>studentCard(getStu(r.dataset.s)));
  showTip('stu','Нет реального ученика под рукой? Нажмите «Тестовый ученик» — так можно попробовать все функции платформы: он сам решает домашние задания и участвует в уроках.');
};
function stuStats(s){
  const hw=App.data.homework.filter(h=>h.studentId===s.id);
  const done=hw.filter(h=>h.result);
  const pcts=done.map(h=>Math.round(h.result.correct/Math.max(1,h.result.total)*100));
  const ls=App.data.lessons.filter(l=>l.parts.some(p=>p.sid===s.id));
  ls.forEach(l=>{const p=l.parts.find(p=>p.sid===s.id);const n=p.marks.filter(x=>x!=null).length;if(n)pcts.push(Math.round(p.marks.filter(x=>x===1).length/n*100))});
  const lessonsDone=App.data.events.filter(e=>e.type==='lesson'&&e.studentId===s.id&&e.start<Date.now()).length;
  const paid=(s.payments||[]).reduce((a,p)=>a+(+p.amount||0),0);
  return {hwAll:hw.length,hwDone:done.length,avg:pcts.length?Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length):null,pcts,lessonsDone,paid,balance:paid-lessonsDone*(+s.price||0)};
}
function editStudent(s){
  const S=s?{...s}:{id:uid(),last:'',first:'',mid:'',grade:'9 класс',email:'',phone:'',goal:'',schedule:'',price:'',notes:'',payments:[],created:Date.now()};
  const f=(k,l,ph='',type='text')=>`<div><label class="lb">${l}</label><input class="inp" data-k="${k}" type="${type}" value="${esc(S[k]??'')}" placeholder="${ph}"></div>`;
  const m=modal(`<div class="mh"><h3>${s?'Ученик':'Новый ученик'}</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="grid2">${f('last','Фамилия','Иванов')}${f('first','Имя','Арман')}${f('grade','Класс','9 класс')}${f('goal','Цель подготовки','Итоговая аттестация, 5')}${f('email','Email ученика','для связи с его кабинетом','email')}${f('phone','Телефон / WhatsApp','+7 7…')}${f('schedule','Расписание','Пн, Чт 18:00')}${f('price','Стоимость занятия, ₸','5000','number')}</div>
   <label class="lb">Заметки</label><textarea class="inp" data-k="notes" rows="2">${esc(S.notes||'')}</textarea>
   <p class="small muted" style="margin-top:8px">Если ученик зарегистрируется на платформе с этим email, домашние задания и сообщения появятся у него в кабинете автоматически.</p></div>
   <div class="mf">${s?'<button class="btn dan" id="stDel">Удалить</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="stSave">Сохранить</button></div>`);
  $('#stSave',m).onclick=()=>{
    $$('[data-k]',m).forEach(i=>S[i.dataset.k]=i.value.trim());
    if(!S.first&&!S.last){toast('Введите имя ученика');return}
    S.email=(S.email||'').toLowerCase();
    const i=App.data.students.findIndex(x=>x.id===S.id);if(i>=0)App.data.students[i]=S;else App.data.students.push(S);
    App.save();m.close();toast('Сохранено');route();
  };
  const del=$('#stDel',m);if(del)del.onclick=()=>confirmBox(`Удалить ученика ${esc(stuName(s))}? Его ДЗ тоже будут удалены.`,()=>{App.data.students=App.data.students.filter(x=>x.id!==s.id);App.data.homework=App.data.homework.filter(h=>h.studentId!==s.id);App.data.groups.forEach(g=>g.studentIds=g.studentIds.filter(x=>x!==s.id));App.save();closeModals();route()});
}
function editGroup(g){
  const G2=g?{...g,studentIds:[...g.studentIds]}:{id:uid(),name:'',studentIds:[]};
  const m=modal(`<div class="mh"><h3>${g?'Группа':'Новая группа'}</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><label class="lb">Название</label><input class="inp" id="gName" value="${esc(G2.name)}" placeholder="9А — подготовка к экзамену">
   <label class="lb">Ученики</label>${App.data.students.length?App.data.students.map(s=>`<label class="chk" style="padding:5px 0"><input type="checkbox" value="${s.id}" ${G2.studentIds.includes(s.id)?'checked':''}><span>${esc(stuName(s))}</span></label>`).join(''):'<p class="small muted">Сначала добавьте учеников</p>'}</div>
   <div class="mf">${g?'<button class="btn dan" id="gDel">Удалить</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="gSave">Сохранить</button></div>`);
  $('#gSave',m).onclick=()=>{G2.name=$('#gName',m).value.trim()||'Группа';G2.studentIds=$$('input:checked',m).map(c=>c.value);const i=App.data.groups.findIndex(x=>x.id===G2.id);if(i>=0)App.data.groups[i]=G2;else App.data.groups.push(G2);App.save();m.close();route()};
  const d=$('#gDel',m);if(d)d.onclick=()=>{App.data.groups=App.data.groups.filter(x=>x.id!==g.id);App.save();m.close();route()};
}
function studentCard(s,tab='profile'){
  const st=stuStats(s);
  const hw=App.data.homework.filter(h=>h.studentId===s.id);
  const ev=App.data.events.filter(e=>e.studentId===s.id).sort((a,b)=>b.start-a.start);
  const ls=App.data.lessons.filter(l=>l.parts.some(p=>p.sid===s.id));
  // статистика по темам
  const topics={};
  hw.filter(h=>h.result).forEach(h=>h.result.answers.forEach(a=>{if(a.ok==null)return;const t=a.topic||h.test.questions.find(q=>q.id===a.qid)?.topic||'Разное';topics[t]=topics[t]||[0,0];topics[t][1]++;if(a.ok)topics[t][0]++}));
  const tabs=[['profile','Профиль'],['lessons','Занятия'],['hw','ДЗ'],['pay','Оплаты'],['stats','Статистика']];
  let body='';
  if(tab==='profile')body=`<div class="kpis"><div class="kpi"><b>${st.lessonsDone}</b><span>занятий проведено</span></div><div class="kpi"><b>${st.hwDone}/${st.hwAll}</b><span>ДЗ сдано</span></div><div class="kpi"><b>${st.avg==null?'—':st.avg+'%'}</b><span>средний результат</span></div><div class="kpi"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance.toLocaleString('ru')} ₸</b><span>баланс</span></div></div>
    <table class="table"><tr><td class="muted">Класс</td><td>${esc(s.grade||'—')}</td></tr><tr><td class="muted">Цель</td><td>${esc(s.goal||'—')}</td></tr><tr><td class="muted">Расписание</td><td>${esc(s.schedule||'—')}</td></tr><tr><td class="muted">Контакты</td><td>${esc([s.email,s.phone].filter(Boolean).join(' · ')||'—')}</td></tr><tr><td class="muted">Стоимость</td><td>${s.price?(+s.price).toLocaleString('ru')+' ₸':'—'}</td></tr><tr><td class="muted">Заметки</td><td style="white-space:pre-wrap">${esc(s.notes||'—')}</td></tr></table>`;
  if(tab==='lessons')body=(ev.length||ls.length)?`${ev.map(e=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span class="pill ${e.start<Date.now()?'ok':''}">${e.start<Date.now()?'проведено':'запланировано'}</span><b>${fmtDT(e.start)}</b><span class="grow">${esc(e.topic||e.title||'Занятие')}</span><span class="small muted">${e.dur} мин</span></div>`).join('')}
    ${ls.map(l=>{const p=l.parts.find(p=>p.sid===s.id);return `<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span class="pill">живой урок</span><b>${fmtDT(l.at)}</b><span class="grow">${esc(l.title)}</span><span class="small">${p.marks.filter(x=>x===1).length}/${p.marks.length}</span></div>`}).join('')}`
    :'<p class="muted">Занятий пока нет. Добавьте их в «Календаре».</p>';
  if(tab==='hw')body=hw.length?hw.map(h=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><span class="pill ${HW_ST[h.status][1]}">${HW_ST[h.status][0]}</span><b class="grow">${esc(h.test.title)}</b><span>${hwScore(h)}</span><b>${esc(h.grade||'')}</b></div>`).join(''):'<p class="muted">Домашних заданий пока нет.</p>';
  if(tab==='pay')body=`<div class="kpis"><div class="kpi"><b>${st.paid.toLocaleString('ru')} ₸</b><span>оплачено</span></div><div class="kpi"><b>${(st.lessonsDone*(+s.price||0)).toLocaleString('ru')} ₸</b><span>стоимость проведённых занятий</span></div><div class="kpi"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance.toLocaleString('ru')} ₸</b><span>${st.balance<0?'долг':'аванс'}</span></div></div>
    <div class="row"><input class="inp" id="pAmt" type="number" placeholder="Сумма, ₸" style="max-width:150px" value="${s.price||''}"><input class="inp" id="pDate" type="date" style="max-width:170px" value="${new Date().toISOString().slice(0,10)}"><input class="inp grow" id="pNote" placeholder="Комментарий (Kaspi, наличные…)"><button class="btn pri" id="pAdd">＋ Оплата</button></div>
    <div style="margin-top:10px">${(s.payments||[]).slice().reverse().map((p,j)=>`<div class="row" style="padding:7px 0;border-bottom:1px solid var(--bd)"><b>${fmtDate(p.date)}</b><span class="grow">${esc(p.note||'')}</span><b style="color:var(--ok)">+${(+p.amount).toLocaleString('ru')} ₸</b><button class="btn sm ghost" data-pdel="${s.payments.length-1-j}">✕</button></div>`).join('')||'<p class="muted small">Оплат пока нет</p>'}</div>`;
  if(tab==='stats'){const tk=Object.entries(topics).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
    body=`<div class="ttl">Динамика результатов</div>${st.pcts.length>1?sparkline(st.pcts):'<p class="muted small">Нужно минимум два результата (ДЗ или урока)</p>'}
    <div class="ttl" style="margin-top:16px">По темам (сначала слабые)</div>${tk.length?tk.map(([t,[ok,n]])=>{const p=Math.round(ok/n*100);return `<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><span style="width:170px" class="small"><b>${esc(t)}</b></span><div class="bar grow"><i style="width:${p}%;${p<50?'background:#ef4444':p<75?'background:#f59e0b':''}"></i></div><span class="small" style="width:70px;text-align:right">${ok}/${n} · ${p}%</span></div>`}).join(''):'<p class="muted small">Появится после первых проверенных ДЗ</p>'}`}
  const m=modal(`<div class="mh"><div class="stu"><div class="av" style="width:46px;height:46px;font-size:1.2rem">${esc((s.first||'?')[0])}</div><div><h3>${esc(stuName(s))}</h3><div class="small muted">${esc(s.grade||'')}</div></div></div><span class="grow"></span><button class="btn sm" id="scEdit">✎ Изменить</button><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="tabs">${tabs.map(([k,t])=>`<button class="tab ${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div>${body}</div>
   <div class="mf"><button class="btn" id="scMsg">💬 Написать</button><button class="btn" id="scCal">＋ Занятие</button><button class="btn pri" data-close>Готово</button></div>`,{wide:true});
  $$('[data-t]',m).forEach(b=>b.onclick=()=>{m.remove();studentCard(s,b.dataset.t)});
  $('#scEdit',m).onclick=()=>{m.remove();editStudent(s)};
  $('#scMsg',m).onclick=()=>{m.remove();App.chat=s.id;App.go('messages')};
  $('#scCal',m).onclick=()=>{m.remove();editEvent(null,{type:'lesson',studentId:s.id})};
  const pa=$('#pAdd',m);if(pa)pa.onclick=()=>{const a=+$('#pAmt',m).value;if(!a){toast('Введите сумму');return}s.payments=s.payments||[];s.payments.push({amount:a,date:new Date($('#pDate',m).value).getTime()||Date.now(),note:$('#pNote',m).value.trim()});App.save();m.remove();studentCard(s,'pay')};
  $$('[data-pdel]',m).forEach(b=>b.onclick=()=>{s.payments.splice(+b.dataset.pdel,1);App.save();m.remove();studentCard(s,'pay')});
}
function sparkline(arr){
  const w=560,h=120,n=arr.length;const pts=arr.map((v,i)=>[20+i*(w-40)/Math.max(1,n-1),h-15-(v/100)*(h-30)]);
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:560px;background:var(--pp);border-radius:12px"><line x1="20" x2="${w-20}" y1="${h-15-.5*(h-30)}" y2="${h-15-.5*(h-30)}" stroke="#ddd6fe" stroke-dasharray="4"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--p)" stroke-width="3" stroke-linejoin="round"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="var(--p)" stroke-width="2.5"/><text x="${p[0]}" y="${p[1]-10}" font-size="11" text-anchor="middle" fill="#5b21b6" font-weight="700">${arr[i]}%</text>`).join('')}</svg>`;
}

/* ===================== УРОКИ (живой мониторинг) ===================== */
let liveTick=null;
function startLesson(testId){
  if(!needTeacher())return;
  if(App.data.live&&!confirm('Уже идёт урок. Завершить его и начать новый?'))return App.go('lessons');
  const t=testId?App.data.tests.find(x=>x.id===testId):null;
  const choose=()=>{
    const m=modal(`<div class="mh"><h3>▶ Начать урок</h3><button class="xbtn" data-close>✕</button></div>
     <div class="mb"><label class="lb">Тест</label><select class="inp" id="lT"><option value="">Без теста (добавлю по ходу)</option>${App.data.tests.map(x=>`<option value="${x.id}" ${t&&t.id===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select>
     <label class="lb">Кто на уроке</label>${App.data.students.length?`<div style="max-height:220px;overflow:auto">${App.data.students.map(s=>`<label class="chk" style="padding:5px 0"><input type="checkbox" value="${s.id}" checked><span>${esc(stuName(s))}${s.isTest?' 🤖':''}</span></label>`).join('')}</div>`:'<p class="small muted">Учеников пока нет — можно добавить их позже или пригласить по ссылке.</p>'}</div>
     <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="lGo">Начать</button></div>`);
    $('#lGo',m).onclick=()=>{
      const tt=App.data.tests.find(x=>x.id===$('#lT',m).value);
      const qs=tt?JSON.parse(JSON.stringify(tt.questions)):[];
      App.data.live={id:uid(),testId:tt?tt.id:null,title:tt?tt.title:'Урок',questions:qs,startedAt:Date.now(),timer:{run:false,acc:0,since:0},
        parts:$$('input:checked',m).map(c=>{const s=getStu(c.value);return {sid:s.id,name:stuName(s),isTest:!!s.isTest,marks:qs.map(()=>null),cur:0}}),collapsed:false};
      App.save();m.close();App.go('lessons');if(App.route==='lessons')route();
    };
  };
  choose();
}
function liveSecs(L){return Math.floor((L.timer.acc+(L.timer.run?Date.now()-L.timer.since:0))/1000)}
VIEWS.lessons=v=>{
  clearInterval(liveTick);
  const L=App.data.live;
  if(!L){
    v.innerHTML=`<div class="row sp" style="margin-bottom:14px"><span></span><button class="btn pri" onclick="startLesson()">▷ Начать урок</button></div>
     <div class="card feat"><div style="text-align:center">${giraffe({pointer:true,cls:'gir-wave'}).replace('<svg','<svg style="width:200px"')}</div>
     <div><div class="h1" style="margin-bottom:14px">Мониторинг урока в реальном времени</div><div class="fgrid">
      <div class="fitem"><div class="ic">📊</div><div><h5>Живой прогресс</h5><p>прогресс-бар и точки по каждому ученику</p></div></div>
      <div class="fitem"><div class="ic">⏱</div><div><h5>Таймер урока</h5><p>старт, пауза, сброс — у всех на виду</p></div></div>
      <div class="fitem"><div class="ic">＋</div><div><h5>Задания на ходу</h5><p>добавляйте задания прямо во время урока</p></div></div>
      <div class="fitem"><div class="ic">✎</div><div><h5>Проверка вручную</h5><p>ставьте ✓ и ✗ сразу по ходу урока</p></div></div></div></div></div>
     <div class="ttl" style="margin-top:20px">2 способа начать урок</div>
     <div class="grid2"><div class="card"><div style="font-size:1.6rem">📄</div><h4 style="margin:6px 0">Из своего теста</h4><p class="small muted">Откройте вариант в «Тестах» и нажмите «Урок» — тест сразу прикреплён.</p><a style="cursor:pointer;font-weight:800" onclick="App.go('tests')">Перейти в Тесты →</a></div>
      <div class="card"><div style="font-size:1.6rem">▶</div><h4 style="margin:6px 0">Прямо сейчас</h4><p class="small muted">Жмите «Начать урок» вверху, без теста — добавьте его в любой момент.</p><a style="cursor:pointer;font-weight:800;color:var(--ok)" onclick="startLesson()">Начать урок</a></div></div>
     <div class="card small" style="margin-top:14px">👥 Любым способом — приглашайте учеников ссылкой или отмечайте их ответы прямо с экрана мониторинга.</div>
     ${App.data.lessons.length?`<div class="ttl" style="margin-top:20px">Прошедшие уроки</div><div class="card" style="padding:6px 12px">${App.data.lessons.slice(0,15).map(l=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><b>${fmtDT(l.at)}</b><span class="grow">${esc(l.title)}</span><span class="small muted">${l.parts.length} уч. · ${fmtTime(l.dur||0)}</span></div>`).join('')}</div>`:''}`;
    return;
  }
  const qn=L.questions.length;
  v.innerHTML=`<div class="toolbar"><button class="btn pri" id="lvInv">✈ Пригласить на урок</button><span class="grow"></span><button class="btn" id="lvCol">${L.collapsed?'Показать задания':'Свернуть задания'}</button><button class="btn dan" id="lvEnd">Завершить</button></div>
   <div class="live" style="${L.collapsed?'grid-template-columns:1fr':''}"><div class="card">
    <div class="row sp"><b style="font-size:1.1rem">${esc(L.title)}</b><div class="row"><span class="timer" id="lvT">${fmtTime(liveSecs(L))}</span><button class="iconbtn" id="lvPlay">${L.timer.run?'⏸':'▶'}</button><button class="iconbtn" id="lvRst">↺</button></div>
     <b>${L.parts.filter(p=>p.marks.length&&p.marks.every(x=>x!=null)).length}<span class="muted">/${L.parts.length} завершили</span></b></div>
    <div id="lvRows" style="margin-top:8px">${L.parts.length?L.parts.map((p,pi)=>{const ok=p.marks.filter(x=>x===1).length;const done=p.marks.filter(x=>x!=null).length;return `<div class="prow"><div class="nm">${esc(p.name)}${p.isTest?' 🤖':''}<div class="bar" style="margin-top:4px"><i style="width:${qn?done/qn*100:0}%"></i></div></div>
      <div class="dots">${p.marks.map((mk,j)=>`<button class="dot ${mk===1?'ok':mk===0?'no':''} ${!p.isTest&&j===p.cur?'cur':''}" data-p="${pi}" data-j="${j}" title="Задание ${j+1}: нажмите, чтобы отметить ✓/✗">${j+1}</button>`).join('')||'<span class="small muted">добавьте задания →</span>'}</div><div class="sc">${ok}/${qn}</div></div>`}).join('')
     :'<p class="muted" style="padding:20px 0;text-align:center">Никто ещё не начал. Добавьте учеников: «Пригласить на урок».</p>'}</div>
    <p class="small muted" style="margin-top:10px">Нажимайте на номер задания у ученика: пусто → ✓ → ✗. Тестовый ученик 🤖 решает сам.</p></div>
   ${L.collapsed?'':`<div class="card">${qn?`<div class="row sp" style="margin-bottom:8px"><b>Задания урока</b><button class="btn sm" id="lvAdd">＋ Задание</button></div><div class="plist" style="max-height:60vh">${L.questions.map((q,j)=>`<div class="pitem"><span class="n">${j+1}</span><div class="t" style="max-height:none">${q.text}${q.type==='choice'?`<div class="small muted" style="margin-top:4px">Ответ: ${q.answer}) ${q.options[LETTERS.indexOf(q.answer)]}</div>`:q.ans?`<div class="small muted">Ответ: ${q.ans}</div>`:''}</div></div>`).join('')}</div>`
     :`<div class="empty" style="padding:24px 10px"><h3>Тест ещё не добавлен</h3><p class="small">Урок идёт без теста — прикрепите вариант, когда будете готовы</p><div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" id="lvAttach">＋ Добавить тест</button><button class="btn" id="lvAdd">＋ Задание из банка</button></div></div>`}</div>`}</div>`;
  const save=()=>{App.save()};
  $('#lvPlay',v).onclick=()=>{const T=L.timer;if(T.run){T.acc+=Date.now()-T.since;T.run=false}else{T.since=Date.now();T.run=true}save();VIEWS.lessons(v)};
  $('#lvRst',v).onclick=()=>{L.timer={run:false,acc:0,since:0};save();VIEWS.lessons(v)};
  $('#lvCol',v).onclick=()=>{L.collapsed=!L.collapsed;save();VIEWS.lessons(v)};
  $('#lvEnd',v).onclick=()=>confirmBox('Завершить урок? Результаты сохранятся в карточках учеников.',()=>{
    App.data.lessons.unshift({id:L.id,title:L.title,at:L.startedAt,dur:liveSecs(L),q:L.questions.length,parts:L.parts.map(p=>({sid:p.sid,marks:p.marks}))});
    App.data.live=null;save();toast('Урок завершён и сохранён');VIEWS.lessons(v)},'Завершить');
  $('#lvInv',v).onclick=()=>{
    const notIn=App.data.students.filter(s=>!L.parts.some(p=>p.sid===s.id));
    const link=L.questions.length?testLink({title:L.title,questions:L.questions},{practice:1}):'';
    const m=modal(`<div class="mh"><h3>Пригласить на урок</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
      ${link?`<label class="lb">Ссылка на задания урока</label><div class="linkbox"><input class="inp" readonly value="${esc(link)}"><button class="btn pri" id="ivC">Копировать</button></div><p class="small muted" style="margin-top:6px">Ученики решают по ссылке, а вы отмечаете их ответы здесь (или они называют ответы вслух).</p>`:'<p class="small muted">Добавьте тест, чтобы появилась ссылка на задания.</p>'}
      <label class="lb">Добавить учеников на урок</label>${notIn.length?notIn.map(s=>`<label class="chk" style="padding:5px 0"><input type="checkbox" value="${s.id}"><span>${esc(stuName(s))}</span></label>`).join(''):'<p class="small muted">Все ученики уже на уроке</p>'}
      <label class="lb">или гость</label><input class="inp" id="ivG" placeholder="Имя гостя"></div>
      <div class="mf"><button class="btn pri" id="ivAdd">Добавить</button></div>`);
    const c=$('#ivC',m);if(c)c.onclick=()=>copy(link);
    $('#ivAdd',m).onclick=()=>{$$('input:checked',m).forEach(x=>{const s=getStu(x.value);L.parts.push({sid:s.id,name:stuName(s),isTest:!!s.isTest,marks:L.questions.map(()=>null),cur:0})});const g=$('#ivG',m).value.trim();if(g)L.parts.push({sid:'guest-'+uid(),name:g,marks:L.questions.map(()=>null),cur:0});save();m.close();VIEWS.lessons(v)};
  };
  const addQ=b=>{L.questions.push(bankToQ(b));L.parts.forEach(p=>p.marks.push(null));save();toast('Задание добавлено в урок');VIEWS.lessons(v)};
  const ad=$('#lvAdd',v);if(ad)ad.onclick=()=>openBank(addQ);
  const at=$('#lvAttach',v);if(at)at.onclick=()=>{
    if(!App.data.tests.length){toast('Сначала сохраните тест в генераторе');return}
    const m=modal(`<div class="mh"><h3>Прикрепить тест</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${App.data.tests.map(t=>`<div class="row" style="padding:8px 0;border-bottom:1px solid var(--bd)"><b class="grow">${esc(t.title)}</b><button class="btn sm pri" data-t="${t.id}">Выбрать</button></div>`).join('')}</div>`);
    $$('[data-t]',m).forEach(b=>b.onclick=()=>{const t=App.data.tests.find(x=>x.id===b.dataset.t);L.testId=t.id;L.title=t.title;L.questions=L.questions.concat(JSON.parse(JSON.stringify(t.questions)));L.parts.forEach(p=>{while(p.marks.length<L.questions.length)p.marks.push(null)});save();m.close();VIEWS.lessons(v)});
  };
  $$('.dot[data-p]',v).forEach(d=>d.onclick=()=>{const p=L.parts[+d.dataset.p],j=+d.dataset.j;p.marks[j]=p.marks[j]==null?1:p.marks[j]===1?0:null;p.cur=Math.min(j+1,qn-1);save();VIEWS.lessons(v)});
  typeset(v);
  // тик таймера и симуляция тестового ученика
  liveTick=setInterval(()=>{
    if(App.route!=='lessons'||!App.data.live){clearInterval(liveTick);return}
    const t=$('#lvT');if(t)t.textContent=fmtTime(liveSecs(L));
    const now=Date.now();
    let ch=false;
    L.parts.filter(p=>p.isTest).forEach(p=>{const j=p.marks.findIndex(x=>x==null);if(j>=0&&(!p.next||now>p.next)){if(p.next){p.marks[j]=Math.random()<.7?1:0;ch=true}p.next=now+4000+Math.random()*5000}});
    if(ch){save();VIEWS.lessons(v)}
  },1000);
  showTip('live','Отмечайте ответы учеников, нажимая на номера заданий. Таймер виден всем, а задания можно добавлять прямо по ходу урока.');
};

/* ===================== ДОСКА ===================== */
VIEWS.board=v=>{
  const B=App.data.boards;
  v.innerHTML=`<div class="toolbar"><span class="grow"></span><span class="small"><b>${App.isPro()?`Создано ${B.length}`:`Создано ${B.length} из ${LIMITS.boards}`}</b></span><button class="btn pri" id="bNew">＋ Новая доска</button></div>
   ${B.length?`<div class="bthumbs">${B.map(b=>`<div class="card bthumb" data-b="${b.id}"><div class="pv" style="${b.pages[0]?`background-image:url(${b.pages[0]}),linear-gradient(#f3f1fa 1px,transparent 1px),linear-gradient(90deg,#f3f1fa 1px,transparent 1px);background-size:contain,20px 20px,20px 20px`:''}"></div><div class="row sp"><b>${esc(b.title)}</b><span class="small muted">${b.pages.length} лист.</span></div><div class="row sp"><span class="small muted">${fmtDate(b.updated||b.created)}</span><button class="btn sm dan" data-del="${b.id}">🗑</button></div></div>`).join('')}</div>`
   :`<div class="card">${empty('Здесь пока пусто','Создайте первую доску — это блокнот из листов, на которых можно рисовать, объяснять и сохранять конспект урока.')}</div>`}`;
  $('#bNew',v).onclick=()=>{if(!limitOk('boards'))return;const b={id:uid(),title:'Доска '+(B.length+1),pages:[null],created:Date.now(),bg:'grid'};B.unshift(b);App.save();openBoard(b)};
  $$('[data-b]',v).forEach(c=>c.onclick=e=>{if(e.target.closest('[data-del]'))return;openBoard(B.find(b=>b.id===c.dataset.b))});
  $$('[data-del]',v).forEach(x=>x.onclick=()=>confirmBox('Удалить доску?',()=>{App.data.boards=B.filter(b=>b.id!==x.dataset.del);App.save();VIEWS.board(v)}));
};
function openBoard(b){
  const W=1600,H=1000;
  let page=0,tool='pen',color='#1e1338',size=4,undo=[],drawing=false,start=null,snap=null,pts=null;
  const el=document.createElement('div');el.className='bwrap';
  const COLORS=['#1e1338','#7c3aed','#dc2626','#16a34a','#2563eb','#f59e0b','#ec4899','#ffffff'];
  el.innerHTML=`<div class="btop">
    <button class="btn sm" id="bkBack">← Назад</button><input class="inp" id="bkTitle" value="${esc(b.title)}" style="width:170px;padding:6px 10px;background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">
    <span style="width:8px"></span>
    ${[['pen','✏️ Ручка'],['hl','🖍 Маркер'],['line','／ Линия'],['rect','▭'],['ell','◯'],['arrow','→'],['text','T'],['eraser','🧽 Ластик']].map(([k,t])=>`<button class="btn sm ${k===tool?'on':''}" data-tool="${k}">${t}</button>`).join('')}
    <span style="width:6px"></span>${COLORS.map(c=>`<span class="cdot ${c===color?'on':''}" data-c="${c}" style="background:${c};${c==='#ffffff'?'box-shadow:inset 0 0 0 1px #999':''}"></span>`).join('')}
    <select id="bkSz" class="inp" style="width:auto;padding:5px 8px;background:#2d1f52;color:#fff;border-color:rgba(255,255,255,.2)"><option value="2">тонко</option><option value="4" selected>средне</option><option value="8">толсто</option><option value="16">очень</option></select>
    <span class="grow"></span>
    <button class="btn sm" id="bkUndo">↶</button><button class="btn sm" id="bkGrid">▦ Сетка</button><button class="btn sm" id="bkClr">Очистить</button><button class="btn sm" id="bkPng">⬇ PNG</button>
    <button class="btn sm" id="bkPrev">◀</button><span id="bkPg" class="small" style="min-width:56px;text-align:center"></span><button class="btn sm" id="bkNext">▶</button><button class="btn sm" id="bkAdd">＋ Лист</button><button class="btn sm" id="bkDelP">🗑 Лист</button></div>
   <div class="bstage" id="bkStage"><div class="bpaper ${b.bg==='grid'?'grid':''}" id="bkPaper"><canvas id="bkCan" width="${W}" height="${H}"></canvas></div></div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  const can=$('#bkCan',el),ctx=can.getContext('2d'),paper=$('#bkPaper',el);
  function fit(){const st=$('#bkStage',el);const s=Math.min((st.clientWidth-28)/W,(st.clientHeight-28)/H,1.2);paper.style.width=W*s+'px';paper.style.height=H*s+'px'}
  fit();window.addEventListener('resize',fit);
  function load(){ctx.clearRect(0,0,W,H);undo=[];const src=b.pages[page];if(src){const im=new Image();im.onload=()=>ctx.drawImage(im,0,0);im.src=src}$('#bkPg',el).textContent=`${page+1} / ${b.pages.length}`}
  let saveT;function persist(){clearTimeout(saveT);saveT=setTimeout(()=>{b.pages[page]=can.toDataURL('image/png');b.updated=Date.now();App.save()},400)}
  const pos=e=>{const r=can.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height}};
  function style(){ctx.globalCompositeOperation=tool==='eraser'?'destination-out':'source-over';ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=tool==='eraser'?size*6:tool==='hl'?size*4:size;ctx.globalAlpha=tool==='hl'?.35:1;ctx.lineCap='round';ctx.lineJoin='round'}
  function shape(p){
    ctx.putImageData(snap,0,0);style();ctx.beginPath();
    if(tool==='line'||tool==='arrow'){ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y);ctx.stroke();if(tool==='arrow'){const a=Math.atan2(p.y-start.y,p.x-start.x),L=14+size*2;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-L*Math.cos(a-.45),p.y-L*Math.sin(a-.45));ctx.moveTo(p.x,p.y);ctx.lineTo(p.x-L*Math.cos(a+.45),p.y-L*Math.sin(a+.45));ctx.stroke()}}
    if(tool==='rect'){ctx.strokeRect(start.x,start.y,p.x-start.x,p.y-start.y)}
    if(tool==='ell'){ctx.ellipse((start.x+p.x)/2,(start.y+p.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,Math.PI*2);ctx.stroke()}
  }
  can.onpointerdown=e=>{
    const p=pos(e);
    undo.push(ctx.getImageData(0,0,W,H));if(undo.length>25)undo.shift();
    if(tool==='text'){const t=prompt('Текст на доске:');if(t){style();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.font=`700 ${16+size*5}px Nunito, sans-serif`;t.split('\n').forEach((ln,i)=>ctx.fillText(ln,p.x,p.y+i*(20+size*5)));persist()}else undo.pop();return}
    drawing=true;can.setPointerCapture(e.pointerId);start=p;snap=ctx.getImageData(0,0,W,H);pts=[p];
    if(tool==='pen'||tool==='eraser'){style();ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+.1,p.y+.1);ctx.stroke()}
  };
  can.onpointermove=e=>{
    if(!drawing)return;const p=pos(e);
    if(tool==='pen'||tool==='eraser'){ctx.lineTo(p.x,p.y);ctx.stroke()}
    else if(tool==='hl'){pts.push(p);ctx.putImageData(snap,0,0);style();ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);pts.forEach(q=>ctx.lineTo(q.x,q.y));ctx.stroke()}
    else shape(p);
  };
  can.onpointerup=()=>{if(!drawing)return;drawing=false;pts=null;ctx.globalAlpha=1;persist()};
  $$('[data-tool]',el).forEach(x=>x.onclick=()=>{tool=x.dataset.tool;$$('[data-tool]',el).forEach(y=>y.classList.toggle('on',y===x))});
  $$('[data-c]',el).forEach(x=>x.onclick=()=>{color=x.dataset.c;if(tool==='eraser')tool='pen';$$('[data-c]',el).forEach(y=>y.classList.toggle('on',y===x));$$('[data-tool]',el).forEach(y=>y.classList.toggle('on',y.dataset.tool===tool))});
  $('#bkSz',el).onchange=e=>size=+e.target.value;
  $('#bkUndo',el).onclick=()=>{const u=undo.pop();if(u){ctx.putImageData(u,0,0);persist()}};
  $('#bkGrid',el).onclick=()=>{b.bg=b.bg==='grid'?'plain':'grid';paper.classList.toggle('grid',b.bg==='grid');App.save()};
  $('#bkClr',el).onclick=()=>{undo.push(ctx.getImageData(0,0,W,H));ctx.clearRect(0,0,W,H);persist()};
  $('#bkPng',el).onclick=()=>{const c2=document.createElement('canvas');c2.width=W;c2.height=H;const x=c2.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(can,0,0);download(`${b.title}-лист${page+1}.png`,c2.toDataURL('image/png'))};
  const flush=()=>{clearTimeout(saveT);b.pages[page]=can.toDataURL('image/png');b.updated=Date.now();App.save()};
  $('#bkPrev',el).onclick=()=>{if(page>0){flush();page--;load()}};
  $('#bkNext',el).onclick=()=>{if(page<b.pages.length-1){flush();page++;load()}};
  $('#bkAdd',el).onclick=()=>{flush();b.pages.splice(page+1,0,null);page++;load();App.save()};
  $('#bkDelP',el).onclick=()=>{if(b.pages.length===1){ctx.clearRect(0,0,W,H);persist();return}if(!confirm('Удалить этот лист?'))return;b.pages.splice(page,1);page=Math.min(page,b.pages.length-1);App.save();load()};
  $('#bkTitle',el).oninput=e=>{b.title=e.target.value||'Доска';App.save()};
  $('#bkBack',el).onclick=()=>{flush();window.removeEventListener('resize',fit);el.parentNode.removeChild(el);document.body.style.overflow='';if(App.route==='board')VIEWS.board($('#view'))};
  load();
}

/* ===================== СООБЩЕНИЯ ===================== */
const NEWS=[
  {id:'n1',at:Date.UTC(2026,10,1,6),title:'Добро пожаловать в QED Math Space! 🦒',text:'Привет! Я жираф Кьюди — талисман школы QED Math Space. Здесь вы можете собирать варианты, проводить живые уроки, выдавать домашние задания и следить за прогрессом учеников. Начните с раздела «Генератор».'},
  {id:'n2',at:Date.UTC(2026,10,8,6),title:'MathFort 9 теперь внутри платформы',text:'Банк заданий MathFort 9 (Алгебра, 9 класс): тренировочные варианты, экзамен 2024–2025 и сборник с подробными решениями. Используйте его в генераторе, тестах и уроках — или отправьте ученикам тренажёр.'},
  {id:'n3',at:Date.UTC(2026,10,15,6),title:'Тестовый ученик',text:'Хотите попробовать платформу без реальных учеников? В разделе «Ученики» нажмите «Тестовый ученик» — он сам решает домашние задания и участвует в уроках.'},
  {id:'n4',at:Date.UTC(2026,10,22,6),title:'Установите платформу как приложение',text:'QED Math Space работает как приложение: на телефоне откройте меню браузера → «На экран Домой», на компьютере — значок установки в адресной строке. Данные хранятся на устройстве — не забывайте делать резервную копию в «Настройках».'},
];
function linkedTeachers(){ // для ученика: учителя на этом устройстве, у которых он в списке (по email)
  if(!App.user||App.user.role!=='student')return [];
  const em=App.user.email;
  return App.users().filter(u=>u.role==='teacher').map(t=>{const d=store.get('data:'+t.id,null);if(!d)return null;const s=(d.students||[]).find(x=>(x.email||'').toLowerCase()===em);return s?{t,d,s}:null}).filter(Boolean);
}
VIEWS.messages=v=>{
  const teacher=App.isTeacher();
  let dialogs=[{key:'news',name:SCHOOL+' · новости',ch:true,last:NEWS[NEWS.length-1],unread:NEWS.filter(n=>!(App.data.read.news||[]).includes(n.id)).length}];
  if(teacher){
    App.data.students.forEach(s=>{const arr=App.data.messages[s.id]||[];const r=App.data.read[s.id]||0;dialogs.push({key:s.id,name:stuName(s),arr,last:arr[arr.length-1],unread:arr.filter(m=>m.from!=='me'&&m.at>r).length})});
  }else{
    linkedTeachers().forEach(({t,d,s})=>{const arr=(d.messages||{})[s.id]||[];const r=App.data.read['t:'+t.id]||0;dialogs.push({key:'t:'+t.id,name:App.name(t)+' (учитель)',arr,last:arr[arr.length-1],unread:arr.filter(m=>m.from==='me'&&m.at>r).length,tid:t.id,sid:s.id})});
  }
  const cur=App.chat&&dialogs.find(d=>d.key===App.chat)?App.chat:null;
  const D=dialogs.find(d=>d.key===cur);
  let chat='';
  if(!D)chat=`<div style="margin:auto;text-align:center" class="muted"><div style="font-size:2rem">💬</div>Выберите диалог слева</div>`;
  else if(D.ch){
    App.data.read.news=NEWS.map(n=>n.id);App.save();
    chat=`<div class="chat-h">📢 ${esc(D.name)}</div><div class="chat-b">${NEWS.map(n=>`<div class="mg news"><b>${esc(n.title)}</b><br>${esc(n.text)}<small>${fmtDate(n.at)}</small></div>`).join('')}</div>`;
  }else{
    const arr=teacher?(App.data.messages[D.key]||[]):D.arr;
    if(teacher)App.data.read[D.key]=Date.now();else App.data.read[D.key]=Date.now();App.save();
    const mine=m=>teacher?m.from==='me':m.from!=='me';
    chat=`<div class="chat-h row"><button class="iconbtn" id="cBack" style="display:none">←</button>${esc(D.name)}</div>
     <div class="chat-b" id="cBody">${arr.length?arr.map(m=>`<div class="mg ${mine(m)?'me':'th'}">${esc(m.text)}<small>${fmtDT(m.at)}</small></div>`).join(''):'<div class="muted small" style="margin:auto;text-align:center">Сообщений пока нет. Напишите первым!</div>'}</div>
     <div class="chat-f"><input class="inp" id="cIn" placeholder="Сообщение…"><button class="btn pri" id="cSend">➤</button></div>
     ${teacher?`<div class="small muted" style="padding:0 14px 10px">Ученик увидит сообщения, если зарегистрирован на этом устройстве с email из его карточки. Иначе — скопируйте и отправьте в мессенджер: <a style="cursor:pointer" id="cWa">открыть WhatsApp</a></div>`:''}`;
  }
  v.innerHTML=`<div class="card msgs ${D?'inchat':''}"><div class="dlist">${dialogs.map(d=>`<div class="dl ${d.key===cur?'on':''}" data-k="${d.key}"><div class="av ${d.ch?'ch':''}">${d.ch?'📢':esc(d.name[0])}</div><div class="tx"><b>${esc(d.name)}</b><span>${d.last?esc(d.last.title||d.last.text):'Нет сообщений'}</span></div>${d.unread?`<span class="ur">${d.unread}</span>`:''}</div>`).join('')}
   ${dialogs.length===1?`<div class="small muted" style="padding:14px">${teacher?'Пока нет диалогов. Они появятся, когда у вас будут ученики.':'Диалог с учителем появится, когда учитель добавит вас в список учеников с вашим email.'}</div>`:''}</div>
   <div class="chat">${chat}</div></div>`;
  $$('.dl',v).forEach(d=>d.onclick=()=>{App.chat=d.dataset.k;VIEWS.messages(v);renderSidebar()});
  const b=$('#cBody',v);if(b)b.scrollTop=b.scrollHeight;
  if(window.innerWidth<=860){const bk=$('#cBack',v);if(bk){bk.style.display='';bk.onclick=()=>{App.chat=null;VIEWS.messages(v)}}}
  const send=()=>{const t=$('#cIn',v).value.trim();if(!t)return;
    if(teacher){(App.data.messages[D.key]=App.data.messages[D.key]||[]).push({from:'me',text:t,at:Date.now()});App.save()}
    else{const d=store.get('data:'+D.tid,null);if(d){d.messages=d.messages||{};(d.messages[D.sid]=d.messages[D.sid]||[]).push({from:'student',text:t,at:Date.now()});store.set('data:'+D.tid,d)}}
    VIEWS.messages(v);$('#cIn',v).focus()};
  const s=$('#cSend',v);if(s){s.onclick=send;$('#cIn',v).onkeydown=e=>{if(e.key==='Enter')send()}}
  const wa=$('#cWa',v);if(wa)wa.onclick=()=>{const st=getStu(D.key);const t=$('#cIn',v).value.trim()||'';window.open(`https://wa.me/${(st&&st.phone||'').replace(/\D/g,'')}?text=${encodeURIComponent(t)}`,'_blank')};
  renderSidebar();
};

/* ===================== КАЛЕНДАРЬ ===================== */
const H0=7,H1=22,CH=52;
function weekStart(off=0){const d=new Date();d.setHours(0,0,0,0);const wd=(d.getDay()+6)%7;d.setDate(d.getDate()-wd+off*7);return d}
function tzLabel(){const o=-new Date().getTimezoneOffset()/60;return 'UTC'+(o>=0?'+':'')+o}
function allEvents(){
  if(App.isTeacher())return App.data.events;
  const out=[];linkedTeachers().forEach(({t,d,s})=>(d.events||[]).filter(e=>e.studentId===s.id).forEach(e=>out.push({...e,title:(e.title||'Занятие')+' · '+App.name(t),ro:true})));return out;
}
VIEWS.calendar=v=>{
  const off=App.calW||0,ws=weekStart(off),we=new Date(ws);we.setDate(we.getDate()+7);
  const days=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return d});
  const today=new Date();today.setHours(0,0,0,0);
  const evs=allEvents().filter(e=>e.start>=ws.getTime()&&e.start<we.getTime());
  const teacher=App.isTeacher();
  const title=`${days[0].getDate()}${days[0].getMonth()!==days[6].getMonth()?' '+MONTHS[days[0].getMonth()]:''} – ${days[6].getDate()} ${MONTHS[days[6].getMonth()]} ${days[6].getFullYear()}`;
  v.innerHTML=`<div class="card"><div class="calhead"><div class="seg"><button id="cPrev">‹</button><button id="cToday">Сегодня</button><button id="cNext">›</button></div><b style="font-size:1.1rem">${title}</b><span class="small muted">🌐 Ваш пояс: ${tzLabel()}</span><span class="grow"></span>
    ${teacher?`<button class="btn sm" id="cSlots">🔗 Поделиться слотами</button><button class="btn sm" id="cIcs">📅 Экспорт</button><button class="btn sm" id="cEv">＋ Событие</button><button class="btn sm pri" id="cLs">＋ Занятие</button>`:`<button class="btn sm" id="cIcs">📅 Экспорт</button>`}</div>
   <div style="overflow-x:auto"><div class="cal" style="min-width:640px"><div></div>${days.map((d,i)=>`<div class="dh ${d.getTime()===today.getTime()?'today':''}">${WD[i]}<b>${d.getDate()}</b></div>`).join('')}
    <div>${[...Array(H1-H0)].map((_,h)=>`<div class="hl">${H0+h}:00</div>`).join('')}</div>
    ${days.map((d,i)=>`<div style="position:relative" data-day="${i}">${[...Array(H1-H0)].map((_,h)=>`<div class="cell ${d.getTime()===today.getTime()?'todaycol':''}" data-d="${i}" data-h="${H0+h}"></div>`).join('')}
      ${evs.filter(e=>{const x=new Date(e.start);x.setHours(0,0,0,0);return x.getTime()===d.getTime()}).map(e=>{const s=new Date(e.start);const top=(s.getHours()+s.getMinutes()/60-H0)*CH;const st=e.studentId&&teacher?getStu(e.studentId):null;
        return `<div class="ev ${e.type}" data-ev="${e.id}" style="top:${Math.max(0,top)}px;height:${Math.max(22,e.dur/60*CH-3)}px">${pad(s.getHours())}:${pad(s.getMinutes())} ${e.type==='slot'?'Свободно':esc(st?stuName(st):e.title||'Событие')}${e.topic?`<div style="opacity:.85;font-weight:600">${esc(e.topic)}</div>`:''}</div>`}).join('')}
      ${d.getTime()===new Date().setHours(0,0,0,0)&&new Date().getHours()>=H0&&new Date().getHours()<H1?`<div class="nowline" style="top:${(new Date().getHours()+new Date().getMinutes()/60-H0)*CH}px"></div>`:''}</div>`).join('')}
   </div></div></div>`;
  $('#cPrev',v).onclick=()=>{App.calW=off-1;VIEWS.calendar(v)};
  $('#cNext',v).onclick=()=>{App.calW=off+1;VIEWS.calendar(v)};
  $('#cToday',v).onclick=()=>{App.calW=0;VIEWS.calendar(v)};
  $('#cIcs',v).onclick=exportICS;
  if(teacher){
    $('#cEv',v).onclick=()=>editEvent(null,{type:'event'});
    $('#cLs',v).onclick=()=>editEvent(null,{type:'lesson'});
    $('#cSlots',v).onclick=shareSlots;
    $$('.cell',v).forEach(c=>c.onclick=()=>{const d=days[+c.dataset.d];const s=new Date(d);s.setHours(+c.dataset.h,0,0,0);quickAdd(s.getTime())});
  }
  $$('[data-ev]',v).forEach(e=>e.onclick=ev=>{ev.stopPropagation();const x=allEvents().find(y=>y.id===e.dataset.ev);if(x&&!x.ro)editEvent(x);else if(x)toast(`${x.title} · ${fmtDT(x.start)}`)});
  // прокрутка к текущему часу
  showTip('cal','Кликните по свободной клетке — и я помогу добавить занятие, личное дело (спорт, встречи, отдых) или открыть свободное время для записи учеников.');
};
function quickAdd(ts){
  const m=modal(`<div class="mh"><h3>${fmtDT(ts)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div class="grid3">
    <button class="card" style="cursor:pointer;text-align:center" data-t="lesson"><div style="font-size:1.6rem">📘</div><b>Занятие</b><div class="small muted">с учеником</div></button>
    <button class="card" style="cursor:pointer;text-align:center;margin:0" data-t="event"><div style="font-size:1.6rem">☕</div><b>Личное дело</b><div class="small muted">спорт, встреча, отдых</div></button>
    <button class="card" style="cursor:pointer;text-align:center;margin:0" data-t="slot"><div style="font-size:1.6rem">🟢</div><b>Свободный слот</b><div class="small muted">для записи</div></button></div></div>`);
  $$('[data-t]',m).forEach(b=>b.onclick=()=>{m.close();editEvent(null,{type:b.dataset.t,start:ts})});
}
function editEvent(e,preset={}){
  const isNew=!e;
  const E=e?{...e}:{id:uid(),type:preset.type||'lesson',title:'',studentId:preset.studentId||'',start:preset.start||(()=>{const d=new Date();d.setMinutes(0,0,0);d.setHours(d.getHours()+1);return d.getTime()})(),dur:60,topic:'',note:''};
  const d=new Date(E.start);const dv=`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`,tv=`${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const TT={lesson:'Занятие',event:'Личное дело',slot:'Свободный слот'};
  const m=modal(`<div class="mh"><h3>${isNew?'Новое: ':''}${TT[E.type]}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
    ${E.type==='lesson'?`<label class="lb">Ученик</label><select class="inp" id="evS"><option value="">— выберите —</option>${App.data.students.map(s=>`<option value="${s.id}" ${E.studentId===s.id?'selected':''}>${esc(stuName(s))}</option>`).join('')}</select><label class="lb">Тема занятия</label><input class="inp" id="evTopic" value="${esc(E.topic||'')}" placeholder="Квадратные неравенства">`
     :E.type==='event'?`<label class="lb">Название</label><input class="inp" id="evTitle" value="${esc(E.title||'')}" placeholder="Спортзал, встреча…">`:''}
    <div class="grid3"><div><label class="lb">Дата</label><input class="inp" type="date" id="evD" value="${dv}"></div><div><label class="lb">Время</label><input class="inp" type="time" id="evT" value="${tv}" step="900"></div><div><label class="lb">Длительность</label><select class="inp" id="evDur">${[30,45,60,75,90,120].map(x=>`<option ${E.dur===x?'selected':''} value="${x}">${x} мин</option>`).join('')}</select></div></div>
    ${isNew&&E.type!=='event'?`<label class="lb">Повторять</label><select class="inp" id="evRep"><option value="0">Не повторять</option><option value="4">Каждую неделю — 4 недели</option><option value="8">Каждую неделю — 8 недель</option><option value="16">Каждую неделю — 16 недель</option></select>`:''}
    <label class="lb">Заметка</label><input class="inp" id="evNote" value="${esc(E.note||'')}"></div>
    <div class="mf">${!isNew?`<button class="btn dan" id="evDel">Удалить</button>${E.repeatId?'<button class="btn dan" id="evDelS">Остановить серию</button>':''}<span class="grow"></span>`:''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="evSave">Сохранить</button></div>`);
  $('#evSave',m).onclick=()=>{
    const [Y,M,D]=$('#evD',m).value.split('-').map(Number),[h,mi]=$('#evT',m).value.split(':').map(Number);
    E.start=new Date(Y,M-1,D,h,mi).getTime();E.dur=+$('#evDur',m).value;E.note=$('#evNote',m).value.trim();
    if(E.type==='lesson'){E.studentId=$('#evS',m).value;E.topic=$('#evTopic',m).value.trim();if(!E.studentId){toast('Выберите ученика');return}E.title='Занятие'}
    if(E.type==='event')E.title=$('#evTitle',m).value.trim()||'Личное дело';
    if(E.type==='slot')E.title='Свободный слот';
    const rep=isNew&&$('#evRep',m)?+$('#evRep',m).value:0;
    if(isNew){if(rep){E.repeatId=uid();for(let k=0;k<rep;k++){const c={...E,id:uid()};const dd=new Date(E.start);dd.setDate(dd.getDate()+7*k);c.start=dd.getTime();App.data.events.push(c)}}else App.data.events.push(E)}
    else{const i=App.data.events.findIndex(x=>x.id===E.id);App.data.events[i]=E}
    App.save();m.close();toast(rep?`Создано ${rep} занятий вперёд`:'Сохранено');if(App.route==='calendar')VIEWS.calendar($('#view'));
  };
  const dl=$('#evDel',m);if(dl)dl.onclick=()=>{App.data.events=App.data.events.filter(x=>x.id!==E.id);App.save();m.close();VIEWS.calendar($('#view'))};
  const ds=$('#evDelS',m);if(ds)ds.onclick=()=>{App.data.events=App.data.events.filter(x=>!(x.repeatId===E.repeatId&&x.start>=E.start));App.save();m.close();toast('Серия остановлена');VIEWS.calendar($('#view'))};
}
function shareSlots(){
  const now=Date.now(),to=now+14*864e5;
  const sl=App.data.events.filter(e=>e.type==='slot'&&e.start>now&&e.start<to).sort((a,b)=>a.start-b.start);
  if(!sl.length){toast('Сначала добавьте свободные слоты: клик по пустой клетке → «Свободный слот»',4000);return}
  const txt=`Свободное время для занятий (${SCHOOL}, ${App.name()}):\n`+sl.map(e=>{const d=new Date(e.start);return `• ${WD[(d.getDay()+6)%7]} ${d.getDate()} ${MONTHS[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())} — ${e.dur} мин`}).join('\n')+`\nНапишите, какое время вам удобно! (часовой пояс ${tzLabel()})`;
  const m=modal(`<div class="mh"><h3>🔗 Поделиться слотами</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><textarea class="inp" rows="8" id="slT">${esc(txt)}</textarea></div><div class="mf"><a class="btn" target="_blank" href="https://wa.me/?text=${encodeURIComponent(txt)}">WhatsApp</a><button class="btn pri" id="slC">Копировать</button></div>`);
  $('#slC',m).onclick=()=>copy($('#slT',m).value);
}
function exportICS(){
  const ev=allEvents();if(!ev.length){toast('В календаре пока нет событий');return}
  const f=t=>{const d=new Date(t);return d.toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'')};
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//QED Math Space//RU'];
  ev.forEach(e=>{const st=e.studentId&&App.isTeacher()?getStu(e.studentId):null;lines.push('BEGIN:VEVENT','UID:'+e.id+'@qed','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(e.start),'DTEND:'+f(e.start+e.dur*6e4),'SUMMARY:'+(st?'Занятие: '+stuName(st):e.title||'Событие').replace(/[,;]/g,' ')+(e.topic?' — '+e.topic.replace(/[,;]/g,' '):''),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Напоминание','END:VALARM','END:VEVENT')});
  lines.push('END:VCALENDAR');download('qed-calendar.ics',lines.join('\r\n'),'text/calendar');toast('Файл календаря скачан — откройте его, чтобы добавить в Google/Apple Календарь');
}
// напоминания за 30 минут (пока приложение открыто)
function remindLoop(){
  if(!App.user)return;
  const now=Date.now();const sent=store.get('reminded',[]);
  allEvents().filter(e=>e.type!=='slot'&&e.start>now&&e.start-now<30*6e4&&!sent.includes(e.id)).forEach(e=>{
    const st=e.studentId&&App.isTeacher()?getStu(e.studentId):null;const msg=`Через ${Math.round((e.start-now)/6e4)} мин: ${st?'занятие с '+stuName(st):e.title}`;
    toast('⏰ '+msg,6000);try{if(Notification.permission==='granted')new Notification(SCHOOL,{body:msg,icon:'icon.svg'})}catch(x){}
    sent.push(e.id);
  });
  store.set('reminded',sent.slice(-200));
}

/* ===================== MathFort 9 ===================== */
const SYMBOLS=[['π','Пи','Новичок',1],['√','Корень','Ученик',10],['x²','Квадрат','Знаток степеней',25],['Σ','Сигма','Мастер сумм',50],['Δ','Дельта','Повелитель дискриминанта',80],['≤','Неравенство','Хранитель границ',120],['%','Процент','Финансист',170],['∠','Угол','Геометр',230],['∈','Принадлежность','Логик',300],['∞','Бесконечность','Покоритель бесконечности',380],['∫','Интеграл','Будущий аналитик',470],['∀','Квантор','Магистр',570],['∎','Q.E.D.','Легенда QED Math Space',700]];
function mfStats(){return App.user?(App.data.mf=App.data.mf||{correct:0,answered:0,runs:0}):store.get('mf-guest',{correct:0,answered:0,runs:0})}
function mfSave(s){if(App.user){App.data.mf=s;App.save()}else store.set('mf-guest',s)}
function mfAnswer(q,ok){
  const s=mfStats();const before=SYMBOLS.filter(x=>s.correct>=x[3]).length;
  s.answered++;if(ok)s.correct++;mfSave(s);
  const after=SYMBOLS.filter(x=>s.correct>=x[3]).length;
  if(after>before){const x=SYMBOLS[after-1];toast(`🏅 Новый символ: ${x[0]} — звание «${x[2]}»!`,4000)}
}
function mfPlay(title,qs){
  const s=mfStats();s.runs++;mfSave(s);
  play({title,questions:qs,mode:'practice',onAnswer:mfAnswer,onFinish:res=>{if(App.user&&App.user.role==='student')App.data.results.unshift({id:uid(),title,res,from:'MathFort 9',at:Date.now()}),App.save();return ''}});
}
VIEWS.mathfort=v=>{
  const sub=App.mf||'home';const s=mfStats();
  const unlocked=SYMBOLS.filter(x=>s.correct>=x[3]).length;
  const hero=`<div class="mf-hero"><div class="mf-brand"><i>∎</i>${SCHOOL}</div><div class="small muted" style="font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">Автор: ${AUTHOR_FULL}</div>
    <div class="mf-title">Math<b>Fort</b> 9</div><div style="color:#4c3a8a;margin:8px 0 12px">Подготовка к итоговой аттестации по предмету «Алгебра», 9 класс</div>
    <div class="chips" style="justify-content:center"><span class="pill">📚 ${Object.keys(window.MF_V||{}).length} вариантов + сборник</span><span class="pill">✏️ ${BANK.length} заданий</span><span class="pill">⏱ таймер</span><span class="pill">🖊 рисование поверх задания</span><span class="pill">🏅 ${unlocked}/13 символов</span></div>${giraffe({pointer:true,cls:'gir-wave'})}</div>`;
  if(sub==='home'){
    v.innerHTML=hero+`<div class="mf-cards">
      <div class="card mfc" data-go="variants"><div class="ic">📝</div><div><b>Выбрать вариант</b><span>Тренировочные варианты, экзамен 2024–25 и сборник</span></div></div>
      <div class="card mfc" data-go="topics"><div class="ic">🎯</div><div><b>Тренажёр по темам</b><span>Степени, парабола, проценты, прогрессии…</span></div></div>
      <div class="card mfc" data-go="random"><div class="ic">🎲</div><div><b>Случайный вариант</b><span>10 случайных тестов из всех вариантов</span></div></div>
      <div class="card mfc" data-go="collection"><div class="ic">🏅</div><div><b>Коллекция символов</b><span>Решай задания — собирай 13 символов и звания</span></div></div></div>
      <div class="card"><div class="ttl">Ваш прогресс</div><div class="kpis"><div class="kpi"><b>${s.correct}</b><span>верных ответов</span></div><div class="kpi"><b>${s.answered}</b><span>всего ответов</span></div><div class="kpi"><b>${s.answered?Math.round(s.correct/s.answered*100):0}%</b><span>точность</span></div><div class="kpi"><b>${unlocked}/13</b><span>символов собрано</span></div></div>
      ${App.isTeacher()?'<p class="small muted">Совет: любое задание MathFort 9 можно добавить в свой тест («Генератор» или «Банк вопросов»), выдать как ДЗ или разобрать на живом уроке.</p>':''}</div>`;
  }else if(sub==='variants'){
    const tab=App.mfTab||'T';const blk=App.mfBlk||{A:true,B:true};
    const keys=Object.keys(tab==='T'?window.MF_V:window.MF_S).map(Number).sort((a,b)=>a-b);
    v.innerHTML=hero+`<div class="card"><div class="row sp"><button class="btn sm" data-go="home">← Назад</button><div class="seg"><button data-tab="T" style="${tab==='T'?'background:var(--p);color:#fff':''}">📘 Тренировочные</button><button data-tab="C" style="${tab==='C'?'background:var(--p);color:#fff':''}">📕 Сборник · ${keys.length&&tab==='C'?keys.length:Object.keys(window.MF_S).length} вар.</button></div></div>
     ${tab==='C'?`<div class="row" style="margin:14px 0 0"><span class="small muted"><b>Что включить:</b></span><button class="chip ${blk.A?'on':''}" data-blk="A">Блок А · тесты</button><button class="chip ${blk.B?'on':''}" data-blk="B">Блок В · задачи</button></div>`:''}
     <div class="vgrid" style="margin-top:14px">${keys.map(k=>{const arr=(tab==='T'?window.MF_V:window.MF_S)[k];return k===31&&tab==='T'?`<div class="vt exam" data-v="${k}">Экзамен 2024–25<small>основной, 1-вариант · ${arr.length} заданий</small></div>`:`<div class="vt" data-v="${k}">${k}<small>${arr.length} зад.</small></div>`}).join('')}</div>
     <p class="small muted" style="margin-top:12px">${tab==='T'?'Варианты 1–5 и экзамен — из реальных материалов; варианты 6–30 построены по тем же типам заданий.':'Сборник (Павлодар, 2021): Блок А — тесты с 5 вариантами ответа, Блок В — задачи с подробным решением и самопроверкой.'}</p></div>`;
    $$('[data-tab]',v).forEach(b=>b.onclick=()=>{App.mfTab=b.dataset.tab;VIEWS.mathfort(v)});
    $$('[data-blk]',v).forEach(b=>b.onclick=()=>{blk[b.dataset.blk]=!blk[b.dataset.blk];if(!blk.A&&!blk.B)blk[b.dataset.blk==='A'?'B':'A']=true;App.mfBlk=blk;VIEWS.mathfort(v)});
    $$('[data-v]',v).forEach(b=>b.onclick=()=>{const k=+b.dataset.v;let qs=BANK.filter(x=>x.src===tab&&x.v===k);if(tab==='C')qs=qs.filter(x=>x.num<=10?blk.A:blk.B);mfPlay(tab==='T'?(k===31?'Экзамен 2024–2025':`Вариант ${k}`):`Сборник · вариант ${k}`,qs.map(bankToQ))});
  }else if(sub==='topics'){
    const sel=App.mfTopics=App.mfTopics||[];
    v.innerHTML=hero+`<div class="card"><div class="row sp" style="margin-bottom:12px"><button class="btn sm" data-go="home">← Назад</button><b>Выбрано тем: ${sel.length}</b><button class="btn pri" id="mtGo" ${sel.length?'':'disabled'}>🚀 Начать тренировку</button></div>
     <div class="tgrid">${TOPICS.map(([t,n])=>`<div class="tt ${sel.includes(t)?'on':''}" data-t="${esc(t)}"><div style="font:italic 700 1.3rem Georgia,serif;color:var(--p)">${TOPIC_IC[t]||'∎'}</div><b>${esc(t)}</b><span>${n} заданий</span></div>`).join('')}</div></div>`;
    $$('[data-t]',v).forEach(b=>b.onclick=()=>{const t=b.dataset.t;const i=sel.indexOf(t);if(i>=0)sel.splice(i,1);else sel.push(t);VIEWS.mathfort(v)});
    $('#mtGo',v).onclick=()=>{const pool=BANK.filter(b=>sel.includes(b.topic)).sort(()=>Math.random()-.5).slice(0,15);mfPlay('Тренажёр: '+sel.join(', '),pool.map(bankToQ))};
  }else if(sub==='collection'){
    v.innerHTML=hero+`<div class="card"><div class="row sp" style="margin-bottom:14px"><button class="btn sm" data-go="home">← Назад</button><span class="pill">${unlocked} / 13 символов · ${s.correct} верных ответов</span></div>
     <div class="cols">${SYMBOLS.map(([sym,nm,rank,need])=>{const ok=s.correct>=need;return `<div class="colc ${ok?'un':'lock'}"><div class="sym">${sym}</div><b>${nm}</b>${ok?`<span class="pill" style="margin-top:6px">${rank}</span>`:`<span>🔒 нужно ${need} верных ответов<br>(ещё ${need-s.correct})</span>`}</div>`}).join('')}</div></div>`;
  }
  if(sub==='random'){App.mf='home';const qs=BANK.filter(b=>b.type==='choice').sort(()=>Math.random()-.5).slice(0,10);mfPlay('Случайный вариант',qs.map(bankToQ));VIEWS.mathfort(v);return}
  $$('[data-go]',v).forEach(b=>b.onclick=()=>{App.mf=b.dataset.go;VIEWS.mathfort(v);window.scrollTo(0,0)});
};

/* ===================== КАБИНЕТ УЧЕНИКА ===================== */
function myInbox(){
  const out=[];
  linkedTeachers().forEach(({t,d,s})=>(d.homework||[]).filter(h=>h.studentId===s.id).forEach(h=>out.push({...h,tid:t.id,teacher:App.name(t)})));
  return out.sort((a,b)=>b.created-a.created);
}
VIEWS.mytasks=v=>{
  const list=myInbox();const now=Date.now();
  const links=linkedTeachers();
  v.innerHTML=`<div class="row sp" style="margin-bottom:14px"><div><div class="h1">Привет, ${esc(App.user.first||'')}! 🦒</div><div class="muted">Здесь ваши домашние задания от учителя</div></div><button class="btn pri" onclick="App.go('mathfort')">🏰 Тренироваться в MathFort 9</button></div>
   ${list.length?`<div class="tlist">${list.map(h=>{const late=h.status==='assigned'&&h.deadline&&h.deadline<now;const st=HW_ST[h.status];return `<div class="card tcard"><div class="row sp"><span class="pill ${late?'no':st[1]}">${late?'Просрочено':h.status==='assigned'?'Нужно сделать':h.status==='submitted'?'Отправлено, на проверке':'Проверено'}</span><span class="small muted">${h.deadline?'до '+fmtDate(h.deadline):''}</span></div>
      <h4>${esc(h.test.title)}</h4><div class="small muted">от ${esc(h.teacher)} · ${h.test.questions.length} заданий</div>${h.note?`<div class="small">${esc(h.note)}</div>`:''}
      ${h.result?`<div class="small">Результат: <b>${h.result.correct}/${h.result.total}</b>${h.grade?` · Оценка: <b>${esc(h.grade)}</b>`:''}</div>`:''}${h.comment?`<div class="solbox small">💬 ${esc(h.comment)}</div>`:''}
      <div class="acts">${h.status==='assigned'?`<button class="btn pri" data-do="${h.id}" data-t="${h.tid}">▶ Выполнить</button>`:''}</div></div>`}).join('')}</div>`
   :`<div class="card">${empty('Заданий пока нет',links.length?'Учитель ещё не выдал домашних заданий.':'Попросите учителя добавить вас в список учеников с email <b>'+esc(App.user.email)+'</b> — тогда задания появятся здесь. А пока можно тренироваться в MathFort 9!',`<button class="btn pri" onclick="App.go('mathfort')">Открыть MathFort 9</button>`)}</div>`}
   <div class="card" style="margin-top:14px"><div class="ttl">Получили ссылку или задание в мессенджере?</div><div class="small muted">Просто откройте ссылку от учителя — тест запустится в этом приложении.</div></div>`;
  $$('[data-do]',v).forEach(b=>b.onclick=()=>{
    const h=list.find(x=>x.id===b.dataset.do);
    play({title:h.test.title,questions:h.test.questions,mode:'test',retry:false,onFinish:res=>{
      deliverResult(h.tid,h.id,res,App.name());
      App.data.results.unshift({id:uid(),title:h.test.title,res,from:h.teacher,hw:h.id,at:Date.now()});App.save();
      return '<div class="fb ok">Работа отправлена учителю ✓</div>'},onClose:()=>route()});
  });
};
VIEWS.results=v=>{
  const r=App.data.results;const s=mfStats();
  v.innerHTML=`<div class="kpis"><div class="kpi"><b>${r.length}</b><span>выполнено работ</span></div><div class="kpi"><b>${r.length?Math.round(r.reduce((a,x)=>a+x.res.correct/Math.max(1,x.res.total),0)/r.length*100):0}%</b><span>средний результат</span></div><div class="kpi"><b>${s.correct}</b><span>верных в MathFort 9</span></div><div class="kpi"><b>${SYMBOLS.filter(x=>s.correct>=x[3]).length}/13</b><span>символов</span></div></div>
   ${r.length>1?`<div class="card"><div class="ttl">Динамика</div>${sparkline(r.slice(0,12).reverse().map(x=>Math.round(x.res.correct/Math.max(1,x.res.total)*100)))}</div>`:''}
   <div class="card">${r.length?r.map(x=>`<div class="row" style="padding:9px 0;border-bottom:1px solid var(--bd)"><b>${fmtDT(x.at)}</b><span class="grow">${esc(x.title)} <span class="small muted">· ${esc(x.from||'')}</span></span><span class="pill">${x.res.correct}/${x.res.total}</span></div>`).join(''):empty('Пока нет результатов','Выполните домашнее задание или потренируйтесь в MathFort 9')}</div>`;
};

/* ===================== ПОМОЩЬ ===================== */
VIEWS.help=v=>{
  const items=[
   [I.gen,'Генератор','Соберите вариант из банка MathFort 9: выберите источник (тренировочные варианты или сборник) и блок — платформа подберёт задачи автоматически, или выбирайте вручную по номерам. Готовый вариант можно сохранить, распечатать с ключом ответов или сразу начать.'],
   [I.tests,'Тесты','Все сохранённые варианты в одном месте. Здесь же можно собрать свой тест вручную — кнопка «Собрать тест самостоятельно»: выбор ответа, короткий ответ или развёрнутое решение. Отсюда вариант отправляется как ДЗ, по ссылке или запускается на уроке.'],
   [I.lesson,'Уроки','Живой урок с мониторингом: таймер, прогресс каждого ученика по заданиям, ручная проверка ✓/✗ и добавление заданий прямо по ходу урока. Результаты сохраняются в карточках учеников.'],
   [I.hw,'Домашние задания','Общий список работ учеников: что ждёт проверки, что не сдано, что проверено. Тестовые вопросы проверяются автоматически, развёрнутые задачи — вами. Результат приходит автоматически (если ученик в системе) или кодом, который ученик присылает после решения.'],
   [I.stu,'Ученики','Карточка каждого ученика: цель подготовки, расписание, история занятий и домашних заданий, учёт оплат и баланса, статистика по темам и динамика результатов. Группы помогают выдавать ДЗ сразу нескольким.'],
   [I.board,'Доска','Блокнот из листов: ручка, маркер, линии, фигуры, стрелки, текст, ластик, сетка. Листы сохраняются автоматически, каждый можно скачать картинкой и отправить ученику.'],
   [I.msg,'Сообщения','Переписка с учениками и новости платформы. Если ученик зарегистрирован с email из своей карточки — сообщения доходят прямо в его кабинет.'],
   [I.cal,'Календарь','Расписание всех занятий. Регулярные занятия создаются на недели вперёд, «Остановить серию» отменяет будущие. Свободные слоты можно отправить ученикам одним сообщением, а календарь — экспортировать в Google/Apple Календарь. Напоминание за 30 минут.'],
   [I.mf,'MathFort 9','Тренажёр по алгебре для 9 класса от автора платформы: варианты, экзамен 2024–2025, сборник с решениями, тренировка по темам, таймер, рисование поверх задания и коллекция из 13 математических символов.'],
  ];
  v.innerHTML=`<div class="card" style="display:flex;gap:18px;align-items:center;margin-bottom:14px">${giraffe({pointer:true,cls:'gir-wave'}).replace('<svg','<svg style="width:130px;flex-shrink:0"')}<div><div class="h1">Привет! Я Кьюди — жираф QED 🦒</div><p class="muted" style="margin-top:6px">Я помогу разобраться в платформе. ${SCHOOL} создана для репетиторов и учеников. Автор платформы — <b>${AUTHOR}</b>. Ниже — что умеет каждый раздел.</p>
    <div class="row" style="margin-top:10px"><button class="btn sm" id="hTips">↻ Показать подсказки снова</button><button class="btn sm" id="hInstall">📲 Установить как приложение</button></div></div></div>
   ${items.map(([ic,t,d])=>`<div class="card helpcard"><div class="ic">${ic}</div><div><h4>${t}</h4><p>${d}</p></div></div>`).join('')}
   <div class="card"><div class="ttl">Частые вопросы</div>
    <p><b>Где хранятся данные?</b><br><span class="muted small">В браузере на этом устройстве. Сервер не нужен, данные никуда не отправляются. Делайте резервную копию в «Настройках» и переносите её на другое устройство через импорт.</span></p><br>
    <p><b>Как ученик получает задание?</b><br><span class="muted small">По ссылке (WhatsApp, Telegram) — регистрация не нужна. После решения ученик видит свой результат и код, который пересылает учителю. Если ученик и учитель работают на одном устройстве (например, в классе), всё передаётся автоматически.</span></p><br>
    <p><b>Как писать формулы?</b><br><span class="muted small">В знаках доллара, в формате LaTeX: <code>$x^2$</code>, <code>$\\sqrt{3}$</code>, <code>$\\dfrac{a}{b}$</code>.</span></p></div>`;
  $('#hTips',v).onclick=()=>{if(!App.user){toast('Подсказки появляются после входа');return}App.data.tips={};App.save();toast('Подсказки жирафа снова включены 🦒')};
  $('#hInstall',v).onclick=installApp;
};

/* ===================== НАСТРОЙКИ ===================== */
function openSettings(){
  if(!App.user)return needLogin();
  const u=App.user;
  const COLORS=[['violet','#7c3aed'],['green','#059669'],['pink','#db2777'],['orange','#ea580c']];
  let color=u.color||'violet',avatar=u.avatar||'';
  const m=modal(`<div class="mh"><h3>Настройки профиля</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="row"><div class="av" id="stAv" style="width:72px;height:72px;font-size:1.8rem;background-color:var(--p);color:#fff;${avatar?`background-image:url(${avatar});color:transparent`:''}">${esc((u.first||'?')[0])}</div><label class="btn">Изменить фото<input type="file" accept="image/*" id="stFile" hidden></label>${avatar?'<button class="btn ghost sm" id="stAvDel">Убрать</button>':''}</div>
   <label class="lb">Фамилия</label><input class="inp" id="stL" value="${esc(u.last||'')}"><label class="lb">Имя</label><input class="inp" id="stF" value="${esc(u.first||'')}"><label class="lb">Отчество</label><input class="inp" id="stM" value="${esc(u.mid||'')}" placeholder="Отчество">
   <label class="lb">Email</label><input class="inp" value="${esc(u.email)}" disabled>
   ${u.role==='teacher'?`<label class="lb">Предмет</label><select class="inp" id="stS">${['Не выбрано','Алгебра','Математика','Геометрия','Физика','Информатика'].map(x=>`<option ${u.subject===x?'selected':''}>${x}</option>`).join('')}</select>`:''}
   <label class="lb">Цвет оформления</label><div class="colors">${COLORS.map(([k,c])=>`<button data-col="${k}" class="${k===color?'on':''}" style="background:${c}" title="${k}"></button>`).join('')}</div>
   <label class="lb">Уведомления</label><button class="btn" id="stNot">🔔 Включить напоминания о занятиях</button>
   <p class="small muted" style="margin-top:6px">Напоминание за полчаса до занятия, пока платформа открыта (или установлена как приложение).</p>
   ${u.role==='teacher'?`<label class="lb">Подписка</label><div class="small"><b>${App.isPro()?'Подписка PRO активна':'Бесплатный тариф'}.</b> <span class="muted">Безлимит учеников, досок и тестов доступен по подписке.</span></div><button class="btn sm" style="margin-top:8px" id="stSub">${App.isPro()?'Управлять подпиской':'Оформить подписку'}</button>`:''}
   <label class="lb">Данные</label><div class="row"><button class="btn sm" id="stExp">⬇ Резервная копия</button><label class="btn sm">⬆ Восстановить<input type="file" accept=".json" id="stImp" hidden></label><button class="btn sm dan" id="stDelAcc">Удалить аккаунт</button></div>
   <p class="small muted" style="margin-top:6px">Все данные хранятся только в этом браузере. Резервная копия — файл, который можно перенести на другое устройство.</p></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="stSave">Сохранить</button></div>`);
  $$('[data-col]',m).forEach(b=>b.onclick=()=>{color=b.dataset.col;$$('[data-col]',m).forEach(x=>x.classList.toggle('on',x===b));document.body.classList.remove('th-green','th-pink','th-orange');if(color!=='violet')document.body.classList.add('th-'+color)});
  $('#stFile',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');const s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);avatar=c.toDataURL('image/jpeg',.85);const a=$('#stAv',m);a.style.backgroundImage=`url(${avatar})`;a.style.color='transparent'};im.src=r.result};r.readAsDataURL(f)};
  const ad=$('#stAvDel',m);if(ad)ad.onclick=()=>{avatar='';const a=$('#stAv',m);a.style.backgroundImage='';a.style.color='#fff'};
  $('#stNot',m).onclick=()=>{if(!('Notification' in window)){toast('Браузер не поддерживает уведомления');return}Notification.requestPermission().then(p=>toast(p==='granted'?'Напоминания включены 🔔':'Уведомления запрещены в браузере'))};
  const sb=$('#stSub',m);if(sb)sb.onclick=()=>{m.close();openSubscription()};
  $('#stExp',m).onclick=()=>{const dump={app:'qed-math-space',v:1,at:Date.now(),user:{...u,pass:undefined},data:App.data};download(`qed-backup-${fmtDate(Date.now())}.json`,JSON.stringify(dump),'application/json');toast('Резервная копия скачана')};
  $('#stImp',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.app!=='qed-math-space'||!d.data)throw 0;confirmBox('Заменить текущие данные данными из резервной копии?',()=>{App.data=Object.assign(App.loadData('__none__'),d.data);App.save();closeModals();toast('Данные восстановлены');route()},'Восстановить')}catch(x){toast('Это не резервная копия QED Math Space')}};r.readAsText(f)};
  $('#stDelAcc',m).onclick=()=>confirmBox('Удалить аккаунт и все его данные с этого устройства? Это необратимо.',()=>{App.saveUsers(App.users().filter(x=>x.id!==u.id));store.del('data:'+u.id);closeModals();logout()});
  $('#stSave',m).onclick=()=>{
    u.last=$('#stL',m).value.trim();u.first=$('#stF',m).value.trim()||u.first;u.mid=$('#stM',m).value.trim();u.color=color;u.avatar=avatar;
    const s=$('#stS',m);if(s)u.subject=s.value;
    App.saveUser();App.applyTheme();m.close();toast('Сохранено');renderSidebar();
  };
  m.close=(orig=>()=>{orig();App.applyTheme()})(m.close);
}

/* ===================== ПОДПИСКА ===================== */
function openSubscription(){
  let plan='year';
  const m=modal(`<div class="sub-head"><button class="xbtn" data-close>✕</button><span class="pill" style="background:rgba(255,255,255,.2);color:#fff">● ${App.isPro()?'Подписка PRO активна':'Сейчас бесплатный тариф'}</span><div class="h1" style="margin-top:10px">Подписка ${SCHOOL}</div><div style="opacity:.85">Все возможности платформы без ограничений</div></div>
   <div class="mb"><table class="cmp" style="width:100%;border-collapse:collapse;margin-top:6px"><tr><th></th><th>Бесплатно</th><th>Подписка</th></tr>
    <tr><td>Ученики в списке</td><td>${LIMITS.students}</td><td>без ограничений</td></tr><tr><td>Доски</td><td>${LIMITS.boards}</td><td>без ограничений</td></tr><tr><td>Сохранённые тесты</td><td>${LIMITS.tests}</td><td>без ограничений</td></tr>
    <tr><td>Генератор и MathFort 9</td><td>✓</td><td>✓</td></tr><tr><td>Живые уроки и ДЗ</td><td>✓</td><td>✓</td></tr><tr><td>Учёт оплат и статистика</td><td>—</td><td>✓</td></tr></table>
   <div class="plans"><div class="plan" data-p="month"><div class="small muted">Месяц</div><div class="pr">2 990 ₸</div><div class="small muted">каждый месяц</div></div><div class="plan on" data-p="year"><span class="badge">Выгоднее на 5 980 ₸</span><div class="small muted">Год</div><div class="pr">29 900 ₸</div><div class="small muted">около 2 490 ₸ в месяц</div></div></div>
   <p class="small muted" style="margin-top:12px">Онлайн-оплата подключается вместе с сервером. Пока для подключения напишите автору платформы — ${AUTHOR}. Кнопка ниже включает PRO на этом устройстве в демонстрационном режиме, чтобы вы могли попробовать все функции.</p></div>
   <div class="mf">${App.isPro()?'<button class="btn" id="sbOff">Вернуться на бесплатный</button>':''}<button class="btn pri" id="sbGo" style="flex:1">${App.isPro()?'Готово':'Включить PRO (демо)'}</button></div>`);
  $$('[data-p]',m).forEach(p=>p.onclick=()=>{plan=p.dataset.p;$$('[data-p]',m).forEach(x=>x.classList.toggle('on',x===p))});
  $('#sbGo',m).onclick=()=>{if(!App.user){m.close();return needLogin()}if(!App.isTeacher()){m.close();return}if(!App.isPro()){App.data.plan='pro';App.data.planKind=plan;App.save();toast('PRO включён (демо) ⭐')}m.close();route()};
  const off=$('#sbOff',m);if(off)off.onclick=()=>{App.data.plan='free';App.save();m.close();route()};
}
function openDoc(k){
  const T={terms:['Пользовательское соглашение',`<p>${SCHOOL} — образовательная платформа для репетиторов и учеников. Автор платформы — ${AUTHOR}.</p><p>Материалы MathFort 9 предназначены для подготовки к итоговой аттестации и используются в учебных целях. Пользователь отвечает за содержание собственных тестов и сообщений.</p><p>Платформа предоставляется «как есть»; данные хранятся на устройстве пользователя, поэтому рекомендуется регулярно делать резервную копию.</p>`],
   privacy:['Политика конфиденциальности',`<p>Платформа не передаёт ваши данные на сервер: аккаунты, ученики, тесты, оценки, сообщения и доски хранятся только в памяти вашего браузера (localStorage).</p><p>Ссылки на тесты содержат сами задания; код результата содержит ответы ученика — он передаётся учителю только тем способом, который выберет сам ученик.</p><p>Пароли хранятся в виде хеша. Удалить все данные можно в «Настройки → Удалить аккаунт» или очисткой данных сайта в браузере.</p>`]};
  const [t,b]=T[k];modal(`<div class="mh"><h3>${t}</h3><button class="xbtn" data-close>✕</button></div><div class="mb small" style="line-height:1.7">${b}</div><div class="mf"><button class="btn pri" data-close>Понятно</button></div>`);
}

/* ===================== ПРИЛОЖЕНИЕ (PWA) ===================== */
let deferredInstall=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
function installApp(){
  if(deferredInstall){deferredInstall.prompt();deferredInstall=null;return}
  modal(`<div class="mh"><h3>📲 Установить как приложение</h3><button class="xbtn" data-close>✕</button></div><div class="mb small" style="line-height:1.8">
   <b>iPhone / iPad (Safari):</b> кнопка «Поделиться» → «На экран „Домой“».<br><b>Android (Chrome):</b> меню ⋮ → «Установить приложение» / «Добавить на главный экран».<br><b>Компьютер (Chrome, Edge):</b> значок установки ⊕ справа в адресной строке.<br><b>Mac (Safari):</b> Файл → «Добавить в Dock».</div><div class="mf"><button class="btn pri" data-close>Понятно</button></div>`);
}
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));

/* ===================== СТАРТ ===================== */
App.load();
renderFooter();
route();
setInterval(remindLoop,60000);setTimeout(remindLoop,3000);
window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('qed:data:')&&App.user){App.data=App.loadData(App.user.id);if(!['lessons'].includes(App.route))renderSidebar()}});
