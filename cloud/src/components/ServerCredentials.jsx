import { sshConnection } from '@/services/sshConnection';
import { useState } from 'react';
import { Copy, Eye, EyeOff, ShieldCheck, Terminal, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '@/services/apiClient';

export const maskedHost = (host) => host ? host.slice(0,3) + 'xxxxxx' : 'Not assigned';
export default function ServerCredentials({item}){
 const connection=sshConnection(item);
 const {host, port, username, gateway}=connection;
 const key=JSON.stringify([item._id,host,port,username,gateway?.vpsId,gateway?.hostKeyFingerprint,item.rootResetStatus,item.rootResetAt]);
 return <ConnectionDetails key={key} item={item}/>;
}

function ConnectionDetails({item}){
 const [copied,setCopied]=useState('');
 const [revealBusy,setRevealBusy]=useState(false);
 const [password,setPassword]=useState(null);
 const [error,setError]=useState('');
 const [show,setShow]=useState(false);
 const [passwordOnly,setPasswordOnly]=useState(item.rootResetStatus==='completed');
 const {gateway,host,port,username,command,managed,usesSharedRoot,canReveal,passwordPrefix}=sshConnection(item,passwordOnly);
 const resetAt=item.rootResetStatus==='completed'&&item.rootResetAt?new Date(item.rootResetAt):null;
 async function copy(value,label){
  if(!value)return;
  try{await navigator.clipboard.writeText(String(value));setCopied('Copied '+label)}catch{setCopied('Clipboard unavailable. Select the text to copy it.')}
 }
 async function reveal(){
  if(!canReveal||revealBusy||password!==null)return;
  setRevealBusy(true);setError('');
  try{
   const data=await apiRequest('/api/v1/instances/'+encodeURIComponent(item._id)+'/credentials/reveal',{method:'POST'});
   setPassword(data.password);
   setShow(true);
  }catch(e){setError(e.message||'Password unavailable')}
  finally{setRevealBusy(false)}
 }
 return <section className="mt-4 rounded-xl border bg-muted/30 p-4 text-sm">
  <div className="mb-3 flex items-center gap-2 font-semibold"><Terminal size={16}/> SSH connection</div>
  {usesSharedRoot&&<div className="mb-4">
   <p className="mb-2 text-xs text-muted-foreground">VPS ID <strong className="font-mono text-foreground">{gateway.vpsId}</strong> · Choose one sign-in method</p>
   <div role="group" aria-label="SSH sign-in method" className="inline-flex flex-wrap gap-1 rounded-lg border bg-background p-1">
    {[true,false].map(simple=><button type="button" key={String(simple)} aria-pressed={simple===passwordOnly} onClick={()=>{setPasswordOnly(simple);setCopied('')}} className={'rounded-md px-3 py-2 text-xs font-medium '+(simple===passwordOnly?'bg-primary text-primary-foreground':'text-muted-foreground hover:text-foreground')}>{simple?'Password only':'VPS ID + password'}</button>)}
   </div>
  </div>}
  <div className="grid gap-3 sm:grid-cols-2">
   <div><p className="text-xs text-muted-foreground">SSH Host</p><div className="mt-1 flex items-center gap-2"><code className="break-all font-mono">{managed?host:maskedHost(host)}</code><button type="button" disabled={!host} className="rounded border p-2 disabled:opacity-40" aria-label="Copy actual SSH hostname" onClick={()=>copy(host,'host')}><Copy size={14}/></button></div></div>
   <div><p className="text-xs text-muted-foreground">Port</p><div className="mt-1 flex items-center gap-2"><strong className="font-mono">{port||'Pending'}</strong><button type="button" disabled={!port} className="rounded border p-2 disabled:opacity-40" aria-label="Copy SSH port" onClick={()=>copy(port,'port')}><Copy size={14}/></button></div></div>
   <div><p className="text-xs text-muted-foreground">Username</p><div className="mt-1 flex items-center gap-2"><strong className="font-mono">{username}</strong><button type="button" className="rounded border p-2" aria-label="Copy SSH username" onClick={()=>copy(username,'username')}><Copy size={14}/></button></div></div>
   <div className="min-w-0">
    <p className="text-xs text-muted-foreground">SSH password</p>
    {usesSharedRoot&&<p className="mt-1 text-sm">{passwordPrefix?<>{'Type '}<code className="font-semibold">{passwordPrefix}</code> immediately followed by your current VPS root password.</>:<>Enter only your current VPS root password. The username already includes your VPS ID.</>}</p>}
    {password===null&&canReveal&&<button type="button" onClick={reveal} disabled={revealBusy} className="mt-2 inline-flex items-center gap-2 rounded border px-3 py-2 text-xs font-semibold disabled:opacity-40"><Eye size={14}/>{revealBusy?'Opening securely…':'Show once'}</button>}
    {password!==null&&<div className="mt-2 flex flex-wrap items-center gap-2">
     <code className="min-w-0 break-all">{show?passwordPrefix+password:'••••••••••'}</code>
     <button type="button" aria-label="Show or hide password" onClick={()=>setShow(x=>!x)} className="rounded border p-2"><EyeOff size={14}/></button>
     <button type="button" className="inline-flex items-center gap-2 rounded border px-3 py-2 text-xs font-semibold" onClick={()=>copy(passwordPrefix+password,'SSH password')}><Copy size={14}/> Copy SSH password</button>
    </div>}
    {password===null&&port>0&&!canReveal&&<p className="mt-2 text-xs text-muted-foreground">{item.rootResetStatus==='completed'?'Use your latest root password. Update any saved password in your SSH app.':'The one-time password is no longer available. Use your current root password.'}</p>}
    {resetAt&&Number.isFinite(resetAt.getTime())&&<p className="mt-1 text-xs text-muted-foreground">Last dashboard reset <time dateTime={resetAt.toISOString()}>{resetAt.toLocaleString()}</time></p>}
   </div>
  </div>
  {command&&<div className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border bg-background p-3">
    <code className="min-w-0 flex-1 break-all" dir="ltr">{command}</code>
    <button type="button" onClick={()=>copy(command,'SSH command')} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium"><Copy size={14}/> Copy SSH command</button>
  </div>}
  {usesSharedRoot&&<p className="mt-2 text-xs text-muted-foreground">If your app saved a different username, create a new connection with the username and port shown here. Change the saved password after every reset.</p>}
  {gateway?.hostKeyFingerprint&&<div className="mt-3 rounded-lg border p-3"><p className="text-xs font-semibold">Gateway SSH fingerprint</p><div className="mt-2 flex items-center gap-2"><code className="min-w-0 flex-1 break-all text-xs">{gateway.hostKeyFingerprint}</code><button type="button" className="rounded border p-2" aria-label="Copy gateway SSH fingerprint" onClick={()=>copy(gateway.hostKeyFingerprint,'SSH fingerprint')}><Copy size={14}/></button></div><p className="mt-1 text-xs text-muted-foreground">Verify this fingerprint when your SSH app asks you to trust the gateway.</p></div>}
  {gateway?<p className="mt-3 text-xs text-emerald-600">Gateway and VPS host keys verified.</p>:managed&&item.sshGatewayStatus!=='unavailable'?<p className="mt-3 text-xs text-amber-600">Verifying SSH access. Connection details will appear here after verification.</p>:item?.sshGatewayStatus==='unavailable'?<p className="mt-3 text-xs text-amber-600">SSH access is unavailable. Check your VPS status and subscription.</p>:<p className="mt-3 text-xs text-muted-foreground">Use your assigned direct SSH endpoint.</p>}
  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
   <span className="text-xs text-muted-foreground">Forgot root password or changed it using passwd?</span>
   <Link to={'/dashboard/instances/'+encodeURIComponent(item._id)+'/reset-password'} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"><KeyRound size={14}/> Reset password</Link>
  </div>
  {copied&&<p role="status" className="mt-2 text-xs text-emerald-600">{copied}</p>}
  {error&&<p role="alert" className="mt-2 text-xs text-amber-600">{error}</p>}
  <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck size={14} className="mt-0.5 shrink-0"/> Gateway access uses an SSH relay and its own host key. Always verify the SSH host fingerprint on first login. Keep your root password private.</p>
 </section>;
}