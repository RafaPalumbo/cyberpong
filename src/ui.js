import {economy,bosses,tuning} from './balance.js'
import {mouseGain,gainLabel} from './pointer.js'
import {icon,lettering} from './type.js'
import {arenas,enemies,pads,levels,kinds,moves,mods,route,trials,tints,shareCode} from './world.js'
import {chips,describe,colors,rarity,families} from './chips.js'
import {level,service,offerCost,canInstall,events,validEvent,units,sellValue,upgrade} from './economy.js'
import {badges,padLocks,levelLocks,ready,challenges} from './progress.js'
import {pattern} from './ai.js'
import {wardrobe,trailColors} from './garage.js'
import {chassis} from './foes.js'

const action=(id,label,cls='',disabled=false,title='')=>`<button data-action="${id}" class="${cls}" ${disabled?'disabled':''} ${title?'aria-label="'+title+'" title="'+title+'"':''}>${label}</button>`
const big=(id,s,off=false)=>action(id,icon('play')+s,'primary',off)
const sprite=(id,type='chip')=>`<i class="sprite ${type}" style="--i:${type==='chip'?id%10:0};--j:${type==='chip'?Math.floor(id/10):id}"></i>`
const padImage=i=>sprite(i,'paddle')
const botImage=i=>`<img class="racket" src="${chassis[i][0]}" alt="Raquete de ${enemies[i].name}" style="--beam:${chassis[i][1]}">`
export const sceneStyle=i=>`--art:var(--arena${i});--tint:${tints[i]}`
const number=x=>String(x).padStart(2,'0')
const badgeName=k=>badges.find(b=>b[3]===k)?.[1]||''
const navButton=(id,glyph,label)=>action(id,icon(glyph)+lettering(label),'menu-button','',label)
function titleScreen(p){
  const has=p.run
  return `<div class="tools">
    ${action('mute',icon(p.settings.muted?'mute':'sound'),'tool',false,p.settings.muted?'Ativar som':'Silenciar')}
    ${(document.documentElement.requestFullscreen||globalThis.window?.webkit?.messageHandlers?.cyberPong)?action('full',icon('full'),'tool',false,'Tela cheia'):''}</div>
    <div class="home ${has?'saved':''}">
      <img class="logo" src="assets/identity/logo.svg" alt="Cyber Pong Reboot">
      <nav>
        ${action(has?'continue':'new',icon('play')+lettering(has?'CONTINUAR':'NOVA RUN')+'<i></i>','start',false,has?'Continuar':'Nova run')}
        ${has?navButton('new','bolt','Nova run'):''}
        ${navButton('garage','paint','Personalizar')}
        ${navButton('codex','chip','Cyberchips')}
        ${navButton('history','history','Histórico')}
        ${navButton('settings','settings','Configurações')}
        ${navButton('help','help','Como jogar')}
      </nav>
    </div>
    <footer><span><b class="slashes"></b> V1.3.0</span><span class="hints"><kbd>↑</kbd><kbd>↓</kbd> NAVEGAR　 <kbd>ENTER</kbd> SELECIONAR</span></footer>`
}
const backButton=()=>action('back',icon('back')+'Voltar','sub')
function frame(title,sub,inside,tail='',cls='',extra=''){
  return `<section class="sheet ${cls}"><header><div><small>${sub}</small><h1>${title}</h1></div>${extra}</header>${inside}<div class="actions">${tail}</div></section>`
}
function setup({draft:d,p}){
  return frame('Escolha sua raquete','Nova run  /  01',`<div class="grid pads">${pads.map(([name,style,hp,h,speed,id,tip],i)=>{
    const locked=!ready(p,padLocks[i])
    return action('pad:'+i,`<small>${locked?icon('lock'):style}</small>${padImage(i)}<strong>${name}</strong><p>${locked?badgeName(padLocks[i]):tip}</p><span>${hp} HP　 ${speed} VEL</span>`,'pick '+(i===d.pad?'selected':''),locked)
  }).join('')}</div><div class="line item">${sprite(pads[d.pad][5])}<div><small>Chip inicial</small><strong>${chips[pads[d.pad][5]].name}</strong><p>${describe(pads[d.pad][5])}</p></div></div>`,big('difficulty','Avançar'),'wide',backButton())
}
function difficulty({draft:d,p}){
  return frame('Configurar run','Nova run  /  02',`<small>Dificuldade</small><div class="tabs">${levels.map((n,i)=>action('diff:'+i,(ready(p,levelLocks[i])?'':icon('lock'))+n,i===d.diff?'selected':'',!ready(p,levelLocks[i]))).join('')}</div>
    <p>${['40 de integridade extra e IA mais lenta.','Dano e tempo de reação padrão.','O rival calcula ricochetes e prioriza ameaças.','Habilidades extras e 5 de integridade a menos.','Leitura de trajetórias, Corte e −10 de integridade.'][d.diff]}</p>
    <div class="line"><label>Raquete</label><strong>${pads[d.pad][0]}</strong></div>
    <label class="line">Desafio<select id="challenge">${challenges.map((label,i)=>`<option value="${i}" ${d.challenge===i?'selected':''} ${ready(p,['','clear','elite'][i])?'':'disabled'}>${label}</option>`).join('')}</select></label>
    <div class="line"><label for="seed">Seed</label><input id="seed" spellcheck="false" maxlength="29" value="${d.seed}" placeholder="Aleatória">${action('random','Sortear')}</div>
    <p>Cole um código compartilhado para restaurar o conjunto de chips, os rivais e a dificuldade.</p>
    ${p.run?'<p class="warn">Iniciar encerra a run salva.</p>':''}`,big('begin','Iniciar run'),'medium',backButton())
}
function chipBody(id,n=1){
  const item=chips[id]
  return `<div class="chip-head">${sprite(id)}<small style="color:${colors[item.tier]}">${rarity[item.tier]}<br><span>${families[item.group]}</span></small></div>
  <strong>${item.name}${n>1?' · '+n:''}</strong><p>${describe(id,n)}</p>`
}
function inventory(r,shop=false){
  const items=Object.keys(r.chips).map(Number)
  return `<div class="grid cards">${items.map(id=>{
    const n=level(r,id),u=upgrade(r,id)
    return `<article>${chipBody(id,n)}${shop?`<div class="btns">${action('up:'+id,n===3?'Máx.':'Melhorar · '+u+' CR','',n===3||r.cash<u)}${action('sell:'+id,'Vender · '+sellValue(r,id)+' CR','sell')}</div>`:''}</article>`
  }).join('')||'<p>Sem chips instalados.</p>'}</div>`
}
function wallet(r){
  return `<div class="wallet"><b>${r.hp}/${r.max} HP</b><b>${icon('bolt')}${r.energy}</b><b class="money">${r.cash} CR</b>${action('inventory',icon('chip')+Object.keys(r.chips).length+'/'+r.slots,'',false,'Inventário')}</div>`
}
function mapView(r){
  const rows=route(r), row=rows[r.step]
  const graph=rows.map((choices,i)=>`<div class="nodes ${i===r.step?'here':i<r.step?'past':''}">${choices.map(n=>`<div class="${r.path.includes(n.id)?'done':''}">${icon(({shop:'shop',repair:'repair',event:'help',boss:'medal',fight:'play',elite:'chip'})[n.kind])}<span>${kinds[n.kind]}</span></div>`).join('')}</div>`).join('')
  return frame('Setor '+number(r.sector),'Mapa  /  '+levels[r.diff]+'  /  '+(r.sector>3?'Infinito':'3 setores'),
  `<div class="route">${graph}</div><small>Encontro ${r.step+1} / 5　 ·　 Escolha uma rota</small>
  <div class="choices">${row.map((n,i)=>{
    const quiet=['shop','event','repair'].includes(n.kind)
    return action('node:'+i,`<div class="scene" style="${sceneStyle(n.arena)}">${quiet?icon(({shop:'shop',event:'help',repair:'repair'})[n.kind]):botImage(n.foe)}</div><div><small>${kinds[n.kind]}</small><strong>${quiet?({shop:'Mercado',event:events[n.event][0],repair:'Oficina'})[n.kind]:enemies[n.foe].name}</strong><p>${quiet?({shop:'Comprar, vender e melhorar chips',event:'Uma decisão, dois resultados',repair:'Reparo ou proteção grátis'})[n.kind]:arenas[n.arena]+' · '+(n.rules.map(x=>mods[x][0]).join(' + ')||'Livre')}</p></div>`,'route-card')
  }).join('')}</div>`,action('home','Salvar e sair','sub')+action('copy',icon('seed')+' '+shareCode(r),'seed',false,'Copiar código da run'),'wide',wallet(r))
}
function brief(r){
  const n=r.node,e=enemies[n.foe]
  return frame(e.name,kinds[n.kind]+'  /  '+arenas[n.arena],`<div class="scene splash" style="${sceneStyle(n.arena)}">${botImage(n.foe)}</div>
  <div class="cols"><div><small>Ataques</small>${pattern(r).map(id=>`<p><b>${moves[id][0]}</b> · ${moves[id][1]}</p>`).join('')}</div>
  <div><small>Arena</small>${(n.rules.length?n.rules:[0]).map(id=>`<p><b>${mods[id][0]}</b> · ${mods[id][1]}</p>`).join('')}
  ${bosses[n.foe]?`<p class="accent">${bosses[n.foe].tip}</p>`:''}
  ${n.kind==='trial'?`<p class="money">${trials[n.trial]} para ganhar +${economy.objective} CR.</p>`:''}
  ${!r.stats.wins?'<p class="accent">Mova com W/S ou arraste. Use F ou clique quando a bola estiver perto da raquete.</p>':''}</div></div>`,action('home','Salvar e sair','sub')+big('fight','Entrar na arena'),'medium',wallet(r))
}
function shopView(r){
  const shopItem=(id,s,off)=>action(id,s+' · '+service(r,id)+' CR','',off||r.cash<service(r,id))
  return frame('Mercado','Setor '+number(r.sector)+'  /  Loja',`<div class="grid cards shop">${r.stock.map(id=>{
    if(id===-1)return '<article class="empty">Vendido</article>'
    const cost=offerCost(r,id)
    return action('buy:'+id,chipBody(id,Math.min(3,level(r,id)+1))+`<b class="money">${canInstall(r,id)?cost+' CR':'Indisponível'}</b>`,'pick',!canInstall(r,id)||r.cash<cost)
  }).join('')}</div>
  <div class="tabs">${shopItem('roll','Atualizar')}${shopItem('heal','Reparar 30',r.hp===r.max)}${shopItem('med','Kit +35 HP',r.med>=3)}${shopItem('cell','Célula +60',r.cell>=3)}${shopItem('slot','+1 slot',r.slots>=10||r.challenge===1)}</div>
  <small>Equipados　 /　 ${r.med} kits　 ·　 ${r.cell} células</small>${inventory(r,true)}`,big('next','Sair da loja'),'wide',wallet(r))
}
function lootView(r){
  const f=r.fight
  return frame('Escolha um chip','Vitória  /  +'+f.earned+' CR'+(f.objective?'  /  Desafio cumprido':''),
  `<p>${f.hits} defesas　 ·　 ${f.perfect} Perfect　 ·　 Combo máximo ×${f.best}</p>
  <div class="grid cards loot">${r.loot.map(id=>{
    const n=level(r,id)
    return action('loot:'+id,chipBody(id,n+1)+`<b class="accent">${n?'Melhorar':canInstall(r,id)?'Instalar':'Substituir'}</b>`,'pick')
  }).join('')}</div>`,action('skip','Trocar por '+economy.skip+' CR'),'medium',wallet(r))
}
function eventView(r){
  const [name,desc,...opts]=events[r.node.event]
  const summary=e=>Object.entries(e).map(([k,v])=>k==='chip'?chips[v].name:(v>0?'+':'')+v+' '+units[k]).join('　 /　 ')
  return frame(name,'Evento  /  Setor '+number(r.sector),`<p>${desc}</p><div class="stack">${opts.map((e,i)=>action('trade:'+i,summary(e),'',!validEvent(r,e))).join('')}</div>`,action('next','Recusar','sub'),'medium',wallet(r))
}
function statistics(r){
  const s=r.stats
  return `<div class="stats">${[['Pontos',r.points],['Vitórias',s.wins],['Perfect',s.perfect],['Combo',s.combo],['Overdrives',s.drives],['Desafios',s.objectives]].map(([k,v])=>`<div><small>${k}</small><strong>${v}</strong></div>`).join('')}</div>`
}
export function page(ui){
  const {p,screen,filter}=ui,r=p.run,settings=p.settings
  switch(screen){
    case 'home':return titleScreen(p)
    case 'setup':return setup(ui)
    case 'diff':return difficulty(ui)
    case 'map':return mapView(r)
    case 'brief':return brief(r)
    case 'shop':return shopView(r)
    case 'loot':return lootView(r)
    case 'event':return eventView(r)
    case 'repair':return frame('Estação de reparo','Oficina',`<p>Escolha um serviço gratuito.</p><div class="stack">${action('fix','Recuperar '+economy.station+' de integridade','',r.hp>=r.max)}${action('guard','+2 escudos no próximo duelo')}</div>`,'','medium',wallet(r))
    case 'replace':return frame('Substituir chip','Instalar  /  '+chips[ui.pending].name,`<p>Escolha o chip a perder.</p><div class="grid cards">${Object.keys(r.chips).map(id=>action('swap:'+id,chipBody(+id,level(r,id)),'pick')).join('')}</div>`,backButton(),'wide')
    case 'inventory':return frame('Inventário',pads[r.pad][0]+'  /  '+r.cash+' CR  /  '+Object.keys(r.chips).length+' de '+r.slots+' slots',`<p>${r.med} kits de reparo　 ·　 ${r.cell} células　 ·　 Bônus de Feedback +${r.feedback}</p>${inventory(r)}`,'','wide',backButton())
    case 'pause':return frame('Jogo pausado','Setor '+number(r.sector)+'  /  '+r.seed,`<div class="stack">${big('resume','Retomar')+action('inventory','Inventário')+action('settings','Configurações')+action('help','Como jogar')+action('home','Salvar e sair')}</div>`,'','narrow')
    case 'loss':case 'victory':{
      const win=screen==='victory'
      return frame(win?'Circuito completo':'Fim de run','Setor '+number(r.sector)+'  /  '+r.seed,statistics(r)+`<p>${win?'Continue no infinito com a sua build ou registre a vitória.':'A run terminou. Seus desbloqueios ficam disponíveis.'}</p>`,action('finish',win?'Registrar vitória':'Menu principal')+big(win?'infinite':'retry',win?'Modo infinito':'Repetir seed'),'medium')
    }
    case 'garage':return garagePage(ui)
    case 'codex':return frame('Cyberchips','Acervo  /  '+p.seen.length+' de 80 instalados',`<div class="tabs">${['Todos',...families].map((n,i)=>action('filter:'+(i-1),n,filter===i-1?'selected':'')).join('')}</div><div class="grid cards">${chips.filter(x=>filter<0||filter===x.group).map(x=>`<article>${chipBody(x.id)}<small>${p.seen.includes(x.id)?'Instalado antes':[70,78].includes(x.id)&&!p.boss?'Derrote um chefe':'Por descobrir'}</small></article>`).join('')}</div>`,'','wide',backButton())
    case 'history':return frame('Histórico','Arquivo  /  '+p.history.length+' runs',`<div class="tabs">${action('badges',icon('medal')+'Conquistas · '+p.badges.length+'/'+badges.length)}</div>${p.history.map((h,i)=>`<div class="line"><div><strong>${h.result} · ${h.points} pts</strong><p>${h.date} · ${h.seed} · ${levels[h.diff]} · ${pads[h.pad][0]} · Setor ${h.sector}</p></div>${action('repeat:'+i,'Usar seed')}</div>`).join('')||'<p>Suas runs concluídas aparecerão aqui.</p>'}`,'','medium',backButton())
    case 'badges':return frame('Conquistas','Progresso permanente',badges.map(([a,b,c,k])=>`<div class="line item ${p[k]?'accent':''}">${icon(p[k]?'medal':'lock')}<div><strong>${a}</strong><p>${b} · ${c}</p></div></div>`).join(''),'','medium',backButton())
    case 'settings':return frame('Configurações','Sistema',`${[['music','Música'],['effects','Efeitos']].map(([id,n])=>`<label class="line">${n}<input id="${id}" type="range" min="0" max="100" value="${settings[id]}"></label>`).join('')}
    ${[['muted','Silenciar'],['shake','Tremor de tela'],['crt','Luz e ambiente'],['lock','Capturar mouse']].map(([id,n])=>`<div class="line">${n}${action('option:'+id,settings[id]!==false?'Ligado':'Desligado',settings[id]!==false?'selected':'')}</div>`).join('')}
    <label class="line mouse-gain"><span>Sensibilidade do mouse capturado <output id="sensitivityValue">${gainLabel(settings.sensitivity??1)}</output></span><input id="sensitivity" type="range" min="${mouseGain.min}" max="${mouseGain.max}" step="${mouseGain.step}" value="${settings.sensitivity??1}"></label>
    <div class="gain-presets" role="group" aria-label="Sensibilidade rápida">${mouseGain.presets.map(n=>action('gain:'+n,gainLabel(n),n===settings.sensitivity?'selected':'')).join('')}</div>
    <div class="line">Efeitos visuais${action('garage',icon('paint')+'Personalizar')}</div>
`,'','medium',backButton())
    case 'help':return frame('Como jogar','Manual  /  Cyber Pong Reboot',`<div class="manual"><h2>Defenda a esquerda</h2><p>Use W/S, setas, mouse, analógico esquerdo ou arraste na arena. A raquete rebate sozinha. Mire com as pontas e use o movimento para ajustar o ângulo. No computador, entrar na arena captura o mouse. Esc pausa e libera o cursor. Se a captura for recusada, mova o mouse dentro da arena. Clique nela para tentar de novo. Alt + Enter alterna a tela cheia. Faça a bola passar pelo rival até zerar sua integridade.</p>
    <h2>Swing e Perfect Hit</h2><p>Pressione F, clique, toque em Swing ou use A para ampliar o alcance. Acerte no último instante, a menos de ${tuning.perfectReach} pixels da raquete, para causar mais dano e ganhar ${tuning.energy[2]} de energia. Perfeitos e combos pagam até ${economy.skillBudget} CR por duelo. Chips de combate rendem até mais ${economy.chipBudget} CR.</p>
    <h2>Contra-ataques</h2><p>O rival ganha energia ao devolver a bola. O alerta amarelo antecede a habilidade. Quando aparecer CORTE, proteja a altura do marcador de saída. Em trocas longas, a raquete rival perde mobilidade.</p>
    <h2>Overdrive</h2><p>Com a barra cheia, pressione Espaço, botão direito, Overdrive ou X. O disparo acelera as bolas que já voltam ao inimigo. Se nenhuma estiver indo, ele fica armado. Pressione de novo para cancelar. A partir do quarto Overdrive defendido na mesma troca, o rival sofre ${tuning.overload} de dano por disparo defendido.</p>
    <h2>Monte sua build</h2><p>Vença três setores. Sua vida e energia passam de um duelo a outro. Escolha um chip por vitória e combine duplicatas até o nível 3. Nas lojas, compre kits (Q ou LB) e células (E ou RB). Use Esc ou Start para pausar. O progresso é salvo neste navegador.</p>
    <p>Cada escudo bloqueia um gol. O limite é de 5. Críticos acima de 100% convertem cada 10 pontos excedentes em +6,5% de dano. Danos seguidos têm 0,65 s de proteção. Chefes mudam de padrão ao perder um e dois terços de vida. Acompanhe os avisos amarelos.</p></div>`,'','medium',backButton())
    case 'fight':return ''
    default:throw Error('Tela desconhecida '+screen)
  }
}

