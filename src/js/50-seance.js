/* ============ Séance : 7 étapes à cadenas, blocs chronométrés, concentration ============ */
let SES=null;
function sesItem(){if(!SES?.itemK)return null;for(const p of Object.values(S.v2.plans)){const it=p.queue.find(x=>x.k===SES.itemK);if(it)return it}return null}
function sesPlan(){return S.v2.plans[planKey()]}
async function startBlock(k,focus){const p=getPlan(planKey());const it=p.queue.find(x=>x.k===k);if(!it){toast('Bloc introuvable.');return}
 if(!isOpen(it.chap)){toast('Ce chapitre s’ouvre à 15/20 à l’évaluation finale du chapitre précédent.');return}
 const ok=await ensureReady(it.chap,peekState(it.chap).stage);if(!ok)return;
 it.started=true;save();openSession(it.chap,{itemK:k,b:p.b,focus})}
async function openChapter(chap){if(!isOpen(chap)){toast('Chapitre verrouillé : valide d’abord le précédent (15/20).');return}const st=peekState(chap).stage;if(st>=7){CHAPVIEW=chap;go('chapitre');return}
 const ok=await ensureReady(chap,st);if(!ok)return;
 const p=S.v2.plans[planKey()];const it=p&&planKey()===todayKey()?p.queue.find(x=>x.chap===chap&&x.step===st&&!itemDone(x)):null;openSession(chap,{itemK:it?.k||null,b:p?.b||25})}
ACT.startBlock=k=>startBlock(k);ACT.openChapter=c=>openChapter(c);
function openSession(chap,o){leaveSession(true);const st=chState(chap);SES={chap,step:Math.min(st.stage,6),itemK:o.itemK,b:o.b||25,blockLeft:(o.b||25)*60,elapsed:0,running:true,round:st.att?.[Math.min(st.stage,6)]||0,sec:0,secOk:{},flip:{},fc:0,lastCheck:0,breakLeft:0};
 const ue=chapter(chap)?.ue;setupQs();go(o.focus?'focus':'seance');notifyTray()}
function leaveSession(silent){if(!SES)return;flushTime();SES.running=false;if(!silent){SES=null}else SES=null;closePop()}
function setupQs(){if(!SES)return;const s=SES.step;SES.qs=s>=2?questionsFor(SES.chap,s,SES.round):[];SES.qi=0;SES.pts=[];SES.att=0;SES.hint=0;SES.pending=false;SES.fb='';SES.conf='';SES.ans=null;SES.res=null;SES.result=null;SES.why=''}
/* ---------- Chrono : par bloc, pause, contrôle de concentration ---------- */
setInterval(()=>{if(!SES||!SES.running)return;
 if(SES.breakLeft>0){SES.breakLeft--;if(SES.breakLeft===0){chime('small');notify('Pause terminée. Une seule action : reprendre l’exercice.');toast('Pause terminée. Reprends à ton rythme.');if(page==='focus'||page==='seance')render()}paintClocks();return}
 SES.elapsed++;timeBank++;if(timeBank>=60)flushTime();if(SES.elapsed===5400)award('hyperfocus');
 SES.blockLeft--;if(SES.blockLeft===0)blockEnded();
 const every=(+S.settings.check||25)*60;if(S.settings.checkOn&&SES.elapsed-SES.lastCheck>=every&&SES.blockLeft>0){SES.lastCheck=SES.elapsed;concentrationCheck()}
 paintClocks()},1000);
function paintClocks(){if(!SES)return;const t=SES.breakLeft>0?fmt(SES.breakLeft):fmt(Math.max(0,SES.blockLeft));document.querySelectorAll('[data-clock]').forEach(e=>e.textContent=t);const bar=document.querySelector('[data-blockbar]');if(bar)bar.style.width=Math.min(100,100-(SES.blockLeft/(SES.b*60))*100)+'%'}
function concentrationCheck(){notify('Toujours avec toi ? Continue, ou fais une pause de 5 minutes.');
 popup(`<div class="row" style="--gap:12px;flex-wrap:nowrap">${avatar(48)}<b>Toujours avec moi ?</b></div><p class="small muted">Contrôle des ${S.settings.check} min. Ignore-le si tu es lancé : il disparaît seul.</p><div class="row"><button class="btn primary" data-act="popClose">Oui, je continue</button><button class="btn" data-act="popRecentrer">Recentrer</button></div>`,45000,()=>logEvent('ignored'))}
let popTimer=null;function popup(html,ms,onTimeout){closePop();const d=document.createElement('div');d.className='pop';d.id='pop';d.setAttribute('role','status');d.innerHTML=html+(ms?`<span class="life" style="animation-duration:${ms}ms"></span>`:'');$('layer').append(d);if(ms)popTimer=setTimeout(()=>{closePop();onTimeout&&onTimeout()},ms)}
function closePop(){clearTimeout(popTimer);const p=$('pop');if(p)p.remove()}
ACT.popClose=closePop;ACT.popRecentrer=()=>{closePop();ACT.recentrer()};
ACT.pause5=()=>{if(!SES)return;SES.breakLeft=300;logEvent('pause');toast('Pause : marche, eau, étirements. Reviens dans 5 minutes.');render()};
ACT.resumeNow=()=>{if(SES){SES.breakLeft=0;render()}};
ACT.toggleRun=()=>{if(!SES)return;SES.running=!SES.running;render()};
function blockEnded(){const it=sesItem();if(it&&!itemDone(it)&&it.part<it.parts){it.timeDone=true;addXP(5);save()}else if(it&&!itemDone(it)){/* objectif non atteint : il glisse seul sur le prochain créneau libre */}
 chime('small');notify('Bloc terminé. Pause de 5 minutes, puis le bloc suivant.');
 const p=sesPlan();const L=p?layout(p,planKey()===todayKey()):null;const nx=L?.next;
 modal(`<div class="eyebrow gold">Fin du bloc</div><h2 class="h2">${it&&itemDone(it)?'Bloc bouclé.':'Le temps du bloc est écoulé.'}</h2><p class="muted">${it&&!itemDone(it)?'L’objectif glisse sur le prochain créneau libre, sans rien perdre. ':''}Une pause de 5 minutes, puis on enchaîne${nx?` : <b>${esc(nx.ue)} · ${esc(STEPS[nx.step])}</b>`:''}.</p><div class="row"><button class="btn primary" data-act="blockPause">${ic('pause')}Pause 5 min</button>${nx?`<button class="btn" data-act="blockNext">${ic('play')}Bloc suivant</button>`:''}<button class="btn link" data-act="blockMore">Je suis lancé, je continue</button></div>`,{label:'Fin du bloc'})}
