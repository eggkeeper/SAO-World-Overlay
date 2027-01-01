// Piste B, « L'ascension » : le château flottant au crépuscule. Chaque tour est un étage, la finale se joue au sommet.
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
const TAU=Math.PI*2
function nuage(g,r,x,y,l,h,teinte,force,n=70){
 for(let i=0;i<n;i++){
  const t=(r()+r()+r())/3*2-1,px=x+t*l/2,ry=h*(.25+r()*.5)*(1-Math.abs(t)*.6),rx=ry*(2+r()*2.4),py=y-r()*h*(1-t*t)*.7
  g.save();g.translate(px,py);g.scale(rx,ry)
  const d=g.createRadialGradient(0,0,0,0,0,1);d.addColorStop(0,`rgba(${teinte},${force})`);d.addColorStop(.55,`rgba(${teinte},${force*.45})`);d.addColorStop(1,`rgba(${teinte},0)`)
  g.fillStyle=d;g.fillRect(-1,-1,2,2);g.restore()
 }
}
function ciel(g,sx,sy){
 const d=g.createLinearGradient(0,0,0,1080)
 for(const [o,c] of [[0,'#171b46'],[.22,'#3a3172'],[.45,'#7d4a86'],[.64,'#cf6f72'],[.8,'#f3a466'],[1,'#ffdca0']])d.addColorStop(o,c)
 g.fillStyle=d;g.fillRect(0,0,1920,1080)
 const s=g.createRadialGradient(sx,sy,0,sx,sy,820)
 for(const [o,c] of [[0,'rgba(255,246,214,1)'],[.06,'rgba(255,232,170,.95)'],[.1,'rgba(255,205,130,.62)'],[.35,'rgba(255,160,100,.3)'],[1,'rgba(255,140,90,0)']])s.addColorStop(o,c)
 g.fillStyle=s;g.fillRect(0,0,1920,1080)
 const r=alea(41),etoiles=()=>{for(let i=0;i<110;i++){g.fillStyle=`rgba(255,255,255,${.25+r()*.6})`;const t=r()<.12?2.6:1.4;g.fillRect(r()*1920,r()*r()*330,t,t)}}
 for(const [x,y,l,h,c,f] of [[200,520,900,60,'255,190,150',.16],[1700,430,900,70,'180,110,170',.2],[1780,640,1000,80,'255,170,130',.18],[120,720,900,80,'255,214,160',.2],[1500,250,620,34,'150,110,190',.2],[420,330,560,30,'230,140,160',.16]])nuage(g,r,x,y,l,h,c,f)
 g.save();g.filter='blur(7px)';g.drawImage(g.canvas,0,0);g.restore();etoiles()
}
/* Un étage : un cylindre de pierre et d'acier vu de face, arcades et fenêtres. e = {cx, y, bas, l, allume} */
function etage(g,e,r,echelle=1){
 const {cx,y,bas,l}=e,ry=l*.032,lb=l*1.012,h=bas-y
 const forme=()=>{g.beginPath();g.moveTo(cx-l,y);g.lineTo(cx-lb,bas);g.ellipse(cx,bas,lb,ry,0,Math.PI,0,true);g.lineTo(cx+l,y);g.ellipse(cx,y,l,ry,0,0,Math.PI);g.closePath()}
 g.save();forme();g.clip()
 let d=g.createLinearGradient(cx-l,0,cx+l,0)
 for(const [o,c] of [[0,'#ffc08a'],[.012,'#d98d84'],[.06,'#7d5f8c'],[.2,'#4b4a7c'],[.5,'#333765'],[.8,'#232850'],[.97,'#1c2146'],[1,'#575a92']])d.addColorStop(o,c)
 g.fillStyle=d;g.fillRect(cx-lb-2,y-2,lb*2+4,h+ry*2)
 d=g.createLinearGradient(0,y,0,bas+ry);d.addColorStop(0,'rgba(10,10,40,.42)');d.addColorStop(.25,'rgba(10,10,40,0)');d.addColorStop(1,'rgba(12,12,44,.42)')
 g.fillStyle=d;g.fillRect(cx-lb-2,y-2,lb*2+4,h+ry*2)
 // arcades : serrées vers les bords, comme sur un cylindre
 const pas=30*echelle,nb=Math.round(l*3/pas/2),rangee=52*echelle
 for(let v=y+20*echelle;v<bas-10*echelle;v+=rangee){
  for(let i=-nb;i<=nb;i++){
   const a=i/nb*1.5,x=cx+l*Math.sin(a),w=pas*Math.cos(a)*.56,c=v+ry*Math.cos(a),hh=rangee*.6
   if(w<1.2)continue
   g.fillStyle='rgba(13,15,48,.5)';g.beginPath();g.moveTo(x-w/2,c+hh);g.lineTo(x-w/2,c+w/2);g.ellipse(x,c+w/2,w/2,w/2,0,Math.PI,TAU);g.lineTo(x+w/2,c+hh);g.fill()
   g.fillStyle='rgba(255,214,190,.13)';g.fillRect(x+w/2,c+w/2,Math.max(1,w*.14),hh-w/2)
   if(r()<(e.allume?.42:.07)){const b=g.createLinearGradient(0,c,0,c+hh);b.addColorStop(0,'rgba(255,190,96,.25)');b.addColorStop(1,'rgba(255,226,150,.95)');g.fillStyle=b;g.fillRect(x-w*.24,c+hh*.34,w*.48,hh*.58)}
  }
  g.lineWidth=3*echelle;g.strokeStyle='rgba(206,190,226,.2)';g.beginPath();g.ellipse(cx,v+rangee*.78,l,ry,0,0,Math.PI);g.stroke()
  g.lineWidth=2*echelle;g.strokeStyle='rgba(8,8,34,.45)';g.beginPath();g.ellipse(cx,v+rangee*.78+3*echelle,l,ry,0,0,Math.PI);g.stroke()
 }
 g.lineWidth=20*echelle;g.strokeStyle='rgba(8,8,36,.4)';g.beginPath();g.ellipse(cx,y+10*echelle,l,ry,0,0,Math.PI);g.stroke()
 g.restore()
 // plateau
 d=g.createLinearGradient(cx-l,0,cx+l,0);d.addColorStop(0,'#e2a17e');d.addColorStop(.25,'#6d7a72');d.addColorStop(.7,'#3d4b62');d.addColorStop(1,'#333d63')
 g.fillStyle=d;g.beginPath();g.ellipse(cx,y,l,ry,0,0,TAU);g.fill()
 d=g.createLinearGradient(cx-l,0,cx+l,0);d.addColorStop(0,'#fff0cf');d.addColorStop(.1,'#e3b3a4');d.addColorStop(.4,'#9a93bf');d.addColorStop(1,'#6468a0')
 g.lineWidth=7*echelle;g.strokeStyle=d;g.beginPath();g.ellipse(cx,y+3*echelle,l,ry,0,0,Math.PI);g.stroke()
 g.lineWidth=1.6*echelle;g.strokeStyle='rgba(255,244,222,.75)';g.beginPath();g.ellipse(cx,y,l,ry,0,.12,Math.PI-.02);g.stroke()
}
function tour(g,x,y,l,h,toit,echelle=1,rouge){ // y : le pied
 let d=g.createLinearGradient(x-l/2,0,x+l/2,0);d.addColorStop(0,'#f0aa84');d.addColorStop(.18,'#7d6797');d.addColorStop(1,'#272b55')
 g.fillStyle=d;g.fillRect(x-l/2,y-h,l,h);g.fillRect(x-l*.62,y-h,l*1.24,Math.max(2,4*echelle))
 d=g.createLinearGradient(x-l/2,0,x+l/2,0)
 if(rouge){d.addColorStop(0,'#ff9f78');d.addColorStop(.3,'#a8324a');d.addColorStop(1,'#4a1638')}else{d.addColorStop(0,'#ffc497');d.addColorStop(.3,'#5b5f9a');d.addColorStop(1,'#23274f')}
 g.fillStyle=d;g.beginPath();g.moveTo(x-l*.68,y-h);g.quadraticCurveTo(x-l*.16,y-h-toit*.35,x,y-h-toit);g.quadraticCurveTo(x+l*.16,y-h-toit*.35,x+l*.68,y-h);g.fill()
 g.fillStyle='rgba(255,222,140,.95)';for(let v=y-h+9*echelle;v<y-10*echelle;v+=17*echelle)g.fillRect(x-1.5*echelle,v,3*echelle,6*echelle)
}
function bourg(g,r,e,l2,echelle){ // petites maisons et arbres, là où l'étage dépasse du suivant
 for(const s of [-1,1])for(let x=l2+14*echelle;x<e.l-16*echelle;x+=(10+r()*15)*echelle){
  const px=e.cx+s*x,y=e.y+2,t=r()
  if(t<.16)tour(g,px,y,9*echelle,(20+r()*16)*echelle,18*echelle,echelle*.7)
  else if(t<.6){const w=(13+r()*9)*echelle,h=(8+r()*8)*echelle;g.fillStyle=s<0?'#8d6a8c':'#2c315c';g.fillRect(px-w/2,y-h,w,h);g.fillStyle=s<0?'#e79a7c':'#4a4e86';g.beginPath();g.moveTo(px-w*.62,y-h);g.lineTo(px,y-h-w*.5);g.lineTo(px+w*.62,y-h);g.fill();g.fillStyle='#ffe09a';g.fillRect(px-1.5*echelle,y-h*.62,3*echelle,4*echelle)}
  else{g.fillStyle=s<0?'#6c6a6c':'#25355a';g.beginPath();g.ellipse(px,y-9*echelle,7*echelle,10*echelle,0,0,TAU);g.fill();g.fillStyle='rgba(255,205,150,.3)';g.beginPath();g.ellipse(px-2*echelle,y-12*echelle,4*echelle,6*echelle,0,0,TAU);g.fill()}
 }
}
function palais(g,cx,y,l,h){
 const k=h/150
 for(const [dx,w,hh,t,rg] of [[-.78,16,42,34],[.78,16,42,34],[-.52,22,62,44],[.52,22,62,44],[-.27,26,74,52,1],[.27,26,74,52,1],[0,44,86,76,1]])tour(g,cx+dx*l,y+2,w*k,hh*k,t*k*.95,k,rg)
}
function roche(g,r,cx,y,l,h){ // la base suspendue
 const ry=l*.032
 g.save();g.fillStyle='#2b2850';g.beginPath();g.ellipse(cx,y-2,l*.985,ry+h*.34,0,0,Math.PI);g.fill()
 for(let passe=0;passe<3;passe++)for(let i=0;i<34;i++){
  const t=(i+r())/34*2-1,x=cx+t*l*.985,w=l*(.05+r()*.07)*(1.05-t*t),hh=h*(1-Math.pow(Math.abs(t),1.5))*(.5+r()*.5)*(1-passe*.24)+14,y0=y+ry*Math.sqrt(1-Math.min(1,t*t))-4,b=x+(cx-x)*.16+(r()-.5)*w
  const o=passe*.5
  g.fillStyle=['#2b2850','#39335f','#4b3f6c'][passe];g.beginPath();g.moveTo(x-w,y0);g.lineTo(b,y0+hh);g.lineTo(x+w,y0);g.fill()
  g.fillStyle=`rgba(255,${160+o*20},120,${.12+Math.max(0,-t)*.3})`;g.beginPath();g.moveTo(x-w,y0);g.lineTo(b,y0+hh);g.lineTo(x-w*.35,y0);g.fill()
 }
 g.restore()
}
function ilot(g,r,cx,y,l){
 roche(g,r,cx,y,l,92)
 etage(g,{cx,y:y-12,bas:y+4,l},r,.6)
 tour(g,cx-l+22,y-10,13,30,26,.8);for(const x of [-.55,.6,.78]){g.fillStyle='#33406a';g.beginPath();g.ellipse(cx+l*x,y-22,9,13,0,0,TAU);g.fill()}
}
const toiles=new Map() // le décor est peint une fois, puis reposé tel quel
function toile(cle,peindre,flou){
 if(!toiles.has(cle)){
  if(toiles.size>11)toiles.delete(toiles.keys().next().value)
  const c=document.createElement('canvas');c.width=1920;c.height=1080;c.className='kd-b-toile';const g=c.getContext('2d')
  if(flou){const t=c.cloneNode();peindre(t.getContext('2d'));g.filter='blur(7px)';g.drawImage(t,0,0)}else peindre(g)
  toiles.set(cle,c)
 }
 return toiles.get(cle)
}
const brume=()=>toile('brume',g=>{const r=alea(9);nuage(g,r,500,1085,1500,92,'255,222,196',.2,110);nuage(g,r,1500,1090,1400,86,'236,176,186',.2,100)},true)
const voiles=()=>toile('voiles',g=>{const r=alea(77);nuage(g,r,300,610,760,46,'255,214,190',.16);nuage(g,r,1650,770,800,56,'240,180,190',.16);nuage(g,r,1500,330,520,26,'210,170,220',.14)},true)

