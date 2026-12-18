const name='cp-reboot-2f3e22388eef',resources=["index.html", "style.css", "src/world.js", "src/chips.js", "src/economy.js", "src/progress.js", "src/physics.js", "src/ai.js", "src/combat.js", "assets/shaders/field.js", "assets/audio/score.js", "src/audio.js", "src/render.js", "src/type.js", "src/ui.js", "src/main.js", "assets/identity/logo.svg", "assets/identity/mark.svg", "assets/scenes/arenas.webp", "assets/scenes/district.webp", "assets/sprites/chips.png", "assets/sprites/paddles.png", "assets/sprites/rivals.png", "assets/sprites/spark.png"]
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(resources)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('cp-reboot-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  const u=new URL(e.request.url)
  if(u.pathname.endsWith('/'))u.pathname+='index.html'
  e.respondWith(caches.open(name).then(c=>c.match(u.href,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)))
})
