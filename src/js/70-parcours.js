/* ============ Parcours, chapitre, import des ressources, programme officiel ============ */
let PARC_UE=null,CHAPVIEW=null;
function ueTitle(ue){return S.v2.prog[ue]?.title||ueById(ue)?.title||ue}
function ueHours(ue){return S.v2.prog[ue]?.hours||ueById(ue)?.hours||null}
/* Calendrier annuel : jalons par chapitre jusqu’à mai, le dernier mois pour les annales */
function ueCalendar(ue){const list=chaptersOf(ue);const rem=list.filter(c=>!isValidated(c.id));if(!rem.length)return [];const end=addDays(examDate(),-30);const days=studyDaysUntil(end);
 const tot=UES.reduce((a,u)=>a+(ueHours(u.id)||100)*(1-ueShare(u.id)),0)||1;const share=(ueHours(ue)||100)*(1-ueShare(ue))/tot;const ueDays=Math.max(1,days*share);const perDay=rem.length/ueDays;
 const out=[];let d=nextStudyDay(NOW()),k=0,acc=0,lastMonth=null;const doneBefore=list.length-rem.length;
 while(d<end&&k<400){if(isStudyDay(d)){acc+=perDay}const nd=addDays(d,1);if(nd.getMonth()!==d.getMonth()){const n=Math.min(rem.length,Math.floor(acc));if(n>0&&n!==lastMonth){out.push({date:new Date(d),n:doneBefore+n});lastMonth=n}}d=nd;k++}
 return out}
const MONTHS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
VIEWS.parcours=()=>{const ue=PARC_UE=PARC_UE||planUE()||'UE9';const u=ueById(ue);const list=chaptersOf(ue);const prog=S.v2.prog[ue];
 const val=list.filter(c=>isValidated(c.id)).length,open=list.filter(c=>isOpen(c.id)).length;const empty=list.filter(c=>!hasPack(c.id)).length;
 const cur=list.find(c=>!isValidated(c.id)&&isOpen(c.id));const cal=ueCalendar(ue);const h=ueHours(ue);
 const nodes=[];list.forEach((c,i)=>{const st=peekState(c.id);const ok=st.stage>=7;const isCur=c===cur;const lockd=!isOpen(c.id);const has=hasPack(c.id);
  const sub=ok?`Validé · évaluation finale ${fr1(st.final||PASS)} / 20`:isCur?`En cours · étape ${Math.min(st.stage,6)+1} sur 7`:lockd?(i>0&&!isValidated(list[i-1].id)&&list[i-1]===cur?`S’ouvre à 15/20 à l’évaluation finale du chapitre ${i}`:'Verrouillé'):st.stage>0?`Étape ${st.stage+1} sur 7`:'Ouvert';
  nodes.push(`<div class="node ${ok?'ok':isCur?'cur':lockd?'lock':''}"><span class="ic" style="color:${ok?'#F5EFE3':isCur?'var(--gold-ink)':'var(--muted)'}">${ok?ic('check'):isCur?ic('play'):lockd?ic('lock'):ic('play')}</span><div class="stack" style="--gap:6px;padding-top:6px"><button class="ti" data-act="chapView" data-arg="${attr(c.id)}"><small>Ch. ${i+1}${c.code?' · '+esc(c.code):''}</small>${esc(c.title)}</button><div class="small muted">${sub}${!has&&!ok?` · <span style="color:var(--gold-ink)">vide : ${aiAvailable()?'Max le rédigera, ou importe ton cours':'importe ton cours'}</span>`:''}${c.legacy?' · chapitre de la v1':''}</div>${isCur?stepCard(c):''}</div></div>`);
  const j=cal.find(x=>x.n===i+1);if(j&&!ok)nodes.push(`<div class="node jalon"><span class="ic" style="color:var(--gold)"><svg viewBox="0 0 24 24" width="34" height="34"><path d="M12 2l10 10-10 10L2 12z" fill="currentColor"/></svg></span><div class="stack" style="--gap:4px;padding-top:12px"><div class="h3">Jalon · fin ${MONTHS[j.date.getMonth()]}</div><div class="small muted">Chapitres 1 à ${j.n} validés pour rester dans le calendrier de mai</div></div></div>`)});
 $('view').innerHTML=`<div class="uetabs" role="group" aria-label="UE de 1re année">${UES.map(x=>`<button class="uetab" data-act="parcUE" data-arg="${x.id}" aria-pressed="${x.id===ue}">${x.id}</button>`).join('')}</div>
 <div class="uetabs"><span class="eyebrow" style="margin-right:6px">2e année · 2028</span>${UES2.map(x=>`<span class="uetab locked" title="Structure seulement, contenu prévu en 2e année">${ic('lock')}${x}</span>`).join('')}</div>
 <div class="row between" style="align-items:flex-end"><div class="stack" style="--gap:8px"><div class="eyebrow">Session mai – juin ${u.session}${h?` · ${h} h officielles`:''}</div><h1 class="h1">${esc(ue)} · ${esc(ueTitle(ue))}</h1></div><div class="stack" style="--gap:8px;min-width:240px"><span class="small" style="font-weight:600;text-align:right">${val} chapitre${val>1?'s':''} validé${val>1?'s':''} · ${open} en tout ouvert${open>1?'s':''}</span><div class="bar gold"><i style="width:${list.length?val/list.length*100:0}%"></i></div></div></div>
 ${!prog?`<div class="card gold flat tight"><div class="row" style="--gap:12px;flex-wrap:nowrap;align-items:flex-start">${ic('file')}<div class="stack" style="--gap:6px"><b>Structure officielle 2025 à charger : ${esc(u.struct)}.</b><span class="small">Importe l’annexe 1 du programme (PDF du ministère) : l’appli lit les parties et sous-thèmes, tu valides, et chaque chapitre devient un sous-thème officiel. Les chapitres de la v1 y sont rattachés.</span><div class="row"><button class="btn" data-act="importProg" data-arg="${ue}">${ic('upload')}Charger le programme</button><a class="btn link" href="https://www.enseignementsup-recherche.gouv.fr/sites/default/files/annexe-1-programme-des-unit-s-d-enseignement-du-dipl-me-de-comptabilit-et-de-gestion-dcg--37751.pdf" target="_blank" rel="noopener">Annexe 1 ${ic('ext')}</a></div></div></div></div>`:''}
 ${empty?`<p class="small muted">${empty} chapitre${empty>1?'s':''} encore vide${empty>1?'s':''} dans cette UE. ${aiAvailable()?'Max les rédige au moment où tu y arrives (mention « généré par IA, à vérifier »).':'Importe tes cours pour les remplir.'}</p>`:''}
 ${list.length?`<div class="path">${nodes.join('')}</div>`:`<div class="card"><p>Aucun chapitre pour l’instant dans cette UE.</p><div class="row"><button class="btn primary" data-act="importProg" data-arg="${ue}">Charger le programme</button><button class="btn" data-act="importFor" data-arg="${ue}">Importer un cours</button></div></div>`}`};
