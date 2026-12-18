// Paired laboratory. One variable chip, with and without a shared supporting build.
// Stage-specific contexts, not an estimate of the causal effect across the population.
import {Battle} from '../src/combat.js'
import {newRun,route,stream} from '../src/world.js'
import {chips} from '../src/chips.js'
import {STEP} from '../src/physics.js'
import {settle,defaults} from '../src/progress.js'
const lab={}
function probe(id,stage,n){
  const sample={attempts:0,wins:0,timeout:0,goals:0,damage:0,hpDelta:0,energy:0,proc:0,credits:0,od:0,seconds:0}
  for(let i=0;i<18;i++){
    const seed='PROBE'+stage+'-'+i,rand=stream(seed)
    const p=defaults(),r=p.run=newRun(seed,i%5,2,{elite:true,boss:true})
    r.sector=stage;r.step=[0,3,4][stage-1];r.node=route(r)[r.step][0]
    r.node.foe=stage===3?15+i%6:i%15;r.hp=Math.floor(r.hp*.75);r.energy=45;r.cash=90
    const support=stage===1?[]:stage===2?[12,22,60]:[12,20,22,25,60,4]
    r.chips=Object.fromEntries(support.filter(x=>x!==id).map(k=>[k,1]))
    if(n)r.chips[id]=n
    const hp=r.hp,c=new Battle(r),f=c.f,gain=c.gain.bind(c)
    c.gain=v=>{const a=r.energy;gain(v);sample.energy+=Math.max(0,r.energy-a)}
    c.onProc=k=>{if(k===id)sample.proc++}
    let target=240
    for(let j=0;j<120*300&&!f.end;j++){
      if(j%19===0){
        const b=f.balls.filter(x=>x.vx<0).sort((x,y)=>x.x-y.x)[0]
        target=b?b.y+b.vy*.075+(rand()-.5)*80:240
        if(b&&b.x<130)c.press()
        if(r.energy>=c.cost&&!f.armed)c.drive()
      }
      c.step(STEP,{y:target})
    }
    if(f.end)settle(p,c)
    sample.attempts++;sample.wins+=Number(f.end==='win');sample.timeout+=Number(!f.end)
    sample.goals+=f.goals;sample.damage+=f.max-f.hp;sample.hpDelta+=r.hp-hp
    sample.credits+=r.cash-90;sample.od+=f.drives;sample.seconds+=f.t
  }
  sample.seconds=Number(sample.seconds.toFixed(3))
  return sample
}
const control=new Map()
for(const x of chips){
  const rows=lab[x.name]=[]
  for(let stage=1;stage<=3;stage++){
    const ref=[12,22,60,20,25,4].includes(x.id)?x.id:-1,key=ref+'-'+stage
    if(!control.has(key))control.set(key,probe(ref,stage,0))
    rows.push({stage,without:control.get(key),with:probe(x.id,stage,stage)})
  }
}
console.log(JSON.stringify(lab))
