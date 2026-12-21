import {ready} from './access.js'
// Appearance lives in the profile. None of these properties are passed to the simulation.
export const trailColors=['#33fff0','#ffdf65','#ae83ff','#61ffad']
export const wardrobe=[
  ['sparks','Partículas',['Desligadas','Faíscas','Estrelas'],['','','chain']],
  ['trail','Rastro da bola',['Ciano','Solar','Violeta','Esmeralda','Sem rastro'],['','pulse','chain','endless','']],
  ['strike','Rebatida',['Pulso','Corte','Órbita','Sem efeito'],['','','boss','']]
]
export function equip(profile,index,value){
  const item=wardrobe[index]
  if(!item||!Number.isInteger(value)||!item[2][value])return false
  const [key,,,locks]=item
  if(!ready(profile,locks[value]))return false
  profile.settings[key]=value
  return true
}
export function fitCanvas(canvas,width,height,ratio=window.devicePixelRatio||1){
  const rect=canvas.getBoundingClientRect()
  const scale=Math.max(.25,Math.min(4096/width,(rect.width||rect.height*width/height||width)*ratio/width))
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  return canvas.width/width
}
function orb(g,x,y,r,paint){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=paint;g.fill()
}
export function playerArt(g,tex,pad,opts,t,x,y,w,h,power=false){
  const {sparks=0}=opts
  const col=power?'#ffdc68':'#41ffec'
  const frame=Math.floor(t*7)%4
  g.save();g.translate(x,y);g.scale(w/32,h/124)
  g.imageSmoothingEnabled=false
  g.shadowColor=col;g.shadowBlur=9
  if(tex.naturalWidth)g.drawImage(tex,16*frame,pad*48,16,48,0,0,32,124)
  g.shadowBlur=0
  g.fillStyle=col;g.fillRect(27,0,5,124)
  g.fillStyle='#f2ffff';g.fillRect(30,2,1.65,120)
  if(sparks)for(let i=0;i<10;i++){
    const q=(t*1.32+i*.137)%1,dx=6-19*q,dy=8+(i*29+q*15)%108
    g.save();g.globalAlpha*=1-q;g.fillStyle=col
    if(sparks===2){g.fillRect(dx-2,dy,5,1);g.fillRect(dx,dy-2,1,5)}
    else g.fillRect(dx,dy,3,1.8)
    g.restore()
  }
  g.restore()
}
export function hitStyle(g,opts,x,y,t){
  if(!opts.strike||opts.strike===3||t>=.34)return
  const col='#41ffec',r=t*165
  g.save();g.translate(x,y);g.strokeStyle=col;g.lineWidth=2;g.globalAlpha=1-t/.34
  for(const sign of [-1,1]){
    g.beginPath()
    if(opts.strike===1){g.moveTo(-r*.5,sign*r);g.lineTo(r*1.65,sign*-r)}
    else g.ellipse(0,0,r*1.7,r*.52,sign*.66,0,Math.PI*2)
    g.stroke()
  }
  g.restore()
}
export function preview(canvas,tex,opts,pad,t){
  const g=canvas.getContext('2d')
  g.setTransform(canvas.width/240,0,0,canvas.height/176,0,0)
  g.clearRect(0,0,240,176)
  const phase=t%1.75,r=Math.min(1,t%1.75/1.75)
  const x=61+r*180,y=88-35*Math.sin(r*Math.PI)
  playerArt(g,tex,pad,opts,t,23,26,32,124)
  if(opts.trail!==4)for(let i=12;i>0;i--){
    const q=Math.max(0,r-i*.027)
    orb(g,61+q*180,88-35*Math.sin(q*Math.PI),5-i*.32,trailColors[opts.trail]+'96')
  }
  if(opts.strike!==3&&phase<.34){
    g.save();g.globalAlpha=1-phase/.34;g.beginPath();g.arc(61,88,phase*114,0,Math.PI*2)
    g.strokeStyle='#41ffec';g.stroke();g.restore()
  }
  hitStyle(g,opts,61,88,phase)
  orb(g,x,y,5.5,'#fff')
}
