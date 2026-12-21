import {MAX_BALLS} from './dimensions.js'
// Energy is per serve. Damage and group shields are per enemy launch. A
// checkpoint never breaks the link between a parent and its copies.
export const echoes={
  lifespan:5.6,bounces:3,first:.32,falloff:.57,cap:.58,maxCharge:6,
  // Pure trajectory/damage modifiers can affect a returned copy. Economic,
  // resource, status, duplication and combo events require the real ball.
  passives:new Set([0,1,4,6,8,9,13,14,39,42,43,44,45,46,47,49,51,52,53,57,59,62])
}
const ledger=()=>({hits:[],count:0,spent:0,base:0,charge:0,blocked:false})
export const newVolley=()=>({player:ledger(),rival:ledger()})
export function echoSide(f,b,ours){
  const pair=f.wave.groups?.[b.group]??f.wave
  return ours?pair.player:pair.rival
}
export function beginSalvo(f){
  const groups=f.wave.groups??={}
  // Reap only completed launches. A second burst cannot erase active caps.
  for(const id of Object.keys(groups)){
    if(!f.balls.some(b=>b.group===+id)&&!f.pending.some(b=>b.group===+id))delete groups[id]
  }
  const group=f.serial+1
  groups[group]=newVolley()
  return group
}
export function relay(c,ours){
  const side=ours?c.f.wave.player:c.f.wave.rival
  if(side.charge>=echoes.maxCharge)return
  side.charge+=2
  if(ours)c.gain(2)
  else c.f.brain.en=Math.min(100,c.f.brain.en+2)
}
// The diminishing budget applies equally to enemy shots and reflected echoes.
export function echoPreview(c,b,ours){
  const side=echoSide(c.f,b,ours)
  const amount=ours?b.damage:b.loss
  if(side.blocked)return {applied:0,base:side.base}
  const base=Math.min(9999,Math.max(1,amount))
  const peak=Math.max(side.base,base)
  const budget=Math.round(peak*echoes.cap)
  const decay=echoes.falloff
  // Add only the change in the value of this volley. Weaker early arrivals
  // cannot devalue a later, empowered shot. Keep at most one court of samples.
  const hits=[...(side.hits||[]),base].sort((a,b)=>b-a).slice(0,MAX_BALLS)
  const raw=hits.reduce((sum,n,i)=>sum+n*decay**i,0)*echoes.first
  const applied=Math.max(0,Math.min(budget,Math.round(raw))-side.spent)
  return {applied,base:peak,hits}
}
export function echoHit(c,b,ours){
  const side=echoSide(c.f,b,ours)
  if(side.blocked)return 0
  const {applied,base,hits}=echoPreview(c,b,ours)
  side.hits=hits
  side.base=base
  side.count++
  side.spent+=applied
  return applied
}
