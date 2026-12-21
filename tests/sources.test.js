import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {newRun,route,enemies,shareCode,parseCode} from '../src/world.js'
import {LEFT,RIGHT,STEP,integrate} from '../src/physics.js'
import {pilots,posture,footwork} from '../src/rival.js'

function arena(pad=3,installed,foe=0){
  const r=newRun('SPECTRA',pad,2)
  r.node={...route(r)[0][0],foe,rules:[],kind:foe>=15?'boss':'fight'}
  if(installed)r.chips=installed
  return new Battle(r)
}
const serve=()=>ball(LEFT+1,240,-580,0)
const perfect=(c,b=serve())=>{c.hit(b,240,true,true);return b}
const resume=c=>new Battle(JSON.parse(JSON.stringify(c.r)))
import {releasePolicy,ready,padLocks,levelLocks,awardClear} from '../src/access.js'
import {defaults} from '../src/progress.js'
function fight(foe=13,pad=3){
  const r=newRun('TEST',pad,2)
  r.node={...route(r)[0][0],foe,kind:foe>=15?'boss':'fight'}
  r.phase='fight'
  return new Battle(r)
}
function fan(c){
  const f=c.f,b=ball(RIGHT,240,570,0)
  f.serve=.77;f.loaded='burst';c.returnBall(b)
  const [a,z]=f.pending.splice(0);f.balls=[b,a,z]
  return f.balls.slice()
}
test('21 adversários • apenas um retorno principal com habilidade compatível e carregada gera uma salva',()=>{
  for(const e of enemies)for(const mode of ['burst','split','smash','surge','']){
    const c=fight(e.id),f=c.f,b=ball(RIGHT,240,610,0)
    f.loaded=mode
    c.returnBall(b);c.returnBall(b)
    const n=f.skills.includes(mode)?({burst:2,split:1}[mode]||0):0
    assert.equal(f.pending.length,n,e.name+' '+mode)
    for(const a of f.pending){
      assert.deepEqual(a.origin,{foe:e.id,skill:mode,rally:0,parent:b.id})
      assert.ok(a.clone);assert.notEqual(b.id,a.id)
      c.hit(a,240,true,true);c.hit(a,240,true,true)
      f.loaded=mode;c.returnBall(a)
      assert.equal(f.loaded,mode);assert.equal(f.pending.length,n)
      assert.equal(a.contacts,2);assert.equal(a.origin.parent,b.id)
    }
    assert.equal(f.perfect,0)
  }
})
test('principal pontua • mantém as duas trajetórias, restaura, contabiliza os dois lados e saca uma vez',()=>{
  const c=fight(),[b,a,z]=fan(c)
  Object.assign(b,{x:967,vx:600,damage:12});Object.assign(z,{x:444,vx:500,vy:0})
  c.step(STEP);assert.equal(c.f.goals,1);assert.deepEqual(c.f.balls,[a,z])
  const d=resume(c),{f,r}=d;const loss=r.hp,hp=f.hp
  for(let i=0;i<40;i++)d.step(STEP)
  assert.equal(f.rally,0);assert.equal(f.balls.length,2)
  Object.assign(f.balls[0],{x:-7,vx:-600,loss:20,expiry:0})
  Object.assign(f.balls[1],{x:967,vx:600,damage:30,contacts:3})
  d.step(STEP)
  assert.equal(f.balls.length,0);assert.equal(loss-r.hp,6);assert.equal(hp-f.hp,10)
  assert.equal(d.book.dealt,22);assert.equal(d.book.taken,6)
  for(let i=0;i<88;i++)d.step(STEP)
  assert.equal(f.balls.length,0)
  for(let i=0;i<9;i++)d.step(STEP)
  assert.equal(f.balls.length,1);assert.equal(f.rally,1)
  assert.equal(f.balls[0].pace,undefined)
})
test('gol fatal por tempo de cruzamento, empate exato prioriza a principal, sem depender do array',()=>{
  for(const reverse of [true,false])for(const earlier of [true,false]){
    const c=fight(),{r,f}=c,[b,a]=fan(c)
    f.hp=1;r.hp=1
    Object.assign(b,{x:967,vx:460})
    Object.assign(a,{x:earlier?-7.5:-7,vx:-460})
    if(reverse)f.balls.reverse()
    c.step(STEP);assert.equal(f.end,earlier?'loss':'win')
    assert.equal(f.balls.length,0);assert.equal(f.pending.length,0)
    assert.equal(c.book.dealt+c.book.taken,1)
  }
})
test('duplo contato e reprocessamento do gol não repetem o efeito',()=>{
  const c=fight(),b=serve()
  perfect(c,b);perfect(c,b);assert.equal(c.f.perfect,1)
  c.point(b,true);const before=c.book.dealt
  c.point(b,true);c.point(b,false)
  assert.equal(c.f.goals,1);assert.equal(c.f.misses,0)
  assert.equal(c.book.dealt,before)
})
test('migração do perfil 1.6.0 • preserva inimigas, chips, estatísticas e pontos',()=>{
  const c=fight(),f=c.f
  c.r.chips={60:3,61:1,66:3,67:1,69:2,70:2}
  c.book.copies=9;f.spectraUsed=true
  f.balls=[serve(),...['Salva','Fragmentar','Dual Core','Fork','Tempestade','Spectra','Singularity','Cluster'].map(source=>({...serve(),source,clone:true}))]
  const d=resume(c)
  assert.deepEqual(d.f.balls.map(b=>b.origin?.skill),[undefined,'burst','split'])
  assert.deepEqual(d.r.chips,c.r.chips);assert.equal(d.book.copies,9)
  assert.equal(d.f.spectraUsed,undefined);assert.equal(d.book.dealt,0)
  assert.equal(d.f.goals,0);assert.equal(d.r.points,0)
})
test('aceleração da troca de ambos os lados, limite, Perfect e Overdrive em colisões rápidas',()=>{
  const c=arena(3,{},4),b=serve();c.random=()=>.5
  let prior=0
  for(let i=0;i<100;i++){
    for(const x of [LEFT+1,RIGHT-1]){
      b.x=x;b.y=240;b.vy=0
      assert.ok(integrate(c,b,STEP))
      assert.equal(b.vx>0,x===LEFT+1);assert.ok(b.pace>prior&&b.pace<=880)
      prior=b.pace
    }
  }
  const a=serve(),q=serve();c.hit(a,240,true,false);c.hit(q,240,true,true)
  assert.ok(q.pace>a.pace);assert.equal(q.damage-a.damage,7)
  c.r.energy=100;c.f.balls=[q];c.drive();assert.equal(q.vx,1460)
  q.x=RIGHT-9;assert.ok(integrate(c,q,STEP));assert.ok(q.vx<0)
  assert.equal(q.rallyHits,2)
})
test('desenvolvimento desbloqueia modos sem medalhas e lançamento exige vitórias em sequência',()=>{
  const p=defaults(),r=newRun('ABERTO',3,4,{endlessMode:true},2)
  assert.ok(releasePolicy.development)
  assert.ok(padLocks.every(lock=>ready(p,lock)));assert.ok(r.rare&&r.expanded)
  assert.equal(parseCode(shareCode(r)).endlessMode,true)
  assert.deepEqual(p,defaults())
  releasePolicy.development=false
  try{
    assert.ok(levelLocks.every(lock=>ready(p,lock)))
    assert.equal(padLocks.filter(lock=>ready(p,lock)).length,1)
    for(let pad=0;pad<4;pad++){
      const run={pad,sector:3,node:{kind:'boss'},fight:{end:'loss'}}
      awardClear(p,run);assert.equal(ready(p,padLocks[pad+1]),false)
      run.fight.end='win';awardClear(p,run)
      assert.equal(ready(p,padLocks[pad+1]),true)
    }
  }finally{releasePolicy.development=true}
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
