import test from 'node:test';
import assert from 'node:assert/strict';
import {LANGUAGE_CODES} from '../src/i18n/config.js';
import {privacyKeys,privacyLocales} from '../src/i18n/locales/privacy.js';
import {translateUI} from '../src/i18n/translations.js';
test('all supported non-English locales include cookie-consent copy',()=>{
 for(const locale of LANGUAGE_CODES.filter(x=>x!=='en'))for(const key of privacyKeys){
  assert.ok(privacyLocales[locale]?.[key],locale+': '+key);
  assert.notEqual(translateUI(key,locale),key,locale+': '+key);
 }
});
