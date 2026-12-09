// Small enhancements: contents highlighting, "On this day", search page.
(function () {
  // Load the in-page editor when editor tools are on
  var loadEditor = function () {
    if (document.getElementById('eb-editor-js')) return;
    var sc = document.createElement('script'); sc.id = 'eb-editor-js'; sc.src = (window.EB_BASE || '/') + 'assets/editor.js'; document.body.appendChild(sc);
  };
  if (document.documentElement.classList.contains('admin')) loadEditor();

  // Editor tools switch (remembered per browser)
  var root = document.documentElement;
  var toggle = document.getElementById('admin-toggle');
  var state = document.getElementById('admin-state');
  var paint = function () {
    var on = root.classList.contains('admin');
    if (state) state.innerHTML = 'Editor tools are <b>' + (on ? 'on' : 'off') + '</b> on this device.';
    if (toggle) toggle.textContent = on ? 'Turn editor tools off' : 'Turn editor tools on';
  };
  if (toggle) {
    paint();
    toggle.addEventListener('click', function () {
      var on = !root.classList.contains('admin');
      root.classList.toggle('admin', on);
      try { on ? localStorage.setItem('eb-admin', '1') : localStorage.removeItem('eb-admin'); } catch (e) {}
      paint();
      if (on) loadEditor();
    });
  }

  // Copy-prompt buttons
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button.copy');
    if (!b) return;
    var text = b.getAttribute('data-copy');
    var done = function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy prompt'; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt('Copy the prompt:', text); });
    else window.prompt('Copy the prompt:', text);
  });

  // On narrow screens, tuck the contents box under the article heading, closed.
  var toc = document.querySelector('.toc');
  if (toc && window.matchMedia('(max-width: 900px)').matches) {
    var body = document.querySelector('.article-body');
    if (body) { body.parentNode.insertBefore(toc, body); toc.querySelector('details').open = false; }
  }

  // Highlight the section being read in the contents rail.
  var links = document.querySelectorAll('.toc a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {};
    links.forEach(function (a) { map[decodeURIComponent(a.getAttribute('href').slice(1))] = a; });
    var heads = document.querySelectorAll('.article-body h2[id], .article-body h3[id]');
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting && map[e.target.id]) {
          links.forEach(function (l) { l.classList.remove('active'); });
          map[e.target.id].classList.add('active');
        }
      });
    }, { rootMargin: '0px 0px -70% 0px' });
    heads.forEach(function (h) { obs.observe(h); });
  }

  // On this day: show today's anniversaries, or the next ones coming up.
  var otd = document.getElementById('otd');
  if (otd) {
    var events = {};
    try { events = JSON.parse(document.getElementById('otd-data').textContent) || {}; } catch (e) {}
    var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    var now = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var keyFor = function (d) { return pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
    var label = function (k) { var p = k.split('-'); return +p[1] + ' ' + months[+p[0] - 1]; };
    var key = keyFor(now), note = '';
    if (!events[key]) {
      for (var i = 1; i <= 366; i++) {
        var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        if (events[keyFor(d)]) { key = keyFor(d); note = 'Nothing is recorded for today. The next anniversary is:'; break; }
      }
    }
    var list = events[key] || [];
    otd.innerHTML = (note ? '<p class="otd-note">' + note + '</p>' : '') +
      '<p class="otd-date">' + label(key) + '</p><ul>' + list.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ul>';
  }

  // Footnote previews: hovering or focusing a reference shows its note
  var tip = null;
  var hideTip = function () { if (tip) { tip.remove(); tip = null; } };
  var showTip = function (a) {
    var id = decodeURIComponent((a.getAttribute('href') || '').slice(1));
    var li = id && document.getElementById(id);
    if (!li) return;
    hideTip();
    tip = document.createElement('div'); tip.className = 'fn-tip'; tip.setAttribute('role', 'tooltip');
    tip.innerHTML = li.innerHTML;
    tip.querySelectorAll('.footnote-backref').forEach(function (b) { b.remove(); });
    document.body.appendChild(tip);
    var r = a.getBoundingClientRect();
    var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - tip.offsetWidth - 12);
    tip.style.left = Math.max(8, left) + 'px'; tip.style.top = (window.scrollY + r.bottom + 6) + 'px';
  };
  document.querySelectorAll('.footnote-ref a').forEach(function (a) {
    a.addEventListener('mouseenter', function () { showTip(a); });
    a.addEventListener('focus', function () { showTip(a); });
    a.addEventListener('mouseleave', hideTip);
    a.addEventListener('blur', hideTip);
  });

  // Archive documents: optional long s, as printed before about 1800
  var longs = document.querySelector('.longs-toggle');
  if (longs) {
    var body = document.querySelector('.doc-body');
    var nodes = [];
    var walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) nodes.push({ n: walk.currentNode, t: walk.currentNode.nodeValue });
    var toLong = function (t) { return t.replace(/s(?=[a-z])/g, function (m, i, str) { var next = str[i + 1], prev = str[i - 1]; return (next === 'f' || next === 'b' || next === 'k' || prev === 'f') ? 's' : '\u017f'; }); };
    var apply = function (on) {
      nodes.forEach(function (x) { x.n.nodeValue = on ? toLong(x.t) : x.t; });
      longs.setAttribute('aria-pressed', on ? 'true' : 'false');
      longs.textContent = on ? 'Modern s' : 'Show long \u017f';
      try { on ? localStorage.setItem('eb-longs', '1') : localStorage.removeItem('eb-longs'); } catch (e) {}
    };
    var saved = false; try { saved = localStorage.getItem('eb-longs') === '1'; } catch (e) {}
    if (saved) apply(true);
    longs.addEventListener('click', function () { apply(longs.getAttribute('aria-pressed') !== 'true'); });
  }

  // Search page: Pagefind UI, prefilled from ?q=
  var results = document.getElementById('search-results');
  if (results) {
    var start = function () {
      if (!window.PagefindUI) return setTimeout(start, 50);
      var ui = new PagefindUI({ element: '#search-results', showSubResults: true, showImages: false, resetStyles: false, translations: { placeholder: 'Search the encyclopaedia', zero_results: 'No articles mention [SEARCH_TERM] yet.' } });
      var q = new URLSearchParams(location.search).get('q');
      if (q) { ui.triggerSearch(q); var box = document.getElementById('q'); if (box) box.value = q; }
    };
    start();
  }
})();

