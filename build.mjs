import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { withFreeBuild } from './free-build.mjs';
import { integrate } from './integrate.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
execFileSync('git', ['submodule','update','--init','--recursive'], {stdio:'inherit'});
withFreeBuild('DeArrow', () => {
  for (const args of [['ci'], ['run','build:chrome']]) {
    execFileSync('npm', args, {cwd:'DeArrow',stdio:'inherit',shell:process.platform === 'win32'});
  }
});
const file = 'DeArrow/dist/manifest.json';
const manifest = integrate(JSON.parse(readFileSync(file,'utf8')));
cpSync('focus','DeArrow/dist/focus',{recursive:true});
copyFileSync('LICENSE','DeArrow/dist/LICENSE.txt');
writeFileSync(file, JSON.stringify(manifest,null,2));
console.log('FocusTube готов в DeArrow/dist');
