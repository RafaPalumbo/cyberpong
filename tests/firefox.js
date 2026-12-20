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
const failScreen=e=>{document.body.style.background='#e000cf';document.body.innerHTML='<pre style="font:20px monospace">'+e+'</pre>'}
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
      $('seed').value='NEON';$('seed').dispatchEvent(new Event('input',{bubbles:true}))
      if(scene==='diff')return
      button('begin')
      const r=p.run
      r.cash=143;r.energy=48;r.hp-=16;r.med=1;r.cell=2
      r.chips={10:2,17:1,20:3,48:1,60:2}
      r.step=1;r.path=[route(r)[0][0].id]
      if(scene==='map'||scene==='branch'||scene==='sector'){
        if(scene==='sector'){r.sector=3;route(r);r.path=[route(r)[0][0].id]}
        if(scene==='branch'){r.step++;r.path.push(route(r)[1][1].id)}
        show('map');return
      }
      if(scene==='saved'){show('home');return}
      r.step=['brief','boss','fight','pause','health','multi','refused'].includes(scene)?4:2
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
          f.balls=[ball(LEFT+1,f.y,-580,0)];f.pending.length=0;f.spectraUsed=false
          battle.hit(f.balls[0],f.y,true,true)
          f.balls.push(...f.pending.splice(0))
          for(let j=0;j<52;j++)battle.step(STEP,{y:240})
        }
        makeHud(battle);painter.draw(battle,0)
        if(scene==='refused'){
          opts.absolute=false;opts.lock=true
          capture.request()
          document.dispatchEvent(new Event('pointerlockerror'))
        }
        if(scene==='pause')button('pause')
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
        if(r.energy>=100&&!f.armed)send('mousedown',2)
        tickFrame(t+=50)
      }
      if(ui.screen!=='loot')throw Error('Stopped '+ui.screen+' '+r.seed+' '+i)
      button('loot:'+r.loot[0])
      if(ui.screen==='replace'){button('back');button('skip')}
    }
    if(ui.screen!=='victory'||!shots||!r.stats.perfect)throw Error('Missing victory or Perfect')
  }catch(err){failScreen(err+' '+err.stack)}
  finally{
    const animations=document.getAnimations()
    const clock=location.search.slice(1)
    for(const a of animations){
      if(clock){a.pause();a.currentTime=Number(clock)}
      else a.cancel()
    }
    if(view.scrollWidth>view.clientWidth+2||active()&&stage.getBoundingClientRect().height>innerHeight+2)
      failScreen('Overflow '+testMode+' '+view.scrollWidth+' / '+view.clientWidth)
  }
})
