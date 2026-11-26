// Assemble src/ en une seule page HTML publiable comme artifact.
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
const tpl=readFileSync('src/index.html','utf8');
const css=readFileSync('src/styles.css','utf8');
const js=readdirSync('src/js').filter(f=>f.endsWith('.js')).sort().map(f=>`/* ---- ${f} ---- */\n`+readFileSync('src/js/'+f,'utf8')).join('\n');
if(js.includes('</script'))throw new Error('</script dans le JS');
mkdirSync('dist',{recursive:true});
const out=tpl.replace('/*CSS*/',()=>css).replace('/*JS*/',()=>js);
writeFileSync('dist/index.html',out);
console.log('dist/index.html',(out.length/1024).toFixed(1)+' Ko');
