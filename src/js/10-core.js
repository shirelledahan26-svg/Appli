/* ============ Outils, état, sauvegarde, plateforme ============ */
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const attr=esc;
const pad2=n=>String(n).padStart(2,'0');
const dateKey=d=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const parseKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const hm=m=>`${Math.floor(m/60)}h${pad2(m%60)}`;
const hmLong=m=>`${pad2(Math.floor(m/60))}h${pad2(m%60)}`;
const nowMin=()=>{const d=NOW();return d.getHours()*60+d.getMinutes()};
function fmt(s){s=Math.max(0,Math.floor(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+pad2(m):String(m).padStart(2,'0'))+':'+pad2(x)}
const fmtH=s=>{s=Math.round(s/60);const h=Math.floor(s/60),m=s%60;return h?`${h} h ${pad2(m)}`:`${m} min`};
const frDate=(d,o={weekday:'long',day:'numeric',month:'long'})=>{const t=d.toLocaleDateString('fr-FR',o);return t.charAt(0).toUpperCase()+t.slice(1)};
const fr1=x=>(Math.round(x*10)/10).toLocaleString('fr-FR');
const nf=x=>Number(x).toLocaleString('fr-FR',{minimumFractionDigits:0,maximumFractionDigits:2});
function weekNo(d){const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const day=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-day);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return Math.ceil(((t-y0)/864e5+1)/7)}
function mondayOf(d){const x=new Date(d);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);x.setHours(12,0,0,0);return x}
const weekKey=d=>dateKey(mondayOf(d));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const safeId=s=>String(s).replace(/[^A-Za-z0-9_-]/g,'_').slice(0,120);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const shuffleSeed=(arr,seed)=>{const a=arr.slice();let s=seed||1;for(let i=a.length-1;i>0;i--){s=(s*9301+49297)%233280;const j=Math.floor(s/233280*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
/* Horloge (surchargée par les tests) */
let NOW=()=>new Date();

/* ---------- État et sauvegarde (même clé que la v1) ---------- */
const KEY='yoel-dcg-v2';
function normalize(s){s=s&&typeof s==='object'?s:{};
 Object.assign(s,{xp:s.xp||0,days:s.days||{},scores:s.scores||{},errors:s.errors||[],notes:s.notes||{},reviews:s.reviews||[],profile:s.profile||null,history:s.history||[],settings:s.settings||{},diagnostic:s.diagnostic||null,trophies:s.trophies||{},coach:s.coach||[],unlockCount:s.unlockCount||0,evalFails:s.evalFails||{},anec:s.anec||0,updatedAt:s.updatedAt||0});
 s.settings=Object.assign({name:'Yoel',rate:'1',text:1,sounds:true,check:25,exam:'',old:false,message:'',voice:'',autoRead:false,
  theme:'auto',blockMin:25,checkOn:true,notif:true,micro:true,microHour:'19:00',confetti:true,music:'spotify',fullscreen:false,engine:'claude',ext:{provider:'groq',model:''},voiceEn:'',copineOn:true},s.settings);
 const v=s.v2=s.v2||{};
 Object.assign(v,{ch:v.ch||{},chapters:v.chapters||{},prog:v.prog||{},plans:v.plans||{},reviews:v.reviews||[],weekGoals:v.weekGoals||{},copine:v.copine||{codeHash:'',messages:[],rewards:[]},imports:v.imports||[],annales:v.annales||{},events:v.events||[],xpLog:v.xpLog||{},priorities:v.priorities||null,diagUE:v.diagUE||{},exams:v.exams||[],unlockedTracks:v.unlockedTracks||[],lastMicro:v.lastMicro||'',packIndex:v.packIndex||{}});
 if(!v.migrated)migrateV1(s);
 /* v1 : chapitres déjà passés en remédiation */
 if(!v.migRemed){Object.values(s.days||{}).forEach(d=>(d.tasks||[]).forEach(t=>{if(t&&t.remediation&&t.id!=null){const c=v.ch['v1-'+t.id]=v.ch['v1-'+t.id]||{stage:0,best:{},att:{}};if((c.stage||0)<7){c.remed=true;c.remedAt=c.remedAt||'2000-01-01'}}}));v.migRemed=1}
 return s}
/* Reprise des données de la v1 : rien n’est effacé, les champs v1 restent lisibles par la v1 */
function migrateV1(s){const v=s.v2;
 const latest={};Object.keys(s.days||{}).sort().forEach(k=>{(s.days[k].tasks||[]).forEach(t=>{if(t&&t.id!=null){const id='v1-'+t.id;const st=t.done?7:(t.stage||0);latest[id]=Math.max(latest[id]||0,st)}})});
 Object.entries(s.scores||{}).forEach(([k,sc])=>{const id='v1-'+k;const c=v.ch[id]=v.ch[id]||{stage:0,best:{},att:{}};if(sc&&sc.final&&sc.score>=PASS){c.stage=7;c.validated=sc.date||dateKey(new Date());c.final=sc.score}});
 Object.entries(latest).forEach(([id,st])=>{const c=v.ch[id]=v.ch[id]||{stage:0,best:{},att:{}};c.stage=Math.max(c.stage||0,Math.min(st,7));if(st>=7&&!c.validated)c.validated=dateKey(new Date())});
 Object.entries(s.evalFails||{}).forEach(([k,n])=>{const c=v.ch['v1-'+k];if(c)c.evalFails=n});
 (s.reviews||[]).forEach(r=>{if(r&&r.id!=null)v.reviews.push({chap:'v1-'+r.id,date:r.date,interval:r.interval,done:!!r.done})});
 Object.entries(s.notes||{}).forEach(([k,t])=>{if(/^\d+-\d+$/.test(k)&&!s.notes['v1-'+k])s.notes['v1-'+k]=t});
 if(s.settings.check&&+s.settings.check<25&&s.settings.blockMin===25){/* garde le rythme choisi en v1 pour le contrôle */}
 v.migrated=dateKey(new Date());v.migratedFrom=Object.keys(s.days||{}).length?'v1':'vide'}
let S;try{S=normalize(JSON.parse(localStorage.getItem(KEY)))}catch{S=normalize({})}
let cloud=null,cloudCol=null,cloudBusy=false,cloudAgain=false,cloudState='local',cloudTimer=null,cloudAt=0;
function trimmed(){const c=JSON.parse(JSON.stringify(S));c.errors=c.errors.slice(-300);c.history=c.history.slice(-600);c.coach=c.coach.slice(-40);c.v2.events=c.v2.events.slice(-400);
 const keys=Object.keys(c.v2.plans).sort();keys.slice(0,-60).forEach(k=>delete c.v2.plans[k]);return c}
function save(){S.updatedAt=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}clearTimeout(cloudTimer);cloudTimer=setTimeout(pushCloud,1200)}
async function pushCloud(){if(!cloud)return;if(cloudBusy){cloudAgain=true;return}cloudBusy=true;try{await cloud.set({s:trimmed()});cloudState='cloud';cloudAt=Date.now()}catch(e){cloudState=e&&e.code==='quota_exceeded'?'plein':'erreur'}cloudBusy=false;renderSideFoot();if(cloudAgain){cloudAgain=false;pushCloud()}}
async function initCloud(){try{const[db,user]=await Promise.all([cap('db'),cap('user')]);if(!db||!user)return;const id=await user.id();if(!id)return;cloudCol=db.collection('data/users/'+id);cloud=cloudCol.doc('state');
 let late=setTimeout(()=>{cloudState='hors ligne';renderSideFoot()},10000);const snap=await cloud.get();clearTimeout(late);const remote=snap.exists?snap.data()?.s:null;
 if(remote&&(remote.updatedAt||0)>(S.updatedAt||0)){S=normalize(JSON.parse(JSON.stringify(remote)));try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}applyTheme();render()}else if(S.updatedAt){pushCloud()}
 cloudState='cloud';cloudAt=Date.now();renderSideFoot();flushPackQueue()}catch(e){cloudState='local';renderSideFoot()}}
/* Contenus lourds (cours, exercices, textes importés) : un document par chapitre */
const PACKS={};const packWaiting=new Set();
function packKey(id){return 'dcg-pack-'+safeId(id)}
async function getPack(id){if(PACKS[id])return PACKS[id];
 try{const l=localStorage.getItem(packKey(id));if(l){PACKS[id]=JSON.parse(l);return PACKS[id]}}catch{}
 if(cloudCol){try{const s=await cloudCol.doc('pack_'+safeId(id)).get();if(s.exists){PACKS[id]=s.data().p;try{localStorage.setItem(packKey(id),JSON.stringify(PACKS[id]))}catch{}return PACKS[id]}}catch{}}
 return legacyPack(id)}
function getPackSync(id){if(PACKS[id])return PACKS[id];try{const l=localStorage.getItem(packKey(id));if(l)return PACKS[id]=JSON.parse(l)}catch{}return legacyPack(id)}
function hasPack(id){return !!(PACKS[id]||S.v2.packIndex[id]||isLegacy(id))}
async function putPack(id,p){p.updatedAt=Date.now();PACKS[id]=p;S.v2.packIndex[id]={at:p.updatedAt,src:p.source||'ia',ai:!!p.ai,ex:!!(p.ex&&p.ex.rappel&&p.ex.rappel.length)};save();
 try{localStorage.setItem(packKey(id),JSON.stringify(p))}catch{}
 packWaiting.add(id);flushPackQueue()}
async function flushPackQueue(){if(!cloudCol)return;for(const id of [...packWaiting]){try{let p=PACKS[id];let s=JSON.stringify(p);if(s.length>240000){p=JSON.parse(s);if(p.sourceText)p.sourceText=p.sourceText.slice(0,Math.max(0,p.sourceText.length-(s.length-235000)))}await cloudCol.doc('pack_'+safeId(id)).set({p});packWaiting.delete(id)}catch(e){}}}
async function putBlob(name,obj){try{localStorage.setItem('dcg-'+name,JSON.stringify(obj))}catch{}if(cloudCol){let o=obj;if(o&&typeof o.text==='string'&&o.text.length>200000)o={...o,text:o.text.slice(0,200000)};try{await cloudCol.doc(safeId(name)).set({o})}catch{}}}
async function getBlob(name){try{const l=localStorage.getItem('dcg-'+name);if(l)return JSON.parse(l)}catch{}if(cloudCol){try{const s=await cloudCol.doc(safeId(name)).get();if(s.exists)return s.data().o}catch{}}return null}

/* ---------- Capacités de la plateforme ---------- */
const CAP={};function cap(n){if(!window.claude||typeof window.claude.use!=='function')return Promise.resolve(null);if(!(n in CAP))CAP[n]=window.claude.use(n).catch(()=>null);return CAP[n]}
let AI=null,AIimg=null,DICT=null,DESK=null,INSTALL=null,DL=null;
let engineNote='';
/* Moteur interchangeable : Claude → moteur gratuit externe (facultatif) → sans IA */
const EXT={groq:{label:'Groq',url:'https://api.groq.com/openai/v1/chat/completions',model:'llama-3.3-70b-versatile'},mistral:{label:'Mistral',url:'https://api.mistral.ai/v1/chat/completions',model:'mistral-small-latest'},gemini:{label:'Gemini',url:'https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent',model:'gemini-2.0-flash'}};
function extKey(){try{return localStorage.getItem('dcg-ext-key')||''}catch{return ''}}
function extReady(){return !!(extKey()&&EXT[S.settings.ext.provider])}
async function extCall(prompt,signal){const p=S.settings.ext.provider,cfg=EXT[p],model=S.settings.ext.model||cfg.model,key=extKey();
 let r;if(p==='gemini'){r=await fetch(cfg.url.replace('{m}',encodeURIComponent(model))+'?key='+encodeURIComponent(key),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]}),signal});if(!r.ok)throw{code:r.status===429?'rate_limited':'ext_error'};const j=await r.json();return j.candidates?.[0]?.content?.parts?.map(x=>x.text).join('')||''}
 r=await fetch(cfg.url,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model,messages:[{role:'user',content:prompt}],temperature:.4}),signal});if(!r.ok)throw{code:r.status===429?'rate_limited':'ext_error'};const j=await r.json();return j.choices?.[0]?.message?.content||''}
