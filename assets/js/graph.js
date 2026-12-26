// Knowledge graph: each topic is one circle whose area is its number of posts.
// The timeline shows every post as its own dot.
(function () {
  'use strict';
  var data = JSON.parse(document.getElementById('kg-data').textContent);
  var box = document.querySelector('[data-kg]'), svg = box.querySelector('[data-kg-svg]'), stage = svg.parentNode;
  var tip = box.querySelector('[data-kg-tip]'), range = box.querySelector('[data-kg-range]'), now = box.querySelector('[data-kg-now]');
  var play = box.querySelector('[data-kg-play]'), panel = box.querySelector('[data-kg-panel]');
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var FALLBACK = { AI: 'ai', Robotics: 'robotics', Mechanical: 'engineering' };

  var topics = {}, list = [];
  var areaOf = {};
  data.areas.forEach(function (a) { a.topics.forEach(function (t) { areaOf[t] = a.id; }); });
  var monthIndex = function (d) { return +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1; };
  var posts = data.posts.map(function (p) {
    p[3] = (data.moves || {})[p[1]] || p[3];
    var post = { title: p[0], url: p[1], date: p[2], m: monthIndex(p[2]) };
    var t = topics[p[3]];
    if (!t) {
      t = topics[p[3]] = { name: p[3], id: slug(p[3]), area: areaOf[p[3]] || FALLBACK[p[4]] || 'engineering', posts: [], first: post.m };
      list.push(t);
    }
    post.topic = t; t.posts.push(post);
    return post;
  });
  var links = data.links.filter(function (l) { return topics[l.from] && topics[l.to]; })
    .map(function (l) { return { a: topics[l.from], b: topics[l.to], why: l.why }; });
  var M0 = posts[0].m, M1 = posts[posts.length - 1].m;
  var state = { view: 'graph', month: M1, sel: null };
  var W, H, small, unit, timer, bubbles = [];

  function slug(s) { return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, ''); }
  function el(tag, attrs, parent) {
    var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.append(e);
    return e;
  }
  function h(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function label(m) { return MONTHS[m % 12] + ' ' + Math.floor(m / 12); }

  // Several seeded layouts are tried; the one with the fewest tangled lines is kept,
  // so the map looks the same on every visit.
  function layoutGraph() {
    unit = small ? 7.2 : 10.5;
    var fs = small ? 10.5 : 13, lab = fs * 1.7, best = null;
    H = small ? Math.round(W * 2.7) : Math.round(Math.max(720, Math.min(820, W * .76)));
    var tall = H > W;
    var cx = tall ? { math: .5, engineering: .5, bio: .5, ai: .5, robotics: .5 } : { math: .32, engineering: .24, bio: .2, ai: .62, robotics: .85 };
    var cy = tall ? { math: .07, engineering: .3, bio: .5, ai: .68, robotics: .88 } : { math: .12, engineering: .5, bio: .88, ai: .42, robotics: .6 };
    list.forEach(function (t) {
      t.r = unit * Math.sqrt(t.posts.length);
      t.hw = Math.max(t.r, (t.name.length + 3) * fs * .305) + 5;   // half width with the label
      t.hh = (t.r * 2 + lab) / 2 + 5;                              // half height with the label
    });
    for (var seed = 1; seed <= 140; seed++) {
      var rnd = random(seed * 7919);
      list.forEach(function (t) {
        t.x = cx[t.area] * W + (rnd() - .5) * W * (tall ? .8 : .42); t.y = cy[t.area] * H + (rnd() - .5) * H * (tall ? .3 : .8);
      });
      for (var step = 0; step < 420; step++) relax(1 - step / 330, cx, cy);
      var s = score();
      if (!best || s < best.s) best = { s: s, at: list.map(function (t) { return [t.x, t.y]; }) };
    }
    list.forEach(function (t, i) {
      t.x = best.at[i][0]; t.y = best.at[i][1] - lab / 2;
    });
  }
  function random(n) { return function () { n = (n * 16807) % 2147483647; return n / 2147483647; }; }
  function relax(heat, cx, cy) {
    if (heat > 0) {
      links.forEach(function (l) {
        var dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d = Math.hypot(dx, dy) || 1;
        var f = (d - l.a.r - l.b.r - (small ? 30 : 60)) / d * .05 * heat;
        l.a.x += dx * f; l.a.y += dy * f; l.b.x -= dx * f; l.b.y -= dy * f;
      });
      list.forEach(function (t) { t.x += (cx[t.area] * W - t.x) * .012 * heat; t.y += (cy[t.area] * H - t.y) * .012 * heat; });
    }
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
      var p = list[i], q = list[j], dx = q.x - p.x, dy = q.y - p.y;
      var ox = p.hw + q.hw - Math.abs(dx), oy = p.hh + q.hh - Math.abs(dy);
      if (ox <= 0 || oy <= 0) continue;
      if (ox < oy) { var sx = (dx < 0 ? -1 : 1) * ox * .5; p.x -= sx; q.x += sx; }
      else { var sy = (dy < 0 ? -1 : 1) * oy * .5; p.y -= sy; q.y += sy; }
    }
    list.forEach(function (t) { t.x = Math.max(t.hw, Math.min(W - t.hw, t.x)); t.y = Math.max(t.hh, Math.min(H - t.hh, t.y)); });
  }
  function score() {
    var s = 0;
    var side = function (a, b, c) { return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x); };
    for (var i = 0; i < list.length; i++) for (var j = i + 1; j < list.length; j++) {
      var p = list[i], q = list[j], ox = p.hw + q.hw - Math.abs(q.x - p.x), oy = p.hh + q.hh - Math.abs(q.y - p.y);
      if (ox > 1 && oy > 1) s += 40 + Math.min(ox, oy) * 4;
    }
    links.forEach(function (l, i) {
      var dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d2 = dx * dx + dy * dy;
      s += Math.sqrt(d2) / W * 6;
      list.forEach(function (t) {                                  // a line running through another topic
        if (t === l.a || t === l.b) return;
        var u = Math.max(0, Math.min(1, ((t.x - l.a.x) * dx + (t.y - l.a.y) * dy) / d2));
        if (Math.hypot(l.a.x + dx * u - t.x, l.a.y + dy * u - t.y) < t.r + 3) s += 9;
      });
      for (var k = i + 1; k < links.length; k++) {
        var m = links[k];
        if (m.a === l.a || m.a === l.b || m.b === l.a || m.b === l.b) continue;
        if (side(l.a, l.b, m.a) * side(l.a, l.b, m.b) < 0 && side(m.a, m.b, l.a) * side(m.a, m.b, l.b) < 0) s += 4;
      }
    });
    return s;
  }

  function layoutTime() {
    unit = small ? 2.5 : 3.2;
    var row = small ? 40 : 28, left = small ? 4 : 264, top = 6, right = small ? 26 : 46, pitch = unit * 2 + .9;
    H = top + row * list.length + 34;   // room for the years
    var x = function (m) { return left + (m - M0) / (M1 + 1 - M0) * (W - left - right); };
    list.forEach(function (t, i) {
      t.x = left; t.y = top + row * (list.length - 1 - i) + row * (small ? .7 : .5);   // newest topic on top
      // Posts written close together stack three high, then continue to the right.
      var col = -1e9, stack = [], place = function () {
        stack.forEach(function (p, k) { p.y = t.y + (k - (stack.length - 1) / 2) * pitch; });
      };
      t.posts.forEach(function (p) {
        var px = x(p.m + (+p.date.slice(8, 10) - 1) / 31) + unit;
        if (px >= col + pitch) { place(); stack = []; col = px; }
        else if (stack.length === 3) { place(); stack = []; col += pitch; }
        p.x = col; stack.push(p);
      });
      place();
    });
    layoutTime.x = x; layoutTime.left = left; layoutTime.row = row; layoutTime.top = top;
  }

  function draw() {
    W = stage.clientWidth; small = W < 640;
    svg.textContent = '';
    if (state.view === 'graph') layoutGraph(); else layoutTime();
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.style.height = H + 'px';
    var fs = small ? 10.5 : 13;

    if (state.view === 'time') {
      var g = el('g', { 'font-size': fs }, svg);
      for (var m = M0; m <= M1; m++) if (m === M0 || m % 12 === 0) {
        var gx = layoutTime.x(m);
        if (m === M0 && layoutTime.x(Math.ceil(M0 / 12) * 12) - gx < 40) continue;
        el('line', { x1: gx, x2: gx, y1: 0, y2: H - 26, class: 'kg-grid' }, g);
        el('text', { x: gx, y: H - 8, class: 'kg-year' }, g).textContent = Math.floor(m / 12);
      }
    }
    if (state.view === 'time') el('line', { x1: layoutTime.left, x2: W, y1: H - 26, y2: H - 26, class: 'kg-axis' }, svg);
    links.forEach(function (l) {
      if (state.view !== 'graph') { l.el = null; return; }
      l.el = el('path', { class: 'kg-edge' }, svg);
    });
    bubbles = [];
    list.forEach(function (t) {
      t.el = el('g', { class: 'kg-topic', tabindex: 0, role: 'button', 'aria-label': t.name + ', ' + t.posts.length + ' posts' }, svg);
      if (state.view === 'graph') {
        bubble(t, t.x, t.y, t.posts, t.el);
        text(t, t.x, t.y + t.r + fs + 2, 'middle', fs);
      } else {
        el('rect', { x: 0, y: t.y - layoutTime.row * (small ? .68 : .5), width: small ? W : layoutTime.left - 8, height: layoutTime.row, fill: 'transparent' }, t.el);
        text(t, small ? 0 : layoutTime.left - 14, small ? t.y - 13 : t.y + fs * .35, small ? 'start' : 'end', fs);
        t.posts.forEach(function (p) { bubble(t, p.x, p.y, [p], t.el, p); });
      }
      t.el.addEventListener('click', function () { select(state.sel === t ? null : t); });
      t.el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(state.sel === t ? null : t); } });
      t.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && !state.sel) light(t); });
      t.el.addEventListener('pointerleave', function () { if (!state.sel) light(null); });
    });
    time(); light(state.sel);
  }
  function text(t, x, y, anchor, fs) {
    var e = el('text', { x: x, y: y, 'text-anchor': anchor, 'font-size': fs }, t.el);
    t.tag = e; e.append(t.name + ' '); t.count = el('tspan', { class: 'kg-count' }, e);
  }
  function bubble(t, x, y, own, parent, post) {
    var b = { t: t, x: x, y: y, posts: own, el: el('circle', { cx: x, cy: y, class: post ? 'kg-ball kg-dot' : 'kg-ball', style: 'fill:var(--g-' + t.area + ')' }, parent) };
    own.forEach(function (p) { p.ball = b; });
    b.el.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') show(b, post); });
    b.el.addEventListener('pointerleave', function () { tip.hidden = true; });
    if (post) b.el.addEventListener('click', function (e) {
      if (matchMedia('(hover: none)').matches) return;
      e.stopPropagation(); location.href = post.url;
    });
    bubbles.push(b);
  }
  function show(b, post) {
    var last = b.posts[b.n - 1], first = label(b.t.first);
    tip.textContent = '';
    if (post) tip.append(post.title, h('small', post.date + ' · ' + b.t.name));
    else tip.append(b.t.name, h('small', b.n + (b.n === 1 ? ' post · ' : ' posts · ') + first + (last && last.m !== b.t.first ? ' to ' + label(last.m) : '')));
    tip.hidden = false;
    var p = { x: b.x, y: b.y - b.r };
    var x = Math.max(0, Math.min(p.x + 12, W - tip.offsetWidth)), y = p.y - tip.offsetHeight - 12;
    tip.style.left = x + 'px'; tip.style.top = (y < 0 ? b.y + b.r + 12 : y) + 'px';
  }

  // Emphasise one topic with what it is linked to.
  function light(t) {
    var near = new Set(t ? [t] : list);
    if (t) links.forEach(function (l) { if (l.a === t) near.add(l.b); if (l.b === t) near.add(l.a); });
    links.forEach(function (l) {
      if (!l.el) return;
      var mine = t && (l.a === t || l.b === t);
      l.el.classList.toggle('on', !!mine); l.el.classList.toggle('dim', !!t && !mine);
    });
    list.forEach(function (x) { x.el.classList.toggle('dim', !near.has(x)); x.el.classList.toggle('sel', x === t); });
  }

  // Hide everything written after the chosen month.
  function time() {
    var seen = 0, open = 0;
    list.forEach(function (t) {
      var n = t.posts.filter(function (p) { return p.m <= state.month; }).length;
      seen += n; if (n) open++;
      t.on = n > 0; t.count.textContent = n; t.el.classList.toggle('gone', !n);
    });
    bubbles.forEach(function (b) {
      b.n = b.posts.filter(function (p) { return p.m <= state.month; }).length;
      b.r = unit * Math.sqrt(b.n);
      b.el.style.r = b.r + 'px'; b.t.now = b.r;
      if (state.view === 'graph') b.t.tag.style.transform = 'translateY(' + (b.r - b.t.r) + 'px)';
    });
    links.forEach(function (l) {
      if (!l.el) return;
      l.el.classList.toggle('gone', !(l.a.on && l.b.on));
      var dx = l.b.x - l.a.x, dy = l.b.y - l.a.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, bend = d * .05;
      var x1 = l.a.x + ux * l.a.now, y1 = l.a.y + uy * l.a.now, x2 = l.b.x - ux * l.b.now, y2 = l.b.y - uy * l.b.now;
      l.el.setAttribute('d', 'M' + x1 + ' ' + y1 + 'Q' + ((x1 + x2) / 2 - uy * bend) + ' ' + ((y1 + y2) / 2 + ux * bend) + ' ' + x2 + ' ' + y2);
    });
    range.value = state.month - M0;
    now.textContent = label(state.month) + ' · ' + seen + ' posts · ' + open + ' topics';
    range.setAttribute('aria-valuetext', now.textContent);
  }

  function jump(t) { var b = h('button', t.name); b.type = 'button'; b.addEventListener('click', function () { select(t); }); return b; }
  function select(t, quiet) {
    if (t && t.first > state.month) { stop(); state.month = M1; time(); }
    state.sel = t; light(t); panel.textContent = '';
    if (!quiet) history.replaceState(null, '', t ? '#' + t.id : location.pathname);
    if (!t) {
      panel.append(h('h2', 'In the order I started'));
      var ol = h('ul', '', 'kg-order');
      list.forEach(function (x) {
        var li = h('li'); li.append(h('time', label(x.first)), jump(x), h('small', x.posts.length + (x.posts.length === 1 ? ' post' : ' posts'))); ol.append(li);
      });
      panel.append(ol); return;
    }
    panel.append(h('h2', t.name));
    var last = t.posts[t.posts.length - 1].m;
    panel.append(h('p', t.posts.length + (t.posts.length === 1 ? ' post · ' : ' posts · ') + label(t.first) + (last !== t.first ? ' to ' + label(last) : '')));
    var cols = h('div', '', 'kg-cols');
    [['Builds on', 'b', 'a'], ['Leads to', 'a', 'b']].forEach(function (c) {
      var hits = links.filter(function (l) { return l[c[1]] === t; });
      if (!hits.length) return;
      var d = h('div'), ul = h('ul', '', 'kg-links');
      d.append(h('h3', c[0]));
      hits.forEach(function (l) { var li = h('li'); li.append(jump(l[c[2]]), h('span', l.why)); ul.append(li); });
      d.append(ul); cols.append(d);
    });
    panel.append(cols, h('h3', 'Posts'));
    var ul = h('ul', '', 'kg-posts');
    t.posts.forEach(function (p) {
      var li = h('li'), a = h('a', p.title); a.href = p.url; li.append(h('time', p.date), a); ul.append(li);
      li.addEventListener('pointerenter', function () { p.ball.el.classList.add('hit'); });
      li.addEventListener('pointerleave', function () { p.ball.el.classList.remove('hit'); });
    });
    panel.append(ul);
  }

  function stop() { clearInterval(timer); timer = null; play.textContent = 'Play'; }
  play.addEventListener('click', function () {
    if (timer) { stop(); return; }
    if (state.month >= M1) state.month = M0;
    play.textContent = 'Pause'; time();
    timer = setInterval(function () { state.month++; time(); if (state.month >= M1) stop(); }, 420);
  });
  range.max = M1 - M0;
  range.addEventListener('input', function () { stop(); state.month = M0 + +range.value; time(); });
  box.querySelectorAll('[data-view]').forEach(function (b) {
    b.addEventListener('click', function () {
      state.view = b.dataset.view; tip.hidden = true;
      box.querySelector('[data-kg-note]').textContent = b.dataset.note;
      box.querySelectorAll('[data-view]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      draw();
    });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.sel) select(null); });
  var lastW = 0, wait;
  new ResizeObserver(function () {
    if (Math.abs(stage.clientWidth - lastW) < 2) return;
    lastW = stage.clientWidth; clearTimeout(wait); wait = setTimeout(draw, 100);
  }).observe(stage);
  function fromHash() { var id = decodeURIComponent(location.hash.slice(1)); return list.find(function (t) { return t.id === id; }) || null; }
  addEventListener('hashchange', function () { select(fromHash(), true); });
  lastW = stage.clientWidth; draw(); select(fromHash(), true);
})();