ACT.blockPause=()=>{closeModal();SES.breakLeft=300;SES.blockLeft=SES.b*60;logEvent('pause');const p=sesPlan();const L=p?layout(p,planKey()===todayKey()):null;if(L?.next&&L.next.chap===SES.chap)SES.itemK=L.next.k;render()};
ACT.blockNext=()=>{closeModal();const p=sesPlan();const L=layout(p,planKey()===todayKey());if(L.next)startBlock(L.next.k,page==='focus');else go('journee')};
ACT.blockMore=()=>{closeModal();SES.blockLeft=SES.b*60;toast('Bloc prolongé : l’hyperconcentration n’est jamais coupée.')};
/* ---------- Vue séance ---------- */
VIEWS.seance=()=>{if(!SES){go('journee');return}const c=chapter(SES.chap);const st=chState(SES.chap);const p=getPackSync(SES.chap);const s=SES.step;
 const crumbs=`<div class="crumbs"><a href="#" data-act="go" data-arg="parcours">${esc(c.ue)} ${esc(ueById(c.ue)?.title||'')}</a><span>›</span><a href="#" data-act="chapView" data-arg="${attr(c.id)}">${esc(c.title)}</a><span>›</span><b>Étape ${s+1} · ${esc(STEPS[s])}</b></div>`;
 const stepper=`<div class="stepper" aria-label="Étapes du chapitre">${STEPS_SHORT.map((l,i)=>{const ok=i<st.stage;const cur=i===s;const best=st.best?.[i];return `<div class="s ${ok?'ok':''} ${cur?'cur':''}"><span class="c">${ok?ic('check'):cur?i+1:ic('lock')}</span><span>${esc(l)}${ok&&best!=null&&i>=2?' · '+fr1(best):''}</span></div>`}).join('')}</div>`;
 let body='';
 if(SES.result)body=resultHTML();else if(s===0)body=comprendreHTML(p);else if(s===1)body=ficheHTML(p);else body=qStepHTML(p);
 $('view').innerHTML=`<div class="stack" style="--gap:10px">${crumbs}<div class="row between" style="align-items:flex-end"><h1 class="h1" style="font-size:clamp(2rem,4vw,3rem)">${esc(c.title)}</h1><span class="pill gold num">${ic('clock')}${SES.itemK?'Bloc':'Séance'} · <span data-clock>${fmt(SES.breakLeft||SES.blockLeft)}</span> ${SES.breakLeft?'de pause':'restantes'}</span></div></div>${stepper}<div class="card" style="--gap:18px">${body}</div>
 <div class="row"><button class="btn" data-act="toggleRun">${ic(SES.running?'pause':'play')}${SES.running?'Suspendre le chrono':'Reprendre le chrono'}</button><button class="btn" data-act="pause5">Pause 5 min</button><button class="btn" data-act="focus">${ic('expand')}Mode concentration</button><button class="btn link" data-act="go" data-arg="journee">Retour à la journée</button></div>`;
 AFTER.push(()=>{bindQ(SES);bindChat();const a=$('qa');if(a&&!SES.pending&&!SES.result)a.focus({preventScroll:true})})};
RAILS.seance=()=>maxPanelHTML(true);
function aiBadge(p){return p?.ai?`<span class="pill">Généré par IA, à vérifier</span>`:p?.source==='import'?`<span class="pill green">Ton cours importé</span>`:''}
/* Étape 1 : comprendre, section par section */
function comprendreHTML(p){const secs=p?.sections||[];const i=Math.min(SES.sec,secs.length-1);const sec=secs[i];if(!sec)return emptyStep();
 const allOk=secs.every((_,k)=>SES.secOk[k]);const q=sec.check;
 return `<div class="row between"><span class="eyebrow">Section ${i+1} sur ${secs.length}${sec.title?' · '+esc(sec.title):''}</span>${aiBadge(p)}</div>
 <div class="prose">${esc(sec.text)}</div>
 <div class="row"><button class="btn" data-act="listen">${ic('speaker')}Écouter</button><button class="btn icon" data-act="stopSpeak" aria-label="Arrêter la voix">${ic('stop')}</button><button class="btn link" data-act="lost">${ic('help')}Je n’ai rien compris</button></div><div id="lostbox"></div>
 ${q?`<div class="card flat tight" style="background:var(--card2)"><div class="eyebrow">Question de vérification</div>${SES.secOk[i]?`<div class="fb">${ic('check')}<div class="x">Juste. ${esc(q.explain||'')}</div></div>`:qWidget(q,SES)+`<div>${SES.fb||''}</div><div class="row"><button class="btn primary" data-act="secCheck">Vérifier</button>${SES.att?`<button class="btn" data-act="hint">${ic('bulb')}Indice</button>`:''}</div>`}</div>`:''}
 <div class="row between"><button class="btn" data-act="secPrev" ${i===0?'disabled':''}>Section précédente</button>${i<secs.length-1?`<button class="btn ${SES.secOk[i]||!q?'primary':''}" data-act="secNext">Section suivante ${ic('arrow')}</button>`:`<button class="btn primary" data-act="stepDone" ${allOk||!secs.some(x=>x.check)?'':'disabled'}>${ic('check')}Terminer l’étape</button>`}</div>`}
