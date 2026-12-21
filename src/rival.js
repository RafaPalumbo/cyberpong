import {clamp} from './world.js'
import {RIGHT} from './dimensions.js'
import {echoPreview} from './volley.js'

// Time to top speed, read error scale, attack bias, anticipation scale,
// recovery lane bias, willingness to swing, tendency to save energy.
export const pilots=[
  [.155,1.05,-.13,.92,0,.75,.65], // Porteiro
  [.075,1.08,.21,1.12,26,1.12,1.2], // Víbora
  [.226,.89,.07,1.11,-9,.95,1.3], // Tank
  [.12,1.15,.14,.94,-34,1.1,.8], // Phantom
  [.143,.78,-.17,1.21,4,1.2,.6], // Sentinela
  [.165,.92,.02,1.08,22,.91,.85], // Órbita
  [.144,1.03,-.04,1.03,-22,.87,.76], // Mute
  [.11,.9,.11,1.26,11,.9,1.04], // Cronos
  [.2,.95,-.1,1.13,0,1.18,.93], // Morsa
  [.13,1.12,.19,1.05,28,1.05,.88], // Hélice
  [.126,1.01,.06,1,-16,.8,1.05], // Parasita
  [.188,.86,-.12,1.17,-6,1.19,.82], // Atlas
  [.128,.96,.18,1.02,35,.94,.98], // Proxy
  [.105,1.13,.13,.98,-24,1.23,.72], // Hydra
  [.161,.85,-.06,1.14,15,1.07,.87], // Geada
  [.136,.87,.06,1.18,0,1.14,1.34], // Zero
  [.084,.98,.15,1.05,30,1.25,1.18], // Cérbero
  [.152,.76,-.07,1.31,-14,.96,.84], // Oráculo
  [.24,.89,-.1,1.24,0,1.19,1.29], // Colosso
  [.14,.93,.04,1.14,-29,1.15,.74], // Matriarca
  [.098,.86,.11,1.17,21,1.04,1.03] // Arconte
].map(([ramp,error,attack,lead,lane,swing,reserve])=>({ramp,error,attack,lead,lane,swing,reserve}))
export const rivalSwing={reach:36,height:22,duration:.185,wait:1.65,cost:9}

