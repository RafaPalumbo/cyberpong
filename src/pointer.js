// Exclusive desktop capture. Absolute pointer and touch remain available if denied.
export class Capture {
  constructor(doc,field,live,onExit,notice){
    Object.assign(this,{doc,field,live,onExit,notice})
    this.owned=false;this.pending=false;this.epoch=0;this.wanted=false
    doc.addEventListener('pointerlockchange',()=>{
      const had=this.owned
      this.owned=this.locked
      if(this.owned){
        this.pending=false
        if(!this.live()||!this.wanted)this.release()
      }else if(had&&this.wanted&&this.live()){
        this.wanted=false
        this.onExit()
      }
    })
    doc.addEventListener('pointerlockerror',()=>this.denied(this.epoch))
  }
  get locked(){return this.doc.pointerLockElement===this.field}
  request(){
    if(!this.live()||this.pending||this.locked)return
    this.wanted=true;this.pending=true
    const id=++this.epoch
    if(!this.field.requestPointerLock){this.denied(id);return}
    try{
      const result=this.field.requestPointerLock()
      result?.catch(()=>this.denied(id))
    }catch{this.denied(id)}
  }
  denied(id){
    if(id!==this.epoch||!this.pending||this.locked)return
    this.pending=false
    if(this.live())this.notice('Clique na arena para capturar o mouse. W/S também funciona.')
  }
  release(){
    this.wanted=false;this.pending=false;this.epoch++
    if(this.locked)this.doc.exitPointerLock?.()
    this.owned=false
  }
  relative(y,delta){
    const h=this.field.getBoundingClientRect().height
    return Math.min(480,Math.max(0,y+delta*480/Math.max(1,h)))
  }
}
