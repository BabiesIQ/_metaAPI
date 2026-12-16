import {useEffect,useState} from 'react';
import {apiRequest} from '@/services/apiClient';
let snapshot=null;
let fetchedAt=0;
let pending=null;
function loadCampaign(){
 if(snapshot&&Date.now()-fetchedAt<30000)return Promise.resolve(snapshot);
 if(!pending)pending=apiRequest('/api/v1/referrals/campaign').then(value=>{snapshot=value;fetchedAt=Date.now();return value}).finally(()=>{pending=null});
 return pending;
}
export function useRewardCampaign(){
 const [campaign,setCampaign]=useState(snapshot);
 useEffect(()=>{
  let active=true;
  const refresh=()=>{if(document.visibilityState==='hidden')return;loadCampaign().then(value=>{if(active)setCampaign(value)}).catch(()=>{})};
  refresh();
  const timer=setInterval(refresh,60000);
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('focus',refresh);
  return()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('focus',refresh)};
 },[]);
 return campaign;
}
