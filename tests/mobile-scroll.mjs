import {chromium} from 'playwright';
import assert from 'node:assert/strict';

const browser=await chromium.launch({channel:'chrome'});
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
try{
  for(const [page,film] of [['architecture','plan'],['tour-ar','tour']]){
    const p=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    p.setDefaultTimeout(10000);
    // Hold the movie back while scrolling in both directions within one second.
    const {promise,resolve}=Promise.withResolvers();
    await p.route('**/*.mp4',async route=>{await promise;await route.continue()});
    await p.addInitScript(()=>{
      const draw=CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage=function(image,x,y,...args){
        const result=draw.call(this,image,x,y,...args);
        if(image.src?.includes('/preview/scroll/')){
          this.canvas.dataset.frame=[image.src.split('/').pop(),x,y].join('/');
        }
        return result;
      };
    });
    try{
      await p.goto(base+page+'.html',{waitUntil:'domcontentloaded'});
      for(const t of [.2,.5,.8,.2]){
        await p.evaluate(t=>{
          const seconds=document.querySelector('input').max/30;
          scrollTo(0,(document.documentElement.scrollHeight-innerHeight)*t/seconds);
        },t);
        await p.waitForFunction(({film,t})=>{
          const c=document.querySelector('video + canvas');
          const cols=film==='plan'?5:6;
          const n=Math.round(t*10);
          return c && !c.hidden && c.dataset.frame===[film+'-0.webp',n%cols*c.width,Math.floor(n/cols)*c.height].join('/');
        },{film,t});
      }
      assert.deepEqual(await p.locator('video + canvas').boundingBox(),await p.locator('video').boundingBox());
      resolve();
      await p.waitForFunction(()=>{
        const v=document.querySelector('video');
        return v.readyState>=2 && !v.seeking && Math.abs(v.currentTime-.2)<.05 && v.nextElementSibling.hidden;
      });
      console.log(page,'portrait frames and video recovery passed');
    }finally{
      resolve();
      await p.close();
    }
  }
}finally{
  await browser.close();
}
