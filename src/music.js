// Synthesize stereo instruments once per audio context, independently of the simulation.
const scales={
  major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],
  dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10]
}
const forms=[
 [0,1,2,3,0,1,2,7], [4,5,6,7,4,5,2,3],
 [0,1,6,7,2,3,4,5], [4,5,6,7,0,1,2,7]
]
const patches={
 // Base pitch, harmonics, FM index, ratio, detune, decay
 bass:[110,[1,.37,.27,.18,.11,.08],.46,1,.001,11],
 pad:[330,[1,.38,.18,.14,.09],.13,2,.006,1.3],
 keys:[330,[1,.24,.07],1.65,2,.002,6],
 glass:[330,[1,.16,.28],1.84,3,.003,8],
 brass:[330,[1,.49,.31,.21,.15,.12,.1],.26,1,.007,4],
 pixel:[330,[1,0,.3,0,.18,0,.12],.09,2,0,2],
 pulse:[330,[1,.7,.22,-.17,-.14,.02,.08],.12,1,.003,5],
 arc:[330,[1,.4,.15,.12],1.3,1,.005,5],
 reed:[330,[1,.16,.41,.03,.08],.41,2,.003,4]
}
export function orchestra(ctx){
  const hz=24000,bank={},pi=Math.PI*2
  let seed=1571
  for(const k of [...Object.keys(patches),'kick','snare','hat','wash']){
    const synth=patches[k],duration=synth?1.45:k==='hat'?.11:k==='wash'?1.1:.39
    const buffer=bank[k]=ctx.createBuffer(2,Math.ceil(hz*duration),hz)
    for(const pan of [0,1]){
      const data=buffer.getChannelData(pan)
      let last=0,smoothed=0
      for(let i=0;i<data.length;i++){
        const t=i/hz
        if(synth){
          const [root,tones,depth,ratio,detune,fall]=synth
          const phi=pi*root*t
          const wobble=.06*Math.sin(t*33)*Math.min(1,4*t)
          const mod=depth*Math.exp(-fall*t)*Math.sin(phi*ratio)
          const stereo=phi*(1+detune*(pan?1:-1))+wobble
          let sum=.36*Math.sin(stereo+mod)
          for(let n=0;n<tones.length;n++)sum+=tones[n]*Math.sin((phi+wobble+mod)*(n+1))
          data[i]=Math.tanh(sum*.76)*(.79+.21*Math.exp(-t*7))
        }else{
          seed=(Math.imul(1664525,seed)+1013904223)>>>0
          const white=seed/2147483648-1,high=white-last
          smoothed+=.44*(white-smoothed);last=white
          const clap=t%.011
          data[i]=k==='kick'?Math.tanh(1.6*Math.sin(pi*(49*t+2.2*(1-Math.exp(-t*65)))))*Math.exp(-t*12)+high*.22*Math.exp(-t*245)
            :k==='snare'?.42*Math.sin(pi*(177*t+.8*(1-Math.exp(-t*48))))*Math.exp(-22*t)+
              (white-smoothed)*(.85*Math.exp(-t*14)+(t<.033?.48*Math.exp(-clap*185):0))
            :k==='hat'?high*.65*Math.exp(-t*63):high*.55*Math.exp(-t*4)
        }
      }
    }
  }
  return bank
}
export function arrange(song,step,heat,play){
  const i=step%512,bar=i>>4,n=i%16,section=bar>>3,k=bar%8,beat=15/song.bpm
  const scale=scales[song.mode],root=Number(song.harmony[k])
  const pitch=d=>song.key+12*Math.floor(d/7)+scale[(d+70)%7]
  const breakBar=section===2&&k<4,climax=section===3
  const note=(sound,d,units,amp,delay=0)=>play(sound,pitch(d),units*beat,amp,delay*beat)
  const drum=(sound,amp)=>play(sound,0,sound==='wash'?1:sound==='hat'?.09:.32,amp,0)
  if(!n&&(!k||k===4)&&!breakBar)drum('wash',.072)
  if(!breakBar||n===0){
    if(song.kick[n]==='x'||heat>.76&&n===14)drum('kick',.55)
    if(n===4||n===12||song.offbeat&&n===10)drum('snare',n===10?.09:.26)
    if(song.hats[n]==='x'||heat>.6&&n%2)drum('hat',n%4===2?.114:.06)
  }
  const fill=k===7&&n>=12
  if(fill&&section!==2&&n>12)drum('snare',.048*(n-11))
  if(!n||n===10&&!breakBar){
    for(const d of [root-7,root+2,root+4,root+6])
      note('pad',d,n?4.2:breakBar?14:8.6,n?.043:breakBar?.083:.057)
  }
  if(song.bass[n]!=='-'&&(!breakBar||n%8===0)){
    note('bass',root+[0,7,4,2][+song.bass[n]]-14,breakBar?6.3:n%2?1.02:1.72,.31)
  }
  if((climax||section===1||heat>.45)&&n%2===1&&!fill){
    const d=[0,4,2,6,4,7,6,2][n>>1]
    note('keys',root+d,.87,.044+heat*.027)
  }
  const phrase=song.melody[forms[section][k]],j=n>>1
  if(!(n%2)&&/[0-9a-d]/.test(phrase[j])){
    const d=parseInt(phrase[j],16)
    let len=1
    while(phrase[j+len]==='.')len++
    const after=section===1&&k>=4&&j===6
    note(breakBar?'keys':song.timbre,d,1.79*len,breakBar?.139:.166,after?.16:0)
    if(climax&&j%2===0)note('reed',d-2,len*1.49,.074,.06)
    if(section===1&&j%4===0)note('glass',d+7,.82,.05,1)
    if(fill&&j===7)note('pixel',d+1,.56,.082,.95)
  }
}
export function voice(ctx,channel,bank,sound,midi,length,amp,at){
  const s=ctx.createBufferSource(),v=ctx.createGain(),patch=patches[sound]
  s.buffer=bank[sound]
  if(patch){
    const speed=440*2**((midi-69)/12)/patch[0]
    if(s.playbackRate)s.playbackRate.value=speed
    length=Math.min(length,1.43/speed)
  }
  const hit=!patch,soft=sound==='pad',attack=hit?.0009:soft?.055:.006
  const env=v.gain
  env.setValueAtTime(0,at)
  env.linearRampToValueAtTime(amp,at+Math.min(attack,length*.2))
  env.linearRampToValueAtTime(amp*(hit?.9:soft?.78:.57),at+length*.74)
  env.linearRampToValueAtTime(0,at+length)
  s.connect(v);v.connect(hit||sound==='bass'?channel.mix:channel.bus)
  channel.voices.add(s)
  s.onended=()=>{channel.voices.delete(s);s.disconnect?.();v.disconnect?.()}
  s.start(at);s.stop(at+length+.005)
}
