const MODULES = ['Вебсайт', 'Вебзастосунок', 'База даних', 'REST API', 'Кабінет адміністратора', 'Telegram-бот', 'Тестування', 'Підтримка'];
const bits = document.querySelector('#bits');
const form = document.querySelector('#form');
const statusEl = document.querySelector('#status');
let mask = 0;

function setStatus(text, state) {
  statusEl.textContent = text;
  if (state) statusEl.dataset.state = state; else delete statusEl.dataset.state;
}

function render() {
  document.querySelector('#byte').textContent = mask.toString(2).padStart(8, '0');
  const chosen = MODULES.filter((_, i) => mask & (128 >> i));
  document.querySelector('#summary').textContent = chosen.length
    ? `Обрано: ${chosen.join(', ')}.` : 'Поки що не обрано жодного модуля.';
  [...bits.children].forEach((b, i) => b.setAttribute('aria-pressed', Boolean(mask & (128 >> i))));
}

MODULES.forEach((title, i) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'bit';
  button.textContent = title;
  button.onclick = () => { mask ^= 128 >> i; render(); };
  bits.append(button);
});
render();

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!mask) { setStatus('Оберіть хоча б один модуль.', 'err'); return; }
  const button = form.querySelector('button');
  button.disabled = true;
  setStatus('Надсилаємо…');
  try {
    const res = await fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), modules: mask })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setStatus(`Заявку №${data.id} надіслано.`, 'ok');
    form.reset();
    mask = 0;
    render();
  } catch (err) {
    setStatus(err instanceof TypeError ? 'Немає зв’язку із сервером.' : err.message, 'err');
  } finally {
    button.disabled = false;
  }
});

/* Плавна поява блоків при прокрутці: після спрацювання елемент лишається видимим */
(function initReveal() {
  const items = document.querySelectorAll('.reveal');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  items.forEach((el) => observer.observe(el));
})();

/* Підсвітка поточного розділу в меню */
(function initNavSpy() {
  if (!('IntersectionObserver' in window)) return;
  const links = [...document.querySelectorAll('header nav a')];
  const byId = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => { a.classList.remove('active'); a.removeAttribute('aria-current'); });
      const link = byId.get(entry.target.id);
      if (link) { link.classList.add('active'); link.setAttribute('aria-current', 'true'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section[id]').forEach((s) => spy.observe(s));
})();
