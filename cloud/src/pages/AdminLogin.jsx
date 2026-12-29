import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, AudioLines, Cloud, Eye, EyeOff, KeyRound, LoaderCircle, ShieldCheck } from 'lucide-react';
import { APP_RUNTIME_DEFAULTS } from '@/config/runtime.config';

const panels = {
  cloud: { name: 'Cloud', icon: Cloud, api: APP_RUNTIME_DEFAULTS.apiBaseUrl + '/api/v1/admin', destination: '/admin/cloud' },
  music: { name: 'Music API', icon: AudioLines, api: 'https://api.babiesiq.tech/api/admin', destination: '/admin/dashboard' },
};
const inputStyle = 'block min-h-12 w-full rounded-xl border border-white/15 bg-[#0c1322] px-4 text-base text-white outline-none placeholder:text-slate-500 focus:border-emerald-300 focus:ring-2 focus:ring-emerald-300/20';

class CredentialsRejected extends Error {}

async function authenticate(panel, step, body) {
  const response = await fetch(panel.api + '/' + step, {
    method: 'POST', credentials: 'include', cache: 'no-store', redirect: 'error',
    headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => null);
  if (step === 'login' && response.status === 401) throw new CredentialsRejected('Invalid admin credentials');
  if (!response.ok) throw new Error(data?.error || 'Sign-in failed. Please try again.');
  if (step === 'login' && response.status === 202 && data?.keyRequired === true) return;
  if (step === 'verify' && response.status === 200 && (data?.ok === true || data?.success === true)) return;
  throw new Error('Could not confirm this sign-in. Please try again.');
}

export default function AdminLogin() {
  const [params, setParams] = useSearchParams();
  const id = params.get('panel') === 'music' ? 'music' : 'cloud';
  return <LoginForm key={id} selected={id} select={next => setParams(next === 'music' ? { panel: next } : {}, { replace: true })} />;
}

function LoginForm({ selected, select }) {
  const panel = panels[selected];
  const emailField = useRef(null);
  const [rejectedAddress, setRejectedAddress] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [code, setCode] = useState('');
  const [delivery, setDelivery] = useState('');
  const [deadline, setDeadline] = useState(0);
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const verifying = deadline > 0;
  const remaining = Math.max(0, Math.ceil((deadline - now) / 1000));
  useEffect(() => {
    document.title = 'Admin sign in · BabiesIQ';
    if (!deadline) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [deadline]);

  useEffect(() => {
    if (!deadline) return;
    const controller = new AbortController();
    // A successful send request only means the provider accepted the message.
    // Check this browser's receipt once without delaying key entry.
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(panel.api + '/delivery', {
          credentials: 'include', cache: 'no-store', redirect: 'error', signal: controller.signal,
        });
        const result = response.ok ? await response.json() : {};
        if (!controller.signal.aborted) setDelivery(result.delivery || 'unknown');
      } catch {
        if (!controller.signal.aborted) setDelivery('unknown');
      }
    }, 10000);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [deadline, panel]);

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    // Password managers can update the displayed inputs without triggering React's onChange.
    const fields = new FormData(event.currentTarget);
    const address = verifying ? email : fields.get('email').trim().toLowerCase();
    const enteredPassword = fields.get('password');
    if (!verifying) {
      setEmail(address);
      setPassword(enteredPassword);
    }
    setRejectedAddress('');
    setBusy(true);
    setError('');
    try {
      if (verifying) {
        await authenticate(panel, 'verify', { email: address, code });
        window.location.replace(panel.destination);
        return;
      }
      await authenticate(panel, 'login', { email: address, password: enteredPassword });
      const start = Date.now();
      setPassword('');
      setShow(false);
      setDelivery('');
      setNow(start);
      setDeadline(start + 300000);
    } catch (err) {
      setCode('');
      if (err instanceof CredentialsRejected) setRejectedAddress(address);
      setError(err instanceof TypeError || err.name === 'TimeoutError' ? 'Unable to reach the service. Please try again.' : err.message);
    } finally {
      setBusy(false);
    }
  }

  return <main className="grid min-h-dvh place-items-center bg-[#080e1a] px-4 py-8 text-white" style={{backgroundImage:'radial-gradient(ellipse at 50% 0%, #123438, transparent 60%)'}}>
    <section aria-labelledby="login-title" className="w-full max-w-md rounded-[26px] border border-white/10 bg-[#111b2c] px-6 py-7 shadow-2xl sm:p-9">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-2xl border border-emerald-200/20 bg-emerald-300/10 text-emerald-300"><ShieldCheck size={24}/></span>
        <div><div className="text-xl font-bold tracking-tight">BabiesIQ</div><p className="text-xs text-slate-400">Administration</p></div>
        <span className="ml-auto text-xs font-medium text-slate-400">Step {verifying ? '2' : '1'} of 2</span>
      </div>
      <h1 id="login-title" className="mt-7 text-2xl font-bold tracking-tight">{verifying ? 'Check your email' : 'Admin sign in'}</h1>
      {verifying ? <p className="mt-2 text-sm leading-6 text-slate-300">Check <strong className="break-all text-white">{email}</strong> for your {panel.name} login key.</p> :
        <div role="group" aria-label="Admin panel" className="mt-5 flex rounded-xl border border-white/10 bg-[#090f1c] p-1">
          {Object.entries(panels).map(([id, { name, icon: Icon }]) =>
            <button key={id} type="button" aria-pressed={id === selected} disabled={busy} onClick={() => select(id)}
              className={'flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg text-sm font-semibold transition ' + (id === selected ? 'bg-emerald-300/15 text-emerald-200 ring-1 ring-emerald-300/20' : 'text-slate-400 hover:text-white')}>
              <Icon size={17}/>{name}
            </button>)}
        </div>}
      <form onSubmit={submit} className="mt-6 space-y-5">
        {verifying ? <div>
          {delivery === 'failed' && <p role="alert" className="mb-4 rounded-xl border border-rose-400/25 bg-rose-400/10 p-3 text-sm leading-5 text-rose-200">The email could not be delivered. Confirm the admin address is correct and the mailbox is active before requesting another key.</p>}
          {delivery === 'delivered' && <p role="status" className="mb-4 text-sm text-emerald-200">Your mail server accepted the email. Check spam if it’s missing.</p>}
          {delivery === 'unknown' && <p role="status" className="mb-4 text-sm text-slate-300">Delivery isn’t confirmed yet. Check spam or request another key after one minute.</p>}
          <label htmlFor="admin-key" className="mb-2 block text-sm font-medium">One-time admin login key</label>
          <input id="admin-key" required autoFocus autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{8}" value={code} onChange={e => setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,8))} className={inputStyle+' text-center font-mono tracking-[0.36em]'} placeholder="00000000" />
          <p className="mt-2 text-xs text-slate-400">{remaining ? 'Key expires in ' + Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2,'0') : 'Key expired. Request a new key below.'}</p>
        </div> : <>
          <div>
            <label htmlFor="admin-email" className="mb-2 block text-sm font-medium">Admin email</label>
            <input ref={emailField} id="admin-email" name="email" type="email" inputMode="email" autoCorrect="off" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={254} value={email} disabled={busy} onChange={e => {
              setEmail(e.target.value);
              if (rejectedAddress) { setRejectedAddress(''); setError(''); }
            }} className={inputStyle} placeholder="Enter your email" />
          </div>
          <div>
            <label htmlFor="admin-password" className="mb-2 block text-sm font-medium">Password</label>
            <div className="relative">
              <input id="admin-password" name="password" autoCapitalize="none" autoCorrect="off" spellCheck={false} type={show ? 'text' : 'password'} required autoComplete="current-password" disabled={busy} value={password} onChange={e => setPassword(e.target.value)} className={inputStyle+' pr-12'} placeholder="Enter your password"/>
              <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(v => !v)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-white">{show ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            </div>
          </div>
        </>}
        {error && <div role="alert" className="rounded-xl border border-rose-400/25 bg-rose-400/10 p-3 text-sm leading-5 text-rose-200">
          <p>{error}</p>
          {rejectedAddress && <>
            <p className="mt-1">You entered <bdi className="break-all font-semibold">{rejectedAddress}</bdi>. Check every digit against your {panel.name} email. Capitalization in the email address doesn’t matter.</p>
            <button type="button" className="mt-2 font-semibold text-white underline underline-offset-4" onClick={() => {
              setEmail('');
              setRejectedAddress('');
              setError('');
              emailField.current?.focus();
            }}>Retype email</button>
          </>}
        </div>}
        <button type="submit" disabled={busy || (verifying && (!remaining || code.length !== 8))} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 font-semibold text-slate-950 transition hover:bg-emerald-200 disabled:opacity-60">
          {busy ? <LoaderCircle size={18} className="animate-spin"/> : verifying ? <KeyRound size={18}/> : null}
          {verifying ? 'Verify and sign in' : 'Send login key'}{!busy && <ArrowRight size={17}/>}
        </button>
      </form>
      {!verifying && <details className="mt-4 text-sm text-slate-300"><summary className="cursor-pointer text-emerald-200">Forgot your admin password?</summary><p className="mt-2 leading-6">In the owner’s private Telegram chat with the bot, send <code>/resetadminpass</code> followed by your registered email. Choose {panel.name} and open the latest email link within 15 minutes.</p></details>}
      {verifying ? <button type="button" disabled={busy} className="mt-5 flex items-center gap-2 text-sm text-emerald-200" onClick={() => {setDeadline(0); setCode(''); setError('');}}><ArrowLeft size={15}/>Re-enter password for a new key</button> :
        <p className="mt-5 text-center text-xs leading-5 text-slate-400">Use your {panel.name} admin credentials. We’ll send an 8-digit key to your email before you can sign in.</p>}
    </section>
  </main>;
}
