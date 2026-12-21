import {chassis} from './foes.js'
import {enemies,clamp} from './world.js'

// Shared visual language for the reveal, armour and shatter of each chassis.
export const signatures=[
  ['Núcleo soberano',55,[0,12,19,18],'sawtooth'],
  ['Protocolo de caça',82.41,[0,3,7,15],'square'],
  ['Eco temporal',146.83,[12,7,14,19],'sine'],
  ['Fortaleza móvel',49,[0,0,7,12],'triangle'],
  ['Matriz de enxame',110,[0,7,15,22],'sine'],
  ['Espectro de fase',92.5,[12,6,13,18],'triangle']
]
const smoothStep=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const tauBoss=Math.PI*2
// Origin at the centre of the crest. Units are multiples of the racket height.
function crest(g,id,t,hue){
  g.save()
  g.strokeStyle=hue;g.fillStyle=hue
  g.lineWidth=1.8;g.lineJoin='round'
  const orbit=(rx,ry,tilt,from=0,to=tauBoss)=>{
    g.beginPath();g.ellipse(0,0,rx,ry,tilt,from,to);g.stroke()
  }
  const stamps=(n,spin,draw)=>{
    g.save();g.rotate(spin)
    for(let i=0;i<n;i++){draw(i);g.rotate(tauBoss/n)}
    g.restore()
  }
  switch(id){
    case 0:
      stamps(3,t*.62,()=>{orbit(89,89,0,.12,1.92);g.fillRect(85,-4,8,8)})
      stamps(12,-t*.26,()=>g.fillRect(98,-1,12,2))
      stamps(3,-t*.75,()=>orbit(68,68,0,.35,1.91))
      break
    case 1:
      stamps(3,-.31+t*.14,()=>{
        g.beginPath();g.moveTo(12,-68);g.lineTo(110,-12);g.lineTo(34,53);g.stroke()
        g.fillRect(82,-11,10,4)
      });break
    case 2:
      for(let i=0;i<3;i++)orbit(112,30+Math.sin(t*3+i)*12,t*.63+i*Math.PI/3)
      orbit(78,78,0);break
    case 3:
      stamps(4,0,()=>{
        g.strokeRect(81,-40,12,80)
        for(let i=0;i<5;i++)g.fillRect(98,-38+i*17,7,8)
      });break
    case 4:
      stamps(6,t*.22,i=>{
        orbit(102,34,0,-1.08,1.08)
        g.beginPath();g.arc(82+Math.sin(t*4+i)*5,0,5,0,tauBoss);g.fill()
      });break
    case 5:
      stamps(4,Math.PI*.25-t*.38,()=>{
        for(let i=0;i<6;i++)g.fillRect(70+i*5,-30+i*5,2,62-i*8)
        g.fillRect(103,-4,6,8)
      })
  }
  g.restore()
}
export function bossTitle(g,c,image){
  const {r,f}=c,id=r.node.foe-15,t=f.t,hue=chassis[id+15][1]
  const a=smoothStep(t/.17)*smoothStep((1.19-t)/.29)
  if(a<=0||f.balls.length||f.end||!image?.naturalWidth)return
  const incoming=1-smoothStep(t/.49),release=smoothStep((t-.89)/.30)
  g.save()
  g.globalAlpha=a
  const backdrop=g.createLinearGradient(0,0,960,80)
  backdrop.addColorStop(0,'#05091a81');backdrop.addColorStop(.27,'#070b20f2')
  backdrop.addColorStop(.77,'#060b21ed');backdrop.addColorStop(1,hue+'34')
  g.fillStyle=backdrop;g.fillRect(0,0,960,480)
  g.translate(0,240)
  g.fillStyle=hue+'13'
  g.beginPath();g.moveTo(0,-96);g.lineTo(960,-122);g.lineTo(960,96);g.lineTo(0,122);g.fill()
  for(let i=0;i<24;i++){
    const x=(i*127+t*178)%960,y=(i*193%378)-190
    g.fillStyle=hue+(i%2?'75':'39');g.fillRect(x,y,i%2?3:27,1.6)
  }
  g.save();g.translate(229,0)
  const diameter=1.27-.36*incoming+.11*release
  g.scale(diameter,diameter)
  g.globalAlpha=.73*a;crest(g,id,t,hue)
  g.globalAlpha=a;g.shadowColor=hue;g.shadowBlur=14
  // Draw the original sheet in slices, never use this transform for a live paddle.
  const frame=Math.floor(t*7)%4
  for(let k=0;k<12;k++){
    const s=(k%2?1:-1),dy=k*13-78
    const dx=[s*145,135+k*10,64*Math.sin(k*.46+t*4),0,s*(36+Math.abs(dy)),s*(36+(k*13)%65)][id]
    const lift=[0,-55,50*Math.cos(k*.9),-152,dy,0][id]
    g.drawImage(image,frame*16,k*4,16,4,-26+dx*incoming,dy+lift*incoming,52,13.4)
  }
  g.restore()
  g.translate(416+incoming*58-release*26,0)
  g.textAlign='left';g.fillStyle=hue;g.font='bold 15px CPMono,monospace'
  g.fillText('CHEFE DE SETOR   '+String(r.sector).padStart(2,'0'),0,-48)
  g.fillRect(0,-33,152,2)
  g.font='800 49px CPInterface,sans-serif'
  g.fillStyle='#fff';g.fillText(enemies[id+15].name.toUpperCase(),-2,20,487)
  g.fillStyle=hue;g.font='650 20px CPInterface,sans-serif'
  g.fillText(signatures[id][0],0,59)
  g.restore()
}
export function bossPower(g,f,id,still){
  const hue=chassis[id+15][1]
  const shift=still?0:clamp(1-(f.t-(f.phaseAt??-2))/.57,0,1)
  const ability=still?0:clamp(1-(f.t-(f.castAt??-2))/.38,0,1)
  if(f.phase===1&&!shift&&!ability&&!f.warn&&!f.loaded)return
  g.save()
  const pulse=Math.max(shift,ability)
  if(pulse){
    const glow=g.createLinearGradient(705,0,965,0)
    glow.addColorStop(0,hue+'00');glow.addColorStop(1,hue+'70')
    g.globalAlpha=pulse;g.fillStyle=glow;g.fillRect(705,0,255,480)
  }
  g.translate(930,f.ey)
  g.globalAlpha=.38+.36*pulse
  const k=f.eh/202*(.79+.14*f.phase+.62*pulse)
  g.scale(.56*k,k)
  crest(g,id,still?0:f.t*(f.loaded?2:1),hue)
  g.restore()
}
export function bossShatter(g,image,f,id,elapsed){
  if(!image?.naturalWidth)return
  const u=clamp(elapsed/.64,0,1),hue=chassis[id+15][1],frame=16*(Math.floor(f.t*7)%4)
  g.save();g.translate(929,f.ey)
  g.globalAlpha=1-smoothStep(u)
  const k=.45+1.2*u
  g.save();g.scale(k,k);crest(g,id,3*u,hue);g.restore()
  for(let i=0;i<24;i++){
    const side=i%2?1:-1,row=i>>1,y=(row-5.5)*f.eh/12
    const a=i*2.4+u*2,s=18+(i*41)%103
    const dx=[Math.cos(a)*s,-s*1.6,-80+Math.cos(a)*s,side*s*.48,Math.sin(a)*s,-s*(1+row%3)][id]
    const dy=[Math.sin(a)*s,(i%3-1)*94,Math.sin(a)*s-y,s*u*1.52,2*y,0][id]
    g.save();g.translate(side*8+u*dx,y+u*dy);g.rotate(side*u*(id===5?0:2.2))
    g.drawImage(image,frame+8*(i%2),row*4,8,4,-8,-f.eh/24,16,f.eh/12)
    g.fillStyle=i%3?hue:'#ffffff';g.fillRect(-4,0,9*(1-u),2)
    g.restore()
  }
  g.restore()
}
