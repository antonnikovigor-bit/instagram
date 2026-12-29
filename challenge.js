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
      const total = Math.round((START - today) / DAY);
      for (let i = 0; i < total; i++) {
        const t = today + i * DAY, d = new Date(t + 5 * 36e5), b = document.createElement('button');
        b.type = 'button'; b.dataset.t = t;
        b.style.setProperty('--c', `rgb(${sky(total > 1 ? i / (total - 1) : 1)})`);
        b.innerHTML = `${d.getUTCDate()}<small>${i ? MON[d.getUTCMonth()] : 'сегодня'}</small>`;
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
    const n = Math.round((START - picked) / DAY) - 1; // тренировка начинается со следующего утра
    $('entN').textContent = n;
    $('entT').textContent = plural(n, 'день', 'дня', 'дней') + ' тренировки до' + NB + 'старта';
    $('entP').innerHTML = (picked < PRICE_UP ? 'Участие 30&nbsp;000&nbsp;₸, с&nbsp;1&nbsp;января&nbsp;- 35&nbsp;000&nbsp;₸' : 'Участие 35&nbsp;000&nbsp;₸') + (n ? '. Цена слова в&nbsp;эти дни не&nbsp;сгорает.' : '. Утром сразу старт.');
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
      set('totalNote', 'Всего на&nbsp;входе 85&nbsp;000&nbsp;₸, из&nbsp;них 50&nbsp;000&nbsp;₸&nbsp;- залог.');
    }
    if (t < CLOSE) {
      entry();
      if (jan) { set('heroCap', 'До&nbsp;конца набора'); set('heroPrice', 'Участие <b>35&nbsp;000&nbsp;₸</b>.<br>Набор закрывается <b>10&nbsp;января в&nbsp;21:00</b>'); }
      const left = (jan ? CLOSE : PRICE_UP) - t;
      $('heroCd').textContent = `${Math.floor(left / DAY)} д ${pad(Math.floor(left % DAY / 36e5))} ч ${pad(Math.floor(left % 36e5 / 6e4))} м ${pad(Math.floor(left % 6e4 / 1e3))} с`;
      return true;
    }
    // набор закрыт: анкета в это время сама становится листом ожидания
    $('entBox').hidden = true; $('heroCd').textContent = ''; $('heroPrice').hidden = true; $('totalNote').hidden = true;
    $('feeJan').className = 'past';
    buttons('В лист ожидания');
    const state = day < 1 ? 'Набор закрыт. <b>Старт 11&nbsp;января</b>' : day <= DAYS ? `Январский поток идёт: <b>день ${day} из&nbsp;${DAYS}</b>` : '<b>Январский поток завершён</b>';
    set('heroCap', state);
    set('trainH', 'Январский поток'); $('trainT').hidden = true;
    set('heroLead', 'Набор в&nbsp;январский поток закрыт.');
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
    const h = document.createElement('div'); h.className = 'lv-h'; h.textContent = 'Прямо сейчас · день ' + Math.min(day, DAYS) + ' из ' + DAYS; box.append(h);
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

