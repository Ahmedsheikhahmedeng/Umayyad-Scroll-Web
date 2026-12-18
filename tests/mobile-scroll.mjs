import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';

const browser=process.env.WEBKIT ? await webkit.launch() : await chromium.launch({channel:'chrome'});
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const phone={viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2};

async function scroll(page,at){
  await page.evaluate(t=>{
    const seconds=document.querySelector('input').max/30;
    scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*t/seconds);
  },at);
}

async function nativeFrame(page,at){
  await page.waitForFunction(t=>{
    const v=document.querySelector('video');
    return v.readyState>=2 && !v.seeking && Math.abs(v.currentTime-t)<.05 && v.nextElementSibling.hidden;
  },at);
}

try{
  for(const [page,width,height] of [['architecture',720,1280],['tour-ar',900,900]]){
    const p=await browser.newPage(phone);
    p.setDefaultTimeout(12000);
    const issues=[];
    p.on('pageerror',e=>issues.push(e.message));
    p.on('request',r=>{if(r.url().includes('/media/preview/'))issues.push(r.url())});
    // Delay the main stream. The chosen position can still arrive via Range.
    const {promise,resolve}=Promise.withResolvers();
    await p.route('**/*.mp4',async route=>{
      if(!route.request().headers().range)await promise;
      await route.continue();
    });
    await p.addInitScript(()=>{
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,...args){
        const result=draw.call(this,image,...args);
        if(this.canvas.isConnected && image instanceof VideoFrame){
          this.canvas.dataset.time=image.timestamp/1e6;
        }
        return result;
      };
    });
    try{
      await p.goto(base+page+'.html',{waitUntil:'domcontentloaded'});
      for(const t of [6.08,6.24,6.15,2.12]){
        await scroll(p,t);
        await p.waitForFunction(t=>{
          const c=document.querySelector('video + canvas');
          return c && !c.hidden && Math.abs(Number(c.dataset.time)-t)<.04;
        },t);
      }
      const canvas=p.locator('video + canvas');
      assert.deepEqual(await canvas.evaluate(c=>[c.width,c.height]),[width,height]);
      assert.deepEqual(await canvas.boundingBox(),await p.locator('video').boundingBox());
      resolve();
      await nativeFrame(p,2.12);
      // Compare the actual image at handoff, including frame timing and crop.
      const difference=await p.evaluate(()=>{
        const v=document.querySelector('video');
        const c=document.createElement('canvas');
        c.width=180;c.height=320;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        function pixels(image){
          ctx.drawImage(image,0,0,c.width,c.height);
          return ctx.getImageData(0,0,c.width,c.height).data;
        }
        const original=pixels(v),scrub=pixels(v.nextElementSibling);
        return original.reduce((s,x,i)=>s+Math.abs(x-scrub[i]),0)/original.length;
      });
      assert.ok(difference<5,'Native and scrub frames differ by '+difference);
      await scroll(p,4.1);
      await nativeFrame(p,4.1);
      assert.deepEqual(issues,[]);
      console.log(page,width+'×'+height,'frame match, reverse scroll and recovery passed',difference);
    }finally{
      resolve();
      await p.close();
    }
  }

  // The controls must still work on phones without WebCodecs.
  const p=await browser.newPage(phone);
  await p.addInitScript(()=>Object.defineProperty(window,'VideoDecoder',{value:undefined}));
  await p.goto(base+'tour.html');
  await scroll(p,3.3);
  await nativeFrame(p,3.3);
  await p.locator('.time-play').click();
  await p.waitForFunction(()=>document.querySelector('video').currentTime>3.6);
  await p.close();
}finally{await browser.close()}
