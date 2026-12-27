import { sshConnection } from '@/services/sshConnection';
import { useState } from 'react';
import { Copy, Eye, EyeOff, ShieldCheck, Terminal, KeyRound } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '@/services/apiClient';

export const maskedHost = (host) => host ? host.slice(0,3) + 'xxxxxx' : 'Not assigned';
export default function ServerCredentials({item}){
 const connection=sshConnection(item);
 const {host, port, username, gateway}=connection;
 const key=JSON.stringify([item._id,host,port,username,gateway?.vpsId,gateway?.hostKeyFingerprint,item.rootResetStatus]);
 return <ConnectionDetails key={key} item={item} connection={connection}/>;
}

function ConnectionDetails({item,connection}){
 const [copied,setCopied]=useState('');
 const [revealBusy,setRevealBusy]=useState(false);
 const [password,setPassword]=useState(null);
 const [error,setError]=useState('');
 const [show,setShow]=useState(false);
 const {gateway,host,port,username,command,managed,usesSharedRoot,canReveal}=connection;
 const passwordExample=usesSharedRoot?`${gateway.vpsId}:YOUR_VPS_PASSWORD`:'';
 async function copy(value,label){
  if(!value)return;
  try{await navigator.clipboard.writeText(String(value));setCopied(label)}catch{setCopied('Copy blocked by browser')}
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
  <div className="grid gap-3 sm:grid-cols-2">
   <div><p className="text-xs text-muted-foreground">SSH Host</p><div className="mt-1 flex items-center gap-2"><code className="break-all font-mono">{managed?host:maskedHost(host)}</code><button type="button" disabled={!host} className="rounded border p-2 disabled:opacity-40" aria-label="Copy actual SSH hostname" onClick={()=>copy(host,'host')}><Copy size={14}/></button></div></div>
   <div><p className="text-xs text-muted-foreground">Port</p><div className="mt-1 flex items-center gap-2"><strong className="font-mono">{port||'Pending'}</strong><button type="button" disabled={!port} className="rounded border p-2 disabled:opacity-40" aria-label="Copy SSH port" onClick={()=>copy(port,'port')}><Copy size={14}/></button></div></div>
   <div><p className="text-xs text-muted-foreground">Username</p><div className="mt-1 flex items-center gap-2"><strong className="font-mono">{username}</strong><button type="button" className="rounded border p-2" aria-label="Copy SSH username" onClick={()=>copy(username,'username')}><Copy size={14}/></button></div></div>
   <div><p className="text-xs text-muted-foreground">Root password</p>
    {password===null&&port>0&&!canReveal?<p className="mt-1 text-xs text-muted-foreground">{item.rootResetStatus==='completed'?'Use the password you set during reset.':'The one-time password is no longer available. Use your current root password.'}</p>:password===null?<button type="button" onClick={reveal} disabled={revealBusy||!canReveal} className="mt-1 inline-flex items-center gap-2 rounded border px-3 py-2 text-xs font-semibold disabled:opacity-40"><Eye size={14}/>{revealBusy?'Opening securely…':'Show once'}</button>:
     <div className="mt-1 flex items-center gap-2"><code className="min-w-0 break-all">{show?password:'••••••••••'}</code><button type="button" aria-label="Show or hide password" onClick={()=>setShow(x=>!x)} className="rounded border p-2">{show?<EyeOff size={14}/>:<Eye size={14}/>}</button><button type="button" aria-label="Copy root password" onClick={()=>copy(password,'password')} className="rounded border p-2"><Copy size={14}/></button></div>}
   </div>
  </div>
  {command&&<code className="mt-3 block break-all">{command}</code>}
  {command&&<button type="button" onClick={()=>copy(command,'ssh command')} className="mt-3 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium"><Copy size={14}/> Copy SSH command</button>}
  {usesSharedRoot&&<div className="mt-4 rounded-xl border border-primary/20 bg-background p-3">
   <p className="text-xs font-semibold">BabiesIQ SSH Gateway</p>
   <p className="mt-2 text-xs text-muted-foreground">Use the port shown above and sign in as <strong>root</strong>. Your VPS ID selects your server.</p>
   <div className="mt-3 flex flex-wrap items-center gap-2"><span className="text-xs text-muted-foreground">Your VPS ID</span><code className="font-semibold">{gateway.vpsId}</code><button type="button" className="rounded border p-2" aria-label="Copy VPS ID" onClick={()=>copy(gateway.vpsId,'VPS ID')}><Copy size={14}/></button></div>
   <p className="mt-3 text-xs text-muted-foreground">At the SSH password prompt or in your app’s password field, enter</p>
   <div className="mt-2 flex flex-wrap items-center gap-2"><code className="min-w-0 flex-1 break-all text-xs">{passwordExample}</code><button type="button" className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold" aria-label="Copy Password Example" onClick={()=>copy(passwordExample,'password example')}><Copy size={14}/> Copy Password Example</button></div>
   {password!==null&&<button type="button" className="mt-3 inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold" onClick={()=>copy(gateway.vpsId+':'+password,'Termius password')}><Copy size={14}/> Copy SSH password</button>}
   <p className="mt-2 text-xs text-muted-foreground">Replace YOUR_VPS_PASSWORD with your actual VPS root password before connecting. Use no spaces around the colon. Your VPS ID is not a password.</p>
  </div>}
  {gateway?.hostKeyFingerprint&&<div className="mt-3 rounded-lg border p-3"><p className="text-xs font-semibold">Gateway SSH fingerprint</p><div className="mt-2 flex items-center gap-2"><code className="min-w-0 flex-1 break-all text-xs">{gateway.hostKeyFingerprint}</code><button type="button" className="rounded border p-2" aria-label="Copy gateway SSH fingerprint" onClick={()=>copy(gateway.hostKeyFingerprint,'SSH fingerprint')}><Copy size={14}/></button></div><p className="mt-1 text-xs text-muted-foreground">Verify this fingerprint when your SSH app asks you to trust the gateway.</p></div>}
  {gateway?<p className="mt-3 text-xs text-emerald-600">BabiesIQ SSH Gateway is ready. {usesSharedRoot ? "Combine your VPS ID and current root password as shown above." : "Use your existing root password."}</p>:managed&&item.sshGatewayStatus!=='unavailable'?<p className="mt-3 text-xs text-amber-600">Verifying SSH access. Connection details will appear here after verification.</p>:item?.sshGatewayStatus==='unavailable'?<p className="mt-3 text-xs text-amber-600">SSH access is unavailable. Check your VPS status and subscription.</p>:<p className="mt-3 text-xs text-muted-foreground">Use your assigned direct SSH endpoint.</p>}
  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3">
   <span className="text-xs text-muted-foreground">Forgot root password or changed it using passwd?</span>
   <Link to={'/dashboard/instances/'+encodeURIComponent(item._id)+'/reset-password'} className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold"><KeyRound size={14}/> Reset password</Link>
  </div>
  {copied&&<p role="status" className="mt-2 text-xs text-emerald-600">{copied==='Copy blocked by browser'?copied:'Copied '+copied}</p>}
  {error&&<p role="alert" className="mt-2 text-xs text-amber-600">{error}</p>}
  <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted-foreground"><ShieldCheck size={14} className="mt-0.5 shrink-0"/> Gateway access uses an SSH relay and its own host key. Always verify the SSH host fingerprint on first login. Keep your root password private; gateway traffic is re-encrypted to the customer VPS.</p>
 </section>;
}