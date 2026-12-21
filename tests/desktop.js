// Offline integration test for the distributed JS (JavaScriptCore or Node).
// Stub the display, storage and event source only. Run the game's own input,
// fixed-step simulation, action routing, render calls and persistence code.
function platform(hz,height,mode){
  const handlers={},elements={}
  let raf,ms=0,profile=null,locks=0,releases=0,swings=0,frames=0,full=0
  const check=(ok,what)=>{if(!ok)throw Error(what)}
  const noop=()=>{}
  const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(t,k)=>t[k]??noop})
  const get=id=>elements[id]??={
    dataset:{},innerHTML:'',style:{},classList:{add:noop,remove:noop,toggle:noop},
    getBoundingClientRect:()=>({height,width:height*2,top:30}),
    getContext:k=>{check(k==='2d','unexpected WebGL layer');return ctx},closest:()=>null,
    addEventListener:(k,v)=>handlers[id+k]=v
  }
  const court=get('court'),body=get('body')
  const listen=(k,v)=>handlers[k]=v
  const doc={getElementById:get,body,documentElement:{},querySelector:get,querySelectorAll:()=>[],addEventListener:listen}
  const bridge={postMessage:s=>{if(s==='fullscreen')full++;else profile=s}}
  Object.assign(globalThis,{
    window:{devicePixelRatio:1,addEventListener:listen,webkit:{messageHandlers:{cyberPong:bridge}}},
    document:doc,performance:{now:()=>ms},location:{protocol:'file:'},navigator:{},Image:class{constructor(){this.naturalWidth=144}},
    setTimeout:noop,clearTimeout:noop,requestAnimationFrame:fn=>raf=fn
  })
  court.requestPointerLock=()=>{
    if(mode==='absolute'){handlers.pointerlockerror();return}
    locks++;doc.pointerLockElement=court;handlers.pointerlockchange()
  }
  doc.exitPointerLock=()=>{releases++;doc.pointerLockElement=null;handlers.pointerlockchange()}
  const click=action=>{
    const markup=get('view').innerHTML+get('topHud').innerHTML+get('bottomHud').innerHTML
    check(markup.includes('data-action="'+action+'"'),'missing button '+action+' in '+body.dataset.screen)
    const target={closest:()=>({dataset:{action}})}
    handlers.pointerdown({target,pointerType:'mouse'})
    handlers.click({target,detail:1})
  }
  function send(kind,button,dy,y){
    const e={target:court,pointerType:'mouse',pointerId:1,movementY:dy*height/480,
      button,timeStamp:ms,clientY:mode==='absolute'?30+y*height/480:100,preventDefault:noop}
    if(mode!=='mouse')handlers['courtpointer'+kind](e)
    if(mode==='mouse'||mode==='both')handlers['mouse'+kind](e)
  }
  const tick=()=>{raf(ms+=1000/hz);frames++}
  function play(api){
    const {p,input}=api
    const state=()=>body.dataset.screen
    if(p.run){
      check(p.settings.sensitivity===50,'restored sensitivity')
      click('continue')
      check(state()==='pause'&&!doc.pointerLockElement,'resume must start paused')
      click('resume')
      check(p.run.seed==='WIN'&&p.run.fight.hits>0,'save data')
      tick()
      handlers.blur()
      check(state()==='pause'&&!doc.pointerLockElement,'focus loss')
      return 'resumed'
    }
    check(p.settings.sensitivity===2.5,'default desktop gain')
    click('full');click('full');check(full===2,'fullscreen bridge')
    if(mode==='absolute'){click('settings');click('mouseMode:absolute');click('back')}
    click('new');click('difficulty');click('diff:0')
    handlers.input({target:{id:'seed',value:'WIN'}});click('begin')
    const r=p.run
    let checkpoint=null,shops=0
    for(let i=0;i<15;i++){
      check(state()==='map'&&!doc.pointerLockElement,'map '+i)
      click('node:0')
      if(state()==='brief'){
        click('fight')
        check(state()==='fight'&&!!doc.pointerLockElement===(mode!=='absolute'),'lock')
        const f=r.fight
        if(i===0){
          check(get('glow').hidden,'native field visible')
          send('move',0,mode==='absolute'?48:19.2,288)
          tick()
          check(Math.abs(f.y-288)<.001,'relative movement or duplicate '+f.y)
          send('down',0,0,288);check(f.swing>0,'left button')
          handlers.keydown({code:'Escape'})
          check(state()==='pause'&&!doc.pointerLockElement,'escape')
          click('settings')
          check(get('view').innerHTML.includes('id="sensitivity"'),'sensitivity slider')
          click('gain:10')
          check(JSON.parse(profile).settings.sensitivity===10,'sensitivity preset')
          handlers.input({target:{id:'sensitivity',value:'50'}})
          handlers.change({target:{id:'sensitivity'}})
          check(JSON.parse(profile).settings.sensitivity===50,'gain persisted')
          click('back');click('resume')
          ms+=1000;tick()
          check(state()==='pause'&&!doc.pointerLockElement,'stalled frame pause')
          click('resume')
          if(doc.pointerLockElement){
            doc.exitPointerLock()
            check(state()==='pause','lock loss')
            click('resume')
          }
        }
        for(let j=0;j<180*hz&&state()==='fight';j++){
          const b=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
          const aim=b?b.y+(b.y>240?-28:28):240
          const origin=input.y??f.y
          send('move',0,(aim-origin)/p.settings.sensitivity,aim)
          if(b&&b.x<96&&!f.cd){send('down',0,0,aim);if(f.swing)swings++}
          if(r.energy>=100&&!f.armed)send('down',2,0,aim)
          tick()
          if(!checkpoint&&f.hits>0&&!f.end){
            handlers.blur();checkpoint=profile
            check(state()==='pause'&&!doc.pointerLockElement,'pause save')
            click('resume')
          }
        }
        check(state()==='loot'&&!doc.pointerLockElement,'result '+i+' '+state())
        click('loot:'+r.loot[0])
        if(state()==='replace'){click('back');click('skip')}
      }else{
        check(state()==='shop'&&!doc.pointerLockElement,'shop')
        shops++;click('next')
      }
    }
    check(checkpoint&&state()==='victory'&&shops===3&&r.stats.perfect&&swings&&r.stats.drives&&locks===releases,'run results')
    check(JSON.parse(profile).run.phase==='victory','save victory')
    globalThis.report=JSON.stringify({mode,hz,height,frames,swings,locks,releases,shops,wins:r.stats.wins,
      hits:r.stats.hits,perfect:r.stats.perfect,overdrive:r.stats.drives,screen:state()})
    check(r.book.dealt>0&&r.book.seconds>0&&r.book.bosses===3,'1.6 encounter totals')
    const reportData=JSON.stringify(r.book)
    click('finish');click('history');click('summary:0')
    check(state()==='summary'&&JSON.stringify(p.history[0].book)===reportData,'history detail')
    click('back');check(state()==='history','back from summary')
    return checkpoint
  }
  return play
}
