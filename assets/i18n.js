/* Hitch Interactive — bilingual EN/中文 + news carousel
   Language rule: always English on load, no saved preference (manual toggle lasts for the page only). */
(function () {
  // 默认一律英文, 不识别浏览器语言, 也不记偏好; 点 EN / 中文 只在当前页面有效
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
    applyLang('en');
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
