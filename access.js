import release from './version.json'
const escapeText=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const updates=[
 ['3.5.22','Boutons Afficher/Masquer Bounties et Rewards accessibles depuis les en-têtes sans ouvrir leurs déroulés.'],
 ['3.5.21','Podium Rewards forcé sur une rangée avec une base commune et Top 3 à droite.'],
 ['3.5.20','Cases Rewards alignées en bas, dimensionnées selon 4/3/2 lignes et rapprochées du bandeau-titre.'],
 ['3.5.19','Rewards en podium : Top 2 à gauche, Top 1 au centre, Top 3 à droite avec fonds argent, or et bronze.'],
 ['3.5.18','Fenêtres Bounties et Rewards reprennent la fenêtre SAO, le texte des primes passe en anglais et les médailles sont teintées légèrement.'],
 ['3.5.17','Le bandeau en jeu peut être affiché ou masqué par animation depuis En jeu ou King’s Duels.'],
 ['3.5.16','Bounties et rewards King’s Duels personnalisables et affichables avec animation dans la scène En jeu.'],
 ['3.5.14','Le bandeau en jeu et ses réglages sont aussi disponibles dans la scène et la personnalisation King’s Duels.'],
 ['3.5.13','Le bouton Fin du combat reste visible dans les commandes, même avant l’annonce du vainqueur.'],
 ['3.5.12','Animation des points rétablie; bouton Fin du combat remplace Masquer le combat.'],
 ['3.5.11','Annonce du combat au centre avant lancement, puis révélation du vainqueur sur demande.'],
 ['3.5.10','Introduction du combat au centre, pastilles de score remplies et vainqueur illuminé en vert.'],
 ['3.5.9','Le bouton Actualiser le bracket rejoint Afficher/Masquer dans l’en-tête du déroulé.'],
 ['3.5.8','Dans King’s Duels, flèche native du bracket, scores de cast modifiables, points en pastilles animées, animation du vainqueur et BO7.'],
 ['3.5.7','Combats au-dessus du bracket, masque animé du bracket, BO réglable, points et annonce du vainqueur dans le bandeau de cast.'],
 ['3.5.6','Sélection d’un combat et bandeau de cast animé; bracket masquable depuis le panneau.'],
 ['3.5.5','Images & Vidéos utilise son emoji, le bracket dynamique est regroupé et le volume des sons est réglable verticalement.'],
 ['3.5.4','Le texte du bandeau s’édite dans une grande zone redimensionnable.'],
 ['3.5.3','Onglet King’s Duels déplacé entre En jeu et Bientôt.'],
 ['3.5.2','Taille du texte du bandeau réglable, avec moins de répétitions selon la taille choisie.'], ['3.5.1','Rubriques En jeu étiquetées par emoji et couleur de l’info réinitialisable.'], ['3.5.0','En jeu, le bandeau et le rappel programme ont leurs réglages repliables. Le texte et la couleur de l’info sont personnalisables, et les boutons confirment les clics visuellement.'],
 ['3.4.2','Icônes des scènes En jeu et Bientôt affichées en emoji couleur dans le panneau.'],
 ['3.4.1','Dans Images & Vidéos, volume navigateur, titre vidéo, plein écran réglable et fermeture animée rétablis.'],
 ['3.4.0','Scène King’s Duels : bracket Challonge en direct, résultats animés, écran du champion, sons et image à importer dans le panneau.'],
 ['3.3.0','Stockage partagé visible dans Images & Vidéos. Suppression des fichiers et nettoyage des imports interrompus.'],
 ['3.2.1','Vidéos jusqu’à 2 Go, progression en pourcentage et nouvelles tentatives automatiques en cas de coupure.'],
 ['3.2.0','Images jusqu’à 50 Mo et vidéos jusqu’à 250 Mo avec lecture, pause et navigation dans la scène En jeu.'],
 ['3.1.3','Dans Quizz, les questions et réponses sont réunies. Chaque rubrique se replie indépendamment.'],
 ['3.1.2','Rubrique Quizz renommée et commandes du classement regroupées au-dessus du pseudo.'],
 ['3.1.1','Accès à l’historique depuis le numéro de version.'],
 ['3.1.0','Version visible dès la connexion. Nom, couleur et photo du profil dans le panneau.']
]
function historyDialog(){
 const rows=updates.map(([version,note])=>'<li><strong>v'+escapeText(version)+'</strong><p>'+escapeText(note)+'</p></li>').join('')
 return '<dialog id="sao-history" aria-labelledby="sao-heading"><div class="sao-head"><h2 id="sao-heading">Historique des mises à jour</h2><button type="button" aria-label="Fermer" onclick="this.closest(\'dialog\').close()">×</button></div><ol>'+rows+'</ol></dialog>'
}
function appBar(entry){
 const color=entry?.color||({main:'#c68c36',guild:'#368ba1',luna:'#916cc9'}[entry?.id]||'#378a83')
 const safeColor=/^#[0-9a-f]{6}$/i.test(color)?color:'#378a83'
 const name=entry?escapeText(entry.name):''
 const photo=entry?.photo?'<img alt="" src="/api/profiles?avatar='+encodeURIComponent(entry.photo)+'" onerror="this.remove()">':''
 const profile=entry?'<div class="sao-user" style="--accent:'+safeColor+'"><span>'+name+'</span><div class="sao-face">'+escapeText(Array.from(entry.name)[0].toUpperCase())+photo+'</div></div>':''
 return '<div class="sao-bar"><button type="button" class="sao-release" title="Historique des mises à jour" aria-haspopup="dialog" aria-controls="sao-history" onclick="document.getElementById(\'sao-history\').showModal()">v'+release.version+'</button>'+profile+'</div>'+historyDialog()
}
const barCSS=`<style>
html{scroll-padding-top:72px}body{padding-top:60px;box-sizing:border-box}
.sao-bar{position:fixed;inset:0 0 auto;z-index:1000;height:58px;display:flex;align-items:center;justify-content:space-between;padding:0 clamp(14px,3vw,42px);background:#091728f7;border-bottom:1px solid #ffffff20;box-sizing:border-box;font:600 16px system-ui;color:#eef5ff}
.sao-bar .sao-release{background:transparent;border:1px solid #ffd17a55;padding:7px 10px;width:auto;margin:0;border-radius:7px;cursor:pointer;white-space:nowrap;box-sizing:border-box;font:600 14px ui-monospace,Consolas,monospace;color:#ffd17a;letter-spacing:1px}
.sao-release::after{content:"⌄";margin-left:7px}
.sao-bar .sao-release:hover,.sao-bar .sao-release:focus-visible{background:#ffd17a1a;border-color:#ffd17a}
#sao-history{box-sizing:border-box;width:min(460px,92vw);max-height:80dvh;padding:22px;border-radius:15px;background:#10233a;color:#ecf5ff;border:1px solid #496883;font:16px system-ui;box-shadow:0 24px 80px #0008;text-align:left}
#sao-history::backdrop{background:#020a16cc}
#sao-history .sao-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
#sao-history h2{margin:0;font:600 20px system-ui}
#sao-history button{cursor:pointer;width:36px;height:36px;flex:none;margin:0;padding:0;border:1px solid #526882;border-radius:50%;background:#172f4a;color:white;font:22px system-ui}
#sao-history ol{list-style:none;padding:0;margin:0}
#sao-history li{margin-top:16px;padding-top:16px;border-top:1px solid #ffffff24}
#sao-history strong{font:600 15px monospace;color:#ffd17a}
#sao-history p{margin:6px 0 0;color:#d4e4f7;font:15px/1.5 system-ui}
.sao-user{display:flex;align-items:center;gap:14px;min-width:0;margin-left:20px;color:color-mix(in srgb,var(--accent) 54%,white)}
.sao-user span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sao-face{position:relative;display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:50%;overflow:hidden;outline:2px solid var(--accent);outline-offset:2px;background:linear-gradient(145deg,var(--accent),#091424);color:white}
.sao-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#status{top:58px}
</style>`
import home from './profiles.html'
import panel from './control.html'
const origin='https://perfection-stream-manager.blyde-guillaume.workers.dev'
const callback=origin+'/auth/callback'
const base={'Cache-Control':'private, no-store','Referrer-Policy':'same-origin','X-Frame-Options':'DENY','X-Content-Type-Options':'nosniff'}
const html=(body,entry)=>new Response(body.replace('</style>',()=>'</style>'+barCSS+appBar(entry)),{status:200,headers:{...base,'Content-Type':'text/html; charset=utf-8'}})
const deny=()=>new Response('Accès refusé. Reconnecte-toi sur /control.html.',{status:403,headers:base})
const page=body=>html(`<!doctype html><html lang="fr"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1"><title>SAO World Overlay</title><style>body{display:grid;place-items:center;min-height:100svh;margin:0;background:radial-gradient(ellipse at top,#193956,#050e1d);color:white;font:17px system-ui}main{background:#10233a;padding:32px;border:1px solid #43607b;border-radius:16px;max-width:80vw}b{color:#ffd17a;letter-spacing:3px}input,a,button{display:block;box-sizing:border-box;width:100%;margin-top:16px;padding:13px;border:0;border-radius:6px;font:inherit}button,a{background:#ffd17a;color:#10233a;text-align:center;text-decoration:none;cursor:pointer}</style><main><b>◇ SAO WORLD OVERLAY</b><h1>Panneau de contrôle</h1>${body}</main></html>`)
const redirect=(location,value='',age=0)=>new Response(null,{status:303,headers:{...base,Location:location,'Set-Cookie':'__Host-sao='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+age}})
const bytes=s=>new TextEncoder().encode(s)
const encode=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
const random=()=>encode(crypto.getRandomValues(new Uint8Array(32)))
const digest=s=>crypto.subtle.digest('SHA-256',bytes(s))
async function session(req,env){
 const key=await crypto.subtle.importKey('raw',bytes(JSON.stringify([env.GITHUB_CLIENT_SECRET,env.CONTROL_KEY])),{name:'HMAC',hash:'SHA-256'},false,['sign','verify'])
 async function issue(stage,id,ttl){
  const payload=[stage,id,Date.now()+ttl*1000].join('.')
  return payload+'.'+encode(await crypto.subtle.sign('HMAC',key,bytes(payload)))
 }
 const token=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-sao=([\w.-]+)/)?.[1]||''
 const [stage,id,expiry,sig,...rest]=token.split('.')
 if(!rest.length && +expiry>Date.now() && /^[\w-]{43}$/.test(sig||'')){
  const signature=Uint8Array.from(atob(sig.replaceAll('-','+').replaceAll('_','/')+'='),c=>c.charCodeAt(0))
  if(await crypto.subtle.verify('HMAC',key,signature,bytes([stage,id,expiry].join('.'))))return {stage,id,issue}
 }
 return {issue}
}
export async function checkCode(req,storage,env){
 const key='attempts:'+req.headers.get('X-Account')
 const match=crypto.subtle.timingSafeEqual(await digest(await req.text()),await digest(env.CONTROL_KEY))
 const status=await storage.transaction(async tx=>{
  let record=await tx.get(key)
  if(!record||record.until<=Date.now())record={until:Date.now()+600000,count:0}
  if(record.count>=5)return 429
  if(match){await tx.delete(key);return 200}
  record.count++
  await tx.put(key,record)
  return 403
 })
 return new Response(null,{status})
}
async function github(code,verifier,env){
 const response=await fetch('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,client_secret:env.GITHUB_CLIENT_SECRET,code,redirect_uri:callback,code_verifier:verifier})})
 if(!response.ok)return
 const token=await response.json()
 if(!token.access_token)return
 const user=await fetch('https://api.github.com/user',{headers:{Authorization:'Bearer '+token.access_token,'User-Agent':'SAO-World-Overlay'}})
 if(user.ok)return (await user.json()).id
}
export async function gateway(req,env){
 const url=new URL(req.url),path=url.pathname
 const room=env.ROOM.get(env.ROOM.idFromName('main'))
 const api=['/api/state','/api/image','/api/media','/api/sound','/api/live'].includes(path)

 const profile=url.searchParams.get('profile')??'main'
 const profiles=async()=>await (await room.fetch(origin+'/internal/profiles')).json()
 const missing=()=>new Response('Profil supprimé ou inconnu',{status:404,headers:base})
 async function forward(request){
  const headers=new Headers(request.headers)
  headers.delete('X-Profile-Name')
  if(profile==='main')return room.fetch(new Request(request,{headers}))
  const entry=(await profiles()).find(x=>x.id===profile)
  if(!entry)return missing()
  headers.set('X-Profile-Name',encodeURIComponent(entry.name))
  return env.ROOM.get(env.ROOM.idFromName(profile)).fetch(new Request(request,{headers}))
 }
 if(api&&req.method==='GET')return forward(req)
 if(path!=='/api/storage'&&path!=='/api/profiles'&&!api&&!path.startsWith('/auth/')&&!['/','/control','/control.html','/control/'].includes(path))return env.ASSETS.fetch(req)
 if(url.origin!==origin||!env.CONTROL_KEY||!env.GITHUB_CLIENT_ID||!env.GITHUB_CLIENT_SECRET)return deny()
 if(req.method!=='GET'&&(req.method!=='POST'||req.headers.get('Origin')!==origin))return deny()
 const {stage,id,issue}=await session(req,env)
 if(path==='/api/storage'){
  if(req.method!=='GET'||stage!=='active'||req.headers.get('X-SAO')!=='1')return deny()
  const list=await profiles()
  let used=0,local=null
  for(let i=0;i<list.length;i+=4){
   await Promise.all(list.slice(i,i+4).map(async p=>{
    const report=await (await env.ROOM.get(env.ROOM.idFromName(p.id)).fetch(origin+'/internal/storage')).json()
    used+=report.bytes
    if(p.id===profile)local=report.slots
   }))
  }
  return Response.json({used,limit:5000000000,local,count:list.length},{headers:base})
 }
 if(path==='/api/profiles'){
  if(stage!=='active')return deny()
  const avatar=url.searchParams.get('avatar')
  if(req.method==='GET'&&avatar){
   const image=await room.fetch(origin+'/internal/profiles?avatar='+encodeURIComponent(avatar))
   return new Response(image.body,{status:image.status,headers:{...base,'Content-Type':'image/jpeg','Cross-Origin-Resource-Policy':'same-origin'}})
  }
  if(req.headers.get('X-SAO')!=='1')return deny()
  const input=req.method==='POST'?await req.json().catch(()=>null):null
  const result=await room.fetch(origin+'/internal/profiles',{method:req.method,body:req.method==='POST'?JSON.stringify(input):undefined})
  if(result.ok&&input?.action==='delete'){
   await env.ROOM.get(env.ROOM.idFromName(input.id)).fetch(origin+'/internal/remove')
  }
  return new Response(result.body,{status:result.status,headers:{...base,'Content-Type':result.ok?'application/json':'text/plain;charset=utf-8'}})
 }
 if(api){
  if(stage!=='active'||req.headers.get('X-SAO')!=='1'||path==='/api/live')return deny()
  const headers=new Headers(req.headers)
  headers.set('Authorization','Bearer '+env.CONTROL_KEY)
  return forward(new Request(req,{headers}))
 }
 if(path==='/auth/logout'&&req.method==='POST')return redirect('/control.html')
 if(path==='/auth/code'&&req.method==='POST'&&stage==='github'){
  const code=(await req.formData()).get('code')
  if(typeof code!=='string'||!code||code.length>512)return deny()
  const result=await room.fetch(origin+'/internal/code',{method:'POST',headers:{'X-Account':id},body:code})
  if(result.ok)return redirect('/control.html',await issue('active',id,28800),28800)
  return redirect('/control.html?error='+result.status,await issue('github',id,600),600)
 }
 if(req.method!=='GET')return deny()
 if(path==='/auth/start'){
  const verifier=random(),state=random()
  const query=new URLSearchParams({client_id:env.GITHUB_CLIENT_ID,redirect_uri:callback,state,code_challenge:encode(await digest(verifier)),code_challenge_method:'S256'})
  return redirect('https://github.com/login/oauth/authorize?'+query,state+'~'+verifier,600)
 }
 if(path==='/auth/callback'){
  const pair=req.headers.get('Cookie')?.match(/(?:^|; *)__Host-sao=([\w-]{43})~([\w-]{43})(?:;|$)/)
  if(!pair||url.searchParams.get('state')!==pair[1]||!url.searchParams.get('code'))return deny()
  try{
   const account=await github(url.searchParams.get('code'),pair[2],env)
   if(Number.isSafeInteger(account))return redirect('/control.html',await issue('github',account,600),600)
  }catch{}
  return redirect('/control.html?error=github')
 }
 if(stage==='active'){
  if(!url.searchParams.has('profile'))return html(home)
  const entry=(await profiles()).find(x=>x.id===profile)
  if(!entry)return html(home)
  return html(panel,entry)
 }
 if(stage==='github')return page(`<p>${url.searchParams.get('error')==='429'?'Trop de tentatives. Réessaie dans 10 minutes.':url.searchParams.has('error')?'Code incorrect.':'Connexion GitHub réussie.'}</p><form method="post" action="/auth/code"><label>Code du groupe<input required type="password" name="code" maxlength="512"></label><button>Ouvrir le panneau</button></form>`)
 return page((url.searchParams.has('error')?'<p>Connexion interrompue. Réessaie.</p>':'')+'<p>Munis-toi du code partagé par le groupe.</p><a href="/auth/start">Se connecter avec GitHub</a>')
}

