/* ============ Max rédige : cours, exercices, remédiation ============ */
function sysPrompt(extra=''){const c=SES?chapter(SES.chap):null;const p=S.v2.plans[planKey()];const ci=p?.checkin;const en=c?.ue==='UE12'||MAXLANG==='en';
 const errs=S.errors.filter(e=>!e.resolved).slice(-3).map(e=>`« ${String(e.q).slice(0,90)} » (réponse : ${String(e.answer).slice(0,40)})`).join(' ; ');
 const pk=c?getPackSync(c.id):null;
 return `Tu es Max, le prof particulier de ${name()}, étudiant en DCG 1re année (session 2027, programme de l’arrêté du 4 août 2025), en alternance. Coach masculin, amical et exigeant. Tutoiement, direct, sans flatterie : tu corriges franchement, tu expliques pourquoi c’est faux et tu n’encourages que lorsque c’est mérité.
Règles : ${en?'réponds en anglais britannique simple, puis corrige les fautes d’anglais de l’étudiant en une ligne':'réponds en français'}, phrases courtes, 150 mots maximum sauf demande contraire. Un indice avant la solution. Exemples tirés de la musique, de l’entreprise ou de la vie quotidienne. Termine par une question de vérification. Si tu n’es pas sûr d’une règle, d’un article ou d’un taux, dis-le et invite à vérifier dans le cours. N’invente jamais de sujet d’annales officiel. Aucune supposition médicale.
${c?`Chapitre en cours : ${c.ue} ${ueById(c.ue)?.title||''} — ${c.title}${c.code?' ('+c.code+')':''}. Étape : ${STEPS[SES.step]}. Résumé : ${String(pk?.fiche||pk?.sections?.[0]?.text||'').slice(0,1200)}`:''}
${ci?`Check-in du jour : énergie ${ci.energy}, fatigue ${ci.fatigue}, motivation ${ci.motivation}, concentration ${ci.attention}. Adapte la longueur.`:''}
${errs?`Erreurs récentes : ${errs}.`:''}
${extra}`}
let GEN_BUSY=false,REMED_BUSY=false;
function genModal(title){modal(`<div class="row" style="--gap:14px;flex-wrap:nowrap">${avatar(56)}<div><div class="eyebrow gold">Max prépare</div><h2 class="h3">${esc(title)}</h2></div></div><p class="muted">Une seule fois : le contenu est ensuite gardé dans ta sauvegarde. Compte une à deux minutes.</p><div class="bar gold"><i id="genbar" style="width:6%"></i></div><p class="small muted" id="genmsg">Lecture des notions…</p>`,{sticky:true,label:'Préparation'})}
function genProgress(n,target){const b=$('genbar');if(b)b.style.width=Math.min(96,6+n/target*90)+'%';const m=$('genmsg');if(m)m.textContent=n<200?'Lecture des notions…':'Rédaction en cours…'}
async function ensureReady(chap,step){let p=await getPack(chap);
 if(!p||!p.sections?.length){if(!aiAvailable()){toast('Chapitre vide : importe ton cours (ou ouvre l’appli depuis Claude pour que Max le rédige).');go('import',{chap});return false}
  const ok=await genCourse(chap);if(!ok)return false;p=await getPack(chap)}
 if(step>=2&&!hasExercises(chap)&&aiAvailable()){await genExercises(chap)}
 return true}
