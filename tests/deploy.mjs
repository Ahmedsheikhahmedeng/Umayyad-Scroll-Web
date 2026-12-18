import assert from 'node:assert/strict';
import {readFileSync,existsSync,readdirSync} from 'node:fs';
import {chromium} from 'playwright';
import {filenames} from '../src/pages.mjs';

const base=process.env.TEST_URL || 'http://127.0.0.1:4478/';
const files=readdirSync('dist',{recursive:true});
const read=file=>readFileSync('dist/'+file,'utf8');
const errors=[];
const pages=Object.values(filenames).flatMap(group=>Object.values(group));
const sitemap=existsSync('dist/sitemap.xml')?read('sitemap.xml'):'';
assert.equal(sitemap.match(/<loc>/g)?.length||0,sitemap?8:0);
assert.equal(read('robots.txt').includes('Sitemap:'),Boolean(sitemap));
for(const file of files){
  assert.doesNotMatch(file,/^\.|node_modules|\.(zip|env|log|map|mjs)$/);
  if(/\.(html|css|txt|xml)$/.test(file))assert.doesNotMatch(read(file),/localhost|127\.0\.0\.1|undefined/,file);
}
for(const [,file] of read('scene.css').matchAll(/url\(["']?([^"')?]+)/g))assert.ok(files.includes(file),file);
for(let i=0;i<30;i++)assert.ok(files.includes('media/preview/portrait-tour/'+i+'.webp'));
for(const file of files.filter(file=>file.endsWith('.mp4'))){
  const res=await fetch(base+file,{headers:{Range:'bytes=1-8'}});
  assert.equal(res.status,206);
  assert.equal(res.headers.get('content-type'),'video/mp4');
  assert.equal((await res.arrayBuffer()).byteLength,8);
}
assert.equal((await fetch(base+'missing/subpage')).status,404);
const browser=await chromium.launch({channel:'chrome'});
try{
  for(const file of pages){
    const p=await browser.newPage({viewport:{width:1280,height:800}});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
    await p.goto(base+file);
    await p.evaluate(()=>document.fonts.ready);
    const refs=await p.evaluate(()=>{
      const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id);
      if(new Set(ids).size!==ids.length)throw Error('Duplicate ID');
      JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent);
      return Array.from(document.querySelectorAll('[href],[src],[srcset]'),el=>
        el.getAttribute('href')||el.getAttribute('src')||el.getAttribute('srcset')).filter(Boolean);
    });
    for(const ref of refs){
      const url=new URL(ref,p.url());
      if(url.origin!==new URL(base).origin)continue;
      const prefix=new URL(base).pathname;
      assert.ok(url.pathname.startsWith(prefix),file+' → '+ref);
      const target=url.pathname.slice(prefix.length)||'index.html';
      assert.ok(files.includes(target),file+' → '+target);
      if(url.hash)assert.ok(read(target).includes('id="'+url.hash.slice(1)+'"'),file+' → '+ref);
    }
    const canonical=await p.locator('link[rel=canonical]').count();
    assert.equal(canonical,Number(Boolean(sitemap)&&!file.startsWith('404')),file);
    if(canonical){
      const url=await p.locator('link[rel=canonical]').getAttribute('href');
      assert.ok(sitemap.includes('<loc>'+url+'</loc>'));
      assert.equal(await p.locator('link[hreflang]').count(),3);
    }
    if(file.startsWith('arsiv')){
      assert.equal(await p.locator('.photo-credits li').count(),11);
      assert.equal(await p.locator('.reference-groups li').count(),6);
      await p.setViewportSize({width:390,height:844});
      await p.locator('.credits .text-link').click();
      await p.waitForURL('**#photography');
      await p.waitForFunction(()=>!document.documentElement.classList.contains('lenis-scrolling') &&
        document.querySelector('#photography h3').getBoundingClientRect().top<innerHeight/2,null,{timeout:4500});
      const heading=await p.locator('#photography h3').boundingBox();
      assert.ok(heading.y>(await p.locator('.bar').boundingBox()).height);
      await p.setViewportSize({width:1280,height:800});
    }
    await p.addScriptTag({path:'node_modules/axe-core/axe.min.js'});
    const violations=await p.evaluate(async()=>(await axe.run()).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    if(violations.length)errors.push([file,violations]);
    await p.close();
  }
  assert.deepEqual(errors,[]);
  console.log('Checked all pages, internal links, video ranges, metadata and accessibility');
}finally{await browser.close()}
