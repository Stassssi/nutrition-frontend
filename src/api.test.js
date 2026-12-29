import test from 'node:test';
import assert from 'node:assert/strict';
import { api, totalCalories, planPayload } from './api.js';
const meal = {product:{product_id:'prod_1',calories_per_100g:160},quantity_g:125,meal_number:1};
test('calories and export mapping',()=>{
  assert.equal(totalCalories([meal]),200);
  assert.deepEqual(planPayload('test','',[meal]),{user_id:'test',meals:[{product_id:'prod_1',quantity_g:125,meal_number:1}]});
  assert.equal(planPayload('test','2026-12-27',[meal]).date,'2026-12-27');
});
test('requests use real API routes and flat registration body', async t=>{
  const fetchMock=t.mock.method(globalThis,'fetch',async()=>new Response('{"ok":true}'));
  await api.user('t/a'); await api.products(); await api.analysis('u'); await api.register({username:'User'});
  const calls=fetchMock.mock.calls.map(x=>x.arguments);
  assert.deepEqual(calls.map(([url,opt])=>[url,opt.method]),[['/api/users/t%2Fa','GET'],['/api/products','GET'],['/api/users/u/analysis','POST'],['/api/users','POST']]);
  assert.deepEqual(JSON.parse(calls[3][1].body),{username:'User'});
});
test('404 is not reported as a successful connection',async t=>{
  t.mock.method(globalThis,'fetch',async()=>new Response('{"detail":"User not found"}',{status:404}));
  await assert.rejects(api.user('missing'),/404/);
});
