import {useEffect,useState} from 'react';
import {apiRequest} from '@/services/apiClient';
import {useLocale} from '@/i18n/LocaleProvider';

export default function AdminGrowthManager(){
 const {t}=useLocale();
 const [data,setData]=useState(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState('');
 const [decision,setDecision]=useState(null);
 const [version,setVersion]=useState(0);
 useEffect(()=>{
  const ctrl=new AbortController();
  apiRequest('/api/v1/admin/growth',{signal:ctrl.signal}).then(setData).catch(e=>{if(!ctrl.signal.aborted)setError(e.message||'Growth statistics unavailable')});
  return()=>ctrl.abort();
 },[version]);
 async function review(){
  if(!decision||busy)return;
  const {id,status}=decision;
  setBusy(id);setError('');
  try{
   await apiRequest('/api/v1/admin/growth/partners/'+encodeURIComponent(id),{method:'POST',body:{status}});
   setDecision(null);setVersion(v=>v+1);
  }catch(e){setError(e.message)}finally{setBusy('')}
 }
 return <section className="space-y-4">
  <div className="flex justify-between items-center gap-3"><h2 className="text-lg font-semibold">{t('Growth analytics')} {data?.month||''}</h2><button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={()=>{setError('');setVersion(v=>v+1)}}>{t('Refresh')}</button></div>
  {error&&<p role="alert" className="text-sm text-amber-600">{t(error)}</p>}
  {!data&&!error&&<p role="status">{t('Loading…')}</p>}
  {data&&<>
   <div className="grid gap-3 sm:grid-cols-2"><div className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">{t('Referred signups')}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{data.referredSignups}</p></div><div className="rounded-xl border p-4"><p className="text-sm text-muted-foreground">{t('Pending partner applications')}</p><p className="mt-1 text-2xl font-semibold tabular-nums">{data.pendingApplications}</p></div></div>
   <div className="rounded-xl border p-4"><h3 className="font-semibold">{t('Gross captured referral order candidates')}</h3><p className="mt-1 text-xs text-muted-foreground">{t('Orders created this UTC month. Gateway minor units, not net revenue; refunds and fraud review are pending.')}</p>{data.grossCapturedCandidatesByCurrency.length===0?<p className="mt-3 text-sm text-muted-foreground">{t('No records yet.')}</p>:data.grossCapturedCandidatesByCurrency.map(r=><div key={r.currency} className="mt-3 flex flex-wrap justify-between gap-2 border-t pt-2 text-sm"><span>{r.currency} · {r.orders} {t('Orders')}</span><span className="tabular-nums">{r.grossMinorUnits.toLocaleString()}</span></div>)}</div>
   <div className="rounded-xl border p-4 space-y-3"><h3 className="font-semibold">{t('Partner application review')}</h3><p className="text-xs text-muted-foreground">{t('Approving an application does not authorize commission or payout. Showing up to 50 pending applications.')}</p>
   {data.applications.length===0&&<p className="text-sm text-muted-foreground">{t('No pending applications.')}</p>}
   {data.applications.map(p=><div key={p.id} className="rounded-lg border p-3 text-sm space-y-2"><p className="font-medium">{t(p.kind==='affiliate'?'Affiliate':'Ambassador')}</p><p className="break-all text-xs text-muted-foreground">{p.userId}</p><p className="break-all">{p.channel}</p><div className="flex gap-2"><button type="button" className="rounded-lg bg-primary px-3 py-2 text-primary-foreground disabled:opacity-50" disabled={!!busy} onClick={()=>setDecision({id:p.id,status:'approved'})}>{t('Approve')}</button><button type="button" className="rounded-lg border px-3 py-2 disabled:opacity-50" disabled={!!busy} onClick={()=>setDecision({id:p.id,status:'rejected'})}>{t('Reject')}</button></div>
   {decision?.id===p.id&&<div className="space-y-2 rounded-lg border p-3"><p>{t(decision.status==='approved'?'Confirm approval':'Confirm rejection')}</p><div className="flex gap-2"><button type="button" disabled={!!busy} onClick={review} className="rounded-lg bg-primary px-3 py-2 text-primary-foreground disabled:opacity-50">{t('Confirm')}</button><button type="button" disabled={!!busy} onClick={()=>setDecision(null)} className="rounded-lg border px-3 py-2">{t('Cancel')}</button></div></div>}
   </div>)}</div>
  </>}
 </section>;
}
