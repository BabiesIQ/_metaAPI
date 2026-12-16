import fs from 'node:fs/promises';
import path from 'node:path';
import {SITE,SOCIAL_IMAGE,publicPages,privatePaths,aliases,legalPages,seoForPath,guides} from '../src/seo/catalog.js';
const dist=path.resolve('dist');
const template=await fs.readFile(path.join(dist,'index.html'),'utf8');
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const attr=esc;
const links=[['/pricing','View pricing'],['/docs','Developer API documentation'],['/rewards','Rewards program preview'],...guides.map(g=>['/hosting/'+g.slug,g.title])];
const linkList=links.map(([url,label])=>'<a href="'+url+'">'+esc(label)+'</a>').join(' · ');
const schema={'@context':'https://schema.org','@graph':[{'@type':'Organization','@id':SITE+'/#organization',name:'BabiesIQ Cloud',url:SITE+'/',logo:SOCIAL_IMAGE},{'@type':'WebSite','@id':SITE+'/#website',name:'BabiesIQ Cloud',url:SITE+'/',publisher:{'@id':SITE+'/#organization'}}]};
function makeHTML(p,publicPage=false){
 const meta='<title>'+esc(p.title)+'</title>\n'+
 '<meta name="description" content="'+attr(p.description)+'">\n'+
 '<meta name="robots" content="'+p.robots+'">\n'+
 (p.canonical?'<link rel="canonical" href="'+attr(p.canonical)+'">\n':'')+
 '<meta property="og:type" content="website"><meta property="og:site_name" content="BabiesIQ Cloud">\n'+
 '<meta property="og:title" content="'+attr(p.title)+'"><meta property="og:description" content="'+attr(p.description)+'">\n'+
 '<meta property="og:url" content="'+attr(p.canonical||SITE+'/')+'"><meta property="og:image" content="'+SOCIAL_IMAGE+'">\n'+
 '<meta name="twitter:card" content="summary"><meta name="twitter:title" content="'+attr(p.title)+'"><meta name="twitter:description" content="'+attr(p.description)+'"><meta name="twitter:image" content="'+SOCIAL_IMAGE+'">\n'+
 (p.path==='/'&&publicPage?'<script id="iq-site-schema" type="application/ld+json">'+JSON.stringify(schema)+'</script>':'');
 let html=template.replace(/<title>[^<]*<\/title>/,meta);
 if(publicPage){
  // Useful visible initial HTML, identical guide paragraphs to the React
  // route, not crawler-only content. React replaces it on first render.
  const body='<main id="app-loading" style="position:static;display:block;max-width:65rem;margin:auto;padding:4rem 1.25rem;background:transparent;color:inherit"><p>BabiesIQ Cloud</p><h1>'+esc(p.heading)+'</h1><p>'+esc(p.intro)+'</p>'+(p.sections||[]).map(([h,b])=>'<section><h2>'+esc(h)+'</h2><p>'+esc(b)+'</p></section>').join('')+'<nav aria-label="Hosting guides">'+linkList+'</nav><div class="ring" aria-hidden="true" style="margin-top:20px"></div><span id="app-loading-name" hidden></span></main>';
  html=html.replace(/<div id="root">[\s\S]*?<\/div><\/div><\/div>/,'<div id="root">'+body+'</div>');
  // Existing loader has a nested ring div, span and two closing divs.
  if(!html.includes('<main id="app-loading"'))html=html.replace(/<div id="root">[\s\S]*?<span id="app-loading-name"><\/span><\/div><\/div>/,'<div id="root">'+body+'</div>');
  if(!html.includes('<main id="app-loading"'))throw Error('Initial content replacement failed for '+p.path);
 }
 return html;
}
async function writeRoute(route,html){
 const target=route==='/'?path.join(dist,'index.html'):path.join(dist,route.slice(1),'index.html');
 await fs.mkdir(path.dirname(target),{recursive:true});await fs.writeFile(target,html);
}
for(const page of publicPages)await writeRoute(page.path,makeHTML(seoForPath(page.path),true));
for(const route of [...privatePaths,...Object.keys(legalPages)])await writeRoute(route,makeHTML(seoForPath(route)));
for(const [route,target] of Object.entries(aliases))await writeRoute(route,makeHTML({...seoForPath(target),robots:'noindex,follow'}));
await fs.writeFile(path.join(dist,'account-shell.html'),makeHTML(seoForPath('/account')));
await fs.writeFile(path.join(dist,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+publicPages.map(p=>'  <url><loc>'+esc(SITE+p.path)+'</loc></url>').join('\n')+'\n</urlset>\n');
await fs.writeFile(path.join(dist,'robots.txt'),'User-agent: *\nAllow: /\nSitemap: '+SITE+'/sitemap.xml\n');
console.log('Generated '+publicPages.length+' canonical public pages and private noindex shells.');
