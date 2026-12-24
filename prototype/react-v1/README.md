# kinderin — сайт на React

## Запуск
    npm install
    npm run dev

Сайт: http://localhost:5173 · Панель товаров: http://localhost:5173/#/admin

Пока нет файла `.env`, работает демо-режим: товары хранятся только в вашем браузере.

## Подключение Firestore (один раз)
1. https://console.firebase.google.com → создайте проект.
2. Build → Firestore Database → Create database (production mode).
3. Build → Authentication → Sign-in method → включите Email/Password.
   Вкладка Users → Add user: ваша почта и пароль. Скопируйте User UID.
4. Firestore → Rules: вставьте содержимое `firestore.rules`, замените `ADMIN_UID` на свой UID, нажмите Publish.
5. Project settings → Your apps → значок Web `</>`. Скопируйте значения в файл `.env` (образец — `.env.example`).
6. Перезапустите `npm run dev`, откройте `/#/admin`, войдите и нажмите «Загрузить товары из Telegram-постов».

## Публикация
    npm run build
Загрузите папку `dist` на Firebase Hosting, Netlify или Vercel.

## Ограничения
- Фото хранятся внутри Firestore. Это удобно для нескольких десятков товаров; если их станет
  сотни, фото стоит перенести в Firebase Storage.
- На бесплатном тарифе Firestore 50 000 чтений в день. Каждый посетитель читает все товары:
  при 30 товарах это примерно 1 600 посещений в день.

Старая версия одним HTML-файлом лежит в папке `prototype/`.
