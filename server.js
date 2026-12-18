const fs = require('fs');
const path = require('path');
const express = require('express');
const rateLimit = require('express-rate-limit');
const { Pool } = require('pg');

if (!process.env.DATABASE_URL) throw new Error('Не задано DATABASE_URL');

const db = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 5,
  message: { error: 'Забагато заявок. Спробуйте за 15 хвилин.' } });

app.post('/api/requests', limiter, async (req, res) => {
  const body = req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();
  const modules = Number(body.modules);

  if (name.length < 2 || name.length > 80) return res.status(400).json({ error: 'Вкажіть ім’я (2–80 символів).' });
  if (email.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: 'Перевірте email.' });
  if (message.length < 10 || message.length > 1000) return res.status(400).json({ error: 'Опишіть задачу (10–1000 символів).' });
  if (!Number.isInteger(modules) || modules < 1 || modules > 255) return res.status(400).json({ error: 'Оберіть хоча б один модуль.' });

  try {
    const { rows } = await db.query(
      'INSERT INTO site_requests (name, email, message, modules) VALUES ($1,$2,$3,$4) RETURNING id',
      [name, email, message, modules]);
    res.status(201).json({ id: rows[0].id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Не вдалося зберегти заявку. Спробуйте ще раз.' });
  }
});

db.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))
  .then(() => app.listen(process.env.PORT || 3000, () => console.log('Сервер запущено')))
  .catch((err) => { console.error(err); process.exit(1); });
