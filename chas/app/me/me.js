/* «Час для себя»: кабинет участника (прототип этапа 2).
   Сейчас берёт пример из demo.json. На этапе 2 данные придут из воркера: GET /api/chas/me
   с Telegram.WebApp.initData в заголовке, только своя запись. Все строки из данных вставляются через esc(). */
(function () {
  var BOT = 'https://t.me/riley_5am_bot';
  var tg = window.Telegram && window.Telegram.WebApp;
  var inTg = !!(tg && tg.initData);
  if (inTg) { try { tg.ready(); tg.expand(); if (tg.isVersionAtLeast('6.1')) { tg.setHeaderColor('#0b0a09'); tg.setBackgroundColor('#0b0a09'); } } catch (e) {} }

  var $ = function (id) { return document.getElementById(id); };
  var view = $('view'), topIn = $('topIn'), topVideo = $('topVideo'), sheet = $('sheet'), sheetBody = $('sheetBody');
  var D, me, days;

  var SCENES = { today: 'hero-meditation', sleep: 'hero-dawn', path: 'hero-reading', rhythm: 'hero-run' };
  var MONTHS = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var WD = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
  var WD_SHORT = ['пн','вт','ср','чт','пт','сб','вс'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function parseDate(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function hm(min) { if (min == null) return '—'; var h = Math.floor(min / 60), m = Math.round(min % 60); if (m === 60) { h++; m = 0; } return h + ':' + (m < 10 ? '0' : '') + m; }
  function toMin(t) { var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  // среднее время отбоя: время после полудня считаем «вчера», чтобы 23:50 и 00:10 усреднялись правильно
  function avgClock(list) {
    var v = list.filter(Boolean).map(function (t) { var m = toMin(t); return m < 720 ? m + 1440 : m; });
    if (!v.length) return '—';
    var a = Math.round(v.reduce(function (s, x) { return s + x; }, 0) / v.length) % 1440;
    var h = Math.floor(a / 60), m = a % 60; return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function avg(list) { var v = list.filter(function (x) { return x != null; }); return v.length ? v.reduce(function (s, x) { return s + x; }, 0) / v.length : null; }
  function plural(n, a, b, c) { var m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? a : (m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? b : c); }
  function dayLong(d) { return d.getDate() + ' ' + MONTHS[d.getMonth()] + ', ' + WD[d.getDay()]; }
  function greet() { var h = new Date().getHours(); return h < 5 ? 'Доброй ночи' : h < 12 ? 'Доброе утро' : h < 18 ? 'Добрый день' : 'Добрый вечер'; }

  function setTop(tab, html) {
    var name = SCENES[tab];
    if (topVideo.dataset.scene !== name) {
      topVideo.dataset.scene = name;
      topVideo.className = 'bg ' + name;
      topVideo.poster = '/video/' + name + '.jpg';
      topVideo.src = '/video/' + name + '.mp4';
      var p = topVideo.play(); if (p && p.catch) p.catch(function () {});
    }
    topIn.innerHTML = html;
  }

  function doneCount() { return days.filter(function (d) { return d.status === 'done'; }).length; }

  /* ---------- Сегодня ---------- */
  function renderToday() {
    var total = D.stream.days_total, done = doneCount();
    var wk = me.weeks[me.weeks.length - 1];
    var dots = '';
    for (var i = 0; i < total; i++) {
      var d = days[i], cls = d ? d.status : '';
      if (i === me.day - 1) cls += ' today';
      dots += '<i class="' + cls + '"></i>';
    }
    var segs = ''; for (var j = 0; j < wk.of; j++) segs += '<i class="' + (j < wk.done ? 'on' : '') + '"></i>';
    var g = me.stream_goal;
    setTop('today',
      '<p class="kicker">День ' + me.day + ' из ' + total + ' · ритм ' + esc(me.rhythm) + '</p>' +
      '<h1>' + greet() + ',<br>' + esc(me.first_name) + '</h1>' +
      '<p class="sub">Это твой час. Начни спокойно.</p>');
    view.innerHTML =
      '<section class="card"><div class="row"><h2>' + done + ' ' + plural(done, 'день', 'дня', 'дней') + ' из ' + total + ' твои</h2><span class="muted">серия ' + me.streak + '</span></div>' +
        '<div class="days">' + dots + '</div></section>' +
      '<section class="card"><p class="lbl">Цель потока · ' + esc(g.sphere) + '</p><div class="row"><h2>' + esc(g.text) + '</h2><span class="num gold">' + g.done + '<span class="muted" style="font-size:18px">/' + g.of + '</span></span></div>' +
        '<div class="bar"><b style="width:' + Math.round(g.done / g.of * 100) + '%"></b></div></section>' +
      '<section class="card"><p class="lbl">Цель недели ' + wk.n + '</p><div class="row"><h2>' + esc(wk.goal) + '</h2><span class="num">' + wk.done + '<span class="muted" style="font-size:18px">/' + wk.of + '</span></span></div>' +
        '<div class="segs">' + segs + '</div></section>' +
      '<section class="card"><p class="lbl">Задание дня</p><h2>' + esc(me.task_today.title) + '</h2><p class="muted" style="margin:6px 0 0">' + esc(me.task_today.note) + '</p></section>';
  }

  /* ---------- Сон ---------- */
  function weekSlices() {
    var out = [];
    for (var s = 0; s < days.length; s += 7) out.push(days.slice(s, s + 7));
    return out;
  }
  function renderSleep() {
    var last7 = days.slice(-7);
    var weeks = weekSlices();
    var thisW = avg(last7.map(function (d) { return d.sleep_min; }));
    var prev = days.slice(-14, -7);
    var prevW = avg(prev.map(function (d) { return d.sleep_min; }));
    var diff = thisW != null && prevW != null ? Math.round(thisW - prevW) : null;
    var withSleep = days.filter(function (d) { return d.sleep_min != null; });
    var best = withSleep.reduce(function (b, d) { return !b || d.sleep_min > b.sleep_min ? d : b; }, null);
    var max = Math.max.apply(null, withSleep.map(function (d) { return d.sleep_min; }).concat([480]));
    var min = 240;
    var bars = last7.map(function (d) {
      var wd = WD_SHORT[(parseDate(d.date).getDay() + 6) % 7];
      if (d.sleep_min == null) return '<div class="none"><em>—</em><b style="height:40%"></b><span>' + wd + '</span></div>';
      var h = Math.max(8, Math.round((d.sleep_min - min) / (max - min) * 100));
      return '<div class="' + (best && d.date === best.date ? 'best' : '') + '"><em>' + hm(d.sleep_min) + '</em><b style="height:' + h + '%"></b><span>' + wd + '</span></div>';
    }).join('');
    var wmax = 480;
    var cmp = weeks.map(function (w, i) {
      var a = avg(w.map(function (d) { return d.sleep_min; }));
      var cur = i === weeks.length - 1;
      return '<div class="r' + (cur ? ' me' : '') + '"><span class="muted">Неделя ' + (i + 1) + '</span><span class="t"><b style="width:' + (a ? Math.round(a / wmax * 100) : 0) + '%"></b></span><span>' + hm(a) + '</span></div>';
    }).join('');
    setTop('sleep',
      '<p class="kicker">Мой сон · последние 7 ночей</p>' +
      '<p class="big">' + hm(thisW) + '</p>' +
      '<p class="sub">' + (diff == null ? 'в среднем за ночь' : (diff >= 0 ? '+' : '−') + Math.abs(diff) + ' мин к прошлой неделе') + '</p>');
    view.innerHTML =
      '<section class="card"><h2>Семь ночей</h2><div class="chart">' + bars + '</div></section>' +
      '<div class="two"><section class="card"><p class="lbl">Засыпаю</p><p class="num" style="margin:0">' + avgClock(last7.map(function (d) { return d.bed; })) + '</p></section>' +
        '<section class="card"><p class="lbl">Встречаю утро</p><p class="num gold" style="margin:0">' + avgClock(last7.map(function (d) { return d.wake; })) + '</p></section></div>' +
      (best ? '<button type="button" class="card" data-day="' + esc(best.date) + '" style="text-align:left;width:100%"><p class="lbl">Лучшая ночь потока</p><div class="row"><h2>' + dayLong(parseDate(best.date)) + '</h2><span class="num gold">' + hm(best.sleep_min) + '</span></div>' +
        '<p class="muted" style="margin:6px 0 0">Лёг ' + esc(best.bed) + ', встал ' + esc(best.wake) + '. Нажми, чтобы открыть день</p></button>' : '') +
      '<section class="card"><h2>Неделя к неделе</h2><div class="cmp" style="margin-top:14px">' + cmp + '</div></section>';
  }

  /* ---------- Путь ---------- */
  function renderPath() {
    var start = parseDate(D.stream.start), total = D.stream.days_total;
    var lead = (start.getDay() + 6) % 7, cells = '';
    WD_SHORT.forEach(function (w) { cells += '<span class="h">' + w + '</span>'; });
    for (var k = 0; k < lead; k++) cells += '<span></span>';
    for (var i = 0; i < total; i++) {
      var dt = new Date(start); dt.setDate(start.getDate() + i);
      var d = days[i], cls = d ? d.status : 'future';
      if (i === me.day - 1) cls += ' today';
      cells += '<button type="button" class="' + cls + '"' + (d ? ' data-day="' + esc(d.date) + '"' : ' tabindex="-1"') + ' aria-label="День ' + (i + 1) + ', ' + dayLong(dt) + '">' +
        '<b>' + dt.getDate() + '</b><small>' + (d && d.sleep_min != null ? hm(d.sleep_min) : '') + '</small></button>';
    }
    var wk = me.weeks.map(function (w, i) {
      var cur = i === me.weeks.length - 1;
      return '<div class="wk' + (cur ? ' now' : '') + '"><span class="w">Неделя ' + w.n + '</span><span>' + esc(w.goal) + '</span><span class="c">' + w.done + '/' + w.of + '</span></div>';
    }).join('');
    var done = doneCount();
    setTop('path',
      '<p class="kicker">Мой путь</p>' +
      '<h1>' + done + ' ' + plural(done, 'день', 'дня', 'дней') + ' твои</h1>' +
      '<p class="sub">Нажми на день, чтобы увидеть,<br>что ты писал в этот день</p>');
    view.innerHTML =
      '<section class="card"><div class="cal">' + cells + '</div><div class="legend"><span>отметка есть</span><span class="m">пропуск</span></div></section>' +
      '<section class="card"><p class="lbl">Цель потока</p><div class="row"><h2>' + esc(me.stream_goal.text) + '</h2><span class="num gold">' + me.stream_goal.done + '<span class="muted" style="font-size:18px">/' + me.stream_goal.of + '</span></span></div>' +
        '<div class="bar"><b style="width:' + Math.round(me.stream_goal.done / me.stream_goal.of * 100) + '%"></b></div></section>' +
      '<section class="card"><h2 style="margin-bottom:10px">Цели недель</h2><div class="weeks">' + wk + '</div></section>';
  }

  /* ---------- Ритм ---------- */
  function renderRhythm() {
    var g = D.group, last7 = days.slice(-7);
    var mySleep = avg(last7.map(function (d) { return d.sleep_min; }));
    var rows = [
      ['Сон за неделю', hm(mySleep), hm(g.sleep_week_min)],
      ['Ложусь', avgClock(last7.map(function (d) { return d.bed; })), esc(g.bedtime)],
      ['Встаю', avgClock(last7.map(function (d) { return d.wake; })), esc(g.wake)],
      ['Дней из ' + (me.day), String(doneCount()), String(g.days_done_avg)]
    ].map(function (r) { return '<div class="row" style="padding:12px 0;border-top:1px solid var(--line)"><span>' + r[0] + '</span><span><b class="gold num" style="font-size:22px">' + r[1] + '</b><span class="muted" style="display:inline-block;width:64px;text-align:right">' + r[2] + '</span></span></div>'; }).join('');
    setTop('rhythm',
      '<p class="kicker">В твоём ритме</p>' +
      '<h1>' + esc(me.rhythm) + ': ' + g.rhythm_size + ' ' + plural(g.rhythm_size, 'человек', 'человека', 'человек') + '</h1>' +
      '<p class="sub">Всего в потоке ' + g.size + ' ' + plural(g.size, 'человек', 'человека', 'человек') + '.<br>Встречаете утро вместе</p>');
    view.innerHTML =
      '<section class="card"><div class="row"><span></span><span class="muted" style="font-size:13px"><span class="gold">я</span><span style="display:inline-block;width:64px;text-align:right">поток</span></span></div>' + rows + '</section>' +
      '<section class="card" style="text-align:center;padding:26px 20px"><p class="quote">Ты не соревнуешься.<br>Ты растёшь рядом с другими.</p><p class="muted" style="font-size:13px;margin:12px 0 0">Имена других не показываем</p></section>';
  }

  /* ---------- День ---------- */
  function openDay(date) {
    var i = days.findIndex(function (d) { return d.date === date; });
    if (i < 0) return;
    var d = days[i], dt = parseDate(d.date);
    var msgs = d.messages && d.messages.length
      ? d.messages.map(function (m) { return '<div class="msg"><time>' + esc(m.t) + '</time>' + esc(m.text) + '</div>'; }).join('')
      : '<p class="muted">В этот день отметки не было.</p>';
    sheetBody.innerHTML =
      '<p class="kicker">День ' + (i + 1) + '</p><h2 id="sheetTitle" style="font-size:26px;padding-right:44px">' + dayLong(dt) + '</h2>' +
      '<div class="three" style="margin-top:16px">' +
        '<div class="card"><p class="lbl">Сон</p><p class="num">' + hm(d.sleep_min) + '</p></div>' +
        '<div class="card"><p class="lbl">Лёг</p><p class="num">' + esc(d.bed || '—') + '</p></div>' +
        '<div class="card"><p class="lbl">Встал</p><p class="num gold">' + esc(d.wake || '—') + '</p></div>' +
      '</div>' +
      '<p class="lbl" style="margin-top:18px">Задание дня</p><h3>' + esc(d.task) + '</h3>' +
      '<p class="lbl" style="margin-top:18px">Что ты писал</p>' + msgs;
    sheet.hidden = false;
    $('sheetClose').focus();
  }
  function closeDay() { sheet.hidden = true; }
  $('sheetClose').addEventListener('click', closeDay);
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeDay(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDay(); });
  view.addEventListener('click', function (e) { var b = e.target.closest('[data-day]'); if (b) openDay(b.dataset.day); });

  var RENDER = { today: renderToday, sleep: renderSleep, path: renderPath, rhythm: renderRhythm };
  function show(tab) {
    if (!RENDER[tab]) tab = 'today';
    document.querySelectorAll('#tabs button').forEach(function (b) { if (b.dataset.tab === tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
    RENDER[tab]();
    window.scrollTo(0, 0);
    if (location.hash !== '#' + tab) history.replaceState(null, '', '#' + tab);
  }
  window.addEventListener('hashchange', function () { if (D) show(location.hash.slice(1)); });
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('button[data-tab]'); if (b) show(b.dataset.tab); });

  fetch('demo.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (data) {
    D = data; me = data.me; days = me.days;
    show((location.hash || '').slice(1));
    var note = document.createElement('p'); note.className = 'demo'; note.textContent = 'Пример: имя, цели, сон и сообщения выдуманные';
    document.body.insertBefore(note, $('tabs'));
  }).catch(function () { view.innerHTML = '<p class="muted">Не удалось загрузить данные.</p>'; });

  void BOT; void inTg;
})();
