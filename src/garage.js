// Appearance lives in the profile. None of these properties are passed to the simulation.
export const palette=['#41ffec','#ff6c9c','#ffbe53','#bf92ff','#a3fc6f']
export const trailColors=['#33fff0','#ffdf65','#ae83ff','#61ffad']
export const wardrobe=[
  ['skin','Carcaça',['Original','Katana','Turbina','Aurora'],['','','first','boss']],
  ['paint','Paleta',['Polar','Sakura','Solar','Íris','Ácido'],['','','first','pulse','elite']],
  ['finish','Material',['Titânio','Carbono','Cristal'],['','','elite']],
  ['sparks','Partículas',['Desligadas','Faíscas','Estrelas'],['','','chain']],
  ['trail','Rastro',['Ciano','Solar','Violeta','Esmeralda'],['','pulse','chain','endless']],
  ['reactor','Núcleo',['Padrão','Pulsar','Duplo','Singularidade'],['','','first','clear']],
  ['strike','Rebatida',['Pulso','Corte','Órbita'],['','','boss']]
]
export function equip(profile,index,value){
  const item=wardrobe[index]
  if(!item||!Number.isInteger(value)||!item[2][value])return false
  const [key,,,locks]=item
  if(locks[value]&&!profile[locks[value]])return false
  profile.settings[key]=value
  return true
}
export function fitCanvas(canvas,width,height,ratio=window.devicePixelRatio||1){
  const rect=canvas.getBoundingClientRect()
  const scale=Math.max(.25,Math.min(4096/width,(rect.width||rect.height*width/height||width)*ratio/width))
  canvas.width=Math.round(width*scale);canvas.height=Math.round(height*scale)
  return canvas.width/width
}
function fillPath(g,points,paint,stroke,weight=1){
  g.beginPath();g.moveTo(...points[0])
  for(const p of points.slice(1))g.lineTo(...p)
  g.closePath();g.fillStyle=paint;g.fill()
  if(stroke){g.lineWidth=weight;g.strokeStyle=stroke;g.stroke()}
}
function orb(g,x,y,r,paint){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=paint;g.fill()
}
const shellShapes=[
 [[11,1],[28,1],[28,123],[11,123],[5,105],[8,65],[5,23]],
 [[26,0],[29,0],[29,124],[26,124],[3,101],[12,95],[4,77],[10,62],[4,47],[12,29],[3,23]],
 [[8,1],[29,1],[29,123],[8,123],[3,116],[3,86],[8,78],[8,46],[3,38],[3,8]],
 [[26,0],[29,0],[29,124],[26,124],[8,102],[14,87],[1,62],[14,37],[8,22]]
]
export function playerArt(g,tex,pad,opts,t,x,y,w,h,power=false){
  const {skin=0,paint=0,finish=0,reactor=0,sparks=0}=opts
  const col=power?'#ffdc68':palette[paint]
  const frame=Math.floor(t*7)%4
  g.save();g.translate(x,y);g.scale(w/32,h/124)
  g.shadowColor=col;g.shadowBlur=9
  if(!skin&&tex.naturalWidth)g.drawImage(tex,16*frame,pad*48,16,48,0,0,32,124)
  g.shadowBlur=0
  if(skin||finish){
    const ramp=g.createLinearGradient(1,0,29,0)
    const paints=[['#23304a','#d4def8','#434e68','#162037'],['#080917','#484b65','#1b1835','#090c23'],['#4183b9',col,'#344096','#ecefff']][finish]
    paints.forEach((v,i)=>ramp.addColorStop([0,.22,.48,1][i],v))
    fillPath(g,shellShapes[skin],ramp,'#0a0d28',1.7)
    g.save();g.clip()
    if(finish===1){
      g.fillStyle='#afcbff42'
      for(let k=-8;k<40;k++)for(let j=0;j<8;j++)g.fillRect(j*4,k*4+(j%2)*2,2.4,1.3)
    }
    if(finish===2)fillPath(g,[[1,68],[30,27],[30,46],[0,81]],'#f2ffff85')
    if(skin===1){
      for(const k of [12,80])fillPath(g,[[7,k],[22,k+13],[24,k+31],[5,k+13]],col)
    }else if(skin===2){
      for(const k of [9,89])for(let j=0;j<5;j++){
        g.fillStyle=j===frame?col:'#0c0b23';g.fillRect(6,k+j*5,17,3.5)
      }
    }else{
      for(const k of [15,77])fillPath(g,[[11,k],[23,k+9],[18,k+35]],col)
    }
    g.restore()
  }
  g.fillStyle=col;g.fillRect(27,0,5,124)
  g.fillStyle='#f2ffff';g.fillRect(30,2,1.65,120)
  if(reactor||skin||finish||paint){
    const ys=reactor===2?[51,73]:[62]
    for(const cy of ys){
      const size=reactor===3?12:8
      orb(g,16,cy,size+2,'#090c27')
      orb(g,16,cy,size,col);orb(g,16,cy,size-2,'#191932')
      orb(g,16,cy,reactor?4+Math.sin(t*6):3.5,reactor===3?col:'#fff')
      if(reactor===3)for(let i=0;i<3;i++)orb(g,16+10*Math.cos(t*3+i*2.094),cy+10*Math.sin(t*3+i*2.094),1.4,'#fff')
    }
  }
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
  if(!opts.strike||t>=.34)return
  const col=palette[opts.paint||0],r=t*165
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
  for(let i=12;i>0;i--){
    const q=Math.max(0,r-i*.027)
    orb(g,61+q*180,88-35*Math.sin(q*Math.PI),5-i*.32,trailColors[opts.trail]+'96')
  }
  if(phase<.34){
    g.save();g.globalAlpha=1-phase/.34;g.beginPath();g.arc(61,88,phase*114,0,Math.PI*2)
    g.strokeStyle=palette[opts.paint||0];g.stroke();g.restore()
  }
  hitStyle(g,opts,61,88,phase)
  orb(g,x,y,5.5,'#fff')
}
