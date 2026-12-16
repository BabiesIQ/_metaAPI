const routes=new Set(['/dashboard','/dashboard/rewards','/dashboard/wallet','/dashboard/instances/new','/dashboard/checkout','/dashboard/networking/ports','/configure','/domains','/security','/notifications','/settings']);
const aliases=new Map(['/instances/new','/create-instance','/create-server','/dashboard/create-instance','/dashboard/create-server','/dashboard/new'].map(x=>[x,'/dashboard/instances/new']));
aliases.set('/instances','/dashboard');
const id=/^[a-f0-9]{32}$/;
const dynamic=/^\/(?:domains\/[a-f0-9]{32}|dashboard\/instances\/[a-f0-9]{32}\/reset-password)$/;
const STORE='iqcloud:auth-return:v2';
function normalizedRoute(path){return path==='/'?path:path.replace(/\/+$/,'').toLowerCase()}
export function isProtectedPath(path){const canonical=normalizedRoute(path);return routes.has(canonical)||aliases.has(canonical)||dynamic.test(canonical)||/^\/(?:domains\/[^/]+|dashboard\/instances\/[^/]+\/reset-password)$/.test(canonical)}
export function safeAuthDestination(raw,{local=false}={}){
 if(typeof raw!=='string'||raw.length>1500||!raw.startsWith('/')||raw.startsWith('//')||/[\\\r\n\t#]/.test(raw))return '';
 const split=raw.indexOf('?'),path=split<0?raw:raw.slice(0,split);
 const normalized=normalizedRoute(path);
 const canonical=aliases.get(normalized)||normalized;
 if(!routes.has(canonical)&&!dynamic.test(canonical))return '';
 const q=new URLSearchParams(split<0?'':raw.slice(split+1)),out=new URLSearchParams();
 for(const [key,v] of q){
  if(q.getAll(key).length!==1)continue;
  let valid=false;
  if(canonical==='/dashboard/rewards')valid=key==='tab'&&['wallet','partners','leaderboard'].includes(v);
  if(canonical==='/configure'||canonical==='/dashboard/instances/new')valid=['ram','cpu','billingMonths'].includes(key)&&/^\d{1,2}$/.test(v);
  if(canonical==='/dashboard/networking/ports')valid=(key==='instanceId'&&id.test(v))||(key==='tab'&&['inbound','outbound'].includes(v));
  if(canonical==='/dashboard/checkout')valid=(['draftId','renewInstanceId'].includes(key)&&id.test(v))||(local&&((key==='token'&&/^[A-Za-z0-9_-]{1,128}$/.test(v))||(['paypalReturn','paypalCancelled'].includes(key)&&/^(?:1|true)$/.test(v))));
  if(valid)out.set(key,v);
 }
 out.sort();
 return canonical+(out.size?'?'+out.toString():'');
}
export function appPathname(pathname=window.location.pathname){
 const prefix=(import.meta.env?.BASE_URL||'/').replace(/\/$/,'');
 return prefix&&(pathname===prefix||pathname.startsWith(prefix+'/'))?pathname.slice(prefix.length)||'/':pathname;
}
export function currentDestination(){return appPathname()+window.location.search}
export function pendingAuthDestination(){
 try{const saved=JSON.parse(sessionStorage.getItem(STORE)||'null');if(saved&&Date.now()-saved.at<30*60*1000&&Date.now()>=saved.at)return safeAuthDestination(saved.destination)}catch{}
 return '';
}
export function loginDestination(raw=currentDestination()){
 const local=safeAuthDestination(raw,{local:true})||'/dashboard',safe=safeAuthDestination(local);
 try{sessionStorage.setItem(STORE,JSON.stringify({destination:local,at:Date.now()}))}catch{}
 return '/login?next='+encodeURIComponent(safe);
}
export function restoreAuthDestination(raw){
 const safe=safeAuthDestination(raw)||'/dashboard';
 try{
  const saved=JSON.parse(sessionStorage.getItem(STORE)||'null');
  if(saved&&Date.now()-saved.at<30*60*1000&&Date.now()>=saved.at&&safeAuthDestination(saved.destination)===safe)return safeAuthDestination(saved.destination,{local:true})||safe;
 }catch{}
 return safe;
}
export function clearAuthDestination(){try{sessionStorage.removeItem(STORE);sessionStorage.removeItem('iqcloud:rewards-return')}catch{}}
