// Scène King's Duels : découpe le bracket en pages lisibles à l'écran et joue les résultats.
// Le dessin est à part (window.KDDessin) : ici, ni couleur ni HTML.
(()=>{
const COLONNES=4,RANGS=8 // au plus par page, pour rester lisible en stream

/* Rend [{id, titre, rangs, colonnes:[{titre, matchs:[{...match, y}]}], liens:[{de, vers, place}]}].
   y est en rangs (0 à rangs-1, parfois à mi-chemin) : chaque match est centré sur ceux dont il vient. */
function pages(b){
 const par=new Map(b.matchs.map(m=>[m.id,m]))
 const sources=m=>[['a',m.deA],['b',m.deB]].filter(([,s])=>s&&!s.perdant&&par.has(s.id)).map(([place,s])=>[place,par.get(s.id)])
 // Grande finale : le premier match qui reçoit le vainqueur des perdants.
 const grande=Math.min(...b.matchs.filter(m=>m.tour>0&&sources(m).some(([,s])=>s.tour<0)).map(m=>m.tour))
 const sortie=[]
 function page(id,titre,racines,premier,noms){
  let rangs=0
  const places=new Map(),liens=[]
  const poser=m=>{
   const ys=Math.abs(m.tour)>premier?sources(m).filter(([,s])=>s.tour*m.tour>0).map(([place,s])=>{liens.push({de:s.id,vers:m.id,place});return poser(s)}):[]
   const y=ys.length?ys.reduce((p,c)=>p+c)/ys.length:rangs++
   places.set(m.id,{...m,y})
   return y
  }
  racines.forEach(poser)
  const dernier=Math.max(...racines.map(m=>Math.abs(m.tour)))
  const colonnes=[]
  for(let t=premier;t<=dernier;t++)colonnes.push({titre:noms(t),matchs:[...places.values()].filter(m=>Math.abs(m.tour)===t).sort((x,y)=>x.y-y.y)})
  const p={id,titre,rangs,colonnes,liens}
  sortie.push(p)
  return p
 }
 function cote(lettre,titre,signe,noms){
  const tours=new Map()
  for(const m of b.matchs)if(m.tour*signe>0&&m.tour<grande){const t=Math.abs(m.tour);tours.set(t,[...(tours.get(t)??[]),m])}
  const n=Math.max(0,...tours.keys())
  if(!n)return
  // Places d'un tour plein : les exemptions ne font que retirer des matchs. Chez les perdants, un tour sur deux ne divise pas.
  const plein=t=>2**(signe>0?n-t:Math.floor((n-t)/2))
  const fenetres=[]
  for(let fin=n;;){
   let debut=fin
   while(debut>1&&fin-debut+1<COLONNES&&plein(debut-1)/plein(fin)<=RANGS)debut--
   fenetres.unshift([debut,fin])
   if(debut===1)break
   fin=debut // le tour charnière est repris : on voit où mène la page
  }
  // Ordre du bracket : celui des places en remontant depuis la finale.
  const rang=new Map(),visiter=m=>{for(const [,s] of sources(m))if(s.tour*signe>0)visiter(s);rang.set(m.id,rang.size)}
  tours.get(n).forEach(visiter)
  for(const [debut,fin] of fenetres){
   const racines=[...tours.get(fin)].sort((x,y)=>rang.get(x.id)-rang.get(y.id))
   const lot=Math.max(1,RANGS*plein(fin)/plein(debut))
   const nombre=Math.ceil(racines.length/lot)
   for(let i=0;i<nombre;i++)page(lettre+debut+'-'+i,titre+(nombre>1?' · '+(i+1)+'/'+nombre:''),racines.slice(i*lot,(i+1)*lot),debut,t=>noms(t,n))
  }
 }
 const gagnants=(t,n)=>t===n?(b.double?'Finale des gagnants':'Finale'):t===n-1?'Demi-finales':t===n-2?'Quarts de finale':t===n-3?'Huitièmes':'Tour '+t
 cote('g',b.double?'Tableau des gagnants':'Tableau final',1,gagnants)
 const petite=b.matchs.find(m=>m.tour===0)
 if(petite&&sortie.length){
  const p=sortie.at(-1),finale=p.colonnes.at(-1)
  const y=Math.max(p.rangs-1,finale.matchs[0].y+1)
  finale.matchs.push({...petite,y,petite:true})
  p.rangs=Math.max(p.rangs,y+1)
 }
 cote('p','Tableau des perdants',-1,(t,n)=>t===n?'Finale des perdants':'Tour '+t)
 if(grande!==Infinity){
  // La seconde manche de la grande finale n'existe que si le joueur venu des perdants gagne la première.
  const manches=b.matchs.filter(m=>m.tour>=grande&&(m.tour===grande&&sources(m).some(([,s])=>s.tour<0)||m.a&&m.b)).sort((x,y)=>x.tour-y.tour||x.ordre-y.ordre)
  const avant=sources(manches[0])
  sortie.push({id:'finale',titre:'Grande finale',rangs:2,
   colonnes:[{titre:'Finales de tableau',matchs:avant.map(([,m],i)=>({...m,y:i}))},...manches.map((m,i)=>({titre:i?'Manche décisive':'Grande finale',matchs:[{...m,y:.5}]}))],
   liens:[...avant.map(([place,m])=>({de:m.id,vers:manches[0].id,place})),...manches.slice(1).map((m,i)=>({de:manches[i].id,vers:m.id,place:'a'}))]})
 }
 return sortie
}

const attendre=ms=>new Promise(r=>setTimeout(r,ms))
const contient=(p,id)=>p.colonnes.some(c=>c.matchs.some(m=>m.id===id))

/* dessin.page(host, page, ctx)     dessine la page entière ; ctx.anime : avec son entrée
   dessin.resultat(host, match, ctx) joue le résultat d'un match déjà à l'écran
   dessin.champion(host, joueur, ctx)
   dessin.vide(host, message, ctx)
   ctx = {bracket, titre, image (celle du champion, si importée), anime, index, total} */
function scene(host,dessin,son){
 let vu=null,cible=null,options={},actif=false,tour=0,occupe=false,minuteur=0,courante=null,index=0
 const ctx=(anime,plus)=>({bracket:vu,titre:options.titre,image:options.image,anime:anime&&options.anime,...plus})
 function montrer(p,toutes,anime){
  if(anime&&courante&&courante!==p.id)son('page')
  courante=p.id
  dessin.page(host,p,ctx(anime,{index:toutes.indexOf(p),total:toutes.length}))
 }
 // En auto : les pages où l'on joue, à tour de rôle ; sinon la dernière commencée.
 function choisir(toutes){
  const fixe=toutes.find(p=>p.id===options.page)
  if(fixe)return [fixe]
  const en=etats=>toutes.filter(p=>p.colonnes.some(c=>c.matchs.some(m=>etats.includes(m.etat))))
  const jouees=en(['pret','encours'])
  return jouees.length?jouees:en(['fini']).slice(-1).concat(toutes[0]).slice(0,1)
 }
 function reposer(anime){
  clearTimeout(minuteur)
  if(!vu?.demarre){courante=null;dessin.vide(host,options.message||'Le bracket arrive bientôt',ctx(anime));return}
  if(vu.champion&&(!options.page||options.page==='auto')){courante=null;dessin.champion(host,vu.joueurs[vu.champion],ctx(anime));return}
  const toutes=pages(vu),choix=choisir(toutes)
  const garde=choix.find(p=>p.id===courante)
  const p=garde??choix[index%choix.length]
  montrer(p,toutes,anime||p.id!==courante)
  if(choix.length>1)minuteur=setTimeout(()=>{index=(choix.indexOf(p)+1)%choix.length;montrer(choix[index],toutes,true);reposer(false)},options.rotation)
 }
 async function jouer(){
  occupe=true
  const moi=tour
  try{
   while(vu!==cible){
    const suite=cible,finis=suite.id===vu?.id?suite.matchs.filter(m=>m.g&&!vu.matchs.find(x=>x.id===m.id)?.g):[]
    clearTimeout(minuteur)
    if(options.anime)for(const m of finis){
     const toutes=pages(vu),p=toutes.find(p=>p.id===courante&&contient(p,m.id))??toutes.find(p=>contient(p,m.id))
     if(!p)continue
     if(p.id!==courante){montrer(p,toutes,true);await attendre(1400);if(moi!==tour)return}
     son('resultat')
     dessin.resultat(host,m,ctx(true))
     await attendre(3200)
     if(moi!==tour)return
    }
    const sacre=suite.champion&&!vu?.champion
    vu=suite
    if(sacre)son('champion')
    reposer(!!sacre)
   }
  }finally{if(moi===tour)occupe=false}
 }
 return {
  maj(b,o){
   const avant=options
   options={rotation:12000,...o}
   cible=b
   if(!o.actif){if(actif){actif=false;occupe=false;tour++;clearTimeout(minuteur);courante=null;host.replaceChildren()}return}
   if(!actif){actif=true;vu=b;index=0;son('ouverture');reposer(true);return}
   if(occupe)return
   if(vu===b||JSON.stringify(vu)===JSON.stringify(b)){vu=b;if(JSON.stringify(avant)!==JSON.stringify(options))reposer(false);return}
   jouer()
  }
 }
}
globalThis.KD={pages,scene}
})()
