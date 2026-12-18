// Execute the exact portable bundle against instrumented platform adapters.
// These tests cover event routing and draw/audio calls, not browser compositing.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import vm from 'node:vm'
import {newRun,route} from '../src/world.js'
import {defaults,enterNode} from '../src/progress.js'
import {Battle} from '../src/combat.js'
import {page} from '../src/ui.js'
import {Sound} from '../src/audio.js'
const tmp=mkdtempSync(join(tmpdir(),'cp-test-')),file=join(tmp,'reboot.html')
const build=spawnSync('python3',['build.py',file])
assert.equal(build.status,0)
const html=readFileSync(file,'utf8')
rmSync(tmp,{recursive:true})
const script=new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'release.js'})
function game(payload=null){
  const events={},elements={},draws=[]
  let frame,now=0
  const ctx=new Proxy({},{
    get:(_,name)=>(...args)=>{
      for(const a of args)if(typeof a==='number'&&!Number.isFinite(a))throw Error('Invalid canvas '+name)
      if(name==='drawImage'&&draws.length<30)draws.push(args[0].src.slice(0,22))
    }
  })
  const get=id=>elements[id]??={
    innerHTML:'',textContent:'',hidden:false,style:{},classList:{toggle(){},add(){},remove(){}},dataset:{},
    addEventListener:(k,fn)=>events[id+k]=fn,
    getContext:key=>key==='2d'?ctx:null,getBoundingClientRect:()=>({top:0,height:480})
  }
  const document={getElementById:get,body:get('body'),documentElement:{},querySelector:get,
    querySelectorAll:()=>[],addEventListener:(k,fn)=>events[k]=fn}
  const window={addEventListener:(k,fn)=>events[k]=fn,localStorage:{getItem:()=>payload,setItem:(_,s)=>payload=s}}
  const context={window,document,location:{protocol:'file:'},navigator:{},setTimeout(){},clearTimeout(){},
    requestAnimationFrame:fn=>frame=fn,Image:class {naturalWidth=1}}
  script.runInNewContext(context)
  const click=action=>{
    const markup=get('view').innerHTML+get('topHud').innerHTML+get('bottomHud').innerHTML
    assert.ok(markup.includes('data-action="'+action+'"'),'Ação ausente '+action+' em '+document.body.dataset.screen)
    events.click({target:{closest:()=>({dataset:{action}})},detail:0})
  }
  const run=n=>{for(let i=0;i<n;i++)frame(now+=1000/60)}
  return {click,run,events,draws,save:()=>payload,screen:()=>document.body.dataset.screen,view:()=>get('view').innerHTML}
}
test('HTML portátil sem recursos externos e navegação real do pacote',()=>{
  assert.ok(!html.includes('assets/'));assert.ok(!html.includes('src/main.js'))
  assert.ok(html.includes('data:image/webp;base64,'))
  const g=game()
  for(const action of ['codex','filter:2','back','settings','option:crt','back','history','badges','back','back','help','back','new','pad:1','difficulty','diff:0'])g.click(action)
  g.events.input({target:{id:'seed',value:'QA2026'}});g.click('begin')
  assert.equal(g.screen(),'map')
  g.click('node:0');g.click('fight');g.run(95)
  assert.ok(g.draws.length&&g.draws.every(s=>s.startsWith('data:image/png;base64,')))
  g.events.courtpointermove({clientY:165})
  g.click('swing');g.run(8);g.click('pause');g.click('inventory');g.click('back')
  g.click('home')
  const restored=game(g.save())
  restored.click('continue');assert.equal(restored.screen(),'pause')
  restored.click('resume');restored.run(3);assert.equal(restored.screen(),'fight')
  restored.events.courtpointermove({clientY:40})
  for(let i=0;i<1200&&restored.screen()==='fight';i++)restored.run(10)
  assert.equal(restored.screen(),'loss')
  restored.click('finish');restored.click('history');restored.click('repeat:0')
  assert.equal(restored.screen(),'setup')
})
test('telas de todas as rotas, recompensas e infinito',()=>{
  const p=defaults(),r=p.run=newRun('T')
  const ui={p,screen:'',filter:-1,draft:r,pending:13}
  for(let i=0;i<20;i++){
    r.node={...route(r)[1][1],event:i}
    ui.screen='event';assert.match(page(ui),/trade:1/)
  }
  for(let i=0;i<21;i++){
    r.node={...route(r)[4][0],foe:i}
    ui.screen='brief';assert.match(page(ui),/data-action="fight"/)
  }
  enterNode(r,route(r)[2][0]);ui.screen='shop';assert.match(page(ui),/data-action="roll"/)
  r.phase='loot';r.loot=[2,4,6];r.fight={earned:18,perfect:1,hits:6,best:4}
  for(const k of ['repair','inventory','loot','replace','pause','loss','victory','map']){
    ui.screen=k;assert.ok(!/NaN|undefined/.test(page(ui)),k)
  }
  r.phase='victory';r.sector=3;delete r.fight
  const g=game(JSON.stringify(p))
  g.click('continue');g.click('infinite');assert.equal(g.screen(),'map')
  assert.equal(JSON.parse(g.save()).run.sector,4)
})
test('Web Audio gera notas, ruído e automação de parâmetros finitos',()=>{
  let count=0
  function param(){return {setValueAtTime:check,exponentialRampToValueAtTime:check,setTargetAtTime:check}}
  function check(...args){assert.ok(args.every(Number.isFinite));count++}
  class AC{
    sampleRate=44100;currentTime=10
    createGain(){return {gain:param(),connect(){}}}
    createBuffer(){return {getChannelData:()=>new Float32Array(200)}}
    createOscillator(){return {frequency:param(),connect(){},start:check,stop:check}}
    createBufferSource(){return this.createOscillator()}
    createBiquadFilter(){return {frequency:{},connect(){}}}
    createDelay(){return {delayTime:{},connect(){}}}
    createDynamicsCompressor(){return this.createGain()}
  }
  const original=globalThis.setInterval
  globalThis.setInterval=()=>0
  globalThis.document={hidden:false};globalThis.window={AudioContext:AC}
  try{
    const s=new Sound(defaults().settings);s.init()
    for(const k of ['goal','damage','crit','drive','win','loss','multi','perfect','install','select','buy','synergy'])s.play(k)
    const r=newRun('A');r.node=route(r)[0][0]
    for(let i=0;i<100;i++){
      if(i===30)s.battle=new Battle(r)
      if(i===60){r.fight.boss=true;r.hp=2;r.fight.combo=12}
      s.ctx.currentTime+=.15;s.tick()
    }
    assert.ok(count>1000);assert.equal(s.song,2)
  }finally{globalThis.setInterval=original;delete globalThis.document;delete globalThis.window}
})
