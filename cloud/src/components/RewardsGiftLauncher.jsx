import {Link} from 'react-router-dom';
import {useLocale} from '@/i18n/LocaleProvider';
import {useRewardCampaign} from '@/services/rewardCampaign';
import './rewards-gift.css';

// Fixed, small decorative particles: no canvas, timers or animation library.
const confetti=[
 [-46,-13,-80,'#fbbf24',0],[-35,14,120,'#34d399',.04],[-22,-20,150,'#f9a8d4',.07],
 [-10,19,-100,'#fbbf24',.1],[14,-19,95,'#a7f3d0',.05],[27,18,-145,'#60a5fa',.12],
 [40,-11,180,'#fbbf24',.02],[51,12,-80,'#f9a8d4',.08]
];
export default function RewardsGiftLauncher(){
 const {t}=useLocale();
 const campaign=useRewardCampaign();
 const status=campaign?.enabled?'Claim rewards':campaign?'Coming soon':'Explore rewards';
 return <Link to="/rewards" className="iq-rewards-gift" data-no-reveal>
  <span className="iq-rewards-shine" aria-hidden="true"/>
  <span className="iq-rewards-gift-inner">
   <span className="iq-rewards-celebration" aria-hidden="true">
    <span className="iq-rewards-halo"/>
    {confetti.map(([x,y,r,c,d],i)=><i key={i} className="iq-rewards-confetti" style={{'--burst-x':x+'px','--burst-y':y+'px','--burst-rotation':r+'deg','--burst-color':c,'--burst-delay':d+'s'}}/>)}
    <img className="iq-rewards-gift-icon" src={import.meta.env.BASE_URL + "assets/referral-gift.svg"} width="30" height="30" alt=""/>
   </span>
   <span className="iq-rewards-gift-label">{t('Free VPS rewards')}</span>
   <span className="iq-rewards-gift-status">{t(status)}</span>
   <span className="iq-rewards-gift-discount">{t('10% first-purchase referral discount')}</span>
   <svg className="iq-rewards-gift-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
  </span>
 </Link>;
}