function engineOrder(o={}){const e=S.settings.engine;const L=[];
 const claudeOk=!!AI,extOk=extReady()&&!o.images&&!o.personal&&!o.grade;
 if(e==='sans')return L;
 if(e==='ext'){if(extOk)L.push('ext');if(claudeOk)L.push('claude')}else{if(claudeOk)L.push('claude');if(extOk)L.push('ext')}
 return L}
function aiAvailable(o){return engineOrder(o).length>0}
/* ask : renvoie le texte, ou null en mode sans IA. Bascule sans interrompre la séance. */
async function ask(prompt,o={}){const order=engineOrder(o);let last=null;
 for(let i=0;i<order.length;i++){const eng=order[i];try{
  if(eng==='claude'){const r=await AI(prompt,{onText:o.onText?({text})=>o.onText(text):undefined,cache:false,modelTier:o.tier||'default',...(o.images?{images:o.images}:{}),...(o.signal?{signal:o.signal}:{})});award('coach');engineNote='Claude';return r.text}
  const t=await extCall(prompt,o.signal);if(o.onText)o.onText(t);engineNote='moteur gratuit';return t+(o.json?'':'\n\n— moteur gratuit, à vérifier')}
 catch(e){last=e;if(e&&e.code==='cancelled')throw e;if(i<order.length-1)toast(eng==='claude'?'Claude ne répond pas (quota ou réseau) : Max passe au moteur gratuit.':'Moteur gratuit indisponible : Max repasse sur Claude.')}}
 if(order.length){toast(last&&last.code==='rate_limited'?'Max reprend son souffle : mode sans IA pour l’instant.':'IA indisponible : mode sans IA, la séance continue.')}
 engineNote='sans IA';return null}
