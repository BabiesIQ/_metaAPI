import { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import { Bell, MoonStar, SunDim, Sparkles } from 'lucide-react';
import SiteMotion from '@/components/SiteMotion';
import SupportLauncher from '@/components/SupportLauncher';
import BrandLogo from '@/components/BrandLogo';
import NavIcon from '@/components/NavIcon';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { LocaleProvider, useLocale } from '@/i18n/LocaleProvider';
import LanguageSelector from '@/components/LanguageSelector';
import { getPreferences, updatePreferences } from '@/config/runtime.config';
import { apiRequest } from '@/services/apiClient';
import { captureReferral, clearReferral, referralSignupPath } from '@/services/referralCapture';
import {isProtectedPath,safeAuthDestination,restoreAuthDestination,clearAuthDestination,pendingAuthDestination} from '@/services/authNavigation';
import SessionGate from '@/components/SessionGate';
import CookieConsent from '@/components/CookieConsent';
import {openCookiePreferences} from '@/services/cookieConsent';
import CloudPreferences from '@/components/CloudPreferences';
import PasswordSettings from '@/components/PasswordSettings';
import CloudTelegramSettings from '@/components/CloudTelegramSettings';
import PasswordField from '@/components/PasswordField';
import Home from '@/pages/Home';
import RewardsGiftLauncher from '@/components/RewardsGiftLauncher';
import PageSEO from '@/components/PageSEO';
const Dashboard=lazy(()=>import('@/pages/Dashboard'));
const CreateInstance=lazy(()=>import('@/pages/CreateInstance'));
const ServerCheckout=lazy(()=>import('@/pages/ServerCheckout'));
const CustomPorts=lazy(()=>import('@/pages/CustomPorts'));
const Domains=lazy(()=>import('@/pages/Domains'));
const DomainManager=lazy(()=>import('@/pages/DomainManager'));
const InstancePasswordReset=lazy(()=>import('@/pages/InstancePasswordReset'));
const Pricing=lazy(()=>import('@/pages/Pricing'));
const CurrencyPage=lazy(()=>import('@/pages/CurrencyPage'));
const Docs=lazy(()=>import('@/pages/Docs'));
const Terms=lazy(()=>import('@/pages/Terms'));
const Privacy=lazy(()=>import('@/pages/Privacy'));
const PasswordRecovery=lazy(()=>import('@/pages/auth/PasswordRecovery'));
const SecurityCenter=lazy(()=>import('@/pages/SecurityCenter'));
const Notifications=lazy(()=>import('@/pages/Notifications'));
const AdminDashboard=lazy(()=>import('@/pages/AdminConsole'));
const AdminReset=lazy(()=>import('@/pages/AdminReset'));
const AdminLogin=lazy(()=>import('@/pages/AdminLogin'));
const HostingGuide=lazy(()=>import('@/pages/HostingGuide'));

function Header() {
  const {t} = useLocale();
  const [account, setAccount] = useState(null);
  const { pathname } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const [networkMenuOpen, setNetworkMenuOpen] = useState(false);
  const [domainsMenuOpen,setDomainsMenuOpen] = useState(false);
  const [domainServers,setDomainServers] = useState([]);
  const [domainServersLoading,setDomainServersLoading] = useState(false);
  const [domainServersError,setDomainServersError] = useState('');
  async function refreshDomainServers(){
    setDomainServersLoading(true);setDomainServersError('');
    try{
      const response=await apiRequest('/api/v1/instances');
      const inventory=(response.items||[]).filter(x=>x.status!=='draft'&&x.status!=='deleted').slice().sort((a,b)=>new Date(a.createdAt||0)-new Date(b.createdAt||0));
      setDomainServers(inventory.map((instance,index)=>({instance,number:index+1})).filter(({instance})=>instance.status==='running'));
    }catch(err){setDomainServersError(err.message||'Unable to load your VPS')}
    finally{setDomainServersLoading(false)}
  }
  function toggleDomainMenu(){
    if(!domainsMenuOpen&&account)refreshDomainServers();
    setDomainsMenuOpen(open=>!open);
  }
  const [loggingOut, setLoggingOut] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [theme, setTheme] = useState(getPreferences().theme);
  const isDark = theme === 'dark' || (theme === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    const refresh = () => apiRequest('/api/v1/auth/me')
      .then(user => { if (active) setAccount(user); })
      .catch(() => { if (active) { setAccount(null); setDomainServers([]); setDomainsMenuOpen(false); } });
    refresh();
    window.addEventListener('iqcloud:auth-changed', refresh);
    return () => { active = false; window.removeEventListener('iqcloud:auth-changed', refresh); };
  }, []);
  useEffect(() => {
    let active = true;
    const refresh = () => {
      if (!account) { setUnreadCount(0); return; }
      apiRequest('/api/v1/notifications')
        .then(data => { if (active) setUnreadCount(Math.max(0, Number(data.unreadCount) || 0)); })
        .catch(() => { if (active) setUnreadCount(0); });
    };
    refresh();
    window.addEventListener('iqcloud:notifications-changed', refresh);
    return () => { active = false; window.removeEventListener('iqcloud:notifications-changed', refresh); };
  }, [account]);
  useEffect(() => {
    const sync = () => setTheme(getPreferences().theme);
    window.addEventListener('iqcloud:preferences', sync);
    return () => window.removeEventListener('iqcloud:preferences', sync);
  }, []);
  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = event => { if (event.key === 'Escape') setMenuOpen(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [menuOpen]);
  const toggleTheme = () => {
    const next = isDark ? 'light' : 'dark';
    updatePreferences({ theme: next });
    setTheme(next);
  };
  async function signOut() {
    setLoggingOut(true);
    try {
      await apiRequest('/api/v1/auth/logout', { method: 'POST' });
      setAccount(null);
      setMenuOpen(false);
      setDomainsMenuOpen(false);
      setDomainServers([]);
      window.dispatchEvent(new Event('iqcloud:auth-changed'));
      navigate('/login', { replace: true });
    } catch (error) {
      alert(error.message || 'Could not sign out. Please retry.');
    } finally { setLoggingOut(false); }
  }
  const menuItems = [
    { to: '/', label: 'Home', icon: 'home' },
    ...(account ? [{ to: '/dashboard', label: 'Dashboard', icon: 'dashboard' }, { to: '/dashboard/rewards', label: 'Referral program', icon: 'dashboard' }, { to: '/security', label: 'Security Center', icon: 'security' }] : []),
    { to: '/pricing', label: 'Pricing', icon: 'pricing' },
    { to: '/currency', label: 'Currency', icon: 'currency' },
    ...(account ? [{ to: '/settings', label: 'Preferences', icon: 'preferences' }] : []),
    { to: '/docs', label: 'Documentation', icon: 'documentation' }
  ];
  return <>
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <button type="button" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={menuOpen} aria-controls="cloud-navigation" className={'spotlight-item iq-hamburger flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-background/90 text-foreground hover:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2' + (menuOpen ? ' is-active' : '')}>
            <span aria-hidden="true" className="iq-hamburger-bars"><span/><span/><span/></span>
          </button>
          <Link className="flex min-w-0 items-center gap-1.5 text-sm font-semibold tracking-tight sm:gap-2 sm:text-lg" to="/" aria-label="BabiesIQ Cloud home" onContextMenu={event => event.preventDefault()}><BrandLogo size={36} className="h-9 w-9 sm:h-10 sm:w-10" /><span className="min-w-0 truncate whitespace-nowrap">BabiesIQ Cloud</span></Link>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-sm">
          {account && <Link to="/notifications" aria-current={pathname === "/notifications" ? "page" : undefined} aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'} title="Notifications" className="spotlight-item relative flex h-10 w-10 items-center justify-center rounded-xl border hover:bg-muted">
            <Bell size={19} aria-hidden="true" />
            {unreadCount > 0 && <span className="absolute -right-1 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-emerald-500 px-1 text-[10px] font-semibold text-black">{unreadCount > 99 ? '99+' : unreadCount}</span>}
          </Link>}
          <button type="button" onClick={toggleTheme} aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'} aria-pressed={isDark} title={isDark ? 'Light mode' : 'Dark mode'} className="iq-theme-toggle relative flex h-9 w-[68px] shrink-0 items-center rounded-full border border-border bg-muted/70 p-1 shadow-inner transition-colors duration-300 hover:border-primary/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <Sparkles size={14} aria-hidden="true" className="iq-theme-spark pointer-events-none absolute right-2.5 text-primary/70" />
            <span className={'iq-theme-thumb relative z-10 grid h-7 w-7 place-items-center rounded-full bg-background text-primary shadow-sm ring-1 ring-border/60' + (isDark ? ' is-dark' : '')}>
              {isDark ? <MoonStar key="night" size={17} strokeWidth={2} className="iq-theme-icon" aria-hidden="true" /> : <SunDim key="day" size={18} strokeWidth={2} className="iq-theme-icon" aria-hidden="true" />}
            </span>
          </button>
          {!account && <Link to="/login" aria-current={pathname === "/login" ? "page" : undefined} className="spotlight-item rounded-xl border px-3 py-2">Log in</Link>}
        </div>
      </nav>
      <RewardsGiftLauncher/>
    </header>
    <div aria-hidden={!menuOpen} inert={!menuOpen} className={'iq-nav-layer fixed inset-0 z-50' + (menuOpen ? ' is-open' : '')}>
      <button type="button" className="iq-nav-backdrop absolute inset-0 h-full w-full bg-black/60" aria-label="Close navigation menu" onClick={() => setMenuOpen(false)} />
      <aside id="cloud-navigation" onContextMenu={event => event.preventDefault()} role="dialog" aria-modal={menuOpen} aria-label="Navigation" className="iq-nav-panel absolute inset-y-0 left-0 flex w-[min(86vw,340px)] flex-col border-r border-border bg-background shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-5">
          <div className="flex min-w-0 items-center gap-2.5"><BrandLogo size={42} className="h-11 w-11" /><div className="min-w-0"><p className="truncate font-semibold">BabiesIQ Cloud</p><p className="mt-1 truncate text-xs text-muted-foreground">{account ? (account.email || 'My account') : 'Cloud hosting platform'}</p></div></div>
          <button type="button" onClick={() => setMenuOpen(false)} aria-label="Close menu" className="rounded-lg border px-3 py-2">✕</button>
        </div>
        <div className="spotlight-list flex-1 space-y-1 overflow-y-auto p-3">
                    <div className="mt-2 rounded-xl border border-primary/20 bg-primary/5">
            <button type="button" onClick={toggleDomainMenu} aria-expanded={domainsMenuOpen} aria-controls="cloud-domains-submenu" className="spotlight-item flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold hover:bg-muted">
              <span className="flex items-center gap-3"><NavIcon name="domains" size={30}/>{t('Domains')}</span>
              <span aria-hidden="true">{domainsMenuOpen?'▾':'▸'}</span>
            </button>
            {domainsMenuOpen&&<div id="cloud-domains-submenu" className="spotlight-list iq-submenu-enter space-y-1 border-t px-3 py-2">
              {account?<Link to="/domains" onClick={()=>setMenuOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-semibold hover:bg-muted">All my VPS domains</Link>:<Link to="/login" onClick={()=>setMenuOpen(false)} className="block rounded-lg px-4 py-3 text-sm font-semibold hover:bg-muted">Sign in to manage your domains</Link>}
              {domainServersLoading&&<p role="status" className="px-4 py-2 text-xs text-muted-foreground">Loading VPS list…</p>}
              {domainServersError&&<div className="px-4 py-2 text-xs text-red-500">{domainServersError} <button type="button" onClick={refreshDomainServers} className="ml-2 underline">Retry</button></div>}
              {account&&!domainServersLoading&&!domainServersError&&domainServers.length===0&&<p className="px-4 py-2 text-xs text-muted-foreground">No running VPS found</p>}
              {account&&domainServers.map(({instance,number})=><Link key={instance._id} to={'/domains/'+encodeURIComponent(instance._id)} onClick={()=>setMenuOpen(false)} className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm hover:bg-muted"><span aria-hidden="true">▣</span><span className="min-w-0 flex-1 truncate">Instance {number} · {instance.os==='ubuntu-22'?'Ubuntu 22':instance.os==='ubuntu-26'?'Ubuntu 26':instance.os==='debian-12'?'Debian 12':'Ubuntu 24'}</span><span aria-hidden="true">›</span></Link>)}
            </div>}
          </div>
          {menuItems.map(item => <Link key={item.to} to={item.to} aria-current={pathname === item.to ? "page" : undefined} onClick={() => setMenuOpen(false)} className="iq-menu-link flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium hover:bg-muted focus-visible:bg-muted"><NavIcon name={item.icon} size={30}/>{t(item.label)}</Link>)}
          {account&&<div className="mt-2 rounded-xl border">
           <button type="button" onClick={()=>setNetworkMenuOpen(v=>!v)} aria-expanded={networkMenuOpen} className="spotlight-item flex w-full items-center justify-between gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold hover:bg-muted"><span className="flex items-center gap-3"><NavIcon name="networking" size={30}/>{t('Networking')}</span><span aria-hidden="true">{networkMenuOpen?'▾':'▸'}</span></button>
           {networkMenuOpen&&<div className="spotlight-list iq-submenu-enter space-y-1 border-t px-3 py-2"><Link onClick={()=>setMenuOpen(false)} to="/dashboard/networking/ports?tab=inbound" className="block rounded-lg px-4 py-3 text-sm hover:bg-muted">Inbound · HTTP ports</Link><Link onClick={()=>setMenuOpen(false)} to="/dashboard/networking/ports?tab=outbound" className="block rounded-lg px-4 py-3 text-sm hover:bg-muted">Outbound · Connections</Link></div>}
          </div>}
        </div>
        <div className="border-t p-3">
          {account ? <button type="button" onClick={signOut} disabled={loggingOut} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-500 hover:bg-red-500/10 disabled:opacity-50"><NavIcon name="logout" size={30}/>{loggingOut ? 'Logging out…' : 'Log out'}</button> :
          <Link to="/login" onClick={() => setMenuOpen(false)} className="block rounded-xl bg-primary px-4 py-3 text-center text-sm font-medium text-primary-foreground">Log in</Link>}
        </div>
      </aside>
    </div>
  </>;
}
const ReferralOverview=lazy(()=>import('@/pages/ReferralOverview'));
const RewardsPublic=lazy(()=>import('@/pages/RewardsPublic'));
const RewardsDocs=lazy(()=>import('@/pages/RewardsDocs'));
const CookiePolicy=lazy(()=>import('@/pages/CookiePolicy'));
function AuthComplete(){const navigate=useNavigate(),location=useLocation();useEffect(()=>{const params=new URLSearchParams(location.search);const target=restoreAuthDestination(params.get('next'));if(params.get('referral_skipped')==='1'){try{sessionStorage.setItem('iqcloud:referral-notice','1')}catch{}}clearReferral();clearAuthDestination();window.dispatchEvent(new Event('iqcloud:auth-changed'));navigate(target,{replace:true})},[location.search,navigate]);return <main className="p-6" role="status">Signing in…</main>}
function RewardPage({children}){const {t}=useLocale();return <Suspense fallback={<main className="p-6" role="status">{t('Loading…')}</main>}>{children}</Suspense>}
function Auth({ signup = false }) {
  const navigate = useNavigate();
  const location=useLocation();
  const {t}=useLocale();
  const [referral,setReferral]=useState(()=>captureReferral(location.search));
  const [preview,setPreview]=useState(null);
  const [previewError,setPreviewError]=useState(false);
  const [previewRevision,setPreviewRevision]=useState(0);
  useEffect(()=>{
    if(!signup||!referral)return;
    const controller=new AbortController();
    setPreview(null);setPreviewError(false);
    apiRequest('/api/v1/referrals/preview?ref='+encodeURIComponent(referral),{signal:controller.signal})
      .then(value=>{if(!controller.signal.aborted)setPreview(value)})
      .catch(()=>{if(!controller.signal.aborted)setPreviewError(true)});
    return()=>controller.abort();
  },[signup,referral,previewRevision]);
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [code, setCode] = useState('');
  const [notice,setNotice]=useState(()=>new URLSearchParams(location.search).get('referral_skipped')==='1');
  const googleError = new URLSearchParams(window.location.search).get('google_error');
  const googleMessages = { unavailable: 'Google sign-in is not configured yet.', account_exists: 'This email already belongs to an account.', link_verification_required: 'For non-Gmail addresses, additional verification is required before linking an existing account.', account_conflict: 'This account is already connected to another Google identity. Contact support.', expired_state: 'Google sign-in expired. Please try again.', invalid_request: 'Google sign-in could not be verified. Please retry.', unverified_email: 'Google did not confirm a verified email.', authorization_failed: 'Google authorization failed.' };
  const requestedNext=safeAuthDestination(new URLSearchParams(window.location.search).get('next'))||(googleError?pendingAuthDestination():'');
  const nextPath=restoreAuthDestination(requestedNext);
  const nextQuery=requestedNext?'?next='+encodeURIComponent(requestedNext):'';
  const referralBlocked=signup&&!!referral&&!verificationPending&&(!preview||!preview.valid||preview.browserUsed);
  function withoutReferral(){clearReferral();setReferral('');setPreview(null);setPreviewError(false);setError('');navigate('/signup'+nextQuery,{replace:true})}
  const startGoogle=()=>{if(referralBlocked)return;const ref=signup?referral:'';const prefs=getPreferences();const query=new URLSearchParams({lang:prefs.language,completion:'1'});if(ref)query.set('ref',ref);if(requestedNext)query.set('next',requestedNext);try{if(requestedNext)sessionStorage.setItem('iqcloud:rewards-return',requestedNext)}catch{}(window.top || window).location.assign(prefs.apiBaseUrl+'/api/v1/auth/google/start?'+query)};
  async function submit(e) {
    e.preventDefault(); if(referralBlocked)return; setBusy(true); setError('');
    try {
      if (signup) {
        if (verificationPending) {
          const result = await apiRequest('/api/v1/auth/signup/verify', { method: 'POST', body: { email: form.email, code } });
          if (result.ok) { clearReferral(); navigate('/login'+nextQuery+(result.referralSkipped?(nextQuery?'&':'?')+'referral_skipped=1':'')); return; }
        } else {
          await apiRequest('/api/v1/auth/signup/start', { method: 'POST', body: {...form,referralCode:referral} });
          setVerificationPending(true);
        }
        return;
      }
      await apiRequest('/api/v1/auth/login', { method: 'POST', body: { email: form.email, password: form.password } });
      clearReferral();
      clearAuthDestination();
      window.dispatchEvent(new Event('iqcloud:auth-changed'));
      navigate(nextPath);
    } catch (e) { if(e.details?.code==='referral_browser_used')setPreview(old=>({...old,valid:true,browserUsed:true}));setError(e.message || 'Request failed'); } finally { setBusy(false); }
  }
  return <main className="mx-auto max-w-md px-5 py-20">
    <button onClick={() => navigate(-1)} className="mb-8 text-sm text-muted-foreground">← Back</button>
    <h1 className="text-3xl font-semibold">{signup ? 'Create your cloud account' : 'Welcome back'}</h1>
    <p className="mt-2 text-muted-foreground">BabiesIQ Cloud account security</p>
    {notice&&<p role="status" className="mt-4 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm">{t('Your account was created without a referral because its eligibility could not be confirmed.')}</p>}
    {signup&&referral&&<section data-no-reveal className="mt-5 rounded-2xl border border-primary/25 bg-primary/5 p-4 space-y-3" aria-live="polite">
      <div className="flex items-center gap-3"><img src={import.meta.env.BASE_URL + "assets/referral-gift.svg"} width="42" height="42" alt=""/><div><p className="font-semibold">{t('You have been invited')}</p>{preview?.valid&&<p className="text-sm text-muted-foreground">{t('Invited by')}: <strong data-no-translate className="text-foreground">{preview.inviterName||'BabiesIQ Cloud'}</strong></p>}</div></div>
      {preview?.valid&&preview.discountActive&&!preview.browserUsed&&<p className="text-sm font-medium text-primary">{t('10% first-purchase referral discount')}</p>}
      {preview?.browserUsed?<div className="rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-sm"><p className="font-semibold">{t('Referral already used on this browser')}</p><p className="mt-1">{t('Another account has already used a referral in this browser. Sign in to that account or create a new account without referral benefits.')}</p></div>:previewError?<p className="text-sm text-amber-600">{t('Unable to verify this invitation.')} <button type="button" className="underline" onClick={()=>setPreviewRevision(v=>v+1)}>{t('Retry')}</button></p>:preview&&!preview.valid?<p className="text-sm text-amber-600">{t('This referral link is no longer valid.')}</p>:!preview?<p role="status" className="text-sm">{t('Checking referral eligibility…')}</p>:null}
      {!verificationPending&&<button type="button" onClick={withoutReferral} className="text-sm font-medium text-primary underline underline-offset-4">{t('Continue without referral')}</button>}
      {preview?.browserUsed&&<Link to={'/login'+nextQuery} className="block text-sm font-medium text-primary">{t('Sign in to existing account')}</Link>}
    </section>}
    <form onSubmit={submit} className="mt-8 space-y-4">
      {signup && verificationPending && <p className="rounded-xl border p-3 text-sm">Enter the 6-digit verification code sent to your email. It expires in 5 minutes.</p>}
      {verificationPending && <label className="block text-sm">Verification code<input inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required className="mt-1 w-full rounded-xl border bg-background p-3" value={code} onChange={e=>setCode(e.target.value.replace(/\\D/g,''))}/></label>}
      {(!signup || !verificationPending) && <>
      {signup && <div className="grid grid-cols-2 gap-3">{['firstName','lastName'].map(k=><label key={k} className="text-sm">{k === 'firstName' ? 'First name' : 'Last name'}<input className="mt-1 w-full rounded-xl border bg-background p-3" required value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>)}</div>}
      <label className="block text-sm">Email<input type="email" required autoComplete="email" className="mt-1 w-full rounded-xl border bg-background p-3" value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label>
      <PasswordField label="Password" minLength={signup ? 12 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} value={form.password} onChange={e=>setForm({...form,password:e.target.value})}/>
      </>}
      {error && <p role="alert" className="text-sm text-amber-600">{error}</p>}
      <button disabled={busy||referralBlocked} className="w-full rounded-xl bg-primary p-3 font-medium text-primary-foreground disabled:opacity-50">{signup ? (verificationPending ? 'Verify email' : 'Send verification code') : 'Sign in'}</button>
    </form>
    <div className="mt-5">
      <div className="mb-4 flex items-center gap-3 text-xs text-muted-foreground"><span className="h-px flex-1 bg-border"/><span>or continue with</span><span className="h-px flex-1 bg-border"/></div>
      <button type="button" disabled={referralBlocked||verificationPending} onClick={startGoogle} className="disabled:opacity-50 flex w-full items-center justify-center gap-3 rounded-xl border bg-background px-4 py-3 text-sm font-medium hover:bg-muted" aria-label="Continue with Google"><span className="font-bold text-lg text-blue-500">G</span> Continue with Google</button>
      {googleError && <p role="alert" className="mt-3 text-sm text-amber-600">{googleMessages[googleError] || 'Google sign-in failed. Please retry.'}</p>}
    </div>
    <div className="mt-5 flex justify-between text-sm"><Link to={(signup?'/login':'/signup')+nextQuery}>{signup?'Sign in instead':'Create account'}</Link><Link to={"/forgot-password"+nextQuery}>Forgot password?</Link></div>
    <p className="mt-8 text-xs text-muted-foreground">Your account is protected by email verification and secure sessions.</p>
  </main>;
}
function StatusPage({ title }) {
  const [status,setStatus]=useState('Checking service…');
  useEffect(()=>{const controller=new AbortController();apiRequest('/health',{signal:controller.signal}).then(()=>setStatus('API online')).catch(()=>setStatus('Service is temporarily unavailable'));return ()=>controller.abort()},[]);
  return <main className="mx-auto max-w-4xl px-5 py-20"><h1 className="text-3xl font-semibold">{title}</h1><p className="mt-3 text-muted-foreground">{status}</p><p className="mt-5 text-sm">Account and server operations will become available when the secure backend integration is complete.</p></main>;
}
function Shell() {
  const location=useLocation();
  const navigate=useNavigate();
  const {t}=useLocale();
  const [referralNotice,setReferralNotice]=useState(false);
  useEffect(() => {
    if (window.parent === window) return;
    const open = ({ detail }) => {
      const url = new URL(detail.href, window.location.origin);
      const path = url.pathname.slice(import.meta.env.BASE_URL.length - 1);
      navigate(path + url.search + url.hash, { replace: detail.replace });
    };
    window.addEventListener('babiesiq:navigate', open);
    window.dispatchEvent(new Event('babiesiq:router-ready'));
    return () => window.removeEventListener('babiesiq:navigate', open);
  }, [navigate]);
  useEffect(()=>{try{if(sessionStorage.getItem("iqcloud:referral-notice")==="1"){sessionStorage.removeItem("iqcloud:referral-notice");setReferralNotice(true)}}catch{}},[location.pathname]);
  useEffect(()=>{const referralTarget=referralSignupPath(location.search);captureReferral(location.search);if(referralTarget&&location.pathname==='/' ){navigate(referralTarget,{replace:true});return}if(location.pathname==='/dashboard'){try{const saved=sessionStorage.getItem('iqcloud:rewards-return');sessionStorage.removeItem('iqcloud:rewards-return');const destination=safeAuthDestination(saved==='1'?'/dashboard/rewards':saved);if(destination){const target=restoreAuthDestination(destination);clearReferral();clearAuthDestination();navigate(target,{replace:true});}}catch{}}},[location.pathname,location.search,navigate]);
  if(location.pathname==='/admin'||location.pathname.startsWith('/admin/')){
    return <div className="iq-admin-root min-h-screen"><RewardPage><Routes>
      <Route path="/admin" element={<AdminLogin/>}/>
      <Route path="/admin/reset" element={<AdminReset/>}/>
      <Route path="/admin/cloud" element={<AdminDashboard/>}/>
      <Route path="/admin/*" element={<Navigate to="/admin" replace/>}/>
    </Routes></RewardPage><Toaster position="top-right" richColors/></div>;
  }
  const content=<Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/login" element={<Auth key="login"/>}/>
    <Route path="/auth/complete" element={<AuthComplete/>}/>
    <Route path="/signup" element={<Auth key="signup" signup/>}/>
    <Route path="/forgot-password" element={<PasswordRecovery/>}/>
    <Route path="/reset-password" element={<PasswordRecovery reset/>}/>
    <Route path="/verify-email" element={<StatusPage title="Verify email"/>}/>
    <Route path="/security" element={<SecurityCenter/>}/>
    <Route path="/notifications" element={<Notifications/>}/>
    <Route path="/settings" element={<main className="mx-auto max-w-xl space-y-5 px-5 py-12"><div><p className="text-xs font-semibold uppercase tracking-widest text-emerald-500">Account settings</p><h1 className="mt-2 text-3xl font-semibold">Preferences</h1><p className="mt-2 text-sm text-muted-foreground">Customize your experience and manage account security.</p></div><CloudPreferences/><PasswordSettings/><CloudTelegramSettings/></main>}/>
    <Route path="/pricing" element={<Pricing/>}/>
    <Route path="/hosting/:slug" element={<HostingGuide/>}/>
    <Route path="/currency" element={<CurrencyPage/>}/>
    <Route path="/configure" element={<CreateInstance/>}/>
    <Route path="/dashboard/instances/new" element={<CreateInstance/>}/>
    <Route path="/dashboard/checkout" element={<ServerCheckout/>}/>
    <Route path="/dashboard/networking/ports" element={<CustomPorts/>}/>
    <Route path="/domains" element={<Domains/>}/>
    <Route path="/domains/:instanceId" element={<DomainManager/>}/>
    <Route path="/dashboard/instances/:id/reset-password" element={<InstancePasswordReset/>}/>
    <Route path="/instances/new" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/create-instance" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/create-server" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/dashboard/create-instance" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/dashboard/create-server" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/dashboard/new" element={<Navigate to="/dashboard/instances/new" replace/>}/>
    <Route path="/docs" element={<Docs/>}/>
    <Route path="/rewards" element={<RewardPage><RewardsPublic/></RewardPage>}/>
    <Route path="/affiliate" element={<RewardPage><RewardsPublic mode="affiliate"/></RewardPage>}/>
    <Route path="/leaderboard" element={<RewardPage><RewardsPublic mode="leaderboard"/></RewardPage>}/>
    <Route path="/docs/invite-user" element={<RewardPage><RewardsDocs/></RewardPage>}/>
    <Route path="/docs/-invite-user" element={<Navigate to="/docs/invite-user" replace/>}/>
    <Route path="/docs/rewards-api" element={<RewardPage><RewardsDocs developer/></RewardPage>}/>
    <Route path="/docs/developer-api" element={<Navigate to="/docs#developer-api" replace/>}/>
    <Route path="/terms" element={<Terms/>}/>
    <Route path="/privacy" element={<Privacy/>}/>
    <Route path="/cookie-policy" element={<RewardPage><CookiePolicy/></RewardPage>}/>
    <Route path="/dashboard" element={<Dashboard/>}/>
    <Route path="/dashboard/rewards" element={<RewardPage><ReferralOverview/></RewardPage>}/>
    <Route path="/dashboard/wallet" element={<Navigate to="/dashboard/rewards?tab=wallet" replace/>}/>
    <Route path="/instances" element={<Navigate to="/dashboard" replace/>}/>
    <Route path="*" element={<main className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-semibold">Page not found</h1><Link to="/" className="mt-4 inline-block text-primary">Back to home</Link></main>}/>
  </Routes>;
  const accountMode = location.pathname === '/signup' ? 'signup' : location.pathname === '/login' ? 'login' : '';
  if (accountMode && document.documentElement.dataset.platformService === 'cloud') {
    return <div className="platform-auth-stage">
      <PageSEO/>
      <div className="platform-auth-card" data-auth-mode={accountMode}>
        <div className="platform-auth-form">{content}</div>
        <aside className="platform-auth-panel" aria-label="BabiesIQ Cloud">
          <div className="platform-auth-brand">
            <BrandLogo size={44}/>
            <span>BabiesIQ Cloud</span>
            <strong>{accountMode === 'signup' ? 'Make room for your next project.' : 'Back to your cloud.'}</strong>
          </div>
        </aside>
      </div>
      <LanguageSelector/>
      <Toaster position="top-right" richColors/>
    </div>;
  }
  return <div className="iq-shell min-h-screen bg-background text-foreground"><PageSEO/><Header/>{referralNotice&&<div role="status" className="mx-auto max-w-4xl rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">{t("Your account was created without a referral because its eligibility could not be confirmed.")} <button type="button" className="underline" onClick={()=>setReferralNotice(false)}>{t("Close")}</button></div>}<SiteMotion><RewardPage>{isProtectedPath(location.pathname)?<SessionGate>{content}</SessionGate>:content}</RewardPage></SiteMotion><LanguageSelector/><footer className="flex flex-wrap items-center justify-center gap-2 border-t px-5 py-8 pb-20 text-center text-xs text-muted-foreground"><Link to="/hosting/linux-vps-hosting" className="underline underline-offset-2">Hosting guides</Link><span aria-hidden="true">·</span><BrandLogo size={26} className="h-7 w-7" />© {new Date().getFullYear()} BabiesIQ Cloud <button type="button" className="underline underline-offset-2" onClick={openCookiePreferences}>Cookie preferences</button></footer><Toaster position="top-right" richColors/></div>;
}
function StandaloneSupport() {
  const { pathname } = useLocation();
  return <SupportLauncher pathname={pathname} />;
}

export default function App() {
  const isAdmin = /^\/admin(?:\/|$)/.test(window.location.pathname);
  return <ThemeProvider><LocaleProvider><BrowserRouter basename={isAdmin ? "/" : import.meta.env.BASE_URL}><Shell/>{!isAdmin && <>{window.parent === window && <StandaloneSupport/>}<CookieConsent/></>}</BrowserRouter></LocaleProvider></ThemeProvider>;
}
