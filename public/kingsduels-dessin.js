// King's Duels II : le menu blanc et orange d'Aincrad, deux barres de vie par duel ; le sacre devant le vrai château.
(()=>{
// Socle commun aux trois pistes : DOM sans HTML externe, traits, éclats, état d'après un résultat.
const INCONNU='À déterminer'
const ICONES={
 epees:'<g id="e"><path d="M2 2l4.6 1.1 9.6 9.6-3.5 3.5-9.6-9.6z"/><path d="M17.9 9.9l1.5 1.5-8 8-1.5-1.5z"/><path d="M16.4 14.6l5 5-1.8 1.8-5-5z"/></g><g transform="matrix(-1 0 0 1 24 0)"><path d="M2 2l4.6 1.1 9.6 9.6-3.5 3.5-9.6-9.6z"/><path d="M17.9 9.9l1.5 1.5-8 8-1.5-1.5z"/><path d="M16.4 14.6l5 5-1.8 1.8-5-5z"/></g>'.replace(' id="e"',''),
 anneau:'<path fill-rule="evenodd" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 4.2a5.8 5.8 0 1 1 0 11.6 5.8 5.8 0 0 1 0-11.6z"/>',
 couronne:'<path d="M2 7l5.2 4.4L12 3.5l4.8 7.9L22 7l-2 10.5H4z"/><path d="M4 19h16v2.2H4z"/>',
 coche:'<path d="M9.4 19.5L2.5 12.6l2.9-2.9 4 4L18.6 4.5l2.9 2.9z"/>',
}
const el=(parent,classe,texte,style)=>{
 const e=document.createElement('div')
 e.className=classe
 if(texte!=null)e.textContent=texte
 if(style)for(const k in style)k.startsWith('--')?e.style.setProperty(k,style[k]):e.style[k]=typeof style[k]==='number'?style[k]+'px':style[k]
 parent?.append(e)
 return e
}
// dessin : toujours du SVG écrit ici, jamais un texte venu de Challonge
const svg=(parent,classe,boite,dessin,style)=>{
 const e=el(parent,classe,null,style)
 e.innerHTML=`<svg viewBox="${boite}" fill="currentColor" aria-hidden="true">${dessin}</svg>`
 return e
}
const icone=(parent,classe,nom)=>svg(parent,classe+' kd-icone','0 0 24 24',ICONES[nom])
const immobile=()=>document.body.classList.contains('no-motion')
const DOUX='cubic-bezier(.2,.8,.2,1)'
// Tout passe par des animations liées aux éléments : vider le host suffit à tout arrêter.
const jouer=(e,etapes,duree,delai=0,plus)=>immobile()?null:e.animate(etapes,{duration:duree,delay:delai,easing:DOUX,fill:'backwards',...plus})
const arrive=(e,delai,duree=160)=>jouer(e,[{opacity:0},{opacity:1}],duree,delai)
const part=(e,delai,duree=160)=>jouer(e,[{opacity:1},{opacity:0}],duree,delai,{fill:'both'})
const passe=(e,etapes,duree,delai,plus)=>jouer(e,etapes,duree,delai,{fill:'both',...plus}) // éphémère : finit invisible
function racine(host,classe){
 const r=el(null,'kd-racine '+classe)
 // Les boucles reprennent où elles en étaient quand la page est redessinée.
 r.style.setProperty('--kd-t',-Math.round(performance.now())+'ms')
 host.replaceChildren(r)
 return r
}
const nomDe=(b,id)=>id?b.joueurs[id]?.nom??'?':INCONNU
const corps=(nom,largeur,max,min=20)=>Math.max(min,Math.min(max,largeur/(.4*Math.max(1,[...nom].length))))
const alea=graine=>()=>{graine=graine*16807%2147483647;return graine/2147483647}

/* Trait à angles droits. Rend {points, segments} ; epais = largeur du trait. */
function trait(parent,points,classe,epais){
 const segments=[]
 for(let i=1;i<points.length;i++){
  const [x,y]=points[i-1],[X,Y]=points[i],l=Math.abs(X-x)+Math.abs(Y-y)
  if(l<1)continue
  const plat=Math.abs(X-x)>Math.abs(Y-y)
  const e=el(parent,'kd-trait '+classe,null,{left:Math.min(x,X)-epais/2,top:Math.min(y,Y)-epais/2,width:Math.abs(X-x)+epais,height:Math.abs(Y-y)+epais,transformOrigin:(X<x?'100%':'0')+' '+(Y<y?'100%':'0')})
  segments.push({e,l,plat})
 }
 return {points,segments}
}
function couler(t,delai,duree){
 const total=t.segments.reduce((s,x)=>s+x.l,0)
 for(const {e,l,plat} of t.segments){const d=duree*l/total;jouer(e,[{transform:plat?'scaleX(0)':'scaleY(0)'},{transform:'none'}],d,delai,{easing:'linear'});delai+=d}
}
function voyager(e,points,delai,duree){ // une lumière qui suit le trait puis s'éteint
 const pas=[0];for(let i=1;i<points.length;i++)pas.push(pas[i-1]+Math.abs(points[i][0]-points[i-1][0])+Math.abs(points[i][1]-points[i-1][1]))
 const total=pas.at(-1)||1
 passe(e,[...points.map(([x,y],i)=>({transform:`translate(${x}px,${y}px)`,opacity:1,offset:pas[i]/total*.9})),{transform:`translate(${points.at(-1)[0]}px,${points.at(-1)[1]}px)`,opacity:0,offset:1}],duree/.9,delai,{fill:'forwards',easing:'linear'})
}
/* Le vaincu se brise en polygones. */
function eclats(parent,{x,y,l,h},delai,nombre=34,teintes=['#fff','#bfe9ff','#6cc8ff']){
 if(immobile())return
 const r=alea(7+nombre)
 for(let i=0;i<nombre;i++){
  const t=10+r()*30,px=x+r()*l,py=y+r()*h,c=teintes[i%teintes.length]
  const e=el(parent,'kd-eclat',null,{left:px-t/2,top:py-t/2,width:t,height:t,background:`linear-gradient(135deg,#fff,${c})`,clipPath:`polygon(${r()*50}% 0,100% ${30+r()*50}%,${r()*40}% 100%)`})
  const dx=(px-x-l/2)*(.5+r()*.5)+(r()-.5)*70,dy=-30-r()*150,a=(r()-.5)*400
  passe(e,[{opacity:0,transform:'none',offset:0},{opacity:1,transform:`translate(${dx*.25}px,${dy*.2}px) rotate(${a*.2}deg)`,offset:.12},{opacity:0,transform:`translate(${dx}px,${dy}px) rotate(${a}deg) scale(.25)`,offset:1}],700+r()*500,delai+r()*90)
 }
}
/* La page telle qu'elle sera une fois ce match joué : on la dessine, puis on rejoue le chemin jusqu'à elle. */
function pageApres(p,m){
 const gagnant=m[m.g],perdant=m[m.g==='a'?'b':'a']
 return {...p,colonnes:p.colonnes.map(c=>({...c,matchs:c.matchs.map(x=>{
  if(x.id===m.id)return {...m,y:x.y,petite:x.petite}
  const n={...x}
  for(const [cote,d] of [['a',x.deA],['b',x.deB]])if(d?.id===m.id)n[cote]=d.perdant?perdant:gagnant
  if(n.a&&n.b&&n.etat==='attente')n.etat='pret'
  return n
 })}))}
}
function parcours(b){ // les dernières victoires du champion
 return b.matchs.filter(m=>m.g&&m[m.g]===b.champion).sort((x,y)=>x.ordre-y.ordre).slice(-4).map(m=>({nom:nomDe(b,m.g==='a'?m.b:m.a),score:m.g==='a'?[m.sa,m.sb]:[m.sb,m.sa]}))
}
const joue=c=>c.matchs.some(m=>m.etat==='encours'||m.etat==='pret')
const finie=c=>c.matchs.every(m=>m.etat==='fini')
function reperes(parent,ctx){ // quelle page parmi les pages
 if(!(ctx.total>1))return
 const r=el(parent,'kd-reperes')
 for(let i=0;i<ctx.total;i++)el(r,'kd-repere'+(i===ctx.index?' kd-ici':''))
}
let vue=null
const HAUT=226,BAS=1050
function geometrie(p){
 const n=p.colonnes.length,pas=Math.min((BAS-HAUT)/p.rangs,p.rangs>2?206:270),l=p.rangs>2?[540,540,520,372][Math.min(n,4)-1]:[760,680,520,372][Math.min(n,4)-1],rang=Math.round(Math.min(pas*.395,p.rangs>2?62:88,l/6))
 const ecart=n>1?Math.min((1740-l)/(n-1),l+170):0,x0=(1920-l-ecart*(n-1))/2+12,y0=HAUT+(BAS-HAUT-pas*p.rangs)/2
 return {l,rang,h:rang*2+4,x:i=>Math.round(x0+i*ecart),y:y=>Math.round(y0+(y+.5)*pas),ecart,pas}
}
function carte(parent,m,b,g,i){
 const c=el(parent,'kd-a-duel kd-a-'+m.etat,null,{left:g.x(i),top:g.y(m.y)-g.h/2,width:g.l,height:g.h,fontSize:g.rang*.68,'--r':g.rang+'px'})
 const rangs={}
 for(const k of ['a','b']){
  const id=m[k],sort=!id?'vide':!m.g?'':m.g===k?'gagne':'perd'
  const r=rangs[k]=el(c,'kd-a-rang'+(sort?' kd-a-'+sort:''))
  el(r,'kd-a-graine',id?b.joueurs[id]?.seed??'':'?')
  const t=el(r,'kd-a-texte');el(t,'kd-nom',nomDe(b,id),{fontSize:corps(nomDe(b,id),g.l-g.rang*2.7,Math.round(g.rang*.68))})
  if(id)el(el(t,'kd-a-vie'),'kd-a-pv')
  if(m.g)el(r,'kd-a-score',m['s'+k]??'–')
 }
 if(m.etat==='encours'||m.etat==='pret'){
  const s=el(c,'kd-a-etat');icone(s,m.etat==='encours'?'kd-pouls':'',m.etat==='encours'?'epees':'anneau');el(s,'',m.etat==='encours'?'DUEL':'PRÊT')
 }
 if(m.petite)el(c,'kd-a-petite','Petite finale')
 return {e:c,rangs,m,i}
}
function dessiner(host,p,ctx){
 vue={p,index:ctx.index,total:ctx.total}
 const b=ctx.bracket,g=geometrie(p),r=racine(host,'kd-a'),cartes=new Map(),liens=new Map()
 const tete=el(r,'kd-a-tete'),noms=el(tete,'kd-a-noms')
 icone(el(tete,'kd-a-orbe kd-a-active'),'','couronne');tete.prepend(tete.lastChild)
 el(noms,'kd-a-tournoi',ctx.titre);el(noms,'kd-a-page',p.titre)
 const droite=el(r,'kd-a-droite'),duels=p.colonnes.flatMap(c=>c.matchs).filter(m=>m.etat==='encours').length
 if(duels){const d=el(droite,'kd-a-compte');icone(d,'','epees');el(d,'',duels>1?duels+' duels en cours':'Un duel en cours')}
 reperes(droite,ctx)
 const fond=el(r,'kd-a-couche'),couche=el(r,'kd-a-couche')
 p.colonnes.forEach((c,i)=>{
  const x=g.x(i),colonne=el(fond,'kd-a-colonne',null,{left:x-38,top:HAUT-22,width:g.l+62,height:BAS-HAUT+34})
  const t=el(r,'kd-a-tour'+(joue(c)?' kd-a-ici':finie(c)?' kd-a-passe':''),null,{left:x-32,top:146,width:i<p.colonnes.length-1?g.ecart:g.l+50})
  icone(el(t,'kd-a-orbe'),'',finie(c)?'coche':i===p.colonnes.length-1&&c.matchs.length<3?'couronne':'epees');el(t,'kd-a-titre',c.titre)
  if(i<p.colonnes.length-1)el(t,'kd-a-fil')
  c.matchs.forEach(m=>cartes.set(m.id,carte(r,m,b,g,i)))
  if(ctx.anime){
   jouer(t,[{opacity:0,transform:'translateX(-30px)'},{opacity:1,transform:'none'}],420,i*130)
   jouer(colonne,[{opacity:0,transform:'scaleY(.02)'},{opacity:1,transform:'none'}],520,80+i*130)
   c.matchs.forEach((m,j)=>jouer(cartes.get(m.id).e,[{opacity:0,transform:'translateX(-36px)'},{opacity:1,transform:'none'}],420,180+i*130+j*28))
  }
 })
 for(const l of p.liens){
  const de=cartes.get(l.de),vers=cartes.get(l.vers);if(!de||!vers)continue
  const x=g.x(de.i)+g.l,X=g.x(vers.i),y=g.y(de.m.y)+(de.m.g==='a'?-1:de.m.g?1:0)*(g.rang/2+2),Y=g.y(vers.m.y)+(l.place==='a'?-1:1)*(g.rang/2+2),milieu=(x+X-g.rang*.5)/2+(de.m.g?12:4)
  const points=[[x+(de.m.g?24:0),y],[milieu,y],[milieu,Y],[X-g.rang*.45,Y]]
  trait(couche,points,'kd-a-trait',4)
  liens.set(l.de,{de:l.de,vers:l.vers,place:l.place,points,plein:de.m.g?trait(couche,points,'kd-a-trait kd-a-plein',6):null})
 }
 couche.append(...couche.querySelectorAll('.kd-a-plein'))
 if(ctx.anime)arrive(couche,700,400)
 return {r,g,cartes,liens,couche}
}
function resultat(host,m,ctx){
 if(!vue)return
 const avant=vue.p,d=dessiner(host,pageApres(avant,m),{...ctx,...vue,anime:false})
 if(immobile())return
 const {r,g,cartes,liens}=d,b=ctx.bracket,ici=cartes.get(m.id)
 const ancien=id=>{const c=cartes.get(id);return carte(r,avant.colonnes[c.i].matchs.find(x=>x.id===id),b,g,c.i)}
 const vieux=ancien(m.id),perd=m.g==='a'?'b':'a',x=g.x(ici.i),y=g.y(ici.m.y)
 // Le reste s'efface, le duel s'avance.
 const voile=el(r,'kd-voile kd-a-voile');passe(voile,[{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.8},{opacity:0}],1950,0,{easing:'linear'})
 const origine=`${x<300?'0%':x>1300?'100%':'50%'} ${y<400?'0%':y>850?'100%':'50%'}`
 const grand=[{transform:'none'},{transform:'scale(1.42)',offset:.14},{transform:'scale(1.42)',offset:.82},{transform:'none'}]
 for(const c of [ici,vieux]){c.e.style.zIndex=12;c.e.style.transformOrigin=origine;jouer(c.e,grand,2000,0,{easing:'ease-in-out'})}
 // La barre du vaincu tombe : vert, jaune, rouge, vide.
 const vie=vieux.rangs[perd].querySelector('.kd-a-vie')
 if(vie){
  const vert=vie.firstChild,chute=[{transform:'none'},{transform:'scaleX(.55)',offset:.3},{transform:'scaleX(.5)',offset:.45},{transform:'scaleX(.12)',offset:.8},{transform:'scaleX(0)'}]
  const jaune=el(vie,'kd-a-pv kd-a-jaune'),rouge=el(vie,'kd-a-pv kd-a-rouge')
  for(const e of [vert,jaune,rouge])jouer(e,chute,760,330,{fill:'both',easing:'ease-out'})
  jouer(jaune,[{opacity:0},{opacity:1}],60,500);jouer(rouge,[{opacity:0},{opacity:1}],60,720)
 }
 const coup=el(vieux.e,'kd-a-coup',null,{top:perd==='a'?0:g.rang+4,height:g.rang});passe(coup,[{opacity:0,transform:'translateX(-30%) skewX(-30deg)'},{opacity:1,offset:.3},{opacity:0,transform:'translateX(110%) skewX(-30deg)'}],320,300)
 part(vieux.e,1100,90);arrive(ici.e,1100,60)
 const ox=x<300?0:x>1300?-.42*g.l:-.21*g.l,oy=y<400?0:y>850?-.42*g.h:-.21*g.h
 eclats(r,{x:x+ox,y:y-g.h/2+oy+(perd==='b'?(g.rang+4)*1.42:0),l:g.l*1.42,h:g.rang*1.42},1080)
 jouer(ici.rangs[m.g],[{transform:'translateX(0)'},{transform:'translateX(34px)',offset:.4},{transform:'translateX(12px)'}],420,1100)
 for(const k of ['a','b'])jouer(ici.rangs[k].querySelector('.kd-a-score'),[{opacity:0,transform:'scale(2.4)'},{opacity:1,transform:'none'}],320,1160)
 // La lumière monte, le nom s'inscrit plus loin.
 const l=liens.get(m.id)
 if(l){couler(l.plein,1850,520);voyager(el(r,'kd-a-lueur'),l.points,1850,520)}
 const suites=[...cartes.values()].filter(c=>c.m.deA?.id===m.id||c.m.deB?.id===m.id)
 for(const c of suites){
  const v=ancien(c.m.id);part(v.e,2340,160);arrive(c.e,2340,160)
  const k=c.m.deA?.id===m.id?'a':'b',eclair=el(c.rangs[k],'kd-a-eclair');passe(eclair,[{opacity:0},{opacity:1,offset:.25},{opacity:0}],600,2320)
 }
}
function cercles(r,x,y,t){
 svg(r,'kd-a-cercles','-500 -500 1000 1000','<g fill="none" stroke="#fff"><circle r="470" stroke-opacity=".25" stroke-width="2"/><circle r="446" stroke-opacity=".4" stroke-width="10" stroke-dasharray="190 44 20 44"/><circle r="385" stroke-opacity=".18" stroke-width="44" stroke-dasharray="3 21"/><circle r="330" stroke-opacity=".35" stroke-width="2"/></g>',{left:x-t/2,top:y-t/2,width:t,height:t})
}
const deplie=[{opacity:0,transform:'scale(.4,.02)'},{opacity:1,transform:'scale(1,.02)',offset:.4},{opacity:1,transform:'none'}]
let photo=null // gardée d'un dessin à l'autre : elle ne se recharge pas et ne clignote pas
function charger(adresse){
 if(!adresse)return null
 if(photo?.adresse!==adresse){const image=new Image();image.className='kd-a-photo';image.alt='';image.decoding='sync';image.src=adresse;photo={adresse,image}}
 photo.image.onerror=null
 return photo.image
}
window.KDDessin={
 page(host,p,ctx){charger(ctx.image);dessiner(host,p,ctx)}, // l'image est prête avant le sacre
 resultat,
 // Le texte à gauche, le vrai Aincrad à droite (ctx.image, importée dans le panneau) ; sans image, l'emblème sur le décor bleu.
 champion(host,j,ctx){
  vue=null
  const r=racine(host,'kd-a'),image=charger(ctx.image)
  const embleme=()=>{const e=el(null,'kd-a-embleme');r.prepend(e);cercles(e,1400,540,860);icone(el(e,'kd-a-orbe kd-a-active kd-a-geante'),'','couronne');return e}
  if(image){
   const ciel=el(r,'kd-a-ciel');el(ciel,'kd-a-derive').append(image);el(ciel,'kd-a-brume')
   image.onerror=()=>{ciel.remove();embleme()}
   if(image.complete&&!image.naturalWidth)image.onerror()
   else if(ctx.anime)arrive(ciel,0,500)
  }else{const e=embleme();if(ctx.anime)jouer(e,[{opacity:0,transform:'scale(.94)'},{opacity:1,transform:'none'}],700,100)}
  const t=el(r,'kd-a-sacre')
  el(t,'kd-a-tournoi',ctx.titre);el(t,'kd-a-sommet','Le sommet est conquis')
  el(t,'kd-nom kd-a-champion',j.nom,{fontSize:corps(j.nom,900,172,50)})
  const ruban=el(t,'kd-a-ruban');icone(el(ruban,'kd-a-orbe kd-a-active'),'','couronne');el(ruban,'','Champion du tournoi')
  const liste=el(t,'kd-a-parcours')
  parcours(ctx.bracket).reverse().forEach(({nom,score})=>{const l=el(liste,'kd-a-victoire');icone(el(l,'kd-a-orbe'),'','epees');el(l,'kd-nom',nom);el(l,'kd-a-points',score.map(s=>s??'–').join(' – '))})
  if(!ctx.anime)return
  ;[...t.children].slice(0,4).forEach((e,i)=>jouer(e,[{opacity:0,transform:'translateX(-44px)'},{opacity:1,transform:'none'}],460,180+i*110))
  ;[...liste.children].forEach((e,i)=>jouer(e,[{opacity:0,transform:'translateX(-44px)'},{opacity:1,transform:'none'}],380,600+i*70))
 },
 vide(host,message,ctx){
  vue=null
  const r=racine(host,'kd-a');cercles(r,960,540,1000)
  const f=el(r,'kd-a-fenetre kd-a-avis');el(f,'kd-a-entete',ctx.titre)
  el(f,'kd-a-message',message)
  const pied=el(f,'kd-a-pied');for(let i=0;i<3;i++)el(pied,'kd-a-point kd-pouls',null,{animationDelay:`calc(var(--kd-t,0s) + ${i*.3}s)`})
  if(ctx.anime)jouer(f,deplie,650,100)
 },
}
})()
