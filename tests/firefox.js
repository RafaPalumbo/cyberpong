// Browser-only exercise, injected inside a temporary portable page by tools/firefox.py.
const testMode=location.hash.slice(1)
// The same throwaway browser may restore the preceding fixture on file: URLs.
p.run=null
Object.assign(opts,{absolute:false,lock:true,manual:false,muted:false})
if(testMode!=='settings'){opts.absolute=true;opts.lock=false;opts.muted=true}
const button=action=>{
  const node=document.querySelector('[data-action="'+action+'"]')
  if(!node||node.disabled)throw Error('Missing '+action+' on '+ui.screen)
  node.click()
}
const visibleStage=()=>getComputedStyle(stage).display!=='none'
const failScreen=e=>{document.body.style.background='#e000cf';document.body.innerHTML='<pre style="font:20px monospace">'+e+'</pre>'}
// Exercise the shipped CSS transitions at specific instants. In headless
// Firefox a mouse cannot hover a real window. Mirror the two pseudo-classes
// in the temporary page; keep every property and selector specificity intact.
function inspectEntry(scene){
  const btn=document.querySelector('.encounter:not([hidden]) .primary')
  for(const sheet of document.styleSheets){
    function inject(rules){
      for(const rule of rules){
        if(rule.selectorText?.includes(':hover')||rule.selectorText?.includes(':active'))
          rule.selectorText=rule.selectorText.replaceAll(':hover',':is(:hover,.qaHover)').replaceAll(':active',':is(:active,.qaPress)')
        if(rule.cssRules)inject(rule.cssRules)
      }
    }
    inject(sheet.cssRules)
  }
  const layout=()=>[...btn.parentElement.children].map(x=>[x.offsetLeft,x.offsetTop,x.offsetWidth,x.offsetHeight]).join('|')
  const settled=layout()
  const color=()=>getComputedStyle(btn).backgroundColor
  const base=color(),noMotion=scene==='entry-still'
  if(noMotion)document.body.classList.add('still')
  function change(cls,on,prop){
    btn.classList.toggle(cls,on)
    if(layout()!==settled)throw Error('Layout shifted '+cls+' '+settled+' vs '+layout())
    const animations=btn.getAnimations({subtree:true}).filter(a=>a.transitionProperty)
    if(noMotion){
      if(animations.length)throw Error('Reduced motion ignored')
      return
    }
    const transition=animations.find(a=>a.transitionProperty===prop)
    if(!transition)throw Error('No transition '+prop+' '+animations.map(a=>a.transitionProperty))
    const value=()=>getComputedStyle(btn).getPropertyValue(prop)
    const initial=value()
    for(const a of animations){a.pause();a.currentTime=a.effect.getTiming().duration*.46}
    const halfway=value()
    for(const a of animations)a.finish()
    if([initial,value()].includes(halfway))throw Error('No intermediate state '+prop+' '+initial+' '+halfway+' '+value())
    if(layout()!==settled)throw Error('Changed layout after transition')
  }
  change('qaHover',true,'background-color')
  if(color()===base)throw Error('Hover missing')
  if(scene==='entry-hover')return
  change('qaPress',true,'scale')
  if(scene==='entry-down')return
  change('qaPress',false,'scale')
  change('qaHover',false,'background-color')
  if(color()!==base)throw Error('Hover did not reset')
  const target=btn.dataset.action
  if(scene==='entry-go'){
    btn.click()
    if(ui.screen==='map'||!p.run.node)throw Error('Failed to enter '+target)
  }
}

