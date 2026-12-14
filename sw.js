const PREFIX='circuit-shift:'+self.registration.scope+':';
const CACHE=PREFIX+'0.7.9.2';
const FILES=['./','./index.html','./engine.js','./capacity.js','./difficulty.js','./stages.js','./rewards.js','./ads.js','./ad-dev.js','./app.js','./ux.js','./manifest.webmanifest?v=0792','./icon-180.png?v=073','./icon-192.png?v=073','./icon-512.png?v=073','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(url,{cache:'reload'}))))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting())});
self.addEventListener('fetch',event=>{const req=event.request,url=new URL(req.url);if(req.method!=='GET'||!url.href.startsWith(self.registration.scope))return;if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match('./index.html')||fetch(req)})());return}event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req)})())});
