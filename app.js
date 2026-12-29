// Главная: фото профиля и обложка ролика из Instagram, фоновые видео.
// Свежие ссылки на картинки кладёт сборщик в ветку data (живут недолго, поэтому не храним их в вёрстке).
const LIVE_URL = 'https://raw.githubusercontent.com/antonnikovigor-bit/instagram/data/public.json';
// Картинки пропускаем только с доменов Instagram/Facebook
const safeImg = (u) => { try { const x = new URL(u); return x.protocol === 'https:' && /\.(cdninstagram\.com|fbcdn\.net)$/.test(x.hostname) ? u : ''; } catch { return ''; } };
const swapImg = (el, url) => {
  if (!el || !url) return;
  const im = new Image(); im.referrerPolicy = 'no-referrer'; im.alt = '';
  im.onload = () => el.replaceWith(im); im.src = url;
};
fetch(LIVE_URL + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' })
  .then((r) => (r.ok ? r.json() : null))
  .then((d) => {
    swapImg(document.querySelector('#who .ph'), safeImg(d?.profile?.picture));
    const box = document.getElementById('reel');
    if (box) swapImg(box.querySelector('a img'), safeImg((d?.reels || []).find((r) => (r.permalink || '').includes(box.dataset.reel))?.thumb));
  }).catch(() => {});

// Медленная сеть: экономия трафика, 2G/3G или канал меньше 1,5 Мбит/с - видео не грузим, остаётся лёгкая обложка
const SLOW_NET = (() => {
  const c = navigator.connection;
  if (!c) return false;
  return !!c.saveData || /(^|-)(2g|3g)$/.test(c.effectiveType || '') || (c.downlink > 0 && c.downlink < 1.5);
})();

// Фоновые видео: файл подключается только когда блок рядом с экраном; на телефоне - облегчённая версия.
// Если ролик не начал играть за 6 с - загрузку бросаем, остаётся обложка.
(() => {
  const vids = [...document.querySelectorAll('video[data-autoplay]')];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!vids.length || reduce || SLOW_NET || !('IntersectionObserver' in window)) return;
  const small = matchMedia('(max-width: 760px)').matches;
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    const v = e.target;
    if (v.dataset.dead) return;
    if (e.isIntersecting) {
      if (!v.getAttribute('src')) {
        v.src = (small && v.dataset.srcSm) || v.dataset.src;
        v.preload = 'auto';
        const giveUp = setTimeout(() => { if (v.readyState >= 3) return; v.dataset.dead = '1'; v.pause(); v.removeAttribute('src'); v.load(); io.unobserve(v); }, 6000);
        v.addEventListener('playing', () => clearTimeout(giveUp), { once: true });
      }
      v.play().catch(() => {});
    } else v.pause();
  }), { rootMargin: '200px 0px' });
  vids.forEach((v) => io.observe(v));
})();