const gameSample=new Render($('game'),$('glow'),opts)
painter=gameSample
window.addEventListener('load',()=>{
  try{
    const scene=testMode.split('-')[0]
    if(scene==='home'){show('home');return}
    if(scene==='settings'||scene==='help'){button(scene);return}
    if(scene==='garage'){p.boss=true;button('garage');button('equip:0:1');button('equip:2:2');tickFrame(1920);return}
    if(scene!=='run'){
      Object.assign(p,{first:true,boss:true,chain:true,elite:true,badges:['first','boss','chain','elite'],seen:[0,1,2,7,12,15,22,24,39,42,48,54,56,60]})
      p.history=['Vitória','Derrota','Interrompida','Derrota'].map((result,i)=>({result,date:'20.12.2026',points:54620-i*10500,sector:3-i%3,diff:i,pad:i,seed:'NEON-'+(94-i)}))
      if(['history','badges','codex'].includes(scene)){ui.inspect=60;show(scene);return}
      button('new');button('pad:3')
      if(scene==='setup')return
      button('difficulty');button('diff:2')
      $('seed').value=scene==='hydra'?'TESTE'+testMode.split('-')[1]:'NEON';$('seed').dispatchEvent(new Event('input',{bubbles:true}))
      if(scene==='diff')return
      button('begin')
      const r=p.run
      if(scene==='hydra'){
        button('node:0')
        const expected=testMode.split('-')[1]==='14'?'wideFan':'tight'
        if(r.node.foe!==13||!view.textContent.includes(modulesByKey[expected][2]))throw Error('Hydra preview')
        button('fight')
        const f=battle.f
        const log=[]
        battle.onModule=ev=>log.push(ev)
        for(let i=0;i<120*240&&!f.end;i++){
          const inbound=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
          if(inbound?.x<95&&inbound.x>55)battle.press()
          battle.step(STEP,{y:inbound?inbound.y+(inbound.y>240?-16:16):240})
          if(f.balls.some(b=>b.clone&&b.origin.foe!==13))throw Error('Unexpected copy')
          if(i%240===0)painter.draw(battle,1/60)
        }
        if(!f.end||!log.length||log.some(ev=>ev.key!==expected)||!f.copyCounts.Salva)throw Error('Hydra activation')
        if(f.balls.length||battle.book.copies)throw Error('Ball after end')
        document.body.dataset.cues=JSON.stringify({seed:r.seed,expected,log,created:f.copyCounts.Salva,score:r.points,t:f.t,result:f.end})
        updateHud(battle);painter.draw(battle,.17);return
      }
      if(['intro','broken','change','hidden','cloak','skipintro','dossier'].includes(scene)){
        const foe=scene==='cloak'||scene==='hidden'?3:15+Number(testMode.split('-')[1]||0)
        r.step=4;r.path=route(r).slice(0,4).map(row=>row[0].id)
        button('node:0')
        r.node={...r.node,kind:foe===3?'fight':'boss',foe}
        if(scene==='dossier'){r.diff=4;r.sector=3;show('brief');return}
        button('fight')
        const f=battle.f
        for(let i=0;i<77;i++)battle.step(STEP)
        if(scene==='skipintro')document.dispatchEvent(new KeyboardEvent('keydown',{code:'Enter',bubbles:true}))
        if(scene==='change'||scene==='broken'){
          battle.hurt(.7*f.max);battle.step(STEP)
          f.balls=[ball(711,166,675,-65)]
          for(let j=0;j<12;j++)battle.step(STEP)
          if(scene==='broken'){battle.hurt(f.max);battle.step(STEP)}
        }
        if(foe===3){
          f.think=0;f.balls=[ball(96,202,488,46)]
          for(let j=0;j<(scene==='cloak'?12:109);j++){
            battle.step(STEP)
            if(j%4===0)painter.draw(battle,4*STEP)
          }
          if(scene==='hidden'&&veilAlpha(f,3)!==0)throw Error('No optical cloak')
        }
        updateHud(battle);painter.draw(battle,scene==='broken'?.29:.12)
        return
      }
      if(scene==='call'){
        button('node:0');button('fight')
        const f=battle.f
        for(let j=0;j<32;j++)battle.step(STEP)
        if(testMode!=='call-serve'){
          const b=ball(LEFT+1,250,-590,0)
          f.balls=[b];battle.press();battle.step(STEP)
          if(testMode==='call-drive'){battle.gain(100);battle.drive()}
          if(testMode==='call-alert'){f.warn='split';f.cool=.22}
        }
        updateHud(battle);painter.draw(battle,.14);return
      }
      if(scene==='spectra'){
        r.chips={}
        button('node:0');button('fight')
        const f=battle.f
        const perfect=(count,balls)=>{
          f.balls=[ball(LEFT+1,f.y,-580,0)]
          f.cd=f.stop=f.swing=0
          button('swing')
          battle.step(STEP)
          if(f.perfect!==count||f.balls.length!==balls||Object.keys(f.copyCounts).length)
            throw Error('Spectra '+count+' '+f.perfect+' '+f.balls.length)
          updateHud(battle);gauge.sync(battle);painter.draw(battle,0)
        }
        perfect(1,1)
        if(testMode==='spectra-first'){
          for(let i=0;i<49;i++)battle.step(STEP)
          painter.draw(battle,0)
          return
        }
        perfect(2,1)
        button('pause')
        if(ui.screen!=='pause'||visibleStage())throw Error('Pause')
        button('resume')
        if(battle.f!==f||f.spectraUsed)throw Error('Resume')
        perfect(3,1)
        for(let i=0;i<49;i++)battle.step(STEP)
        painter.draw(battle,0)
        return
      }
      r.cash=143;r.energy=48;r.hp-=16;r.med=1;r.cell=2
      r.chips={10:2,17:1,20:3,48:1,60:2}
      r.step=1;r.path=[route(r)[0][0].id]
      if(scene==='map'||scene==='entry'||scene==='branch'||scene==='sector'){
        if(scene==='sector'){r.sector=3;route(r);r.path=[route(r)[0][0].id]}
        if(scene==='branch'){r.step++;r.path.push(route(r)[1][1].id)}
        show('map');if(scene==='entry')inspectEntry(testMode);return
      }
      if(scene==='saved'){show('home');return}
      const pausedPage={bag:'inventory',prefs:'settings',manual:'help',wardrobe:'garage'}
      const hudScenes=['ready','armed','discharge','empty','maxchips','returned','still','high','volt',...Object.keys(pausedPage)]
      if(scene==='maxchips'){
        r.slots=10
        Object.assign(r.chips,{0:1,1:1,2:1,3:1,4:1})
      }
      if(scene==='volt')r.pad=2
      r.step=[...hudScenes,'brief','boss','fight','pause','health','multi','refused'].includes(scene)?4:2
      r.path=route(r).slice(0,r.step).map(row=>row[0].id)
      if(r.step===4){
        button('node:0')
        if(scene==='boss')return
        if(scene==='brief'){r.node={...r.node,kind:'fight',foe:3};show('brief');return}
        button('fight')
        for(let i=0;i<400;i++)battle.step(STEP,{y:battle.f.balls[0]?.y??240})
        const f=battle.f
        f.shields=2;f.hp=Math.round(f.max*(scene==='health'?.18:.63));f.combo=4;r.points=12800
        if(scene==='multi'){
          f.balls=[ball(RIGHT-1,240,580,0)];f.pending.length=0
          f.loaded='burst';f.skills=['burst'];f.ey=240
          battle.returnBall(f.balls[0])
          f.balls.push(...f.pending.splice(0))
          for(let j=0;j<52;j++)battle.step(STEP,{y:240})
        }
        if(scene==='empty')r.energy=0
        if(scene==='high')r.energy=78
        if(['ready','armed','discharge','still','maxchips','volt'].includes(scene)){
          if(scene==='still'){opts.still=true;document.body.classList.add('still')}
          battle.gain(100);gauge.sync(battle)
          if(scene==='armed'){
            f.balls=[ball(420,223,-450,100)];button('drive')
            if(!f.armed)throw Error('Overdrive not armed')
          }
          if(scene==='discharge'){
            f.balls=[ball(320,241,555,-52)];button('drive')
            if(!f.drives)throw Error('Overdrive failed')
          }
        }
        updateHud(battle);gauge.sync(battle);painter.draw(battle,0)
        if(scene==='refused'){
          opts.absolute=false;opts.lock=true
          capture.request()
          document.dispatchEvent(new Event('pointerlockerror'))
        }
        if(scene==='pause'||pausedPage[scene]||scene==='returned'){
          const before=JSON.stringify(f)
          button('pause')
          if(visibleStage())throw Error('Visible stage on pause')
          if(scene==='returned'){
            for(const sub of ['settings','inventory','help']){
              button(sub)
              for(let i=0;i<18;i++)tickFrame(16*i)
              if(visibleStage()||before!==JSON.stringify(f))throw Error('Pause leak '+sub)
              button('back')
            }
            button('resume')
            if(!visibleStage()||before!==JSON.stringify(f))throw Error('Resume changed combat')
          }else if(pausedPage[scene]){
            if(scene==='wardrobe')button('settings')
            button(pausedPage[scene]);tickFrame(1920)
            if(visibleStage()||before!==JSON.stringify(f))throw Error('Pause leak '+scene)
          }
        }
        return
      }
      button('node:0')
      Object.assign(r.stats,{wins:12,hits:42,perfect:17,combo:8,drives:11,objectives:2});r.points=65720
      r.loot=[60,67,66];ui.pending=66
      if(scene==='vault')r.loot=[66,67]
      if(scene==='loot')r.fight={earned:54,objective:true,hits:12,perfect:7,best:6}
      if(['shop','trade','bought'].includes(scene)){
        r.phase='shop';r.stock=[45,60,78,15];r.reroll=0;show('shop')
        if(scene==='trade')button('shelf:trade')
        if(scene==='bought')button('buy:60')
        return
      }
      if(scene==='event')r.node.event=3
      show(scene);return
    }
    const musicTrail=[]
    if(testMode==='run-audio'){
      opts.muted=false;sound.init();clearInterval(sound.timer)
      const cue=sound.cue.bind(sound)
      sound.cue=(screen,owner)=>{
        const old=sound.current
        cue(screen,owner)
        if(old&&old!==sound.current&&old.voices.size)throw Error('Overlapping notes')
        sound.tick()
        if(screen==='pause'&&sound.current)throw Error('Still playing')
        if(owner&&(!sound.current||sound.current.owner!==owner||sound.current.index===0))throw Error('Wrong combat channel')
        if(owner&&sound.current.index!==sound.choose())throw Error('Wrong combat theme')
        if(screen==='shop'&&sound.current?.index!==7)throw Error('Wrong shop theme')
        musicTrail.push([screen,sound.song])
      }
    }
    button('new');button('difficulty');button('diff:0');$('seed').value='WIN'
    $('seed').dispatchEvent(new Event('input',{bubbles:true}));button('begin')
    const r=p.run
    let t=0,shots=0
    for(let i=0;i<15;i++){
      button('node:0')
      if(ui.screen==='shop'){button('next');continue}
      button('fight')
      if(!i){button('pause');button('resume')}
      const f=battle.f,d=court.getBoundingClientRect()
      for(let k=0;k<2400&&ui.screen==='fight';k++){
        const b=f.balls.filter(b=>b.vx<0).sort((a,b)=>a.x-b.x)[0]
        const aim=b?b.y+(b.y>240?-28:28):240
        const send=(type,button)=>court.dispatchEvent(new MouseEvent(type,{button,clientY:d.top+d.height*aim/480,bubbles:true}))
        send('mousemove',0)
        if(b&&b.x<102&&!f.cd){send('mousedown',0);shots++}
        if(r.energy>=battle.cost&&!f.armed&&(testMode!=='run-armed'||b)){
          if(testMode==='run-ready'){
            if($('reactor').dataset.mode!=='ready'||$('trigger').textContent!=='Overdrive')throw Error('Ready state missing')
            return
          }
          send('mousedown',2)
          if(testMode==='run-armed'&&f.armed)return
          if(testMode==='run-drive'&&f.odFlash>0){tickFrame(t+=32);return}
        }
        tickFrame(t+=50)
      }
      if(ui.screen!=='loot')throw Error('Stopped '+ui.screen+' '+r.seed+' '+i)
      button('loot:'+r.loot[0])
      if(ui.screen==='replace'){button('back');button('skip')}
    }
    if(testMode==='run-history'){
      const before=JSON.stringify(r.book)
      button('finish');button('history');button('summary:0')
      if(ui.screen!=='summary'||JSON.stringify(p.history[0].book)!==before)throw Error('Missing history')
      return
    }
    if(testMode==='run-audio'){
      const battles=musicTrail.filter(([k])=>k==='fight')
      if(battles.length!==13||musicTrail.at(-1)[1]!==12||battles[0][1]!==battles[1][1])throw Error('Missing fight or victory cue')
      if(battles.slice(2).some((v,j)=>v[1]===battles[j+1][1]))throw Error('Repeated consecutive battle')
      document.body.dataset.cues=JSON.stringify(musicTrail)
      return
    }
    if(testMode!=='run')throw Error('Missed '+testMode)
    if(ui.screen!=='victory'||!shots||!r.stats.perfect)throw Error('Missing victory or Perfect')
  }catch(err){failScreen(err+' '+err.stack)}
  finally{
    const animations=document.getAnimations()
    const clock=location.search.slice(1)
    for(const a of animations){
      if(clock){a.pause();a.currentTime=Number(clock)}
      else a.cancel()
    }
    if(active()){
      const hud=$('bottomHud')
      // The slanted end of the meter extends beyond its grid track on portrait phones.
      // Count that painted edge only if it still fits inside the viewport.
      const bounds=hud.getBoundingClientRect()
      const tip=document.querySelector('.conduit').getBoundingClientRect().right
      const allowance=Math.max(2,Math.ceil(tip-bounds.right)+1)
      if(!visibleStage()||!$('trigger').textContent||hud.scrollWidth>hud.clientWidth+allowance||
        bounds.left+hud.scrollWidth>innerWidth||tip>innerWidth||
        $('reserves').getBoundingClientRect().right>$('reactor').getBoundingClientRect().right+2||
        $('court').getBoundingClientRect().bottom>hud.getBoundingClientRect().top)
        failScreen('HUD layout '+testMode)
    }
    if(view.scrollWidth>view.clientWidth+2||active()&&stage.getBoundingClientRect().height>innerHeight+2)
      failScreen('Overflow '+testMode+' '+view.scrollWidth+' / '+view.clientWidth)
  }
})
