import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
const root='.artifacts/'+(process.argv[2]||'exhibit');
const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const b=await chromium.launch({channel:'chrome'});
const summary={};
summary.missingStatus=await fetch(base+'not-a-page').then(r=>r.status);
mkdirSync(root,{recursive:true});
async function shoot(label,path,target){
  const out=root+'/'+label;
  mkdirSync(out,{recursive:true});
  const report={errors:[],hover:[],keyboard:[],motion:{},vitals:{}};
  const snap=(p,id)=>p.screenshot({path:out+'/'+id+'.jpg',quality:82});
  for(const mode of ['d','m','r']){
    const mobile=mode==='m',reduce=mode==='r';
    const p=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:reduce?'reduce':'no-preference'});
    p.on('pageerror',e=>report.errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)report.errors.push(r.url())});
    const c=await p.context().newCDPSession(p);
    await c.send('Network.enable');
    const mediaIds=new Set();
    let received=0;
    c.on('Network.responseReceived',e=>{if(e.response.mimeType==='video/mp4')mediaIds.add(e.requestId)});
    c.on('Network.dataReceived',e=>{if(mediaIds.has(e.requestId))received+=e.encodedDataLength});
    if(mobile){
      await c.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:209715,uploadThroughput:96000});
      await c.send('Emulation.setCPUThrottlingRate',{rate:4});
    }
    await p.addInitScript(()=>{
      window.cls=0;
      new PerformanceObserver(l=>l.getEntries().forEach(e=>{if(!e.hadRecentInput)window.cls+=e.value})).observe({type:'layout-shift',buffered:true});
      new PerformanceObserver(l=>window.lcp=l.getEntries().at(-1).startTime).observe({type:'largest-contentful-paint',buffered:true});
    });
    await p.goto(base+path,{waitUntil:'domcontentloaded'});
    if(!mobile && !reduce && label!=='home'){await p.waitForTimeout(210);await snap(p,'d-00-opening')}
    await p.evaluate(()=>document.fonts.ready);
    await p.waitForTimeout(mobile?1600:reduce?1500:650);
    await snap(p,mode+'-01');
    report[mode]=await p.evaluate(()=>({lcp:window.lcp,cls:window.cls,title:document.title,description:document.querySelector('meta[name=description]').content,lang:document.documentElement.lang,overflow:document.documentElement.scrollWidth>innerWidth,heading:document.querySelector('h1').innerText,video:document.querySelector('video')?.currentSrc,dir:document.documentElement.dir,animations:document.getAnimations().length}));
    report[mode].beforeInteractionMediaBytes=received;
    report[mode].tapTargetsBelow24=await p.evaluate(()=>[...document.querySelectorAll('button,a,input,select')].filter(el=>{
      const r=el.getBoundingClientRect();
      return r.width>0 && r.height>0 && r.bottom>0 && r.y<innerHeight && (r.height<24 || r.width<24) && !el.classList.contains('skip');
    }).map(el=>el.className));
    if(mode==='d'){
      const og=await p.getAttribute('[property="og:image"]','content');
      report.ogStatus=(await p.request.get(og)).status();
      report.filmBytes=await p.evaluate(async()=>{const video=document.querySelector('video');if(!video?.currentSrc)return null;
        const r=await fetch(video.currentSrc,{method:'HEAD'});return r.headers.get('content-length');
      });
    }
    if(reduce){
      const a=await p.screenshot();
      await p.waitForTimeout(350);
      const z=await p.screenshot();
      report.reduced=await p.evaluate(()=>({
        hiddenText:[...document.querySelectorAll('h1,h2,h3,p,a')].filter(el=>{
          const css=getComputedStyle(el);
          return el.getBoundingClientRect().height>0 && (css.visibility==='hidden'||Number(css.opacity)<.05)
        }).length,
        runningAnimations:document.getAnimations().filter(a=>a.playState==='running').length
      }));
      report.reduced.moving=!a.equals(z);
      await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
      report.axe=await p.evaluate(async()=> (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa']})).violations.map(v=>[v.id,v.impact,v.nodes.map(n=>n.target)]));
    }else{
      if(!mobile){
        await p.keyboard.press('Tab');await snap(p,'k-01');
        report.keyboard.push(await p.evaluate(()=>[document.activeElement.innerText,getComputedStyle(document.activeElement).outline]));
        if(label==='home'){
          for(let i=0;i<15;i++){
            await p.keyboard.press('Tab');
            const check=await p.evaluate(()=>[document.activeElement.className,document.activeElement.innerText,getComputedStyle(document.activeElement).outline]);
            report.keyboard.push(check);
            if(check[0]==='scroll-cue') break;
          }
          await snap(p,'k-02');
          await p.evaluate(()=>{document.activeElement.blur();window.scrollTo(0,0)});await p.waitForTimeout(350);
        }
        if(label!=='home')await p.keyboard.press('Tab');
        await p.mouse.move(5,20);await p.waitForTimeout(250);
        const btn=p.locator(target).first();
        const capture=async mode=>{
          const rect=await btn.boundingBox();
          await p.screenshot({path:out+'/h-01-'+mode+'.jpg',clip:{x:rect.x-8,y:rect.y-8,width:rect.width+16,height:rect.height+16}});
          return await btn.evaluate(el=>[el.innerText,...[el,...el.querySelectorAll('img,svg,.arch-arrow')].map(item=>{const css=getComputedStyle(item);return [css.backgroundColor,css.width,css.transform]})]);
        };
        report.hover.push(await capture('rest'));
        await btn.hover();await p.waitForTimeout(500);report.hover.push(await capture('hover'));
      }
      if(label!=='home'){
        if(!mobile){
          for(let i=0;i<14;i++){
            const focus=await p.evaluate(()=>[document.activeElement.className,getComputedStyle(document.activeElement).outline]);
            report.keyboard.push(focus);
            if(focus[0]==='open-script')break;
            await p.keyboard.press('Tab');
          }
          await p.keyboard.press('Enter');
        }else await p.locator('.open-script').click();
        await p.waitForTimeout(500);
        await snap(p,mode+'-script');
        await p.keyboard.press('Escape');
        if(!mobile){
          report.afterEscape=await p.evaluate(()=>document.activeElement.className);
          await p.keyboard.press('Enter');
          await p.keyboard.press('Tab');
          await p.keyboard.press('Tab');
          await p.keyboard.press('Enter');
          await p.waitForTimeout(450);
          report.afterSelecting=await p.evaluate(()=>[document.activeElement.type, document.querySelector('video').currentTime,document.querySelector('.scene-caption h2').textContent]);
          await snap(p,'k-02-chapter');
        }
        report[mode].fps=await p.evaluate(()=>new Promise(resolve=>{
          let n=0;const t=performance.now(),next=now=>{
            const elapsed=now-t;n++;
            scrollTo(0,Math.max(0,elapsed));
            if(elapsed<1000)requestAnimationFrame(next);else resolve(Math.round(n*1000/elapsed));
          };requestAnimationFrame(next)
        }));
        for(const [i,val] of [.48,1].entries()){
          await p.evaluate(v=>scrollTo(0,v*(document.documentElement.scrollHeight-innerHeight)),val);
          await p.waitForTimeout(mobile?2250:620);
          if(label==='tour' && mobile){
            (report.frames??=[]).push(await p.evaluate(()=>{
              const c=document.querySelector('canvas'),v=document.querySelector('video');
              return {at:v.currentTime,source:c.hidden?'video':'preview',width:c.hidden?v.videoWidth:c.width};
            }));
          }
          await snap(p,mode+'-0'+(i+2));
        }
      }else{
        const {start,history,bridge,gate,span}=await p.evaluate(()=>{
          const top=selector=>document.querySelector(selector).getBoundingClientRect().top+scrollY;
          return {start:top('#architecture'),history:top('#tarihce'),bridge:top('.entrance'),gate:top('#walk'),span:document.querySelector('#walk').offsetHeight};
        });
        await p.evaluate(y=>scrollTo(0,y),start);
        await p.waitForTimeout(mobile?1300:540);await snap(p,mode+'-02');
        report[mode].fps=await p.evaluate(y=>new Promise(resolve=>{
          let n=0;const t=performance.now(),next=now=>{
            const dt=now-t;n++;scrollTo(0,y+dt);
            if(dt<1100)requestAnimationFrame(next);else resolve(Math.round(n*1000/dt));
          };requestAnimationFrame(next);
        }),start);
        for(const [i,y] of [start+span*.34,start+span/2,history,bridge,...[.29,.53,.76].map(t=>bridge+t*(gate-bridge)),gate,gate+span*.15,gate+span*.48,gate+span,gate+span+1.16*p.viewportSize().height].entries()){
          await p.evaluate(y=>scrollTo(0,y),y);
          await p.waitForTimeout(mobile?1700:560);
          await snap(p,mode+'-'+String(3+i).padStart(2,'0'));
        }
      }
    }
    report[mode].transferredMediaBytes=received;
    if(label==='architecture' && mode==='d'){
      await p.locator('.film-next').click();
      await snap(p,'d-90');
      await p.waitForTimeout(195);
      await snap(p,'d-91');
      await p.waitForTimeout(800);
      await snap(p,'d-92');
    }
    await p.close();
  }
  writeFileSync(out+'/report.json',JSON.stringify(report,null,2));
  summary[label]=report;
}
try{
 // Serialize throttled tabs so that the performance runs do not compete for GPU time.
 await shoot('home','index.html','.scroll-cue');
 await shoot('architecture','architecture.html','.time-play');
 await shoot('tour','tour-ar.html','.time-play');
 writeFileSync(root+'/summary.json',JSON.stringify(summary,null,2));
 console.log(Object.entries(summary).filter(([k])=>k!=='missingStatus').map(([k,v])=>[k,v.m,v.errors,v.axe]));
}finally{await b.close()}
