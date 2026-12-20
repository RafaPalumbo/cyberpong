// Paired ball drill. Use the same serves, rules, start states and reaction delay on any checkout.
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const read=name=>import(pathToFileURL(resolve(process.argv[2]||'.','src',name+'.js')))
const {Battle,ball}=await read('combat'),{STEP}=await read('physics')
const {newRun,route,stream,enemies,levels}=await read('world')
const n=+(process.argv[3]||160),count=()=>({shots:0,returns:0,travel:0,defensiveTravel:0})
const table=Object.fromEntries(levels.map(l=>[l,count()])),byFoe={}
const start=performance.now()
let ticks=0
for(const e of enemies){
  byFoe[e.name]=count()
  for(const [d,name] of levels.entries()){
    for(let i=0;i<n;i++){
      const seed='READ-'+e.id+'-'+d+'-'+i,rand=stream(seed),r=newRun(seed,0,d)
      r.sector=1+i%3
      const node=route(r)[e.id>=15?4:0][0]
      r.node={...node,foe:e.id,rules:i%4?[i%8]:[]}
      const c=new Battle(r),f=c.f
      f.y=65+rand()*350;f.ey=85+rand()*310;f.aim=f.ey
      // Watch the player's half before a prescribed return.
      f.balls=[ball(415,70+rand()*340,-500,0)]
      let travel=0,defensiveTravel=0
      for(let j=0;j<64;j++){
        const y=f.ey;c.step(STEP);ticks++;defensiveTravel+=Math.abs(y-f.ey)
      }
      const b=ball(65,58+rand()*364,415+rand()*572,(rand()-.5)*1050)
      if(i%11===0){b.od=true;b.vx=1460;b.vy*=.22}
      if(i%7===0)b.spin=(rand()-.5)*720
      f.balls=[b]
      for(let j=0;j<430&&b.vx>0&&f.balls.includes(b);j++){
        const y=f.ey;c.step(STEP);ticks++;travel+=Math.abs(y-f.ey)
      }
      for(const row of [table[name],byFoe[e.name]]){
        row.shots++;row.returns+=+(b.vx<0);row.travel+=travel;row.defensiveTravel+=defensiveTravel
      }
    }
  }
}
for(const row of [...Object.values(table),...Object.values(byFoe)]){
  row.rate=+(100*row.returns/row.shots).toFixed(3)
  for(const k of ['travel','defensiveTravel'])row[k]=+(row[k]/row.shots).toFixed(2)
}
console.log(JSON.stringify({n,ticks,table,byFoe},null,2))
console.error('ms per step',((performance.now()-start)/ticks).toFixed(5))

