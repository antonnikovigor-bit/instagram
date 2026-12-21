/* «Час для себя»: страница мини-приложения (этап 1).
   Заставка показывается не чаще раза в день (по локальной дате, localStorage).
   Работает и в Telegram (telegram-web-app.js), и в обычном браузере. Личных данных не читает. */
(function () {
  var BOT = 'https://t.me/riley_5am_bot';
  var KEY = 'chas_intro_day';
  var tg = window.Telegram && window.Telegram.WebApp;
  var inTg = !!(tg && tg.initData);

  var intro = document.getElementById('intro');
  var video = document.getElementById('introVideo');
  var skipBtn = document.getElementById('skip');
  var playBtn = document.getElementById('play');
  var again = document.getElementById('again');
  var toBot = document.getElementById('toBot');

  function today() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function seenToday() { try { return localStorage.getItem(KEY) === today(); } catch (e) { return false; } }
  function markSeen() { try { localStorage.setItem(KEY, today()); } catch (e) {} }
  function goal(name) { if (window.ymGoal) window.ymGoal(name); }

  if (inTg) {
    try {
      tg.ready();
      tg.expand();
      if (tg.isVersionAtLeast && tg.isVersionAtLeast('6.1')) {
        tg.setHeaderColor('#16112b');
        tg.setBackgroundColor('#16112b');
      }
      if (tg.isVersionAtLeast && tg.isVersionAtLeast('7.7') && tg.disableVerticalSwipes) tg.disableVerticalSwipes();
    } catch (e) {}
  }

  var closing = false;
  function closeIntro(how) {
    if (closing || intro.hidden) return;
    closing = true;
    markSeen();
    goal(how === 'skip' ? 'chas_app_intro_skip' : 'chas_app_intro_end');
    intro.classList.add('out');
    setTimeout(function () {
      intro.hidden = true;
      intro.classList.remove('out');
      video.pause();
      closing = false;
    }, 600);
  }

  function tryPlay() {
    playBtn.hidden = true;
    var p = video.play();
    if (p && p.catch) p.catch(function () { playBtn.hidden = false; }); // автозапуск запрещён (режим энергосбережения и т.п.)
  }

  function openIntro() {
    video.muted = true;
    video.currentTime = 0;
    intro.hidden = false;
    tryPlay();
  }

  video.addEventListener('ended', function () { closeIntro('end'); });
  video.addEventListener('error', function () { closeIntro('error'); });
  skipBtn.addEventListener('click', function () { closeIntro('skip'); });
  playBtn.addEventListener('click', tryPlay);
  again.addEventListener('click', openIntro);

  toBot.addEventListener('click', function (e) {
    goal('chas_app_to_bot');
    if (inTg && tg.openTelegramLink) {
      e.preventDefault();
      tg.openTelegramLink(BOT);
    }
  });

  // Фоновые кадры: играет только тот, что на экране (экономит трафик и батарею)
  var bgs = document.querySelectorAll('video.bg');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduce && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && intro.hidden) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
        else v.pause();
      });
    }, { threshold: 0.25 });
    bgs.forEach(function (v) { io.observe(v); });
    // когда заставка закрылась, запустить видимый кадр
    new MutationObserver(function () {
      if (!intro.hidden) return;
      bgs.forEach(function (v) {
        var r = v.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      });
    }).observe(intro, { attributes: true, attributeFilter: ['hidden'] });
  }

  if (seenToday()) { video.pause(); intro.hidden = true; } else { tryPlay(); }
})();
