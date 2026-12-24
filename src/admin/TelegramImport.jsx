import { useEffect, useState } from 'react';
import { RefreshCw, Upload } from 'lucide-react';
import { api } from '../api.js';
import { fromExport, parsePost } from '../tgParse.js';
import { money } from '../products.js';
import { compress } from './photo.js';

function Webhook() {
  const [status, setStatus] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const load = () => api('telegram').then(s => { setStatus(s); setError(''); }, e => setError(`Не удалось получить статус: ${e.message}`));
  useEffect(() => { load(); const timer = setInterval(() => !document.hidden && load(), 20000); return () => clearInterval(timer); }, []);

  const connect = async () => {
    if (status.otherUrl && !window.confirm(`Бот уже шлёт обновления на ${status.otherUrl}. Переключить на этот сайт? Прежний сервис перестанет их получать.`)) return;
    setBusy(true);
    try { await api('telegram', { method: 'POST', body: { action: 'connect' } }); await load(); }
    catch (e) { setError(e.code === 'local' ? 'Подключать нужно с опубликованного сайта.' : `Telegram ответил: ${e.message}`); }
    setBusy(false);
  };

  const ok = status?.connected && !status.error;
  return (
    <section className="card p-5 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 font-display font-extrabold text-lg">
          <span className={`w-3 h-3 rounded-full ${ok ? 'bg-leaf' : 'bg-mandarin'}`} />
          Новые посты: {!status ? 'проверяю…' : ok ? 'загружаются сами' : status.connected ? 'есть ошибка' : 'не подключено'}
        </h3>
        <button type="button" className="btn-plain px-4 py-2" onClick={load}><RefreshCw className="ico" />Обновить</button>
      </div>
      {status && !status.hasToken && <p className="text-sm">Добавьте в Vercel → Environment Variables переменную <b>TELEGRAM_BOT_TOKEN</b> и сделайте Redeploy. Бота добавьте администратором канала @{status.channel}.</p>}
      {status?.hasToken && (
        <>
          <p className="text-sm">Бот @{status.bot} · канал @{status.channel}. Бот должен быть администратором канала.</p>
          {status.pending > 0 && <p className="text-sm">В очереди у Telegram: {status.pending}</p>}
          {status.error && <p className="text-sm font-bold text-mandarin-deep">Последняя ошибка Telegram: {status.error}</p>}
          <button type="button" className="btn-primary px-5 py-2.5" disabled={busy} onClick={connect}>{status.connected ? 'Переподключить' : 'Подключить вебхук'}</button>
        </>
      )}
      {status?.last && <p className="text-sm text-soft">Последний пост: {new Date(status.last.at).toLocaleString('ru-RU')} — {status.last.result}</p>}
      {error && <p className="font-bold text-mandarin-deep text-sm" role="alert">{error}</p>}
    </section>
  );
}

function History() {
  const [found, setFound] = useState(null);
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState('');

  const pick = async list => {
    setError(''); setFound(null); setProgress(null);
    const files = [...list];
    const json = files.find(f => f.name === 'result.json');
    if (!json) return setError('В выбранной папке нет result.json. Экспортируйте канал в формате JSON.');
    try {
      const { messages } = JSON.parse(await json.text());
      const photos = new Map(files.map(f => [f.name, f]));
      const posts = messages.filter(m => m.type === 'message').map(m => {
        const post = fromExport(m);
        return { post, items: parsePost(post), photo: m.photo && photos.get(m.photo.split('/').pop()) };
      }).filter(p => p.items.length).sort((a, b) => a.post.id - b.post.id);
      setFound({ total: messages.length, posts });
    } catch { setError('Не получилось прочитать result.json.'); }
  };

  const run = async () => {
    const result = { done: 0, total: found.posts.length, saved: 0, failed: [] };
    setProgress({ ...result });
    // От старых к новым: последняя цена в канале остаётся главной.
    for (const { post, photo } of found.posts) {
      try {
        const data = photo ? await compress(photo, 900) : '';
        const answer = await api('telegram', { method: 'POST', body: { action: 'import', post, photo: data, show } });
        result.saved += answer.saved.length;
      } catch (e) {
        result.failed.push(`пост ${post.id}: ${e.message}`);
        if (e.status === 401 || e.status === 403) { setError('Сессия закончилась. Войдите заново.'); break; }
      }
      result.done++;
      setProgress({ ...result, failed: [...result.failed] });
    }
    window.dispatchEvent(new Event('kinderin-db'));
  };

  const running = progress && progress.done < progress.total && !error;
  const items = found?.posts.flatMap(p => p.items) || [];
  return (
    <section className="card p-5 space-y-3">
      <h3 className="font-display font-extrabold text-lg">Старые посты из канала</h3>
      <p className="text-sm">Telegram Desktop → канал → ⋮ → <b>Экспорт истории чата</b> → отметьте <b>Фотографии</b>, формат <b>JSON</b>. Затем выберите всю папку экспорта.</p>
      <label className="btn-leaf inline-flex px-5 py-2.5 cursor-pointer"><Upload className="ico" />Выбрать папку экспорта
        <input type="file" webkitdirectory="" multiple className="sr-only" disabled={running} onChange={e => pick(e.target.files)} />
      </label>
      {found && (
        <>
          <p className="font-bold">Сообщений: {found.total}. С товарами: {found.posts.length} постов, {items.length} позиций, с фото: {found.posts.filter(p => p.photo).length}.</p>
          <ul className="max-h-56 overflow-y-auto rounded-2xl bg-sand p-3 text-sm space-y-1">
            {items.slice(0, 50).map((i, n) => <li key={n}>{i.name} — {money(i.salePrice || i.price)}</li>)}
          </ul>
          <label className="flex items-center gap-2 text-sm font-bold"><input type="checkbox" className="w-5 h-5 accent-[#009E3C]" checked={show} onChange={e => setShow(e.target.checked)} />Сразу показывать новые товары на сайте</label>
          <button type="button" className="btn-primary px-6 py-3" disabled={running || !found.posts.length} onClick={run}>Загрузить в каталог</button>
        </>
      )}
      {progress && (
        <div>
          <div className="h-3 rounded-full bg-sand" role="progressbar" aria-valuenow={progress.done} aria-valuemax={progress.total}><div className="h-full rounded-full bg-leaf" style={{ width: `${progress.done / Math.max(1, progress.total) * 100}%` }} /></div>
          <p className="mt-1 text-sm font-bold">{progress.done} из {progress.total} постов · сохранено товаров: {progress.saved}{progress.failed.length > 0 && ` · ошибок: ${progress.failed.length}`}</p>
          {progress.failed.slice(0, 5).map(f => <p key={f} className="text-xs text-mandarin-deep">{f}</p>)}
        </div>
      )}
      {error && <p className="font-bold text-mandarin-deep text-sm" role="alert">{error}</p>}
    </section>
  );
}

export default function TelegramImport() {
  return (
    <div className="grid lg:grid-cols-2 gap-4 items-start">
      <Webhook />
      <History />
    </div>
  );
}
