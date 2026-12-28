/* Offline use of the web version. web.py puts the file list and a content tag in place of the two marks below. */
const CACHE='azan-__TAG__';
const FILES=__FILES__;
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('azan-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
/* online: always the newest file; offline: the saved copy */
self.addEventListener('fetch',e=>{const r=e.request;
  if(r.method!=='GET'||r.headers.has('range')||!r.url.startsWith(self.registration.scope))return;
  e.respondWith(fetch(r).then(res=>{if(res.status===200){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res})
    .catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./'):undefined)).then(m=>m||Response.error())))});
