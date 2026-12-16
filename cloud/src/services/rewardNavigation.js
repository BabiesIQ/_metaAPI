// Only these internal reward destinations can be restored after authentication.
const tabs=new Set(['wallet','leaderboard','partners']);
export function rewardDestination(value){
 if(value==='/dashboard/rewards')return value;
 if(typeof value!=='string'||!value.startsWith('/dashboard/rewards?tab='))return '';
 const tab=value.slice('/dashboard/rewards?tab='.length);
 return tabs.has(tab)?'/dashboard/rewards?tab='+tab:'';
}
export function rewardTab(search=''){
 const tab=new URLSearchParams(search).get('tab');
 return tabs.has(tab)?tab:'wallet';
}
export function rewardLogin(destination){
 return '/login?next='+encodeURIComponent(rewardDestination(destination)||'/dashboard/rewards');
}
