import {loginDestination} from '@/services/authNavigation';
import {useEffect,useState} from 'react';
import {useNavigate,useLocation} from 'react-router-dom';
import {rewardLogin} from '@/services/rewardNavigation';
import {useLocale} from '@/i18n/LocaleProvider';
import {apiRequest} from '@/services/apiClient';

const panel='rounded-xl border p-4 sm:p-5';
const button='rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground disabled:opacity-50';
export default function GrowthPanel({initialTab='wallet'}){
 const {t,formatINR}=useLocale();
 const navigate=useNavigate();
 const location=useLocation();
 const currentTarget='/dashboard/rewards'+location.search;
 const [data,setData]=useState(null);
 const [wallet,setWallet]=useState(null);
 const [ranking,setRanking]=useState(null);
 const tab=initialTab;
 const [kind,setKind]=useState('affiliate');
 const [channel,setChannel]=useState('');
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState('');
 const [loadVersion,setLoadVersion]=useState(0);
 const [rankVersion,setRankVersion]=useState(0);
 useEffect(()=>{
  const ctrl=new AbortController();
  apiRequest('/api/v1/growth',{signal:ctrl.signal}).then(setData).catch(e=>{
   if(ctrl.signal.aborted)return;
   if(e.status===401){navigate(loginDestination(),{replace:true});return}
   setError(e.message||'Growth account unavailable');
  });
  return()=>ctrl.abort();
 },[navigate,loadVersion,currentTarget]);
 useEffect(()=>{
  if(tab==='partners')return;
  const ctrl=new AbortController();
  const path=tab==='wallet'?'/api/v1/growth/wallet':'/api/v1/growth/leaderboard';
  apiRequest(path,{signal:ctrl.signal}).then(value=>{if(!ctrl.signal.aborted){if(tab==='wallet')setWallet(value);else setRanking(value)}}).catch(e=>{
   if(ctrl.signal.aborted)return;
   if(e.status===401){navigate(loginDestination(),{replace:true});return}
   setError(e.message||'Growth data unavailable');
  });
  return()=>ctrl.abort();
 },[tab,navigate,rankVersion,currentTarget]);
 async function preference(optIn){
  setBusy(true);setError('');
  try{
   const r=await apiRequest('/api/v1/growth/leaderboard/preference',{method:'POST',body:{optIn}});
   setData(old=>({...old,leaderboardOptIn:r.optIn}));
   setRanking(null);setRankVersion(x=>x+1);
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 async function apply(e){
  e.preventDefault();setBusy(true);setError('');
  try{
   const app=await apiRequest('/api/v1/growth/partners',{method:'POST',body:{kind,channel:channel.trim()}});
   setData(old=>({...old,partners:[...(old?.partners||[]).filter(x=>x.kind!==app.kind),app]}));
   setChannel('');
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 return <section className="space-y-4" aria-label={t('Growth and loyalty')}>
  <div className="flex items-center gap-3"><img src={import.meta.env.BASE_URL + "assets/growth-wallet.svg"} width="44" height="44" alt=""/><div><h2 className="text-xl font-semibold">{t('Growth and loyalty')}</h2><p className="text-sm text-muted-foreground">{t('Program preview')}</p></div></div>
  <div className="flex flex-wrap gap-2" aria-label={t('Growth sections')}>
   {[[ 'wallet','Cloud wallet'],['leaderboard','Monthly leaderboard'],['partners','Partner programs']].map(([id,label])=><button type="button" key={id} aria-pressed={tab===id} onClick={()=>{navigate('/dashboard/rewards?tab='+id,{replace:true});setError('')}} className={'rounded-lg border px-3 py-2 text-sm '+(tab===id?'bg-primary/10 border-primary text-primary':'hover:bg-muted')}>{t(label)}</button>)}
  </div>
  {error&&<p role="alert" className="text-sm text-amber-600">{t(error)} <button type="button" className="underline" onClick={()=>{setError('');setLoadVersion(x=>x+1);setRankVersion(x=>x+1)}}>{t('Retry')}</button></p>}
  {tab==='wallet'&&<div className="grid gap-3 sm:grid-cols-2">
   <div className={panel}><h3 className="font-semibold">{t('Spendable cloud credit')}</h3><p className="mt-2 text-2xl font-semibold tabular-nums">{wallet?formatINR(wallet.spendablePaise):'—'}</p><p className="mt-2 text-sm text-muted-foreground">{t('Credit earning and spending are not active yet.')}</p></div>
   <div className={panel}><h3 className="font-semibold">{t('Loyalty and renewals')}</h3><p className="mt-2 text-2xl font-semibold tabular-nums">{data?.appliedLiveRenewalsPendingReview??'—'}</p><p className="mt-2 text-sm text-muted-foreground">{t('Live renewals pending reward review. Points are not active yet.')}</p></div>
   <div className={panel+' sm:col-span-2'}><h3 className="font-semibold">{t('Wallet history')}</h3>{wallet&&wallet.entries.length===0?<p className="mt-2 text-sm text-muted-foreground">{t('No wallet entries yet.')}</p>:wallet?.entries.map(x=><div key={x.id} className="flex justify-between border-b py-2 text-sm"><span>{t(x.kind)}</span><span>{formatINR(x.deltaPaise)}</span></div>)}</div>
  </div>}
  {tab==='leaderboard'&&<div className={panel+' space-y-4'}>
   <h3 className="font-semibold">{t('Monthly referral leaderboard')} {ranking?.month||''}</h3>
   <p className="text-sm text-muted-foreground">{t('Rankings use distinct referred accounts with a first marked captured order created in this UTC month. Payments are pending review; prizes are not active.')}</p>
   <label className="flex items-start gap-3 text-sm"><input type="checkbox" checked={!!data?.leaderboardOptIn} disabled={!data||busy} onChange={e=>preference(e.target.checked)} className="mt-1"/><span>{t('Show my anonymous alias in the leaderboard')}</span></label>
   {!ranking?<p role="status">{t('Loading…')}</p>:ranking.rows.length===0?<p className="text-sm text-muted-foreground">{t('No eligible participants yet.')}</p>:<div className="divide-y">{ranking.rows.map(r=><div key={r.alias} className="flex items-center gap-3 py-2 text-sm"><span className="w-6 tabular-nums">{r.rank}</span><span className="flex-1 font-medium">{r.alias}</span><span className="tabular-nums">{r.candidates}</span></div>)}</div>}
  </div>}
  {tab==='partners'&&<div className={panel+' space-y-4'}>
   <div className="flex gap-3 items-center"><img src={import.meta.env.BASE_URL + "assets/growth-partner.svg"} alt="" width="44" height="44"/><div><h3 className="font-semibold">{t('Affiliate and community ambassador')}</h3><p className="text-sm text-muted-foreground">{t('Applications are reviewed by our team. Commission and payouts are not active.')}</p></div></div>
   {data?.partners?.map(p=><div key={p.id} className="rounded-lg border p-3 text-sm"><div className="flex justify-between gap-2"><span className="font-medium">{t(p.kind==='affiliate'?'Affiliate':'Ambassador')}</span><span>{t(p.status==='pending'?'Pending':p.status==='approved'?'Approved':'Rejected')}</span></div><p className="mt-1 break-all text-xs text-muted-foreground">{p.channel}</p></div>)}
   <form onSubmit={apply} className="space-y-3">
    <label className="block text-sm">{t('Choose a program')}<select value={kind} onChange={e=>setKind(e.target.value)} className="mt-1 w-full rounded-lg border bg-background p-2"><option value="affiliate">{t('Affiliate')}</option><option value="ambassador">{t('Ambassador')}</option></select></label>
    <label className="block text-sm">{t('Public community or channel link')}<input type="url" required maxLength={500} placeholder="https://t.me/yourchannel" value={channel} onChange={e=>setChannel(e.target.value)} className="mt-1 w-full rounded-lg border bg-background p-2"/></label>
    <button className={button} disabled={busy||!data||data.partners.some(p=>p.kind===kind)}>{t('Submit application')}</button>
   </form>
  </div>}
 </section>;
}
