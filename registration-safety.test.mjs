import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {REGISTRATION_ENABLED,registerTrial,activateTrial} from './registration-auth.mjs';
import {PREVIEW_CONFIG,startRegistrationPreview} from './registration-bootstrap.mjs';
import {mountRegistrationPage} from './registration-entry.mjs';
import {verifyRegistrationEmail,resendRegistrationEmail,bindVerificationPage} from './registration-verify.mjs';
import {bindRegistrationPage,bindActivationPage} from './registration-page.mjs';
assert.equal(REGISTRATION_ENABLED,false);
assert.equal(PREVIEW_CONFIG.enabled,false);
const forbidden=new Proxy({}, {get(){throw Error('Disabled path accessed dependencies');}});
assert.equal(await mountRegistrationPage(forbidden),false);
assert.equal(await startRegistrationPreview(forbidden),false);
assert.equal(bindRegistrationPage(forbidden),false);
assert.equal(await bindActivationPage(forbidden),false);
assert.equal(bindVerificationPage(forbidden),false);
await assert.rejects(verifyRegistrationEmail(forbidden),/Registration is not open/);
await assert.rejects(resendRegistrationEmail(forbidden),/Registration is not open/);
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
 const scripts=html.match(/<script\b[^>]*>[\s\S]*?<\/script>/gi)||[];
 assert.deepEqual(scripts,['<script type="module" src="registration-entry.mjs"></script>']);
 assert.equal((html.match(/<script\b/gi)||[]).length,1);
 assert.match(html,/default-src 'none'/);
 assert.doesNotMatch(html,/connect-src\s|unsafe-inline|unsafe-eval|\son[a-z]+\s*=/i);
 if(path!=='verify.html'){
  assert.match(html,/id="acceptTerms" type="checkbox" required/);
  assert.match(html,/id="ackPrivacy" type="checkbox" required/);
 }
}
console.log('PASS: registration and activation disabled, no network or account calls, forms blocked by CSP');