export function project(f,b,lead,diff){
  let x=b.x,y=b.y,vy=b.vy,t=0
  const edge=f.edge+8
  const width=480-2*edge
  // Extrapolate the visible arena, never call the simulation or read input.
  const boost=f.rules.includes(4)?Math.max(0,570-Math.max(390,x))*(1-1/1.38):0
  const eta=(RIGHT-x-boost)/b.vx/(f.time?(f.time>1.45?.65:1.25):1)
  const horizon=Math.min(lead,Math.max(0,(RIGHT-x)/b.vx))
  if(diff<2||!(b.spin||f.well||f.gravity||b.warp||f.shift||f.rules.some(id=>[1,3,5].includes(id)))){
    const p=(y+vy*horizon-edge)%(2*width)
    return {eta,y:edge+width-Math.abs((p+2*width)%(2*width)-width)}
  }
  while(t<horizon){
    const dt=Math.min(.064,horizon-t)
    const force=f.gravity?-410:f.rules.includes(3)?340*Math.sin((f.t+t)*1.5):0
    vy=clamp(vy+dt*(b.spin+force+(f.well?(240-y)*4:0)),-920,920)
    y+=dt*vy
    if(y<edge||y>480-edge){y=y<edge?2*edge-y:2*(480-edge)-y;vy=-vy}
    const old=x
    x+=b.vx*dt;t+=dt
    if(old<480&&x>=480&&diff>=3){
      if(b.warp||f.rules.includes(1)&&Math.abs(Math.abs(y-240)-114)<49)y=480-y
      const obstacle=240+Math.sin((f.t+t)*2)*145
      if((f.shift||f.rules.includes(5))&&Math.abs(y-obstacle)<47)vy=(y<obstacle?-1:1)*Math.max(290,Math.abs(vy))
    }
  }
  return {eta,y}
}
export function intercept(c,profile,stage,speed){
  const {f,r}=c,style=pilots[r.node.foe],m=f.brain
  const candidates=[],pool=f.wave.player
  const lead=(profile.lead+.055*stage)*style.lead
  for(const b of f.balls){
    if(b.vx<=0||b.x>RIGHT)continue
    const {eta,y}=project(f,b,lead,r.diff)
    if(b.clone&&(b.expiry<=f.t+eta+(968-RIGHT)/b.vx||pool.blocked))continue
    const gap=Math.abs(y-f.ey)-f.eh*.5-8
    const direction=Math.sign(y-f.ey)
    const v=direction*(m.velocity||0)
    const accel=speed/style.ramp
    const ramp=Math.min(eta,Math.max(0,(speed-v)/accel))
    const margin=v*ramp+accel*ramp*ramp*.5+speed*(eta-ramp)-gap
    const feasible=margin>=-6
    const damage=b.clone?echoPreview(c,b,true).applied:b.damage
    if(b.clone&&damage<.5)continue
    const value=Math.min(1.7,damage/Math.max(25,f.hp*.45))+(damage>=f.hp?.55:0)+(b.clone?0:.62)
    const score=(feasible?2.4:margin> -24?.93:0)+value*(.56+r.diff*.14)-eta*1.65
    candidates.push({b,y,eta,gap,margin,feasible,score,value})
  }
  if(!candidates.length)return null
  candidates.sort((a,b)=>b.score-a.score||a.eta-b.eta)
  // Consider the best follow-up saves, not the order of the array.
  const top=candidates.slice(0,profile.focus+1)
  let best=-Infinity,chosen=top[0]
  for(const a of top){
    let cover=0,pull=0
    for(const b of top){
      if(a===b||b.eta<a.eta||!b.feasible)continue
      const separation=Math.abs(a.y-b.y),after=b.eta-a.eta
      if(separation>f.eh+speed*after*.74)continue
      cover+=.28*b.value/(1+after)
      pull+=clamp((b.y-a.y)*.38,-f.eh*.27,f.eh*.27)
    }
    if(a.score+cover>best){chosen=a;best=a.score+cover;a.pull=clamp(pull,-f.eh*.32,f.eh*.32)}
  }
  chosen.count=candidates.length
  return chosen
}
export function steer(f,dt,speed,style){
  const m=f.brain,limit=f.edge+f.eh/2
  const distance=clamp(f.aim,limit,480-limit)-f.ey
  const accel=speed/style.ramp
  const braking=Math.sqrt(Math.max(0,2*accel*Math.abs(distance)))
  const patience=m.stance==='cover'||m.stance==='observe'||m.stance==='recover'
  const settle=patience&&!m.plan?9+style.swing:20
  const target=Math.sign(distance)*Math.min(speed,braking,Math.abs(distance)*settle)
  m.velocity=(m.velocity||0)+clamp(target-(m.velocity||0),-dt*accel,dt*accel)
  const nextY=f.ey+m.velocity*dt
  f.ey=clamp(nextY,limit,480-limit)
  if(nextY!==f.ey)m.velocity=0
}
// Movement plans are sampled at the pilot's own reaction rate. They contain
// only observations from that read. Changing the stance never draws game RNG.
export function posture(c,style,q,contact){
  const {f,r}=c,m=f.brain
  const tempo=1.6+style.lead*.65+style.attack,pace=f.t*tempo+style.lane*.11
  const leadFoot=Math.sin(pace)*(.65+.35*Math.cos(pace*.62))
  if(!q){
    const since=f.t-(m.returnTime??-4)
    const recent=since<.36
    m.intent=recent?'recover':'ready'
    delete m.error
    const outgoing=f.balls.filter(b=>b.vx<0).find(b=>!b.clone)
    const lane=outgoing?clamp((outgoing.y-240)*.125+outgoing.vy*.028,-27,27):0
    const habit=r.diff>=2?(m.habit||0)*.32+clamp((f.y-240)*.13,-23,23):0
    const drift=leadFoot*(11+style.error*6)
    const guard=240+clamp(habit+style.lane*.7+drift+lane,-86,86)
    const recover=clamp(1-since/.58,0,1)
    const cover=((m.returnY??240)-240)*.48
    m.stance=recent?'recover':outgoing?'cover':'observe'
    // Keep moving into cover after the stroke, then follow the likely
    // return lane. These observations update only at the pilot's reaction rate.
    const follow=outgoing?clamp((outgoing.y-f.y)*.085,-18,18):0
    const home=guard+cover*recover+follow
    m.home=recent||m.home==null?home:m.home*.35+home*.65
    f.aim=m.home
    m.plan=null
    return
  }
  const urgency=q.margin<24||q.count>1||q.b.od||q.eta<.26
  const tracking=m.plan&&m.plan.clone===q.b.clone&&Math.abs(m.plan.due-f.t-q.eta)<.24
  const look=tracking?m.plan.reads+1:1
  // In a safe rally, first take the lane, then settle a hitting angle.
  // A wide shot forces commitment immediately instead of waiting for a timer.
  const room=clamp((q.margin-16)/68,0,1)*clamp((q.eta-.23)/.45,0,1)
  m.home=null
  // Aim for a corridor, refining its centre on each new observation.
  // At low margin commit now. A bank or a changed target gets a fresh read.
  const old=tracking?m.plan.lane:null
  const lane=old==null?q.b.y:old
  const readWeight=clamp(.32+.12*look+.13*style.lead+.05*r.diff,.42,.94)
  const estimate=q.y+clamp((lane-q.y)*(1-readWeight),-68,68)*room
  const mid=240+Math.round((estimate-240)/74)*74
  const approach=look===1?.63:look===2?.36:.14
  const cover=clamp((mid-contact)*.62+(f.ey-contact)*.31,-55,55)
  const read=clamp(q.b.vy*.04,-18,18)
  const feint=leadFoot*(10+style.swing*8)-read*(1-style.attack)
  const bend=room*(cover*approach+feint*(look===1?1:.63))+(estimate-q.y)*.72
  const approachFrom=tracking?clamp(f.aim-contact-bend,-44,44)*room:0
  m.stance=q.eta<.19?'strike':urgency?'intercept':look===1?'observe':look===2?'position':'intercept'
  m.plan={due:f.t+q.eta,reads:look,clone:q.b.clone,from:f.t,contact,bend,approachFrom,lane:estimate,window:Math.max(.05,Math.min(.35,q.eta-.16))}
  f.aim=contact+bend+approachFrom
}
export function footwork(f,dt,speed,style){
  const m=f.brain,plan=m.plan
  if(plan){
    const u=clamp((f.t-plan.from)/plan.window,0,1)
    const blend=clamp((f.t-plan.from)/.09,0,1)
    f.aim=plan.contact+plan.bend*(1-u*u*(3-2*u))+(plan.approachFrom||0)*(1-blend)**2
    if(plan.due-f.t<.16)m.stance='strike'
  }
  steer(f,dt,speed,style)
}
