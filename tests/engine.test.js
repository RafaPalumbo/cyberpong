import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {STEP,LEFT,RIGHT,integrate,MAX_BALLS} from '../src/physics.js'
import {cpu} from '../src/ai.js'
import {newRun,route,enemies,shareCode,parseCode} from '../src/world.js'
import {chips,describe,dispatch} from '../src/chips.js'
import {enterNode,settle,defaults,restore,save,record,advance} from '../src/progress.js'
import {buy,offers,trade,events,validEvent,install} from '../src/economy.js'

function match(ids={},seed='NEKO',foe=1){
  const r=newRun(seed)
  r.chips=ids;r.node={...route(r)[0][0],foe,kind:foe>=15?'boss':'fight'};r.phase='fight'
  return new Battle(r)
}
function automate(c){
  const f=c.f,b=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
  if(b&&b.x<96)c.press()
  if(c.r.energy>=c.cost&&!f.armed)c.drive()
  c.step(STEP,{y:b?b.y+(b.y>240?-28:28):240})
}
test('1.000 sementes reproduzem 3 setores e 3 chefes diferentes',()=>{
  const all=new Set(),mods=new Set(),seen=new Set()
  for(let i=0;i<1000;i++){
    const r=newRun('S'+i,0,1,{elite:true,boss:true}),bosses=new Set()
    for(let j=1;j<=3;j++){
      r.sector=j
      const rows=route(r)
      assert.deepEqual(route(structuredClone(r)),rows)
      assert.equal(rows.length,5)
      assert.equal(rows[2][0].kind,'shop')
      assert.equal(rows[4][0].kind,'boss')
      bosses.add(rows[4][0].foe)
      for(const n of rows.flat()){
        all.add(n.foe);n.rules.forEach(v=>mods.add(v));seen.add(n.event)
        if(j===1&&n===rows[0][0])assert.equal(n.rules.length,0)
      }
      r.node=rows[2][0]
      const a=offers(r,true)
      assert.deepEqual(a,offers(r,true))
      assert.equal(new Set(a).size,4)
      r.node=rows[3][0]
      assert.deepEqual(offers(r),offers(structuredClone(r)))
    }
    assert.equal(bosses.size,3)
  }
  assert.equal(all.size,21);assert.equal(mods.size,7);assert.equal(seen.size,20)
})
test('contato varrido nos dois lados, sem gol duplo, bordas e holograma',()=>{
  for(const speed of [370,960,1490,4200]){
    const c=match(),b=ball(LEFT+1,240,-speed,0)
    integrate(c,b,STEP);assert.ok(b.vx>0);integrate(c,b,STEP);assert.equal(c.f.hits,1)
    const a=ball(RIGHT-1,240,speed,0);integrate(c,a,STEP);assert.ok(a.vx<0)
    const q=ball(LEFT+1,40,-speed,0)
    while(integrate(c,q,STEP))assert.ok(q.x<LEFT+2)
    assert.equal(c.f.misses,1)
  }
  const c=match({11:1}),b=ball(56,340,-400,0);c.f.y=140
  integrate(c,b,STEP);assert.ok(b.vx>0)
  const e=ball(80,9,600,-500);integrate(c,e,STEP);assert.ok(e.vy>0&&e.y>=8)
})
test('Perfect, crítico, energia armada, recuperação e potência acumulada',()=>{
  const c=match({1:2,20:1,40:1,48:3,26:1})
  c.gain(100);c.drive();assert.equal(c.r.energy,100);assert.equal(c.f.armed,true)
  c.press()
  const b=ball(80,240,-500,0)
  c.f.balls.push(b);c.step(STEP)
  assert.equal(c.f.perfect,1);assert.ok(b.crit&&b.od&&b.damage>=88)
  assert.equal(c.r.energy,24)
  c.point(b,true)
  assert.equal(c.r.feedback,12);assert.equal(c.r.energy,67)
})
test('Dual Core, Singularity, Cluster e Quasar não recursam e respeitam teto de 36',()=>{
  const c=match({20:1,21:3,22:1,60:3,66:3,69:3,70:1,78:1,49:1,11:1})
  const b=ball(60,240,-500,0);c.f.balls=[b];c.gain(100);c.drive()
  c.hit(b,240,true,true)
  assert.equal(c.f.pending.length,14)
  assert.equal(c.r.energy,72);assert.equal(c.f.shields,2)
  c.f.balls.push(...c.f.pending);c.f.pending=[]
  for(const b of c.f.balls)c.hit(b,240,true,true)
  assert.ok(c.f.pending.length<8,'only the main ball spawns children')
  b.copies=90;c.split(b)
  assert.equal(c.f.pending.length+c.f.balls.length,MAX_BALLS)
})
test('dano, bloqueio, invulnerabilidade, cura e resgate de emergência',()=>{
  const c=match({12:1,14:1,10:1,49:1,13:1})
  const b=ball(0,230,-460,0);c.point(b,false);assert.equal(c.r.hp,110)
  c.point(b,false);assert.equal(c.r.hp,90)
  c.point(b,false);assert.equal(c.r.hp,90)
  c.point(b,true);assert.equal(c.r.hp,94)
  c.f.immune=0;c.r.hp=1;c.point(b,false);assert.equal(c.r.hp,19)
  c.f.immune=0;c.point(b,false);assert.equal(c.r.hp,0)
})
test('ordem estável e cálculos finitos nas 3.160 duplas de chips',()=>{
  assert.equal(chips.length,80);assert.equal(new Set(chips.map(x=>x.name)).size,80)
  for(const [i,x] of chips.entries()){
    assert.ok(describe(i,3).length&&!describe(i,3).includes('#'))
    for(let j=i+1;j<80;j++){
      const c=match({[j]:3,[i]:3})
      c.f.hits=11;c.f.combo=14;c.r.cash=200;c.r.hp=50;c.gain(100)
      const b=ball(65,200,-420,0)
      c.f.balls=[b];c.drive();c.press();c.hit(b,240,true,true)
      for(const k of ['wall','critical','score','goal','win','miss','damage'])dispatch(c,k,b)
      for(const v of [b.damage,b.speed,b.loss,b.spin,b.vx,b.vy,c.r.cash,c.r.hp,c.r.energy,c.f.hp])assert.ok(Number.isFinite(v),x.name+' / '+j)
      assert.ok(c.f.pending.length<MAX_BALLS);assert.ok(c.r.energy<=100)
    }
  }
})
test('compra, limite de slots, descontos, venda e eventos',()=>{
  const r=match({32:2}).r;r.phase='shop';r.cash=0;r.stock=[0,2,3,4]
  assert.ok(!buy(r,'buy',0));assert.equal(r.stock[0],0)
  r.cash=150;assert.ok(buy(r,'buy',0));assert.equal(r.cash,123)
  assert.ok(!buy(r,'buy',0));assert.ok(buy(r,'up',0));assert.ok(buy(r,'up',0));assert.ok(!buy(r,'up',0))
  assert.ok(buy(r,'sell',0));assert.ok(!buy(r,'sell',0));assert.ok(buy(r,'roll'));assert.equal(r.reroll,1)
  r.slots=1;assert.ok(!install(r,12));assert.ok(buy(r,'slot'));assert.ok(install(r,12))
  assert.equal(events.length,20)
  for(const [, ,a,b] of events){
    const t=newRun('T');t.hp=1;t.cash=0
    assert.ok(validEvent(t,b));assert.ok(trade(t,b))
    if(validEvent(t,a)){trade(t,a);assert.ok(t.hp>0&&t.cash>=0&&t.hp<=t.max)}
  }
})
test('salvamento preserva o gerador, a bola e os relógios de efeitos',()=>{
  let raw=''
  const storage={getItem:()=>raw,setItem:(_,v)=>raw=v}
  const c=match({11:1,60:1,24:2},'SAVE',16),p=defaults()
  p.run=c.r;for(let i=0;i<475;i++)automate(c)
  assert.ok(save(storage,p))
  const d=new Battle(restore(storage).run)
  for(let i=0;i<480;i++){automate(c);automate(d)}
  assert.deepEqual(c.r,d.r)
  raw='{';assert.equal(restore(storage).run,null)
})
test('os seis chefes avisam antes de atacar e mudam de fase',()=>{
  for(const e of enemies.slice(15)){
    const c=match({},'CPU',e.id),f=c.f
    for(let i=0;i<800;i++)cpu(c,STEP)
    assert.equal(f.warn,'');assert.equal(f.cycle,0)
    f.balls=[ball(400,137,610,0)]
    f.y=360;f.think=0;f.ey=210
    cpu(c,STEP);assert.ok(f.warn,e.name);assert.equal(f.cycle,0)
    for(let i=0;i<100;i++)cpu(c,STEP)
    assert.equal(f.cycle,1)
    f.hp=f.max*.5;cpu(c,STEP);assert.equal(f.phase,2)
    f.hp=1;cpu(c,STEP);assert.equal(f.phase,3)
  }
})
test('run com três setores, fim tradicional, derrota e histórico',()=>{
  const p=defaults(),r=p.run=newRun('WIN',0,0)
  for(let i=0;i<15;i++){
    const n=route(r)[r.step][0];enterNode(r,n)
    if(r.phase==='brief'){
      const c=new Battle(r)
      for(let t=0;t<180*120&&!c.f.end;t++)automate(c)
      assert.equal(c.f.end,'win',n.id);settle(p,c)
      assert.equal(r.phase,'loot');assert.equal(r.loot.length,3)
      install(r,r.loot[0])
    }
    advance(r)
  }
  assert.equal(r.phase,'victory');assert.ok(p.clear&&p.boss&&p.elite)
  record(p,'Vitória');assert.equal(p.run,null)
  const c=match();p.run=c.r
  for(let t=0;t<300*120&&!c.f.end;t++)c.step(STEP,{y:50})
  assert.equal(c.f.end,'loss');settle(p,c);record(p,'Derrota')
  assert.equal(p.history.length,2);assert.equal(p.run,null)
})
test('carga de 36 bolas em 12.000 passos de física',()=>{
  const c=match({11:2,56:2,50:3,66:3})
  c.f.rules=[1,2,3,4,5,6,7]
  let peak=0
  const t=performance.now()
  for(let i=0;i<12000;i++){
    const f=c.f
    f.hp=1000;c.r.hp=1000
    while(f.balls.length<MAX_BALLS)f.balls.push(ball(300,60+f.balls.length*10,i%2?900:-1200,186))
    c.step(STEP,{axis:Math.sin(i*.08)});peak=Math.max(peak,f.balls.length)
    assert.ok(f.balls.every(b=>isFinite(b.x+b.y)))
  }
  assert.equal(peak,36)
  console.log('Física / 36 bolas / ms por passo:',((performance.now()-t)/12000).toFixed(4))
})
test('código compartilhado fixa as regras mesmo após desbloquear conteúdo',()=>{
  for(let i=0;i<20;i++){
    const r=newRun('VOLT'+i,i%5,(i+1)%5,{elite:i%2===1,boss:i%3===2},i%3)
    const d=parseCode(shareCode(r))
    const copy=newRun(d.seed,d.pad,d.diff,d,d.challenge)
    assert.deepEqual(copy,r)
    assert.deepEqual(route(copy),route(r))
  }
  assert.equal(parseCode('Q~9999'),null)
})
test('janela de Perfect cresce com cada nível, recarga impede spam',()=>{
  for(let i=0;i<=3;i++){
    const c=match({71:i,72:i})
    c.f.balls=[ball(109+[0,10,19,25][i],240,-500,0)];c.press();c.step(STEP)
    assert.equal(c.f.perfect,1)
    const t=c.f.cd;c.press();assert.equal(c.f.cd,t)
  }
  const c=match();c.f.balls=[ball(122,240,-500,0)];c.press();c.step(STEP)
  assert.equal(c.f.perfect,0)
})
