import {awardClear} from './access.js'
export {ready,padLocks,levelLocks} from './access.js'
import {logbook} from './ledger.js'
import {route,destinations,migrateRoute} from './world.js'
import {economy} from './balance.js'
import {offers,repair} from './economy.js'
export const defaults=()=>({v:1,history:[],seen:[],badges:[],settings:{music:46,effects:65,muted:false,crt:true,shake:true,lock:true,smooth:false,trail:0,sparks:0,strike:0},run:null})
export const badges=[
 ['Primeiro boot','Vença um duelo','Primeira vitória','first'],
 ['Pulso limpo','Faça 3 Perfect Hits na run','Rastro solar','pulse'],
 ['Mão de ferro','Vença uma elite','Elite vencida','elite'],
 ['Acesso raiz','Derrube um chefe','Efeito Órbita','boss'],
 ['Sem limites','Conclua três setores','Ciclo concluído','clear'],
 ['Em cadeia','Alcance combo 6','Rastro violeta','chain'],
 ['Além do núcleo','Conclua o setor 4','Rastro esmeralda','endless']
]
export const challenges=['Clássico','Compacto • 3 slots fixos, 100 CR','Hardcore • dano recebido +5']
export function mark(p,k){
  if(!p[k]){p[k]=true;p.badges.push(k)}
}
export const key='cyberpong.reboot.v1'
export function restore(storage){
  try{
    const p=JSON.parse(storage.getItem(key))
    if(p?.v===1&&p.settings&&Array.isArray(p.history)&&Array.isArray(p.badges)){p.settings={...defaults().settings,...p.settings}
      p.settings.absolute??=!p.settings.lock
      p.settings.manual??=p.settings.lock===false&&!p.settings.absolute
      for(const k of ['skin','finish','reactor','paint'])delete p.settings[k]
      for(const [k,max] of [['trail',4],['sparks',2],['strike',3]]){
        const v=p.settings[k]
        if(!Number.isInteger(v)||v<0||v>max)p.settings[k]=0
      }
      if(p.run)migrateRoute(p.run)
      for(const h of p.history)if(h?.result==='Vitória'&&Number.isInteger(h.pad)&&h.pad>=0&&h.pad<=4){
        p.clears??={};p.clears[h.pad]=true
      }
      return p}
  }catch{}
  return defaults()
}
export function save(storage,p){
  try{storage.setItem(key,JSON.stringify(p));return true}catch{return false}
}
export function enterNode(r,n){
  if(r.phase!=='map'||!n)return false
  const target=destinations(r).find(v=>n.id===v.id)
  if(!target||r.path.includes(target.id))return false
  r.node=n=target;r.path.push(n.id)
  if(n.kind==='shop'){r.phase='shop';r.reroll=0;r.stock=offers(r,true)}
  else if(n.kind==='vault'){r.phase='vault';r.loot=offers(r).slice(0,2)}
  else r.phase=['event','repair'].includes(n.kind)?n.kind:'brief'
  return true
}
export function advance(r){
  delete r.fight;delete r.stock;delete r.loot;delete r.node
  r.phase='map'
  if(++r.step===5){
    r.step=0
    if(r.sector===3&&!r.endlessMode)r.phase='victory'
    else {r.sector++;route(r);repair(r,economy.sectorHeal)}
  }
}
export function trialWon(r){
  const f=r.fight
  return [f.t<=45,f.perfect>=2,f.best>=4,f.misses===0][r.node.trial]
}
export function settle(p,battle){
  const {f,r}=battle
  if(!f.end||f.done)return
  f.done=true
  const s=r.stats
  for(const k of ['goals','hits','perfect','drives'])s[k]+=f[k]
  s.combo=Math.max(s.combo,f.best);s.score=r.points
  if(s.perfect>=3)mark(p,'pulse')
  if(f.best>=6)mark(p,'chain')
  if(f.end==='loss'){r.phase='loss';return}
  const book=logbook(r)
  book.foes[r.node.foe]=(book.foes[r.node.foe]||0)+1
  if(f.boss)book.bosses++
  s.wins++;mark(p,'first')
  if(r.node.kind==='elite')mark(p,'elite')
  if(f.boss){
    awardClear(p,r)
    mark(p,'boss')
    if(r.sector>=3)mark(p,'clear')
    if(r.sector>3)mark(p,'endless')
  }
  f.objective=r.node.kind==='trial'&&trialWon(r)
  if(f.objective)s.objectives++
  battle.pay(economy.purse[r.node.kind]+(f.objective?economy.objective:0))
  battle.emit('win')
  r.loot=offers(r);r.phase='loot'
}
export function record(p,result){
  const r=p.run
  if(!r)return
  const stats={...r.stats}
  if(r.fight&&!r.fight.done){
    for(const k of ['hits','goals','perfect','drives'])stats[k]+=r.fight[k]||0
    stats.combo=Math.max(stats.combo,r.fight.best||0)
    stats.score=r.points
  }
  p.history.unshift({result,seed:r.seed,endlessMode:!!r.endlessMode,sector:r.sector,pad:r.pad,diff:r.diff,challenge:r.challenge,expanded:r.expanded,rare:r.rare,stats, chips:{...r.chips},book:r.book,points:r.points,date:new Date().toLocaleDateString('pt-BR')})
  p.history=p.history.slice(0,40)
  p.run=null
}
