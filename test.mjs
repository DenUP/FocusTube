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