// Заголовок: достижения сменяют друг друга, последним - 10 000 подписчиков (число накручивается), дальше по кругу.
(() => {
  const slot = document.getElementById('heroSlot');
  if (!slot) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const IC = {fin: '<path d="M2 19c2 0 3-1.5 5-1.5s3 1.5 5 1.5 3-1.5 5-1.5 3 1.5 5 1.5"/><path d="M7 15.5C8 10 11 6 17 5c-1.5 3-1.5 7 .5 10.5"/>', bridge: '<path d="M2 13h20M6 13V5M18 13V5M6 5c2 5 10 5 12 0"/><path d="M2 19c2 0 3-1.5 5-1.5s3 1.5 5 1.5 3-1.5 5-1.5 3 1.5 5 1.5"/>', peaks: '<path d="M2 20 9 8l4 6 3-4 6 10z"/><path d="m7.2 11 1.8 1.5 1.6-1.6"/>', book: '<path d="M3 5h6a3 3 0 0 1 3 3v12a2 2 0 0 0-2-2H3zM21 5h-6a3 3 0 0 0-3 3v12a2 2 0 0 1 2-2h7z"/>', lotus: '<circle cx="12" cy="4.5" r="2"/><path d="M12 7.5v5M12 9l-4 4 2.5 1.2M12 9l4 4-2.5 1.2M4.5 17.5c2-1.6 4.6-2.2 7.5-2.2s5.5.6 7.5 2.2c-2 1.4-4.6 2-7.5 2s-5.5-.6-7.5-2z"/>', chute: '<path d="M3 11a9 7 0 0 1 18 0zM3 11l9 7 9-7M12 11v7"/><rect x="10.5" y="18" width="3" height="3" rx="1"/>', flip: '<path d="M4.5 9.5a8 8 0 0 1 15 0"/><path d="M20.5 5.5l-1 4-4-1"/><circle cx="12" cy="19.5" r="1.8"/><path d="M12 17.5v-5.5M12 12l-3-4.5M12 12l3-4.5M12 15.5l-3 1.8M12 15.5l3 1.8"/>', palette: '<path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-.9 2-1.8 0-1.2-1-1.5-1-2.6 0-.9.7-1.6 1.6-1.6H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>', ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".6" fill="currentColor"/>'};
  const MDOT = '<svg class="hh-logo hh-mdot" viewBox="150 4 428 592" aria-label="IRONMAN"><circle cx="363" cy="122" r="113"/><path d="M156 245H571V592H444V535L408 592H320L284 535V592H156z"/></svg>';
  const PIC = (n, a) => '<img class="hh-logo hh-pic" src="img/icon-' + n + '.png" alt="' + a + '">';
  const OCEAN = '<img class="hh-logo hh-ocean" src="img/logo-oceanman.png" alt="OCEANMAN">';
  const ic = k => '<svg class="hh-ic" viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>';
  const ITEMS = ['Пройти IRON<span class="im">M</span>AN ' + MDOT, 'Проплыть OCEANMAN ' + OCEAN, 'Переплыть Босфор ' + ic('bridge'), 'Полюбить горы ' + ic('peaks'), 'Читать каждый день ' + ic('book'), 'Медитировать ' + PIC('meditation', 'Медитация'), 'Прыгнуть с парашютом ' + PIC('chute', 'Парашют'), 'Научиться делать сальто ' + PIC('flip', 'Сальто'), 'Обрести хобби <img class="hh-logo hh-pic hh-hobby" src="img/hobby-guitar.png" alt="Хобби">', null];
  const HOB = ['guitar', 'easel', 'chess', 'fishing', 'cooking', 'plants'].map(n => 'img/hobby-' + n + '.png');
  HOB.concat(['img/logo-oceanman.png', 'img/icon-meditation.png', 'img/icon-flip.png', 'img/icon-chute.png']).forEach(u => { new Image().src = u; });
  const cycle = img => { let k = 0; const t = setInterval(() => { k++; if (k >= HOB.length) return clearInterval(t); img.src = HOB[k]; }, 400); };
  const fmt = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
  let cur = slot.firstElementChild, i = 0;
  const swap = html => {
    const el = document.createElement('span'); el.className = 'hh-item pre'; el.innerHTML = html;
    slot.appendChild(el); el.getBoundingClientRect();
    el.classList.remove('pre'); cur.classList.add('out');
    const old = cur; setTimeout(() => old.remove(), 500); cur = el; return el;
  };
  const roll = n => { const T = 1400, t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / T), e = 1 - Math.pow(1 - k, 3);
      n.textContent = fmt(Math.round(10000 * e / 10) * 10); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); };
  const next = () => {
    i = (i + 1) % ITEMS.length;
    if (ITEMS[i] === null) { const el = swap('<b class="num">0</b> подписчиков ' + ic('ig')); roll(el.querySelector('b')); setTimeout(next, 4000); return; }
    const el = swap(ITEMS[i]); const h = el.querySelector('.hh-hobby');
    if (h) { cycle(h); setTimeout(next, 400 * HOB.length + 300); return; }
    setTimeout(next, 1700);
  };
  setTimeout(next, 1700);
})();
