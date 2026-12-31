// Спершу свіжа версія з мережі; якщо інтернету немає або він повільний - збережена. Записи тут не зберігаються
const NAME='moi-hroshi-2',FILES=['./','manifest.webmanifest','badge-180.png','badge-192.png','badge-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('moi-hroshi-')&&n!=NAME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!='GET'||!u.href.startsWith(self.registration.scope))return;
 const key=e.request.mode=='navigate'?'./':e.request;
 const net=fetch(e.request.mode=='navigate'?self.registration.scope:e.request,{cache:'no-cache'}).then(async r=>{if(r.ok)await(await caches.open(NAME)).put(key,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 e.respondWith((async()=>{
  const old=await caches.match(key);
  if(!old)return net;
  return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(ok=>setTimeout(ok,2500,old))]);
 })());
});
