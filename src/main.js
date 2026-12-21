import {ready,padLocks,releasePolicy} from './access.js'
import {cashFlow,logbook} from './ledger.js'
import {DriveGauge} from './charge.js'
import {chips,colors,rarity} from './chips.js'
import {Capture,CourtInput,mouseGain,gainLabel} from './pointer.js'
import {economy} from './balance.js'
import {preview,fitCanvas,wardrobe,equip} from './garage.js'
import {newRun,route,clamp,shareCode,parseCode} from './world.js'
import {Battle} from './combat.js'
import {STEP} from './physics.js'
import {install,canInstall,buy,events,trade,repair} from './economy.js'
import {enterNode,advance,restore,save,record,settle,badges} from './progress.js'
import {page,makeHud,updateHud} from './ui.js'
import {Render} from './render.js'
import {Sound} from './audio.js'

const $=id=>document.getElementById(id),view=$('view'),stage=$('stage'),court=$('court')
let storage
try{storage=window.localStorage}catch{}
// The Linux host mirrors profile v1 to XDG. Keep the original WebKit
// localStorage key so that an existing installation migrates on first save.
const host=window.webkit?.messageHandlers?.cyberPong
const p=restore(host&&window.cpProfile?{getItem:()=>window.cpProfile}:storage),opts=p.settings
// Profiles from 1.2.0 have no sensitivity setting. Keep the old browser
// mapping and shorten the travel required for captured desktop input.
opts.absolute??=false
const upgradeLights=host&&opts.sensitivity==null&&opts.crt===false&&opts.lock===false
if(upgradeLights){opts.crt=true;opts.lock=true;opts.absolute=false}
if(!Number.isFinite(opts.sensitivity)||opts.sensitivity<mouseGain.min||opts.sensitivity>mouseGain.max)
  opts.sensitivity=host?2.5:1
function fullscreen(){
  if(host){host.postMessage('fullscreen');return}
  const mode=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.()
  mode?.catch(()=>say('Tela cheia indisponível'))
}
const ui={p,screen:'home',draft:{},filter:-1},sound=new Sound(opts)
let gauge,painter,battle,noticeId,exitClock=0,frames=0,sinceSave=0,lag=0,prior=0
const keys=new Set(),input={y:null,axis:0},stack=[]
const randomSeed=()=>Math.random().toString(36).slice(2,10).toUpperCase()
const clean=s=>s.toUpperCase().replace(/[^A-Z0-9_-]/g,'').slice(0,24)
const sample=new Image()
sample.src='assets/sprites/paddles.png'
let lastPointer='',lockLost=-Infinity
const capture=new Capture(document,court,()=>active()&&!battle?.f.end,()=>{
  lockLost=performance.now()
  pause()
},()=>{$('captureHint').hidden=false})
const controls=new CourtInput(capture,input,()=>battle.f.y,act,()=>!opts.absolute,
  ()=>opts.sensitivity,()=>battle.f.ph/2+battle.f.edge)
