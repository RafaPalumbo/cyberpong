import {MAX_BALLS} from './dimensions.js'
// One ledger per serve, two independent sides. Store plain data so a
// checkpoint never breaks the link between a parent and its copies.
export const echoes={
  lifespan:5.6,bounces:3,first:.32,falloff:.57,cap:.58,maxCharge:6,chainFirst:.42,chainDecay:.18,chainSupport:.17,
  // Pure trajectory/damage modifiers can affect a returned copy. Economic,
  // resource, status, duplication and combo events require the real ball.
  passives:new Set([0,1,4,6,8,9,13,14,39,42,43,44,45,46,47,49,51,52,53,57,59,62,67])
}
const ledger=()=>({hits:[],count:0,spent:0,base:0,charge:0,blocked:false})
export const newVolley=()=>({player:ledger(),rival:ledger()})
export function relay(c,ours){
  const side=ours?c.f.wave.player:c.f.wave.rival
  if(side.charge>=echoes.maxCharge)return
  side.charge+=2
  if(ours)c.gain(2)
  else c.f.brain.en=Math.min(100,c.f.brain.en+2)
}
// The boss and player use the same base curve. Reação em Cadeia expands the
// ceiling, with extra headroom for multi-chip builds, never per ball.
export function echoPreview(c,b,ours){
  const side=ours?c.f.wave.player:c.f.wave.rival
  const amount=ours?b.damage:b.loss
  if(side.blocked)return {applied:0,base:side.base}
  const power=ours?c.power(67)/100:0
  const support=power?Math.min(3,[60,61,66,69,70].filter(id=>c.lv(id)).length):0
  const base=Math.min(9999,Math.max(1,amount))
  const peak=Math.max(side.base,base)
  const budget=Math.round(peak*(echoes.cap+power*(1+support*echoes.chainSupport)))
  const decay=echoes.falloff+power*echoes.chainDecay
  // Add only the change in the value of this volley. Weaker early arrivals
  // cannot devalue a later, empowered shot. Keep at most one court of samples.
  const hits=[...(side.hits||[]),base].sort((a,b)=>b-a).slice(0,MAX_BALLS)
  const raw=hits.reduce((sum,n,i)=>sum+n*decay**i,0)*(echoes.first+power*echoes.chainFirst)
  const applied=Math.max(0,Math.min(budget,Math.round(raw))-side.spent)
  return {applied,base:peak,hits}
}
export function echoHit(c,b,ours){
  const side=ours?c.f.wave.player:c.f.wave.rival
  if(side.blocked)return 0
  const {applied,base,hits}=echoPreview(c,b,ours)
  side.hits=hits
  side.base=base
  side.count++
  side.spent+=applied
  return applied
}
