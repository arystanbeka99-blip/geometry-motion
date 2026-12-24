/* QED Math Space — офлайн-кэш */
const CACHE='qed-v29';
const SHELL=['./','./index.html','./style.css','./app.js','./sheets.js','./interactive.js','./geometry.js','./gamify.js','./courses.js','./manifest.webmanifest','./icon.svg','./vendor/qrcode.js','./vendor/supabase.js','./supabase-config.js','./cloud.js','./i18n.js','./i18n-kz.js','./board.html','./vendor/mathjax/tex-chtml.js','./img/board.webp','./img/teacher.webp','./img/student.webp','./img/parent.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin===location.origin){
    // свои файлы: сначала сеть (чтобы обновления приходили), при офлайне — кэш
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  }else if(/^(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)$/.test(url.hostname)){
    // только шрифты и MathJax: кэш, затем сеть. Запросы к базе (Supabase) не трогаем — данные всегда свежие
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{const c=res.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return res})));
  }
});
