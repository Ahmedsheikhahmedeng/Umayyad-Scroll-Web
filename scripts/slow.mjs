import {mkdirSync} from 'node:fs';
mkdirSync('.artifacts/slow',{recursive:true});
import { chromium } from 'playwright';
const browser=await chromium.launch({channel:'chrome'});
try{
const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const p=await c.newPage();
const s=await c.newCDPSession(p);
await s.send('Network.enable');
await s.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:209715,uploadThroughput:96000});
const start=Date.now();
p.on('requestfinished',r=>console.log((Date.now()-start)/1000,r.url().split('/').pop()));
p.on('pageerror',e=>console.log(e));
await p.goto(new URL('tour.html',process.env.TEST_URL || 'http://127.0.0.1:4478/').href);
await p.waitForTimeout(1500);
for (let i of [0,.2,.4,.6,.601,.602,.603,.604]){
 await p.evaluate(j=>scrollTo(0,j===0?520:(document.body.scrollHeight-innerHeight)*j),i);
 await p.waitForTimeout(1500);
 console.log(i,await p.evaluate(()=>[document.querySelector('.scene-caption h2').innerText,...[...document.querySelectorAll('.stage video')].map(e=>[e.currentTime,e.readyState,e.seeking,e.nextElementSibling.hidden,e.nextElementSibling.width])]));
 await p.screenshot({path:'.artifacts/slow/frame-'+i+'.jpg'});
}
}finally{await browser.close()}
