import test from 'node:test';
import assert from 'node:assert/strict';
import {readCookieConsent,saveCookieConsent,hasCookieConsent,CONSENT_VERSION} from '../src/services/cookieConsent.js';

test('consent is explicit, versioned and revocable',()=>{
 const values=new Map();
 globalThis.localStorage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v)};
 globalThis.window=new EventTarget();
 const seen=[];
 window.addEventListener('iqcloud:cookie-consent',e=>seen.push(e.detail));
 assert.equal(readCookieConsent(),null);
 assert.equal(hasCookieConsent('essential'),true);
 assert.equal(hasCookieConsent('analytics'),false);
 assert.equal(hasCookieConsent('marketing'),false);
 const choice=saveCookieConsent({analytics:true});
 assert.equal(choice.version,CONSENT_VERSION);
 assert.equal(hasCookieConsent('analytics'),true);
 assert.equal(hasCookieConsent('marketing'),false);
 saveCookieConsent({analytics:false,marketing:false});
 assert.equal(hasCookieConsent('analytics'),false);
 assert.equal(seen.length,2);
 localStorage.setItem('iqcloud:cookie-consent:v1','{"version":0,"analytics":true,"marketing":true}');
 assert.equal(readCookieConsent(),null);
 assert.equal(hasCookieConsent('marketing'),false);
 delete globalThis.localStorage;delete globalThis.window;
});
