// Дає грі запускатися з піктограмки навіть без інтернету.
// Спершу беремо свіжий файл із мережі (тож оновлення приходять самі), а якщо мережі немає або вона повільна, збережений.
// Новий файл гри треба дописати до FILES.
const CACHE='lost-presents',WAIT=4000;
const FILES=['./','manifest.webmanifest','vendor/three.min.js','vendor/fonts.css','vendor/commissioner-cyrillic-wght-normal.woff2','vendor/commissioner-latin-wght-normal.woff2','vendor/yeseva-one-cyrillic-400-normal.woff2','vendor/yeseva-one-latin-400-normal.woff2','icons/icon-192.png','icons/apple-touch-icon.png','data.js','models.js','attic.js','world.js','audio.js','app.js','game.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.registration.scope))return;
 const key=q.mode==='navigate'?self.registration.scope:q.url.split(/[?#]/)[0];
 const net=(async()=>{const r=await fetch(key,{cache:'no-cache'});if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{})}return r})();
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{
  const old=await caches.match(key);if(!old)return net;
  const slow=new Promise(r=>setTimeout(r,WAIT));
  const r=await Promise.race([net,slow]).catch(()=>null);return r&&r.ok?r:old})())});
