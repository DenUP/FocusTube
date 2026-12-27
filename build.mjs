import { execFileSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { integrate } from './integrate.mjs';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
execFileSync('git', ['submodule','update','--init','--recursive'], {stdio:'inherit'});
if (!existsSync('DeArrow/config.json')) copyFileSync('DeArrow/config.json.example','DeArrow/config.json');
for (const args of [['ci'], ['run','build:chrome']]) {
  execFileSync('npm', args, {cwd:'DeArrow',stdio:'inherit',shell:process.platform === 'win32'});
}
const file = 'DeArrow/dist/manifest.json';
const manifest = integrate(JSON.parse(readFileSync(file,'utf8')));
cpSync('focus','DeArrow/dist/focus',{recursive:true});
copyFileSync('LICENSE','DeArrow/dist/LICENSE.txt');
writeFileSync(file, JSON.stringify(manifest,null,2));
console.log('FocusTube готов в DeArrow/dist');
