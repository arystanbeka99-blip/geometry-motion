/* =====================================================================
   QED Math Space — облачный режим (Supabase)
   Подключается, когда задан window.QED_SUPABASE. Все экраны работают с теми же
   данными App.data, а этот слой загружает их с сервера и сохраняет изменения обратно.
   Доступ к данным ограничивают правила защиты (RLS) в базе.
   ===================================================================== */
'use strict';
(function(){
if(!window.QED_SUPABASE||!window.supabase)return;
const SB=supabase.createClient(QED_SUPABASE.url,QED_SUPABASE.key,{auth:{persistSession:true,autoRefreshToken:true,storageKey:'qed-auth'}});
const iso=t=>t==null||t===''?null:new Date(t).toISOString();
const ms=t=>t?new Date(t).getTime():null;
const J=x=>JSON.stringify(x);
const isUUID=s=>/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(s||''));
const errText=e=>{const m=(e&&(e.message||e.error_description||e.msg))||String(e);
  if(/SLOT_TAKEN/.test(m))return 'Это время уже заняли — выберите другое';
  if(/duplicate key.*slug/.test(m))return 'Такая ссылка страницы уже занята';
  if(/Token has expired|otp_expired|invalid/i.test(m))return 'Код неверный или устарел — запросите новый';
  if(/rate limit|over_email_send_rate/i.test(m))return 'Слишком много писем — подождите минуту';
  if(/BAD_CODE/.test(m))return 'Неверный код активации';
  if(/CODE_USED/.test(m))return 'Этот код уже использован другим аккаунтом';
  if(/ONLY_TEACHER/.test(m))return 'Код активирует только учитель';
  if(/NOT_ADMIN/.test(m))return 'Доступно только владельцу платформы';
  if(/FREE_LIMIT/.test(m))return (m.match(/FREE_LIMIT: ([^\n]+)/)||[,'На бесплатном тарифе — до 3 учеников'])[1]+'. Подключите подписку';
  if(/PREMIUM_ONLY/.test(m))return 'Библиотека доступна на тарифе «Премиум»';
  if(/COURSE_LIMIT/.test(m))return 'Без «Премиум» — один курс до 3 уроков';
  if(/NO_ACCESS/.test(m))return 'Нет доступа';
  if(/Failed to fetch|NetworkError/i.test(m))return 'Нет связи с сервером — проверьте интернет';
  return m};

const Cloud=window.Cloud={on:true,sb:SB,auth:null,profile:null,snap:{},views:{},pages:{},busy:false,dirty:false,timer:null,ready:false,
  async redeem(code){const {data,error}=await SB.rpc('redeem_code',{code});if(error){toast(errText(error));return null}await Cloud.loadProfile();if(App.data){App.data.plan=effPlan(Cloud.profile);App.data.planUntil=ms(Cloud.profile.plan_until)}Cloud.loadBank(true);return data},
  async loadBank(force){ // MathFort 9 — только при подписке (проверяет сервер)
    if(!App.user){Cloud.bankState=null;return}
    if(BANK.length&&!force)return;
    Cloud.bankState='loading';
    try{const {data,error}=await SB.rpc('mf_bank');
      if(error||!data){const dm=await SB.rpc('mf_demo').catch(()=>({}));
        if(dm&&dm.data&&dm.data.V){window.MF_DEMO=true;window.MF_V=dm.data.V;window.MF_S={};fillBank(dm.data.V,{});Cloud.bankState='demo'}
        else{window.MF_DEMO=false;Cloud.bankState='no';BANK.length=0;TOPICS.length=0}}
      else{window.MF_DEMO=false;window.MF_V=data.V;window.MF_S=data.S;fillBank(data.V,data.S);Cloud.bankState='ok'}}
    catch(e){Cloud.bankState='no'}
    renderSidebar();
    if(['mathfort','generator','cards','tests','inter'].includes(App.route))route();
  },
  async isAdmin(){if(Cloud._adm!=null)return Cloud._adm;const {data}=await SB.rpc('am_i_admin');return Cloud._adm=!!data},
  async createCode(plan,months,note){const {data,error}=await SB.rpc('admin_create_code',{p_plan:plan,p_months:months,p_note:note||''});if(error){toast(errText(error));return null}return data},
  async checkPromo(code){const {data,error}=await SB.rpc('check_promo',{p_code:code});if(error)return null;return data||null},
  async usePromo(code,plan){if(!App.user)return false;const {data}=await SB.rpc('use_promo',{p_code:code,p_plan:plan});return !!data},
  async savePromo(o){const {data,error}=await SB.rpc('admin_save_promo',{p_code:o.code,p_percent:o.percent,p_plans:o.plans,p_until:o.until,p_max:o.max,p_note:o.note||'',p_active:o.active!==false});if(error){toast(errText(error));return null}return data},
  async listPromos(){const {data,error}=await SB.rpc('admin_list_promos');if(error){toast(errText(error));return []}return data||[]},
  async listCodes(){const {data,error}=await SB.rpc('admin_list_codes');if(error){toast(errText(error));return []}return data||[]}};

/* ---------- профиль ---------- */
function effPlan(p){return p&&(p.plan==='pro'||p.plan==='premium')&&(!p.plan_until||new Date(p.plan_until)>new Date())?p.plan:'free'}
function profToUser(p,au){return {id:p.id,role:p.role==='admin'?'teacher':p.role,first:p.first_name||'',last:p.last_name||'',email:p.email||(au&&au.email)||'',phone:p.phone||'',
  avatar:p.avatar_url||'',color:p.color||'mint',subject:p.subject||'Математика',zoom:p.zoom_url||'',plan:p.plan,planUntil:ms(p.plan_until)}}
Cloud.loadProfile=async()=>{const {data:{user}}=await SB.auth.getUser();Cloud.auth=user;if(!user)return null;
  let {data:p}=await SB.from('profiles').select('*').eq('id',user.id).maybeSingle();
  if(!p){await new Promise(r=>setTimeout(r,800));({data:p}=await SB.from('profiles').select('*').eq('id',user.id).maybeSingle())}
  Cloud.profile=p;return p};

/* ---------- загрузка данных учителя ---------- */
const KINDS=['tests','cards','boards','library','lessons','trash','settings','mathfort','sheets','courses'];
async function pullTeacher(){
  const uidT=Cloud.auth.id;
  const q=(t,sel='*')=>SB.from(t).select(sel).eq('teacher_id',uidT);
  const [st,pay,gr,ev,hw,msg,rr,ld,pg,sto]=await Promise.all([q('students'),q('payments'),q('groups'),q('events'),q('homework'),q('messages').order('created_at'),q('reschedule_requests'),q('leads').order('created_at',{ascending:false}),
    SB.from('teacher_pages').select('*').eq('teacher_id',uidT).maybeSingle(),SB.from('teacher_store').select('*').eq('teacher_id',uidT)]);
  for(const r of [st,pay,gr,ev,hw,msg,rr,ld,sto])if(r.error)throw r.error;
  const store_={};(sto.data||[]).forEach(r=>store_[r.kind]=r.data);
  const settings=store_.settings&&!Array.isArray(store_.settings)?store_.settings:{};
  const d=App.loadData('__cloud__');
  d.students=st.data.map(r=>({id:r.id,first:r.first_name,last:r.last_name,grade:r.grade||'',goal:r.goal||'',notes:r.notes||'',email:r.email||'',phone:r.phone||'',parentName:r.parent_name||'',parentPhone:r.parent_phone||'',parentEmail:r.parent_email||'',
    zoom:r.zoom_url||'',price:r.price??'',payMode:r.pay_mode,packN:r.pack_n??undefined,packAsk:r.pack_ask??null,packSkip:r.pack_skip??null,payDay:r.pay_day??'',schedule:r.schedule||'',isTest:r.is_test,game:r.game||{},created:ms(r.created_at),
    payments:pay.data.filter(p=>p.student_id===r.id).sort((a,b)=>ms(a.paid_at)-ms(b.paid_at)).map(p=>({id:p.id,amount:p.amount,date:ms(p.paid_at),note:p.note||''}))}));
  d.groups=gr.data.map(r=>({id:r.id,name:r.name,studentIds:r.student_ids||[]}));
  d.events=ev.data.map(r=>({id:r.id,type:r.type,studentId:r.student_id||'',start:ms(r.start_at),dur:r.dur_min,title:r.title||'',topic:r.topic||'',note:r.note||'',zoom:r.zoom_url||'',att:r.attendance||null,attAt:ms(r.attendance_at),repeatId:r.repeat_id||undefined,leadId:r.lead_id||undefined}));
  d.homework=hw.data.sort((a,b)=>ms(b.created_at)-ms(a.created_at)).map(hwFromRow);
  d.messages={};msg.data.forEach(r=>{const k=r.channel==='parent'?'par:'+r.student_id:r.student_id;(d.messages[k]=d.messages[k]||[]).push({id:r.id,from:r.sender_role==='teacher'?'me':r.sender_role,text:r.body,video:r.video||undefined,at:ms(r.created_at)})});
  d.requests=rr.data.map(r=>({id:r.id,eventId:r.event_id,studentId:r.student_id,fromRole:r.from_role,fromName:r.from_name,oldStart:ms(r.old_start),newStart:ms(r.new_start),reason:r.reason||'',status:r.status,answer:r.answer||'',at:ms(r.created_at),decided:ms(r.decided_at)}));
  d.leads=ld.data.map(r=>({id:r.id,name:r.name,phone:r.phone,grade:r.grade||'',goal:r.goal||'',service:r.service||'',dur:r.dur_min,price:r.price,start:ms(r.start_at),prepay:r.prepay,paid:r.paid,status:r.status,at:ms(r.created_at)}));
  KINDS.filter(k=>k!=='settings'&&k!=='mathfort').forEach(k=>{if(Array.isArray(store_[k]))d[k]=store_[k]});
  if(store_.mathfort&&!Array.isArray(store_.mathfort))d.mf=store_.mathfort;
  Object.assign(d,{tips:settings.tips||{},read:settings.read||{},live:settings.live||null});
  if(pg.data){d.profile=Object.assign({},pg.data.data||{},{slug:pg.data.slug})}
  d.plan=effPlan(Cloud.profile);d.planUntil=ms(Cloud.profile.plan_until);
  return d;
}
function hwFromRow(r){return {id:r.id,studentId:r.student_id,title:r.title,testId:r.test&&r.test.id||null,test:r.test||null,files:r.files||[],note:r.note||'',created:ms(r.created_at),deadline:ms(r.deadline),status:r.status,result:r.result||null,submission:r.submission||null,videos:r.videos||[],grade:r.grade||'',comment:r.comment||'',submitted:ms(r.submitted_at),checked:ms(r.checked_at),returned:ms(r.returned_at)}}

/* ---------- сохранение данных учителя (по разнице с последним снимком) ---------- */
function rowsOf(d){
  const T=Cloud.auth.id,R={students:{},payments:{},groups:{},events:{},homework:{},messages:{},reschedule_requests:{},leads:{},teacher_pages:{},teacher_store:{}};
  const testIds=new Set();
  d.students.forEach(s=>{if(!isUUID(s.id))return;if(s.isTest)testIds.add(s.id);
    R.students[s.id]={id:s.id,teacher_id:T,first_name:s.first||'',last_name:s.last||'',grade:s.grade||null,goal:s.goal||null,notes:s.notes||null,email:(s.email||'').toLowerCase()||null,phone:s.phone||null,
      parent_name:s.parentName||null,parent_phone:s.parentPhone||null,parent_email:(s.parentEmail||'').toLowerCase()||null,game:s.game||{},zoom_url:s.zoom||null,price:s.price===''||s.price==null?null:Math.round(+s.price)||null,
      pay_mode:s.payMode==='month'||s.payMode==='pack'?s.payMode:'lesson',pack_n:s.packN?Math.min(60,Math.max(1,Math.round(+s.packN)||8)):null,pack_ask:s.packAsk??null,pack_skip:s.packSkip??null,pay_day:s.payDay?+s.payDay:null,schedule:s.schedule||null,is_test:!!s.isTest};
    (s.payments||[]).forEach(p=>{if(!isUUID(p.id))p.id=uid();R.payments[p.id]={id:p.id,teacher_id:T,student_id:s.id,amount:Math.round(+p.amount)||1,paid_at:iso(p.date||Date.now()),note:p.note||null}})});
  d.groups.forEach(g=>{if(isUUID(g.id))R.groups[g.id]={id:g.id,teacher_id:T,name:g.name,student_ids:(g.studentIds||[]).filter(isUUID)}});
  d.events.forEach(e=>{if(!isUUID(e.id))return;R.events[e.id]={id:e.id,teacher_id:T,student_id:isUUID(e.studentId)?e.studentId:null,type:e.type,start_at:iso(e.start),dur_min:Math.round(+e.dur)||60,title:e.title||null,topic:e.topic||null,note:e.note||null,zoom_url:e.zoom||null,
    attendance:e.att||null,attendance_at:iso(e.attAt),repeat_id:isUUID(e.repeatId)?e.repeatId:null,lead_id:isUUID(e.leadId)?e.leadId:null}});
  d.homework.forEach(h=>{if(!isUUID(h.id)||!R.students[h.studentId])return;const row={id:h.id,teacher_id:T,student_id:h.studentId,title:hwTitle(h),note:h.note||null,test:h.test||null,files:h.files||[],deadline:iso(h.deadline),status:h.status,result:h.result||null,
    videos:h.videos||[],grade:h.grade||null,comment:h.comment||null,created_at:iso(h.created||Date.now()),checked_at:iso(h.checked),returned_at:iso(h.returned)};
    if(testIds.has(h.studentId)){row.submission=h.submission||null;row.submitted_at=iso(h.submitted)}
    R.homework[h.id]=row});
  Object.entries(d.messages||{}).forEach(([k,arr])=>{const par=k.startsWith('par:'),sid=par?k.slice(4):k;if(!R.students[sid])return;
    arr.forEach(m=>{if(m.from!=='me')return;if(!isUUID(m.id))m.id=uid();R.messages[m.id]={id:m.id,teacher_id:T,student_id:sid,channel:par?'parent':'student',sender_id:T,sender_role:'teacher',body:m.text||'',video:m.video||null,created_at:iso(m.at)}})});
  (d.requests||[]).forEach(r=>{if(isUUID(r.id))R.reschedule_requests[r.id]={id:r.id,status:r.status,answer:r.answer||null,decided_at:iso(r.decided)}});
  (d.leads||[]).forEach(l=>{if(isUUID(l.id))R.leads[l.id]={id:l.id,status:l.status,paid:!!l.paid}});
  if(d.profile&&d.profile.slug){const p=Object.assign({},d.profile);delete p.slug;p.name={first:App.user.first,last:App.user.last};
    R.teacher_pages[T]={teacher_id:T,slug:d.profile.slug,published:true,data:p,updated_at:new Date().toISOString()}}
  const kinds={tests:d.tests,cards:d.cards||[],boards:d.boards,library:d.library||[],sheets:d.sheets||[],courses:d.courses||[],lessons:d.lessons,trash:d.trash||[],mathfort:d.mf||{},settings:{tips:d.tips||{},read:d.read||{},live:d.live||null}};
  Object.entries(kinds).forEach(([k,v])=>R.teacher_store[k]={teacher_id:T,kind:k,data:v??[],updated_at:new Date().toISOString()});
  return R;
}
const ORDER=['students','groups','events','payments','homework','messages','reschedule_requests','leads','teacher_pages','teacher_store'];
const KEYS={teacher_store:'teacher_id,kind',teacher_pages:'teacher_id'};
const UPDATE_ONLY={reschedule_requests:1,leads:1};
const NO_DELETE={messages:1,reschedule_requests:1,leads:1,teacher_pages:1,teacher_store:1};
const cmp=r=>{const x=Object.assign({},r);delete x.updated_at;return J(x)};
function snapshot(d){const R=rowsOf(d);const S={};for(const t in R){S[t]={};for(const id in R[t])S[t][id]=cmp(R[t][id])}return S}
async function pushTeacher(){
  if(Cloud.busy){Cloud.dirty=true;return}
  Cloud.busy=true;Cloud.dirty=false;setSync('saving');
  try{
    const R=rowsOf(App.data),S=Cloud.snap,next={};let firstErr=null;
    for(const t of ORDER){next[t]=Object.assign({},S[t]||{});
      const changed=Object.entries(R[t]).filter(([id,row])=>(S[t]||{})[id]!==cmp(row));
      if(!changed.length)continue;
      try{
        if(UPDATE_ONLY[t]){for(const [id,row] of changed){const {error}=await SB.from(t).update(row).eq('id',id);if(error)throw error}}
        else{const {error}=await SB.from(t).upsert(changed.map(x=>x[1]),{onConflict:KEYS[t]||'id'});if(error)throw error}
        changed.forEach(([id,row])=>next[t][id]=cmp(row));
      }catch(e){firstErr=firstErr||e;console.error(t,e)}
    }
    for(const t of ORDER.slice().reverse()){if(NO_DELETE[t])continue;
      const gone=Object.keys(S[t]||{}).filter(id=>!R[t][id]);
      if(!gone.length)continue;
      try{const {error}=await SB.from(t).delete().in('id',gone);if(error)throw error;gone.forEach(id=>delete next[t][id])}catch(e){firstErr=firstErr||e;console.error(t,e)}}
    Cloud.snap=next;
    if(firstErr){setSync('err');toast('Не всё сохранилось на сервере: '+errText(firstErr),5000);if(/FREE_LIMIT/.test(firstErr.message||'')){await refresh(true);route()}}
    else setSync('ok');
  }catch(e){console.error(e);setSync('err');toast('Не сохранилось на сервере: '+errText(e),5000)}
  finally{Cloud.busy=false;if(Cloud.dirty)schedulePush()}
}
function schedulePush(){clearTimeout(Cloud.timer);Cloud.timer=setTimeout(pushTeacher,500)}
function setSync(s){Cloud.state=s;const el=document.getElementById('syncDot');if(el){el.className='sync '+s;el.title={saving:'Сохраняю…',ok:'Сохранено на сервере',err:'Ошибка сохранения'}[s]}}

/* ---------- ученик и родитель: данные своих учителей ---------- */
async function pullLinked(){
  const [st,ev,hw,pay,msg,rr]=await Promise.all([SB.from('students').select('*'),SB.from('events').select('*'),SB.from('homework').select('*'),SB.from('payments').select('*'),SB.from('messages').select('*').order('created_at'),SB.from('reschedule_requests').select('*')]);
  for(const r of [st,ev,hw,pay,msg,rr])if(r.error)throw r.error;
  const tids=[...new Set(st.data.map(s=>s.teacher_id))];
  const pr=tids.length?await SB.from('profiles').select('*').in('id',tids):{data:[]};
  const views={};
  st.data.forEach(r=>{const tid=r.teacher_id;const t=(pr.data||[]).find(p=>p.id===tid);
    const v=views[tid]=views[tid]||{t:t?profToUser(t):{id:tid,first:'Учитель',last:''},d:Object.assign(App.loadData('__v__'),{students:[],events:[],homework:[],messages:{},requests:[]})};
    v.d.students.push({id:r.id,first:r.first_name,last:r.last_name,grade:r.grade||'',goal:r.goal||'',email:r.email||'',parentPhone:r.parent_phone||'',parentEmail:r.parent_email||'',parentName:r.parent_name||'',game:r.game||{},
      zoom:r.zoom_url||'',price:r.price??'',payMode:r.pay_mode,packN:r.pack_n??undefined,packAsk:r.pack_ask??null,packSkip:r.pack_skip??null,payDay:r.pay_day??'',created:ms(r.created_at),payments:pay.data.filter(p=>p.student_id===r.id).map(p=>({id:p.id,amount:p.amount,date:ms(p.paid_at),note:p.note||''}))})});
  ev.data.forEach(r=>{const v=views[r.teacher_id];if(v)v.d.events.push({id:r.id,type:r.type,studentId:r.student_id,start:ms(r.start_at),dur:r.dur_min,title:r.title||'',topic:r.topic||'',zoom:r.zoom_url||'',att:r.attendance||null,attAt:ms(r.attendance_at)})});
  hw.data.forEach(r=>{const v=views[r.teacher_id];if(v)v.d.homework.push(hwFromRow(r))});
  msg.data.forEach(r=>{const v=views[r.teacher_id];if(!v)return;const k=r.channel==='parent'?'par:'+r.student_id:r.student_id;(v.d.messages[k]=v.d.messages[k]||[]).push({id:r.id,from:r.sender_role==='teacher'?'me':r.sender_role,text:r.body,video:r.video||undefined,at:ms(r.created_at)})});
  rr.data.forEach(r=>{const v=views[r.teacher_id];if(v)v.d.requests.push({id:r.id,eventId:r.event_id,studentId:r.student_id,fromRole:r.from_role,fromName:r.from_name,oldStart:ms(r.old_start),newStart:ms(r.new_start),reason:r.reason||'',status:r.status,answer:r.answer||'',at:ms(r.created_at),decided:ms(r.decided_at)})});
  Cloud.views=views;
  Cloud.viewSnap={};for(const tid in views)Cloud.viewSnap[tid]=J(views[tid].d);
}
// ученик/родитель/посетитель что-то изменил в данных учителя → отправляем только разрешённое
async function pushForeign(tid,d){
  const v=Cloud.views[tid]||Cloud.pages[tid];const old=v?JSON.parse(Cloud.viewSnap&&Cloud.viewSnap[tid]||J({homework:[],messages:{},requests:[],leads:[]})):{homework:[],messages:{},requests:[],leads:[]};
  const me=Cloud.auth&&Cloud.auth.id;const role=App.user&&App.user.role;
  try{
    // сдача ДЗ
    for(const h of d.homework||[]){const o=(old.homework||[]).find(x=>x.id===h.id);
      if(h.status==='submitted'&&(!o||o.status!=='submitted')){const {error}=await SB.rpc('submit_homework',{hw:h.id,sub:h.submission||{text:'',files:[],at:Date.now()},res:h.result||null});if(error)throw error}}
    // сообщения
    for(const [k,arr] of Object.entries(d.messages||{})){const oldIds=new Set(((old.messages||{})[k]||[]).map(m=>m.id||m.at));const par=k.startsWith('par:'),sid=par?k.slice(4):k;
      for(const m of arr){if(oldIds.has(m.id||m.at)||m.from==='me')continue;
        const {error}=await SB.from('messages').insert({teacher_id:tid,student_id:sid,channel:par?'parent':'student',sender_id:me,sender_role:par?'parent':'student',body:m.text||'',video:m.video||null});if(error)throw error}}
    // просьбы о переносе
    for(const r of d.requests||[]){if((old.requests||[]).some(x=>x.id===r.id))continue;
      const {error}=await SB.from('reschedule_requests').insert({teacher_id:tid,student_id:r.studentId,event_id:isUUID(r.eventId)?r.eventId:null,from_user:me,from_role:role==='parent'?'parent':'student',from_name:r.fromName,old_start:iso(r.oldStart),new_start:iso(r.newStart),reason:r.reason||null});if(error)throw error}
    // запись на пробный урок со страницы
    const pg=Cloud.pages[tid];
    for(const l of d.leads||[]){if((old.leads||[]).some(x=>x.id===l.id))continue;
      const {error}=await SB.rpc('book_trial',{p_slug:pg?pg.slug:'',p_name:l.name,p_phone:l.phone,p_grade:l.grade||'',p_goal:l.goal||'',p_service:l.service,p_dur:l.dur,p_start:iso(l.start)});
      if(error){toast(errText(error),6000);closeModals();if(pg)await loadPage(pg.slug);renderPublic(pg.slug);return}}
    if(v){Cloud.viewSnap[tid]=J(d);v.d=d}
    if(Cloud.views[tid])setTimeout(()=>refresh(),400);
  }catch(e){console.error(e);toast('Не отправилось: '+errText(e),5000)}
}

/* ---------- публичная страница ---------- */
async function loadPage(slug){
  const {data:pg}=await SB.from('teacher_pages').select('*').eq('slug',slug).maybeSingle();
  if(!pg)return null;
  const now=Date.now();const {data:busy}=await SB.rpc('busy_slots',{p_slug:slug,p_from:new Date(now).toISOString(),p_to:new Date(now+15*864e5).toISOString()});
  const nm=(pg.data&&pg.data.name)||{};
  const d=Object.assign(App.loadData('__p__'),{profile:Object.assign({},pg.data,{slug:pg.slug}),events:(busy||[]).map((b,i)=>({id:'b'+i,type:'lesson',start:ms(b.start_at),dur:b.dur_min})),leads:[]});
  Cloud.pages[pg.teacher_id]={slug:pg.slug,t:{id:pg.teacher_id,first:nm.first||'',last:nm.last||''},d};
  Cloud.viewSnap=Cloud.viewSnap||{};Cloud.viewSnap[pg.teacher_id]=J(d);
  return Cloud.pages[pg.teacher_id];
}
const _renderPublic=window.renderPublic;
window.renderPublic=function(slug){
  const has=Object.values(Cloud.pages).some(p=>p.slug===slug);
  if(has)return _renderPublic(slug);
  document.body.classList.add('public');$('#view').innerHTML='<div class="card glass" style="max-width:560px;margin:60px auto;text-align:center">Загружаю страницу…</div>';
  loadPage(slug).then(()=>_renderPublic(slug)).catch(()=>_renderPublic(slug));
};
window.teacherList=function(){const out=[];Object.values(Cloud.views).forEach(v=>out.push({t:v.t,d:v.d}));Object.values(Cloud.pages).forEach(p=>out.push({t:p.t,d:p.d}));return out};
window.linkedTeachers=function(){if(!App.user||App.user.role!=='student')return [];return Object.values(Cloud.views).flatMap(v=>v.d.students.map(s=>({t:v.t,d:v.d,s})))};
window.linkedChildren=function(){if(!App.user||App.user.role!=='parent')return [];return Object.values(Cloud.views).flatMap(v=>v.d.students.map(s=>({t:v.t,d:v.d,s})))};

/* ---------- перехват хранилища ---------- */
const _get=store.get.bind(store),_set=store.set.bind(store);
store.get=function(k,def){
  if(k.startsWith('data:')){const id=k.slice(5);
    if(App.user&&id===App.user.id)return App.user.role==='teacher'?App.data:_get('cloud-own:'+id,def);
    const v=Cloud.views[id]||Cloud.pages[id];return v?JSON.parse(J(v.d)):def}
  if(k==='users'){const out=App.user?[App.user]:[];Object.values(Cloud.views).forEach(v=>out.push(v.t));Object.values(Cloud.pages).forEach(p=>out.push(Object.assign({role:'teacher'},p.t)));return out}
  return _get(k,def)};
store.set=function(k,v){
  if(k.startsWith('data:')){const id=k.slice(5);
    if(App.user&&id===App.user.id){if(App.user.role==='teacher'){App.data=v;schedulePush()}else _set('cloud-own:'+id,v);return}
    pushForeign(id,v);return}
  if(k==='users'||k==='session')return;
  return _set(k,v)};

/* ---------- файлы в облачном хранилище ---------- */
const _fs={put:FileStore.put.bind(FileStore),get:FileStore.get.bind(FileStore),del:FileStore.del.bind(FileStore)};
window.newFileId=function(){const me=Cloud.auth?Cloud.auth.id:'anon';
  if(App.user&&App.user.role!=='teacher'&&Cloud.fileTeacher)return `${Cloud.fileTeacher}/sub/${me}/f${uid()}`;return `${me}/f${uid()}`};
FileStore.put=async function(id,blob){await _fs.put(id,blob).catch(()=>{});if(!id.includes('/'))return;
  const {error}=await SB.storage.from('files').upload(id,blob,{upsert:true,contentType:blob.type||'application/octet-stream'});if(error){toast('Файл не загрузился на сервер: '+errText(error),5000);throw error}};
FileStore.get=async function(id){const c=await _fs.get(id).catch(()=>null);if(c||!id.includes('/'))return c;
  const {data,error}=await SB.storage.from('files').download(id);if(error)return null;_fs.put(id,data).catch(()=>{});return data};
FileStore.del=async function(id){await _fs.del(id);if(id.includes('/'))await SB.storage.from('files').remove([id])};
// ученик загружает решение в папку своего учителя
const _doHw=window.doHomework;window.doHomework=function(h){Cloud.fileTeacher=h.tid;return _doHw(h)};
const _recordCircle=window.recordCircle;window.recordCircle=function(t){if(App.user&&App.user.role!=='teacher'&&!Cloud.fileTeacher){const v=Object.values(Cloud.views)[0];if(v)Cloud.fileTeacher=v.t.id}return _recordCircle(t)};

/* ---------- вход по коду из письма ---------- */
window.openAuth=function(tab='login',banner='Войдите, чтобы сохранять варианты и работать с учениками',role0='teacher',pre={}){
  closeModals();let role=role0||'teacher',email=pre.email||'',step='form',first=pre.first||'',last='';
  const m=modal(`<div class="mh"><div class="authlogo"><span class="lg">∎</span><b>QED</b> Math Space</div><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="authban">${giraffe()}<span>🔒 ${esc(banner)}</span></div><div id="aWrap"></div></div>`);
  const W=$('#aWrap',m);
  const roleCard=(r,ic,t,d)=>`<div class="role ${role===r?'on':''}" data-r="${r}">${ic.replace('<svg','<svg width="24" height="24"')}<b>${t}</b><span>${d}</span></div>`;
  function paint(){
    if(step==='code'){
      W.innerHTML=`<div class="ttl" style="margin-top:6px">Введите код из письма</div><p class="small muted">Мы отправили 6-значный код на <b>${esc(email)}</b>. Если письма нет — загляните в «Спам» или «Промоакции».</p>
       <input class="inp otp" id="aCode" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="000000">
       <button class="btn pri" style="width:100%;margin-top:12px" id="aGo">Подтвердить <span class="arr">→</span></button>
       <div class="row sp" style="margin-top:10px"><a class="small" style="cursor:pointer" id="aRe">Отправить код ещё раз</a><a class="small muted" style="cursor:pointer" id="aBack">Изменить почту</a></div>`;
      const c=$('#aCode',W);c.focus();c.oninput=()=>{c.value=c.value.replace(/\D/g,'');if(c.value.length>=6)verify()};
      $('#aGo',W).onclick=verify;$('#aBack',W).onclick=()=>{step='form';paint()};$('#aRe',W).onclick=()=>send(true);return}
    W.innerHTML=`<div class="seg full"><button id="tLogin" class="${tab==='login'?'on':''}">Войти</button><button id="tReg" class="${tab==='reg'?'on':''}">Регистрация</button></div>
     ${tab==='reg'?`<div class="roles three">${roleCard('teacher',I.board,'Учитель','Веду занятия')}${roleCard('student',I.tests,'Ученик','Выполняю ДЗ')}${roleCard('parent',I_FAM,'Родитель','Слежу за успехами')}</div>
       <div class="grid2"><div><label class="lb">Фамилия</label><input class="inp" id="aLast" value="${esc(last)}"></div><div><label class="lb">Имя</label><input class="inp" id="aFirst" value="${esc(first)}"></div></div>`:''}
     <label class="lb">Email</label><input class="inp" id="aEmail" type="email" autocomplete="email" placeholder="${role==='parent'?'parent@mail.kz':role==='student'?'student@mail.kz':'teacher@school.kz'}" value="${esc(email)}">
     ${tab==='reg'&&role==='parent'?'<p class="small muted" style="margin-top:6px">Та же почта, которую вы дали учителю, — по ней платформа найдёт вашего ребёнка. Вход по номеру телефона появится с Telegram-ботом.</p>':''}
     ${tab==='reg'&&role==='student'?'<p class="small muted" style="margin-top:6px">Почта, которую вы дали учителю, — тогда задания и расписание появятся сами.</p>':''}
     ${tab==='reg'?`<label class="chk" style="margin:14px 0"><input type="checkbox" id="aAgree"><span>Регистрируясь, я принимаю <a onclick="openDoc('privacy')">Политику конфиденциальности</a> и <a onclick="openDoc('terms')">Пользовательское соглашение</a>.</span></label>`:'<p class="small muted" style="margin:8px 0 14px">Пароль не нужен — пришлём код на почту.</p>'}
     <button class="btn pri" style="width:100%" id="aGo">Получить код <span class="arr">→</span></button>`;
    $('#tLogin',W).onclick=()=>{keep();tab='login';paint()};$('#tReg',W).onclick=()=>{keep();tab='reg';paint()};
    $$('.role',W).forEach(r=>r.onclick=()=>{keep();role=r.dataset.r;paint()});
    $('#aGo',W).onclick=()=>send(false);$$('input',W).forEach(i=>i.onkeydown=e=>{if(e.key==='Enter')send(false)});
  }
  function keep(){const g=id=>{const x=$('#'+id,W);return x?x.value.trim():null};email=g('aEmail')??email;first=g('aFirst')??first;last=g('aLast')??last}
  async function send(again){
    if(!again){keep();
      if(!/^\S+@\S+\.\S+$/.test(email)){toast('Введите корректный email');return}
      if(tab==='reg'){if(!first){toast('Введите имя');return}if(!$('#aAgree',W).checked){toast('Нужно принять соглашение');return}}}
    const b=$('#aGo',W)||$('#aRe',W);if(b)b.disabled=true;
    const {error}=await SB.auth.signInWithOtp({email:email.toLowerCase(),options:{shouldCreateUser:tab==='reg',data:tab==='reg'?{role,first_name:first,last_name:last}:undefined}});
    if(b)b.disabled=false;
    if(error){toast(/Signups not allowed|not found|Invalid login/i.test(error.message)&&tab==='login'?'Аккаунт с такой почтой не найден — нажмите «Регистрация»':errText(error),5000);return}
    step='code';paint();if(again)toast('Код отправлен ещё раз');
  }
  async function verify(){
    const code=$('#aCode',W).value.trim();if(code.length<6)return;
    const {error}=await SB.auth.verifyOtp({email:email.toLowerCase(),token:code,type:'email'});
    if(error){toast(errText(error));return}
    m.close();await boot(true);
  }
  paint();
};
window.logout=async function(){await SB.auth.signOut();App.user=null;App.data=null;Cloud._adm=null;BANK.length=0;TOPICS.length=0;Cloud.bankState=null;Cloud.views={};Cloud.snap={};toast('Вы вышли из аккаунта');location.hash='#/home';route()};
App.saveUser=async function(){const u=this.user;if(!u)return;const {error}=await SB.from('profiles').update({first_name:u.first||'',last_name:u.last||'',avatar_url:u.avatar||null,color:u.color||'mint',subject:u.subject||null,zoom_url:u.zoom||null}).eq('id',u.id);
  if(error)toast('Профиль не сохранился: '+errText(error))};

/* ---------- загрузка после входа ---------- */
async function refresh(force){
  if(!App.user)return;
  if(App.user.role==='teacher'){if(Cloud.busy||Cloud.dirty||(!force&&Cloud.timer&&Cloud.state==='saving'))return;
    const d=await pullTeacher();const keepTips=App.data&&App.data.tips;App.data=d;if(keepTips)d.tips=Object.assign({},d.tips,keepTips);Cloud.snap=snapshot(d)}
  else{await pullLinked();App.data=Object.assign(App.loadData('__own__'),_get('cloud-own:'+App.user.id,{}))}
}
async function boot(fresh){
  try{
    const {data:{session}}=await SB.auth.getSession();
    if(!session){App.user=null;App.data=null;Cloud.ready=true;route();return}
    const p=await Cloud.loadProfile();if(!p){toast('Профиль не найден');return}
    App.data=App.loadData('__boot__');App.user=profToUser(p,Cloud.auth);App.applyTheme();
    await refresh(true);
    Cloud.ready=true;renderFooter();
    Cloud.loadBank(true);
    if(fresh){toast('Добро пожаловать, '+(App.user.first||'')+'! 🦒');afterLogin()}else route();
    setTimeout(remindLoop,1500);
  }catch(e){console.error(e);toast('Не удалось загрузить данные: '+errText(e),6000)}
}
Cloud.boot=boot;Cloud.refresh=refresh;
// обновление данных с сервера каждые 40 секунд и при возвращении на вкладку
setInterval(async()=>{if(!App.user||document.hidden||document.querySelector('.mback,.player,.bwrap'))return;try{const before=J(App.data);await refresh();if(J(App.data)!==before){renderSidebar();if(!document.activeElement||!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))route()}}catch(e){}},40000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&App.user&&!document.querySelector('.mback,.player,.bwrap'))refresh().then(()=>{renderSidebar()}).catch(()=>{})});
SB.auth.onAuthStateChange((ev,ses)=>{if(ev==='SIGNED_IN'&&ses&&App.user&&ses.user&&ses.user.id!==App.user.id){location.reload();return}if(ev==='SIGNED_OUT'){BANK.length=0;TOPICS.length=0;Cloud.bankState=null;if(App.user){App.user=null;App.data=null;renderSidebar();route()}}});
// индикатор сохранения в меню
const _rs=window.renderSidebar;window.renderSidebar=function(){_rs();const u=$('.sb-user .rl');if(u&&App.user&&App.user.role==='teacher'&&!$('#syncDot'))u.insertAdjacentHTML('beforeend',' <i id="syncDot" class="sync '+(Cloud.state||'ok')+'" title="Сохранено на сервере"></i>')};
// старые локальные данные больше не используются в облачном режиме
App.load=function(){};
App.user=null;App.data=null;
boot(false);
})();

