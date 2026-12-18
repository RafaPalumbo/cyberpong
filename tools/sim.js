// node tools/sim.js 24 . > docs/stats/current.json
// Third argument is the checkout: replay exactly the same input policy on an older release.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const count=+(process.argv[2]||24), root=process.argv[3]||'.'
const load=name=>import(pathToFileURL(resolve(root,'src',name+'.js')))
const {newRun,route,stream,levels,pads,enemies,clamp}=await load('world')
const {Battle}=await load('combat'),{STEP}=await load('physics')
const {enterNode,settle,defaults,advance}=await load('progress')
const {chips}=await load('chips'),{install,buy,trade,events,repair,canInstall,offers}=await load('economy')
const rules=(await load('balance').catch(()=>({}))).economy||{skip:20,station:45}
const skills=['iniciante','intermediário','experiente']
const rows={}, bosses={},freq={},casts={},builds={},effects={},duos=new Set(),shapes=new Set()
const meter={enemySwings:0,copyGoals:0,battles:0,seconds:0,damage:0,energy:0,enemyAttacks:0,drives:0,hits:0,perfect:0,earned:0,spent:0,shops:0,bought:0,upgraded:0,remaining:0,peakBalls:0,timeouts:0}
const inc=(o,key)=>o[key]=(o[key]||0)+1
const round=x=>+x.toFixed(3)
function fight(p,r,b,rand){
  const c=new Battle(r,(key,x,y,name)=>{if(key==='attack'){inc(casts,name);meter.enemyAttacks++}})
  const f=c.f, gain=c.gain.bind(c)
  c.gain=n=>{const before=r.energy;gain(n);meter.energy+=Math.max(0,r.energy-before)}
  c.onProc=id=>inc(effects,chips[id].name)
  let target=240, clock=0, intent=false,trigger=0, prev=null
  // Delayed sampling, no access to intended AI shots or future RNG.
  for(let i=0;i<480*120&&!f.end;i++){
    if(--clock<=0){
      clock=Math.round(([.235,.154,.084][b]+rand()*.048)*120)
      let a=null,time=10
      for(const ball of f.balls){
        const t=(ball.x-55)/-ball.vx
        if(ball.vx<0&&t>0&&t<time){a=ball;time=t}
      }
      if(a){
        if(prev!==a){
          intent=rand()<[.46,.77,.94][b]
          trigger=[.21,.166,.121][b]+(rand()-.5)*[.31,.18,.086][b]
        }
        const dy=a.vy*Math.min(time,[.026,.091,.156][b])
        let aim=a.y+dy
        if(aim<f.edge+8)aim=(f.edge+8)*2-aim
        if(aim>472-f.edge)aim=2*(472-f.edge)-aim
        target=aim+(rand()-.5)*[124,74,32][b]+(aim>240?-1:1)*[5,16,26][b]
      }else target=240
      prev=a
      if(r.energy>=c.cost&&!f.armed&&rand()<[.17,.48,.91][b])c.drive()
      if(r.hp<r.max-34&&r.med)c.consume('med')
      if(r.energy<40&&r.cell)c.consume('cell')
    }
    if(intent&&prev?.vx<0&&(prev.x-55)/-prev.vx<=trigger){c.press();intent=false}
    c.step(STEP,{y:target})
    meter.peakBalls=Math.max(meter.peakBalls,f.balls.length)
  }
  meter.enemySwings+=f.brain?.swings||0;meter.copyGoals+=f.echoGoals||0
  meter.battles++;meter.seconds+=f.t;meter.damage+=f.max-f.hp
  for(const k of ['drives','perfect','hits'])meter[k]+=f[k]
  if(!f.end){meter.timeouts++;return 'timeout'}
  if(f.boss){
    const m=bosses[enemies[r.node.foe].name]??={played:0,defeated:0,seconds:0,attacks:0}
    m.played++;m.defeated+=Number(f.end==='win');m.seconds+=f.t;m.attacks+=f.cycle
  }
  settle(p,c);return f.end
}
function run(i,b,d,pad){
  const seed='GRID-'+i, rand=stream(seed+'-'+b+'-'+pad),p=defaults()
  const r=p.run=newRun(seed,pad,d,{elite:true,boss:true})
  const family=(i+pad+b)%8
  const preference=chips.map(x=>rand()*2.5+(x.group===family?2:0)+x.tier*.37)
  const weight=id=>preference[id]+Number(!!r.chips[id])*1.9
  const rank=ids=>ids.filter(id=>id>=0).sort((a,b)=>weight(b)-weight(a))
  const picked=id=>inc(freq,chips[id].name)
  let result='win'
  while(r.phase!=='victory'){
    const grid=route(r)
    const choices=grid[r.step].filter(n=>!r.step||!n.next||grid[r.step-1].find(x=>x.id===r.path.at(-1)).next.includes(n.id))
    // Low HP favours the workshop. Combo collectors sometimes follow
    // the optional challenge to reach a vault instead of buying a chip.
    const safe=r.hp<r.max*.55
    const prefer=r.step===1?(safe?'event':(i+b+pad)%4===0?'trial':'')
      :r.step===2?(safe?'repair':r.cash<40?'vault':'shop')
      :r.step===3?(safe?'fight':'elite'):''
    const node=choices.findLast(n=>n.kind===prefer)||choices[0]
    enterNode(r,node)
    const start=r.cash
    if(r.phase==='vault'){
      const item=rank(r.loot).find(id=>canInstall(r,id))
      if(item!=null){install(r,item);picked(item)}
      else r.cash+=rules.skip
    }else if(r.phase==='shop'){
      meter.shops++
      if(r.hp<r.max-29)buy(r,'heal')
      if(Object.keys(r.chips).length===r.slots&&r.slots<8&&rand()<.68)buy(r,'slot')
      const improve=()=>{
        for(const id of rank(Object.keys(r.chips).map(Number)))if(buy(r,'up',id)){meter.upgraded++;break}
      }
      if(rand()<.45)improve()
      for(const id of rank(r.stock))if(buy(r,'buy',id)){picked(id);meter.bought++}
      improve()
      if(r.hp<r.max*.52)buy(r,'heal')
      if(r.sector===3||r.cash>60)buy(r,'med')
    }else if(r.phase==='event'){
      const [,,a,z]=events[node.event]
      if(r.hp<35||!trade(r,a))trade(r,z)
      else if(a.chip!=null)picked(a.chip)
    }else if(r.phase==='repair')repair(r,rules.station)
    else{
      result=fight(p,r,b,rand)
      if(result==='win'){
        const id=rank(r.loot)[0],weak=rank(Object.keys(r.chips).map(Number)).pop()
        if(!canInstall(r,id)&&weight(id)>weight(weak)+.35)delete r.chips[weak]
        if(install(r,id))picked(id)
        else r.cash+=rules.skip
      }
    }
    meter.earned+=Math.max(0,r.cash-start);meter.spent+=Math.max(0,start-r.cash)
    if(result!=='win')break
    advance(r)
  }
  meter.remaining+=r.cash
  const keys=Object.keys(r.chips)
  shapes.add(JSON.stringify(r.chips))
  for(const k of keys)for(const j of keys)if(+k<+j)duos.add(k+'-'+j)
  const groups=Array(8).fill(0)
  for(const k of keys)groups[chips[k].group]+=r.chips[k]
  const top=groups.indexOf(Math.max(...groups))
  inc(builds,groups.filter(x=>x===groups[top]).length>1?'mista':top)
  for(const key of ['total',levels[d],pads[pad][0],skills[b],skills[b]+'/'+levels[d],pads[pad][0]+'/'+levels[d]]){
    const row=rows[key]??={n:0,win:0,loss:[0,0,0],timeout:0}
    row.n++
    if(result==='loss')row.loss[r.sector-1]++
    else row[result]++
    row.pct=round(row.win/row.n*100)
  }
}
for(let i=0;i<count;i++)for(let b=0;b<3;b++)for(let d=0;d<5;d++)for(let pad=0;pad<5;pad++)run(i,b,d,pad)
for(const boss of Object.values(bosses)){boss.seconds=round(boss.seconds);boss.pct=round(boss.defeated/boss.played*100)}
const avg={}
for(const [k,v] of Object.entries(meter))if(!["battles","peakBalls","timeouts"].includes(k))avg[k]=round(v/(k==='bought'||k==='upgraded'?meter.shops:['spent','earned','shops','remaining'].includes(k)?rows.total.n:meter.battles))
console.log(JSON.stringify({count,rows,meter,avg,bosses,builds,combos:shapes.size,pairs:duos.size,freq,casts,effects},null,2))
