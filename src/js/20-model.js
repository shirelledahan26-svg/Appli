/* ============ Chapitres, contenus, progression, planning ============ */
/* ---------- Chapitres ---------- */
const LEGACY=data.flatMap((d,i)=>d[2].map((c,j)=>({id:`v1-${i}-${j}`,ue:V1_UE[d[0]],title:c[0],legacy:{i,j}})));
const isLegacy=id=>/^v1-\d+-\d+$/.test(id);
const legacyOf=id=>{const m=/^v1-(\d+)-(\d+)$/.exec(id);return m?data[+m[1]][2][+m[2]]:null};
const UE8_EARLY=/tableur|feuille de calcul|base[s]? de donn|sql|requ[eê]te|mod[eè]le relationnel/i;
function chaptersOf(ue){const prog=S.v2.prog[ue];const meta=S.v2.chapters;
 const legacy=LEGACY.filter(c=>c.ue===ue).map(c=>({...c,code:meta[c.id]?.code||null,title:c.title}));
 const custom=Object.values(meta).filter(c=>c.ue===ue&&c.custom);
 if(!prog||!prog.items?.length)return [...legacy,...custom.map(c=>({...c}))];
 let items=prog.items.map(it=>{const lg=legacy.find(l=>l.code===it.code);const cu=custom.find(c=>c.code===it.code);const id=lg?lg.id:cu?cu.id:`${ue}-${it.code}`;return {id,ue,code:it.code,title:it.title,part:it.part,partTitle:it.partTitle,notions:it.notions||[],legacy:lg?.legacy,v1title:lg?.title}});
 if(ue==='UE8'){const early=items.filter(c=>UE8_EARLY.test(c.title+' '+(c.notions||[]).join(' ')));items=[...early,...items.filter(c=>!early.includes(c))]}
 const unm=legacy.filter(l=>!l.code||!items.some(i=>i.id===l.id));const cust=custom.filter(c=>!items.some(i=>i.id===c.id));
 return [...unm,...items,...cust]}
function allChapters(){return UES.flatMap(u=>chaptersOf(u.id))}
function chapter(id){if(isLegacy(id)){const c=LEGACY.find(x=>x.id===id);if(c){const all=chaptersOf(c.ue);return all.find(x=>x.id===id)||c}}
 for(const u of UES){const f=chaptersOf(u.id).find(x=>x.id===id);if(f)return f}const m=S.v2.chapters[id];return m||null}