/* ===================== TELEGRAM ===================== */
(function(){
if(!window.Cloud)return;
const SB=Cloud.sb;
const fn=async(body)=>{const {data,error}=await SB.functions.invoke('tg-auth',{body});if(error){let m=error.message;try{const j=await error.context.json();m=j.error||m}catch(e){}throw new Error(m)}return data};
// подключить уведомления вошедшему пользователю
window.connectTelegram=async function(){
  if(!App.user){openAuth('login');return}
  const w=window.open('about:blank','_blank');
  try{const {url}=await fn({action:'link'});if(w)w.location=url;else location.href=url;
    toast('Откроется Telegram — нажмите «Запустить» (Start) в боте',6000);
    let n=0;const t=setInterval(async()=>{n++;const s=await fn({action:'status'}).catch(()=>({}));if(s.linked||n>60){clearInterval(t);if(s.linked){toast('✅ Telegram подключён');Cloud.tgLinked=true;paintTg()}}},3000);
  }catch(e){if(w)w.close();toast('Не удалось подключить Telegram: '+e.message,5000)}
};
async function paintTg(){
  if(!App.user)return;
  if(Cloud.tgLinked==null){const s=await fn({action:'status'}).catch(()=>null);Cloud.tgLinked=!!(s&&s.linked)}
  $$('.tgbtn').forEach(b=>{if(Cloud.tgLinked){b.textContent='✓ Подключён';b.classList.remove('pri');b.onclick=async()=>{if(confirm('Отключить уведомления в Telegram?')){await fn({action:'unlink'});Cloud.tgLinked=false;paintTg()}}}});
}
const _route=window.route;window.route=function(){_route();if(App.route==='notif')paintTg()};
window.addEventListener('hashchange',()=>setTimeout(()=>{if(App.route==='notif')paintTg()},60));
const _os=window.openSettings;window.openSettings=function(){_os();paintTg()};
// вход по номеру телефона через бота
window.telegramLogin=async function(){
  closeModals();
  let code='',timer=null;
  const m=modal(`<div class="mh"><div class="authlogo"><span class="lg">∎</span><b>QED</b> Math Space</div><button class="xbtn" data-close>✕</button></div>
   <div class="mb"><div class="ttl">Вход по номеру телефона</div>
   <ol class="steps"><li>Откройте бота <b>@qedmath_akerke_bot</b> и нажмите <b>«Запустить»</b>.</li><li>Нажмите <b>«📱 Поделиться номером»</b>.</li><li>Бот пришлёт 6-значный код — введите его здесь.</li></ol>
   <a class="btn pri big" id="tgOpen" target="_blank" rel="noopener" style="width:100%">✈ Открыть Telegram</a>
   <div id="tgState" class="small muted" style="margin-top:12px;text-align:center">Подготовка…</div>
   <div id="tgCodeBox" style="display:none;margin-top:12px"><input class="inp otp" id="tgCode" inputmode="numeric" maxlength="8" placeholder="000000"><button class="btn pri" style="width:100%;margin-top:10px" id="tgGo">Войти</button></div>
   <p class="small muted" style="margin-top:14px">Для родителей: используйте номер, который вы дали учителю. Если аккаунта ещё нет — он создастся сам.</p></div>`,{onClose:()=>clearInterval(timer)});
  const st=$('#tgState',m);
  try{const r=await fn({action:'login'});code=r.code;$('#tgOpen',m).href=r.url;st.textContent='Ждём подтверждения в Telegram…'}
  catch(e){st.textContent='Не удалось начать вход: '+e.message;return}
  const showCode=()=>{if($('#tgCodeBox',m).style.display!=='none')return;$('#tgCodeBox',m).style.display='';st.textContent='Код отправлен вам в Telegram.';const c=$('#tgCode',m);c.focus();c.oninput=()=>{c.value=c.value.replace(/\D/g,'');if(c.value.length>=6)go()}};
  timer=setInterval(async()=>{const s=await fn({action:'poll',code}).catch(()=>({}));
    if(s.status==='phone')st.textContent='Нажмите «📱 Поделиться номером» в боте…';
    if(s.status==='code')showCode();
    if(s.status==='expired'){clearInterval(timer);st.textContent='Время вышло — откройте вход заново.'}},2500);
  $('#tgOpen',m).addEventListener('click',()=>setTimeout(()=>st.textContent='Ждём подтверждения в Telegram…',500));
  async function go(){const otp=$('#tgCode',m).value;if(otp.length<6)return;
    try{const r=await fn({action:'verify',code,otp});const {error}=await SB.auth.setSession({access_token:r.access_token,refresh_token:r.refresh_token});if(error)throw error;
      clearInterval(timer);m.close();await Cloud.boot(true)}
    catch(e){toast(/BAD_OTP/.test(e.message)?'Неверный код':/TOO_MANY/.test(e.message)?'Слишком много попыток — начните вход заново':e.message)}}
  $('#tgGo',m).onclick=go;
};
// кнопка в окне входа
const _oa=window.openAuth;window.openAuth=function(...a){_oa(...a);const W=$('#aWrap');if(!W)return;
  const add=()=>{if($('#tgLoginBtn'))return;const go=$('#aGo',W);if(!go||$('#aCode'))return;
    go.insertAdjacentHTML('afterend','<div class="or"><span>или</span></div><button class="btn big" id="tgLoginBtn" style="width:100%">📱 Войти по номеру через Telegram</button>');
    $('#tgLoginBtn').onclick=()=>telegramLogin()};
  add();new MutationObserver(add).observe(W,{childList:true,subtree:true})};
})();
