/* =====================================================================
   QED Math Space — «Курсы»: видеоуроки с YouTube + тесты, тренажёры и файлы.
   Учитель собирает курс (App.data.courses), открывает доступ ученикам и видит прогресс.
   Ученик получает курсы через сервер: без доступа видны только названия уроков.
   ===================================================================== */
(function(){
'use strict';
const COLORS=['#0f9488','#2563eb','#d97706','#db2777','#7c3aed','#475569'];
const FREE={courses:1,lessons:3},SEG=50,NEED=40;
const cloud=()=>window.Cloud&&Cloud.on;
const all=()=>(App.data.courses=App.data.courses||[]);
const course=id=>all().find(c=>c.id===id);
const prem=()=>App.isPremium();
const money=n=>(+n||0).toLocaleString('ru')+' ₸';
const nL=n=>`${n} ${plural(n,'урок','урока','уроков')}`;
const nQ=n=>`${n} ${plural(n,'задание','задания','заданий')}`;
const ytId=u=>{const m=String(u||'').trim().match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live|video|v)\/)([\w-]{11})(?![\w-])/);return m?m[1]:''};
const cover=c=>{const l=(c.lessons||[]).find(x=>x.yt);return `<div class="crs-cover" style="--cc:${esc(c.color||COLORS[0])}">${l?`<img src="https://i.ytimg.com/vi/${esc(l.yt)}/hqdefault.jpg" alt="" loading="lazy" onerror="this.remove()">`:''}<span>🎓</span></div>`};
const done=(l,p)=>!!(p&&p.opened)&&(!l.yt||!!p.watched)&&(l.items||[]).every(i=>i.kind!=='test'||(p.results||{})[i.id]);
const limitCourse=()=>{if(prem()||all().length<FREE.courses)return true;toast('Без «Премиум» можно создать один курс');openSubscription('premium');return false};
const limitLesson=c=>{if(prem()||c.lessons.length<FREE.lessons)return true;toast('Без «Премиум» в курсе до 3 уроков');openSubscription('premium');return false};

/* ---------- данные: сервер или это устройство ---------- */
function merge(o,patch,l){ // то же правило, что на сервере
  o=Object.assign({},o,{opened:true});
  if(patch.seen){const a=o.seen||'0'.repeat(SEG);o.seen=[...patch.seen].map((x,i)=>x==='1'||a[i]==='1'?'1':'0').join('');const n=o.seen.replace(/0/g,'').length;o.pct=n*2;if(n>=NEED)o.watched=true}
  if(patch.manual&&!o.watched){o.watched=true;o.manual=true}
  if(patch.results){o.results=Object.assign({},o.results);for(const k in patch.results){const v=patch.results[k],b=o.results[k];o.results[k]={correct:Math.max(v.correct,b?b.correct:0),total:v.total,n:(b?b.n:0)+1,at:Date.now()}}}
  return o;
}
const API={
  async mine(){
    if(cloud()){const {data,error}=await Cloud.sb.rpc('student_courses');if(error)throw error;return data||[]}
    return linkedTeachers().flatMap(({t,d,s})=>{const P=store.get('cprog:'+t.id,{});
      return (d.courses||[]).filter(c=>c.published).map(c=>{const acc=(c.access||[]).includes(s.id);let prev=true;
        return {id:c.id,title:c.title,desc:c.desc,grade:c.grade,price:c.price,color:c.color,seq:c.seq!==false,tid:t.id,sid:s.id,access:acc,lessons:c.lessons.map(l=>{
          const p=acc?P[[c.id,s.id,l.id].join('|')]:null,open=acc&&(prev||!!p||c.seq===false),dn=done(l,p);prev=prev&&dn;
          return open?Object.assign({},l,{open:true,p:p||{},done:dn}):{id:l.id,title:l.title,open:false,done:false}})}})});
  },
  async save(c,l,patch){
    if(cloud()){const {data,error}=await Cloud.sb.rpc('save_course_progress',{p_course:c.id,p_lesson:l.id,p_patch:patch});if(error)throw error;return data}
    const P=store.get('cprog:'+c.tid,{}),k=[c.id,c.sid,l.id].join('|');P[k]=merge(P[k],patch,l);store.set('cprog:'+c.tid,P);return P[k];
  },
  async progress(cid){ // учителю: {ученик:{урок:данные}}
    const out={},put=(s,l,d)=>{(out[s]=out[s]||{})[l]=d};
    if(cloud()){const {data,error}=await Cloud.sb.from('course_progress').select('lesson_id,student_id,data').eq('teacher_id',App.user.id).eq('course_id',cid);if(error)throw error;data.forEach(r=>put(r.student_id,r.lesson_id,r.data))}
    else Object.entries(store.get('cprog:'+App.user.id,{})).forEach(([k,d])=>{const [c,s,l]=k.split('|');if(c===cid)put(s,l,d)});
    return out;
  }
};

