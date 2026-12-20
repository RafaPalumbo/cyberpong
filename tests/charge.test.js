import {test} from 'node:test'
import assert from 'node:assert/strict'
import {newRun,route} from '../src/world.js'
import {Battle,ball} from '../src/combat.js'
import {DriveGauge,chargeState} from '../src/charge.js'
import {Sound} from '../src/audio.js'

function match(pad=0,chips={}){
  const r=newRun('REACTOR',pad)
  r.chips=chips
  r.node=route(r)[0][0]
  return new Battle(r)
}
function mount(c,still=false){
  const elements={},anim=[],events=[]
  const doc={getElementById:id=>elements[id]={dataset:{},style:{setProperty(k,v){this[k]=v}},
    animate:(frames,timing)=>anim.push({id,frames,timing})}}
  const gauge=new DriveGauge(c,doc,event=>events.push(event),()=>still)
  return {...elements,anim,events,sync:()=>gauge.sync(c)}
}
test('A carga do HUD acompanha o custo real de cada modelo sem alterar a partida',()=>{
  for(let pad=0;pad<5;pad++){
    const c=match(pad)
    const hud=mount(c)
    for(let i=0;i<=100;i++){
      c.r.energy=i
      const before=JSON.stringify(c.r)
      hud.sync()
      assert.equal(JSON.stringify(c.r),before)
      assert.equal(hud.energy.style.transform,'scaleX('+Math.min(1,i/c.cost)+')')
      assert.equal(hud.reactor.dataset.mode,i>=c.cost?'ready':i>=c.cost*.65?'high':'charging')
      assert.equal(hud.trigger.textContent,i>=c.cost?'Overdrive pronto':'Overdrive')
      assert.equal(hud.events.length,Number(i>=c.cost))
    }
  }
})
test('Armar, cancelar e retomar não repetem o aviso. A nova carga toca uma vez',()=>{
  const c=match(),hud=mount(c)
  c.gain(100);hud.sync()
  c.f.balls=[ball(450,240,-500,0)]
  c.drive();hud.sync()
  assert.equal(hud.trigger.textContent,'Overdrive armado')
  assert.equal(c.r.energy,100)
  assert.deepEqual(mount(c).events,[])
  c.drive();hud.sync()
  assert.equal(hud.trigger.textContent,'Overdrive pronto')
  assert.deepEqual(mount(c).events,[])
  c.drive();hud.sync()
  c.hit(c.f.balls[0],240,true,true);hud.sync()
  assert.equal(c.f.drives,1)
  assert.equal(c.r.energy,0)
  assert.equal(chargeState(c).mode,'charging')
  c.gain(100);hud.sync();hud.sync()
  assert.deepEqual(hud.events,['charged','charged'])
})
test('A descarga distingue saldo da Volt e reembolso imediato do Quantum Loop III',()=>{
  for(const [pad,chips,balance,end] of [[2,{},.25,.25],[0,{20:3},0,.52]]){
    const c=match(pad,chips)
    c.gain(100)
    const hud=mount(c)
    assert.equal(hud.reserves.textContent,pad===2?'+20 EN':'')
    c.f.balls=[ball(200,240,600,45)]
    c.drive();hud.sync()
    assert.equal(c.r.energy/c.cost,end)
    const frames=hud.anim.find(a=>a.id==='energy').frames
    assert.deepEqual(frames.map(k=>k.transform),[1,balance,end].map(n=>'scaleX('+n+')'))
    assert.deepEqual(hud.events,[])
  }
})
test('Redução de movimento mantém leitura, som e disparo sem animar',()=>{
  const c=match(),hud=mount(c,true)
  c.gain(100);hud.sync()
  c.f.balls=[ball(200,240,600,45)]
  c.drive();hud.sync()
  assert.deepEqual(hud.events,['charged'])
  assert.equal(hud.energy.style.transform,'scaleX(0)')
  assert.deepEqual(hud.anim,[])
  c.f.end=true;c.gain(100);hud.sync()
  assert.deepEqual(hud.events,['charged'])
})
test('O sinal de carga tem três notas ascendentes no canal de efeitos e respeita o silêncio',()=>{
  const sound=new Sound({muted:false}),notes=[]
  sound.ctx={currentTime:3};sound.sfx={}
  sound.note=(bus,osc,hz,end,d,v,t)=>{assert.equal(bus,sound.sfx);if(osc==='sine')notes.push([t,end])}
  sound.play('charged')
  assert.equal(notes.length,3)
  for(let i=1;i<3;i++)assert.ok(notes[i][0]>notes[i-1][0]&&notes[i][1]>notes[i-1][1])
  sound.opts.muted=true;sound.ctx.currentTime++;sound.play('charged')
  assert.equal(notes.length,3)
})