function emptyStep(){return `<p class="muted">Ce chapitre n’a pas encore de contenu.</p><div class="row"><button class="btn primary" data-act="go" data-arg="import">${ic('upload')}Importer le cours</button>${aiAvailable()?`<button class="btn" data-act="genCourse" data-arg="${attr(SES.chap)}">${ic('sparkle')}Max rédige le cours</button>`:''}</div>`}
ACT.listen=()=>{const p=getPackSync(SES.chap);const t=SES.step===0?p?.sections?.[SES.sec]?.text:p?.fiche;if(t)speak(t,{lang:chapter(SES.chap)?.ue==='UE12'?'en':'fr'})};
ACT.stopSpeak=()=>stopSpeak();
ACT.secPrev=()=>{SES.sec=Math.max(0,SES.sec-1);SES.fb='';SES.att=0;SES.ans=null;render()};
ACT.secNext=()=>{SES.sec++;SES.fb='';SES.att=0;SES.ans=null;SES.hint=0;render()};
ACT.secCheck=()=>{const p=getPackSync(SES.chap);const q=p.sections[SES.sec].check;const a=readAnswer(q,SES);if(a==null||a===''){toast('Réponds d’abord.');return}const r=checkAnswer(q,a);
 if(r.ok){SES.secOk[SES.sec]=true;SES.fb='';chime('small')}else{SES.att++;SES.fb=`<div class="fb ko">${ic('x')}<div class="x">Pas encore. Relis le passage clé de la section, ou demande « Je n’ai rien compris ».${SES.att>=2?' Réponse attendue : '+esc(answerText(q))+'. '+esc(q.explain||''):''}</div></div>`;if(SES.att>=2)SES.secOk[SES.sec]=true}render()};
/* Étape 2 : fiche, flashcards et reformulation */
function ficheHTML(p){const fc=p?.flashcards||[];const k=SES.fc%Math.max(1,fc.length);const card=fc[k];const flipped=SES.flip[k];
 return `<div class="row between"><span class="eyebrow">Fiche de synthèse</span><div class="row" style="--gap:8px">${aiBadge(p)}<button class="btn" data-act="fichePdf" data-arg="${attr(SES.chap)}">${ic('download')}Fiche PDF</button></div></div>
 <div class="prose">${esc(p?.fiche||'')}</div><div class="row"><button class="btn" data-act="listen">${ic('speaker')}Écouter</button><button class="btn icon" data-act="stopSpeak" aria-label="Arrêter la voix">${ic('stop')}</button></div>
 ${card?`<div class="stack" style="--gap:10px"><div class="row between"><span class="eyebrow">Flashcard ${k+1} / ${fc.length}</span><span class="tiny muted">clique pour retourner</span></div><button class="flash" data-act="flip">${esc(flipped?card.back:card.front)}</button><div class="row"><button class="btn" data-act="fcPrev">Précédente</button><button class="btn" data-act="fcNext">Suivante</button></div></div>`:''}
 <label class="f">Reformule avec tes mots<small>Sans regarder la fiche. Max peut vérifier.</small><textarea id="reform" placeholder="Ce que j’ai compris…">${esc(S.notes[SES.chap]||'')}</textarea></label>
 <div class="row"><button class="btn" data-act="dictReform">${ic('mic')}Dicter</button>${aiAvailable()?`<button class="btn" data-act="checkReform">${ic('chat')}Max vérifie ma reformulation</button>`:''}<button class="btn primary" data-act="ficheDone">${ic('check')}Terminer l’étape</button></div><div id="reformfb"></div>`}
ACT.flip=()=>{SES.flip[SES.fc]=!SES.flip[SES.fc];render()};ACT.fcPrev=()=>{SES.fc=Math.max(0,SES.fc-1);render()};ACT.fcNext=()=>{SES.fc++;render()};
ACT.dictReform=()=>dictate('reform',{lang:chapter(SES.chap)?.ue==='UE12'?'en':undefined});
ACT.checkReform=async()=>{const t=$('reform').value.trim();if(t.length<15){toast('Écris au moins une ou deux phrases.');return}S.notes[SES.chap]=t;save();const box=$('reformfb');box.innerHTML='<div class="bubble skel">Max lit ta reformulation…</div>';const p=getPackSync(SES.chap);
 const r=await ask(sysPrompt()+`\n\nFiche du chapitre :\n${(p?.fiche||'').slice(0,4000)}\n\nReformulation de ${name()} :\n${t}\n\nDis en 5 lignes maximum ce qui est juste, ce qui manque, ce qui est faux. Termine par une question de vérification.`,{onText:x=>{box.innerHTML=`<div class="bubble">${esc(x)}</div>`}});if(r==null)box.innerHTML=`<div class="fb gold">Mode sans IA : compare ta reformulation à la fiche, point par point.</div>`};