function resizeSurface(){
  capture.height=0
  if(active())painter?.resize()
  if(ui.screen==='garage')fitCanvas($('preview'),240,176)
}
window.addEventListener('resize',resizeSurface)
function grab(){
  if(opts.lock&&!opts.absolute&&!['touch','pen','pad'].includes(lastPointer))capture.request()
}
const active=()=>ui.screen==='fight'
function say(message,duration=2800){
  $('notice').classList.remove('award');$('notice').style.color=''
  $('notice').textContent=message;$('notice').classList.add('show')
  clearTimeout(noticeId);noticeId=setTimeout(()=>$('notice').classList.remove('show'),duration)
}
function acquired(id){
  const tier=chips[id].tier
  say(chips[id].name+' · '+rarity[tier],1650)
  sound.play(tier>=4?'legend':tier>=2?'rare':'install')
  const note=$('notice')
  note.classList.add('award')
  note.style.color=colors[tier]
  note.animate?.([{transform:'translate(-50%,12px) scale(.92)',opacity:0},{opacity:1,offset:.45},{transform:'translate(-50%,0)'}],lowMotion()?0:260)
}
function persist(){
  if(p.run)for(const id of Object.keys(p.run.chips).map(Number))if(!p.seen.includes(id))p.seen.push(id)
  const ok=save(storage,p)
  if(host){
    try{host.postMessage(JSON.stringify(p));return}catch{}
  }
  if(!ok)say('Armazenamento indisponível. Progresso apenas nesta sessão.')
}
const lowMotion=()=>!!opts.still||!!window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches
function acknowledge(raw){
  if(!view.querySelector||lowMotion()||!/^[a-z0-9:.]+$/i.test(raw))return
  const el=view.querySelector('[data-action="'+raw+'"]')
  if(!el)return
  const timing={duration:175,easing:'cubic-bezier(.17,.78,.25,1)'}
  if(el.getAttribute?.('role')==='switch'){
    const on=el.getAttribute('aria-checked')==='true'
    el.firstElementChild?.animate?.([{transform:on?'translateX(0)':'translateX(1.35em)'},{}],timing)
  }else if(el.matches?.('.selected,.service,.sell,.btns button,.tool')){
    el.animate?.([{scale:'.973',filter:'brightness(1.18)'},{scale:'1',filter:'brightness(1)'}],timing)
  }
}
function show(screen,keep=false,returning=false){
  const previous=ui.screen
  document.body.classList.toggle('returning',returning)
  document.body.classList.toggle('resuming',previous==='pause'&&screen==='fight')
  ui.screen=screen
  ui.touchNode=null
  document.body.classList.toggle('still',!!opts.still)
  document.body.classList.toggle('contrast',!!opts.contrast)
  document.body.classList.toggle('refresh',!!keep)
  document.body.classList.toggle('chief',screen==='brief'&&p.run?.node?.kind==='boss')
  const playing=active()
  document.body.classList.toggle('ingame',playing)
  if(screen==='map')document.body.dataset.band=String((p.run.sector-1)%3)
  if(!playing)capture.release()
  document.body.dataset.screen=screen;document.body.classList.toggle('no-fx',!opts.crt)
  const paused=screen==='pause'||stack.includes('pause')
  // Clear both hiding mechanisms before requesting lock during the resume click.
  document.body.classList.toggle('suspended',paused)
  stage.hidden=!playing
  if(paused)$('notice').classList.remove('show')
  if(playing){
    if(!keep){controls.reset();input.y=null}
    grab()
  }
  sound.cue(paused?'pause':stack[0]||screen,playing?battle:null)
  const scroll=keep?view.scrollTop:0
  view.innerHTML=page(ui)
  view.scrollTop=scroll
  if(!keep){controls.reset();input.y=null;keys.clear();lag=0}
  if(playing){
    makeHud(battle)
    gauge=new DriveGauge(battle,document,key=>sound.play(key),lowMotion)
    $('captureHint').hidden=!capture.failed;painter.resize();painter.draw(battle,0)
  }else if(screen==='garage')resizeSurface()
}
function go(screen){
  stack.length=0
  show(screen)
}
function openPage(screen){stack.push(ui.screen);show(screen)}
function back(){
  if(active()){pause();return}
  if(ui.screen==='pause'){if(performance.now()-lockLost>280)go('fight');return}
  if(stack.length)show(stack.pop(),false,true)
  else if(['brief','map','shop','vault','loot','event','repair'].includes(ui.screen)){persist();go('home')}
  else if(['victory','loss'].includes(ui.screen))act('finish')
}
function pause(){
  if(active()&&!battle.f.end){persist();go('pause')}
}
function loadBattle(){
  if(!painter)painter=new Render($('game'),$('glow'),opts)
  painter.reset()
  battle=new Battle(p.run,(type,x,y,label)=>{
    const {fight:f,node}=p.run
    if(f.boss&&['phase','attack','win'].includes(type))sound.signature(node.foe-15,type,f.phase)
    painter.event(type,x,y,label);sound.play(type,f.combo||0)
  })
  if(releasePolicy.development)window.cyberPongDiagnostics=()=>JSON.parse(JSON.stringify(battle.diagnostics))
  painter.prelude=battle.f.boss&&!battle.f.t&&!opts.skipIntro&&!lowMotion() ? .86 : 0
  exitClock=0;sinceSave=0
}
function enter(saved=false){
  ui.trading=false
  const r=p.run
  if(r.phase==='fight')loadBattle()
  persist();go(saved&&r.phase==='fight'?'pause':r.phase)
  if(!saved&&r.phase==='fight'&&r.fight.boss&&!opts.skipIntro&&!lowMotion())sound.signature(r.node.foe-15,'entry')
  if(r.phase==='victory')sound.play('clear')
}
function nextRoom(){advance(p.run);enter()}
function fresh(h){
  ui.draft={endlessMode:!!h?.endlessMode,pad:ready(p,padLocks[h?.pad])?h?.pad??0:0,diff:h?.diff??1,seed:h?.seed||randomSeed(),challenge:h?.challenge||0,prior:h}
  openPage('setup')
}
function begin(d){
  if(!ready(p,padLocks[d.pad])){say('Conclua uma run com a raquete anterior.');return}
  if(p.run)record(p,p.run.phase==='loss'?'Derrota':p.run.phase==='victory'?'Vitória':'Interrompida')
  p.run=newRun(clean(d.seed)||randomSeed(),d.pad,d.diff,{...(d.prior||p),endlessMode:!!d.endlessMode},d.challenge)
  enter()
}
function act(raw){
  if(!raw)return
  const [cmd,arg]=raw.split(':'),id=Number(arg||0),r=p.run,d=ui.draft
  if(active()){
    if(battle.f.end)return
    if(cmd==='pause'||cmd==='pauseInv'){
      pause();if(cmd==='pauseInv')openPage('inventory')
    }
    if(cmd==='swing')battle.press()
    if(cmd==='drive')battle.drive()
    if(['cell','med'].includes(cmd))battle.consume(cmd)
    if(active())gauge.sync(battle)
    return
  }
  sound.play('select')
  switch(cmd){
    case 'back':back();return
    case 'home':persist();go('home');return
    case 'new':fresh();return
    case 'summary':if(p.history[id]){ui.reportIndex=id;openPage('summary')}return
    case 'repeat':fresh(p.history[id]);return
    case 'continue':enter(true);return
    case 'resume':go('fight');return
    case 'full':fullscreen();return
    case 'mute':opts.muted=!opts.muted;sound.sync();break
    case 'gain':
      if(ui.screen!=='settings'||!mouseGain.presets.includes(id))return
      opts.sensitivity=id;break
    case 'option':
      opts[arg]=!opts[arg]
      if(arg==='lock'){opts.manual=!opts.lock;if(opts.lock)opts.absolute=false}
      sound.sync();break
    case 'mouseMode':opts.absolute=arg==='absolute';opts.lock=!opts.absolute&&!opts.manual;break
    case 'garage':openPage('garage');return
    case 'equip':{
      const value=Number(raw.split(':')[2])
      if(!equip(p,id,value)){
        const need=wardrobe[id][3][value]
        say(badges.find(b=>b[3]===need)?.[1]||'Bloqueado');return
      }
      sound.play('install');break
    }
    case 'resetStyle':for(const [key] of wardrobe)opts[key]=0;break
    case 'filter':ui.filter=id;ui.inspect=null;break
    case 'inspect':ui.inspect=id;break
    case 'related':ui.filter=-1;ui.inspect=id;break
    case 'endlessMode':d.endlessMode=!d.endlessMode;break
    case 'challenge':d.challenge=id;break
    case 'inventory':case 'badges':case 'settings':case 'history':case 'help':case 'codex':openPage(cmd);return
    case 'pad':d.pad=id;break
    case 'difficulty':openPage('diff');return
    case 'diff':d.diff=id;break
    case 'random':d.seed=randomSeed();d.prior=null;break
    case 'begin':begin(d);return
    case 'copy':{
      if(navigator.clipboard?.writeText)navigator.clipboard.writeText(shareCode(r)).then(()=>say('Seed copiada')).catch(()=>say('Seed '+shareCode(r)))
      else say('Seed '+shareCode(r))
      return
    }
    case 'shelf':ui.trading=arg==='trade';view.scrollTop=0;break
    case 'node':if(ui.screen==='map'&&enterNode(r,route(r)[r.step][id]))enter();return
    case 'fight':r.phase='fight';enter();return
    case 'trade':{
      const pick=events[r.node.event][id+2]
      if(trade(r,pick)){
        if(pick.chip!=null)acquired(pick.chip)
        else sound.play('install')
        nextRoom()
      }
      return
    }
    case 'fix':repair(r,economy.station);nextRoom();return
    case 'guard':r.bonus=2;nextRoom();return
    case 'next':nextRoom();return
    case 'loot':
      if(!canInstall(r,id)){ui.pending=id;openPage('replace');return}
      install(r,id);acquired(id);nextRoom();return
    case 'swap':delete r.chips[id];install(r,ui.pending);acquired(ui.pending);nextRoom();return
    case 'skip':cashFlow(r,economy.skip);r.cash+=economy.skip;nextRoom();return
    case 'sell':case 'buy':case 'up':case 'slot':case 'heal':case 'med':case 'cell':case 'roll':
      if(buy(r,cmd,id)){if(cmd==='up'||cmd==='buy')acquired(id);else{sound.play(cmd==='sell'?'sell':'buy');say(cmd==='roll'?'Ofertas renovadas':cmd==='sell'?'Chip vendido':'Compra concluída')}}
      break
    case 'infinite':r.sector++;route(r);r.phase='map';repair(r,economy.sectorHeal);enter();return
    case 'retry':begin(r);return
    case 'finish':record(p,r.phase==='loss'?'Derrota':'Vitória');persist();go('home');return
  }
  const refocus=document.activeElement?.dataset?.action
  persist();show(ui.screen,true);acknowledge(raw)
  if(typeof view.querySelector==='function'&&refocus&&/^[a-z0-9:.]+$/i.test(refocus))view.querySelector('[data-action="'+refocus+'"]')?.focus({preventScroll:true})
}

