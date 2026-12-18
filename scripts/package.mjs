import {execFileSync} from 'node:child_process';
import {mkdirSync,renameSync,rmSync} from 'node:fs';
import {resolve} from 'node:path';

mkdirSync('release',{recursive:true});

function archive(name,cwd,entries){
  const staged=resolve('release/'+name+'.tmp.zip');
  const output=resolve('release/'+name+'.zip');
  rmSync(staged,{force:true});
  execFileSync('zip',['-Xqr','-1',staged,...entries,'-x','*/.DS_Store','*/._*'],{cwd});
  execFileSync('unzip',['-tq',staged],{stdio:'inherit'});
  renameSync(staged,output);
  console.log(output);
}

archive('Emevi-Camii-Web','dist',['.']);
archive('Emevi-Camii-Kaynak','.',[
  'src','public','tests','scripts','docs','README.md','.gitignore','.vscode/settings.json',
  '.github/workflows/pages.yml','netlify.toml','package.json','package-lock.json'
]);
