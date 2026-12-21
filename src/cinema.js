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
export function bossTitle(g,c,image,clock){
  const {r,f}=c,id=r.node.foe-15,t=clock??f.t,hue=chassis[id+15][1]
  const a=smoothStep(t/.17)*smoothStep((2.05-t)/.35)
  if(a<=0||f.balls.length||f.end||!image?.naturalWidth)return
  const incoming=1-smoothStep(t/.63),release=smoothStep((t-1.68)/.37)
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
  const diameter=1.19-.36*incoming+.09*release
  g.scale(diameter,diameter)
  theatre(g,id,t,hue,.86)
  g.globalAlpha=.73*a;crest(g,id,t,hue)
  g.globalAlpha=a;g.shadowColor=hue;g.shadowBlur=14
  // Draw the original sheet in slices, never use this transform for a live paddle.
  const travel=1-smoothStep(t/.71)
  g.translate([-33,-111,0,0,0,62][id]*travel,[0,49,38,-168,-58,0][id]*travel)
  g.rotate([-.35,.41,1.2,0,-.68,0][id]*travel)
  const frame=Math.floor(t*7)%4
  for(let k=0;k<12;k++){
    const s=(k%2?1:-1),dy=k*13-78
    const dx=[s*145,135+k*10,64*Math.sin(k*.46+t*4),0,s*(36+Math.abs(dy)),s*(36+(k*13)%65)][id]
    const lift=[0,-55,50*Math.cos(k*.9),-152,dy,0][id]
    g.drawImage(image,frame*16,k*4,16,4,-26+dx*incoming,dy+lift*incoming,52,13.4)
  }
  g.restore()
  const reveal=smoothStep((t-.14)/.49)
  g.translate(416+(1-reveal)*46-release*16,0)
  g.globalAlpha=a*reveal
  g.fillStyle=hue+'41';g.fillRect(-1,-33,404,1)
  for(let j=0;j<6;j++){
    g.fillStyle=j===id?hue:'#b7acdd66';g.fillRect(j*16,84,12,3)
  }
  g.textAlign='left';g.fillStyle=hue;g.font='bold 15px CPMono,monospace'
  g.fillText('CHEFE DE SETOR   '+String(r.sector).padStart(2,'0'),0,-48)
  g.fillRect(0,-33,192*reveal,2)
  g.font='800 49px CPInterface,sans-serif'
  g.fillStyle='#fff';g.fillText(enemies[id+15].name.toUpperCase(),-2,20,487)
  g.fillStyle=hue;g.font='650 20px CPInterface,sans-serif'
  g.fillText(signatures[id][0],0,59)
  if(t>.62&&t<1.03){
    const x=(t-.62)*1000
    g.fillStyle=hue+'90';g.fillRect(x,-32,1.3,68)
  }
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
  if(pulse&&!still)theatre(g,id,(1-pulse)*.76,hue,pulse)
  if(shift){
    g.strokeStyle=hue;g.lineWidth=2;g.globalAlpha=shift*.72
    g.beginPath();g.arc(0,0,65+210*(1-shift),0,tauBoss);g.stroke()
  }
  g.restore()
}
export function bossShatter(g,image,f,id,elapsed){
  if(!image?.naturalWidth)return
  const u=clamp(elapsed/.92,0,1),hue=chassis[id+15][1],frame=16*(Math.floor(f.t*7)%4)
  g.save();g.translate(929,f.ey)
  g.globalAlpha=1-smoothStep(u)
  g.save();g.translate(-u*100,0);g.scale(.6+u,.6+u)
  theatre(g,id,elapsed,hue,1,true)
  g.restore()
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

// Draw entirely from the original paddle and sector palette.
function theatre(g,id,t,hue,intensity=1,collapse=false){
  g.save()
  const reveal=smoothStep(t/.51),u=collapse?1-reveal:reveal
  const trace=(x,y,X,Y,color,w=1.5)=>{
    g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()
  }
  const jewel=(x,y,r)=>{
    g.fillStyle=hue+'44';g.beginPath();g.arc(x,y,r*1.6,0,tauBoss);g.fill()
    g.fillStyle=hue;g.beginPath();g.arc(x,y,r,0,tauBoss);g.fill()
    g.fillStyle='#fff';g.fillRect(x-r*.4,y-r*.4,r*.8,r*.8)
  }
  g.globalAlpha*=intensity
  for(let i=0;i<48;i++){
    const a=i*2.4+t*(i%2?.63:-.42),v=(i*.318+t*.54)%1
    const radius=76+(collapse?v:1-v)*(76+54*(1-u))
    g.fillStyle=i%7?hue+'88':'#ffffff'
    g.fillRect(Math.cos(a)*radius,Math.sin(a)*radius,1+i%3,1+i%2)
  }
  switch(id){
    case 0:
      for(let j=0;j<3;j++){
        const a=j*tauBoss/3+1.6*t,rad=142-87*u
        const x=rad*Math.cos(a),y=rad*Math.sin(a)
        trace(0,(j-1)*45,x,y,hue+'bc',2);jewel(x,y,6)
        g.strokeStyle=hue;g.beginPath();g.arc(0,0,rad+10,a-.73,a+.13);g.stroke()
      }
      break
    case 1:
      for(let j=-1;j<=1;j++){
        const p=(t*1.6+(j+1)*.14)%1,x=178-p*346,y=j*65
        for(let i=0;i<4;i++)trace(x,y+.63*x+i*5,x+72,y+.63*x+45+i*5,i?hue+'68':'#fff',i?2:1)
      }
      break
    case 2:
      for(let i=-3;i<=3;i++){
        g.strokeStyle=hue+'95';g.lineWidth=1.1
        g.beginPath();g.ellipse(i*12,0,24+u*66,120,Math.sin(t*3+i*.51),0,tauBoss);g.stroke()
        jewel(122*Math.cos(t*4+i),86*Math.sin(t*2+i),2.7)
      }
      break
    case 3:
      for(const side of [-1,1])for(let i=0;i<5;i++){
        const z=side*(154-92*smoothStep(t*2-i*.16))
        const y=i*38-92
        g.fillStyle='#161525';g.fillRect(z,y,side*62,30)
        g.fillStyle=hue;g.fillRect(z,y,side*4,30);g.fillRect(z,y,side*42,1)
        for(let j=0;j<4;j++)trace(z+side*(11+j*10),y+22,z+side*(17+j*10),y+9,hue+'76',3)
      }
      break
    case 4:
      for(let j=0;j<6;j++){
        const theta=j*tauBoss/6+t*.55,r=87+Math.sin(t*5+j)*12
        const x=Math.cos(theta)*r,y=Math.sin(theta)*r
        trace(0,0,x,y,hue+'86');jewel(x,y,5+u*2)
        for(const sign of [-1,1]){
          const a=theta+sign*(.5+.25*Math.cos(t*7))
          const X=x+32*Math.cos(a),Y=y+32*Math.sin(a)
          trace(x,y,X,Y,hue+'bb');jewel(X,Y,2.8)
        }
      }
      break
    case 5:
      for(let k=0;k<22;k++){
        const x=Math.sin(13*k)*106,y=((k*11+t*108)%242)-121
        g.fillStyle=hue+(k%2?'aa':'55');g.fillRect(x-15,y,35+15*Math.sin(t*7+k),k%3+1)
      }
      const scan=Math.sin(t*4)*103
      trace(-85,scan,85,scan,'#fff');trace(-105,scan+3,105,scan+3,hue,2)
  }
  g.restore()
}
