import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Sound} from '../src/audio.js'
import {score} from '../assets/audio/score.js'
import {Capture} from '../src/pointer.js'
import {wardrobe,equip,fitCanvas,preview} from '../src/garage.js'
import {Render} from '../src/render.js'
import {drawOpponent} from '../src/scenery.js'
import {chassis} from '../src/foes.js'
import {newRun,route,enemies} from '../src/world.js'
import {Battle} from '../src/combat.js'
import {save,restore,defaults,advance,enterNode,settle} from '../src/progress.js'
import {install} from '../src/economy.js'
import {STEP} from '../src/physics.js'

function pointerFixture(){
  const events={}
  let requests=0,pauses=0,warnings=0,active=true
  const doc={addEventListener:(id,cb)=>events[id]=cb,exitPointerLock(){doc.pointerLockElement=null;events.pointerlockchange()}}
  const field={getBoundingClientRect:()=>({height:720}),requestPointerLock(){requests++;doc.pointerLockElement=field;events.pointerlockchange()}}
  const capture=new Capture(doc,field,()=>active,()=>{pauses++;active=false},()=>warnings++)
  return {capture,field,doc,events,counts:()=>[requests,pauses,warnings],live:v=>active=v}
}
test('pointer lock é exclusivo, Esc pausa, retomar recaptura e os menus não capturam',()=>{
  const {capture,doc,counts,live}=pointerFixture()
  capture.request();capture.request()
  assert.ok(capture.locked);assert.equal(capture.relative(240,-90),180)
  assert.equal(capture.relative(430,700),480)
  assert.equal(capture.relative(50,-270),0)
  doc.exitPointerLock();capture.request()
  assert.deepEqual(counts(),[1,1,0])
  live(true);capture.request();live(false);capture.release()
  assert.equal(capture.locked,false);assert.deepEqual(counts(),[2,1,0])
})
test('permissão negada ou recebida tarde não prende o cursor',async()=>{
  const {capture,field,doc,counts,live,events}=pointerFixture()
  field.requestPointerLock=()=>Promise.reject(Error('denied'))
  capture.request();await Promise.resolve()
  events.pointerlockerror()
  assert.deepEqual(counts(),[0,0,1])
  field.requestPointerLock=()=>undefined;capture.request();live(false);capture.release()
  doc.pointerLockElement=field;events.pointerlockchange();assert.equal(capture.locked,false)
  assert.deepEqual(counts(),[0,0,1])
})
test('trilhas únicas com cauda limitada, corte de eco, troca rápida e volume separado',()=>{
  const opt=defaults().settings,s=new Sound(opt)
  let intervals=0
  const old=global.setInterval
  global.setInterval=()=>++intervals
  const parameter=()=>({setValueAtTime(v,t){this.value=v},linearRampToValueAtTime(v,t){this.value=v;this.when=t},setTargetAtTime(v){this.value=v},cancelScheduledValues(){},exponentialRampToValueAtTime(){}})
  const unit=()=>({gain:parameter(),frequency:parameter(),delayTime:parameter(),connect(){},disconnect(){this.off=true},start(){},stop(t){this.until=t}})
  class Audio {
    currentTime=1;sampleRate=44100
    createOscillator=unit;createGain=unit;createBiquadFilter=unit;createBufferSource=unit;createDelay=unit;createDynamicsCompressor=unit
    createBuffer(){return {getChannelData:()=>new Float32Array(50)}}
  }
  global.window={AudioContext:Audio};global.document={hidden:false}
  try{
    s.init();s.init();s.tick()
    assert.equal(intervals,1);assert.ok(s.current.voices.size>0)
    const menu=s.current
    s.cue('shop');assert.equal(s.song,7)
    assert.ok(menu.nodes.every(n=>n.off));assert.equal(menu.voices.size,0)
    const r=newRun('A');r.node=route(r)[0][0]
    let last=-1
    const seen=new Set()
    for(let i=0;i<40;i++){
      r.node.arena=i%6;r.sector=1;r.stats.wins=i
      const b={f:{boss:false,balls:[],odFlash:0,combo:0},r}
      s.cue('fight',b)
      assert.notEqual(s.song,last);last=s.song;seen.add(s.song)
      const channel=s.current
      s.cue('fight',b)
      assert.equal(s.current,channel)
      assert.ok(menu.nodes.every(n=>n.off))
      s.ctx.currentTime+=.41;s.tick()
      assert.equal(s.outgoing,undefined)
      assert.equal(s.current.mix.gain.value,1)
    }
    assert.equal(seen.size,6)
    for(const v of seen)assert.equal(score[v].kick.length,16)
    s.cue('fight',{f:{boss:true},r});assert.equal(s.song,2)
    opt.music=0;opt.effects=81;s.sync()
    assert.equal(s.music.gain.value,0);assert.equal(s.sfx.gain.value,.81)
    s.cue('home');assert.equal(s.song,0)
  }finally{delete global.window;delete global.document;global.setInterval=old}
})
test('migração do perfil e persistência dos três grupos de visuais',()=>{
  const p=defaults()
  p.run=newRun('KEEP')
  p.settings={trail:2,skin:3,paint:3,reactor:3,finish:2,music:33,shake:false}
  const storage={v:JSON.stringify(p),getItem(){return this.v},setItem(_,v){this.v=v}}
  const restored=restore(storage)
  assert.deepEqual(restored.run,p.run);assert.equal(restored.settings.trail,2);assert.equal(restored.settings.lock,true)
  assert.deepEqual(wardrobe.map(x=>x[0]),['sparks','trail','strike'])
  for(const prop of ['skin','paint','reactor','finish'])assert.ok(!(prop in restored.settings))
  assert.equal(equip(restored,0,2),true);assert.equal(restored.chain,undefined)
  for(const [i,[key,,values,locks]] of wardrobe.entries()){
    for(const [j,item] of values.entries()){
      if(locks[j])restored[locks[j]]=true
      assert.ok(equip(restored,i,j),item)
      assert.ok(save(storage,restored))
      assert.equal(restore(storage).settings[key],j)
      assert.deepEqual(restore(storage).run,p.run)
    }
  }
  assert.equal(restore(storage).settings.music,33)
})
function canvas(w,h){
  const operations=[]
  const ctx=new Proxy({globalAlpha:1,createLinearGradient(){return {addColorStop(){}}}},{
    get(obj,field){return field in obj?obj[field]:(...args)=>{
      if(field==='drawImage'||field==='fillText')operations.push([field,...args])
      for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),field)
    }}
  })
  return {getBoundingClientRect:()=>({width:w,height:h}),getContext:()=>ctx,ctx,operations}
}
test('DPR, alta densidade, prévia e todos os adversários com face na posição 913',()=>{
  const dims=[[960,480,1],[1600,800,1],[1920,960,1],[2560,1280,1],[1280,640,2],[390,195,3],[1366,683,1.25]]
  const tex={naturalWidth:144}
  assert.equal(new Set(chassis.map(([path])=>readFileSync(path,'hex'))).size,enemies.length)
  for(const [w,h,dpr] of dims){
    const target=canvas(w,h)
    fitCanvas(target,960,480,dpr)
    assert.equal(target.width,Math.round(w*dpr));assert.equal(target.height,Math.round(h*dpr))
    for(const [i,enemy] of enemies.entries()){
      const f={t:5.17,ey:252,eh:enemy.h,phase:3,boss:i>=15,warn:'dash',cloak:0}
      drawOpponent(target.ctx,tex,i,f,.1)
      const [,img,sx,sy,sw,sh,x,y,width,height]=target.operations.at(-1)
      assert.deepEqual([sy,sw,sh,width],[0,16,48,32]);assert.ok([0,16,32,48].includes(sx));assert.equal(x,905+8);assert.equal(y,252-enemy.h/2)
      assert.equal(height,enemy.h);assert.ok(x+width<=960)
    }
    for(let i=0;i<4;i++)preview(target,tex,{skin:i,paint:i,finish:i%3,reactor:i,sparks:i%3,trail:i,strike:i%3},i,.16)
  }
})
test('três runs completas com cosméticos e renderização mantêm o resultado original',()=>{
  global.Image=class {naturalWidth=144}
  global.window={devicePixelRatio:1.5}
  try{
    for(const seed of ['WIN','VECTOR','LAIS']){
      const play=visual=>{
        const p=defaults(),r=p.run=newRun(seed,0,0)
        const tex=canvas(1400,700),opts={...p.settings,skin:3,paint:3,finish:1,reactor:3,sparks:2,trail:3,strike:2}
        const painter=new Render(tex,{getContext:()=>null},opts);painter.resize()
        for(let i=0;i<15;i++){
          enterNode(r,route(r)[r.step][0])
          if(r.phase==='brief'){
            const c=new Battle(r,(...args)=>{if(visual)painter.event(...args)})
            for(let step=0;step<180*120&&!c.f.end;step++){
              const f=c.f,b=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
              if(b&&b.x<96)c.press()
              if(r.energy>=c.cost&&!f.armed)c.drive()
              c.step(STEP,{y:b?b.y+(b.y>240?-28:28):240})
              if(visual&&step%12===0)painter.draw(c,.1)
            }
            assert.equal(c.f.end,'win',seed)
            settle(p,c);install(r,r.loot[0])
          }
          advance(r)
        }
        assert.equal(r.phase,'victory')
        return r
      }
      assert.deepEqual(play(true),play(false))
    }
  }finally{delete global.Image;delete global.window}
})