function geometrie(p){
 const n=p.colonnes.length,pas=Math.min(1752/p.rangs,470),l=Math.round(Math.min(pas-13,370)),rang=Math.round(Math.min(38+(l-206)*.12,56))
 const marche=[0,0,318,256,212][n]||212,sol=n===1?700:n===2?806:n===3?860:882
 return {n,pas,l,rang,h:rang*2+3,x:y=>Math.round(960+(y-(p.rangs-1)/2)*pas),y:i=>sol-i*marche,marche,deck:i=>sol-i*marche-Math.round(marche*.47)}
}
function etages(p,g){
 const t=p.colonnes.map((c,i)=>{const gros=c.matchs.filter(m=>!m.petite);return {cx:960,y:g.deck(i),l:Math.max(300,...gros.map(m=>Math.abs(g.x(m.y)-960)+g.l/2+34)),allume:finie(c)}})
 for(let i=t.length-2;i>=0;i--)t[i].l=Math.max(t[i].l,t[i+1].l+(p.rangs>4?0:30))
 t.forEach((e,i)=>e.bas=i?t[i-1].y:g.y(0)+g.h/2+48)
 return t
}
function decor(p,g){
 const t=etages(p,g),petites=p.colonnes.flatMap((c,i)=>c.matchs.filter(m=>m.petite).map(m=>[g.x(m.y),g.y(i)+g.h/2+34]))
 return toile(JSON.stringify([t,petites]),c=>{
  const r=alea(1234);ciel(c,250,560)
  roche(c,r,960,t[0].bas,t[0].l,150)
  const tout=[...t];let haut=t.at(-1)
  while(haut.y>330){const e={cx:960,y:haut.y-84,bas:haut.y,l:haut.l*.68,allume:false};tout.push(e);haut=e}
  tout.forEach((e,i)=>{etage(c,e,r);bourg(c,r,e,tout[i+1]?.l??haut.l*.95,1)})
  palais(c,960,haut.y,Math.min(haut.l*.8,270),Math.min(Math.max(haut.y-12,90),190))
  for(const [x,y] of petites)ilot(c,r,x,y,g.l/2+22)
 })
}
function carte(parent,m,b,g,i){
 const c=el(parent,'kd-b-plaque kd-b-'+m.etat,null,{left:g.x(m.y)-g.l/2,top:g.y(i)-g.h/2,width:g.l,height:g.h,fontSize:Math.round(g.rang*.66),'--r':g.rang+'px'}),rangs={}
 const mur=el(c,'kd-b-mur')
 for(const k of ['a','b']){
  const id=m[k],sort=!id?'vide':!m.g?'':m.g===k?'gagne':'perd'
  const r=rangs[k]=el(mur,'kd-b-rang'+(sort?' kd-b-'+sort:''))
  el(r,'kd-nom',nomDe(b,id),{fontSize:corps(nomDe(b,id),g.l-(m.g?(m.g===k?74:54):20),Math.round(g.rang*.66))})
  if(m.g)el(r,'kd-b-score',m['s'+k]??'–')
 }
 if(m.etat==='encours'||m.etat==='pret'){const s=el(c,'kd-b-etat');icone(s,'',m.etat==='encours'?'epees':'anneau');el(s,'',m.etat==='encours'?'EN DUEL':'PRÊT')}
 if(m.etat==='encours'){const k=el(c,'kd-b-cristal');svg(k,'','0 0 24 40','<path d="M12 0L24 14 12 40z" fill="#c76a06"/><path d="M12 0L0 14 12 40z" fill="#ffb02e"/><path d="M12 0L24 14H12z" fill="#ffd27a"/><path d="M12 0L0 14H12z" fill="#fff3cf"/>')}
 if(m.petite)el(c,'kd-b-petite','Petite finale')
 return {e:c,rangs,m,i}
}
function entete(r,ctx,titre){
 const t=el(r,'kd-b-tete');el(t,'kd-b-tournoi',ctx.titre);el(t,'kd-b-page',titre);reperes(t,ctx)
 return t
}
function dessiner(host,p,ctx){
 vue={p,index:ctx.index,total:ctx.total}
 const b=ctx.bracket,g=geometrie(p),r=racine(host,'kd-b'),cartes=new Map(),liens=new Map()
 r.append(decor(p,g))
 const v=el(r,'kd-b-voiles');v.append(voiles())
 const couche=el(r,'kd-b-couche'),tete=entete(r,ctx,p.titre)
 const t=etages(p,g)
 p.colonnes.forEach((c,i)=>{
  const n=el(r,'kd-b-etage'+(joue(c)?' kd-b-ici':finie(c)?' kd-b-conquis':''),null,{top:g.deck(i)+t[i].l*.032-17})
  if(finie(c))icone(n,'','coche');else if(joue(c))icone(n,'','epees')
  el(n,'',c.titre)
  c.matchs.forEach(m=>cartes.set(m.id,carte(r,m,b,g,i)))
  if(ctx.anime){
   jouer(n,[{opacity:0,transform:'translateX(-50%) scaleX(.2)'},{opacity:1,transform:'translateX(-50%)'}],360,120+i*190)
   c.matchs.forEach(m=>jouer(cartes.get(m.id).e,[{opacity:0,transform:'translateY(46px)'},{opacity:1,transform:'none'}],460,100+i*190+Math.abs(g.x(m.y)-960)*.12))
  }
 })
 const f=el(r,'kd-b-brume');f.append(brume())
 for(const l of p.liens){
  const de=cartes.get(l.de),vers=cartes.get(l.vers);if(!de||!vers)continue
  const x=g.x(de.m.y),X=g.x(vers.m.y),y=g.y(de.i)-g.h/2,Y=g.y(vers.i)+g.h/2,milieu=g.deck(de.i)-8,droit=Math.abs(x-X)<2
  const but=droit?X:X+(x<X?-1:1)*18,points=droit?[[x,y],[X,Y]]:[[x,y],[x,milieu],[but,milieu],[but,Y]]
  trait(couche,points,'kd-b-trait',6)
  liens.set(l.de,{points,plein:de.m.g?trait(couche,points,'kd-b-trait kd-b-plein',6):null})
 }
 couche.append(...couche.querySelectorAll('.kd-b-plein'))
 if(ctx.anime){arrive(couche,650,450);jouer(tete,[{opacity:0,transform:'translateX(-40px)'},{opacity:1,transform:'none'}],500)}
 return {r,g,cartes,liens}
}
function resultat(host,m,ctx){
 if(!vue)return
 const avant=vue.p,{r,g,cartes,liens}=dessiner(host,pageApres(avant,m),{...ctx,...vue,anime:false})
 if(immobile())return
 const b=ctx.bracket,ici=cartes.get(m.id),perd=m.g==='a'?'b':'a'
 const ancien=id=>{const c=cartes.get(id);return carte(r,avant.colonnes[c.i].matchs.find(x=>x.id===id),b,g,c.i)}
 const vieux=ancien(m.id),x=g.x(ici.m.y),y=g.y(ici.i),K=g.l<260?1.75:1.3
 const ancre=x<320?0:x>1600?1:.5
 passe(el(r,'kd-voile kd-b-voile'),[{opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.8},{opacity:0}],1950,0,{easing:'linear'})
 for(const c of [ici,vieux]){
  c.e.style.zIndex=12;c.e.style.transformOrigin=ancre*100+'% 50%'
  jouer(c.e,[{transform:'none'},{transform:`scale(${K})`,offset:.14},{transform:`scale(${K})`,offset:.82},{transform:'none'}],2000,0,{easing:'ease-in-out'})
 }
 // Deux estocades croisées, puis le vaincu vole en éclats.
 const gauche=x-g.l/2-(K-1)*g.l*ancre,cy=y+(perd==='a'?-1:1)*g.rang/2*K,cx=gauche+g.l*K/2
 for(const [a,d] of [[-24,330],[22,560]])passe(el(r,'kd-b-estoc',null,{left:cx-340,top:cy-9}),[{opacity:0,transform:`rotate(${a}deg) scaleX(.05)`},{opacity:1,transform:`rotate(${a}deg)`,offset:.35},{opacity:0,transform:`rotate(${a}deg) scaleY(.1)`}],380,d)
 jouer(vieux.rangs[perd],[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'none'}],460,420,{easing:'linear'})
 part(vieux.e,980,90);arrive(ici.e,980,60)
 eclats(r,{x:gauche,y:cy-g.rang*K/2,l:g.l*K,h:g.rang*K},960,40,['#ffe9c4','#9fdcff','#ffbf6b'])
 const or=el(ici.rangs[m.g],'kd-b-eclair');passe(or,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],700,980)
 for(const k of ['a','b'])jouer(ici.rangs[k].querySelector('.kd-b-score'),[{opacity:0,transform:'scale(2.6)'},{opacity:1,transform:'none'}],320,1060)
 const l=liens.get(m.id)
 if(l){couler(l.plein,1800,560);voyager(el(r,'kd-b-lueur'),l.points,1800,560)}
 for(const c of cartes.values()){
  const k=c.m.deA?.id===m.id?'a':c.m.deB?.id===m.id?'b':'';if(!k)continue
  const v=ancien(c.m.id);part(v.e,2330,160);arrive(c.e,2330,160)
  passe(el(c.rangs[k],'kd-b-eclair'),[{opacity:0},{opacity:1,offset:.25},{opacity:0}],600,2310)
 }
}
/* Le château en entier, pour le sacre et l'attente. */
const chateau=(cx,allume)=>toile('entier'+cx+allume,g=>{
 const r=alea(77);ciel(g,cx-330,600)
 roche(g,r,cx,742,478,250)
 const t=[];for(let i=0,y=742;i<9;i++){const h=66-i*2.4;t.push({cx,y:y-h,bas:y,l:478-i*i*2.2-i*25,allume});y-=h}
 t.forEach((e,i)=>{etage(g,e,r,.62);bourg(g,r,e,t[i+1]?.l??90,.62)})
 palais(g,cx,t.at(-1).y,108,96)
 const q=alea(5);nuage(g,q,cx-380,700,700,50,'255,220,190',.2);nuage(g,q,cx+300,560,620,40,'236,170,190',.2);nuage(g,q,cx+120,930,1100,80,'255,214,180',.16,90)
})
function grand(host,cx,allume,ctx){
 vue=null
 const r=racine(host,'kd-b');r.append(chateau(cx,allume));const v=el(r,'kd-b-voiles');v.append(voiles());const f=el(r,'kd-b-brume');f.append(brume())
 if(ctx.anime)jouer(r.firstChild,[{transform:'scale(1.07)'},{transform:'none'}],1200)
 return r
}
window.KDDessin={
 page:dessiner,resultat,
 champion(host,j,ctx){
  const r=grand(host,1400,true,ctx);el(r,'kd-b-ombre')
  const t=el(r,'kd-b-sacre')
  el(t,'kd-b-tournoi',ctx.titre);el(t,'kd-b-sommet','Le sommet est conquis')
  el(t,'kd-nom kd-b-champion',j.nom,{fontSize:corps(j.nom,880,168,50)})
  const ligne=el(t,'kd-b-titre');icone(ligne,'','couronne');el(ligne,'','Champion du tournoi')
  const liste=el(t,'kd-b-parcours')
  parcours(ctx.bracket).reverse().forEach(({nom,score})=>{const l=el(liste,'kd-b-victoire');el(l,'kd-b-points',score.map(s=>s??'–').join(' – '));el(l,'kd-nom',nom)})
  if(ctx.anime)[...t.children].forEach((e,i)=>jouer(e,[{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],480,200+i*120))
 },
 vide(host,message,ctx){
  const r=grand(host,1400,false,ctx);el(r,'kd-b-ombre')
  const t=el(r,'kd-b-sacre kd-b-avant');el(t,'kd-b-tournoi',ctx.titre);el(t,'kd-b-message',message)
  const a=el(t,'kd-b-patience');for(let i=0;i<3;i++)el(a,'kd-pouls',null,{animationDelay:`calc(var(--kd-t,0s) + ${i*.3}s)`})
  if(ctx.anime)[...t.children].forEach((e,i)=>jouer(e,[{opacity:0,transform:'translateY(34px)'},{opacity:1,transform:'none'}],480,200+i*120))
 },
}
})()
