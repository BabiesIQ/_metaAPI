import {loginDestination} from '@/services/authNavigation';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {rewardTab} from '@/services/rewardNavigation';
import {referralShareLink} from '@/services/referralCapture';
import { useLocale } from '@/i18n/LocaleProvider';
import { apiRequest } from '@/services/apiClient';
import GrowthPanel from '@/components/GrowthPanel';
import RewardClaimForm from '@/components/RewardClaimForm';

export default function ReferralOverview() {
 const {t}=useLocale();
 const navigate=useNavigate();
 const location=useLocation();
 const requestedTab=rewardTab(location.search);
 const growthSelected=['wallet','partners','leaderboard'].includes(new URLSearchParams(location.search).get('tab'));
 useEffect(()=>{window.scrollTo(0,0)},[location.search]);
 const [data,setData]=useState(null);
 const [error,setError]=useState('');
 const [copied,setCopied]=useState(false);
 const [revision,setRevision]=useState(0);
 useEffect(()=>{
  const ctrl=new AbortController();
  apiRequest('/api/v1/referrals',{signal:ctrl.signal}).then(setData).catch(e=>{
   if(ctrl.signal.aborted)return;
   if(e.status===401){navigate(loginDestination(),{replace:true});return;}
   setError('Referral statistics unavailable');
  });
  const timer=setInterval(()=>{if(document.visibilityState==='visible')apiRequest('/api/v1/referrals',{signal:ctrl.signal}).then(value=>{if(!ctrl.signal.aborted)setData(value)}).catch(()=>{})},5000);
  return()=>{clearInterval(timer);ctrl.abort()};
 },[navigate,location.search,revision]);
 const shareLink=referralShareLink(data?.code);
 async function copy() {
  try{await navigator.clipboard.writeText(shareLink);setCopied(true);}catch{setCopied(false);}
 }
 return <main className="mx-auto max-w-4xl space-y-5 px-5 py-12">
  <nav className="flex flex-wrap gap-3 text-sm"><Link className="text-muted-foreground" to="/dashboard">{t('Dashboard')}</Link><Link className="text-primary" to="/rewards">{t('Free VPS rewards')}</Link><Link className="text-primary" to="/docs/invite-user">{t('Invitation guide')}</Link></nav>
  <div className="flex items-center gap-4"><img src={import.meta.env.BASE_URL + "assets/referral-gift.svg"} width="64" height="64" alt="" aria-hidden="true"/><div><h1 className="text-2xl font-semibold">{t('Referral program')}</h1><p className="text-sm text-muted-foreground">{t('Referral program preview')}</p></div></div>
  {!data&&!error&&<p role="status">{t('Loading…')}</p>}
  {error&&<p role="alert" className="text-amber-600">{t(error)}</p>}
  {data&&<>
   <nav aria-label={t('Growth sections')} className="flex flex-wrap gap-2">{[['/dashboard/rewards','Invite and share'],['/dashboard/rewards?tab=partners','Partner programs'],['/dashboard/rewards?tab=leaderboard','Monthly leaderboard'],['/dashboard/rewards?tab=wallet','Cloud wallet']].map(([to,label])=><Link key={to} to={to} className={'rounded-lg border px-3 py-2 text-sm '+(location.pathname+location.search===to?'border-primary bg-primary/10 text-primary':'hover:bg-muted')}>{t(label)}</Link>)}</nav>
   {growthSelected?<GrowthPanel initialTab={requestedTab}/>:<>
   <p className="rounded-xl border p-4 text-sm">{t(data.claimsActive?'Free VPS rewards are available for approved referrals. Verified captured payments count immediately.':data.discountActive?'Eligible new customers can receive 10% off their first website purchase. Free VPS claims are not active yet.':'Referral tracking is available. Discounts and rewards are not active yet.')}</p>
   <div className="rounded-xl border p-4">
    <p className="mb-3 text-sm text-muted-foreground">{t('Share this link to open the signup page directly. New customers will see who invited them.')}</p>
    <label htmlFor="referral-link" className="text-sm font-medium">{t('Your referral link')}</label>
    <div className="mt-2 flex flex-wrap gap-2"><input id="referral-link" readOnly value={shareLink} className="min-w-0 flex-1 rounded-lg border bg-background px-3 py-2 text-sm" onFocus={e=>e.target.select()}/><button type="button" onClick={copy} className="rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground">{t(copied?'Copied':'Copy')}</button></div>
   </div>
   <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
    {[[t('Verified signups'),data.invited],[t('Payments pending review'),Math.max(0,data.paymentCandidates-data.approvedReferrals)],[t('Approved referrals'),data.approvedReferrals]].map(([label,value])=><div key={label} className="rounded-xl border p-4"><div className="text-sm text-muted-foreground">{label}</div><div className="mt-2 text-2xl font-semibold tabular-nums">{value}</div></div>)}
   </div>
   <div className="flex flex-wrap gap-2"><a className="rounded-lg border px-3 py-2 text-sm font-medium" href={'https://t.me/share/url?url='+encodeURIComponent(shareLink)} target="_blank" rel="noopener noreferrer">Telegram</a><a className="rounded-lg border px-3 py-2 text-sm font-medium" href={'https://wa.me/?text='+encodeURIComponent(shareLink)} target="_blank" rel="noopener noreferrer">WhatsApp</a></div>
   <h2 className="text-lg font-semibold">{t(data.claimsActive?'Reward milestones':'Planned reward milestones')}</h2><button type="button" onClick={()=>setRevision(v=>v+1)} className="text-sm text-primary">{t("Refresh")}</button>
   <div className="grid gap-3 sm:grid-cols-2">{data.tiers.map(tier=><div key={tier.referrals} className="rounded-xl border p-4"><p className="font-medium">{tier.ram} GB RAM · {tier.cpu} vCPU</p><p className="text-sm text-muted-foreground">{tier.referrals} {t('Approved referrals')} · {tier.days} {t('Days')}</p><progress className="mt-3 w-full accent-emerald-500" max={tier.referrals} value={Math.min(tier.referrals,data.approvedReferrals)}/>{data.claims?.some(x=>x.threshold===tier.referrals)?<Link to="/dashboard" className="mt-2 block text-sm text-primary">{t("Claim reserved — view VPS dashboard")}</Link>:data.claimsActive&&data.approvedReferrals>=tier.referrals?<RewardClaimForm tier={tier} onDone={()=>setRevision(v=>v+1)}/>:<p className="mt-2 text-xs text-muted-foreground">{data.approvedReferrals} / {tier.referrals}</p>}</div>)}</div>
   </>}
  </>}
 </main>;
}
