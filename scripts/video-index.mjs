import {readFileSync} from 'node:fs';

// These two silent fast-start MP4s have one AVC track, 30 fps, no reordered
// frames and contiguous samples. Index the checked-in files once at build time.
export function mobileIndex(name,seconds){
  const file=readFileSync('public/media/'+name+'.mp4');
  const box=type=>{
    const start=file.indexOf(type);
    if(start<4)throw Error('Missing '+type+' in '+name);
    return file.subarray(start+4,start-4+file.readUInt32BE(start-4));
  };
  const entries=(type,offset=4)=>{
    const table=box(type);
    return Array.from({length:table.readUInt32BE(offset)},(_,i)=>table.readUInt32BE(offset+4+i*4));
  };
  const sizes=entries('stsz',8), keys=entries('stss'), gop=keys[1]-1;
  const start=entries('stco')[0];
  const config=box('avcC');
  if(sizes.length!==seconds*30 || !gop || keys.some((n,i)=>n!==1+i*gop) ||
    file.subarray(0,start).includes('ctts') || sizes.reduce((n,size)=>n+size,start)!==file.length ||
    file.indexOf('avcC')>start)throw Error('Unexpected mobile video layout in '+name);
  return {start,sizes,gop,codec:'avc1.'+config.subarray(1,4).toString('hex'),description:[...config]};
}