ACT.ficheDone=()=>{const t=$('reform').value.trim();if(t.length<15){toast('Reformule en une ou deux phrases avant de valider.');return}S.notes[SES.chap]=t;unlockStep()};
ACT.stepDone=()=>unlockStep();
/* Étapes 3 à 7 : questions notées sur 20 */
const QTYPE={qcm:'QCM',vf:'Vrai ou faux',num:'Calcul',text:'Réponse courte',ecriture:'Écriture comptable',trous:'Texte à trous',assoc:'Associations',redige:'Cas rédigé'};
function qStepHTML(p){if(!SES.qs.length){return `<p class="muted">Les exercices de ce chapitre ne sont pas encore prêts.</p><div class="row">${aiAvailable()?`<button class="btn primary" data-act="genEx" data-arg="${attr(SES.chap)}">${ic('sparkle')}Max prépare les exercices</button>`:''}<button class="btn" data-act="go" data-arg="import">${ic('upload')}Importer exercices et corrigés</button><button class="btn" data-act="copyAsk">${ic('copy')}Copier ma question pour Claude</button></div>`}
 const q=SES.qs[SES.qi];const isEval=SES.step===6;const N=SES.qs.length;const cas=SES.step===5?p?.ex?.cas:null;
 return `<div class="row between"><span class="eyebrow">${isEval?'Évaluation finale · conditions d’examen':'Exercice'} ${SES.qi+1} sur ${N} · ${esc(QTYPE[q.type]||'')}</span><div class="row" style="--gap:8px">${q.imported?'<span class="pill green">Exercice importé</span>':aiBadge(p)}<span class="dots" aria-label="Progression">${SES.qs.map((_,i)=>`<i class="${i<SES.qi?(SES.pts[i]>0?'ok':'ko'):i===SES.qi?'cur':''}"></i>`).join('')}</span></div></div>
 ${cas&&SES.qi===0||cas&&SES.showCas?`<div class="card flat tight" style="background:var(--card2)"><div class="eyebrow">Énoncé du cas</div><div class="prose small">${esc(cas.enonce||'')}</div>${cas.methode?`<p class="small muted">Méthode : ${esc(cas.methode)}</p>`:''}</div>`:cas?`<button class="btn link" data-act="showCas">Revoir l’énoncé du cas</button>`:''}
 ${!SES.pending?`<div class="row" style="--gap:10px"><span class="small muted">Avant de valider, tu es :</span>${['Sûr','Hésitant','Au hasard'].map(c=>`<button class="chip" data-act="conf" data-arg="${c}" aria-pressed="${SES.conf===c}">${c}</button>`).join('')}</div>`:''}
 ${qWidget(q,SES)}<div>${SES.fb||''}</div><div id="whybox">${SES.why||''}</div>
 <div class="row">${SES.pending?`<button class="btn primary" data-act="nextq">${SES.qi<N-1?'Question suivante':'Voir ma note'} ${ic('arrow')}</button>`:`<button class="btn primary" data-act="validate">${ic('check')}${SES.att?'Corriger et valider':'Valider'}</button>${!isEval&&SES.att?`<button class="btn" data-act="hint">${ic('bulb')}Indice ${Math.min(SES.hint+1,2)}</button>`:''}`}
 ${SES.att&&!isEval&&aiAvailable()?`<button class="btn link" data-act="why">Pourquoi c’est faux ?</button>`:''}</div>
 ${!isEval?`<button class="btn link" style="align-self:flex-start" data-act="lost">${ic('help')}Je n’ai rien compris</button><div id="lostbox"></div>`:''}`}
ACT.showCas=()=>{SES.showCas=!SES.showCas;render()};
ACT.conf=c=>{SES.conf=c;render()};
function answerText(q){if(q.type==='qcm')return q.choices?.[q.answer]??'';if(q.type==='vf')return q.answer?'Vrai':'Faux';if(q.type==='num')return nf(q.answer)+(q.unit?' '+q.unit:'');if(q.type==='text')return q.answer;if(q.type==='trous')return blanksOf(q.q).map(b=>b.split('|')[0]).join(' · ');if(q.type==='ecriture')return (q.lines||[]).map(l=>`${l.compte} ${l.libelle} ${l.debit?'D '+nf(l.debit):'C '+nf(l.credit)}`).join(' ; ');if(q.type==='assoc')return (q.pairs||[]).map(p=>p.left+' → '+p.right).join(' ; ');return q.modele||''}
ACT.validate=async()=>{const q=SES.qs[SES.qi];const isEval=SES.step===6;
 if(q.type==='redige'){await gradeRedige(q);return}
 const a=readAnswer(q,SES);if(a==null||a===''||(Array.isArray(a)&&!a.length)){toast('Réponds d’abord.');return}const r=checkAnswer(q,a);SES.res=r;
 if(r.ok){const pts=SES.att===0?1:.5;SES.pts[SES.qi]=pts;SES.pending=true;chime('small');SES.fb=`<div class="fb">${ic('check')}<div class="x">${SES.att?'Corrigé, bien. ':'Juste. '}${esc(q.explain||'')}</div></div>`;
  if(SES.conf==='Au hasard'){S.errors.push({id:SES.chap,q:q.q,answer:'(juste)',solution:(q.explain||'')+' (réussi au hasard : à revoir)',expected:q.type==='text'||q.type==='num'?String(q.answer):null,qobj:q.type!=='ecriture'?q:null,date:todayKey(),kind:'hasard'})}}
 else{pushError(SES.chap,q,a,SES.conf==='Au hasard'?'attention':null);
  const det=q.type==='ecriture'?`${r.detail.map((ok,i)=>ok?'':`Ligne ${i+1} fausse`).filter(Boolean).join(', ')} · ${r.good} ligne${r.good>1?'s':''} juste${r.good>1?'s':''} sur ${r.total}.`:'Pas tout à fait.';
  if(SES.att===0&&!isEval){SES.att=1;SES.fb=`<div class="fb ko">${ic('alert')}<div class="x">${esc(det)} ${esc(reExplain(q))}</div></div>`}
  else{SES.pts[SES.qi]=0;SES.pending=true;SES.fb=`<div class="fb ko">${ic('x')}<div class="x"><b>Corrigé détaillé.</b> Réponse attendue : ${esc(answerText(q))}. ${esc(q.explain||'')} La question suivante est différente.</div></div>`}}
 SES.conf='';save();render()};
