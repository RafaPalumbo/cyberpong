// One range for the slider, saved profiles and quick selection.
export const mouseGain={min:.5,max:50,step:.25,presets:[1,2.5,5,10,15,25,50]}
export function gainLabel(n){return n.toFixed(2).replace(/\.?0+$/,'').replace('.',',')+'×'}

// Exclusive desktop capture. Absolute pointer and touch remain available if denied.
export class Capture {
  constructor(doc,field,live,onExit,notice){
    Object.assign(this,{doc,field,live,onExit,notice})
    this.owned=false;this.pending=false;this.epoch=0;this.wanted=false
    const changed=()=>{
      const had=this.owned
      this.owned=this.locked
      if(this.owned){
        if(!had)this.onAcquire?.()
        this.pending=false;this.failed=false
        if(!this.live()||!this.wanted)this.release()
      }else if(had&&this.wanted&&this.live()){
        this.wanted=false
        this.onExit()
      }
    }
    for(const prefix of ['','webkit']){
      doc.addEventListener(prefix+'pointerlockchange',changed)
      doc.addEventListener(prefix+'pointerlockerror',()=>this.denied(this.epoch))
    }
  }
  get locked(){return (this.doc.pointerLockElement??this.doc.webkitPointerLockElement)===this.field}
  request(){
    if(!this.live()||this.pending||this.locked)return
    this.wanted=true;this.pending=true;this.failed=false
    const id=++this.epoch
    const request=this.field.requestPointerLock??this.field.webkitRequestPointerLock
    if(!request){this.denied(id);return}
    // Raw mouse counts are optional. Older WebKit accepts no options or
    // returns void. Retry without options only when the request isn't supported.
    const attempt=raw=>{
      if(id!==this.epoch||!this.wanted||!this.live()||this.locked)return
      const fail=err=>{
        if(id!==this.epoch||this.locked||!this.wanted)return
        if(raw&&(err?.name==='NotSupportedError'||err?.name==='TypeError')){
          this.pending=true;attempt(false)
        }else this.denied(id)
      }
      try{
        const promise=raw?request.call(this.field,{unadjustedMovement:true}):request.call(this.field)
        promise?.catch(fail)
      }catch(err){fail(err)}
    }
    attempt(true)
    if(this.pending&&typeof setTimeout==='function')setTimeout(()=>this.denied(id),1300)
  }
  denied(id){
    if(id!==this.epoch||!this.pending||this.locked)return
    this.pending=false;this.failed=true
    if(this.live())this.notice('Clique na arena para capturar o mouse.')
  }
  release(){
    this.wanted=false;this.pending=false;this.failed=false;this.epoch++
    if(this.locked)(this.doc.exitPointerLock??this.doc.webkitExitPointerLock)?.call(this.doc)
    this.owned=false
  }
  relative(y,delta){
    const h=this.height||(this.height=this.field.getBoundingClientRect().height)
    return Math.min(480,Math.max(0,y+delta*480/Math.max(1,h)))
  }
}

// A physical action may generate pointer*, mouse*, or both in that order.
// Consume the first usable event immediately, once, even if preventDefault()
// suppresses compatibility mouse events. Pointer lock freezes clientY.
export class CourtInput {
  constructor(capture,input,position,act,lockEnabled,gain=()=>1,limit=()=>0){
    Object.assign(this,{capture,input,position,act,lockEnabled,gain,limit})
    this.capture.onAcquire=()=>{
      // A synchronous grant can land between pointerdown and its legacy
      // mousedown. Discard motion history but keep this click's identity.
      const down=this.downPair
      this.reset();this.downPair=down;this.input.y=null
    }
    this.reset()
  }
  reset(){this.capture.height=0;this.movePair=null;this.downPair=null;this.lastY=null;this.input.pointer=false}
  duplicate(slot,pointer,e,value){
    const stamp=e.timeStamp??performance.now(),pair=this[slot]
    this[slot]=pointer?{stamp,value}:null
    return !pointer&&pair&&Math.abs(stamp-pair.stamp)<3&&
      (pair.value===value||stamp===pair.stamp)
  }
  absolute(e){
    const b=this.capture.field.getBoundingClientRect()
    if(Number.isFinite(e.clientY)&&b.height>0){
      this.input.pointer=true
      this.input.y=Math.max(0,Math.min(480,(e.clientY-b.top)*480/b.height))
    }
  }
  move(e,pointer){
    const c=this.capture
    if(!c.live())return
    if(!c.locked){this.lastY=null;this.absolute(e);return}
    if(e.pointerType&&e.pointerType!=='mouse')return
    // A pointer packet represents its samples, never sum it twice.
    let dy=e.movementY??e.webkitMovementY
    const samples=pointer&&e.getCoalescedEvents?.()
    if(samples?.length>1){
      const total=samples.reduce((sum,s)=>sum+(s.movementY||0),0)
      if(total||samples.some(s=>s.movementY))dy=total
    }
    // Some hosts only report a useful delta on the compatibility event.
    if(!dy&&this.lastY!==null)dy=e.clientY-this.lastY
    if(Number.isFinite(e.clientY))this.lastY=e.clientY
    if(!Number.isFinite(dy)||!dy||this.duplicate('movePair',pointer,e,dy))return
    const edge=this.limit()
    const next=c.relative(this.input.y??this.position(),dy*this.gain())
    this.input.y=Math.max(edge,Math.min(480-edge,next))
    this.input.pointer=true
  }
  down(e,pointer){
    const c=this.capture
    if(!c.live())return
    if(pointer&&e.pointerType&&e.pointerType!=='mouse'){
      e.preventDefault()
      if(!c.locked){
        this.absolute(e)
        try{c.field.setPointerCapture?.(e.pointerId)}catch{} // already released
      }
      return
    }
    if(![0,2].includes(e.button)||e.sourceCapabilities?.firesTouchEvents)return
    if(this.duplicate('downPair',pointer,e,e.button))return
    if(!c.locked){
      if(this.lockEnabled()&&e.button===0&&(c.field.requestPointerLock||c.field.webkitRequestPointerLock)){
        // A click used solely to capture must never double as a Swing.
        if(!c.pending)c.request()
        e.preventDefault()
        return
      }
      this.absolute(e)
    }
    this.act(e.button===2?'drive':'swing')
    e.preventDefault()
  }
}
