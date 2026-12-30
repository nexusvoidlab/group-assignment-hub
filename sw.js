const C='classhub-v16';
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./index.html','./projects.html','./plans.html','./house.html','./resources.html','./announcements.html','./workspace.html','./SETUP.html','./platform.css','./premium.css','./premium.js','./features.css','./features.js','./library.html','./library.js','./polls.html','./polls.js','./tower-builder.html','./workspace.css','./theme.js','./platform.js','./manifest.json','./icon.svg'])).then(()=>self.skipWaiting())));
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

self.addEventListener('push',e=>{let d={title:'CLASS HUB',body:'New update in CLASS HUB',url:'index.html'};try{if(e.data)d=Object.assign(d,e.data.json())}catch(x){if(e.data)d.body=e.data.text()}e.waitUntil(self.registration.showNotification(d.title,{body:d.body,icon:'icon.svg',badge:'icon.svg',data:{url:d.url}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||'index.html';e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus'in c){c.navigate(url);return c.focus()}}return clients.openWindow(url)}))});
