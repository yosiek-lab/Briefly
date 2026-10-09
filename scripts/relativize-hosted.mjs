// Hosted copies (Claude artifact) live under a sub-path, so root-absolute public URLs must become relative.
// JS runs in the page (document at the artifact root) → "./x"; CSS lives in assets/ → "../x".
import {readdirSync,readFileSync,writeFileSync,statSync} from 'node:fs';
const out=process.argv[2]||'dist-hosted';
const tops=readdirSync('public').filter(n=>!n.startsWith('.'));
const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const alt=tops.map(esc).join('|');
const js=new RegExp('(["\'`(])/('+alt+')(?=[/"\'`)?#])','g');
const css=new RegExp('url\\((["\']?)/('+alt+')(?=[/"\')?#])','g');
let n=0;
for(const f of readdirSync(out+'/assets')){const p=out+'/assets/'+f;if(!statSync(p).isFile())continue;let t=readFileSync(p,'utf8');const before=t;
 if(f.endsWith('.js'))t=t.replace(js,(_,q,d)=>q+'./'+d);else if(f.endsWith('.css'))t=t.replace(css,(_,q,d)=>'url('+q+'../'+d);
 if(t!==before){writeFileSync(p,t);n++;}}
console.log('relativized',n,'files');
