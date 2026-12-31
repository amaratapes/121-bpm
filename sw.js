const prefix='121-bpm-'+self.registration.scope+'-'
const version=prefix+'1.1.0-after-hours.3'
const files=['./','index.html','style.css','studio.css','characters.png','manifest.webmanifest',
 'icon-180.png','icon-192.png','icon-512.png','audio.js','config.js','demo.js','game.js','extras.js','night.js','music.js',
 'pattern.js','physics.js','render.js','rhythm.js','sprites.js','studio.js','ui.js']
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(version).then(cache=>cache.addAll(files.map(file=>new Request(new URL(file,self.registration.scope),{cache:'reload'})))).then(()=>self.skipWaiting()))
})
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))
})
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith(caches.open(version).then(async cache=>
  await cache.match(req,{ignoreSearch:true})||fetch(req)))
})