function planUE(){const p=S.v2.plans[planKey()];const L=p?layout(p,planKey()===todayKey()):null;return L?.next?.ue||p?.ues?.[0]}
function stepCard(c){const st=peekState(c.id);const s=Math.min(st.stage,6);
 return `<div class="card" style="margin-top:12px;max-width:820px"><div class="steplist">${STEPS.map((l,i)=>{const ok=i<st.stage,cur=i===s,lk=i>s;const best=st.best?.[i];const right=ok?(i>=2&&best!=null?`<span class="small num">${fr1(best)} / 20</span>`:'<span class="small muted">Validé</span>'):cur?`<span class="small" style="color:var(--gold-ink);font-weight:600">En cours${st.att?.[i]?` · essai ${st.att[i]+1}`:''}</span>`:i===s+1&&s>=2?`<span class="small muted">15/20 à l’étape ${s+1}</span>`:'';
  return `<div class="st ${cur?'cur':''} ${lk?'lock':''}">${ok?`<span class="dot done" style="width:28px;height:28px;color:#F5EFE3">${ic('check')}</span>`:cur?`<span class="dot now" style="width:28px;height:28px;font-weight:700;color:var(--gold-ink)">${i+1}</span>`:`<span style="color:var(--muted);display:grid;place-items:center">${ic('lock')}</span>`}<span style="font-weight:${cur||ok?600:400}">${i+1}. ${esc(l)}</span>${right}</div>`}).join('')}</div>
 <div class="row"><button class="btn primary" data-act="openChapter" data-arg="${attr(c.id)}">${ic('play')}${st.stage?`Reprendre l’étape ${s+1}`:'Commencer'}</button><button class="btn" data-act="fichePdf" data-arg="${attr(c.id)}">${ic('download')}Fiche PDF</button></div></div>`}
ACT.parcUE=u=>{PARC_UE=u;render()};
ACT.chapView=id=>{CHAPVIEW=id;go('chapitre')};
ACT.importFor=ue=>go('import',{ue});
ACT.importProg=ue=>go('import',{ue,kind:'programme'});
RAILS.parcours=()=>{const ue=PARC_UE||'UE9';const cur=chaptersOf(ue).find(c=>!isValidated(c.id)&&isOpen(c.id));return chapterRail(cur,ue)};
function ring(p){const r=40,C=2*Math.PI*r;return `<div class="ring"><svg viewBox="0 0 96 96" width="96" height="96"><circle cx="48" cy="48" r="${r}" fill="none" stroke="var(--track)" stroke-width="9"/><circle cx="48" cy="48" r="${r}" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" stroke-dasharray="${C*p} ${C}" transform="rotate(-90 48 48)" style="color:var(--g-ink)"/></svg><b>${Math.round(p*100)}%</b></div>`}
function chapterRail(c,ue){if(!c)return `<div class="card"><div class="eyebrow">Cette UE</div><p class="small muted">Tous les chapitres disponibles sont validés, ou aucun n’est encore ouvert.</p><button class="btn" data-act="importFor" data-arg="${ue}">${ic('upload')}Importer un cours</button></div>`;
 const pk=S.v2.packIndex[c.id];const p=getPackSync(c.id);const srcs=p?.sources||[];const an=targetedAnnales(c);
 return `<div class="card"><div class="eyebrow">Ce chapitre</div><div class="row" style="--gap:18px;flex-wrap:nowrap">${ring(mastery(c.id))}<div><b>Maîtrise estimée</b><p class="small muted">D’après tes évaluations, jamais d’après le temps passé.</p></div></div></div>
 <div class="card"><div class="eyebrow">Cours de ce chapitre</div>${srcs.map(s=>`<div class="file">${ic('file','g')}<div><b>${esc(s.name)}</b><div class="tiny muted">${esc(s.kind)}${s.pages?' · '+s.pages+' pages':''}</div></div></div>`).join('')}
 ${c.legacy?`<div class="file">${ic('file','g')}<div><b>Contenu de la v1</b><div class="tiny muted">8 chapitres de démonstration</div></div></div>`:''}
 ${p?.ai?`<div class="file">${ic('sparkle','g')}<div><b>Compléments rédigés par Max</b><div class="tiny muted">Généré par IA, à vérifier</div></div></div>`:''}
 ${!srcs.length&&!c.legacy&&!p?.ai?'<p class="small muted">Aucun contenu pour l’instant.</p>':''}
 <button class="btn wide" data-act="importChap" data-arg="${attr(c.id)}">${ic('upload')}Importer un cours</button><p class="tiny muted" style="text-align:center">PDF, photo, capture d’écran ou texte copié</p></div>
 <div class="card"><div class="eyebrow">Annales ciblées</div>${an.length?`<div class="list">${an.map(a=>`<div class="li"><a href="${attr(a.url)}" target="_blank" rel="noopener" style="font-weight:600">${a.year} · ${esc(a.dossier)}</a>${ic('ext')}</div>`).join('')}</div>`:`<p class="small muted">Importe des sujets d’annales (Annales › importer un sujet) : Max relève les dossiers, et ceux de ce chapitre s’affichent ici.</p><a class="btn link" href="${FICHEBEN}" target="_blank" rel="noopener">Annales FicheBEN ${ic('ext')}</a>`}</div>`}
