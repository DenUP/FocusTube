import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { integrate } from './integrate.mjs';
test('adds focus controls without changing upstream access', () => {
  const m = integrate({manifest_version:3, permissions:['storage'], action:{default_popup:'popup.html'}, content_scripts:[{js:['original.js']}]});
  assert.deepEqual(m.permissions,['storage']);
  assert.equal(m.content_scripts.length,2);
  assert.equal(m.action.default_popup,'focus/index.html');
  assert.throws(() => integrate({manifest_version:2}));
});
test('settings, SPA navigation and disabling', async () => {
  const attrs = new Set(), events = {}, location = {pathname:'/'};
  let change;
  const chrome = {storage:{onChanged:{addListener:fn=>change=fn},local:{get:async()=>({})}}};
  const document = {documentElement:{toggleAttribute:(k,v)=>v?attrs.add(k):attrs.delete(k)}};
  vm.runInNewContext(readFileSync('focus/content.js','utf8'),{chrome,location,document,window:{addEventListener:(k,v)=>events[k]=v}});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(attrs.size,0);
  change({focusTube:{newValue:{enabled:true,home:true,shorts:true}}},'local');
  assert.equal(attrs.size,2);
  location.pathname='/results';
  events['yt-navigate-finish']();
  assert.deepEqual([...attrs],['data-ft-shorts']);
  change({focusTube:{}},'local');
  assert.equal(attrs.size,0);
});
test('popup restores settings and writes selected filters', async () => {
  const inputs = ['enabled','shorts','home','related','comments'].map(id=>({id}));
  const nodes = Object.fromEntries(inputs.map(input=>['#'+input.id,input]));
  const document = {querySelectorAll:()=>inputs,querySelector:k=>nodes[k]??={}};
  let saved;
  const chrome = {storage:{local:{get:async()=>({}),set:async o=>{saved=o.focusTube}}}};
  vm.runInNewContext(readFileSync('focus/popup.js','utf8'),{document,chrome});
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(nodes.fieldset.disabled,true);
  inputs[0].checked=true;
  await inputs[0].onchange();
  assert.equal(nodes.fieldset.disabled,false);
  assert.deepEqual({...saved},{enabled:true,shorts:true,home:true,related:true,comments:false});
});

import { withFreeBuild } from './free-build.mjs';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

test('free build works with fresh and existing config and restores it on failure', t => {
  const dir = mkdtempSync(join(tmpdir(), 'focus-build-'));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  mkdirSync(join(dir,'src'));
  writeFileSync(join(dir,'src/background.ts'), '!CompileConfig["freeAccess"]');
  const file = join(dir,'config.json');
  writeFileSync(file+'.example', '{}');
  withFreeBuild(dir, () => assert.equal(JSON.parse(readFileSync(file)).freeAccess,true));
  assert.equal(existsSync(file),false);
  const old = '{"freeAccess":false,"serverAddress":"custom"}';
  writeFileSync(file, old);
  assert.throws(() => withFreeBuild(dir, () => {
    assert.deepEqual(JSON.parse(readFileSync(file)), {freeAccess:true, serverAddress:'custom'});
    throw Error('webpack failed');
  }), /webpack failed/);
  assert.equal(readFileSync(file,'utf8'), old);
});
