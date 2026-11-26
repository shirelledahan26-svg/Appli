// Parcours fonctionnels : reprise v1, check-in, chapitre complet, remédiation, rechargement, copine, import, programme, IA simulée.
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
import {pathToFileURL} from 'node:url';import path from 'node:path';
const url=pathToFileURL(path.resolve('dist/index.html')).href;
const browser=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'  ✓ ':'  ✗ ')+m);if(!c)fails++};
async function newPage(time,{seed,mockAI}={}){const ctx=await browser.newContext({viewport:{width:1280,height:900}});const page=await ctx.newPage();await page.route(/fonts\.(googleapis|gstatic)\.com|cdnjs/,r=>r.abort());
 await page.clock.install({time:new Date(time)});const errors=[];page.on('pageerror',e=>errors.push(e.message));
 if(seed)await page.addInitScript(s=>{if(!sessionStorage.getItem('seeded')){localStorage.setItem('yoel-dcg-v2',s);sessionStorage.setItem('seeded','1')}},JSON.stringify(seed));
 if(mockAI)await page.addInitScript(mockAIScript);
 await page.goto(url);await page.waitForTimeout(400);return {ctx,page,errors}}
/* IA simulée : renvoie des JSON valides selon la demande */
function mockAIScript(){const course={sections:[{title:'Principe',text:'Texte de section un, assez long pour être lu.',check:{type:'vf',q:'Affirmation vraie ?',answer:true,explain:'Oui.'}},{title:'Suite',text:'Texte de section deux.',check:{type:'qcm',q:'Choix ?',choices:['A','B','C'],answer:1,explain:'B.'}}],fiche:'Fiche générée.',flashcards:[{front:'Q1',back:'R1'},{front:'Q2',back:'R2'}],doutes:[]};
 const q=i=>[{type:'qcm',q:'QCM '+i,choices:['x','y','z'],answer:2,explain:'z'},{type:'num',q:'Calcul '+i,answer:100+i,explain:'calc'},{type:'trous',q:'Le [[bilan]] '+i,explain:'bilan'},{type:'ecriture',q:'Écriture '+i,lines:[{compte:'607',libelle:'Achats',debit:1000,credit:0},{compte:'44566',libelle:'TVA',debit:200,credit:0},{compte:'401',libelle:'Fournisseur',debit:0,credit:1200}],explain:'e'},{type:'assoc',q:'Associe '+i,pairs:[{left:'a',right:'1'},{left:'b',right:'2'}],explain:'a1'},{type:'vf',q:'VF '+i,answer:false,explain:'faux'}][i%6];
 const ex={rappel:Array.from({length:8},(_,i)=>q(i)),app:Array.from({length:6},(_,i)=>q(i+1)),appro:Array.from({length:6},(_,i)=>q(i+2)),cas:{enonce:'Énoncé du cas',methode:'Méthode',questions:[q(0),q(1),q(3),{type:'redige',q:'Rédige',bareme:[{critere:'règle',points:2}],modele:'modèle'}]},eval:Array.from({length:7},(_,i)=>q(i))};
 const sample=async(prompt,o)=>{const t='Réponse simulée de Max.';o?.onText?.({text:t});return {text:t}};
 sample.json=async(prompt)=>{window.__lastPrompt=prompt;if(/Réponds en JSON : \{"sections"/.test(prompt))return course;if(/"rappel"/.test(prompt))return ex;if(/"qs"/.test(prompt))return {qs:[q(0),q(1),q(5),q(0),q(1),q(5),q(0),q(1)]};if(/"note"/.test(prompt))return {note:16,points:[{critere:'règle',obtenu:2,max:2}],erreurs:[],incertitudes:[],conseil:'ok'};if(/"ue":"UE9"/.test(prompt))return {ue:'UE7',code:null,chap:null,titre:'Le management stratégique',type:'cours',confiance:'haute',doutes:[]};return {}};
 sample.limits=async()=>({maxPromptBytes:262144});
 window.claude={use:async n=>n==='sample'?sample:null}}
/* Répond juste (ou faux) à la question affichée */
async function answer(page,right=true){return page.evaluate(right=>{const q=SES.result?null:SES.step<2?getPackSync(SES.chap).sections[SES.sec].check:SES.qs[SES.qi];if(!q)return 'none';
 const wrongNum=x=>Number(x)+7;
 if(q.type==='qcm'||q.type==='vf'){const v=q.type==='qcm'?String(right?q.answer:(q.answer+1)%q.choices.length):String(right?q.answer:!q.answer);ACT.pick(v)}
 else if(q.type==='num'){$('qa').value=String(right?q.answer:wrongNum(q.answer)).replace('.',',')}
 else if(q.type==='text'){$('qa').value=right?q.answer:'zzz'}
 else if(q.type==='trous'){document.querySelectorAll('.trou').forEach((e,i)=>{e.value=right?blanksOf(q.q)[i].split('|')[0]:'zzz'})}
 else if(q.type==='assoc'){document.querySelectorAll('.assoc').forEach((e,i)=>{e.value=right?String(i):String((i+1)%q.pairs.length)})}
 else if(q.type==='ecriture'){SES.ans=q.lines.map(l=>({compte:right?l.compte:'999',libelle:l.libelle,debit:String(l.debit),credit:String(l.credit)}))}
 else if(q.type==='redige'){$('qa').value='Ma réponse rédigée.'}
 return q.type},right)}
async function submit(page){await page.evaluate(()=>{if(SES.step<2)ACT.secCheck();else ACT.validate()});await page.waitForTimeout(30)}
async function doStep(page,right=true){const st=await page.evaluate(()=>SES.step);
 if(st===0){const n=await page.evaluate(()=>getPackSync(SES.chap).sections.length);for(let i=0;i<n;i++){const has=await page.evaluate(()=>!!getPackSync(SES.chap).sections[SES.sec].check);if(has){await answer(page,true);await submit(page)}if(i<n-1)await page.evaluate(()=>ACT.secNext())}await page.evaluate(()=>ACT.stepDone());return}
 if(st===1){await page.evaluate(()=>{$('reform').value='Je reformule le chapitre avec mes mots à moi.';ACT.ficheDone()});return}
 const N=await page.evaluate(()=>SES.qs.length);for(let i=0;i<N;i++){const t=await answer(page,right);await submit(page);if(!right){const pend=await page.evaluate(()=>SES.pending);if(!pend){await answer(page,false);await submit(page)}}await page.waitForTimeout(20);await page.evaluate(()=>ACT.nextq())}}

console.log('A. Reprise des données de la v1');
{const seed={xp:340,days:{'2026-11-23':{tasks:[{i:0,j:0,id:'0-0',name:'TVA et factures',subject:'Comptabilité',ue:'UE 9',stage:7,done:true},{i:1,j:0,id:'1-0',name:'Le contrat',subject:'Fondamentaux du droit',ue:'UE 1',stage:3,done:false},{i:2,j:0,id:'2-0',name:'PIB et croissance',subject:'Économie contemporaine',ue:'UE 5',stage:6,done:false,remediation:true}],checkin:{energy:'Bonne'},bilan:null,time:5400}},scores:{'0-0':{score:17,date:'2026-11-23',final:true}},errors:[{id:'1-0',q:'Q ?',answer:'x',solution:'s',expected:'oui',date:'2026-11-23'}],notes:{'0-0':'Mes notes TVA'},reviews:[{id:'0-0',date:'2026-11-24',interval:1,done:false}],history:[{id:'0-0',score:17,date:'2026-11-23',stage:6,ts:1}],settings:{name:'Yoel',check:20,sounds:false},trophies:{first_step:'2026-11-23'},coach:[{r:'u',t:'Salut'}],updatedAt:5};
 const {page,errors,ctx}=await newPage('2026-11-30T09:50:00',{seed});
 const r=await page.evaluate(()=>({xp:S.xp,v1ch:S.v2.ch['v1-0-0'],v1c:S.v2.ch['v1-1-0'],rev:S.v2.reviews.length,note:S.notes['v1-0-0'],orig:S.days['2026-11-23'].tasks.length,sounds:S.settings.sounds,check:S.settings.check,page,theme:S.settings.theme}));
 ok(r.xp===340,'XP conservés');ok(r.v1ch?.stage===7&&r.v1ch.final===17,'chapitre validé en v1 reconnu');ok(r.v1c?.stage===3,'étape en cours reprise');ok(r.rev===1,'révision v1 reprise');ok(r.note==='Mes notes TVA','notes reprises');ok(r.orig===3,'données v1 intactes (rollback possible)');ok(await page.evaluate(()=>peekState('v1-2-0').remed&&isOpen('v1-2-1')),'remédiation faite en v1 reprise');ok(r.sounds===false&&r.check===20,'réglages v1 conservés');ok(r.page==='checkin','check-in proposé le lundi matin');
 const lock=await page.evaluate(()=>[isOpen('v1-0-1'),isOpen('v1-1-1')]);ok(lock[0]&&!lock[1],'cadenas : chapitre suivant ouvert seulement après validation');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('B. Check-in, planning et chapitre complet (sans IA)');
{const {page,errors,ctx}=await newPage('2026-11-30T09:55:00');
 ok(await page.evaluate(()=>page==='checkin'),'écran de check-in');
 for(const a of ['energy|Bonne','fatigue|Légère','motivation|Forte','attention|Difficile'])await page.click(`[data-arg="${a}"]`);
 ok(await page.isVisible('text=Blocs de 15 min'),'« ce qui change » : blocs de 15 min');
 await page.click('text=Commencer ma journée');const p=await page.evaluate(()=>{const p=getPlan(planKey());return {b:p.b,n:p.queue.length,ues:p.ues,segs:p.segs.length}});ok(p.b===15&&p.n>10,'planning en blocs de 15 min ('+p.ues.join(', ')+')');
 await page.clock.setFixedTime(new Date('2026-11-30T10:01:00'));await page.evaluate(()=>render());
 await page.click('[data-act=startBlock] >> nth=0');await page.waitForTimeout(100);
 const s0=await page.evaluate(()=>({chap:SES.chap,step:SES.step,page}));ok(s0.page==='seance','séance ouverte sur '+s0.chap+' étape '+(s0.step+1));
 let guard=0;while(await page.evaluate(()=>!!SES&&peekState(SES.chap).stage<7)&&guard++<10){await doStep(page,true);await page.waitForTimeout(40)}
 const st=await page.evaluate(c=>({st:peekState(c),rev:S.v2.reviews.filter(r=>r.chap===c).length,xp:S.xp,modal:!!$('modal')}),s0.chap);
 ok(st.st.stage===7,'chapitre validé après les 7 étapes');ok(st.rev===5,'révisions J1 à J30 programmées');ok(st.xp>=180,'XP gagnés ('+st.xp+')');ok(st.modal,'fenêtre « chapitre validé »');
 await page.evaluate(()=>ACT.afterChapter());
 const L=await page.evaluate(()=>{const p=getPlan(planKey());const L=layout(p,true);return {done:p.queue.filter(itemDone).length,next:L.next&&L.next.chap}});ok(L.done>=7,'objectifs du planning cochés ('+L.done+')');
 /* rechargement */
 await page.evaluate(()=>{S.settings.theme='dark';save();applyTheme()});await page.reload();await page.waitForTimeout(300);
 const rl=await page.evaluate(c=>({st:peekState(c).stage,theme:document.documentElement.dataset.theme}),s0.chap);ok(rl.st===7&&rl.theme==='dark','rien ne se perd au rechargement, thème sombre gardé');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('C. Remédiation sans limite (échec à 15/20)');
{const {page,errors,ctx}=await newPage('2026-11-30T10:05:00');await page.evaluate(()=>{getPlan(planKey()).checkinSkipped=true;const c=chState('v1-2-0');c.stage=2;save();openChapter('v1-2-0')});await page.waitForTimeout(100);
 const q1=await page.evaluate(()=>SES.qs.map(q=>q.q).join('|'));await doStep(page,false);
 const r=await page.evaluate(()=>({res:SES.result,stage:peekState('v1-2-0').stage,att:peekState('v1-2-0').att}));ok(r.res&&!r.res.ok&&r.res.score<15,'note sous 15 : remédiation ('+r.res?.score+'/20)');ok(r.stage===2,'cadenas fermé');
 await page.evaluate(()=>ACT.retry());const q2=await page.evaluate(()=>SES.qs.map(q=>q.q).join('|'));ok(q1!==q2,'nouveau quiz différent');
 await doStep(page,true);ok(await page.evaluate(()=>peekState('v1-2-0').stage===3),'réussite au nouvel essai : étape suivante ouverte');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('D. Replanification automatique');
{const {page,errors,ctx}=await newPage('2026-11-30T09:00:00');const r=await page.evaluate(()=>{const dk=planKey();S.v2.plans[dk]=makePlan(dk,{energy:'Bonne',fatigue:'Légère',motivation:'Bonne',attention:'Correcte',at:Date.now()});save();return getPlan(dk).segs});
 await page.clock.setFixedTime(new Date('2026-11-30T11:05:00'));const L=await page.evaluate(()=>{const p=getPlan(planKey());const L=layout(p,true);return {next:L.next.pos,slid:L.slid.length,over:L.over.length,pm:L.rows.filter(r=>r.half==='pm').map(r=>r.it?.ue)}});
 ok(L.next===2,'objectif raté glissé sur le créneau suivant (11h00)');ok(L.slid>0,'message de glissement');ok(L.over>=1,'surplus reporté à la prochaine journée');ok(new Set(L.pm.filter(Boolean)).size<=2&&!L.pm.includes(r[0].ue),'l’après-midi garde ses UE ('+[...new Set(L.pm)].join(',')+')');
 await page.evaluate(()=>go('journee'));ok(await page.isVisible('text=a glissé'),'message court et sans reproche affiché');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('E. Volet copine et bilan du soir');
{const {page,errors,ctx}=await newPage('2026-11-30T17:58:00');await page.evaluate(()=>{getPlan(planKey()).checkinSkipped=true;save();go('copine')});
 await page.fill('#cpNew','2468');await page.click('text=Enregistrer le code');await page.fill('#cpMsg','Encore un chapitre et le resto est pour cette semaine.');await page.click('text=Programmer');
 await page.fill('#rwX','Resto');await page.click('button:has-text("Ajouter")');await page.click('text=Fermer la section');
 const hidden=await page.evaluate(()=>!document.body.innerText.includes('le resto est pour'));ok(hidden,'message caché à Yoel avant l’heure');
 await page.evaluate(()=>go('copine'));ok(await page.isVisible('#cpCode'),'section protégée par le code');await page.fill('#cpCode','0000');await page.click('text="Entrer"');ok(await page.isVisible('#cpCode'),'mauvais code refusé');
 await page.evaluate(()=>go('bilan'));await page.waitForTimeout(100);await page.evaluate(()=>render());ok(await page.isVisible('text=Un message pour toi'),'message reçu en fin de journée');ok(await page.isVisible('text=Récompense réelle'),'récompense réelle visible avec sa progression');
 ok(await page.isVisible('text=Mini-quiz'),'mini-quiz obligatoire sur journée ratée');ok(await page.isDisabled('[data-act=endDay]'),'« Terminer » bloqué tant que le quiz n’est pas rempli');
 for(const k of ['comprehension','memorisation','methode','attention','temps'])await page.click(`[data-arg="${k}|${k==='attention'?2:0}"]`);await page.click('[data-act=endDay]');
 const b=await page.evaluate(()=>{const p=getPlan(planKey());return {bil:!!p.bilan,att:p.bilan.causes.attention}});ok(b.bil&&b.att===2,'bilan enregistré');
 const nb=await page.evaluate(()=>{const dk='2026-12-01';return blockMinFor(null,dk)});ok(nb===15,'cause « attention » la veille : blocs de 15 min le lendemain');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('F. Import d’un texte collé (sans IA) et programme officiel');
{const {page,errors,ctx}=await newPage('2026-12-02T14:00:00');await page.evaluate(()=>go('import',{ue:'UE7'}));
 await page.fill('#pasteTxt','Le management stratégique.\n\nLa stratégie désigne les choix à long terme d’une organisation pour atteindre ses objectifs.\n\nLe diagnostic externe repère les opportunités et menaces de l’environnement.');await page.click('text=Ajouter ce texte');await page.waitForTimeout(150);
 const st=await page.evaluate(()=>S.v2.imports[0].status);ok(st==='manual','sans IA : rangement manuel proposé');
 await page.fill('input[placeholder^="Ex. : Les opérations"]','Le management stratégique');await page.locator('input[placeholder^="Ex. : Les opérations"]').dispatchEvent('change');await page.click('text=Valider le rangement');await page.waitForTimeout(200);
 const ch=await page.evaluate(()=>{const l=chaptersOf('UE7');return {n:l.length,t:l[0]?.title,sec:getPackSync(l[0]?.id)?.sections?.length}});ok(ch.n===1&&ch.sec>=1,'chapitre créé et cours rangé ('+ch.t+')');
 const prog=`ANNEXE 1\nUE 9 – Comptabilité\n170 heures\n1. Le cadre comptable (20 heures)\n1.1 Le rôle de la comptabilité\n- l'information comptable\n1.2 Les principes comptables\n2. Les opérations courantes (40 heures)\n2.1 Les achats et les ventes\n- facture, TVA\n2.2 La TVA\n2.3 Les opérations de trésorerie\n3. Les travaux d'inventaire\n3.1 Les amortissements\nUE 10 – Comptabilité approfondie\n1.1 Autre`;
 await page.evaluate(t=>{go('import',{ue:'UE9',kind:'programme'});addImport({name:'annexe1.txt',type:'text',text:t})},prog);await page.waitForTimeout(200);
 await page.evaluate(()=>{const x=S.v2.imports.find(i=>i.name==='annexe1.txt');x.kind='programme';x.status='proposed';render();return ACT.progParse(x.id)});await page.waitForTimeout(200);
 ok(await page.isVisible('text=Programme officiel · à valider'),'programme lu, à valider');await page.click('text=Valider le programme');
 const pr=await page.evaluate(()=>({items:S.v2.prog.UE9.items.map(i=>i.code+' '+i.title),hours:S.v2.prog.UE9.hours,list:chaptersOf('UE9').map(c=>c.id+'|'+(c.code||''))}));
 ok(pr.items.length===6&&pr.hours===170,'6 sous-thèmes et 170 h extraits');ok(pr.list.some(x=>x.startsWith('v1-0-0|2.')),'chapitre v1 « TVA » rattaché à un sous-thème ('+pr.list.join(' ')+')');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('G. Avec Max (IA simulée) : cours généré, exercices variés, chat, cas rédigé');
{const {page,errors,ctx}=await newPage('2026-11-30T10:10:00',{mockAI:true});
 await page.evaluate(()=>{chState('v1-2-0').stage=7;chState('v1-2-1').stage=7;S.v2.prog.UE5={loaded:'x',hours:165,parts:[{n:1,title:'P1'}],items:[{code:'1.1',part:1,title:'Les agents économiques',notions:['ménages']}]};getPlan(planKey()).checkinSkipped=true;save()});
 await page.evaluate(()=>openChapter('UE5-1.1'));await page.waitForTimeout(300);
 const g=await page.evaluate(()=>({sec:getPackSync('UE5-1.1')?.sections?.length,ai:getPackSync('UE5-1.1')?.ai,page}));ok(g.sec===2&&g.ai,'cours rédigé par Max, marqué « généré par IA »');ok(await page.isVisible('text=Généré par IA, à vérifier'),'mention visible');
 let guard=0;while(await page.evaluate(()=>!!SES&&peekState('UE5-1.1').stage<7)&&guard++<10){await doStep(page,true);await page.waitForTimeout(80)}
 ok(await page.evaluate(()=>peekState('UE5-1.1').stage===7),'chapitre généré fait de bout en bout (QCM, calcul, trous, écriture, associations, vrai/faux, cas rédigé)');
 await page.evaluate(()=>{closeModal();go('max')});await page.fill('#ask','Explique la TVA');await page.press('#ask','Enter');await page.waitForTimeout(200);ok(await page.isVisible('text=Réponse simulée de Max'),'chat avec Max');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

console.log('H. Passer en remédiation après deux échecs à l’évaluation finale');
{const {page,errors,ctx}=await newPage('2026-11-30T10:05:00');await page.evaluate(()=>{const dk=planKey();S.v2.plans[dk]=makePlan(dk,{energy:'Bonne',fatigue:'Légère',motivation:'Bonne',attention:'Correcte',at:Date.now()});chState('v1-1-0').stage=6;const real=ueScore;ueScore=ue=>ue==='UE1'?1e9:real(ue,dk);S.v2.plans[dk]=makePlan(dk,getPlan(dk).checkin);ueScore=real;save();openChapter('v1-1-0')});await page.waitForTimeout(100);
 await doStep(page,false);ok(await page.evaluate(()=>!document.querySelector('[data-act=remediate]')),'pas de bouton après un seul échec');
 await page.evaluate(()=>ACT.retry());await doStep(page,false);ok(await page.isVisible('[data-act=remediate]'),'bouton « Passer en remédiation » après deux échecs');
 ok(!(await page.evaluate(()=>isOpen('v1-1-1'))),'chapitre suivant encore fermé avant le clic');
 await page.click('[data-act=remediate]');await page.waitForTimeout(100);
 const r=await page.evaluate(()=>{const p=getPlan(planKey());return {open:isOpen('v1-1-1'),remed:peekState('v1-1-0').remed,stage:peekState('v1-1-0').stage,page,todayRemed:p.queue.filter(it=>it.chap==='v1-1-0'&&!itemDone(it)).length,todayNext:p.queue.some(it=>it.chap==='v1-1-1'),cur:curOf('UE1')?.id}});
 ok(r.open,'chapitre suivant ouvert');ok(r.remed&&r.stage===6,'chapitre gardé à valider (étape 7)');ok(r.todayRemed===0&&r.todayNext,'planning du jour : le chapitre suivant prend sa place');ok(r.cur==='v1-1-1','Parcours : le chapitre suivant devient le chapitre en cours');ok(r.page==='journee','retour à la journée');
 const nx=await page.evaluate(()=>makePlan('2026-12-01',null).queue.filter(it=>it.ue==='UE1').map(it=>it.chap)[0]);ok(nx===undefined||nx==='v1-1-0','le chapitre en remédiation revient dans une prochaine journée ('+nx+')');
 await page.evaluate(()=>{CHAPVIEW='v1-1-0';go('chapitre')});ok(await page.isVisible('text=En remédiation'),'statut visible sur le chapitre');
 await page.evaluate(()=>{PARC_UE='UE1';go('parcours')});ok(await page.isVisible('text=En remédiation · évaluation finale à revalider'),'statut visible dans le Parcours');
 await page.evaluate(()=>openChapter('v1-1-0'));await page.waitForTimeout(100);await doStep(page,true);ok(await page.evaluate(()=>peekState('v1-1-0').stage===7&&!peekState('v1-1-0').remed),'validé plus tard : la remédiation est levée');
 ok(!errors.length,'aucune erreur JS '+errors.join(' | '));await ctx.close()}

await browser.close();console.log(fails?`\n${fails} échec(s)`:'\nTout passe.');process.exit(fails?1:0);
