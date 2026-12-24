# Kinderin — интернет-магазин игрушек

## Запуск на компьютере
```
npm install
npm run dev
```
Сайт: http://localhost:5173 · Панель: http://localhost:5173/admin
Локально товары и заказы лежат в `.data/db.json`.

## Хостинг (Vercel)
1. Проект → **Storage → Create Database → Upstash (Redis)** → Connect к проекту.
2. **Deployments → ⋯ → Redeploy.**

Без базы заказы не принимаются: покупатель видит просьбу позвонить.

## Вход
Google и Telegram, Client ID лежат в `src/authIds.js`. Разрешите адрес сайта:
- Google Cloud Console → Credentials → OAuth Client ID → Authorized JavaScript origins;
- @BotFather → бот → Login Widget → Allowed URLs.

## Панель менеджера
Открывается по `/admin` только аккаунтам из `server/admins.js`.

## Структура
    api/           вход, товары, заказы
    server/        база, сессии, список администраторов
    src/           сайт и панель
    src/seed.js    стартовые товары (остатки и артикулы, кроме KN0738, придуманы — поправьте в панели)
