// Browser-only exercise, injected inside a temporary portable page by tools/firefox.py.
const testMode=location.hash.slice(1)
opts.lock=false;opts.muted=true
const button=action=>{
  const node=document.querySelector('[data-action="'+action+'"]')
  if(!node||node.disabled)throw Error('Missing '+action+' on '+ui.screen)
  node.click()
}
const failScreen=e=>{document.body.innerHTML='<pre style="font:20px monospace">'+e+'</pre>'}
const gameSample=new Render($('game'),$('glow'),opts)
painter=gameSample
window.addEventListener('load',()=>{
  try{
    if(testMode==='garage'){p.boss=true;button('garage');button('equip:0:1');button('equip:2:2');tickFrame(1920);return}
    button('new');button('difficulty');button('diff:0');$('seed').value='WIN'
    $('seed').dispatchEvent(new Event('input',{bubbles:true}));button('begin')
    const r=p.run
    if(testMode==='map'||testMode==='branch'||testMode==='mobile'){r.step=testMode==='branch'?2:1;r.path=route(r).slice(0,r.step).map(row=>row[0].id);show('map');return}
    if(testMode!=='run'){
      r.pad=4;r.diff=4;r.chips={10:3,17:1,20:3,32:3,48:3};r.cash=213
      if(testMode==='inventory'){button('inventory');return}
      r.step=4;r.sector=3;r.path=route(r).slice(0,4).map(row=>row[0].id)
      button('node:0')
      if(testMode==='brief')return
      button('fight')
      const f=battle.f
      for(let i=0;i<390;i++){battle.step(STEP,{y:f.balls[0]?.y??240})}
      if(testMode==='health'){r.hp=r.max*.62;f.hp=f.max*.18;f.shields=3;f.guard=1;f.criticalAt=f.t}
      painter.draw(battle,0);updateHud(battle);return
    }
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
})
