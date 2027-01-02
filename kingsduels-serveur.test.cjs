// MF_PATH=<dossier de miniflare> node kingsduels-serveur.test.cjs : le suivi du bracket, avec un faux Challonge
const {Miniflare,convertV4MiniflareOptions}=require(process.env.MF_PATH||'miniflare')
const fs=require('fs'),assert=require('node:assert/strict')
const reader=fs.readFileSync('kingsduels.js','utf8').replace(/^export /gm,'')
const script=reader+fs.readFileSync('worker.js','utf8').replace(/^import .*$/gm,'').replace('Math.max(30,','Math.max(1,').replace('export default {fetch:gateway};',`export default {fetch(r,e){return e.ROOM.get(e.ROOM.idFromName('test')).fetch(r)}};`)
let calls=0,status=200,done=false,lastUrl=''
const tournament=()=>({tournament:{id:1,name:'KD',tournament_type:'single elimination',state:done?'complete':'underway',participants:[1,2].map(id=>({participant:{id,display_name:'J'+id,invite_email:'prive@test'}})),
 matches:[{match:{id:9,round:1,state:done?'complete':'open',group_id:null,player1_id:1,player2_id:2,winner_id:done?2:null,scores_csv:done?'1-3':''}}]}})
const mf=new Miniflare(convertV4MiniflareOptions({modules:true,script,compatibilityDate:'2025-12-01',bindings:{CONTROL_KEY:'fake',CHALLONGE_KEY:'cle-secrete'},durableObjects:{ROOM:{className:'Room',useSQLite:true}},
 outboundService:async r=>{calls++;lastUrl=r.url;return new Response(status===200?JSON.stringify(tournament()):'non',{status})}}))
const wait=ms=>new Promise(r=>setTimeout(r,ms))
const url='http://localhost/api/'
const state=async()=>await (await mf.dispatchFetch(url+'state')).json()
const post=async p=>{const r=await mf.dispatchFetch(url+'state',{method:'POST',headers:{Authorization:'Bearer fake'},body:JSON.stringify(p)});assert.equal(r.status,200);return r.json()}
async function until(check,message){for(let i=0;i<60;i++){const s=await state();if(check(s))return s;await wait(100)}assert.fail(message+' '+JSON.stringify(await state()).slice(0,400))}
async function test(){
 // Enregistrer un lien lit le bracket une fois ; rien de plus tant que la scène n'est pas à l'écran
 await post({kdLink:'https://challonge.com/fr/kd2',kdInterval:1,kdBracket:'pirate',kdStatus:'pirate'})
 let s=await until(s=>s.kdBracket,'lecture du lien')
 assert.match(lastUrl,/tournaments\/kd2\.json/)
 assert(!JSON.stringify(s).includes('cle-secrete')&&!JSON.stringify(s).includes('prive@test'))
 assert.equal(JSON.parse(s.kdBracket).joueurs[1].nom,'J1')
 await post({kdLive:true,scene:'game'})
 await wait(1500)
 assert.equal(calls,1,'scène cachée : aucune lecture')
 // À l'écran, avec un overlay connecté : relu tout seul, poussé à l'overlay
 const ws=(await mf.dispatchFetch(url+'live',{headers:{Upgrade:'websocket'}})).webSocket
 const pushed=[];ws.accept();ws.addEventListener('message',e=>pushed.push(JSON.parse(e.data)))
 await post({scene:'kingsduels'})
 await wait(2600)
 assert(calls>=3,'relectures : '+calls)
 done=true
 s=await until(s=>!s.kdLive,'arrêt à la fin du tournoi')
 assert.equal(JSON.parse(s.kdBracket).champion,2)
 assert.equal(JSON.parse(pushed.at(-1).kdBracket).matchs[0].sb,3)
 const total=calls;await wait(1300);assert.equal(calls,total,'tournoi fini : plus de lecture')
 assert.equal(s.kdCalls.split(':')[1],String(total))
 // Quota atteint : arrêt, bracket gardé. Panne passagère : on réessaie.
 done=false;status=429;await post({kdLive:true,kdRefresh:5})
 s=await until(s=>/Quota/.test(s.kdStatus),'quota')
 assert(!s.kdLive&&s.kdBracket)
 status=500;await post({kdLive:true,kdRefresh:6})
 s=await until(s=>/500/.test(s.kdStatus),'panne');assert(s.kdLive)
 status=200;await until(s=>s.kdStatus==='Bracket à jour.','reprise')
 await post({kdLive:false})
 // Une source OBS fixée sur la scène suffit
 ws.close();await post({scene:'game'});await wait(200)
 const fixed=(await mf.dispatchFetch(url+'live?scene=kingsduels',{headers:{Upgrade:'websocket'}})).webSocket;fixed.accept()
 const before=calls;await post({kdLive:true});await wait(1800);assert(calls>before,'source fixée')
 await post({kdLive:false});fixed.close()
 // Sons
 const sound=(q,o={})=>mf.dispatchFetch(url+'sound?slot='+q,{method:'POST',headers:{Authorization:'Bearer fake','Content-Type':'audio/wav'},body:Buffer.alloc(99,3),...o})
 assert.equal((await sound('page',{headers:{'Content-Type':'audio/wav'}})).status,403)
 assert.equal((await sound('page',{headers:{Authorization:'Bearer fake','Content-Type':'text/html'}})).status,415)
 assert.equal((await sound('page',{body:Buffer.alloc(1900001)})).status,413)
 assert.equal((await sound('autre')).status,400)
 assert.equal((await sound('aincrad')).status,415)
 assert.equal((await sound('aincrad',{headers:{Authorization:'Bearer fake','Content-Type':'image/jpeg'}})).status,200)
 assert.equal((await (await sound('aincrad&remove=1',{body:undefined})).json()).kdSounds,'{}')
 s=await (await sound('page',{body:Buffer.alloc(1800000,3)})).json()
 const v=JSON.parse(s.kdSounds).page,got=await mf.dispatchFetch(url+'sound?slot=page&v='+v)
 assert.equal((await got.arrayBuffer()).byteLength,1800000)
 s=await (await sound('page&remove=1',{body:undefined})).json();assert.equal(s.kdSounds,'{}')
 assert.equal((await mf.dispatchFetch(url+'sound?slot=page&v='+v)).status,404)
 console.log('Serveur King’s Duels OK')
}
test().catch(e=>{console.error(e.stack.slice(0,900));process.exitCode=1}).finally(()=>mf.dispose())