function reExplain(q){if(q.hint)return 'Nouvelle explication : '+q.hint;const p=getPackSync(SES.chap);const s=p?.sections?.[0]?.text||'';return s?'Nouvelle explication : '+s.slice(0,260)+(s.length>260?'…':''):'Relis la consigne, puis réessaie.'}
ACT.hint=()=>{const q=SES.step<2?getPackSync(SES.chap)?.sections?.[SES.sec]?.check:SES.qs[SES.qi];SES.hint=Math.min(2,SES.hint+1);
 const h=SES.hint===1?(q?.hint||('Repars de la méthode : '+(METHOD[chapter(SES.chap)?.ue]||''))):(q?.hint2||('Début de la correction : '+String(q?.explain||'').split(/[.;:=]/)[0]+'…'));
 SES.fb=(SES.fb||'')+`<div class="fb gold" style="margin-top:10px">${ic('bulb')}<div class="x"><b>Indice ${SES.hint}.</b> ${esc(h)}</div></div>`;render()};
ACT.nextq=()=>{SES.qi++;SES.att=0;SES.hint=0;SES.pending=false;SES.fb='';SES.why='';SES.ans=null;SES.res=null;SES.showCas=false;if(SES.qi<SES.qs.length){render();return}finishStep()};
ACT.why=async()=>{const q=SES.qs[SES.qi];const last=S.errors[S.errors.length-1];const box=$('whybox');box.innerHTML='<div class="bubble skel">Max regarde ton erreur…</div>';
 const r=await ask(sysPrompt()+`\n\nQuestion : ${q.q}\nRéponse de ${name()} : ${last?.answer}\nRéponse attendue : ${answerText(q)} (${q.explain||''})\nExplique en 5 lignes où est l’erreur de raisonnement probable, sans juger, puis donne une astuce pour ne plus la refaire. Ne donne pas la solution complète si c’est le premier essai : un indice d’abord.`,{onText:x=>{box.innerHTML=`<div class="bubble">${esc(x)}</div>`}});
 SES.why=r?`<div class="bubble">${esc(r)}</div>`:`<div class="fb gold">Mode sans IA : ${esc(q.explain||'relis la correction de la section.')}</div>`;box.innerHTML=SES.why};
ACT.lost=async()=>{const box=$('lostbox');const p=getPackSync(SES.chap);const base=SES.step===0?p?.sections?.[SES.sec]?.text:SES.qs?.[SES.qi]?.q;box.innerHTML='<div class="bubble skel">Max cherche un autre angle…</div>';
 const r=await ask(sysPrompt()+`\n\n${name()} dit : « Je n’ai rien compris ». Explique autrement, avec une analogie différente (musique, entreprise ou vie quotidienne), en 8 lignes maximum, puis pose une question très simple pour vérifier. Sujet : ${String(base||'').slice(0,3000)}`,{onText:x=>{box.innerHTML=`<div class="bubble">${esc(x)}</div>`}});
 if(r==null)box.innerHTML=`<div class="fb gold"><div class="x">Autre angle : ${esc(p?.fiche?.slice(0,400)||'')} — ${esc(METHOD[chapter(SES.chap)?.ue]||'')}</div></div>`};
ACT.copyAsk=()=>{const c=chapter(SES?.chap);copyText(`Je suis ${name()}, étudiant en DCG (${c?.ue} ${ueById(c?.ue)?.title}). Chapitre : ${c?.title}. Donne-moi 6 exercices notés avec corrigés détaillés, du plus simple au plus difficile, adaptés à l’étape « ${STEPS[SES?.step||2]} ».`,'Question copiée : colle-la dans l’app Claude.')};
function finishStep(){const N=SES.qs.length;const sum=SES.pts.reduce((a,x)=>a+(x||0),0);const score=Math.round(sum/N*20*2)/2;const st=chState(SES.chap);const s=SES.step;
 S.history.push({id:SES.chap,score,date:todayKey(),stage:s,ts:Date.now()});st.best=st.best||{};st.best[s]=Math.max(st.best[s]||0,score);if(score===20)award('perfect');
 if(score>=PASS){SES.result={score,ok:true};if(s===6){if(st.evalFails)award('comeback');st.final=score}save();unlockStep(true)}
 else{st.att=st.att||{};st.att[s]=(st.att[s]||0)+1;if(s===6)st.evalFails=(st.evalFails||0)+1;const missed=SES.qs.filter((_,i)=>!(SES.pts[i]>0));SES.result={score,ok:false,missed};save();render();if(aiAvailable())genRemediation(SES.chap,s,st.att[s],missed)}}
function resultHTML(){const r=SES.result;const st=peekState(SES.chap);
 if(r.ok)return `<div class="eyebrow gold">Étape validée</div><h2 class="h2">${fr1(r.score)} / 20</h2>`;
 return `<div class="eyebrow">Résultat</div><h2 class="h2">${fr1(r.score)} / 20 <span class="muted" style="font-size:1rem">· seuil 15</span></h2><p>On reprend avec un nouveau quiz, différent. Max cible ce qui a coincé :</p><ul>${r.missed.slice(0,4).map(q=>`<li>${esc(q.q.replace(/\[\[[^\]]+\]\]/g,'…').slice(0,140))}</li>`).join('')}</ul><p class="small muted">Essais illimités. Le cadenas ne s’ouvre jamais à la main : il s’ouvre à 15/20.</p><div id="remedbox">${REMED_BUSY?'<div class="bubble skel">Max prépare le nouveau quiz…</div>':''}</div><div class="row"><button class="btn primary" data-act="retry" ${REMED_BUSY?'disabled':''}>${ic('refresh')}Nouvel essai</button><button class="btn link" data-act="lostResult">Je n’ai rien compris</button></div>`}
