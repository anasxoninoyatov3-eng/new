# Kinderin — интернет-магазин игрушек

## Запуск на компьютере
```
npm install
npm run dev
```
Сайт: http://localhost:5173 · Панель: http://localhost:5173/admin
Локально товары и заказы лежат в `.data/db.json`.

## Хостинг (Vercel + Firebase)
1. console.firebase.google.com → проект → **Firestore Database → Create database** → режим **production**.
2. **Project settings → Service accounts → Generate new private key** — скачается JSON-файл.
3. Vercel → проект → **Environment Variables**: имя `FIREBASE_SERVICE_ACCOUNT`, значение — весь текст файла.
4. **Deployments → ⋯ → Redeploy.**

JSON-файл даёт полный доступ к базе: не кладите его в проект и никому не отправляйте.
Без переменной заказы не принимаются: покупатель видит просьбу позвонить.

## Вход
Google и Telegram, Client ID лежат в `src/authIds.js`. Разрешите адрес сайта:
- Google Cloud Console → Credentials → OAuth Client ID → Authorized JavaScript origins;
- @BotFather → бот → Login Widget → Allowed URLs.

## Панель менеджера
Открывается по `/admin` только аккаунтам из `server/admins.js`.

## Товары из Telegram-канала
1. Бот добавлен администратором канала (@kinderinuz; другой канал — переменная `TELEGRAM_CHANNEL`).
2. Vercel → Environment Variables: `TELEGRAM_BOT_TOKEN` (секрет) → Redeploy.
3. Панель → «Авто-импорт Telegram» → «Подключить вебхук».

Старые посты: там же, из экспорта Telegram Desktop (JSON + фото). Разбор постов — `src/tgParse.js`.
Удаление поста в канале Telegram боту не сообщает: такой товар скройте в каталоге.

## Структура
    api/           вход, товары, заказы
    server/        база, сессии, список администраторов
    src/           сайт и панель
    src/seed.js    стартовые товары (остатки и артикулы, кроме KN0738, придуманы — поправьте в панели)
