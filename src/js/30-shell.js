/* ============ Coquille : thème, navigation, barre du haut, actions ============ */
let page='journee',pageArg=null,focusMode=false;
const NAV=[['journee','sun','Journée','1'],['parcours','route','Parcours','2'],['max','chat','Prof Max','3'],['suivi','chart','Suivi et bilan','4'],['annales','book','Annales','5'],['reglages','gear','Réglages','6']];
const VIEWS={};const RAILS={};
/* Thème : clair, sombre ou automatique (suit le Mac), appliqué tout de suite et gardé dans la sauvegarde */
function applyTheme(){const t=S.settings.theme;const r=document.documentElement;if(t==='light'||t==='dark')r.setAttribute('data-theme',t);else r.removeAttribute('data-theme');
 r.style.setProperty('--fs',S.settings.text||1);const dark=t==='dark'||(t!=='light'&&matchMedia('(prefers-color-scheme: dark)').matches);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=dark?'#0E2419':'#184d32';
 if(DESK?.window){DESK.window.setOptions(winOpts()).catch(()=>{})}}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.settings.theme==='auto'){applyTheme();render()}})}catch{}
function winOpts(){return {titleBarStyle:'hiddenInset',dragHeight:30,width:1280,height:860,minWidth:900,minHeight:640,backgroundColor:'#f5efe3'}}
function go(p,arg){if(p!=='seance'&&p!=='focus')leaveSession();if(p==='import'&&arg==null)IMP_CTX={};if(p==='revisions'&&page!=='revisions'&&!(REV&&REV.queue?.length===1&&REV.queue[0].kind==='old'&&!REV.answered))REV=null;page=p;pageArg=arg??null;if(p!=='focus')focusMode=false;render();window.scrollTo(0,0)}
function render(){applyThemeVars();document.body.classList.toggle('focusmode',focusMode||page==='focus');renderSide();renderTop();
 const v=VIEWS[page]||VIEWS.journee;const railFn=RAILS[page];
 $('app').classList.toggle('norail',!railFn||page==='checkin'||page==='focus');
 try{v(pageArg)}catch(e){console.error(e);$('view').innerHTML=`<div class="card"><p>Un écran a rencontré une erreur. Rien n’est perdu.</p><p class="small muted">${esc(e&&e.message)}</p><button class="btn" data-act="go" data-arg="journee">Retour à la journée</button></div>`}
 try{$('rail').innerHTML=railFn&&page!=='checkin'?railFn(pageArg):''}catch(e){console.error(e);$('rail').innerHTML=''}
 afterRender()}
function applyThemeVars(){document.documentElement.style.setProperty('--fs',S.settings.text||1)}
let AFTER=[];function afterRender(){const f=AFTER;AFTER=[];f.forEach(fn=>{try{fn()}catch(e){console.error(e)}})}
function renderSide(){const cur=page==='seance'||page==='focus'?'max':page==='checkin'||page==='bilan'||page==='revisions'||page==='diagnostic'?'journee':page==='import'||page==='chapitre'?'parcours':page==='copine'?'reglages':page;
 const r=rankIdx(),nx=RANKS[r+1];const pct=nx?Math.round((S.xp-RANKS[r][0])/(nx[0]-RANKS[r][0])*100):100;
 $('side').innerHTML=`<div class="brand"><div class="logo">D</div><b>DCG Coach</b></div>
 <nav class="nav" aria-label="Navigation principale">${NAV.map(([p,k,l,n])=>`<button data-act="go" data-arg="${p}" ${cur===p?'aria-current="page"':''}>${ic(k)}<span>${l}</span><kbd>${n}</kbd></button>`).join('')}</nav>
 <div class="side-foot"><div class="xpcard"><div class="row" style="--gap:10px"><span style="color:var(--gold)">${ic('disc')}</span><b class="small">${esc(rank())}</b></div><div class="bar thin gold"><i style="width:${pct}%"></i></div><div class="tiny muted num">${nx?`${nf(S.xp)} / ${nf(nx[0])} XP vers ${esc(nx[1])}`:`${nf(S.xp)} XP · palier maximal`}</div></div>
 <button class="btn-dashed" data-act="recentrer">${ic('target')}Recentrer</button><div id="sidefoot" class="tiny muted"></div></div>`;renderSideFoot()}
