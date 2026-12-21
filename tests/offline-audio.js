// Browser-only fixture after the portable script. Exercise the actual Web Audio graph.
async function verifyMix(){
  const Native=window.AudioContext
  const report=[]
  const build=()=>{
    const a=new OfflineAudioContext(2,24000*4,24000)
    window.AudioContext=function(){return a}
    const s=new Sound({music:85,effects:50})
    try{s.init();clearInterval(s.timer)}finally{window.AudioContext=Native}
    return s
  }
  for(const song of score){
    const manager=build(),a=manager.ctx
    manager.switchTo(score.indexOf(song))
    for(let i=0;i<4*song.bpm/15;i++){
      const t=i*15/song.bpm
      arrange(song,i,.38,(sound,midi,d,v,delay)=>voice(a,manager.current,manager.bank,sound,midi,d,v,t+delay))
    }
    const pcm=await a.startRendering()
    let peak=0,sum=0
    for(let side=0;side<2;side++)for(const v of pcm.getChannelData(side)){
      peak=Math.max(peak,Math.abs(v));sum+=v*v
    }
    const rms=Math.sqrt(sum/(2*pcm.length))
    if(!(peak>0&&peak<=1&&rms>.01))throw Error(song.name+' peak '+peak+' rms '+rms)
    report.push([song.name,+peak.toFixed(4),+rms.toFixed(4)])
    manager.retire()
  }
  const manager=build()
  for(let i=0;i<40;i++)for(const screen of ['home','map','shop','victory','loss']){
    manager.cue(screen);manager.tick()
    if(!manager.current.voices.size)throw Error('Missing notes')
  }
  manager.cue('pause')
  const silent=await manager.ctx.startRendering()
  for(let side=0;side<2;side++)if(silent.getChannelData(side).some(v=>v!==0))throw Error('Remaining note after stop')
  return report
}
