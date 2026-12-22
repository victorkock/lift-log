const V='lift-v2',F=['./','index.html','logic.js','app.js','manifest.json'];
oninstall=e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting()));
onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n.startsWith('lift-')).map(n=>caches.delete(n)))));
onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
