import test from 'node:test'
import assert from 'node:assert/strict'
import {newRun,route,enemies,shareCode,parseCode} from '../src/world.js'
import {Battle,ball} from '../src/combat.js'
import {STEP,LEFT,RIGHT,MAX_BALLS} from '../src/physics.js'
import {modulesByKey,equipment,rigLimits,veilAlpha,veilTime} from '../src/rig.js'
import {defaults,restore,record,settle,save,advance} from '../src/progress.js'
import {buy,trade,repair,service,sellValue} from '../src/economy.js'
import {chips} from '../src/chips.js'
import {drawOpponent} from '../src/scenery.js'
import {page} from '../src/ui.js'
import {Sound} from '../src/audio.js'
import {chargeFace} from '../src/charge.js'

function opponent(foe=0,ids={},signal,seed='CIRCUIT'){
  const r=newRun(seed,0,2)
  r.node={...route(r)[0][0],foe,rules:[],kind:foe>=15?'boss':'fight'}
  r.chips=ids;r.phase='fight'
  return new Battle(r,signal)
}
const outbound=()=>ball(125,222,485,24)
const inbound=()=>ball(LEFT+1,240,-552,0)
test('21 adversários × 5 dificuldades × 4 setores × 64 seeds. Orçamento, compatibilidade e diversidade',()=>{
  const all=new Set(),variants=new Set()
  for(const e of enemies){
    const seen=new Set()
    for(let d=0;d<5;d++)for(const sector of [1,2,3,10])for(let i=0;i<64;i++){
      const r={seed:'VOLTA'+i,sector,diff:d,node:{id:'node'+i,kind:e.id>=15?'boss':i%2?'elite':'fight',foe:e.id,rules:i%3?[6]:[]}}
      const keys=equipment(r),limits=rigLimits(r)
      assert.ok(keys.length>=1&&keys.length<=limits.slots)
      assert.ok(keys.reduce((v,k)=>v+modulesByKey[k][0],0)<=limits.budget)
      assert.equal(new Set(keys.map(k=>modulesByKey[k][1])).size,keys.length)
      if(keys.includes('veil'))assert.ok(!r.node.rules.includes(6)&&[6,7,9,12,17].includes(e.id))
      if(keys.some(x=>['tight','wideFan','dynamo'].includes(x)))assert.ok(e.pattern.includes('split')||e.pattern.includes('burst'))
      assert.deepEqual(equipment({...r,pad:3,chips:{12:3,60:3},hp:1,cash:400}),keys)
      keys.forEach(k=>all.add(k))
      const v=keys.slice().sort().join('+')
      seen.add(v);variants.add(e.name+v)
    }
    assert.ok(seen.size>=5,e.name)
  }
  assert.equal(all.size,Object.keys(modulesByKey).length)
  console.log('Conjuntos distintos por adversário, somados',variants.size)
})
test('Código compartilhado mantém o equipamento de cada nó e a prévia informa a build que entra em campo',()=>{
  for(let i=0;i<24;i++){
    const r=newRun('RIO'+i,i%5,i%5,{boss:true,elite:true}),copy=parseCode(shareCode(r))
    const b=newRun(copy.seed,copy.pad,copy.diff,copy,copy.challenge)
    for(const n of route(r).flat().filter(x=>!['shop','repair','vault','event'].includes(x.kind))){
      r.node=n;b.node=route(b).flat().find(x=>x.id===n.id)
      assert.deepEqual(equipment(b),equipment(r))
      const preview=page({screen:'brief',p:{run:r}})
      const c=new Battle(r)
      for(const key of c.f.rig)assert.ok(preview.includes(modulesByKey[key][2]))
      assert.deepEqual(new Battle(structuredClone(r)).f.rig,equipment(b))
      delete r.fight
    }
  }
})
test('Camuflagem avisa antes do retorno, some por completo, reaparece e respeita a recarga',()=>{
  const events=[],c=opponent(3,{},type=>events.push(type)),{f}=c
  f.balls=[inbound()]
  c.step(STEP)
  assert.equal(f.warn,'')
  f.think=0;f.stop=0;f.balls=[outbound()]
  c.step(STEP)
  assert.equal(f.warn,'cloak')
  assert.ok(f.cool>=.4&&events.includes('conceal'))
  for(let j=0;j<100&&!f.cloak;j++)c.step(STEP)
  assert.ok(f.cloak&&events.includes('vanish'))
  assert.equal(veilAlpha(f,3),1)
  const start=f.t
  for(let j=0;j<36;j++)c.step(STEP)
  assert.equal(veilAlpha(f,3),0)
  assert.equal(f.brain.veilReady,start+10)
  const loaded=new Battle(JSON.parse(JSON.stringify(c.r)))
  assert.equal(veilAlpha(loaded.f,3),0)
  assert.equal(loaded.f.brain.veilReady,f.brain.veilReady)
  for(let i=0;i<320;i++)c.step(STEP)
  assert.equal(f.cloak,0);assert.equal(veilAlpha(f,3),1)
  f.think=f.stop=f.brain.wait=f.brain.recover=0
  f.brain.en=100;f.balls=[outbound()]
  c.step(STEP)
  assert.notEqual(f.warn,'cloak')
  assert.ok(!chips.some(x=>/camuflagem|invisível/i.test(x.name+x.description)))
})
test('Sem vazamento do sprite, da face, da sombra ou de acessórios, com a mesma colisão real',()=>{
  for(const foe of [3,6,7,12,13,17,20]){
    const c=opponent(foe),f=c.f
    f.cloak=veilTime(foe)-.35
    drawOpponent(new Proxy({},{get(){throw Error('Desenho durante invisibilidade')}}),{},foe,f,.1)
    f.balls=[ball(RIGHT-1,f.ey,560,0)]
    const visible=new Battle(structuredClone(c.r))
    visible.f.cloak=0
    visible.step(STEP);c.step(STEP)
    assert.ok(f.balls[0].vx<0)
    assert.deepEqual(f.balls,visible.f.balls)
    assert.deepEqual([f.eh,f.ey],[visible.f.eh,visible.f.ey])
    assert.ok(veilAlpha({cloak:.1},foe)>.45&&veilAlpha({cloak:.1},foe)<.55)
  }
})
test('Sinergias defensivas e de leque permanecem limitadas e independentes das cópias do jogador',()=>{
  const c=opponent(13),f=c.f
  f.rig=['wideFan','dynamo'];f.loaded='burst';f.brain.en=0
  c.returnBall(ball(905,240,500,0))
  assert.equal(f.pending.length,2);assert.equal(f.brain.en,25)
  assert.equal(c.book.copies,0)
  const close=opponent(13)
  close.f.rig=['tight'];close.f.loaded='burst';close.returnBall(ball(905,240,500,0))
  assert.ok(f.pending[0].vy>close.f.pending[0].vy)
  const tank=opponent(2),t=tank.f
  t.rig=['mend'];t.hp=10
  for(let i=0;i<20;i++)tank.returnBall(ball(905,240,500,0))
  assert.equal(t.hp,18)
  t.rig=['plate']
  tank.point(outbound(),true)
  assert.equal(t.hp,2)
  tank.point(outbound(),true);assert.equal(t.hp,0)
})
test('Relatório só credita o dano realizado, com bloqueio, defesa e excesso de dano',()=>{
  const c=opponent(0,{4:1,8:1}),{f,book}=c
  f.rig=[];c.random=()=>.9
  const swing=()=>{const b=inbound();c.hit(b,240,true,false);return b}
  let b=swing();c.returnBall(b)
  b=swing();f.guard=1;c.point(b,true)
  assert.equal(book.dealt,0);assert.equal(book.parts[8].damage,undefined)
  f.hp=46;c.point(swing(),true)
  assert.equal(book.peak,46);assert.equal(book.dealt,46)
  assert.equal(book.parts[4].damage,3);assert.equal(book.parts[8].damage,23)
  assert.equal(book.parts[8].uses,3)
})
test('Crítico, Perfect, queimadura e multiplicadores mantêm a ordem de atribuição',()=>{
  const c=opponent(0,{2:1,4:1,42:1,48:1})
  c.f.rig=[];c.f.max=c.f.hp=500;c.random=()=>.32
  const b=inbound()
  c.hit(b,240,true,true)
  assert.equal(b.crit,true)
  c.point(b,true)
  assert.equal(c.book.dealt,500-c.f.hp)
  assert.equal(c.book.parts[2].damage,4)
  assert.ok(c.book.parts[48].damage>0)
  assert.equal(c.book.parts[42].damage,Math.round(33*1.42)-33)
  assert.equal(c.book.peak,c.book.dealt-4)
})
test('Cura, EN, escudos, resgate, integridade perdida e cópias usam valores efetivos',()=>{
  const c=opponent(4,{10:3,12:3,14:1,19:3,22:3,60:3}),{r,f,book}=c
  c.random=()=>0;f.rig=[];r.energy=71;r.hp=r.max-3
  c.hit(inbound(),240,true,true)
  assert.equal(book.parts[22].energy,3)
  assert.equal(book.parts[12].shields,3);assert.equal(book.parts[19].shields,1)
  assert.equal(book.copies,2);assert.equal(book.parts[60].copies,2)
  c.point(outbound(),true)
  assert.equal(book.parts[10].healed,3)
  f.shields=0;r.hp=4;c.point(inbound(),false)
  assert.equal(book.taken,4);assert.equal(book.parts[14].healed,19);assert.equal(book.healed,22)
  f.balls=Array(MAX_BALLS).fill(inbound());c.hit(inbound(),240,true,true)
  assert.equal(book.copies,2)
})
test('Contabilidade real de loja, limite de desconto, revenda, evento, reparos e vitória sem repetição',()=>{
  const c=opponent(0,{30:1,32:3,37:2,38:1,60:1}),{r,book}=c
  r.phase='shop';r.cash=500;r.stock=[3,4,5,6];const initial=r.cash
  const base=service({...r,chips:{}},'roll')
  assert.ok(buy(r,'roll'))
  assert.equal((book.parts[32]?.saved||0)+book.parts[37].saved,base-book.spent)
  const amount=sellValue(r,60)
  assert.ok(buy(r,'sell',60))
  assert.equal(book.earned,amount)
  assert.equal(book.parts[38].earned,amount-sellValue({...r,chips:{60:1}},60))
  const prev=structuredClone(book)
  assert.equal(buy(r,'sell',60),false);assert.deepEqual(book,prev)
  r.hp-=5;trade(r,{cash:-12,hp:10});repair(r,12)
  assert.equal(book.healed,5)
  c.f.end='win';const p=defaults();p.run=r;settle(p,c);settle(p,c)
  assert.equal(r.cash,initial+book.earned-book.spent)
  assert.equal(book.parts[30].earned,8)
  assert.equal(book.foes[0],1)
})
test('Relatório e build permanecem no histórico sem duplicar acertos e sem inventar métricas antigas',()=>{
  const c=opponent(15,{22:3,4:2}),p=defaults();p.run=c.r
  c.hit(inbound(),240,true,true);c.f.end='win'
  settle(p,c);settle(p,c)
  assert.equal(c.book.bosses,1)
  record(p,'Vitória')
  const store={getItem(){return this.s},setItem(k,s){this.s=s}}
  assert.equal(save(store,p),true)
  const loaded=restore(store)
  assert.deepEqual(loaded.history[0].book,c.book)
  assert.equal(loaded.history[0].stats.perfect,1)
  const show=()=>page({screen:'summary',p:loaded,reportIndex:0})
  assert.match(show(),/Lança Íon <em>II/);assert.match(show(),/Overlord Zero/)
  delete loaded.history[0].book;delete loaded.history[0].chips
  assert.match(show(),/versão anterior/)
  delete c.r.book;delete c.f.rig
  const old=new Battle(structuredClone(c.r))
  assert.equal(old.book.partial,true);assert.deepEqual(old.f.rig,[])
  advance(old.r)
})
test('Os seis chefes têm motivos sonoros próprios e transições sem reiniciar a fase',()=>{
  const entries=new Set()
  for(let id=0;id<6;id++){
    const audio=new Sound({muted:false}),calls=[]
    audio.ctx={currentTime:1}
    audio.note=(...args)=>calls.push(args.slice(1))
    audio.signature(id,'entry');entries.add(JSON.stringify(calls))
    const ev=[],c=opponent(id+15,{},k=>ev.push(k))
    for(const ratio of [.6,.29]){
      c.f.hp=c.f.max*ratio
      for(let i=0;i<7;i++)c.step(STEP)
    }
    assert.equal(ev.filter(k=>k==='phase').length,2)
    assert.equal(c.f.phase,3)
    c.f.hp=0;c.step(STEP);c.step(STEP)
    assert.equal(ev.filter(k=>k==='win').length,1)
  }
  assert.equal(entries.size,6)
  const svg=chargeFace()
  assert.equal(svg.match(/rotate\(/g).length,3);assert.ok(svg.includes('r="5.7"'))
})
