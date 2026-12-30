// Январский поток. Время - Алматы (UTC+5). Цена, отсчёт и набор переключаются сами.
// Те же даты и цены - в анкете (chas/index.html) и в текстах index.html.
(() => {
  const at = (d) => Date.parse(d + '+05:00'), DAY = 864e5, DAYS = 30;
  const START = at('2027-01-11T00:00:00'), PRICE_UP = at('2027-01-01T00:00:00'), CLOSE = at('2027-01-10T21:00:00');
  // ?now=2027-01-05T12:00 - проверить другую дату, только при локальной разработке
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const fake = LOCAL ? at(new URLSearchParams(location.search).get('now') + ':00') : NaN;
  const shift = Number.isFinite(fake) ? fake - Date.now() : 0;
  const now = () => Date.now() + shift;
  const $ = (id) => document.getElementById(id);
  const pad = (n) => String(n).padStart(2, '0');
  const set = (id, html) => { const e = $(id); if (e && e.innerHTML !== html) e.innerHTML = html; };

  function buttons(t) { document.querySelectorAll('.js-chal-btn span').forEach((s) => { s.textContent = t; }); }
  function tick() {
    const t = now(), day = Math.floor((t - START) / DAY) + 1, jan = t >= PRICE_UP;
    if (jan) { set('fee', '35&nbsp;000&nbsp;₸'); set('feeP', 'Набор закрывается 10&nbsp;января в&nbsp;21:00'); set('pair', 'по&nbsp;17&nbsp;500&nbsp;₸ с&nbsp;каждого'); }
    if (t < CLOSE) {
      if (jan) {
        set('heroCap', 'До&nbsp;конца набора');
        set('inT', 'После оплаты'); set('inP', 'Куратор добавит тебя в&nbsp;чат.');
      }
      const left = (jan ? CLOSE : PRICE_UP) - t;
      $('heroCd').textContent = `${Math.floor(left / DAY)} д ${pad(Math.floor(left % DAY / 36e5))} ч ${pad(Math.floor(left % 36e5 / 6e4))} м ${pad(Math.floor(left % 6e4 / 1e3))} с`;
      return true;
    }
    // набор закрыт: анкета в это время сама становится листом ожидания
    $('heroCd').textContent = ''; $('doSteps').hidden = true; $('offers').hidden = true;
    buttons('В лист ожидания');
    set('heroLead', 'Набор в&nbsp;январский поток закрыт.');
    set('heroCap', day < 1 ? '<b>Старт 11&nbsp;января</b>' : day <= DAYS ? `Январский поток идёт: <b>день ${day}</b>` : '<b>Январский поток завершён</b>');
    set('howH', 'Один час. <em>Каждый день.</em>'); set('feeP', 'Набор закрыт');
    set('lastH', 'Начни с&nbsp;себя, и&nbsp;мир вокруг начнёт меняться');
    set('lastSub', 'Запишись в&nbsp;лист ожидания, и&nbsp;мы напишем, когда откроем следующий поток.');
    return false;
  }
  if (tick()) { const h = setInterval(() => { if (!tick()) clearInterval(h); }, 1000); }
})();

// Ролик: по нажатию открывается прямо на странице. Встраивание работает только на своём домене, в превью ссылка ведёт в Instagram.
(() => {
  const box = document.getElementById('reel');
  if (!box || !/(^|\.)igorantonnikov\.com$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) return;
  const code = (box.dataset.reel || '').replace(/[^\w-]/g, '');
  box.querySelector('a').addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    const f = document.createElement('iframe');
    f.src = `https://www.instagram.com/reel/${code}/embed`; f.title = 'Ролик Игоря Антонникова'; f.allow = 'autoplay; encrypted-media; fullscreen';
    box.replaceChildren(f);
  });
})();

// Живая трансляция потока (с 11 января): цифры из chas-live.json. Пустые значения - блок скрыт.
(() => {
  const box = document.getElementById('liveStrip');
  if (!box) return;
  const START = Date.parse('2027-01-11T00:00:00+05:00'), DAYS = 30;
  const day = Math.floor((Date.now() - START) / 864e5) + 1;
  if (day < 1 || day > DAYS + 1) return;
  const nf = new Intl.NumberFormat('ru-RU');
  const LOCAL = ['localhost', '127.0.0.1'].includes(location.hostname);
  const q = new URLSearchParams(location.search).get('live');
  const url = LOCAL && /^[\w.-]+\.json$/.test(q || '') ? q : 'chas-live.json';
  fetch(url, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
    if (!d) return;
    const items = [
      [d.participants, 'участников в потоке'],
      [d.hours, 'часов отдали себе'],
      [d.tasks, 'заданий выполнено'],
      [d.sleep, 'часов сна в среднем'],
    ].filter(([v]) => typeof v === 'number' && v >= 0).slice(0, 3);
    if (!items.length) return;
    box.innerHTML = '';
    const h = document.createElement('div'); h.className = 'lv-h'; h.textContent = 'Прямо сейчас · день ' + Math.min(day, DAYS); box.append(h);
    for (const [v, l] of items) {
      const c = document.createElement('div'); const b = document.createElement('b'); b.textContent = nf.format(v);
      const s = document.createElement('span'); s.textContent = l; c.append(b, s); box.append(c);
    }
    box.hidden = false;
    const hc = document.getElementById('heroClose'); if (hc) hc.hidden = true;
  }).catch(() => {});
})();

// Видео-сцены: уважать «уменьшить движение».
(() => {
  if (!window.matchMedia || !matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.scene video').forEach(v => { v.removeAttribute('autoplay'); v.pause(); });
})();

// Фон первого экрана: сменяющиеся видео (рассвет, пробежка, медитация, чтение).
(() => {
  const box = document.getElementById('heroVids');
  if (!box) return;
  const vids = [...box.querySelectorAll('video')];
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { vids.forEach(v => { v.removeAttribute('autoplay'); v.pause(); }); return; }
  const load = v => { if (!v.getAttribute('src')) { v.preload = 'auto'; v.src = v.dataset.src; v.load(); } };
  let i = 0;
  const show = n => {
    const v = vids[n]; load(v);
    const go = () => { vids.forEach(x => x !== v && x.classList.remove('on')); v.classList.add('on'); v.currentTime = 0; v.play().catch(() => {}); box.parentElement.classList.add('has-vid'); load(vids[(n + 1) % vids.length]); };
    if (v.readyState >= 3) go(); else v.addEventListener('canplay', go, { once: true });
  };
  show(0);
  setInterval(() => { i = (i + 1) % vids.length; show(i); }, 6500);
})();
