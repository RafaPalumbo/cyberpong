// Build switch. Never read from or persisted to player profiles.
export const releasePolicy={development:true}
export const padLocks=['','win0','win1','win2','win3']
export const levelLocks=['','','','','']
export function ready(p,key){
  if(!key||releasePolicy.development)return true
  if(key.startsWith('win')){
    const id=Number(key.slice(3))
    return !!p.clears?.[id]&&ready(p,padLocks[id])
  }
  return !!p[key]
}
export function awardClear(p,r){
  if(r.sector===3&&r.node.kind==='boss'&&r.fight?.end==='win'){
    const clears=p.clears??={}
    clears[r.pad]=true
  }
}
