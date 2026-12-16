import {useEffect,useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {useLocale} from '@/i18n/LocaleProvider';
import {readCookieConsent,saveCookieConsent} from '@/services/cookieConsent';
import './cookie-consent.css';
export default function CookieConsent(){
 const {t}=useLocale(),location=useLocation();
 const [choice,setChoice]=useState(readCookieConsent),[custom,setCustom]=useState(false),[open,setOpen]=useState(()=>!readCookieConsent());
 const [analytics,setAnalytics]=useState(false),[marketing,setMarketing]=useState(false);
 const admin=location.pathname==='/admin'||location.pathname.startsWith('/admin/');
 useEffect(()=>{
  const edit=()=>{const current=readCookieConsent()||choice;setAnalytics(!!current?.analytics);setMarketing(!!current?.marketing);setCustom(true);setOpen(true)};
  const sync=e=>{if(e.key==='iqcloud:cookie-consent:v1'){const v=readCookieConsent();setChoice(v);setOpen(!v)}};
  window.addEventListener('iqcloud:open-cookie-preferences',edit);window.addEventListener('storage',sync);
  return()=>{window.removeEventListener('iqcloud:open-cookie-preferences',edit);window.removeEventListener('storage',sync)};
 },[choice]);
 function commit(a,m){setChoice(saveCookieConsent({analytics:a,marketing:m}));setOpen(false);setCustom(false)}
 if(!open||admin)return null;
 return <aside className="iq-cookie-consent" aria-label={t('Cookie preferences')}>
  <div className="iq-cookie-heading"><img src={import.meta.env.BASE_URL + "assets/privacy-cookie.svg"} width="24" height="24" alt=""/><h2>{t('Your privacy matters')}</h2></div>
  <p className="iq-cookie-copy">{t('We use essential cookies and browser storage for security and preferences. Optional analytics and marketing require your permission.')}</p>
  {custom&&<div className="iq-cookie-options"><label><input type="checkbox" checked disabled/>{t('Essential (always active)')}</label><label><input type="checkbox" checked={analytics} onChange={e=>setAnalytics(e.target.checked)}/>{t('Analytics cookies')}</label><label><input type="checkbox" checked={marketing} onChange={e=>setMarketing(e.target.checked)}/>{t('Marketing cookies')}</label><p>{t('No optional trackers are currently installed.')}</p></div>}
  <div className="iq-cookie-actions"><button type="button" onClick={()=>commit(false,false)}>{t('Reject optional')}</button><button type="button" onClick={()=>commit(true,true)}>{t('Accept all')}</button></div>
  <div className="iq-cookie-links"><Link to="/cookie-policy">{t('Cookie policy')}</Link>{custom?<button type="button" onClick={()=>commit(analytics,marketing)}>{t('Save preferences')}</button>:<button type="button" onClick={()=>setCustom(true)}>{t('Customize preferences')}</button>}</div>
 </aside>;
}
