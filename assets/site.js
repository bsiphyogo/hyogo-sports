// 共通スクリプト：スマホメニュー、スクロール時のヘッダー、表示アニメーション
(function () {
  var root = document.documentElement;
  root.classList.add('js');

  var btn = document.querySelector('.menu-btn');
  var drawer = document.querySelector('.drawer');
  function closeMenu() {
    document.body.classList.remove('menu-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }
  if (btn && drawer) {
    btn.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer || e.target.closest('a')) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  var header = document.querySelector('.site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }
})();

// 予約の受付状態を予約システムから読み取り、「申込状況」「受付締切」の表示を自動で切り替える
// （予約システムのURLを変えたときは、ここと yoyaku.html の API_URL の2か所を書き換えます）
(function () {
  var API_URL = 'https://script.google.com/macros/s/AKfycbwdE0uSTQRQcLgPBNraH-ol_duameRipegYvxBc3eF5ejymhe55zfR9KQbCg7A7VopC7A/exec';
  if (!document.querySelector('.js-status') || !window.fetch) return;
  function all(sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); }
  fetch(API_URL, { method: 'POST', credentials: 'omit', redirect: 'follow',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ fn: 'getPublicInfo', args: [] }) })
    .then(function (r) { return r.json(); })
    .then(function (j) {
      if (!j.ok) return;
      var d = j.result;
      var map = {
        open:    ['受付中', '下の「検診を予約する」からお申し込みください。定員に達し次第、受付を終了します。', 'open'],
        full:    ['受付終了', '定員に達したため、受付を終了しました。キャンセルが出た場合は再び予約できます。', 'closed'],
        ended:   ['受付終了', '受付期間は終了しました。', 'closed'],
        before:  ['受付開始前', d.start ? '受付開始：' + d.start : '受付開始までお待ちください。', ''],
        stopped: ['受付準備中', '受付開始までお待ちください。開始後は下の「検診を予約する」からお申し込みいただけます。', '']
      };
      var m = map[d.status] || map.stopped;
      all('.js-status', function (c) {
        c.textContent = m[0];
        c.classList.toggle('is-open', m[2] === 'open');
        c.classList.toggle('is-closed', m[2] === 'closed');
      });
      all('.js-status-note', function (n) { n.textContent = m[1]; });
      if (d.deadline) {
        all('.js-deadline', function (n) { n.textContent = d.deadline; });
        all('.js-deadline-wrap', function (n) { n.hidden = false; });
      }
      all('.js-open-banner', function (n) { n.hidden = d.status !== 'open'; });
    })
    .catch(function () { /* 読み取れないときは初期表示のまま */ });
})();

