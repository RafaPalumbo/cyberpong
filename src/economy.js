import {chips} from './chips.js'
import {stream,clamp} from './world.js'

export const level=(r,id)=>r.chips[id]||0
export const space=r=>Object.keys(r.chips).length<r.slots
export const canInstall=(r,id)=>level(r,id)?level(r,id)<3:space(r)
export function install(r,id){
  if(!canInstall(r,id))return false
  r.chips[id]=level(r,id)+1
  return true
}
export const repair=(r,n)=>r.hp=clamp(r.hp+n,1,r.max)
export function offers(r,shop=false){
  const rand=stream(r.node.id+(shop?'shop'+r.reroll:'loot'))
  const strong=['elite','boss','trial','arena'].includes(r.node.kind)
  let bag=chips.filter(x=>(r.rare||![70,78].includes(x.id))&&level(r,x.id)<3)
  const ids=[]
  for(let k=0;k<(shop?4:3);k++){
    const weights=bag.map(x=>{
      const odds=(strong||shop?[16,20,24,15,7,9]:[36,28,20,9,3,4])[x.tier]
      return odds*(level(r,x.id)?2:1)*(1+.12*x.tier*Math.min(5,r.sector-1))
    })
    let roll=rand()*weights.reduce((a,b)=>a+b,0)
    let i=0
    while(i<bag.length-1 && (roll-=weights[i])>0)i++
    ids.push(bag.splice(i,1)[0].id)
  }
  return ids
}
export function price(r,amount){return Math.max(1,Math.round(amount*(1-level(r,32)*.1)))}
export const upgrade=(r,id)=>price(r,Math.ceil(chips[id].cost*.62)*level(r,id))
export const sellValue=(r,id)=>Math.floor(chips[id].cost*level(r,id)*(.45+level(r,38)*.15))
export function buy(r,action,id=0){
  if(r.phase!=='shop')return false
  const n=level(r,id)
  const item=chips[id]
  const orders={
    buy:[price(r,item.cost),r.stock.includes(id)&&canInstall(r,id),()=>{install(r,id);r.stock[r.stock.indexOf(id)]=-1}],
    sell:[-sellValue(r,id),n>0,()=>delete r.chips[id]],
    up:[upgrade(r,id),n>0&&n<3,()=>install(r,id)],
    roll:[price(r,12+6*r.reroll-5*level(r,37)),true,()=>{r.reroll++;r.stock=offers(r,true)}],
    heal:[price(r,18),r.hp<r.max,()=>repair(r,30)],
    med:[price(r,22),r.med<3,()=>r.med++],
    cell:[price(r,19),r.cell<3,()=>r.cell++],
    slot:[price(r,60+(r.slots-5)*20),r.slots<10&&r.challenge!==1,()=>r.slots++]
  }
  const [cost,allowed,apply]=orders[action]
  if(!allowed || cost>r.cash)return false
  r.cash-=cost;apply();return true
}
// Event payloads are fixed before selection. All contracts have a free fallback.
export const events=[
 ['Mercador clandestino','Um comprador precisa de fragmentos do seu casco.',{hp:-16,cash:48},{cash:9}],
 ['Nuvem de plasma','Uma descarga pode ser armazenada ou vendida.',{energy:80},{cash:18}],
 ['Sala de cirurgia','O médico oferece um reforço estrutural.',{cash:-25,max:18,hp:18},{hp:12}],
 ['Túnel de teste','Acelere em troca de uma recompensa.',{hp:-10,cell:2},{energy:25}],
 ['Ninho de drones','Um drone médico está preso nos cabos.',{cash:-16,med:2},{hp:10}],
 ['Dados roubados','O chip corrompido ainda pulsa.',{chip:8,cash:30},{cash:16}],
 ['Bolsa orbital','Troque capacidade por liquidez.',{max:-12,cash:65},{max:5}],
 ['Cabine de clonagem','O espelho parece estar ligado.',{hp:-21,chip:11},{med:1}],
 ['Subestação','A rede aceita reparos em troca de energia.',{energy:-40,hp:42},{energy:35}],
 ['Cofre antigo','Um pulso de energia rompe o lacre.',{energy:-55,cash:60},{cash:13}],
 ['Leilão do cais','Dê um lance no módulo de expansão.',{cash:-35,slot:1},{cash:12}],
 ['Câmara fria','Gelo sintético para o próximo ataque.',{cash:-18,chip:3},{hp:11}],
 ['Prisma quebrado','Conserte a lente ou guarde as peças.',{hp:-8,chip:52},{cash:19}],
 ['Oficina móvel','O mecânico aceita pagamento imediato.',{cash:-22,hp:52},{med:1}],
 ['Vetor fantasma','O protótipo armazena memórias de golpes.',{chip:60,max:-8},{energy:50}],
 ['Vírus benevolente','Um algoritmo oferece um pacto.',{chip:39,hp:35},{cash:14}],
 ['Frequência lunar','Sintonize uma onda de energia rara.',{chip:20,cash:-23},{cell:1}],
 ['Estoque pirata','Sacrifique blindagem por suprimentos.',{max:-9,med:2,cell:1},{cash:17}],
 ['Estação abandonada','Remova a última bateria ou faça manutenção.',{chip:21},{hp:23}],
 ['Núcleo instável','A singularidade exige uma descarga total.',{energy:-75,chip:70},{cash:21}]
]
export const units={cash:'CR',hp:'integridade',max:'vida máx.',slot:'slot',cell:'célula',med:'kit',energy:'energia'}
export function validEvent(r,e){
  return Object.entries(e).every(([k,v])=>k==='chip'?canInstall(r,v):k==='slot'?r.slots<10&&r.challenge!==1:
    k==='max'?r.max+v>=40:k==='hp'?r.hp+v>0:r[k]+v>=0)
}
export function trade(r,e){
  if(!validEvent(r,e))return false
  for(const [k,v] of Object.entries(e)){
    if(k==='chip')install(r,v)
    else if(k==='slot')r.slots++
    else r[k]+=v
  }
  repair(r,0);r.energy=Math.min(100,r.energy)
  return true
}
