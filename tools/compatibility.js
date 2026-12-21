import assert from 'node:assert/strict'
// node tools/compatibility.js /path/to/1.6.0
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
if(!process.argv[2])throw Error('Informe o diretório da versão 1.6.0')
const legacy=id=>import(pathToFileURL(resolve(process.argv[2],'src',id+'.js')))
const before=await legacy('world')
import * as after from '../src/world.js'
import {restore} from '../src/progress.js'
import {Battle} from '../src/combat.js'
const {Battle:Legacy,ball:original}=await legacy('combat')
const {chips:oldChips}=await legacy('chips')
import {chips} from '../src/chips.js'
const {equipment:oldKit}=await legacy('rig')
import {equipment} from '../src/rig.js'
import {STEP} from '../src/physics.js'

const sample=(suffix,pad,foe,level,profile={rare:false,expanded:false})=>{
  const r=before.newRun('QA-'+suffix,pad,level,profile)
  r.node={...before.route(r)[0][0],kind:'fight',foe,rules:[]};r.path=[r.node.id]
  r.phase='fight'
  return r
}
for(let i=0;i<80;i++){
  const old=oldChips[i],now=chips[i]
  for(const k of ['id','name','cost','group','tier'])assert.equal(old[k],now[k])
}
for(let i=0;i<200;i++){
 const r=sample(i,i%5,i%21,i%5,{rare:!!(i%2),expanded:!!(i%3)})
 const share=before.shareCode(r),args=after.parseCode(share)
 const current=after.newRun(args.seed,args.pad,args.diff,args,args.challenge)
 assert.equal(after.shareCode(current),share)
 assert.deepEqual(before.route(r),after.route(current))
 for(const n of before.route(r).flat())if(n.foe!==undefined&&n.foe>=0)assert.deepEqual(oldKit({...r,node:n}),equipment({...current,node:n}))
}
for(let i=0;i<50;i++){
  const r=sample(i,3,13,i%5)
  r.chips={60:3,61:1,66:3,67:1,69:2,70:2};r.hp-=5;r.cash=308
  const b=new Legacy(r),{f}=b
  f.balls=[original(56,220,-580,0),original(902,245,650,0)]
  b.hit(f.balls[0],f.y,true,true)
  f.loaded='burst';b.returnBall(f.balls[1]);f.balls.push(...f.pending.splice(0))
  f.balls.splice(1,1)
  assert.ok(f.balls.length>3)
  r.book.seconds=61
  const snapshot=JSON.stringify({v:1,run:r,settings:{lock:true,sensitivity:8},history:[],badges:[]})
  const p=restore({getItem:()=>snapshot}),c=new Battle(p.run)
  assert.equal(c.f.balls.length,3)
  assert.equal(c.f.balls.filter(a=>a.clone&&a.origin?.skill==='burst').length,2)
  for(const k of ['chips','cash','hp','points','path','book'])assert.deepEqual(c.r[k],r[k])
  assert.deepEqual(c.f.rig,f.rig)
  assert.equal(p.settings.sensitivity,8)
  for(let j=0;j<1200;j++)c.step(STEP,{y:c.f.balls[0]?.y??240})
  assert.ok(c.r.hp>=0&&c.f.hp>=0)
}
console.log('Saved games 1.6.0 → 1.6.1',50,'old seeds, routes and loadouts',200)
for(const b of [Legacy,Battle]){
 let total=0,active=0,hidden=0,min=Infinity,duels=0
 for(let i=0;i<75;i++){
   const r=sample(i,0,3,i%5),c=new b(r,ev=>{
      if(ev==='vanish'){active++;const now=c.f.t;min=Math.min(min,now-last);last=now}
   })
   const {f}=c
   let last=-Infinity
   for(let j=0;j<120*180&&!f.end;j++){
     const incoming=f.balls.find(b=>b.vx<0)
     if(incoming&&incoming.x<85)c.press()
     c.step(STEP,{y:incoming?incoming.y+(incoming.y<240?-17:17):240})
     if(f.cloak)hidden++
   }
   total+=f.t;duels+=+!!f.end
 }
 console.log(JSON.stringify({old:b===Legacy,active,duels,total,min,castsMinute:60*active/total,hidden:hidden*STEP/total}))
}
