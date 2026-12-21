import {finishFlight} from './rally.js'
import {tally} from './ledger.js'
import {tuning,foesConfig} from './balance.js'
import {rivalSwing} from './rival.js'
import {clamp} from './world.js'
import {STEP,MAX_BALLS,LEFT,RIGHT} from './dimensions.js'
export {STEP,MAX_BALLS,LEFT,RIGHT}
export function boundaries(f){
  const active=f.rules.includes(2)||f.wall
  const target=active?36-34*Math.cos(f.t*1.65):0
  f.edge+=clamp(target-f.edge,-.65,.65)
  f.diamond=240+Math.sin(f.t*2)*145
}
export const cutExit=(f,y)=>240-clamp(y-240,-foesConfig.cutSpan,foesConfig.cutSpan)
export function integrate(c,b,dt,goals){
  if(b.resolved)return false
  const frame=dt
  const {f}=c, inbound=b.vx<0
  const has=id=>f.rules.includes(id)
  const oldX=b.x,oldY=b.y
  if(f.slow&&inbound)dt*=.64
  if(f.time)dt*=f.time>1.45?.65:1.25
  if(has(4)&&Math.abs(b.x-480)<90)dt*=1.38
  const force=f.gravity?-410:has(3)?340*Math.sin(f.t*1.5):0
  b.vy=clamp(b.vy+dt*(b.spin+force*(inbound?1-c.power(56)/100:1)+(f.well?(240-b.y)*4:0)),-920,920)
  b.x+=b.vx*dt;b.y+=b.vy*dt
  const edge=f.edge+8
  if(b.y<=edge||b.y>=480-edge){
    const top=b.y<=edge
    b.y=top?edge:480-edge
    if(top?b.vy<0:b.vy>0){
      b.vy*=-1
      if(!inbound)c.emit('wall',b)
      c.signal('bounce',b.x,b.y)
    }
  }
  if(inbound?oldX>480&&b.x<=480:oldX<480&&b.x>=480){
    if((has(1)&&Math.abs(Math.abs(b.y-240)-114)<49)||b.warp){
      b.y=480-b.y;b.warp=false;c.signal('warp',480,b.y)
    }
    if((has(5)||f.shift)&&Math.abs(b.y-f.diamond)<47){
      b.vy=(b.y<f.diamond?-1:1)*Math.max(290,Math.abs(b.vy))
      c.signal('bounce',480,b.y)
    }
    if(!inbound&&b.fork){
      b.vy=clamp(b.vy+b.fork,-920,920);b.fork=0;c.signal('warp',480,b.y)
    }
    if(has(7)&&!inbound&&!b.clone){c.gain(tuning.induction);c.signal('power',480,b.y)}
  }
  if(!inbound&&b.refraction&&oldX<574&&b.x>=574){
    c.signal('warp',574,b.y)
    b.y=clamp(b.y+b.refraction,edge,480-edge);b.refraction=0
    c.signal('refract',574,b.y,'Refração')
  }
  if(inbound&&b.cut&&oldX>foesConfig.cutX&&b.x<=foesConfig.cutX){
    b.cut=false;b.y=cutExit(f,b.y);b.vy*=.35
    c.signal('warp',foesConfig.cutX,b.y)
  }
  // Interpolate the centre at contact with the paddle face, even at maximum speed.
  const crossing=x=>oldY+(b.y-oldY)*clamp((x-oldX)/(b.x-oldX),0,1)
  if(inbound){
    const early=c.power(71)/1000
    const reach=early*Math.abs(b.vx)
    if(f.swing>0&&oldX>=LEFT-8&&b.x<=LEFT+tuning.reach+c.power(55)+reach&&Math.abs(f.y-b.y)<=f.ph/2+tuning.vertical){
      if(finishFlight(c,b))return false
      const accurate=f.t-f.pressed<=tuning.window+early&&b.x<=LEFT+tuning.perfectReach+.5*c.power(55)+reach
      if(c.lv(55)&&b.x>LEFT+(accurate?tuning.perfectReach:tuning.reach)+reach)tally(c.r,55)
      if(early&&(accurate&&f.t-f.pressed>tuning.window||b.x>LEFT+(accurate?tuning.perfectReach+.5*c.power(55):tuning.reach+c.power(55))))tally(c.r,71)
      c.hit(b,f.y,true,accurate)
    }else if(oldX>=LEFT&&b.x<=LEFT){
      const y=crossing(LEFT)
      if(Math.abs(f.y-y)<=f.ph/2+8){if(finishFlight(c,b))return false;c.hit(b,f.y,false,false)}
      else if(c.lv(11)&&Math.abs(480-f.y-y)<=f.ph*c.power(11)/200+8){if(finishFlight(c,b))return false;tally(c.r,11);c.hit(b,480-f.y,false,false)}
    }
  }else if(f.brain.swing&&oldX<=RIGHT&&b.x>=RIGHT-rivalSwing.reach&&
    Math.abs(f.ey-crossing(RIGHT-rivalSwing.reach))<=f.eh/2+rivalSwing.height){if(finishFlight(c,b))return false;c.returnBall(b,true)}
  else if(oldX<=RIGHT&&b.x>=RIGHT&&Math.abs(f.ey-crossing(RIGHT))<=f.eh/2+8){if(finishFlight(c,b))return false;c.returnBall(b)}
  if(b.x< -8||b.x>968){
    const ours=b.x>968
    if(goals)goals.push({b,ours,at:frame*clamp(((ours?968:-8)-oldX)/(b.x-oldX),0,1)})
    else c.point(b,ours)
    return false
  }
  return true
}
