(function () {
  'use strict';
  var root = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };

  var toggle = $('[data-theme-toggle]');
  toggle.addEventListener('click', function () {
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  var menu = $('[data-menu]'), nav = $('#site-nav');
  menu.addEventListener('click', function () {
    menu.setAttribute('aria-expanded', String(nav.classList.toggle('open')));
  });

  // "Go back" returns to the list the reader came from.
  var back = $('[data-back]');
  if (back) back.addEventListener('click', function (e) {
    if (document.referrer.indexOf(location.origin) === 0 && history.length > 1) { e.preventDefault(); history.back(); }
  });

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a.popup');
    if (link && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      var d = document.createElement('dialog'), img = new Image();
      d.className = 'viewer'; img.src = link.href; img.alt = ($('img', link) || {}).alt || '';
      d.append(img); document.body.append(d); d.showModal();
      d.addEventListener('click', function () { d.close(); });
      d.addEventListener('close', function () { d.remove(); });
      return;
    }
    var copy = e.target.closest('.code-header button');
    if (copy) {
      var box = copy.closest('.highlighter-rouge, figure');
      var code = $('.rouge-code', box) || $('code', box);
      navigator.clipboard.writeText(code.innerText).then(function () {
        copy.classList.add('done'); setTimeout(function () { copy.classList.remove('done'); }, 1500);
      });
    }
  });

  // Table of contents, folded, for posts with several headings.
  var prose = $('.post .prose');
  if (prose) {
    var heads = [].slice.call(prose.querySelectorAll('h2[id], h3[id]')).filter(function (h) { return h.textContent.trim(); });
    if (heads.length >= 3) {
      var toc = document.createElement('details'), ul = document.createElement('ul'), sum = document.createElement('summary');
      toc.className = 'toc'; sum.textContent = 'Table of contents';
      heads.forEach(function (h) {
        var li = document.createElement('li'), a = document.createElement('a');
        a.href = '#' + h.id; a.textContent = h.textContent.trim();
        if (h.tagName === 'H3') li.className = 'sub';
        li.append(a); ul.append(li);
      });
      toc.append(sum, ul); prose.prepend(toc);
    }
  }

  // Search page
  var input = $('[data-search]');
  if (input) {
    var out = $('[data-search-results]'), status = $('[data-search-status]'), data = null, timer;
    var mark = function (el, text, words) {
      var low = text.toLowerCase(), i = 0;
      while (i < text.length) {
        var at = -1, len = 0;
        words.forEach(function (w) { var p = low.indexOf(w, i); if (p > -1 && (at < 0 || p < at)) { at = p; len = w.length; } });
        if (at < 0) break;
        el.append(text.slice(i, at)); var m = document.createElement('mark'); m.textContent = text.slice(at, at + len); el.append(m); i = at + len;
      }
      el.append(text.slice(i));
    };
    var run = function () {
      var q = input.value.trim().toLowerCase(), words = q.split(/\s+/).filter(Boolean);
      out.textContent = ''; status.textContent = '';
      history.replaceState(null, '', q ? '?q=' + encodeURIComponent(input.value.trim()) : location.pathname);
      if (!words.length || !data) return;
      var hits = data.map(function (p) {
        var score = 0;
        var ok = words.every(function (w) {
          var s = (p.t.indexOf(w) > -1 ? 10 : 0) + (p.g.indexOf(w) > -1 ? 5 : 0) + (p.c.indexOf(w) > -1 ? 1 : 0);
          score += s; return s;
        });
        return ok ? { p: p, s: score } : null;
      }).filter(Boolean).sort(function (a, b) { return b.s - a.s; });
      status.textContent = hits.length ? hits.length + ' found' + (hits.length > 40 ? ', showing the best 40' : '') : 'No posts match.';
      hits.slice(0, 40).forEach(function (h) {
        var li = document.createElement('li'), a = document.createElement('a'), m = document.createElement('p'), s = document.createElement('p');
        li.className = 'post-item'; a.className = 'post-item-title'; m.className = 'post-item-meta'; s.className = 'post-item-summary';
        a.href = h.p.url; mark(a, h.p.title, words); m.textContent = h.p.date;
        var at = Math.max(0, h.p.c.indexOf(words[0]) - 50); mark(s, (at ? '…' : '') + h.p.content.slice(at, at + 160) + '…', words);
        li.append(a, m, s); out.append(li);
      });
    };
    status.textContent = 'Loading…';
    fetch(input.dataset.search).then(function (r) { return r.json(); }).then(function (rows) {
      var box = document.createElement('textarea');
      var plain = function (t) { box.innerHTML = t; return box.value; };
      data = rows.map(function (r) {
        r.title = plain(r.title); r.content = plain(r.content);
        return { title: r.title, url: r.url, date: String(r.date).slice(0, 10), content: r.content, t: r.title.toLowerCase(), g: (r.tags + ' ' + r.categories).toLowerCase(), c: r.content.toLowerCase() };
      });
      status.textContent = ''; run();
    }).catch(function () { status.textContent = 'Search could not load. Reload the page to try again.'; });
    input.value = new URLSearchParams(location.search).get('q') || '';
    input.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(run, 120); });
  }
})();