ACT.importChap=id=>{const c=chapter(id);go('import',{ue:c.ue,chap:id})};
function targetedAnnales(c){const A=S.v2.annales[c.ue]?.analyses||{};const out=[];Object.entries(A).forEach(([y,an])=>{(an.dossiers||[]).forEach(d=>{if((d.codes||[]).includes(c.code)||(d.notions||[]).some(n=>c.title&&norm(c.title).includes(norm(n).slice(0,12))))out.push({year:y,dossier:d.titre||'Dossier',url:annaleLink(c.ue,y,'sujet')})})});return out.slice(0,5)}
/* ---------- Vue d’un chapitre : relire, écouter, notes, s’entraîner ---------- */
VIEWS.chapitre=()=>{const c=chapter(CHAPVIEW);if(!c){go('parcours');return}const st=peekState(c.id);const p=getPackSync(c.id);
 getPack(c.id).then(x=>{if(x&&!p&&page==='chapitre')render()});
 $('view').innerHTML=`<div class="crumbs"><a href="#" data-act="go" data-arg="parcours">${esc(c.ue)} ${esc(ueTitle(c.ue))}</a><span>›</span><b>${esc(c.title)}</b></div>
 <div class="row between" style="align-items:flex-end"><h1 class="h1" style="font-size:clamp(2rem,4vw,3rem)">${esc(c.title)}</h1>${st.stage>=7?`<span class="pill green">${ic('check')}Validé · ${fr1(st.final||PASS)}/20</span>`:isOpen(c.id)?`<span class="pill gold">Étape ${Math.min(st.stage,6)+1} sur 7</span>`:`<span class="pill">${ic('lock')}Verrouillé</span>`}</div>
 ${c.notions?.length?`<p class="small muted">Notions officielles : ${esc(c.notions.join(' · '))}</p>`:''}
 <div class="row">${isOpen(c.id)&&st.stage<7?`<button class="btn primary" data-act="openChapter" data-arg="${attr(c.id)}">${ic('play')}${st.stage?'Reprendre':'Commencer'}</button>`:''}${st.stage>=7?`<button class="btn" data-act="practice" data-arg="${attr(c.id)}">${ic('repeat')}S’entraîner (sans toucher à la validation)</button>`:''}<button class="btn" data-act="fichePdf" data-arg="${attr(c.id)}">${ic('download')}Fiche PDF</button><button class="btn" data-act="importChap" data-arg="${attr(c.id)}">${ic('upload')}Importer</button>${aiAvailable()&&!p?.sections?.length?`<button class="btn" data-act="genCourse" data-arg="${attr(c.id)}">${ic('sparkle')}Max rédige le cours</button>`:''}</div>
 ${p?.sections?.length?`<div class="card"><div class="row between"><h2 class="h3">Le cours</h2>${aiBadge(p)}</div>${p.sections.map((s,i)=>`<details class="d" ${i===0?'open':''}><summary>${esc(s.title||'Section '+(i+1))}</summary><div class="prose small" style="margin-top:10px">${esc(s.text)}</div><button class="btn link" data-act="speakText" data-arg="${attr(s.text)}">${ic('speaker')}Écouter</button></details>`).join('')}${p.doutes?.length?`<p class="small muted">Points dont Max n’est pas sûr : ${esc(p.doutes.join(' ; '))}</p>`:''}</div>
 <div class="card"><h2 class="h3">Fiche</h2><div class="prose small">${esc(p.fiche||'')}</div></div>`:'<div class="card"><p class="muted">Pas encore de contenu pour ce chapitre.</p></div>'}
 <div class="card"><h2 class="h3">Mes notes</h2><textarea id="chapnotes" data-chg="chapNotes" placeholder="Tes notes et surlignages personnels">${esc(S.notes[c.id]||'')}</textarea></div>`};
