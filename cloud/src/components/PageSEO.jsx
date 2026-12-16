import {useLayoutEffect} from 'react';
import {useLocation} from 'react-router-dom';
import {seoForPath,SOCIAL_IMAGE} from '@/seo/catalog';
function meta(attr,key,value){
 let node=document.head.querySelector('meta['+attr+'="'+key+'"]');
 if(!node){node=document.createElement('meta');node.setAttribute(attr,key);document.head.append(node)}
 node.content=value;
}
export default function PageSEO(){
 const {pathname}=useLocation();
 useLayoutEffect(()=>{
  const p=seoForPath(pathname);
  document.title=p.title;
  meta('name','description',p.description);
  meta('name','robots',p.robots);
  meta('property','og:title',p.title);meta('property','og:description',p.description);
  meta('property','og:url',p.canonical||'https://cloud.babiesiq.tech');
  meta('property','og:image',SOCIAL_IMAGE);
  meta('name','twitter:title',p.title);meta('name','twitter:description',p.description);meta('name','twitter:image',SOCIAL_IMAGE);
  let canonical=document.head.querySelector('link[rel="canonical"]');
  if(p.canonical){if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.append(canonical)}canonical.href=p.canonical}
  else canonical?.remove();
  // The initial home-only JSON-LD must not remain on another client route.
  const schema=document.getElementById('iq-site-schema');if(schema&&pathname!=='/')schema.remove();
 },[pathname]);
 return null;
}