function chapName(id){if(/^\d+-\d+$/.test(String(id))){const[i,j]=String(id).split('-').map(Number);return data[i]?.[2]?.[j]?.[0]||''}const c=chapter(id);return c?c.title:''}
function chapLabel(id){const c=chapter(id);if(!c)return chapName(id);return `${c.ue} · ${c.title}`}
/* ---------- Progression ---------- */
function chState(id){return S.v2.ch[id]=S.v2.ch[id]||{stage:0,best:{},att:{}}}
const peekState=id=>S.v2.ch[id]||{stage:0,best:{},att:{}};
const isValidated=id=>peekState(id).stage>=7;
function chapIndex(id){const c=chapter(id);if(!c)return -1;return chaptersOf(c.ue).findIndex(x=>x.id===id)}
function isOpen(id){const c=chapter(id);if(!c)return false;const list=chaptersOf(c.ue);const i=list.findIndex(x=>x.id===id);if(i<=0)return true;if(peekState(id).stage>0)return true;const pv=peekState(list[i-1].id);return pv.stage>=7||!!pv.remed}
/* Chapitre en cours d’une UE : on passe d’abord les chapitres mis en remédiation */
function curOf(ue){const list=chaptersOf(ue);const open=list.filter(c=>!isValidated(c.id)&&isOpen(c.id));return open.find(c=>!peekState(c.id).remed)||open[0]||null}
function canWork(id){return hasPack(id)||aiAvailable()}
function currentChapter(ue){const list=chaptersOf(ue);return list.find(c=>!isValidated(c.id)&&isOpen(c.id)&&canWork(c.id))||null}
function ueShare(ue){const list=chaptersOf(ue);if(!list.length)return 0;return list.filter(c=>isValidated(c.id)).length/list.length}
function mastery(id){const st=peekState(id);if(st.stage>=7)return Math.min(1,(st.final||15)/20);const b=st.best||{};const vals=[2,3,4,5,6].map(k=>b[k]).filter(x=>x!=null);if(!vals.length)return 0;return vals.reduce((a,x)=>a+x,0)/vals.length/20*(vals.length/5)}
function ueMastery(ue){const list=chaptersOf(ue);if(!list.length)return null;return list.reduce((a,c)=>a+mastery(c.id),0)/list.length}
function evalScores(ue,fromTs=0,toTs=Infinity){return S.history.filter(h=>h.stage>=2&&h.ts>=fromTs&&h.ts<toTs&&(!ue||chapter(h.id)?.ue===ue||(ue&&V1_UE[data[+String(h.id).split('-')[0]]?.[0]]===ue&&/^\d+-\d+$/.test(h.id))))}
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
/* ---------- XP, paliers, trophées ---------- */
function rankIdx(xp=S.xp){let k=0;RANKS.forEach((r,i)=>{if(xp>=r[0])k=i});return k}
const rank=()=>RANKS[rankIdx()][1];
function addXP(n){const before=rankIdx();S.xp+=n;const dk=dateKey(NOW());S.v2.xpLog[dk]=(S.v2.xpLog[dk]||0)+n;const after=rankIdx();
 if(after>before){const tr=TRACKS[S.v2.unlockedTracks.length%TRACKS.length];S.v2.unlockedTracks.push({rank:after,artist:tr[0],title:tr[1],at:dk});setTimeout(()=>{toast(`Palier atteint : ${RANKS[after][1]} ! Ton lien musical est prêt.`,5000);chime('big');confetti()},600)}}
function award(id){if(S.trophies[id])return;S.trophies[id]=dateKey(NOW());const t=TROPHIES.find(x=>x[0]===id);if(t){setTimeout(()=>{toast('Trophée débloqué : '+t[1]+' — '+t[2]);chime('big')},900)}save()}
function musicLinks(t){const q=encodeURIComponent(t.artist+' '+t.title);return {apple:'https://music.apple.com/search?term='+q,spotify:'https://open.spotify.com/search/'+q}}
/* ---------- Contenus (packs) ---------- */
function vfFrom(ans){const a=String(ans).toLowerCase();return a==='oui'?true:a==='non'?false:null}
function toQ(raw){const[q,a,ex]=raw;const vf=vfFrom(a);const qq=q.replace(/\s*\(oui\/non\)\s*/i,' ').trim();
 if(vf!==null)return {type:'vf',q:qq,answer:vf,explain:ex};
 const n=Number(String(a).replace(',','.'));if(a!==''&&!isNaN(n))return {type:'num',q,answer:n,tol:0.01,explain:ex};
 return {type:'text',q,answer:a,accept:[a],explain:ex}}
function legacyPack(id){const ch=legacyOf(id);if(!ch)return null;return {source:'v1',ai:false,title:ch[0],
 sections:[{title:'L’essentiel',text:ch[1],check:toQ(ch[3][0])},{title:'À retenir',text:ch[2],check:toQ(ch[3][1])}],
 fiche:ch[1]+'\n\nÀ retenir : '+ch[2],flashcards:[{front:ch[0]+' : de quoi parle-t-on ?',back:ch[1]},{front:'Ce qu’il faut savoir refaire',back:ch[2]}],ex:null}}