const moveKeys=['ArrowUp','ArrowDown','KeyW','KeyS']
const combatKeys={KeyF:'swing',Space:'drive',KeyQ:'med',KeyE:'cell',KeyI:'pauseInv'}
function navigate(delta){
  const els=[...view.querySelectorAll('button:not(:disabled),select,input')].filter(el=>el.getClientRects().length)
  if(ui.screen==='home')els.sort((a,b)=>Number(a.classList.contains('tool'))-Number(b.classList.contains('tool')))
  const index=els.indexOf(document.activeElement)
  let next=index<0?(delta<0?els.length-1:0):(index+delta+els.length)%els.length
  els[next]?.focus();sound.play('nav')
}
document.addEventListener('keydown',e=>{
  sound.init()
  if(!active()&&(e.code==='Enter'||e.code==='Space'))lastPointer='keyboard'
  if(e.code==='Escape'&&!e.repeat){back();return}
  if(e.altKey&&e.code==='Enter'&&!e.repeat){
    e.preventDefault();fullscreen();return
  }
  if(['INPUT','SELECT'].includes(e.target.tagName))return
  if(active()){
    if(e.code==='Enter'&&battle.f.boss&&battle.f.t<1.19){painter.skipTitle=true;painter.prelude=0}
    if(moveKeys.includes(e.code)){e.preventDefault();keys.add(e.code);input.y=null}
    if(combatKeys[e.code]){e.preventDefault();if(!e.repeat)act(combatKeys[e.code])}
  }else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
    e.preventDefault();navigate(['ArrowDown','ArrowRight'].includes(e.code)?1:-1)
  }else if(e.code==='Enter'&&e.target.tagName!=='BUTTON'&&!e.repeat){
    e.preventDefault();(view.querySelector('.start,.primary')||view.querySelector('button:not(:disabled)'))?.click()
  }
})
document.addEventListener('keyup',e=>keys.delete(e.code))
document.addEventListener('input',e=>{
  const el=e.target
  if(el.id==='seed'){
    const code=parseCode(el.value.trim())
    if(code){
      Object.assign(ui.draft,code,{prior:code})
      show('diff',true);say('Seed carregada · regras e equipamentos restaurados')
    }else{
      el.value=el.value.toUpperCase().replace(/[^A-Z0-9_~-]/g,'')
      ui.draft.seed=clean(el.value.split('~')[0]);ui.draft.prior=null
    }
  }
  if(el.id==='challenge')ui.draft.challenge=+el.value
  if(el.type==='range')el.style.setProperty('--pct',100*(+el.value-Number(el.min||0))/(Number(el.max)-Number(el.min||0))+'%')
  if(el.id==='music'||el.id==='effects')$(el.id+'Value').textContent=el.value+'%'
  if(el.id==='sensitivity'){
    opts.sensitivity=clamp(Number(el.value)||1,mouseGain.min,mouseGain.max)
    $('sensitivityValue').textContent=gainLabel(opts.sensitivity)
    document.querySelectorAll('.gain-presets button').forEach(button=>{
      button.classList.toggle('selected',button.dataset.action==='gain:'+opts.sensitivity)
    })
  }
  if(['music','effects'].includes(el.id)){opts[el.id]=+el.value;sound.sync();persist()}
})
document.addEventListener('change',e=>{if(e.target.id==='sensitivity')persist()})
function revealPoint(e){
  if(ui.screen!=='map')return
  const tile=e.target.closest?.('[data-point]')
  if(!tile?.dataset?.point)return
  const key=tile.dataset.point
  document.querySelectorAll('[data-detail]').forEach(info=>info.hidden=info.dataset.detail!==key)
  document.querySelectorAll('[data-point]').forEach(el=>el.classList.toggle('lit-up',el===tile))
}
document.addEventListener('focusin',revealPoint)
document.addEventListener('pointerover',e=>{
  revealPoint(e)
  if(!active()&&e.target.closest('button')&&!e.target.closest('button').contains(e.relatedTarget))sound.play('nav')
})
const liveKeys=['swing','drive','med','cell']
document.addEventListener('pointerdown',e=>{
  lastPointer=e.pointerType
  sound.init()
  if(capture.locked&&!court.contains?.(e.target))controls.down(e,true)
  const id=e.target.closest?.('button')?.dataset.action
  if(active()&&liveKeys.includes(id)){e.preventDefault();act(id)}
})
document.addEventListener('click',e=>{
  const btn=e.target.closest?.('button')
  if(!btn||btn.disabled)return
  if(e.pointerType)lastPointer=e.pointerType
  const id=btn.dataset.action
  if(active()&&liveKeys.includes(id)&&e.detail!==0)return
  if(ui.screen==='map'&&lastPointer==='touch'&&btn.dataset.point&&ui.touchNode!==id){
    ui.touchNode=id;revealPoint(e);return
  }
  act(id)
})
court.addEventListener('pointermove',e=>controls.move(e,true))
// Some engines retarget the locked pointer stream to the document.
document.addEventListener('pointermove',e=>{
  if(capture.locked&&!court.contains?.(e.target))controls.move(e,true)
})
court.addEventListener('pointerdown',e=>controls.down(e,true))
// WebKit and older desktop hosts may send only mouse events with lock.
function onCourt(e){return capture.locked||e.target===court||court.contains?.(e.target)}
document.addEventListener('mousemove',e=>{if(onCourt(e))controls.move(e,false)})
document.addEventListener('mousedown',e=>{if(onCourt(e))controls.down(e,false)})
court.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('blur',()=>{keys.clear();pause()})
document.addEventListener('visibilitychange',()=>{sound.sync();if(document.hidden){keys.clear();pause()}})
window.addEventListener('pagehide',()=>{capture.release();pause();persist()})
let held=[]
function gamepad(){
  const gamepads=navigator.getGamepads?.()
  const pad=gamepads&&Array.from(gamepads).find(Boolean)
  if(!pad){held=[];return 0}
  const pressed=pad.buttons.map(b=>b.pressed)
  const tap=i=>pressed[i]&&!held[i]
  if(pressed.some(Boolean)){lastPointer='pad';sound.init()}
  if(active()){
    const binds={0:'swing',2:'drive',4:'med',5:'cell',9:'pause'}
    for(const [i,k] of Object.entries(binds))if(tap(i))act(k)
  }else if(tap(1)||tap(9))back()
  else if(tap(12)||tap(14))navigate(-1)
  else if(tap(13)||tap(15))navigate(1)
  else if(tap(0)){
    const el=document.activeElement
    if(el.tagName==='BUTTON')el.click()
    else (view.querySelector('.start,.primary')||view.querySelector('button:not(:disabled)'))?.click()
  }
  held=pressed
  const y=pressed[12]?-1:pressed[13]?1:pad.axes[1]||0
  return Math.abs(y)>.17?y:0
}
function loop(now){
  // A stalled compositor must not let a rally continue without a visible frame.
  requestAnimationFrame(loop)
  if(active()&&prior&&now-prior>850&&!battle.f.end){
    prior=now;pause();say('Pausa automática após interrupção da imagem.');return
  }
  tickFrame(now)
}
function tickFrame(now){
  const dt=clamp((now-prior)/1000,0,.1);prior=now
  let axis=0
  try{axis=gamepad()}catch{}
  // Arena time comes from fixed steps. Add decisions, never pauses or background tabs.
  if(p.run&&!document.hidden&&['brief','map','shop','event','repair','vault','loot','replace'].includes(ui.screen))
    logbook(p.run).seconds+=dt
  if(ui.screen==='garage')preview($('preview'),sample,opts,p.run?.pad||0,now/1000)
  if(active()){
    const f=battle.f
    input.axis=axis||Number(keys.has('KeyS')||keys.has('ArrowDown'))-Number(keys.has('KeyW')||keys.has('ArrowUp'))
    if(input.axis){input.y=null;input.pointer=false}
    input.smooth=!!opts.smooth
    if(painter.prelude>0&&!lowMotion()&&!opts.skipIntro){
      painter.prelude=Math.max(0,painter.prelude-dt)
      painter.draw(battle,dt);return
    }
    painter.prelude=0
    lag+=dt
    while(lag>=STEP){battle.step(STEP,input);lag-=STEP}
    // Even if no simulation step is due on a 144+ Hz display, publish the
    // pointer position this frame. Collision detection stays at 120 Hz.
    if(input.pointer&&!input.smooth&&!f.end&&!f.frost)battle.followPointer(input,0)
    if(f.end&&capture.locked)capture.release()
    $('captureHint').hidden=!capture.failed||capture.locked||opts.absolute||f.end
    painter.draw(battle,dt)
    gauge.sync(battle)
    if(++frames%3===0)updateHud(battle)
    if((sinceSave+=dt)>1.5){persist();sinceSave=0}
    if(f.end&&(exitClock+=dt)>(f.boss&&f.end==='win'&&!lowMotion() ? .95:.68)){
      const n=p.badges.length
      settle(p,battle)
      if(p.badges.length>n)say('Conquista · '+badges.find(x=>x[3]===p.badges[n])[0])
      enter()
    }
  }
}
$('stars').innerHTML=Array.from({length:36},(_,i)=>`<i style="left:${(i*37)%100}%;top:${(i*i*7)%89}%;animation-delay:-${i*.47}s"></i>`).join('')
go('home')
if(upgradeLights){
  persist()
  say('Luz e captura reativadas · Ajuste a sensibilidade em Configurações')
}
requestAnimationFrame(loop)
if('serviceWorker' in navigator&&['https:','http:'].includes(location.protocol))navigator.serviceWorker.register('./sw.js').catch(()=>{})

