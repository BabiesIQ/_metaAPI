import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import {publicPages,privatePaths,aliases,SITE} from '../src/seo/catalog.js';
const read=route=>fs.readFile('dist'+(route==='/'?'':route)+'/index.html','utf8');
const sitemap=await fs.readFile('dist/sitemap.xml','utf8');
assert.equal((sitemap.match(/<loc>/g)||[]).length,publicPages.length);
for(const p of publicPages){const html=await read(p.path);assert.ok(sitemap.includes('<loc>'+SITE+p.path+'</loc>'));assert.ok(html.includes('rel="canonical" href="'+SITE+p.path+'"'));assert.ok(html.includes('content="index,follow"'));assert.ok(html.includes('<main id="app-loading"'));assert.ok(html.includes('og:title'))}
for(const p of [...privatePaths,...Object.keys(aliases)]){const html=await read(p);assert.ok(html.includes('content="noindex,follow"'));assert.ok(!sitemap.includes('<loc>'+SITE+p+'</loc>'))}
const robots=await fs.readFile('dist/robots.txt','utf8');assert.ok(robots.includes('Sitemap: '+SITE+'/sitemap.xml'));
console.log('SEO artifact verification passed for '+publicPages.length+' public routes.');