/* Générateurs de la v1 : questions renouvelées pour les calculs */
function legacyQ(id,step,n,round){const ch=legacyOf(id);const base=ch[3];const k=step===6?n%4:(step-2+n)%4;const shift=n+step+(round||0)*7;const key=id.slice(3);
 if(key==='0-0'){const x=100+50*shift,y=40+10*shift;return k===0?{type:'num',q:`Vente de ${nf(x)} € HT, TVA 20 %. TTC ?`,answer:x*1.2,explain:`${nf(x)} × 1,20 = ${nf(x*1.2)} €`}:k===1?{type:'num',q:`Achat de ${nf(x)} € HT, TVA 20 %. Montant de TVA ?`,answer:x*.2,explain:`${nf(x)} × 0,20 = ${nf(x*.2)} €`}:k===2?{type:'num',q:`TVA collectée ${nf(x)} €, TVA déductible ${nf(y)} €. TVA due ?`,answer:x-y,explain:`${nf(x)} − ${nf(y)} = ${nf(x-y)} €`}:
  {type:'ecriture',q:`Le ${(n%27)+1} du mois, achat de marchandises ${nf(x*10)} € HT, TVA 20 %, payable à 30 jours au fournisseur Dumas. Passe l’écriture au journal des achats.`,lines:[{compte:'607',libelle:'Achats de marchandises',debit:x*10,credit:0},{compte:'44566',libelle:'TVA déductible sur ABS',debit:x*2,credit:0},{compte:'401',libelle:'Fournisseur Dumas',debit:0,credit:x*12}],explain:`607 au débit (HT), 44566 au débit (TVA récupérable), 401 au crédit (TTC dû). Total débit = total crédit = ${nf(x*12)} €.`,hint:'Sur un achat, la TVA se récupère : c’est de la TVA déductible, pas collectée.'}}
 if(key==='0-1'&&k>0){const x=1000+200*shift,y=400+50*shift;return {type:'num',q:`Produits ${nf(x)} €, charges ${nf(y)} €. Résultat ?`,answer:x-y,explain:`Produits − charges = ${nf(x-y)} €`}}
 if(key==='2-0'&&k<3){const x=100+20*shift,y=5+(shift%6);return {type:'num',q:`Le PIB réel passe de ${nf(x)} à ${nf(x*(100+y)/100)}. Taux de croissance en % ?`,answer:y,explain:'(PIB final − PIB initial) / PIB initial × 100'}}
 if(key==='2-1'&&k===1){const y=3+(shift%7);return {type:'num',q:`Indice de prix de 100 à ${100+y}. Inflation en % ?`,answer:y,explain:`${100+y} − 100 = ${y} %`}}
 return toQ(base[(k+(round||0))%4])}
const EXKEY=[null,null,'rappel','app','appro','cas','eval'];
function questionsFor(id,step,round=0){const p=getPackSync(id);const N=STEP_N[step];
 const rem=p?.remed?.[step];if(rem&&rem.round===round&&rem.qs?.length)return rem.qs.slice(0,N);
 if(isLegacy(id)&&!(p?.ex?.[EXKEY[step]]?.length)){const n=step===6?5:4;return Array.from({length:n},(_,i)=>legacyQ(id,step,i,round))}
 const bank=step===5?(p?.ex?.cas?.questions||[]):(p?.ex?.[EXKEY[step]]||[]);if(!bank.length)return [];
 const imp=bank.filter(q=>q.imported),gen=bank.filter(q=>!q.imported);const ordered=[...imp,...gen];
 const start=(round*N)%ordered.length;const out=[];for(let i=0;i<Math.min(N,ordered.length);i++)out.push(ordered[(start+i)%ordered.length]);return out}
