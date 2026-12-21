"""Generate the release HTML and service worker with Python 3, without dependencies."""
from pathlib import Path
from base64 import b64encode
from hashlib import sha256
import re,sys,json

root=Path(__file__).resolve().parent
target=Path(sys.argv[1]) if len(sys.argv)>1 else root/'dist'/'CyberPong-Reboot.html'
target.parent.mkdir(parents=True,exist_ok=True)
scripts=['src/access','src/ledger','src/balance','src/world','src/rig','src/dimensions','src/volley','src/rally','src/chips','src/economy','src/progress','src/physics','src/rival','src/ai','src/combat','assets/shaders/field','assets/audio/score','src/foes','src/cinema','src/music','src/audio','src/garage','src/scenery','src/pointer','src/callouts','src/render','src/type','src/charge','src/integrity','src/ui','src/main']
scripts=[s+'.js' for s in scripts]
mime={'ttf':'font/ttf','svg':'image/svg+xml','png':'image/png','webp':'image/webp'}
def read(s):return (root/s).read_text(encoding='utf-8')
images={str(p.relative_to(root).as_posix()):'data:'+mime[p.suffix[1:]]+';base64,'+b64encode(p.read_bytes()).decode() for p in sorted((root/'assets').rglob('*.*')) if p.suffix[1:] in mime}
assets=['assets/fonts/OFL.txt','index.html','style.css',*scripts,*images]
digest=sha256(b''.join((root/s).read_bytes() for s in assets)).hexdigest()[:12]
worker="""const name='cp-reboot-%s',resources=%s
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(resources)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(a=>Promise.all(a.filter(k=>k.startsWith('cp-reboot-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
  const u=new URL(e.request.url)
  if(u.pathname.endsWith('/'))u.pathname+='index.html'
  e.respondWith(caches.open(name).then(c=>c.match(u.href,{ignoreSearch:true})).then(hit=>hit||fetch(e.request)))
})
"""%(digest,json.dumps(assets))
(root/'sw.js').write_text(worker)
js='\n;\n'.join(re.sub(r'^export (?:\{.*?\}.*$)?','',re.sub(r'^import .*?$','',read(s),flags=re.M),flags=re.M) for s in scripts)
js=js.replace("'assets/sprites/'+name+'.png'",'spriteSources[name]')
js=re.sub(r"^if\('serviceWorker'.*$",'',js,flags=re.M)
js="(()=>{'use strict';\nconst spriteSources="+json.dumps({Path(k).stem:v for k,v in images.items() if k.startswith('assets/sprites/') and k.endswith('.png')})+';\n'+js+'\n})();'
html=read('index.html').replace('</head>','<!--'+read('assets/fonts/OFL.txt').replace('--','—')+'--></head>').replace('<link rel="stylesheet" href="style.css">','<style>'+read('style.css')+'</style>').replace('<script type="module" src="src/main.js"></script>','<script>'+js+'</script>')
for k,v in images.items():html=html.replace(k,v)
target.write_text(html,encoding='utf-8')
print(target,target.stat().st_size,digest)
