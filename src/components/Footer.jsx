import { LayoutDashboard } from 'lucide-react';
import Logo from './Logo.jsx';
import { Mascot } from './ui.jsx';
import { useLang } from '../i18n.jsx';
import { configured } from '../firebase.js';

export default function Footer() {
  const { t } = useLang();
  return (
    <footer className="bg-sand border-t border-line">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
        <div>
          <div className="flex items-center gap-2"><Mascot className="w-12 h-12" /><Logo className="text-[36px]" /></div>
          <p className="mt-2 text-soft">{t('Магазины игрушек в Ташкенте, офлайн и онлайн.', 'Toshkentdagi o‘yinchoq do‘konlari, oflayn va onlayn.')}</p>
        </div>
        {!configured && <a className="btn-plain px-5 py-3" href="#/admin"><LayoutDashboard className="ico" />{t('Демо: панель менеджера', 'Demo: menejer paneli')}</a>}
      </div>
    </footer>
  );
}