async function askJSON(prompt,o={}){const order=engineOrder(o);
 for(let i=0;i<order.length;i++){const eng=order[i];try{
  if(eng==='claude'){const r=await AI.json(prompt,{modelTier:o.tier||'default',cache:false,...(o.images?{images:o.images}:{}),...(o.onText?{onText:({text})=>o.onText(text)}:{})});return r}
  const t=await extCall(prompt+'\nRéponds uniquement avec le JSON, sans texte autour.');const m=t.match(/[\[{][\s\S]*[\]}]/);return JSON.parse(m?m[0]:t)}
 catch(e){if(e&&e.code==='cancelled')throw e;if(i<order.length-1)toast('Bascule de moteur : Max continue.')}}
 return null}

/* ---------- Voix (Mac) et dictée ---------- */
let VOICES=[];function loadVoices(){try{VOICES=speechSynthesis.getVoices()}catch{}}
try{speechSynthesis.onvoiceschanged=loadVoices;loadVoices()}catch{}
const MALE=/thomas|jacques|nicolas|daniel|henri|paul|eddy|reed|rocko|grandpa|arthur|oliver|male|homme|aaron|fred|alex/i;
function pickVoice(lang='fr'){const pref=lang==='en'?S.settings.voiceEn:S.settings.voice;const all=VOICES.filter(v=>v.lang.toLowerCase().startsWith(lang));if(pref){const f=VOICES.find(v=>v.name===pref);if(f)return f}
 const reg=lang==='en'?/en-gb/i:/fr-fr/i;return all.find(v=>MALE.test(v.name)&&reg.test(v.lang))||all.find(v=>MALE.test(v.name))||all.find(v=>reg.test(v.lang))||all[0]||null}
