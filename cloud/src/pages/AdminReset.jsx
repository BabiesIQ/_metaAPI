import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, KeyRound, LoaderCircle } from 'lucide-react';
import { APP_RUNTIME_DEFAULTS } from '@/config/runtime.config';

const accounts = {
  cloud: { name: 'Cloud', login: '/admin', api: APP_RUNTIME_DEFAULTS.apiBaseUrl + '/api/v1/admin/reset-password' },
  music: { name: 'Music API', login: '/admin?panel=music', api: 'https://api.babiesiq.tech/api/admin/reset-password' },
};

export default function AdminReset() {
  const [link, setLink] = useState(() => /^#(cloud|music)\.([a-f0-9]{64})$/.exec(window.location.hash));
  const panel = link ? accounts[link[1]] : null;
  const [done, setDone] = useState(null);
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Reset admin password · BabiesIQ';
    window.history.replaceState(window.history.state, '', '/admin/reset');
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (busy || !panel || !link) return;
    // Autofill may update input values without dispatching a change event.
    // Take a single snapshot before disabling the fields and send exactly what was confirmed.
    const fields = new FormData(event.currentTarget);
    const password = fields.get('password');
    const confirmation = fields.get('confirmation');
    if (typeof password !== 'string' || password !== confirmation) return setError('The two passwords don’t match.');
    if (Array.from(password).length < 16 || new TextEncoder().encode(password).length > 256 || !password.trim()) {
      return setError('Use at least 16 characters and no more than 256 bytes.');
    }
    setBusy(true);
    setError('');
    try {
      const response = await fetch(panel.api, {
        method: 'POST', credentials: 'include', cache: 'no-store', redirect: 'error',
        referrerPolicy: 'no-referrer', signal: AbortSignal.timeout(15000),
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: link[2], password }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !(result?.ok === true || result?.success === true)) {
        setError(result?.error || 'Could not change your password. Use the latest reset link.');
        return;
      }
      setDone(panel);
      setLink(null);
    } catch {
      setError('Could not confirm the change. Try signing in before requesting a new link.');
    } finally {
      setBusy(false);
    }
  }

  const inputStyle = 'mt-2 block min-h-12 w-full rounded-xl border border-white/15 bg-[#0c1322] px-4 text-base outline-none focus:border-emerald-300 focus:ring-2 focus:ring-emerald-300/20';
  const buttonStyle = 'flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-300 px-3 font-semibold text-slate-950 hover:bg-emerald-200 disabled:opacity-60';
  return <main className="grid min-h-dvh place-items-center bg-[#080e1a] px-4 py-8 text-white" style={{backgroundImage:'radial-gradient(ellipse at 50% 0%, #123438, transparent 60%)'}}>
    <section className="w-full max-w-md space-y-5 rounded-[26px] border border-white/10 bg-[#111b2c] px-6 py-7 shadow-2xl sm:p-9">
      <div className="flex items-center gap-3 font-semibold text-emerald-200">
        {done ? <CheckCircle2/> : <KeyRound/>} BabiesIQ {(done || panel)?.name} Admin
      </div>
      {done ? <>
        <h1 className="text-2xl font-bold">Password changed</h1>
        <p role="status" className="text-sm leading-6 text-slate-300">Use the email address that received this link. Check for an old address if your browser fills it in. Enter your new {done.name} password to request a one-time login key.</p>
        <a className={buttonStyle} href={done.login}>Sign in to {done.name}</a>
      </> : !panel ? <>
        <h1 className="text-2xl font-bold">Reset link required</h1>
        <p className="text-sm leading-6 text-slate-300">Open the full link in your most recent admin reset email. The link expires after 15 minutes.</p>
        <a href="/admin" className={buttonStyle}>Return to admin sign in</a>
      </> : <>
        <h1 className="text-2xl font-bold">Choose a new password</h1>
        <p className="text-sm leading-6 text-slate-300">Only your {panel.name} admin password will change. Use at least 16 characters. This link works once for 15 minutes.</p>
        <form method="post" onSubmit={submit} className="space-y-5">
          <div>
            <label htmlFor="new-admin-password" className="text-sm font-medium">New password</label>
            <div className="relative">
              <input id="new-admin-password" name="password" autoCapitalize="none" autoCorrect="off" spellCheck={false} type={visible ? 'text' : 'password'} required autoComplete="new-password" disabled={busy} className={inputStyle + ' pr-12'} />
              <button type="button" aria-label={visible ? 'Hide passwords' : 'Show passwords'} onClick={()=>setVisible(v=>!v)} className="absolute inset-y-0 right-0 grid w-12 place-items-center text-slate-400 hover:text-white">{visible ? <EyeOff size={18}/> : <Eye size={18}/>}</button>
            </div>
          </div>
          <label className="block text-sm font-medium">Confirm password
            <input id="confirm-admin-password" name="confirmation" autoCapitalize="none" autoCorrect="off" spellCheck={false} type={visible ? 'text' : 'password'} required autoComplete="new-password" disabled={busy} className={inputStyle}/>
          </label>
          {error && <p role="alert" className="text-sm text-rose-300">{error}</p>}
          <button type="submit" disabled={busy} className={buttonStyle}>{busy && <LoaderCircle size={18} className="animate-spin"/>}Save new password</button>
        </form>
      </>}
    </section>
  </main>;
}