// Light/dark switch in the masthead. Light is the default; the choice is saved per browser.
(function () {
  const btn = document.querySelector('.theme-toggle');
  if (!btn) return;
  const moon = '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>';
  const sun = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';
  const paint = () => {
    const dark = document.documentElement.dataset.theme === 'dark';
    btn.setAttribute('aria-pressed', String(dark));
    btn.querySelector('svg').innerHTML = dark ? sun : moon;
    btn.querySelector('span').textContent = dark ? 'Light' : 'Dark';
    btn.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
  };
  btn.addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme !== 'dark';
    if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
    try { localStorage.setItem('eb-theme', dark ? 'dark' : 'light'); } catch (e) {}
    paint();
  });
  paint();
})();

// Media viewer: click any picture to see it large with its caption, credit and download links.
(function () {
  const BASE = window.EB_BASE || '/';
  const links = () => [...document.querySelectorAll('main a.media-link')].filter((a) => !a.closest('.eb-sheet, .eb-editor, .eb-preview'));
  if (!document.querySelector('main a.media-link')) return;
  let data = null, list = [], idx = 0, lastFocus = null, view = null;
  const loadData = () => data ? Promise.resolve(data) : fetch(BASE + 'data/media.json').then((r) => r.json()).then((d) => (data = d)).catch(() => (data = {}));
  const icon = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I = {
    close: icon('<path d="M6 6l12 12M18 6L6 18"/>'),
    full: icon('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),
    prev: icon('<path d="M15 5l-7 7 7 7"/>'), next: icon('<path d="M9 5l7 7-7 7"/>'),
    down: icon('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'), share: icon('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'),
  };
  function build() {
    view = document.createElement('div');
    view.className = 'mv'; view.hidden = true;
    view.setAttribute('role', 'dialog'); view.setAttribute('aria-modal', 'true'); view.setAttribute('aria-label', 'Media viewer');
    view.innerHTML = `<div class="mv-top"><span class="mv-count"></span><button type="button" class="mv-btn mv-close" aria-label="Close">${I.close}</button><button type="button" class="mv-btn mv-full" aria-label="Full screen">${I.full}</button></div>
      <div class="mv-stage"><img alt=""></div>
      <button type="button" class="mv-nav mv-prev" aria-label="Previous image">${I.prev}</button><button type="button" class="mv-nav mv-next" aria-label="Next image">${I.next}</button>
      <div class="mv-panel"><div class="mv-info"><p class="mv-title"></p><p class="mv-desc"></p><p class="mv-credit"></p></div>
      <div class="mv-actions"><a class="mv-more btn">More details</a><a class="mv-btn mv-dl" aria-label="Download original" title="Download original" download>${I.down}</a><button type="button" class="mv-btn mv-share" aria-label="Copy link to this image" title="Copy link to this image">${I.share}</button><span class="mv-toast" role="status"></span></div></div>`;
    document.body.appendChild(view);
    view.querySelector('.mv-close').onclick = close;
    view.querySelector('.mv-prev').onclick = () => go(-1);
    view.querySelector('.mv-next').onclick = () => go(1);
    view.querySelector('.mv-full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : view.requestFullscreen && view.requestFullscreen();
    view.querySelector('.mv-stage').onclick = (e) => { if (e.target.tagName !== 'IMG') close(); };
    view.querySelector('.mv-share').onclick = () => {
      const t = view.querySelector('.mv-toast');
      navigator.clipboard.writeText(location.href).then(() => { t.textContent = 'Link copied'; }, () => { t.textContent = location.href; });
      setTimeout(() => { t.textContent = ''; }, 2000);
    };
    view.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        const f = [...view.querySelectorAll('button, a[href]')].filter((el) => el.offsetParent !== null);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }
  function show(i) {
    idx = (i + list.length) % list.length;
    const a = list[idx], file = a.dataset.file, img = a.querySelector('img');
    const cap = a.closest('figure') && a.closest('figure').querySelector('figcaption');
    const m = (data && data[file]) || {};
    const st = view.querySelector('.mv-stage img');
    st.src = img.currentSrc || img.src; st.alt = img.alt;
    view.querySelector('.mv-count').textContent = list.length > 1 ? `${idx + 1} / ${list.length}` : '';
    view.querySelector('.mv-title').innerHTML = cap ? cap.innerHTML : (m.description || file);
    const desc = m.description && cap && cap.textContent.trim().length < 30 ? m.description : '';
    view.querySelector('.mv-desc').innerHTML = desc; view.querySelector('.mv-desc').hidden = !desc;
    const credit = [m.author && `By ${m.author}`, m.licence, m.w && `${m.w.toLocaleString('en-GB')} × ${m.h.toLocaleString('en-GB')} px, ${m.size}`].filter(Boolean).join(' · ');
    view.querySelector('.mv-credit').innerHTML = credit; view.querySelector('.mv-credit').hidden = !credit;
    view.querySelector('.mv-more').href = m.url || a.href;
    const dl = view.querySelector('.mv-dl'); dl.href = img.src; dl.setAttribute('download', file);
    view.querySelectorAll('.mv-nav').forEach((b) => { b.hidden = list.length < 2; });
    history.replaceState(null, '', `${location.pathname}${location.search}#/media/File:${encodeURIComponent(file)}`);
  }
  function go(d) { show(idx + d); }
  function open(a) {
    if (!view) build();
    list = links(); lastFocus = document.activeElement;
    view.hidden = false; document.documentElement.classList.add('mv-open');
    loadData().then(() => show(list.indexOf(a)));
    show(list.indexOf(a));
    view.querySelector('.mv-close').focus();
  }
  function close() {
    if (!view || view.hidden) return;
    if (document.fullscreenElement) document.exitFullscreen();
    view.hidden = true; document.documentElement.classList.remove('mv-open');
    history.replaceState(null, '', location.pathname + location.search);
    if (lastFocus) lastFocus.focus();
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a.media-link');
    if (!a) return;
    if (a.closest('.eb-preview')) { e.preventDefault(); return; } // don't leave the editor
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    if (!links().includes(a)) return;
    e.preventDefault(); open(a);
  });
  const fromHash = () => {
    const m = location.hash.match(/^#\/media\/File:(.+)$/);
    if (!m) return;
    const a = links().find((x) => x.dataset.file === decodeURIComponent(m[1]));
    if (a) open(a);
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
