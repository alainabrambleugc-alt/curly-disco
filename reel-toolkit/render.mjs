#!/usr/bin/env node
// Puts effects on a clip: node render.mjs edit.json   (needs ffmpeg and Playwright)
import {createRequire} from 'node:module';
import {readFileSync,mkdtempSync,rmSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';
import {dirname,join,resolve,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const here=dirname(fileURLToPath(import.meta.url)),W=1080,H=1920,FPS=30;
if(!process.argv[2]){console.error('Usage: node render.mjs edit.json');process.exit(1)}
const jobFile=resolve(process.argv[2]),job=JSON.parse(readFileSync(jobFile,'utf8')),rel=p=>resolve(dirname(jobFile),p);
if(!job.out||!job.items?.length)throw Error('edit.json needs "out" and at least one entry in "items"');
if(job.clip&&rel(job.clip)===rel(job.out))throw Error('"out" must be a different file from "clip"');
const ff=args=>{const p=spawn('ffmpeg',['-v','error','-y',...args],{stdio:['pipe','inherit','inherit']});
 p.stdin.on('error',()=>{});return{p,done:new Promise((ok,no)=>{p.on('error',no);p.on('close',c=>c?no(Error('ffmpeg failed')):ok())})}};
const mime={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const pic=p=>{if(!p)return;const m=mime[extname(p).toLowerCase()];if(!m)throw Error('Use a PNG, JPG or WebP: '+p);return`url(data:${m};base64,${readFileSync(rel(p)).toString('base64')})`};
const tmp=mkdtempSync(join(tmpdir(),'reel-')),browser=await chromium.launch();
try{
 const page=await browser.newPage({viewport:{width:W,height:H}});
 await page.setContent(`<!doctype html><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Kalam:wght@400;700&family=Montserrat:wght@800&display=block"><style>html,body{margin:0;background:transparent}</style><div class="stage" style="width:${W}px;height:${H}px"></div>`);
 await page.addStyleTag({path:join(here,'effects.css')});await page.addScriptTag({path:join(here,'effects.js')});
 const fonts=await page.evaluate(async()=>{await Promise.all(['800 40px Montserrat','600 40px "Barlow Condensed"','700 40px Kalam'].map(f=>document.fonts.load(f).catch(()=>{})));return[...document.fonts].some(f=>f.status==='loaded')});
 if(!fonts)console.warn('Heads up: the brand fonts did not load, so fallback fonts were used.');
 const layers=[];
 for(const [i,it] of job.items.entries()){
  const at=Number(it.at??0),dur=Number(it.dur??4);
  if(!(at>=0&&dur>0))throw Error(`Item ${i+1}: "at" and "dur" must be seconds`);
  await page.evaluate(([it,p,p2,col])=>{const s=document.querySelector('.stage'),x=REEL.get(it.effect);
   if(!x)throw Error(`No effect called "${it.effect}". Choose from: ${REEL.effects.map(x=>x.id).join(', ')}`);
   if(x.photo&&!p)throw Error(`"${it.effect}" needs "photo": ${x.photo}`);
   for(const[k,v]of Object.entries(col))s.style.setProperty(k,v);
   s.innerHTML=REEL.html(it.effect,it.fields,p,p2)},[it,pic(it.photo),pic(it.photo2),{'--c1':job.color1||'#a402cf','--c2':job.color2||'#0df1d6'}]);
  const file=join(tmp,i+'.mov'),enc=ff(['-f','image2pipe','-framerate',FPS,'-c:v','png','-i','-','-c:v','qtrle',file]),n=Math.round(dur*FPS);
  for(let k=0;k<n;k++){
   await page.evaluate(([ms,left])=>{const s=document.querySelector('.stage');REEL.seek(s,ms);s.style.opacity=Math.min(1,left/200)},[k/FPS*1000,(n-k)/FPS*1000]);
   const buf=await page.screenshot({omitBackground:true,type:'png'});
   if(!enc.p.stdin.write(buf))await Promise.race([new Promise(r=>enc.p.stdin.once('drain',r)),enc.done]);
  }
  enc.p.stdin.end();await enc.done;layers.push({file,at,dur});console.log(`${i+1}/${job.items.length} ${it.effect} at ${at}s`);
 }
 const end=Math.max(...layers.map(l=>l.at+l.dur));
 const base=job.clip?['-i',rel(job.clip)]:['-f','lavfi','-t',String(end),'-i',`color=c=${job.background||'0x1d1023'}:s=${W}x${H}:r=${FPS}`];
 let g=`[0:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},setsar=1[v0]`;
 layers.forEach((l,i)=>g+=`;[${i+1}:v]setpts=PTS-STARTPTS+${l.at}/TB[l${i}];[v${i}][l${i}]overlay=0:0:eof_action=pass:format=auto[v${i+1}]`);
 await ff([...base,...layers.flatMap(l=>['-i',l.file]),'-filter_complex',g+`;[v${layers.length}]format=yuv420p[out]`,'-map','[out]','-map','0:a?','-c:v','libx264','-crf','18','-preset','medium','-c:a','aac','-b:a','192k','-movflags','+faststart',rel(job.out)]).done;
 console.log('Saved '+rel(job.out));
}finally{await browser.close();rmSync(tmp,{recursive:true,force:true})}
