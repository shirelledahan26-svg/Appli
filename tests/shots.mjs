// Captures d’écran d’état réel, à comparer aux maquettes.
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
import {pathToFileURL} from 'node:url';import path from 'node:path';
const url=pathToFileURL(path.resolve('dist/index.html')).href;const OUT=process.env.SHOTS;
const browser=await chromium.launch();
for(const theme of ['light','dark']){
const ctx=await browser.newContext({viewport:{width:1440,height:1000},colorScheme:theme});const page=await ctx.newPage();await page.route(/fonts\.(googleapis|gstatic)\.com|cdnjs/,r=>r.abort());
await page.clock.install({time:new Date('2026-11-30T11:09:00')});await page.goto(url);await page.waitForTimeout(300);
await page.evaluate(()=>{const dk=planKey();S.v2.plans[dk]=makePlan(dk,{energy:'Bonne',fatigue:'Légère',motivation:'Bonne',attention:'Correcte',at:new Date('2026-11-30T09:54:00').getTime()});
 const p=S.v2.plans[dk];const c=chState(p.queue[0].chap);c.stage=2;c.best={};p.queue[0].slot=0;p.queue[1].slot=1;S.xp=1240;S.history.push({id:p.queue[0].chap,score:17,date:todayKey(),stage:2,ts:Date.now()-864e5*3},{id:'v1-1-0',score:12,date:todayKey(),stage:3,ts:Date.now()-864e5*2},{id:'v1-2-0',score:15.5,date:todayKey(),stage:3,ts:Date.now()-864e5},{id:'v1-0-0',score:16,date:todayKey(),stage:4,ts:Date.now()});
 S.errors.push({id:'v1-0-0',q:'44571 au lieu de 44566 sur un achat',answer:'44571',solution:'TVA déductible',expected:null,date:todayKey(),cause:'comprehension'},{id:'v1-1-0',q:'Vice du consentement : erreur et dol confondus',answer:'erreur',solution:'dol',expected:'dol',date:todayKey(),cause:'memorisation'});scheduleReviews('v1-0-0');S.v2.reviews.forEach(r=>r.date=todayKey());save();go('journee')});
await page.waitForTimeout(150);await page.screenshot({path:`${OUT}/A-${theme}-journee.png`,fullPage:true});
await page.evaluate(()=>{chState('v1-0-0').stage=3;openChapter('v1-0-0')});await page.waitForTimeout(200);
await page.evaluate(()=>{SES.qi=3;SES.pts=[1,1,0];render()});await page.waitForTimeout(50);
await page.evaluate(()=>{const q=SES.qs[SES.qi];SES.ans=q.lines?q.lines.map((l,i)=>({...l,compte:i===1?'44571':l.compte,libelle:i===1?'TVA collectée':l.libelle,debit:String(l.debit||''),credit:String(l.credit||'')})):null;SES.conf='Hésitant';render()});
await page.evaluate(()=>{if(SES.qs[SES.qi].type==='ecriture')ACT.validate()});await page.waitForTimeout(80);
await page.evaluate(()=>{S.coach.push({r:'a',t:'Ligne 2 fausse. Le 44571, c’est la TVA que tu factures à tes clients. Là, tu achètes.'},{r:'u',t:'Je la récupère. Donc de la TVA déductible ?'},{r:'a',t:'Oui. Trouve le compte de TVA déductible sur biens et services et corrige la ligne 2.'});render()});
await page.screenshot({path:`${OUT}/B-${theme}-seance.png`,fullPage:true});
await page.evaluate(()=>go('focus'));await page.waitForTimeout(80);await page.screenshot({path:`${OUT}/C-${theme}-focus.png`});
await page.evaluate(()=>{SES.lastCheck=-1e6;concentrationCheck()});await page.waitForTimeout(50);await page.screenshot({path:`${OUT}/C2-${theme}-focus-check.png`});
await page.evaluate(()=>{closePop();CHAPVIEW=null;PARC_UE='UE9';go('parcours')});await page.waitForTimeout(80);await page.screenshot({path:`${OUT}/D-${theme}-parcours.png`,fullPage:true});
await page.clock.setFixedTime(new Date('2026-11-30T17:55:00'));await page.evaluate(()=>{S.v2.copine.messages.push({id:'m',date:todayKey(),text:'Encore un chapitre et le resto est pour cette semaine.',delivered:false});S.v2.copine.rewards.push({id:'r',n:3,type:'chap',text:'Resto'});S.v2.unlockedTracks.push({rank:1,artist:'Daft Punk',title:'One More Time',at:todayKey()});go('bilan')});await page.waitForTimeout(80);await page.evaluate(()=>render());await page.screenshot({path:`${OUT}/E-${theme}-bilan.png`,fullPage:true});
await page.clock.setFixedTime(new Date('2026-12-01T17:45:00'));await page.evaluate(()=>go('suivi'));await page.waitForTimeout(80);await page.screenshot({path:`${OUT}/F-${theme}-suivi.png`,fullPage:true});
await page.evaluate(()=>{CI={};go('checkin')});await page.evaluate(()=>{CI={energy:'Bonne',fatigue:'Légère',motivation:'Bonne',attention:'Difficile'};render()});await page.screenshot({path:`${OUT}/G-${theme}-checkin.png`,fullPage:true});
await ctx.close()}
await browser.close();
