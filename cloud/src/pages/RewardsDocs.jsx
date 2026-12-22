import {referralShareLink} from "@/services/referralCapture";
import {useState} from 'react';
import {Link,useLocation} from 'react-router-dom';
import {useLocale} from '@/i18n/LocaleProvider';
const sample=referralShareLink('0123456789abcdef0123456789abcdef');
const browserExample="fetch('https://api.cloud.babiesiq.tech/api/v1/referrals', {\n  credentials: 'include'\n}).then(response => {\n  if (!response.ok) throw new Error('Sign in or retry');\n  return response.json();\n});";
const endpoints=[
 ['GET','/api/v1/referrals','Referral link, verified signups, payment candidates and configured tiers.'],
 ['GET','/api/v1/growth','Renewal candidates and partner application status.'],
 ['GET','/api/v1/growth/wallet','Read-only wallet records and activation status.'],
 ['GET','/api/v1/growth/leaderboard','Monthly anonymous ranking of opted-in accounts.'],
 ['POST','/api/v1/growth/leaderboard/preference','Set the authenticated account’s opt-in preference. Body: optIn (boolean).'],
 ['POST','/api/v1/growth/partners','Apply for an affiliate or ambassador role. Body: kind and channel (HTTPS URL).'],
];
function Code({value}){
 const {t}=useLocale();
 const [copied,setCopied]=useState(false);
 return <div className="rounded-xl border overflow-hidden"><div className="flex justify-end border-b px-3 py-2"><button type="button" className="rounded border px-3 py-1 text-xs" onClick={async()=>{try{await navigator.clipboard.writeText(value);setCopied(true)}catch{setCopied(false)}}}>{t(copied?'Copied':'Copy')}</button></div><pre dir="ltr" className="overflow-x-auto p-4 text-xs leading-6" data-no-translate><code>{value}</code></pre></div>;
}
export default function RewardsDocs({developer=false}){
 const {t}=useLocale();
 const partner=new URLSearchParams(useLocation().search).get('section')==='affiliate';
 return <main className="mx-auto max-w-4xl space-y-7 px-5 py-12">
  <nav className="flex flex-wrap gap-3 text-sm text-primary"><Link to="/docs">{t('Documentation')}</Link><Link to="/rewards">{t('Free VPS rewards')}</Link><Link to={developer?'/docs/invite-user':'/docs/rewards-api'}>{t(developer?'Invitation guide':'Developer documentation')}</Link></nav>
  <header className="space-y-3"><div className="flex items-center gap-3"><img src={import.meta.env.BASE_URL + "assets/rewards-share.svg"} alt="" width="48" height="48"/><h1 className="text-3xl font-semibold tracking-tight">{t(developer?'Rewards API documentation':partner?'Affiliate and ambassador programs':'Invitation guide')}</h1></div><p className="text-sm leading-7 text-muted-foreground">{t('Check the rewards dashboard for current campaign availability and first-purchase discount eligibility.')}</p></header>
  <section className="space-y-4 rounded-2xl border p-5"><h2 className="text-xl font-semibold">{t('How it works')}</h2><ol className="space-y-3">{(partner?[
   ['Choose a program','Open Partner programs and choose Affiliate or Ambassador.'],
   ['Public community or channel link','Submit your public HTTPS community or channel link for review.'],
   ['Submit application','Track the application status in your rewards dashboard. Commissions and payouts are not active.']
  ]:[
   ['Share an invitation link','Open your rewards dashboard and copy your personal referral link.'],
   ['You have been invited','Your friend opens the signup page and sees your name. They can verify their email or continue with Google.'],
   ['Bring paying customers','Eligible new customers receive the 10% first-purchase referral discount at checkout. A signup alone does not count as a paid referral.'],
   ['Unlock your reward','Verified captured first purchases count toward active VPS milestones. Refunds and disputed payments are excluded.']
  ]).map(([title,detail],i)=><li key={title} className="flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary/10 text-sm font-semibold text-primary">{i+1}</span><div><h3 className="font-semibold">{t(title)}</h3><p className="mt-1 text-sm leading-6 text-muted-foreground">{t(detail)}</p></div></li>)}</ol><Link className="inline-block rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground" to={partner?'/dashboard/rewards?tab=partners':'/dashboard/rewards'}>{t(partner?'Submit application':'Invite and share')}</Link></section>
  <section className="space-y-3 rounded-2xl border p-5"><h2 className="text-lg font-semibold">{t('Share an invitation link')}</h2><p className="text-sm leading-7 text-muted-foreground">{t('Sign in to the rewards dashboard to obtain your real referral code. Share your link with new customers. The example below is illustrative and is not an issued code.')}</p><Code value={sample}/><Link to="/dashboard/rewards" className="inline-block rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">{t('Get started')}</Link></section>
  <section className="space-y-3 rounded-2xl border p-5"><h2 className="text-lg font-semibold">{t('Referral eligibility')}</h2><p className="text-sm leading-7 text-muted-foreground">{t('Referral attribution is recorded during verified email or Google signup. Existing accounts cannot change their inviter. A signup alone does not qualify for a reward.')}</p><p className="text-sm leading-7 text-muted-foreground">{t('Only marked live website purchases are currently tracked as payment candidates. Test orders, renewals, developer API orders and complimentary VPS grants do not count. Refund and fraud review are required before activation.')}</p></section>
  {developer&&<>
   <section className="space-y-4 rounded-2xl border p-5"><h2 className="text-lg font-semibold">{t('Current account endpoints')}</h2><p className="text-sm leading-7 text-muted-foreground">{t('These endpoints use the authenticated website session, not a developer bearer key. Use them only from the official trusted frontend. Never copy session cookies into a bot or expose them to third-party websites.')}</p><div className="divide-y">{endpoints.map(([method,path,note])=><div className="space-y-2 py-3" key={path}><div className="flex flex-wrap items-center gap-2"><span className="rounded bg-primary/10 px-2 py-1 text-xs font-semibold text-primary">{method}</span><code dir="ltr" className="break-all text-xs" data-no-translate>{path}</code></div><p className="text-sm text-muted-foreground">{t(note)}</p></div>)}</div><Code value={browserExample}/><p className="text-xs leading-6 text-muted-foreground">{t('Eligible website checkout orders receive their discount from the backend. Developer API orders do not receive this discount. Free VPS claims are available through the authenticated rewards dashboard when the campaign is enabled. No API currently issues wallet credits.')}</p><Link to="/docs#developer-api" className="text-sm font-medium text-primary">{t('Developer API documentation')} ↗</Link></section>
  </>}
  {!developer&&<section className="rounded-2xl border p-5"><h2 className="font-semibold">{t('For developers')}</h2><p className="mt-2 text-sm text-muted-foreground">{t('Read the invitation guide and current API limitations.')}</p><Link to="/docs/rewards-api" className="mt-3 inline-block text-sm font-medium text-primary">{t('Developer documentation')} ↗</Link></section>}
 </main>;
}
