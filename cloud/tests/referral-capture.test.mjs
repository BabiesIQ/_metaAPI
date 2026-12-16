import test from 'node:test';
import assert from 'node:assert/strict';
import {referralSignupPath,referralShareLink} from '../src/services/referralCapture.js';
const code='0123456789abcdef0123456789abcdef';
test('new and legacy referral links resolve directly to signup',()=>{
 assert.equal(referralSignupPath('?ref='+code),'/signup?ref='+code);
 assert.equal(referralShareLink(code),'https://cloud.babiesiq.tech/signup?ref='+code);
 for(const invalid of ['','https://evil.test','../../','a'+code]){assert.equal(referralShareLink(invalid),'');assert.equal(referralSignupPath('?ref='+encodeURIComponent(invalid)),'')}
});
