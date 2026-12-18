import {enemies,hash,next,clamp,pads} from './world.js'
import {dispatch,chips} from './chips.js'
import {pattern,cpu} from './ai.js'
import {integrate,boundaries,MAX_BALLS,LEFT,RIGHT} from './physics.js'
import {repair} from './economy.js'
const timers=['swing','cd','dash','cloak','frost','freeze','wall','gravity','slow','time','well','wide','jam','shift','barrier','lock','immune','flash','red','odFlash']
export function ball(x,y,vx,vy){
  return {x,y,vx,vy,spin:0,damage:20,loss:12,copies:0,crit:false,od:false,fire:false,warp:false,clone:false,pierce:false}
}
export class Battle {
  constructor(r,signal=()=>{}){
    this.r=r;this.signal=signal;this.activations={};this.ids=Object.keys(r.chips).map(Number).sort((a,b)=>a-b)
    this.pad=pads[r.pad]
    if(!r.fight){
      const node=r.node, e=enemies[node.foe], boss=node.kind==='boss', strong=boss||node.kind==='elite'
      const hp=Math.round((e.hp+(strong&&!boss?36:0))*(.85+r.diff*.13+.18*(r.sector-1)))
      r.fight={...Object.fromEntries(timers.map(k=>[k,0])),rng:hash(node.id+'combat'),hp,max:hp,boss,strong,skills:pattern(r),rules:node.rules,
        y:240,dy:0,ey:240,aim:240,ph:this.pad[3],eh:e.h,edge:0,diamond:240,guard:0,shields:0,t:0,stop:0,cool:4,
        phase:1,cycle:0,warn:'',loaded:'',think:0,balls:[],pending:[],serve:1.35,armed:false,
        combo:0,best:0,hits:0,goals:0,misses:0,perfect:0,earned:0,drives:0,keep:0,muted:-1}
      this.f=r.fight
      this.emit('start')
      if(r.pad===1)this.shield(1)
      if(r.bonus){this.shield(r.bonus);r.bonus=0}
    }
    this.f=r.fight
  }
  lv(id){return this.f.lock&&this.f.muted===id?0:this.r.chips[id]||0}
  count(g){return this.ids.filter(id=>chips[id].group===g&&this.lv(id)).length}
  groups(){return new Set(this.ids.filter(id=>this.lv(id)).map(x=>chips[x].group)).size}
  random(){return next(this.f)}
  roll(p){return this.random()<p}
  emit(event,b){dispatch(this,event,b)}
  shield(n){this.f.shields=Math.min(9,this.f.shields+n);this.signal('shield',50,this.f.y)}
  heal(n){repair(this.r,n)}
  freeze(t){this.f.freeze=Math.max(this.f.freeze,t)}
  gain(n){this.r.energy=clamp(this.r.energy+n,0,100)}
  hurt(n){this.f.hp=Math.max(0,this.f.hp-Math.round(n));this.f.flash=.2}
  pay(n){this.r.cash+=n;this.f.earned+=n}
  get cost(){return this.r.pad===2?80:100}
  press(){
    const f=this.f
    if(f.cd>0||f.end)return
    this.emit('press')
    f.pressed=f.t;f.cd=.418-.065*this.lv(72);f.swing=.172
    this.signal('swing',LEFT,f.y)
  }
  consume(type){
    const r=this.r
    if(!r[type]||(type==='med'?r.hp===r.max:r.energy>=100))return
    r[type]--
    if(type==='med')this.heal(35)
    else this.gain(60)
    this.signal('power',LEFT,this.f.y)
  }
  drive(){
    const {r,f}=this
    if(f.end||r.energy<this.cost)return
    const targets=f.balls.filter(b=>b.vx>0&&!b.od)
    if(!targets.length){f.armed=!f.armed;this.signal('power',LEFT,f.y);return}
    this.fire(targets)
  }
  fire(targets){
    const f=this.f
    this.gain(-this.cost);f.armed=false;f.odFlash=.55;f.drives++
    this.emit('drive')
    for(const b of targets){
      b.vx=1490;b.vy*=.22;b.spin=0;b.damage+=26+(this.lv(40)?this.r.feedback:0);b.od=true
      this.emit('launch',b);this.split(b)
    }
    this.signal('drive',LEFT,f.y);f.stop=.066
  }
  split(b){
    const f=this.f, n=Math.min(b.copies,MAX_BALLS-f.balls.length-f.pending.length)
    b.copies=0
    if(n>0)this.signal('multi',b.x,b.y,'×'+(n+1))
    for(let i=0;i<n;i++){
      const delta=(i%2?-1:1)*(150+Math.floor(i/2)*112)
      f.pending.push({...b,clone:true,vy:clamp(-b.vy*.68+delta,-900,900)})
    }
  }
  hit(b,y,swing,perfect){
    const {f,r}=this
    f.hits++;f.combo++;f.best=Math.max(f.combo,f.best)
    if(f.combo%3===0)this.pay(2)
    this.gain(perfect?32:swing?19:13)
    const speed=Math.min(880,Math.hypot(b.vx,b.vy)+36+(r.pad===0?27:0)+(swing?90:0)+(perfect?140:0))
    Object.assign(b,{x:Math.max(LEFT+1,b.x),aim:clamp((b.y-y)/(f.ph*.5),-1,1),speed,damage:20,crit:false,spin:0,pierce:false,warp:false})
    this.emit('hit',b)
    if(swing)this.emit('swing',b)
    if(perfect){
      f.perfect++;this.pay(2);b.damage+=7
      if(r.pad===3&&f.perfect===1)b.copies++
      if(r.pad===4)b.damage+=16
      this.emit('perfect',b)
    }
    b.crit=b.crit||this.roll(.065+.12*this.lv(41)+(perfect?.2+.35*this.lv(48):0))
    if(b.crit){b.damage*=1.65;this.emit('critical',b)}
    const angle=clamp(.86*b.aim+f.dy*.00025,-1.08,1.08)
    b.vx=Math.max(365,Math.cos(angle)*Math.min(1340,b.speed));b.vy=Math.sin(angle)*Math.min(1340,b.speed)
    this.signal(b.crit?'crit':perfect?'perfect':'hit',b.x,b.y,perfect?(b.crit?'PERFECT CRIT!':'PERFECT!'):b.crit?'CRÍTICO!':'')
    f.stop=Math.max(f.stop,perfect||b.crit?.044:.012)
    if(f.armed&&r.energy>=this.cost)this.fire([b])
    else this.split(b)
  }
  returnBall(b){
    const {f,r}=this, mode=f.loaded
    const dir=clamp((b.y-f.ey)/(f.eh/2)+(this.random()-.5)*.65,-1,1)
    const speed=clamp(405+f.hits*19+r.diff*31+Math.min(200,22*(r.sector-1))+(mode==='smash'?198:0)+85*!!this.lv(69),400,930)
    Object.assign(b,ball(RIGHT-1,b.y,-Math.max(335,speed*Math.cos(dir)),speed*Math.sin(dir)),{clone:b.clone})
    b.loss=8+3*r.diff+Math.min(12,(r.sector-1)*2)+Number(f.strong)*2+(r.challenge===2?5:0)
    if(mode==='curve')b.spin=b.y<240?550:-550
    if(mode==='smash'||mode==='pierce')b.loss+=6
    if(mode==='pierce')b.pierce=true
    if(mode==='warp')b.warp=true
    if(mode==='split'||mode==='burst'){b.copies=mode==='split'?1:2;this.split(b)}
    f.loaded='';this.signal('return',b.x,b.y)
  }
  point(b,ours){
    const {f,r}=this
    if(ours){
      if(f.guard){f.guard=0;this.signal('block',895,b.y);return}
      this.emit('score',b)
      this.hurt(b.damage);f.goals++;this.emit('goal',b)
      r.points+=Math.round(b.damage)*(1+Math.min(30,f.combo))*10
      this.signal('goal',895,b.y,'−'+Math.round(b.damage))
    }else{
      if(f.immune||f.barrier||f.shields&&!b.pierce){
        if(!f.immune&&!f.barrier)f.shields--
        this.signal('block',60,b.y);return
      }
      this.emit('miss',b)
      b.loss=Math.max(1,b.loss);r.hp=Math.max(0,r.hp-b.loss)
      f.misses++;f.immune=.65;f.red=.3
      this.emit('damage',b);f.combo=f.keep;f.keep=0
      if(!r.hp)this.emit('rescue',b)
      this.signal('damage',65,b.y,'−'+b.loss)
    }
    f.stop=.095
  }
  step(dt,input={}){
    const {f,r}=this
    if(f.end)return
    if(f.stop>0){f.stop-=dt;return}
    f.t+=dt
    for(const key of timers)if(f[key])f[key]=Math.max(0,f[key]-dt)
    boundaries(f)
    f.ph=(this.pad[3]+16*this.lv(15))*(this.lv(8)?.72:1)
    const limit=f.ph/2+f.edge
    const speed=this.pad[4]*(f.frost?.68:1)
    const goal=input.y??f.y+(input.axis||0)*speed*dt
    const y=clamp(f.y+clamp(goal-f.y,-speed*dt,speed*dt),limit,480-limit)
    f.dy=(y-f.y)/dt;f.y=y
    cpu(this,dt)
    if(!f.balls.length&&(f.serve-=dt)<=0){
      const b=ball(505,240,-375-r.diff*20,(this.random()-.5)*322)
      b.loss=8+3*r.diff+Math.min(10,2*(r.sector-1))+(r.challenge===2?5:0)
      f.balls.push(b);f.serve=.77;this.signal('serve',505,240)
    }
    for(let i=f.balls.length-1;i>=0&&f.hp>0&&r.hp>0;i--){
      if(!integrate(this,f.balls[i],dt))f.balls.splice(i,1)
    }
    if(f.pending.length){f.balls.push(...f.pending);f.pending.length=0}
    if(f.hp<=0||r.hp<=0){
      f.end=f.hp<=0?'win':'loss'
      this.signal(f.end, f.hp<=0?895:60,f.hp<=0?f.ey:f.y)
    }
  }
}
