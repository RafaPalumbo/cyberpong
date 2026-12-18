import vm from 'node:vm'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
assert.equal(spawnSync("python3",["build.py"]).status,0)
const html=readFileSync('dist/CyberPong-Reboot.html','utf8')
const game=html.split('<script>')[1].split('</script>')[0]
assert.ok(game.endsWith('})();'))
const fixture=readFileSync('tests/desktop.js','utf8')
// Expose observation handles in this test context only.
const bundle=new vm.Script('const observe='+game.slice(0,-5)+'\nreturn {p,input}\n})();\nplay(observe)')
for(const [rate,height,kind] of [[60,480,'pointer'],[120,720,'both'],[144,1080,'mouse'],[165,640,'absolute']]){
  test('run por mouse '+kind+' a '+rate+' Hz, retomada no pacote portátil',()=>{
    const platform=()=>{
      const c=vm.createContext({})
      vm.runInContext(fixture+'\nconst play=platform('+rate+','+height+',"'+kind+'")',c)
      return c
    }
    const c=platform(),checkpoint=bundle.runInContext(c)
    console.log(c.report)
    const fresh=platform()
    fresh.window.cpProfile=checkpoint
    assert.equal(bundle.runInContext(fresh),'resumed')
  })
}
