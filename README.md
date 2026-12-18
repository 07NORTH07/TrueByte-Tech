# TrueByte Tech: сайт заявок (навчальний проєкт)
Стек: HTML, CSS, JavaScript, Node.js, Express, PostgreSQL (Supabase), Render. Основний вигляд розрахований на комп’ютер, на менших екранах сторінка теж не ламається.

## Структура проєкту
    server.js          сервер Express: роздає public/ і приймає заявки (POST /api/requests)
    schema.sql         схема бази даних (таблиця site_requests), виконується при старті сервера
    package.json       залежності та команда запуску
    public/            усе, що бачить користувач
      index.html       розмітка сторінки
      style.css        стилі та анімація появи блоків
      app.js           конструктор модулів, відправка форми, анімації при прокрутці
      img/             картинки розділів: section-architecture.jpg, section-scenarios.jpg, section-team.jpg

## Публікація
1. Завантажте вміст папки в новий репозиторій GitHub.
2. Supabase: Connect → Session pooler → скопіюйте рядок і підставте пароль бази. Можна взяти наявний проєкт.
3. Render: New → Web Service → репозиторій. Build: `npm install`, Start: `npm start`, змінна `DATABASE_URL`.

Таблиця `site_requests` створюється сама. Заявки видно в Supabase → Table Editor.

## Локально (Windows 11, PowerShell)
    npm install
    $env:DATABASE_URL="ваш_рядок"
    npm start
Відкрийте http://localhost:3000

## Що перевірити
- Меню в шапці плавно прокручує до розділів, поточний розділ підсвічується.
- Нові блоки плавно з’являються при прокрутці вниз і більше не зникають.
- Форма: оберіть модулі, заповніть поля, натисніть «Надіслати заявку». Має з’явитися номер заявки.