ACT.retry=()=>{SES.round=chState(SES.chap).att?.[SES.step]||SES.round+1;setupQs();render()};
ACT.lostResult=()=>{SES.result=null;SES.qi=0;SES.qs=SES.qs.length?SES.qs:[];render();setTimeout(()=>ACT.lost(),50)};
function unlockStep(fromScore){const st=chState(SES.chap);const s=SES.step;st.stage=Math.max(st.stage,s+1);addXP(20);award('first_step');S.unlockCount=(S.unlockCount||0)+1;
 const it=sesItem();if(it&&it.step===s){it.slot=it.slot??it.pos}
 if(st.stage>=7){st.validated=todayKey();addXP(40);scheduleReviews(SES.chap);award('first_chapter');const ues=new Set(Object.keys(S.v2.ch).filter(isValidated).map(id=>chapter(id)?.ue));if(ues.size>=4)award('ue_all');copineCheckRewards()}
 flushTime();save();const msg=ENC[(S.unlockCount-1)%ENC.length].replace('{n}',name());toast(msg+(fromScore?` ${fr1(SES.result.score)}/20.`:'')+' +20 XP');confetti();chime(st.stage>=7?'big':'small');
 if(st.stage>=7){const c=chapter(SES.chap);SES=null;CHAPVIEW=c.id;modal(`<div class="eyebrow gold">Chapitre validé</div><h2 class="h2">${esc(c.title)}</h2><p>Évaluation finale à ${fr1(st.final||PASS)}/20. Le chapitre suivant est ouvert. Révisions programmées à J1, J3, J7, J14 et J30.</p><div class="row"><button class="btn primary" data-act="afterChapter">Continuer</button></div>`,{label:'Chapitre validé'});return}
 /* objectif validé avant l’heure : on passe directement au bloc suivant */
 SES.step=st.stage;SES.round=st.att?.[SES.step]||0;SES.sec=0;SES.secOk={};SES.fc=0;SES.flip={};
 const p=sesPlan();if(it&&p){const L=layout(p,planKey()===todayKey());if(L.next&&L.next.chap===SES.chap){SES.itemK=L.next.k;if(SES.blockLeft>60)toast('Objectif validé avant la fin du bloc : tu passes au suivant.')}}
 ensureReady(SES.chap,SES.step).then(()=>{setupQs();render()})}
ACT.afterChapter=()=>{closeModal();go('journee')};
/* ---------- Widget de question (séance, révisions, examens) ---------- */
function qWidget(q,st){if(!q)return '';const res=st.res;const dis=st.pending||st.answered?'disabled':'';
 const head=q.type==='trous'?'':`<div class="q">${esc(q.q)}</div>`;
 if(q.type==='qcm')return head+`<div class="choices">${(q.choices||[]).map((c,i)=>{const cls=st.pending||st.answered?(i===+q.answer?'ok':String(st.ans)===String(i)?'ko':''):'';return `<button class="choice ${cls}" data-act="pick" data-arg="${i}" aria-pressed="${String(st.ans)===String(i)}" ${dis}><span class="k">${'ABCDEFG'[i]}</span><span>${esc(c)}</span></button>`}).join('')}</div>`;
 if(q.type==='vf')return head+`<div class="row">${[['true','Vrai'],['false','Faux']].map(([v,l])=>`<button class="chip" data-act="pick" data-arg="${v}" aria-pressed="${st.ans===v}" ${dis}>${l}</button>`).join('')}</div>`;
 if(q.type==='num'||q.type==='text')return head+`<form data-act-submit><input id="qa" ${q.type==='num'?'inputmode="decimal"':''} autocomplete="off" placeholder="${q.type==='num'?'Ton résultat'+(q.unit?' ('+esc(q.unit)+')':''):'Ta réponse'}" value="${attr(st.ans??'')}" ${dis}></form>`;
 if(q.type==='trous'){let k=0;const html=esc(q.q).replace(/\[\[([^\]]+)\]\]/g,()=>{const i=k++;const v=(st.ans||[])[i]??'';const ok=res?.detail?.[i];return `<input class="trou" data-i="${i}" value="${attr(v)}" style="display:inline-block;width:auto;min-width:120px;min-height:38px;margin:2px 4px;${res?`border-color:${ok?'var(--g-ink)':'var(--red)'}`:''}" ${dis} aria-label="Trou ${i+1}">`});return `<div class="q">${html}</div>`}
 if(q.type==='assoc'){const rights=shuffleSeed((q.pairs||[]).map((p,i)=>({t:p.right,i})),(q.q||'').length+7);return head+`<div class="stack" style="--gap:10px">${(q.pairs||[]).map((p,i)=>`<div class="row" style="flex-wrap:nowrap"><span class="grow">${esc(p.left)}</span><select class="assoc" data-i="${i}" style="max-width:55%" ${dis}><option value="">—</option>${rights.map(r=>`<option value="${r.i}" ${String((st.ans||[])[i])===String(r.i)?'selected':''}>${esc(r.t)}</option>`).join('')}</select></div>`).join('')}</div>`}
 if(q.type==='ecriture'){const n=Math.max((q.lines||[]).length,(st.ans||[]).length,3);const rows=Array.from({length:n},(_,i)=>(st.ans||[])[i]||{});
  return head+`<div style="overflow-x:auto"><table class="ecr"><thead><tr><th style="width:18%">Compte</th><th>Libellé</th><th class="r" style="width:20%">Débit</th><th class="r" style="width:20%">Crédit</th><th style="width:40px"></th></tr></thead><tbody>${rows.map((r,i)=>{const mk=res?.detail?(res.detail[i]===true?'ok':res.detail[i]===false?'ko':''):'';return `<tr class="${mk}"><td><input class="ecr-in" data-i="${i}" data-f="compte" value="${attr(r.compte||'')}" inputmode="numeric" aria-label="Compte ligne ${i+1}" ${dis}></td><td><input class="ecr-in" data-i="${i}" data-f="libelle" value="${attr(r.libelle||'')}" aria-label="Libellé ligne ${i+1}" ${dis}></td><td><input class="ecr-in r" data-i="${i}" data-f="debit" value="${attr(r.debit||'')}" inputmode="decimal" aria-label="Débit ligne ${i+1}" ${dis}></td><td><input class="ecr-in r" data-i="${i}" data-f="credit" value="${attr(r.credit||'')}" inputmode="decimal" aria-label="Crédit ligne ${i+1}" ${dis}></td><td style="text-align:center;color:${mk==='ok'?'var(--g-ink)':'var(--red)'}">${mk==='ok'?ic('check'):mk==='ko'?ic('x'):''}</td></tr>`}).join('')}
  <tr><td colspan="2" class="muted">Totaux</td><td class="r num" id="totD" style="font-weight:700"></td><td class="r num" id="totC" style="font-weight:700"></td><td></td></tr></tbody></table></div>${dis?'':`<button class="btn link" data-act="addLine">${ic('plus')}Ajouter une ligne</button>`}`}
 if(q.type==='redige')return head+`${q.bareme?.length?`<p class="small muted">Barème : ${esc(q.bareme.map(b=>b.critere+' ('+b.points+' pt)').join(' · '))}</p>`:''}<textarea id="qa" placeholder="Rédige ta réponse (ou dicte-la)" ${dis}>${esc(st.ans||'')}</textarea><div class="row"><button class="btn" data-act="dictQa" ${dis}>${ic('mic')}Dicter</button><label class="btn" ${dis?'aria-disabled="true"':''}>${ic('camera')}Copie en photo<input type="file" accept="image/*" capture="environment" class="sr" data-chg="photoCopy" ${dis}></label></div><div id="photobox"></div>`;
 return head}
