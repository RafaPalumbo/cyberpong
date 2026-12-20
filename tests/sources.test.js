import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {newRun,route,pads,enemies,mods} from '../src/world.js'
import {chips,describe,power} from '../src/chips.js'
import {LEFT,RIGHT,STEP,MAX_BALLS,integrate} from '../src/physics.js'
import {pilots,posture,footwork} from '../src/rival.js'

function arena(pad=3,installed,foe=0){
  const r=newRun('SPECTRA',pad,2)
  r.node={...route(r)[0][0],foe,rules:[],kind:foe>=15?'boss':'fight'}
  if(installed)r.chips=installed
  return new Battle(r)
}
const serve=()=>ball(LEFT+1,240,-580,0)
const perfect=(c,b=serve())=>{c.hit(b,240,true,true);return b}
const count=c=>c.f.pending.map(b=>b.source)
const resume=c=>new Battle(JSON.parse(JSON.stringify(c.r)))
test('Spectra sem chip, uma vez no duelo mesmo após ponto, nova bola e restauração antiga',()=>{
  let c=arena(3,{})
  c.hit(serve(),240,true,false)
  assert.equal(c.f.spectraUsed,false)
  const b=perfect(c)
  assert.deepEqual(count(c),['Spectra'])
  c.point(b,true)
  c.f.pending.length=0;c.f.balls=[];c.f.stop=0;c.f.serve=0;c.step(STEP)
  assert.equal(c.f.balls.length,1)
  c=resume(c)
  perfect(c,c.f.balls[0])
  delete c.f.spectraUsed
  c=resume(c)
  perfect(c)
  assert.equal(c.f.perfect,3)
  assert.deepEqual(count(c),[])
  assert.deepEqual(c.f.copyCounts,{Spectra:1})
  delete c.r.fight
  c=new Battle(c.r)
  perfect(c)
  assert.deepEqual(count(c),['Spectra'])
})
test('Spectra com Dual Core adquirido ou salvo mantém as fontes independentes',()=>{
  const c=resume(arena(3,{60:1}))
  assert.equal(c.r.chips[60],1)
  c.random=()=>.54999
  perfect(c);perfect(c)
  assert.deepEqual(count(c),['Spectra','Dual Core','Dual Core'])
  assert.equal(c.f.volleyLabel,'Dual Core')
  c.random=()=>.55;perfect(c)
  assert.equal(c.f.pending.length,3)
  c.f.lock=2;c.f.muted=60;c.random=()=>0
  perfect(c)
  assert.equal(c.f.pending.length,3)
  assert.equal(c.f.perfect,4)
})
test('Dual Core em 100 amostras estratificadas por nível respeita a parte inteira e a fração',()=>{
  for(let n=1;n<=3;n++){
    const c=arena(0,{60:n})
    for(let i=0;i<100;i++){
      c.random=()=>(i+.5)/100
      c.hit(serve(),240,true,false)
      assert.equal(c.f.pending.length,0)
      perfect(c);c.f.pending.length=0
    }
    assert.equal(c.f.copyCounts['Dual Core'],power(60,n))
    assert.match(describe(60,n),new RegExp((power(60,n)%100)+'%'))
  }
})
test('colisão real repetida no mesmo lado não renova Perfect, Swing nem ataque rival',()=>{
  const c=arena(3,{69:1}),b=serve()
  c.press();integrate(c,b,STEP)
  assert.deepEqual(count(c),['Tempestade','Spectra'])
  perfect(c,b);assert.equal(c.f.perfect,1)
  c.f.loaded='burst';b.x=RIGHT-1;integrate(c,b,STEP)
  c.f.loaded='split';c.returnBall(b)
  assert.equal(c.f.loaded,'split')
  assert.deepEqual(count(c),['Tempestade','Spectra','Salva','Salva'])
  perfect(c,b)
  assert.equal(c.f.perfect,2)
  assert.equal(c.f.copyCounts.Spectra,1)
})
test('Fork conta defesas da principal no duelo. Tempestade exige contato com Swing',()=>{
  const c=arena(1,{61:2,69:1})
  c.press()
  for(let i=0;i<3;i++)c.hit(serve(),240,false,false)
  assert.deepEqual(count(c),[])
  c.hit(serve(),240,true,false)
  const replica=c.f.pending[0]
  c.returnBall(replica);perfect(c,replica)
  assert.equal(c.f.hits,4)
  assert.deepEqual(count(c),['Fork','Fork','Tempestade'])
  for(let i=0;i<4;i++)c.hit(serve(),240,false,false)
  assert.equal(c.f.copyCounts.Fork,4)
})
test('Cluster dispara no lançamento da principal, armado ou imediato, nunca nas réplicas',()=>{
  for(const armed of [true,false]){
    const c=arena(3,{66:1})
    c.r.energy=100
    const b=serve();c.f.balls=[b]
    if(armed)c.drive()
    perfect(c,b)
    if(!armed)c.drive()
    assert.deepEqual(count(c),['Spectra','Cluster','Cluster','Cluster'])
    c.f.balls.push(...c.f.pending.splice(0))
    c.r.energy=100;c.drive()
    assert.equal(c.f.pending.length,0)
    assert.equal(c.f.copyCounts.Cluster,3)
  }
})
test('Singularity exige quatro famílias ativas e não reinicia a recarga ao salvar',()=>{
  let c=arena(3,{0:1,10:1,20:1,70:1})
  c.f.muted=10;c.f.lock=1;perfect(c)
  assert.deepEqual(count(c),['Spectra'])
  c.f.lock=0;perfect(c)
  c=resume(c);c.f.t=1.499;perfect(c)
  assert.equal(c.f.copyCounts.Singularity,2)
  c.f.t=1.5;perfect(c)
  assert.deepEqual(c.f.copyCounts,{Spectra:1,Singularity:4})
})
test('todas as raquetes, chips nos três níveis e regras de arena têm fontes explícitas',()=>{
  for(const [id] of pads.entries()){
    const c=arena(id,{})
    perfect(c)
    assert.deepEqual(count(c),id===3?['Spectra']:[])
  }
  for(const {id,name} of chips)for(let level=1;level<=3;level++){
    const c=arena(0,{[id]:level}),b=serve()
    c.random=()=>0;c.f.hits=3;c.f.balls=[b];c.r.energy=100
    c.press();perfect(c,b);c.drive()
    const total=id===60?Math.ceil(power(id,level)/100):[61,66,69].includes(id)?power(id,level):0
    assert.deepEqual(count(c),Array(total).fill(name),name)
  }
  for(const [id] of mods.entries()){
    const c=arena(0,{}),b=ball(479,128,600,0)
    c.f.rules=[id];integrate(c,b,STEP);perfect(c)
    assert.deepEqual(count(c),[])
  }
})
test('os 21 rivais só multiplicam na devolução principal preparada para Fragmentar ou Salva',()=>{
  for(const {id,pattern} of enemies)for(const key of new Set([...pattern,'split','burst','surge'])){
    const c=arena(0,{},id)
    c.f.loaded=key
    const copy=Object.assign(serve(),{clone:true,contacts:0})
    c.returnBall(copy)
    assert.equal(c.f.loaded,key)
    assert.deepEqual(count(c),[])
    c.returnBall(serve());c.returnBall(serve())
    assert.deepEqual(count(c),key==='split'?['Fragmentar']:key==='burst'?['Salva','Salva']:[])
  }
})
test('sinergia completa, origem por cópia, saturação e barreira contra recursão',()=>{
  const c=arena(3,{0:1,10:1,20:1,60:3,61:3,66:3,69:3,70:3})
  c.random=()=>0;c.r.energy=100;c.f.hits=3;c.f.balls=[serve()]
  c.drive();perfect(c,c.f.balls[0])
  assert.deepEqual(c.f.copyCounts,{Fork:3,Tempestade:3,Spectra:1,'Dual Core':2,Singularity:7,Cluster:7})
  for(const b of c.f.pending){
    assert.ok(b.source&&b.clone&&!b.copies&&!b.origins)
    c.returnBall(b);perfect(c,b)
  }
  assert.equal(c.f.hits,4)
  assert.equal(c.f.pending.length,23)
  c.r.energy=100;c.f.hits=7;c.f.t=2;c.f.armed=true;perfect(c)
  assert.equal(c.f.pending.length+1,MAX_BALLS)
  assert.equal(Object.values(c.f.copyCounts).reduce((s,n)=>s+n,0),MAX_BALLS-1)
})
test('cada rival observa, se posiciona, corrige e se recupera sem consumir sorteios extras',()=>{
  const plans=new Set()
  for(const [id,style] of pilots.entries()){
    const c=arena(0,{},id),f=c.f,m=f.brain,seed=f.rng
    const q={b:ball(150,300,600,65),y:357,eta:1,margin:155,count:1}
    posture(c,style,q,345);assert.equal(m.stance,'observe')
    const first=f.aim;assert.notEqual(first,345)
    plans.add(first)
    f.t=.14;q.eta=.86;posture(c,style,q,345);assert.equal(m.stance,'position')
    f.t=.87;footwork(f,STEP,300,style)
    assert.equal(m.stance,'strike');assert.equal(f.aim,345)
    m.returnTime=f.t;m.returnY=357;f.balls=[serve()]
    posture(c,style,null);assert.equal(m.stance,'recover')
    const recover=f.aim
    f.t+=.75;posture(c,style,null);assert.equal(m.stance,'cover')
    assert.notEqual(f.aim,recover);assert.equal(f.rng,seed)
  }
  assert.ok(plans.size>15)
})
