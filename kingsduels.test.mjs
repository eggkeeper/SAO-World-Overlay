import assert from 'node:assert/strict'
import {bracket,slug,lireChallonge} from './kingsduels.js'
import './public/kingsduels.js'
const {pages,scene}=globalThis.KD

// Un bracket comme le rend Challonge : pas de match pour les exemptés du premier tour.
export function faux(n,{double=false,petite=false}={}){
 let id=0;const matches=[],participants=Array.from({length:n},(_,i)=>({participant:{id:1000+i,display_name:'Joueur '+(i+1),seed:i+1,email_hash:'secret'}}))
 const match=(round,x,y)=>{const m={id:++id,round,state:x.j&&y.j?'open':'pending',identifier:String(id),suggested_play_order:id,group_id:null,winner_id:null,scores_csv:'',
  player1_id:x.j??null,player2_id:y.j??null,player1_prereq_match_id:x.m??null,player2_prereq_match_id:y.m??null,player1_is_prereq_match_loser:!!x.p,player2_is_prereq_match_loser:!!y.p};matches.push({match:m});return {m:m.id}}
 const perdant=x=>x.m?{m:x.m,p:true}:null
 let taille=1;while(taille<n)taille*=2
 let ordre=[1];while(ordre.length<taille)ordre=ordre.flatMap(s=>[s,ordre.length*2+1-s])
 let places=ordre.map(s=>s<=n?{j:999+s}:null),perdants=[],tour=0
 while(places.length>1){tour++;const suite=[],chute=[]
  for(let i=0;i<places.length;i+=2){const [x,y]=places.slice(i,i+2);if(x&&y){const r=match(tour,x,y);suite.push(r);chute.push(perdant(r))}else{suite.push(x??y);chute.push(null)}}
  places=suite;perdants.push(chute)}
 if(petite){const d=matches.filter(x=>x.match.round===tour-1).map(x=>({m:x.match.id,p:true}));match(0,...d)}
 if(double){let t=0,p=perdants[0];const duel=(x,y)=>x&&y?match(-t,x,y):x??y
  for(let k=1;k<perdants.length;k++){t++;p=Array.from({length:p.length/2},(_,i)=>duel(p[2*i],p[2*i+1]));t++;p=p.map((x,i)=>duel(perdants[k][i],x))}
  const g=match(tour+1,places[0],p[0]);match(tour+1,g,{...g,p:true})}
 return {id:7,name:'Test',tournament_type:double?'double elimination':'single elimination',state:'underway',participants,matches}
}

assert.equal(slug('https://challonge.com/fr/kd2/?x=1'),'kd2')
assert.equal(slug('https://challonge.com/a b'),'')
await assert.rejects(lireChallonge('kd2',''),/CHALLONGE_KEY/)
assert.throws(()=>bracket({tournament_type:'swiss'}),/élimination/)
assert(!JSON.stringify(bracket(faux(8))).includes('secret'))

for(const double of [false,true])for(const petite of [false,!double])for(let n=double?4:2;n<=130;n+=n<40?1:15){
 const b=bracket(faux(n,{double,petite:petite&&n>=4})),p=pages(b),nom=`${n} joueurs, double=${double}`
 const vus=new Set(p.flatMap(x=>x.colonnes.flatMap(c=>c.matchs.map(m=>m.id))))
 const caches=b.matchs.filter(m=>!vus.has(m.id))
 assert(caches.length===(double?1:0),nom+' : matchs absents '+caches.map(m=>m.id)) // la manche décisive, pas encore jouable
 assert.equal(new Set(p.map(x=>x.id)).size,p.length,nom)
 for(const x of p){
  assert(x.rangs<=8&&x.colonnes.length<=4,nom+' '+x.id+' trop grand : '+x.rangs)
  for(const c of x.colonnes)for(let i=0;i<c.matchs.length;i++){assert(c.matchs[i].y<=x.rangs-1,nom+' déborde');if(i)assert(c.matchs[i].y-c.matchs[i-1].y>=1,nom+' '+x.id+' : matchs superposés')}
 }
}

// Résultat puis champion
const avant=faux(4),apres=structuredClone(avant)
Object.assign(apres.matches[0].match,{state:'complete',winner_id:apres.matches[0].match.player1_id,scores_csv:'3-1'})
assert.deepEqual(bracket(apres).matchs[0].g+bracket(apres).matchs[0].sa+bracket(apres).matchs[0].sb,'a31')
apres.matches[1].match.scores_csv='3-1,2-3,3-0'
assert.deepEqual([bracket(apres).matchs[1].sa,bracket(apres).matchs[1].sb],[2,1])
const vrai=globalThis.setTimeout
const trace=[],d=Object.fromEntries(['page','resultat','champion','vide'].map(k=>[k,()=>trace.push(k)]))
const s=scene({replaceChildren(){}},d,x=>trace.push('son:'+x)),o={actif:true,anime:true,page:'auto'}
globalThis.setTimeout=(f,ms)=>{if(ms<=5000)vrai(f,0);return 0}
s.maj(bracket(avant),o);s.maj(bracket(apres),o)
await new Promise(r=>vrai(r,50))
assert.deepEqual(trace,['son:ouverture','page','son:resultat','resultat','page'])
s.maj({...bracket(apres),champion:1000},o)
await new Promise(r=>vrai(r,50))
assert.deepEqual(trace.slice(5),['son:champion','champion'])
globalThis.setTimeout=vrai
console.log('kingsduels OK')
