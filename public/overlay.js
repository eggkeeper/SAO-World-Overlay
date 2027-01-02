const saoId=new URLSearchParams(location.search).get('profile')||'main';const saoUrl=path=>saoId==='main'?path:path+(path.includes('?')?'&':'?')+'profile='+encodeURIComponent(saoId);
const $=s=>document.querySelector(s), fixedMode=new URLSearchParams(location.search).get('scene');let mode='starting',state={},last='';function resize(){let z=Math.min(innerWidth/1920,innerHeight/1080);Object.assign($('#stage').style,{transform:`scale(${z})`,left:(innerWidth-1920*z)/2+'px',top:(innerHeight-1080*z)/2+'px'})}addEventListener('resize',resize);resize();function text(s,v){document.querySelectorAll(s).forEach(e=>e.textContent=v??'')}
let scheduleIndex=0,scheduleKey=null,scheduleStarted=0;
function rotateSchedule(){const rows=[...document.querySelectorAll("#scheduleList .sao-item")];if(!rows.length||mode!=="starting")return;const next=Math.floor((performance.now()-scheduleStarted)/4000)%rows.length;if(next===scheduleIndex)return;scheduleIndex=next;rows.forEach((row,i)=>row.classList.toggle("active",i===next));}
let reminderMode='',reminderKey=null,reminderNext=0,reminderUntil=0,reminderSeen=null,reminderInterval=0,reminderCloseTimer=0;
function reminderTick(){const box=$('#gameReminder'),now=Date.now(),interval=Math.max(30,Number(state.reminderInterval)||300)*1000,duration=Math.max(5,Math.min(60,Number(state.reminderDuration)||15))*1000;const trigger=Number(state.reminderTrigger)||0;if(reminderSeen===null)reminderSeen=trigger;const manual=trigger!==reminderSeen;reminderSeen=trigger;if(mode!=='game'){reminderMode=mode;reminderUntil=0;clearTimeout(reminderCloseTimer);box.classList.remove('visible','closing');return}if(reminderMode!=='game'||reminderInterval!==interval){reminderNext=now+interval;reminderUntil=0;reminderMode='game';reminderInterval=interval}if(reminderKey!==scheduleKey){reminderKey=scheduleKey;$('#gameSchedule').replaceChildren(...Array.from($('#scheduleList').children,e=>{const c=e.cloneNode(true);c.classList.remove('active');return c}))}if(!state.reminderEnabled)reminderNext=now+interval;if(manual||(state.reminderEnabled&&now>=reminderNext)){reminderUntil=now+duration;reminderNext=now+interval}const show=now<reminderUntil&&!!(state.program||'').trim();if(show&&!box.classList.contains('visible')){clearTimeout(reminderCloseTimer);box.classList.remove('closing');box.classList.add('visible')}else if(!show&&box.classList.contains('visible')){$('#reminderCountdown').textContent='00:00';box.classList.remove('visible');if(state.motion){void box.offsetWidth;box.classList.add('closing');clearTimeout(reminderCloseTimer);reminderCloseTimer=setTimeout(()=>box.classList.remove('closing'),520)}}if(show){const seconds=Math.max(0,Math.ceil((reminderUntil-now)/1000));const label=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');const countdown=$('#reminderCountdown');if(countdown.textContent!==label)countdown.textContent=label;const rows=[...$('#gameSchedule').children];const index=Math.floor((now-(reminderUntil-duration))/4000)%Math.max(1,rows.length);rows.forEach((e,i)=>e.classList.toggle('active',i===index));}}
function render(){mode=fixedMode||state.scene||'starting';document.body.className=(mode==='game'?'':mode==='brb'?'full theme-red':'full theme-blue')+(state.motion?'':' no-motion')+(state.hex?'':' no-hex')+(mode==='kingsduels'&&state.kdBracketVisible===false?' kd-bracket-hidden':'');updateParticles();document.querySelectorAll('.scene').forEach(e=>e.classList.toggle('active',e.dataset.scene===mode));$('#ticker').classList.toggle('show',(mode==='game'||mode==='kingsduels')&&state.tickerVisible!==false);$('#ticker').style.display=mode==='game'||mode==='kingsduels'?'flex':'none';for(const [k,v] of Object.entries({ 'event.name':state.name,'event.subtitle':state.pseudo,'event.floor':state.kicker,'screens.startingTitle':state.title,'screens.startingText':state.subtitle,'timer.label':state.timerLabel,'screens.brbTitle':state.pauseTitle,'screens.brbText':state.pauseText,'screens.endTitle':state.endTitle,'screens.endText':state.endText,'screens.socials':state.socials}))text(`[data-t="${k}"]`,v);let list=$('#scheduleList');const program=state.program||'';if(scheduleKey!==program){scheduleKey=program;scheduleIndex=0;scheduleStarted=performance.now();list.replaceChildren();(state.program||'').split('\n').filter(Boolean).slice(0,12).forEach((v,i)=>{let e=document.createElement('div');e.className='sao-item'+(i===0?' active':'');const [main,...details]=v.split('\t');const m=main.match(/^\s*(\d{1,2}(?::\d{2}|h(?:\d{2})?))\s*(?:[:─—–-]\s*)?(.*)$/i);if(m){e.classList.add('timed-item');const time=document.createElement('span'),diamond=document.createElement('span'),activity=document.createElement('span');time.className='schedule-time';time.textContent=m[1];diamond.className='schedule-diamond';diamond.textContent='◇';activity.className='schedule-activity';activity.textContent=m[2];e.append(time,diamond,activity)}else {const activity=document.createElement('span');activity.className='schedule-activity';activity.textContent=main;e.append(activity)}if(details.join(' ').trim()){const d=document.createElement('span');d.className='schedule-detail';d.textContent=details.join(' ');e.querySelector('.schedule-activity').append(d)};list.append(e)});}$('.timer-win').style.display=state.showTimer?'':'none';$('#brbTimer').style.visibility=state.showTimer?'visible':'hidden';const tickerInfo=$('#tickerInfo');if(tickerInfo){tickerInfo.textContent=state.tickerInfo||'INFO';const color=state.tickerInfoColor||'';tickerInfo.parentElement.style.background=/^#[0-9a-f]{6}$/i.test(color)?color:'#eeb64b'}const tickerText=String(state.ticker||'PERFECTION').trim()||'PERFECTION',tickerTextSize=Math.max(22,Math.min(56,Number(state.tickerTextSize)||32)),repeatCount=Math.max(3,Math.min(12,Math.ceil(1950/(tickerText.length*tickerTextSize*.56+80))));let track=$('#tickerTrack');track.replaceChildren();for(let i=0;i<2;i++){let e=document.createElement('span');e.className='tk-run';e.textContent=((tickerText)+' ◆ ').repeat(repeatCount);track.append(e)}track.style.setProperty('--dur',`${state.speed||45}s` );track.style.setProperty('--ticker-font-size',`${tickerTextSize}px`);tick();reminderTick();renderQuiz();renderImage();renderDuels();renderKdPromotions()}
let kdPresentationTimers={bounties:0,rewards:0};
function setKdPresentation(box,key,visible){const already=box.classList.contains('visible'),closing=box.classList.contains('closing');if(visible){if(already&&!closing)return;clearTimeout(kdPresentationTimers[key]);box.style.display='block';box.classList.remove('closing','opening');box.setAttribute('aria-hidden','false');box.classList.add('visible');if(state.motion){void box.offsetWidth;box.classList.add('opening');kdPresentationTimers[key]=setTimeout(()=>box.classList.remove('opening'),500)}return}if(!already)return;box.classList.remove('visible','opening');box.setAttribute('aria-hidden','true');if(state.motion){void box.offsetWidth;box.classList.add('closing');clearTimeout(kdPresentationTimers[key]);kdPresentationTimers[key]=setTimeout(()=>{box.classList.remove('closing');box.style.display='none'},500)}else{box.classList.remove('closing');box.style.display='none'}}
function renderKdPromotions(){
 const showBounties=mode==='game'&&state.kdBountiesVisible===true,showRewards=mode==='game'&&state.kdRewardsVisible===true,bountyBox=$('#kdBountiesOverlay'),rewardBox=$('#kdRewardsOverlay');
 setKdPresentation(bountyBox,'bounties',showBounties);setKdPresentation(rewardBox,'rewards',showRewards);
 if(showBounties){const names=[state.duelBounty1,state.duelBounty2,state.duelBounty3,state.duelBounty4],list=$('#kdBountiesList');list.replaceChildren(...names.map((name,index)=>{const row=document.createElement('div'),diamond=document.createElement('i'),player=document.createElement('strong'),value=document.createElement('span');row.className='kd-bounty-row';diamond.className='kd-bounty-diamond';player.textContent=String(name||'').trim()||'Joueur '+(index+1);value.textContent='25,000 COLS';row.append(diamond,player,value);return row}))}
 if(showRewards){const items=[['TOP 3',state.duelRewardTop3],['TOP 2',state.duelRewardTop2],['TOP 1',state.duelRewardTop1]],list=$('#kdRewardsList');list.replaceChildren(...items.map(([place,reward])=>{const card=document.createElement('article'),title=document.createElement('h3'),text=document.createElement('p'),diamond=document.createElement('i');card.className='kd-reward-card '+place.toLowerCase().replace(' ','-');diamond.className='kd-reward-diamond';title.textContent=place;text.textContent=String(reward||'').trim()||'À annoncer';card.append(diamond,title,text);return card}))}
}
function tick(){let t=state.running?Math.max(0,Math.ceil((state.end-Date.now())/1000)):state.remaining||0;let v=(t>=3600? [Math.floor(t/3600),Math.floor(t/60)%60,t%60]:[Math.floor(t/60),t%60]).map(n=>String(n).padStart(2,'0')).join(':');document.querySelectorAll('[data-timer]').forEach(e=>{if(e.dataset.v!==v){e.dataset.v=v;e.replaceChildren(...Array.from(v,c=>{let n=document.createElement(c===':'?'i':'span');n.textContent=c;return n}))}});$('.timer-win').classList.toggle('timer-done',t===0&&!!state.running);document.querySelectorAll('[data-timer-bar]').forEach(e=>e.style.width=Math.max(0,Math.min(100,(1-t/Math.max(1,state.total||1))*100))+'%')}
let initialized=false, pending=null, transitioning=false, socket, retry, fallback, delay=500;
const veil=document.createElement('div');veil.id='sceneVeil';document.body.append(veil);
function apply(s){state=s;render();syncVideo();initialized=true}
function receive(s){if(!s||typeof s!=='object')return;if(JSON.stringify(s)===JSON.stringify(pending))return;pending=s;if(transitioning)return;const next=fixedMode||s.scene||'starting';if(!initialized||next===mode||!s.motion){apply(s);return}transitioning=true;document.body.classList.add('scene-changing');veil.style.opacity='1';setTimeout(()=>{apply(pending);document.body.classList.add('scene-changing');veil.style.opacity='0';setTimeout(()=>{transitioning=false;document.body.classList.remove('scene-changing');if(pending!==state){const queued=pending;pending=null;receive(queued)}},220)},180)}
async function snapshot(){try{const r=await fetch(saoUrl('/api/state'),{cache:'no-store'});if(r.ok&&(!socket||socket.readyState!==1))receive(await r.json())}catch{}}
function connect(){clearTimeout(retry);if(socket&&(socket.readyState===0||socket.readyState===1))return;socket=new WebSocket(location.origin.replace(/^http/,'ws')+saoUrl('/api/live'+(fixedMode?'?scene='+encodeURIComponent(fixedMode):'')));socket.onopen=()=>{delay=500;clearInterval(fallback)};socket.onmessage=e=>{try{receive(JSON.parse(e.data))}catch{}};socket.onclose=()=>{clearInterval(fallback);fallback=setInterval(snapshot,2000);snapshot();retry=setTimeout(connect,delay);delay=Math.min(delay*2,10000)};socket.onerror=()=>socket.close()}
addEventListener('online',connect);document.addEventListener('visibilitychange',()=>{if(!document.hidden){connect();snapshot()}});
const particles = (() => {
    const cv = $('#particles'), ctx = cv.getContext('2d');
    cv.width=960; cv.height=540; ctx.scale(.5,.5);
    const sprites=new Map();
    function sprite(p){const size=Math.round(p.s), key=[size,p.c,p.tri].join('|'); if(sprites.has(key))return sprites.get(key); const c=document.createElement('canvas'); c.width=c.height=64; const g=c.getContext('2d'); g.translate(32,32); g.fillStyle=g.shadowColor=p.c; g.shadowBlur=10; g.beginPath(); g.moveTo(0,-size); if(p.tri){g.lineTo(size*.87,size*.5);g.lineTo(-size*.87,size*.5)}else{g.lineTo(size*.6,0);g.lineTo(0,size);g.lineTo(-size*.6,0)}g.closePath();g.fill();sprites.set(key,c);return c;}
    let lastFrame=0;
    const PAL = {
      'theme-blue': ['#e2f4ff', '#a6d8ff', '#ffffff', '#7cc4ff'],
      'theme-red': ['#ffb3b3', '#ff5c5c', '#ffd9d9'],
      'theme-gold': ['#fff3c9', '#ffd56b', '#ffb020', '#ffffff']
    };
    let list = [], running = false, raf = 0, palette = PAL['theme-blue'], count = 80;
    const spawn = (anywhere) => ({
      x: Math.random() * 1920, y: anywhere ? Math.random() * 1080 : 1100 + Math.random() * 60,
      s: 3 + Math.random() * 9, vy: -(0.25 + Math.random() * 0.9), vx: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.04, t: 0, life: 500 + Math.random() * 600,
      c: palette[(Math.random() * palette.length) | 0], tri: Math.random() < 0.55
    });
    function frame(now) {
      if (!running) return;
      raf=requestAnimationFrame(frame);
      if(transitioning || now-lastFrame<32){lastFrame=transitioning?now:lastFrame;return;}
      const dt=lastFrame?Math.min(3,(now-lastFrame)/16.667):1;lastFrame=now;
      ctx.clearRect(0, 0, 1920, 1080);
      ctx.globalCompositeOperation = 'lighter';
      while (list.length < count) list.push(spawn(false));
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.t+=dt; p.x += p.vx*dt; p.y += p.vy*dt; p.r += p.vr*dt;
        if (p.t > p.life || p.y < -40) { list.splice(i, 1); continue; }
        const a = Math.min(1, p.t / 60, (p.life - p.t) / 80) * 0.75;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.r);
        ctx.globalAlpha=a; ctx.drawImage(sprite(p),-32,-32);
        ctx.restore();
      }
    }
    return {
      start(theme) {
        palette = PAL[theme] || PAL['theme-blue'];
        count = theme === 'theme-gold' ? 130 : 80;
        list = Array.from({ length: count }, () => spawn(true));
        if (!running) { running = true; lastFrame=0; raf = requestAnimationFrame(frame); }
      },
      stop() { running = false; cancelAnimationFrame(raf); ctx.clearRect(0, 0, 1920, 1080); }
    };
  })();

  (function buildHexWave() {
    const host = $('#hexwave');
    const W = 120, H = 138, rowH = H * 0.75;
    const frag = document.createDocumentFragment();
    for (let r = -1; r * rowH < 1080 + H; r++) {
      for (let c = -1; c * W < 1920 + W; c++) {
        const el = document.createElement('div');
        el.className = 'hw';
        el.style.left = c * W + (r % 2 ? W / 2 : 0) + 'px';
        el.style.top = r * rowH + 'px';
        el.style.setProperty('--d', (c * 0.11 + r * 0.06).toFixed(2) + 's');
        frag.appendChild(el);
      }
    }
    host.appendChild(frag);
  })();


let particleOn='';function updateParticles(){let on=mode!=='game'&&state.motion?(mode==='brb'?'theme-red':'theme-blue'):'';if(on===particleOn)return;particleOn=on;if(on)particles.start(on);else particles.stop()}
let quizKey=null,quizLast=null,quizAwardTimer,quizShown=false,quizQuestionShown=false,quizQuestionKey="",quizAnswerShown=false,quizAnswerKey="";
function renderQuiz(){const enabled=mode==='game'&&state.quizVisible,show=!!(enabled&&state.quizBoardVisible!==false),board=$('#quizBoard'),question=$('#quizQuestion'),award=$('#quizAward');board.classList.toggle('centered',!!state.quizBoardCentered);const q=state.quizQuestion||'',qshow=!!(enabled&&q);function animate(el,visible,previous,reopen=false){if(visible&&( !previous||reopen)){clearTimeout(el.quizCloseTimer);el.style.display='block';el.classList.remove('quiz-close','quiz-open');void el.offsetWidth;el.classList.add('quiz-open')}else if(!visible&&previous){clearTimeout(el.quizCloseTimer);el.classList.remove('quiz-open','quiz-close');if(mode!=='game'||!state.motion){el.style.display='none';return}void el.offsetWidth;el.classList.add('quiz-close');el.quizCloseTimer=setTimeout(()=>{el.style.display='none';el.classList.remove('quiz-close')},480)}else if(!visible&&mode!=='game'){clearTimeout(el.quizCloseTimer);el.style.display='none';el.classList.remove('quiz-close')}}if(qshow){$('#quizQuestionText').textContent=q;$('#quizTitle').textContent=state.quizTitle||'GIVEAWAY — QUESTION';}animate(board,show,quizShown);animate(question,qshow,quizQuestionShown,q!==quizQuestionKey);const answer=$('#quizAnswer'),aText=state.quizAnswer||'',aShow=!!(qshow&&aText);if(aShow){$('#quizAnswerText').textContent=aText;answer.style.top=(question.offsetTop+question.offsetHeight/2+14)+'px';}animate(answer,aShow,quizAnswerShown,aText!==quizAnswerKey);quizAnswerShown=aShow;quizAnswerKey=aText;quizShown=show;quizQuestionShown=qshow;quizQuestionKey=q;if(quizKey!==state.quizPlayers){quizKey=state.quizPlayers;let a=[];try{a=JSON.parse(quizKey||'[]')}catch{};const rows=$('#quizRows');rows.replaceChildren();a.sort((a,b)=>b.score-a.score).slice(0,8).forEach((p,i)=>{const r=document.createElement('div');r.className='sao-item'+(i===0?' active':'');for(const [v,c] of [[String(i+1).padStart(2,'0'),''],[p.name,'quizName'],[p.score+' PTS','']]){const e=document.createElement('span');e.className=c;e.textContent=v;r.append(e)}rows.append(r)})}if(quizLast!==state.quizAward){const first=quizLast===null;quizLast=state.quizAward||'';clearTimeout(quizAwardTimer);award.textContent='';if(!first&&show&&quizLast){try{const a=JSON.parse(quizLast);award.textContent='+1 POINT — '+a.name;award.classList.remove('pop');void award.offsetWidth;award.classList.add('pop');quizAwardTimer=setTimeout(()=>award.textContent='',2200)}catch{}}}if(!show)award.textContent=''}

const imageSlots=[{shown:false,key:'',generation:0},{shown:false,key:'',generation:0}];
function layoutImages(){const active=imageSlots.map((s,i)=>s.shown&&s.loaded?i+1:0).filter(Boolean);for(const i of active){const pos=$('#imagePosition'+i),el=$('#imagePopup'+i);const scale=active.length===2?Math.min(1,880/el.offsetWidth):1;pos.style.setProperty('--image-scale',scale);pos.style.left=active.length===2?(i===1?'25%':'75%'):'50%'}}
function renderImage(){for(const i of [1,2]){const k=i===1?'image':'image2',slot=imageSlots[i-1],el=$('#imagePopup'+i),img=$('#imageContent'+i),h=$('#imageHeading'+i),show=mode==='game'&&state[k+'Visible']&&state[k+'Version'];if(show){h.textContent=state[k+'Title']||'';h.style.display=h.textContent?'flex':'none';if(!slot.shown||slot.key!==state[k+'Version']){slot.shown=true;slot.loaded=false;slot.key=state[k+'Version'];const generation=++slot.generation;clearTimeout(slot.timer);el.classList.remove('quiz-open','quiz-close');el.style.display='none';img.onload=()=>{if(generation!==slot.generation||slot.loaded)return;slot.loaded=true;el.style.width=(Math.min(img.naturalWidth,1250,img.naturalWidth*740/img.naturalHeight)+18)+'px';el.style.display='block';layoutImages();void el.offsetWidth;el.classList.add('quiz-open')};img.onerror=()=>{if(generation===slot.generation){slot.shown=false;slot.loaded=false;el.style.display='none';layoutImages()}};const url=saoUrl('/api/image')+(saoId==='main'?'?':'&')+'slot='+i+'&v='+encodeURIComponent(slot.key);img.removeAttribute('src');fetch(url,{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Image '+i+' : HTTP '+r.status);return r.blob()}).then(blob=>{if(generation!==slot.generation)return;if(slot.objectURL)URL.revokeObjectURL(slot.objectURL);slot.objectURL=URL.createObjectURL(blob);img.src=slot.objectURL}).catch(err=>{console.error(err);if(generation===slot.generation){img.onerror();clearTimeout(slot.retry);slot.retry=setTimeout(renderImage,1500)}})}}else if(slot.shown){slot.shown=false;slot.loaded=false;++slot.generation;el.classList.remove('quiz-open','quiz-close');if(mode!=='game'||!state.motion){el.style.display='none'}else{void el.offsetWidth;el.classList.add('quiz-close');slot.timer=setTimeout(()=>{el.style.display='none';el.classList.remove('quiz-close');layoutImages()},480)}}else if(mode!=='game'){clearTimeout(slot.timer);el.style.display='none'}}if(!imageSlots.some(s=>s.timer&& !s.shown && mode==='game' && $('#imagePopup'+(imageSlots.indexOf(s)+1)).classList.contains('quiz-close')))layoutImages()}
// King's Duels : sons importés depuis le panneau, rien n'est joué sans fichier.
const duelSounds={};let duelAudio,duelRaw='',duelBracket=null,duels
function loadDuelSounds(){
 const versions=JSON.parse(state.kdSounds||'{}')
 duelAudio??=new AudioContext()
 for(const slot of ['ouverture','page','resultat','champion']){
  const version=versions[slot]
  if(duelSounds[slot]?.version===version)continue
  delete duelSounds[slot]
  if(!version)continue
  const sound=duelSounds[slot]={version}
  sound.ready=fetch(saoUrl('/api/sound?slot='+slot+'&v='+version)).then(r=>{if(!r.ok)throw Error('Son '+slot+' : HTTP '+r.status);return r.arrayBuffer()}).then(b=>duelAudio.decodeAudioData(b)).catch(e=>{console.error(e);if(duelSounds[slot]===sound)delete duelSounds[slot]})
 }
}
async function playDuelSound(slot){
 if(!state.kdSound)return
 const asked=performance.now(),buffer=await duelSounds[slot]?.ready
 if(!buffer||mode!=='kingsduels'||performance.now()-asked>1500)return
 duelAudio.resume().catch(()=>{})
 const source=duelAudio.createBufferSource(),gain=duelAudio.createGain()
 source.buffer=buffer;gain.gain.value=Math.max(0,Math.min(100,state.kdVolume))/100
 source.connect(gain).connect(duelAudio.destination);source.start()
}
function renderCastPoints(host,score,bo){const slots=document.createElement('span'),points=Math.max(0,Number(score)||0);slots.className='kd-cast-point-slots';for(let i=0;i<Math.ceil(bo/2);i++){const dot=document.createElement('i');dot.className='kd-cast-point-dot'+(i<points?' on':'');slots.append(dot)}host.replaceChildren(slots)}
let kdCastLastA=0,kdCastLastB=0,kdPointTimers={a:0,b:0};
function animateCastPoint(side){const host=$('#kdCastPoints'+side.toUpperCase()),team=$('.kd-cast-side-'+side);clearTimeout(kdPointTimers[side]);host.classList.remove('kd-point-scored');team.classList.remove('kd-side-point-scored');void host.offsetWidth;host.classList.add('kd-point-scored');team.classList.add('kd-side-point-scored');kdPointTimers[side]=setTimeout(()=>{host.classList.remove('kd-point-scored');team.classList.remove('kd-side-point-scored')},700)}
let kdCastCurrent='',kdCastHideTimer=0,kdCastLaunchTimer=0,kdCastWasActive=false;
function renderCombat(active,b){
 const box=$('#kdCastOverlay'),selected=String(state.kdCastMatch||''),announced=!!state.kdCastAnnounced,castActive=!!state.kdCastActive,match=active&&(announced||castActive)&&b&&selected?b.matchs.find(m=>String(m.id)===selected):null
 if(!match){kdCastCurrent='';kdCastWasActive=false;clearTimeout(kdCastLaunchTimer);box.classList.remove('kd-cast-announced','kd-cast-launching');if(!box.classList.contains('visible'))return;box.classList.remove('kd-cast-enter');if(!state.motion){box.classList.remove('visible','kd-cast-leave','kd-cast-winner-a','kd-cast-winner-b','kd-cast-winner-revealed');box.setAttribute('aria-hidden','true');return}box.classList.add('kd-cast-leave');clearTimeout(kdCastHideTimer);kdCastHideTimer=setTimeout(()=>{if(box.classList.contains('kd-cast-leave')){box.classList.remove('visible','kd-cast-leave','kd-cast-winner-a','kd-cast-winner-b','kd-cast-winner-revealed');box.setAttribute('aria-hidden','true')}},320);return}
 clearTimeout(kdCastHideTimer);box.classList.remove('kd-cast-leave');box.classList.add('visible');box.setAttribute('aria-hidden','false')
 const nameA=b.joueurs?.[match.a]?.nom||'À déterminer',nameB=b.joueurs?.[match.b]?.nom||'À déterminer',bo=[1,3,5,7].includes(Number(state.kdCastBo))?Number(state.kdCastBo):3,winner=state.kdCastWinner,scoreA=Number(state.kdCastScoreA)||0,scoreB=Number(state.kdCastScoreB)||0
 $('#kdCastNameA').textContent=nameA;$('#kdCastNameB').textContent=nameB;$('#kdCastIntroNameA').textContent=nameA;$('#kdCastIntroNameB').textContent=nameB;$('#kdCastWinnerRevealName').textContent=winner?(winner==='a'?nameA:nameB):'';$('#kdCastScoreA').textContent=scoreA;$('#kdCastScoreB').textContent=scoreB;$('#kdCastBo').textContent='BO'+bo
 $('#kdCastTitle').textContent=winner?'VICTOIRE · '+(winner==='a'?nameA:nameB):state.kdTitle||'KING’S DUELS'
 renderCastPoints($('#kdCastPointsA'),scoreA,bo);renderCastPoints($('#kdCastPointsB'),scoreB,bo);box.classList.toggle('kd-cast-winner-a',winner==='a');box.classList.toggle('kd-cast-winner-b',winner==='b');box.classList.toggle('kd-cast-winner-revealed',!!winner&&!!state.kdCastWinnerShown)
 const newMatch=selected!==kdCastCurrent;if(newMatch){kdCastLastA=scoreA;kdCastLastB=scoreB}else{if(scoreA>kdCastLastA)animateCastPoint('a');if(scoreB>kdCastLastB)animateCastPoint('b')}kdCastLastA=scoreA;kdCastLastB=scoreB;const launched=!newMatch&&!kdCastWasActive&&castActive;if(newMatch){kdCastCurrent=selected;kdCastWasActive=castActive;clearTimeout(kdCastLaunchTimer);box.classList.remove('kd-cast-enter','kd-cast-announced','kd-cast-launching');if(announced&&!castActive){box.classList.add('kd-cast-announced')}else if(castActive){if(state.motion){void box.offsetWidth;box.classList.add('kd-cast-enter')}}}else if(launched){kdCastWasActive=true;box.classList.remove('kd-cast-announced','kd-cast-enter');if(state.motion){void box.offsetWidth;box.classList.add('kd-cast-launching');clearTimeout(kdCastLaunchTimer);kdCastLaunchTimer=setTimeout(()=>box.classList.remove('kd-cast-launching'),1250)}else{box.classList.remove('kd-cast-launching')}}else{kdCastWasActive=castActive;if(announced&&!castActive)box.classList.add('kd-cast-announced');else if(castActive)box.classList.remove('kd-cast-announced')}
}

function renderDuels(){
 const active=mode==='kingsduels',castActive=active||mode==='game'
 if(duelRaw!==state.kdBracket){duelRaw=state.kdBracket;duelBracket=duelRaw?JSON.parse(duelRaw):null}
 renderCombat(castActive,duelBracket)
 if(!active&&!duels)return
 if(active)loadDuelSounds()
 duels??=KD.scene($('#scene-kingsduels'),KDDessin,playDuelSound)
 const art=JSON.parse(state.kdSounds||'{}').aincrad,image=art&&saoUrl('/api/sound?slot=aincrad&v='+art)
 duels.maj(duelBracket,{image,actif:active,anime:state.motion,page:state.kdPage||'auto',titre:state.kdTitle})
}
connect();snapshot();setInterval(tick,250);setInterval(rotateSchedule,250);setInterval(reminderTick,250);

let videoPopupShown=false,videoCloseTimer
function syncVideo(){
 const box=$('#videoWindow'),layer=$('#videoLayer'),v=$('#videoContent'),heading=$('#videoHeading'),shown=mode==='game'&&state.videoVisible&&!!state.videoVersion
 if(!shown){
  if(videoPopupShown){videoPopupShown=false;clearTimeout(videoCloseTimer);box.classList.remove('quiz-open','quiz-close');if(!state.motion){box.style.display='none';v.pause()}else{void box.offsetWidth;box.classList.add('quiz-close');videoCloseTimer=setTimeout(()=>{box.style.display='none';box.classList.remove('quiz-close');v.pause()},480)}}
  else if(box.classList.contains('quiz-close'))return
  else{clearTimeout(videoCloseTimer);box.style.display='none';box.classList.remove('quiz-open','quiz-close');v.pause()}
  return
 }
 clearTimeout(videoCloseTimer);videoPopupShown=true;const d=Math.max(.1,Math.min(30,Number(state.videoFullscreenDuration)||1));box.style.setProperty('--video-expand-duration',d+'s');layer.classList.toggle('video-fullscreen',!!state.videoFullscreen);box.style.display='flex';heading.textContent=state.videoTitle||'';heading.style.display=heading.textContent?'flex':'none';box.classList.remove('quiz-close');if(!box.classList.contains('quiz-open')){void box.offsetWidth;box.classList.add('quiz-open')}
 v.muted=true;v.volume=0
 if(v.dataset.version!==state.videoVersion){v.dataset.version=state.videoVersion;v.preload='auto';v.onloadedmetadata=syncVideo;v.src=saoUrl('/api/media?slot=video&v='+encodeURIComponent(state.videoVersion));return}
 if(!Number.isFinite(v.duration))return
 const t=Math.min(v.duration,state.videoPosition+(state.videoPlaying?Math.max(0,Date.now()-state.videoAt)/1000:0))
 if(Math.abs(v.currentTime-t)>(state.videoPlaying ? .35 : .001))v.currentTime=t
 if(state.videoPlaying&&t<v.duration)v.play().catch(()=>{});else v.pause()
}
