const {Miniflare,convertV4MiniflareOptions}=require(process.env.MF_PATH||'miniflare')
const fs=require('fs'),assert=require('node:assert/strict')
const script=fs.readFileSync('worker.js','utf8').replace(/^import .*$/gm,'').replace('export default {fetch:gateway};',`export default {fetch(r,e){return e.ROOM.get(e.ROOM.idFromName('test')).fetch(r)}};`)
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script,compatibilityDate:'2025-12-01',bindings:{CONTROL_KEY:'fake'},durableObjects:{ROOM:{className:'Room',useSQLite:true}}}))
async function run(slot,size){
 let id,version
 const video=slot==='video',data=Buffer.alloc(Math.min(size,4194304),7)
 if(video)data.write('ftyp',4);else data.set([137,80,78,71])
 for(let offset=0;offset<size;offset+=4194304){
  const res=await mf.dispatchFetch('http://localhost/api/media?slot='+slot+'&size='+size+'&offset='+offset+'&id='+id,{method:'POST',headers:{Authorization:'Bearer fake','Content-Type':video?'video/mp4':'image/png'},body:data.subarray(0,Math.min(size-offset,4194304))})
  if(!res.ok)throw Error((await res.text()).slice(0,320))
  const value=await res.json();id=value.id
  if(value.state)version=value.state[video?'videoVersion':'imageVersion']
 }
 assert(version)
 const url='http://localhost/api/'+(video?'media':'image')+'?slot='+slot+'&v='+version
 const range=await mf.dispatchFetch(url,{headers:{Range:'bytes=1048572-1048580'}})
 assert.equal(range.status,206)
 assert.deepEqual(Buffer.from(await range.arrayBuffer()),data.subarray(1048572,1048581))
 const tail=await mf.dispatchFetch(url,{headers:{Range:'bytes=-128'}})
 assert.equal(tail.status,206)
 assert.equal((await tail.arrayBuffer()).byteLength,128)
 const all=await mf.dispatchFetch(url)
 let total=0;for await(const chunk of all.body)total+=chunk.byteLength;assert.equal(total,size)
 console.log('OK',slot,size)
}
async function test(){
 for(const [slot,limit] of [['1',50],['video',2048]]){
 const res=await mf.dispatchFetch('http://localhost/api/media?slot='+slot+'&size='+(limit*1048576+1)+'&offset=0',{method:'POST',headers:{Authorization:'Bearer fake','Content-Type':slot==='1'?'image/png':'video/mp4'},body:'test'})
 assert.equal(res.status,413)
 await run(slot,process.env.QUICK?6291456:limit*1048576)
 }
 await run('video',5242880)
 const report=async()=>await (await mf.dispatchFetch('http://localhost/internal/storage')).json()
 const remove=(slot,id,mode='current',token='fake')=>mf.dispatchFetch('http://localhost/api/media?slot='+slot+'&remove='+mode+'&v='+id,{method:'POST',headers:{Authorization:'Bearer '+token}})
 const before=await report()
 assert.equal(before.slots.video.size,5242880)
 const id=before.slots.video.version
 assert.equal((await remove('video',id,'current','bad')).status,403)
 assert.equal((await remove('video','wrong')).status,409)
 assert.equal((await remove('video',id)).status,200)
 assert.equal((await mf.dispatchFetch('http://localhost/api/media?slot=video&v='+id)).status,404)
 const after=await report()
 console.log('bytes',before.bytes,after.bytes)
 assert(after.bytes<before.bytes)
 assert.equal(after.slots.video.size,0)
 assert.equal(after.slots.image.size,before.slots.image.size)
 assert.equal((await remove('1',before.slots.image.version)).status,200)
 const chunk=Buffer.alloc(4194304);chunk.write('ftyp',4)
 const pending=await (await mf.dispatchFetch('http://localhost/api/media?slot=video&size=5242880&offset=0',{method:'POST',headers:{Authorization:'Bearer fake','Content-Type':'video/mp4'},body:chunk})).json()
 assert.equal((await report()).slots.video.partial,4194304)
 assert.equal((await remove('video',pending.id,'pending')).status,200)
 assert.equal((await report()).slots.video.partial,0)
 console.log('Suppression OK')
}
test().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1}).finally(()=>mf.dispose())

