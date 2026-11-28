import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {REGISTRATION_ENABLED,registerTrial,activateTrial} from './registration-auth.mjs';
assert.equal(REGISTRATION_ENABLED,false);
let calls=0;
const client={auth:{signUp(){calls++;throw new Error('Unexpected signup');},getUser(){calls++;throw new Error('Unexpected identity lookup');}},rpc(){calls++;throw new Error('Unexpected RPC');}};
await assert.rejects(registerTrial({client}),/Registration is not open/);
await assert.rejects(activateTrial({client}),/Registration is not open/);
assert.equal(calls,0);
for(const path of ['register.html','activate.html','verify.html']){
 const html=await readFile(new URL(path,import.meta.url),'utf8');
 assert.match(html,/<fieldset disabled>/);
 assert.match(html,/form-action 'none'/);
 assert.match(html,/noindex,nofollow/);
 assert.doesNotMatch(html,/<script\b/i);
 if(path!=='verify.html'){
  assert.match(html,/id="acceptTerms" type="checkbox" required/);
  assert.match(html,/id="ackPrivacy" type="checkbox" required/);
 }
}
console.log('PASS: registration and activation disabled, no network or account calls, forms blocked by CSP');
