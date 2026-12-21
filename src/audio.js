import {orchestra,arrange,voice} from './music.js'
import {signatures} from './cinema.js'
import {score,fx,chords} from '../assets/audio/score.js'
const playlist=[1,3,4,5,6,8]
export class Sound {
  constructor(opts){
    this.opts=opts;this.cool={};this.song=0;this.step=0;this.screen='home';this.battle=null
    this.tracks=new WeakMap();this.last=-1;this.current=null;this.transport=new WeakMap()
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
    this.bank=orchestra(a)
    this.sync();this.switchTo(this.choose())
    this.timer=setInterval(()=>this.tick(),36)
  }
  cue(screen,battle=null){
    this.battle=battle;this.screen=screen
    if(this.ctx)this.switchTo(this.choose())
  }
  choose(){
    const b=this.battle
    if(!b){
      if(this.screen==='pause')return -1
      if(this.screen==='victory')return 12
      if(this.screen==='loss')return 13
      if(this.screen==='shop')return 7
      if(['map','brief'].includes(this.screen))return 9
      if(['event','repair','vault','loot','replace'].includes(this.screen))return 14
      return 0
    }
    if(b.f.boss)return [2,10,11,2,11,10][b.r.node.foe-15]??2
    if(!this.tracks.has(b)){
      const r=b.r
      let i=(r.node.arena+r.sector-1+Math.floor(r.stats.wins/3))%playlist.length
      if(playlist[i]===this.last)i=(i+1)%playlist.length
      this.last=playlist[i];this.tracks.set(b,this.last)
    }
    return this.tracks.get(b)
  }
  retire(){
    const old=this.current
    if(!old)return
    // Sever every route to the speakers (including echo) before starting a track.
    this.current=null
    for(const node of old.nodes)node.disconnect?.()
    for(const s of old.voices){
      s.onended=null
      try{s.stop(this.ctx.currentTime)}catch{}
      s.disconnect?.()
    }
    old.voices.clear()
    if(old.owner)this.transport.set(old.owner,this.step)
  }
  switchTo(index){
    if(index===this.current?.index&&this.current.owner===this.battle)return
    this.retire()
    this.song=index
    if(index<0)return
    const a=this.ctx,t=a.currentTime
    const bus=a.createGain(),mix=a.createGain(),delay=a.createDelay(),wet=a.createGain()
    delay.delayTime.value=45/score[index].bpm;wet.gain.value=.145
    bus.connect(mix);bus.connect(delay);delay.connect(wet);wet.connect(mix);wet.connect(delay)
    mix.connect(this.music)
    mix.gain.setValueAtTime(0,t);mix.gain.linearRampToValueAtTime(1,t+.055)
    this.current={bus,mix,index,owner:this.battle,voices:new Set(),nodes:[bus,delay,wet,mix]}
    this.when=t+.004;this.step=this.transport.get(this.battle)||0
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
    osc.onended=()=>{osc.disconnect?.();filter.disconnect?.();gain.disconnect?.()}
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
    if(event!=='attack'){
      this.note(this.sfx,'sine',root*1.5,root*.55,.4,.26,t)
      const delay=event==='entry'?.51:fall?.16:.08
      for(let k=0;k<3;k++){
        const freq=root*[3,6,9,2,5,8][id]*2**(shape[k]/12)
        this.note(this.sfx,fall?'noise':'sine',freq,fall?freq*.2:freq*1.02,.23,.082,t+delay+k*beat,800+id*330)
      }
      this.note(this.sfx,'sine',fall?195:110,fall?32:57,.36,.32,t+delay)
    }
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
    if(key==='module'||key==='pulse'||key==='refract'){
      const root=key==='module'?440:key==='pulse'?150:650
      this.note(this.sfx,'triangle',root,root*1.5,.094,.092,t)
      this.note(this.sfx,'sine',root*2,root*2.25,.11,.07,t+.042)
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
    this.switchTo(this.choose())
    if(!this.current||document.hidden||this.opts.muted||!this.opts.music)return
    const now=this.ctx.currentTime,channel=this.current,track=score[channel.index],f=this.battle?.f
    const heat=f?Math.min(1,f.combo*.12+f.odFlash+.06*f.balls.length+((f.phase||1)-1)*.15):0
    if(this.when<now)this.when=now+.003
    while(this.when<now+.125){
      const at=this.when
      arrange(track,this.step++,heat,(sound,midi,length,amp,delay)=>{
        voice(this.ctx,channel,this.bank,sound,midi,length,amp,at+delay)
      })
      this.when+=15/track.bpm
    }
  }
}
