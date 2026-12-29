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
  const NB = '\u00a0';
  const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const set = (id, html) => { const e = $(id); if (e && e.innerHTML !== html) e.innerHTML = html; };
  const midnight = (t) => Math.floor((t + 5 * 36e5) / DAY) * DAY - 5 * 36e5; // полночь по Алматы

  // «В какой день зайдёшь?»: дни до старта, число тренировочных дней и цена входа
  const MON = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const sky = (k) => (k < .5 ? mix([27, 29, 62], [92, 44, 88], k * 2) : mix([92, 44, 88], [196, 78, 42], k * 2 - 1)); // ночь -> рассвет
  let picked = null, drawn = null;
  function entry() {
    const box = $('entDays'); if (!box) return;
    const today = midnight(now());
    if (drawn !== today) {
      drawn = today; box.innerHTML = '';
      if (picked === null || picked < today) picked = today;
      // до Нового года - один вариант «сейчас» (задания у всех с 1 января), дальше дни января
      const first = Math.max(today, PRICE_UP), days = Array.from({ length: Math.round((START - first) / DAY) }, (_, i) => first + i * DAY);
      if (today < PRICE_UP) days.unshift(today);
      const total = days.length;
      for (let i = 0; i < total; i++) {
        const t = days[i], d = new Date(t + 5 * 36e5), b = document.createElement('button');
        b.type = 'button'; b.dataset.t = t;
        b.style.setProperty('--c', `rgb(${sky(total > 1 ? i / (total - 1) : 1)})`);
        b.innerHTML = `${d.getUTCDate()}<small>${t !== today ? MON[d.getUTCMonth()] : 'сегодня'}</small>`;
        b.addEventListener('click', () => { picked = t; show(); });
        box.append(b);
      }
      show();
    }
  }
  function show() {
    document.querySelectorAll('#entDays button').forEach((b) => {
      b.setAttribute('aria-pressed', +b.dataset.t === picked);
      b.classList.toggle('in', +b.dataset.t >= picked);
    });
    // в декабре: все дни с 1 января; в январе: со следующего утра после входа
    const n = picked < PRICE_UP ? Math.round((START - PRICE_UP) / DAY) : Math.round((START - picked) / DAY) - 1;
    $('entN').textContent = n;
    $('entT').textContent = plural(n, 'день', 'дня', 'дней') + ' тренировки до' + NB + 'старта';
    $('entP').innerHTML = (picked < PRICE_UP ? 'Участие 30&nbsp;000&nbsp;₸, с&nbsp;1&nbsp;января&nbsp;- 35&nbsp;000&nbsp;₸' : 'Участие 35&nbsp;000&nbsp;₸') + (picked < PRICE_UP ? '. Задания с&nbsp;1&nbsp;января.' : n ? '. Цена слова в&nbsp;эти дни не&nbsp;сгорает.' : '. Утром сразу старт.');
  }

  function buttons(t) { document.querySelectorAll('.js-chal-btn span').forEach((s) => { s.textContent = t; }); }
  function tick() {
    const t = now(), day = Math.floor((t - START) / DAY) + 1, box = $('chalDays');
    if (box && box.dataset.d !== String(day)) {
      box.dataset.d = day;
      box.innerHTML = Array.from({ length: DAYS }, (_, i) => `<i class="${i + 1 < day ? 'on' : i + 1 === day ? 'now' : ''}"></i>`).join('');
    }
    const jan = t >= PRICE_UP;
    if (jan) {
      $('feeDec').className = 'past'; $('feeJan').className = 'cur';
    }
    if (t < CLOSE) {
      entry();
      if (jan) {
        set('heroLead', 'Старт 11&nbsp;января.<br>Зайти можно уже сейчас.');
        set('trainT', 'После оплаты куратор добавит тебя в&nbsp;чат, и&nbsp;задания начнутся сразу.<br>До&nbsp;старта идёт тренировочный режим: <b>проспал или пропустил&nbsp;- цена слова не&nbsp;сгорает.</b>');
        set('heroCap', 'До&nbsp;конца набора'); set('heroPrice', 'Участие <b>35&nbsp;000&nbsp;₸</b>.<br>Набор закрывается <b>10&nbsp;января в&nbsp;21:00</b>'); }
      const left = (jan ? CLOSE : PRICE_UP) - t;
      $('heroCd').textContent = `${Math.floor(left / DAY)} д ${pad(Math.floor(left % DAY / 36e5))} ч ${pad(Math.floor(left % 36e5 / 6e4))} м ${pad(Math.floor(left % 6e4 / 1e3))} с`;
      return true;
    }
    // набор закрыт: анкета в это время сама становится листом ожидания
    $('entBox').hidden = true; $('heroCd').textContent = ''; $('heroPrice').hidden = true;
    $('feeJan').className = 'past';
    buttons('В лист ожидания');
    const state = day < 1 ? 'Набор закрыт. <b>Старт 11&nbsp;января</b>' : day <= DAYS ? `Январский поток идёт: <b>день ${day}</b>` : '<b>Январский поток завершён</b>';
    set('heroCap', state);
    set('trainH', 'Январский поток'); $('trainT').hidden = true; $('trainG').hidden = true;
    set('heroLead', 'Набор в&nbsp;январский поток закрыт.');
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
