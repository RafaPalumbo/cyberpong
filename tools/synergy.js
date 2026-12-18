// Controlled exposures and actual matches. node tools/synergy.js [checkout]
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const load=key=>import(pathToFileURL(resolve(process.argv[2]||'.','src',key+'.js')))
const {Battle,ball}=await load('combat'),{STEP}=await load('physics')
const {newRun,route,stream}=await load('world'),{buy}=await load('economy')
const core={10:3,17:1,20:3,32:3,48:3}
const sets={print:core,full:{...core,17:3},noLoop:{...core,20:0},noVamp:{...core,10:0},noCrit:{...core,48:0},noBarrier:{...core,17:0},
  capacitor:{17:3,20:3,22:3,28:3,78:3}, swarm:{60:3,66:3,69:3,70:3,17:3}, chain:{60:3,66:3,69:3,70:3,67:3}, hybrid:{60:3,66:3,67:3,47:3,49:3}, highRisk:{49:3,44:3,8:3,79:3,42:3}}
function ready(seed,pad,build){
  const r=newRun('CASE'+seed,pad,4,{boss:true,elite:true})
  r.sector=3;r.node={...route(r)[4][0],foe:15+seed%6};r.chips={...build}
  for(const k in r.chips)if(!r.chips[k])delete r.chips[k]
  return r
}
function shop(build){
  const r=ready(0,4,{48:1});r.cash=10000;r.phase='shop'
  for(const id of [32,20,17,10,48]){
    if(!build[id])continue
    r.stock=[id]
    if(!r.chips[id]&&!buy(r,'buy',id))throw Error('purchase')
    while(r.chips[id]<build[id])if(!buy(r,'up',id))throw Error('upgrade')
  }
  return 10000-r.cash
}
const pct=(a,b)=>+(100*a/b).toFixed(2)
function exposure(pad,build){
  const r=ready(1,pad,build),c=new Battle(r),f=c.f
  r.hp=1;r.energy=100;f.hp=f.max=1e8;f.serve=1e6
  let protectedFrames=0,critical=0
  for(let i=0;i<120*60;i++){
    if(i%180===0){
      const b=ball(65,240,-620,0);f.balls=[b]
      c.press();c.hit(b,240,true,true)
      if(b.crit)critical++
      if(r.energy>=c.cost)c.drive()
      if(i%540===0)c.point(b,true)
      f.balls=[];f.pending=[];f.stop=0
    }
    if(f.barrier>0)protectedFrames++
    c.step(STEP)
  }
  return {uptime:pct(protectedFrames,7200),healed:r.hp-1,drives:f.drives,critical,credits:f.earned}
}
function battles(pad,build){
  let trials=120,wins=0,seconds=0,barrier=0,damage=0,heals=0,drives=0,timeout=0
  for(let j=0;j<trials;j++){
    const r=ready(j,pad,build),c=new Battle(r),f=c.f,rand=stream('test'+j)
    r.hp=Math.ceil(.63*r.max);r.energy=55
    let target=240
    for(let i=0;i<120*360&&!f.end;i++){
      if(!(i%16)){
        const a=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
        target=a?a.y+a.vy*.068+rand()*60-30:240
        if(a&&a.x<132)c.press()
        if(r.energy>=c.cost&&!f.armed)c.drive()
      }
      if(f.stop<=0&&f.barrier)barrier+=STEP
      const before=r.hp
      c.step(STEP,{y:target})
      heals+=Math.max(0,r.hp-before);damage+=Math.max(0,before-r.hp)
    }
    wins+=Number(f.end==='win');timeout+=Number(!f.end)
    seconds+=f.t;drives+=f.drives
  }
  return {trials,wins,timeout,seconds,drives,damage,heals,uptime:pct(barrier,seconds)}
}
const output={costRonin:shop(core),costFull:shop(sets.full)}
for(const pad of [4,2])for(const [name,build] of Object.entries(sets)){
  output[(pad===4?'Ronin':'Volt')+'_'+name]={exposure:exposure(pad,build),combat:battles(pad,build)}
}
console.log(JSON.stringify(output,null,2))
