const C='classhub-v11';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./projects.html','./plans.html','./house.html','./resources.html','./announcements.html','./workspace.html','./SETUP.html','./platform.css','./premium.css','./premium.js','./workspace.css','./theme.js','./platform.js','./manifest.json','./icon.svg'])).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const url=new URL(e.request.url);
  if(url.origin!==location.origin)return;
  if(url.pathname.endsWith('/3d.html')||url.pathname.endsWith('/house-3d.html'))return;
  if(/\.(css|js)$/.test(url.pathname)){e.respondWith(fetch(e.request).then(n=>{const x=n.clone();caches.open(C).then(c=>c.put(e.request,x));return n;}).catch(()=>caches.match(e.request)));return;}
  if(e.request.mode==='navigate'||url.pathname.endsWith('/index.html')||url.pathname.endsWith('/group-assignment-hub/')){
    e.respondWith(fetch(e.request).then(n=>{const x=n.clone();caches.open(C).then(c=>c.put('./index.html',x));return n;}).catch(()=>caches.match('./index.html')));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(n=>{const x=n.clone();caches.open(C).then(c=>c.put(e.request,x));return n;})));
});
