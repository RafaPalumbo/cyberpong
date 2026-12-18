import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import vm from 'node:vm'

test('cache do Netlify instala, atualiza e recarrega todos os recursos sem rede',async()=>{
  const installed=new Map(),hooks={}
  const scope='https://game.invalid/subfolder/'
  const keys=new Set(['cp-reboot-v1','unrelated-cache'])
  const self={registration:{scope},addEventListener:(k,fn)=>hooks[k]=fn,skipWaiting(){},clients:{claim(){}}}
  const cache={
    async addAll(names){
      for(const name of names){
        assert.ok(existsSync(name),name)
        installed.set(new URL(name,scope).href,readFileSync(name))
      }
    },
    async match(url,{ignoreSearch}){
      const u=new URL(url)
      if(ignoreSearch)u.search=''
      return installed.get(u.href)
    }
  }
  const caches={keys:async()=>[...keys],delete:async k=>keys.delete(k),open:async k=>{keys.add(k);return cache}}
  vm.runInNewContext(readFileSync('sw.js','utf8'),{self,caches,URL,fetch:()=>assert.fail('network access')})
  const waitUntil=p=>p
  await hooks.install({waitUntil})
  await hooks.activate({waitUntil})
  assert.equal(keys.size,2);assert.ok(keys.has('unrelated-cache'));assert.ok(!keys.has('cp-reboot-v1'))
  const offline=url=>{
    let response
    hooks.fetch({request:{url,method:'GET'},respondWith:p=>{response=p}})
    return response
  }
  const home=await offline(scope+'?seed=WIN')
  assert.deepEqual(home,readFileSync('index.html'))
  for(const [url,bytes] of installed){
    assert.deepEqual(await offline(url),bytes)
    if(!/\.(js|css|html)$/.test(url))continue
    const code=bytes.toString()
    for(const [,path] of code.matchAll(/(?:from |href=|src=|url\()['"]([^'"]+\.(?:js|css|svg|png|webp|ttf))['"]/g)){
      assert.ok(installed.has(new URL(path,path.startsWith('.')?url:scope).href),path)
    }
  }
  for(const path of ['src/pointer.js','assets/scenes/duel.webp','assets/identity/mark.svg']){
    assert.deepEqual(await offline(scope+path),readFileSync(path))
  }
  assert.ok(!installed.has(scope+'assets/scenes/district.webp'))
  assert.ok(installed.size>50)
})
