// Fractional rendering only. The simulation retains its own HP pool and precision.
const cells=10
export function segments(hp,max){
  const filled=cells*hp/Math.max(1,max)
  return Array.from({length:cells},(_,i)=>Math.max(0,Math.min(1,filled-i)))
}
export function rail(id,label){
  return `<div><b>${label}</b><span id="${id}-guards" class="guards"></span></div>
  <div role="meter" aria-label="Integridade de ${label}" aria-valuemin="0" class="rail" id="${id}">${Array.from({length:cells},(_,i)=>`<i id="${id}-${i}"><u></u><s></s></i>`).join('')}</div>`
}
export function updateRail(id,hp,max,guards,barrier=false,critical=false){
  const root=document.getElementById(id),state=root.dataset
  const armor=guards+(barrier?'B':'')
  if(state.armor!==armor){
    state.armor=armor
    const pips=document.getElementById(id+'-guards')
    pips.innerHTML=(barrier?'<i class="field"></i>':'')+'<i></i>'.repeat(guards)
    pips.setAttribute?.('aria-label',guards+' escudos'+(barrier?' e barreira':''))
  }
  if(+state.hp===hp&&+state.max===max)return
  const last=+state.hp
  state.hp=hp;state.max=max
  root.setAttribute?.('aria-valuemax',max);root.setAttribute?.('aria-valuenow',hp)
  root.classList.toggle('low',hp<=max/4)
  root.classList.toggle('impact',critical&&last>hp)
  const before=segments(last,max)
  const still=document.body?.classList?.contains?.("still")
  segments(hp,max).forEach((v,i)=>{
    if(v===before[i])return
    const cell=document.getElementById(id+'-'+i)
    if(!cell.children?.length)return
    const [trail,fill]=cell.children
    fill.style.width=trail.style.width=v*100+'%'
    cell.classList.toggle('broken',!v&&before[i]>0)
    if(still)return
    if(last<hp)fill.animate?.([{background:'#fff'},{background:'#88ff75',offset:.3},{}],530)
    if(last>hp){
      trail.animate?.([{width:before[i]*100+'%',opacity:1},{opacity:1,offset:.3},{width:v*100+'%',opacity:0}],critical?580:390)
    }
  })
}
