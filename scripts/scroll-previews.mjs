// Optional asset preparation. The generated sheets are checked into public/.
// Run after replacing either 30 fps portrait video. FFMPEG may be an absolute path.
import {execFileSync} from 'node:child_process';
import {mkdirSync} from 'node:fs';

const dir='public/media/preview/scroll';
mkdirSync(dir,{recursive:true});
for(const [file,name,size,tiles] of [
  ['umayyad-mobile','plan','216:384','5x6'],
  ['tour-small','tour','288:288','6x5']
]){
  // Each sheet covers three seconds. Select actual frames; never interpolate.
  execFileSync(process.env.FFMPEG || 'ffmpeg',[
    '-hide_banner','-loglevel','error','-y','-i','public/media/'+file+'.mp4','-an',
    '-vf',"select='not(mod(n,3))',scale="+size+':flags=lanczos,tile='+tiles,
    '-fps_mode','passthrough','-c:v','libwebp','-quality','47','-compression_level','3',
    '-start_number','0',dir+'/'+name+'-%d.webp'
  ],{stdio:'inherit'});
}