/* ---------- плеер YouTube: считает, какие части видео посмотрены ---------- */
let ytP=null;
function ytApi(){
  if(window.YT&&YT.Player)return Promise.resolve();
  return ytP=ytP||new Promise((ok,no)=>{const fail=()=>{ytP=null;no(new Error('youtube'))};const t=setTimeout(fail,9000);
    const prev=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{clearTimeout(t);if(prev)prev();ok()};
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{clearTimeout(t);s.remove();fail()};document.head.appendChild(s)});
}
const YT_ERR=c=>c===101||c===150?'Для этого видео запрещён показ на других сайтах. В YouTube Studio откройте видео → «Ещё» → включите «Разрешить встраивание».':c===100||c===2?'Видео не открывается. Скорее всего, у него «Ограниченный доступ». В YouTube Studio выберите «Доступ по ссылке».':'YouTube не смог показать видео. Проверьте ссылку и доступ «по ссылке».';
function mountYT(box,id,{seen='',onSeen,onError,onReady,onFallback}={}){
  box.innerHTML='<div class="crs-yt"><div></div></div>';const host=box.firstChild;
  const S=(seen&&seen.length===SEG?seen:'0'.repeat(SEG)).split('');let last=null,dirty=0,pl=null,timer=null,dead=false;
  const flush=()=>{if(dirty&&onSeen){dirty=0;onSeen(S.join(''))}};
  const stop=()=>{if(dead)return;dead=true;clearInterval(timer);flush()};
  const tick=()=>{
    if(!host.isConnected){stop();return}
    if(!pl||!pl.getDuration||pl.getPlayerState()!==1){last=null;return}
    const d=pl.getDuration(),t=pl.getCurrentTime();if(!d)return;
    const from=last!=null&&t>=last&&t-last<5?last:t;
    for(let i=Math.floor(from/d*SEG);i<=Math.min(SEG-1,Math.floor(t/d*SEG));i++)if(S[i]!=='1'){S[i]='1';dirty++}
    last=t;if(dirty>=5||(dirty&&S.filter(x=>x==='1').length===NEED))flush();
  };
  ytApi().then(()=>{if(!host.isConnected)return;
    pl=new YT.Player(host.firstChild,{videoId:id,width:'100%',height:'100%',playerVars:{rel:0,playsinline:1,origin:location.origin},events:{
      onReady:()=>{timer=setInterval(tick,1000);onReady&&onReady()},onStateChange:e=>{if(e.data===0||e.data===2){tick();if(e.data===0&&S[SEG-2]==='1'&&S[SEG-1]!=='1'){S[SEG-1]='1';dirty++}flush()}},onError:e=>onError&&onError(YT_ERR(e.data))}});
  }).catch(()=>{if(!host.isConnected)return; // скрипт YouTube не загрузился: обычный плеер и отметка вручную
    host.innerHTML=`<iframe src="https://www.youtube.com/embed/${id}?rel=0&playsinline=1" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" title="Видеоурок"></iframe>`;onFallback&&onFallback()});
  return {stop};
}

