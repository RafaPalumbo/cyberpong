import {releasePolicy} from './access.js'
import {emptyBook} from './ledger.js'
import {circuits,economy} from './balance.js'
export const pads=[
  ['Vector','Equilibrada',110,102,650,0,'Defesas aceleram a bola.'],
  ['Bastião','Defesa',140,125,535,12,'Um escudo extra por duelo.'],
  ['Volt','Energia',92,90,730,22,'Overdrive com 80 de energia.'],
  ['Spectra','Refração',96,96,685,67,'Refração quântica · No Perfect da bola principal, mire acima ou abaixo do centro da raquete. Após a rede, a bola salta até 96 px nessa direção. No centro, voa sem salto.'],
  ['Ronin','Precisão',80,84,795,48,'Perfect soma 18 de dano.']
]
export const arenas=['Neon District','Data Center','Void Network','Corrupted Mainframe','Quantum Reactor','Firewall Core']
export const tints=['#ff72ce','#4deaff','#bb81ff','#ff5d79','#54ffc1','#ff9d49']
export const mods=[
 ['Livre','Sem alterações no campo.'],
 ['Portais','Na rede, as duas fendas trocam a altura da bola.'],
 ['Compressão','O teto e o piso avançam e recuam.'],
 ['Gravidade','A atração vertical muda de direção.'],
 ['Via rápida','O corredor central acelera a passagem.'],
 ['Defletor','O losango móvel na rede desvia a trajetória.'],
 ['Interferência','A rede oculta parte do brilho da bola.'],
 ['Indução','Cruzar a rede com a bola principal em ataque gera 12 de energia.']
]
export const moves={
 surge:['Overdrive','Com 78 EN e uma abertura, dispara uma devolução carregada.'],
 cut:['Corte','A bola cruza a faixa amarela e espelha a altura. Antecipe a saída marcada e guarde o Swing.'],
 split:['Fragmentar','A próxima devolução da principal gera uma cópia.'],dash:['Arrancada','Dispara até a bola.'],smash:['Martelo','Golpe veloz com dano extra.'],
 cloak:['Camuflagem Óptica','Após o aviso, a raquete desaparece. A bola continua visível.'],ward:['Blindar','Bloqueia um gol por 3,2 s.'],gravity:['Polaridade','Inverte a gravidade.'],
 lock:['Silêncio','Bloqueia um chip por 2,4 s.'],time:['Distorção','Alterna câmera lenta e aceleração.'],wall:['Prensa','Fecha as bordas.'],
 curve:['Saca-rolha','Imprime curva lateral.'],leech:['Dreno','Rouba 22 de energia.'],wide:['Expansão','A raquete cresce.'],
 warp:['Teleporte','Inverte a altura da bola na rede.'],burst:['Salva','A próxima devolução da principal gera duas cópias em leque.'],frost:['Gelo','Reduz sua velocidade por 1,7 s.'],
 jam:['Ruído','Ativa a névoa na rede.'],pierce:['Perfuração','Ignora o escudo e causa dano extra.'],shift:['Desvio','Move um defletor no centro.']
}
// name, height, speed, integrity, attack pattern
export const enemies=[
 ['O Porteiro',94,248,54,'split'],['A Víbora',76,324,46,'dash'],['Tank MK-V',125,191,76,'smash'],['Phantom',88,290,52,'cloak'],
 ['Sentinela',88,246,56,'ward'],['Órbita',92,267,56,'gravity'],['Mute',92,270,52,'lock'],['Cronos',82,275,54,'time'],
 ['Morsa',105,240,60,'wall'],['Hélice',87,278,52,'curve'],['Parasita',90,272,56,'leech'],['Atlas',98,242,61,'wide'],
 ['Proxy',86,269,50,'warp'],['Hydra',77,260,54,'burst'],['Geada',94,266,56,'frost'],
 ['Overlord Zero',113,286,135,'smash split lock dash burst'],['Cérbero',97,312,120,'dash curve burst pierce'],
 ['Oráculo',112,283,125,'time warp gravity jam'],['Colosso',139,224,151,'wide smash wall ward'],
 ['Matriarca',108,280,126,'split frost burst gravity'],['Arconte',103,304,132,'shift cloak lock pierce']
].map(([name,h,speed,hp,list],id)=>({id,name,h,speed,hp,pattern:list.split(' ')}))
export const levels=['Aprendiz','Normal','Veterano','Insano','Ruptura']
export const kinds={vault:'Cofre',fight:'Duelo',elite:'Elite',boss:'Chefe',shop:'Loja',event:'Evento',repair:'Reparo',arena:'Anomalia',trial:'Desafio'}
export const trials=['Vença em até 45 s','Faça 2 Perfect Hits','Atinja combo 4','Vença sem sofrer dano']
export const clamp=(a,b,c)=>Math.max(b,Math.min(a,c))
export function hash(s){
  let h=2166136261
  for(const k of s)h=Math.imul(h^k.charCodeAt(0),16777619)
  return h>>>0 || 7
}
export function next(obj){
  let x=obj.rng
  x^=x<<13;x^=x>>>17;x^=x<<5
  return (obj.rng=x>>>0)/4294967296
}
export function stream(seed){
  const state={rng:hash(seed)}
  const rand=()=>next(state)
  rand.pick=a=>a[Math.floor(rand()*a.length)]
  rand.shuffle=a=>{
    const t=[...a]
    for(let i=t.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[t[i],t[j]]=[t[j],t[i]]}
    return t
  }
  return rand
}
function makeSector(r,legacy){
  const s=r.sector, key=r.seed+'|'+s, rand=stream(key), pick=rand.pick
  const extra=r.challenge===2
  const boss=stream(r.seed+'boss'+Math.floor((s-1)/6)).shuffle([15,16,17,18,19,20])[(s-1)%6]
  const rows=legacy?[['fight'],[pick(['arena','fight','trial']),'event'],['shop',pick(['repair','event'])],['elite',pick(['fight','arena',...(extra?['trial']:[])])],['boss']]
    :[['fight'],[pick(['arena','fight','trial']),'event','trial'],
       ['shop','repair','vault'],['elite',pick(['fight','arena']),pick(['elite','trial'])],['boss']]
  const pool=rand.shuffle(enemies.slice(0,r.expanded?15:14)), stages=rand.shuffle([0,1,2,3,4,5])
  let index=0
  const grid=rows.map((row,i)=>row.map((kind,j)=>{
    const id=key+'|'+i+'|'+j, special=['boss','arena','trial','elite'].includes(kind)
    const foe=kind==='boss'?boss:pool[index++%pool.length].id
    const arena=stages[(i+j)%6],m=pick([[7,4],[2,7],[3,1],[6,1],[5,7],[4,2]][arena])
    const rules=s===1&&i===0?[]:special||s>1||rand()<.45?[m]:[]
    if((s>=3||r.diff>=3)&&special)rules.push(pick([1,2,3,4,5,6,7].filter(x=>x!==m&&!(x===1&&m===5)&&!(x===5&&m===1))))
    return {id,kind,foe,arena,rules,event:Math.floor(rand()*20),trial:Math.floor(rand()*4)}
  }))
  // Route entropy is independent of encounter rolls. All links go forward
  // exactly one stage. The hub, service and extraction paths can converge.
  const net=stream(key+'|circuit')
  const fork=net.pick([
    [[0,1],[1],[1,2]], [[0],[0,1],[1,2]], [[0,1],[1,2],[2]]
  ])
  const join=net.pick([
    [[0,1],[1,2],[2]], [[0,1],[1],[1,2]], [[0],[0,1],[1,2]], [[0],[0,1],[2]], [[0,1],[1,2],[2]]
  ])
  for(const [i,row] of grid.entries())for(const [j,node] of row.entries()){
    const choices=grid[i+1]||[]
    const targets=legacy||i===0||i===3||i===4?choices.map((_,idx)=>idx):(i===1?fork:join)[j]
    node.next=targets.map(k=>choices[k].id)
  }
  return {sector:s,legacy,rows:grid}
}
export function route(r){
  if(!r.network||r.network.sector!==r.sector)r.network=makeSector(r,false)
  return r.network.rows
}
export function migrateRoute(r){
  if(!r.network)r.network=makeSector(r,true)
}
export function destinations(r){
  const rows=route(r)
  if(!r.step)return rows[0]
  const source=rows[r.step-1].find(n=>n.id===r.path.at(-1))
  return rows[r.step].filter(n=>source?.next.includes(n.id))
}
export function newRun(seed,pad=0,diff=1,profile={},challenge=0){
  const max=pads[pad][2]+circuits[diff].hp
  const r={seed,pad,diff,challenge,hp:max,max,energy:0,cash:challenge===1?economy.compact:economy.opening,
    chips:{[pads[pad][5]]:1},slots:challenge===1?3:5,sector:1,step:0,phase:'map',path:[],points:0,total:0,
    bonus:0,med:0,cell:0,feedback:0,expanded:!!(profile.expanded??(releasePolicy.development||profile.elite)),rare:!!(profile.rare??(releasePolicy.development||profile.boss)),
    endlessMode:!!profile.endlessMode,book:emptyBook(),stats:{wins:0,hits:0,perfect:0,combo:0,score:0,drives:0,goals:0,objectives:0},reroll:0}
  route(r);return r
}

// Copying the entire code snapshots rules and the two content pools.
// A bare seed leaves those choices to the local pilot.
export function shareCode(r){
  return r.seed+'~'+r.diff+r.pad+r.challenge+(Number(r.expanded)+2*Number(r.rare))+(r.endlessMode?'I':'')
}
export function parseCode(text){
  const m=/^([A-Z0-9_-]{1,24})~([0-4])([0-4])([0-2])([0-3])(I?)$/.exec(text.toUpperCase())
  if(!m)return null
  return {seed:m[1],diff:+m[2],pad:+m[3],challenge:+m[4],expanded:!!(m[5]&1),rare:!!(m[5]&2),endlessMode:!!m[6]}
}
