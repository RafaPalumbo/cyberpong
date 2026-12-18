import {score,fx,chords} from '../assets/audio/score.js'
export class Sound {
  constructor(opts){this.opts=opts;this.cool={};this.song=0;this.step=0}
  init(){
    if(this.ctx){if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{});return}
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)return
    const a=this.ctx=new AC()
    const comp=a.createDynamicsCompressor()
    comp.connect(a.destination)
    this.music=a.createGain();this.sfx=a.createGain()
    this.music.connect(comp);this.sfx.connect(comp)
    const echo=a.createDelay(),wet=a.createGain()
    echo.delayTime.value=.268;wet.gain.value=.19
    this.music.connect(echo);echo.connect(wet);wet.connect(comp);wet.connect(echo)
    this.noise=a.createBuffer(1,Math.floor(a.sampleRate*.4),a.sampleRate)
    const data=this.noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    this.sync();this.when=a.currentTime+.05
    setInterval(()=>this.tick(),36)
  }
  sync(){
    if(!this.ctx)return
    const p=this.opts, mute=p.muted||document.hidden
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
    osc.start(time);osc.stop(time+duration+.02)
  }
  play(key,combo=0){
    if(!this.ctx||this.opts.muted)return
    const t=this.ctx.currentTime
    if(t<(this.cool[key]||0))return
    this.cool[key]=t+.05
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
    if(!this.ctx||document.hidden||this.opts.muted||!this.opts.music)return
    const now=this.ctx.currentTime, battle=this.battle, f=battle?.f
    const track=f?(f.boss?2:1):0
    if(track!==this.song){this.step=0;this.song=track}
    const {roots,lead,bpm}=score[track], heat=f?Math.min(1,f.combo*.15+f.odFlash+.08*f.balls.length):0
    this.when=Math.max(this.when,now)
    while(this.when<now+.125){
      const i=this.step++,n=i%16,t=this.when,root=roots[Math.floor(i/16)%roots.length]
      const synth=(type,x,len,gain,filter)=>{const h=55*2**((x+root)/12);this.note(this.music,type,h,h,len,gain,t,filter)}
      if(n===0){
        for(const x of [12,19,root===8||root===3?28:27,38])synth('triangle',x,2.85,.102,1400)
      }
      if(n%2===0)synth('sawtooth',n%6?0:12,.27,.165,380+heat*650)
      if((n%4===0&&(track||n%8===0))||(heat>.7&&n===14))this.note(this.music,'sine',144,40,.26,.55,t)
      if(n===4||n===12)this.note(this.music,'noise',1,1,.18,.14,t,1600)
      if(n%4===2||heat>.48&&n%2)this.note(this.music,'noise',1,1,.055,.09,t,7800)
      if(!(n%2)&&lead[Math.floor(i/2)%16]>=0)synth('square',lead[Math.floor(i/2)%16]+24,.32,.048,1800)
      if(heat>.36||track===2)synth('triangle',[24,31,36,39][i%4],.19,.095,2400)
      if(f&&battle.r.hp<battle.r.max*.25&&[0,3].includes(n))this.note(this.music,'sine',86,49,.225,.55,t)
      this.when+=15/(bpm+heat*10)
    }
  }
}