function bindQ(st){if(!st)return;const inp=$('qa');if(inp){inp.addEventListener('input',()=>{st.ans=inp.value});const f=inp.closest('form');if(f)f.addEventListener('submit',e=>{e.preventDefault();(st===REV?ACT.revCheck:st.step===0?ACT.secCheck:ACT.validate)()})}
 document.querySelectorAll('.trou').forEach(el=>el.addEventListener('input',()=>{st.ans=st.ans||[];st.ans[+el.dataset.i]=el.value}));
 document.querySelectorAll('.assoc').forEach(el=>el.addEventListener('change',()=>{st.ans=st.ans||[];st.ans[+el.dataset.i]=el.value}));
 const tot=()=>{let d=0,c=0;(st.ans||[]).forEach(r=>{d+=toNum(r?.debit)||0;c+=toNum(r?.credit)||0});const D=$('totD'),C=$('totC');if(D)D.textContent=nf(d.toFixed(2));if(C)C.textContent=nf(c.toFixed(2))};
 document.querySelectorAll('.ecr-in').forEach(el=>el.addEventListener('input',()=>{st.ans=st.ans||[];const i=+el.dataset.i;st.ans[i]=st.ans[i]||{};st.ans[i][el.dataset.f]=el.value;tot()}));tot()}
function readAnswer(q,st){if(q.type==='num'||q.type==='text'||q.type==='redige'){const el=$('qa');return el?el.value.trim():st.ans}
 if(q.type==='trous'){const v=[...document.querySelectorAll('.trou')].map(e=>e.value);st.ans=v;return v.some(x=>x.trim())?v:null}
 if(q.type==='assoc'){const v=[...document.querySelectorAll('.assoc')].map(e=>e.value);st.ans=v;return v.every(x=>x!=='')?v:null}
 if(q.type==='ecriture'){const v=(st.ans||[]).filter(r=>r&&String(r.compte||'').trim());return v.length?st.ans:null}
 return st.ans}
ACT.pick=a=>{const st=REV&&page==='revisions'?REV:SES;if(!st)return;st.ans=a;render()};
ACT.addLine=()=>{const st=REV&&page==='revisions'?REV:SES;st.ans=st.ans||[];const q=st===REV?REV.q:SES.step<2?null:SES.qs[SES.qi];const n=Math.max(q?.lines?.length||0,st.ans.length,3);st.ans[n]={};render()};
ACT.dictQa=()=>dictate('qa',{lang:chapter(SES?.chap)?.ue==='UE12'?'en':undefined});
/* Cas rédigé : corrigé par Max avec barème (Claude seul note une copie), sinon auto-correction avec le corrigé écrit */
async function gradeRedige(q){const a=($('qa')?.value||'').trim();if(!a&&!SES.photoTxt){toast('Rédige ou photographie ta réponse.');return}SES.ans=a;
 const box=$('whybox');box.innerHTML='<div class="bubble skel">Max corrige avec le barème…</div>';
 const res=aiAvailable({grade:true})?await askJSON(sysPrompt()+`\n\nCorrige la réponse de ${name()} à cette question de DCG.\nQuestion : ${q.q}\nBarème : ${JSON.stringify(q.bareme||[])}\nCorrigé type : ${q.modele||'(aucun)'}\nRéponse de l’étudiant :\n${a||SES.photoTxt}\n\nRéponds en JSON : {"note":nombre sur 20,"points":[{"critere":"","obtenu":nombre,"max":nombre,"commentaire":""}],"erreurs":["..."],"incertitudes":["ce que tu n’as pas pu vérifier"],"conseil":""}`,{grade:true}):null;
 if(res&&typeof res.note==='number'){const pts=clamp(res.note/20,0,1);SES.pts[SES.qi]=pts;SES.pending=true;
  SES.fb=`<div class="fb ${pts>=.75?'':'ko'}"><div class="x"><b>${fr1(res.note)} / 20.</b> ${esc((res.points||[]).map(p=>`${p.critere} : ${p.obtenu}/${p.max}`).join(' · '))}<br>${esc((res.erreurs||[]).join(' '))}${res.incertitudes?.length?`<br><i>Incertitudes : ${esc(res.incertitudes.join(' '))}</i>`:''}<br>${esc(res.conseil||'')}</div></div>`;if(pts<.75)pushError(SES.chap,q,a,'methode');box.innerHTML='';save();render();return}
 box.innerHTML='';SES.fb=`<div class="fb gold"><div class="x"><b>Mode sans IA : corrige-toi avec le corrigé et le barème.</b><br>${esc(q.modele||q.explain||'')}<br>${esc((q.bareme||[]).map(b=>b.critere+' ('+b.points+' pt)').join(' · '))}<div class="row" style="margin-top:10px">${[[0,'Raté'],[.5,'À moitié'],[1,'Juste']].map(([v,l])=>`<button class="chip" data-act="selfGrade" data-arg="${v}">${l}</button>`).join('')}</div></div></div>`;render()}
