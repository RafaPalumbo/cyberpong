import assert from 'node:assert/strict'
import {modulesByKey,equipment} from '../src/rig.js'
import {newRun,route,enemies,stream} from '../src/world.js'
import {Battle} from '../src/combat.js'
import {STEP} from '../src/physics.js'
const report={duels:0,finished:0,extended:[],longest:0,foes:{},copies:0,skills:{},samples:{},saved:0,enemyCasts:0}
for(let i=0;i<12;i++)for(const e of enemies)for(const diff of [0,2,4]){
 const depth=1+(i+diff)%4
 let r,selected
 for(let k=0;k<200;k++){
   r=newRun('ARC-'+i+'-'+k,(i+diff)%5,diff,{expanded:true,rare:true});r.sector=depth
   selected=route(r).flat().find(n=>n.foe===e.id&&!['event','shop','repair','vault'].includes(n.kind))
   if(selected)break
 }
 assert.ok(selected);r.node=selected;r.step=+selected.id.split('|')[2];r.phase='fight'
 const rand=stream(r.seed+'-mouse')
 let c=new Battle(r),f=c.f
 const kit=equipment(r),d=c.diagnostics
 assert.equal(d.assigned.join(),kit.join());assert.ok(d.cost<=d.budget)
 const castsAtEntry=f.skills.slice()
 const stats=report.foes[e.name]??={kits:[],battles:0,casts:0,created:0}
 if(!stats.kits.includes(kit.join()))stats.kits.push(kit.join())
 stats.battles++
 const seen=new Set()
 for(const key of kit){const item=report.skills[key]??={equipped:0,activations:0,battles:0};item.equipped++}
 function log(row){
   assert.ok(kit.includes(row.key));assert.ok(Number.isFinite(row.change)&&row.change!==0)
   const item=report.skills[row.key];item.activations++
   if(!seen.has(row.key)){seen.add(row.key);item.battles++}
   report.samples[row.key]??={seed:r.seed,sector:r.sector,foe:e.name,rank:r.node.kind,diff,kit,...row}
 }
 c.onModule=log
 let aim=240
 for(let j=0;j<540*120&&!f.end;j++){
   if(j===360*120)report.extended.push({foe:e.name,diff,seed:r.seed,depth,hp:c.r.hp,foeHP:f.hp})
   if(j===720){c=new Battle(JSON.parse(JSON.stringify(c.r)));f=c.f;c.onModule=log;report.saved++}
   if(j%10===0){
     const inbound=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
     aim=inbound?inbound.y+inbound.vy*.055+(rand()-.5)*57:240
     if(inbound&&inbound.x<104&&rand()<.55)c.press()
     if(c.r.energy>=c.cost&&!f.armed&&rand()<.24)c.drive()
   }
   c.step(STEP,{y:aim})
   if(j%90===0)assert.deepEqual(f.rig,kit)
   assert.ok(f.balls.length<=36)
   for(const b of f.balls)if(b.clone){assert.equal(b.origin.foe,e.id);assert.ok(castsAtEntry.includes(b.origin.skill))}
 }
 assert.deepEqual(f.skills,castsAtEntry);assert.deepEqual(f.rig,kit)
 report.longest=Math.max(report.longest,f.t);report.duels++;report.finished+=Number(!!f.end)
 const copies=Object.values(f.copyCounts).reduce((a,b)=>a+b,0)
 stats.created+=copies;report.copies+=copies;stats.casts+=f.cycle;report.enemyCasts+=f.cycle
}
console.log(JSON.stringify(report,null,2))
assert.equal(report.duels,report.finished)
for(const k of Object.keys(modulesByKey))assert.ok(report.skills[k]?.activations,k)
for(const e of Object.values(report.foes))assert.ok(e.kits.length>1)
