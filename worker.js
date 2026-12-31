import { gateway, checkCode } from './access.js';
const defaults={videoVersion:"",videoVisible:false,videoPlaying:false,videoPosition:0,videoAt:0,videoMuted:true,image2Visible:false,image2Title:"",image2Version:"",imageVisible:false,imageTitle:"",imageVersion:"",quizVisible:false,quizBoardVisible:true,quizBoardCentered:false,quizQuestion:'',quizAnswer:'',quizTitle:'GIVEAWAY — QUESTION',quizPlayers:'[]',quizAward:'',scene:'starting',name:'PERFECTION',pseudo:'[PF] EggKeeper',kicker:'',title:'LINK START',subtitle:'Le stream va bientôt commencer',timerLabel:'Le stream commence dans',program:'Farm de clés Illfang\nProgression Hardcore',pauseTitle:'PAUSE',pauseText:'Le stream reprend dans quelques instants',endTitle:"MERCI D’AVOIR REGARDÉ",endText:'À très bientôt',socials:'',ticker:'Perfection ◆ SAO World',speed:45,reminderEnabled:true,reminderInterval:300,reminderDuration:15,reminderTrigger:0,showTimer:true,motion:true,hex:true,remaining:300,total:300,running:false,end:0};

const initialProfiles=[{id:'main',name:'Perfection'},{id:'guild',name:'SAO World'},{id:'luna',name:'Luna'}]
async function registry(req,storage){
 const input=req.method==='POST'?await req.json().catch(()=>null):null
 return storage.transaction(async tx=>{
  const list=await tx.get('profiles')??initialProfiles
  if(req.method==='GET'){
   const avatar=new URL(req.url).searchParams.get('avatar')
   if(!avatar)return Response.json(list)
   const photo=list.some(x=>x.photo===avatar)&&await tx.get('avatar:'+avatar)
   if(!photo)return new Response(null,{status:404})
   return new Response(photo,{headers:{'Content-Type':'image/jpeg'}})
  }
  const name=typeof input?.name==='string'?input.name.normalize().trim():''
  if(input?.action==='create'||input?.action==='edit'){
   const old=input.action==='edit'?list.find(x=>x.id===input.id):null
   if(input.action==='edit'&&!old)return new Response('Profil introuvable.',{status:404})
   if(old&&input.version!==old.version)return new Response('Profil modifié ailleurs. Ferme cette fenêtre et actualise la page.',{status:409})
   if(!name||name.length>24||/[<>\x00-\x1f]/.test(name))return new Response('Pseudo invalide',{status:400})
   if(list.some(x=>x.id!==old?.id&&x.name.toLowerCase()===name.toLowerCase()))return new Response('Ce profil existe déjà.',{status:409})
   if(input.color!==undefined&&(typeof input.color!=='string'||!/^#[0-9a-f]{6}$/i.test(input.color)))return new Response('Couleur invalide.',{status:400})
   const entry={...old,name,id:old?.id??crypto.randomUUID(),version:crypto.randomUUID(),color:input.color??old?.color}
   if(input.photo!==undefined){
    if(input.photo!==null){
     if(typeof input.photo!=='string'||input.photo.length>120000||!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(input.photo))return new Response('Photo invalide.',{status:400})
     let bytes
     try{bytes=Uint8Array.from(atob(input.photo.split(',')[1]),c=>c.charCodeAt(0))}catch{return new Response('Photo invalide.',{status:400})}
     entry.photo=crypto.randomUUID()
     await tx.put('avatar:'+entry.photo,bytes)
    }else delete entry.photo
    if(old?.photo)await tx.delete('avatar:'+old.photo)
   }
   const next=old?list.map(x=>x.id===old.id?entry:x):[...list,entry]
   await tx.put('profiles',next)
   return Response.json(next)
  }
  if(input?.action==='delete'&&input.id!=='main'&&list.some(x=>x.id===input.id&&x.name===name)){
   const removed=list.find(x=>x.id===input.id)
   if(removed.photo)await tx.delete('avatar:'+removed.photo)
   const next=list.filter(x=>x.id!==input.id)
   await tx.put('profiles',next)
   return Response.json(next)
  }
  return new Response('Profil introuvable ou protégé.',{status:400})
 })
}
export class Room{constructor(ctx,env){this.ctx=ctx;this.env=env}async fetch(r){
 const path=new URL(r.url).pathname
 if(path==='/internal/storage')return storageReport(this.ctx.storage)
 if(path==='/internal/profiles')return registry(r,this.ctx.storage)
 if(path==='/internal/remove'){
  return this.ctx.blockConcurrencyWhile(async()=>{
   for(const ws of this.ctx.getWebSockets())ws.close(1000,'Profil supprimé')
   await this.ctx.storage.deleteAll()
   return new Response('OK')
  })
 }
 if(path.startsWith('/api/')&&r.headers.has('X-Profile-Name')&&!await this.ctx.storage.get('state')){
  const name=decodeURIComponent(r.headers.get('X-Profile-Name'))
  await this.ctx.storage.put('state',{...defaults,name,pseudo:name,ticker:name,program:''})
 }
 if(path==='/api/media'||(path==='/api/image'&&r.method==='GET'&&new URL(r.url).searchParams.get('v')?.startsWith('m-')))return mediaRequest(this.ctx,r,this.env)
 if(new URL(r.url).pathname==='/internal/code')return checkCode(r,this.ctx.storage,this.env);let s=await this.ctx.storage.get('state')||defaults;s={...defaults,...s};if(new URL(r.url).pathname==='/api/image'){const second=new URL(r.url).searchParams.get('slot')==='2',metaKey=second?'image2Meta':'imageMeta',partKey=second?'image2Part':'imagePart',versionKey=second?'image2Version':'imageVersion',visibleKey=second?'image2Visible':'imageVisible';if(r.method==='GET'){const meta=await this.ctx.storage.get(metaKey);if(!meta||new URL(r.url).searchParams.get('v')!==meta.version)return new Response('Not found',{status:404});const parts=await this.ctx.storage.get(Array.from({length:meta.count},(_,i)=>partKey+i));return new Response(new Blob(Array.from({length:meta.count},(_,i)=>parts.get(partKey+i)),{type:meta.type}),{headers:{'Content-Type':meta.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}if(r.method!=='POST'||!this.env.CONTROL_KEY||r.headers.get('Authorization')!==`Bearer ${this.env.CONTROL_KEY}`)return new Response('Accès refusé',{status:403});const type=r.headers.get('Content-Type');if(!['image/png','image/jpeg','image/webp'].includes(type))return new Response('Format invalide',{status:415});const bytes=new Uint8Array(await r.arrayBuffer());if(!bytes.length||bytes.length>2*1024*1024)return new Response('Image trop grande (2 Mo maximum)',{status:413});const version=crypto.randomUUID(),count=Math.ceil(bytes.length/65536);await this.ctx.storage.transaction(async tx=>{const old=await tx.get(metaKey);for(let i=0;i<count;i++)await tx.put(partKey+i,bytes.slice(i*65536,(i+1)*65536));for(let i=count;i<(old?.count||0);i++)await tx.delete(partKey+i);await tx.put(metaKey,{version,count,type});const current=await tx.get('state')||defaults;s={...defaults,...current,[versionKey]:version,[visibleKey]:false};await tx.put('state',s)});for(const ws of this.ctx.getWebSockets()){try{ws.send(JSON.stringify(s))}catch{}}return Response.json(s)}if(new URL(r.url).pathname==='/api/live'){if(r.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].send(JSON.stringify(s));return new Response(null,{status:101,webSocket:pair[0]})}if(r.method==='GET')return Response.json(s,{headers:{'Cache-Control':'no-store'}});if(r.method!=='POST'||!this.env.CONTROL_KEY||r.headers.get('Authorization')!==`Bearer ${this.env.CONTROL_KEY}`)return new Response('Accès refusé',{status:403});let p;try{p=await r.json()}catch{return new Response('JSON invalide',{status:400})}await this.ctx.storage.transaction(async tx=>{s={...defaults,...(await tx.get('state')||{})};for(let k of Object.keys(defaults)){if(k==='videoVersion')continue;if(k==='scene'&&!['starting','game','brb','end'].includes(p[k]))continue;if(k in p&&typeof p[k]===typeof defaults[k])s={...s,[k]:typeof p[k]==='string'?p[k].slice(0,4000):p[k]}}if(p.scene&&p.scene!=='game'&&s.videoPlaying){s.videoPosition+=Math.max(0,Date.now()-s.videoAt)/1000;s.videoPlaying=false;s.videoVisible=false}await tx.put('state',s)});for(const ws of this.ctx.getWebSockets()){try{ws.send(JSON.stringify(s))}catch{}}return Response.json(s)}webSocketMessage(ws,message){if(message==='ping')ws.send('pong')}webSocketClose(ws,code,reason){try{ws.close(code,reason)}catch{}}}
export default {fetch:gateway};

// One staged upload per slot. Only publish a complete file.
const piece=1024*1024
async function mediaRequest(ctx,r,env){
 const url=new URL(r.url), db=ctx.storage
 const slot=url.searchParams.get('slot')
 const video=slot==='video'
 if(!['1','2','video'].includes(slot))return new Response('Emplacement invalide',{status:400})
 const key=video?'video':slot==='2'?'image2':'image'
 const prefix='media:'+key+':'
 if(r.method==='GET'){
  const meta=await db.get(prefix+'current')
  if(!meta||url.searchParams.get('v')!==meta.id)return new Response('Fichier introuvable',{status:404})
  let start=0,end=meta.size-1
  const headers={'Content-Type':meta.type,'Cache-Control':'private, no-store','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'}
  const range=r.headers.get('Range')
  if(range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(range)
   if(match){
    if(match[1]){start=Number(match[1]);if(match[2])end=Math.min(end,Number(match[2]))}
    else start=Math.max(0,meta.size-Number(match[2]))
   }
   if(!match||start>end)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+meta.size}})
   headers['Content-Range']='bytes '+start+'-'+end+'/'+meta.size
  }
  const stream=new FixedLengthStream(end-start+1)
  const writer=stream.writable.getWriter()
  ctx.waitUntil((async()=>{
   try{
    for(let i=Math.floor(start/piece);i<=Math.floor(end/piece);i++){
     const bytes=await db.get(prefix+meta.id+':'+i,{noCache:true})
     if(!bytes)throw Error('Fichier remplacé')
     await writer.write(new Uint8Array(bytes).subarray(Math.max(0,start-i*piece),end-i*piece+1))
    }
    await writer.close()
   }catch(e){await writer.abort(e).catch(()=>{})}
  })())
  return new Response(stream.readable,{status:range?206:200,headers})
 }
 if(r.method!=='POST'||!env.CONTROL_KEY||r.headers.get('Authorization')!=='Bearer '+env.CONTROL_KEY)return new Response(null,{status:403})
 if(url.searchParams.has('remove'))return removeMedia(ctx,key,prefix,url)
 const size=Number(url.searchParams.get('size')),offset=Number(url.searchParams.get('offset'))
 const type=r.headers.get('Content-Type')
 if(!(video?['video/mp4','video/webm']:['image/jpeg','image/png','image/webp']).includes(type))return new Response('Format non accepté',{status:415})
 if(!Number.isSafeInteger(size)||size<=0||size>(video?2048:50)*piece)return new Response('Fichier trop volumineux',{status:413})
 if(!Number.isSafeInteger(offset)||offset<0||offset>=size||!r.headers.has('Content-Length')||Number(r.headers.get('Content-Length'))>4*piece)return new Response('Fragment invalide',{status:400})
 const data=await r.arrayBuffer()
 if(data.byteLength!==Math.min(4*piece,size-offset))return new Response('Fragment incomplet',{status:400})
 if(!offset){
  const b=new Uint8Array(data),tag=(a,n)=>String.fromCharCode(...b.slice(a,a+n))
  const valid={'image/jpeg':b[0]===255&&b[1]===216&&b[2]===255,'image/png':b[0]===137&&tag(1,3)==='PNG','image/webp':tag(0,4)==='RIFF'&&tag(8,4)==='WEBP','video/mp4':tag(4,4)==='ftyp','video/webm':tag(0,4)==='\x1aE\xdf\xa3'}
  if(!valid[type])return new Response('Contenu incompatible avec le format choisi',{status:415})
 }
 const result=await db.transaction(async tx=>{
  let pending=await tx.get(prefix+'pending')
  const discard=m=>discardParts(tx,prefix,m)
  if(!offset){
   await discard(pending)
   pending={id:'m-'+crypto.randomUUID(),size,type,next:0}
  }
  if(offset){
   const same=m=>m&&m.id===url.searchParams.get('id')&&m.size===size&&m.type===type&&m.next===offset+data.byteLength
   if(same(pending))return {id:pending.id}
   if(offset+data.byteLength===size&&same(await tx.get(prefix+'current')))return {state:await tx.get('state')}
  }
  if(!pending||pending.next!==offset||pending.size!==size||pending.type!==type||(offset&&pending.id!==url.searchParams.get('id')))return null
  for(let i=0;i<data.byteLength;i+=piece)await tx.put(prefix+pending.id+':'+((i+offset)/piece),data.slice(i,i+piece))
  pending.next+=data.byteLength
  if(pending.next<size){await tx.put(prefix+'pending',pending);return {id:pending.id}}
  await discard(await tx.get(prefix+'current'))
  await discardLegacy(tx,key)
  await tx.put(prefix+'current',pending)
  await tx.delete(prefix+'pending')
  const state={...defaults,...await tx.get('state'),[key+'Version']:pending.id,[key+'Visible']:false}
  if(video)Object.assign(state,{videoPlaying:false,videoPosition:0,videoAt:0})
  await tx.put('state',state)
  return {state}
 })
 if(!result)return new Response('Import interrompu. Relance le transfert.',{status:409})
 if(result.state)for(const ws of ctx.getWebSockets()){try{ws.send(JSON.stringify(result.state))}catch{}}
 return Response.json(result)
}

async function storageReport(db){
 const slots={}
 for(const key of ['image','image2','video']){
  const prefix='media:'+key+':'
  const current=await db.get(prefix+'current'),pending=await db.get(prefix+'pending')
  const old=key==='video'?null:await db.get(key+'Meta')
  let legacy=0
  if(old?.count){
   const last=await db.get(key+'Part'+(old.count-1))
   legacy=(old.count-1)*65536+(last?.byteLength||0)
  }
  slots[key]={size:(current?.size||0)+legacy,version:current?.id||old?.version||'',partial:pending?.next||0,upload:pending?.id||''}
 }
 return Response.json({bytes:db.sql.databaseSize,slots})
}
async function discardParts(tx,prefix,meta){
 if(!meta)return
 const keys=Array.from({length:Math.ceil(meta.next/piece)},(_,i)=>prefix+meta.id+':'+i)
 for(let i=0;i<keys.length;i+=100)await tx.delete(keys.slice(i,i+100))
}
async function discardLegacy(tx,key){
 if(key==='video')return
 const meta=await tx.get(key+'Meta')
 if(meta){
  await tx.delete(Array.from({length:meta.count},(_,i)=>key+'Part'+i))
  await tx.delete(key+'Meta')
 }
}
async function removeMedia(ctx,key,prefix,url){
 const partial=url.searchParams.get('remove')==='pending'
 const target=prefix+(partial?'pending':'current')
 const expected=url.searchParams.get('v')
 const result=await ctx.storage.transaction(async tx=>{
  const meta=await tx.get(target)
  const legacy=partial||key==='video'?null:await tx.get(key+'Meta')
  if(!expected||expected!==(meta?.id||legacy?.version))return null
  const state={...defaults,...await tx.get('state')}
  await discardParts(tx,prefix,meta)
  await tx.delete(target)
  if(!partial){
   await discardLegacy(tx,key)
   state[key+'Version']=''
   state[key+'Visible']=false
   if(key==='video')Object.assign(state,{videoPlaying:false,videoAt:0,videoPosition:0,videoMuted:true})
   await tx.put('state',state)
  }
  return state
 })
 if(!result)return new Response('Fichier modifié ou déjà supprimé. Actualise le stockage.',{status:409})
 if(!partial)for(const ws of ctx.getWebSockets()){try{ws.send(JSON.stringify(result))}catch{}}
 return Response.json(result)
}
