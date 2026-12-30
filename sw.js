// Erst das Netz (damit neue Versionen sofort kommen), ohne Netz oder nach 5 s die gespeicherte Fassung.
const N='trompeten-buehne',F=['./','key.json','app.enc','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(N).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'no-cache'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{
  const c=await caches.open(N),key=e.request.mode==='navigate'?'./':u.pathname;
  const net=fetch(u.href,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
  e.waitUntil(net.catch(()=>{}));
  const old=await c.match(key);
  if(!old)return net;
  return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(r=>setTimeout(r,5000,old))]);
 })());
});
