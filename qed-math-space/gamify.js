/* ===== QED · Мой герой: опыт, уровни, серия без пропусков, сундуки, гардероб, питомцы, достижения =====
   Опыт считается только из того, что отмечает учитель (посещаемость, ДЗ, оценки, бонусы) + практика (с дневным лимитом).
   Сундуки детерминированы: i-й сундук ученика всегда даёт один и тот же предмет — накрутить нельзя. */
(function(){
'use strict';
/* ---------- утилиты ---------- */
const hx=h=>{h=h.replace('#','');return [0,2,4].map(i=>parseInt(h.substr(i,2),16))};
const shade=(h,p)=>'#'+hx(h).map(v=>Math.max(0,Math.min(255,Math.round(p<0?v*(1+p):v+(255-v)*p)))).map(v=>v.toString(16).padStart(2,'0')).join('');
const hash=s=>{let h=1779033703^s.length;for(let i=0;i<s.length;i++){h=Math.imul(h^s.charCodeAt(i),3432918353);h=h<<13|h>>>19}return ()=>{h=Math.imul(h^h>>>16,2246822507);h=Math.imul(h^h>>>13,3266489909);return (h^=h>>>16)>>>0}};
const rng=seed=>{let a=hash(seed)();return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}};
let gid=0;const uidS=()=>'g'+(++gid)+Math.random().toString(36).slice(2,6);

/* ---------- редкость ---------- */
const RAR={common:['Обычный','#94a3b8',58],rare:['Редкий','#3b82f6',28],epic:['Эпический','#a855f7',11],legendary:['Легендарный','#f59e0b',3]};

/* ---------- герои ---------- */
const HEROES={
  aya:{name:'Айя',hair:'bun',hc:'#4a2c1d',skin:'#f6cfb4',eye:'#6b3f1f',top:'#f5efe6',pants:'#7fa7d6',girl:1},
  mira:{name:'Мира',hair:'long',hc:'#1f1a2e',skin:'#e9b996',eye:'#3a2618',top:'#ffb4c6',pants:'#3b4a6b',girl:1},
  arman:{name:'Арман',hair:'short',hc:'#2a1c14',skin:'#efc3a0',eye:'#4b2e1a',top:'#7dd3c0',pants:'#334155'},
  timur:{name:'Тимур',hair:'curly',hc:'#e6c27a',skin:'#f7d6bf',eye:'#2f6b8f',top:'#93c5fd',pants:'#475569'},
};

/* ---------- предметы ---------- */
const ITEMS=[
 // одежда (цвет толстовки)
 ['top_mint','top','Мятная толстовка','common','#7dd3c0'],['top_coral','top','Коралловая толстовка','common','#fb8f7a'],['top_sky','top','Небесная толстовка','common','#8ec5ff'],
 ['top_sun','top','Солнечная толстовка','common','#fcd34d'],['top_lav','top','Лавандовая толстовка','rare','#c4b5fd'],['top_navy','top','Тёмно-синяя толстовка','rare','#1e3a8a'],
 ['top_black','top','Чёрная толстовка','epic','#1f2937'],['top_gold','top','Золотая толстовка','legendary','#f5b800'],
 // шапки
 ['hat_cap','hat','Кепка','common','#ef4444'],['hat_beanie','hat','Шапка-бини','common','#6366f1'],['hat_flower','hat','Цветок в волосах','common','#f472b6'],
 ['hat_phones','hat','Наушники','rare','#0ea5e9'],['hat_grad','hat','Шапка выпускника','epic','#111827'],['hat_wizard','hat','Шляпа волшебника','epic','#7c3aed'],['hat_crown','hat','Корона','legendary','#facc15'],
 // очки
 ['gl_round','glasses','Круглые очки','common','#334155'],['gl_star','glasses','Очки-звёзды','rare','#f59e0b'],['gl_heart','glasses','Очки-сердечки','rare','#ec4899'],['gl_cool','glasses','Солнцезащитные очки','epic','#0f172a'],
 // шея
 ['nk_bow','neck','Бабочка','common','#dc2626'],['nk_scarf','neck','Шарф','rare','#f97316'],['nk_medal','neck','Золотая медаль','epic','#f59e0b'],
 // спина
 ['bk_bag','back','Рюкзак','common','#64748b'],['bk_bagpink','back','Розовый рюкзак','common','#f9a8d4'],['bk_wings','back','Крылья ангела','epic','#ffffff'],['bk_cape','back','Плащ героя','legendary','#b91c1c'],
 // питомцы из сундуков
 ['pet_dragon','pet','Дракончик','legendary'],['pet_unicorn','pet','Единорог','legendary'],
].map(([id,slot,name,r,c])=>({id,slot,name,r,c}));
const IT=Object.fromEntries(ITEMS.map(x=>[x.id,x]));
/* питомцы в магазине (за монеты) */
const PETS={cat:['Котик',120,'common'],dog:['Щенок',120,'common'],hamster:['Хомячок',90,'common'],fox:['Лисёнок',260,'rare'],owl:['Совёнок',260,'rare'],panda:['Панда',420,'epic'],
  dragon:['Дракончик',900,'legendary'],unicorn:['Единорог',1100,'legendary']};

/* ---------- рисование героя ---------- */
function hair(h,c,part){const d=shade(c,-.25),l=shade(c,.25);
  if(h==='bun'){if(part==='back')return '';
    return `<circle cx="120" cy="34" r="25" fill="${c}"/><path d="M104 28 Q120 18 136 30" stroke="${l}" stroke-width="3" fill="none" opacity=".6"/><path d="M100 40 Q120 30 140 42" stroke="${d}" stroke-width="2" fill="none"/>
     <path d="M58 106 Q52 46 120 42 Q188 46 182 106 Q176 80 154 70 Q132 88 96 80 Q72 84 58 106Z" fill="${c}"/><path d="M76 62 Q100 48 128 52" stroke="${l}" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>
     <path d="M60 100 Q54 132 68 156 Q70 130 72 110Z" fill="${c}"/><path d="M180 100 Q186 132 172 156 Q170 130 168 110Z" fill="${c}"/>`}
  if(h==='long'){if(part==='back')return `<path d="M58 96 Q44 190 66 250 Q120 262 174 250 Q196 190 182 96Z" fill="${d}"/>`;
    return `<path d="M58 112 Q54 44 120 42 Q186 44 182 112 Q172 74 134 66 Q116 92 76 88 Q64 96 58 112Z" fill="${c}"/><path d="M134 66 Q150 90 178 98" stroke="${d}" stroke-width="2" fill="none"/>
     <path d="M80 60 Q104 48 132 52" stroke="${l}" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/><path d="M58 104 Q50 160 62 200 Q72 160 70 116Z" fill="${c}"/><path d="M182 104 Q190 160 178 200 Q168 160 170 116Z" fill="${c}"/>`}
  if(h==='short'){if(part==='back')return '';
    return `<path d="M58 104 Q52 44 120 38 Q188 44 182 104 Q178 84 166 74 L158 88 L150 70 L136 86 L128 66 L114 84 L102 68 L94 86 L82 74 Q66 84 58 104Z" fill="${c}"/>
     <path d="M82 54 Q108 42 140 48" stroke="${l}" stroke-width="4" fill="none" opacity=".45" stroke-linecap="round"/>`}
  // curly
  if(part==='back')return '';
  const pts=[[62,96],[60,76],[70,58],[86,46],[104,40],[122,38],[140,41],[156,48],[170,60],[178,78],[180,98],[92,64],[112,58],[132,58],[150,64],[76,80],[164,80]];
  return pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="${i>10?13:15}" fill="${i%3?c:d}"/>`).join('')+pts.slice(0,11).map(([x,y])=>`<circle cx="${x-4}" cy="${y-5}" r="4" fill="${l}" opacity=".5"/>`).join('');}

function itemSVG(it,layer){if(!it)return '';const c=it.c||'#64748b',d=shade(c,-.3),l=shade(c,.35);
  switch(it.id){
  case 'bk_bag':case 'bk_bagpink':return layer!=='back'?'':`<rect x="62" y="168" width="116" height="100" rx="26" fill="${d}"/><rect x="70" y="176" width="100" height="86" rx="22" fill="${c}"/>`;
  case 'bk_wings':return layer!=='back'?'':`<g opacity=".97"><path d="M92 190 Q30 130 10 170 Q20 200 40 206 Q20 222 34 238 Q60 240 92 220Z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M148 190 Q210 130 230 170 Q220 200 200 206 Q220 222 206 238 Q180 240 148 220Z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
    <path d="M40 184 Q66 192 86 204 M38 218 Q64 214 88 214" stroke="#cbd5e1" stroke-width="2" fill="none"/><path d="M200 184 Q174 192 154 204 M202 218 Q176 214 152 214" stroke="#cbd5e1" stroke-width="2" fill="none"/></g>`;
  case 'bk_cape':return layer!=='back'?'':`<path d="M82 166 Q120 176 158 166 Q190 250 176 330 Q120 344 64 330 Q50 250 82 166Z" fill="${c}"/><path d="M82 166 Q72 250 64 330" stroke="${d}" stroke-width="4" fill="none" opacity=".5"/>`;
  case 'hat_cap':return `<path d="M64 82 Q66 36 120 34 Q174 36 176 82 Q120 70 64 82Z" fill="${c}"/><path d="M64 82 Q120 70 176 82 Q186 88 196 84 Q190 74 176 76" fill="${d}"/><circle cx="120" cy="36" r="5" fill="${d}"/><path d="M96 44 Q118 38 146 46" stroke="${l}" stroke-width="3" fill="none" opacity=".6"/>`;
  case 'hat_beanie':return `<path d="M62 84 Q60 26 120 24 Q180 26 178 84Z" fill="${c}"/><rect x="58" y="72" width="124" height="20" rx="10" fill="${d}"/><circle cx="120" cy="20" r="12" fill="${l}"/><path d="M80 40 L80 70 M100 30 L100 70 M120 28 L120 70 M140 30 L140 70 M160 40 L160 70" stroke="${d}" stroke-width="2" opacity=".5"/>`;
  case 'hat_flower':return `<g transform="translate(160 62)">${[0,72,144,216,288].map(a=>`<ellipse cx="0" cy="-11" rx="8" ry="12" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="7" fill="#fde047"/></g>`;
  case 'hat_phones':return `<path d="M56 108 Q56 30 120 30 Q184 30 184 108" stroke="${d}" stroke-width="9" fill="none"/><rect x="44" y="92" width="24" height="38" rx="10" fill="${c}"/><rect x="172" y="92" width="24" height="38" rx="10" fill="${c}"/><rect x="48" y="98" width="8" height="26" rx="4" fill="${l}" opacity=".6"/>`;
  case 'hat_grad':return `<path d="M72 64 L120 46 L168 64 L120 82Z" fill="#1f2937"/><path d="M58 52 L120 30 L182 52 L120 74Z" fill="${c}"/><path d="M168 54 L172 90" stroke="#facc15" stroke-width="3"/><circle cx="172" cy="92" r="5" fill="#facc15"/>`;
  case 'hat_wizard':return `<path d="M64 74 Q120 64 176 74 Q150 40 134 -6 Q108 30 64 74Z" fill="${c}"/><path d="M58 76 Q120 60 182 76 Q184 86 176 88 Q120 76 64 88 Q56 86 58 76Z" fill="${d}"/><path d="M112 40 l3 7 7 1 -5 5 1 7 -6 -3 -6 3 1 -7 -5 -5 7 -1Z" fill="#fde047"/><circle cx="140" cy="54" r="3" fill="#fde047"/>`;
  case 'hat_crown':return `<path d="M74 70 L70 30 L94 50 L120 22 L146 50 L170 30 L166 70Z" fill="${c}" stroke="#b45309" stroke-width="2"/><rect x="72" y="64" width="96" height="12" rx="4" fill="#eab308"/><circle cx="120" cy="50" r="6" fill="#ef4444"/><circle cx="94" cy="60" r="4" fill="#3b82f6"/><circle cx="146" cy="60" r="4" fill="#22c55e"/>`;
  case 'gl_round':return `<circle cx="97" cy="108" r="17" fill="rgba(255,255,255,.18)" stroke="${c}" stroke-width="3.5"/><circle cx="143" cy="108" r="17" fill="rgba(255,255,255,.18)" stroke="${c}" stroke-width="3.5"/><path d="M114 106 Q120 102 126 106" stroke="${c}" stroke-width="3" fill="none"/>`;
  case 'gl_star':{const st=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 -20 L6 -6 L21 -6 L9 3 L13 18 L0 9 L-13 18 L-9 3 L-21 -6 L-6 -6Z" fill="${c}" fill-opacity=".55" stroke="${d}" stroke-width="2.5"/>`;return st(97,108)+st(143,108)+`<path d="M116 104 L124 104" stroke="${d}" stroke-width="3"/>`}
  case 'gl_heart':{const hr=(x,y)=>`<path transform="translate(${x} ${y})" d="M0 14 C-22 0 -18 -16 -8 -16 C-3 -16 0 -12 0 -9 C0 -12 3 -16 8 -16 C18 -16 22 0 0 14Z" fill="${c}" fill-opacity=".55" stroke="${d}" stroke-width="2.5"/>`;return hr(97,108)+hr(143,108)+`<path d="M114 104 L126 104" stroke="${d}" stroke-width="3"/>`}
  case 'gl_cool':return `<path d="M78 98 L116 98 Q116 122 98 122 Q80 122 78 98Z" fill="${c}"/><path d="M124 98 L162 98 Q160 122 142 122 Q124 122 124 98Z" fill="${c}"/><path d="M74 98 L166 98" stroke="${c}" stroke-width="4"/><path d="M86 104 L96 104" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M132 104 L142 104" stroke="#fff" stroke-width="3" opacity=".5"/>`;
  case 'nk_bow':return `<path d="M120 166 L100 156 L100 178Z" fill="${c}"/><path d="M120 166 L140 156 L140 178Z" fill="${c}"/><circle cx="120" cy="167" r="6" fill="${d}"/>`;
  case 'nk_scarf':return `<path d="M84 160 Q120 180 156 160 Q160 172 156 178 Q120 196 84 178 Q80 170 84 160Z" fill="${c}"/><path d="M140 176 L150 216 L134 216 L128 180Z" fill="${d}"/><path d="M92 168 L96 176 M104 172 L108 180 M116 174 L120 182 M128 172 L132 180" stroke="${l}" stroke-width="3"/>`;
  case 'nk_medal':return `<path d="M100 158 L116 196 M140 158 L124 196" stroke="#2563eb" stroke-width="6"/><circle cx="120" cy="204" r="14" fill="${c}" stroke="#b45309" stroke-width="2"/><path d="M120 196 l2.5 5.5 6 .5 -4.5 4 1.5 6 -5.5 -3 -5.5 3 1.5 -6 -4.5 -4 6 -.5Z" fill="#fff7d6"/>`;
  }return ''}

function heroSVG(look,eq,opt={}){const H=HEROES[look&&look.hero]||HEROES.aya;eq=eq||{};const id=uidS();
  const top=(eq.top&&IT[eq.top]&&IT[eq.top].c)||H.top,td=shade(top,-.18),tl=shade(top,.25),pants=H.pants,pd=shade(pants,-.2),skin=H.skin,sd=shade(skin,-.12);
  const it=s=>eq[s]&&IT[eq[s]];
  return `<svg viewBox="-10 -14 260 390" xmlns="http://www.w3.org/2000/svg" class="${opt.cls||''}" ${opt.w?`width="${opt.w}"`:''}>
  <defs><radialGradient id="${id}sk" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="${shade(skin,.12)}"/><stop offset="1" stop-color="${skin}"/></radialGradient>
   <linearGradient id="${id}tp" x1="0" x2="1"><stop offset="0" stop-color="${tl}"/><stop offset=".55" stop-color="${top}"/><stop offset="1" stop-color="${td}"/></linearGradient>
   <radialGradient id="${id}ey" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${shade(H.eye,.45)}"/><stop offset="1" stop-color="${H.eye}"/></radialGradient></defs>
  <ellipse cx="120" cy="360" rx="72" ry="11" fill="rgba(15,23,42,.18)"/>
  ${itemSVG(it('back'),'back')}${hair(H.hair,H.hc,'back')}
  <path d="M96 246 L92 338 Q92 346 100 346 L114 346 Q118 346 118 338 L120 262Z" fill="${pants}"/><path d="M144 246 L148 338 Q148 346 140 346 L126 346 Q122 346 122 338 L120 262Z" fill="${pd}"/>
  <path d="M100 300 Q106 304 112 300" stroke="${pd}" stroke-width="2" fill="none"/>
  <path d="M86 340 Q88 330 100 332 L116 334 Q123 337 121 348 Q119 356 104 356 L92 356 Q82 355 86 340Z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/><path d="M154 340 Q152 330 140 332 L124 334 Q117 337 119 348 Q121 356 136 356 L148 356 Q158 355 154 340Z" fill="#fff" stroke="#cbd5e1" stroke-width="2"/>
  <path d="M86 352 L120 352 M120 352 L154 352" stroke="#e2e8f0" stroke-width="3"/>
  <path d="M80 172 Q60 192 58 232 Q58 248 70 248 Q80 248 82 236 L88 198Z" fill="${td}"/><path d="M160 172 Q180 192 182 232 Q182 248 170 248 Q160 248 158 236 L152 198Z" fill="${td}"/>
  <circle cx="70" cy="252" r="9" fill="${skin}"/><circle cx="170" cy="252" r="9" fill="${skin}"/>
  <path d="M78 168 Q120 150 162 168 Q174 204 166 252 Q120 264 74 252 Q66 204 78 168Z" fill="url(#${id}tp)"/>
  <path d="M74 244 Q120 256 166 244 L166 252 Q120 264 74 252Z" fill="${td}"/>
  <path d="M96 222 Q120 216 144 222 L140 244 Q120 249 100 244Z" fill="${td}" opacity=".7"/>
  ${it('back')&&/bag/.test(it('back').id)?`<path d="M82 170 L92 246" stroke="${shade(it('back').c,-.3)}" stroke-width="7" stroke-linecap="round"/><path d="M158 170 L148 246" stroke="${shade(it('back').c,-.3)}" stroke-width="7" stroke-linecap="round"/>`:''}
  <rect x="109" y="144" width="22" height="20" rx="6" fill="${sd}"/>
  <path d="M86 166 Q120 190 154 166 Q140 154 120 154 Q100 154 86 166Z" fill="${td}"/>
  <path d="M111 174 L109 202 M129 174 L131 202" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".85"/><circle cx="109" cy="204" r="3" fill="#fff"/><circle cx="131" cy="204" r="3" fill="#fff"/>
  ${itemSVG(it('neck'))}
  <circle cx="60" cy="108" r="11" fill="${sd}"/><circle cx="180" cy="108" r="11" fill="${sd}"/>
  <ellipse cx="120" cy="100" rx="61" ry="59" fill="url(#${id}sk)"/>
  <ellipse cx="84" cy="128" rx="10" ry="6" fill="#ff7b93" opacity=".33"/><ellipse cx="156" cy="128" rx="10" ry="6" fill="#ff7b93" opacity=".33"/>
  ${[97,143].map(x=>`<ellipse cx="${x}" cy="110" rx="12" ry="14" fill="#fff"/><ellipse cx="${x}" cy="111" rx="9.5" ry="11.5" fill="url(#${id}ey)"/><ellipse cx="${x}" cy="112" rx="4.6" ry="6" fill="#1b1b2f"/>
    <circle cx="${x+3.5}" cy="105" r="3.6" fill="#fff"/><circle cx="${x-3.5}" cy="116" r="1.6" fill="#fff" opacity=".9"/>
    <path d="M${x-13} 102 Q${x} 92 ${x+13} 101" stroke="#2b1d16" stroke-width="3.4" fill="none" stroke-linecap="round"/>${H.girl?`<path d="M${x+(x<120?-12:12)} 101 l${x<120?-5:5} -3" stroke="#2b1d16" stroke-width="2.6" stroke-linecap="round"/>`:''}`).join('')}
  <path d="M86 88 Q96 82 107 86" stroke="${shade(H.hc,-.1)}" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M133 86 Q144 82 154 88" stroke="${shade(H.hc,-.1)}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <path d="M117 121 Q120 124 123 121" stroke="${shade(skin,-.3)}" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M109 131 Q120 141 131 131" stroke="#a3413a" stroke-width="2.8" fill="${opt.happy?'#c2414b':'none'}" stroke-linecap="round"/>
  ${hair(H.hair,H.hc,'front')}${itemSVG(it('glasses'))}${itemSVG(it('hat'))}
</svg>`}

/* ---------- питомцы ---------- */
function petSVG(k,opt={}){const id=uidS();
  const P={cat:{b:'#c08a5b',bl:'#f6e6d4',ear:'tri',tail:'cat',str:1,eye:'#65a30d'},dog:{b:'#e0b07a',bl:'#fff5e6',ear:'flop',tail:'puff',eye:'#3f2a1d'},hamster:{b:'#f2c28b',bl:'#fff7ec',ear:'round',tail:'none',eye:'#1f1f1f'},
    fox:{b:'#f28a3c',bl:'#fff3e6',ear:'tri',tail:'fox',eye:'#7c3f12'},owl:{b:'#9b7653',bl:'#f1e3cf',ear:'tuft',tail:'none',eye:'#f59e0b',wings:1},panda:{b:'#ffffff',bl:'#ffffff',ear:'round',tail:'none',eye:'#1f1f1f',panda:1},
    dragon:{b:'#4ade80',bl:'#fef9c3',ear:'horn',tail:'dragon',eye:'#f59e0b',dw:1},unicorn:{b:'#ffffff',bl:'#fdf2f8',ear:'tri',tail:'uni',eye:'#7c3aed',horn:1}}[k]||{b:'#ccc',bl:'#eee',ear:'round',tail:'none',eye:'#222'};
  const b=P.b,d=shade(b,-.22),dark=P.panda?'#1f2937':d;
  const ears=P.ear==='tri'?`<path d="M42 44 L36 8 L66 30Z" fill="${b}" stroke="${d}" stroke-width="2"/><path d="M98 44 L104 8 L74 30Z" fill="${b}" stroke="${d}" stroke-width="2"/><path d="M44 36 L41 16 L58 30Z" fill="#fbcfe8"/><path d="M96 36 L99 16 L82 30Z" fill="#fbcfe8"/>`
   :P.ear==='flop'?`<path d="M38 30 Q18 40 24 74 Q36 76 44 52Z" fill="${d}"/><path d="M102 30 Q122 40 116 74 Q104 76 96 52Z" fill="${d}"/>`
   :P.ear==='round'?`<circle cx="40" cy="24" r="14" fill="${dark}"/><circle cx="100" cy="24" r="14" fill="${dark}"/>${P.panda?'':`<circle cx="40" cy="24" r="7" fill="#fbcfe8"/><circle cx="100" cy="24" r="7" fill="#fbcfe8"/>`}`
   :P.ear==='tuft'?`<path d="M38 30 L34 6 L56 24Z" fill="${d}"/><path d="M102 30 L106 6 L84 24Z" fill="${d}"/>`
   :`<path d="M46 26 Q40 6 50 0 Q52 14 58 22Z" fill="#fde68a"/><path d="M94 26 Q100 6 90 0 Q88 14 82 22Z" fill="#fde68a"/>`;
  const tail=P.tail==='cat'?`<path d="M104 112 Q140 110 128 70 Q124 60 118 66 Q128 98 100 100Z" fill="${b}" stroke="${d}" stroke-width="2"/>`
   :P.tail==='fox'?`<path d="M100 104 Q150 112 136 62 Q120 72 110 96Z" fill="${b}"/><path d="M136 62 Q140 74 132 82 Q126 70 136 62Z" fill="#fff"/>`
   :P.tail==='puff'?`<circle cx="112" cy="100" r="10" fill="${b}"/>`
   :P.tail==='dragon'?`<path d="M100 108 Q136 116 132 86 L142 80 L134 76 L128 84 Q126 104 102 98Z" fill="${b}" stroke="${d}" stroke-width="2"/>`
   :P.tail==='uni'?`<path d="M102 104 Q136 108 130 74 Q118 80 110 96Z" fill="#f9a8d4"/><path d="M106 104 Q132 100 134 82" stroke="#a5b4fc" stroke-width="5" fill="none"/>`:'';
  const wings=P.wings?`<path d="M30 74 Q14 92 26 116 Q36 104 38 84Z" fill="${d}"/><path d="M110 74 Q126 92 114 116 Q104 104 102 84Z" fill="${d}"/>`:P.dw?`<path d="M34 70 Q6 56 10 92 Q22 84 36 90Z" fill="#86efac" stroke="${d}" stroke-width="2"/><path d="M106 70 Q134 56 130 92 Q118 84 104 90Z" fill="#86efac" stroke="${d}" stroke-width="2"/>`:'';
  return `<svg viewBox="0 -6 150 146" xmlns="http://www.w3.org/2000/svg" ${opt.w?`width="${opt.w}"`:''} class="${opt.cls||''}">
   <defs><radialGradient id="${id}b" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${shade(b,.25)}"/><stop offset="1" stop-color="${b}"/></radialGradient></defs>
   <ellipse cx="72" cy="134" rx="44" ry="6" fill="rgba(15,23,42,.16)"/>${tail}${wings}
   <ellipse cx="70" cy="102" rx="36" ry="32" fill="url(#${id}b)" stroke="${P.panda?'#e5e7eb':'none'}"/>
   ${P.panda?`<ellipse cx="44" cy="112" rx="12" ry="16" fill="#1f2937"/><ellipse cx="96" cy="112" rx="12" ry="16" fill="#1f2937"/>`:''}
   <ellipse cx="70" cy="108" rx="20" ry="20" fill="${P.bl}"/>
   <ellipse cx="54" cy="130" rx="11" ry="7" fill="${P.panda?'#1f2937':shade(b,.1)}"/><ellipse cx="86" cy="130" rx="11" ry="7" fill="${P.panda?'#1f2937':shade(b,.1)}"/>
   ${ears}<ellipse cx="70" cy="50" rx="38" ry="34" fill="url(#${id}b)" stroke="${P.panda?'#e5e7eb':'none'}"/>
   ${P.str?`<path d="M58 20 L60 32 M70 17 L70 30 M82 20 L80 32" stroke="${d}" stroke-width="4" stroke-linecap="round"/>`:''}
   ${P.panda?`<ellipse cx="54" cy="52" rx="11" ry="13" fill="#1f2937" transform="rotate(-20 54 52)"/><ellipse cx="86" cy="52" rx="11" ry="13" fill="#1f2937" transform="rotate(20 86 52)"/>`:''}
   ${P.horn?`<path d="M64 20 L70 -4 L76 20Z" fill="#fde68a" stroke="#f59e0b" stroke-width="1.5"/><path d="M60 14 Q50 4 56 26 Q66 10 72 18" fill="#f9a8d4"/>`:''}
   <ellipse cx="70" cy="64" rx="17" ry="12" fill="${P.bl}"/>
   ${[55,85].map(x=>`<ellipse cx="${x}" cy="50" rx="8.5" ry="10" fill="${P.panda?'#fff':'#fff'}"/><ellipse cx="${x}" cy="51" rx="6.5" ry="8" fill="${P.eye}"/><ellipse cx="${x}" cy="52" rx="3.4" ry="4.6" fill="#111"/><circle cx="${x+2.5}" cy="47" r="2.6" fill="#fff"/>`).join('')}
   <path d="M66 60 Q70 64 74 60Z" fill="#f472b6"/><path d="M70 63 L70 67 M64 68 Q70 72 76 68" stroke="#7c2d12" stroke-width="1.8" fill="none" stroke-linecap="round"/>
   <ellipse cx="46" cy="64" rx="6" ry="3.5" fill="#fb7185" opacity=".35"/><ellipse cx="94" cy="64" rx="6" ry="3.5" fill="#fb7185" opacity=".35"/>
   ${P.str||k==='fox'?`<path d="M40 62 L26 60 M40 66 L26 68 M100 62 L114 60 M100 66 L114 68" stroke="${shade(b,-.35)}" stroke-width="1.5"/>`:''}
  </svg>`}

function chestSVG(r='common',open){const c=RAR[r][1],d=shade(c,-.35),l=shade(c,.35);
  return `<svg viewBox="0 0 160 140" xmlns="http://www.w3.org/2000/svg"><ellipse cx="80" cy="130" rx="60" ry="7" fill="rgba(15,23,42,.18)"/>
   <rect x="22" y="62" width="116" height="64" rx="10" fill="#9a5b2e"/><rect x="22" y="62" width="116" height="64" rx="10" fill="none" stroke="${d}" stroke-width="4"/>
   <rect x="70" y="62" width="20" height="64" fill="${c}"/><rect x="22" y="84" width="116" height="10" fill="${c}"/>
   <g ${open?'transform="translate(0 -26) rotate(-18 22 62)"':''}><path d="M22 64 Q22 24 80 24 Q138 24 138 64Z" fill="#b06a35" stroke="${d}" stroke-width="4"/><rect x="70" y="24" width="20" height="40" fill="${c}"/><path d="M40 36 Q60 28 80 30" stroke="${l}" stroke-width="4" fill="none" opacity=".5"/></g>
   <rect x="72" y="76" width="16" height="18" rx="3" fill="${l}" stroke="${d}" stroke-width="2"/></svg>`}

function scene(look,eq,pet){return `<div class="gm-scene"><svg class="gm-bg" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
  <defs><linearGradient id="gmw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e0f2fe"/><stop offset="1" stop-color="#fef3c7"/></linearGradient><linearGradient id="gmf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f5deb3"/><stop offset="1" stop-color="#e7c79a"/></linearGradient>
  <linearGradient id="gms" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7dd3fc"/><stop offset="1" stop-color="#e0f2fe"/></linearGradient></defs>
  <rect width="400" height="520" fill="url(#gmw)"/>
  <rect x="34" y="60" width="120" height="150" rx="10" fill="url(#gms)" stroke="#fff" stroke-width="8"/><path d="M94 60 V210 M34 135 H154" stroke="#fff" stroke-width="6"/><circle cx="64" cy="96" r="12" fill="#fde68a"/>
  <rect x="226" y="70" width="140" height="92" rx="8" fill="#14532d" stroke="#a16207" stroke-width="7"/><text x="242" y="106" font-family="Georgia,serif" font-style="italic" font-size="22" fill="#f0fdf4">a²+b²=c²</text><text x="250" y="140" font-family="Georgia,serif" font-style="italic" font-size="18" fill="#bbf7d0">∫ x dx = x²/2</text>
  <rect x="0" y="330" width="400" height="190" fill="url(#gmf)"/><path d="M0 330 H400" stroke="#d4a373" stroke-width="4"/>
  <rect x="330" y="236" width="44" height="96" rx="6" fill="#fb923c" opacity=".9"/><path d="M336 260 H368 M336 284 H368" stroke="#fff7ed" stroke-width="3"/>
  <path d="M24 300 q10 -40 22 0 q10 -50 22 0" fill="#22c55e"/><rect x="28" y="296" width="40" height="36" rx="6" fill="#a16207"/>
  <ellipse cx="200" cy="452" rx="168" ry="34" fill="#fff7ed" stroke="#fb923c" stroke-width="5"/><ellipse cx="200" cy="452" rx="140" ry="24" fill="none" stroke="#fdba74" stroke-width="2"/></svg>
  <div class="gm-hero">${heroSVG(look,eq)}</div>${pet?`<div class="gm-pet">${petSVG(pet)}</div>`:''}</div>`}

/* ---------- расчёт прогресса ---------- */
const needFor=L=>100+30*(L-1);
function levelOf(xp){let L=1,x=xp;while(x>=needFor(L)){x-=needFor(L);L++}return {L,into:x,need:needFor(L)}}
const DONE=['submitted','checked','returned','late'];
function calc(links,gs){gs=gs||{};let xp=0,lessons=0,hw=0,perfect=0;const log=[];const evs=[];let bonus=0;
  links.forEach(({d,s})=>{const now=Date.now();
    (d.events||[]).filter(e=>e.type==='lesson'&&e.studentId===s.id&&e.start<now&&(e.att==='present'||e.att==='absent')).forEach(e=>{evs.push(e);if(e.att==='present'){xp+=40;lessons++;log.push([e.start,40,'Урок без пропуска'])}});
    (d.homework||[]).filter(h=>h.studentId===s.id&&(h.submitted||DONE.includes(h.status))).forEach(h=>{hw++;let x=25;if(!h.deadline||!h.submitted||h.submitted<=h.deadline)x+=15;
      const r=h.result&&h.result.total?h.result.correct/h.result.total:null;const g=parseFloat(String(h.grade||'').replace(',','.'));
      if((r!=null&&r>=.8)||g>=5&&g<=5||g>=80){x+=20}if(r===1||g===5||g===100)perfect++;xp+=x;log.push([h.submitted||h.created||0,x,'ДЗ: '+(h.title||'')])});
    ((s.game&&s.game.bonus)||[]).forEach(b=>{const v=Math.max(-500,Math.min(1000,+b.xp||0));xp+=v;bonus+=v;log.push([b.at||0,v,'Бонус учителя'+(b.why?': '+b.why:'')])});
  });
  const px=Math.max(0,+gs.px||0);xp+=px;if(px)log.push([gs.pxAt||0,px,'Практика: MathFort и интерактивы']);
  evs.sort((a,b)=>a.start-b.start);let run=0,best=0,streakChests=0;evs.forEach(e=>{if(e.att==='present'){run++;best=Math.max(best,run);if(run%3===0)streakChests++}else run=0});
  const lv=levelOf(Math.max(0,xp));const chests=(lv.L-1)+streakChests;const opened=Math.min(+gs.opened||0,chests);
  const inv=new Set(),dup={n:0};const seed=gs.seed||'qed';for(let i=0;i<opened;i++){const it=chestItem(seed,i);if(inv.has(it.id))dup.n++;else inv.add(it.id)}
  const spent=(gs.pets||[]).reduce((a,k)=>a+(PETS[k]?PETS[k][1]:0),0);
  const coins=Math.floor(Math.max(0,xp)/4)+dup.n*30-spent;
  log.sort((a,b)=>b[0]-a[0]);
  return {xp:Math.max(0,xp),...lv,lessons,hw,perfect,streak:run,best,chests,opened,avail:chests-opened,inv,coins,dups:dup.n,log,bonus}}
function chestItem(seed,i){const r=rng(seed+':'+i);const roll=r()*100;let acc=0,rar='common';for(const k of ['legendary','epic','rare','common']){acc+=RAR[k][2];if(roll<acc){rar=k;break}}
  const pool=ITEMS.filter(x=>x.r===rar);return pool[Math.floor(r()*pool.length)]}

/* ---------- достижения ---------- */
const ACH=[['first','🎒','Первый урок','Посетить первый урок',c=>c.lessons>=1],['s3','🔥','Серия 3','3 урока подряд без пропусков',c=>c.best>=3],['s5','🔥','Серия 5','5 уроков подряд без пропусков',c=>c.best>=5],
 ['s10','☄️','Серия 10','10 уроков подряд без пропусков',c=>c.best>=10],['s20','🌋','Несгибаемый','20 уроков подряд без пропусков',c=>c.best>=20],['hw1','📝','Первое ДЗ','Сдать первое домашнее задание',c=>c.hw>=1],
 ['hw10','📚','Трудяга','Сдать 10 домашних заданий',c=>c.hw>=10],['hw30','🏛','Отличник','Сдать 30 домашних заданий',c=>c.hw>=30],['perf','💯','Без ошибок','Сдать ДЗ на 100%',c=>c.perfect>=1],
 ['l5','⭐','Уровень 5','Достичь 5 уровня',c=>c.L>=5],['l10','🌟','Уровень 10','Достичь 10 уровня',c=>c.L>=10],['l20','👑','Уровень 20','Достичь 20 уровня',c=>c.L>=20],
 ['ch1','🎁','Первый сундук','Открыть первый сундук',c=>c.opened>=1],['leg','🏆','Легенда','Получить легендарный предмет',c=>[...c.inv].some(id=>IT[id]&&IT[id].r==='legendary')],
 ['pet','🐾','Друг рядом','Завести питомца',(c,g)=>(g.pets||[]).length>0||[...c.inv].some(id=>/^pet_/.test(id))],['prac','🧠','Тренировка','Набрать 100 XP практикой',(c,g)=>(+g.px||0)>=100]];

/* ---------- хранение состояния ученика ---------- */
const G={st:null,uid:null,t:null};
const lsKey=()=>'qed:game:'+(App.user&&App.user.id);
function gsGet(){if(!App.user)return {};if(G.uid!==App.user.id){G.uid=App.user.id;G.st=null;try{G.st=JSON.parse(localStorage.getItem(lsKey())||'null')}catch(_){}if(!G.st)G.st={};gsPull()}
  const s=G.st;if(!s.seed)s.seed=App.user.id;if(!s.hero)s.hero=(App.user.gender==='m'?'arman':'aya');s.eq=s.eq||{};s.pets=s.pets||[];s.rx=s.rx||[];return s}
async function gsPull(){const cl=window.Cloud&&Cloud.on&&Cloud.sb;if(!cl||!App.user)return;try{const {data}=await cl.from('game_state').select('data').eq('user_id',App.user.id).maybeSingle();
  if(data&&data.data){const r=data.data,l=G.st||{};G.st=Object.assign({},l,r,{opened:Math.max(+r.opened||0,+l.opened||0),px:Math.max(+r.px||0,+l.px||0),rx:[...new Set([...(r.rx||[]),...(l.rx||[])])].slice(-600),pets:[...new Set([...(r.pets||[]),...(l.pets||[])])]});
    localStorage.setItem(lsKey(),JSON.stringify(G.st));if(App.route==='hero')route()}}catch(_){}}
function gsSave(){if(!App.user||!G.st)return;G.st.email=(App.user.email||'').toLowerCase();G.st.name=App.name?App.name(App.user):'';localStorage.setItem(lsKey(),JSON.stringify(G.st));clearTimeout(G.t);
  G.t=setTimeout(async()=>{const cl=window.Cloud&&Cloud.on&&Cloud.sb;if(!cl)return;try{await cl.from('game_state').upsert({user_id:App.user.id,data:G.st,updated_at:new Date().toISOString()})}catch(_){}},700)}
/* практика → опыт (результаты MathFort/интерактивов; лимит 120 XP в день) */
function syncPractice(){const s=gsGet();const res=(App.data&&App.data.results)||[];const day=new Date().toDateString();if(s.pxDay!==day){s.pxDay=day;s.pxToday=0}let ch=false;const seen=new Set(s.rx);
  res.forEach(r=>{if(!r||!r.id||r.hw||seen.has(r.id))return;seen.add(r.id);s.rx.push(r.id);ch=true;const c=r.res?(+r.res.correct||0):0;const x=Math.min(20,5+c*2);const left=Math.max(0,120-(s.pxToday||0));const g=Math.min(left,x);if(g>0){s.px=(+s.px||0)+g;s.pxToday=(s.pxToday||0)+g;s.pxAt=Date.now()}});
  if(ch){s.rx=s.rx.slice(-600);gsSave()}}
const myLinks=()=>typeof linkedTeachers==='function'?linkedTeachers():[];
function myCalc(){const s=gsGet();return calc(myLinks(),s)}
window.gameBadge=()=>{try{if(!App.user||App.user.role!=='student')return 0;return myCalc().avail}catch(_){return 0}};

/* ---------- стили ---------- */
const CSS=`.gm-wrap{display:grid;grid-template-columns:minmax(280px,420px) 1fr;gap:18px;align-items:start}@media(max-width:900px){.gm-wrap{grid-template-columns:1fr}}
.gm-scene{position:relative;border-radius:24px;overflow:hidden;aspect-ratio:400/520;box-shadow:0 10px 30px rgba(15,23,42,.12);background:#fef3c7}.gm-bg{position:absolute;inset:0;width:100%;height:100%}
.gm-hero{position:absolute;left:50%;bottom:6%;width:62%;transform:translateX(-58%)}.gm-hero svg,.gm-pet svg{width:100%;height:auto;display:block;overflow:visible}
.gm-hero{animation:gmBob 3.2s ease-in-out infinite}.gm-pet{position:absolute;right:6%;bottom:6.5%;width:32%;animation:gmBob 2.6s ease-in-out infinite reverse}
@keyframes gmBob{0%,100%{translate:0 0}50%{translate:0 -6px}}
.gm-lv{position:absolute;left:12px;right:12px;top:12px;background:rgba(255,255,255,.82);backdrop-filter:blur(8px);border-radius:18px;padding:10px 14px;box-shadow:0 4px 14px rgba(0,0,0,.08);z-index:2}
.gm-lv .t{display:flex;justify-content:space-between;font-weight:800;font-size:15px}.gm-lv .t span{font-weight:600;color:#64748b;font-size:13px}.gm-bar{height:10px;border-radius:6px;background:#e2e8f0;overflow:hidden;margin-top:6px}.gm-bar i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#2563eb);border-radius:6px;transition:width .6s}
.gm-chips{position:absolute;left:12px;top:78px;display:flex;flex-direction:column;gap:8px;z-index:2}.gm-chip{background:rgba(255,255,255,.88);border-radius:14px;padding:6px 10px;font-weight:800;font-size:14px;box-shadow:0 3px 10px rgba(0,0,0,.08)}
.gm-tabs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.gm-tabs button{border:0;border-radius:999px;padding:8px 14px;font-weight:700;background:#f1f5f9;cursor:pointer;font-size:14px}.gm-tabs button.on{background:#0f172a;color:#fff}
.gm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:10px}.gm-it{border:2px solid #e2e8f0;border-radius:16px;padding:8px;text-align:center;background:#fff;cursor:pointer;position:relative;font-size:12px;line-height:1.25}
.gm-it.on{box-shadow:0 0 0 3px #0f172a}.gm-it .pv{height:92px;display:flex;align-items:center;justify-content:center;overflow:hidden}.gm-it .pv svg{height:100%;width:auto}.gm-it b{display:block;font-size:12.5px;margin-top:4px}.gm-it.lock{opacity:.5;filter:grayscale(.8)}
.gm-r{display:inline-block;font-size:10.5px;font-weight:800;border-radius:6px;padding:1px 6px;color:#fff;margin-top:3px}
.gm-chest{display:flex;gap:16px;align-items:center;padding:14px;border-radius:18px;background:linear-gradient(135deg,#fff7ed,#fef3c7);border:2px solid #fcd34d}.gm-chest svg{width:120px;flex:none}
.gm-ach{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}.gm-a{border-radius:16px;padding:12px;background:#fff;border:2px solid #e2e8f0;text-align:center}.gm-a .e{font-size:30px}.gm-a.no{opacity:.45;filter:grayscale(1)}.gm-a b{display:block;margin-top:4px}.gm-a span{font-size:12px;color:#64748b}
.gm-open{text-align:center}.gm-open .ch svg{width:200px}.gm-open .ch.shake{animation:gmShake .5s ease-in-out 3}@keyframes gmShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}}
.gm-prize{animation:gmPop .6s cubic-bezier(.2,1.6,.4,1)}@keyframes gmPop{from{transform:scale(.2);opacity:0}to{transform:scale(1);opacity:1}}.gm-prize .pv{height:180px;display:flex;justify-content:center}.gm-prize .pv svg{height:100%;width:auto}
.gm-rays{position:relative}.gm-rays:before{content:'';position:absolute;inset:-30px;background:conic-gradient(from 0deg,transparent 0 10deg,var(--rc) 10deg 20deg,transparent 20deg 40deg,var(--rc) 40deg 50deg,transparent 50deg 70deg,var(--rc) 70deg 80deg,transparent 80deg 100deg,var(--rc) 100deg 110deg,transparent 110deg 130deg,var(--rc) 130deg 140deg,transparent 140deg 160deg,var(--rc) 160deg 170deg,transparent 170deg 190deg,var(--rc) 190deg 200deg,transparent 200deg 220deg,var(--rc) 220deg 230deg,transparent 230deg 250deg,var(--rc) 250deg 260deg,transparent 260deg 280deg,var(--rc) 280deg 290deg,transparent 290deg 310deg,var(--rc) 310deg 320deg,transparent 320deg 340deg,var(--rc) 340deg 350deg,transparent 350deg);opacity:.25;border-radius:50%;animation:gmSpin 8s linear infinite;z-index:-1}@keyframes gmSpin{to{transform:rotate(360deg)}}
.gm-how li{margin:4px 0}.gm-lb td,.gm-lb th{padding:8px 6px}.gm-mini{display:flex;gap:12px;align-items:center}.gm-mini .av{width:64px;height:84px;flex:none;border-radius:14px;background:linear-gradient(#e0f2fe,#fef3c7);overflow:hidden}.gm-mini .av svg{width:100%;height:auto}`;
function css(){if(document.getElementById('gmCss'))return;const s=document.createElement('style');s.id='gmCss';s.textContent=CSS;document.head.appendChild(s)}
const rb=r=>`<span class="gm-r" style="background:${RAR[r][1]}">${RAR[r][0]}</span>`;

/* ---------- страница «Мой герой» ---------- */
const I_GM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 14.4 7.2 16.9l.9-5.4L4.2 7.7l5.4-.8z"/><path d="M8 21h8"/></svg>';
if(typeof NAV_S!=='undefined'){NAV_S.splice(1,0,['hero','Мой герой',I_GM]);TITLES.hero='Мой герой'}
let TAB='chest';
VIEWS.hero=v=>{css();if(!App.user||App.user.role!=='student'){v.innerHTML=`<div class="card glass">Раздел для учеников.</div>`;return}
  syncPractice();const s=gsGet(),c=calc(myLinks(),s);const pet=s.pet&&(s.pets.includes(s.pet)||c.inv.has('pet_'+s.pet))?s.pet:null;
  const owned=id=>c.inv.has(id);const noTeacher=!myLinks().length;
  const tabs=[['chest','🎁 Сундуки'+(c.avail?` (${c.avail})`:'')],['wear','👕 Гардероб'],['pets','🐾 Питомцы'],['ach','🏅 Достижения'],['cert','📜 Сертификаты'],['hero','🧑 Герой'],['how','❓ Как получить опыт']];
  let body='';
  if(TAB==='chest')body=`<div class="gm-chest">${chestSVG(c.avail?'epic':'common')}<div class="grow"><b class="display xs">${c.avail?`У вас ${c.avail} ${plural(c.avail,'сундук','сундука','сундуков')}!`:'Сундуков пока нет'}</b>
     <p class="muted small" style="margin:6px 0 10px">Сундук даётся за каждый новый уровень и за каждые 3 урока подряд без пропусков. Внутри — одежда, аксессуары и даже редкие питомцы.</p>
     ${c.avail?'<button class="btn pri" id="gmOpen">🔑 Открыть сундук</button>':`<div class="small"><b>До следующего уровня:</b> ${c.need-c.into} XP · <b>до сундука за серию:</b> ${3-(c.streak%3)} ${plural(3-(c.streak%3),'урок','урока','уроков')} без пропусков</div>`}</div></div>
     <div class="ttl" style="margin-top:16px">Шансы</div><div class="row" style="gap:8px;flex-wrap:wrap">${Object.entries(RAR).map(([k,[n,col,p]])=>`<span class="gm-r" style="background:${col};font-size:12px;padding:4px 10px">${n} · ${p}%</span>`).join('')}</div>`;
  else if(TAB==='wear'){const slots=[['top','Толстовки'],['hat','Головные уборы'],['glasses','Очки'],['neck','На шею'],['back','За спиной']];
    body=slots.map(([sl,nm])=>{const its=ITEMS.filter(x=>x.slot===sl);return `<div class="ttl" style="margin:10px 0 8px">${nm}</div><div class="gm-grid">${sl!=='top'||1?`<div class="gm-it ${!s.eq[sl]?'on':''}" data-eq="${sl}:"><div class="pv" style="font-size:34px">∅</div><b>${sl==='top'?'Стандартная':'Без предмета'}</b></div>`:''}
      ${its.map(x=>{const own=owned(x.id);return `<div class="gm-it ${own?'':'lock'} ${s.eq[sl]===x.id?'on':''}" ${own?`data-eq="${sl}:${x.id}"`:''}><div class="pv">${heroSVG({hero:s.hero},Object.assign({},s.eq,{[sl]:x.id}),{})}</div><b>${own?'':'🔒 '}${x.name}</b>${rb(x.r)}</div>`}).join('')}</div>`}).join('')+`<p class="small muted" style="margin-top:10px">🔒 Закрытые предметы выпадают из сундуков.</p>`}
  else if(TAB==='pets'){body=`<div class="row sp" style="margin-bottom:10px"><b>Ваши монеты: 🪙 ${c.coins}</b><span class="small muted">Монеты дают за опыт (1 монета за 4 XP) и за повторы из сундуков</span></div><div class="gm-grid">
     <div class="gm-it ${!pet?'on':''}" data-pet=""><div class="pv" style="font-size:34px">∅</div><b>Без питомца</b></div>
     ${Object.entries(PETS).map(([k,[nm,pr,r]])=>{const own=s.pets.includes(k)||c.inv.has('pet_'+k);return `<div class="gm-it ${pet===k?'on':''}" ${own?`data-pet="${k}"`:`data-buy="${k}"`}><div class="pv">${petSVG(k)}</div><b>${nm}</b>${rb(r)}<div style="margin-top:4px;font-weight:800">${own?'✓ Ваш':`🪙 ${pr}`}</div></div>`}).join('')}</div>`}
  else if(TAB==='ach'){const got=ACH.filter(a=>a[4](c,s)).length;body=`<div class="small muted" style="margin-bottom:10px">Получено ${got} из ${ACH.length}</div><div class="gm-ach">${ACH.map(([id,e,n,d,f])=>`<div class="gm-a ${f(c,s)?'':'no'}"><div class="e">${e}</div><b>${n}</b><span>${d}</span></div>`).join('')}</div>`}
  else if(TAB==='cert')body=certTab(c,s);
  else if(TAB==='hero')body=`<p class="muted small">Выберите своего героя — все предметы из гардероба подходят любому.</p><div class="gm-grid">${Object.entries(HEROES).map(([k,h])=>`<div class="gm-it ${s.hero===k?'on':''}" data-hero="${k}"><div class="pv" style="height:150px">${heroSVG({hero:k},s.eq)}</div><b>${h.name}</b></div>`).join('')}</div>`;
  else body=`<ul class="gm-how"><li>✅ <b>+40 XP</b> — урок, на котором вы были (отмечает учитель)</li><li>📝 <b>+25 XP</b> — сданное домашнее задание, <b>+15</b> если вовремя, <b>+20</b> если на 80% и выше</li>
     <li>🧠 <b>до +20 XP</b> — пройденный вариант MathFort или интерактив (не больше 120 XP в день)</li><li>⭐ Бонус от учителя — за олимпиаду, старание, помощь</li><li>🔥 Каждые <b>3 урока подряд без пропусков</b> — сундук. Пропуск обнуляет серию!</li><li>🎁 Каждый новый уровень — сундук</li></ul>
     ${c.log.length?`<div class="ttl" style="margin-top:12px">Последние начисления</div><table class="table"><tbody>${c.log.slice(0,12).map(([at,x,w])=>`<tr><td class="small">${at?fmtDate(at):''}</td><td class="small">${esc(w)}</td><td style="text-align:right;font-weight:800;color:${x<0?'var(--no)':'var(--ok)'}">${x>0?'+':''}${x} XP</td></tr>`).join('')}</tbody></table>`:''}`;
  v.innerHTML=`<div class="phead"><div><div class="eyebrow">Учись — прокачивай героя</div><h1 class="ptitle">Мой герой</h1></div></div>
   ${noTeacher?`<div class="card" style="margin-bottom:14px;background:#eff6ff">Опыт начисляется за уроки и задания вашего учителя. Попросите учителя добавить вас по вашему email — и прогресс начнёт расти.</div>`:''}
   <div class="gm-wrap"><div style="position:relative">${scene({hero:s.hero},s.eq,pet)}
     <div class="gm-lv"><div class="t">Уровень ${c.L}<span>${c.into} / ${c.need} XP</span></div><div class="gm-bar"><i style="width:${Math.round(c.into/c.need*100)}%"></i></div></div>
     <div class="gm-chips"><div class="gm-chip" title="Уроков подряд без пропусков">🔥 ${c.streak}</div><div class="gm-chip" title="Монеты">🪙 ${c.coins}</div>${c.avail?`<div class="gm-chip" style="cursor:pointer" id="gmChip">🎁 ${c.avail}</div>`:''}</div></div>
    <div class="card glass"><div class="gm-tabs">${tabs.map(([k,n])=>`<button class="${TAB===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div>${body}</div></div>`;
  $$('[data-tab]',v).forEach(b=>b.onclick=()=>{TAB=b.dataset.tab;VIEWS.hero(v)});
  $$('[data-cert]',v).forEach(b=>b.onclick=()=>openCert(b.dataset.cert,c,s));
  const op=()=>openChest(v);const o=$('#gmOpen',v);if(o)o.onclick=op;const ch=$('#gmChip',v);if(ch)ch.onclick=()=>{TAB='chest';op()};
  $$('[data-eq]',v).forEach(b=>b.onclick=()=>{const [sl,id]=b.dataset.eq.split(':');if(id)s.eq[sl]=id;else delete s.eq[sl];gsSave();VIEWS.hero(v)});
  $$('[data-hero]',v).forEach(b=>b.onclick=()=>{s.hero=b.dataset.hero;gsSave();VIEWS.hero(v)});
  $$('[data-pet]',v).forEach(b=>b.onclick=()=>{s.pet=b.dataset.pet||null;gsSave();VIEWS.hero(v)});
  $$('[data-buy]',v).forEach(b=>b.onclick=()=>{const k=b.dataset.buy,[nm,pr]=PETS[k];if(c.coins<pr){toast(`Не хватает монет: нужно ещё ${pr-c.coins} 🪙`);return}
    confirmBox(`Купить «${nm}» за ${pr} 🪙?`,()=>{s.pets.push(k);s.pet=k;gsSave();toast(`🐾 ${nm} теперь с вами!`);VIEWS.hero(v)},'Купить')});
};
function openChest(v){const s=gsGet(),c=calc(myLinks(),s);if(!c.avail)return;const it=chestItem(s.seed,c.opened);const dupe=c.inv.has(it.id);
  const m=modal(`<div class="mb gm-open" style="padding:30px 20px"><div class="ch shake">${chestSVG(it.r)}</div><p class="muted">Открываем…</p></div>`);
  setTimeout(()=>{s.opened=c.opened+1;if(it.slot==='pet'){const k=it.id.slice(4);s.pet=k}else if(!dupe&&it.slot!=='pet')s.eq[it.slot]=it.id;gsSave();
    const pv=it.slot==='pet'?petSVG(it.id.slice(4)):heroSVG({hero:s.hero},Object.assign({},s.eq,{[it.slot]:it.id}),{happy:1});
    const b=$('.mb',m);b.innerHTML=`<div class="gm-prize"><div class="gm-rays" style="--rc:${RAR[it.r][1]};display:inline-block;padding:10px 30px"><div class="pv">${pv}</div></div>
      <div style="margin-top:12px">${rb(it.r)}</div><h3 style="margin:8px 0 4px">${esc(it.name)}</h3><p class="muted">${dupe?'Такой уже есть — вы получаете +30 🪙':it.slot==='pet'?'Новый питомец уже рядом с вами!':'Предмет надет на вашего героя. Его можно снять в «Гардеробе».'}</p>
      <div class="row" style="justify-content:center;gap:8px;margin-top:10px">${c.avail>1?'<button class="btn pri" id="gmMore">🔑 Открыть ещё</button>':''}<button class="btn" id="gmOk">Отлично!</button></div></div>`;
    $('#gmOk',m).onclick=()=>{m.close();VIEWS.hero(v)};const mo=$('#gmMore',m);if(mo)mo.onclick=()=>{m.close();openChest(v)};},1500)}

/* ---------- учитель: рейтинг, бонусы, мини-карточка ---------- */
let TGS={};async function teacherGS(){const cl=window.Cloud&&Cloud.on&&Cloud.sb;if(!cl)return TGS;try{const {data}=await cl.from('game_state').select('user_id,data');(data||[]).forEach(r=>{if(r.data&&r.data.email)TGS[r.data.email]=r.data})}catch(_){}return TGS}
const stuGS=s=>TGS[(s.email||'').toLowerCase()]||{hero:'aya',eq:{}};
function stuCalc(s){return calc([{t:App.user,d:App.data,s}],stuGS(s))}
window.gameStudentBlock=s=>{css();const c=stuCalc(s),g=stuGS(s);
  return `<div class="card" style="margin:0 0 12px;padding:12px 14px"><div class="gm-mini"><div class="av">${heroSVG({hero:g.hero},g.eq)}</div><div class="grow"><b>🎮 Уровень ${c.L}</b> <span class="small muted">· ${c.xp} XP · 🔥 серия ${c.streak} (лучшая ${c.best}) · 🎁 ${c.chests} ${plural(c.chests,'сундук','сундука','сундуков')}</span>
   <div class="gm-bar" style="max-width:320px"><i style="width:${Math.round(c.into/c.need*100)}%"></i></div></div><button class="btn sm" data-gbonus="${s.id}">⭐ Бонус XP</button></div>${discLine(s,c)}</div>`};
function giveBonus(sid){const s=getStu(sid);if(!s)return;const m=modal(`<div class="mh"><h3>⭐ Бонус опыта · ${esc(stuName(s))}</h3><button class="xbtn" data-close>✕</button></div><div class="mb">
  <div class="chips" style="margin-bottom:10px">${[20,50,100,200].map(x=>`<button class="chip" data-x="${x}">+${x} XP</button>`).join('')}</div>
  <label class="lb">Сколько XP</label><input class="inp" id="gbX" type="number" value="50" min="-500" max="1000"><label class="lb" style="margin-top:8px">За что (ученик увидит)</label><input class="inp" id="gbW" placeholder="Например: за олимпиаду, за старание" maxlength="80"></div>
  <div class="mf"><button class="btn" data-close>Отмена</button><button class="btn pri" id="gbGo">Начислить</button></div>`);
  $$('[data-x]',m).forEach(b=>b.onclick=()=>{$('#gbX',m).value=b.dataset.x});
  $('#gbGo',m).onclick=()=>{const x=Math.round(+$('#gbX',m).value||0);if(!x){toast('Укажите количество XP');return}s.game=s.game||{};s.game.bonus=s.game.bonus||[];s.game.bonus.push({xp:Math.max(-500,Math.min(1000,x)),why:$('#gbW',m).value.trim().slice(0,80),at:Date.now()});App.save();m.close();toast(`${x>0?'+':''}${x} XP начислено ✨`);if(typeof route==='function')route()}}
window.gameRating=async()=>{css();await teacherGS();const rows=App.data.students.filter(s=>!s.deleted).map(s=>({s,c:stuCalc(s),g:stuGS(s)})).sort((a,b)=>b.c.xp-a.c.xp);
  const m=modal(`<div class="mh"><h3>🏆 Рейтинг учеников</h3><button class="xbtn" data-close>✕</button></div><div class="mb">${rows.length?`<table class="table gm-lb"><thead><tr><th>#</th><th>Ученик</th><th>Уровень</th><th>XP</th><th>🔥 Серия</th><th></th></tr></thead><tbody>
   ${rows.map(({s,c,g},i)=>`<tr><td><b>${i<3?['🥇','🥈','🥉'][i]:i+1}</b></td><td><div class="row" style="gap:8px"><div style="width:34px;height:44px;overflow:hidden;border-radius:8px;background:#e0f2fe">${heroSVG({hero:g.hero},g.eq)}</div>${esc(stuName(s))}</div></td><td><b>${c.L}</b></td><td>${c.xp}</td><td>${c.streak}</td><td><button class="btn sm" data-gbonus="${s.id}">⭐</button></td></tr>`).join('')}</tbody></table>`:'<p class="muted">Добавьте учеников — и здесь появится рейтинг.</p>'}
   <label class="chk" style="margin-top:12px"><input type="checkbox" id="gmDisc" ${discOn()?'checked':''}><span><b>🎟 Скидочные сертификаты</b> — 20% за 10 уроков подряд без пропусков и 10 сданных ДЗ, 30% за 20 уроков подряд и 5 ДЗ на 100%. Скидка — на одно занятие, вы гасите её в карточке ученика.</span></label><p class="small muted" style="margin-top:10px">Ученики получают опыт за посещённые уроки (отмечайте «Был»), сданные ДЗ и оценки, а за 3 урока подряд без пропусков — сундук с предметами для своего героя. Это бесплатно для всех ваших учеников.</p></div>`,{wide:true});const dc=$('#gmDisc',m);if(dc)dc.onchange=()=>{App.data.gameCfg=Object.assign({},App.data.gameCfg,{noDisc:!dc.checked});App.data.students.forEach(x=>{x.game=x.game||{};x.game.nd=!dc.checked});App.save();toast(dc.checked?'Скидочные сертификаты включены':'Скидочные сертификаты выключены')};};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gbonus]');if(!b)return;e.preventDefault();e.stopPropagation();const md=b.closest('.mback');if(md&&md.querySelector('.gm-lb')){const c=md.querySelector('[data-close]');c&&c.click()}giveBonus(b.dataset.gbonus)},true);
// родитель: мини-карточка ребёнка
window.gameChildBlock=(t,d,s)=>{css();const c=calc([{t,d,s}],{});return `<div class="card" style="margin:10px 0;padding:12px 14px;background:linear-gradient(135deg,#eff6ff,#fef3c7)"><b>🎮 Уровень ${c.L}</b> · ${c.xp} XP · 🔥 ${c.streak} ${plural(c.streak,'урок','урока','уроков')} подряд без пропусков
  <div class="gm-bar" style="max-width:360px"><i style="width:${Math.round(c.into/c.need*100)}%"></i></div><div class="small muted" style="margin-top:6px">За уроки без пропусков ребёнок получает сундуки с предметами для своего героя.</div></div>`};
// уведомление ученику о сундуке
setInterval(()=>{try{if(!App.user||App.user.role!=='student')return;const n=window.gameBadge();const k='qed:gmN:'+App.user.id;const was=+(localStorage.getItem(k)||0);if(n>was&&App.route!=='hero')toast(`🎁 Новый сундук! Откройте его в разделе «Мой герой»`);localStorage.setItem(k,n)}catch(_){}},15000);

/* ---------- сертификаты ---------- */
const DISC=[['d20',20,'10 уроков подряд без пропусков и 10 сданных домашних заданий',c=>c.best>=10&&c.hw>=10,c=>Math.min(1,(Math.min(c.best,10)+Math.min(c.hw,10))/20)],
 ['d30',30,'20 уроков подряд без пропусков и 5 домашних заданий на 100%',c=>c.best>=20&&c.perfect>=5,c=>Math.min(1,(Math.min(c.best,20)/20+Math.min(c.perfect,5)/5)/2)]];
const discOn=()=>!(App.data&&App.data.gameCfg&&App.data.gameCfg.noDisc);
const ccode=(seed,id)=>{let h=2166136261;for(const ch of String(seed)+'|'+id){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return 'QED-'+(h>>>0).toString(36).toUpperCase().slice(0,6)};
function certTab(c,s){const L=myLinks()[0];const g=(L&&L.s&&L.s.game)||{};const red=g.red||{};const got=ACH.filter(a=>a[4](c,s));
  return `<p class="small muted" style="margin-top:0">За каждое достижение — именной сертификат. Его можно распечатать или сохранить в PDF и показать родителям.</p>
   ${got.length?`<div class="gm-ach">${got.map(([id,e,n,d])=>`<div class="gm-a" style="cursor:pointer" data-cert="a:${id}"><div class="e">${e}</div><b>${n}</b><span>📜 Открыть сертификат</span></div>`).join('')}</div>`:'<p class="muted">Пока нет достижений — первый сертификат за первый урок без пропуска!</p>'}
   ${g.nd||!L?'':`<div class="ttl" style="margin:16px 0 8px">🎟 Скидочные сертификаты от учителя</div>${DISC.map(([id,pc,txt,ok,pr])=>{const has=ok(c);const used=red[id];return `<div class="card" style="margin:0 0 10px;padding:12px 14px;${has&&!used?'background:linear-gradient(135deg,#fef9c3,#ede9fe)':''}"><div class="row sp"><b style="font-size:17px">Скидка ${pc}% на одно занятие</b>${used?`<span class="pill">✓ Использован ${fmtDate(used)}</span>`:has?`<button class="btn pri sm" data-cert="d:${id}">📜 Получить сертификат</button>`:'<span class="pill">🔒</span>'}</div>
     <div class="small muted" style="margin:4px 0 6px">${txt}</div>${has?'':`<div class="gm-bar" style="max-width:360px"><i style="width:${Math.round(pr(c)*100)}%"></i></div>`}</div>`}).join('')}
     <p class="small muted">Покажите сертификат или его код учителю — он отметит его в вашей карточке, и скидка будет учтена в оплате.</p>`}`}
function openCert(key,c,s){const [k,id]=key.split(':');const L=myLinks()[0];const tName=L&&L.t?(L.t.name||[L.t.first,L.t.last].filter(Boolean).join(' ')):'';
  const nm=App.name?App.name(App.user):'';const hero=heroSVG({hero:s.hero},s.eq,{happy:1});
  if(k==='a'){const a=ACH.find(x=>x[0]===id);if(!a)return;printCert({name:nm,title:a[2],emoji:a[1],desc:'за достижение: '+a[3].toLowerCase(),teacher:tName,code:ccode(s.seed,id),hero})}
  else{const d=DISC.find(x=>x[0]===id);if(!d||!d[3](c))return;printCert({name:nm,title:'Скидка '+d[1]+'% на одно занятие',emoji:'🎟',desc:'за отличную учёбу: '+d[2],teacher:tName,code:ccode(s.seed,id),hero,disc:d[1]})}}
function printCert(o){const w=window.open('','_blank');if(!w){toast('Разрешите всплывающие окна');return}
  const logo=`<svg viewBox="0 0 120 120" width="96" height="96"><circle cx="60" cy="60" r="56" fill="#5b21b6" stroke="#c4b5fd" stroke-width="3"/><text x="60" y="50" text-anchor="middle" font-family="Montserrat,Arial" font-weight="800" font-size="25" fill="#fff">QED</text><path d="M38 62 Q60 80 82 62" stroke="#fde047" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="60" cy="72" r="3" fill="#fde047"/><text x="60" y="94" text-anchor="middle" font-family="Montserrat,Arial" font-weight="700" font-size="9" letter-spacing="2" fill="#ede9fe">MATH SPACE</text></svg>`;
  w.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><title>Сертификат — ${esc(o.name)}</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Montserrat:wght@600;700;800;900&display=swap">
  <style>@page{size:A4 landscape;margin:0}html,body{margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;font-family:Montserrat,Arial,sans-serif;color:#1f2937}
  .c{width:297mm;height:210mm;box-sizing:border-box;padding:14mm;background:linear-gradient(135deg,#faf5ff,#fffbeb)}.in{height:100%;box-sizing:border-box;border:4px solid #5b21b6;border-radius:28px;position:relative;padding:12mm 16mm;display:grid;grid-template-columns:1fr 70mm;gap:10mm;overflow:hidden}
  .in:before{content:'';position:absolute;inset:8px;border:1.5px dashed #c4b5fd;border-radius:22px;pointer-events:none}
  .t{font-size:46px;font-weight:900;letter-spacing:3px;color:#5b21b6;margin:10px 0 0}.y{display:inline-block;background:#fde047;border-radius:12px;padding:4px 16px;font-weight:800;font-size:18px;margin-top:6px}
  .n{font-size:40px;font-weight:900;margin:18px 0 6px;border-bottom:3px solid #fde047;display:inline-block;padding-bottom:4px}.a{font-size:26px;font-weight:800;color:#5b21b6;margin:12px 0 4px}.d{font-size:16px;color:#4b5563;max-width:150mm}
  .ft{position:absolute;left:16mm;right:16mm;bottom:12mm;display:flex;justify-content:space-between;align-items:flex-end;font-size:13px;color:#4b5563}.sg{border-top:1.5px solid #9ca3af;padding-top:4px;min-width:60mm}
  .hero{display:flex;align-items:flex-end;justify-content:center;padding-bottom:22mm;background:radial-gradient(circle at 50% 60%,#ede9fe,transparent 70%)}.hero svg{width:100%;height:auto;max-height:130mm}
  .disc{position:absolute;right:16mm;top:12mm;background:#5b21b6;color:#fde047;font-weight:900;font-size:38px;border-radius:50%;width:40mm;height:40mm;display:grid;place-items:center;text-align:center;transform:rotate(12deg);box-shadow:0 6px 18px rgba(91,33,182,.3)}.disc small{display:block;font-size:12px;color:#fff}</style></head>
  <body><div class="c"><div class="in"><div><div style="display:flex;align-items:center;gap:14px">${logo}<div><div style="font-weight:800;color:#5b21b6;font-size:18px">QED Math Space</div><div style="color:#6b7280;font-size:13px">Школа математики</div></div></div>
   <div class="t">СЕРТИФИКАТ</div><div class="y">${o.disc?'Подарок за отличную учёбу':'за достижение'}</div><div style="margin-top:14px;font-size:15px;color:#6b7280">Вручается</div><div class="n">${esc(o.name)}</div>
   <div class="a">${o.emoji} ${esc(o.title)}</div><div class="d">${esc(o.desc)}${o.disc?'. Скидка действует на одно занятие, сертификат погашает учитель.':''}</div></div>
   <div class="hero">${o.hero}</div>${o.disc?`<div class="disc"><div>−${o.disc}%<small>на занятие</small></div></div>`:''}
   <div class="ft"><div class="sg">${esc(o.teacher||'')}<br><span style="font-size:11px">преподаватель</span></div><div style="text-align:center">Дата: ${new Date().toLocaleDateString('ru-RU')}</div><div style="text-align:right">Код сертификата<br><b style="font-size:16px;color:#5b21b6">${o.code}</b></div></div></div></div>
   <script>document.fonts.ready.then(()=>setTimeout(()=>print(),400))<\/script></body></html>`);w.document.close()}
function discLine(s,c){if(s.game&&s.game.nd)return '';const red=(s.game&&s.game.red)||{};const seed=(stuGS(s).seed)||'';const got=DISC.filter(d=>d[3](c));if(!got.length)return '';
  return `<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${got.map(([id,pc])=>red[id]?`<span class="pill">🎟 −${pc}% · погашен ${fmtDate(red[id])}</span>`:`<button class="btn sm" data-gred="${s.id}:${id}" title="Код: ${seed?ccode(seed,id):''}">🎟 Скидка ${pc}% заработана${seed?' · '+ccode(seed,id):''} — погасить</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-gred]');if(!b)return;e.preventDefault();e.stopPropagation();const [sid,id]=b.dataset.gred.split(':');const s=getStu(sid);if(!s)return;const d=DISC.find(x=>x[0]===id);
  confirmBox(`Погасить сертификат «Скидка ${d[1]}%» ученика ${stuName(s)}? Учтите скидку при оплате ближайшего занятия.`,()=>{s.game=s.game||{};s.game.red=Object.assign({},s.game.red,{[id]:Date.now()});App.save();toast('Сертификат погашен ✓');if(typeof route==='function')route()},'Погасить')},true);
window.QED_GAME={heroSVG,petSVG,calc,ITEMS,HEROES,PETS};
// учитель: один раз подгружаем героев учеников (для карточек и рейтинга)
let tDone=null;setInterval(()=>{if(App.user&&App.user.role==='teacher'&&tDone!==App.user.id&&window.Cloud&&Cloud.on){tDone=App.user.id;teacherGS()}},4000);
})();
