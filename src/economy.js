import {saleStats,logbook,cashFlow} from './ledger.js'
import {economy} from './balance.js'
import {chips,power} from './chips.js'
import {stream,clamp} from './world.js'

export const level=(r,id)=>r.chips[id]||0
export const space=r=>Object.keys(r.chips).length<r.slots
export const canInstall=(r,id)=>level(r,id)?level(r,id)<3:space(r)
export function install(r,id){
  if(!canInstall(r,id))return false
  r.chips[id]=level(r,id)+1
  return true
}
export function repair(r,n){
  const before=r.hp
  r.hp=clamp(r.hp+n,1,r.max)
  logbook(r).healed+=Math.max(0,r.hp-before)
  return r.hp
}
export function offers(r,shop=false){
  const rand=stream(r.node.id+(shop?'shop'+r.reroll:'loot'))
  const strong=['elite','boss','trial','arena','vault'].includes(r.node.kind)
  let bag=chips.filter(x=>(r.rare||![70,78].includes(x.id))&&level(r,x.id)<3)
  const ids=[]
  for(let k=0;k<(shop?4:3);k++){
    const weights=bag.map(x=>{
      const odds=(shop?economy.shop:strong?economy.premium:economy.regular)[x.tier]
      return odds*(level(r,x.id)===2&&!strong&&!shop?.48:level(r,x.id)?economy.repeat:1)*(1+economy.growth*x.tier*Math.min(5,r.sector-1))
    })
    let roll=rand()*weights.reduce((a,b)=>a+b,0)
    let i=0
    while(i<bag.length-1 && (roll-=weights[i])>0)i++
    ids.push(bag.splice(i,1)[0].id)
  }
  return ids
}
const shopBonus=(r,id)=>power(id,level(r,id))
export function price(r,amount){return Math.max(1,Math.round(amount*(1-shopBonus(r,32)/100)))}
export const upgrade=(r,id)=>price(r,Math.ceil(chips[id].cost*(economy.upgrade[chips[id].tier][level(r,id)-1]||1)))
export const offerCost=(r,id)=>level(r,id)?upgrade(r,id):price(r,chips[id].cost)
export const sellValue=(r,id)=>Math.floor(chips[id].cost*level(r,id)*(economy.resale+shopBonus(r,38)/100))
export function service(r,key){
  if(key==='roll')return Math.max(economy.minRoll,price(r,economy.roll+economy.step*r.reroll-shopBonus(r,37)))
  return price(r,key==='slot'?economy.slot+Math.max(0,r.slots-5)*economy.slotStep:economy[key])
}
export function buy(r,action,id=0){
  if(r.phase!=='shop')return false
  const n=level(r,id)
  if(!chips[id])return false
  const orders={
    buy:[offerCost(r,id),r.stock?.includes(id)&&canInstall(r,id),()=>{install(r,id);r.stock[r.stock.indexOf(id)]=-1}],
    sell:[-sellValue(r,id),n>0,()=>delete r.chips[id]],
    up:[upgrade(r,id),n>0&&n<3,()=>install(r,id)],
    roll:[service(r,'roll'),true,()=>{r.reroll++;r.stock=offers(r,true)}],
    heal:[service(r,'heal'),r.hp<r.max,()=>repair(r,30)],
    med:[service(r,'med'),r.med<3,()=>r.med++],
    cell:[service(r,'cell'),r.cell<3,()=>r.cell++],
    slot:[service(r,'slot'),r.slots<10&&r.challenge!==1,()=>r.slots++]
  }
  const [cost,allowed,apply]=orders[action]
  if(!allowed || cost>r.cash)return false
  // Reprice only the approved transaction, removing one real discount at a
  // time. This respects rounding, the reroll floor and concurrent discounts.
  if(action==='sell'){
    const basic=Math.floor(chips[id].cost*n*economy.resale)
    saleStats(r,38,'earned',-cost-basic)
  }else if(level(r,32)||level(r,37)){
    const quote=x=>action==='buy'?offerCost(x,id):action==='up'?upgrade(x,id):service(x,action)
    const plain={...r,chips:{...r.chips,32:0}},first=quote(plain)
    saleStats(r,32,'saved',first-cost)
    if(action==='roll'){plain.chips[37]=0;saleStats(r,37,'saved',quote(plain)-first)}
  }
  cashFlow(r,-cost);r.cash-=cost;apply();return true
}
// Event payloads are fixed before selection. All contracts have a free fallback.
export const events=[
 ['Mercador clandestino','Um comprador precisa de fragmentos do seu casco.',{hp:-16,cash:34},{cash:9}],
 ['Nuvem de plasma','Uma descarga pode ser armazenada ou vendida.',{energy:80},{cash:18}],
 ['Sala de cirurgia','O médico oferece um reforço estrutural.',{cash:-25,max:18,hp:18},{hp:12}],
 ['Túnel de teste','Acelere em troca de uma recompensa.',{hp:-10,cell:2},{energy:25}],
 ['Ninho de drones','Um drone médico está preso nos cabos.',{cash:-28,med:2},{hp:10}],
 ['Dados roubados','O chip corrompido ainda pulsa.',{chip:8,cash:12},{cash:16}],
 ['Bolsa orbital','Troque capacidade por liquidez.',{max:-12,cash:46},{max:5}],
 ['Cabine de clonagem','O espelho parece estar ligado.',{hp:-21,chip:11},{med:1}],
 ['Subestação','A rede aceita reparos em troca de energia.',{energy:-40,hp:42},{energy:35}],
 ['Cofre antigo','Um pulso de energia rompe o lacre.',{energy:-55,cash:36},{cash:13}],
 ['Leilão do cais','Dê um lance no módulo de expansão.',{cash:-48,slot:1},{cash:12}],
 ['Câmara fria','Gelo sintético para o próximo ataque.',{cash:-30,chip:3},{hp:11}],
 ['Prisma quebrado','Conserte a lente ou guarde as peças.',{hp:-8,chip:52},{cash:19}],
 ['Oficina móvel','O mecânico aceita pagamento imediato.',{cash:-31,hp:52},{med:1}],
 ['Vetor fantasma','O protótipo armazena memórias de golpes.',{chip:60,max:-8},{energy:50}],
 ['Vírus benevolente','Um algoritmo oferece um pacto.',{chip:39,hp:35},{cash:14}],
 ['Frequência lunar','Sintonize uma onda de energia rara.',{chip:20,cash:-32},{cell:1}],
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
  const hp=r.hp
  for(const [k,v] of Object.entries(e)){
    if(k==='chip')install(r,v)
    else if(k==='slot')r.slots++
    else r[k]+=v
  }
  repair(r,0)
  cashFlow(r,e.cash||0);logbook(r).healed+=Math.max(0,r.hp-hp)
  r.energy=Math.min(100,r.energy)
  return true
}
