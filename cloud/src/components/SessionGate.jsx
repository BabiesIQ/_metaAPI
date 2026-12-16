import {useEffect,useState} from 'react';
import {useNavigate,useLocation} from 'react-router-dom';
import {apiRequest} from '@/services/apiClient';
import {useLocale} from '@/i18n/LocaleProvider';
import {loginDestination} from '@/services/authNavigation';
export default function SessionGate({children}){
 const {t}=useLocale();
 const navigate=useNavigate(),location=useLocation();
 const [status,setStatus]=useState('checking'),[revision,setRevision]=useState(0);
 useEffect(()=>{
  const ctrl=new AbortController();
  setStatus('checking');
  apiRequest('/api/v1/auth/me',{signal:ctrl.signal}).then(()=>{if(!ctrl.signal.aborted)setStatus('ready')}).catch(e=>{if(!ctrl.signal.aborted)setStatus(e.status===401?'expired':'error')});
  const expire=()=>setStatus('expired');
  window.addEventListener('iqcloud:session-expired',expire);
  return()=>{ctrl.abort();window.removeEventListener('iqcloud:session-expired',expire)};
 },[revision]);
 useEffect(()=>{if(status==='expired')navigate(loginDestination(location.pathname+location.search),{replace:true})},[status,location.pathname,location.search,navigate]);
 if(status==='ready')return children;
 return <main className="mx-auto max-w-xl px-5 py-16" role="status">{status==='error'?<><p>{t('Unable to check your session. Please try again.')}</p><button className="mt-4 rounded-lg border px-4 py-2" onClick={()=>setRevision(v=>v+1)}>{t('Retry')}</button></>:<p>{t('Checking your session…')}</p>}</main>;
}
