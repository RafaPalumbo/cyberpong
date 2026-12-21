// Persistent counters, not a replay. Size is bounded by the catalogue, even in endless.
export const emptyBook=(partial=false)=>({partial,seconds:0,dealt:0,taken:0,peak:0,healed:0,
  earned:0,spent:0,copies:0,bosses:0,foes:{},parts:{}})
export const logbook=r=>r.book??=emptyBook(true)
export function tally(r,id,key='uses',n=1){
  if(!(n>0))return
  const p=logbook(r).parts[id]??={}
  p[key]=(p[key]||0)+n
}
export function cashFlow(r,amount){
  const book=logbook(r)
  if(amount>0)book.earned+=amount
  else book.spent-=amount
}
export function impactBand(b,id,before){
  if(!b||b.clone||!(b.damage>before))return
  ;(b.bands??=[]).push([id,Math.round(before),Math.round(b.damage)])
}
// Tag increments at the point they occur. Only settle the part of each
// interval actually applied to HP. A defended ball discards its intervals.
export function payImpact(r,b,applied){
  const book=logbook(r)
  book.peak=Math.max(book.peak,applied)
  if(b.clone)return
  for(const [id,start,end] of b.bands||[])tally(r,id,'damage',Math.min(applied,end)-start)
}
export function invokeChip(c,id,fn,value,b){
  const {r,f}=c
  const hp=r.hp,foe=f.hp,energy=r.energy,guard=f.shields,cash=r.cash,damage=b?.damage
  if(fn(c,value,b)===false)return false
  tally(r,id)
  tally(r,id,'damage',foe-f.hp)
  tally(r,id,'healed',r.hp-hp)
  tally(r,id,'energy',r.energy-energy)
  tally(r,id,'shields',f.shields-guard)
  tally(r,id,'earned',r.cash-cash)
  impactBand(b,id,damage)
  return true
}
export function saleStats(r,id,key,n){
  if(n>0){tally(r,id);tally(r,id,key,n)}
}
