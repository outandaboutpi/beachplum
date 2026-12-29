// Keeps the last copy so Beach Plum still opens with a weak signal or none. The network always comes first.
const C='beachplum-2',FILES=['./','index.html','feeds.js','bebas.woff2','sunrise.jpg','tides.json','data.json','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('beachplum-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(q=>{if(q.ok){const k=q.clone();e.waitUntil(caches.open(C).then(c=>c.put(r,k)))}return q}).catch(()=>caches.match(r,{ignoreSearch:true}).then(q=>q||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