ACT.selfGrade=v=>{SES.pts[SES.qi]=+v;SES.pending=true;if(+v<1)pushError(SES.chap,SES.qs[SES.qi],SES.ans,'methode');save();render()};
ACT.photoCopy=async(_,el)=>{const f=el.files?.[0];if(!f)return;const box=$('photobox');if(!AI||!AIimg){box.innerHTML='<div class="fb gold">La lecture de photo par Max n’est pas disponible dans cette fenêtre.</div>';return}
 box.innerHTML='<div class="bubble skel">Max transcrit ta copie…</div>';const t=await ask(`Voici la photo d’une copie d’exercice de DCG écrite par un étudiant. Transcris fidèlement le texte, les calculs et les écritures, ligne par ligne, sans rien corriger. Mets [?] sur les passages illisibles. Ne commente pas.`,{images:[f],personal:true});
 if(t){$('qa').value=t;SES.ans=t;box.innerHTML='<div class="fb">Transcription faite : vérifie-la et corrige-la dans le champ, puis « Valider ».</div>'}else box.innerHTML='<div class="fb ko">Transcription impossible pour l’instant.</div>'};
/* ---------- Mode concentration plein écran ---------- */
VIEWS.focus=()=>{if(!SES){go('journee');return}const c=chapter(SES.chap);const it=sesItem();const p=sesPlan();const blk=it&&p?(layout(p,planKey()===todayKey()).rows.findIndex(r=>r.it===it)+1):0;const q=SES.qs?.[SES.qi];
 $('view').innerHTML=`<div class="row between"><span class="row small muted" style="--gap:10px;font-weight:600">${ic('eye')}Mode concentration</span><button class="btn" data-act="go" data-arg="seance">${ic('x')}Quitter <kbd class="pill" style="padding:2px 6px">Échap</kbd></button></div>
 <div class="fwrap"><div class="eyebrow gold">${blk>0?'Bloc '+blk+' · ':''}${esc(c.ue)} · ${esc(STEPS[SES.step])}</div><div class="bigclock" data-clock>${fmt(SES.breakLeft||SES.blockLeft)}</div>
 ${SES.breakLeft?'<p class="lead">Pause : marche, eau, étirements.</p>':`<div class="bar gold" style="width:min(580px,80vw);flex:none;height:4px"><i data-blockbar style="width:${Math.min(100,100-(SES.blockLeft/(SES.b*60))*100)}%"></i></div>`}
 <h2 class="h3">${SES.step>=2&&q?`Exercice ${SES.qi+1} sur ${SES.qs.length} · ${esc(c.title)}`:esc(STEPS[SES.step])+' · '+esc(c.title)}</h2>
 ${SES.step>=2&&SES.qs?.length?`<div class="row small muted" style="justify-content:center">Objectif du bloc : 15/20 <span class="dots">${SES.qs.map((_,i)=>`<i class="${i<SES.qi?(SES.pts[i]>0?'ok':'ko'):i===SES.qi?'cur':''}"></i>`).join('')}</span></div>`:''}
 ${SES.breakLeft?`<button class="btn primary big" data-act="resumeNow">${ic('play')}Reprendre maintenant</button>`:`<button class="btn primary big" data-act="go" data-arg="seance">${ic('play')}${SES.step>=2?'Reprendre l’exercice':'Reprendre l’étape'}</button>`}
 <div class="row" style="justify-content:center"><button class="btn" data-act="pause5">${ic('pause')}Pause 5 min</button><button class="btn" data-act="recentrer">${ic('target')}Recentrer</button><button class="btn" data-act="lostFocus">${ic('help')}Je n’ai rien compris</button></div><div id="lostbox" style="max-width:640px;text-align:left"></div></div>`};
ACT.lostFocus=()=>ACT.lost();
/* ---------- Fiche PDF téléchargeable ---------- */
ACT.fichePdf=async id=>{const c=chapter(id);const p=await getPack(id);const html=`<!DOCTYPE html><html lang="fr"><meta charset="utf-8"><title>${esc(c.title)}</title><body style="font:15px/1.6 Georgia,serif;max-width:680px;margin:40px auto;color:#1A2B21"><p style="font:600 12px system-ui;letter-spacing:.08em;text-transform:uppercase;color:#7A5C17">DCG Coach · ${esc(c.ue)} ${esc(ueById(c.ue)?.title||'')}${c.code?' · '+esc(c.code):''}</p><h1 style="font-weight:400;color:#184D32">${esc(c.title)}</h1>${p?.ai?'<p><i>Généré par IA, à vérifier.</i></p>':''}<h2>Fiche</h2><p style="white-space:pre-wrap">${esc(p?.fiche||'')}</p><h2>Flashcards</h2>${(p?.flashcards||[]).map(f=>`<p><b>${esc(f.front)}</b><br>${esc(f.back)}</p>`).join('')}<h2>Mes notes</h2><p style="white-space:pre-wrap">${esc(S.notes[id]||'')}</p><p style="margin-top:40px;color:#586A5E;font-size:12px">Pour un PDF : Fichier › Imprimer › Enregistrer au format PDF.</p></body></html>`;
 saveFile('fiche-'+c.title.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g,'-').slice(0,60)+'.html',html,'text/html')};
