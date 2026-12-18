import {mkdirSync} from 'node:fs';
mkdirSync('.artifacts/browser',{recursive:true});
import {chromium} from 'playwright';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const issues=[];
try{
for (const [w,h] of [[320,568],[375,667],[720,440],[768,1024],[945,680],[1024,768],[1440,900],[1920,1080]]){
 const p=await browser.newPage({viewport:{width:w,height:h}});
 p.on('pageerror',e=>issues.push(e.message));
 await p.goto(pathToFileURL(resolve('dist/index.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 console.log(w,await p.evaluate(()=>[document.querySelector('h1').getBoundingClientRect().bottom,document.querySelector('.clock').innerText,document.querySelector('.nav').getBoundingClientRect().right]));
 if (await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth)) issues.push('overflow:'+w);
 if (w===945||w===320||w===1920||w===720) await p.screenshot({path:'.artifacts/browser/file-'+w+'.jpg'});
 if (w===375||w===1440){
  await p.locator('#architecture').evaluate(el=>el.scrollIntoView());
 await p.locator('.solo').first().click();
  await p.waitForTimeout(1300);
  await p.evaluate(()=>document.querySelector('input').focus());
  await p.keyboard.press('End');
  await p.waitForTimeout(750);
  assert.equal(await p.evaluate(()=>document.querySelector('.build video').currentTime>14.9),true);
  await p.keyboard.press('Home');
  await p.waitForTimeout(750);
  assert.equal(await p.evaluate(()=>document.querySelector('.build video').currentTime<.1),true);
 }
 await p.close();
}
for (const [iso,prayer,day] of [
 ['2026-12-16T20:59:40Z','Fajr',1],
 ['2026-12-16T21:00:10Z','Fajr',0],
 ['2026-12-17T04:00:00Z','Dhuhr',0]
]){
 const p=await browser.newPage({timezoneId:'America/New_York',reducedMotion:'reduce'});
 await p.clock.setFixedTime(new Date(iso));
 await p.goto(base+'#vakitler');
 console.log(iso, await p.locator('.now').first().innerText(),await p.locator('#date-label').innerText(),await p.locator('.countdown').innerText(),await p.locator('.current dt').allTextContents());
 assert.equal(await p.locator('.schedule dd').count(),6);
 assert.equal(await p.locator('.prayer-name').innerText(),prayer);
 const time=await p.locator('.clock time').innerText();
 await p.locator('[data-day="-1"]').click();
 assert.equal(await p.locator('.clock time').innerText(),time);
 await p.locator('.clock').click();
 assert.equal(await p.locator('.today').getAttribute('data-offset'),String(day));
 assert.equal(await p.locator('.schedule .current dt').innerText(),prayer);
 assert.equal(await p.locator('.schedule .current dd').innerText(),time);
 await p.close();
}
assert.equal((await fetch(base+'media/umayyad-mobile.mp4',{headers:{Range:'bytes=1-3'}})).status,206);
assert.equal((await fetch(base+'missing')).status,404);
console.log('issues',issues);assert.equal(issues.length,0);
}finally{await browser.close()}
