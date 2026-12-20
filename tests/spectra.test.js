import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {newRun,route,pads} from '../src/world.js'
import {advance} from '../src/progress.js'
import {LEFT,STEP} from '../src/physics.js'

function fight(r=newRun('FIRST',3),foe=0){
  r.chips={}
  r.node={...route(r)[r.step][0],kind:'fight',foe,rules:[]}
  r.phase='fight'
  return new Battle(r)
}

// Set up an inbound contact, then let Swing, collision and the copy queue run.
function contact(c,b=ball(LEFT+1,c.f.y,-580,0)){
  const f=c.f, before=f.perfect
  f.balls=[b]
  f.stop=f.cd=0
  c.press()
  c.step(STEP)
  assert.equal(f.perfect,before+1)
  assert.equal(f.pending.length,0)
  assert.equal(f.spectraUsed,true)
  assert.deepEqual(f.copyCounts,{Spectra:1})
  return f.balls.map(x=>x.source||'main')
}
function spent(){
  const c=fight()
  assert.deepEqual(contact(c),['main','Spectra'])
  return c
}
test('Spectra sem chips 1 • o primeiro Perfect consome a passiva antes de criar a segunda bola',()=>{
  const c=fight()
  assert.equal(pads[3][6],'O primeiro Perfect Hit de cada combate duplica a bola. Ativação única por combate.')
  assert.equal(c.f.spectraUsed,false)
  const enqueue=c.queueCopies
  let calls=0
  c.queueCopies=function(b,n,source){
    assert.equal(this.f.spectraUsed,true)
    assert.equal(source,'Spectra')
    assert.equal(n,1)
    calls++
    return enqueue.call(this,b,n,source)
  }
  assert.deepEqual(contact(c),['main','Spectra'])
  assert.equal(calls,1)
})
test('Spectra sem chips 2 • segundo Perfect da mesma bola após a devolução',()=>{
  const c=spent(),b=c.f.balls[0]
  c.returnBall(b)
  Object.assign(b,{x:LEFT+1,y:c.f.y,vx:-580,vy:0})
  assert.deepEqual(contact(c,b),['main'])
})
for(const [i,label,ours] of [[3,'receber',false],[4,'causar',true]]){
  test('Spectra sem chips '+i+' • Perfect depois de '+label+' dano',()=>{
    const c=spent(),before=(ours?c.f:c.r).hp
    const b=ball(ours?968:-8,140,ours?420:-420,0)
    b.damage=b.loss=9
    c.f.balls=[b];c.f.stop=0
    c.step(STEP)
    assert.ok((ours?c.f:c.r).hp<before)
    assert.deepEqual(contact(c),['main'])
  })
}
test('Spectra sem chips 5 • perder todas as bolas e rebater o novo saque',()=>{
  const c=spent(),f=c.f
  f.balls.length=0
  for(let k=0;k<3/STEP&&!f.balls.length;k++)c.step(STEP)
  assert.equal(f.balls.length,1)
  const serve=f.balls[0]
  while(serve.x>LEFT+14&&f.t<5)c.step(STEP,{y:serve.y})
  assert.deepEqual(contact(c,serve),['main'])
})
// Case 6 runs through the pause / resume buttons in release.test.js.
test('Spectra sem chips 7 • a próxima luta contra outro adversário libera uma nova cópia',()=>{
  const c=spent(),r=c.r
  advance(r)
  const next=fight(r,1)
  assert.notEqual(next.f,c.f)
  assert.equal(next.f.spectraUsed,false)
  assert.deepEqual(contact(next),['main','Spectra'])
  assert.deepEqual(contact(next),['main'])
})
test('Uma restauração com flag desatualizada respeita o histórico do próprio combate',()=>{
  for(const field of ['perfect','copyCounts']){
    const c=spent()
    c.f.spectraUsed=false
    if(field==='perfect')c.f.copyCounts={}
    else c.f.perfect=0
    const loaded=new Battle(JSON.parse(JSON.stringify(c.r)))
    assert.equal(loaded.f.spectraUsed,true)
    loaded.hit(ball(LEFT+1,240,-450,0),240,true,true)
    assert.equal(loaded.f.pending.length,0)
  }
})
test('Spectra em uma run nova não ganha uma segunda fonte de cópias no kit inicial',()=>{
  const r=newRun('FIRST',3)
  r.node=route(r)[0][0]
  const c=new Battle(r)
  assert.deepEqual(r.chips,{67:1})
  c.random=()=>0
  assert.deepEqual(contact(c),['main','Spectra'])
  for(let k=0;k<10;k++)assert.deepEqual(contact(c),['main'])
})
