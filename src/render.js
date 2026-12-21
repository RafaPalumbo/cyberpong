import {bossTitle,bossPower,bossShatter} from './cinema.js'
import {veilAlpha} from './rig.js'
import {rivalSwing} from './rival.js'
import {foesConfig,tuning} from './balance.js'
import {cutExit} from './physics.js'
import {chassis} from './foes.js'
import {ambience,drawOpponent} from './scenery.js'
import {trailColors,playerArt,fitCanvas,hitStyle} from './garage.js'
import {tints,clamp,moves} from './world.js'
import {chips} from './chips.js'
import {shader,courtLight} from '../assets/shaders/field.js'
const cyan='#33fff0',pink='#ff4584',yellow='#ffdf65',ice='#fffaff'
export class Render {
  constructor(canvas,glow,opts){
    this.canvas=canvas;this.ctx=canvas.getContext('2d')
    this.opts=opts
    this.shader=null
    // WebKitGTK can present the entire RGB plane of a blended GL canvas.
    // On desktop draw the highlights directly behind the sprites instead.
    if(!globalThis.window?.webkit?.messageHandlers?.cyberPong){
      try{this.shader=shader(glow)}catch{this.shader=null}
    }
    const fallback=()=>{this.shader=null;glow.hidden=true}
    if(!this.shader)fallback()
    else glow.addEventListener?.('webglcontextlost',fallback)
    this.fallback=fallback
    this.images={}
    for(const name of ['paddles','spark']){
      const img=this.images[name]=new Image()
      img.src='assets/sprites/'+name+'.png'
    }
    this.opponents=chassis.map(([src])=>{const image=new Image();image.src=src;return image})
    this.reset()
  }
  resize(){this.scale=fitCanvas(this.canvas,960,480)}
  reset(){this.breakTime=0;this.skipTitle=false;this.impact=0;this.fx=[];this.ripples=[];this.texts=[];this.trails=new WeakMap();this.shake=0}
  event(type,x,y,label){
    if(type==='return')this.impact=.14
    if(type==='attack'&&label===moves.cloak[0])return
    if(type==='synergy'){x=220;y=140;label='SINERGIA'}
    if(x==null||type==='swing')return
    const big=['crit','drive','goal','damage','win','loss','phase','synergy','perfect'].includes(type)
    const color=['damage','loss','attack','return'].includes(type)?pink:['crit','perfect','phase'].includes(type)?yellow:cyan
    if(label)this.texts.push({x:clamp(x,130,830),y:clamp(y,88,450),label,color,t:0})
    if(big)this.shake=type==='drive'?10:5
    if(this.opts.strike===3&&['hit','crit','perfect'].includes(type))return
    if(type!=='bounce')this.ripples.push({x,y,t:0,color,big,hit:['hit','crit','perfect'].includes(type)})
    for(let i=0;i<(big?32:6)&&this.fx.length<230;i++){
      const a=Math.random()*6.283,s=60+Math.random()*(big?480:180)
      this.fx.push({x,y,vx:s*Math.cos(a),vy:s*Math.sin(a),t:Math.random()*.28+.15,color:i%3?color:ice})
    }
  }
  draw(c,dt){
    const ctx=this.ctx,{r,f}=c, tint=tints[r.node.arena], trail=trailColors[this.opts.trail]
    this.impact=Math.max(0,this.impact-dt)
    const scale=this.scale||1
    ctx.setTransform(scale,0,0,this.canvas.height/480,0,0)
    const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),w,h)}
    const ring=(x,y,r,color,w=2)=>{
      ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
    }
    const text=(s,x,y,col=ice,size=18)=>{
      const pixels=Math.max(12,Math.round(size*scale))
      ctx.save()
      ctx.scale(1/scale,1/scale);x=Math.round(x*scale);y=Math.round(y*scale)
      ctx.font='700 '+pixels+'px CPMono, monospace';ctx.textAlign='center'
      ctx.lineWidth=4*scale;ctx.lineJoin='round';ctx.strokeStyle='#080926';ctx.strokeText(s,x,y);ctx.fillStyle=col;ctx.fillText(s,x,y);ctx.restore()
    }
    const sprite=(name,...args)=>{if(this.images[name].naturalWidth)ctx.drawImage(this.images[name],...args)}
    const has=id=>f.rules.includes(id)
    ctx.clearRect(0,0,960,480);ctx.save();ctx.imageSmoothingEnabled=false
    const still=this.opts.still||!!globalThis.window?.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
    if(!still&&this.opts.shake&&this.shake>0)ctx.translate(Math.round((Math.random()-.5)*this.shake),Math.round((Math.random()-.5)*this.shake))
    this.shake=Math.max(0,this.shake-35*dt)
    ambience(ctx,r.node.arena,f,this.opts.crt)
    if(this.opts.crt&&!this.shader)courtLight(ctx,f,tint)
    const bottom=480-f.edge, top=f.edge
    for(let y=top+5;y<bottom;y+=20)rect(479,y,2,10,'#dedafc66')
    for(let x=0;x<960;x+=40){
      const h=x%160?4:10
      rect(x,top,2,h,tint+'b0');rect(x,bottom-h,2,h,tint+'b0')
    }
    rect(0,0,960,top,'#060720');rect(0,bottom,960,f.edge,'#060720')
    rect(0,top,960,2,tint);rect(0,bottom-2,960,2,tint)
    if(has(1))for(const y of [126,354]){
      rect(469,y-48,22,96,'#a939ffaa')
      for(let i=0;i<5;i++)rect(467,y-48+(i*20+f.t*62)%96,26,2,ice)
    }
    if(has(4)||has(7)){
      const w=has(4)?90:32
      rect(480-w,top,w*2,bottom-top,(has(4)?yellow:cyan)+'23')
      for(let x of [480-w,480+w])rect(x,top,2,bottom-top,(has(4)?yellow:cyan)+'aa')
    }
    if(has(5)||f.shift){
      ctx.save();ctx.translate(480,f.diamond);ctx.scale(.55,1);ctx.rotate(Math.PI/4)
      rect(-31,-31,62,62,tint);rect(-27,-27,54,54,'#121230');rect(-7,-7,14,14,ice);ctx.restore()
    }
    if(f.gravity||has(3)||f.well){
      const d=f.gravity?-1:Math.sign(Math.sin(f.t*1.5))
      for(let i=0;i<14;i++)rect(130+i*53,240+Math.sin(f.t*2+i)*134,2,f.well?(i%2?15:-15):16*d,tint)
    }
    if(has(6)||f.jam)for(let i=0;i<48;i++)rect(388+Math.sin(i*40+f.t*12)*29,10*i,158,8,'#101034ae')
    if(f.red)rect(0,0,960,480,'rgba(255,30,100,'+f.red*.65+')')

    if(c.lv(11)){
      ctx.globalAlpha=.56
      const h=f.ph*c.power(11)/100
      playerArt(ctx,this.images.paddles,r.pad,this.opts,f.t,17,480-f.y-h/2,30,h);ctx.globalAlpha=1
    }
    if(f.shields||f.barrier){
      rect(5,top,3,bottom-top,cyan);rect(9,top,8,bottom-top,cyan+'44')
      for(let i=0;i<f.shields;i++)rect(12,top+16+i*13,5,8,ice)
    }
    if(f.guard)rect(952,top,4,bottom-top,yellow)
    if(f.swing){
      ctx.strokeStyle=cyan;ctx.lineWidth=5;ctx.beginPath()
      ctx.ellipse(48,f.y,tuning.reach+c.power(55),f.ph*.5+tuning.vertical,0,-1.45,1.45);ctx.stroke()
    }
    playerArt(ctx,this.images.paddles,r.pad,this.opts,f.t,15+(f.swing?8:0),f.y-f.ph/2,32,f.ph,f.armed)
    if(f.cd)rect(22,f.y+f.ph/2+4,28*f.cd/tuning.cd,3,yellow)
    const rival=this.opponents[r.node.foe]
    const alpha=veilAlpha(f,r.node.foe),broken=f.boss&&f.end==='win'
    const introduction=f.boss&&!still&&!this.opts.skipIntro&&!this.skipTitle&&f.t<1.19&&!f.balls.length&&!f.end&&rival?.naturalWidth
    if(broken){
      this.breakTime+=dt
      if(!still)bossShatter(ctx,rival,f,r.node.foe-15,this.breakTime)
    }else if(alpha>0&&(!introduction||f.t>1.02)){
      if(f.boss&&alpha===1)bossPower(ctx,f,r.node.foe-15,still)
      const visibility=introduction?clamp((f.t-1.02)/.17,0,1):alpha
      if(rival?.naturalWidth)drawOpponent(ctx,rival,r.node.foe,f,this.impact,visibility,still)
      else {ctx.globalAlpha=alpha;rect(913,f.ey-f.eh/2,5,f.eh,pink);ctx.globalAlpha=1}
    }
    if(f.brain.swing&&!broken&&alpha===1){
      ctx.strokeStyle=pink;ctx.lineWidth=4;ctx.beginPath()
      ctx.ellipse(912,f.ey,rivalSwing.reach+7,f.eh/2+rivalSwing.height,0,1.72,4.56)
      ctx.stroke()
    }
    if(f.warn)text('!  '+moves[f.warn][0].toUpperCase()+'  '+f.cool.toFixed(1),750,top+33,yellow,17)
    if(f.warn==='cut'||f.loaded==='cut'||f.balls.some(b=>b.cut)){
      const x=foesConfig.cutX
      for(let y=top;y<bottom-9;y+=15)rect(x,y,2,8,yellow)
      for(const b of f.balls)if(b.cut){
        const dt=(x-b.x)/b.vx
        const span=464-2*top
        const a=b.y+b.vy*dt-top-8
        const exit=cutExit(f,top+8+span-Math.abs(((a%(2*span)+2*span)%(2*span))-span))
        ring(x,exit,13,yellow,3);rect(x-39,exit-1,29,2,yellow)
        rect(50,exit-1,18,2,yellow)
      }
    }
    if(f.brain.volley>=6)text('FADIGA',834,bottom-18,ice,12)
    if(f.lock)text('BLOQUEIO  '+chips[f.muted].name,216,top+32,pink,16)
    if(!introduction&&!f.balls.length&&!f.end)text(f.serve>1?'PREPARE-SE':'SAQUE',480,232,ice,27)
    for(const b of f.balls){
      let path=this.trails.get(b)
      if(!path){path=[];this.trails.set(b,path)}
      if(path.length&&Math.abs(path[path.length-1].y-b.y)>88)path.length=0
      path.push({x:b.x,y:b.y})
      if(path.length>(f.balls.length>10?6:b.od?23:13))path.shift()
      const color=b.od?'#ffab33':b.crit?yellow:b.fire?'#ff8035':b.vx>0?(trail||cyan):pink
      if((has(6)||f.jam)&&Math.abs(b.x-480)<82)ctx.globalAlpha=.44
      ctx.lineCap='round';ctx.strokeStyle=color
      if(trail)for(let i=1;i<path.length;i++){
        const p=path[i-1],q=path[i]
        ctx.lineWidth=1+10*i/path.length;ctx.globalAlpha*=.82
        ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.stroke()
        ctx.globalAlpha=Math.min(1,ctx.globalAlpha/.82)
      }
      ctx.shadowBlur=f.balls.length>12?0:16;ctx.shadowColor=color
      ctx.fillStyle=b.clone?'#111434':ice;ctx.beginPath();ctx.arc(b.x,b.y,8,0,Math.PI*2);ctx.fill()
      if(b.clone){
        ring(b.x,b.y,5,ice,1.5)
        if(b.expiry-f.t<.7)ctx.globalAlpha*=.6
      }
      ring(b.x,b.y,9,color,b.od?4:2);ctx.shadowBlur=0;ctx.globalAlpha=1
    }
    for(const p of this.fx){
      p.t-=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=210*dt
      if(p.t>0)rect(p.x,p.y,Math.ceil(p.t*13),3,p.color)
    }
    this.fx=this.fx.filter(p=>p.t>0)
    for(const p of this.ripples){
      p.t+=dt
      if(p.t>.32)continue
      ctx.globalAlpha=1-p.t/.32
      ring(p.x,p.y,9+p.t*(p.big?350:135),p.color,p.big?4:2)
      if(p.hit)hitStyle(ctx,this.opts,p.x,p.y,p.t)
      const size=p.big?140:60
      sprite('spark',Math.min(7,Math.floor(p.t*25))*32,0,32,32,p.x-size/2,p.y-size/2,size,size)
    }
    this.ripples=this.ripples.filter(p=>p.t<.32)
    for(const p of this.texts){
      p.t+=dt;ctx.globalAlpha=clamp((.72-p.t)*3,0,1)
      text(p.label,p.x,p.y-p.t*66-19,p.color,23)
    }
    this.texts=this.texts.filter(p=>p.t<.72)
    ctx.globalAlpha=1
    if(introduction)bossTitle(ctx,c,rival)
    ctx.restore()
    if(this.opts.crt&&this.shader){
      try{this.shader(f)}catch{this.fallback()}
    }
  }
}
