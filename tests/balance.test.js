import test from 'node:test'
import assert from 'node:assert/strict'
import {newRun,route,enemies} from '../src/world.js'
import {Battle,ball} from '../src/combat.js'
import {cpu,pattern} from '../src/ai.js'
import {tuning,economy,foesConfig,bosses} from '../src/balance.js'
import {STEP,integrate} from '../src/physics.js'
import {chips,describe} from '../src/chips.js'
import {buy,offerCost,upgrade,sellValue,service} from '../src/economy.js'
import {defaults,restore,settle} from '../src/progress.js'
const build={10:3,17:1,20:3,32:3,48:3}
function setup(ids=build,pad=4,foe=15){
  const r=newRun('STRESS',pad,4,{elite:true,boss:true})
  r.sector=3;r.step=4;r.node={...route(r)[4][0],rules:[],foe,kind:foe>=15?'boss':'fight'}
  r.chips={...ids};r.phase='fight'
  return new Battle(r)
}
test('40 Perfect espaçados, intervalo de Faraday e custo de oportunidade',()=>{
  for(const pad of [2,4])for(const rank of [1,2,3]){
    const c=setup({...build,17:rank},pad),f=c.f
    f.serve=300;f.hp=f.max=1e6;c.r.hp=1;c.r.energy=100
    let protectedTime=0,from=-Infinity,procs=0
    c.onProc=id=>{
      if(id===17){assert.ok(f.t-from>=7.5);from=f.t;procs++}
    }
    for(let i=0;i<7200;i++){
      if(i%180===0){
        const b=ball(65,240,-540,0);f.balls=[b]
        c.press();c.hit(b,240,true,true)
        if(c.r.energy>=c.cost)c.drive()
        if(i===0)assert.equal(c.r.energy,pad===2?62:52)
        if(i%540===0)c.point(b,true)
        f.balls=[];f.stop=0
      }
      if(f.barrier)protectedTime+=STEP
      c.step(STEP)
    }
    assert.ok(procs>3&&procs<=8)
    assert.equal(c.r.hp,25)
    assert.ok(protectedTime<=30&&protectedTime>9)
    if(pad===2)assert.ok(f.drives>20&&f.drives<31);else assert.equal(f.drives,20)
  }
})
test('a barreira não reinicia com outra recarga, inclusive após retomar',()=>{
  const c=setup(build),p=defaults()
  p.run=c.r;c.emit('drive');c.f.t=2.5;c.f.barrier=0
  const d=new Battle(restore({getItem:()=>JSON.stringify(p)}).run)
  d.emit('drive');assert.equal(d.f.barrier,0)
  d.f.t=7.5;d.emit('drive');assert.equal(d.f.barrier,2.4)
  d.f.t=8;d.f.barrier=1.9;d.r.energy=0;d.emit('drive')
  assert.equal(d.r.energy,0);assert.equal(d.f.barrier,1.9)
  delete p.run.fight.brain;p.run.fight.barrier=12;p.run.fight.shields=9
  const migrated=new Battle(restore({getItem:()=>JSON.stringify(p)}).run)
  assert.equal(migrated.f.barrier,2.4);assert.equal(migrated.f.shields,5)
  assert.deepEqual(migrated.r.chips,build)
})
test('Precisão III sozinha não garante crítico, excesso combinado tem retorno e Dual Core não muda a chance',()=>{
  for(const extra of [0,3]){
    const c=setup({...build,41:extra,60:3})
    let count=0,two=0
    for(let i=0;i<6000;i++){
      const b=ball(65,240,-500,0);c.hit(b,240,true,true)
      if(b.crit)count++
      if(c.f.pending.length===2)two++
      c.f.pending=[]
      if(extra)assert.ok(Math.abs(b.damage-(45+(i?28:0))*1.65*(1+.095*.65))<1e-8)
    }
    assert.equal(two,0)
    if(extra)assert.equal(count,6000)
    else assert.ok(count>4800&&count<5110,count)
  }
})
test('todos os níveis e descontos preservam o custo de melhorar e impedem arbitragem',()=>{
  for(let discount=0;discount<=3;discount++)for(let resale=0;resale<=3;resale++)for(const x of chips){
    const id=x.id,r=newRun('CASH')
    r.phase='shop';r.cash=5000;r.stock=[id];r.chips={32:discount,38:resale}
    delete r.chips[id]
    for(let n=1;n<=3;n++){
      const cost=offerCost(r,id)
      if(n>1)assert.equal(cost,upgrade(r,id))
      const before=r.cash
      assert.ok(buy(r,n===1?'buy':'up',id))
      assert.equal(before-r.cash,cost)
      assert.ok(sellValue(r,id)<5000-r.cash,x.name+' '+n)
      assert.ok(!describe(id,n).includes('#'))
    }
    assert.ok(buy(r,'sell',id));assert.ok(r.cash<5000)
  }
  const r=newRun('ROLL');r.chips={32:3,37:3};r.phase='shop';r.node=route(r)[2][0];r.cash=1000;r.stock=[]
  let prev=0
  for(let i=0;i<9;i++){
    const cost=service(r,'roll')
    assert.ok(cost>=7&&cost>prev)
    assert.ok(buy(r,'roll'));prev=cost
  }
})
test('sem crédito infinito por leques, combo, reembolso ou clique repetido',()=>{
  const c=setup({30:3,31:3,34:3,35:3,64:3,26:3,40:3})
  for(let i=0;i<5000;i++){
    const b=ball(66,240,-620,0);c.hit(b,240,true,true);c.emit('damage',b)
  }
  assert.equal(c.f.earned,economy.skillBudget+economy.chipBudget)
  c.r.energy=0
  for(let i=0;i<36;i++)c.emit('goal',{clone:i>0,od:true,shot:2})
  assert.equal(c.r.energy,80);assert.equal(c.r.feedback,29)
  const p=defaults();p.run=c.r;c.f.end='win'
  settle(p,c);const amount=c.r.cash;settle(p,c)
  assert.equal(c.r.cash,amount)
})
test('Quasar com 3 chips sustenta a energia, sem empilhar 5 escudos em uma salva',()=>{
  const c=setup({17:3,20:3,22:3,28:3,78:3})
  for(let i=0;i<10;i++){c.f.t=i*.3;c.r.energy=0;c.emit('drive');assert.ok(c.r.energy>=82)}
  assert.equal(c.f.shields,1)
  c.f.t=7.1;c.emit('drive');assert.equal(c.f.shields,2)
  const low=setup({29:3,79:3})
  low.r.hp=1;low.press();low.emit('drive')
  assert.equal(low.r.energy,0);assert.equal(low.f.paid,false)
})
test('a IA cancela ameaças obsoletas e respeita energia, fase, aviso e alcance',()=>{
  for(const e of enemies){
    const c=setup(build,4,e.id),f=c.f
    assert.ok(pattern(c.r).every(key=>foesConfig.costs[key]>0))
    if(e.id>=15)assert.equal(new Set(bosses[e.id-15].phases).size,3)
    f.until={reserve:10} // isolate the energy test from Reserva
    f.brain.en=0;f.balls=[ball(340,184,580,30)]
    for(let i=0;i<80;i++)cpu(c,STEP)
    assert.equal(f.warn,'')
    f.brain.en=100;f.y=70;f.think=0
    cpu(c,STEP);assert.ok(f.warn)
    f.balls[0].vx=-600
    for(let i=0;i<100;i++)cpu(c,STEP)
    assert.equal(f.cycle,0);assert.equal(f.warn,'')
  }
  const c=setup({},4,4),f=c.f
  f.skills=['ward'];f.balls=[ball(350,240,550,0)];f.hp=150
  cpu(c,STEP);assert.equal(f.warn,'')
  f.balls=[ball(590,14,660,0)];f.think=0;f.ey=445
  cpu(c,STEP);assert.equal(f.warn,'ward')
})
test('Corte é anunciado, cruza uma única vez e não se combina com portais',()=>{
  const c=setup(),f=c.f,b=ball(foesConfig.cutX+2,97,-650,0)
  b.cut=true;integrate(c,b,STEP);assert.equal(b.y,383);assert.equal(b.cut,false)
  integrate(c,b,STEP);assert.equal(b.y,383)
  c.r.node.rules=[1];assert.ok(!pattern(c.r).includes('cut'))
})
test('somente o quarto disparo defendido na mesma troca sobrecarrega, uma vez por leque',()=>{
  const c=setup(),hp=c.f.hp
  for(let i=1;i<=4;i++){
    for(let j=0;j<3;j++)c.returnBall({...ball(905,220,1300,0),od:true,shot:i})
    assert.equal(c.f.hp,hp-(i>=4?tuning.overload:0))
  }
})

