// node tools/gallery.js > /tmp/paddles.html
import {chassis} from '../src/foes.js'
import {enemies} from '../src/world.js'
import {readFileSync} from 'node:fs'
console.log(`<!DOCTYPE html><meta charset="utf-8"><title>Cyber Pong • Reboot</title>
<style>
*{box-sizing:border-box}body{background:#080a1c;color:#eef4ff;font:700 18px system-ui;margin:0;padding:34px 40px;width:1400px}
header,aside{display:flex;justify-content:space-between;align-items:center;color:#38ffed;font:700 18px monospace;letter-spacing:.08em}
header{height:42px;margin-bottom:24px;font-size:22px}header span{color:#bbbddd;font-size:17px}
main{display:grid;grid-template-columns:repeat(7,1fr);gap:16px}
article{height:284px;background:#11172f;border:1px solid #303558;clip-path:polygon(8px 0,100% 0,100% calc(100% - 9px),calc(100% - 9px) 100%,0 100%,0 8px);text-align:center}
article:before{display:block;content:"";background:var(--ink);width:48px;height:3px;margin-left:11px}
aside{padding:10px 15px 0;color:var(--ink);font-size:13px}
img{display:block;margin:16px auto 14px;width:64px;height:192px;object-fit:cover;object-position:left;image-rendering:pixelated}
</style><header>CYBER PONG &nbsp; / &nbsp; REBOOT<span>RAQUETES ADVERSÁRIAS &nbsp; / &nbsp; 1.3.0</span></header><main>`)
for(const [i,[path,tint]] of chassis.entries()){
  console.log(`<article style="--ink:${tint}"><aside>${String(i+1).padStart(2,'0')}<span>${i>=15?'CHEFE':''}</span></aside>
  <img src="data:image/png;base64,${readFileSync(path).toString('base64')}">${enemies[i].name}</article>`)
}
console.log('</main>')
