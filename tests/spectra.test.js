import test from 'node:test'
import assert from 'node:assert/strict'
import {newRun,route,pads} from '../src/world.js'
import {Battle,ball} from '../src/combat.js'
import {chips,describe} from '../src/chips.js'
import {STEP,RIGHT,integrate} from '../src/physics.js'
function kit(ids={},pad=3){
  const r=newRun('REFRACAO',pad,2)
  r.node={...route(r)[0][0],foe:4,rules:[]};r.chips=ids
  const c=new Battle(r);c.random=()=>.99
  return c
}
const swing=(c,y=240,perfect=true)=>{
  const b=ball(70,y,-440,0);c.f.balls=[b]
  c.hit(b,240,true,perfect)
  return b
}
test('Spectra • salto único por Perfect fora do centro, sem réplica e sem gasto no centro',()=>{
  const c=kit()
  for(const dy of [-19,0,19,19]){
    const b=swing(c,240+dy)
    const expected=96*Math.sign(dy)
    assert.equal(b.refraction,expected)
    Object.assign(b,{x:573,vx:615,vy:0})
    integrate(c,b,STEP);integrate(c,b,STEP)
    assert.equal(b.y,240+dy+expected)
    assert.equal(b.refraction,0);assert.equal(c.f.pending.length,0)
    assert.equal(c.f.balls.length,1)
  }
  assert.equal(swing(c,220,false).refraction,0)
  assert.equal(swing(kit({},0),220).refraction,0)
  assert.equal(swing(c,201).damage,27)
  assert.equal(c.book.copies,0)
})
test('960 kits • todos os subconjuntos dos seis chips nos três níveis, com Overdrive nas cinco raquetes',()=>{
  for(let pad=0;pad<pads.length;pad++)for(const level of [1,2,3])for(let mask=0;mask<64;mask++){
    const ids={0:1,11:1,21:1,41:1}
    ;[60,61,66,67,69,70].forEach((id,i)=>{if(mask&(1<<i))ids[id]=level})
    const c=kit(ids,pad)
    c.random=()=>0
    for(let i=0;i<5;i++){
      const b=swing(c,207);c.r.energy=100;c.drive()
      assert.equal(b.od,true)
      assert.equal(c.f.balls.length,1);assert.equal(c.f.pending.length,0)
      assert.equal(c.book.copies,0)
    }
  }
  for(const id of chips.keys())for(let n=1;n<=3;n++)assert.doesNotMatch(describe(id,n),/multiball|duplic|réplica|bolas extras/i)
})
test('os 80 chips isolados, todos os níveis • nenhuma fonte secundária nem recursão',()=>{
  for(const id of chips.keys())for(const level of [1,2,3]){
    const c=kit({[id]:level})
    c.random=()=>0
    for(let i=0;i<8;i++){
      c.press();const b=swing(c,270)
      c.r.energy=100;c.drive()
      c.emit('wall',b);c.point(b,true)
      assert.equal(c.f.pending.length,0)
      assert.equal(c.book.copies,0)
    }
  }
})
test('Dual Core armazena o próximo dano e Reação em Cadeia para no terceiro elo',()=>{
  const c=kit({60:1,67:1})
  for(const dmg of [33,51,57,57])assert.equal(swing(c).damage,dmg)
  assert.equal(swing(c,240,false).damage,32)
  assert.equal(swing(c).damage,33)
})
test('Fork III aplica desvio assinado uma vez na rede na quarta defesa da principal',()=>{
  for(const sign of [-1,1]){
    const c=kit({61:3})
    for(let j=0;j<3;j++)assert.equal(swing(c).fork,0)
    const b=swing(c,240+16*sign)
    assert.equal(b.fork,235*sign)
    Object.assign(b,{x:479,vy:0});integrate(c,b,STEP);integrate(c,b,STEP)
    assert.equal(b.vy,235*sign);assert.equal(b.fork,0)
  }
})
test('Cluster pulsa uma única vez se a principal energizada for defendida',()=>{
  for(const armed of [true,false]){
    const c=kit({66:2});c.r.energy=100
    if(armed)c.drive()
    const b=swing(c);if(!armed)c.drive()
    assert.equal(b.cluster,22)
    const before=c.f.hp;b.x=RIGHT;c.returnBall(b);c.returnBall(b)
    assert.equal(before-c.f.hp,22)
    assert.equal(c.book.parts[66].damage,22)
  }
})
test('Tempestade acelera os dois lados e não gera cópias',()=>{
  const plain=kit(),storm=kit({69:2})
  const x=swing(plain),y=swing(storm)
  assert.equal(y.speed-x.speed,145);assert.equal(y.damage-x.damage,24)
  plain.returnBall(x);storm.returnBall(y)
  assert.ok(Math.abs(Math.hypot(y.vx,y.vy)-Math.hypot(x.vx,x.vy)-95)<1e-6)
})
test('Singularity exige quatro famílias, respeita a recarga mesmo ao restaurar',()=>{
  assert.equal(swing(kit({70:1})).damage,27)
  const c=kit({70:1,13:1,72:1,37:1,24:1})
  assert.equal(swing(c).damage,27*1.45)
  assert.equal(c.f.shields,1)
  const d=new Battle(structuredClone(c.r));d.random=()=>.99
  assert.equal(swing(d).damage,27);d.f.t+=1.51
  assert.equal(swing(d).damage,27*1.45)
})
