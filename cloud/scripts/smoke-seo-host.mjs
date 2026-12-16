import assert from 'node:assert/strict';
const base=process.env.SEO_TEST_ORIGIN||'http://127.0.0.1:18080';
for(let i=0;i<30;i++){try{if((await fetch(base+'/health')).ok)break}catch{}await new Promise(r=>setTimeout(r,500))}
for(const path of ['/','/pricing','/hosting/telegram-bot-hosting','/rewards']){
 const res=await fetch(base+path,{redirect:'manual'});const body=await res.text();
 assert.equal(res.status,200,path);assert.ok(body.includes('rel="canonical" href="https://cloud.babiesiq.tech'+path+'"'),path);
 assert.ok(body.includes('content="index,follow"'),path);
}
for(const path of ['/dashboard','/dashboard/checkout?draftId=0123456789abcdef0123456789abcdef','/domains/0123456789abcdef0123456789abcdef','/admin/login']){
 const res=await fetch(base+path,{redirect:'manual'});assert.equal(res.status,200,path);assert.match(res.headers.get('x-robots-tag')||'',/noindex/);assert.match(await res.text(),/noindex,follow/);
}
const missing=await fetch(base+'/nonexistent-seo-test');assert.equal(missing.status,404);assert.match(missing.headers.get('x-robots-tag')||'',/noindex/);
const sitemap=await fetch(base+'/sitemap.xml');assert.equal(sitemap.status,200);assert.match(await sitemap.text(),/<urlset/);
console.log('SEO host smoke tests passed.');
