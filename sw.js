const F=['./','index.html','logic.js','app.js','manifest.json'];
oninstall=e=>e.waitUntil(caches.open('lift-v1').then(c=>c.addAll(F)));
onfetch=e=>e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
