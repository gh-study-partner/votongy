/* Votongy service worker: offline shell + fast repeat loads */
const V='votongy-v3';
const SHELL=['./','index.html','css/styles.css','js/icons.js','js/store.js','js/ui.js','js/pages/home.js','js/pages/events.js','js/pages/vote.js','js/pages/about.js','js/pages/auth.js','js/dash/common.js','js/dash/staff.js','js/dash/roles.js','js/app.js','assets/logo.png','assets/hero-wave.jpg','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r).catch(()=>caches.match('index.html')));return}
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}));
});
