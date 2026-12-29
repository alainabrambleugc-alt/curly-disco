// node guide/build.mjs   rebuilds guide.pdf from guide.html
import {createRequire} from 'module';const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require('/opt/node22/lib/node_modules/playwright')}
const b=await pw.chromium.launch(),p=await b.newPage();await p.goto(new URL('guide.html',import.meta.url).href);await p.pdf({path:new URL('guide.pdf',import.meta.url).pathname,preferCSSPageSize:true,printBackground:true});await b.close();
