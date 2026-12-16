import {Link} from 'react-router-dom';
import {useLocale} from '@/i18n/LocaleProvider';
import {useRewardCampaign} from '@/services/rewardCampaign';
const tiers=[[5,1,1],[10,2,2],[25,4,4],[50,8,8]];
const asset=name=>import.meta.env.BASE_URL+'assets/'+name+'.svg';
const steps=[
 ['rewards-share','Share your invitation','Open your rewards dashboard and copy your personal referral link.'],
 ['rewards-verify','Bring paying customers','Invite new customers who sign up and make a genuine VPS purchase. Verified captured payments count immediately.'],
 ['rewards-server','Unlock your reward','When rewards are activated, approved referrals will count towards configured VPS milestones.'],
];
const features=[
 ['growth-wallet','Cloud wallet','A planned place for cloud credits and renewal rewards.','/dashboard/rewards?tab=wallet'],
 ['rewards-trophy','Monthly leaderboard','An opt-in, anonymous ranking of referral payment candidates. Prizes are not active.','/leaderboard'],
 ['growth-partner','Affiliate and ambassador programs','Apply with your public community or channel. Commissions and payouts are not active.','/affiliate'],
];
const faqs=[
 ['Is the free VPS offer active?','Not yet. Free VPS claims are inactive. Eligible new customers can check the first-purchase discount at checkout.'],
 ['Does signing up count as a successful referral?','No. A new account must make a genuine first VPS purchase. Verified captured payments count immediately; refunded or disputed payments are excluded.'],
 ['Can I refer myself?','No. Self-referrals, fake accounts and refunded or disputed purchases are not eligible.'],
 ['Will friends get a discount on every purchase?','No. The 10% referral discount is for an eligible first website purchase only, after normal billing-term savings.'],
 ['Can I use a developer API order for a referral?','Not currently. Developer API orders are not included in referral tracking.'],
];
export default function RewardsPublic({mode='rewards'}){
 const {t,language}=useLocale();
 const campaign=useRewardCampaign();
 const active=!!campaign?.enabled;
 const visibleTiers=campaign?.tiers?.map(x=>[x.referrals,x.ram,x.cpu,x.days])||tiers.map(x=>[...x,30]);
 const number=n=>new Intl.NumberFormat(language).format(n);
 const isPartner=mode==='affiliate',isRanking=mode==='leaderboard';
 const title=isPartner?'Affiliate and ambassador programs':isRanking?'Monthly referral leaderboard':'Invite friends. Earn free VPS rewards.';
 const destination='/dashboard/rewards'+(isPartner?'?tab=partners':isRanking?'?tab=leaderboard':'');
 const guide=isPartner?'/docs/invite-user?section=affiliate':'/docs/invite-user';
 return <main className="mx-auto max-w-6xl space-y-12 px-5 py-12 sm:py-16">
  <header className="grid items-center gap-8 overflow-hidden rounded-3xl border border-primary/20 bg-card p-6 sm:p-10 md:grid-cols-[1.15fr_1fr]">
   <div className="space-y-5"><div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary"><img src={asset('referral-gift')} alt="" width="22" height="22"/>{t(active?'Referral rewards':'Rewards program preview')}</div>
    <h1 className="text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{t(title)}</h1>
    <p className="max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">{t(isPartner?'Grow your community with BabiesIQ Cloud. Apply to become an affiliate or community ambassador.':isRanking?'See monthly referral candidates and choose whether to join the anonymous ranking.':'Share BabiesIQ Cloud with your friends and help them discover affordable Linux hosting. Track your invitations from one dashboard.')}</p>
    <p className={`rounded-xl border px-3 py-2 text-xs leading-6 ${active?'border-primary/25 bg-primary/5':'border-amber-500/25 bg-amber-500/5'}`}>{t(active?'Invite friends, earn FREE VPS rewards, and aim for the top of the leaderboard! Every verified first purchase brings you closer to your next reward.':'Check first-purchase discount eligibility at checkout. Free VPS claims are not active yet.')}</p>
    <div className="flex flex-wrap gap-3"><Link className="inline-flex min-h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground" to={destination}>{t(isPartner?'Submit application':isRanking?'Open leaderboard':'Invite and share')} <span aria-hidden="true" className="ms-2">↗</span></Link><Link className="inline-flex min-h-12 items-center justify-center rounded-xl border px-5 text-sm font-medium hover:bg-muted" to={guide}>{t('How it works')}</Link></div>
   </div>
   <img className="mx-auto h-auto w-full max-w-sm" src={asset(isPartner?'growth-partner':isRanking?'rewards-trophy':'rewards-hero')} width={isPartner||isRanking?64:440} height={isPartner||isRanking?64:300} alt="" decoding="async"/>
  </header>
  {!isPartner&&!isRanking&&<>
   <section className="space-y-5"><h2 className="text-2xl font-semibold">{t('How it works')}</h2><div className="grid gap-4 md:grid-cols-3">{steps.map(([icon,title,description],i)=><article key={title} className="rounded-2xl border bg-card p-5"><div className="flex items-center justify-between"><img src={asset(icon)} alt="" width="52" height="52" loading="lazy"/><span className="text-xs font-semibold text-muted-foreground">{number(i+1)}</span></div><h3 className="mt-4 font-semibold">{t(title)}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{t(description)}</p></article>)}</div></section>
   <section className="space-y-5"><div><h2 className="text-2xl font-semibold">{t(active?'Reward milestones':'Planned reward milestones')}</h2><p className="mt-2 text-sm text-muted-foreground">{t(active?'Each milestone can be claimed once, subject to campaign availability.':'Illustrative default tiers. Final eligibility and available rewards will be confirmed when the program is activated.')}</p></div>
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{visibleTiers.map(([count,ram,cpu,days])=><article key={count} className="rounded-2xl border bg-card p-5"><img src={asset('rewards-server')} alt="" width="40" height="40" loading="lazy"/><p className="mt-4 text-2xl font-semibold tabular-nums">{number(ram)} GB</p><p className="mt-1 text-sm">{number(cpu)} vCPU · {number(days)} {t('Days')}</p><div className="mt-4 border-t pt-3 text-sm text-primary">{number(count)} {t('Approved referrals')}</div></article>)}</div>
    <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-primary/20 bg-primary/5 p-5"><img src={asset('referral-gift')} width="48" height="48" alt="" loading="lazy"/><div className="flex-1"><p className="font-semibold">{t('10% first-purchase referral discount')}</p><p className="mt-1 text-sm text-muted-foreground">{t('Eligible new customers using a referral link. One discounted order per account; renewals and developer orders are excluded.')}</p></div></div>
   </section>
  </>}
  {isPartner&&<section className="grid gap-4 sm:grid-cols-2">{[['Affiliate','Share your referral link with an audience interested in cloud hosting.'],['Community ambassador','Introduce your developer or hosting community to BabiesIQ Cloud.']].map(([h,p])=><article key={h} className="rounded-2xl border p-6"><img src={asset('growth-partner')} width="50" height="50" alt=""/><h2 className="mt-4 font-semibold">{t(h)}</h2><p className="mt-2 text-sm text-muted-foreground">{t(p)}</p><Link to={destination} className="mt-4 inline-block text-sm font-medium text-primary">{t('Submit application')} ↗</Link></article>)}</section>}
  {isRanking&&<section className="rounded-2xl border p-6"><h2 className="font-semibold">{t('Your privacy comes first')}</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">{t('Participation is optional. Your leaderboard entry uses an anonymous alias, never your email or name. Candidates are not approved reward winners.')}</p><Link to={destination} className="mt-4 inline-block text-sm font-medium text-primary">{t('Open leaderboard')} ↗</Link></section>}
  <section className="space-y-5"><h2 className="text-2xl font-semibold">{t('More ways to grow')}</h2><div className="grid gap-3 md:grid-cols-3">{features.filter(x=>!((isPartner&&x[0]==='growth-partner')||(isRanking&&x[0]==='rewards-trophy'))).map(([icon,h,p,to])=><Link to={to} key={h} className="rounded-2xl border bg-card p-5 hover:border-primary/50"><img src={asset(icon)} alt="" width="44" height="44" loading="lazy"/><h3 className="mt-4 font-semibold">{t(h)} <span aria-hidden="true">↗</span></h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{t(p)}</p></Link>)}</div></section>
  <section className="space-y-3"><h2 className="text-2xl font-semibold">{t('Frequently asked questions')}</h2>{faqs.map(([q,a])=><details key={q} className="rounded-xl border p-4"><summary className="cursor-pointer font-medium">{t(q)}</summary><p className="mt-3 text-sm leading-7 text-muted-foreground">{t(q==='Is the free VPS offer active?'&&active?'Yes. Claim an available milestone after your paid referrals pass verification.':a)}</p></details>)}</section>
  <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border p-6"><div><h2 className="font-semibold">{t('Developer integration')}</h2><p className="mt-1 text-sm text-muted-foreground">{t('Read the invitation guide and current API limitations.')}</p></div><Link to="/docs/rewards-api" className="rounded-xl border px-4 py-2 text-sm font-medium hover:bg-muted">{t('Developer documentation')} ↗</Link></section>
 </main>;
}
