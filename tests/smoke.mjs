// Parcourt tous les écrans en 1280 px et 900 px, clair et sombre : aucune erreur attendue.
import {createRequire} from 'node:module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const url=pathToFileURL(path.resolve('dist/index.html')).href;
const SHOTS=process.env.SHOTS||'';
const pages=['journee','checkin','parcours','max','suivi','annales','reglages','revisions','bilan','diagnostic','import','copine','chapitre'];
const browser=await chromium.launch();
let failures=0;
async function run(width,theme,time){
 const ctx=await browser.newContext({viewport:{width,height:900},colorScheme:theme});
 const page=await ctx.newPage();
 await page.route(/fonts\.(googleapis|gstatic)\.com/,r=>r.abort());
 await page.clock.install({time:new Date(time)});
 const errors=[];page.on('pageerror',e=>errors.push('pageerror: '+e.message));page.on('console',m=>{if(m.type()==='error'&&!/net::ERR|Failed to load resource/.test(m.text()))errors.push('console: '+m.text())});
 await page.goto(url);await page.waitForTimeout(300);
 for(const p of pages){await page.evaluate(p=>{if(p==='chapitre')CHAPVIEW='v1-0-0';go(p)},p);await page.waitForTimeout(80);
  const err=await page.evaluate(()=>document.querySelector('#view')?.innerText.includes('Un écran a rencontré une erreur')?document.querySelector('#view').innerText:'');if(err)errors.push(p+': '+err);
  const ov=await page.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);if(ov>2)errors.push(p+': débordement horizontal de '+ov+' px');
  if(SHOTS)await page.screenshot({path:`${SHOTS}/${width}-${theme}-${p}.png`,fullPage:true});}
 console.log(`${width}px ${theme} ${time}: ${errors.length?'ERREURS':'ok'}`);errors.forEach(e=>console.log('  - '+e));failures+=errors.length;await ctx.close()}
await run(1280,'light','2026-11-30T11:02:00');
await run(1280,'dark','2026-11-30T11:02:00');
await run(900,'light','2026-12-01T17:45:00');
await run(900,'dark','2026-12-02T19:30:00');
await run(390,'light','2026-11-30T09:50:00');
await browser.close();
process.exit(failures?1:0);
