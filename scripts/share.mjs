import {chromium} from 'playwright';
const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1200,height:630},reducedMotion:'reduce'});
  for (const ar of [false,true]) {
    await page.goto(new URL(ar?'ar.html':'index.html',process.env.TEST_URL || 'http://127.0.0.1:4478/').href);
    await page.addStyleTag({content:'.tools,.bar nav,.hero-actions{visibility:hidden}.heading{margin-top:14svh}.hero h1{font-size:17svh}'});
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:ar?'public/media/share-ar.jpg':'public/media/share.jpg',quality:90});
  }
} finally {
  await browser.close();
}
