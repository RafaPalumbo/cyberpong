import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {route,destinations,newRun,enemies} from '../src/world.js'
import {enterNode,restore,save,advance,defaults} from '../src/progress.js'
import {cpu} from '../src/ai.js'
import {pilots,steer,intercept,project,rivalSwing} from '../src/rival.js'
import {circuits,foesConfig} from '../src/balance.js'
import {STEP,RIGHT,integrate} from '../src/physics.js'
import {echoHit,echoes,echoPreview,newVolley} from '../src/volley.js'
import {CourtInput,Capture} from '../src/pointer.js'
import {segments,rail,updateRail} from '../src/integrity.js'

function duel(foe=1,chips={},diff=4){
  const r=newRun('DRILL',0,diff)
  r.node={...route(r)[0][0],kind:foe>=15?'boss':'fight',foe,rules:[]}
  r.chips=chips
  return new Battle(r)
}
function checkpoint(run){
  const db={getItem(){return this.text},setItem(k,s){this.text=s}}
  assert.ok(save(db,{...defaults(),run}))
  return restore(db).run
}
test('mil redes independentes, sem salto, ilha ou beco sem saída, incluindo infinito',()=>{
  const shapes=new Set()
  for(let i=0;i<1000;i++){
    const create=()=>({...newRun('N'+i,i%5,i%5,{},i%3),sector:1+i%10})
    const r=create(),grid=route(r)
    assert.deepEqual(grid,route(create()))
    assert.deepEqual(grid.map(row=>row.length),[1,3,3,3,1])
    const kinds=new Set(grid.flat().map(n=>n.kind))
    for(const kind of ['trial','event','elite','repair','shop','fight','boss','vault'])assert.ok(kinds.has(kind))
    assert.equal(grid[0][0].kind,'fight')
    assert.equal(grid[4][0].kind,'boss')
    let reached=new Set([grid[0][0].id])
    const types=[]
    for(const [row,layer] of grid.entries()){
      assert.deepEqual(reached,new Set(layer.map(n=>n.id)))
      reached=new Set()
      for(const n of layer){
        assert.equal(n.next.length===0,row===4)
        for(const id of n.next)reached.add(id)
        types.push(n.next.map(s=>s.at(-1)).join(''))
      }
    }
    shapes.add(types.join('-'))
  }
  assert.ok(shapes.size>=8)
})
test('escolha restringe conexões, mantém cofre e rota no checkpoint, rejeita repetição',()=>{
  let r=newRun('JOIN')
  for(const i of [0,2]){
    const n=route(r)[r.step][i]
    assert.ok(enterNode(r,n))
    assert.equal(enterNode(r,n),false)
    advance(r)
  }
  const graph=structuredClone(r.network)
  assert.equal(enterNode(r,route(r)[2][0]),false)
  assert.equal(enterNode(r,route(r)[4][0]),false)
  r=checkpoint(r)
  assert.deepEqual(r.network,graph)
  const vault=destinations(r).find(n=>n.kind==='vault')
  assert.ok(enterNode(r,{...vault,kind:'shop'}))
  assert.equal(r.phase,'vault')
  assert.equal(new Set(r.loot).size,2)
  const resume=checkpoint(r)
  assert.deepEqual(resume,r)
  assert.ok(!enterNode(resume,vault))
  advance(resume)
  assert.deepEqual(destinations(resume).map(n=>n.id),vault.next)
  assert.ok(!enterNode(resume,vault))
})
test('perfil anterior conclui setor antigo e entra na rede nova',()=>{
  const r=newRun('MIGRATION')
  delete r.network
  r.step=2;r.path=['MIGRATION|1|0|0','MIGRATION|1|1|1']
  const resumed=checkpoint(r)
  assert.ok(resumed.network.legacy)
  assert.deepEqual(route(resumed).map(l=>l.length),[1,2,2,2,1])
  for(let i=2;i<5;i++){
    assert.ok(enterNode(resumed,destinations(resumed)[0]))
    advance(resumed)
  }
  assert.equal(resumed.network.legacy,false)
  assert.equal(resumed.sector,2)
  assert.equal(destinations(resumed).length,1)
})
test('dez blocos, preenchimento fracionário, recuperação, crítico e escudos independentes',()=>{
  assert.deepEqual(segments(60,100),[1,1,1,1,1,1,0,0,0,0])
  assert.deepEqual(segments(65,100),[1,1,1,1,1,1,.5,0,0,0])
  for(let max=15;max<300;max+=7)for(let hp=0;hp<=max;hp+=.5)
    assert.ok(Math.abs(segments(hp,max).reduce((a,b)=>a+b,0)*max/10-hp)<1e-10)
  assert.equal(rail('test','x').split('<u>').length,11)
  const els={},get=id=>els[id]??={dataset:{},children:[{style:{}},{style:{}}],classList:{toggle(k,v){this[k]=v}}}
  globalThis.document={getElementById:get}
  try{
    updateRail('test',100,100,0)
    updateRail('test',15,100,2,false,true)
    assert.equal(get('test-1').children[1].style.width,'50%')
    assert.ok(get('test-6').classList.broken&&get('test').classList.low&&get('test').classList.impact)
    assert.equal(get('test-guards').innerHTML,'<i></i><i></i>')
    updateRail('test',65,100,1)
    assert.ok(!get('test-6').classList.broken&&!get('test').classList.low)
  }finally{delete globalThis.document}
})
const replica=(power=100)=>({...ball(550,240,440,0),clone:true,expiry:5.6,contacts:0,damage:power,loss:power})
test('orçamento bilateral de réplicas inimigas, independente da ordem dos impactos',()=>{
  for(const ours of [true,false]){
    const c=duel()
    const pool=ours?'player':'rival'
    const damage=Array.from({length:35},()=>echoHit(c,replica(),ours))
    assert.equal(damage[0],32)
    assert.equal(damage.reduce((a,b)=>a+b),58)
    assert.ok(damage.every((n,i)=>!i||n<=damage[i-1]))
    assert.equal(c.f.wave[pool].spent,58)
    assert.equal(echoHit(c,replica(),!ours),32)
  }
  for(const build of [{},{67:3},{67:3,60:1,66:1,69:1}]){
    const shots=[20,20,40,70,100,34,31,30,21]
    function collect(a){
      const c=duel(1,build)
      return a.reduce((sum,n)=>sum+echoHit(c,replica(n),true),0)
    }
    const dmg=collect(shots)
    assert.equal(collect(shots.reverse()),dmg)
    assert.ok(dmg<=58)
  }
  const c=duel(1,{60:1,66:1,67:3,69:1})
  assert.equal(Array.from({length:35},()=>echoHit(c,replica(),true)).reduce((a,b)=>a+b),58)
})
test('gols de réplicas não multiplicam cura, créditos, combo, Perfect, escudos, Feedback ou lançamentos',()=>{
  const c=duel(0,{10:3,19:3,22:3,23:3,25:3,31:3,35:3,40:3,60:3,61:3,64:3,65:3,66:3,69:3,70:3})
  const {r,f}=c,credits=r.cash
  r.hp=45;f.hp=f.max=5000;f.brain.en=0
  for(let i=0;i<35;i++){
    const b=replica()
    c.hit(b,240,true,true);c.emit('wall',b)
    b.shot=1;b.od=true;c.emit('launch',b);c.point(b,true)
    c.returnBall(replica())
  }
  assert.deepEqual([r.hp,r.cash,r.energy,f.brain.en,f.shields,r.feedback,f.combo,f.perfect,f.goals,f.hits,f.pending.length],
    [45,credits,6,6,0,0,0,0,0,0,0])
  assert.ok(f.hp<5000)
  const before=f.hp
  c.point({...ball(970,240,430,0),damage:50},true)
  assert.equal(before-f.hp,50)
  assert.equal(f.goals,1);assert.equal(r.hp,54)
})
test('escudo protege o leque inteiro, cópia esgotada não gasta defesa e Segunda Vida continua válida',()=>{
  const c=duel(),{f,r}=c
  f.shields=2;f.guard=1
  for(let i=0;i<12;i++){c.point(replica(20),true);c.point(replica(20),false)}
  assert.equal(f.shields,1);assert.equal(f.guard,0)
  assert.equal(f.hp,f.max);assert.equal(r.hp,r.max)
  f.wave=newVolley();f.shields=0
  for(let i=0;i<24;i++)c.point(replica(20),false)
  assert.equal(r.max-r.hp,12)
  f.shields=1;c.point(replica(20),false);assert.equal(f.shields,1)
  f.shields=0;c.point({...replica(20),clone:false},false)
  assert.equal(r.max-r.hp,32)
  const extra=duel(1,{14:1})
  extra.r.hp=1;extra.point(replica(20),false)
  assert.equal(extra.r.hp,19);assert.ok(extra.f.saved)
})
test('salvar com réplicas preserva orçamento e duração até o fim do voo',()=>{
  const c=duel(),f=c.f
  f.balls=[replica(),replica()]
  for(const b of f.balls){b.source='Salva';b.x=RIGHT-2;b.y=f.ey}
  f.balls[0].expiry=STEP;f.balls[1].contacts=echoes.bounces
  assert.equal(echoHit(c,replica(),true),32)
  const again=new Battle(checkpoint(c.r))
  assert.equal(echoPreview(again,replica(),true).applied,18)
  assert.equal(again.f.wave.player.spent,32)
  again.step(STEP);assert.equal(again.f.balls.length,0)
  again.f.serve=0;again.step(STEP)
  assert.equal(again.f.wave.player.spent,0)
  assert.ok(!again.f.balls[0].clone)
})


