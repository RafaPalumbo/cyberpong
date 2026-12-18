// A controlled exposure: all balls cross an undefended goal, with a large HP pool.
// node tools/salvo.js [checkout]
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const load=key=>import(pathToFileURL(resolve(process.argv[2]||'.','src',key+'.js')))
const {Battle,ball}=await load('combat'),{STEP}=await load('physics')
const {newRun,route}=await load('world')
const builds={
  core:{60:1},split:{60:3,66:3,69:3},chain:{60:3,66:3,69:3,67:3},
  full:{60:3,66:3,69:3,70:3,17:3,67:3,22:1}
}
const cases=[]
for(const [name,chips] of Object.entries(builds)){
  for(const armed of [false,true]){
    const r=newRun('TEST',3,3,{boss:true})
    r.node=route(r)[4][0];r.chips={...chips}
    const c=new Battle(r),f=c.f
    f.hp=f.max=10000;r.energy=100
    c.step(STEP,{y:420})
    const b=ball(68,240,-480,0);f.balls=[b]
    if(armed)c.drive()
    c.hit(b,240,true,true)
    if(!armed)c.drive()
    c.point(b,true)
    const primary=f.max-f.hp
    const replicas=f.pending.map(copy=>{
      const hp=f.hp
      c.point(copy,true)
      return hp-f.hp
    })
    cases.push({name,armed,primary,replicas,total:f.max-f.hp})
  }
}
console.log(JSON.stringify({seed:'TEST',builds,cases},null,2))