function renderSideFoot(){const f=$('sidefoot');if(!f)return;f.innerHTML=`${INSTALL?`<button class="btn wide" data-act="install">${ic('download')}Installer sur le Mac</button>`:''}<div style="margin-top:8px">${cloudState==='cloud'?'Sauvegarde synchronisée':cloudState==='local'?'Sauvegarde sur cet appareil':'Sauvegarde : '+esc(cloudState)}</div>`}
function todayKey(){return dateKey(NOW())}
function planKey(){return dateKey(nextStudyDay(NOW()))}
function renderTop(){if(page==='checkin'||page==='focus'){$('top').innerHTML='';return}
 const dk=planKey();const p=S.v2.plans[dk];const st=p?planStats(p):{planned:13,done:0};const pct=st.planned?Math.round(st.done/st.planned*100):0;const today=dk===todayKey();
 $('top').innerHTML=`<div class="topbar"><div class="date">${ic('cal','g')}${esc(frDate(parseKey(dk),{weekday:'long',day:'numeric',month:'long'}))}${today?'':' <span class="pill">prochaine journée</span>'}</div>
 <div class="prog"><div class="bar" role="progressbar" aria-valuenow="${st.done}" aria-valuemax="${st.planned}" aria-label="Progression du jour"><i style="width:${pct}%"></i></div><span class="small muted num nowrap" style="font-weight:600">${st.done} / ${st.planned} blocs</span></div>
 <div class="row nowrap" style="--gap:8px;font-weight:600">${ic('clock','g')}<span id="clockNow" class="num">${hm(nowMin())}</span></div>
 <div class="row" style="--gap:8px"><button class="btn icon" data-act="textsize" aria-label="Taille du texte" title="Taille du texte">${ic('type')}</button><button class="btn icon" data-act="focus" aria-label="Mode concentration plein écran" title="Mode concentration (F)">${ic('expand')}</button></div></div>`}
setInterval(()=>{const c=$('clockNow');if(c)c.textContent=hm(nowMin())},15000);
/* ---------- Actions (délégation d’événements) ---------- */
const ACT={};
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el||el.disabled||el.getAttribute('aria-disabled')==='true')return;const f=ACT[el.dataset.act];if(f){e.preventDefault();f(el.dataset.arg,el,e)}});
document.addEventListener('change',e=>{const el=e.target.closest('[data-chg]');if(!el)return;const f=ACT[el.dataset.chg];if(f)f(el.type==='checkbox'?el.checked:el.value,el,e)});
ACT.go=a=>go(a);
ACT.textsize=()=>{const L=[.9,1,1.12,1.25];const i=L.indexOf(+S.settings.text);S.settings.text=L[(i+1)%L.length];save();render();toast('Taille du texte : '+['petite','normale','grande','très grande'][(i+1)%L.length])};
ACT.focus=()=>{if(page==='seance'||SES){go('focus')}else{const p=getPlan(planKey());const L=layout(p,planKey()===todayKey());if(L.next){startBlock(L.next.k,true)}else toast('Rien à lancer pour l’instant.')}try{if(S.settings.fullscreen&&!document.fullscreenElement)document.documentElement.requestFullscreen?.().catch(()=>{})}catch{}};
ACT.install=async()=>{if(!INSTALL)return;try{const r=await INSTALL.install.request();if(r==='installed')toast('DCG Coach s’installe sur ton Mac.')}catch{toast('Installation impossible ici : utilise l’app Claude sur ton Mac.')}};
/* ---------- Fenêtres modales et recentrage ---------- */
function modal(html,o={}){closeModal();const m=document.createElement('div');m.className='modal';m.id='modal';m.innerHTML=`<div class="box ${o.wide?'wide':''}" role="dialog" aria-modal="true" aria-label="${attr(o.label||'Fenêtre')}">${html}</div>`;m.addEventListener('click',e=>{if(e.target===m&&!o.sticky)closeModal()});$('layer').append(m);const f=m.querySelector('[autofocus],button,input,textarea');if(f)f.focus();return m}
function closeModal(){const m=$('modal');if(m)m.remove()}
ACT.close=closeModal;
ACT.recentrer=()=>{logEvent('recentrer');modal(`<div class="row between"><h2 class="h3">Recentrer</h2><button class="btn icon" data-act="close" aria-label="Fermer">${ic('x')}</button></div><p class="muted">Une seule action, sans récompense. Choisis :</p><div class="chips">${REFOCUS.map((r,i)=>`<button class="chip" data-act="refocus" data-arg="${i}">${esc(r[0])}</button>`).join('')}</div><div id="rfx"></div>`,{label:'Recentrer'})};
ACT.refocus=i=>{const r=REFOCUS[+i];$('rfx').innerHTML=`<div class="stack"><p class="prose">${esc(r[1])}</p>${+i===2?'<div class="breath"></div>':''}<button class="btn primary" data-act="close">C’est bon, je reprends</button></div>`;if(+i===3||+i===4){const t=currentSpeakText();if(t)speak(t)}};
function currentSpeakText(){if(!SES)return '';const q=SES.qs?.[SES.qi];if(q)return q.q.replace(/\[\[[^\]]+\]\]/g,'…');const p=getPackSync(SES.chap);return p?.sections?.[SES.sec||0]?.text||''}
function logEvent(type){S.v2.events.push({t:Date.now(),type,h:NOW().getHours()+NOW().getMinutes()/60});save()}
/* Raccourcis clavier */
document.addEventListener('keydown',e=>{const tag=(e.target.tagName||'').toLowerCase();if(e.key==='Escape'){if($('modal')){closeModal();return}if(page==='focus'){go('seance');return}}
 if(tag==='input'||tag==='textarea'||tag==='select'||e.metaKey||e.ctrlKey||e.altKey)return;
 const map={'1':'journee','2':'parcours','3':'max','4':'suivi','5':'annales','6':'reglages'};
 if(map[e.key]){go(map[e.key]);e.preventDefault()}else if(e.key==='f'||e.key==='F'){ACT.focus();e.preventDefault()}else if(e.key==='Enter'&&SES&&SES.pending){ACT.nextq();e.preventDefault()}});
