// Reports statically identifiable t("literal") calls. This is a lower bound:
// JSX text, runtime values, and backend copy require their own review.
import fs from 'node:fs';
import path from 'node:path';
import {LANGUAGE_CODES} from '../src/i18n/config.js';
import {translateUI} from '../src/i18n/translations.js';
const keys=new Set();
function scan(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,x.name);if(x.isDirectory()){if(x.name!=='i18n')scan(p);continue}
 if(!/\.(jsx?|tsx?)$/.test(p))continue;
 const src=fs.readFileSync(p,'utf8');for(const m of src.matchAll(/\bt\(\s*(['"])((?:\\.|(?!\1).)*?)\1\s*\)/g)){if(m[2])keys.add(m[2])}
}}
scan('src');
const report=LANGUAGE_CODES.filter(l=>l!=='en').map(locale=>({locale,total:keys.size,missing:[...keys].filter(key=>translateUI(key,locale)===key).sort()}));
console.log(JSON.stringify({scope:'literal t() calls only',report},null,2));