function hasExercises(id){if(isLegacy(id))return true;const p=getPackSync(id);return !!(p?.ex?.rappel?.length)}
/* ---------- Correction des réponses ---------- */
function norm(x){return String(x).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[−–]/g,'-').replace(/\s/g,'').replace(/,/g,'.').replace(/[€%]/g,'').replace(/\.$/,'')}
const toNum=x=>{const v=parseFloat(String(x).replace(/\s/g,'').replace(/[−–]/g,'-').replace(',','.').replace(/[€%]/g,''));return isNaN(v)?null:v};
function checkAnswer(q,a){
 if(q.type==='qcm')return {ok:+a===+q.answer};
 if(q.type==='vf')return {ok:a===String(q.answer)};
 if(q.type==='num'){const v=toNum(a);const tol=q.tol??0.01;return {ok:v!=null&&Math.abs(v-Number(q.answer))<=Math.max(tol,Math.abs(Number(q.answer))*0.001)}}
 if(q.type==='text'){const acc=[q.answer,...(q.accept||[])].map(norm);return {ok:acc.includes(norm(a))}}
 if(q.type==='trous'){const exp=blanksOf(q.q);const got=a||[];const res=exp.map((e,i)=>e.split('|').map(norm).includes(norm(got[i]||'')));return {ok:res.every(Boolean),detail:res}}
 if(q.type==='assoc'){const res=(q.pairs||[]).map((p,i)=>String(a?.[i])===String(i));return {ok:res.every(Boolean),detail:res}}
 if(q.type==='ecriture'){const exp=(q.lines||[]).map(l=>({c:String(l.compte).trim(),d:+l.debit||0,cr:+l.credit||0}));const got=(a||[]).filter(l=>String(l.compte||'').trim()).map(l=>({c:String(l.compte).trim(),d:toNum(l.debit)||0,cr:toNum(l.credit)||0}));
  const used=new Set();const res=got.map(g=>{const k=exp.findIndex((e,i)=>!used.has(i)&&e.c===g.c&&Math.abs(e.d-g.d)<0.01&&Math.abs(e.cr-g.cr)<0.01);if(k>=0){used.add(k);return true}return false});
  return {ok:res.length===exp.length&&res.every(Boolean),detail:res,good:res.filter(Boolean).length,total:exp.length}}
 return {ok:false}}
const blanksOf=t=>[...String(t).matchAll(/\[\[([^\]]+)\]\]/g)].map(m=>m[1]);
/* ---------- Révisions espacées J1 à J30 ---------- */
function scheduleReviews(chap){for(const k of [1,3,7,14,30])S.v2.reviews.push({chap,date:dateKey(addDays(NOW(),k)),interval:k,done:false})}
const dueReviews=(dk=dateKey(NOW()))=>S.v2.reviews.filter(r=>!r.done&&r.date<=dk);
/* ---------- Planning du lundi et du mardi ---------- */
const STUDY=[1,2];
const isStudyDay=d=>STUDY.includes(d.getDay());
function nextStudyDay(d=NOW()){let x=new Date(d);x.setHours(12,0,0,0);for(let i=0;i<8;i++){if(isStudyDay(x))return x;x=addDays(x,1)}return x}
function slotsFor(b,extra=0){const out=[];const step=b+5;const nm=Math.floor(185/step),na=Math.floor(215/step);
 for(let i=0;i<nm;i++)out.push({start:600+i*step,end:600+i*step+b,half:'am'});
 for(let i=0;i<na;i++)out.push({start:840+i*step,end:840+i*step+b,half:'pm'});
 for(let i=0;i<extra;i++)out.push({start:1080+i*step,end:1080+i*step+b,half:'late'});return out}