export function makeHud(c){
  const r=c.r,n=r.node
  document.getElementById('court').style.cssText=sceneStyle(n.arena)
  document.getElementById('topHud').innerHTML=`<div class="side"><div><b>${pads[r.pad][0]}</b><span id="hp"></span></div><div class="meter"><i id="health"></i></div><small id="condition"></small></div>
  <div class="score"><small>${arenas[n.arena]}　 /　 S${number(r.sector)}</small><b id="score"></b><small id="streak"></small></div>
  <div class="side rival"><div><b>${enemies[n.foe].name}</b><span id="enemy"></span></div><div class="meter"><i id="damage"></i></div><small id="status"></small></div>
  ${action('pause',icon('pause'),'tool',false,'Pausar')}`
  document.getElementById('bottomHud').innerHTML=`<div class="loadout">${action('pauseInv',c.ids.map(id=>sprite(id)).join('')||icon('chip'),'rack',false,'Inventário')}<small id="balance"></small></div>
  <div class="inputs">${action('med','', 'use')+action('cell','','use')+action('swing','<span class="shortcut">F</span> Swing','skill')+action('drive','<div id="energy"></div><span class="shortcut">Espaço</span><b id="trigger"></b>','skill')}</div>`
  updateHud(c)
}
export function updateHud(c){
  const {r,f}=c
  const write=(id,value)=>{const el=document.getElementById(id);if(el.textContent!==value)el.textContent=value}
  const meter=(id,ratio)=>document.getElementById(id).style.width=Math.min(100,ratio*100)+'%'
  meter('health',r.hp/r.max);meter('damage',f.hp/f.max);meter('energy',r.energy/c.cost)
  write('hp',r.hp+'/'+r.max);write('enemy',f.hp+'/'+f.max)
  write('condition',f.frost?'GELO':f.barrier?'BARREIRA '+f.barrier.toFixed(1)+'s':f.immune?'PROTEÇÃO':f.until?.faraday>f.t?'FARADAY '+(f.until.faraday-f.t).toFixed(1)+'s · '+f.shields+' ESC':'ESCUDOS '+f.shields+'  /  '+r.energy+' EN')
  write('score',String(r.points).padStart(7,'0'))
  write('streak','COMBO ×'+f.combo)
  write('status',(f.freeze?'CONGELADO':f.loaded?moves[f.loaded][0]:f.guard?'ESCUDO':f.boss?'FASE '+f.phase:kinds[r.node.kind])+' · '+Math.floor(f.brain.en)+' EN')
  write('balance',r.cash+' CR · '+(r.node.kind==='trial'?trials[r.node.trial]+' · '+Math.floor(f.t)+'s':f.perfect+' PERFECT'))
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
  return frame('Personalizar','Oficina  /  Efeitos permanentes',`<div class="garage">
    <div class="preview"><canvas id="preview" width="480" height="352" aria-label="Prévia da sua raquete"></canvas>
    <small>${pads[p.run?.pad||0][0]} · prévia em tempo real</small>
    <p>As opções ficam salvas entre runs. Selecione um cadeado para ver como liberar o visual.</p>
    ${action('resetStyle','Restaurar original','sub')}</div>
    <div class="parts">${options}</div></div>`,'','wide',backButton())
}
