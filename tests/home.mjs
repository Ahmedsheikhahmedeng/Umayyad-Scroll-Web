import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';
const browser=await chromium.launch({channel:'chrome'});
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
mkdirSync('.artifacts/check',{recursive:true});
const errors=[];
try {
for (const [width,height] of [[1440,900],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},locale:'tr-TR',timezoneId:'America/Los_Angeles',hasTouch:width===390});
  await page.addInitScript(()=>document.addEventListener("error",e=>{if(e.target instanceof HTMLVideoElement)console.log("media",e.target.error?.message)},true));
  page.on("console",msg=>console.log(msg.text()));
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(r.status()>=400) errors.push(r.url()+':'+r.status())});
  await page.goto(base);
  const capture=async name=>{
    await page.waitForTimeout(450);
    await page.screenshot({path:'.artifacts/check/'+width+'-'+name+'.jpg',quality:85});
  };
  const click=async id=>page.locator(id).first().click({timeout:3000});
  const goto=async id=>{
    await page.evaluate(id=>document.getElementById(id).scrollIntoView(), id);
    await page.waitForTimeout(190);
  };
  await capture('start');
  const sound=width>760?'.listen':'.tools .sound';
  await click(sound);
  await page.waitForSelector(sound+'[aria-pressed="true"]',{timeout:4000});
  await click(sound);
  if(width===390){
    await click('.menu-toggle');await capture('menu');await click('#mobile a[href="#tarihce"]');
  }else await click('.nav a[href="#tarihce"]');
  await page.waitForTimeout(1050);
  await capture('history');
  await goto('mimari');
  await capture('gallery');
  await click('.gallery [data-step="1"]');
  await click('.slide:not([hidden]) button');
  await click('.zoom [data-step="1"]');
  await capture('zoom');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#space').inputValue(),'2');
  await page.selectOption('#space','6');
  await goto('mimari');
  await capture('gallery2');
  await goto('vakitler');
  const date=await page.locator('#date-label').innerText();
  await capture('times');
  await click('[data-day="1"]');
  assert.notEqual(await page.locator('#date-label').innerText(),date);
  await click('.today');
  assert.equal(await page.locator('#date-label').innerText(),date);
  console.log(date,await page.locator('.schedule').innerText());
  await goto('ziyaret');
  await capture('visit');
  await page.emulateMedia({reducedMotion:'reduce'});
  await goto('baslangic');
  await capture('reduced');
  assert.equal(await page.locator('.scrub').count(),0);
  assert.equal(await page.evaluate(()=>document.body.scrollWidth),width);
  await page.close();
}
console.log({errors});
assert.equal(errors.length,0);
} finally {await browser.close()}
