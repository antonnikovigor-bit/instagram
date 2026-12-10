/* Яндекс Метрика: посещения, время на сайте, карта кликов и скролла, Вебвизор.
   Подключается на всех страницах сайта одной строкой: <script src="/metrika.js" defer></script>
   Цели (создать в Метрике как «JavaScript-событие» с этими идентификаторами):
   to_anketa - клик «Участвовать» / переход в анкету
   anketa_lead - в анкете оставили контакт
   anketa_submit - анкета отправлена целиком
   whatsapp, kaspi, instagram, litres - клики по внешним ссылкам */
(function () {
  var ID = 114986988; // номер счётчика
  if (!ID) return;
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    for (var j = 0; j < document.scripts.length; j++) { if (document.scripts[j].src === r) return; }
    k = e.createElement(t); a = e.getElementsByTagName(t)[0]; k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=' + ID, 'ym');
  ym(ID, 'init', { ssr: true, webvisor: true, clickmap: true, referrer: document.referrer, url: location.href, accurateTrackBounce: true, trackLinks: true });

  function goal(name, params) { try { ym(ID, 'reachGoal', name, params); } catch (e) {} }
  window.ymGoal = goal;
  // Параметр визита: шаг анкеты, до которого дошёл человек (отчёт «Параметры визитов»)
  window.ymStep = function (step) { try { ym(ID, 'params', { anketa_step: step }); } catch (e) {} };

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a');
    if (!a || !a.href) return;
    var h = a.href;
    if (/\/chas\/?(\?|#|$)/.test(h) && location.pathname.indexOf('/chas') !== 0) goal('to_anketa');
    else if (h.indexOf('wa.me') > -1) goal('whatsapp');
    else if (h.indexOf('kaspi') > -1) goal('kaspi');
    else if (h.indexOf('instagram.com') > -1) goal('instagram');
    else if (h.indexOf('litres.ru') > -1) goal('litres');
  }, true);

  // Вебвизор не записывает, что человек печатает в полях анкеты (имя, телефон)
  function hideInputs(root) {
    var els = (root || document).querySelectorAll('input, textarea');
    for (var i = 0; i < els.length; i++) els[i].classList.add('ym-disable-keys');
  }
  if (window.MutationObserver) {
    new MutationObserver(function () { hideInputs(); }).observe(document.documentElement, { childList: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', function () { hideInputs(); });
})();