function qSchema(ue){const ecr=ue==='UE9';return `Chaque question est un objet parmi :
{"type":"qcm","q":"…","choices":["…","…","…","…"],"answer":index,"explain":"…","hint":"…"}
{"type":"vf","q":"affirmation","answer":true|false,"explain":"…","hint":"…"}
{"type":"num","q":"…","answer":nombre,"unit":"€|%|…","tol":0.01,"explain":"calcul détaillé","hint":"…"}
{"type":"trous","q":"phrase avec [[réponse]] ou [[réponse|variante]] à la place de chaque trou","explain":"…"}
{"type":"assoc","q":"Associe…","pairs":[{"left":"…","right":"…"}],"explain":"…"}
${ecr?'{"type":"ecriture","q":"énoncé daté avec montants","lines":[{"compte":"607","libelle":"Achats de marchandises","debit":2000,"credit":0}],"explain":"…","hint":"…"} (plan comptable général, comptes à 3 à 6 chiffres)\n':''}{"type":"redige","q":"question de cas","bareme":[{"critere":"…","points":2}],"modele":"corrigé type"}`}
async function genCourse(chap){if(GEN_BUSY)return false;GEN_BUSY=true;const c=chapter(chap);const old=await getPack(chap);const src=old?.sourceText||'';
 genModal(`Le cours : ${c.title}`);let n=0;
 const prompt=`${src?`Voici le cours importé par l’étudiant (source de vérité). Découpe-le fidèlement en sections, sans rien inventer ; complète seulement les trous évidents en le signalant.\n<<<\n${src.slice(0,60000)}\n>>>`:`Rédige un cours de DCG à partir des notions officielles ci-dessous, pour un étudiant qui découvre la matière.`}
UE : ${c.ue} ${ueById(c.ue)?.title||''}. Chapitre (sous-thème officiel ${c.code||'non précisé'}) : ${c.title}.
${c.notions?.length?'Notions officielles : '+c.notions.join(' ; '):''}
${c.ue==='UE12'?'Rédige le cours en anglais des affaires, avec le vocabulaire clé traduit en français entre parenthèses.':'Rédige en français clair.'}
Réponds en JSON : {"sections":[{"title":"…","text":"120 à 220 mots, exemples concrets (entreprise, musique, vie quotidienne)","check":QUESTION}],"fiche":"synthèse en 10 à 15 lignes","flashcards":[{"front":"question ou notion","back":"réponse courte"}],"doutes":["règle, taux ou article dont tu n’es pas sûr"]}
4 à 6 sections, 8 à 12 flashcards. La question "check" de chaque section est un QCM ou un vrai/faux.
${qSchema(c.ue)}`;
 try{const r=await askJSON(prompt,{tier:'default',onText:t=>{n=t.length;genProgress(n,9000)}});
  if(!r||!Array.isArray(r.sections)||!r.sections.length)throw 0;
  const p={...(old&&!isLegacy(chap)?old:{}),title:c.title,source:src?'import':'ia',ai:!src||true,sections:r.sections.map(s=>({title:String(s.title||''),text:String(s.text||''),check:cleanQ(s.check)})).filter(s=>s.text),fiche:String(r.fiche||''),flashcards:(r.flashcards||[]).filter(f=>f&&f.front&&f.back).map(f=>({front:String(f.front),back:String(f.back)})),doutes:r.doutes||[],ex:old?.ex||null,sources:old?.sources||[],sourceText:src};
  p.ai=!src;if(isLegacy(chap)){const lg=legacyPack(chap);p.sections=[...lg.sections,...p.sections]}
  await putPack(chap,p);GEN_BUSY=false;closeModal();toast('Cours prêt. Généré par IA, à vérifier.');return true}
 catch(e){GEN_BUSY=false;closeModal();toast('Max n’a pas pu rédiger le cours. Réessaie, ou importe ton cours.');return false}}
async function genExercises(chap){if(GEN_BUSY)return false;GEN_BUSY=true;const c=chapter(chap);const p=await getPack(chap)||{};const imported=(p.importedEx||'').slice(0,40000);
 genModal(`Les exercices : ${c.title}`);
 const prompt=`Crée la banque d’exercices du chapitre de DCG « ${c.title} » (${c.ue} ${ueById(c.ue)?.title||''}${c.code?', sous-thème '+c.code:''}).
Appuie-toi sur ce cours :\n${String(p.fiche||'').slice(0,4000)}\n${(p.sections||[]).map(s=>s.title+' : '+s.text).join('\n').slice(0,12000)}
${imported?`Exercices et corrigés importés par l’étudiant (prioritaires : reprends-les fidèlement avec "imported":true, sans changer les montants) :\n<<<\n${imported}\n>>>`:''}
${c.ue==='UE12'?'Toutes les questions en anglais.':''}
Réponds en JSON : {"rappel":[8 QCM ou vrai/faux sur les connaissances],"app":[6 exercices simples],"appro":[6 exercices intermédiaires],"cas":{"enonce":"mini-cas type examen (contexte d’entreprise, annexes chiffrées)","methode":"méthode de l’UE en 2 lignes","questions":[4 questions dont au moins une de type redige]},"eval":[7 questions en conditions d’examen, mélange des types]}
Varie les types (${c.ue==='UE9'?'beaucoup d’écritures comptables et de calculs':c.ue==='UE8'?'formules de tableur, requêtes SQL simples, QCM':'qcm, vf, trous, assoc, num quand c’est pertinent'}). Jamais deux fois la même question. Chaque explication est détaillée.
${qSchema(c.ue)}`;
 try{const r=await askJSON(prompt,{tier:'default',onText:t=>genProgress(t.length,14000)});if(!r)throw 0;
  const clean=a=>(Array.isArray(a)?a:[]).map(cleanQ).filter(Boolean);
  const ex={rappel:clean(r.rappel),app:clean(r.app),appro:clean(r.appro),cas:{enonce:String(r.cas?.enonce||''),methode:String(r.cas?.methode||''),questions:clean(r.cas?.questions)},eval:clean(r.eval)};
  if(!ex.rappel.length)throw 0;p.ex=ex;p.ai=true;p.title=p.title||c.title;if(isLegacy(chap)&&!p.sections){Object.assign(p,legacyPack(chap),{ex})}
  await putPack(chap,p);GEN_BUSY=false;closeModal();toast('Exercices prêts. Générés par IA, à vérifier.');return true}
 catch(e){GEN_BUSY=false;closeModal();toast('Max n’a pas pu préparer les exercices. Réessaie plus tard.');return false}}
