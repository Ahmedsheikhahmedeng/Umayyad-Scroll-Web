import {mkdirSync} from 'node:fs';
mkdirSync('.artifacts/preview',{recursive:true});
import { chromium } from 'playwright';
const browser=await chromium.launch({channel:'chrome'});
for(const [width,height] of [[1440,900],[390,844],[1280,720],[768,1024],[375,667]]){
  const page=await browser.newPage({viewport:{width,height},locale:'tr-TR'});
  page.on('pageerror',console.log);
  await page.goto(process.env.TEST_URL || 'http://127.0.0.1:4478/');
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(600);
  await page.screenshot({path:'.artifacts/preview/home-'+width+'.jpg',quality:92});
  await page.close();
}
await browser.close();
