// node render.mjs <workdir> [--still t1,t2,...]   Draws every frame of map.html and pipes nothing: frames land in <workdir>/frames
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';
const require=createRequire(import.meta.url);let pw;try{pw=require('playwright')}catch{pw=require('/opt/node22/lib/node_modules/playwright')}
const here=path.dirname(fileURLToPath(import.meta.url)),dir=process.argv[2],still=process.argv[3]=='--still'&&process.argv[4].split(',').map(Number);
const reel=JSON.parse(fs.readFileSync(dir+'/reel.json')),tl=JSON.parse(fs.readFileSync(dir+'/timing.json'));
const FPS=30,times=still||Array.from({length:Math.round(tl.duration*FPS)},(_,i)=>i/FPS),W=still?1:4,out=dir+(still?'/stills':'/frames');
fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
const bad=[];const b=await pw.chromium.launch();
await Promise.all(Array.from({length:W},async(_,w)=>{const p=await b.newPage({viewport:{width:1080,height:1920}});p.on('pageerror',e=>{console.error(e.message);process.exit(1)});
  await p.goto(pathToFileURL(here+'/map.html').href);await p.evaluate(async([r,t])=>{await Promise.all([...document.fonts].map(f=>f.load()));init(r,t);await Promise.all([...document.images].map(i=>i.decode().catch(()=>{})))},[reel,tl]);
  for(let i=w;i<times.length;i+=W){await p.evaluate(t=>draw(t),times[i]);if(still)bad.push(...await p.evaluate(()=>check()));await p.screenshot({path:`${out}/${String(i).padStart(5,'0')}.jpg`,type:'jpeg',quality:93})}}));
await b.close();
if(still){const u=[...new Set(bad)];if(u.length){console.error('FRAME CHECK FAILED\n- '+u.join('\n- '));process.exit(1)}console.log('Frame check passed')}
