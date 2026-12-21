// Read-only instrument. Battle owns all energy, activation and cost calculations.
export const chargeFace=()=>`<span id="reactor">
  <svg viewBox="0 0 44 44" aria-hidden="true" fill="none" stroke="currentColor">
    <circle id="surge" cx="22" cy="22" r="20" opacity="0" stroke-width="1.5"/>
    <g fill="currentColor" stroke="none">
      <circle cx="22" cy="22" r="5.7"/>
      ${[0,120,240].map(angle=>`<path transform="rotate(${angle} 22 22)" d="M4 18C7 6 18 0 31 5L27 12C18 9 11 12 4 18Z"/>`).join('')}
    </g>
  </svg>
  <span class="drive-info"><span><b id="trigger"></b><small id="reserves"></small></span>
    <span class="conduit" aria-hidden="true"><i id="energy"></i><i class="ribs"></i>
      <i id="front"><i></i><i></i><i></i><i></i></i></span>
  </span></span>`

export function chargeState(c){
  const {energy}=c.r,cost=c.cost,full=energy>=cost
  const mode=c.f.armed?'armed':full?'ready':energy>=cost*.65?'high':'charging'
  return {energy,cost,full,mode,drives:c.f.drives,fraction:Math.min(1,energy/cost)}
}

export class DriveGauge {
  constructor(c,doc,notify,still){
    this.nodes=Object.fromEntries(['reactor','energy','front','trigger','reserves','surge'].map(id=>[id,doc.getElementById(id)]))
    this.notify=notify
    this.still=still
    this.sync(c)
  }
  sync(c){
    const prev=this.prior
    if(prev&&prev.energy===c.r.energy&&prev.cost===c.cost&&prev.drives===c.f.drives&&(prev.mode==='armed')===!!c.f.armed)return
    const next=chargeState(c)
    this.prior=next
    const {mode,energy:en,full,cost,fraction}=next
    const {reactor,energy,trigger,reserves,front,surge}=this.nodes
    const fired=prev&&next.drives>prev.drives
    const gained=prev&&full&&(!prev.full||fired)&&!c.f.end
    reactor.dataset.mode=mode
    reactor.style.setProperty?.('--flux',String(fraction))
    trigger.textContent=mode==='armed'?'Overdrive armado':'Overdrive'
    reserves.textContent=full?(en>cost?'+'+(en-cost)+' EN':''):en+' de '+cost
    const ratio=v=>'scaleX('+v+')'
    const width=fraction*100+'%'
    energy.style.transform=ratio(fraction)
    front.style.left=width
    if(gained)this.notify('charged')
    if(this.still())return
    const timing={duration:180,easing:'cubic-bezier(.2,.72,.25,1)'}
    if(fired){
      // Volt can retain a surplus. Display the debit before any same-frame refund.
      const residual=Math.max(0,(prev.energy-cost)/cost)
      const discharge={duration:240+cost*1.6,easing:'ease-in-out'}
      const path=[1,residual,fraction].map((v,i)=>({v,offset:[0,.57,1][i]}))
      energy.animate?.(path.map(({v,offset})=>({transform:ratio(v),offset})),discharge)
      front.animate?.(path.map(({v,offset})=>({left:v*100+'%',offset})),discharge)
      reactor.animate?.([{filter:'brightness(2.15)'},{filter:'brightness(1)'}],discharge)
    }else if(prev&&fraction!==prev.fraction){
      energy.animate?.([{transform:ratio(prev.fraction)},{transform:ratio(fraction)}],timing)
      front.animate?.([{left:prev.fraction*100+'%'},{left:width}],timing)
    }
    if(gained){
      const pulse={duration:465,delay:fired?320:80,easing:'ease-out'}
      reactor.animate?.([{filter:'brightness(1)'},{filter:'brightness(1.75)',offset:.34},{filter:'brightness(1)'}],pulse)
      surge.animate?.([{opacity:1,transform:'scale(.87)'},{opacity:0,transform:'scale(1.43)'}],pulse)
    }
  }
}
