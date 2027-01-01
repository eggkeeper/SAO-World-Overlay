import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {timingSafeEqual} from 'node:crypto'
crypto.subtle.timingSafeEqual=timingSafeEqual
const panel=readFileSync('control.html','utf8')
assert(!panel.includes('#key') && panel.split("'X-SAO'").length===6)
import next from './version.cjs'
assert.equal(next('3.1.0'),'3.1.1')
assert.equal(next('3.1.7','minor'),'3.2.0')
assert.equal(next('3.2.8','major'),'4.0.0')
const release=JSON.parse(readFileSync('version.json','utf8'))
const code=readFileSync('access.js','utf8').replace("import release from './version.json'","const release="+JSON.stringify(release)+"").replace("import home from './profiles.html'","const home='private'").replace("import panel from './control.html'","const panel='private'")
const {gateway,checkCode,appBar}=await import('data:text/javascript;base64,'+Buffer.from(code+'\nexport {appBar}').toString('base64'))
const store=new Map()
const env={GITHUB_CLIENT_ID:'test',GITHUB_CLIENT_SECRET:'fake',CONTROL_KEY:'fake',ROOM:{idFromName:x=>x,get:()=>({fetch:(r,o)=>o?checkCode(new Request(r,o),{transaction:f=>f({get:k=>store.get(k),put:(k,v)=>store.set(k,v),delete:k=>store.delete(k)})},env):new Response('room')})},ASSETS:{fetch:()=>new Response('obs')}}
const origin='https://perfection-stream-manager.blyde-guillaume.workers.dev'
let cookie=''
const send=(path,body,source=origin)=>gateway(new Request(origin+path,{method:body?'POST':'GET',body,headers:{cookie,origin:source,'X-SAO':'1'}}),env)
function save(r){cookie=r.headers.get('set-cookie').split(';')[0]}
assert.equal(await (await send('/overlay.html')).text(),'obs')
assert.equal((await send('/api/state','{}')).status,403)
assert.equal((await send('/api/image','file')).status,403)
assert.match(await (await send('/control.html')).text(),/Se connecter/)
const start=await send('/auth/start')
save(start)
assert.equal((await send('/auth/callback?state=bad&code=x')).status,403)
let account=1
globalThis.fetch=async url=>Response.json(url.endsWith('/user')?{id:account}:{access_token:'test'})
const login=async()=>{save(start);save(await send('/auth/callback?code=x&state='+new URL(start.headers.get('location')).searchParams.get('state')))}
await login()
assert.equal((await send('/api/state','{}')).status,403)
const submit=value=>send('/auth/code',new URLSearchParams({code:value}))
for(let i=0;i<5;i++)assert.match((await submit('bad')).headers.get('location'),/403/)
assert.match((await submit('fake')).headers.get('location'),/429/)
account=2
await login()
save(await submit('fake'))
assert.equal(await (await send('/control.html')).text(),'private')
assert.equal((await send('/api/state','{}')).status,200)
assert.equal((await send('/api/state','{}','https://example.net')).status,403)
env.CONTROL_KEY='changed'
assert.equal((await send('/api/state','{}')).status,403)
console.log('OK')
const worker=readFileSync('worker.js','utf8').replace(/^import .*$/m,'const gateway=null').replace(/^import .*kingsduels.*$/m,'')
const {Room}=await import('data:text/javascript;base64,'+Buffer.from(worker).toString('base64'))
const rooms=new Map()
env.ROOM.get=id=>{
 if(!rooms.has(id)){
  const db=new Map()
  const storage={sql:{databaseSize:1024},get:k=>db.get(k),delete:k=>db.delete(k),put:(k,v)=>db.set(k,v),deleteAll:()=>db.clear(),transaction:f=>f(storage)}
  rooms.set(id,new Room({storage,getWebSockets:()=>[],blockConcurrencyWhile:f=>f()},env))
 }
 return {fetch:(req,opts)=>rooms.get(id).fetch(new Request(req,opts))}
}
assert.equal((await send('/api/profiles')).status,403)
assert.equal((await send('/api/storage')).status,403)
assert.equal((await send('/api/media?slot=video&remove=current&v=x','{}')).status,403)
env.CONTROL_KEY='fake'
const update=p=>send('/api/profiles',JSON.stringify(p))
const create={action:'create',name:'Essai é'}
assert.equal((await send('/api/profiles')).status,200)
const list=await (await update(create)).json()
assert.equal((await (await send('/api/storage')).json()).used,4096)
assert.deepEqual(list.map(x=>x.name),['Perfection','SAO World','Luna','Essai é'])
assert.equal((await update(create)).status,409)
const path='/api/state?profile='+list[3].id
assert.equal((await (await send(path)).json()).pseudo,create.name)
assert.equal((await (await send(path,JSON.stringify({scene:'end'}))).json()).scene,'end')
assert.equal((await (await send('/api/state')).json()).scene,'starting')
assert.equal((await update({action:'delete',...list[0]})).status,400)
const edit={action:'edit',version:list[3].version,id:list[3].id,name:'Nouveau nom',color:'#abcdef',photo:'data:image/jpeg;base64,/9j/2Q=='}
const updated=(await (await update(edit)).json())[3]
assert.equal(updated.id,list[3].id)
assert.equal(updated.name,edit.name)
assert.equal(updated.color,edit.color)
assert.equal((await send(path)).status,200)
const avatar='/api/profiles?avatar='+updated.photo
assert.equal((await send(avatar)).status,200)
assert.equal((await update(edit)).status,409)
assert.equal((await update({...edit,version:updated.version,color:'bad'})).status,400)
const cleared=(await (await update({...edit,version:updated.version,photo:null})).json())[3]
assert.equal((await send(avatar)).status,404)
assert.equal((await update({action:'delete',...cleared})).status,200)
assert.equal((await send(path)).status,404)
console.log('Profils OK')

const badge=appBar({name:'Lune & Soleil',color:'#abcdef',photo:'portrait'})
for(const expected of ['v'+release.version,'Lune &amp; Soleil','#abcdef','avatar=portrait'])assert(badge.includes(expected))
assert(appBar({name:'Perfection',id:'main'}).includes('>P</div>'))
assert(!appBar().includes('sao-face'))

assert(badge.includes('aria-controls="sao-history"'))
assert(badge.includes('<strong>v'+release.version+'</strong>'))
assert(appBar().includes('Historique des mises à jour'))