test('21 pilotos freiam antes da inversão, recuperam posição e rebatem sob pressão',()=>{
  const tracks=new Set()
  for(const e of enemies){
    const c=duel(e.id),{f}=c,style=pilots[e.id]
    const speed=e.speed,accel=speed/style.ramp
    f.aim=420
    const path=[]
    for(let i=0;i<60;i++){
      if(i===24)f.aim=80
      const v=f.brain.velocity||0,y=f.ey
      steer(f,STEP,speed,style)
      const w=f.brain.velocity
      assert.ok(Math.abs(v-w)<=accel*STEP+1e-6,e.name)
      assert.ok(Math.abs(f.ey-y)<=speed*STEP+1e-6)
      if(i===24)assert.ok(w>0,'frear '+e.name)
      path.push(Math.round(f.ey*100))
    }
    assert.ok(f.brain.velocity<0)
    tracks.add(path.join(','))
    const game=duel(e.id),b=ball(520,303,470,0)
    game.f.balls=[b]
    for(let i=0;i<115&&b.vx>0;i++)game.step(STEP)
    assert.ok(b.vx<0,e.name)
    for(let i=0;i<26;i++)game.step(STEP)
    assert.ok(['recover','ready'].includes(game.f.brain.intent))
  }
  assert.equal(tracks.size,21)
})
test('previsão reflete a parede e os portais sem ler RNG ou alterar o estado',()=>{
  const c=duel()
  const shot=ball(395,100,600,0)
  c.f.rules=[1]
  const before=JSON.stringify(c.r)
  const {y,eta}=project(c.f,shot,1,4)
  assert.equal(y,380);assert.equal(eta,(RIGHT-shot.x)/600)
  assert.equal(JSON.stringify(c.r),before)
  c.f.rules=[]
  const bounce=project(c.f,ball(RIGHT-400,410,400,200),1,4)
  assert.equal(bounce.y,334)
})
test('alvo depende de ETA, alcance e dano restante, inclusive entre réplicas simultâneas',()=>{
  const c=duel(),f=c.f,main=ball(775,240,400,0),small=replica(11)
  small.x=790;small.y=290
  const target=()=>intercept(c,circuits[4],0,290)
  f.balls=[small,main]
  assert.equal(target().b,main)
  f.balls.reverse();assert.equal(target().b,main)
  main.x=878;main.y=460
  assert.equal(target().b,small)
  f.wave.player.blocked=true
  assert.equal(target().b,main)
  f.wave=newVolley();small.expiry=.02
  assert.equal(target().count,2,'A última trajetória ainda ameaça o gol')
  f.balls=[replica(20)]
  for(let i=0;i<10;i++)echoHit(c,replica(20),true)
  assert.equal(target(),null)
})
test('Swing consome energia em bola difícil e só alcança a área sinalizada',()=>{
  const c=duel(1),f=c.f,m=f.brain
  const b=ball(RIGHT-43,f.ey+f.eh/2+15,880,0)
  b.od=true
  f.balls=[b]
  const en=m.en
  cpu(c,STEP)
  assert.ok(m.swing>0);assert.ok(m.reuse>1)
  assert.ok(Math.abs(en+STEP*foesConfig.regen-m.en-rivalSwing.cost)<1e-6)
  integrate(c,b,STEP)
  assert.ok(b.vx<0);assert.equal(m.swing,0)
  const other=duel(1)
  other.f.brain.en=0;other.f.balls=[{...b,x:RIGHT-43,vx:880,od:true}]
  cpu(other,STEP)
  assert.equal(other.f.brain.swing,0)
})
test('Overdrive é anunciado, reavalia a abertura e cobra só quando armado',()=>{
  for(const open of [true,false]){
    const c=duel(2),f=c.f,m=f.brain
    f.skills=['surge'];m.en=99;f.y=75
    const b=ball(330,240,460,0)
    f.balls=[b];cpu(c,STEP)
    assert.equal(f.warn,'surge')
    assert.equal(f.loaded,'')
    if(!open)f.y=240
    for(let i=0;i<52;i++)cpu(c,STEP)
    assert.equal(f.loaded,open?'surge':'')
    assert.equal(m.last,open?'surge':'')
    assert.equal(m.en<30,open)
    c.returnBall(b)
    assert.equal(b.od,open)
  }
})
function controller(height,scale=1,locked=true){
  const c=duel(),input={}
  const field={getBoundingClientRect:()=>({top:20,height})}
  const doc={addEventListener(){},pointerLockElement:locked?field:null}
  const capture=new Capture(doc,field,()=>true,()=>{},()=>{})
  const controller=new CourtInput(capture,input,()=>c.f.y,()=>{},()=>true,()=>scale,()=>c.f.ph*.5)
  return {c,controller,input}
}
test('deslocamento direto no primeiro quadro de 30 até 360 Hz, resolução, escala e DPI independentes',()=>{
  let count=0
  for(const height of [360,480,720,1080,1440,2160])for(const hz of [30,60,75,90,120,144,165,240,360])for(const gain of [.5,1,2.5,10,50]){
    const {c,controller:m,input}=controller(height,gain)
    const events=[5,8,-3,6,-1,2,13]
    let expected=240,lag=0
    for(let i=0;i<events.length;i++){
      const dy=events[i]*height/(480*gain)
      const e={timeStamp:1000*i/hz,movementY:dy,clientY:10,pointerType:'mouse'}
      m.move({...e,getCoalescedEvents:()=>[{movementY:dy*.3},{movementY:dy*.7}]},true)
      m.move(e,false)
      expected+=events[i]
      lag+=1/hz
      while(lag>=STEP){c.step(STEP,input);lag-=STEP}
      c.followPointer(input,0)
      assert.ok(Math.abs(c.f.y-expected)<1e-6)
      count++
    }
  }
  assert.equal(count,1890)
})
test('relativo aplica ganho uma vez, reverte na borda, absoluto ignora ganho e suavização é optativa',()=>{
  const {c,input,controller:m}=controller(960,2.5)
  m.move({movementY:20},false);m.move({movementY:20},false)
  assert.equal(input.y,290)
  c.step(STEP,input)
  assert.equal(c.f.y,290)
  m.move({movementY:-900},false);m.move({movementY:4},false)
  c.step(STEP,input)
  assert.equal(c.f.y,c.f.ph/2+5)
  const abs=controller(1440,50,false)
  abs.controller.move({clientY:1100},true)
  assert.equal(abs.input.y,360)
  abs.input.smooth=true;abs.c.step(STEP,abs.input)
  assert.ok(abs.c.f.y>240&&abs.c.f.y<360)
  abs.input.smooth=false;abs.c.step(STEP,abs.input)
  assert.equal(abs.c.f.y,360)
  const ice=duel();ice.f.frost=1;ice.step(STEP,{pointer:true,y:400})
  assert.ok(ice.f.y>240&&ice.f.y<245)
  const keys=duel()
  keys.step(STEP,{axis:1})
  assert.equal(keys.f.y,240+keys.pad[4]*STEP)
})
test('Pointer Lock tenta movimento bruto, aceita WebKit antigo e respeita a recusa e o cancelamento',async()=>{
  for(const kind of ['success','old','unsupported','denied','cancel']){
    const calls=[],listeners={},notices=[]
    const doc={addEventListener(k,v){listeners[k]=v},exitPointerLock(){doc.pointerLockElement=null;listeners.pointerlockchange()}}
    const field={requestPointerLock(opts){
      calls.push(opts)
      if(opts){
        if(kind==='old')throw new TypeError()
        if(kind!=='success')return Promise.reject({name:kind==='denied'?'NotAllowedError':'NotSupportedError'})
      }
      doc.pointerLockElement=field;listeners.pointerlockchange()
    }}
    const cap=new Capture(doc,field,()=>true,()=>{},s=>notices.push(s))
    cap.request()
    if(kind==='cancel')cap.release()
    await Promise.resolve()
    assert.deepEqual(calls[0],{unadjustedMovement:true})
    assert.equal(calls.length,['old','unsupported'].includes(kind)?2:1)
    assert.equal(cap.locked,!['cancel','denied'].includes(kind))
    assert.equal(notices.length,kind==='denied'?1:0)
    cap.release();assert.equal(cap.locked,false)
  }
})