function prevPlan(dk){const ks=Object.keys(S.v2.plans).filter(k=>k<dk).sort();return ks.length?S.v2.plans[ks[ks.length-1]]:null}
function blockMinFor(checkin,dk){if(+S.settings.blockMin===15)return 15;if(checkin&&checkin.attention==='Difficile')return 15;const pp=prevPlan(dk);if(pp?.bilan?.causes?.attention>=2)return 15;return 25}
function diagW(ue){const d=S.v2.diagUE[ue];const D=S.diagnostic||{};const lvl={UE9:D.calc,UE5:D.calc,UE1:D.read,UE8:D.info}[ue];let w=0;if(d==='jamais')w+=.15;if(d==='aise')w-=.1;if(lvl==='Difficile')w+=.15;if(lvl==='Variable')w+=.07;return w}
function ueScore(ue,dk){const u=ueById(ue);const rem=(u.hours||120)*(1-ueShare(ue));const recent=avg(evalScores(ue,Date.now()-21*864e5).map(h=>h.score));let s=rem*(1+diagW(ue));if(recent!=null&&recent<PASS)s*=1.2;
 const pr=S.v2.priorities?.order;if(pr){const k=pr.indexOf(ue);if(k>=0)s*=1+(pr.length-k)*.12}
 const pp=prevPlan(dk);if(pp?.ues?.[0]===ue)s*=.75;return s}
function objectivesFrom(ue,b,need,dk){const out=[];const list=chaptersOf(ue);let started=false;
 for(const c of list){if(isValidated(c.id))continue;const ps=peekState(c.id);if(ps.remed&&dk&&ps.remedAt>=dk)continue;if(!started){if(!(isOpen(c.id)&&canWork(c.id)))continue;started=true}else if(!canWork(c.id))break;
  const st=peekState(c.id).stage;for(let s=st;s<7;s++){const parts=Math.max(1,Math.ceil(STEP_MIN[s]/b));for(let p=1;p<=parts;p++){out.push({k:uid(),ue,chap:c.id,step:s,part:p,parts});if(out.length>=need)return out}}}
 return out}
function makePlan(dk,checkin){const b=blockMinFor(checkin,dk);const slots=slotsFor(b);
 const cands=UES.filter(u=>currentChapter(u.id)).map(u=>({ue:u.id,s:ueScore(u.id,dk)})).sort((a,x)=>x.s-a.s).map(x=>x.ue);
 const am=slots.filter(s=>s.half==='am').length,pm=slots.length-am;let seg=[];
 if(cands.length>=3){const pmB=Math.ceil(pm*.6);seg=[[cands[0],am],[cands[1],pmB],[cands[2],pm-pmB]]}else if(cands.length===2)seg=[[cands[0],am],[cands[1],pm]];else if(cands.length===1)seg=[[cands[0],am+pm]];
 const queue=[],segs=[];let idx=0;seg.forEach(([ue,n],si)=>{segs.push({ue,from:idx,to:idx+n});const objs=objectivesFrom(ue,b,n+3,dk);objs.forEach((o,i)=>{o.seg=si;o.orig=i<n?idx+i:null;queue.push(o)});idx+=n});
 return {dk,created:Date.now(),b,queue,segs,checkin:checkin||null,time:0,extra:0,ues:seg.map(s=>s[0]),bilan:null,started:false}}
/* Remédiation : le chapitre sort du planning du jour, le suivant prend sa place ; il revient dans une prochaine journée */
function replanAfterRemed(id){const dk=planKey();const p=S.v2.plans[dk];if(!p)return;const rm=p.queue.filter(it=>it.chap===id&&!itemDone(it));if(!rm.length)return;const seg=rm[0].seg,ue=rm[0].ue;p.queue=p.queue.filter(it=>!rm.includes(it));
 const have=new Set(p.queue.map(it=>it.chap+'|'+it.step+'|'+it.part));const add=objectivesFrom(ue,p.b,rm.length+2,dk).filter(o=>!have.has(o.chap+'|'+o.step+'|'+o.part));add.forEach(o=>{o.seg=seg;o.orig=null});
 const at=p.queue.findIndex(it=>(it.seg??0)>(seg??0));if(at<0)p.queue.push(...add);else p.queue.splice(at,0,...add)}
