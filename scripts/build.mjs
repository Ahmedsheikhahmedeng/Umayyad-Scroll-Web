import {chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
import {build, transform} from 'esbuild';
import {mobileIndex} from './video-index.mjs';
import {page, filenames} from '../src/pages.mjs';

// A portable build must never advertise the preview server to search engines.
function siteBaseUrl(){
  const configured=process.env.SITE_URL?.trim() ||
    (process.env.NETLIFY && process.env.URL) ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://'+process.env.VERCEL_PROJECT_PRODUCTION_URL);
  if(!configured) return '';
  const url=new URL(configured);
  if(url.protocol!=='https:' || !/^\/[A-Za-z0-9._~\/-]*$/.test(url.pathname) || url.username || url.password ||
     url.search || url.hash || /^(localhost|127\.|\[::1\]|0\.0\.0\.0)/i.test(url.hostname)){
    throw new Error('SITE_URL must be a public HTTPS base URL without a query, fragment or credentials.');
  }
  return url.origin+url.pathname.replace(/\/+$/,'');
}

const baseUrl=siteBaseUrl();
export const basePath=baseUrl ? new URL(baseUrl+'/').pathname : '/';
mkdirSync('.artifacts',{recursive:true});
const out=mkdtempSync('.artifacts/build-');
const write=(file,text)=>writeFileSync(join(out,file),text);
try{
  cpSync('public',out,{recursive:true,filter:path=>!path.split(/[\\/]/).some(part=>part.startsWith('.'))});
  await build({
    entryPoints:['src/main.js'],bundle:true,minify:true,legalComments:'linked',
    define:{MOBILE_VIDEO_INDEX:JSON.stringify([mobileIndex('umayyad-mobile',15),mobileIndex('tour-small',30)])},
    outfile:join(out,'scene.js')
  });
  const css=['scene','credits'].map(name=>readFileSync('src/styles/'+name+'.css','utf8')).join('\n');
  write('scene.css',(await transform(css,{loader:'css',minify:true})).code);
  const revision=createHash('sha256').update(readFileSync(join(out,'scene.js'))).digest('hex').slice(0,12);
  const paths=[];
  for(const [lang,pages] of Object.entries(filenames)){
    for(const [type,name] of Object.entries(pages)){
      write(name,page(type,baseUrl,lang).replace('src="scene.js"','src="scene.js?v='+revision+'"'));
      if(type!=='404')paths.push(name==='index.html'?'':name);
    }
  }
  write('robots.txt','User-agent: *\nAllow: /\n'+(baseUrl?'Sitemap: ' +baseUrl+'/sitemap.xml\n':''));
  if(baseUrl){
    write('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path=>'<url><loc>' +baseUrl+'/'+path+'</loc></url>').join('\n')}
</urlset>\n`);
  }
  // Commit only a complete build. Never merge with files from an older release.
  rmSync('dist',{recursive:true,force:true});
  chmodSync(out,0o755);
  renameSync(out,'dist');
  console.log('Built dist/ · '+(baseUrl || 'portable build, set SITE_URL for canonical URLs and sitemap'));
}finally{
  rmSync(out,{recursive:true,force:true});
}