ACT.genCourse=async id=>{if(await genCourse(id))render()};
ACT.genEx=async id=>{if(await genExercises(id)){if(SES)setupQs();render()}};
function cleanQ(q){if(!q||typeof q!=='object'||!q.q)return null;const t=q.type;const base={type:t,q:String(q.q),explain:String(q.explain||''),hint:q.hint?String(q.hint):undefined,imported:!!q.imported};
 if(t==='qcm'){const ch=(q.choices||[]).map(String).filter(Boolean);const a=+q.answer;if(ch.length<2||!(a>=0&&a<ch.length))return null;return {...base,choices:ch,answer:a}}
 if(t==='vf'){const a=q.answer===true||q.answer==='true'||q.answer==='vrai';return {...base,answer:a}}
 if(t==='num'){const a=Number(q.answer);if(isNaN(a))return null;return {...base,answer:a,unit:q.unit?String(q.unit):'',tol:Math.max(+q.tol||0.01,0.01)}}
 if(t==='text'){if(q.answer==null)return null;return {...base,answer:String(q.answer),accept:(q.accept||[]).map(String)}}
 if(t==='trous'){if(!blanksOf(q.q).length)return null;return base}
 if(t==='assoc'){const pr=(q.pairs||[]).filter(p=>p&&p.left&&p.right).map(p=>({left:String(p.left),right:String(p.right)}));if(pr.length<2)return null;return {...base,pairs:pr}}
 if(t==='ecriture'){const L=(q.lines||[]).map(l=>({compte:String(l.compte||'').trim(),libelle:String(l.libelle||''),debit:+l.debit||0,credit:+l.credit||0})).filter(l=>l.compte);if(L.length<2)return null;const d=L.reduce((a,l)=>a+l.debit,0),c=L.reduce((a,l)=>a+l.credit,0);if(Math.abs(d-c)>0.01)return null;return {...base,lines:L}}
 if(t==='redige')return {...base,bareme:(q.bareme||[]).map(b=>({critere:String(b.critere||''),points:+b.points||1})),modele:String(q.modele||'')};
 return null}
async function genRemediation(chap,step,round,missed){if(REMED_BUSY)return;REMED_BUSY=true;if(SES?.result)render();const c=chapter(chap);const p=await getPack(chap)||{};const N=STEP_N[step];
 try{const r=await askJSON(`Remédiation DCG. L’étudiant a raté ces questions à l’étape « ${STEPS[step]} » du chapitre « ${c.title} » (${c.ue}) :\n${missed.map(q=>'- '+q.q+' → attendu : '+answerText(q)).join('\n')}\nCrée ${N} NOUVELLES questions différentes (autres chiffres, autres formulations) qui ciblent exactement ces points ratés, du plus simple au plus exigeant.${step===6?' Conditions d’examen.':''}\nRéponds en JSON : {"qs":[…]}\n${qSchema(c.ue)}`,{tier:'default'});
  const qs=(r?.qs||[]).map(cleanQ).filter(Boolean);if(qs.length>=Math.min(3,N)){p.remed=p.remed||{};p.remed[step]={round,qs};if(!p.sections&&isLegacy(chap))Object.assign(p,legacyPack(chap),{remed:p.remed});await putPack(chap,p)}}
 catch(e){}REMED_BUSY=false;if(SES?.result)render()}
