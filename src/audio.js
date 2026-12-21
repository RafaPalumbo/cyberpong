import {signatures} from './cinema.js'
import {score,fx,chords} from '../assets/audio/score.js'
const playlist=[1,3,4,5,6]
export class Sound {
  constructor(opts){
    this.opts=opts;this.cool={};this.song=0;this.step=0;this.screen='home'
    this.tracks=new WeakMap();this.last=-1;this.current=null;this.outgoing=null
  }
  init(){
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)return
    const a=this.ctx=new AC()
    const comp=a.createDynamicsCompressor()
    comp.connect(a.destination)
    this.music=a.createGain();this.sfx=a.createGain()
    this.music.connect(comp);this.sfx.connect(comp)
    this.noise=a.createBuffer(1,Math.floor(a.sampleRate*.4),a.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    this.sync();this.switchTo(this.choose())
    this.timer=setInterval(()=>this.tick(),36)
  }
  cue(screen,battle=null){
    this.battle=battle;this.screen=screen
    if(this.ctx)this.switchTo(this.choose())
  }
  choose(){
    const battle=this.battle
    if(!battle)return this.screen==='shop'?7:0
    if(battle.f.boss){this.last=2;return 2}
    if(!this.tracks.has(battle)){
      const r=battle.r
      const preferred=[1,4,5,6,4,3][r.node.arena]
      const start=playlist.indexOf(preferred)
      let i=(start+r.sector-1+Math.floor(r.stats.wins/3))%5
      if(playlist[i]===this.last)i=(i+1)%5
      this.last=playlist[i];this.tracks.set(battle,this.last)
    }
    return this.tracks.get(battle)
  }
  // Each arrangement owns its delay loop and bus. Retire both dry and wet signals.
  cut(channel){
    if(!channel)return
    for(const node of channel.nodes)node.disconnect?.()
    channel.voices.clear()
  }
  switchTo(index){
    if(this.current?.index===index)return
    const a=this.ctx,t=a.currentTime,fade=.36
    this.cut(this.outgoing)
    this.outgoing=this.current
    if(this.outgoing){
      const old=this.outgoing
      old.until=t+fade
      old.mix.gain.cancelScheduledValues?.(t)
      old.mix.gain.setValueAtTime(Math.min(1,Math.max(0,(t-old.born)/fade)),t)
      old.mix.gain.linearRampToValueAtTime(0,t+fade)
      for(const source of old.voices)source.stop(t+fade)
    }
    const bus=a.createGain(),mix=a.createGain(),delay=a.createDelay(),wet=a.createGain()
    delay.delayTime.value=45/score[index].bpm;wet.gain.value=score[index].room
    bus.connect(mix);bus.connect(delay);delay.connect(wet);wet.connect(mix);wet.connect(delay)
    mix.connect(this.music)
    mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(1,t+fade)
    this.current={bus,mix,index,born:t,voices:new Set(),nodes:[bus,delay,wet,mix]}
    this.song=index;this.when=t+.008;this.step=0
  }
  sync(){
    if(!this.ctx)return
    const p=this.opts,mute=p.muted||document.hidden
    this.sfx.gain.setTargetAtTime(mute?0:p.effects/100,this.ctx.currentTime,.015)
    this.music.gain.setTargetAtTime(mute?0:p.music/100,this.ctx.currentTime,.015)
  }
  note(bus,type,hz,end,duration,volume,time,cut=2300){
    const a=this.ctx, noise=type==='noise',osc=noise?a.createBufferSource():a.createOscillator()
    if(noise)osc.buffer=this.noise
    else{
      osc.type=type;osc.frequency.setValueAtTime(hz,time)
      osc.frequency.exponentialRampToValueAtTime(end,time+duration)
    }
    const filter=a.createBiquadFilter(),gain=a.createGain()
    filter.type=noise?'highpass':'lowpass';filter.frequency.value=cut
    osc.connect(filter);filter.connect(gain);gain.connect(bus)
    gain.gain.setValueAtTime(.0001,time)
    gain.gain.exponentialRampToValueAtTime(volume,time+Math.min(.012,duration/5))
    gain.gain.exponentialRampToValueAtTime(.0001,time+duration)
    if(bus===this.current?.bus){
      const voices=this.current.voices
      voices.add(osc);osc.onended=()=>voices.delete(osc)
    }
    osc.start(time);osc.stop(time+duration+.02)
  }
  signature(id,event,phase=1){
    if(!this.ctx||this.opts.muted||!signatures[id])return
    const [,root,shape,wave]=signatures[id],t=this.ctx.currentTime,fall=event==='win'
    const steps=event==='attack'?shape.slice(1,3):fall?[...shape].reverse():shape
    const beat=event==='entry'?[.12,.065,.15,.19,.095,.08][id]:.059
    for(const [i,step] of steps.entries()){
      const pitch=root*2**((step+(phase-1)*3)/12)
      this.note(this.sfx,wave,pitch,fall?pitch*.42:pitch*1.012,event==='attack'?.11:.24,
        event==='attack'?.044:wave==='sine'?.2:.095,t+beat*i)
    }
    if(event!=='attack')this.note(this.sfx,'sine',root*1.5,root*.55,.4,.26,t)
  }
  play(key,combo=0){
    if(!this.ctx||this.opts.muted)return
    const t=this.ctx.currentTime
    if(t<(this.cool[key]||0))return
    this.cool[key]=t+.05
    // A glass chime in three notes. The drive impact keeps its own voice.
    if(key==='conceal'||key==='vanish'){
      const pre=key==='conceal'
      this.note(this.sfx,'sine',pre?480:760,pre?1040:240,.19,.19,t)
      this.note(this.sfx,'noise',1,1,.16,.09,t,2800)
      return
    }
    if(key==='charged'){
      for(const [offset,hz,duration,level] of [[0,554.37,.125,.115],[.065,830.61,.16,.105],[.142,1318.51,.34,.13]]){
        this.note(this.sfx,'sine',hz*.98,hz,duration,level,t+offset,4200)
        this.note(this.sfx,'triangle',hz*2,hz*2,duration*.6,level*.22,t+offset,3900)
      }
      return
    }
    const v=fx[key]
    if(v){
      const [type,a,b,d]=v, k=key==='hit'?2**(Math.min(combo,15)/15):1
      this.note(this.sfx,type,a*k,b*k,d,type==='square'||type==='sawtooth'?.12:.28,t)
    }
    if(chords[key])chords[key].forEach((x,i)=>{
      const hz=330*2**(x/12)
      this.note(this.sfx,'triangle',hz,hz,.44,.19,t+i*(key==='loss'?.15:.065))
    })
    if(['goal','damage','crit','drive','win','loss'].includes(key)){
      this.note(this.sfx,'noise',1,1,.31,.19,t,820)
      this.note(this.sfx,'sine',161,42,.29,.48,t)
    }
  }

