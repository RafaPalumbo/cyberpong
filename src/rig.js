import {stream,clamp} from './world.js'

// Cost, family, visible name and exact contract. No access to player equipment.
// One module per family. The first sector always has a one-point option.
export const modulesByKey={
 cell:[1,'Energia','Bobina','Cada defesa da bola principal rende 4 EN extras.'],
 reserve:[1,'Energia','Reserva','Ao cair abaixo de 25 EN, ganha 14 EN. Recarga de 9 s.'],
 read:[1,'Movimento','Leitura','Revê a trajetória 8% mais cedo.'],
 pivot:[1,'Movimento','Pivô','Antecipa em 18% a próxima leitura ao inverter a direção.'],
 angle:[1,'Ataque','Mira','Quando tem espaço, mira mais longe do centro e explora tabelas mais abertas.'],
 edge:[2,'Ataque','Gume','Swing na bola principal soma 3 de dano. Recarga de 5 s.'],
 spin:[2,'Trajetória','Rosca','Na ponta da raquete, uma devolução comum ganha curva. Recarga de 4 s.'],
 plate:[2,'Defesa','Cerâmica','Absorve 4 de um gol de pelo menos 12. Recarga de 7 s.'],
 mend:[2,'Defesa','Solda','Com 3 defesas da principal na mesma troca, recupera até 4 de vida. Duas vezes por combate.'],
 wideFan:[1,'Trajetória','Leque','Réplicas inimigas saem 22% mais abertas.'],
 tight:[1,'Trajetória','Pinça','Réplicas inimigas saem 32% mais próximas.'],
 dynamo:[1,'Energia','Enxame','Ganha 6 EN por réplica lançada, até 12 por ataque.'],
 veil:[2,'Óptica','Camuflagem Óptica','Oculta a raquete por 1,7 s antes da devolução. Recarga de 6,6 s.']
}
const sockets=[
 'cell angle wideFan tight dynamo plate','pivot angle read spin edge cell','cell plate mend edge angle pivot',
 'read angle spin reserve pivot','cell read pivot angle spin','reserve read spin angle pivot',
 'cell angle spin veil read','read reserve pivot veil angle','pivot plate cell mend angle',
 'angle read pivot veil edge','reserve pivot spin plate read','plate angle cell pivot mend',
 'read veil cell angle pivot','wideFan tight dynamo pivot cell edge','cell pivot spin read plate',
 'dynamo wideFan pivot edge plate angle tight','pivot angle edge wideFan tight dynamo',
 'read cell angle veil pivot','plate mend cell pivot edge angle','tight wideFan dynamo read plate angle',
 'reserve pivot read edge angle spin'
].map(s=>s.split(' '))
export function rigLimits(r){
  const kind=r.node.kind,rank=kind==='boss'?2:kind==='elite'?1:0
  const depth=Math.min(3,r.sector-1)
  const budget=Math.min(6,1+rank+Math.floor((depth+r.diff+rank)/3))
  return {budget,slots:Math.min(4,1+rank+Number(depth+r.diff>=5))}
}
export function equipment(r){
  const {budget,slots}=rigLimits(r),n=r.node
  const random=stream([r.seed,n.id,n.foe,n.kind,r.sector,r.diff,'rig-v1'].join('|'))
  let free=budget
  const selected=[],families=new Set()
  for(const key of random.shuffle(sockets[n.foe])){
    const [price,family]=modulesByKey[key]
    if(price>free||families.has(family))continue
    if(key==='veil'&&(n.rules.includes(6)||r.diff===0&&r.sector===1))continue
    selected.push(key);families.add(family);free-=price
    if(!free||selected.length===slots)break
  }
  return selected
}
export const hasPart=(f,key)=>!!f.rig?.includes(key)
// Volatile diagnostics never change combat RNG or achievements.
export function rigMonitor(c){
  const {r,f}=c
  c.diagnostics={seed:r.seed,node:r.node.id,foe:r.node.foe,difficulty:r.diff,sector:r.sector,
    rank:r.node.kind,...rigLimits(r),assigned:[...f.rig],skills:[...f.skills],started:f.t,
    cost:f.rig.reduce((n,k)=>n+modulesByKey[k][0],0),counts:{},effects:[]}
  c.pulses=f.pulses??={}
}
export function rigPulse(c,key,change){
  const {f,diagnostics:d}=c
  if(!change)return
  d.counts[key]=(d.counts[key]||0)+1
  const entry={t:+f.t.toFixed(3),key,change,phase:f.phase}
  d.effects.push(entry)
  if(d.effects.length>128)d.effects.shift()
  c.onModule?.(entry)
  // Passives act at full frequency. Only the audiovisual cue is sampled.
  if(c.pulses[key]>f.t)return
  c.pulses[key]=f.t+(['read','angle','pivot'].includes(key)?3.5:1)
  const signals=f.signals??={}
  signals[key]=f.t+1.1
  c.signal('module',840,64,modulesByKey[key][2])
}
function chargeRig(c,key,n){
  const m=c.f.brain,before=m.en
  m.en=Math.min(100,before+n)
  rigPulse(c,key,m.en-before)
}
export function rivalContact(c,b,swing,mode){
  const f=c.f,m=f.brain
  if(hasPart(f,'cell'))chargeRig(c,'cell',4)
  if(hasPart(f,'mend')&&f.hp>0&&f.hp<f.max&&m.volley>=3&&
      m.volley>(m.lastMend||0)+2&&(m.mends||0)<2){
    const healed=Math.min(f.max-f.hp,4);f.hp+=healed;m.lastMend=m.volley;m.mends=(m.mends||0)+1
    rigPulse(c,'mend',healed)
  }
  if(swing&&hasPart(f,'edge')&&c.once('gume',5)){
    b.loss+=3;b.crit=true;rigPulse(c,'edge',3)
  }
  if(!mode&&hasPart(f,'spin')&&Math.abs(f.ey-b.y)>.26*f.eh&&c.once('rosca',4)){
    b.spin=b.y>f.ey?-305:305;rigPulse(c,'spin',b.spin)
  }
}
export function rivalFan(c,n){
  const f=c.f
  if(hasPart(f,'dynamo'))chargeRig(c,'dynamo',Math.min(12,n*6))
  for(const key of ['tight','wideFan'])if(hasPart(f,key)){
    const factor=key==='tight'?.68:1.22
    rigPulse(c,key,factor)
    return factor
  }
  return 1
}
export const veilTime=id=>id===3?2.5:2.1
export function veilAlpha(f,id){
  if(!f.cloak)return 1
  const u=clamp(Math.min(f.cloak,veilTime(id)-f.cloak)/.2,0,1)
  return 1-u*u*(3-2*u)
}
