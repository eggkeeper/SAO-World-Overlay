import { gateway, checkCode } from './access.js';
const defaults={image2Visible:false,image2Title:"",image2Version:"",imageVisible:false,imageTitle:"",imageVersion:"",quizVisible:false,quizBoardVisible:true,quizBoardCentered:false,quizQuestion:'',quizAnswer:'',quizTitle:'GIVEAWAY — QUESTION',quizPlayers:'[]',quizAward:'',scene:'starting',name:'PERFECTION',pseudo:'[PF] EggKeeper',kicker:'',title:'LINK START',subtitle:'Le stream va bientôt commencer',timerLabel:'Le stream commence dans',program:'Farm de clés Illfang\nProgression Hardcore',pauseTitle:'PAUSE',pauseText:'Le stream reprend dans quelques instants',endTitle:"MERCI D’AVOIR REGARDÉ",endText:'À très bientôt',socials:'',ticker:'Perfection ◆ SAO World',speed:45,reminderEnabled:true,reminderInterval:300,reminderDuration:15,reminderTrigger:0,showTimer:true,motion:true,hex:true,remaining:300,total:300,running:false,end:0};

const initialProfiles=[{id:'main',name:'Perfection'},{id:'guild',name:'SAO World'},{id:'luna',name:'Luna'}]
async function registry(req,storage){
 const input=req.method==='POST'?await req.json().catch(()=>null):null
 return storage.transaction(async tx=>{
  const list=await tx.get('profiles')??initialProfiles
  if(req.method==='GET')return Response.json(list)
  const name=typeof input?.name==='string'?input.name.normalize().trim():''
  if(input?.action==='create'){
   if(!name||name.length>24||/[<>\x00-\x1f]/.test(name))return new Response('Pseudo invalide',{status:400})
   if(list.some(x=>x.name.toLowerCase()===name.toLowerCase()))return new Response('Ce profil existe déjà.',{status:409})
   const next=[...list,{name,id:crypto.randomUUID()}]
   await tx.put('profiles',next)
   return Response.json(next)
  }
  if(input?.action==='delete'&&input.id!=='main'&&list.some(x=>x.id===input.id&&x.name===name)){
   const next=list.filter(x=>x.id!==input.id)
   await tx.put('profiles',next)
   return Response.json(next)
  }
  return new Response('Profil introuvable ou protégé.',{status:400})
 })
}
export class Room{constructor(ctx,env){this.ctx=ctx;this.env=env}async fetch(r){
 const path=new URL(r.url).pathname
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
 if(new URL(r.url).pathname==='/internal/code')return checkCode(r,this.ctx.storage,this.env);let s=await this.ctx.storage.get('state')||defaults;s={...defaults,...s};if(new URL(r.url).pathname==='/api/image'){const second=new URL(r.url).searchParams.get('slot')==='2',metaKey=second?'image2Meta':'imageMeta',partKey=second?'image2Part':'imagePart',versionKey=second?'image2Version':'imageVersion',visibleKey=second?'image2Visible':'imageVisible';if(r.method==='GET'){const meta=await this.ctx.storage.get(metaKey);if(!meta||new URL(r.url).searchParams.get('v')!==meta.version)return new Response('Not found',{status:404});const parts=await this.ctx.storage.get(Array.from({length:meta.count},(_,i)=>partKey+i));return new Response(new Blob(Array.from({length:meta.count},(_,i)=>parts.get(partKey+i)),{type:meta.type}),{headers:{'Content-Type':meta.type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}})}if(r.method!=='POST'||!this.env.CONTROL_KEY||r.headers.get('Authorization')!==`Bearer ${this.env.CONTROL_KEY}`)return new Response('Accès refusé',{status:403});const type=r.headers.get('Content-Type');if(!['image/png','image/jpeg','image/webp'].includes(type))return new Response('Format invalide',{status:415});const bytes=new Uint8Array(await r.arrayBuffer());if(!bytes.length||bytes.length>2*1024*1024)return new Response('Image trop grande (2 Mo maximum)',{status:413});const version=crypto.randomUUID(),count=Math.ceil(bytes.length/65536);await this.ctx.storage.transaction(async tx=>{const old=await tx.get(metaKey);for(let i=0;i<count;i++)await tx.put(partKey+i,bytes.slice(i*65536,(i+1)*65536));for(let i=count;i<(old?.count||0);i++)await tx.delete(partKey+i);await tx.put(metaKey,{version,count,type});const current=await tx.get('state')||defaults;s={...defaults,...current,[versionKey]:version,[visibleKey]:false};await tx.put('state',s)});for(const ws of this.ctx.getWebSockets()){try{ws.send(JSON.stringify(s))}catch{}}return Response.json(s)}if(new URL(r.url).pathname==='/api/live'){if(r.headers.get('Upgrade')?.toLowerCase()!=='websocket')return new Response('WebSocket required',{status:426});const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].send(JSON.stringify(s));return new Response(null,{status:101,webSocket:pair[0]})}if(r.method==='GET')return Response.json(s,{headers:{'Cache-Control':'no-store'}});if(r.method!=='POST'||!this.env.CONTROL_KEY||r.headers.get('Authorization')!==`Bearer ${this.env.CONTROL_KEY}`)return new Response('Accès refusé',{status:403});let p;try{p=await r.json()}catch{return new Response('JSON invalide',{status:400})}await this.ctx.storage.transaction(async tx=>{s={...defaults,...(await tx.get('state')||{})};for(let k of Object.keys(defaults)){if(k==='scene'&&!['starting','game','brb','end'].includes(p[k]))continue;if(k in p&&typeof p[k]===typeof defaults[k])s={...s,[k]:typeof p[k]==='string'?p[k].slice(0,4000):p[k]}}await tx.put('state',s)});for(const ws of this.ctx.getWebSockets()){try{ws.send(JSON.stringify(s))}catch{}}return Response.json(s)}webSocketMessage(ws,message){if(message==='ping')ws.send('pong')}webSocketClose(ws,code,reason){try{ws.close(code,reason)}catch{}}}
export default {fetch:gateway};
