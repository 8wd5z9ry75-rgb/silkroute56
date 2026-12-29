const C='sr56-v7-0', A=['./','./index.html','./styles.css','./data.js','./schedules.js','./app.js','./route-map.js','./manifest.json','./icon.svg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await c.addAll(A.map(p=>new Request(p,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await Promise.all((await caches.keys()).filter(k=>k.startsWith('sr56-')&&k!==C).map(k=>caches.delete(k)));await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
e.respondWith((async()=>{const c=await caches.open(C);if(r.mode==='navigate'){try{const res=await fetch(r,{cache:'no-store'});if(res.ok){await c.put('./index.html',res.clone());return res}}catch{}return (await c.match('./index.html'))||Response.error()}
return (await c.match(r))||fetch(r)})())});