/* ---------- материалы урока ---------- */
const IT={test:['🧪','Тест'],file:['📄','Файл'],trainer:['🎯','Тренажёр'],link:['🔗','Ссылка']};
function openItem(i){
  if(i.kind==='link'){if(/^https?:\/\//i.test(i.url||''))window.open(i.url,'_blank','noopener');return}
  const f=i.files||[];if(f.length===1)openFile(f[0]);else if(f.length){const m=modal(`<div class="mh"><h3>${esc(i.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${filesHTML(f)}</div>`);bindFiles(m)}
}
const fromLib=x=>x.kind==='ref'?(x.rt==='test'?fromTest(App.data.tests.find(t=>t.id===x.rid)):null):x.kind==='link'?{id:uid(),kind:'link',title:x.title,url:x.url}:{id:uid(),kind:x.kind==='trainer'?'trainer':'file',title:x.title,files:x.files||[]};
const fromTest=t=>t?{id:uid(),kind:'test',title:t.title,test:JSON.parse(JSON.stringify({title:t.title,questions:t.questions,files:t.files||[]}))}:null;

/* ===================== УЧИТЕЛЬ ===================== */
VIEWS.courses=v=>{
  const c=App.courseId&&course(App.courseId);if(c)return coursePage(v,c);
  const L=all();
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Видеоуроки и практика</div><h1 class="ptitle">Курсы</h1><div class="muted">Видео с вашего YouTube, тесты и тренажёры в одном месте</div></div><span class="grow"></span><button class="btn pri" id="crNew">＋ Новый курс</button></div>
   ${L.length?`<div class="tlist">${L.map(c=>`<div class="card glass tcard">${cover(c)}<div class="row sp"><span class="pill ${c.published?'':'am'}">${c.published?'Виден ученикам':'Черновик'}</span><span class="small muted">${esc(c.grade||'')}</span></div><h4>${esc(c.title)}</h4>
     <div class="small muted">${nL(c.lessons.length)} · доступ: ${(c.access||[]).length}${c.price?' · '+money(c.price):''}</div><div class="acts"><button class="btn sm pri" data-open="${c.id}">Открыть</button></div></div>`).join('')}</div>`
   :`<div class="card glass">${empty('Курсов пока нет','Загрузите уроки на YouTube с доступом «по ссылке», вставьте ссылки сюда и добавьте задания. Ученик посмотрит видео и сразу решит тест, а вы увидите его прогресс.','<button class="btn pri" id="crNew2">＋ Первый курс</button>')}</div>`}
   ${prem()?'':'<p class="small muted" style="margin-top:14px">Бесплатно: один курс до 3 уроков. В «Премиум» — без ограничений.</p>'}`;
  const nw=()=>{if(limitCourse())editCourse(null)};$('#crNew',v).onclick=nw;const n2=$('#crNew2',v);if(n2)n2.onclick=nw;
  $$('[data-open]',v).forEach(b=>b.onclick=()=>{App.courseId=b.dataset.open;App.courseTab='lessons';VIEWS.courses(v);window.scrollTo(0,0)});
};
const repaint=()=>{if(App.route==='courses')VIEWS.courses($('#view'))};
function editCourse(c){
  const X=c||{id:uid(),title:'',desc:'',grade:'9 класс',price:'',color:COLORS[all().length%COLORS.length],seq:true,published:false,lessons:[],access:[],created:Date.now()};
  let col=X.color;
  const m=modal(`<div class="mh"><h3>${c?'Настройки курса':'Новый курс'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Название</label><input class="inp" id="ceT" maxlength="100" value="${esc(X.title)}" placeholder="Геометрия 8 класс: четырёхугольники">
   <label class="lb">О чём курс</label><textarea class="inp" id="ceD" rows="3" maxlength="600">${esc(X.desc||'')}</textarea>
   <div class="grid2"><div><label class="lb">Класс</label><select class="inp" id="ceG"><option value="">Любой</option>${LIB_GRADES.map(g=>`<option ${g===X.grade?'selected':''}>${g}</option>`).join('')}</select></div><div><label class="lb">Цена, ₸</label><input class="inp" id="ceP" type="number" min="0" value="${esc(X.price)}" placeholder="0 — цена не показывается"></div></div>
   <label class="lb">Цвет</label><div class="lib-cols">${COLORS.map((x,i)=>`<button data-c="${x}" style="background:${x}" class="${x===col?'on':''}" aria-label="Цвет ${i+1}"></button>`).join('')}</div>
   <label class="chk" style="margin-top:14px"><input type="checkbox" id="ceS" ${X.seq!==false?'checked':''}><span>Открывать уроки по порядку: следующий после видео и тестов</span></label></div>
   <div class="mf">${c?'<button class="btn dan" id="ceDel">Удалить курс</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="ceGo">Сохранить</button></div>`);
  $$('[data-c]',m).forEach(b=>b.onclick=()=>{col=b.dataset.c;$$('[data-c]',m).forEach(y=>y.classList.toggle('on',y===b))});
  $('#ceGo',m).onclick=()=>{const t=$('#ceT',m).value.trim();if(!t){toast('Введите название курса');return}
    const y=c?course(c.id):X;Object.assign(y,{title:t,desc:$('#ceD',m).value.trim(),grade:$('#ceG',m).value,price:Math.max(0,Math.round(+$('#ceP',m).value||0))||'',color:col,seq:$('#ceS',m).checked});
    if(!c)all().unshift(y);App.save();m.close();App.courseId=y.id;if(!c)App.courseTab='lessons';repaint()};
  const d=$('#ceDel',m);if(d)d.onclick=()=>{m.close();confirmBox('Удалить курс? Ученики потеряют к нему доступ. Видео на YouTube останутся.',()=>{App.data.courses=all().filter(y=>y.id!==c.id);App.courseId=null;App.save();repaint()},'Удалить курс')};
}
function coursePage(v,c){
  const tab=App.courseTab||'lessons';
  v.innerHTML=`<div class="phead"><div><div class="eyebrow"><button class="lib-back" id="cpBack">← Все курсы</button></div><h1 class="ptitle">${esc(c.title)}</h1><div class="muted">${[c.grade&&esc(c.grade),nL(c.lessons.length),c.price&&money(c.price)].filter(Boolean).join(' · ')}</div></div><span class="grow"></span>
    <button class="btn" id="cpSet">⚙ Настройки</button><button class="btn ${c.published?'':'pri'}" id="cpPub">${c.published?'Скрыть от учеников':'Показать ученикам'}</button></div>
   <div class="chips" style="margin-bottom:16px">${[['lessons','Уроки'],['access','Доступ'],['progress','Прогресс']].map(([k,t])=>`<button class="chip ${k===tab?'on':''}" data-tab="${k}">${t}</button>`).join('')}</div><div id="cpB"></div>`;
  $('#cpBack',v).onclick=()=>{App.courseId=null;VIEWS.courses(v)};$('#cpSet',v).onclick=()=>editCourse(c);
  $('#cpPub',v).onclick=()=>{if(!c.published&&!c.lessons.length){toast('Сначала добавьте хотя бы один урок');return}c.published=!c.published;App.save();toast(c.published?'Курс виден вашим ученикам. Видео откроются тем, кому вы дали доступ':'Курс скрыт',4500);VIEWS.courses(v)};
  $$('[data-tab]',v).forEach(b=>b.onclick=()=>{App.courseTab=b.dataset.tab;VIEWS.courses(v)});
  const B=$('#cpB',v);({lessons:tabLessons,access:tabAccess,progress:tabProgress})[tab](B,c,v);
}
function tabLessons(B,c,v){
  B.innerHTML=`${c.lessons.length?`<div class="card glass crs-ls">${c.lessons.map((l,i)=>`<div class="crs-l"><b class="n">${i+1}</b>${l.yt?`<img src="https://i.ytimg.com/vi/${esc(l.yt)}/mqdefault.jpg" alt="" loading="lazy" onerror="this.style.visibility='hidden'">`:'<i class="noimg">📝</i>'}<div class="grow"><b>${esc(l.title)}</b><div class="small muted">${[l.yt?'▶ видео':'без видео',...(l.items||[]).map(x=>`${IT[x.kind][0]} ${esc(x.title)}`)].join(' · ')}</div></div>
     <div class="row crs-a"><button class="btn sm" data-up="${i}" ${i?'':'disabled'} aria-label="Выше">↑</button><button class="btn sm" data-dn="${i}" ${i<c.lessons.length-1?'':'disabled'} aria-label="Ниже">↓</button><button class="btn sm" data-see="${i}">Посмотреть</button><button class="btn sm" data-ed="${i}">✎ Изменить</button></div></div>`).join('')}</div>`
   :`<div class="card glass">${empty('Добавьте первый урок','Вставьте ссылку на видео и прикрепите к нему тест, тренажёр или файл.')}</div>`}<button class="btn pri" id="clAdd" style="margin-top:14px">＋ Урок</button>`;
  $('#clAdd',B).onclick=()=>{if(limitLesson(c))editLesson(c,null)};
  const mv=(i,d)=>{const L=c.lessons;[L[i],L[i+d]]=[L[i+d],L[i]];App.save();VIEWS.courses(v)};
  $$('[data-up]',B).forEach(b=>b.onclick=()=>mv(+b.dataset.up,-1));$$('[data-dn]',B).forEach(b=>b.onclick=()=>mv(+b.dataset.dn,1));
  $$('[data-ed]',B).forEach(b=>b.onclick=()=>editLesson(c,c.lessons[+b.dataset.ed]));
  $$('[data-see]',B).forEach(b=>b.onclick=()=>{const l=c.lessons[+b.dataset.see];const m=modal(`<div class="mh"><h3>${esc(l.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb" id="lsB"></div>`,{wide:true});lessonBody($('#lsB',m),c,Object.assign({},l,{p:{}}),{preview:true})});
}
function editLesson(c,l){
  const X=l?JSON.parse(JSON.stringify(l)):{id:uid(),title:'',yt:'',desc:'',items:[]};let pv='';
  const m=modal(`<div class="mh"><h3>${l?'Урок':'Новый урок'}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
   <label class="lb">Название урока</label><input class="inp" id="leT" maxlength="120" value="${esc(X.title)}" placeholder="Свойства параллелограмма">
   <label class="lb">Ссылка на видео YouTube</label><input class="inp" id="leY" value="${X.yt?'https://youtu.be/'+esc(X.yt):''}" placeholder="https://youtu.be/…"><p class="small muted" style="margin-top:6px">В YouTube Studio выберите доступ <b>«Доступ по ссылке»</b>. Видео с «Ограниченным доступом» ученики не увидят.</p><div id="leV"></div><div id="leE"></div>
   <label class="lb">Пояснение к уроку</label><textarea class="inp" id="leD" rows="3" maxlength="3000" placeholder="Что посмотреть и что сделать">${esc(X.desc||'')}</textarea>
   <label class="lb">Задания и материалы</label><div id="leI"></div><div class="row" style="margin-top:8px"><button class="btn sm" data-add="test">＋ Тест</button><button class="btn sm" data-add="lib">＋ Из библиотеки</button><button class="btn sm" data-add="file">＋ Файл или тренажёр</button><button class="btn sm" data-add="link">＋ Ссылка</button></div></div>
   <div class="mf">${l?'<button class="btn dan" id="leDel">Удалить урок</button><span class="grow"></span>':''}<button class="btn" data-close>Отмена</button><button class="btn pri" id="leGo">Сохранить</button></div>`,{wide:true});
  const items=()=>{$('#leI',m).innerHTML=X.items.length?X.items.map((i,k)=>`<div class="crs-it"><span>${IT[i.kind][0]}</span><b class="grow">${esc(i.title)}</b><small class="muted">${i.kind==='test'?nQ(i.test.questions.length):IT[i.kind][1]}</small><button class="btn sm" data-rm="${k}" aria-label="Убрать">✕</button></div>`).join(''):'<p class="small muted">Пока ничего нет. Добавьте тест, чтобы видеть, как ученик понял тему.</p>';
    $$('[data-rm]',m).forEach(b=>b.onclick=()=>{X.items.splice(+b.dataset.rm,1);items()})};items();
  const vid=()=>{const s=$('#leY',m).value.trim(),id=ytId(s),E=$('#leE',m);E.innerHTML=s&&!id?'<div class="fb no">Это не ссылка на видео YouTube. Нужна ссылка вида https://youtu.be/…</div>':'';if(id===pv)return;pv=id;if(!id){$('#leV',m).innerHTML='';return}
    mountYT($('#leV',m),id,{onError:t=>{if(pv===id)E.innerHTML=`<div class="fb no">${t}</div>`}})};
  $('#leY',m).oninput=vid;vid();
  const pick=(title,list,ok)=>{const p=modal(`<div class="mh"><h3>${title}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${list.length?`<div class="lib-pick">${list.map((x,i)=>`<label><input type="checkbox" value="${i}"><span>${x.ic} ${esc(x.t)}</span><small>${esc(x.s||'')}</small></label>`).join('')}</div>`:'<p class="muted">Здесь пока ничего нет.</p>'}</div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="pkGo">Добавить</button></div>`);
    $('#pkGo',p).onclick=()=>{$$('input:checked',p).forEach(i=>{const r=ok(list[+i.value].x);if(r)X.items.push(r)});p.close();items()}};
  $$('[data-add]',m).forEach(b=>b.onclick=()=>{const k=b.dataset.add;
    if(k==='test')pick('Выберите тест',App.data.tests.map(t=>({x:t,t:t.title,ic:'🧪',s:nQ(t.questions.length)})),fromTest);
    else if(k==='lib'){const L=(App.data.library||[]),fn=id=>(L.find(f=>f.kind==='folder'&&f.id===id)||{}).title;pick('Выберите материалы',L.filter(x=>x.kind!=='folder'&&(x.kind!=='ref'||x.rt==='test'&&App.data.tests.some(t=>t.id===x.rid))).map(x=>({x,t:x.title,ic:x.kind==='link'?'🔗':x.kind==='trainer'?'🎯':x.kind==='ref'?'🧪':'📄',s:fn(x.folder)})),fromLib)}
    else if(k==='link'){const p=modal(`<div class="mh"><h3>Ссылка</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><label class="lb">Название</label><input class="inp" id="lkT" placeholder="Тренажёр: виды четырёхугольников"><label class="lb">Адрес</label><input class="inp" id="lkU" placeholder="https://…"></div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="lkGo">Добавить</button></div>`);
      $('#lkGo',p).onclick=()=>{const u=$('#lkU',p).value.trim();if(!/^https?:\/\//i.test(u)){toast('Ссылка должна начинаться с https://');return}X.items.push({id:uid(),kind:'link',title:$('#lkT',p).value.trim()||u,url:u});p.close();items()}}
    else{const p=modal(`<div class="mh"><h3>Файл или тренажёр</h3><button class="xbtn" data-close>✕</button></div><div class="mb"><div id="flF"></div></div><div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="flGo">Загрузить</button></div>`);const fp=filePicker(p,'#flF',{accept:'application/pdf,image/*,.html',label:'📎 Выбрать PDF, фото или тренажёр (HTML)'});
      $('#flGo',p).onclick=async()=>{if(!fp.files.length){toast('Выберите файлы');return}const g=$('#flGo',p);g.disabled=true;g.textContent='Загрузка…';let bad=0;
        for(const f of fp.files){try{const [s]=await saveFiles([f]);if(s)X.items.push({id:uid(),kind:/\.html?$/i.test(f.name)?'trainer':'file',title:f.name.replace(/\.[^.]+$/,''),files:[s]});else bad++}catch(_){bad++}}
        p.close();items();if(bad)toast('Не загрузилось файлов: '+bad,5000)}}});
  $('#leGo',m).onclick=()=>{const s=$('#leY',m).value.trim();X.title=$('#leT',m).value.trim();X.yt=ytId(s);X.desc=$('#leD',m).value.trim();
    if(!X.title){toast('Введите название урока');return}if(s&&!X.yt){toast('Проверьте ссылку на видео');return}if(!X.yt&&!X.items.length&&!X.desc){toast('Добавьте видео или задание');return}
    const y=course(c.id);if(!y)return;const i=y.lessons.findIndex(z=>z.id===X.id);if(i>=0)y.lessons[i]=X;else y.lessons.push(X);App.save();m.close();toast('Урок сохранён ✓');repaint()};
  const d=$('#leDel',m);if(d)d.onclick=()=>{m.close();confirmBox('Удалить урок из курса?',()=>{const y=course(c.id);y.lessons=y.lessons.filter(z=>z.id!==l.id);App.save();repaint()})};
}
function tabAccess(B,c){
  const S=App.data.students.slice().sort((a,b)=>stuName(a).localeCompare(stuName(b),'ru'));c.access=c.access||[];
  B.innerHTML=`<div class="card glass"><p class="muted" style="margin-bottom:10px">Ученик оплатил — включите доступ. Остальные ученики видят только названия уроков${c.price?' и цену':''}.</p>
   ${S.length?S.map(s=>`<label class="crs-ac"><input type="checkbox" value="${s.id}" ${c.access.includes(s.id)?'checked':''}><span class="grow"><b>${esc(stuName(s))}</b><small class="muted">${s.email?esc(s.email):'нет email — ученик не сможет войти'}</small></span></label>`).join(''):`<p class="muted">Сначала добавьте ученика с его email.</p>`}
   <button class="btn sm" style="margin-top:12px" onclick="App.go('students')">Перейти к ученикам</button></div>${c.published?'':'<div class="fb am" style="margin-top:12px">Курс пока черновик. Чтобы ученики его увидели, нажмите «Показать ученикам».</div>'}`;
  $$('input',B).forEach(i=>i.onchange=()=>{const y=course(c.id);y.access=(y.access||[]).filter(x=>x!==i.value);if(i.checked)y.access.push(i.value);App.save();toast(i.checked?'Доступ открыт ✓':'Доступ закрыт')});
}
function tabProgress(B,c){
  const S=App.data.students.filter(s=>(c.access||[]).includes(s.id));
  if(!S.length||!c.lessons.length){B.innerHTML=`<div class="card glass">${empty('Пока некого показывать','Добавьте уроки и откройте ученикам доступ. Здесь появится, кто что посмотрел и решил.')}</div>`;return}
  B.innerHTML='<p class="muted">Загружаю прогресс…</p>';
  API.progress(c.id).then(P=>{if(!B.isConnected)return;
    const cell=(l,p)=>{if(!p)return '<td class="z">—</td>';const T=(l.items||[]).filter(i=>i.kind==='test'),ok=done(l,p);
      return `<td class="${ok?'ok':'go'}">${l.yt?`<div>▶ ${p.manual?'отметка вручную':p.watched?'просмотрено':(p.pct||0)+'%'}</div>`:''}${T.map(i=>{const r=(p.results||{})[i.id];return `<div title="${esc(i.title)}">🧪 ${r?`${r.correct}/${r.total}${r.n>1?` · попыток: ${r.n}`:''}`:'не решён'}</div>`}).join('')}${!l.yt&&!T.length?'открыт':''}</td>`};
    B.innerHTML=`<div class="card glass" style="overflow-x:auto"><table class="table crs-pt"><thead><tr><th>Ученик</th><th>Пройдено</th>${c.lessons.map((l,i)=>`<th title="${esc(l.title)}">${i+1}. ${esc(l.title)}</th>`).join('')}</tr></thead><tbody>${S.map(s=>{const p=P[s.id]||{},n=c.lessons.filter(l=>done(l,p[l.id])).length;return `<tr><td><b>${esc(stuName(s))}</b></td><td><b>${n}/${c.lessons.length}</b></td>${c.lessons.map(l=>cell(l,p[l.id])).join('')}</tr>`}).join('')}</tbody></table></div><p class="small muted" style="margin-top:10px">Видео засчитано, если посмотрено не меньше 80%. Перемотка не считается. У теста показан лучший результат.</p>`;
  }).catch(e=>{console.error(e);if(B.isConnected)B.innerHTML='<div class="fb no">Не удалось загрузить прогресс. Проверьте интернет и откройте вкладку ещё раз.</div>'});
}

/* ===================== УРОК (ученик и просмотр учителем) ===================== */
let curYT=null;
function lessonBody(box,c,l,{preview=false,onChange}={}){
  if(curYT)curYT.stop();curYT=null;
  box.innerHTML=`${l.yt?'<div class="lv"></div><div class="lvs"></div>':''}${l.desc?`<div class="crs-desc">${esc(l.desc)}</div>`:''}<div class="lit"></div>`;
  const save=async patch=>{if(preview){l.p=merge(l.p,patch,l);paint();return}
    try{l.p=await API.save(c,l,patch);const was=l.done;l.done=done(l,l.p);paint();if(l.done&&!was)toast('Урок пройден ✓');onChange&&onChange(l.done&&!was)}catch(e){console.error(e);toast('Прогресс не сохранился. Проверьте интернет',4500)}};
  const paint=()=>{if(!box.isConnected)return;const p=l.p||{},s=$('.lvs',box);
    if(s)s.innerHTML=p.watched?'<span class="pill ok">✓ Видео посмотрено</span>':box.dataset.manual?'<button class="btn sm" id="lvM">Отметить видео просмотренным</button>':`<span class="small muted">Просмотрено: ${p.pct||0}%. Засчитается с 80%, перемотка не считается.</span>`;
    const b=$('#lvM',box);if(b)b.onclick=()=>save({manual:true});
    $('.lit',box).innerHTML=(l.items||[]).length?`<div class="ttl" style="margin:18px 0 8px">Практика</div>${l.items.map((i,k)=>{const r=(p.results||{})[i.id];return `<div class="crs-it"><span>${IT[i.kind][0]}</span><div class="grow"><b>${esc(i.title)}</b><div class="small muted">${i.kind==='test'?(r?`Лучший результат: ${r.correct} из ${r.total}`:nQ(i.test.questions.length)):IT[i.kind][1]}</div></div><button class="btn sm ${i.kind==='test'&&!r?'pri':''}" data-it="${k}">${i.kind==='test'?(r?'Решить ещё раз':'▶ Решить'):'Открыть'}</button></div>`}).join('')}`:'';
    $$('[data-it]',box).forEach(b=>b.onclick=()=>{const i=l.items[+b.dataset.it];if(i.kind!=='test'){openItem(i);return}
      play({title:i.title,questions:i.test.questions,files:i.test.files,mode:'test',retry:false,onFinish:res=>{
        if(!preview&&!((l.p||{}).results||{})[i.id]&&App.data.results){App.data.results.unshift({id:uid(),title:i.title,res,from:c.title,at:Date.now()});App.save()}
        save({results:{[i.id]:{correct:res.correct,total:res.total}}});return preview?'':'<div class="fb ok">Результат сохранён в курсе ✓</div>'}})})};
  delete box.dataset.manual;paint();
  if(l.yt)curYT=mountYT($('.lv',box),l.yt,{seen:(l.p||{}).seen,onSeen:seen=>save({seen}),onFallback:()=>{box.dataset.manual='1';paint()},onError:()=>{const s=$('.lvs',box);if(s)s.innerHTML=`<div class="fb no">Видео сейчас не открывается. ${preview?'Проверьте доступ в YouTube Studio.':'Напишите учителю.'}</div>`}});
  if(!preview&&!(l.p&&l.p.opened))save({opened:true});
}

/* ===================== УЧЕНИК ===================== */
let MY=null;
VIEWS.mycourses=v=>{
  const draw=()=>{const c=App.myCourse&&(MY||[]).find(x=>x.id===App.myCourse&&x.access);c?studentCourse(v,c):studentList(v)};
  if(MY&&MY.uid===App.user.id)draw();else{MY=null;v.innerHTML='<p class="muted">Загружаю курсы…</p>'}
  const first=!MY;
  API.mine().then(L=>{if(App.route!=='mycourses'||!v.isConnected)return;L.uid=App.user.id;if(first||!App.myCourse){MY=L;draw()}}).catch(e=>{console.error(e);if(first&&App.route==='mycourses')v.innerHTML=`<div class="card glass">${empty('Курсы не загрузились','Проверьте интернет и откройте раздел ещё раз.')}</div>`});
};
function studentList(v){
  const L=MY||[];
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Видеоуроки и практика</div><h1 class="ptitle">Мои курсы</h1></div></div>
   ${L.length?`<div class="tlist">${L.map(c=>{const n=c.lessons.filter(l=>l.done).length,N=c.lessons.length;return `<div class="card glass tcard">${cover(c)}<h4>${esc(c.title)}</h4>${c.desc?`<div class="small muted crs-cl">${esc(c.desc)}</div>`:''}
     ${c.access?`<div class="crs-bar"><i style="width:${N?n/N*100:0}%"></i></div><div class="small muted">Пройдено ${n} из ${N}</div><div class="acts"><button class="btn pri" data-go="${c.id}">${n?n===N?'Повторить':'Продолжить':'Начать'}</button></div>`
     :`<div class="small muted">${nL(N)}${c.price?' · <b>'+money(c.price)+'</b>':''}</div><div class="acts"><button class="btn sm" data-see="${c.id}">🔒 Что внутри</button><button class="btn sm pri" data-ask="${c.id}">Написать учителю</button></div>`}</div>`}).join('')}</div>`
   :`<div class="card glass">${empty('Курсов пока нет','Когда учитель добавит курс, он появится здесь.')}</div>`}`;
  const by=id=>L.find(c=>c.id===id);
  $$('[data-go]',v).forEach(b=>b.onclick=()=>{App.myCourse=b.dataset.go;App.myLesson=null;studentCourse(v,by(b.dataset.go));window.scrollTo(0,0)});
  $$('[data-ask]',v).forEach(b=>b.onclick=()=>App.go('messages'));
  $$('[data-see]',v).forEach(b=>b.onclick=()=>{const c=by(b.dataset.see);modal(`<div class="mh"><h3>${esc(c.title)}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${c.desc?`<p>${esc(c.desc)}</p>`:''}<ol class="crs-toc">${c.lessons.map(l=>`<li>${esc(l.title)}</li>`).join('')}</ol><p class="small muted">Доступ откроет учитель после оплаты.</p></div><div class="mf"><button class="btn pri" data-close>Понятно</button></div>`)});
}
function studentCourse(v,c){
  const L=c.lessons;let i=L.findIndex(l=>l.id===App.myLesson&&l.open);if(i<0)i=L.findIndex(l=>l.open&&!l.done);if(i<0)i=0;
  v.innerHTML=`<div class="phead"><div><div class="eyebrow"><button class="lib-back" id="scBack">← Мои курсы</button></div><h1 class="ptitle">${esc(c.title)}</h1></div></div><div class="crs-wrap"><div class="card glass"><div id="scT"></div><div id="scB"></div><div id="scN"></div></div><div class="card glass crs-side" id="scS"></div></div>`;
  $('#scBack',v).onclick=()=>{if(curYT)curYT.stop();curYT=null;App.myCourse=null;VIEWS.mycourses(v)};
  const side=()=>{const n=L.filter(l=>l.done).length;$('#scS',v).innerHTML=`<b>Пройдено ${n} из ${L.length}</b><div class="crs-bar"><i style="width:${L.length?n/L.length*100:0}%"></i></div>${L.map((l,k)=>`<button data-l="${k}" class="${k===i?'on':''}" ${l.open?'':'disabled'}><span>${l.done?'✓':l.open?k+1:'🔒'}</span>${esc(l.title)}</button>`).join('')}`;
    $$('[data-l]',v).forEach(b=>b.onclick=()=>show(+b.dataset.l));
    $('#scN',v).innerHTML=L[i]&&L[i].done?(L[i+1]?`<div class="fb ok">Урок пройден! ${L[i+1].open?'<button class="btn sm pri" id="scNx">Следующий урок →</button>':''}</div>`:n===L.length?'<div class="fb ok">🎉 Курс пройден полностью!</div>':''):'';
    const x=$('#scNx',v);if(x)x.onclick=()=>show(i+1)};
  const show=k=>{i=k;const l=L[k];if(!l||!l.open)return;App.myLesson=l.id;$('#scT',v).innerHTML=`<h2 class="crs-h">${k+1}. ${esc(l.title)}</h2>`;side();
    lessonBody($('#scB',v),c,l,{onChange:async fresh=>{if(!v.isConnected||App.route!=='mycourses')return;
      if(fresh)try{const N=(await API.mine()).find(x=>x.id===c.id);if(N)N.lessons.forEach(nl=>{const o=L.find(x=>x.id===nl.id);if(o&&!o.open&&nl.open)Object.assign(o,nl)})}catch(_){}
      if($('#scS',v))side()}})};
  if(L.length)show(i);else $('#scB',v).innerHTML='<p class="muted">Учитель ещё добавляет уроки.</p>';
}
window.addEventListener('pagehide',()=>{if(curYT)curYT.stop()});
window.QED_COURSES={ytId,merge,done,API,reset(){MY=null}};

/* ---------- меню ---------- */
const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6"/></svg>';
NAV_T.splice(NAV_T.findIndex(x=>x[0]==='library')+1,0,['courses','Курсы',IC]);NAV_S.splice(1,0,['mycourses','Мои курсы',IC]);TITLES.courses='Курсы';TITLES.mycourses='Мои курсы';
const css=document.createElement('style');css.textContent=`.crs-cover{height:140px;border-radius:14px;overflow:hidden;position:relative;background:var(--cc);display:grid;place-items:center;font-size:2.6rem}.crs-cover img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.crs-cover img+span{display:none}
.crs-yt{aspect-ratio:16/9;background:#0b1418;border-radius:14px;overflow:hidden;margin-top:10px}.crs-yt iframe,.crs-yt>div{width:100%;height:100%;border:0;display:block}.lvs{margin-top:10px}.crs-desc{white-space:pre-wrap;margin-top:14px;line-height:1.6;max-width:70ch}
.crs-l,.crs-it,.crs-ac{display:flex;align-items:center;gap:12px;padding:12px 4px;border-bottom:1px solid var(--bd)}.crs-l:last-child,.crs-ac:last-of-type{border:0}.crs-l .n{width:24px;text-align:center;color:var(--mu)}.crs-l img,.crs-l .noimg{width:96px;height:54px;object-fit:cover;border-radius:8px;background:var(--pl);display:grid;place-items:center;font-style:normal}.crs-l .grow,.crs-it .grow{min-width:0;overflow-wrap:anywhere}
.crs-ac{cursor:pointer}.crs-ac input{width:20px;height:20px;accent-color:var(--p)}.crs-ac small{display:block}.crs-bar{height:8px;border-radius:9px;background:rgba(20,35,43,.1);overflow:hidden;margin:8px 0}.crs-bar i{display:block;height:100%;background:var(--p);border-radius:9px}
.crs-wrap{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}.crs-side{margin:0;position:sticky;top:14px}.crs-side button{display:flex;gap:10px;width:100%;text-align:left;border:0;background:none;padding:10px;border-radius:10px;cursor:pointer}.crs-side button span{width:20px;flex:none;text-align:center;font-weight:800;color:var(--p2)}.crs-side button.on{background:var(--pl);font-weight:700}.crs-side button:disabled{color:var(--mu);cursor:default}
.crs-h{font-size:1.25rem}.crs-toc{margin:12px 0 12px 22px;display:grid;gap:6px}.crs-cl{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}.crs-pt th{max-width:170px;white-space:normal;vertical-align:bottom}.crs-pt td{font-size:.86rem;white-space:nowrap}.crs-pt td.ok{background:#dcfce7}.crs-pt td.go{background:#fef9c3}.crs-pt td.z{color:var(--mu)}
@media(max-width:1000px){.crs-wrap{grid-template-columns:1fr}.crs-side{position:static}}@media(max-width:640px){.crs-l{flex-wrap:wrap}.crs-l img,.crs-l .noimg{width:72px;height:41px}.crs-a{width:100%}}`;document.head.appendChild(css);
})();
