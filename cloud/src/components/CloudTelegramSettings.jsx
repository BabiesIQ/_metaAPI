import { useEffect, useState } from 'react';
import { useLocale } from '@/i18n/LocaleProvider';
import { apiRequest } from '@/services/apiClient';

const endpoint = '/api/v1/telegram';

export default function CloudTelegramSettings() {
  const { t } = useLocale();
  const [status, setStatus] = useState(null);
  const [link, setLink] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    apiRequest(endpoint, { signal: controller.signal })
      .then(setStatus)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  async function run(action) {
    setBusy(true);
    setError('');
    try {
      if (action === 'start') {
        const result = await apiRequest(endpoint + '/start', { method: 'POST', body: {} });
        const url = new URL(result.url);
        if (url.origin !== 'https://t.me') throw new Error('Telegram link is unavailable');
        setLink(url.href);
      } else if (action === 'confirm') {
        await apiRequest(endpoint + '/confirm', { method: 'POST', body: { telegramId: status.pendingTelegramId } });
        setLink('');
      } else if (action === 'disconnect') {
        await apiRequest(endpoint, { method: 'DELETE' });
        setLink('');
      }
      setStatus(await apiRequest(endpoint));
    } catch (err) {
      setError(err.message || t('Could not update Telegram connection.'));
    } finally {
      setBusy(false);
    }
  }

  if (!status?.enabled) return null;
  const button = 'rounded-xl border border-border px-4 py-2.5 text-sm font-medium hover:bg-muted disabled:opacity-50';
  return (
    <section id="telegram" className="space-y-3 rounded-2xl border bg-card p-5" aria-labelledby="cloud-telegram-heading">
      <h2 id="cloud-telegram-heading" className="text-lg font-semibold">{t('Telegram')}</h2>
      <p className="text-sm text-muted-foreground">{t('Open the BabiesIQ bot to see your VPS status, SSH access, ports and domains.')}</p>
      {status.linked ? (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p role="status" className="text-sm font-medium text-emerald-600 dark:text-emerald-400">{t('Telegram connected')}</p>
          <button type="button" className={button} disabled={busy} onClick={() => run('disconnect')}>{t('Disconnect')}</button>
        </div>
      ) : (
        <div className="space-y-3">
          {status.pendingTelegramId > 0 && (
            <div className="space-y-2 rounded-xl border p-3 text-sm">
              <p>{t('Confirm the Telegram account you opened in the bot.')}</p>
              <p className="text-muted-foreground">{t('Telegram ID')} <strong>{status.pendingTelegramId}</strong></p>
              <button type="button" className={button} disabled={busy} onClick={() => run('confirm')}>{t('Confirm Telegram account')}</button>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            {link ? <a href={link} target="_blank" rel="noopener noreferrer" className={button}>{t('Open Telegram')}</a> : null}
            <button type="button" className={button} disabled={busy} onClick={() => run('start')}>{t(link ? 'Get a new link' : 'Connect Telegram')}</button>
            <button type="button" className={button} disabled={busy} onClick={() => run('check')}>{t('Check connection')}</button>
          </div>
        </div>
      )}
      {error && <p role="alert" className="text-sm text-destructive">{t(error)}</p>}
    </section>
  );
}