let speaking=false;
function speak(text,o={}){if(!('speechSynthesis'in window)){toast('Lecture vocale indisponible ici.');return}speechSynthesis.cancel();const lang=o.lang||'fr';const a=new SpeechSynthesisUtterance(String(text).replace(/[*#_`]/g,''));a.lang=lang==='en'?'en-GB':'fr-FR';a.rate=+(S.settings.rate||1);a.voice=pickVoice(lang);speaking=true;a.onend=a.onerror=()=>{speaking=false;o.onEnd&&o.onEnd();document.querySelectorAll('[data-speaking]').forEach(x=>x.hidden=true)};speechSynthesis.speak(a);document.querySelectorAll('[data-speaking]').forEach(x=>x.hidden=false)}
function stopSpeak(){try{speechSynthesis.cancel()}catch{}speaking=false;document.querySelectorAll('[data-speaking]').forEach(x=>x.hidden=true)}
let dictTarget=null,dictOn=false,dictCb=null;
function dictate(id,o={}){dictTarget=id;dictCb=o.onFinal||null;
 if(DICT){if(DICT.active()){DICT.stop().catch(()=>{});return}
  DICT.start(o.lang==='en'?{language:'en'}:undefined).catch(e=>{toast(e&&e.code==='not_granted'?'Micro refusé : utilise la dictée du Mac (touche 🌐 deux fois).':e&&e.code==='stopped'?'Dictée arrêtée.':'Dictée indisponible : appuie deux fois sur la touche 🌐 (Fn) du Mac.')});return}
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(R){try{const r=new R();r.lang=o.lang==='en'?'en-GB':'fr-FR';r.onresult=e=>appendDict(e.results[0][0].transcript);r.onerror=()=>toast('Dictée : appuie deux fois sur la touche 🌐 (Fn) du Mac.');r.start();toast('Je t’écoute…');return}catch{}}
 const el=$(id);if(el)el.focus();toast('Dictée du Mac : clique dans le champ puis appuie deux fois sur la touche 🌐 (Fn).')}
function appendDict(text){const el=dictTarget&&$(dictTarget);if(el){el.value=(el.value?el.value.replace(/\s+$/,'')+' ':'')+String(text).trim();el.dispatchEvent(new Event('input',{bubbles:true}))}if(dictCb)dictCb(text)}

/* ---------- Retours visuels et sonores ---------- */
function toast(msg,ms=3800){document.querySelectorAll('.toast').forEach(t=>t.remove());const t=document.createElement('div');t.className='toast';t.setAttribute('role','status');t.textContent=msg;document.body.append(t);setTimeout(()=>t.remove(),ms)}
function confetti(){if(!S.settings.confetti)return;const d=document.createElement('div');d.className='confetti';for(let i=0;i<30;i++){const x=document.createElement('i');x.style.left=(i*47%100)+'%';x.style.animationDelay=(i%5*.08)+'s';x.style.background=['#184d32','#98ad82','#c9a24a'][i%3];d.append(x)}document.body.append(d);setTimeout(()=>d.remove(),2400)}
let AC;function chime(kind){if(!S.settings.sounds)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const notes=kind==='big'?[523,659,784,1047]:[659,880];notes.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain(),t0=AC.currentTime+i*.09;o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.16,t0+.02);g.gain.exponentialRampToValueAtTime(.0001,t0+.35);o.connect(g).connect(AC.destination);o.start(t0);o.stop(t0+.4)})}catch{}}
/* Notifications du Mac : une à la fois, jamais en rafale */
let lastNotif=0,notifTimer=null,notifPending=null;
function notify(body,force){if(!S.settings.notif||!DESK?.notification)return;if(!force&&document.hasFocus()&&!document.hidden)return;
 const go=()=>{lastNotif=Date.now();notifPending=null;DESK.permissions.state('notifications').then(s=>{if(s==='granted'||s==='prompt')DESK.notification.show({body:String(body).slice(0,290)}).catch(()=>{})}).catch(()=>{})};
 const wait=90000-(Date.now()-lastNotif);if(wait<=0)go();else{notifPending=body;clearTimeout(notifTimer);notifTimer=setTimeout(()=>{if(notifPending)go()},wait)}}
async function saveFile(filename,text,type){try{const dl=await cap('downloads');if(dl){await dl.save({filename,data:text});toast('Fichier enregistré : '+filename);return}}catch(e){if(e&&/cancel|declin/i.test(e.code||''))return}
 try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=filename;document.body.append(a);a.click();a.remove()}catch{toast('Téléchargement impossible dans cette fenêtre.')}}
async function copyText(t,msg='Copié.'){try{await navigator.clipboard.writeText(t);toast(msg)}catch{toast('Copie impossible ici : sélectionne le texte et copie-le.')}}
async function sha(t){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('dcg|'+t));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch{let h=0;for(const c of t)h=(h*31+c.charCodeAt(0))|0;return 'h'+h}}
const name=()=>S.settings.name||'Yoel';
