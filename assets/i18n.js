/* Hitch Interactive — bilingual EN/中文 + news carousel
   Language rule: manual choice (saved) > browser locale zh-CN > timezone China mainland > English. */
(function () {
  function detectLang() {
    try {
      var saved = localStorage.getItem('hitch-lang');
      if (saved === 'zh' || saved === 'en') return saved;
    } catch (e) {}
    var nav = (navigator.languages || [navigator.language || '']).join(',').toLowerCase();
    if (nav.indexOf('zh-cn') >= 0 || nav.indexOf('zh-hans') >= 0) return 'zh';
    try {
      var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz === 'Asia/Shanghai' || tz === 'Asia/Urumqi' || tz === 'Asia/Chongqing' || tz === 'Asia/Harbin') return 'zh';
    } catch (e) {}
    return 'en';
  }

  function applyLang(lang) {
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    var nodes = document.querySelectorAll('[data-zh]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.hasAttribute('data-en')) el.setAttribute('data-en', el.innerHTML);
      el.innerHTML = lang === 'zh' ? el.getAttribute('data-zh') : el.getAttribute('data-en');
    }
    var btn = document.getElementById('langToggle');
    if (btn) btn.textContent = lang === 'zh' ? 'EN' : '中文';
    try { localStorage.setItem('hitch-lang', lang); } catch (e) {}
    window.__hitchLang = lang;
  }

  window.toggleLang = function () {
    applyLang(window.__hitchLang === 'zh' ? 'en' : 'zh');
  };

  // 手机页头的菜单按钮: 展开 / 收起导航; 点了导航里的链接或按 Esc 就收起
  function setMenu(open) {
    var h = document.querySelector('header'), btn = document.querySelector('.menubtn');
    if (!h || !btn) return;
    h.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  window.toggleMenu = function () {
    var h = document.querySelector('header');
    setMenu(!(h && h.classList.contains('menu-open')));
  };

  document.addEventListener('DOMContentLoaded', function () {
    applyLang(detectLang());
    var links = document.querySelectorAll('header nav a');
    for (var i = 0; i < links.length; i++) links[i].addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    var track = document.getElementById('newsTrack');
    if (track) {
      var prev = document.getElementById('newsPrev'), next = document.getElementById('newsNext');
      function step() {
        var card = track.querySelector('.news-card');
        return card ? card.getBoundingClientRect().width + 20 : 340;
      }
      if (prev) prev.addEventListener('click', function () { track.scrollBy({ left: -step(), behavior: 'smooth' }); });
      if (next) next.addEventListener('click', function () { track.scrollBy({ left: step(), behavior: 'smooth' }); });
    }
  });
})();