function getPlan(dk){let p=S.v2.plans[dk];if(!p){p=S.v2.plans[dk]=makePlan(dk,null);save()}return p}
function itemDone(it){const c=peekState(it.chap);if(c.stage>it.step)return true;if(it.part<it.parts&&it.timeDone)return true;return false}
function curSlotIdx(slots,today){if(!today)return 0;const m=nowMin();const i=slots.findIndex(s=>s.end>m);return i<0?slots.length:i}
/* Replanification : un objectif non atteint glisse sur le prochain créneau libre de son UE ; s’il n’y a plus de place, il prend un créneau libéré ailleurs, sinon il passe en tête de la prochaine journée. */
function layout(p,today){const slots=slotsFor(p.b,p.extra||0);const n=slots.length;const base=slotsFor(p.b).length;const occ=Array(n).fill(null);const cur=curSlotIdx(slots,today);const over=[];let changed=false;const placed=new Set();
 for(const it of p.queue){if(itemDone(it)&&it.slot!=null&&it.slot<n&&!occ[it.slot]){occ[it.slot]=it;placed.add(it)}}
 for(const it of p.queue){if(placed.has(it)||!itemDone(it))continue;const j=it.pos!=null&&it.pos<n&&!occ[it.pos]?it.pos:-1;if(j>=0){occ[j]=it;placed.add(it);if(it.slot!==j){it.slot=j;changed=true}}}
 const segs=p.segs&&p.segs.length?p.segs:[{from:0,to:base}];const spill=[];
 segs.forEach((sg,si)=>{let k=Math.max(sg.from,today?cur:0);for(const it of p.queue){if(placed.has(it)||itemDone(it)||(it.seg??0)!==si)continue;while(k<sg.to&&occ[k])k++;if(k<sg.to){occ[k]=it;placed.add(it);it.pos=k;k++}else spill.push(it)}});
 for(const it of p.queue){if(!placed.has(it)&&!itemDone(it)&&!spill.includes(it))spill.push(it)}
 for(const it of spill){let j=-1;for(let i=today?cur:0;i<n;i++){if(!occ[i]){j=i;break}}if(j>=0){occ[j]=it;placed.add(it);it.pos=j}else{it.pos=null;if(it.orig!=null)over.push(it)}}
 const rows=slots.map((s,i)=>{const it=occ[i];let state;if(it&&itemDone(it))state='done';else if(!it)state=today&&i<cur?'free':'empty';else if(today&&i===cur&&s.start<=nowMin())state='now';else state=today&&i<cur?'late':'todo';return {...s,i,it,state}});
 const next=p.queue.filter(it=>!itemDone(it)&&it.pos!=null).sort((a,b)=>a.pos-b.pos)[0]||null;
 const slid=p.queue.filter(it=>!itemDone(it)&&it.orig!=null&&it.pos!=null&&it.pos>it.orig);
 if(changed)save();return {rows,over,next,slid,cur,slots}}
function planStats(p){const L=layout(p,dateKey(NOW())===p.dk);const planned=L.slots.length-(p.extra||0);const done=p.queue.filter(itemDone).length;return {planned,done:Math.min(done,L.slots.length),L}}
function weekBlocks(d=NOW()){const mk=weekKey(d);let done=0,planned=0,time=0;Object.values(S.v2.plans).forEach(p=>{if(weekKey(parseKey(p.dk))===mk){const st=planStats(p);done+=st.done;planned+=st.planned;time+=p.time||0}});return {done,planned:Math.max(planned,26),time}}
function itemLabel(it){const c=chapter(it.chap);const t=c?c.title:'';return {ue:it.ue,title:t,step:STEPS[it.step],part:it.parts>1?` · partie ${it.part}/${it.parts}`:''}}
function studyDaysUntil(endDate){let n=0;let d=nextStudyDay(NOW());while(d<endDate){if(isStudyDay(d))n++;d=addDays(d,1)}return n}
function examDate(){const e=S.settings.exam;return e?new Date(e+'T09:00'):new Date(2027,4,17,9)}
