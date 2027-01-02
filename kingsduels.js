// Lecture du bracket Challonge. L'API v1 rend tournoi, joueurs et matchs en une requête ; la v2.1 en demande trois
// et ne dit pas d'où viennent les joueurs d'un match. Quota gratuit : 500 requêtes par mois.
export function slug(lien){
 const s=lien.trim().replace(/[?#].*$/,'').replace(/\/+$/,'').split('/').pop()
 return /^\w+$/.test(s)?s:''
}
const ERREURS={401:'Clé Challonge refusée.',404:'Bracket introuvable sur Challonge.',429:'Quota Challonge du mois atteint.'}
// `definitive` : réessayer ne changerait rien et userait le quota.
export class ErreurChallonge extends Error{constructor(message,definitive){super(message);this.definitive=definitive}}

export async function lireChallonge(lien,cle){
 if(!cle)throw new ErreurChallonge('Secret CHALLONGE_KEY absent de Cloudflare.',true)
 const s=slug(lien)
 if(!s)throw new ErreurChallonge('Lien Challonge invalide.',true)
 let r
 // L'erreur d'origine n'est pas reprise : elle pourrait contenir l'adresse, donc la clé.
 try{r=await fetch('https://api.challonge.com/v1/tournaments/'+s+'.json?include_participants=1&include_matches=1&api_key='+encodeURIComponent(cle),{signal:AbortSignal.timeout(20000)})}
 catch{throw new ErreurChallonge('Challonge ne répond pas.',false)}
 if(!r.ok)throw new ErreurChallonge(ERREURS[r.status]??'Erreur Challonge '+r.status+'.',r.status in ERREURS)
 const corps=await r.json().catch(()=>null)
 if(!corps?.tournament)throw new ErreurChallonge('Réponse de Challonge illisible.',false)
 return bracket(corps.tournament)
}

// Un seul set (« 3-1 ») : le score du duel. Plusieurs (« 3-1,2-3 ») : les sets gagnés.
function score(csv){
 const sets=[...(csv||'').matchAll(/(-?\d+)-(-?\d+)/g)].map(x=>[+x[1],+x[2]])
 if(!sets.length)return [null,null]
 if(sets.length===1)return sets[0]
 return [sets.filter(([a,b])=>a>b).length,sets.filter(([a,b])=>b>a).length]
}

// Ne garde que l'affichable : la réponse de Challonge contient aussi des données privées des joueurs.
export function bracket(t){
 if(!/elimination/.test(t.tournament_type))throw new ErreurChallonge('Seuls les brackets à élimination sont gérés.',true)
 const joueurs=Object.fromEntries((t.participants??[]).map(({participant:p})=>[p.id,{nom:String(p.display_name||p.name||p.username||'?').slice(0,60),seed:p.seed}]))
 const source=(id,perdant)=>id?{id,perdant:!!perdant}:null
 const matchs=(t.matches??[]).map(x=>x.match).filter(m=>m.group_id==null).map(m=>{
  const [sa,sb]=score(m.scores_csv)
  return {id:m.id,code:m.identifier,tour:m.round,ordre:m.suggested_play_order??0,
   etat:m.state==='complete'?'fini':m.state==='open'?(m.underway_at?'encours':'pret'):'attente',
   a:m.player1_id,b:m.player2_id,sa,sb,g:m.winner_id?(m.winner_id===m.player1_id?'a':'b'):'',
   deA:source(m.player1_prereq_match_id,m.player1_is_prereq_match_loser),
   deB:source(m.player2_prereq_match_id,m.player2_is_prereq_match_loser)}
 })
 const fini=['awaiting_review','complete'].includes(t.state)
 const dernier=matchs.filter(m=>m.g&&m.tour>0).sort((x,y)=>y.tour-x.tour||y.ordre-x.ordre)[0]
 return {id:t.id,nom:String(t.name||'').slice(0,100),double:t.tournament_type==='double elimination',demarre:matchs.length>0&&t.state!=='pending',
  champion:fini&&dernier?dernier[dernier.g]:null,joueurs,matchs}
}
