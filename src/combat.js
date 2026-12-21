import {tally,logbook,payImpact,impactBand,cashFlow} from './ledger.js'
import {equipment,hasPart,rivalContact,rivalFan,rigPulse} from './rig.js'
import {echoes,newVolley,relay,echoHit} from './volley.js'
import {tuning,foesConfig,economy} from './balance.js'
import {enemies,hash,next,clamp,pads} from './world.js'
import {dispatch,chips,power} from './chips.js'
import {pattern,cpu,returned} from './ai.js'
import {integrate,boundaries,MAX_BALLS,LEFT,RIGHT} from './physics.js'
import {repair} from './economy.js'
const copySource=Object.fromEntries([60,61,66,69,70].map(id=>[chips[id].name,id]))
const timers=['swing','cd','dash','cloak','frost','freeze','wall','gravity','slow','time','well','wide','jam','shift','barrier','lock','immune','flash','red','odFlash']
export function ball(x,y,vx,vy){
  return {x,y,vx,vy,spin:0,damage:tuning.power,bounces:0,charges:0,loss:12,copies:0,crit:false,od:false,fire:false,cut:false,warp:false,clone:false,pierce:false}
}
export class Battle {
  constructor(r,signal=()=>{}){
    this.r=r;this.book=logbook(r);this.signal=signal;this.activations={};this.ids=Object.keys(r.chips).map(Number).sort((a,b)=>a-b)
    this.pad=pads[r.pad]
    if(!r.fight){
      const node=r.node, e=enemies[node.foe], boss=node.kind==='boss', strong=boss||node.kind==='elite'
      const hp=Math.round((e.hp+(strong&&!boss?foesConfig.elite:0))*(foesConfig.life[r.diff]+foesConfig.sector*(r.sector-1)))
      r.fight={...Object.fromEntries(timers.map(k=>[k,0])),rng:hash(node.id+'combat'),hp,max:hp,boss,strong,rig:equipment(r),skills:pattern(r),rules:node.rules,
        y:240,dy:0,ey:240,aim:240,ph:this.pad[3],eh:e.h,edge:0,diamond:240,guard:0,shields:0,t:0,stop:0,cool:0,
        phase:1,cycle:0,warn:'',loaded:'',think:0,balls:[],pending:[],serve:1.35,armed:false,spectraUsed:false,
        combo:0,best:0,hits:0,goals:0,misses:0,perfect:0,earned:0,drives:0,keep:0,muted:-1}
      this.f=r.fight
      this.emit('start')
      if(this.lv(15))tally(r,15)
      if(this.lv(56)&&node.rules.includes(3))tally(r,56)
      if(r.pad===1)this.shield(1)
      if(r.bonus){this.shield(r.bonus);r.bonus=0}
    }
    this.f=r.fight
    const f=this.f
    // A 1.5.x fight already in progress keeps its originally previewed kit.
    f.rig??=[]
    f.wave??=newVolley()
    f.copyCounts??={}
    // Fight lifetime, never volley lifetime. Recover missing or stale flags
    // from the primary Perfect count or Spectra's own copies, not other chips.
    if(r.pad===3)f.spectraUsed=!!(f.spectraUsed||f.perfect>0||f.copyCounts.Spectra)
    else f.spectraUsed??=false
    for(const b of [...f.balls,...f.pending])if(b.clone){
      b.expiry??=f.t+echoes.lifespan
      b.contacts??=0
    }
    if(!f.brain){
      // A pending pre-1.3 timer has no target or warning context.
      f.warn='';f.cool=0
      f.brain={en:foesConfig.charge,wait:0,last:'',recover:0,guard:f.guard?tuning.guardTime:0,
        armed:f.loaded?1.5:0,attempts:0,volley:0}
      if(f.barrier){
        f.barrier=Math.min(f.barrier,this.power(17))
        f.until={faraday:f.t+tuning.faradayCD}
      }
      if(f.hits)f.skillPay=Math.min(f.earned,economy.skillBudget)
      f.shields=Math.min(tuning.shieldMax,f.shields)
    }
  }
  power(id){return power(id,this.lv(id))}
  once(key,interval){
    const f=this.f,until=f.until??={}
    if(until[key]>f.t)return false
    until[key]=f.t+interval
    return true
  }
  faraday(v){
    if(this.f.barrier||!this.once('faraday',tuning.faradayCD))return false
    this.f.barrier=v
  }
  loop(v){
    if(!this.once('loop',tuning.loopCD))return false
    this.gain(Math.round(v*this.cost/100))
  }
  burn(b,v){b.fire=true;this.hurt(v)}
  rescue(v){this.f.saved=true;this.heal(v-this.r.hp)}
  slow(v){this.f.slow=Math.max(this.f.slow,v)}
  regen(n){
    n=Math.min(n,tuning.regenMax-(this.f.regen||0),this.r.max-this.r.hp)
    if(n<=0)return false
    this.f.regen=(this.f.regen||0)+n;this.heal(n)
  }
  sacrifice(cost){if(this.r.hp<=cost)return false;this.r.hp-=cost;return true}
  queueCopies(b,n,source){
    if(b.clone||!n)return false
    b.copies+=n
    const origins=b.origins??=[]
    for(let i=0;i<n;i++)origins.push(source)
    return true
  }
  duplicate(b,v){
    const copies=Math.floor(v/100)+Number(this.roll(v%100/100))
    return this.queueCopies(b,copies,'Dual Core')
  }
  singularity(b,v){this.queueCopies(b,v,'Singularity');this.shield(1);this.signal('synergy')}
  quasar(v){if(this.once('quasar',tuning.quasarCD))this.shield(1);this.gain(v);this.signal('synergy')}
  oncePerShot(b,key){
    if(!b.shot)b.shot=this.f.drives||1
    const seen=this.f[key]??=[]
    if(seen.includes(b.shot))return false
    seen.push(b.shot)
    if(seen.length>36)seen.shift()
    return true
  }
  refund(b,v){if(!this.oncePerShot(b,'refunds'))return false;this.gain(v)}
  feedback(b,v){
    if(!this.oncePerShot(b,'feedbacks'))return false
    this.r.feedback=Math.min(tuning.feedbackMax,this.r.feedback+v)
  }
  lv(id){return this.f.lock&&this.f.muted===id?0:this.r.chips[id]||0}
  count(g){return this.ids.filter(id=>chips[id].group===g&&this.lv(id)).length}
  groups(){return new Set(this.ids.filter(id=>this.lv(id)).map(x=>chips[x].group)).size}
  random(){return next(this.f)}
  roll(p){return this.random()<p}
  emit(event,b){dispatch(this,event,b)}
  shield(n){if(this.f.shields>=tuning.shieldMax)return false;this.f.shields=Math.min(tuning.shieldMax,this.f.shields+n);this.signal('shield',50,this.f.y)}
  heal(n){repair(this.r,n)}
  freeze(t){if(!this.once("freeze",tuning.freezeGap))return false;this.f.freeze=Math.max(this.f.freeze,t)}
  gain(n){this.r.energy=clamp(this.r.energy+n,0,100)}
  hurt(n){
    const before=this.f.hp
    this.f.hp=Math.max(0,before-Math.round(n));this.f.flash=.2
    this.book.dealt+=before-this.f.hp
    return before-this.f.hp
  }
  pay(n,bonus=false){
    const f=this.f
    if(!f.done){
      const key=bonus?'chipPay':'skillPay'
      n=Math.min(n,(bonus?economy.chipBudget:economy.skillBudget)-(f[key]||0))
      if(n<=0)return false
      f[key]=(f[key]||0)+n
    }
    this.r.cash+=n;f.earned+=n;cashFlow(this.r,n)
  }
  get cost(){return this.r.pad===2?tuning.volt:100}
  press(){
    const f=this.f
    if(f.cd>0||f.end)return
    this.emit('press')
    if(this.lv(72))tally(this.r,72)
    f.pressed=f.t;f.cd=tuning.cd-this.power(72)/1000;f.swing=tuning.swing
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
      b.shot=f.drives;b.vx=tuning.rail;b.vy*=.22;b.spin=0;b.damage+=tuning.drive
      if(this.lv(40)&&this.r.feedback){
        const old=b.damage;b.damage+=this.r.feedback;impactBand(b,40,old)
      }
      b.od=true
      this.emit('launch',b);this.split(b)
    }
    this.signal('drive',LEFT,f.y);f.stop=.066
  }
  split(b){
    if(b.clone){b.copies=0;delete b.origins;return}
    const f=this.f, n=Math.min(b.copies,MAX_BALLS-f.balls.length-f.pending.length)
    const fan=b.vx<0?rivalFan(f,n):1
    const sources=(b.origins||[]).slice(0,n)
    b.copies=0;delete b.origins
    if(n>0){
      f.volleyLabel=[...new Set(sources)].join(' + ')
      f.labelUntil=f.t+1.55
    }
    if(n>0)this.signal('multi',b.x,b.y,'×'+(n+1))
    for(let i=0;i<n;i++){
      const delta=fan*(i%2?-1:1)*(150+Math.floor(i/2)*112)
      const source=sources[i]||'Multiball'
      f.copyCounts[source]=(f.copyCounts[source]||0)+1
      if(b.vx>0){
        this.book.copies++
        const id=copySource[source]
        if(id!=null)tally(this.r,id,'copies')
      }
      f.pending.push({...b,bands:null,source,clone:true,contacts:0,expiry:f.t+echoes.lifespan,vy:clamp(-b.vy*.68+delta,-900,900)})
    }
  }
  hit(b,y,swing,perfect){
    // A collision consumes the inbound leg. Only the opposite face reopens it.
    if(b.lastFace==='player')return
    b.lastFace='player'
    const {f,r}=this
    if(b.clone){relay(this,true);b.contacts++}
    else{
      f.hits++;f.combo++;f.best=Math.max(f.combo,f.best)
      if(f.combo%3===0)this.pay(economy.comboPay)
      this.gain(tuning.energy[perfect?2:swing?1:0])
    }
    const speed=Math.min(tuning.baseCap,Math.hypot(b.vx,b.vy)+36+(r.pad===0?27:0)+(swing?90:0)+(perfect?140:0))
    Object.assign(b,{x:Math.max(LEFT+1,b.x),aim:clamp((b.y-y)/(f.ph*.5),-1,1),speed,od:false,shot:0,straight:false,damage:tuning.power,bounces:0,charges:0,crit:false,spin:0,pierce:false,warp:false})
    b.bands=null
    this.emit('hit',b)
    if(swing)this.emit('swing',b)
    if(perfect){
      if(!b.clone){
        f.perfect++;this.pay(economy.perfectPay)
        if(r.pad===3&&f.perfect===1&&!f.spectraUsed){
          f.spectraUsed=true
          this.queueCopies(b,1,'Spectra')
        }
      }
      b.damage+=tuning.perfect
      if(r.pad===4)b.damage+=tuning.ronin
      this.emit('perfect',b)
    }
    const chance=tuning.critical+this.power(41)/100+(perfect?tuning.perfectCrit+this.power(48)/100:0)
    // Reuse the original single draw. Attribute only decisive bonus rolls.
    const base=tuning.critical+(perfect?tuning.perfectCrit:0)
    let decisive
    if(!b.crit){
      const roll=this.random()
      b.crit=roll<Math.min(1,chance)
      if(b.crit&&roll>=base){
        decisive=roll<base+this.power(41)/100?41:48
        tally(r,decisive)
      }
    }
    if(chance>1){
      const old=b.damage
      b.damage*=1+(chance-1)*tuning.overcrit
      impactBand(b,48,old)
      if(decisive!==48)tally(r,48)
    }
    if(b.crit){
      const old=b.damage;b.damage*=tuning.critScale
      if(decisive!=null)impactBand(b,decisive,old)
      this.emit('critical',b)
    }
    const angle=b.straight?0:clamp(.86*b.aim+f.dy*.00025,-1.08,1.08)
    b.vx=Math.max(365,Math.cos(angle)*Math.min(tuning.maxSpeed,b.speed));b.vy=Math.sin(angle)*Math.min(tuning.maxSpeed,b.speed)
    if(!b.clone)this.signal(b.crit?'crit':perfect?'perfect':'hit',b.x,b.y,perfect?(b.crit?'PERFECT CRIT!':'PERFECT!'):b.crit?'CRÍTICO!':'')
    if(!b.clone)f.stop=Math.max(f.stop,perfect||b.crit?.044:.012)
    if(!b.clone&&f.armed&&r.energy>=this.cost)this.fire([b])
    else this.split(b)
  }
  returnBall(b,swing=false){
    if(b.lastFace==='rival')return
    b.lastFace='rival'
    b.bands=null
    const {f,r}=this, mode=b.clone?'':f.loaded
    // A settled Ruptura pilot controls the face more precisely, but a
    // rushed save retains the full angular error and the same speed cap.
    const spread=r.diff===4&&f.brain.intent==='attack'&&!swing?.15:.22
    const dir=clamp((b.y-f.ey)/(f.eh/2)+(this.random()-.5)*spread,-1,1)
    if(b.clone){b.contacts++;relay(this,false)}
    else returned(this,b)
    const speed=clamp(tuning.returnSpeed[r.diff]+Math.min(f.hits,17)*19+Math.min(200,22*(r.sector-1))+(mode==='smash'?198:0)+95*!!this.lv(69),400,930)
    Object.assign(b,ball(swing?Math.min(RIGHT-1,b.x-1):RIGHT-1,b.y,-Math.max(335,speed*Math.cos(dir)),speed*Math.sin(dir)),{clone:b.clone})
    b.loss=tuning.foeLoss[r.diff]+Math.min(12,(r.sector-1)*2)+Number(f.strong)*2+(r.challenge===2?5:0)
    if(swing){b.vx=Math.max(-985,b.vx*1.08);f.brain.swing=0}
    if(mode==='surge'){
      b.od=true;b.vx=-Math.max(840,Math.min(1040,speed+160));b.vy*=.64;b.loss+=4
      this.signal('drive',RIGHT,b.y,'OVERDRIVE')
    }
    if(mode==='curve')b.spin=b.y<240?550:-550
    if(mode==='smash'||mode==='pierce')b.loss+=6
    if(mode==='pierce')b.pierce=true
    if(mode==='cut'){b.cut=true;b.vy*=.48}
    if(mode==='warp')b.warp=true
    if(!b.clone)rivalContact(this,b,swing,mode)
    if(mode==='split'||mode==='burst'){this.queueCopies(b,mode==='split'?1:2,mode==='split'?'Fragmentar':'Salva');this.split(b)}
    if(!b.clone){f.loaded='';this.signal('return',b.x,b.y)}
  }
  point(b,ours){
    const {f,r}=this
    if(ours){
      if(b.clone){
        b.damage=echoHit(this,b,true)
        if(!b.damage)return
      }
      if(f.guard){if(b.clone)f.wave.player.blocked=true;f.guard=0;this.signal('block',895,b.y);return}
      if(b.clone){
        if(this.lv(67)){this.activations[67]=f.t+.28;tally(r,67)}
      }else this.emit('score',b)
      b.damage=clamp(b.damage,1,tuning.damageMax)
      if(hasPart(f,'plate')&&b.damage>=12&&this.once('plate',7)){
        b.damage-=4;rigPulse(f,'plate')
      }
      payImpact(r,b,this.hurt(b.damage))
      if(b.crit)f.criticalAt=f.t
      if(!b.clone){f.goals++;this.emit('goal',b)}
      else f.echoGoals=(f.echoGoals||0)+1
      r.points+=Math.round(b.damage)*(1+Math.min(30,f.combo))*10
      this.signal('goal',895,b.y,'−'+Math.round(b.damage))
    }else{
      if(b.clone){
        this.emit('miss',b)
        b.loss=echoHit(this,b,false)
        if(!b.loss)return
      }
      if(f.immune||f.barrier||f.shields&&!b.pierce){
        if(!f.immune&&f.barrier)tally(r,17,'blocks')
        if(!f.immune&&!f.barrier){f.shields--;if(b.clone)f.wave.rival.blocked=true}
        this.signal('block',60,b.y);return
      }
      if(!b.clone)this.emit('miss',b)
      b.loss=Math.max(1,b.loss)
      this.book.taken+=Math.min(r.hp,b.loss)
      r.hp=Math.max(0,r.hp-b.loss)
      f.misses++;if(!b.clone)f.immune=tuning.immune;f.red=.3
      if(!b.clone){this.emit('damage',b);f.combo=f.keep;f.keep=0}
      if(!r.hp)this.emit('rescue',b)
      this.signal('damage',65,b.y,'−'+b.loss)
    }
    if(!b.clone)f.stop=.095
  }
  followPointer(input,dt){
    const f=this.f,edge=f.ph/2+f.edge
    const desired=clamp(input.y??f.y,edge,480-edge)
    // One target in court coordinates. Only optional smoothing and Frost
    // depend on time. The physical impulse transferred to the ball is bounded.
    let dy=(desired-f.y)*(input.smooth?1-Math.exp(-dt/.025):1)
    const speed=this.pad[4]*(f.frost?.68:1)
    if(f.frost)dy=clamp(dy,-speed*dt,speed*dt)
    const y=clamp(f.y+dy,edge,480-edge)
    if(Math.abs(y-f.y)>.001){
      f.dy=clamp((y-f.y)*120,-speed,speed);f.motionUntil=f.t+.025
    }else if(!(f.motionUntil>f.t))f.dy=0
    f.y=y
  }
  step(dt,input={}){
    const {f,r}=this
    if(f.end)return
    this.book.seconds+=dt
    if(f.stop>0){f.stop-=dt;return}
    f.t+=dt
    for(const key of timers)if(f[key])f[key]=Math.max(0,f[key]-dt)
    boundaries(f)
    f.ph=(this.pad[3]+this.power(15))*(this.lv(8)?.72:1)
    if(input.pointer)this.followPointer(input,dt)
    else{
      const limit=f.ph/2+f.edge
      const speed=this.pad[4]*(f.frost?.68:1)
      const goal=input.y??f.y+(input.axis||0)*speed*dt
      const y=clamp(f.y+clamp(goal-f.y,-speed*dt,speed*dt),limit,480-limit)
      f.dy=(y-f.y)/dt;f.y=y;f.motionUntil=0
    }
    cpu(this,dt)
    if(!f.balls.length&&(f.serve-=dt)<=0){
      f.wave=newVolley()
      const b=ball(505,240,-375-r.diff*20,(this.random()-.5)*322)
      b.loss=tuning.foeLoss[r.diff]+Math.min(10,2*(r.sector-1))+(r.challenge===2?5:0)
      f.balls.push(b);f.serve=.77;this.signal('serve',505,240)
    }
    for(let i=f.balls.length-1;i>=0&&f.hp>0&&r.hp>0;i--){
      const b=f.balls[i]
      if((b.clone&&(b.expiry<=f.t||b.contacts>=echoes.bounces))||!integrate(this,b,dt))f.balls.splice(i,1)
    }
    if(f.pending.length){f.balls.push(...f.pending);f.pending.length=0}
    if(f.hp<=0||r.hp<=0){
      f.end=f.hp<=0?'win':'loss'
      this.signal(f.end, f.hp<=0?895:60,f.hp<=0?f.ey:f.y)
    }
  }
}
