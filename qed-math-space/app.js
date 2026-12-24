/* =====================================================================
   QED Math Space — платформа для репетиторов
   Автор: Акерке Кайсаровна (Арыстанбек Ақерке Қайсарқызы)
   Всё хранится в браузере (localStorage). Сервер не нужен.
   ===================================================================== */
'use strict';
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>window.QED_SUPABASE&&window.crypto&&crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function newFileId(){return 'f'+uid()}
function connectTelegram(){window.open('https://t.me/qedmath_akerke_bot','_blank','noopener')}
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
function typeset(el){if(window.QED_GEO)try{QED_GEO.expand(el||document)}catch(_){}if(window.MathJax&&MathJax.typesetPromise){MathJax.typesetPromise(el?[el]:undefined).catch(()=>{})}else setTimeout(()=>typeset(el),400)}
function copy(text,msg='Скопировано'){(navigator.clipboard?navigator.clipboard.writeText(text):Promise.reject()).then(()=>toast(msg)).catch(()=>{const t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();try{document.execCommand('copy');toast(msg)}catch(e){prompt('Скопируйте:',text)}t.remove()})}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=typeof content==='string'&&content.startsWith('data:')?content:URL.createObjectURL(new Blob([content],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>a.remove(),100)}
const baseURL=()=>location.href.split('#')[0];

/* ===================== ЖИРАФ — талисман QED ===================== */
function giraffe(opts={}){
  const {pointer=false,look=false,cls=''}=opts;
  return `<svg class="gir ${cls}" viewBox="0 0 220 230" xmlns="http://www.w3.org/2000/svg" aria-label="Жираф Кьюди">
  <ellipse cx="110" cy="222" rx="62" ry="7" fill="#14232b" opacity=".08"/>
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
   <circle cx="${look?92:90}" cy="84" r="8" fill="#14232b"/><circle cx="${look?136:134}" cy="84" r="8" fill="#14232b"/>
   <circle cx="${look?95:93}" cy="80" r="3" fill="#fff"/><circle cx="${look?139:137}" cy="80" r="3" fill="#fff"/>
   <path d="M76 66 Q88 60 98 66" stroke="#7a4a1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M122 66 Q132 60 144 66" stroke="#7a4a1a" stroke-width="3" fill="none" stroke-linecap="round"/>
   <g transform="rotate(-8 110 40)">
    <rect x="86" y="38" width="48" height="14" rx="4" fill="#14232b"/>
    <polygon points="110,18 160,34 110,50 60,34" fill="#1f3a44"/>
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
const BANK=[];const TOPICS=[];
const mfFull=()=>BANK.length>0&&!window.MF_DEMO; // полный банк (подписка); MF_DEMO — пробный 1 вариант
// банк приходит с сервера только тем, у кого есть доступ (подписка учителя)
function fillBank(Vv,Ss){
  BANK.length=0;
  const add=(src,v,arr)=>arr&&arr.forEach((t,i)=>{
    const ex=t[4]||{};
    BANK.push({id:`${src}${v}-${i+1}`,src,v:+v,num:i+1,text:t[0],options:t[1]||null,answer:t[2]||null,topic:t[3]||'Разное',
      type:t[1]?'choice':'open',pts:ex.pts||1,ans:ex.ans||'',sol:ex.sol||''});
  });
  Vv=Vv||{};Ss=Ss||{};
  Object.keys(Vv).forEach(v=>add('T',v,Vv[v]));
  Object.keys(Ss).forEach(v=>add('C',v,Ss[v]));
  const m={};BANK.forEach(b=>{m[b.topic]=(m[b.topic]||0)+1});TOPICS.splice(0,TOPICS.length,...Object.entries(m).sort((a,b)=>b[1]-a[1]));
}
fillBank(window.MF_V,window.MF_S);
const MF_TOTAL=880;
function mfDemoLock(){const t=App.isTeacher&&App.isTeacher();const m=modal(`<div class="mh"><h3>🔒 Доступно в «Премиум»</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p>${t?'В пробном доступе открыт вариант 1. С тарифом «Премиум» вы получите все 31 вариант, экзамен 2024–25, сборник с решениями, тренажёр по темам, генератор вариантов и интерактивы — для себя и всех ваших учеников.':'Эта часть MathFort 9 откроется, когда ваш учитель подключит подписку QED Math Space. А пока решайте вариант 1!'}</p></div><div class="mf"><button class="btn" data-close>Позже</button>${t?'<button class="btn pri" id="dlGo">⭐ Подключить Премиум</button>':''}</div>`);const g=$('#dlGo',m);if(g)g.onclick=()=>{m.close();openSubscription('premium')}}
function mfLock(v){
  const st=window.Cloud&&Cloud.bankState;
  if(st==='loading'){v.innerHTML=`<div class="card glass" style="text-align:center;padding:40px">⏳ Загружаем банк заданий MathFort 9…</div>`;return}
  const u=App.user,role=u&&u.role;
  const msg=!u?['MathFort 9 — по подписке','Банк из '+MF_TOTAL+' заданий для подготовки к итоговой аттестации по алгебре (9 класс) открывается после оформления подписки. Войдите или зарегистрируйтесь.','<button class="btn pri" id="mlGo">Войти / Регистрация</button>']
   :role==='teacher'?['MathFort 9 — по подписке','Генератор вариантов и банк из '+MF_TOTAL+' заданий (тренировочные варианты, экзамен 2024–2025, сборник с решениями) доступны с подпиской PRO или «Премиум».','<button class="btn pri" id="mlGo">⭐ Оформить подписку</button>']
   :['MathFort 9 пока закрыт','Тренажёр открывается, когда ваш учитель подключил подписку QED Math Space. Спросите своего учителя.',''];
  v.innerHTML=`<div class="card glass" style="text-align:center;padding:40px 24px;max-width:560px;margin:20px auto"><div style="font-size:44px">🔒</div><h2 style="margin:10px 0">${msg[0]}</h2><p class="muted">${msg[1]}</p><div style="margin-top:16px">${msg[2]}</div></div>`;
  const b=$('#mlGo',v);if(b)b.onclick=()=>u?openSubscription():openAuth('login','Войдите, чтобы открыть MathFort 9');
}
const srcName=b=>b.src==='G'?'Геометрия · '+(b.gname||''):b.src==='T'?(b.v===31?'Экзамен 2024–25':`Тренировочный ${b.v}`):`Сборник, вар. ${b.v}`;
const bankToQ=b=>({id:uid(),bank:b.id,type:b.type,text:b.text,options:b.options?b.options.slice():null,answer:b.answer,topic:b.topic,pts:b.pts,ans:b.ans,sol:b.sol,src:srcName(b)+', №'+b.num});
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
    return Object.assign({tests:[],students:[],groups:[],homework:[],events:[],boards:[],lessons:[],messages:{},read:{},tips:{},plan:'free',inbox:[],results:[],live:null,requests:[],trash:[]},d);
  },
  save(){if(this.user)store.set('data:'+this.user.id,this.data)},
  saveUser(){const us=this.users();const i=us.findIndex(u=>u.id===this.user.id);if(i>=0){us[i]=this.user;this.saveUsers(us)}},
  isTeacher(){return this.user&&this.user.role==='teacher'},
  isPro(){return this.data&&(this.data.plan==='pro'||this.data.plan==='premium')},
  isPremium(){return this.data&&this.data.plan==='premium'},
  name(u=this.user){return u?[u.first,u.last].filter(Boolean).join(' '):'Гость'},
  applyTheme(){document.body.classList.remove('th-ocean','th-rose','th-sand');const c=this.user&&this.user.color;if(['ocean','rose','sand'].includes(c))document.body.classList.add('th-'+c)},
  openNav(){document.body.classList.add('nav')},
  closeNav(){document.body.classList.remove('nav')},
  go(r){location.hash='#/'+r},
};


/* ===================== ФАЙЛЫ (IndexedDB) ===================== */
/* PDF и фото хранятся в IndexedDB браузера: там помещаются сотни мегабайт, в отличие от localStorage */
const FileStore={
  db:null,
  open(){return this.db?Promise.resolve(this.db):new Promise((ok,no)=>{const r=indexedDB.open('qed-files',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>{this.db=r.result;ok(this.db)};r.onerror=()=>no(r.error)})},
  async put(id,blob){const db=await this.open();return new Promise((ok,no)=>{const t=db.transaction('f','readwrite');t.objectStore('f').put(blob,id);t.oncomplete=()=>ok();t.onerror=()=>no(t.error)})},
  async get(id){const db=await this.open();return new Promise((ok,no)=>{const r=db.transaction('f').objectStore('f').get(id);r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})},
  async del(id){const db=await this.open();return new Promise(ok=>{const t=db.transaction('f','readwrite');t.objectStore('f').delete(id);t.oncomplete=()=>ok();t.onerror=()=>ok()})},
};
const MAX_FILE=50*1024*1024;
function shrinkImage(file){
  return new Promise(ok=>{
    if(!file.type.startsWith('image/')||file.type==='image/gif'){ok(file);return}
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{const k=Math.min(1,1800/Math.max(im.width,im.height));if(k===1&&file.size<1.5e6){URL.revokeObjectURL(url);ok(file);return}
      const c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      c.toBlob(b=>{URL.revokeObjectURL(url);ok(b||file)},'image/jpeg',.85)};
    im.onerror=()=>{URL.revokeObjectURL(url);ok(file)};im.src=url;
  });
}
async function saveFiles(fileList,onStep){
  const out=[];let k=0;const all=[...fileList];
  for(const f of all){
    k++;if(f.size>MAX_FILE){toast(`«${f.name}» больше 50 МБ — пропущен. Сожмите PDF или добавьте ссылкой`,6000);continue}
    if(onStep)onStep(k,all.length,f);
    const blob=await shrinkImage(f);const id=newFileId();
    await FileStore.put(id,blob);
    out.push({id,name:f.name,type:blob.type||f.type,size:blob.size});
  }
  return out;
}
const fileIcon=f=>f.circle?'🎥':(f.type||'').startsWith('video/')?'🎬':(f.type==='text/html'||/\.html?$/i.test(f.name||''))?'🎯':f.type==='application/pdf'?'📄':f.type.startsWith('image/')?'🖼':'📎';
const fmtSize=b=>b>1e6?(b/1e6).toFixed(1)+' МБ':Math.max(1,Math.round(b/1e3))+' КБ';
function filesHTML(files,{del=false}={}){
  if(!files||!files.length)return '';
  return `<div class="files">${files.map((f,i)=>`<button class="fchip" data-file="${f.id}" data-fname="${esc(f.name)}" data-ftype="${esc(f.type)}"><span>${fileIcon(f)}</span><b>${esc(f.name)}</b><small>${fmtSize(f.size||0)}</small>${del?`<i data-fdel="${i}" title="Убрать">✕</i>`:''}</button>`).join('')}</div>`;
}
function bindFiles(root){$$('[data-file]',root).forEach(b=>b.onclick=e=>{if(e.target.closest('[data-fdel]'))return;openFile({id:b.dataset.file,name:b.dataset.fname,type:b.dataset.ftype})})}
async function openFile(f){
  const blob=await FileStore.get(f.id).catch(()=>null);
  if(!blob){toast('Файл не найден на этом устройстве');return}
  const url=URL.createObjectURL(blob);
  const isHtml=f.type==='text/html'||/\.html?$/i.test(f.name);
  const body=isHtml?`<iframe sandbox="allow-scripts allow-forms allow-modals allow-popups" src="${URL.createObjectURL(new Blob([blob],{type:'text/html;charset=utf-8'}))}" style="width:100%;height:74vh;border:0;border-radius:12px;background:#fff"></iframe>`
    :f.type.startsWith('image/')?`<img src="${url}" style="max-width:100%;border-radius:12px;display:block;margin:auto">`
    :f.type==='application/pdf'?`<iframe src="${url}" style="width:100%;height:70vh;border:0;border-radius:12px;background:#fff"></iframe>`
    :`<p class="muted">Предпросмотр недоступен — скачайте файл.</p>`;
  const m=modal(`<div class="mh"><h3>${fileIcon(f)} ${esc(f.name)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${body}</div>
   <div class="mf"><a class="btn" href="${url}" target="_blank" rel="noopener">Открыть отдельно</a><a class="btn pri" href="${url}" download="${esc(f.name)}">⬇ Скачать</a></div>`,{wide:true,onClose:()=>setTimeout(()=>URL.revokeObjectURL(url),1000)});
}
// поле выбора файлов с предпросмотром списка
function filePicker(root,sel,{accept='application/pdf,image/*',label='📎 Прикрепить PDF или фото'}={}){
  const box=$(sel,root);const state={files:[]};
  box.innerHTML=`<label class="drop"><input type="file" multiple hidden><span>${label}</span><small>PDF, JPG, PNG · до 50 МБ · можно несколько</small></label><div class="pickd"></div>`;
  const inp=$('input',box),list=$('.pickd',box);
  const paint=()=>{list.innerHTML=state.files.map((f,i)=>`<div class="fchip" ${f.size>MAX_FILE?'style="border-color:#e5484d;color:#c62828"':''}><span>${f.size>MAX_FILE?'⚠️':f.type==='application/pdf'?'📄':/html/.test(f.type)||/\.html?$/i.test(f.name)?'🎯':'🖼'}</span><b>${esc(f.name)}</b><small>${fmtSize(f.size)}${f.size>MAX_FILE?' — больше 50 МБ':''}</small><i data-rm="${i}">✕</i></div>`).join('')+(state.files.some(f=>f.size>MAX_FILE)?'<p class="small" style="color:#c62828;margin-top:6px">Файл больше 50 МБ не загрузится. Сожмите PDF (например, на ilovepdf.com → «Сжать PDF») или добавьте материал как «Ссылку» на Google Диск.</p>':'');$$('[data-rm]',list).forEach(x=>x.onclick=()=>{state.files.splice(+x.dataset.rm,1);paint()})};
  // без accept: на Mac фильтр иногда блокирует кнопку «Выгрузить» — проверяем тип сами
  const okType=f=>{const n=f.name.toLowerCase();return (/pdf/.test(accept)&&(/\.pdf$/.test(n)||f.type==='application/pdf'))||(/image/.test(accept)&&(/^image\//.test(f.type)||/\.(jpe?g|png|heic|heif|webp|gif)$/.test(n)))||(/html/.test(accept)&&/\.html?$/.test(n))};
  const addF=fs=>{const ok=[...fs].filter(okType),bad=[...fs].length-ok.length;state.files.push(...ok);if(bad)toast('Этот тип файла не подходит: нужен '+(/html/.test(accept)?'HTML или PDF':'PDF или фото'),4000);paint()};
  inp.onchange=()=>{addF(inp.files);inp.value=''};
  const lab=$('.drop',box);
  lab.ondragover=e=>{e.preventDefault();lab.classList.add('over')};lab.ondragleave=()=>lab.classList.remove('over');
  lab.ondrop=e=>{e.preventDefault();lab.classList.remove('over');addF(e.dataTransfer.files)};
  return state;
}

/* ===================== ТЕЛЕФОНЫ, СВЯЗИ, КОРЗИНА ===================== */
const normPhone=s=>{const d=String(s||'').replace(/\D/g,'');if(d.length<10)return d;return '7'+d.slice(-10)};
const fmtPhone=p=>{p=normPhone(p);return p.length===11?`+7 ${p.slice(1,4)} ${p.slice(4,7)} ${p.slice(7,9)} ${p.slice(9)}`:p};
const dayKey=d=>{d=new Date(d);return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`};
const sameDay=(a,b)=>dayKey(a)===dayKey(b);
function teacherList(){return App.users().filter(u=>u.role==='teacher').map(t=>({t,d:store.get('data:'+t.id,null)})).filter(x=>x.d)}
function linkedTeachers(){ // ученик ↔ учитель по email
  if(!App.user||App.user.role!=='student')return [];
  const em=App.user.email;
  return teacherList().map(({t,d})=>{const s=(d.students||[]).find(x=>!x.deleted&&(x.email||'').toLowerCase()===em);return s?{t,d,s}:null}).filter(Boolean);
}
function linkedChildren(){ // родитель ↔ ученики по номеру телефона
  if(!App.user||App.user.role!=='parent')return [];
  const ph=App.user.phone;const out=[];
  teacherList().forEach(({t,d})=>(d.students||[]).filter(s=>!s.deleted&&s.parentPhone&&normPhone(s.parentPhone)===ph).forEach(s=>out.push({t,d,s})));
  return out;
}
function saveTeacherData(tid,d){store.set('data:'+tid,d);if(App.user&&App.user.id===tid)App.data=App.loadData(tid)}
const TRASH_DAYS=14;
const TRASH_KIND={tests:'Тест',students:'Ученик',boards:'Доска',homework:'Домашнее задание'};
function toTrash(kind,item){
  App.data[kind]=App.data[kind].filter(x=>x.id!==item.id);
  (App.data.trash=App.data.trash||[]).unshift({id:uid(),kind,item,at:Date.now()});
  App.save();toast(`Перемещено в корзину · хранится ${TRASH_DAYS} дней`);
}
function purgeTrash(){if(!App.data||!App.data.trash)return;const lim=Date.now()-TRASH_DAYS*864e5;const old=App.data.trash.filter(x=>x.at<lim);if(old.length){App.data.trash=App.data.trash.filter(x=>x.at>=lim);App.save()}}
function openTrash(){
  const T=App.data.trash||[];
  const m=modal(`<div class="mh"><h3>🗑 Корзина</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted" style="margin-bottom:10px">Удалённое хранится ${TRASH_DAYS} дней, потом исчезает навсегда.</p>
   ${T.length?T.map(x=>{const left=Math.max(0,TRASH_DAYS-Math.floor((Date.now()-x.at)/864e5));const nm=x.kind==='students'?stuName(x.item):x.kind==='homework'?hwTitle(x.item):x.item.title;return `<div class="row lrow"><span class="pill gr">${TRASH_KIND[x.kind]}</span><b class="grow">${esc(nm)}</b><span class="small muted">ещё ${left} дн.</span><button class="btn sm" data-res="${x.id}">↺ Вернуть</button><button class="btn sm dan" data-kill="${x.id}">✕</button></div>`}).join(''):'<p class="muted">Корзина пуста</p>'}</div>
   <div class="mf">${T.length?'<button class="btn dan" id="trAll">Очистить корзину</button>':''}<button class="btn pri" data-close>Готово</button></div>`);
  $$('[data-res]',m).forEach(b=>b.onclick=()=>{const x=T.find(y=>y.id===b.dataset.res);App.data[x.kind].unshift(x.item);App.data.trash=T.filter(y=>y!==x);App.save();m.close();openTrash();route()});
  $$('[data-kill]',m).forEach(b=>b.onclick=()=>{App.data.trash=T.filter(y=>y.id!==b.dataset.kill);App.save();m.close();openTrash()});
  const all=$('#trAll',m);if(all)all.onclick=()=>confirmBox('Удалить всё из корзины навсегда?',()=>{App.data.trash=[];App.save();m.close()});
}

/* ===================== QR-КОД ===================== */
function qrSVG(text,size=180){
  try{const q=qrcode(0,'M');q.addData(unescape(encodeURIComponent(text)));q.make();const n=q.getModuleCount(),c=size/(n+8);let p='';
    for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))p+=`M${(k+4)*c},${(r+4)*c}h${c}v${c}h-${c}z`;
    return `<svg class="qr" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}"><rect width="100%" height="100%" rx="14" fill="#fff"/><path d="${p}" fill="#14232b"/></svg>`;
  }catch(e){return ''}
}
function inviteBox(link,text){
  return `<div class="invite">${link.length<1200?qrSVG(link):''}<div class="grow"><div class="linkbox"><input class="inp" readonly value="${esc(link)}"><button class="btn pri sm" data-copylink="${esc(link)}">Копировать</button></div>
   <div class="row" style="margin-top:8px"><a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text+'\n'+link)}">WhatsApp</a><a class="btn sm" target="_blank" rel="noopener" href="https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}">Telegram</a></div></div></div>`;
}
function bindInvite(root){$$('[data-copylink]',root).forEach(b=>b.onclick=()=>copy(b.dataset.copylink,'Ссылка скопирована'))}
function inviteStudent(s){
  const link=`${baseURL()}#join=student&e=${encodeURIComponent(s.email||'')}&n=${encodeURIComponent(s.first||'')}`;
  const m=modal(`<div class="mh"><h3>Пригласить ученика</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   ${s.email?'':'<p class="fb no small" style="margin:0 0 10px">Сначала укажите email ученика в его карточке — по нему кабинет ученика свяжется с вами.</p>'}
   <p class="small muted" style="margin-bottom:10px">${esc(s.first||'Ученик')} откроет ссылку или наведёт камеру на QR-код и зарегистрируется — домашние задания, расписание и сообщения появятся у него сами.</p>
   ${inviteBox(link,`Приглашение в ${SCHOOL}: здесь домашние задания и расписание занятий`)}</div>`);
  bindInvite(m);
}
function inviteParent(s){
  if(!s.parentPhone&&!s.parentEmail){toast('Укажите email или телефон родителя в карточке ученика');editStudent(s);return}
  const link=`${baseURL()}#join=parent&p=${normPhone(s.parentPhone)}&e=${encodeURIComponent(s.parentEmail||'')}&n=${encodeURIComponent(s.parentName||'')}`;
  const m=modal(`<div class="mh"><h3>Пригласить родителя</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted" style="margin-bottom:10px">Родитель регистрируется ${s.parentEmail?`с почтой <b>${esc(s.parentEmail)}</b>`:`по номеру <b>${fmtPhone(s.parentPhone)}</b>`} и сразу видит посещаемость, домашние задания, оценки и день оплаты ${esc(s.first||'ребёнка')}. Уведомления приходят автоматически.</p>
   ${inviteBox(link,`Здравствуйте! Это кабинет родителя в ${SCHOOL}: посещаемость, домашние задания и оплата занятий ${s.first||''}`)}</div>`);
  bindInvite(m);
}

/* ===================== ОПЛАТА ===================== */
function payDateIn(y,m,day){const last=new Date(y,m+1,0).getDate();return new Date(y,m,Math.min(day,last),10,0,0,0)}
function packInfo(s,d){ // оплата пакетом: N занятий за фиксированную сумму
  if(s.payMode!=='pack')return null;const N=Math.max(1,+s.packN||8),price=+s.price||0,now=Date.now();
  const used=lessonsOf(s,d).filter(e=>e.start<now&&e.att!=='cancelled').length;
  const paid=(s.payments||[]).reduce((a,p)=>a+(+p.amount||0),0);
  const P=price?Math.floor((paid+0.5)/price):0; // оплачено пакетов
  const Pe=Math.max(P,1); // если оплату ещё не отмечали — считаем первый пакет текущим
  const cur=Math.min(N,Math.max(0,used-(Pe-1)*N)); // занятий в текущем пакете
  const left=P*N-used; // сколько оплаченных занятий осталось
  const due=used>0&&used>=Pe*N; // все занятия текущего пакета проведены, следующий не оплачен
  return {N,price,used,P,cur,left,due,over:Math.max(0,used-Pe*N),key:P,asked:due&&s.packAsk===P,skipped:due&&s.packSkip===P}}
function nextPayDate(s,from=Date.now()){
  if(!s.payDay||s.payMode==='pack')return null;const d=new Date(from);d.setHours(0,0,0,0);
  let p=payDateIn(d.getFullYear(),d.getMonth(),+s.payDay);if(p<d)p=payDateIn(d.getFullYear(),d.getMonth()+1,+s.payDay);return p;
}
function payDatesPassed(s){ // сколько дней оплаты уже наступило с момента добавления ученика
  if(!s.payDay)return 0;const start=new Date(s.created||Date.now());let n=0;
  let y=start.getFullYear(),m=start.getMonth();const now=Date.now();
  for(let i=0;i<240;i++){const p=payDateIn(y,m,+s.payDay);if(p.getTime()>now)break;if(p.getTime()>=new Date(start).setHours(0,0,0,0))n++;m++;if(m>11){m=0;y++}}
  return n;
}

/* ===================== НАВИГАЦИЯ ===================== */
const I_BELL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5a2.2 2.2 0 004 0"/></svg>';
const I_HOME='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/></svg>';
const I_FAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M2.5 20c.5-3.4 2.7-5.5 5.5-5.5s5 2.1 5.5 5.5M14 20c.3-2.6 1.6-4.3 3-4.3s2.8 1.7 3.2 4.3"/></svg>';
const I_TRASH='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>';
const I_CARDS='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="7" y="3" width="13" height="16" rx="2.5"/><path d="M4 7v12a2 2 0 002 2h10"/><path d="M11 8h5M11 12h5" stroke-linecap="round"/></svg>';
const I_LIB='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19V5a2 2 0 012-2h4v18H6a2 2 0 01-2-2z"/><path d="M10 3h4v18h-4zM14 4l4-1 3 17-4 1z"/></svg>';
const I_SUN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
const I_WAL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="3"/><path d="M16 13h2M3 9h15a3 3 0 013 3"/></svg>';
const I_GLOBE='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>';
const NAV_T=[['today','Сегодня',I_SUN],['generator','Генератор',I.gen],['tests','Тесты',I.tests],['cards','Карточки',I_CARDS],['library','Библиотека',I_LIB],['lessons','Уроки',I.lesson],['homework','Домашние задания',I.hw],['students','Ученики',I.stu],['calendar','Календарь',I.cal],['finance','Финансы',I_WAL],['page','Моя страница',I_GLOBE],['board','Доска',I.board],['messages','Сообщения',I.msg],['notif','Уведомления',I_BELL],['mathfort','MathFort 9',I.mf],['help','Помощь',I.help]];
const NAV_S=[['mytasks','Мои задания',I.hw],['calendar','Расписание',I.cal],['mathfort','MathFort 9',I.mf],['results','Мои результаты',I.res],['messages','Сообщения',I.msg],['notif','Уведомления',I_BELL],['generator','Генератор',I.gen],['help','Помощь',I.help]];
const NAV_P=[['family','Мой ребёнок',I_FAM],['calendar','Расписание',I.cal],['notif','Уведомления',I_BELL],['messages','Сообщения',I.msg],['mathfort','MathFort 9',I.mf],['help','Помощь',I.help]];
const NAV_G=[['home','Главная',I_HOME],['generator','Генератор',I.gen],['mathfort','MathFort 9',I.mf],['help','Помощь',I.help]];
const TITLES={today:'Сегодня',finance:'Финансы',page:'Моя страница',library:'Библиотека',cards:'Карточки',home:'Главная',generator:'Генератор',tests:'Тесты',lessons:'Уроки',homework:'Домашние задания',students:'Ученики',board:'Доска',messages:'Сообщения',calendar:'Календарь',mathfort:'MathFort 9',help:'Помощь',mytasks:'Мои задания',results:'Мои результаты',family:'Мой ребёнок',notif:'Уведомления'};
const ROLE_NAME={teacher:'Учитель',student:'Ученик',parent:'Родитель'};
const navFor=u=>!u?NAV_G:u.role==='teacher'?NAV_T:u.role==='parent'?NAV_P:NAV_S;
// платные разделы видны в меню только тем, у кого есть доступ (банк MathFort выдаёт сервер)
const navAllowed=(r,u)=>r==='mathfort'?BANK.length>0:r==='generator'?(mfFull()||!!u&&u.role==='teacher'):r==='inter'?!!u:true;
const homeFor=u=>!u?'home':u.role==='teacher'?'today':u.role==='parent'?'family':'mytasks';

function unreadCount(){
  if(!App.user)return 0;
  let n=NEWS.filter(x=>!(App.data.read.news||[]).includes(x.id)).length;
  msgDialogs().forEach(d=>n+=d.unread);
  return n;
}
function renderSidebar(){
  const u=App.user;
  const nav=navFor(u).filter(([r])=>navAllowed(r,u));
  const unread=unreadCount();
  const nN=u?unreadNotifs().length:0;
  const hwNew=u&&u.role==='student'?myInbox().filter(h=>h.status==='assigned').length:0;
  const cnt=r=>{const n=r==='messages'?unread:r==='notif'?nN:r==='mytasks'?hwNew:r==='hero'&&window.gameBadge?gameBadge():0;return n?`<span class="cnt">${n>99?'99+':n}</span>`:''};
  $('#sidebar').innerHTML=`
   <div class="sb-logo" onclick="App.go('${homeFor(u)}')"><div class="lg">∎</div><div><span class="brand">QED</span><small>Math Space</small></div></div>
   <nav class="sb-nav">${nav.map(([r,t,ic])=>`<button class="nv ${App.route===r?'on':''}" onclick="App.go('${r}')"><i class="dot"></i>${ic}<span>${t}</span>${cnt(r)}</button>`).join('')}</nav>
   ${u?`<div class="sb-user" onclick="openSettings()"><div class="av" style="${u.avatar?`background-image:url(${u.avatar});color:transparent`:''}">${esc((u.first||'?')[0].toUpperCase())}</div><div style="min-width:0"><div class="nm">${esc(App.name())}${App.isPro()?`<span class="pro-badge">${App.isPremium()?'PREMIUM':'PRO'}</span>`:''}</div><div class="rl">${ROLE_NAME[u.role]}</div></div></div>
   <div class="sb-small">${u.role==='teacher'?`<button class="nv" onclick="openSubscription()">${I.star}<span>Подписка</span></button><button class="nv" onclick="openTrash()">${I_TRASH}<span>Корзина</span></button>`:''}<button class="nv" onclick="openSettings()">${I.set}<span>Настройки</span></button><button class="nv" onclick="logout()">${I.out}<span>Выйти</span></button></div>`
   :`<button class="btn pri" style="width:100%;margin-top:10px" onclick="openAuth('login')">Войти <span class="arr">→</span></button><button class="btn glassbtn" style="width:100%;margin-top:8px" onclick="openAuth('reg','Создайте аккаунт — это бесплатно')">Регистрация</button>`}`;
  $('#mtopTitle').textContent=TITLES[App.route]||SCHOOL;
  $('#mtopRight').innerHTML=u?`<button class="iconbtn" onclick="App.go('notif')" aria-label="Уведомления">🔔${nN?`<span class="dotn">${nN}</span>`:''}</button>`:'';
}
function renderFooter(){
  $('#foot').innerHTML=`<div class="fbrand"><b>QED</b> Math Space</div><div>© 2026 ${SCHOOL} · Автор платформы: ${AUTHOR}</div><div><a onclick="openSubscription()">Тарифы</a> · <a onclick="openDoc('terms')">Соглашение</a> · <a onclick="openDoc('privacy')">Конфиденциальность</a></div>`;
}
function animateIn(root){
  $$('.card,.kpi,.nitem',root).forEach((x,i)=>{if(!x.style.getPropertyValue('--d'))x.style.setProperty('--d',Math.min(i,12)*45+'ms')});
  clearTimeout(animateIn.t);animateIn.t=setTimeout(()=>root.classList.remove('enter'),1100);
}
function route(){
  { // адрес страницы учителя вида qedmath.kz/akerkearystanbek
    const m=location.pathname.match(/^\/([a-z0-9]{3,40})\/?$/);
    if(m&&!/^(index|board|app|cloud|style)$/.test(m[1])){history.replaceState(null,'','/#p='+m[1])}
  }
  const h=location.hash||'';
  if(h.startsWith('#hw=')||h.startsWith('#t=')){openSharedLink(h);return}
  if(h.startsWith('#p=')){renderSidebar();renderPublic(decodeURIComponent(h.slice(3)));return}
  document.body.classList.remove('public','is-home');
  if(h.startsWith('#join=')){const q=new URLSearchParams(h.slice(1));history.replaceState(null,'',location.pathname+'#/');
    if(!App.user)openAuth('reg',q.get('join')==='parent'?'Кабинет родителя: посещаемость, ДЗ и оплата':'Ваш учитель приглашает вас в QED Math Space',q.get('join'),{phone:q.get('p'),email:q.get('e'),first:q.get('n')});
    else toast('Вы уже вошли как '+App.name()+'. Чтобы принять приглашение, выйдите из аккаунта.',5000);}
  let r=(location.hash||'').replace(/^#\/?/,'')||'';
  const u=App.user;
  const allowed=navFor(u).map(x=>x[0]);
  if(!r||!allowed.includes(r))r=homeFor(u);
  App.route=r;
  App.closeNav();
  renderSidebar();
  const v=$('#view');
  v.classList.remove('enter');void v.offsetWidth;v.classList.add('enter');
  v.innerHTML='';
  document.body.classList.toggle('is-home',r==='home');
  removeTip();
  (VIEWS[r]||VIEWS.generator)(v);
  animateIn(v);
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
function findUser(login){
  const users=App.users();login=String(login||'').trim().toLowerCase();
  if(login.includes('@'))return users.find(x=>x.email===login);
  const ph=normPhone(login);return ph.length===11?users.find(x=>x.phone===ph):null;
}
function openAuth(tab='login',banner='Войдите, чтобы сохранять варианты и работать с учениками',role0='teacher',pre={}){
  closeModals();
  let role=role0||'teacher';
  const m=modal(`<div class="mh"><div class="authlogo"><span class="lg">∎</span><b>QED</b> Math Space</div><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="authban">${giraffe()}<span>🔒 ${esc(banner)}</span></div>
   <div class="seg full"><button id="tLogin">Войти</button><button id="tReg">Регистрация</button></div>
   <div id="authBody"></div></div>`);
  const body=$('#authBody',m);
  const roleCard=(r,ic,t,d)=>`<div class="role ${role===r?'on':''}" data-r="${r}">${ic.replace('<svg','<svg width="24" height="24"')}<b>${t}</b><span>${d}</span></div>`;
  function paint(){
    $('#tLogin',m).classList.toggle('on',tab==='login');$('#tReg',m).classList.toggle('on',tab==='reg');
    if(tab==='login'){
      body.innerHTML=`<label class="lb">Email или телефон</label><input class="inp" id="aLogin" placeholder="teacher@school.kz или +7 701 …" autocomplete="username" value="${esc(pre.phone?fmtPhone(pre.phone):pre.email||'')}">
       <label class="lb">Пароль</label><input class="inp" id="aPass" type="password" placeholder="••••••••" autocomplete="current-password">
       <div class="row sp" style="margin:8px 0 14px"><span class="small muted">Родители входят по номеру телефона</span><a class="small" style="cursor:pointer" id="aForgot">Забыли пароль?</a></div>
       <button class="btn pri" style="width:100%" id="aGo">Войти <span class="arr">→</span></button>`;
      $('#aForgot',m).onclick=()=>toast('Пока аккаунты хранятся на этом устройстве. Сброс пароля по коду появится вместе с сервером и Telegram-ботом.',5000);
    }else{
      const isP=role==='parent';
      body.innerHTML=`<div class="roles three">${roleCard('teacher',I.board,'Учитель','Веду занятия')}${roleCard('student',I.tests,'Ученик','Выполняю ДЗ')}${roleCard('parent',I_FAM,'Родитель','Слежу за успехами')}</div>
       <div class="grid2"><div><label class="lb">Фамилия</label><input class="inp" id="aLast" placeholder="${isP?'Серикова':'Иванова'}"></div><div><label class="lb">Имя</label><input class="inp" id="aFirst" placeholder="${isP?'Айгуль':'Мария'}" value="${esc(pre.first||'')}"></div></div>
       ${isP?`<label class="lb">Номер телефона</label><input class="inp" id="aPhone" type="tel" placeholder="+7 701 123 45 67" value="${esc(pre.phone?fmtPhone(pre.phone):'')}">
         <p class="small muted" style="margin-top:6px">Тот же номер, который вы дали учителю — по нему платформа найдёт вашего ребёнка.</p>`
        :`<label class="lb">Email</label><input class="inp" id="aEmail" type="email" placeholder="${role==='student'?'student@mail.kz':'teacher@school.kz'}" value="${esc(pre.email||'')}">`}
       <label class="lb">Пароль</label><input class="inp" id="aPass" type="password" placeholder="не менее 6 символов" autocomplete="new-password">
       <label class="chk" style="margin:14px 0"><input type="checkbox" id="aAgree"><span>Регистрируясь, я принимаю <a onclick="openDoc('privacy')">Политику конфиденциальности</a> и <a onclick="openDoc('terms')">Пользовательское соглашение</a>.</span></label>
       <button class="btn pri" style="width:100%" id="aGo">Создать аккаунт <span class="arr">→</span></button>`;
      $$('.role',m).forEach(r=>r.onclick=()=>{
        const keep={last:$('#aLast',m).value,first:$('#aFirst',m).value};role=r.dataset.r;paint();$('#aLast',m).value=keep.last;$('#aFirst',m).value=keep.first});
    }
    $('#aGo',m).onclick=submit;
    $$('input',body).forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')submit()});
  }
  async function submit(){
    const pass=$('#aPass',m).value||'';
    const users=App.users();
    if(tab==='login'){
      const u=findUser($('#aLogin',m).value);
      if(!u||u.pass!==await sha(pass)){toast('Неверный логин или пароль');return}
      store.set('session',u.id);m.close();App.load();toast('С возвращением, '+(u.first||'')+'!');afterLogin();
    }else{
      const last=$('#aLast',m).value.trim(),first=$('#aFirst',m).value.trim();
      if(!first){toast('Введите имя');return}
      let email='',phone='';
      if(role==='parent'){phone=normPhone($('#aPhone',m).value);if(phone.length!==11){toast('Введите номер телефона: +7 и 10 цифр');return}if(users.find(x=>x.phone===phone)){toast('Этот номер уже зарегистрирован — войдите');return}}
      else{email=($('#aEmail',m).value||'').trim().toLowerCase();if(!/^\S+@\S+\.\S+$/.test(email)){toast('Введите корректный email');return}if(users.find(x=>x.email===email)){toast('Такой email уже зарегистрирован');return}}
      if(pass.length<6){toast('Пароль — не менее 6 символов');return}
      if(!$('#aAgree',m).checked){toast('Нужно принять соглашение');return}
      const u={id:uid(),role,last,first,email,phone,pass:await sha(pass),subject:'Алгебра',color:'mint',created:Date.now()};
      users.push(u);App.saveUsers(users);store.set('session',u.id);m.close();App.load();
      toast({teacher:'Добро пожаловать в QED Math Space! 🦒',student:'Аккаунт ученика создан! 🦒',parent:'Кабинет родителя создан 🦒'}[role]);
      afterLogin();
    }
  }
  $('#tLogin',m).onclick=()=>{tab='login';paint()};
  $('#tReg',m).onclick=()=>{tab='reg';paint()};
  paint();
}
function afterLogin(){
  renderFooter();purgeTrash();
  if(App.pendingSave){const p=App.pendingSave;App.pendingSave=null;if(App.isTeacher())p()}
  if(App.pendingResult){const r=App.pendingResult;App.pendingResult=null;saveStudentResult(r)}
  const r=(location.hash||'').replace(/^#\/?/,'');
  location.hash='#/'+(navFor(App.user).some(x=>x[0]===r)&&r!=='generator'&&r!=='home'?r:homeFor(App.user));
  route();setTimeout(remindLoop,1200);
}
function logout(){store.del('session');App.load();toast('Вы вышли из аккаунта');location.hash='#/home';route()}

/* ===================== ПЛЕЕР (решение тестов) ===================== */
/* mode: 'practice' — сразу показывает верно/неверно и решение (тренажёр MathFort)
         'test'     — ответы проверяются в конце (домашние задания, ссылки)          */
const normAns=s=>String(s??'').toLowerCase().replace(/\$/g,'').replace(/\\dfrac|\\frac/g,'').replace(/[\s{}\\]/g,'').replace(/,/g,'.').replace(/ё/g,'е');
function checkText(q,given){
  if(!given)return false;
  const g=normAns(given);
  return String(q.answer||'').split('|').some(a=>normAns(a)===g&&g!=='');
}
async function renderFileView(box,files,P){
  P.fv=P.fv||{i:0,urls:{}};
  const f=files[P.fv.i];
  if(!P.fv.urls[f.id]){const b=await FileStore.get(f.id).catch(()=>null);P.fv.urls[f.id]=b?URL.createObjectURL(b):''}
  const url=P.fv.urls[f.id];
  box.innerHTML=`${files.length>1?`<div class="seg" style="margin-bottom:8px">${files.map((x,i)=>`<button class="${i===P.fv.i?'on':''}" data-fv="${i}">${fileIcon(x)} ${i+1}</button>`).join('')}</div>`:''}
   ${!url?'<p class="fb no">Файл задания не найден на этом устройстве. Попросите учителя прислать его.</p>':f.type.startsWith('image/')?`<img src="${url}" alt="">`:`<iframe src="${url}"></iframe>`}
   ${url?`<a class="btn sm" href="${url}" target="_blank" rel="noopener">Открыть файл отдельно ↗</a>`:''}`;
  $$('[data-fv]',box).forEach(b=>b.onclick=()=>{P.fv.i=+b.dataset.fv;renderFileView(box,files,P)});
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
  const can=$('#pCan',el),ctx=can.getContext('2d');let dcol='#0f766e',dsz=3,erase=false,drawing=false;
  function fitCan(){const b=$('#pBody',el);const h=Math.max(b.scrollHeight,b.clientHeight);can.width=b.clientWidth*devicePixelRatio;can.height=h*devicePixelRatio;$('#pLayer',el).style.height=h+'px';ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0)}
  const pos=e=>{const r=can.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}};
  can.onpointerdown=e=>{drawing=true;can.setPointerCapture(e.pointerId);const p=pos(e);ctx.beginPath();ctx.moveTo(p.x,p.y)};
  can.onpointermove=e=>{if(!drawing)return;const p=pos(e);ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=dcol;ctx.lineWidth=erase?22:dsz;ctx.lineCap='round';ctx.lineJoin='round';ctx.lineTo(p.x,p.y);ctx.stroke()};
  can.onpointerup=()=>{drawing=false};
  $('#pTools',el).innerHTML=['#0f766e','#14232b','#dc2626','#16a34a','#2563eb','#f59e0b'].map(c=>`<span class="cdot" data-c="${c}" style="background:${c}"></span>`).join('')+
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
    let h=(cfg.files&&cfg.files.length?`<div class="fileview" id="pFV"></div>`:'')+`<div class="row" style="margin-bottom:10px"><span class="pill">${esc(q.topic||'Задание')}</span>${q.src?`<span class="pill gr">${esc(q.src)}</span>`:''}${q.type==='open'&&q.pts>1?`<span class="pill am">${q.pts} балл.</span>`:''}</div>
      <div class="card"><div class="qtext">${q.text}</div></div>`;
    if(q.type==='choice'){
      h+=`<div class="ans ${q.options.every(o=>String(o).length<=1)?'compact':''}">${q.options.map((o,k)=>{const L=LETTERS[k];let c='';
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
    if(cfg.mode==='practice'&&a.done&&q.video)h=h.replace(/(<div class="row" style="margin-top:16px)/,`<div class="ttl" style="margin-top:14px">🎥 Видеообъяснение</div>${circlesHTML([q.video])}$1`);
    const pin=$('#pIn',el);pin.innerHTML=h;bindCircles(pin);
    if(cfg.files&&cfg.files.length)renderFileView($('#pFV',pin),cfg.files,P);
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
  if(!mfFull())return mfLock(v);
  const nums=genNums();
  if(G.num&&!nums.includes(G.num))G.num=null;
  const cur=G.num?BANK.find(b=>b.id===G.cur[G.num])||null:null;
  v.innerHTML=`<div class="gen"><div>
   <div class="card"><div class="ttl">Экзамен</div>
    <div class="chips"><button class="chip on">Итоговая аттестация · 9 класс</button><button class="chip soon">ЕНТ · 11 класс <span class="tag">Скоро</span></button></div>
    <div class="ttl" style="margin-top:16px">Предмет</div>
    <div class="chips"><button class="chip on">Алгебра</button><button class="chip" onclick="App.go('geometry')" title="Вспомогательные линии, 7–9 класс">📐 Геометрия <span class="tag" style="background:#dcfce7;color:#166534">Новое</span></button><button class="chip soon">Физика <span class="tag">Скоро</span></button></div>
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

/* ===================== ФОРМУЛЫ: панель LaTeX + живой предпросмотр + проверка ===================== */
const TEX_BTNS=[['a/b','\\dfrac{a}{b}'],['√','\\sqrt{x}'],['ⁿ√','\\sqrt[n]{x}'],['xⁿ','x^{n}'],['xₙ','x_{n}'],['·','\\cdot'],['±','\\pm'],['≤','\\le'],['≥','\\ge'],['≠','\\ne'],['π','\\pi'],['∞','\\infty'],['α','\\alpha'],['°','^{\\circ}'],['sin','\\sin x'],['cos','\\cos x'],['tg','\\operatorname{tg} x'],['log','\\log_{a} b'],['|x|','|x|'],['{ ','\\begin{cases}x+y=1,\\\\ x-y=3\\end{cases}'],['∪','\\cup'],['∈','\\in'],['(;)','(-\\infty;\\,3]'],['%','\\%']];
function texCheck(s){
  const errs=[];const t=String(s||'').replace(/\\\$/g,'');
  if((t.match(/\$/g)||[]).length%2)errs.push('нечётное число знаков $ — формула не закрыта');
  t.replace(/\$([^$]*)\$/g,(m,f)=>{let d=0;for(const ch of f){if(ch==='{')d++;if(ch==='}')d--;if(d<0)break}if(d!==0)errs.push(`скобки { } не сбалансированы в «${f.slice(0,30)}»`);return m});
  return errs;
}
// превращает textarea в поле с формулами: кнопки сверху, предпросмотр и проверка снизу
function mathInput(ta){
  if(ta._math)return;ta._math=1;
  ta.addEventListener('focus',()=>{window._lastMath=ta});
  const pv=document.createElement('div');pv.className='texprev';ta.after(pv);
  if(ta.dataset.math==='nobar'){mathPreview(ta,pv);return}
  const bar=document.createElement('div');bar.className='texbar';
  bar.innerHTML=TEX_BTNS.map(([l,c],i)=>`<button type="button" data-i="${i}" title="${esc(c)}">${l}</button>`).join('')+'<button type="button" data-help title="Как писать формулы">?</button>';
  ta.parentNode.insertBefore(bar,ta);
  bar.onmousedown=e=>e.preventDefault();
  bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.hasAttribute('data-help')){modal(`<div class="mh"><h3>Формулы LaTeX</h3><button class="xbtn" data-close>✕</button></div><div class="mb small" style="line-height:1.9">Формулу пишите между знаками <code>$…$</code>. Примеры:<br><code>$\\dfrac{3}{4}$</code> → дробь · <code>$x^{2}$</code> → степень · <code>$\\sqrt{5}$</code> → корень<br><code>$a_{n}$</code> → индекс · <code>$\\le\\ \\ge\\ \\ne$</code> → ≤ ≥ ≠ · <code>$2\\cdot3$</code> → умножение<br>Десятичная запятая: <code>$0{,}5$</code>. Под полем сразу видно, как формула будет выглядеть у ученика; если в формуле ошибка — появится красное предупреждение.</div><div class="mf"><button class="btn pri" data-close>Понятно</button></div>`);return}
    const tgt=window._lastMath&&document.body.contains(window._lastMath)&&window._lastMath.closest('.modal')===ta.closest('.modal')?window._lastMath:ta;
    insertTex(tgt,TEX_BTNS[+b.dataset.i][1]);
  };
  mathPreview(ta,pv);
}
function insertTex(ta,code){
  {const s=ta.selectionStart,en=ta.selectionEnd,v=ta.value;
    const inMath=(v.slice(0,s).match(/\$/g)||[]).length%2===1;
    const ins=inMath?code:'$'+code+'$';ta.value=v.slice(0,s)+ins+v.slice(en);
    const pos=s+ins.length-(inMath?0:1);ta.focus();ta.setSelectionRange(pos,pos);ta.dispatchEvent(new Event('input',{bubbles:true}))}
}
function mathPreview(ta,pv){
  let t;const upd=()=>{clearTimeout(t);t=setTimeout(async()=>{
    const v=ta.value.trim();if(!v){pv.innerHTML='';pv.className='texprev';return}
    const errs=texCheck(v);pv.innerHTML=`<span class="tp-l">Предпросмотр</span><div>${v}</div>`;
    if(window.MathJax&&MathJax.typesetPromise){try{await MathJax.typesetPromise([pv])}catch(e){}}
    $$('mjx-merror,[data-mjx-error]',pv).forEach(x=>errs.push('ошибка в формуле: '+(x.getAttribute('data-mjx-error')||x.textContent).slice(0,60)));
    pv.className='texprev'+(errs.length?' bad':' good');
    if(errs.length)pv.insertAdjacentHTML('beforeend',`<div class="tp-err">⚠ ${esc(errs[0])}</div>`);
  },350)};
  ta.addEventListener('input',upd);upd();
}
function bindMath(root){$$('textarea[data-math]',root).forEach(mathInput)}
function hasTexErrors(root){return $$('.texprev.bad',root).length}

/* ===================== МОИ КАРТОЧКИ ===================== */
const GRADES=['9 класс','11 класс · ЕНТ','5–8 класс','Другое'];
function blankCard(topic=''){return {id:uid(),topic,grade:'9 класс',type:'choice',text:'',options:['','','',''],answer:'A',ans:'',sol:'',pts:1,created:Date.now()}}
const cardToQ=c=>({video:c.video||null,id:uid(),card:c.id,type:c.type,text:c.text,options:c.options?c.options.slice():null,answer:c.answer,topic:c.topic,pts:c.pts||1,ans:c.ans||'',sol:c.sol||'',src:'Мои карточки'});
function cardTopics(){const m={};(App.data.cards||[]).forEach(c=>{m[c.topic]=(m[c.topic]||0)+1});return Object.entries(m).sort((a,b)=>a[0].localeCompare(b[0],'ru'))}
VIEWS.cards=v=>{
  App.data.cards=App.data.cards||[];
  const tp=App.cardTopic||'',q=(App.cq||'').toLowerCase(),gr=App.cardGrade||'';
  const all=App.data.cards;
  const list=all.filter(c=>(!tp||c.topic===tp)&&(!gr||c.grade===gr)&&(!q||c.text.toLowerCase().includes(q)));
  const tps=cardTopics();
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Ваш банк заданий</div><h1 class="ptitle">Карточки</h1><div class="muted">Добавляйте задания по темам — тест собирается автоматически</div></div><span class="grow"></span>
    <button class="btn" id="cdFile">📄 Тест по PDF / фото</button><button class="btn" id="cdImp">📋 Импорт текстом</button><button class="btn" id="cdNew">＋ Карточка</button><button class="btn pri" id="cdGen" ${all.length?'':'disabled'}>🎲 Собрать тест</button></div>
   <div class="toolbar"><input class="inp search" id="cdQ" placeholder="Поиск по тексту…" value="${esc(App.cq||'')}"><select class="inp" id="cdGr" style="width:auto"><option value="">Все классы</option>${GRADES.map(g=>`<option ${g===gr?'selected':''}>${g}</option>`).join('')}</select></div>
   ${tps.length?`<div class="chips" style="margin-bottom:14px"><button class="chip ${!tp?'on':''}" data-tp="">Все темы <span class="small">${all.length}</span></button>${tps.map(([t,n])=>`<button class="chip ${tp===t?'on':''}" data-tp="${esc(t)}">${esc(t)} <span class="small">${n}</span></button>`).join('')}</div>`:''}
   ${list.length?`<div class="tlist">${list.map(c=>`<div class="card glass tcard"><div class="row sp"><span class="pill">${esc(c.topic)}</span><span class="small muted">${esc(c.grade||'')} · ${c.type==='choice'?'выбор':c.type==='text'?'короткий ответ':'развёрнутое'}</span></div>
     <div class="qtext" style="font-size:.95rem">${c.text}</div>
     ${c.type==='choice'?`<div class="small muted">${c.options.map((o,k)=>`<span style="margin-right:10px;${LETTERS[k]===c.answer?'color:var(--ok);font-weight:800':''}">${LETTERS[k]}) ${o}</span>`).join('')}</div>`:`<div class="small muted">Ответ: ${c.type==='text'?esc(c.answer):c.ans||'—'}</div>`}
     <div class="acts"><button class="btn sm" data-ed="${c.id}">✎ Изменить</button><button class="btn sm" data-dup="${c.id}">⧉</button><button class="btn sm dan" data-del="${c.id}">🗑</button></div></div>`).join('')}</div>`
   :`<div class="card glass">${empty(all.length?'Ничего не найдено':'Карточек пока нет','Создайте карточки с заданиями по темам — формулы пишутся в LaTeX с живым предпросмотром. Потом одной кнопкой соберите тест нужной длины. Или загрузите готовый PDF/фото и добавьте бланк ответов.',`<button class="btn pri" id="cdNew2">＋ Первая карточка</button>`)}</div>`}`;
  $('#cdQ',v).oninput=e=>{App.cq=e.target.value;const p=e.target.selectionStart;VIEWS.cards(v);const s=$('#cdQ',v);s.focus();s.setSelectionRange(p,p)};
  $('#cdGr',v).onchange=e=>{App.cardGrade=e.target.value;VIEWS.cards(v)};
  $$('[data-tp]',v).forEach(b=>b.onclick=()=>{App.cardTopic=b.dataset.tp;VIEWS.cards(v)});
  $('#cdNew',v).onclick=()=>editCard(null);const n2=$('#cdNew2',v);if(n2)n2.onclick=()=>editCard(null);
  $('#cdImp',v).onclick=importCards;
  $('#cdGen',v).onclick=genFromCards;
  $('#cdFile',v).onclick=()=>fileTest(null);
  $$('[data-ed]',v).forEach(b=>b.onclick=()=>editCard(all.find(c=>c.id===b.dataset.ed)));
  $$('[data-dup]',v).forEach(b=>b.onclick=()=>{const c={...all.find(x=>x.id===b.dataset.dup),id:uid(),created:Date.now()};c.options=c.options&&c.options.slice();all.unshift(c);App.save();VIEWS.cards(v)});
  $$('[data-del]',v).forEach(b=>b.onclick=()=>confirmBox('Удалить карточку?',()=>{App.data.cards=all.filter(c=>c.id!==b.dataset.del);App.save();VIEWS.cards(v)}));
  typeset(v);
  showTip('cards','Создайте карточки по темам: условие, варианты и ответ. Формулы — в знаках $…$, кнопки над полем вставляют дроби, корни и степени, а под полем сразу видно, как это увидит ученик. «Собрать тест» сам выберет задания по темам.');
};
function editCard(c){
  const C=c?JSON.parse(JSON.stringify(c)):blankCard(App.cardTopic||App.lastTopic||'');
  const m=modal(`<div class="mh"><h3>${c?'Карточка':'Новая карточка'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="grid3"><div><label class="lb">Тема</label><input class="inp" id="kT" list="kTopics" value="${esc(C.topic)}" placeholder="Квадратные уравнения"><datalist id="kTopics">${[...new Set([...cardTopics().map(x=>x[0]),...TOPICS.map(x=>x[0])])].map(t=>`<option value="${esc(t)}">`).join('')}</datalist></div>
    <div><label class="lb">Класс</label><select class="inp" id="kG">${GRADES.map(g=>`<option ${g===C.grade?'selected':''}>${g}</option>`).join('')}</select></div>
    <div><label class="lb">Тип ответа</label><select class="inp" id="kType"><option value="choice" ${C.type==='choice'?'selected':''}>Выбор из вариантов</option><option value="text" ${C.type==='text'?'selected':''}>Короткий ответ</option><option value="open" ${C.type==='open'?'selected':''}>Развёрнутое решение</option></select></div></div>
   <label class="lb">Условие</label><textarea class="inp" id="kText" data-math rows="3" placeholder="Решите уравнение: $x^{2}-5x+6=0$">${esc(C.text)}</textarea>
   <div id="kBody"></div>
   <label class="lb">Видеообъяснение (необязательно)</label><div class="row" id="kVid">${circlesHTML(C.video?[C.video]:[])}<button class="btn" type="button" id="kRec">🎥 ${C.video?'Перезаписать':'Записать'} кружочек</button>${C.video?'<button class="btn ghost sm" type="button" id="kVdel">Убрать</button>':''}</div>
   <label class="lb">Решение (покажется ученику после ответа)</label><textarea class="inp" id="kSol" data-math="nobar" rows="2" placeholder="$D=25-24=1$, $x_1=2,\\ x_2=3$">${esc(C.sol||'')}</textarea></div>
   <div class="mf"><button class="btn" data-close>Отмена</button>${c?'':'<button class="btn" id="kMore">Сохранить и ещё одну</button>'}<button class="btn pri" id="kSave">Сохранить</button></div>`,{wide:true});
  const body=$('#kBody',m);
  const paint=()=>{
    if(C.type==='choice'){if(!C.options||C.options.length<2)C.options=['','','',''];if(!LETTERS.includes(C.answer))C.answer='A';
      body.innerHTML=`<label class="lb">Варианты ответа · отметьте верный <span class="muted" style="text-transform:none;letter-spacing:0">(кнопки формул сверху вставляют в поле, где стоит курсор)</span></label>${C.options.map((o,k)=>`<div class="optrow"><label class="optl ${C.answer===LETTERS[k]?'on':''}"><input type="radio" name="kA" value="${LETTERS[k]}" ${C.answer===LETTERS[k]?'checked':''}>${LETTERS[k]}</label><div class="grow"><textarea class="inp" data-math="nobar" data-o="${k}" rows="1">${esc(o)}</textarea></div></div>`).join('')}
      <div class="row">${C.options.length<5?'<button class="btn sm" id="kAddO">＋ вариант</button>':''}${C.options.length>2?'<button class="btn sm ghost" id="kRmO">− вариант</button>':''}</div>`;
    }else if(C.type==='text'){body.innerHTML=`<label class="lb">Правильный ответ</label><input class="inp" id="kAns" value="${esc(LETTERS.includes(C.answer)?'':C.answer||'')}" placeholder="например: 2,5 | 5/2"><div class="small muted" style="margin-top:4px">Несколько допустимых ответов — через «|». Пробелы и запятая/точка не важны.</div>`}
    else body.innerHTML=`<div class="grid2"><div><label class="lb">Ответ</label><textarea class="inp" id="kAns2" data-math="nobar" rows="1">${esc(C.ans||'')}</textarea></div><div><label class="lb">Баллы</label><input class="inp" type="number" min="1" max="20" id="kPts" value="${C.pts||1}"></div></div>`;
    bindMath(body);
    $$('[data-o]',body).forEach(x=>x.oninput=()=>{C.options[+x.dataset.o]=x.value});
    $$('[name=kA]',body).forEach(x=>x.onchange=()=>{C.answer=x.value;$$('.optl',body).forEach(l=>l.classList.toggle('on',l.contains(x)))});
    const ao=$('#kAddO',body);if(ao)ao.onclick=()=>{C.options.push('');paint()};
    const ro=$('#kRmO',body);if(ro)ro.onclick=()=>{C.options.pop();if(!LETTERS.slice(0,C.options.length).includes(C.answer))C.answer='A';paint()};
  };
  $('#kType',m).onchange=e=>{collect();C.type=e.target.value;if(C.type==='text')C.answer='';paint()};
  function collect(){C.topic=$('#kT',m).value.trim();C.grade=$('#kG',m).value;C.text=$('#kText',m).value.trim();C.sol=$('#kSol',m).value.trim();
    if(C.type==='text'){const a=$('#kAns',m);if(a)C.answer=a.value.trim()}if(C.type==='open'){const a=$('#kAns2',m);if(a)C.ans=a.value.trim();const p=$('#kPts',m);if(p)C.pts=+p.value||1}}
  paint();bindMath(m);bindCircles(m);
  const vbox=()=>{$('#kVid',m).innerHTML=`${circlesHTML(C.video?[C.video]:[])}<button class="btn" type="button" id="kRec">🎥 ${C.video?'Перезаписать':'Записать'} кружочек</button>`;bindCircles(m);$('#kRec',m).onclick=rec};
  const rec=async()=>{const f=await recordCircle('Объяснение к карточке');if(f){C.video=f;vbox()}};
  $('#kRec',m).onclick=rec;const kvd=$('#kVdel',m);if(kvd)kvd.onclick=()=>{C.video=null;vbox()};
  const save=more=>{collect();
    if(!C.topic){toast('Укажите тему');return}if(!C.text){toast('Введите условие');return}
    if(C.type==='choice'&&C.options.filter(o=>o.trim()).length<2){toast('Нужно минимум 2 варианта');return}
    if(C.type==='text'&&!C.answer){toast('Введите правильный ответ');return}
    if(hasTexErrors(m)&&!confirm('В формулах есть ошибки (см. красные подсказки). Всё равно сохранить?'))return;
    if(C.type==='choice')C.options=C.options.map(o=>o.trim()||'—');
    App.data.cards=App.data.cards||[];const i=App.data.cards.findIndex(x=>x.id===C.id);if(i>=0)App.data.cards[i]=C;else App.data.cards.unshift(C);
    App.lastTopic=C.topic;App.save();m.close();toast('Карточка сохранена');if(App.route==='cards')VIEWS.cards($('#view'));
    if(more)editCard(null);
  };
  $('#kSave',m).onclick=()=>save(false);const mo=$('#kMore',m);if(mo)mo.onclick=()=>save(true);
}
// импорт: учитель вставляет текст (например, скопированный из Word)
function parseCards(txt,topic,grade){
  const lines=txt.replace(/\r/g,'').split('\n').map(s=>s.trim());
  const out=[];let cur=null;
  const RU='АБВГД';
  const flush=()=>{if(!cur)return;cur.text=cur.text.trim();if(cur.text){if(cur.options.length>=2){cur.type='choice';if(!cur.answer||!LETTERS.includes(cur.answer))cur.answer='A',cur.noAns=1}else if(cur.answer){cur.type='text';cur.options=null}else{cur.type='open';cur.options=null}out.push(cur)}cur=null};
  for(const l of lines){
    if(!l)continue;
    let m;
    if((m=l.match(/^(\d{1,3})\s*[.)]\s*(.*)$/))){flush();cur={...blankCard(topic),grade,options:[],answer:'',text:m[2]};continue}
    if(!cur){cur={...blankCard(topic),grade,options:[],answer:'',text:''}}
    if((m=l.match(/^([A-Ea-eАБВГДабвгд])\s*[).]\s*(.+)$/))){const ch=m[1].toUpperCase();cur.options.push(m[2]);continue}
    if((m=l.match(/^(ответ|answer|жауап)\s*[:.\-]?\s*(.+)$/i))){let a=m[2].trim();const r=RU.indexOf(a.toUpperCase());if(a.length===1&&r>=0)a=LETTERS[r];cur.answer=a.length===1?a.toUpperCase():a;if(cur.options.length<2)cur.ans=a;continue}
    if((m=l.match(/^(решение|шешуі)\s*[:.\-]?\s*(.*)$/i))){cur.sol=m[2];cur._sol=1;continue}
    if((m=l.match(/^(тема)\s*[:.\-]\s*(.+)$/i))){cur.topic=m[2];continue}
    if(cur._sol)cur.sol+=' '+l;else if(cur.options.length)cur.options[cur.options.length-1]+=' '+l;else cur.text+=(cur.text?' ':'')+l;
  }
  flush();
  out.forEach(c=>{delete c._sol;if(c.type==='text'&&LETTERS.includes(c.answer)&&c.answer.length===1){}});
  return out;
}
function importCards(){
  const m=modal(`<div class="mh"><h3>📋 Импорт карточек текстом</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted">Скопируйте задания из Word, PDF или заметок и вставьте сюда. Формат — номер, условие, варианты и ответ:</p>
   <pre class="code" style="margin:8px 0">1. Решите уравнение $x^{2}-9=0$
A) $\\pm3$
B) $3$
C) $9$
D) нет корней
Ответ: A

2. Вычислите $\\sqrt{49}$
Ответ: 7</pre>
   <div class="grid2"><div><label class="lb">Тема для всех</label><input class="inp" id="imT" list="imTopics" value="${esc(App.cardTopic||App.lastTopic||'')}" placeholder="Квадратные уравнения"><datalist id="imTopics">${cardTopics().map(x=>`<option value="${esc(x[0])}">`).join('')}</datalist></div><div><label class="lb">Класс</label><select class="inp" id="imG">${GRADES.map(g=>`<option>${g}</option>`).join('')}</select></div></div>
   <label class="lb">Текст заданий</label><textarea class="inp" id="imTxt" rows="9" placeholder="Вставьте задания…"></textarea>
   <div id="imPrev"></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn" id="imChk">Проверить</button><button class="btn pri" id="imGo" disabled>Добавить карточки</button></div>`,{wide:true});
  let parsed=[];
  $('#imChk',m).onclick=async()=>{
    const topic=$('#imT',m).value.trim();if(!topic){toast('Укажите тему');return}
    parsed=parseCards($('#imTxt',m).value,topic,$('#imG',m).value);
    const pv=$('#imPrev',m);
    pv.innerHTML=parsed.length?`<div class="ttl" style="margin-top:14px">Найдено заданий: ${parsed.length}</div>${parsed.map((c,i)=>{const e=texCheck(c.text+' '+(c.options||[]).join(' '));return `<div class="pitem" style="margin-bottom:6px"><span class="n">${i+1}</span><div class="t" style="max-height:none">${c.text}${c.type==='choice'?`<div class="small muted">${c.options.map((o,k)=>`${LETTERS[k]}) ${o}`).join(' · ')} · ответ: <b>${c.answer}</b>${c.noAns?' <span style="color:var(--no)">(ответ не найден — проверьте)</span>':''}</div>`:`<div class="small muted">${c.type==='text'?'Ответ: '+esc(c.answer):'Развёрнутое решение'}</div>`}${e.length?`<div class="tp-err">⚠ ${esc(e[0])}</div>`:''}</div></div>`}).join('')}`:'<p class="fb no">Не удалось распознать задания — проверьте нумерацию «1.» и варианты «A)».</p>';
    typeset(pv);$('#imGo',m).disabled=!parsed.length;
  };
  $('#imGo',m).onclick=()=>{App.data.cards=App.data.cards||[];App.data.cards.unshift(...parsed.map(c=>{delete c.noAns;return c}));App.cardTopic=parsed[0].topic;App.save();m.close();toast(`Добавлено карточек: ${parsed.length}`);App.go('cards');if(App.route==='cards')VIEWS.cards($('#view'))};
}
function genFromCards(){
  const tps=cardTopics();
  const bankT=new Map(TOPICS);
  const m=modal(`<div class="mh"><h3>🎲 Собрать тест по темам</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Название</label><input class="inp" id="gnT" placeholder="Например: Проверочная — квадратные уравнения">
   <label class="lb">Сколько заданий по каждой теме</label>
   <div class="picklist" style="max-height:300px">${tps.map(([t,n])=>`<div class="row lrow"><label class="chk grow"><input type="checkbox" data-t="${esc(t)}" ${App.cardTopic===t||!App.cardTopic?'checked':''}><span><b>${esc(t)}</b> <span class="muted small">· карточек: ${n}${bankT.get(t)?` · в банке MathFort: ${bankT.get(t)}`:''}</span></span></label><input class="inp" type="number" min="1" max="${n+(bankT.get(t)||0)}" value="${Math.min(5,n)}" data-n="${esc(t)}" style="width:80px"></div>`).join('')}</div>
   <label class="row" style="margin-top:12px;cursor:pointer;${mfFull()?'':'display:none'}"><span class="toggle"><input type="checkbox" id="gnBank"><span></span></span><span class="small"><b>Добирать из банка MathFort 9</b>, если моих карточек по теме не хватает</span></label>
   <label class="row" style="margin-top:10px;cursor:pointer"><span class="toggle"><input type="checkbox" id="gnShuf" checked><span></span></span><span class="small"><b>Перемешать варианты ответов</b> — у каждого теста свой порядок</span></label>
   <label class="row" style="margin-top:10px;cursor:pointer"><span class="toggle"><input type="checkbox" id="gnTwo"><span></span></span><span class="small"><b>Сделать 2 варианта</b> (вариант 1 и 2 с разными заданиями, где хватает карточек)</span></label></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="gnGo">Собрать</button></div>`);
  $('#gnGo',m).onclick=()=>{
    const sel=$$('[data-t]',m).filter(c=>c.checked).map(c=>[c.dataset.t,+$(`[data-n="${CSS.escape(c.dataset.t)}"]`,m).value||1]);
    if(!sel.length){toast('Выберите темы');return}
    const useBank=$('#gnBank',m).checked,shuf=$('#gnShuf',m).checked,two=$('#gnTwo',m).checked;
    const variants=two?2:1;const made=[];
    const used=new Set();
    for(let vn=0;vn<variants;vn++){
      const qs=[];
      sel.forEach(([t,n])=>{
        let pool=(App.data.cards||[]).filter(c=>c.topic===t).map(c=>({k:'c'+c.id,q:()=>cardToQ(c)}));
        if(useBank)pool=pool.concat(BANK.filter(b=>b.topic===t).map(b=>({k:'b'+b.id,q:()=>bankToQ(b)})));
        pool.sort(()=>Math.random()-.5);
        const fresh=pool.filter(p=>!used.has(p.k)),take=(fresh.length>=n?fresh:fresh.concat(pool.filter(p=>used.has(p.k)))).slice(0,n);
        take.forEach(p=>{used.add(p.k);qs.push(p.q())});
      });
      if(shuf)qs.forEach(q=>{if(q.type==='choice'){const good=q.options[LETTERS.indexOf(q.answer)];const o=q.options.slice().sort(()=>Math.random()-.5);q.options=o;q.answer=LETTERS[o.indexOf(good)]}});
      const base=$('#gnT',m).value.trim()||'Тест: '+sel.map(x=>x[0]).join(', ');
      made.push({id:uid(),title:two?`${base} · вариант ${vn+1}`:base,created:Date.now(),questions:qs,source:'cards'});
    }
    if(!App.isPro()&&App.data.tests.length+made.length>LIMITS.tests){toast(`На бесплатном тарифе — до ${LIMITS.tests} тестов`);openSubscription();return}
    App.data.tests.unshift(...made);App.save();m.close();toast(made.length>1?'Собрано 2 варианта ✓':`Тест собран: ${made[0].questions.length} заданий ✓`);App.go('tests');
  };
}
// тест по готовому файлу: PDF/фото + бланк ответов с автопроверкой
function fileTest(t){
  const T=t?JSON.parse(JSON.stringify(t)):{id:uid(),title:'',created:Date.now(),questions:[],files:[],source:'file'};
  let rows=T.questions.length?T.questions.map(q=>({type:q.type,n:q.options?q.options.length:4,answer:q.answer})):[...Array(10)].map(()=>({type:'choice',n:4,answer:''}));
  const m=modal(`<div class="mh"><h3>📄 Тест по PDF или фото</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted">Загрузите готовый вариант (PDF, фото или скан) и отметьте правильные ответы. Ученик видит файл и заполняет бланк ответов — проверка автоматическая.</p>
   <label class="lb">Название</label><input class="inp" id="ftT" value="${esc(T.title)}" placeholder="Пробный ЕНТ · математика · вариант 3">
   <label class="lb">Файлы задания</label>${filesHTML(T.files)}<div id="ftF"></div>
   <div class="row" style="margin-top:12px"><label class="lb" style="margin:0">Заданий</label><input class="inp" type="number" id="ftN" min="1" max="120" value="${rows.length}" style="width:90px"><span class="small muted">Все задания:</span><button class="btn sm" data-all="4">A–D</button><button class="btn sm" data-all="5">A–E</button><button class="btn sm" data-all="0">ответ числом</button></div>
   <label class="lb">Бланк правильных ответов</label><div class="ksheet" id="ftK"></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="ftGo">Сохранить тест</button></div>`,{wide:true});
  bindFiles(m);
  const fp=filePicker(m,'#ftF');
  let N=rows.length;
  const paint=()=>{$('#ftK',m).innerHTML=rows.slice(0,N).map((r,i)=>`<div class="krow"><b>${i+1}</b>${r.type==='choice'?LETTERS.slice(0,r.n).split('').map(L=>`<button class="kb ${r.answer===L?'on':''}" data-r="${i}" data-l="${L}">${L}</button>`).join(''):`<input class="inp" data-ti="${i}" value="${esc(r.answer||'')}" placeholder="ответ" style="max-width:140px;padding:6px 10px">`}<select data-ty="${i}" class="inp" style="width:auto;padding:5px 8px;margin-left:auto"><option value="4" ${r.type==='choice'&&r.n===4?'selected':''}>A–D</option><option value="5" ${r.type==='choice'&&r.n===5?'selected':''}>A–E</option><option value="0" ${r.type==='text'?'selected':''}>число</option></select></div>`).join('');
    $$('[data-r]',m).forEach(b=>b.onclick=()=>{rows[+b.dataset.r].answer=b.dataset.l;paint()});
    $$('[data-ti]',m).forEach(x=>x.oninput=()=>{rows[+x.dataset.ti].answer=x.value.trim()});
    $$('[data-ty]',m).forEach(x=>x.onchange=()=>{const r=rows[+x.dataset.ty];const v=+x.value;if(v){r.type='choice';r.n=v;if(!LETTERS.slice(0,v).includes(r.answer))r.answer=''}else{r.type='text';r.answer=''}paint()});
  };
  $('#ftN',m).oninput=e=>{const v=+e.target.value;if(!v)return;N=Math.max(1,Math.min(120,v));const last=rows[rows.length-1]||{type:'choice',n:4};while(rows.length<N)rows.push({type:last.type,n:last.n,answer:''});paint()};
  $$('[data-all]',m).forEach(b=>b.onclick=()=>{const v=+b.dataset.all;rows.forEach(r=>{if(v){r.type='choice';r.n=v;if(!LETTERS.slice(0,v).includes(r.answer))r.answer=''}else{r.type='text';r.answer=''}});paint()});
  paint();
  $('#ftGo',m).onclick=async()=>{
    const title=$('#ftT',m).value.trim();if(!title){toast('Введите название');return}
    if(!T.files.length&&!fp.files.length){toast('Загрузите PDF или фото задания');return}
    rows=rows.slice(0,N);const miss=rows.findIndex(r=>!r.answer);if(miss>=0){toast(`Укажите ответ для задания ${miss+1}`);return}
    $('#ftGo',m).disabled=true;
    T.files=T.files.concat(await saveFiles(fp.files));T.title=title;
    T.questions=rows.map((r,i)=>({id:(T.questions[i]&&T.questions[i].id)||uid(),type:r.type,text:`Задание ${i+1} — смотрите файл`,options:r.type==='choice'?LETTERS.slice(0,r.n).split(''):null,answer:r.answer,topic:title,pts:1,ans:'',sol:''}));
    if(!t&&!limitOk('tests'))return;
    const i=App.data.tests.findIndex(x=>x.id===T.id);if(i>=0)App.data.tests[i]=T;else App.data.tests.unshift(T);
    App.save();m.close();toast('Тест по файлу сохранён ✓');App.go('tests');if(App.route==='tests')VIEWS.tests($('#view'));
  };
}

/* ===================== ТЕСТЫ ===================== */
VIEWS.tests=v=>{
  const q=(App.tq||'').toLowerCase();
  const list=App.data.tests.filter(t=>!q||t.title.toLowerCase().includes(q));
  v.innerHTML=`<div class="toolbar"><input class="inp search" id="tSearch" placeholder="Найти вариант по названию…" value="${esc(App.tq||'')}"><span class="grow"></span>
    <span class="small muted">${App.isPro()?'':`Сохранено ${App.data.tests.length} из ${LIMITS.tests}`}</span>
    <button class="btn" id="tFile">📄 По PDF / фото</button><button class="btn" id="tCards">🗂 Из карточек</button><button class="btn" id="tBank">🗄 Банк вопросов</button><button class="btn pri" id="tNew">＋ Собрать тест самостоятельно</button></div>
   ${list.length?`<div class="tlist">${list.map(t=>{const hw=App.data.homework.filter(h=>h.testId===t.id).length;const open=t.questions.filter(x=>x.type==='open').length;return `<div class="card tcard">
     <div class="row sp"><span class="pill">${t.questions.length} заданий${t.files&&t.files.length?' · 📄 по файлу':''}</span><span class="small muted">${fmtDate(t.created)}</span></div>
     <h4>${esc(t.title)}</h4>
     <div class="small muted">${[...new Set(t.questions.map(x=>x.topic))].slice(0,5).map(esc).join(' · ')}</div>
     <div class="small muted">${open?`Развёрнутых задач: ${open} · `:''}${hw?`Выдано как ДЗ: ${hw}`:'Ещё не выдавался'}</div>
     <div class="acts"><button class="btn sm pri" data-a="play" data-id="${t.id}">▶ Пройти</button><button class="btn sm" data-a="lesson" data-id="${t.id}">Урок</button><button class="btn sm" data-a="hw" data-id="${t.id}">ДЗ</button><button class="btn sm" data-a="link" data-id="${t.id}">🔗 Ссылка</button><button class="btn sm" data-a="edit" data-id="${t.id}">✎</button><button class="btn sm" data-a="print" data-id="${t.id}">🖨</button><button class="btn sm" data-a="dup" data-id="${t.id}" title="Копия">⧉</button><button class="btn sm dan" data-a="del" data-id="${t.id}">🗑</button></div>
    </div>`}).join('')}</div>`
   :empty(q?'Ничего не найдено':'Нет сохранённых вариантов','Создайте вариант в генераторе и сохраните его — или соберите тест самостоятельно.',`<button class="btn pri" onclick="App.go('generator')">Перейти в генератор</button>`)}`;
  $('#tSearch',v).oninput=e=>{App.tq=e.target.value;const pos=e.target.selectionStart;VIEWS.tests(v);const s=$('#tSearch',v);s.focus();s.setSelectionRange(pos,pos)};
  $('#tNew',v).onclick=()=>{if(limitOk('tests'))editTest(null)};
  $('#tBank',v).onclick=()=>openBank(null);
  $('#tFile',v).onclick=()=>{if(limitOk('tests'))fileTest(null)};
  $('#tCards',v).onclick=()=>{if((App.data.cards||[]).length)genFromCards();else{toast('Сначала добавьте карточки');App.go('cards')}};
  $$('[data-a]',v).forEach(b=>b.onclick=()=>{
    const t=App.data.tests.find(x=>x.id===b.dataset.id);if(!t)return;
    ({play:()=>play({title:t.title,questions:t.questions,files:t.files,mode:'practice'}),
      lesson:()=>startLesson(t.id),
      hw:()=>assignHW(t),
      link:()=>shareTest(t),
      edit:()=>t.source==='file'?fileTest(t):editTest(t),
      print:()=>printTest(t),
      dup:()=>{if(!limitOk('tests'))return;const c=JSON.parse(JSON.stringify(t));c.id=uid();c.title+=' (копия)';c.created=Date.now();App.data.tests.unshift(c);App.save();VIEWS.tests(v)},
      del:()=>confirmBox(`Удалить «${esc(t.title)}»? Его можно будет вернуть из корзины.`,()=>{toTrash('tests',t);VIEWS.tests(v)})})[b.dataset.a]();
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
    <div class="row" style="margin-top:12px"><button class="btn" id="eAdd">＋ Вопрос</button>${mfFull()?'<button class="btn" id="eBank">🗄 Из банка MathFort 9</button>':''}</div></div>
    <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="eSave">Сохранить</button></div>`,{wide:true});
  function paint(){
    $('#eList',m).innerHTML=T.questions.map((q,j)=>`<div class="card" style="margin-top:12px" data-j="${j}">
      <div class="row sp"><b>Вопрос ${j+1}</b><div class="row"><select class="inp" data-f="type" style="width:auto;padding:6px 10px">
        <option value="choice" ${q.type==='choice'?'selected':''}>Выбор ответа</option><option value="text" ${q.type==='text'?'selected':''}>Короткий ответ</option><option value="open" ${q.type==='open'?'selected':''}>Развёрнутое решение</option></select>
        <button class="iconbtn" data-up title="Выше">▲</button><button class="iconbtn" data-dn title="Ниже">▼</button><button class="iconbtn" data-del title="Удалить" style="color:var(--no)">✕</button></div></div>
      <label class="lb">Условие</label><textarea class="inp" data-f="text" data-math rows="2">${esc(q.text)}</textarea>
      ${q.type==='choice'?`<label class="lb">Варианты ответа (отметьте верный)</label>${q.options.map((o,k)=>`<div class="row" style="margin-bottom:6px;flex-wrap:nowrap"><input type="radio" name="r${q.id}" data-ans="${LETTERS[k]}" ${q.answer===LETTERS[k]?'checked':''} style="accent-color:var(--p);width:18px;height:18px"><b style="width:18px">${LETTERS[k]}</b><input class="inp" data-opt="${k}" value="${esc(o)}"></div>`).join('')}
        ${q.options.length<5?'<button class="btn sm" data-addopt>＋ вариант</button>':''}`:''}
      ${q.type==='text'?`<label class="lb">Правильный ответ</label><input class="inp" data-f="answer" value="${esc(q.answer||'')}" placeholder="например: 15 | 15,0">`:''}
      ${q.type==='open'?`<label class="lb">Ответ (для проверки)</label><input class="inp" data-f="ans" value="${esc(q.ans||'')}"><label class="lb">Баллы</label><input class="inp" type="number" min="1" max="20" data-f="pts" value="${q.pts||1}" style="width:100px">`:''}
      <div class="grid2"><div><label class="lb">Тема</label><input class="inp" data-f="topic" value="${esc(q.topic||'')}" list="topicList"></div>
      <div><label class="lb">Решение (необязательно)</label><input class="inp" data-f="sol" value="${esc(q.sol||'')}"></div></div>
    </div>`).join('')+`<datalist id="topicList">${TOPICS.map(t=>`<option value="${esc(t[0])}">`).join('')}</datalist>`;
    bindMath($('#eList',m));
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
  if($('#eBank',m))$('#eBank',m).onclick=()=>openBank(b=>{T.questions.push(bankToQ(b));paint();toast('Добавлено: №'+b.num+' · '+b.topic)});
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
   <div class="mb"><div class="row" style="margin-bottom:10px"><input class="inp grow" id="bQ" placeholder="Поиск по тексту…"><select class="inp" id="bSrc" style="width:auto"><option value="all">Все источники</option><option value="T">Тренировочные</option><option value="C">Сборник</option></select>${window.geoPick?'<button class="btn" id="bGeo">📐 Геометрия</button>':''}</div>
   <div class="chips" id="bTopics" style="margin-bottom:12px"></div><div id="bList"></div></div>
   <div class="mf">${onPick?'':`<button class="btn pri" id="bToGen">Открыть генератор</button>`}<button class="btn" data-close>Готово</button></div>`,{wide:true});
  $('#bTopics',m).innerHTML=`<button class="chip sm on" data-t="">Все темы</button>`+TOPICS.map(([t,n])=>`<button class="chip" data-t="${esc(t)}">${esc(t)} <span class="muted small">${n}</span></button>`).join('');
  $$('#bTopics .chip',m).forEach(c=>{c.style.padding='6px 11px';c.onclick=()=>{topic=c.dataset.t;page=0;$$('#bTopics .chip',m).forEach(x=>x.classList.toggle('on',x===c));paint()}});
  $('#bQ',m).oninput=e=>{q=e.target.value.toLowerCase();page=0;paint()};
  $('#bSrc',m).onchange=e=>{src=e.target.value;page=0;paint()};
  const bg=$('#bGeo',m);if(bg)bg.onclick=()=>geoPick(b=>{if(onPick)onPick(b);else{toast('Откройте «Геометрию», чтобы собрать набор');}});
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
  const gx=h=>window.QED_GEO?QED_GEO.expandStr(h):h;
  const body=t.questions.map((q,j)=>`<div class="q"><b>${j+1}.</b> ${gx(q.text)}${q.type==='choice'?`<div class="o">${q.options.map((o,k)=>`<span>${LETTERS[k]}) ${o}</span>`).join('')}</div>`:q.type==='open'?'<div class="lines"></div>':'<div class="ln">Ответ: ________________</div>'}</div>`).join('');
  const key=t.questions.map((q,j)=>`<span>${j+1}) ${q.type==='choice'?q.answer:q.type==='text'?esc(String(q.answer).split('|')[0]):(q.ans||'см. решение')}</span>`).join('');
  w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>${esc(t.title)}</title>
   <script>window.MathJax={tex:{inlineMath:[['$','$']]},startup:{pageReady:()=>MathJax.startup.defaultPageReady().then(()=>setTimeout(()=>print(),300))}}<\/script>
   <script src="${baseURL().replace(/[^/]*$/,"")}vendor/mathjax/tex-chtml.js"><\/script>
   <style>body{font-family:Arial,sans-serif;max-width:780px;margin:24px auto;color:#111;font-size:15px}h1{font-size:20px;margin:0}.hd{display:flex;justify-content:space-between;border-bottom:2px solid #0f766e;padding-bottom:8px;margin-bottom:16px}.q{margin:0 0 16px;page-break-inside:avoid;line-height:1.7}.o{display:grid;grid-template-columns:1fr 1fr;gap:4px 18px;margin-top:6px}.lines{height:110px;border-bottom:1px dashed #999;background:repeating-linear-gradient(transparent,transparent 26px,#ddd 27px)}.key{page-break-before:always}.key span{display:inline-block;margin:4px 16px 4px 0}.f{color:#666;font-size:12px;margin-top:20px}</style></head>
   <body><div class="hd"><div><h1>${esc(t.title)}</h1><div>Ф.И. ученика: ______________________ Дата: ________</div></div><div style="text-align:right;color:#0f766e;font-weight:bold">∎ ${SCHOOL}<br><span style="font-weight:normal;color:#666;font-size:12px">${esc(AUTHOR)}</span></div></div>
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
   <div class="mb">${t.files&&t.files.length?'<p class="fb am" style="margin:0 0 8px">Тест по файлу: по ссылке откроется только бланк ответов. Сам файл отправьте отдельно или выдайте тест как ДЗ ученику с кабинетом.</p>':''}<p class="small muted">Ученик откроет тест по ссылке без регистрации и сразу увидит, где ошибся. Чтобы собирать результаты, используйте «ДЗ» — тогда у каждого ученика будет своя ссылка и код результата.</p>
   <div style="margin-top:12px">${inviteBox(link,t.title)}</div></div>`);
  bindInvite(m);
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
function deliverResult(tid,hwId,res,sname,keep){
  if(!tid)return false;
  const d=store.get('data:'+tid,null);if(!d)return false;
  const h=(d.homework||[]).find(x=>x.id===hwId);if(!h)return false;
  h.result=res;if(!keep){h.status='submitted';h.submitted=Date.now()}
  store.set('data:'+tid,d);
  if(App.user&&App.user.id===tid)App.data=App.loadData(tid);
  return true;
}
function saveStudentResult(r){if(!App.user||App.user.role!=='student'){App.pendingResult=r;return}App.data.results.unshift({id:uid(),...r,at:Date.now()});App.save()}

/* ===================== ДОМАШНИЕ ЗАДАНИЯ ===================== */
const stuName=s=>s?[s.last,s.first].filter(Boolean).join(' '):'—';
const getStu=id=>App.data.students.find(s=>s.id===id);
const hwTitle=h=>h.title||(h.test&&h.test.title)||'Домашнее задание';
function assignHW(t){openAssign({test:t})}
function openAssign({test=null,studentIds=[],preset=null}={}){
  if(!App.data.students.length){toast('Сначала добавьте учеников (или «Тестового ученика»)');App.go('students');return}
  const d=new Date();d.setDate(d.getDate()+7);
  const m=modal(`<div class="mh"><h3>Задать домашнее задание</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><label class="lb">Название</label><input class="inp" id="hT" value="${esc(test?test.title:preset?preset.title:'')}" placeholder="Например: Квадратные уравнения, №1–15">
   <label class="lb">Задание / комментарий</label><textarea class="inp" id="hNote" rows="3" placeholder="Что сделать: решить №…, повторить §…, прислать фото решения">${esc(preset&&preset.note||'')}</textarea>
   <label class="lb">Файлы задания</label>${preset?filesHTML(preset.files):''}<div id="hFiles"></div>
   <label class="lb">Тест с автопроверкой (необязательно)</label><select class="inp" id="hTest"><option value="">— без теста —</option>${App.data.tests.map(t=>`<option value="${t.id}" ${test&&test.id===t.id?'selected':''}>${esc(t.title)} · ${t.questions.length} зад.</option>`).join('')}</select>
   ${App.data.groups.length?`<label class="lb">Группы</label><div class="chips">${App.data.groups.map(g=>`<button class="chip" data-g="${g.id}">${esc(g.name)}</button>`).join('')}</div>`:''}
   <label class="lb">Кому</label><div class="picklist">${App.data.students.map(s=>`<label class="chk"><input type="checkbox" value="${s.id}" ${studentIds.includes(s.id)?'checked':''}><span>${esc(stuName(s))}${s.isTest?' <span class="pill gr">тест</span>':''}</span></label>`).join('')}</div>
   <label class="lb">Срок сдачи</label><input class="inp" type="date" id="hDue" value="${dayKey(d)}" style="max-width:200px">
   <p class="small muted" style="margin-top:8px">Ученик ответит одним файлом с решением или фото — прямо в своём кабинете. Родитель увидит задание и оценку.</p></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="hGo">Выдать задание</button></div>`,{wide:true});
  const fp=filePicker(m,'#hFiles');
  $$('[data-g]',m).forEach(b=>b.onclick=()=>{const g=App.data.groups.find(x=>x.id===b.dataset.g);$$('.picklist input',m).forEach(c=>{if(g.studentIds.includes(c.value))c.checked=true});b.classList.add('on')});
  $('#hTest',m).onchange=e=>{const t=App.data.tests.find(x=>x.id===e.target.value);if(t&&!$('#hT',m).value)$('#hT',m).value=t.title};
  $('#hGo',m).onclick=async()=>{
    const ids=$$('.picklist input:checked',m).map(c=>c.value);
    const t=App.data.tests.find(x=>x.id===$('#hTest',m).value)||null;
    const title=$('#hT',m).value.trim()||(t&&t.title)||'';
    const note=$('#hNote',m).value.trim();
    if(!ids.length){toast('Выберите учеников');return}
    if(!title){toast('Введите название задания');return}
    if(!t&&!note&&!fp.files.length&&!(preset&&preset.files&&preset.files.length)){toast('Добавьте текст задания, файл или тест');return}
    const b=$('#hGo',m);b.disabled=true;b.textContent='Сохраняю файлы…';
    const files=(preset&&preset.files||[]).concat(await saveFiles(fp.files));
    const due=$('#hDue',m).value;
    const made=ids.map(sid=>{const h={id:uid(),title,testId:t?t.id:null,test:t?JSON.parse(JSON.stringify(t)):null,files,note,studentId:sid,created:Date.now(),deadline:due?new Date(due+'T23:59').getTime():null,status:'assigned',result:null,submission:null,grade:'',comment:''};App.data.homework.unshift(h);return h});
    App.save();m.close();
    made.filter(h=>getStu(h.studentId)?.isTest).forEach(h=>simulateTestStudent(h));
    showHWLinks(made);
    if(App.route==='homework')VIEWS.homework($('#view'));
  };
}
function hwLink(h){const s=getStu(h.studentId);return h.test?testLink(h.test,{hw:h.id,sname:stuName(s),deadline:h.deadline,note:h.note}):''}
function showHWLinks(list){
  const m=modal(`<div class="mh"><h3>✓ Задание выдано</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><p class="small muted" style="margin-bottom:10px">Ученики с кабинетом увидят задание сразу, родители — тоже. ${list[0]&&list[0].test?'Ученику без кабинета можно отправить ссылку на тест.':''}</p>
   ${list.map(h=>{const s=getStu(h.studentId);return `<div class="row lrow"><b class="grow">${esc(stuName(s))}</b>${s&&s.isTest?'<span class="small muted">решит сам за ~10 сек 🤖</span>':h.test?`<button class="btn sm" data-l="${h.id}">Ссылка на тест</button>`:''}${s&&!s.isTest&&!s.email?'<button class="btn sm" data-inv="'+s.id+'">Пригласить в кабинет</button>':''}</div>`}).join('')}</div>
   <div class="mf"><button class="btn pri" data-close>Готово</button></div>`);
  $$('[data-l]',m).forEach(b=>b.onclick=()=>copy(hwLink(App.data.homework.find(h=>h.id===b.dataset.l)),'Ссылка скопирована'));
  $$('[data-inv]',m).forEach(b=>b.onclick=()=>inviteStudent(getStu(b.dataset.inv)));
}
function simulateTestStudent(h){
  const tid=App.user.id;
  setTimeout(()=>{
    const d=store.get('data:'+tid,null);if(!d)return;
    const hh=d.homework.find(x=>x.id===h.id);if(!hh||hh.status!=='assigned')return;
    if(hh.test){
      const ans=hh.test.questions.map(q=>{const good=Math.random()<.72;
        if(q.type==='choice'){const wrong=LETTERS.slice(0,q.options.length).replace(q.answer,'');return {qid:q.id,topic:q.topic,given:good?q.answer:wrong[Math.floor(Math.random()*wrong.length)],ok:good}}
        if(q.type==='text')return {qid:q.id,topic:q.topic,given:good?String(q.answer).split('|')[0]:'?',ok:good};
        return {qid:q.id,topic:q.topic,given:good?'Решение в тетради, ответ: '+(q.ans||'').replace(/\$/g,''):'не успел(а)',ok:null}});
      hh.result={title:hwTitle(hh),at:Date.now(),time:300+Math.floor(Math.random()*900),total:ans.length,correct:ans.filter(a=>a.ok===true).length,pending:ans.filter(a=>a.ok==null).length,answers:ans};
    }
    hh.submission={text:'Решил(а) всё, решение во вложении 🤖 (тестовый ученик — файлов нет)',files:[],at:Date.now()};
    hh.status='submitted';hh.submitted=Date.now();
    saveTeacherData(tid,d);
    toast('🤖 Тестовый ученик сдал «'+hwTitle(hh)+'»');
    if(App.route==='homework')VIEWS.homework($('#view'));
  },9000);
}
const HW_ST={assigned:['Не сдано','am'],submitted:['Ждёт проверки',''],checked:['Проверено','ok']};
function hwScore(h){if(!h.result)return h.submission?'<span class="small">📎 ответ</span>':'—';const r=h.result;return `${r.correct}/${r.total}${r.pending?` <span class="small muted">(+${r.pending})</span>`:''}`}
VIEWS.homework=v=>{
  const f=App.hwf||'all';
  const now=Date.now();
  const all=App.data.homework;
  const late=h=>h.status==='assigned'&&h.deadline&&h.deadline<now;
  const list=all.filter(h=>f==='all'||h.status===f||(f==='late'&&late(h)));
  const cnt=k=>all.filter(h=>h.status===k).length;
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Задания и проверка</div><h1 class="ptitle">Домашние задания</h1></div><span class="grow"></span><button class="btn" id="hwImp">📥 Принять по коду</button><button class="btn pri" id="hwNew">＋ Задать ДЗ</button></div>
  <div class="tabs">${[['all','Все',all.length],['submitted','Ждут проверки',cnt('submitted')],['assigned','Не сдано',cnt('assigned')],['checked','Проверено',cnt('checked')],['late','Просрочено',all.filter(late).length]].map(([k,t,n])=>`<button class="tab ${f===k?'on':''}" data-f="${k}">${t} <span class="muted">${n}</span></button>`).join('')}</div>
  ${list.length?`<div class="card glass" style="padding:6px 10px;overflow-x:auto"><table class="table"><thead><tr><th>Ученик</th><th>Задание</th><th>Срок</th><th>Статус</th><th>Результат</th><th>Оценка</th><th></th></tr></thead><tbody>
   ${list.map(h=>{const s=getStu(h.studentId);const st=HW_ST[h.status];return `<tr>
    <td><b>${esc(stuName(s))}</b></td><td>${esc(hwTitle(h))}<div class="small muted">${[h.test?'🧪 тест':'',h.files&&h.files.length?`📎 ${h.files.length} файл.`:'',h.note?esc(h.note.slice(0,50)):''].filter(Boolean).join(' · ')}</div></td>
    <td class="small">${h.deadline?fmtDate(h.deadline):'—'}</td><td><span class="pill ${late(h)?'no':st[1]}">${late(h)?'Просрочено':st[0]}</span></td><td>${hwScore(h)}</td><td><b>${esc(h.grade||'')}</b></td>
    <td style="white-space:nowrap">${h.status!=='assigned'?`<button class="btn sm pri" data-chk="${h.id}">${h.status==='checked'?'Открыть':'Проверить'}</button>`:h.test?`<button class="btn sm" data-lnk="${h.id}">🔗</button>`:''} <button class="btn sm dan" data-del="${h.id}">🗑</button></td></tr>`}).join('')}
   </tbody></table></div>`
   :`<div class="card glass">${empty('Нет домашних заданий','Задайте ДЗ: текст, PDF-файлы и/или тест. Ученик пришлёт решение файлом или фото.',`<button class="btn pri" id="hwNew2">＋ Задать ДЗ</button>`)}</div>`}`;
  $$('[data-f]',v).forEach(b=>b.onclick=()=>{App.hwf=b.dataset.f;VIEWS.homework(v)});
  $('#hwImp',v).onclick=importResult;
  $('#hwNew',v).onclick=()=>openAssign();const n2=$('#hwNew2',v);if(n2)n2.onclick=()=>openAssign();
  $$('[data-lnk]',v).forEach(b=>b.onclick=()=>copy(hwLink(App.data.homework.find(h=>h.id===b.dataset.lnk)),'Ссылка для ученика скопирована'));
  $$('[data-chk]',v).forEach(b=>b.onclick=()=>checkHW(App.data.homework.find(h=>h.id===b.dataset.chk)));
  $$('[data-del]',v).forEach(b=>b.onclick=()=>confirmBox('Удалить это задание? Его можно будет вернуть из корзины.',()=>{toTrash('homework',App.data.homework.find(h=>h.id===b.dataset.del));VIEWS.homework(v)}));
  showTip('hw','Задавайте ДЗ с PDF-файлами, текстом или тестом. Ученик присылает решение одним файлом или фотографиями — вы проверяете здесь и ставите оценку, родитель её сразу видит.');
};
function importResult(){
  const m=modal(`<div class="mh"><h3>📥 Принять результат теста</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><p class="small muted">Для учеников без кабинета: вставьте код, который ученик прислал после теста по ссылке (начинается с <b>QED1.</b>)</p><textarea class="inp" id="iCode" rows="4" placeholder="QED1.…"></textarea></div>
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
  const r=h.result,sub=h.submission;
  const qs=h.test?h.test.questions:[];
  const m=modal(`<div class="mh"><h3>${esc(stuName(getStu(h.studentId)))} — ${esc(hwTitle(h))}</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb">
   ${h.note||h.files&&h.files.length?`<div class="ttl">Задание</div>${h.note?`<p style="white-space:pre-wrap">${esc(h.note)}</p>`:''}${filesHTML(h.files)}`:''}
   ${sub?`<div class="ttl" style="margin-top:14px">Ответ ученика · ${fmtDT(sub.at)}</div>${sub.text?`<div class="solbox" style="white-space:pre-wrap">${esc(sub.text)}</div>`:''}${filesHTML(sub.files)||(sub.files&&sub.files.length?'':'<p class="small muted">Файлов нет</p>')}`:''}
   ${r?`<div class="ttl" style="margin-top:14px">Тест</div><div class="kpis"><div class="kpi"><b id="ckSc">${r.correct}/${r.total}</b><span>верно</span></div><div class="kpi"><b>${fmtTime(r.time||0)}</b><span>время</span></div></div>
   ${qs.map((q,j)=>{const a=r.answers.find(x=>x.qid===q.id)||{};return `<div class="card" style="padding:12px;margin-top:8px"><div class="row sp"><b>${j+1}. <span class="small muted">${esc(q.topic)}</span></b>
     <div class="row"><button class="btn sm ${a.ok===true?'pri':''}" data-ok="${q.id}" data-v="1">✓</button><button class="btn sm ${a.ok===false?'dan':''}" data-ok="${q.id}" data-v="0">✗</button></div></div>
     <div class="qtext" style="font-size:.92rem">${q.text}</div>
     <div class="small" style="margin-top:6px">Ответ ученика: <b>${q.type==='choice'&&a.given?a.given+') '+(q.options[LETTERS.indexOf(a.given)]||''):esc(a.given||'— нет ответа —')}</b></div>
     <div class="small muted">Правильно: ${q.type==='choice'?q.answer+') '+q.options[LETTERS.indexOf(q.answer)]:q.type==='text'?esc(q.answer):(q.ans||'')}</div></div>`}).join('')}`:h.test?'<p class="small muted" style="margin-top:10px">Тест ещё не пройден.</p>':''}
   ${sub&&sub.videos&&sub.videos.length?`<div class="ttl" style="margin-top:14px">Видео ученика</div>${circlesHTML(sub.videos)}`:''}
   <div class="ttl" style="margin-top:14px">Видеообъяснение для ученика</div><div class="row">${circlesHTML(h.videos)}<button class="btn" id="ckRec">🎥 Записать кружочек</button></div>
   <div class="grid2" style="margin-top:12px"><div><label class="lb">Оценка / баллы</label><input class="inp" id="ckG" value="${esc(h.grade||'')}" placeholder="5 или 18/20"></div><div><label class="lb">Комментарий ученику и родителю</label><input class="inp" id="ckC" value="${esc(h.comment||'')}"></div></div></div>
   <div class="mf">${h.status==='checked'?'<button class="btn" id="ckRe">Вернуть на доработку</button>':''}<button class="btn" data-close>Закрыть</button><button class="btn pri" id="ckGo">Поставить оценку</button></div>`,{wide:true});
  bindFiles(m);bindCircles(m);
  $('#ckRec',m).onclick=async()=>{const f=await recordCircle('Объяснение: '+hwTitle(h));if(!f)return;(h.videos=h.videos||[]).push(f);App.save();m.close();toast('Кружочек сохранён — ученик и родитель его увидят');checkHW(h)};
  $$('[data-ok]',m).forEach(b=>b.onclick=()=>{
    let a=r.answers.find(x=>x.qid===b.dataset.ok);if(!a){a={qid:b.dataset.ok,given:null,ok:null};r.answers.push(a)}
    a.ok=b.dataset.v==='1';
    r.correct=r.answers.filter(x=>x.ok===true).length;r.pending=r.answers.filter(x=>x.ok==null).length;
    $$(`[data-ok="${b.dataset.ok}"]`,m).forEach(x=>{x.classList.remove('pri','dan');if(x===b)x.classList.add(a.ok?'pri':'dan')});
    $('#ckSc',m).textContent=`${r.correct}/${r.total}`;App.save();
  });
  const back=$('#ckRe',m);if(back)back.onclick=()=>{h.status='assigned';h.comment=$('#ckC',m).value.trim()||'Доработайте, пожалуйста';h.returned=Date.now();App.save();m.close();toast('Возвращено ученику');route()};
  $('#ckGo',m).onclick=()=>{const g=$('#ckG',m).value.trim();h.grade=g||(r?`${r.correct}/${r.total}`:'');if(!h.grade){toast('Поставьте оценку');return}h.comment=$('#ckC',m).value.trim();h.status='checked';h.checked=Date.now();App.save();m.close();toast('Оценка выставлена ✓');if(App.route==='homework')VIEWS.homework($('#view'))};
}

/* ===================== УЧЕНИКИ ===================== */
VIEWS.students=v=>{
  const q=(App.sq||'').toLowerCase();
  const all=App.data.students;
  const list=all.filter(s=>!q||stuName(s).toLowerCase().includes(q));
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Ваши ученики</div><h1 class="ptitle">Ученики</h1></div></div>
   <div class="toolbar"><input class="inp search" id="sSearch" placeholder="Найти ученика…" value="${esc(App.sq||'')}"><span class="grow"></span>
   ${App.isPro()?'':`<span class="small muted">${all.filter(s=>!s.isTest).length} из ${LIMITS.students}</span>`}
   <button class="btn" onclick="gameRating()">🏆 Рейтинг</button><button class="btn" id="sImp">📥 Импорт</button><button class="btn" id="sGroup">＋ Группа</button><button class="btn" id="sTest">Тестовый ученик</button><button class="btn pri" id="sAdd">＋ Добавить ученика</button></div>
   ${App.data.groups.length?`<div class="chips" style="margin-bottom:14px">${App.data.groups.map(g=>`<button class="chip" data-grp="${g.id}">👥 ${esc(g.name)} <span class="muted small">${g.studentIds.length}</span></button>`).join('')}</div>`:''}
   ${list.length?`${(()=>{const m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const now=Date.now();let tot=0,mon=0;all.filter(x=>!x.isTest).forEach(x=>lessonsOf(x).forEach(e=>{if(e.start<now&&e.att!=='cancelled'){tot++;if(e.start>=m0.getTime())mon++}}));
     return `<div class="kpis" style="margin-bottom:12px"><div class="kpi"><b>${mon}</b><span>уроков проведено в ${MONTHS[m0.getMonth()].replace(/я$/,'е').replace(/а$/,'е')}</span></div><div class="kpi"><b>${tot}</b><span>уроков проведено всего</span></div><div class="kpi"><b>${all.filter(x=>!x.isTest).length}</b><span>учеников</span></div></div>`})()}<div class="card glass" style="padding:6px 10px;overflow-x:auto"><table class="table"><thead><tr><th>Ученик</th><th>Родитель</th><th>Расписание</th><th>Проведено уроков</th><th>Посещаемость</th><th>ДЗ</th><th>Оплата</th><th></th></tr></thead><tbody>
    ${list.map(s=>{const st=stuStats(s);const np=nextPayDate(s);return `<tr data-s="${s.id}" style="cursor:pointer"><td><div class="stu"><div class="av">${esc((s.first||s.last||'?')[0])}</div><div><b>${esc(stuName(s))}</b>${s.isTest?' <span class="pill gr">тест</span>':''}<div class="small muted">${esc(s.grade||'')}</div></div></div></td>
     <td class="small">${s.parentPhone?`${esc(s.parentName||'Родитель')}<div class="muted">${fmtPhone(s.parentPhone)}</div>`:'<span class="muted">не указан</span>'}</td>
     <td class="small">${esc(s.schedule||'—')}</td>
     <td class="small">${(()=>{const m0=new Date();m0.setDate(1);m0.setHours(0,0,0,0);const mon=lessonsOf(s).filter(e=>e.start<Date.now()&&e.start>=m0.getTime()&&e.att!=='cancelled').length;return `<b style="font-size:1.15em">${st.lessonsDone}</b> <span class="muted">всего</span><div class="muted">${mon} в ${MONTHS[m0.getMonth()].replace(/я$/,'е').replace(/а$/,'е')}</div>`})()}</td>
     <td class="small">${st.marked?`<b>${st.attPct}%</b> <span class="muted">· пропусков ${st.absent}</span>`:'<span class="muted">—</span>'}</td>
     <td class="small">${st.hwDone}/${st.hwAll}</td>
     <td class="small"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance>0?'+':''}${st.balance.toLocaleString('ru')} ₸</b>${np?`<div class="muted">день оплаты ${np.getDate()} ${MONTHS[np.getMonth()]}</div>`:''}${packBox(s,true)}</td><td><button class="btn sm pri" data-olesson="${s.id}" title="Онлайн-урок на доске с видео — без Zoom" style="white-space:nowrap">🎥 Урок</button></td></tr>`}).join('')}</tbody></table></div>`
   :`<div class="card glass">${empty('Пока нет учеников','Нажмите «＋ Добавить ученика» — укажите расписание, телефон родителя и день оплаты, и платформа сама будет напоминать.')}</div>`}`;
  $('#sSearch',v).oninput=e=>{App.sq=e.target.value;const p=e.target.selectionStart;VIEWS.students(v);const s=$('#sSearch',v);s.focus();s.setSelectionRange(p,p)};
  $('#sAdd',v).onclick=()=>{if(limitOk('students'))editStudent(null)};
  $('#sTest',v).onclick=()=>{
    if(App.data.students.some(s=>s.isTest)){toast('Тестовый ученик уже есть');return}
    App.data.students.push({id:uid(),isTest:true,last:'Тестовый',first:'Ученик',grade:'9 класс',goal:'Попробовать все функции',schedule:'Пн, Ср 17:00',price:5000,payMode:'lesson',payDay:5,payments:[],created:Date.now()});
    App.save();toast('Тестовый ученик добавлен 🤖 — он сам решает ДЗ и участвует в уроках');VIEWS.students(v);
  };
  $('#sGroup',v).onclick=()=>editGroup(null);
  $('#sImp',v).onclick=openImport;
  $$('[data-grp]',v).forEach(b=>b.onclick=()=>editGroup(App.data.groups.find(g=>g.id===b.dataset.grp)));
  $$('[data-s]',v).forEach(r=>r.onclick=()=>studentCard(getStu(r.dataset.s)));
  showTip('stu','Добавьте ученика с телефоном родителя и днём оплаты — родитель сам будет видеть пропуски, домашние задания и получать напоминания об оплате.');
};
function lessonsOf(s,d=App.data){return (d.events||[]).filter(e=>e.type==='lesson'&&e.studentId===s.id).sort((a,b)=>a.start-b.start)}
function stuStats(s,d=App.data){
  const hw=(d.homework||[]).filter(h=>h.studentId===s.id);
  const done=hw.filter(h=>h.status!=='assigned');
  const pcts=hw.filter(h=>h.result).map(h=>Math.round(h.result.correct/Math.max(1,h.result.total)*100));
  (d.lessons||[]).filter(l=>l.parts.some(p=>p.sid===s.id)).forEach(l=>{const p=l.parts.find(p=>p.sid===s.id);const n=p.marks.filter(x=>x!=null).length;if(n)pcts.push(Math.round(p.marks.filter(x=>x===1).length/n*100))});
  const now=Date.now();
  const ls=lessonsOf(s,d),past=ls.filter(e=>e.start<now&&e.att!=='cancelled');
  const present=past.filter(e=>e.att==='present').length,absent=past.filter(e=>e.att==='absent').length,marked=present+absent;
  const paid=(s.payments||[]).reduce((a,p)=>a+(+p.amount||0),0);
  const price=+s.price||0;
  const charged=s.payMode==='month'?payDatesPassed(s)*price:s.payMode==='pack'?Math.ceil(past.length/Math.max(1,+s.packN||8))*price:past.length*price;
  return {hwAll:hw.length,hwDone:done.length,avg:pcts.length?Math.round(pcts.reduce((a,b)=>a+b,0)/pcts.length):null,pcts,
    lessonsDone:past.length,present,absent,marked,attPct:marked?Math.round(present/marked*100):null,paid,charged,balance:paid-charged,
    next:ls.find(e=>e.start+e.dur*6e4>now)||null,missed:past.filter(e=>e.att==='absent')};
}
function editStudent(s){
  const S=s?{...s}:{id:uid(),last:'',first:'',grade:'9 класс',email:'',phone:'',goal:'',schedule:'',price:'',payMode:'lesson',payDay:'',parentName:'',parentPhone:'',zoom:'',notes:'',payments:[],created:Date.now()};
  const f=(k,l,ph='',type='text')=>`<div><label class="lb">${l}</label><input class="inp" data-k="${k}" type="${type}" value="${esc(S[k]??'')}" placeholder="${ph}"></div>`;
  const m=modal(`<div class="mh"><h3>${s?'Ученик':'Новый ученик'}</h3><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="ttl">Ученик</div><div class="grid2">${f('last','Фамилия','Иванов')}${f('first','Имя','Арман')}${f('grade','Класс','9 класс')}${f('goal','Цель подготовки','Итоговая аттестация, 5')}${f('email','Email ученика','для его кабинета','email')}${f('phone','Телефон ученика','+7 7…','tel')}</div>
   <div class="ttl" style="margin-top:18px">Родитель</div><div class="grid2">${f('parentName','Имя родителя','Айгуль Серикова')}${f('parentPhone','Телефон родителя','+7 701 123 45 67','tel')}${f('parentEmail','Email родителя','для входа в кабинет родителя','email')}</div>
   <p class="small muted" style="margin-top:6px">Родитель входит по этому номеру и видит посещаемость, ДЗ и оплату. Уведомления приходят сами.</p>
   <div class="ttl" style="margin-top:18px">Занятия и оплата</div><div class="grid2">${f('schedule','Расписание (кратко)','Пн, Чт 18:00')}${f('zoom','Ссылка Zoom для этого ученика','https://zoom.us/j/…','url')}
    <div><label class="lb">Как оплачивает</label><select class="inp" data-k="payMode"><option value="lesson" ${S.payMode!=='month'?'selected':''}>За каждое занятие</option><option value="month" ${S.payMode==='month'?'selected':''}>Фиксировано в месяц</option><option value="pack" ${S.payMode==='pack'?'selected':''}>Пакетом занятий (например 8 за 38 000 ₸)</option></select></div>
    ${f('price',S.payMode==='month'?'Сумма в месяц, ₸':S.payMode==='pack'?'Сумма за пакет, ₸':'Стоимость занятия, ₸','5000','number')}
    <div class="pkN" style="${S.payMode==='pack'?'':'display:none'}"><label class="lb">Занятий в пакете</label><input class="inp" data-k="packN" type="number" min="1" max="60" value="${esc(S.packN||8)}"></div>
    <div class="pkDay" style="${S.payMode==='pack'?'display:none':''}"><label class="lb">День оплаты (число месяца)</label><select class="inp" data-k="payDay"><option value="">не напоминать</option>${[...Array(31)].map((_,i)=>`<option ${+S.payDay===i+1?'selected':''}>${i+1}</option>`).join('')}</select></div></div>
   <p class="small muted pkHint" style="margin-top:6px">${S.payMode==='pack'?'Когда занятия пакета закончатся, вы увидите это первой и сами решите — напомнить родителю об оплате или нет. Автоматически родителю ничего не приходит.':'За день до оплаты и в сам день родитель получает напоминание с суммой.'}</p>
   <label class="lb">Заметки</label><textarea class="inp" data-k="notes" rows="2">${esc(S.notes||'')}</textarea></div>
   <div class="mf">${s?'<button class="btn dan" id="stDel">Удалить</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="stSave">Сохранить</button></div>`);
  $('[data-k=payMode]',m).onchange=e=>{const v=e.target.value;$('[data-k=price]',m).previousElementSibling.textContent=v==='month'?'Сумма в месяц, ₸':v==='pack'?'Сумма за пакет, ₸':'Стоимость занятия, ₸';
    $('.pkN',m).style.display=v==='pack'?'':'none';$('.pkDay',m).style.display=v==='pack'?'none':'';
    $('.pkHint',m).textContent=v==='pack'?'Когда занятия пакета закончатся, вы увидите это первой и сами решите — напомнить родителю об оплате или нет. Автоматически родителю ничего не приходит.':'За день до оплаты и в сам день родитель получает напоминание с суммой.';
    if(v==='pack'&&!$('[data-k=price]',m).value)$('[data-k=price]',m).value=38000};
  $('#stSave',m).onclick=()=>{
    $$('[data-k]',m).forEach(i=>S[i.dataset.k]=i.value.trim());
    if(!S.first&&!S.last){toast('Введите имя ученика');return}
    if(S.parentPhone&&normPhone(S.parentPhone).length!==11){toast('Проверьте телефон родителя: нужно 10 цифр после +7');return}
    S.email=(S.email||'').toLowerCase();S.parentEmail=(S.parentEmail||'').toLowerCase();S.parentPhone=S.parentPhone?normPhone(S.parentPhone):'';
    const i=App.data.students.findIndex(x=>x.id===S.id);if(i>=0)App.data.students[i]=S;else App.data.students.push(S);
    App.save();m.close();toast('Сохранено');route();
  };
  const del=$('#stDel',m);if(del)del.onclick=()=>confirmBox(`Удалить ученика ${esc(stuName(s))}? Его можно будет вернуть из корзины в течение ${TRASH_DAYS} дней.`,()=>{App.data.groups.forEach(g=>g.studentIds=g.studentIds.filter(x=>x!==s.id));toTrash('students',s);closeModals();route()});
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
const ATT={present:['Был','ok'],absent:['Пропуск','no'],cancelled:['Отменено','gr']};
function attPill(e){if(e.start>Date.now())return '<span class="pill">запланировано</span>';const a=ATT[e.att];return a?`<span class="pill ${a[1]}">${a[0]}</span>`:'<span class="pill am">отметить</span>'}
function attButtons(e){return `<div class="seg att" data-ev="${e.id}">${Object.entries(ATT).map(([k,[t]])=>`<button data-att="${k}" class="${e.att===k?'on '+k:''}">${t}</button>`).join('')}</div>`}
function bindAtt(root,after){$$('.att',root).forEach(g=>$$('[data-att]',g).forEach(b=>b.onclick=()=>{const e=App.data.events.find(x=>x.id===g.dataset.ev);e.att=e.att===b.dataset.att?null:b.dataset.att;e.attAt=Date.now();App.save();toast(e.att==='absent'?'Отмечен пропуск — родитель получит уведомление':'Отмечено');after&&after()}))}
function studentCard(s,tab='profile'){
  const st=stuStats(s);
  const hw=App.data.homework.filter(h=>h.studentId===s.id);
  const ev=lessonsOf(s).slice().reverse();
  const topics={};
  hw.filter(h=>h.result).forEach(h=>h.result.answers.forEach(a=>{if(a.ok==null)return;const t=a.topic||'Разное';topics[t]=topics[t]||[0,0];topics[t][1]++;if(a.ok)topics[t][0]++}));
  const tabs=[['profile','Профиль'],['lessons','Занятия и посещаемость'],['hw','ДЗ'],['pay','Оплаты'],['stats','Статистика']];
  const np=nextPayDate(s);
  let body='';
  if(tab==='profile')body=`${window.gameStudentBlock?gameStudentBlock(s):''}<div class="row" style="margin-bottom:12px"><button class="btn pri" data-olesson="${s.id}">🎥 Начать онлайн-урок</button><span class="small muted">доска + видео и звук, без Zoom</span></div><div class="kpis"><div class="kpi"><b>${st.lessonsDone}</b><span>занятий проведено</span></div><div class="kpi"><b>${st.attPct==null?'—':st.attPct+'%'}</b><span>посещаемость</span></div><div class="kpi"><b>${st.hwDone}/${st.hwAll}</b><span>ДЗ сдано</span></div><div class="kpi"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance.toLocaleString('ru')} ₸</b><span>баланс</span></div></div>${packBox(s)}
    <table class="table"><tr><td class="muted">Класс / цель</td><td>${esc([s.grade,s.goal].filter(Boolean).join(' · ')||'—')}</td></tr><tr><td class="muted">Расписание</td><td>${esc(s.schedule||'—')}</td></tr>
    <tr><td class="muted">Ученик</td><td>${esc([s.email,s.phone&&fmtPhone(s.phone)].filter(Boolean).join(' · ')||'—')}</td></tr>
    <tr><td class="muted">Родитель</td><td>${s.parentPhone?`${esc(s.parentName||'')} · ${fmtPhone(s.parentPhone)}`:'—'}</td></tr>
    <tr><td class="muted">Zoom</td><td>${s.zoom?`<a href="${esc(s.zoom)}" target="_blank" rel="noopener">${esc(s.zoom)}</a>`:'—'}</td></tr>
    <tr><td class="muted">Оплата</td><td>${s.price?(+s.price).toLocaleString('ru')+' ₸ '+(s.payMode==='month'?'в месяц':s.payMode==='pack'?`за пакет из ${+s.packN||8} занятий`:'за занятие'):'—'}${np?` · день оплаты: ${np.getDate()} ${MONTHS[np.getMonth()]}`:''}</td></tr>
    <tr><td class="muted">Заметки</td><td style="white-space:pre-wrap">${esc(s.notes||'—')}</td></tr></table>
    <div class="row" style="margin-top:12px"><button class="btn sm" id="scInvS">✉ Пригласить ученика</button><button class="btn sm" id="scInvP">👪 Пригласить родителя</button></div>`;
  if(tab==='lessons')body=ev.length?`<div class="kpis"><div class="kpi"><b>${st.present}</b><span>был</span></div><div class="kpi"><b style="color:var(--no)">${st.absent}</b><span>пропусков</span></div><div class="kpi"><b>${st.attPct==null?'—':st.attPct+'%'}</b><span>посещаемость</span></div></div>
    ${ev.map(e=>`<div class="row lrow"><b style="width:130px">${fmtDT(e.start)}</b><span class="grow">${esc(e.topic||'Занятие')}<span class="small muted"> · ${e.dur} мин</span></span>${e.start<Date.now()?attButtons(e):attPill(e)}</div>`).join('')}`
    :'<p class="muted">Занятий пока нет. Добавьте их в «Календаре» — можно сразу регулярные на несколько недель.</p>';
  if(tab==='hw')body=hw.length?hw.map(h=>`<div class="row lrow"><span class="pill ${HW_ST[h.status][1]}">${HW_ST[h.status][0]}</span><b class="grow">${esc(hwTitle(h))}</b><span class="small muted">${h.deadline?'до '+fmtDate(h.deadline):''}</span><b>${esc(h.grade||'')}</b></div>`).join(''):'<p class="muted">Домашних заданий пока нет.</p>';
  if(tab==='pay')body=`<div class="kpis"><div class="kpi"><b>${st.paid.toLocaleString('ru')} ₸</b><span>оплачено</span></div><div class="kpi"><b>${st.charged.toLocaleString('ru')} ₸</b><span>${s.payMode==='month'?'начислено по месяцам':s.payMode==='pack'?'за начатые пакеты':'за проведённые занятия'}</span></div><div class="kpi"><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance.toLocaleString('ru')} ₸</b><span>${st.balance<0?'долг':'аванс'}</span></div><div class="kpi"><b>${np?np.getDate()+' '+MONTHS[np.getMonth()]:'—'}</b><span>следующий день оплаты</span></div></div>${packBox(s)}
    <div class="row"><input class="inp" id="pAmt" type="number" placeholder="Сумма, ₸" style="max-width:150px" value="${s.price||''}"><input class="inp" id="pDate" type="date" style="max-width:170px" value="${dayKey(Date.now())}"><input class="inp grow" id="pNote" placeholder="Комментарий (Kaspi, наличные…)"><button class="btn pri" id="pAdd">＋ Оплата</button></div>
    <div style="margin-top:10px">${(s.payments||[]).slice().reverse().map((p,j)=>`<div class="row lrow"><b>${fmtDate(p.date)}</b><span class="grow">${esc(p.note||'')}</span><b style="color:var(--ok)">+${(+p.amount).toLocaleString('ru')} ₸</b><button class="btn sm ghost" data-pdel="${s.payments.length-1-j}">✕</button></div>`).join('')||'<p class="muted small">Оплат пока нет</p>'}</div>`;
  if(tab==='stats'){const tk=Object.entries(topics).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]);
    body=`<div class="ttl">Динамика результатов</div>${st.pcts.length>1?sparkline(st.pcts):'<p class="muted small">Нужно минимум два результата (ДЗ или урока)</p>'}
    <div class="ttl" style="margin-top:16px">По темам (сначала слабые)</div>${tk.length?tk.map(([t,[ok,n]])=>{const p=Math.round(ok/n*100);return `<div class="row" style="margin-bottom:8px;flex-wrap:nowrap"><span style="width:170px" class="small"><b>${esc(t)}</b></span><div class="bar grow"><i style="width:${p}%;${p<50?'background:#ef4444':p<75?'background:#f59e0b':''}"></i></div><span class="small" style="width:70px;text-align:right">${ok}/${n} · ${p}%</span></div>`}).join(''):'<p class="muted small">Появится после первых проверенных ДЗ</p>'}`}
  const m=modal(`<div class="mh"><div class="stu"><div class="av" style="width:46px;height:46px;font-size:1.2rem">${esc((s.first||'?')[0])}</div><div><h3>${esc(stuName(s))}</h3><div class="small muted">${esc(s.grade||'')}</div></div></div><span class="grow"></span><button class="btn sm" id="scEdit">✎ Изменить</button><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="tabs">${tabs.map(([k,t])=>`<button class="tab ${tab===k?'on':''}" data-t="${k}">${t}</button>`).join('')}</div>${body}</div>
   <div class="mf"><button class="btn" id="scPay">💳 Напомнить об оплате</button><button class="btn" id="scMsg">💬 Написать</button><button class="btn" id="scHw">＋ ДЗ</button><button class="btn" id="scCal">＋ Занятие</button><button class="btn pri" data-close>Готово</button></div>`,{wide:true});
  const re=t=>{m.remove();studentCard(s,t)};
  $$('[data-t]',m).forEach(b=>b.onclick=()=>re(b.dataset.t));
  bindAtt(m,()=>re('lessons'));bindPack(m,()=>re(tab));
  $('#scEdit',m).onclick=()=>{m.remove();editStudent(s)};
  const is=$('#scInvS',m);if(is)is.onclick=()=>inviteStudent(s);
  const ip=$('#scInvP',m);if(ip)ip.onclick=()=>inviteParent(s);
  $('#scPay',m).onclick=()=>{if(!s.parentPhone&&!s.phone){toast('Укажите телефон ученика или родителя');return}sendPay(s)};
  $('#scMsg',m).onclick=()=>{m.remove();App.chat=s.id;App.go('messages')};
  $('#scHw',m).onclick=()=>{m.remove();openAssign({studentIds:[s.id]})};
  $('#scCal',m).onclick=()=>{m.remove();editEvent(null,{type:'lesson',studentId:s.id})};
  const pa=$('#pAdd',m);if(pa)pa.onclick=()=>{const a=+$('#pAmt',m).value;if(!a){toast('Введите сумму');return}s.payments=s.payments||[];s.payments.push({amount:a,date:new Date($('#pDate',m).value).getTime()||Date.now(),note:$('#pNote',m).value.trim()});App.save();re('pay')};
  $$('[data-pdel]',m).forEach(b=>b.onclick=()=>{s.payments.splice(+b.dataset.pdel,1);App.save();re('pay')});
}
function sparkline(arr){
  const w=560,h=120,n=arr.length;const pts=arr.map((v,i)=>[20+i*(w-40)/Math.max(1,n-1),h-15-(v/100)*(h-30)]);
  return `<svg viewBox="0 0 ${w} ${h}" style="width:100%;max-width:560px;background:var(--pp);border-radius:14px"><line x1="20" x2="${w-20}" y1="${h-15-.5*(h-30)}" y2="${h-15-.5*(h-30)}" stroke="var(--bd)" stroke-dasharray="4"/><polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="var(--p)" stroke-width="3" stroke-linejoin="round" class="draw"/>${pts.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="#fff" stroke="var(--p)" stroke-width="2.5"/><text x="${p[0]}" y="${p[1]-10}" font-size="11" text-anchor="middle" fill="var(--p2)" font-weight="700">${arr[i]}%</text>`).join('')}</svg>`;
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
   ${L.collapsed?'':`<div class="card">${qn?`<div class="row sp" style="margin-bottom:8px"><b>Задания урока</b><button class="btn sm" id="lvAdd">＋ Задание</button><button class="btn sm lvGeo">📐 Геометрия</button></div><div class="plist" style="max-height:60vh">${L.questions.map((q,j)=>`<div class="pitem"><span class="n">${j+1}</span><div class="t" style="max-height:none">${q.text}${q.type==='choice'?`<div class="small muted" style="margin-top:4px">Ответ: ${q.answer}) ${q.options[LETTERS.indexOf(q.answer)]}</div>`:q.ans?`<div class="small muted">Ответ: ${q.ans}</div>`:''}</div></div>`).join('')}</div>`
     :`<div class="empty" style="padding:24px 10px"><h3>Тест ещё не добавлен</h3><p class="small">Урок идёт без теста — прикрепите вариант, когда будете готовы</p><div class="row" style="justify-content:center;margin-top:12px"><button class="btn pri" id="lvAttach">＋ Добавить тест</button><button class="btn" id="lvAdd">＋ Задание из банка</button><button class="btn lvGeo">📐 Геометрия</button></div></div>`}</div>`}</div>`;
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
      ${link?`<label class="lb">Ссылка на задания урока</label>${inviteBox(link,'Задания урока')}<div class="linkbox" style="display:none"><button id="ivC"></button></div><p class="small muted" style="margin-top:6px">Ученики решают по ссылке, а вы отмечаете их ответы здесь (или они называют ответы вслух).</p>`:'<p class="small muted">Добавьте тест, чтобы появилась ссылка на задания.</p>'}
      <label class="lb">Добавить учеников на урок</label>${notIn.length?notIn.map(s=>`<label class="chk" style="padding:5px 0"><input type="checkbox" value="${s.id}"><span>${esc(stuName(s))}</span></label>`).join(''):'<p class="small muted">Все ученики уже на уроке</p>'}
      <label class="lb">или гость</label><input class="inp" id="ivG" placeholder="Имя гостя"></div>
      <div class="mf"><button class="btn pri" id="ivAdd">Добавить</button></div>`);
    bindInvite(m);
    $('#ivAdd',m).onclick=()=>{$$('input:checked',m).forEach(x=>{const s=getStu(x.value);L.parts.push({sid:s.id,name:stuName(s),isTest:!!s.isTest,marks:L.questions.map(()=>null),cur:0})});const g=$('#ivG',m).value.trim();if(g)L.parts.push({sid:'guest-'+uid(),name:g,marks:L.questions.map(()=>null),cur:0});save();m.close();VIEWS.lessons(v)};
  };
  const addQ=b=>{L.questions.push(bankToQ(b));L.parts.forEach(p=>p.marks.push(null));save();toast('Задание добавлено в урок');VIEWS.lessons(v)};
  const ad=$('#lvAdd',v);if(ad)ad.onclick=()=>openBank(addQ);
  $$('.lvGeo',v).forEach(b=>b.onclick=()=>geoPick(addQ));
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

/* ===================== ВИДЕОКРУЖОЧКИ ===================== */
function pickMime(){const c=['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm','video/mp4'];return c.find(t=>window.MediaRecorder&&MediaRecorder.isTypeSupported(t))||''}
// записывает круглое видео с камеры (до 90 сек) и сохраняет в хранилище файлов
function recordCircle(title='Видеокружок'){
  return new Promise(resolve=>{
    if(!navigator.mediaDevices||!window.MediaRecorder){toast('Браузер не поддерживает запись видео');resolve(null);return}
    let stream=null,rec=null,chunks=[],blob=null,timer=null,sec=0,done=false;const MAX=90;
    const m=modal(`<div class="mh"><h3>🎥 ${esc(title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb" style="text-align:center">
      <div class="circ-rec"><video id="crV" playsinline muted autoplay></video><svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" pathLength="100" id="crRing"/></svg><span class="rec-t" id="crT">0:00</span></div>
      <p class="small muted" id="crHint">Разрешите доступ к камере и микрофону. Кружок — до ${MAX} секунд.</p></div>
      <div class="mf" style="justify-content:center"><button class="btn" id="crRe" style="display:none">↻ Переснять</button><button class="btn pri big" id="crGo" disabled>● Записать</button><button class="btn pri" id="crSave" style="display:none">Сохранить</button></div>`,
      {onClose:()=>{stop(true);if(!done)resolve(null)}});
    const v=$('#crV',m),go=$('#crGo',m),re=$('#crRe',m),sv=$('#crSave',m),ring=$('#crRing',m);
    const cam=async()=>{try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:480},height:{ideal:480}},audio:true});v.srcObject=stream;v.muted=true;go.disabled=false;$('#crHint',m).textContent='Нажмите «Записать» и объясните задание.'}catch(e){$('#crHint',m).innerHTML='<span style="color:var(--no)">Нет доступа к камере. Разрешите камеру и микрофон в настройках браузера.</span>'}};
    function stop(all){clearInterval(timer);if(rec&&rec.state!=='inactive')rec.stop();if(all&&stream)stream.getTracks().forEach(t=>t.stop())}
    go.onclick=()=>{
      if(rec&&rec.state==='recording'){stop(false);return}
      chunks=[];sec=0;const mt=pickMime();rec=new MediaRecorder(stream,mt?{mimeType:mt,videoBitsPerSecond:600000}:{});
      rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
      rec.onstop=()=>{blob=new Blob(chunks,{type:(rec.mimeType||'video/webm').split(';')[0]});v.srcObject=null;v.src=URL.createObjectURL(blob);v.muted=false;v.controls=false;v.loop=true;v.play().catch(()=>{});
        m.querySelector('.circ-rec').classList.remove('on');go.style.display='none';re.style.display='';sv.style.display='';$('#crHint',m).textContent='Посмотрите запись. Нажмите на кружок, чтобы включить звук.'};
      rec.start(500);m.querySelector('.circ-rec').classList.add('on');go.textContent='■ Стоп';
      timer=setInterval(()=>{sec++;$('#crT',m).textContent=fmtTime(sec);ring.style.strokeDashoffset=100-sec/MAX*100;if(sec>=MAX)stop(false)},1000);
    };
    v.onclick=()=>{if(blob){v.muted=!v.muted;v.currentTime=0;v.play()}};
    re.onclick=()=>{blob=null;v.src='';v.srcObject=stream;v.muted=true;v.loop=false;go.style.display='';go.textContent='● Записать';re.style.display='none';sv.style.display='none';ring.style.strokeDashoffset=100;$('#crT',m).textContent='0:00'};
    sv.onclick=async()=>{sv.disabled=true;const id=newFileId();await FileStore.put(id,blob);done=true;resolve({id,name:'Видеокружок '+fmtDT(Date.now())+'.webm',type:blob.type,size:blob.size,circle:true,dur:sec});m.close()};
    cam();
  });
}
// отображение кружков: <div data-circles> с видео из хранилища
function circlesHTML(list){
  if(!list||!list.length)return '';
  return `<div class="circles">${list.map(f=>`<div class="circ-play" data-circle="${f.id}" title="${esc(f.name||'')}"><video playsinline preload="metadata"></video><span class="cp-btn">▶</span>${f.dur?`<small>${fmtTime(f.dur)}</small>`:''}</div>`).join('')}</div>`;
}
function bindCircles(root){
  $$('[data-circle]',root).forEach(async c=>{
    const b=await FileStore.get(c.dataset.circle).catch(()=>null);const v=$('video',c);
    if(!b){c.classList.add('missing');$('.cp-btn',c).textContent='—';return}
    v.src=URL.createObjectURL(b);
    c.onclick=()=>{if(v.paused){$$('.circ-play video',document).forEach(x=>{if(x!==v)x.pause()});v.play();c.classList.add('playing')}else{v.pause();c.classList.remove('playing')}};
    v.onended=()=>c.classList.remove('playing');
    v.ontimeupdate=()=>c.style.setProperty('--p',(v.currentTime/(v.duration||1)*100)+'%');
  });
}

/* ===================== ЗАПИСЬ УРОКА НА ДОСКЕ ===================== */
// склеивает доску (белый фон + сетка + рисунок) и кружок с камерой в видео
function boardRecorder(can,getBg,el,onSaved){
  const W=can.width,H=can.height;
  const comp=document.createElement('canvas');comp.width=W;comp.height=H;const cx=comp.getContext('2d');
  let rec=null,chunks=[],raf=0,cam=null,camV=null,mic=null,t0=0,tick=0,withCam=true;
  function frame(){
    cx.fillStyle='#fff';cx.fillRect(0,0,W,H);
    if(getBg()==='grid'){cx.strokeStyle='#edf3f4';cx.lineWidth=1.6;cx.beginPath();for(let x=0;x<W;x+=51)cx.moveTo(x,0),cx.lineTo(x,H);for(let y=0;y<H;y+=51)cx.moveTo(0,y),cx.lineTo(W,y);cx.stroke()}
    cx.drawImage(can,0,0);
    if(camV&&camV.readyState>=2){const r=130,x=W-r-40,y=H-r-40;cx.save();cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.closePath();cx.clip();
      const s=Math.min(camV.videoWidth,camV.videoHeight);cx.drawImage(camV,(camV.videoWidth-s)/2,(camV.videoHeight-s)/2,s,s,x-r,y-r,r*2,r*2);cx.restore();
      cx.lineWidth=8;cx.strokeStyle='#0f9488';cx.beginPath();cx.arc(x,y,r,0,Math.PI*2);cx.stroke()}
    cx.fillStyle='rgba(20,35,43,.55)';cx.font='600 22px Manrope, sans-serif';cx.fillText('QED Math Space',30,H-28);
    raf=requestAnimationFrame(frame);
  }
  async function start(camOn){
    withCam=camOn;
    try{mic=await navigator.mediaDevices.getUserMedia({audio:true,video:withCam?{facingMode:'user',width:{ideal:320},height:{ideal:320}}:false})}catch(e){toast('Нет доступа к микрофону — разрешите его в браузере');return false}
    if(withCam&&mic.getVideoTracks().length){camV=document.createElement('video');camV.muted=true;camV.playsInline=true;camV.srcObject=new MediaStream(mic.getVideoTracks());await camV.play().catch(()=>{})}
    frame();
    const vs=comp.captureStream(25);const out=new MediaStream([...vs.getVideoTracks(),...mic.getAudioTracks()]);
    const mt=pickMime();rec=new MediaRecorder(out,mt?{mimeType:mt,videoBitsPerSecond:1500000}:{});chunks=[];
    rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
    rec.onstop=async()=>{cancelAnimationFrame(raf);mic.getTracks().forEach(t=>t.stop());camV=null;
      const blob=new Blob(chunks,{type:(rec.mimeType||'video/webm').split(';')[0]});const id=newFileId();await FileStore.put(id,blob);
      onSaved({id,name:'Запись урока '+fmtDT(t0)+'.webm',type:blob.type,size:blob.size,dur:Math.round((Date.now()-t0)/1000),at:t0})};
    rec.start(1000);t0=Date.now();return true;
  }
  return {start,stop:()=>{if(rec&&rec.state==='recording')rec.stop()},get on(){return rec&&rec.state==='recording'},get secs(){return Math.round((Date.now()-t0)/1000)}};
}
function playVideo(f,title){
  FileStore.get(f.id).then(b=>{
    if(!b){toast('Видео не найдено на этом устройстве');return}
    const url=URL.createObjectURL(b);
    modal(`<div class="mh"><h3>${esc(title||f.name)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><video src="${url}" controls autoplay playsinline style="width:100%;border-radius:16px;background:#000"></video></div>
     <div class="mf"><a class="btn" href="${url}" download="${esc(f.name)}">⬇ Скачать</a><button class="btn pri" data-close>Закрыть</button></div>`,{wide:true,onClose:()=>setTimeout(()=>URL.revokeObjectURL(url),1000)});
  });
}
function sendVideoToStudent(f,caption){
  const st=App.data.students;if(!st.length){toast('Сначала добавьте учеников');return}
  const m=modal(`<div class="mh"><h3>Отправить видео</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="picklist">${st.map(s=>`<label class="chk"><input type="checkbox" value="${s.id}"><span>${esc(stuName(s))}${s.parentPhone?' <span class="muted small">(+ можно родителю)</span>':''}</span></label>`).join('')}</div>
   <label class="chk" style="margin-top:10px"><input type="checkbox" id="svPar"><span>Отправить также родителю</span></label>
   <label class="lb">Подпись</label><input class="inp" id="svT" value="${esc(caption||'Запись урока')}"></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="svGo">Отправить в сообщения</button></div>`);
  $('#svGo',m).onclick=()=>{const ids=$$('.picklist input:checked',m).map(c=>c.value);if(!ids.length){toast('Выберите учеников');return}
    const par=$('#svPar',m).checked,txt=$('#svT',m).value.trim();
    ids.forEach(id=>{const keys=[id];const s=getStu(id);if(par&&s.parentPhone)keys.push('par:'+id);keys.forEach(k=>(App.data.messages[k]=App.data.messages[k]||[]).push({from:'me',text:txt,video:f,at:Date.now()}))});
    App.save();m.close();toast('Видео отправлено в сообщения ✓')};
}

/* ===================== БИБЛИОТЕКА: ПАПКИ ПО ТЕМАМ, ТЕТРАДИ, ТРЕНАЖЁРЫ (тариф «Премиум») =====================
   Папки лежат в том же списке App.data.library (kind:'folder'), у материала есть поле folder.
   kind:'ref' — ссылка на то, что уже есть на платформе: тест, рабочий лист, карточки темы, тема геометрии. */
const LIB_KIND={workbook:['📘','Рабочая тетрадь'],file:['📄','Файл'],trainer:['🎯','Тренажёр'],link:['🔗','Ссылка']};
const LIB_REF={test:['✅','Тест'],sheet:['📝','Рабочий лист'],cards:['🗂','Карточки'],geo:['📐','Геометрия']};
const LIB_GRADES=['5 класс','6 класс','7 класс','8 класс','9 класс','10 класс','11 класс · ЕНТ'];
const LIB_COLORS=['#0f9488','#2563eb','#d97706','#db2777','#7c3aed','#475569'];
const libAll=()=>(App.data.library=App.data.library||[]);
const libFolders=()=>libAll().filter(x=>x.kind==='folder').sort((a,b)=>a.title.localeCompare(b.title,'ru',{numeric:true}));
const libItems=()=>libAll().filter(x=>x.kind!=='folder');
const libFolderOf=x=>x.folder&&libAll().some(f=>f.kind==='folder'&&f.id===x.folder)?x.folder:'';
const libKind=x=>x.kind==='ref'?LIB_REF[x.rt]||['📎','Материал']:LIB_KIND[x.kind]||['📎','Материал'];
const libPaint=()=>{if(App.route==='library')VIEWS.library($('#view'))};
const libNewFolder=(title,grade)=>({id:uid(),kind:'folder',title,grade:grade||'',color:LIB_COLORS[libFolders().length%LIB_COLORS.length],created:Date.now()});
function libRef(x){ // на что указывает ссылка; null — уже удалено
  return x.rt==='test'?App.data.tests.find(t=>t.id===x.rid):x.rt==='sheet'?(App.data.sheets||[]).find(s=>s.id===x.rid):x.rt==='cards'?((App.data.cards||[]).some(c=>c.topic===x.rid)?x:null):x.rt==='geo'?x:null;
}
VIEWS.library=v=>{
  const prem=App.isPremium(),F=libFolders(),L=libItems();
  const cur=F.find(f=>f.id===App.libFolder)||null;if(!cur)App.libFolder='';
  const q=(App.libQ||'').trim().toLowerCase(),g=App.libGrade||'';
  const hit=x=>!q||[x.title,x.topic,x.desc].some(t=>String(t||'').toLowerCase().includes(q));
  const cnt=id=>L.filter(x=>x.folder===id).length;
  const items=cur?L.filter(x=>x.folder===cur.id&&hit(x)):L.filter(x=>(q||!libFolderOf(x))&&hit(x)&&(!g||x.grade===g));
  const folders=cur?[]:F.filter(f=>hit(f)&&(!g||f.grade===g));
  const canSort=!cur&&prem&&L.some(x=>!libFolderOf(x)&&x.topic);
  const card=x=>{const [ic,nm]=libKind(x),fo=F.find(f=>f.id===x.folder);return `<div class="card glass tcard libc ${prem?'':'locked'}"><div class="lib-cover k-${x.kind}">${ic}${x.grade?`<span>${esc(x.grade)}</span>`:''}</div>
     <div class="row sp"><span class="pill">${nm}</span><span class="small muted">${esc(!cur&&fo?fo.title:x.topic||'')}</span></div><h4>${esc(x.title)}</h4>${x.desc?`<div class="small muted">${esc(x.desc)}</div>`:''}
     <div class="acts">${prem?`<button class="btn sm pri" data-open="${x.id}">Открыть</button>${x.kind==='ref'&&x.rt!=='test'?'':`<button class="btn sm" data-give="${x.id}">Задать ученику</button>`}<button class="btn sm" data-mv="${x.id}" title="В другую папку" aria-label="В другую папку">📁</button>${x.kind==='ref'?'':`<button class="btn sm" data-ed="${x.id}" title="Изменить" aria-label="Изменить">✎</button>`}<button class="btn sm dan" data-del="${x.id}" title="Удалить" aria-label="Удалить">🗑</button>`:'<span class="small muted">🔒 доступно в «Премиум»</span>'}</div></div>`};
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">${cur?'<button class="lib-back" id="lbBack">← Все папки</button>':'Премиум · материалы автора'}</div><h1 class="ptitle">${cur?esc(cur.title):'Библиотека'}</h1><div class="muted">${cur?`${cur.grade?esc(cur.grade)+' · ':''}${cnt(cur.id)} ${plural(cnt(cur.id),'материал','материала','материалов')}`:'Ваши материалы по папкам и темам'}</div></div><span class="grow"></span>
    ${prem?(cur?`<button class="btn" id="lbFe">✎ Папка</button><button class="btn" id="lbRef">＋ С платформы</button><button class="btn" id="lbAdd">＋ Материал или ссылка</button><button class="btn pri" id="lbUp">⬆ Загрузить файлы</button>`:`<button class="btn" id="lbSet">✨ Папки по темам</button><button class="btn" id="lbAdd">＋ Материал</button><button class="btn pri" id="lbNf">＋ Папка</button>`):''}</div>
   ${!prem?`<div class="card glass lock-card"><div class="lock-ic">🔒</div><div class="grow"><b class="display xs">Тариф «Премиум»</b><p class="muted">Рабочие тетради и интерактивные тренажёры автора платформы по всем темам 5–11 классов + всё, что входит в годовую подписку.</p></div><div style="text-align:right"><div class="display sm" style="font-size:2rem">50 000 ₸</div><div class="small muted">в год</div><button class="btn pri" style="margin-top:8px" onclick="openSubscription('premium')">Подключить</button></div></div>`:''}
   ${F.length||L.length?`<div class="toolbar" style="margin-top:14px"><input class="inp search" id="lbQ" placeholder="${cur?'Найти в папке…':'Найти папку или материал…'}" value="${esc(App.libQ||'')}"><span class="grow"></span>${canSort?'<button class="btn" id="lbSort">🪄 Разложить по темам</button>':''}${cur?'':`<select class="inp" id="lbG" style="width:auto" aria-label="Класс"><option value="">Все классы</option>${LIB_GRADES.map(x=>`<option ${x===g?'selected':''}>${x}</option>`).join('')}</select>`}</div>`:''}
   ${folders.length?`<div class="lib-folders">${folders.map(f=>`<button class="lib-f" data-f="${f.id}" style="--fc:${f.color||LIB_COLORS[0]}"><i aria-hidden="true"></i><b>${esc(f.title)}</b><small>${cnt(f.id)} ${plural(cnt(f.id),'материал','материала','материалов')}${f.grade?' · '+esc(f.grade):''}</small></button>`).join('')}</div>`:''}
   ${items.length?`${!cur&&F.length?`<div class="ttl" style="margin:22px 0 10px">${q?'Материалы':'Без папки'}</div>`:''}<div class="tlist">${items.map(card).join('')}</div>`
   :folders.length?'':`<div class="card glass">${q||g?empty('Ничего не найдено','Попробуйте другое слово или класс.'):cur?empty('Папка пока пустая','Загрузите сразу несколько файлов или добавьте тест, рабочий лист и карточки, которые уже есть на платформе.'):empty('Библиотека пока пуста',prem?'Создайте папку для темы и загрузите в неё свои материалы: PDF, фото, тренажёры и ссылки. Их можно задавать ученикам.':'Подключите «Премиум», чтобы получить рабочие тетради и тренажёры.')}</div>`}`;
  const on=(s,f)=>{const e=$(s,v);if(e)e.onclick=f},by=id=>L.find(x=>x.id===id);
  on('#lbBack',()=>{App.libFolder='';App.libQ='';VIEWS.library(v)});on('#lbFe',()=>editFolder(cur));on('#lbNf',()=>editFolder(null));on('#lbAdd',()=>editMaterial(null));on('#lbUp',()=>libUpload(cur));on('#lbRef',()=>libAddRef(cur));on('#lbSet',libSets);on('#lbSort',libSort);
  const Q=$('#lbQ',v);if(Q)Q.oninput=()=>{App.libQ=Q.value;const p=Q.selectionStart;VIEWS.library(v);const s=$('#lbQ',v);if(s){s.focus();s.setSelectionRange(p,p)}};
  const G=$('#lbG',v);if(G)G.onchange=()=>{App.libGrade=G.value;VIEWS.library(v)};
  $$('[data-f]',v).forEach(b=>b.onclick=()=>{App.libFolder=b.dataset.f;App.libQ='';VIEWS.library(v);window.scrollTo(0,0)});
  $$('[data-open]',v).forEach(b=>b.onclick=()=>openMaterial(by(b.dataset.open)));
  $$('[data-give]',v).forEach(b=>b.onclick=()=>{const x=by(b.dataset.give);if(x.kind==='ref'){const t=libRef(x);t?openAssign({test:t}):toast('Этот тест удалён с платформы');return}
    openAssign({preset:{title:x.title,note:x.kind==='link'?`Откройте ссылку: ${x.url}`:(x.desc||''),files:x.files||[]}})});
  $$('[data-mv]',v).forEach(b=>b.onclick=()=>libMove(by(b.dataset.mv)));
  $$('[data-ed]',v).forEach(b=>b.onclick=()=>editMaterial(by(b.dataset.ed)));
  $$('[data-del]',v).forEach(b=>b.onclick=()=>{const x=by(b.dataset.del);confirmBox(x.kind==='ref'?'Убрать из папки? На платформе всё останется.':'Удалить материал?',()=>{App.data.library=libAll().filter(y=>y.id!==x.id);App.save();libPaint()},x.kind==='ref'?'Убрать':'Удалить')});
};
function editFolder(f,done){
  const X=f?{...f}:libNewFolder('');
  const m=modal(`<div class="mh"><h3>${f?'Папка':'Новая папка'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Тема или название</label><input class="inp" id="fdT" maxlength="80" value="${esc(X.title)}" placeholder="Квадратные уравнения">
   <label class="lb">Класс</label><select class="inp" id="fdG"><option value="">Любой</option>${LIB_GRADES.map(g=>`<option ${g===X.grade?'selected':''}>${g}</option>`).join('')}</select>
   <label class="lb">Цвет</label><div class="lib-cols">${LIB_COLORS.map((c,i)=>`<button data-c="${c}" style="background:${c}" class="${c===X.color?'on':''}" aria-label="Цвет ${i+1}"></button>`).join('')}</div></div>
   <div class="mf">${f?'<button class="btn dan" id="fdDel">Удалить папку</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="fdGo">Сохранить</button></div>`);
  $$('[data-c]',m).forEach(b=>b.onclick=()=>{X.color=b.dataset.c;$$('[data-c]',m).forEach(y=>y.classList.toggle('on',y===b))});
  $('#fdT',m).focus();$('#fdT',m).onkeydown=e=>{if(e.key==='Enter')$('#fdGo',m).click()};
  $('#fdGo',m).onclick=()=>{X.title=$('#fdT',m).value.trim();X.grade=$('#fdG',m).value;if(!X.title){toast('Введите название папки');return}
    const A=libAll(),i=A.findIndex(y=>y.id===X.id);if(i>=0)A[i]=X;else A.push(X);App.save();m.close();if(!f&&!done)App.libFolder=X.id;done?done(X):libPaint()};
  const d=$('#fdDel',m);if(d)d.onclick=()=>{m.close();confirmBox('Удалить папку? Материалы останутся в библиотеке без папки.',()=>{App.data.library=libAll().filter(y=>y.id!==f.id);libItems().forEach(x=>{if(x.folder===f.id)x.folder=''});App.libFolder='';App.save();libPaint()},'Удалить папку')};
}
function libMove(x){
  const at=libFolderOf(x);
  const m=modal(`<div class="mh"><h3>Куда переложить?</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div class="lib-mv">${[{id:'',title:'Без папки',color:'#94a3b8'},...libFolders()].map(f=>`<button data-to="${f.id}" ${f.id===at?'disabled':''} style="--fc:${f.color}"><i aria-hidden="true"></i><span>${esc(f.title)}</span>${f.id===at?'<small>сейчас здесь</small>':''}</button>`).join('')}</div></div><div class="mf"><button class="btn" id="mvN">＋ Новая папка</button><button class="btn" data-close>Отмена</button></div>`);
  const put=id=>{const y=libAll().find(z=>z.id===x.id);if(y)y.folder=id;App.save();toast('Переложено ✓');libPaint()};
  $$('[data-to]',m).forEach(b=>b.onclick=()=>{m.close();put(b.dataset.to)});
  $('#mvN',m).onclick=()=>{m.close();editFolder(null,f=>put(f.id))};
}
function libUpload(f){
  const m=modal(`<div class="mh"><h3>Загрузить в «${esc(f.title)}»</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p class="muted">Выберите сразу все файлы темы. Каждый станет отдельным материалом.</p><div id="luF"></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="luGo">Загрузить</button></div>`);
  const fp=filePicker(m,'#luF',{accept:'application/pdf,image/*,.html',label:'📚 Выбрать файлы (PDF, фото, HTML)'});
  $('#luGo',m).onclick=async()=>{
    const fs=fp.files.slice();if(!fs.length){toast('Выберите файлы');return}
    const b=$('#luGo',m);b.disabled=true;let n=0,err=0;
    for(let i=0;i<fs.length;i++){b.textContent=`Загрузка ${i+1} из ${fs.length}…`;
      try{const [s]=await saveFiles([fs[i]]);if(!s){err++;continue}
        libAll().push({id:uid(),kind:/\.html?$/i.test(fs[i].name)?'trainer':'file',title:fs[i].name.replace(/\.[^.]+$/,''),grade:f.grade||'',topic:f.title,desc:'',files:[s],url:'',folder:f.id,created:Date.now()});n++;App.save()}
      catch(e){err++}}
    m.close();toast(err?`Загружено: ${n}. Не загрузилось: ${err}`:`Загружено: ${n} ✓`,err?6000:3000);libPaint();
  };
}
function libAddRef(f){
  const has=(rt,rid)=>libItems().some(x=>x.folder===f.id&&x.kind==='ref'&&x.rt===rt&&x.rid===rid);
  const src={test:App.data.tests.map(t=>[t.id,t.title]),sheet:(App.data.sheets||[]).map(s=>[s.id,s.title]),cards:cardTopics().map(([t])=>[t,t]),geo:window.QED_GEO?QED_GEO.TOPICS.map(t=>[t.k,t.name]):[]};
  let tab=Object.keys(src).find(k=>src[k].length)||'geo';const sel=new Map();
  const m=modal(`<div class="mh"><h3>Добавить с платформы</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div class="chips" id="lrT"></div><div class="lib-pick" id="lrL"></div></div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="lrGo">Добавить</button></div>`);
  const paint=()=>{$('#lrT',m).innerHTML=Object.entries(LIB_REF).map(([k,[ic,t]])=>`<button class="chip ${k===tab?'on':''}" data-k="${k}">${ic} ${t}</button>`).join('');
    $('#lrL',m).innerHTML=src[tab].length?src[tab].map(([id,t],i)=>{const h=has(tab,id);return `<label><input type="checkbox" data-i="${i}" ${h?'checked disabled':sel.has(tab+':'+id)?'checked':''}><span>${esc(t||'Без названия')}</span>${h?'<small>уже в папке</small>':''}</label>`}).join(''):'<p class="muted">Здесь пока ничего нет.</p>';
    $$('[data-k]',m).forEach(b=>b.onclick=()=>{tab=b.dataset.k;paint()});
    $$('[data-i]',m).forEach(c=>c.onchange=()=>{const [id,t]=src[tab][+c.dataset.i],k=tab+':'+id;c.checked?sel.set(k,{rt:tab,rid:id,title:t||'Без названия'}):sel.delete(k)})};paint();
  $('#lrGo',m).onclick=()=>{if(!sel.size){toast('Отметьте, что добавить');return}
    sel.forEach(r=>libAll().push({id:uid(),kind:'ref',...r,grade:'',topic:'',desc:'',folder:f.id,created:Date.now()}));App.save();m.close();toast(`Добавлено: ${sel.size} ✓`);libPaint()};
}
function libSets(){
  const geo=window.QED_GEO?QED_GEO.TOPICS:[];const ex=t=>libFolders().some(f=>f.title.toLowerCase()===t.toLowerCase());
  const m=modal(`<div class="mh"><h3>Папки по темам</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Геометрия · 7–9 класс</label><p class="small muted">В каждой папке сразу будет тема с задачами и чертежами из раздела «Геометрия».</p>
   <div class="lib-pick">${geo.map((t,i)=>`<label><input type="checkbox" data-g="${i}" ${ex(t.name)?'disabled':'checked'}><span>${t.name}</span>${ex(t.name)?'<small>уже есть</small>':''}</label>`).join('')}</div>
   <label class="lb">Свои темы: каждая с новой строки</label><textarea class="inp" id="stO" rows="4" placeholder="Линейные уравнения&#10;Квадратные уравнения&#10;Функции"></textarea>
   <label class="lb">Класс для своих тем</label><select class="inp" id="stG"><option value="">Любой</option>${LIB_GRADES.map(g=>`<option>${g}</option>`).join('')}</select></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="stGo">Создать папки</button></div>`);
  $('#stGo',m).onclick=()=>{let n=0;
    $$('[data-g]:checked',m).forEach(c=>{const t=geo[+c.dataset.g],f=libNewFolder(t.name);libAll().push(f,{id:uid(),kind:'ref',rt:'geo',rid:t.k,title:t.name,grade:'',topic:'',desc:t.sub,folder:f.id,created:Date.now()});n++});
    $('#stO',m).value.split('\n').map(x=>x.trim().slice(0,80)).filter(Boolean).forEach(t=>{if(!ex(t)){libAll().push(libNewFolder(t,$('#stG',m).value));n++}});
    if(!n){toast('Отметьте темы или напишите свои');return}App.save();m.close();toast(`Создано папок: ${n} ✓`);libPaint()};
}
function libSort(){ // материалы без папки → папка с названием темы
  const L=libItems().filter(x=>!libFolderOf(x)&&x.topic);
  const T=[...new Set(L.map(x=>x.topic.trim()))];
  confirmBox(`Разложить ${L.length} ${plural(L.length,'материал','материала','материалов')} по темам? Темы: ${T.map(esc).join(', ')}.`,()=>{
    L.forEach(x=>{const t=x.topic.trim();let f=libFolders().find(y=>y.title.toLowerCase()===t.toLowerCase());if(!f){f=libNewFolder(t,x.grade);libAll().push(f)}x.folder=f.id});
    App.save();toast('Готово ✓');libPaint()},'Разложить');
}
function editMaterial(x){
  const cf=libFolders().find(f=>f.id===(x?x.folder:App.libFolder));
  const X=x?{...x,files:(x.files||[]).slice()}:{id:uid(),kind:'workbook',title:'',grade:cf&&cf.grade||'9 класс',topic:cf?cf.title:'',desc:'',files:[],url:'',folder:cf?cf.id:'',created:Date.now()};
  const m=modal(`<div class="mh"><h3>${x?'Материал':'Новый материал'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="seg full lib-seg">${Object.entries(LIB_KIND).map(([k,[ic,t]])=>`<button data-kind="${k}" class="${X.kind===k?'on':''}">${ic} ${t}</button>`).join('')}</div>
   <label class="lb">Название</label><input class="inp" id="mtT" value="${esc(X.title)}" placeholder="Рабочая тетрадь «Квадратные уравнения»">
   <div class="grid2"><div><label class="lb">Класс</label><select class="inp" id="mtG"><option value="">Любой</option>${LIB_GRADES.map(g=>`<option ${g===X.grade?'selected':''}>${g}</option>`).join('')}</select></div><div><label class="lb">Тема</label><input class="inp" id="mtTp" value="${esc(X.topic)}" placeholder="Квадратные уравнения"></div></div>
   <label class="lb">Папка</label><select class="inp" id="mtFd"><option value="">Без папки</option>${libFolders().map(f=>`<option value="${f.id}" ${f.id===X.folder?'selected':''}>${esc(f.title)}</option>`).join('')}</select>
   <label class="lb">Описание</label><input class="inp" id="mtD" value="${esc(X.desc)}" placeholder="30 заданий с ответами">
   <div id="mtBody"></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="mtGo">Сохранить</button></div>`);
  let fp=null;
  const paint=()=>{$$('[data-kind]',m).forEach(b=>b.classList.toggle('on',b.dataset.kind===X.kind));
    $('#mtBody',m).innerHTML=X.kind==='link'?`<label class="lb">Ссылка: видео, тренажёр или сайт</label><input class="inp" id="mtU" value="${esc(X.url)}" placeholder="https://…">`
      :`<label class="lb">${X.kind==='trainer'?'Файл тренажёра (HTML) или PDF':X.kind==='file'?'Файлы (PDF или фото)':'Файлы тетради (PDF или фото)'}</label>${filesHTML(X.files,{del:true})}<div id="mtF"></div>`;
    $$('[data-fdel]',m).forEach(i=>i.onclick=e=>{e.stopPropagation();X.files.splice(+i.dataset.fdel,1);paint()});
    if(X.kind!=='link')fp=filePicker(m,'#mtF',{accept:X.kind==='trainer'?'.html,.htm,text/html,application/pdf':'application/pdf,image/*',label:X.kind==='trainer'?'🎯 Загрузить тренажёр (.html)':X.kind==='file'?'📄 Загрузить PDF или фото':'📘 Загрузить тетрадь (PDF)'});};
  $$('[data-kind]',m).forEach(b=>b.onclick=()=>{X.kind=b.dataset.kind;paint()});paint();
  $('#mtGo',m).onclick=async()=>{
    X.title=$('#mtT',m).value.trim();X.grade=$('#mtG',m).value;X.topic=$('#mtTp',m).value.trim();X.desc=$('#mtD',m).value.trim();X.folder=$('#mtFd',m).value;
    if(!X.title){toast('Введите название');return}
    if(X.kind==='link'){X.url=$('#mtU',m).value.trim();if(!/^https?:\/\//.test(X.url)){toast('Ссылка должна начинаться с https://');return}}
    else{const b=$('#mtGo',m);b.disabled=true;const t0=b.textContent;
      try{X.files=X.files.concat(await saveFiles(fp.files,(k,n,f)=>{b.textContent=`Загрузка${n>1?` ${k}/${n}`:''}… ${fmtSize(f.size)}`}))}catch(e){b.disabled=false;b.textContent=t0;return}
      b.disabled=false;b.textContent=t0;if(!X.files.length){toast(fp.files.length?'Файл не загружен — проверьте размер':'Выберите файл');return}}
    App.data.library=App.data.library||[];const i=App.data.library.findIndex(y=>y.id===X.id);if(i>=0)App.data.library[i]=X;else App.data.library.unshift(X);
    App.save();m.close();toast('Материал сохранён ✓');if(App.route==='library')VIEWS.library($('#view'));
  };
}
function openMaterial(x){
  if(x.kind==='ref'){const r=libRef(x);if(!r){toast('Этого материала больше нет на платформе — уберите его из папки',5000);return}
    if(x.rt==='test')play({title:r.title,questions:r.questions,files:r.files,mode:'practice'});
    else if(x.rt==='sheet'){App.sheetEdit=x.rid;App.go('sheets')}
    else if(x.rt==='cards'){App.cardTopic=x.rid;App.cardGrade='';App.cq='';App.go('cards')}
    else{store.set('geo',Object.assign(store.get('geo',{}),{t:x.rid}));App.go('geometry')}
    return}
  if(x.kind==='link'){window.open(x.url,'_blank','noopener');return}
  const f=x.files[0];if(!f)return;
  if(x.files.length===1)openFile(f);else{const m=modal(`<div class="mh"><h3>${esc(x.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${filesHTML(x.files)}</div>`);bindFiles(m)}
}


/* ===================== ДОСКА АВТОРА (графики, лазер, запись с камерой) ===================== */
function openQBoard(b){
  const el=document.createElement('div');el.className='bwrap qb';
  el.innerHTML=`<div class="btop"><button class="btn sm" id="qbBack">← Назад</button><input class="inp" id="qbTitle" value="${esc(b.title)}" style="width:200px;padding:6px 10px;background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">
    <span class="grow"></span><span class="small" style="opacity:.75">Запись: «● Начать запись» внизу · видео сохранится здесь</span><button class="btn sm" id="qbRecs">🎬 Записи <span id="qbN">${(b.recordings||[]).length}</span></button></div>
    <iframe id="qbF" name="qboard:${b.id}" allow="camera *; microphone *; fullscreen *; display-capture *" allowfullscreen style="flex:1;border:0;width:100%;background:#e3eeee"></iframe>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  const fr=$('#qbF',el);
  if(window.QED_BOARD_HTML)fr.srcdoc=window.QED_BOARD_HTML;else fr.src='board.html';
  const onMsg=async e=>{
    if(e.source!==fr.contentWindow||!e.data)return;
    if(e.data.type==='qed-board-thumb'){b.thumb=e.data.png;b.updated=Date.now();App.save()}
    if(e.data.type==='qed-board-video'&&e.data.blob){
      const id=newFileId();await FileStore.put(id,e.data.blob);
      const f={id,name:'Запись урока '+fmtDT(Date.now())+'.webm',type:e.data.mime.split(';')[0],size:e.data.blob.size,dur:e.data.dur,at:Date.now()};
      (b.recordings=b.recordings||[]).unshift(f);App.save();$('#qbN',el).textContent=b.recordings.length;toast('🎬 Запись урока сохранена в доске');
    }
  };
  window.addEventListener('message',onMsg);
  $('#qbTitle',el).oninput=e=>{b.title=e.target.value||'Доска';App.save()};
  $('#qbRecs',el).onclick=()=>boardRecordings(b);
  $('#qbBack',el).onclick=()=>{window.removeEventListener('message',onMsg);el.remove();document.body.style.overflow='';if(App.route==='board')VIEWS.board($('#view'))};
}
function boardRecordings(bd,after){
  const R=bd.recordings||[];
  const m=modal(`<div class="mh"><h3>🎬 Записи · ${esc(bd.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${R.length?R.map((r,i)=>`<div class="row lrow"><b class="grow">${fmtDT(r.at)}</b><span class="small muted">${fmtTime(r.dur||0)} · ${fmtSize(r.size||0)}</span><button class="btn sm" data-pl="${i}">▶</button><button class="btn sm" data-sd="${i}">✉ Ученику</button><button class="btn sm dan" data-rd="${i}">✕</button></div>`).join(''):'<p class="muted">Записей пока нет. Нажмите «● Начать запись» внизу доски.</p>'}</div>`);
  $$('[data-pl]',m).forEach(y=>y.onclick=()=>playVideo(R[+y.dataset.pl],bd.title));
  $$('[data-sd]',m).forEach(y=>y.onclick=()=>{m.close();sendVideoToStudent(R[+y.dataset.sd],'Запись урока: '+bd.title)});
  $$('[data-rd]',m).forEach(y=>y.onclick=()=>{const r=R.splice(+y.dataset.rd,1)[0];FileStore.del(r.id);App.save();m.close();boardRecordings(bd,after);after&&after()});
}
/* ===================== ДОСКА ===================== */
VIEWS.board=v=>{
  const B=App.data.boards;
  v.innerHTML=`<div class="toolbar"><span class="grow"></span><span class="small"><b>${App.isPro()?`Создано ${B.length}`:`Создано ${B.length} из ${LIMITS.boards}`}</b></span><button class="btn pri" id="bNew">＋ Новая доска</button></div>
   ${B.length?`<div class="bthumbs">${B.map(b=>`<div class="card bthumb" data-b="${b.id}"><div class="pv" style="${b.thumb?`background-image:url(${b.thumb});background-size:cover`:b.pages[0]?`background-image:url(${b.pages[0]}),linear-gradient(#f3f1fa 1px,transparent 1px),linear-gradient(90deg,#f3f1fa 1px,transparent 1px);background-size:contain,20px 20px,20px 20px`:''}"></div><div class="row sp"><b>${esc(b.title)}</b><span class="small muted">${b.kind==='qboard'?'графики · запись':b.pages.length+' лист.'}</span></div><div class="row sp"><span class="small muted">${fmtDate(b.updated||b.created)}</span>${b.recordings&&b.recordings.length?`<button class="btn sm" data-recs="${b.id}">🎬 ${b.recordings.length}</button>`:''}<button class="btn sm dan" data-del="${b.id}">🗑</button></div></div>`).join('')}</div>`
   :`<div class="card">${empty('Здесь пока пусто','Создайте первую доску: рисование, фигуры, графики функций, лазерная указка, несколько страниц и запись урока с голосом и камерой в кружке — видео сразу сохраняется здесь и отправляется ученику.')}</div>`}`;
  $('#bNew',v).onclick=()=>{if(!limitOk('boards'))return;const b={id:uid(),kind:'qboard',title:'Доска '+(B.length+1),pages:[],created:Date.now()};B.unshift(b);App.save();openQBoard(b)};
  $$('[data-recs]',v).forEach(x=>x.onclick=()=>boardRecordings(B.find(y=>y.id===x.dataset.recs),()=>VIEWS.board(v)));
  $$('[data-b]',v).forEach(c=>c.onclick=e=>{if(e.target.closest('[data-del],[data-recs]'))return;const bb=B.find(b=>b.id===c.dataset.b);bb.kind==='qboard'?openQBoard(bb):openBoard(bb)});
  $$('[data-del]',v).forEach(x=>x.onclick=()=>confirmBox('Удалить доску? Её можно будет вернуть из корзины.',()=>{toTrash('boards',B.find(b=>b.id===x.dataset.del));VIEWS.board(v)}));
};
function openBoard(b){
  const W=1600,H=1000;
  let page=0,tool='pen',color='#14232b',size=4,undo=[],drawing=false,start=null,snap=null,pts=null;
  const el=document.createElement('div');el.className='bwrap';
  const COLORS=['#14232b','#0f766e','#dc2626','#16a34a','#2563eb','#f59e0b','#ec4899','#ffffff'];
  el.innerHTML=`<div class="btop">
    <button class="btn sm" id="bkBack">← Назад</button><input class="inp" id="bkTitle" value="${esc(b.title)}" style="width:170px;padding:6px 10px;background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.2)">
    <span style="width:8px"></span>
    ${[['pen','✏️ Ручка'],['hl','🖍 Маркер'],['line','／ Линия'],['rect','▭'],['ell','◯'],['arrow','→'],['text','T'],['eraser','🧽 Ластик']].map(([k,t])=>`<button class="btn sm ${k===tool?'on':''}" data-tool="${k}">${t}</button>`).join('')}
    <span style="width:6px"></span>${COLORS.map(c=>`<span class="cdot ${c===color?'on':''}" data-c="${c}" style="background:${c};${c==='#ffffff'?'box-shadow:inset 0 0 0 1px #999':''}"></span>`).join('')}
    <select id="bkSz" class="inp" style="width:auto;padding:5px 8px;background:#2d1f52;color:#fff;border-color:rgba(255,255,255,.2)"><option value="2">тонко</option><option value="4" selected>средне</option><option value="8">толсто</option><option value="16">очень</option></select>
    <span class="grow"></span>
    <button class="btn sm rec" id="bkRec" title="Записать урок: доска + голос + камера в кружке">⏺ Запись</button><span id="bkRecT" class="small"></span><button class="btn sm" id="bkUndo">↶</button><button class="btn sm" id="bkGrid">▦ Сетка</button><button class="btn sm" id="bkClr">Очистить</button><button class="btn sm" id="bkPng">⬇ PNG</button>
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
  const BR=boardRecorder(can,()=>b.bg,el,f=>{(b.recordings=b.recordings||[]).unshift(f);App.save();$('#bkRec',el).classList.remove('on');$('#bkRec',el).textContent='⏺ Запись';$('#bkRecT',el).textContent='';
    const m=modal(`<div class="mh"><h3>🎬 Урок записан</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p>Запись сохранена в доске «${esc(b.title)}» · ${fmtTime(f.dur)}.</p></div><div class="mf"><button class="btn" id="rvPlay">▶ Смотреть</button><button class="btn" id="rvSend">✉ Отправить ученику</button><button class="btn pri" data-close>Готово</button></div>`);
    $('#rvPlay',m).onclick=()=>{m.close();playVideo(f,b.title)};$('#rvSend',m).onclick=()=>{m.close();sendVideoToStudent(f,'Запись урока: '+b.title)}});
  let recTick=null;
  $('#bkRec',el).onclick=async()=>{
    if(BR.on){BR.stop();clearInterval(recTick);return}
    const camOn=confirm('Добавить камеру в кружке в углу записи?\n\nОК — с камерой, Отмена — только доска и голос');
    if(await BR.start(camOn)){$('#bkRec',el).classList.add('on');$('#bkRec',el).textContent='■ Стоп';recTick=setInterval(()=>{$('#bkRecT',el).textContent='● '+fmtTime(BR.secs)},1000)}
  };
  $('#bkBack',el).onclick=()=>{if(BR.on){BR.stop();clearInterval(recTick);toast('Запись остановлена и сохранена')}flush();window.removeEventListener('resize',fit);el.parentNode.removeChild(el);document.body.style.overflow='';if(App.route==='board')VIEWS.board($('#view'))};
  load();
}

/* ===================== СООБЩЕНИЯ ===================== */
const NEWS=[
  {id:'n1',at:Date.UTC(2026,10,1,6),title:'Добро пожаловать в QED Math Space! 🦒',text:'Привет! Я жираф Кьюди — талисман школы QED Math Space. Здесь вы собираете варианты, задаёте домашние задания с PDF и тестами, ведёте расписание и посещаемость, а родители видят всё это у себя.'},
  {id:'n2',at:Date.UTC(2026,10,8,6),title:'MathFort 9 внутри платформы',text:'Банк заданий MathFort 9 (Алгебра, 9 класс): тренировочные варианты, экзамен 2024–2025 и сборник из 28 вариантов с решениями.'},
  {id:'n3',at:Date.UTC(2026,10,15,6),title:'Кабинет родителя',text:'Укажите телефон родителя в карточке ученика и отправьте приглашение. Родитель входит по номеру телефона и видит пропуски, домашние задания, оценки и день оплаты.'},
  {id:'n4',at:Date.UTC(2026,10,22,6),title:'Установите платформу как приложение',text:'На телефоне: меню браузера → «На экран Домой». На компьютере — значок установки в адресной строке.'},
];
function msgDialogs(){
  const u=App.user;if(!u)return [];
  const D=[];
  if(u.role==='teacher'){
    App.data.students.forEach(s=>{
      D.push({key:s.id,name:stuName(s),arr:App.data.messages[s.id]||[],mine:m=>m.from==='me',send:(t,x)=>{(App.data.messages[s.id]=App.data.messages[s.id]||[]).push({from:'me',text:t,at:Date.now(),...(x||{})});App.save()},phone:s.phone});
      if(s.parentPhone)D.push({key:'par:'+s.id,name:'👪 '+(s.parentName||'Родитель')+' · '+(s.first||''),arr:App.data.messages['par:'+s.id]||[],mine:m=>m.from==='me',send:(t,x)=>{(App.data.messages['par:'+s.id]=App.data.messages['par:'+s.id]||[]).push({from:'me',text:t,at:Date.now(),...(x||{})});App.save()},phone:s.parentPhone});
    });
  }else if(u.role==='student'){
    linkedTeachers().forEach(({t,d,s})=>D.push({key:'t:'+t.id,name:App.name(t)+' · учитель',arr:(d.messages||{})[s.id]||[],mine:m=>m.from!=='me',send:(x,y)=>{const dd=store.get('data:'+t.id,null);dd.messages=dd.messages||{};(dd.messages[s.id]=dd.messages[s.id]||[]).push({from:'student',text:x,at:Date.now(),...(y||{})});store.set('data:'+t.id,dd)}}));
  }else if(u.role==='parent'){
    linkedChildren().forEach(({t,d,s})=>{const k='par:'+s.id;D.push({key:'c:'+t.id+':'+s.id,name:App.name(t)+' · учитель '+(s.first||''),arr:(d.messages||{})[k]||[],mine:m=>m.from==='parent',send:(x,y)=>{const dd=store.get('data:'+t.id,null);dd.messages=dd.messages||{};(dd.messages[k]=dd.messages[k]||[]).push({from:'parent',text:x,at:Date.now(),...(y||{})});store.set('data:'+t.id,dd)}})});
  }
  D.forEach(d=>{const r=App.data.read[d.key]||0;d.last=d.arr[d.arr.length-1];d.unread=d.arr.filter(m=>!d.mine(m)&&m.at>r).length});
  return D;
}
VIEWS.messages=v=>{
  const role=App.user.role;
  const dialogs=[{key:'news',name:SCHOOL+' · новости',ch:true,last:NEWS[NEWS.length-1],unread:NEWS.filter(n=>!(App.data.read.news||[]).includes(n.id)).length},...msgDialogs()];
  const cur=App.chat&&dialogs.find(d=>d.key===App.chat)?App.chat:null;
  const D=dialogs.find(d=>d.key===cur);
  let chat='';
  if(!D)chat=`<div style="margin:auto;text-align:center" class="muted"><div style="font-size:2rem">💬</div>Выберите диалог слева</div>`;
  else if(D.ch){
    App.data.read.news=NEWS.map(n=>n.id);App.save();
    chat=`<div class="chat-h">📢 ${esc(D.name)}</div><div class="chat-b">${NEWS.map(n=>`<div class="mg news"><b>${esc(n.title)}</b><br>${esc(n.text)}<small>${fmtDate(n.at)}</small></div>`).join('')}</div>`;
  }else{
    App.data.read[D.key]=Date.now();App.save();
    chat=`<div class="chat-h row"><button class="iconbtn" id="cBack" style="display:none">←</button>${esc(D.name)}</div>
     <div class="chat-b" id="cBody">${D.arr.length?D.arr.map(m=>`<div class="mg ${D.mine(m)?'me':'th'} ${m.video?'hasv':''}">${m.video?(m.video.circle?circlesHTML([m.video]):`<button class="btn sm" data-vid='${esc(JSON.stringify(m.video))}'>🎬 Смотреть видео · ${fmtTime(m.video.dur||0)}</button>`):''}${linkMsg(m.text)}<small>${fmtDT(m.at)}</small></div>`).join(''):'<div class="muted small" style="margin:auto;text-align:center">Сообщений пока нет. Напишите первым!</div>'}</div>
     <div class="chat-f"><button class="iconbtn" id="cRec" title="Записать видеокружок">🎥</button><input class="inp" id="cIn" placeholder="Сообщение…"><button class="btn pri" id="cSend">➤</button></div>
     ${role==='teacher'&&D.phone?`<div class="small muted" style="padding:0 14px 10px">Нет кабинета на платформе? <a style="cursor:pointer" id="cWa">Отправить в WhatsApp</a></div>`:''}`;
  }
  const emptyTxt={teacher:'Диалоги появятся, когда у вас будут ученики (и их родители).',student:'Диалог с учителем появится, когда учитель добавит вас с вашим email.',parent:'Диалог с учителем появится, когда учитель укажет ваш номер телефона в карточке ребёнка.'}[role];
  v.innerHTML=`<div class="card glass msgs ${D?'inchat':''}"><div class="dlist">${dialogs.map(d=>`<div class="dl ${d.key===cur?'on':''}" data-k="${d.key}"><div class="av ${d.ch?'ch':''}">${d.ch?'📢':esc([...d.name.replace('👪 ','')][0])}</div><div class="tx"><b>${esc(d.name)}</b><span>${d.last?esc(d.last.title||d.last.text||(d.last.video?'🎥 Видео':'')):'Нет сообщений'}</span></div>${d.unread?`<span class="ur">${d.unread}</span>`:''}</div>`).join('')}
   ${dialogs.length===1?`<div class="small muted" style="padding:14px">${emptyTxt}</div>`:''}</div>
   <div class="chat">${chat}</div></div>`;
  $$('.dl',v).forEach(d=>d.onclick=()=>{App.chat=d.dataset.k;VIEWS.messages(v);renderSidebar()});
  const b=$('#cBody',v);if(b){b.scrollTop=b.scrollHeight;bindCircles(b);$$('[data-vid]',b).forEach(x=>x.onclick=()=>playVideo(JSON.parse(x.dataset.vid)))}
  const cr=$('#cRec',v);if(cr)cr.onclick=async()=>{const f=await recordCircle('Видеокружок');if(!f)return;D.send('',{video:f});VIEWS.messages(v)};
  if(window.innerWidth<=860){const bk=$('#cBack',v);if(bk){bk.style.display='';bk.onclick=()=>{App.chat=null;VIEWS.messages(v)}}}
  const send=()=>{const t=$('#cIn',v).value.trim();if(!t)return;D.send(t);VIEWS.messages(v);$('#cIn',v).focus()};
  const s=$('#cSend',v);if(s){s.onclick=send;$('#cIn',v).onkeydown=e=>{if(e.key==='Enter')send()}}
  const wa=$('#cWa',v);if(wa)wa.onclick=()=>window.open(`https://wa.me/${normPhone(D.phone)}?text=${encodeURIComponent($('#cIn',v).value.trim())}`,'_blank');
  renderSidebar();
};

/* ===================== КАЛЕНДАРЬ ===================== */
const H0=7,H1=22,CH=52;
function weekStart(off=0){const d=new Date();d.setHours(0,0,0,0);const wd=(d.getDay()+6)%7;d.setDate(d.getDate()-wd+off*7);return d}
function tzLabel(){const o=-new Date().getTimezoneOffset()/60;return 'UTC'+(o>=0?'+':'')+o}
function zoomOf(e,s,t){return e.zoom||(s&&s.zoom)||(t&&t.zoom)||''}
function allEvents(){
  const u=App.user;if(!u)return [];
  if(u.role==='teacher')return App.data.events;
  const links=u.role==='student'?linkedTeachers():linkedChildren();
  const out=[];
  links.forEach(({t,d,s})=>(d.events||[]).filter(e=>e.studentId===s.id).forEach(e=>out.push({...e,title:(u.role==='parent'?(s.first||'')+' · ':'')+(e.topic||'Занятие'),ro:true,tid:t.id,sid:s.id,_s:s,_t:t,_d:d})));
  return out;
}
function pendingRequests(){return (App.data.requests||[]).filter(r=>r.status==='pending')}
VIEWS.calendar=v=>{
  const off=App.calW||0,ws=weekStart(off),we=new Date(ws);we.setDate(we.getDate()+7);
  const days=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return d});
  const today=new Date();today.setHours(0,0,0,0);
  const evs=allEvents().filter(e=>e.start>=ws.getTime()&&e.start<we.getTime());
  const teacher=App.isTeacher();
  const pr=teacher?pendingRequests().length:0;
  const title=`${days[0].getDate()}${days[0].getMonth()!==days[6].getMonth()?' '+MONTHS[days[0].getMonth()]:''} – ${days[6].getDate()} ${MONTHS[days[6].getMonth()]} ${days[6].getFullYear()}`;
  v.innerHTML=`<div class="card glass"><div class="calhead"><div class="seg"><button id="cPrev">‹</button><button id="cToday">Сегодня</button><button id="cNext">›</button></div><b class="caltitle">${title}</b><span class="small muted">🌐 ${tzLabel()}</span><span class="grow"></span>
    ${teacher?`<button class="btn sm ${pr?'warn':''}" id="cReq">⇄ Переносы${pr?` <span class="cnt">${pr}</span>`:''}</button><button class="btn sm" id="cSlots">🔗 Слоты</button><button class="btn sm" id="cIcs">📅 Экспорт</button><button class="btn sm" id="cEv">＋ Событие</button><button class="btn sm pri" id="cLs">＋ Занятие</button>`:`<button class="btn sm" id="cIcs">📅 Экспорт</button>`}</div>
   ${!teacher?'<p class="small muted" style="margin:-4px 0 10px">Нажмите на занятие, чтобы войти в Zoom или попросить перенести его.</p>':''}
   <div style="overflow-x:auto"><div class="cal" style="min-width:640px"><div></div>${days.map((d,i)=>`<div class="dh ${d.getTime()===today.getTime()?'today':''}">${WD[i]}<b>${d.getDate()}</b></div>`).join('')}
    <div>${[...Array(H1-H0)].map((_,h)=>`<div class="hl">${H0+h}:00</div>`).join('')}</div>
    ${days.map((d,i)=>`<div style="position:relative" data-day="${i}">${[...Array(H1-H0)].map((_,h)=>`<div class="cell ${d.getTime()===today.getTime()?'todaycol':''}" data-d="${i}" data-h="${H0+h}"></div>`).join('')}
      ${evs.filter(e=>sameDay(e.start,d)).map(e=>{const s=new Date(e.start);const top=(s.getHours()+s.getMinutes()/60-H0)*CH;const st=e.studentId&&teacher?getStu(e.studentId):null;
        return `<div class="ev ${e.type} ${e.att?'att-'+e.att:''} ${e.type==='lesson'&&e.start<Date.now()&&!e.att&&teacher?'unmarked':''}" data-ev="${e.id}" style="top:${Math.max(0,top)}px;height:${Math.max(22,e.dur/60*CH-3)}px">${pad(s.getHours())}:${pad(s.getMinutes())} ${e.type==='slot'?'Свободно':esc(st?stuName(st):e.title||'Событие')}${e.att==='absent'?' · пропуск':e.att==='cancelled'?' · отменено':''}${e.topic&&teacher?`<div style="opacity:.85;font-weight:600">${esc(e.topic)}</div>`:''}</div>`}).join('')}
      ${d.getTime()===today.getTime()&&new Date().getHours()>=H0&&new Date().getHours()<H1?`<div class="nowline" style="top:${(new Date().getHours()+new Date().getMinutes()/60-H0)*CH}px"></div>`:''}</div>`).join('')}
   </div></div></div>`;
  $('#cPrev',v).onclick=()=>{App.calW=off-1;VIEWS.calendar(v)};
  $('#cNext',v).onclick=()=>{App.calW=off+1;VIEWS.calendar(v)};
  $('#cToday',v).onclick=()=>{App.calW=0;VIEWS.calendar(v)};
  $('#cIcs',v).onclick=exportICS;
  if(teacher){
    $('#cEv',v).onclick=()=>editEvent(null,{type:'event'});
    $('#cLs',v).onclick=()=>editEvent(null,{type:'lesson'});
    $('#cSlots',v).onclick=shareSlots;
    $('#cReq',v).onclick=openRequests;
    $$('.cell',v).forEach(c=>c.onclick=()=>{const d=days[+c.dataset.d];const s=new Date(d);s.setHours(+c.dataset.h,0,0,0);quickAdd(s.getTime())});
  }
  $$('[data-ev]',v).forEach(e=>e.onclick=ev=>{ev.stopPropagation();const x=allEvents().find(y=>y.id===e.dataset.ev);if(!x)return;if(x.ro)eventInfo(x);else if(x.type==='trial')openLead(x.leadId);else editEvent(x)});
  if(teacher)showTip('cal','Кликните по свободной клетке, чтобы добавить занятие (можно сразу на недели вперёд). После урока отметьте «Был / Пропуск» — родитель увидит. Запросы на перенос от учеников и родителей появятся в «⇄ Переносы».');
};
function quickAdd(ts){
  const m=modal(`<div class="mh"><h3>${fmtDT(ts)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div class="grid3">
    <button class="card pick" data-t="lesson"><div style="font-size:1.6rem">📘</div><b>Занятие</b><div class="small muted">с учеником</div></button>
    <button class="card pick" data-t="event"><div style="font-size:1.6rem">☕</div><b>Личное дело</b><div class="small muted">спорт, встреча, отдых</div></button>
    <button class="card pick" data-t="slot"><div style="font-size:1.6rem">🟢</div><b>Свободный слот</b><div class="small muted">для записи</div></button></div></div>`);
  $$('[data-t]',m).forEach(b=>b.onclick=()=>{m.close();editEvent(null,{type:b.dataset.t,start:ts})});
}
function editEvent(e,preset={}){
  const isNew=!e;
  const E=e?{...e}:{id:uid(),type:preset.type||'lesson',title:'',studentId:preset.studentId||'',start:preset.start||(()=>{const d=new Date();d.setMinutes(0,0,0);d.setHours(d.getHours()+1);return d.getTime()})(),dur:60,topic:'',note:'',zoom:''};
  const d=new Date(E.start);const dv=dayKey(d),tv=`${pad(d.getHours())}:${pad(d.getMinutes())}`;
  const TT={lesson:'Занятие',event:'Личное дело',slot:'Свободный слот'};
  const st=E.studentId?getStu(E.studentId):null;
  const zl=zoomOf(E,st,App.user);
  const reqs=(App.data.requests||[]).filter(r=>r.eventId===E.id&&r.status==='pending');
  const m=modal(`<div class="mh"><h3>${isNew?'Новое: ':''}${TT[E.type]}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
    ${reqs.length?`<div class="fb am" style="margin:0 0 10px">⇄ Есть запрос на перенос: ${esc(reqs[0].fromName)} просит ${fmtDT(reqs[0].newStart)}. <a style="cursor:pointer" id="evReq">Открыть</a></div>`:''}
    ${!isNew&&E.type==='lesson'&&E.start<Date.now()+3600e3?`<label class="lb">Посещаемость</label>${attButtons(E)}`:''}
    ${E.type==='lesson'?`<label class="lb">Ученик</label><select class="inp" id="evS"><option value="">— выберите —</option>${App.data.students.map(s=>`<option value="${s.id}" ${E.studentId===s.id?'selected':''}>${esc(stuName(s))}</option>`).join('')}</select><label class="lb">Тема занятия</label><input class="inp" id="evTopic" value="${esc(E.topic||'')}" placeholder="Квадратные неравенства">
      <label class="lb">Ссылка Zoom</label><input class="inp" id="evZoom" value="${esc(E.zoom||'')}" placeholder="${esc(zl||'по умолчанию — из карточки ученика или настроек')}">`
     :E.type==='event'?`<label class="lb">Название</label><input class="inp" id="evTitle" value="${esc(E.title||'')}" placeholder="Спортзал, встреча…">`:''}
    <div class="grid3"><div><label class="lb">Дата</label><input class="inp" type="date" id="evD" value="${dv}"></div><div><label class="lb">Время</label><input class="inp" type="time" id="evT" value="${tv}" step="900"></div><div><label class="lb">Длительность</label><select class="inp" id="evDur">${[30,45,60,75,90,120].map(x=>`<option ${E.dur===x?'selected':''} value="${x}">${x} мин</option>`).join('')}</select></div></div>
    ${isNew&&E.type!=='event'?`<label class="lb">Повторять</label><select class="inp" id="evRep"><option value="0">Не повторять</option><option value="4">Каждую неделю — 4 недели</option><option value="8">Каждую неделю — 8 недель</option><option value="16">Каждую неделю — 16 недель</option><option value="36">Каждую неделю — до конца учебного года</option></select>`:''}
    <label class="lb">Заметка</label><input class="inp" id="evNote" value="${esc(E.note||'')}"></div>
    <div class="mf">${!isNew?`<button class="btn dan" id="evDel">Удалить</button>${E.repeatId?'<button class="btn dan" id="evDelS">Остановить серию</button>':''}<span class="grow"></span>`:''}${E.type==='lesson'&&!isNew&&E.studentId?`<button class="btn pri" data-olesson="${E.studentId}">🎥 Онлайн-урок</button>`:''}${zl&&E.type==='lesson'&&!isNew?`<a class="btn" href="${esc(zl)}" target="_blank" rel="noopener">Zoom</a>`:''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="evSave">Сохранить</button></div>`);
  bindAtt(m,()=>{m.close();if(App.route==='calendar')VIEWS.calendar($('#view'))});
  const rq=$('#evReq',m);if(rq)rq.onclick=()=>{m.close();openRequests()};
  $('#evSave',m).onclick=()=>{
    const [Y,M,D]=$('#evD',m).value.split('-').map(Number),[h,mi]=$('#evT',m).value.split(':').map(Number);
    E.start=new Date(Y,M-1,D,h,mi).getTime();E.dur=+$('#evDur',m).value;E.note=$('#evNote',m).value.trim();
    if(E.type==='lesson'){E.studentId=$('#evS',m).value;E.topic=$('#evTopic',m).value.trim();E.zoom=$('#evZoom',m).value.trim();if(!E.studentId){toast('Выберите ученика');return}E.title='Занятие'}
    if(E.type==='event')E.title=$('#evTitle',m).value.trim()||'Личное дело';
    if(E.type==='slot')E.title='Свободный слот';
    const rep=isNew&&$('#evRep',m)?+$('#evRep',m).value:0;
    if(isNew){if(rep){E.repeatId=uid();for(let k=0;k<rep;k++){const c={...E,id:uid()};const dd=new Date(E.start);dd.setDate(dd.getDate()+7*k);c.start=dd.getTime();App.data.events.push(c)}}else App.data.events.push(E)}
    else{const i=App.data.events.findIndex(x=>x.id===E.id);E.att=App.data.events[i].att;App.data.events[i]=E}
    App.save();m.close();toast(rep?`Создано ${rep} занятий вперёд`:'Сохранено');if(App.route==='calendar')VIEWS.calendar($('#view'));
  };
  const dl=$('#evDel',m);if(dl)dl.onclick=()=>{App.data.events=App.data.events.filter(x=>x.id!==E.id);App.save();m.close();VIEWS.calendar($('#view'))};
  const ds=$('#evDelS',m);if(ds)ds.onclick=()=>{App.data.events=App.data.events.filter(x=>!(x.repeatId===E.repeatId&&x.start>=E.start));App.save();m.close();toast('Серия остановлена');VIEWS.calendar($('#view'))};
}
// для ученика и родителя: информация о занятии + запрос переноса
function eventInfo(e){
  const zl=zoomOf(e,e._s,e._t);
  const req=(e._d.requests||[]).filter(r=>r.eventId===e.id).sort((a,b)=>b.at-a.at)[0];
  const future=e.start>Date.now();
  const m=modal(`<div class="mh"><h3>${esc(e.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="kpis"><div class="kpi"><b>${pad(new Date(e.start).getHours())}:${pad(new Date(e.start).getMinutes())}</b><span>${WD[(new Date(e.start).getDay()+6)%7]}, ${new Date(e.start).getDate()} ${MONTHS[new Date(e.start).getMonth()]}</span></div><div class="kpi"><b>${e.dur} мин</b><span>длительность</span></div><div class="kpi"><b>${App.name(e._t)}</b><span>учитель</span></div></div>
   ${!future&&e.att?`<p>Посещаемость: ${attPill(e)}</p>`:''}
   ${req?`<div class="fb ${req.status==='approved'?'ok':req.status==='declined'?'no':'am'}" style="margin:0 0 10px">⇄ Запрос на перенос на ${fmtDT(req.newStart)}: ${req.status==='pending'?'ждёт ответа учителя':req.status==='approved'?'учитель согласовал ✓':'учитель отклонил'}${req.answer?` · «${esc(req.answer)}»`:''}</div>`:''}
   ${future?`<p class="small muted">Не получается прийти? Попросите перенос заранее — учитель увидит запрос и ответит.</p>`:''}</div>
   <div class="mf">${future&&(!req||req.status!=='pending')?'<button class="btn" id="eiReq">⇄ Попросить перенос</button>':''}${zl&&future?`<a class="btn pri" href="${esc(zl)}" target="_blank" rel="noopener">🎥 Войти в Zoom</a>`:''}<button class="btn" data-close>Закрыть</button></div>`);
  const r=$('#eiReq',m);if(r)r.onclick=()=>{m.close();requestReschedule(e)};
}
function requestReschedule(e){
  const d=new Date(e.start);d.setDate(d.getDate()+1);
  const m=modal(`<div class="mh"><h3>⇄ Перенести занятие</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted">Сейчас: ${fmtDT(e.start)}. Предложите удобное время — учитель подтвердит или предложит другое.</p>
   <div class="grid2"><div><label class="lb">Новая дата</label><input class="inp" type="date" id="rqD" value="${dayKey(d)}" min="${dayKey(Date.now())}"></div><div><label class="lb">Время</label><input class="inp" type="time" id="rqT" value="${pad(d.getHours())}:${pad(d.getMinutes())}" step="900"></div></div>
   <label class="lb">Причина</label><input class="inp" id="rqWhy" placeholder="Например: школьная олимпиада"></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="rqGo">Отправить запрос</button></div>`);
  $('#rqGo',m).onclick=()=>{
    const [Y,M,D]=$('#rqD',m).value.split('-').map(Number),[h,mi]=$('#rqT',m).value.split(':').map(Number);
    const ns=new Date(Y,M-1,D,h,mi).getTime();if(!(ns>Date.now())){toast('Выберите время в будущем');return}
    const dd=store.get('data:'+e.tid,null);if(!dd){toast('Учитель не найден');return}
    (dd.requests=dd.requests||[]).push({id:uid(),eventId:e.id,studentId:e.sid,fromRole:App.user.role,fromName:App.name()+(App.user.role==='parent'?' (родитель)':''),oldStart:e.start,newStart:ns,reason:$('#rqWhy',m).value.trim(),status:'pending',at:Date.now()});
    store.set('data:'+e.tid,dd);m.close();toast('Запрос отправлен учителю ✓');route();
  };
}
function openRequests(){
  const R=(App.data.requests||[]).slice().sort((a,b)=>(a.status==='pending'?0:1)-(b.status==='pending'?0:1)||b.at-a.at).slice(0,30);
  const m=modal(`<div class="mh"><h3>⇄ Запросы на перенос</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   ${R.length?R.map(r=>{const s=getStu(r.studentId);return `<div class="card" style="padding:12px;margin-bottom:8px"><div class="row sp"><b>${esc(stuName(s))}</b><span class="pill ${r.status==='pending'?'am':r.status==='approved'?'ok':'no'}">${r.status==='pending'?'ждёт ответа':r.status==='approved'?'перенесено':'отклонено'}</span></div>
     <div class="small" style="margin:6px 0">${fmtDT(r.oldStart)} → <b>${fmtDT(r.newStart)}</b> · от ${esc(r.fromName)}${r.reason?`<br>Причина: ${esc(r.reason)}`:''}</div>
     ${r.status==='pending'?`<div class="row"><input class="inp grow" data-ans="${r.id}" placeholder="Ответ (необязательно)"><button class="btn sm dan" data-no="${r.id}">Отклонить</button><button class="btn sm pri" data-yes="${r.id}">Перенести</button></div>`:r.answer?`<div class="small muted">Ваш ответ: ${esc(r.answer)}</div>`:''}</div>`}).join(''):'<p class="muted">Запросов пока нет. Ученики и родители могут попросить перенос в своём расписании.</p>'}</div>`);
  const decide=(id,ok)=>{const r=App.data.requests.find(x=>x.id===id);r.status=ok?'approved':'declined';r.answer=($(`[data-ans="${id}"]`,m)||{}).value||'';r.decided=Date.now();
    if(ok){const e=App.data.events.find(x=>x.id===r.eventId);if(e){e.start=r.newStart;e.att=null}else toast('Занятие было удалено — создайте новое вручную')}
    App.save();m.close();openRequests();if(App.route==='calendar')VIEWS.calendar($('#view'));renderSidebar()};
  $$('[data-yes]',m).forEach(b=>b.onclick=()=>decide(b.dataset.yes,true));
  $$('[data-no]',m).forEach(b=>b.onclick=()=>decide(b.dataset.no,false));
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
  const f=t=>new Date(t).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//QED Math Space//RU'];
  ev.forEach(e=>{const st=e.studentId&&App.isTeacher()?getStu(e.studentId):null;const zl=zoomOf(e,st||e._s,App.isTeacher()?App.user:e._t);lines.push('BEGIN:VEVENT','UID:'+e.id+'@qed','DTSTAMP:'+f(Date.now()),'DTSTART:'+f(e.start),'DTEND:'+f(e.start+e.dur*6e4),'SUMMARY:'+(st?'Занятие: '+stuName(st):e.title||'Событие').replace(/[,;]/g,' ')+(e.topic&&st?' — '+e.topic.replace(/[,;]/g,' '):''),...(zl?['URL:'+zl,'DESCRIPTION:Zoom '+zl]:[]),'BEGIN:VALARM','TRIGGER:-PT30M','ACTION:DISPLAY','DESCRIPTION:Напоминание','END:VALARM','END:VEVENT')});
  lines.push('END:VCALENDAR');download('qed-calendar.ics',lines.join('\r\n'),'text/calendar');toast('Файл календаря скачан — откройте его, чтобы добавить в Google/Apple Календарь');
}

/* ===================== УВЕДОМЛЕНИЯ ===================== */
/* строятся автоматически из данных: дни оплаты, пропуски, ДЗ, занятия, переносы.
   Сейчас показываются в приложении и в браузере; после подключения сервера те же уведомления пойдут в Telegram-бот. */
function buildNotifs(){
  const u=App.user;if(!u)return [];
  const N=[],now=Date.now(),today=new Date();today.setHours(0,0,0,0);
  const tomorrow=new Date(today);tomorrow.setDate(tomorrow.getDate()+1);
  const add=(id,at,icon,title,text,go,urgent)=>N.push({id,at,icon,title,text,go,urgent});
  const lessonsToday=(evs,label)=>evs.filter(e=>e.type==='lesson'&&e.start>now-36e5&&(sameDay(e.start,now)||sameDay(e.start,tomorrow))).forEach(e=>add('ls:'+e.id+':'+e.start,Math.min(e.start-6*36e5,now),'🎥',(sameDay(e.start,now)?'Сегодня':'Завтра')+` занятие в ${pad(new Date(e.start).getHours())}:${pad(new Date(e.start).getMinutes())}`,label(e),'calendar',e.start-now<36e5));
  const payN=(s,who,tag)=>{const p=nextPayDate(s);if(!p)return;const st=stuStats(s,tag.d);const amt=s.payMode==='month'?(+s.price||0):Math.max(0,-st.balance);
    const k=dayKey(p);if(sameDay(p,now)||sameDay(p,tomorrow))add('pay:'+s.id+':'+k,sameDay(p,now)?today.getTime()+9*36e5:today.getTime()+8*36e5,'💳',(sameDay(p,now)?'Сегодня':'Завтра')+' день оплаты'+(who?' · '+who:''),amt?`Сумма: ${amt.toLocaleString('ru')} ₸${st.balance<0&&s.payMode==='month'?` (долг ${(-st.balance).toLocaleString('ru')} ₸)`:''}`:'Оплата за занятия',tag.go,sameDay(p,now))};
  const reqN=(rs,sid)=>rs.filter(r=>r.studentId===sid&&r.status!=='pending'&&r.decided).forEach(r=>add('rq:'+r.id,r.decided,'⇄',r.status==='approved'?'Перенос согласован ✓':'Перенос отклонён',`${fmtDT(r.oldStart)} → ${fmtDT(r.newStart)}${r.answer?' · '+r.answer:''}`,'calendar'));
  if(u.role==='teacher'){
    const d=App.data;
    d.homework.filter(h=>h.status==='submitted').forEach(h=>add('hs:'+h.id+':'+(h.submitted||0),h.submitted||h.created,'📥',`${stuName(getStu(h.studentId))} сдал(а) ДЗ`,hwTitle(h)+' — ждёт проверки','homework'));
    (d.leads||[]).filter(l=>l.status==='new').forEach(l=>add('ld:'+l.id,l.at,'✨',`Новая заявка: ${l.name}`,`${l.service}${l.start?' · '+fmtDT(l.start):''} · ${fmtPhone(l.phone)}`,'today',true));
    pendingRequests().forEach(r=>add('rqp:'+r.id,r.at,'⇄',`Запрос на перенос: ${stuName(getStu(r.studentId))}`,`${fmtDT(r.oldStart)} → ${fmtDT(r.newStart)}${r.reason?' · '+r.reason:''}`,'calendar',true));
    d.students.forEach(s=>payN(s,stuName(s),{d,go:'students'}));
    d.students.forEach(s=>{const k=packInfo(s,d);if(k&&k.due&&!k.asked&&!k.skipped)add('pk:'+s.id+':'+k.P,now-60e3,'📦',`${stuName(s)}: проведено ${k.cur} из ${k.N}`,`Пакет закончился. Напомнить родителю об оплате ${(+k.price).toLocaleString('ru')} ₸?`,'today',true)});
    lessonsToday(d.events,e=>stuName(getStu(e.studentId))+(e.topic?' · '+e.topic:''));
    d.events.filter(e=>e.type==='lesson'&&!e.att&&e.start+e.dur*6e4<now&&e.start>now-7*864e5).forEach(e=>add('am:'+e.id,e.start+e.dur*6e4,'✅','Отметьте посещаемость',`${stuName(getStu(e.studentId))} · ${fmtDT(e.start)}`,'calendar'));
    Object.entries(d.messages||{}).forEach(([k,arr])=>{const r=d.read[k]||0;const nw=arr.filter(m=>m.from!=='me'&&m.at>r);if(nw.length){const sid=k.replace('par:','');add('msg:'+k+':'+nw[nw.length-1].at,nw[nw.length-1].at,'💬',`Новое сообщение${k.startsWith('par:')?' от родителя':''}: ${stuName(getStu(sid))}`,nw[nw.length-1].text,'messages')}});
  }else{
    const links=u.role==='student'?linkedTeachers():linkedChildren();
    links.forEach(({t,d,s})=>{
      const nm=u.role==='parent'?(s.first||'Ребёнок'):'';
      const hw=(d.homework||[]).filter(h=>h.studentId===s.id);
      hw.forEach(h=>{
        add('ha:'+h.id,h.created,'📝',(u.role==='parent'?nm+': новое домашнее задание':'Новое домашнее задание'),hwTitle(h)+(h.deadline?` · до ${fmtDate(h.deadline)}`:''),u.role==='parent'?'family':'mytasks');
        if(h.status==='assigned'&&h.deadline){if(h.deadline<now)add('hl:'+h.id,h.deadline,'⚠️',(u.role==='parent'?nm+' не сдал(а)':'Не сдано')+' ДЗ в срок',hwTitle(h),u.role==='parent'?'family':'mytasks',u.role==='parent');else if(sameDay(h.deadline,now)||sameDay(h.deadline,tomorrow))add('hd:'+h.id,today.getTime()+7*36e5,'⏳',`Срок сдачи ${sameDay(h.deadline,now)?'сегодня':'завтра'}`,(nm?nm+': ':'')+hwTitle(h),u.role==='parent'?'family':'mytasks')}
        if(h.status==='checked')add('hc:'+h.id+':'+(h.checked||0),h.checked||now,'⭐',(nm?`${nm}: оценка ${h.grade}`:`Оценка ${h.grade}`),hwTitle(h)+(h.comment?' · '+h.comment:''),u.role==='parent'?'family':'mytasks');
        if(h.returned&&h.status==='assigned')add('hr:'+h.id+':'+h.returned,h.returned,'↩','ДЗ возвращено на доработку',hwTitle(h)+(h.comment?' · '+h.comment:''),u.role==='parent'?'family':'mytasks');
      });
      const evs=(d.events||[]).filter(e=>e.studentId===s.id);
      lessonsToday(evs,e=>(nm?nm+' · ':'')+App.name(t)+(e.topic?' · '+e.topic:''));
      if(u.role==='parent'){
        evs.filter(e=>e.att==='absent').forEach(e=>add('ab:'+e.id,e.attAt||e.start,'🚫',`${nm} пропустил(а) занятие`,`${fmtDT(e.start)} · ${App.name(t)}`,'family',true));
        payN(s,nm,{d,go:'family'});
        {const k=packInfo(s,d);if(k&&k.asked)add('pka:'+s.id+':'+k.P,now-60e3,'💳',`Пакет занятий завершён${nm?' · '+nm:''}`,`Проведено ${k.cur} из ${k.N}. Оплата следующего пакета: ${(+k.price).toLocaleString('ru')} ₸`,'family',true)}
      }
      reqN(d.requests||[],s.id);
      const mk=u.role==='parent'?'par:'+s.id:s.id,arr=(d.messages||{})[mk]||[],rk=u.role==='parent'?'c:'+t.id+':'+s.id:'t:'+t.id,r=App.data.read[rk]||0;
      const nw=arr.filter(m=>m.from==='me'&&m.at>r);if(nw.length)add('msg:'+rk+':'+nw[nw.length-1].at,nw[nw.length-1].at,'💬','Сообщение от учителя',nw[nw.length-1].text,'messages');
    });
  }
  return N.filter(n=>n.at<=now+864e5).sort((a,b)=>b.at-a.at);
}
function notifRead(){return new Set(store.get('nread:'+App.user.id,[]))}
function unreadNotifs(){if(!App.user)return [];const r=notifRead();return buildNotifs().filter(n=>!r.has(n.id))}
function markNotifs(ids){const r=notifRead();ids.forEach(i=>r.add(i));store.set('nread:'+App.user.id,[...r].slice(-1500))}
VIEWS.notif=v=>{
  const N=buildNotifs(),r=notifRead();
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Всё важное</div><h1 class="ptitle">Уведомления</h1></div><span class="grow"></span>${N.some(n=>!r.has(n.id))?'<button class="btn" id="nAll">✓ Прочитать все</button>':''}</div>
   <div class="card glass tgcard"><div class="tgic">✈</div><div class="grow"><b>Telegram-бот QED Math Space</b><div class="small muted">Эти же уведомления будут приходить в Telegram — ${App.user.role==='parent'?'о пропусках, домашних заданиях и днях оплаты':App.user.role==='student'?'о новых ДЗ, сроках и занятиях':'о сданных работах, переносах и оплатах'}. С 00:00 до 09:00 — тишина.</div></div><button class="btn pri tgbtn" onclick="connectTelegram()">Подключить Telegram</button></div>
   ${N.length?`<div class="nlist">${N.map((n,i)=>`<div class="nitem ${r.has(n.id)?'':'new'} ${n.urgent?'urgent':''}" data-n="${i}" style="animation-delay:${Math.min(i,12)*35}ms"><div class="nic">${n.icon}</div><div class="grow"><b>${esc(n.title)}</b><div class="small muted">${esc(n.text)}</div></div><span class="small muted">${sameDay(n.at,Date.now())?pad(new Date(n.at).getHours())+':'+pad(new Date(n.at).getMinutes()):fmtDate(n.at)}</span></div>`).join('')}</div>`
   :`<div class="card glass">${empty('Пока тихо','Здесь появятся напоминания об оплате, пропусках, домашних заданиях и занятиях.')}</div>`}`;
  const all=$('#nAll',v);if(all)all.onclick=()=>{markNotifs(N.map(n=>n.id));VIEWS.notif(v);renderSidebar()};
  $$('[data-n]',v).forEach(x=>x.onclick=()=>{const n=N[+x.dataset.n];markNotifs([n.id]);App.go(n.go)});
};
function remindLoop(){
  if(!App.user)return;
  const shown=new Set(store.get('nshown:'+App.user.id,[]));
  const fresh=unreadNotifs().filter(n=>!shown.has(n.id)&&n.at>Date.now()-36e5*12);
  fresh.slice(0,3).forEach((n,i)=>{setTimeout(()=>toast(n.icon+' '+n.title,4500),i*4800);try{if(Notification.permission==='granted')new Notification(n.title,{body:n.text,icon:'icon.svg',tag:n.id})}catch(x){}});
  fresh.forEach(n=>shown.add(n.id));store.set('nshown:'+App.user.id,[...shown].slice(-1500));
  renderSidebar();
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
  if(!BANK.length)return mfLock(v);
  const DEMO=!!window.MF_DEMO;if(DEMO&&['topics','random','collection'].includes(App.mf)){App.mf='home';mfDemoLock();}
  const sub=App.mf||'home';const s=mfStats();
  const unlocked=SYMBOLS.filter(x=>s.correct>=x[3]).length;
  const hero=`<div class="mf-hero"><div class="mf-brand"><i>∎</i>${SCHOOL}</div><div class="small muted" style="font-weight:800;letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px">Автор: ${AUTHOR_FULL}</div>
    <div class="mf-title display">Math<b>Fort</b> 9</div><div class="muted" style="margin:8px 0 12px">Подготовка к итоговой аттестации по предмету «Алгебра», 9 класс</div>
    <div class="chips" style="justify-content:center">${DEMO?`<span class="pill">📚 31 вариант + сборник</span><span class="pill">✏️ ${MF_TOTAL} заданий</span>`:`<span class="pill">📚 ${Object.keys(window.MF_V||{}).length} вариантов + сборник</span><span class="pill">✏️ ${BANK.length} заданий</span>`}<span class="pill">⏱ таймер</span><span class="pill">🖊 рисование поверх задания</span><span class="pill">🏅 ${unlocked}/13 символов</span></div>${giraffe({pointer:true,cls:'gir-wave'})}</div>`;
  const demoBar=DEMO?`<div class="card" style="border:2px solid #f59e0b;background:#fffbeb;display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px"><span style="font-size:26px">🎁</span><div class="grow"><b>Пробный доступ: открыт вариант 1</b><div class="small muted">${App.isTeacher()?'Ещё 30 вариантов, экзамен 2024–25, сборник с решениями, тренажёр по темам и генератор вариантов — в тарифе «Премиум».':'Остальные варианты откроются, когда учитель подключит подписку.'}</div></div>${App.isTeacher()?'<button class="btn pri" onclick="openSubscription(\'premium\')">⭐ Открыть всё</button>':''}</div>`:'';
  if(sub==='home'){
    v.innerHTML=hero+demoBar+`<div class="mf-cards">
      <div class="card mfc" data-go="variants"><div class="ic">📝</div><div><b>Выбрать вариант</b><span>Тренировочные варианты, экзамен 2024–25 и сборник</span></div></div>
      <div class="card mfc" data-go="topics"><div class="ic">🎯</div><div><b>Тренажёр по темам</b><span>Степени, парабола, проценты, прогрессии…</span></div></div>
      <div class="card mfc" data-go="random"><div class="ic">🎲</div><div><b>Случайный вариант</b><span>10 случайных тестов из всех вариантов</span></div></div>
      <div class="card mfc" data-go="collection"><div class="ic">🏅</div><div><b>Коллекция символов</b><span>Решай задания — собирай 13 символов и звания</span></div></div></div>
      <div class="card"><div class="ttl">Ваш прогресс</div><div class="kpis"><div class="kpi"><b>${s.correct}</b><span>верных ответов</span></div><div class="kpi"><b>${s.answered}</b><span>всего ответов</span></div><div class="kpi"><b>${s.answered?Math.round(s.correct/s.answered*100):0}%</b><span>точность</span></div><div class="kpi"><b>${unlocked}/13</b><span>символов собрано</span></div></div>
      ${App.isTeacher()?'<p class="small muted">Совет: любое задание MathFort 9 можно добавить в свой тест («Генератор» или «Банк вопросов»), выдать как ДЗ или разобрать на живом уроке.</p>':''}</div>`;
  }else if(sub==='variants'){
    const tab=App.mfTab||'T';const blk=App.mfBlk||{A:true,B:true};
    const keys=DEMO?(tab==='T'?Array.from({length:31},(_,i)=>i+1):[]):Object.keys(tab==='T'?window.MF_V:window.MF_S).map(Number).sort((a,b)=>a-b);
    if(DEMO&&tab==='C'){App.mfTab='T';mfDemoLock();return VIEWS.mathfort(v)}
    v.innerHTML=hero+`<div class="card"><div class="row sp"><button class="btn sm" data-go="home">← Назад</button><div class="seg"><button data-tab="T" style="${tab==='T'?'background:var(--p);color:#fff':''}">📘 Тренировочные</button><button data-tab="C" style="${tab==='C'?'background:var(--p);color:#fff':''}">📕 Сборник · ${keys.length&&tab==='C'?keys.length:Object.keys(window.MF_S).length} вар.</button></div></div>
     ${tab==='C'?`<div class="row" style="margin:14px 0 0"><span class="small muted"><b>Что включить:</b></span><button class="chip ${blk.A?'on':''}" data-blk="A">Блок А · тесты</button><button class="chip ${blk.B?'on':''}" data-blk="B">Блок В · задачи</button></div>`:''}
     ${demoBar}<div class="vgrid" style="margin-top:14px">${keys.map(k=>{const arr=(tab==='T'?window.MF_V:window.MF_S)[k];if(DEMO&&!arr)return `<div class="vt" data-lock="1" style="opacity:.55">🔒 ${k===31?'Экзамен':k}<small>Премиум</small></div>`;return k===31&&tab==='T'?`<div class="vt exam" data-v="${k}">Экзамен 2024–25<small>основной, 1-вариант · ${arr.length} заданий</small></div>`:`<div class="vt" data-v="${k}">${k}<small>${arr.length} зад.</small></div>`}).join('')}</div>
     <p class="small muted" style="margin-top:12px">${tab==='T'?'Варианты 1–5 и экзамен — из реальных материалов; варианты 6–30 построены по тем же типам заданий.':'Сборник (Павлодар, 2021): Блок А — тесты с 5 вариантами ответа, Блок В — задачи с подробным решением и самопроверкой.'}</p></div>`;
    $$('[data-tab]',v).forEach(b=>b.onclick=()=>{App.mfTab=b.dataset.tab;VIEWS.mathfort(v)});
    $$('[data-blk]',v).forEach(b=>b.onclick=()=>{blk[b.dataset.blk]=!blk[b.dataset.blk];if(!blk.A&&!blk.B)blk[b.dataset.blk==='A'?'B':'A']=true;App.mfBlk=blk;VIEWS.mathfort(v)});
    $$('[data-lock]',v).forEach(b=>b.onclick=()=>mfDemoLock());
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


/* ===================== CRM РЕПЕТИТОРА: профиль, публичная страница, финансы ===================== */
const SITE='qedmath.kz';
const TR={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'e',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'h',ц:'ts',ч:'ch',ш:'sh',щ:'sch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya',ә:'a',ғ:'g',қ:'k',ң:'n',ө:'o',ұ:'u',ү:'u',һ:'h',і:'i'};
const translit=s=>String(s||'').toLowerCase().split('').map(c=>TR[c]??c).join('').replace(/[^a-z0-9]/g,'');
const plural=(n,a,b,c)=>{const m=Math.abs(n)%100,k=m%10;return m>10&&m<20?c:k>1&&k<5?b:k===1?a:c};
const money=n=>Math.round(n||0).toLocaleString('ru')+' ₸';
const PROFILE_DEF=u=>({slug:translit((u.first||'')+(u.last||''))||'teacher'+u.id.slice(-4),about:'',subjects:u.subject||'Математика',city:'',format:'Онлайн (Zoom)',photo:'',cover:'',
  services:[{id:'s1',name:'Индивидуальное занятие',dur:60,price:5000},{id:'s2',name:'Пробный урок',dur:45,price:3000,trial:true}],
  work:{days:[1,2,3,4,5,6],from:14,to:20},lessonDur:60,booking:true,trial:{on:true,amount:1000,unit:'tg',text:''},prepay:{on:false,amount:2000},kaspi:{phone:'',name:''}});
function profile(d=App.data,u=App.user){d.profile=d.profile||{};const def=PROFILE_DEF(u);for(const k in def)if(d.profile[k]===undefined)d.profile[k]=def[k];return d.profile}
const pubURL=p=>`${/netlify\.app$/.test(location.hostname)?location.origin:'https://'+SITE}/${p.slug}`;
const pubLocal=p=>baseURL()+'#p='+encodeURIComponent(p.slug);
function readImage(file,max=900){return new Promise(ok=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/jpeg',.85))};im.src=r.result};r.readAsDataURL(file)})}
function trialPrice(p,price){if(!p.trial||!p.trial.on)return price;return Math.max(0,p.trial.unit==='%'?Math.round(price*(1-(+p.trial.amount||0)/100)):price-(+p.trial.amount||0))}
function trialText(p){if(!p.trial||!p.trial.on)return '';return p.trial.text||`−${p.trial.amount}${p.trial.unit==='%'?'%':' ₸'} на первое занятие`}

/* ---- свободное время по графику работы ---- */
const busyEvents=d=>(d.events||[]).filter(e=>e.type!=='slot'&&e.att!=='cancelled');
function freeSlots(d,p,fromTs,toTs,dur){
  dur=dur||p.lessonDur||60;const out=new Set(),ev=busyEvents(d),soon=Date.now()+2*36e5;
  const clash=st=>ev.some(e=>e.start<st+dur*6e4&&e.start+e.dur*6e4>st);
  const day=new Date(fromTs);day.setHours(0,0,0,0);
  for(;day.getTime()<toTs;day.setDate(day.getDate()+1)){
    if(!p.work.days.includes((day.getDay()+6)%7+1))continue;
    for(let m=p.work.from*60;m+dur<=p.work.to*60;m+=30){const s=new Date(day);s.setHours(0,m,0,0);const st=s.getTime();if(st<soon||st<fromTs||st>=toTs)continue;if(!clash(st))out.add(st)}
  }
  (d.events||[]).filter(e=>e.type==='slot'&&e.start>soon&&e.start>=fromTs&&e.start<toTs&&!clash(e.start)).forEach(e=>out.add(e.start));
  // убираем пересекающиеся варианты, чтобы предлагать ровную сетку
  const arr=[...out].sort((a,b)=>a-b),res=[];arr.forEach(t=>{if(!res.length||t>=res[res.length-1]+dur*6e4||!sameDay(t,res[res.length-1]))res.push(t)});
  return res;
}
function groupByDay(ts){const m=new Map();ts.forEach(t=>{const k=dayKey(t);if(!m.has(k))m.set(k,[]);m.get(k).push(t)});return [...m.values()]}
const hm=t=>{const d=new Date(t);return pad(d.getHours())+':'+pad(d.getMinutes())};
const dayLabel=t=>{const d=new Date(t);return `${['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'][d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`};

/* ===================== СЕГОДНЯ ===================== */
VIEWS.today=v=>{
  const d=App.data,p=profile(),now=Date.now();
  const t0=new Date();t0.setHours(0,0,0,0);const T0=t0.getTime(),T1=T0+864e5;
  const priceOf=e=>{const s=getStu(e.studentId);return s&&s.payMode!=='month'?(s.payMode==='pack'?Math.round((+s.price||0)/Math.max(1,+s.packN||8)):(+s.price||0)):0};
  const ls=d.events.filter(e=>(e.type==='lesson'||e.type==='trial')&&e.start>=T0&&e.start<T1&&e.att!=='cancelled').sort((a,b)=>a.start-b.start);
  const expected=ls.reduce((a,e)=>a+priceOf(e),0);
  const got=d.students.reduce((a,s)=>a+(s.payments||[]).filter(x=>x.date>=T0&&x.date<T1).reduce((b,x)=>b+(+x.amount||0),0),0);
  const done=ls.filter(e=>e.start+e.dur*6e4<=now).length;
  const next=ls.find(e=>e.start+e.dur*6e4>now);
  const rest=ls.filter(e=>e!==next&&e.start>now);
  const leads=(d.leads||[]).filter(l=>l.status==='new');
  const debt=d.students.filter(s=>!s.isTest&&stuStats(s).balance<0);
  const debtSum=debt.reduce((a,s)=>a-stuStats(s).balance,0);
  const away=d.students.filter(s=>{if(s.isTest)return false;const l=lessonsOf(s);return l.length&&!l.some(e=>e.start>now)&&now-l[l.length-1].start>21*864e5});
  const subm=d.homework.filter(h=>h.status==='submitted').length;
  const unmarked=d.events.filter(e=>e.type==='lesson'&&!e.att&&e.start+e.dur*6e4<now&&e.start>now-7*864e5).length;
  const freeH=freeSlots(d,p,now,now+7*864e5,60).length;
  const nm=e=>e.type==='trial'?(e.title||'Пробный урок'):stuName(getStu(e.studentId));
  const left=e=>{const m=Math.round((e.start-now)/6e4);return m<=0?'идёт сейчас':m<60?`через ${m} мин`:`через ${Math.floor(m/60)} ч ${m%60} мин`};
  const pct=expected?Math.min(100,got/expected*100):0;
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">${WD[(t0.getDay()+6)%7]}, ${t0.getDate()} ${MONTHS[t0.getMonth()]}</div>
    <h1 class="ptitle">${ls.length?`${ls.length} ${plural(ls.length,'урок','урока','уроков')}`:'Сегодня без уроков'}</h1><div class="today-sub">${next?`ближайший в ${hm(next.start)}`:ls.length?'все уроки прошли':'хороший день, чтобы позвать учеников'}</div></div>
    <span class="grow"></span><button class="btn" onclick="App.go('page')">🌐 Моя страница</button><button class="btn pri" onclick="editEvent(null,{type:'lesson'})">＋ Урок</button></div>
   <div class="card glass money">
    <div class="row sp"><span class="muted">Ожидаем за день</span><span class="muted">${done} из ${ls.length} ${plural(ls.length,'прошёл','прошли','прошли')}</span></div>
    <div class="big-money">${money(expected)}</div>
    <div class="track"><i style="width:${pct}%"></i>${ls.map((e,i)=>`<b style="left:${(i+.5)/ls.length*100}%" class="${e.start+e.dur*6e4<=now?'on':''}"></b>`).join('')}</div>
    <div class="row sp"><span class="muted">Получено <b style="color:var(--ink)">${money(got)}</b></span><b>${money(Math.max(0,expected-got))} впереди</b></div></div>
   ${(()=>{const pk=d.students.filter(s=>{const k=packInfo(s,d);return k&&k.due&&!k.asked&&!k.skipped});return pk.length?`<div class="ttl" style="margin-top:18px">📦 Закончились пакеты занятий — решите, напоминать ли об оплате</div>${pk.map(s=>`<div class="card glass" style="margin-bottom:8px"><b>${esc(stuName(s))}</b>${packBox(s)}</div>`).join('')}`:''})()}
   ${leads.length?`<div class="ttl" style="margin-top:18px">✨ Новые заявки с вашей страницы</div><div class="nlist">${leads.map(l=>`<div class="nitem new urgent" data-lead="${l.id}"><div class="nic">✨</div><div class="grow"><b>${esc(l.name)}${l.grade?' · '+esc(l.grade):''}</b><div class="small muted">${esc(l.service)} · ${dayLabel(l.start)}, ${hm(l.start)} · ${fmtPhone(l.phone)}${l.prepay?` · предоплата ${money(l.prepay)}${l.paid?' ✓':' — ждём'}`:''}</div></div><span class="btn sm pri">Открыть</span></div>`).join('')}</div>`:''}
   ${ls.length?`<div class="row sp" style="margin:18px 0 8px"><b>Дальше</b><a class="small muted" style="cursor:pointer" onclick="App.go('calendar')">Весь день →</a></div>
    ${rest.slice(0,1).map(e=>`<div class="peek">${hm(e.start)} <b>${esc(nm(e))}</b><span class="grow"></span><span class="small">${esc(e.topic||'')}</span></div>`).join('')}
    ${next?`<div class="nextbig ${next.start<=now?'live':''}" data-ev="${next.id}"><div class="row sp"><b class="nb-name">${esc(nm(next))}</b><span>${left(next)}</span></div><div class="nb-time">${hm(next.start)}</div>
     <div class="row sp"><span>${esc(next.topic||'Занятие')} · ${next.dur} мин</span><b>${priceOf(next)?money(priceOf(next)):''}</b></div>
     <div class="row" style="margin-top:12px">${next.studentId?`<button class="btn sm pri" data-olesson="${next.studentId}">🎥 Начать урок</button>`:''}${(()=>{const zl=zoomOf(next,getStu(next.studentId),App.user);return zl?`<a class="btn sm" href="${esc(zl)}" target="_blank" rel="noopener" onclick="event.stopPropagation()">🎥 Zoom</a>`:''})()}<button class="btn sm" data-hw="${next.studentId||''}">＋ ДЗ после урока</button></div></div>`:''}
    ${rest.slice(1).map(e=>`<div class="lrow row" data-ev="${e.id}" style="cursor:pointer"><b style="width:60px">${hm(e.start)}</b><span class="grow">${esc(nm(e))} <span class="small muted">${esc(e.topic||'')}</span></span><span class="small">${priceOf(e)?money(priceOf(e)):''}</span></div>`).join('')}`:''}
   <div class="tiles">
    <div class="tile" data-go="homework"><b>Сдали ДЗ</b><span>${subm?`${subm} ${plural(subm,'работа','работы','работ')} ждут проверки`:'всё проверено'}</span></div>
    <div class="tile ${debt.length?'warn':''}" data-act="debt"><b>Должники</b><span>${debt.length?`${debt.length} · ${money(debtSum)} · напомнить`:'долгов нет'}</span></div>
    <div class="tile" data-act="away"><b>Давно не были</b><span>${away.length?`${away.length} ${plural(away.length,'ученик','ученика','учеников')} · позвать`:'все занимаются'}</span></div>
    <div class="tile" data-act="free"><b>Свободные окна</b><span>${freeH?`${freeH} на 7 дней · в сторис`:'неделя занята'}</span></div>
    <div class="tile ${unmarked?'warn':''}" data-go="calendar"><b>Посещаемость</b><span>${unmarked?`отметьте ${unmarked} ${plural(unmarked,'урок','урока','уроков')}`:'всё отмечено'}</span></div>
    <div class="tile" data-go="finance"><b>Финансы</b><span>выручка и загрузка</span></div></div>`;
  $$('[data-lead]',v).forEach(x=>x.onclick=()=>openLead(x.dataset.lead));
  $$('[data-ev]',v).forEach(x=>x.onclick=e=>{if(e.target.closest('a,button'))return;const ev=d.events.find(y=>y.id===x.dataset.ev);ev.type==='trial'?openLead(ev.leadId):editEvent(ev)});
  $$('[data-hw]',v).forEach(b=>b.onclick=()=>b.dataset.hw?openAssign({studentIds:[b.dataset.hw]}):openAssign());
  $$('[data-go]',v).forEach(x=>x.onclick=()=>App.go(x.dataset.go));
  bindPack(v,()=>VIEWS.today(v));
  $$('[data-act]',v).forEach(x=>x.onclick=()=>({debt:()=>remindList(debt,'debt'),away:()=>remindList(away,'away'),free:openStories})[x.dataset.act]());
  showTip('today','Это ваш главный экран: уроки на сегодня, сколько денег ожидается и сколько уже получено, новые заявки с вашей страницы и что требует внимания.');
};
function payText(s){const p=profile();const st=stuStats(s);const amt=s.payMode==='month'||s.payMode==='pack'?(+s.price||0):Math.max(-st.balance,+s.price||0);
  const k=packInfo(s);if(k)return `Здравствуйте! ${s.first?s.first+': ':''}пакет из ${k.N} ${plural(k.N,'занятия','занятий','занятий')} завершён (проведено ${k.cur} из ${k.N}). Оплата следующего пакета: ${amt.toLocaleString('ru')} ₸.${p.kaspi.phone?`\nKaspi: ${fmtPhone(p.kaspi.phone)}${p.kaspi.name?' ('+p.kaspi.name+')':''}`:''}\nСпасибо! ${App.name()}, ${SCHOOL}`;
  return `Здравствуйте! Напоминаю об оплате занятий${s.first?' ('+s.first+')':''}: ${amt.toLocaleString('ru')} ₸.${p.kaspi.phone?`\nKaspi: ${fmtPhone(p.kaspi.phone)}${p.kaspi.name?' ('+p.kaspi.name+')':''}`:''}\nСпасибо! ${App.name()}, ${SCHOOL}`}
function packBox(s,compact){const k=packInfo(s);if(!k)return '';const dots=[...Array(k.N)].map((_,i)=>`<i style="display:inline-block;width:${compact?8:14}px;height:${compact?8:14}px;border-radius:50%;margin:1px;background:${i<k.cur?(k.due?'#ef4444':'#7c3aed'):'#e5e7eb'}"></i>`).join('');
  if(compact)return `<div class="small" style="margin-top:2px">${dots} <b>${k.cur}/${k.N}</b>${k.due?(k.asked?' <span class="pill">напомнили</span>':k.skipped?' <span class="pill gr">не напоминать</span>':' <span class="pill no">пакет закончился</span>'):''}</div>`;
  return `<div class="card" style="margin:10px 0;padding:12px;border:2px solid ${k.due&&!k.asked&&!k.skipped?'#ef4444':'#ede9fe'}">
   <div class="row sp"><b>📦 Пакет: проведено ${k.cur} из ${k.N}</b><span class="small muted">${(+k.price).toLocaleString('ru')} ₸ за ${k.N} ${plural(k.N,'занятие','занятия','занятий')}</span></div>
   <div style="margin:8px 0">${dots}</div>
   ${k.due?`<p class="small" style="margin:4px 0"><b style="color:#dc2626">Оплаченные занятия закончились${k.over?` (сверх пакета: ${k.over})`:''}.</b> Следующий пакет — ${(+k.price).toLocaleString('ru')} ₸.</p>
     ${k.asked?'<p class="small muted">✓ Вы разрешили напоминание — родитель видит его в своём кабинете.</p>':k.skipped?'<p class="small muted">Вы решили пока не напоминать.</p>':''}
     <div class="row" style="gap:6px;flex-wrap:wrap">${k.asked?'':`<button class="btn sm pri" data-pkask="${s.id}">💬 Напомнить родителю</button>`}${k.skipped||k.asked?`<button class="btn sm ghost" data-pkundo="${s.id}">Отменить решение</button>`:`<button class="btn sm" data-pkskip="${s.id}">Не напоминать</button>`}<button class="btn sm" data-pkpay="${s.id}">＋ Оплата пакета получена</button></div>`
   :k.left===1?'<p class="small muted">Осталось 1 оплаченное занятие.</p>':k.P?`<p class="small muted">Осталось оплаченных занятий: ${k.left}.</p>`:'<p class="small muted">Оплат пакета пока нет — отметьте оплату во вкладке «Оплата».</p>'}</div>`}
function bindPack(root,after){
  $$('[data-pkask]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();const s=getStu(b.dataset.pkask);const k=packInfo(s);s.packAsk=k.P;s.packSkip=null;App.save();if(s.parentPhone||s.phone)sendPay(s);else toast('Напоминание видно родителю в кабинете');after&&after()});
  $$('[data-pkskip]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();const s=getStu(b.dataset.pkskip);s.packSkip=packInfo(s).P;s.packAsk=null;App.save();toast('Хорошо, родителю не напоминаем');after&&after()});
  $$('[data-pkundo]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();const s=getStu(b.dataset.pkundo);s.packSkip=null;s.packAsk=null;App.save();after&&after()});
  $$('[data-pkpay]',root).forEach(b=>b.onclick=e=>{e.stopPropagation();const s=getStu(b.dataset.pkpay);(s.payments=s.payments||[]).push({amount:+s.price||0,date:Date.now(),note:`Пакет ${+s.packN||8} занятий`});s.packAsk=null;s.packSkip=null;App.save();toast('Оплата пакета записана ✓');after&&after()})}
function sendPay(s){const ph=normPhone(s.parentPhone||s.phone);if(!profile().kaspi.phone)toast('Совет: укажите номер Kaspi в «Моя страница», чтобы он подставлялся в сообщение',4500);window.open(`https://wa.me/${ph}?text=${encodeURIComponent(payText(s))}`,'_blank','noopener')}
function remindList(list,kind){
  if(!list.length){toast(kind==='debt'?'Долгов нет 🎉':'Все ученики занимаются');return}
  const m=modal(`<div class="mh"><h3>${kind==='debt'?'💳 Должники':'👋 Давно не были'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   ${list.map(s=>{const st=stuStats(s);const last=lessonsOf(s).slice(-1)[0];return `<div class="row lrow"><b class="grow">${esc(stuName(s))}<div class="small muted">${kind==='debt'?'долг '+money(-st.balance):last?'последний урок '+fmtDate(last.start):''}</div></b>${s.parentPhone||s.phone?`<button class="btn sm pri" data-wa="${s.id}">WhatsApp</button>`:'<span class="small muted">нет телефона</span>'}</div>`}).join('')}</div>`);
  $$('[data-wa]',m).forEach(b=>b.onclick=()=>{const s=getStu(b.dataset.wa);if(kind==='debt')sendPay(s);else{const p=profile();window.open(`https://wa.me/${normPhone(s.parentPhone||s.phone)}?text=${encodeURIComponent(`Здравствуйте! Давно не занимались${s.first?' с '+s.first:''} 🙂 Есть свободное время на этой неделе — выберите удобное: ${pubURL(p)}`)}`,'_blank','noopener')}});
}

/* ===================== ФИНАНСЫ И ЗАГРУЗКА ===================== */
function finRange(per,off){const n=new Date();let s,e;
  if(per==='day'){s=new Date(n);s.setHours(0,0,0,0);s.setDate(s.getDate()+off);e=new Date(s);e.setDate(e.getDate()+1)}
  else if(per==='week'){s=weekStart(off);e=new Date(s);e.setDate(e.getDate()+7)}
  else if(per==='month'){s=new Date(n.getFullYear(),n.getMonth()+off,1);e=new Date(s.getFullYear(),s.getMonth()+1,1)}
  else{s=new Date(n.getFullYear()+off,0,1);e=new Date(s.getFullYear()+1,0,1)}
  return [s.getTime(),e.getTime()]}
VIEWS.finance=v=>{
  const d=App.data,p=profile(),now=Date.now();const per=App.finP||'month',off=App.finO||0;
  const [S,E]=finRange(per,off),[PS,PE0]=finRange(per,off-1);const PE=now>=S&&now<E?Math.min(PE0,PS+(now-S)):PE0;
  const pays=d.students.flatMap(s=>(s.payments||[]).map(x=>({...x,s})));
  const sum=(a,b)=>pays.filter(x=>x.date>=a&&x.date<b).reduce((t,x)=>t+(+x.amount||0),0);
  const rev=sum(S,E),prev=sum(PS,PE),diff=rev-prev;
  const lessons=(a,b)=>d.events.filter(e=>e.type==='lesson'&&e.start>=a&&e.start<b&&e.start<now&&e.att!=='cancelled'&&e.att!=='absent').length;
  const visits=lessons(S,E),pv=lessons(PS,PE);
  const cnt=pays.filter(x=>x.date>=S&&x.date<E).length,avg=cnt?rev/cnt:0;
  const planned=d.events.filter(e=>e.type==='lesson'&&e.start>=Math.max(S,now)&&e.start<E&&e.att!=='cancelled');
  const plannedSum=planned.reduce((a,e)=>{const s=getStu(e.studentId);return a+(s&&s.payMode!=='month'?(s.payMode==='pack'?Math.round((+s.price||0)/Math.max(1,+s.packN||8)):(+s.price||0)):0)},0);
  const sd=new Date(S);
  const title=per==='day'?dayLabel(S):per==='week'?`${sd.getDate()} ${MONTHS[sd.getMonth()]} — ${new Date(E-1).getDate()} ${MONTHS[new Date(E-1).getMonth()]}`:per==='month'?`${MONTHS_N[sd.getMonth()][0].toUpperCase()+MONTHS_N[sd.getMonth()].slice(1)} ${sd.getFullYear()}`:String(sd.getFullYear());
  // столбики
  let buckets=[];
  if(per==='week'||per==='month'){for(let t=S;t<E;){const n=new Date(t);n.setDate(n.getDate()+1);buckets.push({l:per==='week'?WD[(new Date(t).getDay()+6)%7]:new Date(t).getDate(),v:sum(t,n.getTime()),now:sameDay(t,now)});t=n.getTime()}}
  if(per==='year')for(let m=0;m<12;m++){const a=new Date(sd.getFullYear(),m,1).getTime(),b=new Date(sd.getFullYear(),m+1,1).getTime();buckets.push({l:MONTHS_N[m].slice(0,3),v:sum(a,b),now:now>=a&&now<b})}
  const mx=Math.max(1,...buckets.map(b=>b.v));
  // загрузка на 7 дней
  const day0=new Date();day0.setHours(0,0,0,0);const ev=busyEvents(d);let workT=0,busyT=0;
  const days=[...Array(7)].map((_,i)=>{const a=new Date(day0);a.setDate(a.getDate()+i);const on=p.work.days.includes((a.getDay()+6)%7+1);
    const ws=new Date(a);ws.setHours(p.work.from,0,0,0);const we=new Date(a);we.setHours(p.work.to,0,0,0);
    const wsT=Math.max(ws.getTime(),i===0?now:0),weT=we.getTime();const work=on?Math.max(0,(weT-wsT)/36e5):0;
    const busy=on?ev.reduce((t,e)=>t+Math.max(0,Math.min(e.start+e.dur*6e4,weT)-Math.max(e.start,wsT))/36e5,0):0;
    workT+=work;busyT+=Math.min(busy,work);return {a,on,free:Math.max(0,work-busy)}});
  const freeT=Math.max(0,workT-busyT),occ=workT?Math.round(busyT/workT*100):0;
  const priced=d.students.filter(s=>s.payMode!=='month'&&+s.price);const hourRate=priced.length?priced.reduce((a,s)=>a+(s.payMode==='pack'?(+s.price)/Math.max(1,+s.packN||8):+s.price),0)/priced.length*60/(p.lessonDur||60):0;
  const mf=Math.max(1,...days.map(x=>x.free));
  const debt=d.students.filter(s=>!s.isTest&&stuStats(s).balance<0);
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Деньги и загрузка</div><h1 class="ptitle">Финансы</h1></div></div>
   <div class="seg full four">${[['day','День'],['week','Неделя'],['month','Месяц'],['year','Год']].map(([k,t])=>`<button class="${per===k?'on':''}" data-per="${k}">${t}</button>`).join('')}</div>
   <div class="row sp" style="margin:16px 2px 10px"><b class="caltitle" style="color:var(--p2)">${title}</b><div class="row"><button class="iconbtn" id="fPrev">‹</button><button class="iconbtn" id="fNext" ${off>=0?'disabled':''}>›</button></div></div>
   <div class="card glass"><b>Выручка</b><hr class="hr">
    <div class="row"><span class="big-money" style="margin:0">${money(rev)}</span>${prev||rev?`<span class="pill ${diff>=0?'ok':'am'}">${diff>=0?'↗ +':'↘ −'}${money(Math.abs(diff))}</span>`:''}</div>
    <div class="small muted">${now>=S&&now<E?'к прошлому периоду на это же время':'к прошлому периоду'}</div>
    ${plannedSum?`<div class="track solid" style="margin:14px 0 6px"><i style="width:${rev/(rev+plannedSum)*100}%"></i></div><div class="row sp small"><span class="muted">Получено</span><span class="muted">Ещё в расписании <b style="color:var(--ink)">${money(plannedSum)}</b> · ${planned.length} ${plural(planned.length,'урок','урока','уроков')}</span></div>`:''}
    <div class="grid2" style="margin-top:14px"><div><div class="small muted">Проведено уроков</div><div class="kbig">${visits}</div>${pv?`<span class="pill ${visits>=pv?'ok':'am'}">${visits>=pv?'↗':'↘'} ${Math.abs(Math.round((visits-pv)/pv*100))}% к прошлому</span>`:''}</div>
     <div><div class="small muted">Средний платёж</div><div class="kbig">${money(avg)}</div><span class="small muted">${cnt} ${plural(cnt,'платёж','платежа','платежей')}</span></div></div>
    ${buckets.length?`<div class="bars">${buckets.map(b=>`<div class="bc ${b.now?'now':''}" data-v="${b.v?money(b.v):'0'}"><i style="height:${b.v/mx*100}%"></i><span>${b.l}</span></div>`).join('')}</div>`:''}</div>
   <div class="card glass"><b>Загрузка</b><hr class="hr">
    <div class="gauge">${gaugeSVG(occ)}<div class="g-in"><div class="kbig" style="font-size:2.6rem">${occ}%</div><div class="small muted">занято ${Math.round(busyT*10)/10} из ${Math.round(workT*10)/10} рабочих часов на 7 дней</div></div></div>
    <div class="row sp" style="margin-top:8px"><b>Свободно на 7 дней вперёд</b><b>${Math.round(freeT*10)/10} ч</b></div>
    <div class="freebars">${days.map(x=>`<div><small>${x.on?(Math.round(x.free*10)/10)+' ч':'вых'}</small><i style="height:${x.on?Math.max(10,x.free/mf*80):0}px" class="${x===days.find(y=>y.on&&y.free===mf)?'max':''}"></i><span>${WD[(x.a.getDay()+6)%7]}</span></div>`).join('')}</div>
    <p class="small muted">${hourRate?`Если занять свободные часы, это ещё около <b style="color:var(--ink)">${money(freeT*hourRate)}</b> — час занятий сейчас приносит ${money(hourRate)}.`:'Укажите стоимость занятий у учеников — и здесь появится, сколько могут принести свободные часы.'} График работы меняется в «Моя страница».</p>
    <div class="grid2"><button class="btn" style="background:var(--pl)" id="fCall">Позвать учеников</button><button class="btn" onclick="App.go('calendar')">Открыть календарь</button></div></div>
   <div class="card glass"><b>Долги</b><hr class="hr">${debt.length?debt.map(s=>`<div class="row lrow"><b class="grow">${esc(stuName(s))}</b><b style="color:var(--no)">${money(-stuStats(s).balance)}</b><button class="btn sm" data-pay="${s.id}">💳 Напомнить</button></div>`).join(''):'<p class="muted small">Долгов нет 🎉</p>'}</div>
   <div class="card glass"><b>Платежи за период</b><hr class="hr">${pays.filter(x=>x.date>=S&&x.date<E).sort((a,b)=>b.date-a.date).map(x=>`<div class="row lrow"><span style="width:96px" class="small">${fmtDate(x.date)}</span><b class="grow">${esc(stuName(x.s))}<span class="small muted"> ${esc(x.note||'')}</span></b><b style="color:var(--ok)">+${money(x.amount)}</b></div>`).join('')||'<p class="muted small">Платежей нет. Оплаты добавляются в карточке ученика → «Оплаты».</p>'}</div>`;
  $$('[data-per]',v).forEach(b=>b.onclick=()=>{App.finP=b.dataset.per;App.finO=0;VIEWS.finance(v)});
  $('#fPrev',v).onclick=()=>{App.finO=off-1;VIEWS.finance(v)};$('#fNext',v).onclick=()=>{if(off<0){App.finO=off+1;VIEWS.finance(v)}};
  $('#fCall',v).onclick=openStories;
  $$('[data-pay]',v).forEach(b=>b.onclick=()=>sendPay(getStu(b.dataset.pay)));
};
function gaugeSVG(p){const a=Math.PI*(1-p/100),x=100+80*Math.cos(a),y=100-80*Math.sin(a);
  return `<svg viewBox="0 0 200 110"><path d="M20 100 A80 80 0 0 1 180 100" fill="none" stroke="rgba(20,35,43,.08)" stroke-width="16" stroke-linecap="round"/>${p>0?`<path class="g-arc" d="M20 100 A80 80 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="var(--ink)" stroke-width="16" stroke-linecap="round"/>`:''}</svg>`}

/* ===================== МОЯ СТРАНИЦА (профиль + онлайн-запись) ===================== */
VIEWS.page=v=>{
  const p=JSON.parse(JSON.stringify(profile()));const u=App.user;
  const wdN=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Онлайн-запись</div><h1 class="ptitle">Моя страница</h1><div class="muted">Ссылка для Instagram, WhatsApp и Telegram — ученики сами записываются на пробный урок</div></div><span class="grow"></span><button class="btn" id="pgStory">🖼 Сторис с окнами</button><button class="btn pri" id="pgOpen">Открыть страницу ↗</button></div>
   <div class="card glass"><b>Ссылка</b><hr class="hr"><div class="slugbox"><span>${SITE}/</span><input class="inp" id="pgSlug" value="${esc(p.slug)}" maxlength="40"></div>
    <p class="small muted" style="margin-top:6px">Латиница и цифры. Ссылка заработает, когда платформа будет размещена на домене ${SITE}; сейчас можно открыть предпросмотр.</p>
    <div style="margin-top:10px">${inviteBox(pubURL(p),'Запишитесь ко мне на пробный урок')}</div></div>
   <div class="card glass"><b>О вас</b><hr class="hr">
    <div class="row"><div class="av big" id="pgAv" style="${p.photo?`background-image:url(${p.photo});color:transparent`:''}">${esc((u.first||'?')[0])}</div><label class="btn sm">Фото<input type="file" accept="image/*" id="pgPhoto" hidden></label><label class="btn sm">Обложка<input type="file" accept="image/*" id="pgCover" hidden></label>${p.cover?'<button class="btn sm ghost" id="pgCovDel">Убрать обложку</button>':''}</div>
    <div class="grid2"><div><label class="lb">Предметы</label><input class="inp" id="pgSubj" value="${esc(p.subjects)}" placeholder="Алгебра, геометрия, подготовка к ЕНТ"></div><div><label class="lb">Формат и город</label><input class="inp" id="pgFmt" value="${esc(p.format)}" placeholder="Онлайн (Zoom) · Алматы"></div></div>
    <label class="lb">О себе</label><textarea class="inp" id="pgAbout" rows="3" placeholder="Опыт, результаты учеников, как проходят занятия">${esc(p.about)}</textarea></div>
   <div class="card glass"><b>Услуги и цены</b><hr class="hr"><div id="pgSvc"></div><button class="btn sm" id="pgSvcAdd">＋ Услуга</button></div>
   <div class="card glass"><b>График работы</b><hr class="hr"><div class="chips" id="pgDays">${wdN.map((t,i)=>`<button class="chip ${p.work.days.includes(i+1)?'on':''}" data-wd="${i+1}">${t}</button>`).join('')}</div>
    <div class="grid3" style="margin-top:6px"><div><label class="lb">С</label><select class="inp" id="pgFrom">${[...Array(24)].map((_,h)=>`<option ${h===p.work.from?'selected':''} value="${h}">${pad(h)}:00</option>`).join('')}</select></div><div><label class="lb">До</label><select class="inp" id="pgTo">${[...Array(24)].map((_,h)=>`<option ${h+1===p.work.to?'selected':''} value="${h+1}">${pad(h+1)}:00</option>`).join('')}</select></div><div><label class="lb">Длительность урока</label><select class="inp" id="pgDur">${[30,45,60,90].map(x=>`<option ${x===p.lessonDur?'selected':''} value="${x}">${x} мин</option>`).join('')}</select></div></div>
    <p class="small muted" style="margin-top:6px">Свободное время на странице записи и в сторис считается по графику минус ваши занятия и личные дела в календаре.</p></div>
   <div class="card glass"><b>Онлайн-запись и оплата</b><hr class="hr">
    ${tgl('pgBook','Принимать онлайн-запись','Ученики и родители сами выбирают время пробного урока на вашей странице. Заявка приходит в «Сегодня» и в уведомления.',p.booking)}
    ${tgl('pgTrial','Скидка на первое занятие','Для новых учеников, один раз. Видна на странице записи.',p.trial.on)}
    <div class="row" id="pgTrialBox" style="margin:4px 0 12px;${p.trial.on?'':'display:none'}"><input class="inp" type="number" id="pgTA" value="${p.trial.amount}" style="width:120px"><div class="seg"><button data-tu="tg" class="${p.trial.unit!=='%'?'on':''}">₸</button><button data-tu="%" class="${p.trial.unit==='%'?'on':''}">%</button></div><input class="inp grow" id="pgTT" value="${esc(p.trial.text)}" placeholder="Свой текст: например «−1000 ₸ на первый урок!»"></div>
    ${tgl('pgPre','Предоплата при записи','После записи ученик видит сумму и ваш Kaspi и переводит предоплату. Вы нажимаете «Перевод получен».',p.prepay.on)}
    <div class="row" id="pgPreBox" style="margin:4px 0 12px;${p.prepay.on?'':'display:none'}"><span class="small muted">Сумма</span><input class="inp" type="number" id="pgPA" value="${p.prepay.amount}" style="width:120px"><span class="small muted">₸</span></div>
    <div class="grid2"><div><label class="lb">Номер Kaspi</label><input class="inp" id="pgKp" value="${esc(p.kaspi.phone?fmtPhone(p.kaspi.phone):'')}" placeholder="+7 776 …"></div><div><label class="lb">Получатель (как в Kaspi)</label><input class="inp" id="pgKn" value="${esc(p.kaspi.name)}" placeholder="Акерке А."></div></div>
    <p class="small muted" style="margin-top:6px">Номер Kaspi подставляется в напоминания об оплате для родителей.</p></div>
   <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn pri big" id="pgSave">Сохранить</button></div>`;
  const svc=()=>{$('#pgSvc',v).innerHTML=p.services.map((s,i)=>`<div class="svcrow"><input class="inp grow" data-sv="name" data-i="${i}" value="${esc(s.name)}" placeholder="Название"><select class="inp" data-sv="dur" data-i="${i}">${[30,45,60,90,120].map(x=>`<option ${x===+s.dur?'selected':''} value="${x}">${x} мин</option>`).join('')}</select><input class="inp" type="number" data-sv="price" data-i="${i}" value="${s.price}" style="width:120px"><span class="small muted">₸</span><label class="chk small"><input type="checkbox" data-sv="trial" data-i="${i}" ${s.trial?'checked':''}>пробный</label><button class="btn sm ghost" data-svd="${i}">✕</button></div>`).join('');
    $$('[data-sv]',v).forEach(x=>x.oninput=x.onchange=()=>{const s=p.services[+x.dataset.i];s[x.dataset.sv]=x.type==='checkbox'?x.checked:x.dataset.sv==='name'?x.value:+x.value});
    $$('[data-svd]',v).forEach(x=>x.onclick=()=>{p.services.splice(+x.dataset.svd,1);svc()})};
  svc();bindInvite(v);
  $('#pgSvcAdd',v).onclick=()=>{p.services.push({id:uid(),name:'',dur:60,price:5000});svc()};
  $$('[data-wd]',v).forEach(b=>b.onclick=()=>{const n=+b.dataset.wd,i=p.work.days.indexOf(n);i>=0?p.work.days.splice(i,1):p.work.days.push(n);b.classList.toggle('on',i<0)});
  $$('[data-tu]',v).forEach(b=>b.onclick=()=>{p.trial.unit=b.dataset.tu;$$('[data-tu]',v).forEach(x=>x.classList.toggle('on',x===b))});
  $('#pgTrial',v).onchange=e=>{$('#pgTrialBox',v).style.display=e.target.checked?'':'none'};
  $('#pgPre',v).onchange=e=>{$('#pgPreBox',v).style.display=e.target.checked?'':'none'};
  $('#pgPhoto',v).onchange=async e=>{if(!e.target.files[0])return;p.photo=await readImage(e.target.files[0],400);const a=$('#pgAv',v);a.style.backgroundImage=`url(${p.photo})`;a.style.color='transparent'};
  $('#pgCover',v).onchange=async e=>{if(!e.target.files[0])return;p.cover=await readImage(e.target.files[0],1400);toast('Обложка выбрана — сохраните')};
  const cd=$('#pgCovDel',v);if(cd)cd.onclick=()=>{p.cover='';cd.remove()};
  const save=()=>{
    const slug=translit($('#pgSlug',v).value)||p.slug;
    if(slug.length<3){toast('Ссылка — минимум 3 символа');return false}
    if(teacherList().some(({t,d})=>t.id!==App.user.id&&d.profile&&d.profile.slug===slug)){toast('Такая ссылка уже занята');return false}
    const from=+$('#pgFrom',v).value,to=+$('#pgTo',v).value;if(to<=from){toast('Время окончания должно быть позже начала');return false}
    p.slug=slug;p.subjects=$('#pgSubj',v).value.trim();p.format=$('#pgFmt',v).value.trim();p.about=$('#pgAbout',v).value.trim();
    p.work.from=from;p.work.to=to;p.work.days.sort();p.lessonDur=+$('#pgDur',v).value;
    p.booking=$('#pgBook',v).checked;p.trial.on=$('#pgTrial',v).checked;p.trial.amount=+$('#pgTA',v).value||0;p.trial.text=$('#pgTT',v).value.trim();
    p.prepay.on=$('#pgPre',v).checked;p.prepay.amount=+$('#pgPA',v).value||0;
    const kp=normPhone($('#pgKp',v).value);p.kaspi={phone:kp.length===11?kp:'',name:$('#pgKn',v).value.trim()};
    p.services=p.services.filter(s=>s.name.trim());if(!p.services.length){toast('Добавьте хотя бы одну услугу');return false}
    App.data.profile=p;App.save();return true};
  $('#pgSave',v).onclick=()=>{if(save()){toast('Страница сохранена ✓');VIEWS.page(v)}};
  $('#pgOpen',v).onclick=()=>{if(save())location.hash='#p='+encodeURIComponent(p.slug)};
  $('#pgStory',v).onclick=()=>{if(save())openStories()};
};
const tgl=(id,t,d,on)=>`<label class="tglrow"><div class="grow"><b>${t}</b><div class="small muted">${d}</div></div><span class="toggle"><input type="checkbox" id="${id}" ${on?'checked':''}><span></span></span></label>`;

/* ===================== ПУБЛИЧНАЯ СТРАНИЦА РЕПЕТИТОРА ===================== */
function findBySlug(slug){return teacherList().find(({d})=>d.profile&&d.profile.slug===slug)}
function renderPublic(slug){
  document.body.classList.add('public');removeTip();
  const v=$('#view');const f=findBySlug(slug);
  if(!f){v.innerHTML=`<div class="card glass" style="max-width:560px;margin:60px auto">${empty('Страница не найдена',`Адрес <b>${SITE}/${esc(slug)}</b> пока свободен или страница ещё не опубликована.`,`<button class="btn pri" onclick="location.hash='#/'">На главную</button>`)}</div>`;return}
  const {t,d}=f;const p=profile(d,t);const now=Date.now();
  const tt=trialText(p);const own=App.user&&App.user.id===t.id;
  const slots=p.booking?freeSlots(d,p,now,now+14*864e5):[];
  v.innerHTML=`<div class="pub">
   ${own?`<div class="fb am" style="margin:0 0 12px">Так вашу страницу видят ученики и родители. <a style="cursor:pointer" onclick="location.hash='#/page'">← Вернуться в кабинет</a></div>`:''}
   <div class="pub-cover" style="${p.cover?`background-image:url(${p.cover})`:''}">${p.cover?'':sceneSVG()}</div>
   <div class="pub-head"><div class="av big pub-av" style="${p.photo?`background-image:url(${p.photo});color:transparent`:''}">${esc((t.first||'?')[0])}</div>
    <div><h1 class="ptitle" style="font-size:2rem">${esc([t.first,t.last].filter(Boolean).join(' '))}</h1><div class="muted">${esc(p.subjects)}${p.format?' · '+esc(p.format):''}</div></div></div>
   ${tt&&p.booking?`<div class="promo">🎁 <div><b>${esc(tt)}</b><div class="small muted">Для новых учеников, на первое занятие</div></div></div>`:''}
   ${p.about?`<div class="card glass"><b>Обо мне</b><p style="white-space:pre-wrap;margin-top:6px">${esc(p.about)}</p></div>`:''}
   <div class="card glass"><b>Занятия и цены</b><hr class="hr">${p.services.map(s=>`<div class="row lrow"><div class="grow"><b>${esc(s.name)}</b><div class="small muted">${s.dur} мин</div></div>${s.trial&&p.trial.on&&trialPrice(p,s.price)<s.price?`<s class="muted small">${money(s.price)}</s> <b>${money(trialPrice(p,s.price))}</b>`:`<b>${money(s.price)}</b>`}</div>`).join('')}</div>
   ${p.booking?`<div class="card glass"><b>Ближайшее свободное время</b><hr class="hr">${slots.length?groupByDay(slots).slice(0,4).map(g=>`<div class="small muted" style="margin-top:8px">${dayLabel(g[0])}</div><div class="chips" style="margin-top:4px">${g.slice(0,8).map(x=>`<button class="chip" data-slot="${x}">${hm(x)}</button>`).join('')}</div>`).join(''):'<p class="muted small">Сейчас всё занято — оставьте заявку, и с вами свяжутся.</p>'}</div>
    <button class="btn pri big pub-cta" id="pbBook">Записаться на пробный урок</button>`:'<p class="muted" style="text-align:center;margin:20px">Онлайн-запись сейчас закрыта.</p>'}
   <div class="pub-foot">Работает на <b>QED</b> Math Space</div></div>`;
  const go=st=>bookTrial(t,d,p,st);
  const b=$('#pbBook',v);if(b)b.onclick=()=>go(null);
  $$('[data-slot]',v).forEach(x=>x.onclick=()=>go(+x.dataset.slot));
  window.scrollTo(0,0);
}
function bookTrial(t,d,p,pre){
  const now=Date.now();const svcs=p.services;let svc=svcs.find(s=>s.trial)||svcs[0];let pick=pre;
  const m=modal(`<div class="mh"><h3>Запись на занятие</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Занятие</label><div class="chips" id="bkS">${svcs.map(s=>`<button class="chip ${s===svc?'on':''}" data-s="${s.id}">${esc(s.name)} · ${s.trial&&p.trial.on?money(trialPrice(p,s.price)):money(s.price)}</button>`).join('')}</div>
   <label class="lb">Время</label><div id="bkT"></div>
   <div class="grid2"><div><label class="lb">Имя ученика</label><input class="inp" id="bkN" placeholder="Арман Иванов"></div><div><label class="lb">Класс</label><input class="inp" id="bkG" placeholder="9 класс"></div></div>
   <div class="grid2"><div><label class="lb">Телефон (WhatsApp)</label><input class="inp" id="bkP" type="tel" placeholder="+7 7__ ___ __ __"></div><div><label class="lb">Цель</label><input class="inp" id="bkGoal" placeholder="Подготовка к экзамену"></div></div>
   <label class="chk" style="margin-top:12px"><input type="checkbox" id="bkOk"><span>Согласен(на) на обработку персональных данных для записи на занятие.</span></label></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="bkGo">Записаться</button></div>`);
  const paintT=()=>{const sl=freeSlots(d,p,now,now+14*864e5,+svc.dur);if(pick&&!sl.includes(pick))pick=null;
    $('#bkT',m).innerHTML=sl.length?groupByDay(sl).slice(0,6).map(g=>`<div class="small muted" style="margin-top:6px">${dayLabel(g[0])}</div><div class="chips" style="margin-top:4px">${g.map(x=>`<button class="chip sm ${x===pick?'on':''}" data-t="${x}">${hm(x)}</button>`).join('')}</div>`).join(''):'<p class="small muted">Свободного времени на 2 недели нет — оставьте заявку без времени, вам напишут.</p>';
    $$('[data-t]',m).forEach(b=>b.onclick=()=>{pick=+b.dataset.t;paintT()})};
  paintT();
  $$('[data-s]',m).forEach(b=>b.onclick=()=>{svc=svcs.find(s=>s.id===b.dataset.s);$$('[data-s]',m).forEach(x=>x.classList.toggle('on',x===b));paintT()});
  $('#bkGo',m).onclick=()=>{
    const name=$('#bkN',m).value.trim(),ph=normPhone($('#bkP',m).value);
    if(!name){toast('Введите имя ученика');return}if(ph.length!==11){toast('Введите телефон: +7 и 10 цифр');return}
    if(!$('#bkOk',m).checked){toast('Нужно согласие на обработку данных');return}
    const dd=store.get('data:'+t.id,null);if(!dd){toast('Учитель не найден');return}
    if(pick&&busyEvents(dd).some(e=>e.start<pick+svc.dur*6e4&&e.start+e.dur*6e4>pick)){toast('Это время только что заняли — выберите другое');paintT();return}
    const price=svc.trial&&p.trial.on?trialPrice(p,svc.price):+svc.price;
    const L={id:uid(),name,phone:ph,grade:$('#bkG',m).value.trim(),goal:$('#bkGoal',m).value.trim(),service:svc.name,dur:+svc.dur,price,start:pick||null,status:'new',at:Date.now(),prepay:p.prepay.on?Math.min(+p.prepay.amount||0,price||+p.prepay.amount):0,paid:false};
    (dd.leads=dd.leads||[]).unshift(L);
    if(pick)(dd.events=dd.events||[]).push({id:uid(),type:'trial',leadId:L.id,start:pick,dur:+svc.dur,title:'Пробный: '+name,topic:svc.name});
    saveTeacherData(t.id,dd);m.close();
    const r=modal(`<div class="mh"><h3>✓ Вы записаны!</h3><button class="xbtn" data-close>✕</button></div><div class="mb" style="text-align:center">${giraffe({cls:'gir-wave'}).replace('<svg','<svg style="width:120px"')}
      <p><b>${esc(svc.name)}</b>${pick?`<br>${dayLabel(pick)}, ${hm(pick)}`:''}</p><p class="small muted">${esc(t.first||'Учитель')} свяжется с вами в WhatsApp по номеру ${fmtPhone(ph)}.</p>
      ${L.prepay&&p.kaspi.phone?`<div class="solbox" style="text-align:left"><b>Предоплата ${money(L.prepay)}</b><div class="row lrow"><span class="grow">Kaspi ${fmtPhone(p.kaspi.phone)}</span><button class="btn sm" data-cp="${p.kaspi.phone}">Скопировать</button></div>${p.kaspi.name?`<div class="small muted">Получатель: ${esc(p.kaspi.name)}</div>`:''}<div class="small muted" style="margin-top:6px">После перевода учитель подтвердит запись.</div></div>`:''}</div>
      <div class="mf"><button class="btn pri" data-close>Готово</button></div>`);
    $$('[data-cp]',r).forEach(b=>b.onclick=()=>copy('+'+b.dataset.cp,'Номер скопирован'));
    if(document.body.classList.contains('public'))renderPublic(p.slug);
  };
}
function openLead(id){
  const L=(App.data.leads||[]).find(x=>x.id===id);if(!L)return;
  const ev=App.data.events.find(e=>e.leadId===id);
  const m=modal(`<div class="mh"><h3>✨ Заявка: ${esc(L.name)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <table class="table"><tr><td class="muted">Занятие</td><td><b>${esc(L.service)}</b> · ${L.dur} мин · ${money(L.price)}</td></tr><tr><td class="muted">Время</td><td>${L.start?`${dayLabel(L.start)}, ${hm(L.start)}`:'без времени — договориться'}</td></tr>
   <tr><td class="muted">Телефон</td><td>${fmtPhone(L.phone)}</td></tr><tr><td class="muted">Класс / цель</td><td>${esc([L.grade,L.goal].filter(Boolean).join(' · ')||'—')}</td></tr>
   ${L.prepay?`<tr><td class="muted">Предоплата</td><td>${money(L.prepay)} · ${L.paid?'<span class="pill ok">получена</span>':'<span class="pill am">ждём перевод</span>'}</td></tr>`:''}
   <tr><td class="muted">Статус</td><td>${{new:'новая',accepted:'принята',declined:'отклонена'}[L.status]}</td></tr></table></div>
   <div class="mf"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${L.phone}?text=${encodeURIComponent(`Здравствуйте! Это ${App.name()}, ${SCHOOL}. Вы записались: ${L.service}${L.start?`, ${dayLabel(L.start)} в ${hm(L.start)}`:''}.`)}">WhatsApp</a>
   ${L.prepay&&!L.paid?'<button class="btn" id="ldPaid">💳 Перевод получен</button>':''}${L.status==='new'?'<button class="btn dan" id="ldNo">Отклонить</button><button class="btn pri" id="ldYes">Принять → в ученики</button>':''}</div>`);
  const pd=$('#ldPaid',m);if(pd)pd.onclick=()=>{L.paid=true;App.save();m.close();toast('Предоплата отмечена ✓');openLead(id);route()};
  const no=$('#ldNo',m);if(no)no.onclick=()=>{L.status='declined';App.data.events=App.data.events.filter(e=>e.leadId!==id);App.save();m.close();toast('Заявка отклонена, время снова свободно');route()};
  const yes=$('#ldYes',m);if(yes)yes.onclick=()=>{
    if(!limitOk('students'))return;
    let s=App.data.students.find(x=>normPhone(x.phone)===L.phone||normPhone(x.parentPhone)===L.phone);
    if(!s){const [a,...b]=L.name.split(/\s+/);s={id:uid(),first:a,last:b.join(' '),grade:L.grade,goal:L.goal,phone:L.phone,parentPhone:'',price:L.price,payMode:'lesson',payDay:'',payments:[],created:Date.now(),email:'',schedule:''};App.data.students.push(s)}
    if(L.paid&&L.prepay)(s.payments=s.payments||[]).push({amount:L.prepay,date:Date.now(),note:'Предоплата за пробный (Kaspi)'});
    if(ev){ev.type='lesson';ev.studentId=s.id;ev.title='Занятие';delete ev.leadId}
    L.status='accepted';App.save();m.close();toast(`${s.first} добавлен(а) в ученики, урок в календаре ✓`);route();
  };
}

/* ===================== СТОРИС СО СВОБОДНЫМ ВРЕМЕНЕМ ===================== */
function openStories(){
  const d=App.data,p=profile();let per='week',style='mint',photo=null,title='СВОБОДНОЕ ВРЕМЯ';
  const m=modal(`<div class="mh"><h3>Поделиться окнами</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="seg full four">${[['today','Сегодня'],['tomorrow','Завтра'],['week','Эта неделя'],['next','След. неделя']].map(([k,t])=>`<button data-per="${k}" class="${k===per?'on':''}">${t}</button>`).join('')}</div>
   <div class="row" style="margin-top:10px"><div class="seg">${[['mint','Мята'],['ink','Графит'],['photo','Своё фото']].map(([k,t])=>`<button data-st="${k}" class="${k===style?'on':''}">${t}</button>`).join('')}</div><input type="file" accept="image/*" id="stF" hidden><input class="inp grow" id="stT" value="${title}" maxlength="24"></div>
   <div class="story-wrap"><canvas id="stC" width="1080" height="1920"></canvas></div></div>
   <div class="mf"><button class="btn" id="stLink">🔗 Ссылка на запись</button><button class="btn" id="stDl">⬇ Скачать</button><button class="btn pri" id="stSh">Поделиться</button></div>`,{wide:true});
  const c=$('#stC',m),x=c.getContext('2d');
  const range=()=>{const a=new Date();a.setHours(0,0,0,0);if(per==='tomorrow')a.setDate(a.getDate()+1);let b=new Date(a);
    if(per==='today'||per==='tomorrow')b.setDate(b.getDate()+1);else{const ws=weekStart(per==='next'?1:0);if(per==='next')a.setTime(ws.getTime());b=new Date(ws);b.setDate(b.getDate()+7)}
    return [Math.max(a.getTime(),Date.now()),b.getTime(),a.getTime(),b.getTime()]};
  async function draw(){
    try{await document.fonts.load('300 120px Oswald');await document.fonts.load('600 40px Manrope')}catch(e){}
    const [s,e,a,b]=range();const groups=groupByDay(freeSlots(d,p,s,e));
    const W=1080,H=1920;x.clearRect(0,0,W,H);
    if(style==='photo'&&photo){const sc=Math.max(W/photo.width,H/photo.height);x.drawImage(photo,(W-photo.width*sc)/2,(H-photo.height*sc)/2,photo.width*sc,photo.height*sc);const g=x.createLinearGradient(0,H*.3,0,H);g.addColorStop(0,'rgba(10,20,25,0)');g.addColorStop(.45,'rgba(10,20,25,.55)');g.addColorStop(1,'rgba(10,20,25,.85)');x.fillStyle=g;x.fillRect(0,0,W,H)}
    else{const g=x.createLinearGradient(0,0,0,H);if(style==='ink'){g.addColorStop(0,'#1f3a44');g.addColorStop(1,'#0b161c')}else{g.addColorStop(0,'#f6fbfb');g.addColorStop(1,'#bfe6e1')}x.fillStyle=g;x.fillRect(0,0,W,H);
      x.font='italic 700 200px Georgia';x.fillStyle=style==='ink'?'rgba(255,255,255,.05)':'rgba(20,35,43,.05)';x.fillText('π',80,330);x.fillText('√',760,520);x.fillText('∑',120,1650);x.fillText('x²',700,1820)}
    const light=style!=='mint';const ink=light?'#ffffff':'#14232b',mu=light?'rgba(255,255,255,.75)':'#4b6470';
    const lines=groups.reduce((n,g)=>n+1+Math.ceil(g.length/4),0);
    let y=Math.max(260,H-260-lines*86-260);
    x.fillStyle=ink;x.font=`300 ${title.length>14?110:140}px Oswald, "Arial Narrow", sans-serif`;x.fillText(title.toUpperCase(),90,y);y+=70;
    x.font='500 40px Manrope, sans-serif';x.fillStyle=mu;const e1=new Date(b-1);x.fillText(`{ ${new Date(a).getDate()} ${MONTHS[new Date(a).getMonth()]}${b-a>864e5?' — '+e1.getDate()+' '+MONTHS[e1.getMonth()]:''} }`,90,y);y+=50;
    x.strokeStyle=light?'rgba(255,255,255,.4)':'rgba(20,35,43,.25)';x.lineWidth=2;x.beginPath();x.moveTo(90,y);x.lineTo(W-90,y);x.stroke();y+=80;
    if(!groups.length){x.font='600 56px Manrope, sans-serif';x.fillStyle=ink;x.fillText('Всё занято 🙌',90,y);y+=90}
    groups.forEach(g=>{x.font='500 34px Manrope, sans-serif';x.fillStyle=mu;x.fillText(dayLabel(g[0]),90,y);y+=62;x.font='600 66px Manrope, sans-serif';x.fillStyle=ink;
      for(let i=0;i<g.length;i+=4){x.fillText(g.slice(i,i+4).map(hm).join(' / '),90,y);y+=86}y+=24});
    x.font='600 34px Manrope, sans-serif';x.fillStyle=mu;x.fillText(`Запись: ${SITE}/${p.slug}`,90,H-150);x.font='500 28px Manrope, sans-serif';x.fillText(`${App.name()} · ${SCHOOL}`,90,H-100);
  }
  draw();
  $$('[data-per]',m).forEach(b=>b.onclick=()=>{per=b.dataset.per;$$('[data-per]',m).forEach(y=>y.classList.toggle('on',y===b));draw()});
  $$('[data-st]',m).forEach(b=>b.onclick=()=>{if(b.dataset.st==='photo'&&!photo){$('#stF',m).click();return}style=b.dataset.st;$$('[data-st]',m).forEach(y=>y.classList.toggle('on',y===b));draw()});
  $('#stF',m).onchange=async e=>{const f=e.target.files[0];if(!f)return;const src=await readImage(f,1600);photo=new Image();photo.onload=()=>{style='photo';$$('[data-st]',m).forEach(y=>y.classList.toggle('on',y.dataset.st==='photo'));draw()};photo.src=src};
  $('#stT',m).oninput=e=>{title=e.target.value||'СВОБОДНОЕ ВРЕМЯ';draw()};
  $('#stDl',m).onclick=()=>download(`qed-okna-${dayKey(Date.now())}.png`,c.toDataURL('image/png'));
  $('#stLink',m).onclick=()=>copy(pubURL(p),'Ссылка на запись скопирована — вставьте стикером «Ссылка» в Instagram');
  $('#stSh',m).onclick=()=>c.toBlob(async bl=>{const f=new File([bl],'okna.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:'Запись: '+pubURL(p)})}catch(e){}}else{download('qed-okna.png',c.toDataURL('image/png'));toast('Картинка скачана — добавьте её в сторис')}});
}

/* ===================== ИМПОРТ УЧЕНИКОВ ===================== */
function parseStudents(txt){
  return txt.replace(/\r/g,'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{
    const cells=l.split(/\t|;|,(?=\s*[^\d\s])|\s{2,}/).map(c=>c.trim()).filter(Boolean);
    const s={id:uid(),first:'',last:'',phone:'',parentPhone:'',grade:'',price:'',payMode:'lesson',payDay:'',payments:[],created:Date.now(),email:'',schedule:''};
    const phones=[];let name='';
    cells.forEach(c=>{const dg=c.replace(/\D/g,'');
      if(/@/.test(c))s.email=c.toLowerCase();
      else if(dg.length>=10&&dg.length<=12&&/^[\d\s()+\-]+$/.test(c))phones.push(normPhone(c));
      else if(/класс|^\d{1,2}\s*кл/i.test(c)||/^(1[01]|[1-9])$/.test(c))s.grade=/класс/i.test(c)?c:c.replace(/\D/g,'')+' класс';
      else if(/^\d[\d\s]{2,}$/.test(c)&&+dg>=500)s.price=+dg;
      else if(!name&&/[a-zа-яёәғқңөұүһі]/i.test(c))name=c});
    const w=name.split(/\s+/);if(w.length>=2){s.last=w[0];s.first=w.slice(1).join(' ')}else s.first=name;
    s.phone=phones[0]||'';s.parentPhone=phones[1]||'';
    return s}).filter(s=>s.first||s.last);
}
function openImport(){
  const can='contacts' in navigator&&'ContactsManager' in window;
  const m=modal(`<div class="mh"><h3>📥 Импорт учеников</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted">Перенесите учеников из Excel, Google Таблиц, заметок или контактов телефона — за пару минут.</p>
   <div class="grid3" style="margin:12px 0"><label class="card pick">📋<b>Из Excel</b><div class="small muted">скопируйте строки и вставьте ниже</div></label>
    <label class="card pick">📄<b>CSV-файл</b><div class="small muted">Excel → «Сохранить как CSV»</div><input type="file" id="imF" accept=".csv,.txt,text/csv" hidden></label>
    <button class="card pick" id="imC" ${can?'':'disabled title="Доступно в Chrome на Android"'}>📱<b>Контакты</b><div class="small muted">${can?'выбрать в телефоне':'только Android'}</div></button></div>
   <textarea class="inp" id="imTx" rows="6" placeholder="Иванов Арман	+7 701 111 22 33	+7 702 444 55 66	9 класс	5000&#10;Серикова Дана	87015556677	11 класс"></textarea>
   <p class="small muted" style="margin-top:4px">Порядок колонок любой: имя, телефон ученика, телефон родителя, класс, цена. Платформа сама распознает.</p>
   <div id="imPv"></div></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn" id="imChk">Проверить</button><button class="btn pri" id="imGo" disabled>Добавить</button></div>`,{wide:true});
  let rows=[];
  const show=()=>{rows=parseStudents($('#imTx',m).value);
    $('#imPv',m).innerHTML=rows.length?`<div class="ttl" style="margin-top:12px">Найдено: ${rows.length}</div><div style="max-height:260px;overflow:auto"><table class="table"><thead><tr><th></th><th>Ученик</th><th>Телефон</th><th>Родитель</th><th>Класс</th><th>Цена</th></tr></thead><tbody>${rows.map((s,i)=>{const dup=App.data.students.some(x=>s.phone&&normPhone(x.phone)===s.phone);return `<tr><td><input type="checkbox" data-r="${i}" ${dup?'':'checked'}></td><td><b>${esc(stuName(s))}</b>${dup?' <span class="pill am">уже есть</span>':''}</td><td class="small">${s.phone?fmtPhone(s.phone):'—'}</td><td class="small">${s.parentPhone?fmtPhone(s.parentPhone):'—'}</td><td class="small">${esc(s.grade)}</td><td class="small">${s.price?money(s.price):''}</td></tr>`}).join('')}</tbody></table></div>`:'<p class="fb no">Не удалось распознать строки.</p>';
    $('#imGo',m).disabled=!rows.length};
  $('#imChk',m).onclick=show;
  $('#imF',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{$('#imTx',m).value=r.result;show()};r.readAsText(f)};
  const cb=$('#imC',m);if(can)cb.onclick=async()=>{try{const cs=await navigator.contacts.select(['name','tel'],{multiple:true});$('#imTx',m).value=cs.map(c=>`${(c.name||[''])[0]}\t${(c.tel||[''])[0]}`).join('\n');show()}catch(e){}};
  $('#imGo',m).onclick=()=>{const pick=rows.filter((_,i)=>{const c=$(`[data-r="${i}"]`,m);return c&&c.checked});
    if(!pick.length){toast('Отметьте учеников');return}
    const lim=App.isPro()?Infinity:LIMITS.students-App.data.students.filter(s=>!s.isTest).length;
    if(pick.length>lim){toast(`На бесплатном тарифе можно добавить ещё ${Math.max(0,lim)}. Оформите подписку для безлимита`);openSubscription();return}
    App.data.students.push(...pick);App.save();m.close();toast(`Добавлено учеников: ${pick.length} ✓`);route()};
}

/* ===================== КАБИНЕТ УЧЕНИКА ===================== */
function myInbox(){
  const out=[];
  linkedTeachers().forEach(({t,d,s})=>(d.homework||[]).filter(h=>h.studentId===s.id).forEach(h=>out.push({...h,tid:t.id,teacher:App.name(t)})));
  return out.sort((a,b)=>b.created-a.created);
}
function nextLessonCard(links,forParent){
  const now=Date.now();let best=null;
  links.forEach(({t,d,s})=>(d.events||[]).filter(e=>e.type==='lesson'&&e.studentId===s.id&&e.start+e.dur*6e4>now).forEach(e=>{if(!best||e.start<best.e.start)best={e,t,s,d}}));
  if(!best)return '';
  const {e,t,s}=best;const zl=zoomOf(e,s,t);const st=new Date(e.start);const live=e.start<=now+10*6e4;
  return `<div class="card glass nextl ${live?'live':''}"><div class="nl-date"><b>${st.getDate()}</b><span>${MONTHS[st.getMonth()].slice(0,3)}</span></div><div class="grow"><div class="eyebrow">${live?'● Сейчас':'Следующее занятие'}</div><h3>${WD[(st.getDay()+6)%7]}, ${pad(st.getHours())}:${pad(st.getMinutes())}${forParent?' · '+esc(s.first||''):''}</h3><div class="small muted">${esc(App.name(t))}${e.topic?' · '+esc(e.topic):''} · ${e.dur} мин</div></div>
   ${zl&&!forParent?`<a class="btn pri" href="${esc(zl)}" target="_blank" rel="noopener">🎥 Войти в Zoom</a>`:''}<button class="btn" data-evinfo="${e.id}" data-tid="${t.id}" data-sid="${s.id}">⇄ Перенести</button></div>`;
}
function bindNextLesson(v){$$('[data-evinfo]',v).forEach(b=>b.onclick=()=>{const e=allEvents().find(x=>x.id===b.dataset.evinfo);if(e)requestReschedule(e)})}
VIEWS.mytasks=v=>{
  const list=myInbox();const now=Date.now();
  const links=linkedTeachers();
  const todo=list.filter(h=>h.status==='assigned');
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Кабинет ученика</div><h1 class="ptitle">Привет, ${esc(App.user.first||'')}!</h1><div class="muted">${todo.length?`Нужно сделать: ${todo.length}`:'Все задания сданы — так держать 🦒'}</div></div><span class="grow"></span><button class="btn pri" onclick="App.go('mathfort')">🏰 MathFort 9</button></div>
   ${nextLessonCard(links,false)}
   ${list.length?`<div class="tlist" style="margin-top:14px">${list.map((h,i)=>{const late=h.status==='assigned'&&h.deadline&&h.deadline<now;return `<div class="card glass tcard reveal" style="animation-delay:${i*50}ms"><div class="row sp"><span class="pill ${late?'no':HW_ST[h.status][1]}">${late?'Просрочено':h.status==='assigned'?(h.returned?'На доработку':'Нужно сделать'):h.status==='submitted'?'На проверке':'Проверено'}</span><span class="small muted">${h.deadline?'до '+fmtDate(h.deadline):''}</span></div>
      <h4>${esc(hwTitle(h))}</h4><div class="small muted">от ${esc(h.teacher)} · ${[h.test?'🧪 тест':'',h.files&&h.files.length?`📎 ${h.files.length} файл.`:''].filter(Boolean).join(' · ')||'задание'}</div>
      ${h.grade?`<div class="grade">Оценка: <b>${esc(h.grade)}</b></div>`:''}${h.comment?`<div class="solbox small">💬 ${esc(h.comment)}</div>`:''}
      <div class="acts"><button class="btn ${h.status==='assigned'?'pri':''}" data-do="${h.id}">${h.status==='assigned'?'▶ Выполнить':'Открыть'}</button></div></div>`}).join('')}</div>`
   :`<div class="card glass" style="margin-top:14px">${empty('Заданий пока нет',links.length?'Учитель ещё не выдал домашних заданий.':'Попросите учителя добавить вас с email <b>'+esc(App.user.email)+'</b> — тогда задания и расписание появятся здесь.',`<button class="btn pri" onclick="App.go('mathfort')">Открыть MathFort 9</button>`)}</div>`}`;
  bindNextLesson(v);
  $$('[data-do]',v).forEach(b=>b.onclick=()=>doHomework(list.find(x=>x.id===b.dataset.do)));
};
function doHomework(h){
  const editable=h.status==='assigned';
  const sub=h.submission;
  const m=modal(`<div class="mh"><h3>${esc(hwTitle(h))}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="small muted" style="margin-bottom:8px">от ${esc(h.teacher)}${h.deadline?` · сдать до ${fmtDate(h.deadline)}`:''}</div>
   ${h.note?`<div class="solbox" style="white-space:pre-wrap;margin-top:0">${esc(h.note)}</div>`:''}
   ${filesHTML(h.files)}
   ${h.test?`<div class="card" style="padding:14px;margin-top:12px;display:flex;align-items:center;gap:12px"><div style="font-size:1.6rem">🧪</div><div class="grow"><b>Тест · ${h.test.questions.length} заданий</b><div class="small muted">${h.result?`Пройден: ${h.result.correct}/${h.result.total}`:'Проверяется автоматически'}</div></div>${!h.result&&editable?'<button class="btn pri" id="dhTest">Пройти тест</button>':''}</div>`:''}
   ${h.videos&&h.videos.length?`<div class="ttl" style="margin-top:14px">🎥 Объяснение учителя</div>${circlesHTML(h.videos)}`:''}
   ${h.comment?`<div class="fb ${h.status==='checked'?'ok':'am'}">💬 Учитель: ${esc(h.comment)}${h.grade?` · Оценка: ${esc(h.grade)}`:''}</div>`:''}
   <div class="ttl" style="margin-top:16px">Мой ответ</div>
   ${editable?`<textarea class="inp" id="dhText" rows="3" placeholder="Ответы и комментарий (необязательно)">${esc(sub&&sub.text||'')}</textarea><div id="dhFiles" style="margin-top:10px"></div><div class="row" style="margin-top:10px"><div id="dhCirc"></div><button class="btn" id="dhRec" type="button">🎥 Записать кружочек — вопрос или решение</button></div>
     <p class="small muted" style="margin-top:6px">Прикрепите решение одним PDF-файлом или фото страниц тетради (можно несколько). На телефоне можно сразу сфотографировать.</p>`
    :sub?`${sub.text?`<div class="solbox" style="white-space:pre-wrap;margin-top:0">${esc(sub.text)}</div>`:''}${filesHTML(sub.files)}${circlesHTML(sub.videos)}<div class="small muted">Отправлено ${fmtDT(sub.at)}</div>`:'<p class="muted small">Ответ отправлен через тест.</p>'}</div>
   <div class="mf"><button class="btn" data-close>Закрыть</button>${editable?'<button class="btn pri" id="dhSend">Отправить учителю</button>':''}</div>`,{wide:true});
  bindFiles(m);bindCircles(m);
  const fp=editable?filePicker(m,'#dhFiles',{label:'📷 Прикрепить решение: PDF или фото'}):null;
  const myVids=[];const rb=$('#dhRec',m);if(rb)rb.onclick=async()=>{const f=await recordCircle('Вопрос учителю');if(!f)return;myVids.push(f);$('#dhCirc',m).innerHTML=circlesHTML(myVids);bindCircles(m)};
  const tb=$('#dhTest',m);if(tb)tb.onclick=()=>{m.close();play({title:hwTitle(h),questions:h.test.questions,files:h.test.files,mode:'test',retry:false,onFinish:res=>{
    deliverResult(h.tid,h.id,res,App.name(),true);
    App.data.results.unshift({id:uid(),title:hwTitle(h),res,from:h.teacher,hw:h.id,at:Date.now()});App.save();
    return '<div class="fb ok">Тест сохранён ✓ Теперь можно прикрепить решение и отправить задание.</div>'},onClose:()=>{route();const nh=myInbox().find(x=>x.id===h.id);if(nh)doHomework(nh)}})};
  const sb=$('#dhSend',m);if(sb)sb.onclick=async()=>{
    const text=$('#dhText',m).value.trim();
    if(!text&&!fp.files.length&&!myVids.length&&!(h.test&&h.result)){toast('Напишите ответ, прикрепите файл/фото или запишите кружочек');return}
    if(h.test&&!h.result&&!confirm('Тест ещё не пройден. Отправить без теста?'))return;
    sb.disabled=true;sb.textContent='Отправляю…';
    const files=await saveFiles(fp.files);
    const d=store.get('data:'+h.tid,null);const hh=d&&d.homework.find(x=>x.id===h.id);
    if(!hh){toast('Задание не найдено у учителя');return}
    hh.submission={text,files,videos:myVids,at:Date.now()};hh.status='submitted';hh.submitted=Date.now();
    saveTeacherData(h.tid,d);m.close();toast('Отправлено учителю ✓');route();
  };
}
VIEWS.results=v=>{
  const r=App.data.results;const s=mfStats();
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Прогресс</div><h1 class="ptitle">Мои результаты</h1></div></div>
   <div class="kpis"><div class="kpi"><b>${r.length}</b><span>выполнено работ</span></div><div class="kpi"><b>${r.length?Math.round(r.reduce((a,x)=>a+x.res.correct/Math.max(1,x.res.total),0)/r.length*100):0}%</b><span>средний результат</span></div><div class="kpi"><b>${s.correct}</b><span>верных в MathFort 9</span></div><div class="kpi"><b>${SYMBOLS.filter(x=>s.correct>=x[3]).length}/13</b><span>символов</span></div></div>
   ${r.length>1?`<div class="card glass"><div class="ttl">Динамика</div>${sparkline(r.slice(0,12).reverse().map(x=>Math.round(x.res.correct/Math.max(1,x.res.total)*100)))}</div>`:''}
   <div class="card glass">${r.length?r.map(x=>`<div class="row lrow"><b>${fmtDT(x.at)}</b><span class="grow">${esc(x.title)} <span class="small muted">· ${esc(x.from||'')}</span></span><span class="pill">${x.res.correct}/${x.res.total}</span></div>`).join(''):empty('Пока нет результатов','Выполните домашнее задание или потренируйтесь в MathFort 9')}</div>`;
};

/* ===================== КАБИНЕТ РОДИТЕЛЯ ===================== */
VIEWS.family=v=>{
  const kids=linkedChildren();
  if(!kids.length){v.innerHTML=`<div class="phead"><div><div class="eyebrow">Кабинет родителя</div><h1 class="ptitle">Здравствуйте, ${esc(App.user.first||'')}!</h1></div></div>
    <div class="card glass">${empty('Пока здесь пусто',`Попросите учителя указать ваш номер <b>${fmtPhone(App.user.phone)}</b> в карточке ребёнка — после этого вы увидите посещаемость, домашние задания, оценки и день оплаты.`)}</div>`;return}
  const idx=Math.min(App.kid||0,kids.length-1);const {t,d,s}=kids[idx];
  const st=stuStats(s,d);const now=Date.now();
  const hw=(d.homework||[]).filter(h=>h.studentId===s.id).sort((a,b)=>b.created-a.created);
  const ls=lessonsOf(s,d);const past=ls.filter(e=>e.start<now).reverse();
  const np=nextPayDate(s);const amt=s.payMode==='month'?(+s.price||0):Math.max(0,-st.balance);const pk=packInfo(s,d);
  const late=h=>h.status==='assigned'&&h.deadline&&h.deadline<now;
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Кабинет родителя</div><h1 class="ptitle">${esc(stuName(s))}</h1><div class="muted">${esc([s.grade,s.goal].filter(Boolean).join(' · '))} · учитель ${esc(App.name(t))}</div></div><span class="grow"></span>
    ${kids.length>1?`<div class="seg">${kids.map((k,i)=>`<button data-kid="${i}" class="${i===idx?'on':''}">${esc(k.s.first||'Ребёнок')}</button>`).join('')}</div>`:''}<button class="btn" id="fMsg">💬 Написать учителю</button></div>
   ${window.gameChildBlock?gameChildBlock(t,d,s):''}${nextLessonCard([kids[idx]],true)}
   <div class="kpis big" style="margin-top:14px">
    <div class="kpi"><b>${st.attPct==null?'—':st.attPct+'%'}</b><span>посещаемость</span></div>
    <div class="kpi ${st.absent?'bad':''}"><b>${st.absent}</b><span>пропусков</span></div>
    <div class="kpi"><b>${st.hwDone}/${st.hwAll}</b><span>ДЗ сдано</span></div>
    <div class="kpi ${hw.some(late)?'bad':''}"><b>${hw.filter(late).length}</b><span>просрочено</span></div></div>
   <div class="grid2">
    <div class="card glass"><div class="ttl">💳 Оплата</div>
     ${pk?`<div class="paybox"><div><div class="small muted">Пакет занятий</div><b class="big">${pk.cur} из ${pk.N}</b></div><div><div class="small muted">${pk.asked?'К оплате':'Стоимость пакета'}</div><b class="big" ${pk.asked?'style="color:#dc2626"':''}>${(+pk.price).toLocaleString('ru')} ₸</b></div></div>
      <div style="margin:6px 0">${[...Array(pk.N)].map((_,i)=>`<i style="display:inline-block;width:14px;height:14px;border-radius:50%;margin:1px;background:${i<pk.cur?'#7c3aed':'#e5e7eb'}"></i>`).join('')}</div>
      ${pk.asked?`<p class="fb bad" style="margin:6px 0">Пакет завершён — учитель напоминает об оплате следующего пакета.${d.profile&&d.profile.kaspi&&d.profile.kaspi.phone?`<br>Kaspi: <b>${fmtPhone(d.profile.kaspi.phone)}</b>${d.profile.kaspi.name?' ('+esc(d.profile.kaspi.name)+')':''}`:''}</p>`:''}
      <div class="row lrow"><span class="grow small muted">Оплачено всего</span><b>${st.paid.toLocaleString('ru')} ₸</b></div>`:`<div class="paybox"><div><div class="small muted">Следующий день оплаты</div><b class="big">${np?`${np.getDate()} ${MONTHS[np.getMonth()]}`:'не указан'}</b></div><div><div class="small muted">${s.payMode==='month'?'Сумма в месяц':'К оплате'}</div><b class="big">${amt?amt.toLocaleString('ru')+' ₸':'—'}</b></div></div>
     <div class="row lrow"><span class="grow small muted">${s.payMode==='month'?'Фиксированная оплата в месяц':'Стоимость занятия'}</span><b>${s.price?(+s.price).toLocaleString('ru')+' ₸':'—'}</b></div>
     <div class="row lrow"><span class="grow small muted">Оплачено всего</span><b>${st.paid.toLocaleString('ru')} ₸</b></div>
     <div class="row lrow"><span class="grow small muted">Баланс</span><b style="color:${st.balance<0?'var(--no)':'var(--ok)'}">${st.balance<0?'долг '+(-st.balance).toLocaleString('ru'):st.balance.toLocaleString('ru')} ₸</b></div>
     <p class="small muted" style="margin-top:8px">Напоминание придёт за день и в день оплаты.</p>`}</div>
    <div class="card glass"><div class="ttl">📅 Посещаемость</div>${past.length?past.slice(0,10).map(e=>`<div class="row lrow"><b style="width:130px">${fmtDT(e.start)}</b><span class="grow small">${esc(e.topic||'Занятие')}</span>${attPill(e)}</div>`).join(''):'<p class="muted small">Занятий ещё не было.</p>'}</div></div>
   <div class="card glass"><div class="ttl">📝 Домашние задания</div>${hw.length?`<table class="table"><thead><tr><th>Задание</th><th>Выдано</th><th>Срок</th><th>Статус</th><th>Оценка</th></tr></thead><tbody>${hw.map(h=>`<tr><td><b>${esc(hwTitle(h))}</b>${h.comment&&h.status==='checked'?`<div class="small muted">💬 ${esc(h.comment)}</div>`:''}</td><td class="small">${fmtDate(h.created)}</td><td class="small">${h.deadline?fmtDate(h.deadline):'—'}</td><td><span class="pill ${late(h)?'no':HW_ST[h.status][1]}">${late(h)?'Просрочено':h.status==='assigned'?'Не сдано':h.status==='submitted'?'На проверке':'Проверено'}</span></td><td><b>${esc(h.grade||'—')}</b></td></tr>`).join('')}</tbody></table>`:'<p class="muted small">Заданий пока нет.</p>'}</div>`;
  $$('[data-kid]',v).forEach(b=>b.onclick=()=>{App.kid=+b.dataset.kid;VIEWS.family(v)});
  $('#fMsg',v).onclick=()=>{App.chat='c:'+t.id+':'+s.id;App.go('messages')};
  bindNextLesson(v);
  showTip('fam','Здесь видно всё о занятиях ребёнка: посещаемость, домашние задания с оценками и день оплаты. Если нужно перенести занятие — нажмите «⇄ Перенести».');
};

/* ===================== ГЛАВНАЯ (для гостей) ===================== */
/* Главная для гостей: продукт видно сразу, задачу можно решить до регистрации */
const LAND_TABS=[
  {k:'teacher',t:'Учителю',img:'img/teacher.webp',alt:'Список учеников: проведённые уроки и оплата',h:'Все ученики на одном экране',li:['Видно, сколько уроков проведено с каждым','Счётчик пакета подскажет, когда занятия закончились','Онлайн-урок начинается одной кнопкой']},
  {k:'student',t:'Ученику',img:'img/student.webp',alt:'Мой герой: уровень, сундуки и гардероб',h:'Герой растёт вместе с учеником',li:['Опыт за уроки, домашние задания и тренировки','Сундуки за серию уроков без пропусков','Задания и сроки в одном списке']},
  {k:'parent',t:'Родителю',img:'img/parent.webp',alt:'Кабинет родителя: посещаемость и оплата',h:'Родитель спокоен и в курсе',li:['Посещаемость, домашние задания и оценки','Сколько занятий прошло и сколько оплачено','Перенос занятия можно попросить в кабинете']}];
const LAND_TRY=[['tri3','Внешний угол'],['par1','Излом'],['circ1','Окружность']];
VIEWS.home=v=>{
  const go=id=>{const e=document.getElementById(id);if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
  const prog=[[I.gen,'Генератор','вариантов','Варианты из банка MathFort 9 за минуту — с ключом и печатью.','generator'],[I.hw,'Домашние','задания','PDF, тесты и задачи. Ученик присылает решение фото или файлом.','mytasks'],[I.tests,'Геометрия','7–9 класс','Вспомогательные линии: задачи с чертежами, подсказками и рабочей тетрадью.','geometry'],[I.stu,'Кабинет','родителя','Пропуски, оценки и день оплаты — с уведомлениями.','family']];
  const mon=new Date().getMonth(),winter=mon===11||(mon===0&&new Date().getDate()<=15);
  const plans=[['','Бесплатно','0 ₸','без срока',['До {n} учеников'.replace('{n}',LIMITS.students),'Доска и видеоурок','Кабинеты ученика и родителя','Пробный вариант MathFort 9 и одна тема геометрии']],
   ['month',PLANS.month.name,PLANS.month.price,PLANS.month.sub,['Ученики, доски и тесты без ограничений','Генератор и весь MathFort 9']],
   ['year',PLANS.year.name,PLANS.year.price,PLANS.year.sub,['Всё, что в месячном тарифе','Выгоднее, чем платить каждый месяц']],
   ['premium',PLANS.premium.name,PLANS.premium.price,'на 12 месяцев',['Всё из подписки','Вся геометрия и интерактивы','Рабочие листы и тетради в PDF']]];
  const faq=[['Как ученик попадёт на урок?','Вы нажимаете «Урок» рядом с его именем. В кабинете ученика появляется кнопка «Войти на урок». Можно и просто отправить ссылку в WhatsApp.'],
   ['Нужно ли что-то устанавливать?','Нет. Платформа открывается в браузере на компьютере, планшете и телефоне. На доске можно писать пером графического планшета.'],
   ['Как оплатить подписку?','Выберите тариф и напишите нам в WhatsApp. После оплаты через Kaspi вы получите код активации.'],
   ['Можно ли добавить свои задания?','Да. Создавайте карточки и тесты, вставляйте задания текстом или загружайте PDF и фото.']];
  v.innerHTML=`<header class="ltop"><a class="llogo" href="#/home"><span class="lg">∎</span><span class="brand">QED</span><small>Math Space</small></a>
     <nav>${[['l-roles','Кабинеты'],['l-try','Попробовать'],['l-price','Цены'],['l-faq','Вопросы']].map(([k,t])=>`<button data-to="${k}">${t}</button>`).join('')}</nav>
     <button class="lin" data-login>Войти</button><button class="btn pri" data-reg>Регистрация</button></header>
   <section class="hero lhero"><div class="hero-scene">${sceneSVG()}</div>${winter?'<div class="lsnow" aria-hidden="true"></div>':''}
    <div class="hero-in reveal"><h1 class="display">Математика<br>на высоте</h1>
     <p class="lead">Видеоурок, доска, домашние задания и оплата в одном окне. Для репетиторов, учеников и родителей.</p>
     <div class="row"><button class="btn pri big" data-reg>Начать бесплатно <span class="arr">→</span></button><button class="btn glassbtn big" data-to="l-try">Решить задачу</button></div>
     <p class="lauth"><span>Автор платформы</span> <b>${AUTHOR}</b></p></div>
    <div class="lshow reveal" style="--d:120ms"><div class="lgir">${giraffe({cls:'gir-wave'})}</div>
     <div class="cmpr" style="--x:52%"><img src="img/teacher.webp" width="1360" height="850" alt="Кабинет учителя: список учеников"><img class="over" src="img/board.webp" width="1360" height="850" alt="Доска: решение уравнения и чертёж треугольника">
      <span class="lb1">Доска</span><span class="lb2">Кабинет</span><i class="cbar"><b>‹ ›</b></i><input type="range" min="0" max="100" value="52" aria-label="Сравнить кабинет и доску"></div></div>
   </section>
   <section class="lsec" id="l-roles"><div class="lroles"><div class="lr-txt"><h2 class="display sm">Один урок,<br>три кабинета</h2>
      <div class="seg" role="tablist">${LAND_TABS.map((t,i)=>`<button role="tab" data-lt="${i}">${t.t}</button>`).join('')}</div><div id="lrBody"></div></div>
     <div class="lr-img"><img id="lrImg" width="1360" height="850" alt=""></div></div></section>
   <section class="lsec ltry" id="l-try"><div class="lt-txt"><h2 class="display sm">Решите задачу<br>прямо сейчас</h2><p>Регистрация не нужна. Не получается? Нажмите «Подсказка», и на чертеже появится дополнительная линия.</p>
      <p class="muted">Числа каждый раз новые, поэтому списать ответ у соседа не выйдет.</p></div><div class="card lt-card" id="ltCard"></div></section>
   <section class="progs"><div class="progs-head"><h2 class="display sm">Всё для<br><i>занятий</i></h2><p class="muted">Учитель ведёт, ученик решает, родитель спокоен.</p></div>
    <div class="blobs">${prog.map(([ic,a,b,t],i)=>`<div class="blob" role="button" tabindex="0" style="--d:${i*120}ms"><div class="bic">${ic}</div><h3>${a}<br>${b}</h3><p>${t}</p><span class="circ">→</span></div>`).join('')}</div></section>
   <section class="lsec" id="l-price"><h2 class="display sm">Начните бесплатно</h2><p class="muted lsub">Платить нужно, только когда учеников станет больше или понадобятся все материалы.</p>
    <div class="lplans">${plans.map(([k,n,pr,sub,li])=>`<div class="lplan ${k==='premium'?'top':''}"><h3>${n}</h3><div class="pr">${pr}</div><small>${sub}</small><ul>${li.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn ${k==='premium'?'pri':''}" ${k?`data-plan="${k}"`:'data-reg'}>${k?'Выбрать':'Начать бесплатно'}</button></div>`).join('')}</div></section>
   <section class="lsec lfaq" id="l-faq"><h2 class="display sm">Вопросы</h2><div>${faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
   <section class="cta"><div><h2 class="display sm">Готовы к<br>экзамену?</h2><p class="muted">MathFort 9: ${MF_TOTAL} заданий, экзамен 2024–2025 и сборник с решениями.</p></div><button class="btn pri big" onclick="App.go('mathfort')">Открыть MathFort 9 <span class="arr">→</span></button></section>`;
  const reg=r=>openAuth('reg','Создайте аккаунт — это бесплатно',r);
  $$('[data-reg]',v).forEach(b=>b.onclick=()=>reg('teacher'));$$('[data-login]',v).forEach(b=>b.onclick=()=>openAuth('login'));
  $$('[data-to]',v).forEach(b=>b.onclick=()=>go(b.dataset.to));$$('[data-plan]',v).forEach(b=>b.onclick=()=>openSubscription(b.dataset.plan));
  $$('.blob',v).forEach((b,i)=>{b.onclick=()=>i===0?App.go('generator'):i===2?App.go('geometry'):reg(i===3?'parent':'teacher');b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();b.onclick()}}});
  const cm=$('.cmpr',v);$('input',cm).oninput=e=>cm.style.setProperty('--x',e.target.value+'%');
  const tab=i=>{const t=LAND_TABS[i];$$('[data-lt]',v).forEach((b,j)=>{b.classList.toggle('on',i===j);b.setAttribute('aria-selected',i===j)});
    $('#lrBody',v).innerHTML=`<h3>${t.h}</h3><ul>${t.li.map(x=>`<li>${x}</li>`).join('')}</ul><button class="btn">Создать кабинет <span class="arr">→</span></button>`;$('#lrBody .btn',v).onclick=()=>reg(t.k);
    const im=$('#lrImg',v);im.src=t.img;im.alt=t.alt};
  $$('[data-lt]',v).forEach((b,i)=>b.onclick=()=>tab(i));tab(0);
  landTry($('#ltCard',v),0);
};
function landTry(box,i){
  if(!box||!box.isConnected)return;
  if(!window.QED_GEO){setTimeout(()=>landTry(box,i),150);return} // geometry.js загружается после app.js
  const I=QED_GEO.inst(LAND_TRY[i][0]);let bad=0;box.classList.remove('aux');
  box.innerHTML=`<div class="seg">${LAND_TRY.map(([,t],j)=>`<button data-q="${j}" class="${i===j?'on':''}">${t}</button>`).join('')}</div>
   <div class="lt-fig">${QED_GEO.render(I.sc,{aux:'toggle'})}</div><p class="lt-q">${I.text}</p>
   <form class="row"><input class="inp" inputmode="decimal" autocomplete="off" placeholder="Ваш ответ" aria-label="Ваш ответ"><button class="btn pri">Проверить</button></form>
   <div class="lt-fb" role="status"></div><div class="row"><button class="btn sm" data-h>💡 Подсказка</button><button class="btn sm" data-n>↻ Другие числа</button></div>`;
  const fb=$('.lt-fb',box),hint=()=>{box.classList.add('aux')};
  $$('[data-q]',box).forEach(b=>b.onclick=()=>landTry(box,+b.dataset.q));$('[data-n]',box).onclick=()=>landTry(box,i);
  $('[data-h]',box).onclick=()=>{hint();fb.className='lt-fb hint';fb.innerHTML=I.hint;typeset(fb)};
  $('form',box).onsubmit=e=>{e.preventDefault();const a=$('.inp',box).value.trim();if(!a)return;
    if(QED_GEO.checkG(I,a)){hint();fb.className='lt-fb ok';fb.innerHTML='<b>Верно!</b> <span>Так же проверяются домашние задания.</span>'}
    else{bad++;fb.className='lt-fb no';if(bad>1){hint();fb.innerHTML=`<b>Пока нет.</b> <span>${I.hint}</span>`;typeset(fb)}else fb.innerHTML='<b>Пока нет.</b> <span>Попробуйте ещё раз или откройте подсказку.</span>'}};
  typeset(box);
}
function sceneSVG(){
  return `<svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
   <defs><linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4fbfb"/><stop offset="1" stop-color="#d7eceb"/></linearGradient>
   <linearGradient id="m1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#cfe3e6"/><stop offset="1" stop-color="#8fb3ba"/></linearGradient>
   <linearGradient id="m2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef7f7"/><stop offset="1" stop-color="#a9c9cd"/></linearGradient>
   <linearGradient id="fog" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient></defs>
   <rect width="1200" height="520" fill="url(#sk)"/>
   <g class="mt far"><path d="M0 330 L120 250 L210 290 L330 170 L420 240 L520 150 L640 260 L760 190 L880 250 L1000 140 L1100 220 L1200 180 V520 H0Z" fill="url(#m2)" opacity=".7"/></g>
   <g class="mt"><path d="M0 400 L150 300 L240 340 L380 210 L470 290 L600 230 L700 320 L840 200 L930 270 L1050 180 L1200 300 V520 H0Z" fill="url(#m1)"/>
   <path d="M380 210 L410 245 L395 240 L372 262 L360 235Z M840 200 L870 236 L852 230 L835 250 L822 228Z M1050 180 L1080 214 L1063 210 L1046 232 L1034 206Z" fill="#fff" opacity=".9"/></g>
   <g class="fogs"><rect y="330" width="1200" height="190" fill="url(#fog)"/><ellipse class="f1" cx="300" cy="420" rx="380" ry="40" fill="#fff" opacity=".7"/><ellipse class="f2" cx="900" cy="440" rx="420" ry="46" fill="#fff" opacity=".75"/></g>
   <g class="syms" font-family="Georgia,serif" font-style="italic" fill="#14232b" opacity=".08"><text x="120" y="120" font-size="56">π</text><text x="560" y="90" font-size="48">√</text><text x="980" y="110" font-size="52">∑</text><text x="760" y="140" font-size="40">x²</text><text x="330" y="150" font-size="44">∞</text></g>
  </svg>`;
}

/* ===================== ПОМОЩЬ ===================== */
VIEWS.help=v=>{
  const items=[
   [I.gen,'Генератор','Соберите вариант из банка MathFort 9: выберите источник (тренировочные варианты или сборник) и блок — платформа подберёт задачи автоматически, или выбирайте вручную по номерам. Готовый вариант можно сохранить, распечатать с ключом ответов или сразу начать.'],
   [I.tests,'Тесты','Все сохранённые варианты в одном месте. Здесь же можно собрать свой тест вручную — кнопка «Собрать тест самостоятельно»: выбор ответа, короткий ответ или развёрнутое решение. Отсюда вариант отправляется как ДЗ, по ссылке или запускается на уроке.'],
   [I_LIB,'Библиотека (Премиум)','Рабочие тетради (PDF) и тренажёры (HTML-файл или ссылка) по классам и темам. Открывайте на уроке или задавайте ученику как домашнее задание.'],
   [I.board,'Видеокружочки и запись урока','Кружочек до 90 секунд записывается прямо на платформе: объяснение к домашнему заданию, к карточке или в сообщении. Ученик тоже может записать кружочек с вопросом. На «Доске» (доска автора: графики функций, лазерная указка, разные фоны) кнопка «● Начать запись» снимает доску, ваш голос и камеру в кружке — запись сохраняется в доске и отправляется ученику в сообщения.'],
   [I_CARDS,'Карточки','Ваш собственный банк заданий по темам. Формулы пишутся в LaTeX — кнопки над полем вставляют дроби, корни и степени, под полем сразу виден результат и подсвечиваются ошибки. Задания из Word или PDF можно вставить текстом — платформа сама разберёт номера, варианты и ответы. «Собрать тест» случайно выбирает нужное число заданий по каждой теме (можно сразу 2 варианта). «Тест по PDF / фото» — загрузите готовый вариант и отметьте ответы в бланке, ученик решает по файлу, проверка автоматическая.'],
   [I.lesson,'Уроки','Живой урок с мониторингом: таймер, прогресс каждого ученика по заданиям, ручная проверка ✓/✗ и добавление заданий прямо по ходу урока. Результаты сохраняются в карточках учеников.'],
   [I.hw,'Домашние задания','Задание — текст, PDF-файлы и/или тест. Ученик отвечает одним файлом с решением или фотографиями. Общий список работ учеников: что ждёт проверки, что не сдано, что проверено. Тестовые вопросы проверяются автоматически, развёрнутые задачи — вами. Результат приходит автоматически (если ученик в системе) или кодом, который ученик присылает после решения.'],
   [I.stu,'Ученики','Карточка каждого ученика: цель подготовки, расписание, история занятий и домашних заданий, учёт оплат и баланса, статистика по темам и динамика результатов. Группы помогают выдавать ДЗ сразу нескольким.'],
   [I.board,'Доска','Блокнот из листов: ручка, маркер, линии, фигуры, стрелки, текст, ластик, сетка. Листы сохраняются автоматически, каждый можно скачать картинкой и отправить ученику.'],
   [I.msg,'Сообщения','Переписка с учениками и новости платформы. Если ученик зарегистрирован с email из своей карточки — сообщения доходят прямо в его кабинет.'],
   [I_FAM,'Кабинет родителя','Укажите в карточке ученика телефон родителя и день оплаты, отправьте приглашение. Родитель входит по номеру телефона и видит посещаемость, пропуски, домашние задания с оценками и сумму к оплате. Напоминания об оплате приходят за день и в сам день.'],
   [I_BELL,'Уведомления','Сданные работы, запросы на перенос, дни оплаты, пропуски и занятия собираются автоматически. Позже те же уведомления будут приходить в Telegram-бот.'],
   [I.cal,'Календарь','Расписание всех занятий со ссылкой Zoom. После урока отметьте «Был / Пропуск / Отменено». Ученик и родитель могут заранее попросить перенос — вы подтверждаете или отклоняете. Регулярные занятия создаются на недели вперёд, «Остановить серию» отменяет будущие. Свободные слоты можно отправить ученикам одним сообщением, а календарь — экспортировать в Google/Apple Календарь. Напоминание за 30 минут.'],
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
  const COLORS=[['mint','#14b8a6'],['ocean','#2563eb'],['rose','#e11d48'],['sand','#b45309']];
  let color=['mint','ocean','rose','sand'].includes(u.color)?u.color:'mint',avatar=u.avatar||'';
  const m=modal(`<div class="mh"><h3>Настройки профиля</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <div class="row"><div class="av" id="stAv" style="width:72px;height:72px;font-size:1.8rem;background-color:var(--p);color:#fff;${avatar?`background-image:url(${avatar});color:transparent`:''}">${esc((u.first||'?')[0])}</div><label class="btn">Изменить фото<input type="file" accept="image/*" id="stFile" hidden></label>${avatar?'<button class="btn ghost sm" id="stAvDel">Убрать</button>':''}</div>
   <label class="lb">Фамилия</label><input class="inp" id="stL" value="${esc(u.last||'')}"><label class="lb">Имя</label><input class="inp" id="stF" value="${esc(u.first||'')}"><label class="lb">Отчество</label><input class="inp" id="stM" value="${esc(u.mid||'')}" placeholder="Отчество">
   ${u.role==='parent'?`<label class="lb">Телефон</label><input class="inp" value="${fmtPhone(u.phone)}" disabled>`:`<label class="lb">Email</label><input class="inp" value="${esc(u.email)}" disabled>`}
   ${u.role==='teacher'?`<label class="lb">Моя ссылка Zoom (по умолчанию для всех занятий)</label><input class="inp" id="stZoom" value="${esc(u.zoom||'')}" placeholder="https://zoom.us/j/…">`:''}
   ${u.role==='teacher'?`<label class="lb">Предмет</label><select class="inp" id="stS">${['Не выбрано','Алгебра','Математика','Геометрия','Физика','Информатика'].map(x=>`<option ${u.subject===x?'selected':''}>${x}</option>`).join('')}</select>`:''}
   <label class="lb">Цвет оформления</label><div class="colors">${COLORS.map(([k,c])=>`<button data-col="${k}" class="${k===color?'on':''}" style="background:${c}" title="${k}"></button>`).join('')}</div>
   <label class="lb">Telegram-уведомления</label><div class="tgcard" style="padding:12px"><div class="tgic">✈</div><div class="grow small">${u.role==='parent'?'Пропуски, ДЗ и дни оплаты':'Занятия, ДЗ и напоминания'} будут приходить в Telegram-бот @qedmath_akerke_bot. С полуночи до 9:00 — тихо.</div><button class="btn sm tgbtn" onclick="connectTelegram()">Подключить</button></div>
   <label class="lb">Уведомления в браузере</label><button class="btn" id="stNot">🔔 Включить уведомления</button>
   <p class="small muted" style="margin-top:6px">Пока платформа открыта или установлена как приложение.</p>
   ${u.role==='teacher'?`<label class="lb">Подписка</label><div class="small"><b>${App.isPro()?'Подписка PRO активна':'Бесплатный тариф'}.</b> <span class="muted">Безлимит учеников, досок и тестов доступен по подписке.</span></div><button class="btn sm" style="margin-top:8px" id="stSub">${App.isPro()?'Управлять подпиской':'Оформить подписку'}</button>`:''}
   <label class="lb">Данные</label><div class="row"><button class="btn sm" id="stExp">⬇ Резервная копия</button><label class="btn sm">⬆ Восстановить<input type="file" accept=".json" id="stImp" hidden></label><button class="btn sm dan" id="stDelAcc">Удалить аккаунт</button></div>
   <p class="small muted" style="margin-top:6px">Все данные хранятся только в этом браузере. Резервная копия — файл, который можно перенести на другое устройство.</p></div>
   <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="stSave">Сохранить</button></div>`);
  $$('[data-col]',m).forEach(b=>b.onclick=()=>{color=b.dataset.col;$$('[data-col]',m).forEach(x=>x.classList.toggle('on',x===b));document.body.classList.remove('th-ocean','th-rose','th-sand');if(color!=='mint')document.body.classList.add('th-'+color)});
  $('#stFile',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=160;const x=c.getContext('2d');const s=Math.min(im.width,im.height);x.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,160,160);avatar=c.toDataURL('image/jpeg',.85);const a=$('#stAv',m);a.style.backgroundImage=`url(${avatar})`;a.style.color='transparent'};im.src=r.result};r.readAsDataURL(f)};
  const ad=$('#stAvDel',m);if(ad)ad.onclick=()=>{avatar='';const a=$('#stAv',m);a.style.backgroundImage='';a.style.color='#fff'};
  $('#stNot',m).onclick=()=>{if(!('Notification' in window)){toast('Браузер не поддерживает уведомления');return}Notification.requestPermission().then(p=>toast(p==='granted'?'Напоминания включены 🔔':'Уведомления запрещены в браузере'))};
  const sb=$('#stSub',m);if(sb)sb.onclick=()=>{m.close();openSubscription()};
  $('#stExp',m).onclick=()=>{const dump={app:'qed-math-space',v:1,at:Date.now(),user:{...u,pass:undefined},data:App.data};download(`qed-backup-${fmtDate(Date.now())}.json`,JSON.stringify(dump),'application/json');toast('Резервная копия скачана')};
  $('#stImp',m).onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);if(d.app!=='qed-math-space'||!d.data)throw 0;confirmBox('Заменить текущие данные данными из резервной копии?',()=>{App.data=Object.assign(App.loadData('__none__'),d.data);App.save();closeModals();toast('Данные восстановлены');route()},'Восстановить')}catch(x){toast('Это не резервная копия QED Math Space')}};r.readAsText(f)};
  $('#stDelAcc',m).onclick=()=>confirmBox('Удалить аккаунт и все его данные с этого устройства? Это необратимо.',()=>{App.saveUsers(App.users().filter(x=>x.id!==u.id));store.del('data:'+u.id);closeModals();logout()});
  $('#stSave',m).onclick=()=>{
    u.last=$('#stL',m).value.trim();u.first=$('#stF',m).value.trim()||u.first;u.mid=$('#stM',m).value.trim();u.color=color;u.avatar=avatar;
    const s=$('#stS',m);if(s)u.subject=s.value;const z=$('#stZoom',m);if(z)u.zoom=z.value.trim();
    App.saveUser();App.applyTheme();m.close();toast('Сохранено');renderSidebar();
  };
  m.close=(orig=>()=>{orig();App.applyTheme()})(m.close);
}

/* ===================== ПОДПИСКА (покупка через WhatsApp) ===================== */
const OWNER_WA='77767844108'; // WhatsApp автора платформы для покупки тарифа
const PLANS={month:{name:'Месяц',num:2990,price:'2 990 ₸',sub:'каждый месяц'},year:{name:'Год',num:29900,price:'29 900 ₸',sub:'около 2 490 ₸ в месяц',badge:'Выгоднее на 5 980 ₸'},premium:{name:'Премиум · год',num:50000,price:'50 000 ₸',sub:'+ рабочие тетради и тренажёры',badge:'Всё включено'}};
// хэш кода активации (сам код хранится только у автора платформы)
const PRO_CODES={'48041fd488b40b96ea6bf4825a42ccf73862c134f965eeed79be254fa336c18a':'premium','e4f49456c263a690344a67034983d9f5124fbba1f04c277668aa11e033e5041c':'pro'};
function openSubscription(plan0){
  let plan=plan0||'year';
  const u=App.user;
  const m=modal(`<div class="sub-head"><button class="xbtn" data-close>✕</button><span class="pill" style="background:rgba(255,255,255,.15);color:#fff">● ${App.isPro()?'Подписка PRO активна':'Сейчас бесплатный тариф'}</span><div class="h1" style="margin-top:10px">Подписка ${SCHOOL}</div><div style="opacity:.8">Все возможности платформы без ограничений</div></div>
   <div class="mb"><table class="cmp" style="width:100%;border-collapse:collapse;margin-top:6px"><tr><th></th><th>Бесплатно</th><th>Подписка</th></tr>
    <tr><td>Ученики в списке</td><td>${LIMITS.students}</td><td>без ограничений</td></tr><tr><td>Доски</td><td>${LIMITS.boards}</td><td>без ограничений</td></tr><tr><td>Сохранённые тесты</td><td>${LIMITS.tests}</td><td>без ограничений</td></tr>
    <tr><td>Карточки</td><td>✓</td><td>✓</td></tr><tr><td>Генератор и MathFort 9 — для вас и ваших учеников</td><td>—</td><td>✓</td></tr><tr><td>Кабинет родителя и уведомления</td><td>✓</td><td>✓</td></tr><tr><td>Корзина 14 дней</td><td>✓</td><td>✓</td></tr><tr><td>Видеокружочки и запись урока</td><td>✓</td><td>✓</td></tr><tr><td>Рабочие тетради и тренажёры автора</td><td>—</td><td>Премиум</td></tr></table>
   ${App.data&&App.data.planUntil&&App.isPro()?`<p class="small muted">Действует до ${new Date(App.data.planUntil).toLocaleDateString('ru-RU')}. Новый код продлит срок.</p>`:''}
   ${App.isPremium()?`<p class="fb ok">Тариф «Премиум» активен ✓</p>`:`${App.isPro()?'<p class="fb ok">Подписка активна ✓ Можно перейти на «Премиум» с рабочими тетрадями и тренажёрами.</p>':''}
   <div class="plans three">${Object.entries(PLANS).filter(([k])=>!App.isPro()||k==='premium').map(([k,p])=>`<div class="plan ${k===plan?'on':''} ${k==='premium'?'prem':''}" data-p="${k}">${p.badge?`<span class="badge">${p.badge}</span>`:''}<div class="small muted">${p.name}</div><div class="pr" data-pr="${k}">${p.price}</div><div class="small muted">${p.sub}</div></div>`).join('')}</div>
   <div class="linkbox" style="margin-top:12px"><input class="inp" id="sbPromo" placeholder="Промокод, например QED30" autocomplete="off" style="text-transform:uppercase" value="${esc(store.get('promo')||'')}"><button class="btn" id="sbPromoGo">Применить</button></div><div id="sbPromoFb"></div>
   <button class="btn pri big" id="sbWa" style="width:100%;margin-top:16px;background:#128c4a;border-color:#128c4a">💬 Купить через WhatsApp</button>
   <p class="small muted" style="margin-top:8px;text-align:center">Откроется WhatsApp с готовым сообщением автору платформы. После оплаты (Kaspi) вы получите код активации.</p>
   <label class="lb">Код активации</label><div class="linkbox"><input class="inp" id="sbCode" placeholder="QED-XXXX-XXXX" autocomplete="off" style="text-transform:uppercase"><button class="btn" id="sbAct">Активировать</button></div>`}</div>
   <div class="mf"><button class="btn" id="sbAdm" style="display:none">👑 Коды для продажи</button>${App.isPremium()&&!(window.Cloud&&Cloud.on)?'<button class="btn" id="sbOff">Отключить на этом устройстве</button>':''}<button class="btn" data-close>Закрыть</button></div>`);
  if(window.Cloud&&Cloud.on&&u)Cloud.isAdmin().then(a=>{const b=$('#sbAdm',m);if(a&&b){b.style.display='';b.onclick=()=>{m.close();openCodes()}}});
  $$('[data-p]',m).forEach(p=>p.onclick=()=>{plan=p.dataset.p;$$('[data-p]',m).forEach(x=>x.classList.toggle('on',x===p))});
  let promo=null;const fmtT=n=>n.toLocaleString('ru-RU').replace(/\u00a0/g,' ')+' ₸';
  const priceOf=k=>{const p=PLANS[k];return promo&&promo.plans.includes(k)?Math.round(p.num*(100-promo.percent)/100/10)*10:p.num};
  const paintPromo=()=>{Object.keys(PLANS).forEach(k=>{const el=$(`[data-pr="${k}"]`,m);if(!el)return;const p=PLANS[k];
      el.innerHTML=promo&&promo.plans.includes(k)?`<s style="display:block;opacity:.5;font-size:.5em;line-height:1.2">${p.price}</s><span style="white-space:nowrap;color:#0f766e">${fmtT(priceOf(k))}</span>`:p.price});
    const fb=$('#sbPromoFb',m);if(!fb)return;
    fb.innerHTML=promo?`<p class="fb ok">🎁 Промокод ${esc(promo.code)}: скидка ${promo.percent}%${promo.until?' · до '+new Date(promo.until).toLocaleDateString('ru-RU'):''}${promo.left!=null?' · осталось мест: '+promo.left:''}</p>`:''};
  const applyPromo=async(quiet)=>{const inp=$('#sbPromo',m);if(!inp)return;const c=inp.value.trim().toUpperCase();if(!c){promo=null;store.del('promo');paintPromo();return}
    if(!(window.Cloud&&Cloud.on)){if(!quiet)toast('Промокод проверяется только онлайн');return}
    const r=await Cloud.checkPromo(c);if(!r){promo=null;store.del('promo');paintPromo();if(!quiet)$('#sbPromoFb',m).innerHTML='<p class="fb bad">Промокод не найден или уже не действует</p>';return}
    promo=r;store.set('promo',r.code);paintPromo();if(!quiet)toast(`Скидка ${r.percent}% применена 🎁`)};
  const pg=$('#sbPromoGo',m);if(pg){pg.onclick=()=>applyPromo(false);$('#sbPromo',m).onkeydown=e=>{if(e.key==='Enter')applyPromo(false)};
    const q=new URLSearchParams(location.search).get('promo');if(q&&!$('#sbPromo',m).value)$('#sbPromo',m).value=q.toUpperCase();if($('#sbPromo',m).value)applyPromo(true)}
  const wa=$('#sbWa',m);if(wa)wa.onclick=()=>{
    const p=PLANS[plan];const disc=promo&&promo.plans.includes(plan);if(disc&&window.Cloud&&Cloud.on)Cloud.usePromo(promo.code,plan);
    const who=u?`${App.name()}${u.email?' ('+u.email+')':u.phone?' ('+fmtPhone(u.phone)+')':''}`:'';
    const txt=`Здравствуйте! Хочу купить тариф ${SCHOOL}: «${p.name}» — ${disc?`${fmtT(priceOf(plan))} (промокод ${promo.code}, −${promo.percent}%, без скидки ${p.price})`:p.price}.${who?'\nМой аккаунт: '+who:''}`;
    window.open(`https://wa.me/${OWNER_WA}?text=${encodeURIComponent(txt)}`,'_blank','noopener');
  };
  const act=$('#sbAct',m);if(act)act.onclick=async()=>{
    if(!u){m.close();return needLogin('Войдите, чтобы активировать подписку')}
    if(!App.isTeacher()){toast('Подписка нужна только учителю');return}
    const code=$('#sbCode',m).value.trim().toUpperCase();
    const pl=window.Cloud&&Cloud.on?await Cloud.redeem(code):PRO_CODES[await sha(code)];if(!pl){toast('Неверный код активации');return}
    if(!(window.Cloud&&Cloud.on))App.data.plan=pl;App.data.planKind=plan;App.save();m.close();toast(pl==='premium'?'Тариф «Премиум» активирован ⭐':'Подписка активирована ⭐');route();
  };
  const off=$('#sbOff',m);if(off)off.onclick=()=>{App.data.plan='free';App.save();m.close();route()};
}
/* ===================== ВЛАДЕЛЕЦ: ВЫПУСК КОДОВ АКТИВАЦИИ ===================== */
const CODE_PLANS={month:['pro',1,'Месяц · 2 990 ₸'],year:['pro',12,'Год · 29 900 ₸'],premium:['premium',12,'Премиум · год · 50 000 ₸']};
async function openCodes(){
  const m=modal(`<div class="mh"><h3>👑 Коды активации</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <p class="small muted">Репетитор оплатил → создайте код → отправьте ему в WhatsApp. Он вводит код в «Подписка» → «Код активации». Каждый код работает один раз.</p>
   <label class="lb">Тариф</label><select class="inp" id="cdP">${Object.entries(CODE_PLANS).map(([k,v])=>`<option value="${k}" ${k==='year'?'selected':''}>${v[2]}</option>`).join('')}</select>
   <label class="lb">Кому (имя или телефон — для себя)</label><input class="inp" id="cdN" maxlength="120" placeholder="Например: Айгерим, 8701…">
   <button class="btn pri" id="cdGo" style="width:100%;margin-top:12px">Создать код</button>
   <div id="cdOut"></div>
   <h4 style="margin-top:18px">Выданные коды</h4><div id="cdList" class="small muted">Загрузка…</div>
   <h4 style="margin-top:22px">🎁 Промокоды на скидку</h4>
   <p class="small muted">Репетитор вводит промокод в «Подписка» — цены сразу показываются со скидкой, а в WhatsApp вам приходит сообщение с промокодом и суммой. Ссылка с промокодом: <code>qedmath.netlify.app/?promo=КОД</code></p>
   <div class="grid2"><div><label class="lb">Промокод</label><input class="inp" id="pmC" placeholder="QED30" style="text-transform:uppercase" maxlength="24"></div><div><label class="lb">Скидка, %</label><input class="inp" id="pmP" type="number" min="1" max="90" value="30"></div>
    <div><label class="lb">Действует до</label><input class="inp" id="pmU" type="date"></div><div><label class="lb">Сколько репетиторов (пусто — без лимита)</label><input class="inp" id="pmM" type="number" min="1" placeholder="например 10"></div></div>
   <label class="lb">На какие тарифы</label><div class="row" style="gap:10px;flex-wrap:wrap">${Object.entries(PLANS).map(([k,p])=>`<label class="chk"><input type="checkbox" class="pmPl" value="${k}" checked><span>${p.name}</span></label>`).join('')}</div>
   <button class="btn pri" id="pmGo" style="width:100%;margin-top:10px">Сохранить промокод</button>
   <div id="pmList" class="small muted" style="margin-top:10px">Загрузка…</div></div>
   <div class="mf"><button class="btn" data-close>Закрыть</button></div>`);
  const list=async()=>{const L=await Cloud.listCodes();$('#cdList',m).innerHTML=L.length?`<table style="width:100%;border-collapse:collapse">${L.map(c=>`<tr style="border-top:1px solid rgba(0,0,0,.06)"><td style="padding:6px 4px">…${esc(c.tail||'')}</td><td>${c.plan==='premium'?'Премиум':'PRO'} · ${c.months} мес</td><td>${esc(c.note||'')}</td><td>${c.used_at?'✅ '+esc(c.used_email||'')+'<br>'+new Date(c.used_at).toLocaleDateString('ru-RU'):'⏳ не активирован'}</td></tr>`).join('')}</table>`:'Пока нет'};
  list();
  const pmList=async()=>{const L=await Cloud.listPromos();$('#pmList',m).innerHTML=L.length?L.map(p=>{const exp=p.until&&new Date(p.until)<new Date();const st=!p.active?'выключен':exp?'истёк':p.max_uses&&p.uses>=p.max_uses?'места закончились':'действует';
      return `<div class="card" style="margin-top:8px;padding:10px"><div class="row sp"><b style="font:700 16px 'JetBrains Mono',monospace">${esc(p.code)}</b><span class="pill">−${p.percent}% · ${st}</span></div>
       <div class="small muted">${(p.plans||[]).map(k=>PLANS[k]?PLANS[k].name:k).join(', ')}${p.until?' · до '+new Date(p.until).toLocaleDateString('ru-RU'):''} · использовали: ${p.uses}${p.max_uses?' из '+p.max_uses:''}</div>
       ${p.users?`<div class="small" style="margin-top:4px">${esc(p.users)}</div>`:''}
       <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm" data-pmcp="${esc(p.code)}">📋 Ссылка</button><button class="btn sm" data-pmt="${esc(p.code)}" data-on="${p.active?1:0}">${p.active?'Выключить':'Включить'}</button></div></div>`}).join(''):'Промокодов пока нет';
    $$('[data-pmcp]',m).forEach(b=>b.onclick=()=>navigator.clipboard.writeText(`https://qedmath.netlify.app/?promo=${b.dataset.pmcp}`).then(()=>toast('Ссылка скопирована ✓')));
    $$('[data-pmt]',m).forEach(b=>b.onclick=async()=>{const p=L.find(x=>x.code===b.dataset.pmt);await Cloud.savePromo({code:p.code,percent:p.percent,plans:p.plans,until:p.until,max:p.max_uses,note:p.note,active:b.dataset.on!=='1'});pmList()})};
  pmList();
  $('#pmGo',m).onclick=async()=>{const code=$('#pmC',m).value.trim().toUpperCase();const percent=+$('#pmP',m).value;
    if(!/^[A-Z0-9_-]{3,24}$/.test(code)){toast('Промокод: 3–24 латинские буквы или цифры');return}if(!(percent>=1&&percent<=90)){toast('Скидка от 1 до 90%');return}
    const plans=$$('.pmPl:checked',m).map(c=>c.value);if(!plans.length){toast('Выберите хотя бы один тариф');return}
    const u=$('#pmU',m).value;const until=u?new Date(u+'T23:59:59').toISOString():null;const mx=+$('#pmM',m).value||null;
    const r=await Cloud.savePromo({code,percent,plans,until,max:mx});if(r){toast('Промокод сохранён ✓');pmList()}};
  $('#cdGo',m).onclick=async()=>{
    const [plan,months,name]=CODE_PLANS[$('#cdP',m).value];const note=$('#cdN',m).value.trim();
    const b=$('#cdGo',m);b.disabled=true;const code=await Cloud.createCode(plan,months,note);b.disabled=false;if(!code)return;
    const txt=`Ваш код активации ${SCHOOL} («${name}»): ${code}\nВведите его на сайте: войдите → «Подписка» → «Код активации» → «Активировать».`;
    $('#cdOut',m).innerHTML=`<div class="card glass" style="margin-top:12px;text-align:center"><div class="small muted">Код (показывается один раз)</div><div style="font:700 24px 'JetBrains Mono',monospace;letter-spacing:1px;margin:6px 0">${esc(code)}</div>
      <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap"><button class="btn" id="cdCopy">📋 Копировать</button><button class="btn pri" id="cdWa" style="background:#128c4a;border-color:#128c4a">💬 Отправить в WhatsApp</button></div></div>`;
    $('#cdCopy',m).onclick=()=>{navigator.clipboard.writeText(txt).then(()=>toast('Скопировано ✓'))};
    $('#cdWa',m).onclick=()=>{const ph=(note.match(/[\d+][\d\s()-]{8,}/)||[''])[0].replace(/\D/g,'');const to=ph.length>=10?'7'+ph.slice(-10):'';window.open(`https://wa.me/${to}?text=${encodeURIComponent(txt)}`,'_blank','noopener')};
    list();
  };
}
function openDoc(k){
  const T={terms:['Пользовательское соглашение',`<p>${SCHOOL} — образовательная платформа для репетиторов и учеников. Автор платформы — ${AUTHOR}.</p><p>Материалы MathFort 9 предназначены для подготовки к итоговой аттестации и используются в учебных целях. Пользователь отвечает за содержание собственных тестов и сообщений.</p><p>Платформа предоставляется «как есть»; данные хранятся на устройстве пользователя, поэтому рекомендуется регулярно делать резервную копию.</p>`],
   privacy:['Политика конфиденциальности',`<p>Данные платформы (аккаунты, ученики, расписание, домашние задания, оценки, сообщения, файлы) хранятся на защищённом сервере Supabase. Доступ разграничен на уровне базы данных: учитель видит только своих учеников, ученик — только свои задания, родитель — только данные своего ребёнка. Материалы учителя (тесты, карточки, библиотека) не видны другим пользователям — ученик получает только то, что ему задали.</p><p>Вход — по одноразовому коду из письма или из Telegram-бота, пароли не хранятся. Номер телефона используется только для входа родителей и уведомлений в Telegram.</p><p>Данные не передаются третьим лицам и не используются для рекламы. Чтобы удалить аккаунт и данные с сервера, напишите автору платформы.</p>`]};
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
purgeTrash();
route();
{const pq=new URLSearchParams(location.search).get('promo');if(pq&&/^[A-Za-z0-9_-]{3,24}$/.test(pq)){store.set('promo',pq.toUpperCase());setTimeout(()=>{if(App.user&&App.isTeacher&&App.isTeacher()&&!App.isPremium())openSubscription('premium');else toast('🎁 Промокод '+pq.toUpperCase()+' сохранён. Зарегистрируйтесь как репетитор и откройте «Подписка» — скидка применится сама.',7000)},1200)}}
setInterval(remindLoop,60000);setTimeout(remindLoop,3000);
window.addEventListener('storage',e=>{if(e.key&&e.key.startsWith('qed:data:')&&App.user){App.data=App.loadData(App.user.id);if(!['lessons'].includes(App.route))renderSidebar()}});

/* ===== Онлайн-урок на своей доске (без Zoom) ===== */
function linkMsg(t){return esc(t||'').replace(/https?:\/\/[^\s<]+/g,u=>/board\.html#live=/.test(u)?`<a class="btn sm pri" href="${u}" target="_blank" rel="noopener" onclick="localStorage.setItem('qcall-name',App.user?App.name(App.user):'')" style="margin:6px 0;display:inline-flex">🎥 Войти на урок</a>`:`<a href="${u}" target="_blank" rel="noopener">${u}</a>`)}
function boardLink(){let id=localStorage.getItem('qboard-live-id');if(!id){const a='abcdefghijkmnpqrstuvwxyz23456789';id='';for(const x of crypto.getRandomValues(new Uint8Array(12)))id+=a[x%a.length];localStorage.setItem('qboard-live-id',id)}
  return new URL('board.html',location.href).href.split('#')[0]+'#live='+id}
async function ringStudent(sid,link){try{const cl=window.Cloud&&Cloud.on&&Cloud.sb;if(!cl)return;const c=cl.channel('qlesson-'+sid,{config:{broadcast:{self:false}}});
  await new Promise(r=>{const t=setTimeout(r,6000);c.subscribe(st=>{if(st==='SUBSCRIBED'){clearTimeout(t);r()}})});await c.send({type:'broadcast',event:'start',payload:{link,name:App.name(App.user),at:Date.now()}});setTimeout(()=>cl.removeChannel(c),3000)}catch(e){}}
function startOnlineLesson(sid){const s=getStu(sid);if(!s)return;const link=boardLink();
  const w=window.open('board.html#lesson','qboard');
  if(s.email&&!s.isTest){(App.data.messages[s.id]=App.data.messages[s.id]||[]).push({from:'me',text:'🎥 Урок начался! Заходите: '+link,at:Date.now()});App.save();ringStudent(s.id,link);
    toast(`${s.first||'Ученик'} получил приглашение — у него появится кнопка «Войти на урок»`);if(!w)location.href='board.html#lesson';return}
  const ph=(s.phone||s.parentPhone||'').replace(/\D/g,'');const txt='Урок начался! Заходите на доску: '+link;
  const m=modal(`<div class="mh"><h3>🎥 Онлайн-урок · ${esc(stuName(s))}</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><p>${s.isTest?'Это тестовый ученик.':'У ученика нет кабинета на платформе (не указан email), поэтому отправьте ссылку в мессенджер.'} Ученик откроет её в браузере — без Zoom и без установки программ.</p><input class="inp" readonly value="${esc(link)}" onclick="this.select()"></div>
   <div class="mf"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${ph}?text=${encodeURIComponent(txt)}">WhatsApp</a><button class="btn" id="olCp">📋 Скопировать</button><a class="btn pri" href="board.html#lesson" target="qboard">Открыть доску →</a></div>`);
  $('#olCp',m).onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(link);toast('Ссылка скопирована')}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-olesson]');if(!b)return;e.preventDefault();e.stopPropagation();startOnlineLesson(b.dataset.olesson)},true);
// ученик: баннер «Учитель начал урок»
const LESSON_LIVE={};
function lessonInvite(){if(!App.user||App.user.role!=='student')return null;let best=null;const lim=Date.now()-3*36e5;
  linkedTeachers().forEach(({t,d,s})=>{((d.messages||{})[s.id]||[]).forEach(m=>{const mm=m.from==='me'&&m.at>lim&&String(m.text||'').match(/https?:\/\/\S+board\.html#live=[a-z0-9]+/);if(mm&&(!best||m.at>best.at))best={at:m.at,link:mm[0],name:App.name(t)}});
    const L=LESSON_LIVE[s.id];if(L&&L.at>lim&&(!best||L.at>best.at))best={at:L.at,link:L.link,name:L.name||App.name(t)}});
  if(best&&+(localStorage.getItem('qed:lsnDis')||0)>=best.at)return null;return best}
function paintLessonBar(){let b=document.getElementById('lsnBar');const L=lessonInvite();if(!L){if(b)b.remove();return}
  if(!b){b=document.createElement('div');b.id='lsnBar';b.style.cssText='position:fixed;left:50%;top:12px;transform:translateX(-50%);z-index:9000;background:#16a34a;color:#fff;border-radius:18px;padding:12px 14px 12px 18px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px rgba(22,163,74,.35);font-weight:600;max-width:calc(100vw - 24px)';document.body.appendChild(b)}
  if(b.dataset.at==String(L.at))return;b.dataset.at=L.at;
  b.innerHTML=`<span style="font-size:22px">🎥</span><span>${esc(L.name)} начал(а) урок</span><a class="btn" href="${esc(L.link)}" target="_blank" rel="noopener" style="background:#fff;color:#166534;border:0;font-weight:800">Войти на урок</a><button class="iconbtn" style="color:#fff" title="Скрыть">✕</button>`;
  b.querySelector('a').onclick=()=>{localStorage.setItem('qcall-name',App.name(App.user));setTimeout(()=>{localStorage.setItem('qed:lsnDis',L.at);paintLessonBar()},500)};
  b.querySelector('button').onclick=()=>{localStorage.setItem('qed:lsnDis',L.at);b.remove()}}
const lsnSubs={};
function lessonListen(){if(!App.user||App.user.role!=='student'||!(window.Cloud&&Cloud.on&&Cloud.sb))return;
  linkedTeachers().forEach(({s})=>{if(lsnSubs[s.id])return;lsnSubs[s.id]=Cloud.sb.channel('qlesson-'+s.id,{config:{broadcast:{self:false}}}).on('broadcast',{event:'start'},({payload:p})=>{if(!p||!/board\.html#live=/.test(p.link||''))return;LESSON_LIVE[s.id]={link:p.link,name:p.name,at:Date.now()};localStorage.removeItem('qed:lsnDis');paintLessonBar();
    try{new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=').play().catch(()=>{})}catch(_){}
    if(window.Notification&&Notification.permission==='granted')try{new Notification('🎥 Урок начался',{body:(p.name||'Учитель')+' ждёт вас на доске'})}catch(_){}}).subscribe()})}
setInterval(()=>{try{paintLessonBar();lessonListen()}catch(e){}},4000);
