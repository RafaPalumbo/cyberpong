import {veilAlpha} from './rig.js'
import {chassis} from './foes.js'
import {tints} from './world.js'
// Native-size vector foreground. The 2:1 illustration stays on its own compositor layer.
export function ambience(ctx,index,f,animated){
  const t=animated?f.t:0, tone=tints[index],px=animated?(f.y-240)*.015:0
  ctx.save()
  const wash=ctx.createLinearGradient(0,0,0,480)
  wash.addColorStop(0,'#04082085');wash.addColorStop(.45,'#050722a9');wash.addColorStop(1,'#06051f80')
  ctx.fillStyle=wash;ctx.fillRect(0,0,960,480)
  ctx.fillStyle=tone
  for(let i=0;i<42;i++){
    const x=(i*278.47+t*(index===2?13:3))%960
    const q=((i*37.21+(index===0?78:index===5?-38:-11)*t)%480+480)%480
    ctx.globalAlpha=.19+.15*Math.sin(i+t*2.1)
    if(index===1||index===3)ctx.fillRect(x,q,index===3?7:2,index===1?5:1.25)
    else if(index===0)ctx.fillRect(x,q,.65,6)
    else ctx.fillRect(x,q,1.5,1.5)
  }
  ctx.globalAlpha=.64
  for(let side=0;side<2;side++){
    ctx.save()
    if(side){ctx.translate(960,480);ctx.rotate(Math.PI)}
    ctx.translate(px*(side?-1:1),0)
    ctx.fillStyle='#070b1e'
    const length=156+index*17
    ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(length,0);ctx.lineTo(length-11,10)
    ctx.lineTo(82,10);ctx.lineTo(75,17);ctx.lineTo(-6,17);ctx.closePath();ctx.fill()
    ctx.fillStyle=tone;ctx.fillRect(9,11,56,1)
    for(let j=0;j<6;j++)ctx.fillRect(90+j*8,4,4,2)
    ctx.restore()
  }
  ctx.restore()
}
export function drawOpponent(ctx,tex,index,f,impact,alpha=veilAlpha(f,index),still=false){
  if(alpha<=0)return
  const h=f.eh,w=32,x=913,y=f.ey-h/2
  const tint=f.freeze?'#81ffff':chassis[index][1]
  ctx.save();ctx.imageSmoothingEnabled=false
  const frame=Math.floor(f.t*7)%4
  if(index===3&&!still){
    ctx.globalAlpha=alpha*.18
    ctx.drawImage(tex,frame*16,0,16,48,x+6*Math.sin(f.t*14),y,w,h)
  }
  ctx.globalAlpha=alpha
  ctx.shadowColor=f.flash?'#fff':tint
  ctx.shadowBlur=f.warn||f.loaded?16:7
  ctx.drawImage(tex,frame*16,0,16,48,x,y,w,h);ctx.shadowBlur=0
  // No moving decorations may extend the collision edge.
  ctx.fillStyle=tint;ctx.fillRect(x,y,1.7,h)
  if(f.warn||f.loaded||impact>0||f.flash>0||f.freeze){
    ctx.globalAlpha=alpha*(f.flash?.8:impact>0?.68:.52+.36*Math.cos(f.t*18))
    ctx.fillStyle=impact>0||f.flash?'#fff':f.warn?'#ffcf5c':tint
    ctx.fillRect(x,y,3,h)
    for(let k=0;k<6;k++){
      const q=(k/6+f.t*1.2)%1
      ctx.fillRect(x+4+q*w*.62,y+q*(h-3),5,1.5)
    }
  }
  if(f.boss){
    ctx.globalAlpha=alpha
    // Phase armour stays inside the sprite, leaving the collision edge fixed.
    const faces=[3,5,2,4,6,7][index-15]
    if(f.phase>1){
      for(let j=0;j<faces;j++){
        const band=(j+.5)*h/faces
        const extension=(f.phase-1)*(3+(j%2)*3)
        ctx.fillStyle=tint;ctx.fillRect(x+w-extension,y+band-3,extension,6)
        ctx.fillStyle='#ffffff';ctx.fillRect(x+w-extension,y+band-3,2,6)
        if(f.phase===3)ctx.fillRect(x+4,y+band,7,1.6)
      }
    }
    for(let i=0;i<f.phase;i++){
      ctx.fillStyle=tint;ctx.fillRect(x+w-5,y+h/2+(i-(f.phase-1)/2)*10-3,5,6)
      ctx.fillStyle='#fff';ctx.fillRect(x+w-4,y+h/2+(i-(f.phase-1)/2)*10-2,2,4)
    }
    if(f.phase>1){
      ctx.lineWidth=1.45;ctx.strokeStyle=tint
      for(let i=0;i<f.phase;i++){
        const a=(still?0:f.t)*f.phase+i*Math.PI*2/f.phase
        ctx.beginPath();ctx.arc(x+w*.46,f.ey,w*.43,a,a+1.28);ctx.stroke()
      }
    }
  }
  ctx.restore()
}
