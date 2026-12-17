import test from 'node:test';
import assert from 'node:assert/strict';
import {apply} from './index.mjs';

function register() {
  let tool;
  apply({tools:{register(value){tool=value;}}}, {python:'unused',broker:'unused'});
  return tool;
}

test('requires broker configuration',()=>assert.throws(()=>apply({},{}),/requires/));
test('operator actions are not registered',async()=>{
  const tool=register();
  assert.equal(tool.name,'guarded_release');
  assert.deepEqual(tool.parameters.properties.action.enum,['status','check','submit']);
  assert.match((await tool.execute({action:'grant'})).text,/无效动作/);
});
test('rejects missing, short, oversized and malformed tickets',async()=>{
  for (const ticket of [undefined,'a'.repeat(31),'a'.repeat(33),'!'.repeat(32)]) {
    assert.match((await register().execute({action:'submit',ticket})).text,/须提供有效签发票据/);
  }
});