RAILS.chapitre=()=>{const c=chapter(CHAPVIEW);return c?chapterRail(c,c.ue):''};
ACT.speakText=t=>speak(t);
ACT.chapNotes=v=>{S.notes[CHAPVIEW]=v;save();toast('Notes enregistrées.')};
ACT.practice=async id=>{const ok=await ensureReady(id,2);if(!ok)return;openSession(id,{b:25});SES.step=2;SES.practice=true;setupQs();render();toast('Entraînement : la validation du chapitre ne change pas.')};
/* ---------- Import des ressources ---------- */
const KINDS=[['cours','Cours'],['exercices','Exercices'],['corriges','Corrigés'],['fiche','Fiche'],['sujet','Sujet d’annales'],['programme','Programme officiel (annexe 1)']];
let IMP_CTX={};
VIEWS.import=arg=>{if(arg)IMP_CTX=arg;const q=S.v2.imports.filter(x=>x.status!=='filed'&&x.status!=='ignored');const done=S.v2.imports.filter(x=>x.status==='filed').slice(-8).reverse();
 const ctx=IMP_CTX.chap?`pour « ${chapName(IMP_CTX.chap)} »`:IMP_CTX.ue?`pour l’${IMP_CTX.ue}`:'';
 $('view').innerHTML=`<div class="stack" style="--gap:10px"><div class="eyebrow">Importer ${esc(ctx)}</div><h1 class="h1">Tes ressources</h1><p class="lead">Cours, exercices, corrigés, fiches, sujets de ton école. Max lit chaque fichier une seule fois et propose l’UE et le sous-thème ; rien n’est rangé sans ta validation.</p></div>
 ${IMP_CTX.kind==='programme'?`<div class="card gold flat tight"><b>Programme officiel.</b><span class="small">Dépose le PDF de l’annexe 1 (arrêté du 4 août 2025), ou colle son texte. L’appli en tire les parties et sous-thèmes de chaque UE, puis tu valides.</span></div>`:''}
 <div class="drop" id="drop">${ic('upload','g')}<b>Glisse ici tes PDF, photos ou captures d’écran</b><span class="small muted">Plusieurs fichiers à la fois. Ou :</span><label class="btn primary">${ic('file')}Choisir des fichiers<input type="file" multiple accept="application/pdf,image/*,.txt,.md" class="sr" data-chg="pickFiles"></label></div>
 <div class="card tight"><label class="f">Ou colle du texte<textarea id="pasteTxt" placeholder="Copie ici un cours, un énoncé, un corrigé…"></textarea></label><div class="row"><button class="btn" data-act="pasteAdd">${ic('plus')}Ajouter ce texte</button></div></div>
 ${q.length?`<h2 class="h3">À ranger (${q.length})</h2>${q.map(impCard).join('')}`:''}
 ${done.length?`<details class="d"><summary>Déjà rangés (${S.v2.imports.filter(x=>x.status==='filed').length})</summary>${done.map(x=>`<div class="li row between"><span>${esc(x.name)}</span><span class="small muted">${esc(x.ue||'')} · ${esc(chapName(x.chap)||KINDS.find(k=>k[0]===x.kind)?.[1]||'')}</span></div>`).join('')}</details>`:''}`;
 AFTER.push(bindDrop)};
RAILS.import=()=>`<div class="card"><div class="eyebrow">Comment ça marche</div><ol class="small" style="margin:0;padding-left:18px;display:grid;gap:8px"><li>Lecture : texte du PDF, ou lecture des photos par Max.</li><li>Proposition : UE, partie, sous-thème et type.</li><li>Tu valides ou corriges en un geste.</li><li>Max transforme : sections, fiche, flashcards, exercices. Tes exercices et corrigés passent avant ceux générés.</li></ol></div>
 <div class="card tight"><div class="eyebrow">Ordre conseillé</div><p class="small">${ORDER_IMPORT.join(', ')} — une UE à la fois : chaque import consomme du quota Claude.</p></div>
 <div class="card tight"><div class="eyebrow">Confidentialité</div><p class="small muted">L’analyse d’un fichier importé n’est faite que par Claude, jamais par un moteur gratuit externe. Sans IA, les fichiers attendent et tu peux les ranger à la main.</p></div>`;
