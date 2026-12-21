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
import {Battle,ball} from '../src/combat.js'
import {LEFT,STEP} from '../src/physics.js'
import {page} from '../src/ui.js'
import {Sound} from '../src/audio.js'
const tmp=mkdtempSync(join(tmpdir(),'cp-test-')),file=join(tmp,'reboot.html')
const build=spawnSync('python3',['build.py',file])
assert.equal(build.status,0)
const html=readFileSync(file,'utf8')
rmSync(tmp,{recursive:true})
const script=new vm.Script(html.split('<script>')[1].split('</script>')[0],{filename:'release.js'})
function game(payload=null,native=false){
  const events={},elements={},draws=[]
  let frame,now=0
  const ctx=new Proxy({},{
    get:(_,name)=>(...args)=>{
      for(const a of args)if(typeof a==='number'&&!Number.isFinite(a))throw Error('Invalid canvas '+name)
      if(name==='createLinearGradient')return {addColorStop(){}}
      if(name==='drawImage'&&draws.length<30)draws.push(args[0].src.split(',')[0])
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
  if(native)window.webkit={messageHandlers:{cyberPong:{postMessage:value=>{payload=value}}}}
  const lockStats={requests:0,releases:0}
  const classes=new Set()
  document.body.classList.toggle=(key,on)=>on?classes.add(key):classes.delete(key)
  get('court').requestPointerLock=()=>{
    lockStats.requests++
    if(get('stage').hidden||classes.has('suspended')){
      events.pointerlockerror();return
    }
    document.pointerLockElement=get('court')
    events.pointerlockchange()
  }
  document.exitPointerLock=()=>{
    lockStats.releases++;document.pointerLockElement=null;events.pointerlockchange()
  }
  const context={window,document,performance:{now:()=>now},location:{protocol:'file:'},navigator:{},setTimeout(){},clearTimeout(){},
    requestAnimationFrame:fn=>frame=fn,Image:class {naturalWidth=1}}
  script.runInNewContext(context)
  const click=action=>{
    const markup=get('view').innerHTML+get('topHud').innerHTML+get('bottomHud').innerHTML
    assert.ok(markup.includes('data-action="'+action+'"'),'Ação ausente '+action+' em '+document.body.dataset.screen)
    events.click({target:{closest:()=>({dataset:{action}})},detail:0})
  }
  const run=n=>{for(let i=0;i<n;i++)frame(now+=1000/60)}
  return {click,run,events,draws,lockStats,get,unlock:document.exitPointerLock,save:()=>payload,screen:()=>document.body.dataset.screen,view:()=>get('view').innerHTML}
}
test('HTML portátil sem recursos externos e navegação real do pacote',()=>{
  assert.ok(!html.includes('assets/'));assert.ok(!html.includes('src/main.js'))
  assert.ok(html.includes('data:image/webp;base64,'))
  const g=game()
  for(const action of ['codex','filter:2','back','settings','option:crt','back','history','badges','back','back','help','back','new','pad:0','difficulty','diff:2'])g.click(action)
  g.events.input({target:{id:'seed',value:'QA2026'}});g.click('begin')
  assert.equal(g.screen(),'map')
  g.click('node:0');g.click('fight');g.run(95)
  assert.ok(g.draws.length&&g.draws.every(s=>s.startsWith('data:image/'))&&g.draws.some(s=>s.includes('png')))
  g.events.courtpointermove({clientY:165})
  g.click('swing');g.run(8);g.click('pause');g.click('inventory');g.click('back')
  g.click('home')
  const restored=game(g.save())
  restored.click('continue');assert.equal(restored.screen(),'pause')
  restored.click('resume');restored.run(3);assert.equal(restored.screen(),'fight')
  restored.events.keydown({code:'KeyW',target:{tagName:'BODY'},preventDefault(){}})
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
  r.step=2;r.path=route(r).slice(0,2).map(row=>row[0].id);enterNode(r,route(r)[2][0]);ui.screen='shop';assert.match(page(ui),/data-action="roll"/)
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
  function param(){return {setValueAtTime:check,linearRampToValueAtTime:check,exponentialRampToValueAtTime:check,setTargetAtTime:check}}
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
    for(const k of ['goal','damage','crit','drive','charged','win','loss','multi','perfect','install','select','buy','synergy'])s.play(k)
    const r=newRun('A');r.node=route(r)[0][0]
    for(let i=0;i<100;i++){
      if(i===30)s.battle=new Battle(r)
      if(i===60){r.fight.boss=true;r.hp=2;r.fight.combo=12}
      s.ctx.currentTime+=.15;s.tick()
    }
    assert.ok(count>1000);assert.equal(s.song,2)
  }finally{globalThis.setInterval=original;delete globalThis.document;delete globalThis.window}
})

test('a versão distribuída solta na pausa e na perda de foco e libera a loja',()=>{
  const g=game()
  g.events.pointerdown({target:{closest:()=>null},pointerType:'mouse'})
  for(const k of ['new','difficulty','begin','node:0','fight'])g.click(k)
  assert.equal(g.lockStats.requests,1)
  g.events.mousemove({movementY:25});g.run(3)
  g.unlock()
  assert.equal(g.screen(),'pause');g.click('resume')
  assert.equal(g.lockStats.requests,2)
  g.events.blur();assert.equal(g.screen(),'pause')
  g.click('resume');g.events.keydown({code:'Escape'})
  assert.deepEqual(g.lockStats,{requests:3,releases:3})
  g.click('inventory');g.click('back');g.click('home')
  assert.deepEqual(g.lockStats,{requests:3,releases:3})
  const p=defaults();p.run=newRun('SHOP')
  p.run.step=2;p.run.path=route(p.run).slice(0,2).map(row=>row[0].id);enterNode(p.run,route(p.run)[2][0])
  const shop=game(JSON.stringify(p))
  shop.click('continue');assert.equal(shop.screen(),'shop');assert.equal(shop.lockStats.requests,0)
})
test('a oficina do pacote altera e salva a prévia sem consumir recursos',()=>{
  const p=defaults(),r=p.run=newRun('GARAGE')
  const g=game(JSON.stringify(p))
  g.click('garage')
  for(const action of ['equip:0:1','equip:1:4','equip:2:1']){
    g.click(action);g.run(5)
  }
  const after=JSON.parse(g.save())
  assert.equal(after.settings.sparks,1);assert.equal(after.settings.trail,4);assert.equal(after.settings.strike,1)
  assert.deepEqual(after.run,r)
  const resume=game(g.save());resume.click('garage');resume.run(2);resume.click('resetStyle')
  assert.equal(JSON.parse(resume.save()).settings.sparks,0)
})


function startMouse(){
  const g=game()
  g.events.pointerdown({target:{closest:()=>null},pointerType:'mouse'})
  for(const k of ['new','difficulty','begin','node:0','fight'])g.click(k)
  assert.equal(g.lockStats.requests,1)
  return g
}
const snapshot=g=>{g.events.blur();return JSON.parse(g.save()).run.fight}
const mouseEvent=(extra={})=>({pointerType:'mouse',pointerId:1,button:0,clientY:80,timeStamp:25,preventDefault(){},...extra})
test('captura com apenas Pointer Events move e ativa Swing sem mousedown',()=>{
  const g=startMouse()
  g.events.courtpointermove(mouseEvent({movementY:38}))
  g.run(6)
  g.events.courtpointerdown(mouseEvent())
  const f=snapshot(g)
  assert.deepEqual([f.y,f.swing],[278,.16])
})
test('eventos de compatibilidade não duplicam movimento e o caminho só de mouse funciona',()=>{
  const g=startMouse()
  g.events.courtpointermove(mouseEvent({movementY:-40}))
  g.events.mousemove(mouseEvent({movementY:-40}))
  g.events.mousemove(mouseEvent({movementY:12,timeStamp:27}))
  g.run(6)
  g.events.mousedown(mouseEvent())
  const f=snapshot(g)
  assert.deepEqual([f.y,f.swing],[212,.16])
})
test('retomar com teclado mantém W, S, setas e F após movimento do mouse',()=>{
  for(const code of ['KeyW','ArrowUp','KeyS','ArrowDown']){
    const g=startMouse()
    g.events.mousemove(mouseEvent({movementY:-30}));g.run(6)
    g.events.keydown({code:'Escape'})
    g.click('resume')
    const down=code=>g.events.keydown({code,target:{tagName:'BODY'},preventDefault(){}})
    down(code);g.run(3);g.events.keyup({code})
    down('KeyF')
    const f=snapshot(g)
    assert.ok(['KeyS','ArrowDown'].includes(code)?f.y>210:f.y<210)
    assert.equal(f.swing,.16)
  }
})

test('sob captura, eventos direcionados ao documento chegam à raquete',()=>{
  const g=startMouse(),target={closest:()=>null}
  g.events.pointermove(mouseEvent({target,movementY:37}))
  g.events.mousemove(mouseEvent({target,movementY:37}))
  g.run(6)
  g.events.pointerdown(mouseEvent({target}))
  const f=snapshot(g)
  assert.deepEqual([f.y,f.swing],[277,.16])
})
test('com captura desligada o clique e o movimento absoluto continuam ativos',()=>{
  const p=defaults();p.settings.lock=false
  const g=game(JSON.stringify(p))
  g.events.pointerdown({target:{closest:()=>null},pointerType:'mouse'})
  for(const k of ['new','difficulty','begin','node:0','fight'])g.click(k)
  g.events.courtpointermove(mouseEvent({clientY:160}));g.run(12)
  g.events.courtpointerdown(mouseEvent({clientY:160}))
  const f=snapshot(g)
  assert.deepEqual([f.y,f.swing,g.lockStats.requests],[160,.16,0])
})
test('toque movimenta sem ataque involuntário nem captura de mouse',()=>{
  const g=game()
  g.events.pointerdown({target:{closest:()=>null},pointerType:'touch'})
  for(const k of ['new','difficulty','begin','node:0','fight'])g.click(k)
  g.events.courtpointerdown(mouseEvent({pointerType:'touch',clientY:160}));g.run(14)
  const f=snapshot(g)
  assert.deepEqual([f.y,f.swing,g.lockStats.requests],[160,0,0])
})

test('sensibilidade salva na pausa, movimento reverso e retomada do perfil antigo',()=>{
  const g=startMouse()
  g.events.keydown({code:'Escape'})
  g.click('settings')
  g.events.input({target:{id:'sensitivity',value:'3'}})
  g.events.change({target:{id:'sensitivity'}})
  assert.equal(JSON.parse(g.save()).settings.sensitivity,3)
  g.click('back');g.click('resume')
  g.events.courtpointermove(mouseEvent({movementY:10}));g.run(6)
  assert.equal(snapshot(g).y,270)
  const again=game(g.save())
  again.events.pointerdown({target:{closest:()=>null},pointerType:'mouse'})
  again.click('continue');again.click('resume')
  again.events.courtpointermove(mouseEvent({movementY:1000}));again.run(30)
  again.events.courtpointermove(mouseEvent({movementY:-5,timeStamp:550}));again.run(4)
  assert.equal(snapshot(again).y,414)
})

test('perfil Linux antigo recupera luz e captura uma vez, sem alterar a partida',()=>{
  const p=defaults()
  p.run=newRun('PRESERVAR')
  p.settings.crt=false;p.settings.lock=false
  const g=game(JSON.stringify(p),true)
  const after=JSON.parse(g.save())
  assert.deepEqual(after.run,p.run)
  assert.equal(after.settings.sensitivity,2.5)
  assert.ok(after.settings.lock&&after.settings.crt)
  g.click('settings');g.click('option:crt');g.click('option:lock')
  const again=game(g.save(),true)
  again.click('settings');again.click('back')
  const saved=JSON.parse(again.save())
  assert.ok(!saved.settings.crt&&!saved.settings.lock)
  assert.equal(saved.settings.sensitivity,2.5)
  assert.deepEqual(saved.run,p.run)
  const web=game(JSON.stringify(p));web.click('settings');web.click('option:shake')
  const original=JSON.parse(web.save())
  assert.equal(original.settings.sensitivity,1)
  assert.ok(!original.settings.crt&&!original.settings.lock)
})

test('controle de sensibilidade aceita 50×, mantém passos finos e respeita o perfil salvo',()=>{
  const p=defaults()
  p.settings.sensitivity=5
  const g=game(JSON.stringify(p),true)
  g.click('settings')
  assert.match(g.view(),/id="sensitivity" type="range" min="0.5" max="50" step="0.25" value="5"/)
  for(const n of [1,2.5,5,10,15,25,50]){
    g.click('gain:'+n)
    assert.equal(JSON.parse(g.save()).settings.sensitivity,n)
    assert.ok(g.view().includes('>'+String(n).replace('.',',')+'×</output>'))
  }
  for(const [value,want] of [[.1,.5],[12.75,12.75],[90,50]]){
    g.events.input({target:{id:'sensitivity',value:String(value)}})
    g.events.change({target:{id:'sensitivity'}})
    assert.equal(JSON.parse(g.save()).settings.sensitivity,want)
  }
  const reopened=game(g.save(),true)
  reopened.click('settings')
  assert.match(reopened.view(),/value="50"/)
})
test('mesmo deslocamento físico move a raquete em proporção ao ganho após retomar',()=>{
  for(const gain of [5,10,15,25,50]){
    const g=startMouse()
    g.events.keydown({code:'Escape'})
    g.click('settings');g.click('gain:'+gain);g.click('back');g.click('resume')
    const e=mouseEvent({movementY:2})
    g.events.courtpointermove(e);g.events.mousemove(e)
    g.run(12)
    assert.equal(snapshot(g).y,240+2*gain)
  }
})

test('cofre no HTML, troca de chip, retomada e caminho persistente',()=>{
  const p=defaults(),r=p.run=newRun('JOIN')
  r.step=2;r.path=[route(r)[0][0].id,route(r)[1][2].id]
  r.chips={1:1,2:1,3:1,4:1,5:1}
  const g=game(JSON.stringify(p))
  g.click('continue')
  assert.doesNotMatch(g.view(),/data-action="node:0"/)
  g.click('node:2')
  assert.equal(g.screen(),'vault')
  const opened=JSON.parse(g.save()).run
  assert.equal(opened.loot.length,2)
  const again=game(g.save());again.click('continue')
  assert.equal(again.screen(),'vault')
  const item=opened.loot.find(id=>!r.chips[id])??opened.loot[0]
  again.click('loot:'+item)
  if(again.screen()==='replace')again.click('swap:1')
  const next=JSON.parse(again.save()).run
  assert.equal(again.screen(),'map')
  assert.equal(next.chips[item],(r.chips[item]||0)+1)
  assert.equal(next.cash,r.cash)
  assert.deepEqual(next.path,opened.path)
  assert.deepEqual(next.network,r.network)
  assert.equal(next.step,3)
  assert.ok(!next.loot)
  assert.deepEqual(again.lockStats,{requests:0,releases:0})
})
test('captura automática e modo relativo independentes, clique para capturar, suavização persistente',()=>{
  const g=game()
  g.events.pointerdown({target:{closest:()=>null},pointerType:'mouse'})
  for(const k of ['settings','option:lock','option:smooth','back','new','difficulty','begin','node:0','fight'])g.click(k)
  assert.equal(g.lockStats.requests,0)
  g.events.courtpointerdown(mouseEvent())
  assert.equal(g.lockStats.requests,1)
  g.events.courtpointermove(mouseEvent({movementY:120}))
  g.run(1)
  g.click('pause')
  const p=JSON.parse(g.save())
  assert.ok(p.settings.smooth&&!p.settings.lock)
  assert.equal(p.settings.absolute,false)
  assert.ok(p.run.fight.y>240&&p.run.fight.y<360)
  assert.equal(g.lockStats.releases,1)
  g.click('settings');g.click('mouseMode:absolute');g.click('back');g.click('resume')
  g.events.courtpointerdown(mouseEvent({clientY:340}))
  assert.equal(g.lockStats.requests,1)
})


test('trocar de absoluto para relativo restaura a captura ao iniciar e retomar sem clique extra',()=>{
  const g=game()
  for(const a of ['settings','mouseMode:absolute','mouseMode:relative','back','new','difficulty','begin','node:0','fight'])g.click(a)
  assert.deepEqual(g.lockStats,{requests:1,releases:0})
  g.events.keydown({code:'Escape'})
  assert.equal(g.screen(),'pause')
  g.click('resume')
  assert.deepEqual(g.lockStats,{requests:2,releases:1})
  assert.equal(snapshot(g).swing,0)
})
test('clique de captura e seu mousedown emparelhado não podem disparar Swing',()=>{
  const g=game()
  for(const a of ['settings','option:lock','mouseMode:absolute','mouseMode:relative','back','new','difficulty','begin','node:0','fight'])g.click(a)
  assert.equal(g.lockStats.requests,0)
  g.events.courtpointerdown(mouseEvent())
  g.events.mousedown(mouseEvent())
  assert.equal(g.lockStats.requests,1)
  assert.equal(snapshot(g).swing,0)
  const r=game(g.save())
  r.click('continue');r.click('resume')
  assert.equal(r.lockStats.requests,0)
  r.events.courtpointerdown(mouseEvent())
  r.events.courtpointerdown(mouseEvent({timeStamp:125}))
  assert.ok(snapshot(r).swing>0)
})
test('preferência manual e ganho de um perfil relativo 1.4 são preservados',()=>{
  const p=defaults()
  Object.assign(p.settings,{absolute:false,lock:false,sensitivity:13.5})
  const g=game(JSON.stringify(p))
  for(const a of ['new','difficulty','begin','node:0','fight'])g.click(a)
  assert.equal(g.lockStats.requests,0)
  assert.equal(JSON.parse(g.save()).settings.sensitivity,13.5)
})


test('a loja mantém saldo e estoque ao alternar entre comprar, melhorar e vender',()=>{
  const p=defaults(),r=p.run=newRun('VITRINE',3)
  r.chips={60:1} // Existing 1.5.1 run with Dual Core.
  r.step=2;r.path=route(r).slice(0,2).map(row=>row[0].id)
  enterNode(r,route(r)[2][0]);r.stock=[60,2,3,19];r.cash=500
  const g=game(JSON.stringify(p))
  g.click('continue')
  g.click('shelf:trade');g.click('up:60')
  const updated=JSON.parse(g.save()).run
  assert.equal(updated.chips[60],2)
  assert.ok(updated.cash<500)
  g.click('shelf:buy');g.click('buy:60')
  assert.equal(JSON.parse(g.save()).run.chips[60],3)
  g.click('shelf:trade');g.click('sell:60')
  g.click('shelf:buy')
  const sold=JSON.parse(g.save()).run
  assert.equal(sold.chips[60],undefined)
  assert.deepEqual(sold.stock,[-1,2,3,19])
  assert.ok(sold.cash<500)
  assert.equal(g.lockStats.requests,0)
})
test('as 80 fichas da coleção exibem níveis, ícones e recomendações válidas',()=>{
  const p=defaults()
  for(let inspect=0;inspect<80;inspect++){
    const markup=page({screen:'codex',filter:-1,inspect,p})
    assert.doesNotMatch(markup,/undefined|NaN/)
    assert.match(markup,/Combina com/)
    assert.match(markup,/data-action="related:/)
    assert.match(markup,/<b>III<\/b>/)
  }
})


test('Menus de pausa ocultam a arena, congelam o duelo e retomam a captura uma única vez',()=>{
  const g=startMouse()
  g.run(125)
  assert.equal(g.get('stage').hidden,false)
  g.click('pause')
  const frozen=JSON.parse(g.save()).run.fight
  assert.ok(frozen.t>0)
  for(const path of [['inventory'],['settings'],['help'],['settings','garage']]){
    for(const next of path){
      g.click(next)
      assert.equal(g.get('stage').hidden,true)
      assert.equal(g.screen(),next)
      g.run(120)
      assert.equal(g.lockStats.requests,1)
    }
    for(const _ of path)g.click('back')
    assert.equal(g.screen(),'pause')
    assert.equal(g.get('stage').hidden,true)
  }
  assert.equal(g.lockStats.releases,1)
  g.click('resume')
  assert.equal(g.get('stage').hidden,false)
  assert.equal(g.lockStats.requests,2)
  assert.equal(g.get('captureHint').hidden,true)
  assert.deepEqual(snapshot(g),frozen)
  assert.equal(g.lockStats.releases,2)
})
test('HUD sem atalhos de Swing ou Overdrive mantém F e Espaço ativos e documentados',()=>{
  const p=defaults(),r=p.run=newRun('PULSE')
  r.energy=100
  const g=game(JSON.stringify(p))
  assert.doesNotMatch(g.view(),/Vector|Setor 01|saved-line|[←→▶]/)
  g.click('continue');g.click('node:0');g.click('fight')
  const hud=g.get('bottomHud').innerHTML
  assert.doesNotMatch(hud,/Espaço|>F<|[←→▶]/i)
  assert.match(hud,/data-action="swing".*data-action="drive"/s)
  assert.equal(g.get('trigger').textContent,'Overdrive')
  for(const code of ['Space','KeyF'])g.events.keydown({code,target:{tagName:'BODY'},preventDefault(){}})
  assert.equal(g.get('trigger').textContent,'Overdrive armado')
  g.click('pause')
  const f=JSON.parse(g.save()).run.fight
  assert.ok(f.armed&&f.swing>0)
  g.click('help');assert.match(g.view(),/Pressione F/);assert.match(g.view(),/pressione Espaço/)
  g.click('back');g.click('resume')
  assert.equal(g.get('trigger').textContent,'Overdrive armado')
  g.click('drive')
  assert.equal(g.get('trigger').textContent,'Overdrive')
})

test('Refração da Spectra • pausa, retomada e nova rebatida no HTML distribuído',()=>{
  const p=defaults(),r=p.run=newRun('PAUSA',3)
  r.chips={}
  enterNode(r,route(r)[0][0])
  r.phase='fight'
  const c=new Battle(r),f=c.f
  f.balls=[ball(LEFT+1,f.y,-580,0)]
  c.press();c.step(STEP)
  assert.equal(f.balls.length,1)
  f.balls=[ball(LEFT+1,f.y,-580,0)]
  f.cd=f.stop=f.swing=0
  const g=game(JSON.stringify(p))
  g.click('continue');g.click('resume');g.click('pause')
  assert.equal(g.screen(),'pause')
  g.run(60)
  const paused=JSON.parse(g.save()).run.fight
  assert.equal(paused.spectraUsed,undefined)
  assert.deepEqual(paused.copyCounts,{})
  g.click('resume');g.click('swing');g.run(4);g.click('pause')
  const after=JSON.parse(g.save()).run.fight
  assert.equal(after.perfect,2)
  assert.equal(after.balls.length,1)
  assert.deepEqual(after.copyCounts,{})
})
test('perfil novo • cinco raquetes, cinco dificuldades, desafios e infinito disponíveis sem medalhas artificiais',()=>{
  const g=game(null,true)
  g.click('new')
  for(let i=0;i<5;i++){
    assert.doesNotMatch(g.view(),new RegExp('data-action="pad:'+i+'"[^>]*disabled'))
    g.click('pad:'+i)
  }
  g.click('difficulty')
  for(const [action,n] of [['diff',5],['challenge',3]])for(let i=0;i<n;i++){
    assert.doesNotMatch(g.view(),new RegExp('data-action="'+action+':'+i+'"[^>]*disabled'))
    g.click(action+':'+i)
  }
  g.click('endlessMode');g.click('begin')
  const profile=JSON.parse(g.save())
  const {pad,diff,challenge,endlessMode,rare,expanded}=profile.run
  assert.deepEqual({pad,diff,challenge,endlessMode,rare,expanded},{pad:4,diff:4,challenge:2,endlessMode:true,rare:true,expanded:true})
  assert.deepEqual(profile.badges,[])
  assert.equal(profile.clears,undefined)
  assert.equal(profile.history.length,0)
})
test('Hydra • perfis de teste reproduzíveis, prévia, aplicação, log e restauração de seed',()=>{
  for(const [seed,name] of [['TESTE14','Leque'],['TESTE86','Pinça'],['TESTE14','Leque']]){
    const g=game()
    for(const cmd of ['new','pad:3','difficulty','diff:2'])g.click(cmd)
    g.events.input({target:{id:'seed',value:seed}})
    g.click('begin');g.click('node:0')
    assert.match(g.view(),new RegExp(name))
    g.click('fight')
    const profile=JSON.parse(g.save())
    assert.equal(profile.run.node.foe,13)
    assert.deepEqual(profile.run.fight.rig,[name==='Leque'?'wideFan':'tight'])
    const again=game(g.save());again.click('continue');again.click('resume');again.run(31);again.click('pause')
    assert.deepEqual(JSON.parse(again.save()).run.fight.rig,profile.run.fight.rig)
  }
})
