// Keeps the last copy so Beach Plum still opens with a weak signal or none.
// The page and its data come from the network first. Pictures, fonts and tides open from the saved copy at once and are checked for changes behind the scenes.
const C='beachplum-3',STILL=/\.(woff2|jpg|png)$|tides\.json$/;
const FILES=['./','feeds.js','bebas.woff2','kalam.woff2','sans.woff2','sans-italic.woff2','sunrise.jpg','tides.json','data.json','icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('beachplum-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 const saved=()=>caches.match(r,{ignoreSearch:true}),net=fetch(r);
 e.waitUntil(net.then(q=>{if(q.ok){const k=q.clone();return caches.open(C).then(c=>c.put(r,k))}}).catch(()=>{}));
 e.respondWith(STILL.test(u.pathname)?saved().then(q=>q||net):net.catch(()=>saved().then(q=>q||(r.mode==='navigate'?caches.match('./'):Response.error()))));
});