function bindDrop(){const d=$('drop');if(!d)return;['dragenter','dragover'].forEach(e=>d.addEventListener(e,x=>{x.preventDefault();d.classList.add('over')}));['dragleave','drop'].forEach(e=>d.addEventListener(e,x=>{x.preventDefault();d.classList.remove('over')}));d.addEventListener('drop',x=>handleFiles([...x.dataTransfer.files]))}
document.addEventListener('paste',e=>{if(page!=='import')return;const files=[...(e.clipboardData?.files||[])];if(files.length){e.preventDefault();handleFiles(files)}});
ACT.pickFiles=(_,el)=>handleFiles([...el.files]);
ACT.pasteAdd=()=>{const t=$('pasteTxt').value.trim();if(t.length<20){toast('Colle un texte un peu plus long.');return}addImport({name:'Texte collé · '+t.slice(0,40).replace(/\s+/g,' ')+'…',type:'text',text:t})};
async function handleFiles(files){for(const f of files){if(f.size>40e6){toast(f.name+' : fichier trop lourd (40 Mo maximum).');continue}
  if(/pdf/i.test(f.type)||/\.pdf$/i.test(f.name)){toast('Lecture de '+f.name+'…');try{const r=await readPdf(f);addImport({name:f.name,type:'pdf',text:r.text,pages:r.pages,scans:r.scans},r.images)}catch(e){toast('PDF illisible ici : '+f.name);addImport({name:f.name,type:'pdf',text:'',pages:0,unread:true})}}
  else if(/^image\//.test(f.type))addImport({name:f.name,type:'image',text:''},[f]);
  else if(/text|markdown/.test(f.type)||/\.(txt|md)$/i.test(f.name))addImport({name:f.name,type:'text',text:await f.text()});
  else toast('Format non pris en charge : '+f.name)}}
const IMG_CACHE={};
async function addImport(o,images){const id=uid();const rec={id,name:o.name,type:o.type,pages:o.pages||0,status:'read',at:Date.now(),ue:IMP_CTX.ue||null,chap:IMP_CTX.chap||null,kind:IMP_CTX.kind||null,chars:(o.text||'').length,scans:o.scans||0};
 if(images?.length)IMG_CACHE[id]=images;
 S.v2.imports.push(rec);save();await putBlob('src_'+id,{text:o.text||''});
 if(images?.length&&!(o.text||'').trim()){rec.status=AI&&AIimg?'toread':'waiting'}
 render();if(aiAvailable({personal:true})&&rec.status!=='waiting')analyseImport(id);else if(!aiAvailable({personal:true}))rec.status=rec.status==='toread'?'waiting':'manual';save();render()}
/* pdf.js (cdnjs) pour extraire le texte ; pages scannées rendues en images pour Max */
let PDFJS=null;
function loadPdfJs(){if(PDFJS)return PDFJS;PDFJS=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{try{window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';res(window.pdfjsLib)}catch(e){rej(e)}};s.onerror=rej;document.head.append(s)});return PDFJS}
async function readPdf(file){const lib=await loadPdfJs();const buf=await file.arrayBuffer();const doc=await lib.getDocument({data:buf}).promise;let text='';const images=[];let scans=0;
 for(let i=1;i<=doc.numPages;i++){const pg=await doc.getPage(i);const tc=await pg.getTextContent();let last=null,line='';const lines=[];tc.items.forEach(it=>{const y=Math.round(it.transform[5]);if(last!==null&&Math.abs(y-last)>3){lines.push(line);line=''}line+=it.str+(it.hasEOL?'':'');last=y});lines.push(line);const t=lines.join('\n').replace(/[ \t]+/g,' ').trim();
  if(t.length<40&&images.length<12){scans++;try{const vp=pg.getViewport({scale:1.6});const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;images.push(await new Promise(r=>cv.toBlob(r,'image/jpeg',.85)))}catch{}}
  text+=`\n\n[Page ${i}]\n`+t}
 return {text:text.trim(),pages:doc.numPages,images,scans}}
async function analyseImport(id){const rec=S.v2.imports.find(x=>x.id===id);if(!rec)return;rec.status='analysing';render();
 let src=(await getBlob('src_'+id))?.text||'';
 try{const imgs=IMG_CACHE[id];if(imgs?.length&&AI&&AIimg){const lim=await AI.limits().catch(()=>null);const max=lim?.images?.maxCount||5;let out=src;
   for(let i=0;i<imgs.length;i+=max){const t=await ask('Transcris fidèlement le texte de ces pages de cours ou d’exercices de DCG (titres, tableaux en lignes, calculs). Mets [?] sur chaque passage illisible. Ne commente pas.',{images:imgs.slice(i,i+max),personal:true,tier:'default'});if(t)out+='\n'+t}
   src=out.trim();await putBlob('src_'+id,{text:src});delete IMG_CACHE[id]}
  rec.chars=src.length;rec.doubts=(src.match(/\[\?\]/g)||[]).length;
  if(rec.kind==='programme'||/annexe\s*1|programme des unit/i.test(src.slice(0,3000))){rec.kind='programme';rec.status='proposed';rec.proposal={kind:'programme'};save();render();return}
  const progList=UES.map(u=>{const p=S.v2.prog[u.id];return `${u.id} ${ueTitle(u.id)}`+(p?': '+p.items.map(i=>i.code+' '+i.title).join(' | '):'')}).join('\n');
  const r=await askJSON(`Tu ranges une ressource de DCG importée par un étudiant.\nUE de 1re année et sous-thèmes connus :\n${progList}\nChapitres existants : ${allChapters().map(c=>c.id+' = '+c.ue+' '+c.title).join(' ; ').slice(0,6000)}\n\nDébut du document « ${rec.name} » :\n${src.slice(0,12000)}\n\nRéponds en JSON : {"ue":"UE9","code":"code du sous-thème ou null","chap":"id d’un chapitre existant ou null","titre":"titre de chapitre proposé si aucun ne correspond","type":"cours|exercices|corriges|fiche|sujet","annee":année si sujet d’annales sinon null,"confiance":"haute|moyenne|faible","doutes":["passage illisible ou douteux à faire vérifier"]}`,{personal:true,tier:'quick'});
  rec.proposal=r||{};rec.ue=rec.ue||r?.ue||null;rec.kind=rec.kind||r?.type||'cours';rec.chap=rec.chap||(r?.chap&&chapter(r.chap)?r.chap:null)||(r?.code&&rec.ue?chaptersOf(rec.ue).find(c=>c.code===r.code)?.id:null)||null;rec.newTitle=r?.titre||'';rec.year=r?.annee||null;rec.status='proposed'}
 catch(e){rec.status='manual'}save();render()}
function impCard(x){const st={read:'Lu',toread:'À lire par Max',waiting:'En attente de l’IA',analysing:'Max analyse…',proposed:'Proposition de Max',manual:'À ranger à la main'}[x.status]||x.status;
 const ue=x.ue||IMP_CTX.ue||'';const chs=ue?chaptersOf(ue):[];const busy=x.status==='analysing';
 return `<div class="card tight"><div class="row between"><div class="row" style="--gap:10px;flex-wrap:nowrap">${ic('file','g')}<div><b>${esc(x.name)}</b><div class="tiny muted">${x.type==='pdf'?(x.pages||'?')+' pages':x.type==='image'?'image':'texte'} · ${x.chars?nf(x.chars)+' caractères lus':'pas encore lu'}${x.scans?' · '+x.scans+' page(s) scannée(s)':''}</div></div></div><span class="pill ${x.status==='proposed'?'gold':''}">${busy?'<span class="wave"><i></i><i></i><i></i></span>':''}${esc(st)}</span></div>
 ${x.doubts?`<div class="fb gold">${ic('alert')}<div class="x">${x.doubts} passage(s) douteux marqué(s) [?]. Corrige-les avant de ranger.</div></div><button class="btn link" data-act="impEdit" data-arg="${x.id}">Corriger la lecture</button>`:''}
 ${x.proposal?.doutes?.length?`<p class="small muted">À vérifier : ${esc(x.proposal.doutes.join(' ; '))}</p>`:''}
 ${busy?'':x.kind==='programme'?`<div class="row"><button class="btn primary" data-act="progParse" data-arg="${x.id}">${ic('check')}Lire le programme officiel</button><button class="btn link" data-act="impIgnore" data-arg="${x.id}">Ignorer</button></div>`:`
 <div class="grid g3" style="--gap:12px"><label class="f">Type<select data-chg="impSet" data-arg="${x.id}|kind">${KINDS.map(([k,l])=>`<option value="${k}" ${x.kind===k?'selected':''}>${l}</option>`).join('')}</select></label>
 <label class="f">UE<select data-chg="impSet" data-arg="${x.id}|ue"><option value="">—</option>${UES.map(u=>`<option ${u.id===ue?'selected':''}>${u.id}</option>`).join('')}</select></label>
 ${x.kind==='sujet'?`<label class="f">Année<input type="number" min="2008" max="2030" value="${attr(x.year||'')}" data-chg="impSet" data-arg="${x.id}|year"></label>`:`<label class="f">Chapitre (sous-thème)<select data-chg="impSet" data-arg="${x.id}|chap"><option value="">${x.newTitle?'Nouveau : '+esc(x.newTitle):'Nouveau chapitre…'}</option>${chs.map(c=>`<option value="${attr(c.id)}" ${c.id===x.chap?'selected':''}>${c.code?esc(c.code)+' · ':''}${esc(c.title)}</option>`).join('')}</select></label>`}</div>
 ${!x.chap&&x.kind!=='sujet'?`<label class="f">Titre du nouveau chapitre<input value="${attr(x.newTitle||'')}" data-chg="impSet" data-arg="${x.id}|newTitle" placeholder="Ex. : Les opérations de trésorerie"></label>`:''}
 <div class="row"><button class="btn primary" data-act="impFile" data-arg="${x.id}" ${!ue||x.status==='waiting'&&!x.chars?'disabled':''}>${ic('check')}Valider le rangement</button>${x.status==='manual'||x.status==='waiting'?(aiAvailable({personal:true})?`<button class="btn" data-act="impAnalyse" data-arg="${x.id}">Relancer l’analyse</button>`:''):''}<button class="btn link" data-act="impIgnore" data-arg="${x.id}">Ignorer</button></div>`}</div>`}
ACT.impSet=(v,el)=>{const[id,f]=el.dataset.arg.split('|');const x=S.v2.imports.find(y=>y.id===id);if(!x)return;x[f]=f==='year'?+v||null:v||null;if(f==='ue'){x.chap=null}save();render()};
ACT.impIgnore=id=>{const x=S.v2.imports.find(y=>y.id===id);if(x){x.status='ignored';save();render()}};
ACT.impAnalyse=id=>analyseImport(id);
ACT.impEdit=async id=>{const t=(await getBlob('src_'+id))?.text||'';modal(`<h2 class="h3">Corriger la lecture</h2><p class="small muted">Remplace chaque [?] par le bon texte.</p><textarea id="impTxt" style="min-height:50vh">${esc(t)}</textarea><div class="row"><button class="btn primary" data-act="impEditSave" data-arg="${id}">Enregistrer</button><button class="btn" data-act="close">Annuler</button></div>`,{wide:true,label:'Corriger la lecture'})};
ACT.impEditSave=async id=>{const t=$('impTxt').value;await putBlob('src_'+id,{text:t});const x=S.v2.imports.find(y=>y.id===id);x.doubts=(t.match(/\[\?\]/g)||[]).length;x.chars=t.length;save();closeModal();render()};
ACT.impFile=async id=>{const x=S.v2.imports.find(y=>y.id===id);if(!x)return;const ue=x.ue||IMP_CTX.ue;if(!ue){toast('Choisis l’UE.');return}x.ue=ue;const text=(await getBlob('src_'+id))?.text||'';
 if(x.kind==='sujet'){await fileSujet(x,text);return}
 let chap=x.chap;if(!chap){const t=(x.newTitle||x.name.replace(/\.[a-z]+$/i,'')).trim();chap=`${ue}-x${Object.values(S.v2.chapters).filter(c=>c.custom&&c.ue===ue).length+1}`;S.v2.chapters[chap]={id:chap,ue,title:t,custom:true,code:x.proposal?.code||null}}
 const p=await getPack(chap)||{};const pk=isLegacy(chap)&&p.source==='v1'?{...p}:p;pk.sources=[...(pk.sources||[]),{name:x.name,kind:KINDS.find(k=>k[0]===x.kind)?.[1]||'Cours',pages:x.pages||0,at:todayKey()}];
 if(x.kind==='exercices'||x.kind==='corriges')pk.importedEx=((pk.importedEx||'')+'\n\n'+text).slice(-80000);else pk.sourceText=((pk.sourceText||'')+'\n\n'+text).slice(-150000);
 if(!pk.sections?.length&&pk.sourceText&&!aiAvailable())Object.assign(pk,manualPack(pk.sourceText,chapName(chap)));
 pk.source=pk.source==='v1'?'v1':'import';x.chap=chap;x.status='filed';award('import1');await putPack(chap,pk);save();
 toast('Rangé dans '+chapLabel(chap)+'.');
 if(aiAvailable()){if(x.kind==='exercices'||x.kind==='corriges'){await genExercises(chap)}else{await genCourse(chap)}}render()};
function manualPack(text,title){const paras=text.replace(/\[Page \d+\]/g,'').split(/\n{2,}/).map(t=>t.trim()).filter(t=>t.length>30);const sections=[];let cur='';paras.forEach(p=>{if((cur+p).length>1400&&cur){sections.push(cur);cur=''}cur+=(cur?'\n\n':'')+p});if(cur)sections.push(cur);
 return {title,ai:false,sections:sections.slice(0,30).map((t,i)=>({title:'Partie '+(i+1),text:t,check:null})),fiche:sections[0]?.slice(0,900)||'',flashcards:[]}}
/* Programme officiel : lecture des parties et sous-thèmes, validation par Yoel */
function parseProgramme(text,ue){const n=+ue.replace('UE','');const lines=text.split('\n').map(l=>l.trim()).filter(Boolean);
 const re=new RegExp('^(?:UE|Unité d.enseignement)\\s*0?'+n+'\\b','i');const reNext=new RegExp('^(?:UE|Unité d.enseignement)\\s*0?(\\d+)\\b','i');
 let start=lines.findIndex((l,i)=>re.test(l)&&i>0&&lines.slice(i,i+40).some(x=>/^\d+\.\d+\s+\S/.test(x)));if(start<0)start=lines.findIndex(l=>re.test(l));if(start<0)return null;
 let end=lines.length;for(let i=start+1;i<lines.length;i++){const m=reNext.exec(lines[i]);if(m&&+m[1]!==n&&lines.slice(i,i+40).some(x=>/^\d+\.\d+\s+\S/.test(x))){end=i;break}}
 const seg=lines.slice(start,end);const parts=[],items=[];let curItem=null;
 seg.forEach(l=>{let m;if((m=/^(\d{1,2})\.(\d{1,2})\.?\s+(.{3,160})$/.exec(l))){curItem={code:m[1]+'.'+m[2],part:+m[1],title:m[3].replace(/\s+\d+\s*h(eures)?$/i,'').trim(),notions:[]};if(!items.some(i=>i.code===curItem.code))items.push(curItem);else curItem=null}
  else if((m=/^(\d{1,2})[.)]\s+(.{3,160})$/.exec(l))&&!/^\d+\.\d/.test(l)){const h=/(\d+)\s*h/.exec(l);parts.push({n:+m[1],title:m[2].replace(/\(?\s*\d+\s*h(eures)?\s*\)?\s*$/i,'').trim(),hours:h?+h[1]:null});curItem=null}
  else if(curItem&&curItem.notions.length<14&&l.length<140&&/^[-–•·]/.test(l))curItem.notions.push(l.replace(/^[-–•·]\s*/,''))});
 const hm_=/(\d{2,3})\s*heures?/i.exec(seg.slice(0,8).join(' '));
 items.forEach(it=>{const p=parts.find(p=>p.n===it.part);it.partTitle=p?.title||''});
 return {ue,title:null,hours:hm_?+hm_[1]:null,parts,items}}
let PROG_DRAFT=null;
ACT.progParse=async id=>{const text=(await getBlob('src_'+id))?.text||'';const ues=IMP_CTX.ue&&IMP_CTX.kind==='programme'?[IMP_CTX.ue]:UES.map(u=>u.id);const drafts={};
 for(const ue of ues){let d=parseProgramme(text,ue);
  if(aiAvailable({personal:true})&&(!d||d.items.length<3)){const seg=d?'' :text.slice(0,200000);try{const r=await askJSON(`Voici le texte de l’annexe 1 du programme du DCG (arrêté du 4 août 2025). Extrais UNIQUEMENT ce qui est écrit pour l’${ue}, sans rien inventer.\nRéponds en JSON : {"title":"intitulé officiel","hours":nombre ou null,"parts":[{"n":1,"title":"…","hours":nombre ou null}],"items":[{"code":"1.1","part":1,"title":"…","notions":["…"]}]}. Si l’UE n’est pas dans le texte, renvoie items vide.\n\n${(seg||text).slice(0,200000)}`,{personal:true,tier:'default'});if(r?.items?.length){d={ue,title:r.title||null,hours:+r.hours||null,parts:r.parts||[],items:r.items.map(i=>({code:String(i.code),part:+i.part||+String(i.code).split('.')[0],title:String(i.title),notions:(i.notions||[]).map(String).slice(0,14)}))};d.items.forEach(it=>{it.partTitle=d.parts.find(p=>+p.n===it.part)?.title||''})}}catch{}}
  if(d&&d.items.length)drafts[ue]=d}
 if(!Object.keys(drafts).length){toast('Je n’ai pas trouvé de sous-thèmes numérotés (1.1, 1.2…) dans ce texte. Vérifie que c’est bien l’annexe 1.');return}
 PROG_DRAFT={id,drafts,map:{}};
 /* rattachement des chapitres de la v1 aux sous-thèmes : proposition, puis validation */
 for(const ue of Object.keys(drafts)){LEGACY.filter(l=>l.ue===ue).forEach(l=>{const best=drafts[ue].items.map(it=>({it,s:simil(l.title,it.title+' '+it.notions.join(' '))})).sort((a,b)=>b.s-a.s)[0];PROG_DRAFT.map[l.id]=best&&best.s>0?best.it.code:''})}
 progReview()};
function simil(a,b){const A=new Set(norm2(a)),B=norm2(b);return B.filter(w=>A.has(w)).length}
const STOP=new Set(['les','des','une','dans','pour','par','sur','avec','aux','est','son','ses','leur','leurs']);
const norm2=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').split(/[^a-z0-9]+/).filter(w=>w.length>=3&&!STOP.has(w)).map(w=>w.slice(0,5));
function progReview(){const D=PROG_DRAFT;modal(`<div class="eyebrow gold">Programme officiel · à valider</div><h2 class="h2">${Object.keys(D.drafts).join(', ')}</h2><p class="small muted">Vérifie les intitulés lus dans le document. Rien n’est enregistré sans ta validation.</p>
 ${Object.entries(D.drafts).map(([ue,d])=>`<details class="d" open><summary>${ue} · ${d.items.length} sous-thèmes · ${d.parts.length} parties${d.hours?' · '+d.hours+' h':''}</summary><div class="stack" style="--gap:6px;margin-top:10px">${d.items.map(it=>`<div class="small"><b>${esc(it.code)}</b> ${esc(it.title)}${it.notions.length?` <span class="muted">· ${esc(it.notions.slice(0,4).join(', '))}${it.notions.length>4?'…':''}</span>`:''}</div>`).join('')}</div>
 ${LEGACY.filter(l=>l.ue===ue).map(l=>`<label class="f" style="margin-top:10px">Chapitre v1 « ${esc(l.title)} » → sous-thème<select data-chg="progMap" data-arg="${l.id}"><option value="">(le garder à part)</option>${d.items.map(it=>`<option value="${attr(it.code)}" ${D.map[l.id]===it.code?'selected':''}>${esc(it.code)} ${esc(it.title.slice(0,60))}</option>`).join('')}</select></label>`).join('')}</details>`).join('')}
 <div class="row"><button class="btn primary" data-act="progSave">${ic('check')}Valider le programme</button><button class="btn" data-act="close">Annuler</button></div>`,{wide:true,label:'Programme officiel'})}
ACT.progMap=(v,el)=>{PROG_DRAFT.map[el.dataset.arg]=v};
ACT.progSave=()=>{const D=PROG_DRAFT;Object.entries(D.drafts).forEach(([ue,d])=>{S.v2.prog[ue]={loaded:todayKey(),title:d.title||null,hours:d.hours||null,parts:d.parts,items:d.items}});
 Object.entries(D.map).forEach(([lid,code])=>{S.v2.chapters[lid]=S.v2.chapters[lid]||{id:lid,ue:LEGACY.find(l=>l.id===lid).ue,legacy:true};S.v2.chapters[lid].code=code||null});
 const x=S.v2.imports.find(y=>y.id===D.id);if(x){x.status='filed';x.ue=Object.keys(D.drafts).join(',')}PROG_DRAFT=null;save();closeModal();toast('Programme enregistré : les chapitres suivent les sous-thèmes officiels.');go('parcours')};
/* Sujets d’annales importés : relevé des dossiers et notions */
async function fileSujet(x,text){const ue=x.ue;const y=x.year||new Date().getFullYear();S.v2.annales[ue]=S.v2.annales[ue]||{links:{},analyses:{}};x.status='filed';save();
 if(aiAvailable({personal:true})){toast('Max relève les dossiers du sujet…');const codes=(S.v2.prog[ue]?.items||[]).map(i=>i.code+' '+i.title).join(' | ');
  const r=await askJSON(`Sujet d’annales DCG ${ue}, session ${y}. Relève les dossiers (titre, notions, points) sans recopier le sujet. Marque "hors_programme_2027":true pour une notion déplacée ou supprimée par la réforme 2025.${codes?' Sous-thèmes 2025 : '+codes+'. Indique pour chaque dossier les codes concernés.':''}\nRéponds en JSON : {"dossiers":[{"titre":"…","points":nombre,"notions":["…"],"codes":["1.2"],"hors_programme_2027":false}]}\n\n${text.slice(0,60000)}`,{personal:true});
  if(r?.dossiers){S.v2.annales[ue].analyses[y]={dossiers:r.dossiers.map(d=>({titre:String(d.titre||''),points:+d.points||null,notions:(d.notions||[]).map(String),codes:(d.codes||[]).map(String),hp:!!d.hors_programme_2027})),at:todayKey()};save();toast('Sujet '+y+' analysé.')}}
 else toast('Sujet rangé. L’analyse des notions se fera au retour de l’IA.');render()}
