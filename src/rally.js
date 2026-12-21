import {clamp} from './world.js'
import {tuning} from './balance.js'
import {echoes,beginSalvo} from './volley.js'
import {MAX_BALLS} from './dimensions.js'
import {rivalFan} from './rig.js'

const launches={split:['Fragmentar',1],burst:['Salva',2]}
export function recoverRally(c){
  const {f,r}=c
  f.rally??=0;f.serial??=0
  delete f.spectraUsed
  // Old saves store the generator, not the current owner. Reflection does
  // not change origin. Retire obsolete allied copies without recording a goal.
  for(const key of ['balls','pending']){
    f[key]=(f[key]||[]).filter(b=>{
      delete b.copies;delete b.origins
      if(b.clone){
        if(!['Fragmentar','Salva'].includes(b.source))return false
        b.origin??={foe:r.node.foe,skill:b.source==='Fragmentar'?'split':'burst',rally:f.rally}
        b.contacts??=0;b.expiry??=f.t+echoes.lifespan
      }
      b.id??=++f.serial
      return !b.resolved
    })
  }
  if(f.pending.length){f.balls.push(...f.pending);f.pending.length=0}
  if(!f.balls.length&&!f.end&&f.serve<=0)f.serve=.77
  if(f.volleyLabel&&!['Fragmentar','Salva'].includes(f.volleyLabel))f.labelUntil=0
}
// Only enemy returns may open a launch. Children enter after this tick.
export function enemySalvo(c,b,mode){
  const {f,r}=c
  if(b.clone||b.resolved||b.lastFace!=='rival'||b.vx>=0||f.loaded!==mode||
      !f.skills.includes(mode)||!Object.hasOwn(launches,mode))return
  const [source,count]=launches[mode]
  const n=Math.min(count,MAX_BALLS-f.balls.length-f.pending.length)
  if(n<=0)return
  b.id??=++f.serial
  const fan=rivalFan(c,n),group=beginSalvo(f)
  f.volleyLabel=source;f.labelUntil=f.t+1.55
  c.signal('multi',b.x,b.y,source)
  for(let i=0;i<n;i++){
    const origin={foe:r.node.foe,skill:mode,rally:f.rally,parent:b.id}
    f.copyCounts[source]=(f.copyCounts[source]||0)+1
    f.pending.push({...b,id:++f.serial,origin,group,bands:null,source,clone:true,contacts:0,expiry:f.t+echoes.lifespan,
      vy:clamp(-b.vy*.68+(i?-150:150)*fan,-900,900)})
  }
}
// Per-ball pace is separate from temporary swing, chip and Overdrive impulses.
export function accelerate(c,b,perfect=false){
  const {r}=c
  const floor=tuning.returnSpeed[r.diff]+Math.min(200,22*(r.sector-1))
  const initial=Math.max(floor,Math.min(630,Math.hypot(b.vx,b.vy)))
  const pace=b.pace??initial
  const remaining=Math.max(0,tuning.baseCap-pace)
  b.pace=Math.min(tuning.baseCap,pace+remaining*(perfect?.133:.053))
  b.rallyHits=(b.rallyHits||0)+1
  return b.pace
}
export function finishFlight(c,b){
  if(!b.clone)return false
  if(b.contacts<echoes.bounces&&b.expiry>c.f.t)return false
  b.resolved=true
  c.signal('dissolve',b.x,b.y)
  return true
}
export function resolveGoals(c,list){
  // Sub-tick crossing time first. Exact ties go to the primary, then spawn order.
  list.sort((a,b)=>a.at-b.at||Number(a.b.clone)-Number(b.b.clone)||a.b.id-b.b.id)
  for(const goal of list){
    if(c.f.hp<=0||c.r.hp<=0)break
    c.point(goal.b,goal.ours)
  }
  list.length=0
}
