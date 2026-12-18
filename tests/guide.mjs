import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
const issues=[];
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
async function check(width,height,lang){
 const page=await browser.newPage({viewport:{width,height},hasTouch:width<500});
 const ar=lang==='ar';
 page.setDefaultTimeout(7000);
 page.on('pageerror',e=>issues.push(e.message));
 for(const chapter of [0,1]){
  const seconds=chapter?30:15;
  const url=base+(chapter?'tour':'architecture')+(ar?'-ar':'')+'.html';
  await page.goto(url);
  await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
  await page.waitForTimeout(500);
  const caption=page.locator('.guide-layer');
  const player=page.locator('video');
  const current=()=>player.evaluate(v=>v.currentTime);
  const button=page.locator('.time-play');
  await page.click('.annotations');
  assert.ok(!await caption.isVisible());
  await page.click('.annotations');
  assert.ok(await caption.isVisible());
  await button.click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime>.55);
  await button.click();
  assert.ok(await player.evaluate(v=>v.paused));
  assert.ok((await current())>=.5);
  assert.ok(await page.evaluate(()=>scrollY>0));
  await page.click('.open-script');
  assert.ok(await page.locator('.transcript').isVisible());
  assert.equal(await page.locator('[data-cue]').count(),chapter?8:6);
  await page.locator('[data-cue]').nth(1).click();
  await page.waitForFunction(t=>Math.abs(document.querySelector('video').currentTime-t)<.15,chapter?3.96:2.66);
  assert.match(await page.locator('.position-link').getAttribute('href'),/33\.5114,36\.3067/);
  await page.keyboard.press('Home');
  await page.waitForFunction(()=>document.querySelector('video').currentTime<.1);
  await page.locator('input').evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input'));},(seconds-.5)*30);
  await button.click();
  await page.waitForSelector('.film-next:visible');
  await page.waitForTimeout(260);
  assert.ok(await player.evaluate(v=>v.paused));
  assert.equal(page.url(),url);
  await button.click();
  await page.waitForFunction(()=>document.querySelector('video').currentTime<1);
  await page.waitForTimeout(280);
  await page.mouse.wheel(0,700);
  await page.waitForFunction(()=>document.querySelector('video').paused);
  if(width>500 && await page.locator('.enlarge').isVisible()){
    await page.click('.enlarge');
    await page.waitForFunction(()=>!!document.fullscreenElement);
    await page.click('.enlarge');
    await page.waitForFunction(()=>!document.fullscreenElement);
  }
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('input').focus();
  await page.keyboard.press('End');
  await page.waitForFunction(()=>document.querySelector('.stage').classList.contains('finished'));
  await page.emulateMedia({reducedMotion:'no-preference'});
  console.log('OK',width,url);
 }
 await page.close();
}
try{
 await Promise.all([check(390,844,'ar'),check(1440,900,'en')]);
 assert.deepEqual(issues,[]);
}finally{await browser.close()}
