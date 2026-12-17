(function () {
  'use strict';
  var stage = document.getElementById('stage');
  if (!stage) return;
  var body = document.body;
  var slides = [].slice.call(stage.querySelectorAll(':scope > .slide'));
  var N = slides.length;
  var i = 0, ov = false, doc = false, started = false;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var here = (document.currentScript && document.currentScript.src) || '';
  var base = here ? here.replace(/[^\/]*$/, '') : '_assets/';

  [].forEach.call(stage.querySelectorAll('ol.steps[start],ol.ladder[start]'), function (o) {
    var n = parseInt(o.getAttribute('start'), 10);
    if (!isNaN(n)) o.style.counterReset = (o.classList.contains('steps') ? 's ' : 'l ') + (n - 1);
  });

  function el(t, id, cls) { var e = document.createElement(t); if (id) e.id = id; if (cls) e.className = cls; return e; }
  function btn(label, title, fn) {
    var b = el('button'); b.type = 'button'; b.textContent = label; b.title = title;
    b.addEventListener('click', fn); return b;
  }
  function emit(name, detail) { document.dispatchEvent(new CustomEvent(name, { detail: detail })); }
  function isDark(s) { return /\b(cover|section|title|dark)\b/.test(s.className); }

  var foot = el('div', 'foot'), bar = el('div', 'bar'), wm = el('img', null, 'wm'),
      tag = el('span', null, 'tag'), dots = el('span', null, 'dots'), num = el('span', null, 'num');
  bar.setAttribute('aria-hidden', 'true'); dots.setAttribute('aria-hidden', 'true');
  wm.alt = 'Augusta University';
  tag.textContent = body.getAttribute('data-tag') || '';
  num.setAttribute('aria-live', 'polite'); num.setAttribute('aria-atomic', 'true');
  [bar, wm, tag, dots, num].forEach(function (x) { foot.appendChild(x); });

  var nav = el('nav', 'nav'); nav.setAttribute('aria-label', 'Slide navigation');
  var prevB = btn('← Prev', 'Previous step or slide', function () { prev(); });
  var nextB = btn('Next →', 'Next step or slide', function () { next(); });
  var cnt = el('span', null, 'cnt'); cnt.setAttribute('aria-hidden', 'true');
  var docB = btn('Document view', 'Switch between slide view and a scrollable document view (D)', function () { setDoc(!doc); });
  docB.setAttribute('aria-pressed', 'false');
  var ovB = btn('Overview', 'Show every slide as a thumbnail (O)', function () { overview(!ov); });
  ovB.setAttribute('aria-pressed', 'false');
  var hint = el('span', null, 'hint');
  hint.textContent = 'Keys: ← → step · ↓ ↑ slide · D document · O overview · F full screen · S answers · P motion · Ctrl+P print';
  [prevB, cnt, nextB, docB, ovB, hint].forEach(function (x) { nav.appendChild(x); });
  body.appendChild(nav);
  var navTimer = null;                                 // the bar shows while the mouse moves, and while it has focus
  document.addEventListener('mousemove', function () {
    nav.classList.add('show');
    clearTimeout(navTimer);
    navTimer = setTimeout(function () { nav.classList.remove('show'); }, 2500);
  });

  slides.forEach(function (s, k) {
    var h = s.querySelector('h1, h2');
    if (h && !h.id) h.id = 'sh' + (k + 1);
    s.setAttribute('tabindex', '-1');
    s.setAttribute('role', 'region');
    s.setAttribute('aria-roledescription', 'slide');
    if (h) s.setAttribute('aria-labelledby', h.id);
    s.setAttribute('data-n', String(k + 1));
    if (!s.classList.contains('cover') && !s.querySelector(':scope > .fit')) {
      var f = el('div', null, 'fit');
      while (s.firstChild) f.appendChild(s.firstChild);
      s.appendChild(f);
    }
  });

  var qn = 0;
  [].forEach.call(stage.querySelectorAll('.qbox'), function (q) {
    var b = q.querySelector('.solbtn'), sol = q.querySelector('.sol');
    if (b && sol) {
      qn++;
      if (!sol.id) sol.id = 'answer-' + qn;
      b.type = 'button';
      if (!b.textContent.trim()) b.textContent = 'Show answer';
      b.setAttribute('data-label', b.textContent.trim());
      b.setAttribute('aria-expanded', 'false');
      b.setAttribute('aria-controls', sol.id);
    }
    if (q.hasAttribute('data-min')) {
      var secs = Math.round(parseFloat(q.getAttribute('data-min')) * 60), left = secs, h = null;
      var t = el('button', null, 'timer'); t.type = 'button';
      var fmt = function (x) { return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2); };
      t.textContent = 'Work time ' + fmt(secs);
      t.title = 'Start or reset a ' + fmt(secs) + ' countdown';
      t.addEventListener('click', function (e) {
        e.stopPropagation();
        if (e.detail) t.blur();                        // mouse click: Space / Enter go back to the deck
        if (h) { clearInterval(h); h = null; t.textContent = 'Work time ' + fmt(secs); t.classList.remove('run', 'done'); return; }
        left = secs; t.classList.add('run'); t.classList.remove('done'); t.textContent = fmt(left);
        h = setInterval(function () {
          left--; t.textContent = left > 0 ? fmt(left) : 'Time';
          if (left <= 0) { clearInterval(h); h = null; t.classList.remove('run'); t.classList.add('done'); }
        }, 1000);
      });
      if (b) b.parentNode.insertBefore(t, b.nextSibling); else q.appendChild(t);
    }
  });
  function setAnswer(q, on) {
    q.classList.toggle('revealed', on);
    var b = q.querySelector('.solbtn');
    if (b) { b.setAttribute('aria-expanded', on ? 'true' : 'false'); b.textContent = on ? 'Hide answer' : b.getAttribute('data-label'); }
  }

  function steps(sl) {
    if (sl._st) return sl._st;
    var items = [], fn = 0, max = 0, used = {};
    [].forEach.call(sl.querySelectorAll('.frag,[data-on],[data-off]'), function (e) {
      var it = { e: e, st: null, on: null, off: null };
      if (e.classList.contains('frag')) {
        if (e.hasAttribute('data-step')) { it.st = +e.getAttribute('data-step'); fn = Math.max(fn, it.st); }
        else it.st = ++fn;
        used[it.st] = 1; max = Math.max(max, it.st);
      }
      if (e.hasAttribute('data-on')) { it.on = +e.getAttribute('data-on'); used[it.on] = 1; max = Math.max(max, it.on); }
      if (e.hasAttribute('data-off')) { it.off = +e.getAttribute('data-off'); used[it.off] = 1; max = Math.max(max, it.off); }
      items.push(it);
    });
    var gaps = [];
    for (var k = 1; k <= max; k++) if (!used[k]) gaps.push(k);
    sl._st = { items: items, max: max, cur: 0, gaps: gaps };
    return sl._st;
  }
  function apply(sl, k) {
    var s = steps(sl);
    s.cur = Math.max(0, Math.min(s.max, k));
    s.items.forEach(function (it) {
      if (it.st !== null) it.e.classList.toggle('vis', it.st <= s.cur);
      if (it.on !== null) it.e.classList.toggle('is-on', s.cur >= it.on);
      if (it.off !== null) it.e.classList.toggle('is-off', s.cur >= it.off);
    });
    if (s.max) sl.setAttribute('data-cur', String(s.cur));
  }
  var saved = 0, built = false;                        // current slide's step while everything is shown built
  function allBuilt(on) {                              // overview / document view / print: final state, then restore
    if (on && !built) saved = steps(slides[i]).cur;
    built = on;
    slides.forEach(function (s) { apply(s, on ? steps(s).max : (s === slides[i] ? saved : 0)); });
  }

  function fit() {
    if (ov || doc) return;
    var W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;   // (innerWidth counts the slide itself on a phone)
    var bar = window.matchMedia('(hover: none)').matches ? nav.offsetTop + nav.offsetHeight + 6 : 0;                // touch screen: the bar always shows
    var s = Math.min(W / 1280, (H - bar) / 720);
    stage.style.transform = 'scale(' + s + ')';
    stage.style.left = ((W - 1280 * s) / 2) + 'px';
    stage.style.top = (bar + (H - bar - 720 * s) / 2) + 'px';
    api.scale = s;
  }
  function autofit(sl) {
    var f = sl.querySelector(':scope > .fit');
    if (!f) return;
    f.style.transform = ''; f.style.width = '100%'; sl.removeAttribute('data-fit');
    if (doc || ov) return;
    var cs = getComputedStyle(sl);
    var avail = sl.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom), h = f.scrollHeight;
    if (h > avail + 1) {
      var k = Math.max(0.62, avail / h);
      f.style.transform = 'scale(' + k + ')'; f.style.width = (100 / k) + '%';
      sl.setAttribute('data-fit', k.toFixed(3));
    }
  }

  function label() {
    var s = steps(slides[i]), d = '';
    if (s.max && !doc && !ov) {
      if (s.max <= 12) { for (var k = 1; k <= s.max; k++) d += k <= s.cur ? '●' : '○'; }
      else d = s.cur + '/' + s.max;
    }
    dots.textContent = d;
    prevB.disabled = !doc && i === 0 && s.cur === 0;
    nextB.disabled = !doc && i === N - 1 && s.cur >= s.max;
  }

  function show(n, atEnd, noFocus, force) {
    var was = started ? i : -1;
    i = Math.max(0, Math.min(N - 1, n));
    if (doc && was !== i) saved = 0;
    slides.forEach(function (s, k) {
      s.classList.toggle('on', k === i);
      if (doc || ov || k === i) s.removeAttribute('hidden'); else s.setAttribute('hidden', '');
    });
    var cur = slides[i];
    if (!doc && !ov) apply(cur, atEnd ? steps(cur).max : 0);
    autofit(cur);
    cur.appendChild(foot);
    wm.src = base + 'au/' + (isDark(cur) ? 'au-wordmark-gray.png' : 'au-wordmark-white.png');
    num.innerHTML = '<span class="sr-only">Slide </span>' + (i + 1) + '<span class="sr-only"> of </span><span aria-hidden="true"> / </span>' + N;
    cnt.textContent = (i + 1) + ' / ' + N;
    bar.style.width = ((i + 1) / N * 100) + '%';
    label();
    if (history.replaceState) history.replaceState(null, '', '#' + (i + 1));
    if (was !== i || force) {
      if (was >= 0 && was !== i) emit('vita:leave', { slide: slides[was], index: was });
      if (!doc && !ov) emit('vita:enter', { slide: cur, index: i });
    }
    started = true;
    if (!noFocus && !doc) cur.focus({ preventScroll: true });
    if (doc) { cur.scrollIntoView({ block: 'start' }); place(); }
  }

  var docTop = null;                                   // where show() or setDoc() left the current slide
  function place() { docTop = slides[i].getBoundingClientRect().top; }
  function followScroll() {
    if (!doc || docTop === null || Math.abs(slides[i].getBoundingClientRect().top - docTop) < 4) return;
    var mid = document.documentElement.clientHeight / 2, n = 0;
    slides.forEach(function (s, k) { if (s.getBoundingClientRect().top <= mid) n = k; });
    if (n !== i) { i = n; saved = 0; }
  }

  function next() {
    if (doc) { followScroll(); show(i + 1); return; }
    var s = steps(slides[i]);
    if (s.cur < s.max) { apply(slides[i], s.cur + 1); label(); }
    else if (i < N - 1) show(i + 1);
  }
  function prev() {
    if (doc) { followScroll(); show(i - 1); return; }
    var s = steps(slides[i]);
    if (s.cur > 0) { apply(slides[i], s.cur - 1); label(); }
    else if (i > 0) show(i - 1, true);
  }

  var ovHint = el('p', 'ov-hint', 'sr-only');
  ovHint.textContent = 'Overview: Tab moves between slides, Enter opens one, O or Escape closes the overview.';
  body.appendChild(ovHint);
  var ovReturn = null;
  function thumbs(on) {
    slides.forEach(function (s) {
      s.setAttribute('tabindex', on ? '0' : '-1');
      if (on) s.setAttribute('aria-describedby', 'ov-hint'); else s.removeAttribute('aria-describedby');
      var f = s.querySelector(':scope > .fit');
      if (f) { if (on) f.setAttribute('inert', ''); else f.removeAttribute('inert'); }
    });
  }
  function overview(on, pick) {
    if (doc && on) setDoc(false);
    if (on === ov) return;
    ov = on;
    body.classList.toggle('ov', on);
    ovB.setAttribute('aria-pressed', on ? 'true' : 'false');
    thumbs(on);
    if (on) {
      ovReturn = document.activeElement;
      stage.style.transform = 'none';
      allBuilt(true);
      slides.forEach(function (s) { s.removeAttribute('hidden'); autofit(s); });
      emit('vita:leave', { slide: slides[i], index: i });
      label();
      slides[i].focus({ preventScroll: true });
      slides[i].scrollIntoView({ block: 'nearest' });
    } else {
      var k = saved; allBuilt(false); fit(); show(i, false, true, true); apply(slides[i], k); label();
      if (typeof pick === 'number') { show(pick); return; }          // a thumbnail was chosen: focus goes to it
      var r = ovReturn; ovReturn = null;
      if (r && r !== body && document.contains(r) && !r.closest('[hidden]') && r.offsetParent !== null) r.focus({ preventScroll: true });
      else slides[i].focus({ preventScroll: true });
    }
  }

  function setDoc(on) {
    if (ov && on) overview(false);
    if (!on) followScroll();
    doc = on;
    body.classList.toggle('doc', on);
    docB.setAttribute('aria-pressed', on ? 'true' : 'false');
    docB.textContent = on ? 'Slide view' : 'Document view';
    if (on) {
      stage.style.transform = 'none'; stage.style.left = ''; stage.style.top = '';
      allBuilt(true);
      slides.forEach(function (s) { s.removeAttribute('hidden'); autofit(s); });
      emit('vita:leave', { slide: slides[i], index: i });
      label();
      slides[i].scrollIntoView({ block: 'start' });
      place();
    } else { var k = saved; allBuilt(false); fit(); show(i, false, true, true); apply(slides[i], k); label(); }
    try { localStorage.setItem('vita-view', on ? 'doc' : 'slide'); } catch (e) { /* storage may be unavailable */ }
  }

  var coverNet = stage.querySelector('#cover-net');
  var motionBtns = [];
  function setPaused(p) {
    body.classList.toggle('paused', p);
    body.classList.toggle('motion-on', !p && reduce.matches);
    motionBtns.forEach(function (b) { b.textContent = p ? 'Play animation' : 'Pause animation'; });
    emit('vita:pause', { paused: p });
  }
  function togglePause() { setPaused(!body.classList.contains('paused')); }
  if (coverNet) {
    coverNet.setAttribute('aria-hidden', 'true');
    var mb = el('button', null, 'motion-btn'); mb.type = 'button';
    mb.title = 'Pause or play the moving picture behind the title (P)';
    mb.addEventListener('click', function (e) { e.stopPropagation(); togglePause(); if (e.detail) mb.blur(); });
    coverNet.closest('.slide').appendChild(mb);
    var nb = btn('Pause animation', 'Pause or play the moving picture on the title slide (P)', togglePause);
    nav.insertBefore(nb, hint);
    motionBtns.push(mb, nb);
  }

  var api = window.vitaDeck = {
    count: N,
    scale: 1,
    get paused() { return body.classList.contains('paused'); },
    get reducedMotion() { return !!reduce.matches && !body.classList.contains('motion-on'); },
    get view() { return doc ? 'doc' : (ov ? 'overview' : 'slide'); },
    current: function () { return i; },
    go: function (n, full) {
      show(n, !!full, true);
      var s = steps(slides[i]);
      return { max: s.max, cur: s.cur, gaps: s.gaps.slice(), fit: parseFloat(slides[i].getAttribute('data-fit') || '1') };
    },
    reveal: function (on) {
      [].forEach.call(slides[i].querySelectorAll('.qbox'), function (q) { setAnswer(q, on !== false); });
      autofit(slides[i]);
      return parseFloat(slides[i].getAttribute('data-fit') || '1');
    },
    setPaused: setPaused
  };

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var t = e.target, tn = (t && t.tagName) || '', k = e.key;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test(tn) || (t && t.isContentEditable)) return;
    if (ov) {
      if (k === 'o' || k === 'O' || k === 'Escape') { overview(false); e.preventDefault(); }
      else if ((k === 'Enter' || k === ' ') && slides.indexOf(t) >= 0) { overview(false, slides.indexOf(t)); e.preventDefault(); }
      return;
    }
    if (/^(BUTTON|A|SUMMARY|VIDEO)$/.test(tn) && (k === ' ' || k === 'Enter')) return;   // let the control act
    if (k === 'ArrowRight' || k === 'PageDown' || (!doc && (k === ' ' || k === 'Enter'))) next();
    else if (k === 'ArrowLeft' || k === 'PageUp' || (!doc && k === 'Backspace')) prev();
    else if (!doc && k === 'ArrowDown') show(i + 1);
    else if (!doc && k === 'ArrowUp') show(i - 1, true);
    else if (!doc && k === 'Home') show(0);
    else if (!doc && k === 'End') show(N - 1);
    else if (k === 'o' || k === 'O') overview(true);
    else if (k === 'd' || k === 'D') setDoc(!doc);
    else if (k === 'f' || k === 'F') {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen();
    }
    else if (k === 's' || k === 'S') {                 // show (or hide again) every answer on this slide
      var qs = [].slice.call(slides[i].querySelectorAll('.qbox'));
      var any = qs.some(function (q) { return !q.classList.contains('revealed'); });
      qs.forEach(function (q) { setAnswer(q, any); });
      autofit(slides[i]);
    }
    else if ((k === 'p' || k === 'P') && coverNet) togglePause();
    else return;
    e.preventDefault();
  });

  stage.addEventListener('click', function (e) {
    if (ov) {
      var s = e.target.closest('.slide');
      if (s) overview(false, slides.indexOf(s));
      return;
    }
    var b = e.target.closest('.solbtn');
    if (b) {
      var q = b.closest('.qbox');
      setAnswer(q, !q.classList.contains('revealed'));
      autofit(slides[i]);
      if (e.detail) b.blur();
      return;
    }
    if (doc || e.button !== 0) return;
    if (e.target.closest('a, button, input, select, textarea, label, summary, video, .qbox, [data-noclick]')) return;
    if (window.getSelection && String(window.getSelection())) return;   // selecting text is not a click to advance
    next();
  });

  var tx = null, ty = null;                            // swipe left / right on touch screens
  stage.addEventListener('touchstart', function (e) {
    if (ov || doc || e.touches.length !== 1) { tx = null; return; }
    tx = e.touches[0].clientX; ty = e.touches[0].clientY;
  }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) next(); else prev(); }
    tx = null;
  }, { passive: true });

  window.addEventListener('resize', function () { fit(); if (!ov && !doc) autofit(slides[i]); });
  window.addEventListener('beforeprint', function () {
    stage.style.transform = 'none';
    allBuilt(true);
    slides.forEach(function (s) {
      s.removeAttribute('hidden');
      var f = s.querySelector(':scope > .fit'); if (f) { f.style.transform = ''; f.style.width = '100%'; }
    });
  });
  window.addEventListener('afterprint', function () {
    if (doc) { slides.forEach(function (s) { s.removeAttribute('hidden'); }); return; }
    if (ov) return;
    var k = saved; allBuilt(false); fit(); show(i, false, true); apply(slides[i], k); label();
  });
  window.addEventListener('hashchange', function () {
    var h = parseInt((location.hash || '').slice(1), 10);
    if (h > 0 && h - 1 !== i) show(h - 1);
  });

  setPaused(!!reduce.matches);
  var onReduce = function () { if (reduce.matches) setPaused(true); };
  if (reduce.addEventListener) reduce.addEventListener('change', onReduce); else if (reduce.addListener) reduce.addListener(onReduce);
  var pref = null;
  try { pref = localStorage.getItem('vita-view'); } catch (e) { pref = null; }
  var h0 = parseInt((location.hash || '').slice(1), 10);
  i = h0 > 0 ? Math.min(h0 - 1, N - 1) : 0;
  if (document.documentElement.clientWidth < 760 || pref === 'doc') { show(i, false, true); setDoc(true); }
  else { fit(); show(i, false, true); }

  function load(src, cb) {
    var s = document.createElement('script'); s.src = src;
    if (cb) s.onload = cb;
    document.head.appendChild(s);
  }
  if (coverNet) load(base + 'vendor/three.r128.min.js', function () { load(base + 'cover3d.js'); });
})();
