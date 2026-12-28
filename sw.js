const C='group1-v12';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./manifest.json','./icon.svg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.endsWith('/3d.html'))return; /* 924KB model: never precache/cache */
  if(e.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/group-assignment-hub/')){
    /* SPEED: fresh page if network is quick, cached hub after 1.2s instead of waiting */
    const network=fetch(e.request).then(n=>{const x=n.clone();caches.open(C).then(c=>c.put('./index.html',x));return n;});
    e.respondWith(Promise.race([
      network,
      new Promise(res=>setTimeout(()=>res(caches.match('./index.html')),1200))
    ]).then(r=>r||network).catch(()=>caches.match('./index.html')));
    return;
  }
  /* cache-first for static files (plans/icon/manifest); version bump refreshes */
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const x=n.clone();caches.open(C).then(c=>c.put(e.request,x));return n;})));
});