  tick(){
    if(!this.ctx)return
    const now=this.ctx.currentTime
    if(this.outgoing&&now>=this.outgoing.until){this.cut(this.outgoing);this.outgoing=null}
    if(document.hidden||this.opts.muted||!this.opts.music)return
    this.switchTo(this.choose())
    const f=this.battle?.f,track=this.song, bus=this.current.bus
    const song=score[track],heat=f?Math.min(1,f.combo*.15+f.odFlash+.08*f.balls.length):0
    this.when=Math.max(this.when,now)
    while(this.when<now+.125){
      const i=this.step++,n=i%16,t=this.when,bar=Math.floor(i/16),root=song.roots[bar%song.roots.length]
      const synth=(type,x,len,gain,filter,detune=0)=>{
        const h=55*2**((x+root+detune)/12)
        this.note(bus,type,h,h,len,gain,t,filter)
      }
      if(n===0&&track!==3){
        for(const x of [12,19,root===8||root===3?28:27,38])synth('triangle',x,2.8,.084,1300)
      }
      if(song.bass[n]!=='-'){
        const x=[0,12,7,3][Number(song.bass[n])]
        synth(song.voice,x,.26,.165,song.tone+heat*620)
        if(track===6||track===3)synth('triangle',x,.36,.16,340,-.12)
      }
      if(song.kick[n]==='x'||heat>.72&&n===14)this.note(bus,'sine',151,40,.26,.54,t)
      if(song.snare[n]==='x'){
        this.note(bus,'noise',1,1,.18,.14,t,1600)
        this.note(bus,'triangle',185,97,.11,.14,t)
      }
      if(song.hats[n]==='x'||heat>.55&&n%2)this.note(bus,'noise',1,1,.052,.084,t,7600)
      const note=song.lead[Math.floor(i/2)%song.lead.length]
      if(!(n%2)&&note>=0){
        synth(song.wave,note+(track===6?12:24),song.gate,song.wave==='square'?.048:.094,2100)
        if(track===1||track===5)synth('sine',note+12,.63,.07,2000,.065)
      }
      if(heat>.36||track===2||track===4)synth('triangle',[24,31,36,39][i%4],.17,.086,2600)
      if(f&&this.battle.r.hp<this.battle.r.max*.25&&[0,3].includes(n))this.note(bus,'sine',86,49,.225,.55,t)
      this.when+=15/(song.bpm+heat*10)
    }
  }
}
