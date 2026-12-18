import {clamp,enemies,moves} from './world.js'

export function pattern(r){
  const e=enemies[r.node.foe],a=e.pattern.slice()
  if(e.id<15 && (r.node.kind==='elite'||r.diff>2||r.sector>3)){
    const skill=['curve','dash','time','wide','warp'][(r.node.foe+r.sector)%5]
    a.push(skill===a[0]?'smash':skill)
  }
  return a
}
function cast(c,skill){
  const f=c.f
  c.signal('attack',900,f.ey,moves[skill][0])
  switch(skill){
    case 'gravity':f.gravity=4;break
    case 'cloak':f.cloak=2.4;break
    case 'dash':f.dash=.42;break
    case 'wide':f.wide=3;break
    case 'ward':f.guard=1;break
    case 'jam':f.jam=4;break
    case 'wall':f.wall=4;break
    case 'shift':f.shift=5;break
    case 'time':f.time=3;break
    case 'lock':
      if(!c.lv(76)&&c.ids.length){f.muted=c.ids[Math.floor(c.random()*c.ids.length)];f.lock=3}
      break
    case 'leech':c.gain(-22);break
    case 'frost':f.frost=2;break
    default:f.loaded=skill
  }
}
export function cpu(c,dt){
  const {r,f}=c, e=enemies[r.node.foe]
  const phase=f.boss?(f.hp<=f.max*.33?3:f.hp<=f.max*.66?2:1):1
  if(phase!==f.phase){
    f.phase=phase; f.cool=1.35; f.warn=''; f.cycle=phase===3?f.skills.length-1:2
    c.signal('phase',720,175,'FASE '+phase)
  }
  f.cool-=dt
  if(f.cool<=1.25&&!f.warn){
    const available=f.boss&&phase<3?Math.min(f.skills.length,1+phase):f.skills.length
    f.warn=f.skills[f.cycle%available]
    c.signal('alert')
  }
  if(f.cool<=0){
    cast(c,f.warn);f.cycle++;f.warn=''
    f.cool=(f.strong?4.9:6.3)-.56*(phase-1)-.18*r.diff
  }
  f.eh=e.h+(f.wide?48:0)
  if(f.freeze)return
  f.think-=dt
  if(f.think<=0){
    const skill=r.diff+Math.min(5,r.sector-1)*.42+Number(f.strong)*.9
    f.think=Math.max(.078,.235-.022*skill)+.055*c.random()
    let t=Infinity,target=null
    for(const b of f.balls){
      if(b.vx<=0)continue
      const eta=(907-b.x)/b.vx
      if(eta>=0&&eta<t){t=eta;target=b}
    }
    if(!target)f.aim=240
    else{
      const span=480-2*f.edge
      const y=target.y+target.vy*Math.min(t,.1+.024*skill)-f.edge
      const reflected=span-Math.abs((y+2*span)%(2*span)-span)
      const uncertainty=Math.max(9,45-5*skill)+Math.max(0,Math.abs(target.vx)-640)*.056
      f.aim=f.edge+reflected+(c.random()*2-1)*uncertainty
    }
  }
  const speed=e.speed*(.81+.105*r.diff+.052*Math.min(8,r.sector-1)+.047*(phase-1))*(f.dash?2.5:1)
  f.ey=clamp(f.ey+clamp(f.aim-f.ey,-dt*speed,dt*speed),f.edge+f.eh/2,480-f.edge-f.eh/2)
}
