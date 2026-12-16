import {useState} from 'react';
import {Link} from 'react-router-dom';
import {apiRequest} from '@/services/apiClient';
import {useLocale} from '@/i18n/LocaleProvider';
export default function RewardClaimForm({tier,onDone}){
 const {t}=useLocale();const [open,setOpen]=useState(false),[os,setOS]=useState('ubuntu-24'),[region,setRegion]=useState('ap-southeast'),[password,setPassword]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState(false);
 async function claim(e){e.preventDefault();if(busy)return;setBusy(true);setError('');try{await apiRequest('/api/v1/referrals/claim',{method:'POST',body:{threshold:tier.referrals,os,region,rootPassword:password}});setPassword('');setDone(true);onDone?.()}catch(e){setError(e.message||'Reward reservation unavailable')}finally{setBusy(false)}}
 if(done)return <p className="mt-3 text-sm text-primary">{t('Reward reserved. Check your VPS dashboard for provisioning status.')} <Link to="/dashboard" className="underline">{t('Dashboard')}</Link></p>;
 if(!open)return <button type="button" className="mt-3 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground" onClick={()=>setOpen(true)}>{t('Claim free VPS')}</button>;
 return <form onSubmit={claim} className="mt-3 space-y-3 border-t pt-3">
 <label className="block text-sm">{t('Operating system')}<select className="mt-1 w-full rounded-lg border bg-background p-2" value={os} onChange={e=>setOS(e.target.value)}>{['ubuntu-24','ubuntu-22','ubuntu-26','debian-12'].map(v=><option key={v} value={v}>{v}</option>)}</select></label>
 <label className="block text-sm">{t('Region')}<select className="mt-1 w-full rounded-lg border bg-background p-2" value={region} onChange={e=>setRegion(e.target.value)}>{[['ap-southeast','Singapore'],['us-west','US West'],['us-east','US East'],['eu-west','Europe']].map(([v,label])=><option key={v} value={v}>{t(label)}</option>)}</select></label>
 <label className="block text-sm">{t('Root password')}<input required type="password" autoComplete="new-password" minLength={12} maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-lg border bg-background p-2"/></label>
 <p className="text-xs text-muted-foreground">{t('This reward creates a new VPS. No payment is required. Each milestone can be claimed once.')}</p>
 {error&&<p role="alert" className="text-xs text-red-500">{t(error)}</p>}
 <div className="flex gap-2"><button disabled={busy} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{t('Confirm claim')}</button><button type="button" disabled={busy} onClick={()=>{setOpen(false);setPassword('')}} className="rounded-lg border px-3 py-2 text-sm">{t('Cancel')}</button></div>
 </form>
}
