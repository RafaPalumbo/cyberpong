import {rail,updateRail} from './integrity.js'
import {economy,bosses,tuning} from './balance.js'
import {mouseGain,gainLabel} from './pointer.js'
import {emblem,displayFace} from './type.js'
import {arenas,enemies,pads,levels,kinds,moves,mods,route,destinations,trials,tints,shareCode} from './world.js'
import {chips,describe,colors,rarity,families,power} from './chips.js'
import {level,service,offerCost,canInstall,events,validEvent,units,sellValue,upgrade} from './economy.js'
import {badges,padLocks,levelLocks,ready,challenges} from './progress.js'
import {pattern} from './ai.js'
import {wardrobe,trailColors} from './garage.js'
import {chassis} from './foes.js'

const icon=emblem
const action=(id,label,cls='',disabled=false,title='')=>`<button data-action="${id}" class="${cls}" ${disabled?'disabled':''} ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const big=(id,s,off=false)=>action(id,s+icon('next'),'primary',off)
const sprite=(id,type='chip')=>`<i class="sprite ${type}" style="--i:${id%10};--j:${type==='chip'?Math.floor(id/10):id}"></i>`
const padImage=i=>sprite(i,'paddle')
const botImage=i=>`<img class="racket" src="${chassis[i][0]}" alt="Raquete de ${enemies[i].name}" style="--beam:${chassis[i][1]}">`
export const sceneStyle=i=>`--art:var(--arena${i});--tint:${tints[i]}`
const number=x=>String(x).padStart(2,'0')
const badgeName=k=>badges.find(b=>b[3]===k)?.[1]||''
const backButton=()=>action('back',icon('back')+'Voltar','sub')
const navButton=(id,glyph,label)=>action(id,icon(glyph)+label,'menu-button')
const cap=(label)=>`<span class="cap">${label}</span>`
const escText=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function titleScreen(p){
  const r=p.run
  return `<div class="tools">
    ${action('mute',icon(p.settings.muted?'mute':'sound'),'tool',false,p.settings.muted?'Ativar som':'Silenciar')}
    ${(document.documentElement.requestFullscreen||globalThis.window?.webkit?.messageHandlers?.cyberPong)?action('full',icon('full'),'tool',false,'Tela cheia'):''}</div>
    <div class="home ${r?'saved':''}"><img class="logo" src="assets/identity/logo.svg" alt="Cyber Pong Reboot">
      <nav>
        ${action(r?'continue':'new',icon('play')+(r?'Continuar':'Nova run')+icon('next'),'start primary')}
        ${r?`<small class="saved-line">${pads[r.pad][0]} · Setor ${number(r.sector)} · ${levels[r.diff]}</small>`+navButton('new','bolt','Nova run'):''}
        ${navButton('garage','paint','Personalizar')+navButton('codex','chip','Cyberchips')+navButton('history','history','Histórico')+navButton('settings','settings','Configurações')+navButton('help','help','Como jogar')}
      </nav></div>
    <footer><span>v1.5.0</span><span class="hints"><kbd>↑</kbd><kbd>↓</kbd> Navegar　<kbd>Enter</kbd> Selecionar</span></footer>`
}
function frame(title,sub,inside,tail='',cls='',extra='',index=''){
  return `<section class="sheet ${cls}"><header><div>${sub?cap(sub):''}<h1>${displayFace(title)}${index?'<b>'+index+'</b>':''}</h1></div>${extra}</header>${inside}${tail?'<div class="actions">'+tail+'</div>':''}</section>`
}
const padColors=['#4efce3','#ffb556','#faff72','#c497ff','#ff6583']
const vessel=(i,art=padImage(i))=>`<div class="vessel" style="--hue:${padColors[i]||'#ff6987'}"><div class="orbit"><i></i><i></i><i></i></div>${art}<span></span></div>`
function setup({draft:d,p}){
  const [name,style,hp,h,speed,id,tip]=pads[d.pad]
  const list=pads.map(([name,kind],i)=>{
    const locked=!ready(p,padLocks[i])
    return action('pad:'+i,`${padImage(i)}<span>${name}<small>${locked?badgeName(padLocks[i]):kind}</small></span>${locked?icon('lock'):d.pad===i?icon('next'):''}`,'pad-option '+(i===d.pad?'selected':''),locked)
  }).join('')
  return frame('Raquete','Nova run',`<div class="showroom" style="--hue:${padColors[d.pad]}"><div class="hangar-list">${list}</div>
    ${vessel(d.pad)}<div class="specs">${cap(style)}<h2>${displayFace(name)}</h2><p>${tip}</p>
    <div class="spec-line">${[['Vida',hp],['Altura',h],['Velocidade',speed]].map(([label,n])=>`<span>${label}<b>${n}</b></span>`).join('')}</div>
    <div class="initial">${sprite(id)}<div><small>Chip inicial</small><strong>${chips[id].name}</strong><p>${describe(id)}</p></div></div></div></div>`,big('difficulty','Continuar'),'load',backButton())
}
function difficulty({draft:d,p}){
  const descriptions=['+40 de vida. Mais tempo para aprender a mirar.','Tempo de reação e dano padrão.','O rival prevê ricochetes e prioriza ameaças.','Habilidades extras e 5 de vida a menos.','Leitura avançada, Corte e 10 de vida a menos.']
  const ranks=levels.map((n,i)=>{
    const locked=!ready(p,levelLocks[i])
    return action('diff:'+i,`<i class="rank r${i}">${Array.from({length:i+1},()=>'<b></b>').join('')}</i>${n}${locked?icon('lock'):''}`,d.diff===i?'selected':'',locked,locked?badgeName(levelLocks[i]):n)
  }).join('')
  return frame('Dificuldade',pads[d.pad][0],`<div class="run-options"><div class="ranks">${ranks}</div>
    <div class="mission"><h2>${displayFace(levels[d.diff])}</h2><p>${descriptions[d.diff]}</p>
    <h3>Desafio</h3><div class="tabs">${challenges.map((name,i)=>{
      const key=['','clear','elite'][i],locked=!ready(p,key)
      return action('challenge:'+i,(locked?icon('lock'):'')+name.split(' •')[0],d.challenge===i?'selected':'',locked,locked?badgeName(key):'')
    }).join('')}</div>
    <p>${['Três setores com as regras originais.','Três espaços fixos e 100 CR iniciais.','Cada gol inimigo causa 5 de dano extra.'][d.challenge]}</p>
    <div class="seedline"><label for="seed">${icon('seed')} Seed</label><input id="seed" spellcheck="false" maxlength="29" value="${escText(d.seed)}" placeholder="Aleatória">${action('random',icon('reset')+' Sortear','sub')}</div>
    <small>Cole uma seed compartilhada para repetir a configuração.</small>
    ${p.run?'<p class="warn">Iniciar encerra a run salva.</p>':''}</div></div>`,big('begin','Iniciar run'),'mission-screen',backButton())
}
// Suggested pairings are navigation aids, never extra effect triggers.
const linksByChip=[
  [60,67,61,66,69,70],[10,16,29,79],[2,5,19,25,31,42,48,60,71],
  [0,28,62,63,64,65,68],[7,17,20,26,40,47,66,78],[12,19,45,65,70],
  [4,55,57,58,69,71,72],[1,3,35,41,48,68,79],[30,32,33,36,37,38,46],
  [8,11,15,49],[9,23,52,59],[21,74,47],[22,25,28,78],[13,18,24,34,39],
  [14,44,49,73],[6,51,52],[53,58,74],[50,54,56,77],[61,75,16],
  [43,42,5],[27,40,77],[76,21,22],[20,27,29]
]
const partners=id=>[...new Set(linksByChip.filter(x=>x.includes(id)).flat())].filter(n=>n!==id)
const roman=['','I','II','III']
// Compare only the stat that changes. Keep the conditions visible once.
function changeLine(id,base,n){
  const value=k=>String(power(id,k)).replace('.',',')
  if(id===60){
    const chance=k=>power(id,k)<100?value(k)+'%':('1 garantida + '+(power(id,k)%100)+'%')
    return 'Por Perfect na bola principal '+(base===2?'uma cópia garantida e chance de outra <span class="delta">'+(power(id,base)%100)+'% → '+(power(id,n)%100)+'%</span>':'<span class="delta">'+chance(base)+' → '+chance(n)+'</span>')
  }
  const before=value(base),after=value(n)
  const suffix=chips[id].description.includes('#%')?'%':''
  return chips[id].description.replace('#'+suffix,'<span class="delta">'+before+suffix+' → '+after+suffix+'</span>')
}
function chipBody(id,n=1,r=null,offer=false){
  const item=chips[id],base=r?level(r,id):0,group=partners(id)
  const linked=group.filter(k=>r&&level(r,k))
  const compare=offer&&base&&base<n
  return `<div class="component" style="--rare:${colors[item.tier]}">
    <div class="core">${sprite(id)}<i></i></div>
    <div class="chip-copy"><small>${rarity[item.tier]} <span>· ${families[item.group]}</span></small>
    <strong>${item.name} <em>${compare?roman[base]+' → ':''}${roman[n]}</em></strong>
    <p>${compare?changeLine(id,base,n):describe(id,n)}</p>
    ${linked.length?`<span class="link">${icon('link')} ${linked.slice(0,2).map(k=>chips[k].name).join(' · ')}</span>`:''}</div></div>`
}
const priceTag=n=>`<span class="money">${icon('credit')}${n} CR</span>`
function inventory(r,shop=false){
  return `<div class="installed">${Object.keys(r.chips).map(Number).map(id=>{
    const n=level(r,id),u=upgrade(r,id)
    return `<article>${chipBody(id,n,r)}
      ${n<3?`<p class="upgrade"><b>${roman[n+1]}</b> ${changeLine(id,n,n+1)}</p>`:''}
      ${shop?`<div class="btns">${action('up:'+id,n===3?'Máximo':'Melhorar · '+u+' CR','',n===3||r.cash<u)}${action('sell:'+id,'Vender · '+sellValue(r,id)+' CR','sell')}</div>`:''}</article>`
  }).join('')||'<p>Nenhum chip instalado.</p>'}</div>`
}
function wallet(r){
  return `<div class="wallet"><b>${icon('heart')}${r.hp}<small>de ${r.max}</small></b><b>${icon('bolt')}${r.energy}</b>${priceTag(r.cash)}${action('inventory',icon('chip')+Object.keys(r.chips).length+' de '+r.slots,'',false,'Inventário')}</div>`
}
const circuitTypes={
  shop:['#ffdc75','Mercado','Chips, melhorias e reparos'],repair:['#5df59e','Oficina','Reparo ou dois escudos'],
  event:['#c29aff','Evento','Escolha um contrato'],vault:['#ffcd61','Cofre de dados','Escolha um de dois chips'],
  elite:['#ff865c'],trial:['#ffcb63'],arena:['#baacff'],fight:['#74e3ff'],boss:['#ff5275']
}
const nodeName=n=>n.kind==='event'?events[n.event][0]:circuitTypes[n.kind][1]||enemies[n.foe].name
function mapView(r){
  const rows=route(r),active=destinations(r),known=new Set(r.path)
  const next=new Set(active.map(n=>n.id)),front=new Set(next),paths=[],tiles=[],info=[]
  const coords=new Map(),routes=new Map()
  for(const n of active){
    const reachable=new Set([n.id]),idx=rows[r.step].indexOf(n)
    for(const row of rows)for(const k of row)if(reachable.has(k.id)){
      routes.set(k.id,(routes.get(k.id)||'')+' way'+idx)
      for(const to of k.next)reachable.add(to)
    }
  }
  for(const [i,row] of rows.entries())row.forEach((n,j)=>{
    const lift=[8,-19,16,-8,-12][i],bias=[0,-8,7,-4,0][i]
    coords.set(n.id,[78+i*210+(j-(row.length-1)/2)*bias,193+lift+(j-(row.length-1)/2)*125])
    if(front.has(n.id))for(const id of n.next)front.add(id)
  })
  for(const [i,row] of rows.entries())row.forEach((n,j)=>{
    const [x,y]=coords.get(n.id),type=n.kind,[color,label,description]=circuitTypes[type]
    const live=next.has(n.id),done=known.has(n.id),current=n.id===r.path.at(-1)
    for(const id of n.next){
      const [tx,ty]=coords.get(id)
      const cls=done&&known.has(id)?'lit':done&&next.has(id)?'flow':front.has(n.id)?'future':'dead'
      const d=`M${x} ${y}h${(tx-x)*.22}L${tx-(tx-x)*.22} ${ty}H${tx}`
      const way=(cls==='flow'?routes.get(id):routes.get(n.id))||''
      paths.push(`<path class="track ${cls}${way}" d="${d}"/><path class="pulse ${cls}${way}" d="${d}"/>`)
    }
    const key=i+'-'+j
    const text=description||(arenas[n.arena]+' · '+(n.rules.map(id=>mods[id][0]).join(' + ')||'Campo livre'))
    const payout=economy.purse[type]
    const more=n.kind==='trial'?trials[n.trial]+' para ganhar +'+economy.objective+' CR':''
    const state=live?'live':done?'visited':front.has(n.id)?'ahead':'closed'
    const tag=live?'button':'div'
    const title=kinds[type]+' · '+nodeName(n)
    tiles.push(`<${tag} class="terminal ${state} ${type} ${current?'here':''}${routes.get(n.id)||''}" data-point="${key}" style="left:${x/10}%;top:${y/4}%;--ink:${color}" ${live?'data-action="node:'+j+'"': 'tabindex="0"'} aria-label="${title}">
      <i>${icon(done?'check':type)}</i><b>${current?'Você':kinds[type]}</b></${tag}>`)
    info.push(`<div class="encounter" data-detail="${key}" style="--ink:${color}" ${active[0]===n?'':'hidden'}>
      <div class="landscape" style="${sceneStyle(n.arena)}">${label?icon(type):botImage(n.foe)}</div>
      <div><small>${live?'Disponível':current?'Posição atual':done?'Concluído':front.has(n.id)?'Adiante':'Rota fechada'} · ${kinds[type]}</small>
      <strong>${nodeName(n)}</strong><p>${text}${more?' · '+more:''}</p></div>${payout?priceTag(payout):''}
      ${live?action('node:'+j,'Entrar'+icon('next'),'primary'):''}</div>`)
  })
  return frame('Setor',levels[r.diff]+(r.sector>3?' · Infinito':''),
    `<div class="network" style="--sector:${(r.sector-1)%6*41}deg"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" aria-hidden="true">${paths.join('')}</svg>${tiles.join('')}</div>
     <div class="intel" aria-live="polite">${info.join('')}</div>`,action('home','Salvar e sair','sub')+action('copy',icon('seed')+' '+shareCode(r),'seed',false,'Copiar código da run'),'route-sheet',wallet(r),number(r.sector))
}


function brief(r){
  const n=r.node,e=enemies[n.foe],boss=bosses[n.foe-15]
  return frame(e.name,kinds[n.kind]+' · '+arenas[n.arena],`<div class="briefing" style="${sceneStyle(n.arena)}">
    <div class="arena-scene">${vessel(-1,botImage(n.foe))}</div>
    <div class="report"><h3>Habilidades</h3>
    ${pattern(r).map(id=>`<p><b>${moves[id][0]}</b> ${moves[id][1]}</p>`).join('')}
    <h3>Arena</h3>${(n.rules.length?n.rules:[0]).map(id=>`<p><b>${mods[id][0]}</b> ${mods[id][1]}</p>`).join('')}
    ${boss?`<p class="tip">${boss.tip}</p>`:''}
    ${n.kind==='trial'?`<p class="money">${trials[n.trial]} para ganhar +${economy.objective} CR.</p>`:''}
    ${!r.stats.wins?'<p class="tip">Defenda a esquerda. Clique ou aperte F perto da bola para usar Swing.</p>':''}</div></div>`,
    action('home','Salvar e sair','sub')+big('fight','Entrar na arena'),'brief '+(boss?'boss':'') ,wallet(r))
}
function shopView(r,trading=false){
  const serviceItem=(id,glyph,s,off)=>action(id,icon(glyph)+s+' <b>'+service(r,id)+' CR</b>','service',off||r.cash<service(r,id))
  return frame('Mercado','Setor '+number(r.sector),`<div class="tabs shop-modes">${action('shelf:buy',icon('shop')+' Comprar',trading?'':'selected')+action('shelf:trade',icon('chip')+' Melhorar e vender',trading?'selected':'')}</div>
    ${trading?`<div class="row"><h3>Equipados</h3><small>${r.med} kits · ${r.cell} células</small></div>${inventory(r,true)}`:`<div class="market">
    <aside class="vendor"><div><strong>Bit</strong><p>${r.cash>=80?'Hoje dá pra montar uma bela máquina.':'Se faltar crédito, compro seus chips.'}</p></div></aside>
    <div class="shelf"><div class="row"><h3>Cyberchips</h3>${serviceItem('roll','reset','Trocar ofertas')}</div>
    <div class="stock">${r.stock.map(id=>{
      if(id===-1)return '<div class="sold">'+icon('check')+' Vendido</div>'
      const cost=offerCost(r,id)
      return action('buy:'+id,chipBody(id,Math.min(3,level(r,id)+1),r,true)+(canInstall(r,id)?priceTag(cost):'<span>'+(level(r,id)>=3?'Nível máximo':'Sem espaço')+'</span>'),'offer',!canInstall(r,id)||r.cash<cost)
    }).join('')}</div>
    <div class="services">${serviceItem('heal','repair','Reparar 30',r.hp===r.max)}${serviceItem('med','heart','Kit +35 HP',r.med>=3)}${serviceItem('cell','bolt','Célula +60',r.cell>=3)}${serviceItem('slot','chip','Mais um espaço',r.slots>=10||r.challenge===1)}</div>
    </div></div>`}`,'','bazaar',wallet(r)+action('next','Sair da loja'+icon('next'),'exit-shop'))
}
function lootView(r,vault=false){
  const f=r.fight
  return frame(vault?'Cofre de dados':'Escolha um chip',vault?'Setor '+number(r.sector):'Vitória · +'+f.earned+' CR'+(f.objective?' · Desafio cumprido':''),
  `<p>${vault?'Leve um dos chips do cofre.':f.hits+' defesas　 ·　 '+f.perfect+' Perfect　 ·　 Combo máximo ×'+f.best}</p>
  <div class="rewards">${r.loot.map(id=>{
    const n=level(r,id)
    return action('loot:'+id,chipBody(id,n+1,r,true)+`<b class="take">${n?'Melhorar':canInstall(r,id)?'Instalar':'Substituir'} ${icon('next')}</b>`,'relic tier'+chips[id].tier)
  }).join('')}</div>`,action('skip','Trocar por '+economy.skip+' CR','sub'),'recovery',wallet(r))
}
function eventView(r){
  const [name,desc,...opts]=events[r.node.event]
  const summary=e=>Object.entries(e).map(([k,v])=>k==='chip'?chips[v].name:(v>0?'+':'')+v+' '+units[k]).join(' · ')
  return frame(name,'Evento · Setor '+number(r.sector),`<div class="choice-story"><div class="sign">${icon('event')}</div><div><p>${desc}</p><div class="stack">${opts.map((e,i)=>action('trade:'+i,summary(e)+icon('next'),'',!validEvent(r,e))).join('')}</div></div></div>`,action('next','Recusar','sub'),'story',wallet(r))
}
function statistics(r){
  const s=r.stats
  return `<div class="stats">${[['Pontos',r.points],['Vitórias',s.wins],['Perfect',s.perfect],['Combo',s.combo],['Overdrives',s.drives],['Desafios',s.objectives]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`
}
function options(s){
  const toggle=(id,label)=>`<div class="line"><span>${label}</span><button role="switch" aria-checked="${!!s[id]}" aria-label="${label}" data-action="option:${id}" class="switch"><i></i></button></div>`
  const meter=(id,label)=>`<label class="line"><span>${label}</span><input id="${id}" type="range" min="0" max="100" value="${s[id]}" style="--pct:${s[id]}%"><output id="${id}Value">${s[id]}%</output></label>`
  return frame('Configurações','',`<div class="options"><div>
    <h3>${icon('sound')} Áudio</h3>${meter('music','Música')+meter('effects','Efeitos')+toggle('muted','Silenciar')}
    <h3>${icon('full')} Vídeo</h3>${toggle('crt','Luz e ambiente')+toggle('shake','Tremor de tela')}
    <h3>${icon('arena')} Acessibilidade</h3>${toggle('still','Reduzir animações')+toggle('contrast','Contraste alto')}</div>
    <div><h3>${icon('settings')} Controles</h3><div class="tabs">${action('mouseMode:relative','Relativo',!s.absolute?'selected':'')+action('mouseMode:absolute','Absoluto',s.absolute?'selected':'')}</div>
    <p>${s.absolute?'O cursor fica livre e a raquete acompanha sua posição.':'O deslocamento do mouse move a raquete. Esc pausa e solta o cursor.'}</p>
    ${toggle('lock','Captura automática')+toggle('smooth','Suavização do mouse')}
    <label class="line mouse-gain"><span>Sensibilidade relativa</span><output id="sensitivityValue">${gainLabel(s.sensitivity??1)}</output>
    <input id="sensitivity" type="range" min="${mouseGain.min}" max="${mouseGain.max}" step="${mouseGain.step}" value="${s.sensitivity??1}" style="--pct:${100*((s.sensitivity??1)-.5)/49.5}%"></label>
    <div class="gain-presets">${mouseGain.presets.map(n=>action('gain:'+n,gainLabel(n),n===s.sensitivity?'selected':'')).join('')}</div>
    ${action('garage',icon('paint')+' Personalizar efeitos','sub')}</div></div>`,'','prefs',backButton())
}
function libraryView({p,filter=-1,inspect}){
  const items=chips.filter(x=>filter<0||filter===x.group)
  const id=items.some(x=>x.id===inspect)?inspect:items[0].id
  return frame('Cyberchips',p.seen.length+' de 80 instalados',`<div class="tabs filters">${['Todos',...families].map((n,i)=>action('filter:'+(i-1),n,filter===i-1?'selected':'')).join('')}</div>
  <div class="collection"><div class="tray">${items.map(x=>action('inspect:'+x.id,sprite(x.id)+(p.seen.includes(x.id)?'<i></i>':''),id===x.id?'selected':'',false,x.name)).join('')}</div>
  <aside class="sample">${chipBody(id,1)}
  ${[2,3].map(n=>`<p class="upgrade"><b>${roman[n]}</b>${describe(id,n)}</p>`).join('')}
  ${partners(id).length?'<small>Combina com</small><div class="partners">'+partners(id).slice(0,4).map(k=>action('related:'+k,sprite(k),'',false,chips[k].name)).join('')+'</div>':''}
  <span>${p.seen.includes(id)?'Instalado antes':[70,78].includes(id)&&!p.boss?'Derrote um chefe para liberar':'Por descobrir'}</span></aside></div>`,'','codex',backButton())
}
export function page(ui){
  const {p,screen}=ui,r=p.run
  switch(screen){
    case 'home':return titleScreen(p)
    case 'setup':return setup(ui)
    case 'diff':return difficulty(ui)
    case 'map':return mapView(r)
    case 'brief':return brief(r)
    case 'shop':return shopView(r,ui.trading)
    case 'vault':return lootView(r,true)
    case 'loot':return lootView(r)
    case 'event':return eventView(r)
    case 'repair':return frame('Oficina','Setor '+number(r.sector),`<div class="choice-story"><div class="sign">${icon('repair')}</div><div><p>Escolha um serviço gratuito.</p><div class="stack">${action('fix','Recuperar '+economy.station+' de vida','',r.hp>=r.max)}${action('guard','Dois escudos no próximo duelo')}</div></div></div>`,'','story repair',wallet(r))
    case 'replace':return frame('Substituir chip','Instalar '+chips[ui.pending].name,`<p>Escolha o chip a retirar.</p><div class="installed">${Object.keys(r.chips).map(id=>action('swap:'+id,chipBody(+id,level(r,id)),'offer')).join('')}</div>`,'','wide',backButton())
    case 'inventory':return frame('Inventário',pads[r.pad][0]+' · '+r.cash+' CR · '+Object.keys(r.chips).length+' de '+r.slots+' espaços',`<div class="supplies">${icon('repair')} ${r.med} kits ${icon('bolt')} ${r.cell} células ${icon('link')} Feedback +${r.feedback}</div>${inventory(r)}`,'','bag',backButton())
    case 'pause':return frame('Pausa','Setor '+number(r.sector)+' · '+escText(r.seed),`<div class="stack">${big('resume','Retomar')+navButton('inventory','chip','Inventário')+navButton('settings','settings','Configurações')+navButton('help','help','Como jogar')+navButton('home','back','Salvar e sair')}</div>`,'','pause')
    case 'loss':case 'victory':{
      const win=screen==='victory'
      return frame(win?'Circuito completo':'Fim de run','Setor '+number(r.sector)+' · '+escText(r.seed),statistics(r)+`<p>${win?'Continue com sua build ou registre a vitória.':'Os desbloqueios ficam disponíveis para a próxima tentativa.'}</p>`,action('finish',win?'Registrar vitória':'Menu principal','sub')+big(win?'infinite':'retry',win?'Modo infinito':'Repetir seed'),'result '+screen)
    }
    case 'garage':return garagePage(ui)
    case 'codex':return libraryView(ui)
    case 'history':return frame('Histórico',p.history.length+' runs',`<div class="row">${action('badges',icon('medal')+'Conquistas · '+p.badges.length+' de '+badges.length,'sub')}</div>${p.history.map((h,i)=>`<div class="log">${padImage(h.pad)}<div><strong>${escText(h.result)} · ${h.points} pts</strong><p>${escText(h.date)} · ${escText(h.seed)} · ${levels[h.diff]} · ${pads[h.pad][0]} · Setor ${h.sector}</p></div>${action('repeat:'+i,'Usar seed'+icon('next'))}</div>`).join('')||'<p>Ao concluir sua primeira run, você poderá repetir a seed aqui.</p>'}`,'','archive',backButton())
    case 'badges':return frame('Conquistas','Progresso',`<div class="achievements">${badges.map(([a,b,c,k])=>`<div class="log ${p[k]?'accent':''}">${icon(p[k]?'medal':'lock')}<div><strong>${a}</strong><p>${b} · ${c}</p></div></div>`).join('')}</div>`,'','archive',backButton())
    case 'settings':return options(p.settings)

    case 'help':return frame('Como jogar','Manual de campo',`<div class="manual"><h2>Defenda a esquerda</h2><p>Use W/S, setas, mouse, analógico esquerdo ou arraste na arena. A raquete rebate sozinha. Mire com as pontas e use o movimento para ajustar o ângulo. No modo relativo, a captura automática vem ligada. Esc pausa e libera o cursor. Se a captura for recusada, mova o mouse dentro da arena. Clique para capturar sem golpear. Após capturar, clique para usar Swing. Alt + Enter alterna a tela cheia. Faça a bola passar pelo rival até zerar sua integridade.</p>
    <h2>Swing e Perfect Hit</h2><p>Pressione F, clique, toque em Swing ou use A para ampliar o alcance. Acerte no último instante, a menos de ${tuning.perfectReach} pixels da raquete, para causar mais dano e ganhar ${tuning.energy[2]} de energia. Perfeitos e combos pagam até ${economy.skillBudget} CR por duelo. Chips de combate rendem até mais ${economy.chipBudget} CR.</p>
    <h2>Contra-ataques</h2><p>O rival ganha energia ao devolver a bola. Um arco rosa mostra o Swing defensivo. Ele pode gastar 78 EN para contra-atacar com Overdrive. O alerta amarelo antecede a habilidade. Quando aparecer CORTE, proteja a altura do marcador de saída. Em trocas longas, a raquete rival perde mobilidade.</p>
    <h2>Overdrive</h2><p>Com a barra cheia, pressione Espaço, botão direito, Overdrive ou X. O disparo acelera as bolas que já voltam ao inimigo. Se nenhuma estiver indo, ele fica armado. Pressione de novo para cancelar. A partir do quarto Overdrive defendido na mesma troca, o rival sofre ${tuning.overload} de dano por disparo defendido.</p>
    <h2>Multiball</h2><p>Spectra duplica no primeiro Perfect do duelo. Dual Core é independente e tenta duplicar em cada Perfect da bola principal. Réplicas têm núcleo vazado, duram até 5,6 s ou 3 defesas e não se multiplicam. A primeira causa 32% de dano. O leque inteiro chega a 58% da força da melhor réplica. Reação em Cadeia amplia esse teto. Rebater réplicas rende até 6 de energia por troca, sem combo, cura ou créditos.</p>
    <h2>Rede do setor</h2><p>As conexões ciano levam aos nós disponíveis. Caminhos apagados ficaram para trás. O cofre oferece duas opções de chip, mas passa longe da loja e do reparo. Todos os caminhos terminam no chefe.</p><h2>Monte sua build</h2><p>Vença três setores. Sua vida e energia passam de um duelo a outro. Escolha um chip por vitória e combine duplicatas até o nível 3. Nas lojas, compre kits (Q ou LB) e células (E ou RB). Use Esc ou Start para pausar. O progresso é salvo neste navegador.</p>
    <p>Cada bloco representa 10% de integridade. Um escudo bloqueia uma bola principal ou o grupo de réplicas da troca. O limite é de 5. Críticos acima de 100% convertem cada 10 pontos excedentes em +6,5% de dano. Danos seguidos têm 0,65 s de proteção. Chefes mudam de padrão ao perder um e dois terços de vida. Acompanhe os avisos amarelos.</p></div>`,'','medium',backButton())
    case 'fight':return ''
    default:throw Error('Tela desconhecida '+screen)
  }
}

export function makeHud(c){
  const r=c.r,n=r.node
  document.getElementById('court').style.cssText=sceneStyle(n.arena)
  document.getElementById('topHud').innerHTML=`<div class="side">${rail('health',pads[r.pad][0])}<small id="condition"></small></div>
  <div class="score"><small>${arenas[n.arena]} · S${number(r.sector)}</small><b id="score"></b><small id="streak"></small></div>
  <div class="side rival">${rail('damage',enemies[n.foe].name)}<small id="status"></small></div>
  ${action('pause',icon('pause'),'tool',false,'Pausar')}`
  document.getElementById('bottomHud').innerHTML=`<div class="loadout">${action('pauseInv',c.ids.map(id=>sprite(id)).join('')||icon('chip'),'rack',false,'Inventário')}<small id="balance"></small><small id="origins" role="status"></small></div>
  <div class="inputs">${action('med','', 'use')+action('cell','','use')+action('swing','<span class="shortcut">F</span> Swing','skill')+action('drive','<div id="energy"></div><span class="shortcut">Espaço</span><b id="trigger"></b>','skill')}</div>`
  updateHud(c)
}
export function updateHud(c){
  const {r,f}=c
  const write=(id,value)=>{const el=document.getElementById(id);if(el.textContent!==value)el.textContent=value}
  const meter=(id,ratio)=>document.getElementById(id).style.width=Math.min(100,ratio*100)+'%'
  meter('energy',r.energy/c.cost)
  updateRail('health',r.hp,r.max,f.shields,!!f.barrier)
  updateRail('damage',f.hp,f.max,+!!f.guard,false,f.t-f.criticalAt<.16)
  const status=f.frost?'GELO':f.barrier?'BARREIRA '+f.barrier.toFixed(1)+'s':f.immune?'PROTEÇÃO':f.until?.faraday>f.t?'FARADAY '+(f.until.faraday-f.t).toFixed(1)+'s':f.shields?f.shields+' ESC':''
  write('condition',(status?status+' · ':'')+r.energy+' EN')
  write('score',String(r.points).padStart(7,'0'))
  write('streak','COMBO ×'+f.combo)
  write('status',(f.freeze?'CONGELADO':f.brain.swing?'SWING':f.loaded?moves[f.loaded][0]:f.guard?'ESCUDO':f.boss?'FASE '+f.phase:kinds[r.node.kind])+' · '+Math.floor(f.brain.en)+' EN')
  const copies=f.labelUntil>f.t?f.volleyLabel:''
  document.getElementById('balance').hidden=!!copies
  write('balance',r.cash+' CR · '+(r.node.kind==='trial'?trials[r.node.trial]+' · '+Math.floor(f.t)+'s':f.perfect+' PERFECT'))
  write('origins',copies?'Cópias · '+copies:'')
  write('trigger',f.armed?'ARMADO':r.energy>=c.cost?'OVERDRIVE!':'OD '+r.energy+'/'+c.cost)
  const button=id=>document.querySelector('[data-action="'+id+'"]')
  for(const [id,label] of [['med','Q · Kit'],['cell','E · Cél']]){
    const el=button(id)
    el.hidden=!r[id]
    if(r[id])el.textContent=label+' ×'+r[id]
  }
  button('swing').classList.toggle('charging',!!f.cd)
  button('drive').classList.toggle('ready',r.energy>=c.cost)
  document.querySelectorAll('.rack .sprite').forEach((e,i)=>{const id=c.ids[i];e.classList.toggle('off',!c.lv(id)||f.until?.[({10:'vamp',17:'faraday',20:'loop',19:'living',70:'singular'})[id]]>f.t);e.classList.toggle('proc',c.activations[id]>f.t)})
}

function garagePage({p}){
  const options=wardrobe.map(([key,label,items,locks],i)=>{
    const n=p.settings[key]||0
    return `<div class="part"><b>${label}</b><div>${items.map((item,j)=>{
      const locked=!ready(p,locks[j])
      const tint=key==='trail'?trailColors[j]:null
      const glyph=tint?`<i class="dot" style="background:${tint}"></i>`:''
      return action('equip:'+i+':'+j,(locked?icon('lock'):glyph)+item,n===j?'selected':'',false,locked?badgeName(locks[j]):item)
    }).join('')}</div></div>`
  }).join('')
  return frame('Personalizar','Efeitos permanentes',`<div class="garage">
    <div class="preview"><canvas id="preview" width="480" height="352" aria-label="Prévia da sua raquete"></canvas>
    <small>${pads[p.run?.pad||0][0]} · prévia em tempo real</small>
    <p>As opções ficam salvas entre runs. Selecione um cadeado para ver como liberar o visual.</p>
    ${action('resetStyle','Restaurar original','sub')}</div>
    <div class="parts">${options}</div></div>`,'','wide',backButton())
}
