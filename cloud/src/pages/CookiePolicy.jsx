import {Link} from 'react-router-dom';
import {useLocale} from '@/i18n/LocaleProvider';
import {openCookiePreferences} from '@/services/cookieConsent';
const sections=[
 ['Essential storage','Secure account and admin session cookies, temporary Google OAuth state, language and theme preferences, and consent settings are used to operate the service. Referral links may be remembered temporarily in the current browser tab during signup.'],
 ['Referral security','A random first-party security cookie is used to prevent repeated referral benefits in the same browser. It lasts up to 365 days. The server stores a hashed identifier, not a hardware fingerprint.'],
 ['Optional tracking','No optional analytics or marketing scripts are currently installed. Your consent choices are saved on this browser. Optional tracking must remain off unless you permit the relevant category.'],
 ['Payment providers','Razorpay, PayPal and Google may use their own cookies when you use their services. Their privacy policies apply to their own sites.'],
 ['Manage your choices','You can change your preferences at any time using Cookie preferences. Clearing browser storage may sign you out or remove your saved choices.'],
];
export default function CookiePolicy(){const {t}=useLocale();return <main className="mx-auto max-w-3xl space-y-6 px-5 py-12"><Link className="text-sm text-primary" to="/privacy">{t('Privacy policy')}</Link><h1 className="text-3xl font-semibold">{t('Cookie policy')}</h1>{sections.map(([h,p])=><section className="rounded-xl border p-5" key={h}><h2 className="font-semibold">{t(h)}</h2><p className="mt-2 text-sm leading-7 text-muted-foreground">{t(p)}</p></section>)}<button type="button" className="rounded-xl bg-primary px-4 py-3 text-sm font-medium text-primary-foreground" onClick={openCookiePreferences}>{t('Cookie preferences')}</button></main>}
