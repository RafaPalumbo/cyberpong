import {tally} from './ledger.js'
import {equipment,hasPart,rigPulse,veilTime} from './rig.js'
import {intercept,posture,footwork,pilots,rivalSwing} from './rival.js'
import {clamp,enemies,moves} from './world.js'
import {circuits,foesConfig,bosses,tuning} from './balance.js'
import {RIGHT} from './physics.js'

export function pattern(r){
  const e=enemies[r.node.foe],a=e.pattern.slice()
  if(e.id<15&&(r.node.kind==='elite'||r.diff>2||r.sector>3))a.push(foesConfig.secondary[e.id])
  if((r.diff===4&&(r.sector>1||r.step>0)||r.diff===3&&['elite','boss'].includes(r.node.kind))&&!r.node.rules.includes(1))a.push('cut')
  if(!a.includes('cloak')&&equipment(r).includes('veil'))a.push('cloak')
  a.push("surge")
  return a
}
const orders=bosses.map(b=>b.phases.map(phase=>phase.split(' ')))
const shots=new Set(['surge','cut','smash','curve','burst','warp','split','pierce'])
// Read only observed positions and velocities. Never forecast a player's input or future roll.
function reflectY(y,edge){
  const span=480-2*edge
  return edge+span-Math.abs(((y-edge)%(2*span)+2*span)%(2*span)-span)
}
function readCourt(c,profile,stage,speed){
  const {f,r}=c,brain=f.brain
  const pick=intercept(c,profile,stage,speed)
  if(!pick)return null
  const {count}=pick
  const exposed=Math.abs(f.y-240)>84,finisher=r.hp<=tuning.foeLoss[r.diff]+6
  const danger=count>1||pick.b.od||pick.b.crit||pick.b.damage>=f.hp||pick.margin<25
  const pressure=exposed||finisher||f.combo>=3||brain.volley>1
  return {...pick,count,exposed,finisher,danger,pressure}
}
function utility(c,key,q){
  if(!q)return 0
  const {r,f}=c,{pressure,exposed,margin,eta,feasible,y,danger,finisher,count,gap}=q
  if(eta<0||eta>2.55)return 0
  if(key==='ward')return !f.guard&&danger&&(margin<32||count>1)?(margin<0?12:7):0
  if(key==='dash')return gap>9&&margin<64&&margin>-145&&eta>.03&&eta<.96?10:0
  if(key==='wide')return !f.wide&&(count>1||margin<76||Math.abs(y-240)>125)&&margin>=-42?8:0
  if(!feasible||q.b.clone&&shots.has(key))return 0
  if(key==='surge')return !f.barrier&&(exposed||finisher||f.combo>3||r.diff>=3&&pressure)&&margin>18?10*pilots[r.node.foe].reserve:0
  switch(key){
    case 'leech':return r.energy>=22&&!f.armed?5+r.energy/20:0
    case 'lock':return !c.lv(76)&&!f.lock&&c.ids.length&&(pressure||r.energy>55||count>1)?7:0
    case 'frost':return !f.frost&&(exposed||pressure||Math.abs(y-240)>92)?7:0
    case 'cloak':{
      // Pick a reachable return. Leave a full warning and fade before contact.
      const specialist=r.node.foe===3
      if(f.cloak||f.jam||f.brain.veilReady>f.t||q.b.clone||eta<.16||eta>veilTime(r.node.foe)-.3)return 0
      return specialist?13:pressure||danger||Math.abs(y-240)>32||count>1?11:7
    }
    case 'jam':return !f.rules.includes(6)&&!f.jam&&pressure?5:0
    case 'wall':return !f.rules.includes(2)&&!f.wall&&(exposed||Math.abs(y-240)>96)?7:0
    case 'shift':return !f.shift&&!f.rules.includes(5)&&!f.rules.includes(1)&&Math.abs(y-f.diamond)<159?7:0
    case 'time':return !f.time&&(danger||pressure||q.b.vx>630)?6:0
    case 'gravity':return !f.gravity&&!f.rules.includes(3)&&(f.y>212||danger)?6:0
    case 'cut':return !f.shift&&!f.frost&&!f.time&&count===1&&(pressure||q.b.od)?(exposed?11:9):0
    case 'warp':return Math.abs(y-240)>46||exposed?7:0
    case 'pierce':return !f.barrier&&(f.shields||finisher||pressure)?(f.shields?11:6):0
    case 'split':case 'burst':return count<4&&(pressure||f.combo>1||f.y!==240)?(exposed?9:6):0
    case 'smash':return (pressure||Math.abs(y-240)>65)?(finisher?10:7):0
    case 'curve':return Math.abs(y-240)>45||pressure?6:0
  }
  return 0
}
function choose(c,q,profile,strategy){
  const {f}=c,m=f.brain
  if(!q||m.wait>0||f.loaded||q.eta<Math.min(profile.warning,.34)+.035)return
  let choice='',top=0
  const list=strategy&&f.phase>1&&f.skills.includes('cut')?[...strategy,'cut']:strategy||f.skills
  const options=strategy?[...list,'surge']:list
  if(strategy&&hasPart(f,'veil')&&!options.includes('cloak'))options.push('cloak')
  for(const key of options){
    const warning=key==='cloak'?.34:profile.warning
    if(q.eta<warning+(key==='cloak'?.19:.035))continue
    if(foesConfig.costs[key]>m.en||key===m.last&&m.recover>0)continue
    const value=utility(c,key,q)
    if(!value)continue
    const specialistShot=(key==='split'||key==='burst')&&f.rig.some(part=>['wideFan','tight','dynamo'].includes(part))
    const score=value+(specialistShot?3:0)+(strategy&&key===list[0]?2.5:0)-(key===m.last&&list.length>1?2:0)
    if(score>top){top=score;choice=key}
  }
  if(!choice)return
  f.warn=choice;f.cool=choice==='cloak'?.34:profile.warning
  f.warnSpan=f.cool
  m.attempts++;c.signal(choice==='cloak'?'conceal':'alert')
}
function cast(c,key,q,profile,boss){
  const {f}=c,m=f.brain
  f.warn='';f.cool=0
  if(!q||!utility(c,key,q)||m.en<foesConfig.costs[key])return
  m.en-=foesConfig.costs[key];m.last=key;m.recover=foesConfig.repeatLock
  m.wait=profile.recovery*(boss?.rest??(f.strong?.87:1))*(1-.12*(f.phase-1))*Math.max(.8,1-.055*(c.r.sector-1))
  f.cycle++;f.castAt=f.t
  c.signal('attack',900,f.ey,moves[key][0])
  if(key==='gravity'&&c.lv(56))tally(c.r,56)
  if(shots.has(key)){
    f.loaded=key;m.armed=q.eta+.4
  }else if(key==='ward'){f.guard=1;m.guard=tuning.guardTime}
  else if(key==='leech')c.gain(-22)
  else if(key==='lock'){
    // Prefer visible recent activity, never cancel an already launched effect.
    f.muted=m.lastProc??c.ids[(f.cycle-1)%c.ids.length]
    f.lock=foesConfig.durations.lock
  }else if(key==='cloak'){
    f.cloak=veilTime(c.r.node.foe)
    m.veilReady=f.t+foesConfig.veilCD
    if(hasPart(f,'veil'))rigPulse(c,'veil',f.cloak-.4)
    c.signal('vanish')
  }else f[key]=foesConfig.durations[key]
}
export function returned(c,b){
  const m=c.f.brain
  m.en=Math.min(100,m.en+foesConfig.return);m.volley++
  m.returnY=b.y;m.returnTime=c.f.t;m.lastLane=m.plannedLane
  m.habit=.74*(m.habit||0)+.26*(b.y-240)
  // A single launch can overload the opponent only once, even with a cloud of clones.
  if(b.od&&(b.shot??c.f.drives)>(m.lastDrive||0)){
    m.lastDrive=b.shot??c.f.drives
    m.odRally=(m.odRally||0)+1
    if(m.odRally>=tuning.overloadAt){
      c.hurt(tuning.overload)
      c.signal('attack',830,c.f.ey,'Sobrecarga −'+tuning.overload)
    }
  }
}
export function cpu(c,dt){
  const {r,f}=c, e=enemies[r.node.foe],a=circuits[r.diff],m=f.brain,boss=bosses[e.id-15]
  const phase=f.boss?(f.hp<=f.max*foesConfig.thresholds[1]?3:f.hp<=f.max*foesConfig.thresholds[0]?2:1):1
  if(phase!==f.phase){
    f.phase=phase;f.phaseAt=f.t;f.warn='';f.loaded='';f.cool=0;m.wait=.52
    c.signal('phase',720,175,'Fase '+phase)
  }
  if(hasPart(f,'reserve')&&m.en<25&&c.once('reserve',9)){
    m.en=Math.min(100,m.en+14);rigPulse(c,'reserve',14)
  }
  m.en=Math.min(100,m.en+dt*foesConfig.regen)
  m.wait=Math.max(0,m.wait-dt);m.recover=Math.max(0,m.recover-dt)
  if(f.guard&&(m.guard-=dt)<=0)f.guard=0
  if(f.loaded&&(m.armed-=dt)<=0)f.loaded=''
  if(!f.balls.length){m.volley=0;m.lastMend=0;m.odRally=0;f.warn='';f.loaded='';f.cool=0}
  const style=pilots[e.id]
  f.eh+=clamp(e.h+(f.wide?48:0)-f.eh,-200*dt,200*dt)
  m.swing=Math.max(0,(m.swing||0)-dt)
  m.reuse=Math.max(0,(m.reuse||0)-dt)
  if(f.freeze){m.velocity=0;m.swing=0;return}
  const stage=Math.min(6,r.sector-1)+Number(f.strong)*.72+(phase-1)*.38
  // Sustained exchanges leave visible openings instead of endless perfect tracking.
  const fatigue=clamp((m.volley-3-r.diff*.48)/9,0,.72)
  const speed=e.speed*(a.pace+.052*stage)*(f.dash?2.5:1)*(1-fatigue)
  f.think-=dt
  if(f.warn&&(f.cool-=dt)<=0)cast(c,f.warn,readCourt(c,a,stage,speed),a,boss)
  if(f.think<=0){
    f.think=Math.max(.073,(a.react-stage*.012)*(.92+.15*style.error))*(.85+.29*c.random())+.012
    if(hasPart(f,'read')){
      if(f.balls.some(b=>b.vx>0))rigPulse(c,'read',f.think*.08)
      f.think*=.92
    }
    const q=readCourt(c,a,stage,speed)
    if(q&&hasPart(f,'pivot')&&(q.y-f.ey)*m.velocity<0){rigPulse(c,'pivot',f.think*.18);f.think*=.82}
    if(!f.warn)choose(c,q,a,orders[e.id-15]?.[phase-1])
    if(!q){
      posture(c,style,null)
    }else{
      const noise=(Math.max(12,a.read-stage*3)+Math.max(0,q.b.vx-740)*.037)*style.error+fatigue*63
      const sample=(c.random()*2-1)*noise
      const clarity=clamp((.54-q.eta)*2,0,1)
      const reading=sample*(1-clarity*(.023+.008*r.diff))
      m.error=m.error==null?reading:.53*m.error+.47*reading
      m.intent=q.margin<25||q.count>1?'defend':'attack'
      const reserve=f.warn?foesConfig.costs[f.warn]:0
      if(!m.reuse&&m.en>=rivalSwing.cost+reserve&&q.eta<rivalSwing.duration+.04&&
          q.eta>.023&&q.margin> -rivalSwing.height&&
          (q.count>1||q.margin<(25+2*r.diff)*style.swing||q.b.od||q.finisher&&style.attack>0||hasPart(f,'edge')&&q.margin>0&&m.en>38&&!(f.until?.gume>f.t)||r.diff>=3&&q.exposed&&m.en>45&&style.swing>=1)){
        m.swing=rivalSwing.duration;m.reuse=rivalSwing.wait/style.swing
        m.en-=rivalSwing.cost;m.swings=(m.swings||0)+1
        c.signal('swing',RIGHT,f.ey)
      }
      const sighted=hasPart(f,'angle')&&q.margin>42
      const bias=clamp(a.attack+style.attack+stage*.048+(boss?.offset??0)+
        (sighted?.095:0),0,sighted?.96:.9)
      // Read a short history of the player's lane. Long volleys encourage
      // a change of side instead of returning the same bank shot.
      m.laneSpeed=.62*(m.laneSpeed||0)+.38*clamp(f.dy,-640,640)
      const projected=clamp(f.y+m.laneSpeed*(.045+r.diff*.026),0,480)
      // Hit with the edge facing the open lane. A rushed block sacrifices angle.
      const side=projected>254?-1:projected<226?1:q.y>240?-1:1
      let offset=side*bias
      if((r.diff>=2||hasPart(f,'angle'))&&q.margin>0){
        // Compare a small set of legal contact points, including bank shots.
        let best=-Infinity
        for(const candidate of [-.77,-.48,-.25,.04,.25,.48,.77]){
          if(Math.abs(candidate)>bias+.06)continue
          const bounce=reflectY(q.y+Math.tan(candidate)*850,f.edge+8)
          const switchLane=m.volley>1&&Math.sign(bounce-240)!==m.lastLane
          const score=Math.abs(projected-bounce)-Math.abs(candidate)*15+(switchLane?6*r.diff:0)
          if(score>best){best=score;offset=candidate}
        }
      }
      if(sighted){
        const prior=offset
        offset=Math.sign(offset||side)*Math.min(.97,Math.abs(offset)+.085)
        rigPulse(c,'angle',offset-prior)
      }
      m.plannedLane=Math.sign(reflectY(q.y+Math.tan(offset)*850,f.edge+8)-240)
      const target=offset*f.eh*.5*clamp((q.margin+22)/54,.1,1)
      posture(c,style,q,q.y+(q.pull||0)-target*(m.intent==='defend'?.18:1)+m.error)
    }
  }
  footwork(f,dt,speed,style)
}
