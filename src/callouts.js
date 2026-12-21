import {clamp,moves} from './world.js'
import {chips} from './chips.js'
import {chassis} from './foes.js'

// Reserve one lane per event family. Draw the ball above every caption.
export function notifyCourt(messages,type,x,label){
  if(!label||type==='multi'||type==='module')return
  const slot=type==='phase'?'phase':type==='goal'||type==='damage'||type==='pulse'?'hp':
    type==='attack'||type==='drive'&&x>480?'attack':type==='refract'||type==='synergy'?'chip':'strike'
  if(slot==='attack'&&label==='Overdrive')return
  if(slot==='hp'&&messages.hp?.age<.12&&messages.hp.type===type&&label.startsWith('−')){
    label='−'+(Number(messages.hp.label.slice(1))+Number(label.slice(1)))
  }
  messages[slot]={type,label,age:0,life:slot==='phase'?1.22:slot==='hp'?.76:slot==='chip'?.69:.89}
}
export function drawCalls(g,c,messages,dt,still,intro){
  const {f,r}=c,top=f.edge+38,low=480-top
  const hue=chassis[r.node.foe][1]
  const line=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)}
  const face=(s,x,y,size,col,width,weight=780)=>{
    g.font=weight+' '+size+'px CPInterface, sans-serif'
    g.textAlign='center';g.lineJoin='round';g.lineWidth=3.6
    g.strokeStyle='#05081fc9';g.strokeText(s,x,y,width)
    g.fillStyle=col;g.fillText(s,x,y,width)
  }
  const band=(x,y,w,tint)=>{
    const v=g.createLinearGradient(x-w,y,x+w,y)
    v.addColorStop(0,'#05082100');v.addColorStop(.32,'#050821ef')
    v.addColorStop(.68,'#050821ef');v.addColorStop(1,'#05082100')
    line(x-w,y-20,2*w,40,v);line(x-w*.27,y+18,w*.54,1.4,tint)
  }
  g.save()
  if(!intro&&!f.balls.length&&!f.end){
    const first=f.rally===0,t=clamp(f.serve/(first?1.35:.77),0,1)
    const span=still?78:25+t*92
    g.save();g.globalAlpha=still?1:Math.min(1,f.serve*8)
    band(480,236,182,'#74fbea')
    face(first?'Prepare-se':'Saque',480,244,26,'#ffffff',170)
    for(const sign of [-1,1]){
      const x=480+sign*(78+span*.55)
      line(x,235,sign*29,2,'#79ffed');line(x,229,sign*3,14,'#79ffed')
    }
    g.restore()
  }
  if(f.warn){
    const ratio=clamp(f.cool/(f.warnSpan||.54),0,1)
    band(748,top,161,'#ffc468')
    face(moves[f.warn][0],748,top+6,20,'#ffe49b',200)
    line(650,top+17,196,2,'#4d3545');line(650,top+17,196*ratio,2,'#ff9e62')
    for(let j=0;j<3;j++)line(636-j*5,top-5+j,2,13-j*2,'#ff9267')
  }
  if(f.lock)face('Bloqueio · '+chips[f.muted].name,210,low,16,'#ffa6cf',246)
  if(f.brain.volley>=6&&!messages.hp)face('Fadiga',821,low,14,'#deddfa',100)
  for(const [slot,m] of Object.entries(messages)){
    m.age+=dt
    if(m.age>m.life){delete messages[slot];continue}
    if(intro||slot==='attack'&&f.warn)continue
    const a=still?1:Math.min(1,m.age/.065,(m.life-m.age)/.23)
    const rise=still?0:Math.max(0,1-m.age/.19)**3
    g.save();g.globalAlpha=a
    if(slot==='phase'){
      band(480,top,137,hue)
      face(m.label,480,top+9,25,hue,130,870)
      for(const side of [-1,1])for(let i=0;i<f.phase;i++)line(480+side*(56+6*i+rise*30),top-7+i,side*3,16-i*2,hue)
    }else if(slot==='strike'){
      const special=m.type==='drive',crit=m.type==='crit'
      const color=crit?'#ffdf79':special?'#ff96df':'#64ffeb'
      const y=top+rise*6
      band(207,y,153,color)
      face(m.label,207,y+8,crit?25:23,color,188,850)
      for(const side of [-1,1]){
        const x=207+side*(105+rise*23)
        line(x,y-10,side*3,20,color);line(x,y-10,-side*8,2,color)
        line(x,y+8,-side*8,2,color)
      }
    }else if(slot==='attack'){
      band(748,top,165,'#ff427c')
      face(m.label,748,top+7,21,'#ff918e',231)
    }else if(slot==='chip'){
      face(m.label,208,top+45,16,'#dab8ff',196,680)
    }else{
      const hurt=m.type==='damage'
      face(m.label,hurt?125:820,low-(still?0:m.age*23),23,hurt?'#ff849d':'#79ffec',169)
    }
    g.restore()
  }
  g.restore()
}
