import test from 'node:test'
import assert from 'node:assert/strict'
import {Battle,ball} from '../src/combat.js'
import {cpu} from '../src/ai.js'
import {modulesByKey,equipment} from '../src/rig.js'
import {newRun,route} from '../src/world.js'
import {STEP,RIGHT} from '../src/physics.js'
import {score} from '../assets/audio/score.js'
import {arrange} from '../src/music.js'
function pilot(foe,part){
  for(let i=0;i<500;i++){
    const r=newRun('T-'+i,0,3)
    r.sector=2;r.step=3;r.node={...route(r)[3][0],foe,rules:[]}
    if(equipment(r).includes(part))return new Battle(r)
  }
  throw Error(part)
}
const projectile=()=>ball(148,217,510,0)
const cases={cell:2,reserve:3,read:1,pivot:1,angle:2,edge:2,spin:3,plate:2,mend:2,wideFan:13,tight:13,dynamo:13,veil:7}
assert.deepEqual(Object.keys(cases).sort(),Object.keys(modulesByKey).sort())
for(const [part,foe] of Object.entries(cases)){
  test('especialização '+part+' altera combate e registra efeito',()=>{
    const c=pilot(foe,part),f=c.f,m=f.brain
    const control=new Battle(structuredClone(c.r)),a=control.f
    a.rig=a.rig.filter(key=>key!==part)
    m.en=a.brain.en=40
    const compareContact=(swing=false)=>{
      const b=ball(RIGHT,240,520,0),other={...b}
      c.returnBall(b,swing);control.returnBall(other,swing)
      return [b,other]
    }
    if(['read','pivot','angle','reserve'].includes(part)){
      f.balls=[projectile()];a.balls=[projectile()]
      m.velocity=a.brain.velocity=52
      if(part==='reserve')m.en=a.brain.en=7
      cpu(c,STEP);cpu(control,STEP)
      if(part==='angle')assert.notEqual(m.plan.contact,a.brain.plan.contact)
      else if(part==='reserve')assert.equal(m.en-a.brain.en,14)
      else assert.ok(Math.abs(f.think/a.think-(part==='read'?.92:.82))<1e-6)
    }
    if(part==='cell'){compareContact();assert.equal(m.en-a.brain.en,4)}
    if(part==='edge'){
      for(const expected of [3,0]){
        const [b,other]=compareContact(true)
        assert.equal(b.loss-other.loss,expected)
      }
    }
    if(part==='plate'){
      c.point(projectile(),true);control.point(projectile(),true)
      assert.equal(f.hp-a.hp,4)
    }
    if(part==='mend'){
      f.hp=a.hp=10
      for(let j=0;j<15;j++)compareContact()
      assert.equal(f.hp-a.hp,8)
    }
    if(part==='spin'){
      f.ey=a.ey=280
      const [b,other]=compareContact()
      assert.equal(Math.abs(b.spin-other.spin),305)
    }
    if(['wideFan','tight','dynamo'].includes(part)){
      f.loaded=a.loaded='burst';compareContact()
      if(part==='dynamo')assert.equal(m.en-a.brain.en,12)
      else{
        const spread=g=>g.pending[0].vy-g.pending[1].vy
        assert.ok(Math.abs(spread(f)/spread(a)-(part==='tight'?.68:1.22))<1e-6)
      }
    }
    if(part==='veil'){
      a.skills=a.skills.filter(key=>key!=='cloak')
      for(const who of [c,control]){
        who.f.balls=[projectile()];who.f.y=60;who.f.brain.en=18
        for(let i=0;i<64&&!who.f.cloak;i++)who.step(STEP)
      }
      assert.ok(f.cloak>0);assert.equal(a.cloak,0)
    }
    assert.ok(c.diagnostics.counts[part]>0)
    assert.ok(c.diagnostics.effects.some(row=>row.key===part&&Number.isFinite(row.change)&&row.change!==0))
    assert.deepEqual(new Battle(JSON.parse(JSON.stringify(c.r))).f.rig,f.rig)
  })
}
test('duas salvas na mesma troca têm orçamentos e bloqueios separados',()=>{
  const c=pilot(13,'tight'),f=c.f
  function volley(){
    f.loaded='burst';const b=ball(RIGHT,240,610,0)
    c.returnBall(b);const pair=f.pending.splice(0);f.balls.push(...pair)
    return pair
  }
  const [a,b]=volley(),[d,e]=volley()
  assert.notEqual(a.group,d.group)
  const before=c.r.hp;f.shields=1
  c.point(a,false);c.point(b,false)
  assert.equal(before,c.r.hp)
  c.point(d,false);c.point(e,false)
  assert.ok(c.r.hp<before)
})
test('15 partituras distintas, notas válidas e loop de 32 compassos',()=>{
  const patterns=new Set()
  for(const song of score){
    function cycle(start){
      const events=[]
      for(let i=0;i<512;i++)arrange(song,start+i,.58,(s,...values)=>{
        assert.ok(values.every(Number.isFinite))
        events.push([i,s,...values])
      })
      return events
    }
    const a=cycle(0)
    assert.deepEqual(a,cycle(512))
    patterns.add(JSON.stringify(a))
  }
  assert.equal(patterns.size,15)
})
