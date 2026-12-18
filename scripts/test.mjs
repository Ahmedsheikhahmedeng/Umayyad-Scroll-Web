import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {serve} from './serve.mjs';
import {basePath} from './build.mjs';

// Exercise the fresh build on a private port, independently of any live preview.
const suites=['deploy','story','mobile-scroll','home','browser','guide','languages','films'];
const selected=process.argv.length>2 ? process.argv.slice(2) : suites;
const server=await serve('dist',0,basePath);
try{
  const TEST_URL='http://127.0.0.1:'+server.address().port+basePath;
  for(const suite of selected){
    if(!suites.includes(suite)) throw new Error('Unknown test '+suite);
    console.log('Running '+suite);
    const child=spawn(process.execPath,['tests/'+suite+'.mjs'],{
      stdio:'inherit',env:{...process.env,TEST_URL}
    });
    const [code]=await once(child,'exit');
    if(code!==0) throw new Error(suite+' failed');
  }
  console.log('Passed '+selected.length+' suites');
}finally{
  server.close();
}
