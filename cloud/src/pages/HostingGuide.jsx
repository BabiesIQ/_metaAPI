import {Link,useParams} from 'react-router-dom';
import {guides} from '@/seo/catalog';
import {useLocale} from '@/i18n/LocaleProvider';
export default function HostingGuide(){
 const {slug}=useParams();const {t}=useLocale();const guide=guides.find(g=>g.slug===slug);
 if(!guide)return <main className="mx-auto max-w-3xl px-5 py-16"><h1 className="text-3xl font-semibold">{t('Page not found')}</h1><Link to="/" className="mt-4 inline-block text-primary">{t('Back to home')}</Link></main>;
 return <main className="mx-auto max-w-5xl space-y-8 px-5 py-12 sm:py-16">
  <header className="grid items-center gap-6 rounded-3xl border bg-card p-6 sm:p-10 md:grid-cols-[1fr_200px]">
   <div><p className="text-xs font-semibold text-primary">BabiesIQ Cloud</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t(guide.title)}</h1><p className="mt-4 max-w-2xl text-sm leading-7 text-muted-foreground">{t(guide.description)}</p><div className="mt-6 flex flex-wrap gap-3"><Link to="/dashboard/instances/new" className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">{t('Create a server')}</Link><Link to="/pricing" className="rounded-xl border px-5 py-3 text-sm font-medium">{t('View pricing')}</Link></div></div>
   <img src={import.meta.env.BASE_URL + "assets/hosting-guide.svg"} width="200" height="160" className="mx-auto h-auto max-w-full" alt="" decoding="async"/>
  </header>
  <div className="space-y-4">{guide.sections.map(([title,body])=><section className="rounded-2xl border p-5 sm:p-7" key={title}><h2 className="text-lg font-semibold">{t(title)}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{t(body)}</p></section>)}</div>
  <section className="rounded-2xl border p-5"><h2 className="font-semibold">{t('Related hosting guides')}</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{guides.filter(g=>g!==guide).map(g=><Link className="rounded-xl border p-3 text-sm text-primary hover:bg-muted" key={g.slug} to={'/hosting/'+g.slug}>{t(g.title)} ↗</Link>)}</div><Link to="/docs" className="mt-4 inline-block text-sm text-primary">{t('Developer documentation')} ↗</Link></section>
 </main>
}
