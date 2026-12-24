import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n.jsx';
import { useCustomer } from '../../state/customer.jsx';
import { formatPhone } from '../../state/customer.jsx';
import { GoogleLogo, TelegramLogo } from './BrandLogos.jsx';

const GOOGLE_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const TELEGRAM_ID = import.meta.env.VITE_TELEGRAM_CLIENT_ID;
const DEMO_USER = { name: 'Алишер Каримов', demo: true };
const TG_CLASS = 'btn w-full min-h-14 text-lg bg-[#229ED9] hover:bg-[#1E8FC4] border-[#17709A] text-white';

const scripts = {};
function loadScript(src) {
  scripts[src] ||= new Promise((resolve, reject) => {
    const el = document.createElement('script');
    el.src = src;
    el.async = true;
    el.onload = resolve;
    el.onerror = () => { delete scripts[src]; el.remove(); reject(new Error(src)); };
    document.head.appendChild(el);
  });
  return scripts[src];
}

export default function Social() {
  const { t, lang } = useLang();
  const { login } = useCustomer();
  const [error, setError] = useState('');
  const [tgReady, setTgReady] = useState(false);
  const googleBox = useRef(null);
  const signIn = useRef(null);
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);

  // Токен провайдера проверяет сервер, и только после этого выдаётся карта.
  signIn.current = async (provider, token) => {
    setError('');
    try {
      const res = await fetch('/api/auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider, token }) });
      if (!res.ok) throw new Error(res.status);
      const user = await res.json();
      const digits = (user.phone || '').replace(/\D/g, '');
      const phone = !digits ? '' : digits.startsWith('998') ? formatPhone(digits) : `+${digits}`;
      login({ ...user, phone });
    } catch { setError(t('Не получилось подтвердить вход.', 'Kirishni tasdiqlab bo‘lmadi.')); }
  };

  const unavailable = () => setError(t('Сервис входа не загрузился. Проверьте интернет.', 'Kirish xizmati yuklanmadi. Internetni tekshiring.'));

  useEffect(() => {
    if (!GOOGLE_ID) return;
    let alive = true;
    loadScript('https://accounts.google.com/gsi/client').then(() => {
      if (!alive) return;
      window.google.accounts.id.initialize({ client_id: GOOGLE_ID, callback: r => signIn.current('google', r.credential) });
      window.google.accounts.id.renderButton(googleBox.current, {
        theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: lang,
        width: Math.min(400, googleBox.current.offsetWidth)
      });
    }, unavailable);
    return () => { alive = false; };
  }, [lang]);

  // Скрипт грузится заранее: окно Telegram должно открываться прямо по нажатию.
  useEffect(() => {
    if (TELEGRAM_ID) loadScript('https://oauth.telegram.org/js/telegram-login.js?6').then(() => setTgReady(true), unavailable);
  }, []);

  const telegram = () => {
    if (!TELEGRAM_ID) return login({ ...DEMO_USER, id: 'tg:demo', username: '@alisher_uz' });
    window.Telegram.Login.auth({ client_id: Number(TELEGRAM_ID), scope: ['profile', 'phone', 'write'], lang }, data => {
      if (data?.id_token) signIn.current('telegram', data.id_token);
      else setError(t('Вход через Telegram отменён или не разрешён для этого адреса.', 'Telegram orqali kirish bekor qilindi yoki bu manzilga ruxsat berilmagan.'));
    });
  };

  return (
    <div className="space-y-3">
      <button type="button" className={`${TG_CLASS} disabled:opacity-60`} disabled={!!TELEGRAM_ID && !tgReady} onClick={telegram}>
        <TelegramLogo className="w-6 h-6" />{t('Войти через Telegram', 'Telegram orqali kirish')}
      </button>
      {GOOGLE_ID
        ? <div ref={googleBox} className="flex justify-center min-h-11 w-full" />
        : (
          <button type="button" className="btn-plain w-full min-h-14 text-lg" onClick={() => login({ ...DEMO_USER, id: 'google:demo', username: 'alisher@example.com' })}>
            <GoogleLogo className="w-6 h-6" />{t('Продолжить через Google', 'Google orqali davom etish')}
          </button>
        )}
      {local && (GOOGLE_ID || TELEGRAM_ID) && (
        <button type="button" className="w-full min-h-11 text-sm font-bold underline text-soft" onClick={() => login({ ...DEMO_USER, id: 'demo', username: '@alisher_uz' })}>{t('Демо-вход для показа', 'Namoyish uchun demo kirish')}</button>
      )}
      {error && <p className="text-sm font-bold text-mandarin-deep text-center" role="alert">{error}</p>}
      <p className="flex items-center gap-3 text-xs font-bold text-soft before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">{t('или по номеру телефона', 'yoki telefon raqami bilan')}</p>
    </div>
  );
}
