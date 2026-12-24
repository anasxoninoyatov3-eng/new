import { useEffect, useRef, useState } from 'react';
import { useLang } from '../../i18n.jsx';
import { useCustomer } from '../../state/customer.jsx';
import { GOOGLE_CLIENT_ID, TELEGRAM_CLIENT_ID } from '../../authIds.js';
import { formatPhone } from '../../state/customer.jsx';
import { TelegramLogo } from './BrandLogos.jsx';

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

  // Токен провайдера проверяет сервер, и только после этого вход считается выполненным.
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
    let alive = true;
    loadScript('https://accounts.google.com/gsi/client').then(() => {
      if (!alive) return;
      window.google.accounts.id.initialize({ client_id: GOOGLE_CLIENT_ID, callback: r => signIn.current('google', r.credential) });
      window.google.accounts.id.renderButton(googleBox.current, {
        theme: 'outline', size: 'large', shape: 'pill', text: 'continue_with', locale: lang,
        width: Math.min(400, googleBox.current.offsetWidth)
      });
    }, unavailable);
    return () => { alive = false; };
  }, [lang]);

  // Скрипт грузится заранее: окно Telegram должно открываться прямо по нажатию.
  useEffect(() => {
    loadScript('https://oauth.telegram.org/js/telegram-login.js?6').then(() => setTgReady(true), unavailable);
  }, []);

  const telegram = () => {
    window.Telegram.Login.auth({ client_id: Number(TELEGRAM_CLIENT_ID), scope: ['profile', 'phone', 'write'], lang }, data => {
      if (data?.id_token) signIn.current('telegram', data.id_token);
      else setError(t('Вход через Telegram отменён или не разрешён для этого адреса.', 'Telegram orqali kirish bekor qilindi yoki bu manzilga ruxsat berilmagan.'));
    });
  };

  return (
    <div className="space-y-3">
      <button type="button" className={`${TG_CLASS} disabled:opacity-60`} disabled={!tgReady} onClick={telegram}>
        <TelegramLogo className="w-6 h-6" />{t('Войти через Telegram', 'Telegram orqali kirish')}
      </button>
      <div ref={googleBox} className="flex justify-center min-h-11 w-full" />
      {error && <p className="text-sm font-bold text-mandarin-deep text-center" role="alert">{error}</p>}
    </div>
  );
}
