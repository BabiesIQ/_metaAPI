const KEY='iqcloud:cookie-consent:v1';
export const CONSENT_VERSION=1;
export function readCookieConsent(){
 try{const v=JSON.parse(localStorage.getItem(KEY)||'null');if(v?.version===CONSENT_VERSION&&typeof v.analytics==='boolean'&&typeof v.marketing==='boolean')return v}catch{}
 return null;
}
export function saveCookieConsent({analytics=false,marketing=false}={}){
 const value={version:CONSENT_VERSION,essential:true,analytics:analytics===true,marketing:marketing===true,updatedAt:new Date().toISOString()};
 try{localStorage.setItem(KEY,JSON.stringify(value))}catch{}
 window.dispatchEvent(new CustomEvent('iqcloud:cookie-consent',{detail:value}));
 return value;
}
// Future optional scripts MUST check this before loading and stop on withdrawal.
// No optional tracking is installed in this release.
export function hasCookieConsent(category){return category==='essential'||(['analytics','marketing'].includes(category)&&readCookieConsent()?.[category]===true)}
export function openCookiePreferences(){window.dispatchEvent(new Event('iqcloud:open-cookie-preferences'))}
