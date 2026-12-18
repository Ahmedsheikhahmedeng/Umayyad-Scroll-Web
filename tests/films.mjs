import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {labels} from '../src/lang.mjs';
import {scenes,duration} from '../src/tour-data.mjs';
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const out='.artifacts/'+(process.argv[2]||'films');
mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const problems=[];
async function check(width,height,lang){
 const ar=lang==='ar',ui=labels(lang);
 const path=ar?'-ar.html':'.html';
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<500});
 const name=lang+width;
 p.setDefaultTimeout(6000);
 p.on('pageerror',e=>{console.log(name,e.message);problems.push([name,e.message])});
 const snap=async id=>p.screenshot({path:out+'/'+name+'-'+id+'.jpg',quality:84});
 await p.goto(base+(ar?'ar.html':'index.html'));
 await p.evaluate(()=>document.fonts.ready);
 await snap('home');
 const header=await p.evaluate(()=>[...document.querySelectorAll('.brand,.nav,.tools')].map(el=>el.getBoundingClientRect().toJSON()));
 if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))problems.push([name,'home overflow']);
 if(header[1].width>0 && (ar?header[1].right>header[0].left || header[2].right>header[1].left:header[0].right>header[1].left ||header[1].right>header[2].left))problems.push([name,'header']);
 await p.locator('#architecture').evaluate(el=>el.scrollIntoView());
 await p.locator('.solo').first().click();
 for(const chapter of [0,1]){
  console.log(name,p.url());
  assert.ok(new URL(p.url()).pathname.endsWith((chapter?'tour':'architecture')+path));
  await p.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(580);
  assert.equal(await p.locator('video').count(),1);
  assert.equal(await p.locator('video').evaluate(v=>v.duration),duration[chapter]);
  assert.equal(await p.innerText('.total'),ui.stamp(duration[chapter]));
  await snap(chapter+'-start');
  const full=width===390 || width===1440;
  const steps=full?scenes[chapter].map(cue=>cue.at+.55):[chapter?5:10.6];
  for(const time of [...steps,duration[chapter]]){
   await p.evaluate(t=>{const input=document.querySelector('input');input.value=Math.round(t*30);input.dispatchEvent(new Event('input'))},time);
   await p.waitForTimeout(290);
   if(time===duration[chapter]||full)await snap(chapter+'-'+time);
   const data=await p.evaluate(()=>{
    const box=s=>document.querySelector(s).getBoundingClientRect();
    const overlap=(a,b)=>a.top<b.bottom && b.top<a.bottom && a.left<b.right && b.left<a.right;
    const video=document.querySelector('video'),card=box('.scene-caption'),end=box('.film-next'),dot=box('.ring');
    return {name:document.querySelector('.scene-caption h2').textContent,at:video.currentTime,
      overflow:document.documentElement.scrollWidth>innerWidth||box('.film-tools').right>innerWidth||box('.film-tools').left<0,
      overlap:(document.querySelector('.scene-caption').checkVisibility({visibilityProperty:true})&&(overlap(card,dot)||overlap(card,end)||overlap(card,box('.tour-top'))||overlap(card,box('.tour-bottom'))))||overlap(box('.console'),box('.position-link'))||overlap(box('.film-tools'),box('.position-link'))||overlap(box('.film-tools'),box('.console')),
      frame:video.clientWidth===innerWidth && video.clientHeight===innerHeight && getComputedStyle(video).objectFit==='cover'
    };
   });
   const cue=scenes[chapter].findLastIndex(item=>item.at<=time);
   if(data.name!==ui.guide[chapter][cue][0]||data.overflow||data.overlap||!data.frame||Math.abs(data.at-time)>.18)problems.push([name,time,data]);
  }
  assert.equal(await p.locator('.guide-layer').isVisible(),false);
  assert.equal(await p.locator('.film-next').isVisible(),true);
  if(!chapter)await p.click('.film-next');
 }
 await p.click('.film-next');
 assert.ok(p.url().endsWith('/arsiv'+path));
 await p.close();
}
try{
 for(const size of [[390,844],[1440,900],[320,568],[720,440],[1024,768],[768,1024]]){
   await Promise.all(['en','ar'].map(lang=>check(...size,lang)));
   console.log('issues',JSON.stringify(problems));
 }
 assert.equal(problems.length,0);
}finally{await browser.close()}
