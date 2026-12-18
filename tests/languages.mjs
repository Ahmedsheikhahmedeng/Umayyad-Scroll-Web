import {chromium} from 'playwright';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {filenames} from '../src/pages.mjs';
import {labels} from '../src/lang.mjs';
import {scenes} from '../src/tour-data.mjs';
const browser=await chromium.launch({channel:'chrome'});
const out='.artifacts/languages';
mkdirSync(out,{recursive:true});
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const problems=[];
// The logo-only subset used to pass document.fonts.check while breaking
// joining inside words. Check the fonts actually used for the glyphs.
async function checkArabicHeadings(page,selector){
  const session=await page.context().newCDPSession(page);
  try{
    await session.send('DOM.enable');
    await session.send('CSS.enable');
    const {root}=await session.send('DOM.getDocument');
    const {nodeIds}=await session.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector});
    assert.ok(nodeIds.length,selector);
    for(const nodeId of nodeIds){
      const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});
      assert.deepEqual(fonts.map(f=>f.familyName),['Amiri'],page.url()+' '+selector+' '+JSON.stringify(fonts));
    }
  }finally{await session.detach()}
}
async function test(lang,width,height){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<600,locale:'tr-TR'});
  const ar=lang==='ar';
  const name=lang+'-'+width;
  p.on('pageerror',e=>problems.push([name,e.message]));
  p.setDefaultTimeout(6000);
  const capture=async id=>p.screenshot({path:out+'/'+name+'-'+id+'.jpg',quality:85});
  await p.goto(base+filenames[lang].index);
  await p.evaluate(()=>document.fonts.ready);
  assert.equal(await p.locator('html').getAttribute('dir'),ar?'rtl':'ltr');
  assert.deepEqual(await p.locator('.schedule dt').allTextContents(),labels(lang).prayers);
  const check=async section=>{
    const layout=await p.evaluate(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect();
      const overlap=(a,b)=>a.width*b.width>0 && a.left<b.right && b.left<a.right && a.top<b.bottom && a.bottom>b.top;
      const bar=['.brand','.nav','.clock','.language','.menu-toggle'].map(box);
      const errors=[];
      for(let i=0;i<bar.length;i++) for(let j=i+1;j<bar.length;j++) if(overlap(bar[i],bar[j])) errors.push(['overlap',i,j]);
      if(document.documentElement.scrollWidth>innerWidth+1)errors.push(['overflow',document.documentElement.scrollWidth]);
      if(bar.some(b=>b.left<-1||b.right>innerWidth+1)) errors.push('header overflow');
      if(/[İığŞşÇç]|\b(Emevî|Camii|Cami|Avlu|Harim|Keşfet)\b/.test(document.body.innerText))errors.push('Turkish');
      return errors;
    });
    if(layout.length)problems.push([name,section,layout]);
  };
  await check('home');
  await capture('start');
  if([320,390,1440].includes(width)){
    if(ar)await checkArabicHeadings(p,'.hero h1,.history h2,.gallery-heading h2,.times h2,.visit h2');
    await p.locator('.history').evaluate(el=>el.scrollIntoView());
    await p.waitForTimeout(150);
    await capture('history');
    for(const id of ['mimari','vakitler']){
      await p.locator('#'+id).evaluate(el=>el.scrollIntoView());
      await p.waitForTimeout(150);
      await capture(id);
      await check(id);
    }
    for(const type of ['arsiv','404']){
      await p.goto(base+filenames[lang][type]);
      await p.evaluate(()=>document.fonts.ready);
      await check(type);
      if(ar&&type==='arsiv')await checkArabicHeadings(p,'.archive-title h1,.timeline h2,.timeline h3,.credits h2,.credits h3');
      if(type==='arsiv')await capture(type);
      assert.equal(await p.locator('.language').getAttribute('href'),filenames[ar?'en':'ar'][type]);
    }
  }
  await p.close();
}
async function switchLanguage(width,height){
  const p=await browser.newPage({viewport:{width,height}});
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>problems.push([width,p.url(),e.message]));
  await p.goto(base+'?frame=610#tur');
  await p.waitForURL('**/tour.html?frame=160');
  await p.waitForFunction(()=>document.querySelector('.walk video').readyState>1);
  await p.locator('.stage input').evaluate(el=>{el.value='160';el.dispatchEvent(new Event('input'))});
  await p.waitForFunction(()=>document.querySelector('.stage h2').innerText==='The fountain');
  async function change(lang){
    await p.click('.language');
    await p.waitForSelector('html[lang="'+lang+'"]');
    await p.waitForLoadState('load');
    await p.waitForTimeout(320);
    console.log(width,lang,p.url());
  }
  await change('ar');
  await p.waitForFunction(()=>document.querySelector('.stage h2').innerText==='بحرة الوضوء');
  await p.evaluate(()=>document.fonts.ready);
  await checkArabicHeadings(p,'.scene-caption h2,.place');
  assert.ok(Math.abs(+await p.locator('.stage input').inputValue()-160)<=1);
  await p.click('.film-home');
  await p.waitForSelector('.hero');
  await p.locator('#mimari').evaluate(el=>el.scrollIntoView());
  await p.selectOption('#space','5');
  await change('en');
  assert.equal(await p.inputValue('#space'),'5');
  await p.locator('#vakitler').evaluate(el=>el.scrollIntoView());
  await p.click('[data-day="1"]');
  await change('ar');
  assert.equal(await p.getAttribute('.today','data-offset'),'1');
  await p.goto(base);
  await p.waitForURL('**/ar.html');
  await p.locator('.history .text-link[href*=arsiv]').click();
  await p.waitForURL('**/arsiv-ar.html');
  await p.locator('#kaynaklar').evaluate(el=>el.scrollIntoView());
  await change('en');
  assert.ok(p.url().endsWith('arsiv.html#kaynaklar'));
  await p.close();
}
try{
  for(const lang of ['ar','en']) assert.deepEqual(labels(lang).guide.map(s=>s.length),scenes.map(s=>s.length));
  for(const [width,height] of [[390,844],[1440,900],[320,568],[375,667],[720,440],[768,1024],[945,680],[1024,768],[1080,840],[1200,800],[1920,1080]]){
    await Promise.all(['ar','en'].map(lang=>test(lang,width,height)));
  }
  console.log('Layout',JSON.stringify(problems));
  await Promise.all([switchLanguage(390,844),switchLanguage(1440,900)]);
  assert.deepEqual(problems,[]);
}finally{await browser.close()}
