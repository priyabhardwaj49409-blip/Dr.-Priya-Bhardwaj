/* ==========================================================================
   DR. PRIYA BHARDWAJ — ACADEMIC PORTFOLIO · script.js  (vanilla JS, no libraries)
   --------------------------------------------------------------------------
   1. SITE_CONFIG  ← the only part most people ever need to edit
   2. Helpers
   3. Modules: theme · loader · header/nav · progress · reveal · counters ·
      skill bars · typing · hero canvas · ripple · spotlight · filters ·
      lightbox · section index · FAB · form · social · map · misc
   ========================================================================== */

/* ---------- 1. SITE CONFIG (edit me) ---------- */
var SITE_CONFIG = {
  // true  = show the dashed "Placeholder" cards/sections so you can see what to fill in
  // false = hide every element marked data-placeholder (clean, ready-to-publish look)
  showPlaceholders: true,

  // Social profile URLs. Leave '' for anything you don't have yet — it shows dimmed.
  social: {
    linkedin: '',        // e.g. 'https://www.linkedin.com/in/your-handle'
    scholar: '',         // e.g. 'https://scholar.google.com/citations?user=XXXX'
    orcid: '',           // e.g. 'https://orcid.org/0000-0000-0000-0000'
    researchgate: '',    // e.g. 'https://www.researchgate.net/profile/Your-Name'
    github: '',
    scopus: '',
    youtube: '',
    x: ''
  },

  // Contact form. GitHub Pages has no server, so by default the form opens the
  // visitor's email app addressed to you. For direct delivery, create a free form
  // at formspree.io and paste its endpoint here, e.g. 'https://formspree.io/f/abcdwxyz'
  contactEmail: 'priya.bhardwajaditya@gmail.com',
  formEndpoint: '',

  // Text typed in the hero is set in index.html (data-words on #typed).
  // Google Map: change to your exact address for a precise pin.
  mapQuery: 'Parul University, Vadodara, Gujarat, India'
};

(function () {
  'use strict';

  /* ---------- 2. HELPERS ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }

  /* ---------- PLACEHOLDER SWITCH ---------- */
  if (!SITE_CONFIG.showPlaceholders) {
    root.classList.add('placeholders-off');
    // also drop hidden sections from the menus
    $$('[data-placeholder-section]').forEach(function (s) { s.setAttribute('data-title', ''); });
  }

  /* ---------- THEME TOGGLE ---------- */
  (function theme() {
    var btn = $('#themeToggle'); if (!btn) return;
    function apply(t) {
      root.setAttribute('data-theme', t);
      btn.setAttribute('aria-pressed', String(t === 'dark'));
      btn.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      var m = document.querySelector('meta[name="theme-color"]');
      if (m) m.setAttribute('content', t === 'dark' ? '#07121f' : '#f2f7fa');
      window.dispatchEvent(new Event('themechange'));
    }
    apply(root.getAttribute('data-theme') || 'light');
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      apply(next); store('pb-theme', next);
    });
  })();

  /* ---------- LOADER ---------- */
  (function loader() {
    var el = $('#loader'); if (!el) return;
    var gone = false;
    function hide() { if (gone) return; gone = true; el.classList.add('done'); setTimeout(function () { el.remove(); }, 800); }
    window.addEventListener('load', function () { setTimeout(hide, reduceMotion ? 0 : 450); });
    setTimeout(hide, 2500); // safety net
  })();

  /* ---------- HEADER, NAV, ACTIVE LINK ---------- */
  (function nav() {
    var header = $('#siteHeader'), menu = $('#primaryNav'), toggle = $('#menuToggle');
    var links = $$('.primary-nav a');

    function closeMenu() { menu.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); toggle.setAttribute('aria-label', 'Open menu'); }
    toggle.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    });
    links.forEach(function (a) { a.addEventListener('click', closeMenu); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });

    // Active highlighting: the section nearest the middle of the viewport decides.
    var sections = $$('main > section[data-group]');
    function setActive(group) {
      links.forEach(function (a) {
        var on = a.getAttribute('data-group') === group;
        a.classList.toggle('is-active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) setActive(en.target.id === 'home' ? '' : en.target.getAttribute('data-group'));
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      sections.forEach(function (s) { io.observe(s); });
    }

    var ticking = false;
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        header.classList.toggle('is-scrolled', window.scrollY > 10);
        var h = document.documentElement;
        var max = h.scrollHeight - h.clientHeight;
        var bar = $('#scrollProgress');
        if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? window.scrollY / max : 0) + ')';
        var top = $('#toTop'); if (top) top.classList.toggle('show', window.scrollY > 600);
        ticking = false;
      });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  })();

  /* ---------- SCROLL REVEAL, COUNTERS, SKILL BARS ---------- */
  (function reveal() {
    var items = $$('.reveal');
    function countUp(el) {
      var to = parseFloat(el.getAttribute('data-to')) || 0, suffix = el.getAttribute('data-suffix') || '';
      if (reduceMotion) { el.textContent = to + suffix; return; }
      var start = null, dur = 1600;
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(to * eased) + (p === 1 ? suffix : '');
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function show(el) {
      el.classList.add('in');
      $$('.count', el).forEach(countUp);
      $$('.bar span', el).forEach(function (b) { b.style.width = b.getAttribute('data-level') + '%'; });
    }
    if (!('IntersectionObserver' in window)) { items.forEach(show); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
    // Safety: anything still hidden after 4s (e.g. print / odd browsers) gets shown.
    setTimeout(function () { items.forEach(function (el) { if (!el.classList.contains('in') && el.getBoundingClientRect().top < window.innerHeight) show(el); }); }, 4000);
  })();

  /* ---------- TYPING ANIMATION ---------- */
  (function typing() {
    var el = $('#typed'); if (!el) return;
    var words; try { words = JSON.parse(el.getAttribute('data-words')); } catch (e) { return; }
    if (!words || !words.length || reduceMotion) return;
    var w = 0, i = words[0].length, del = true;
    function tick() {
      var word = words[w];
      el.textContent = word.slice(0, i);
      var delay = del ? 45 : 85;
      if (!del && i === word.length) { del = true; delay = 1700; }
      else if (del && i === 0) { del = false; w = (w + 1) % words.length; delay = 350; }
      else i += del ? -1 : 1;
      setTimeout(tick, delay);
    }
    setTimeout(tick, 1800);
  })();

  /* ---------- HERO CANVAS (floating network of nodes) ---------- */
  (function heroCanvas() {
    var c = $('#heroCanvas'); if (!c || !c.getContext) return;
    var ctx = c.getContext('2d'), w, h, dpr, pts = [], running = true, rgb = '14,120,130';
    var mouse = { x: -999, y: -999 };

    function readColor() { rgb = getComputedStyle(root).getPropertyValue('--particle').trim() || rgb; }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = c.getBoundingClientRect(); w = r.width; h = r.height;
      c.width = w * dpr; c.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(70, Math.max(24, (w * h) / 17000)));
      pts = [];
      for (var i = 0; i < n; i++) pts.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 1.8 + .8 });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < pts.length; i++) {
        var p = pts[i];
        if (!reduceMotion) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1; }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = 'rgba(' + rgb + ',.7)'; ctx.fill();
        for (var j = i + 1; j < pts.length; j++) {
          var q = pts[j], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 14000) { ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.22 * (1 - d / 14000)).toFixed(3) + ')'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
        var mx = p.x - mouse.x, my = p.y - mouse.y, md = mx * mx + my * my;
        if (md < 22000) { ctx.strokeStyle = 'rgba(' + rgb + ',' + (0.4 * (1 - md / 22000)).toFixed(3) + ')'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
      }
    }
    function loop() { if (running) draw(); if (!reduceMotion) requestAnimationFrame(loop); }
    readColor(); resize();
    window.addEventListener('resize', resize);
    window.addEventListener('themechange', readColor);
    c.parentElement.addEventListener('pointermove', function (e) { var r = c.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    c.parentElement.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { running = e[0].isIntersecting; }).observe(c);
    if (reduceMotion) draw(); else loop();
  })();

  /* ---------- RIPPLE + CARD SPOTLIGHT ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.ripple'); if (!t || reduceMotion) return;
    var r = t.getBoundingClientRect(), size = Math.max(r.width, r.height);
    var s = document.createElement('span'); s.className = 'ripple-wave';
    s.style.cssText = 'width:' + size + 'px;height:' + size + 'px;left:' + (e.clientX - r.left - size / 2) + 'px;top:' + (e.clientY - r.top - size / 2) + 'px';
    t.appendChild(s); setTimeout(function () { s.remove(); }, 700);
  });
  document.addEventListener('pointermove', function (e) {
    var c = e.target.closest && e.target.closest('.card'); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });

  /* ---------- EXPERIENCE FILTER ---------- */
  (function filters() {
    var btns = $$('.filters .chip'), items = $$('#expList .tl-item');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        btns.forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', String(on)); });
        items.forEach(function (it) { it.hidden = !(f === 'all' || it.getAttribute('data-type') === f); });
      });
    });
  })();

  /* ---------- LIGHTBOX ---------- */
  (function lightbox() {
    var box = $('#lightbox'); if (!box) return;
    var img = $('#lbImg'), cap = $('#lbCap'), tiles = $$('.g-item'), idx = 0, lastFocus = null;
    function visibleTiles() { return tiles.filter(function (t) { return t.offsetParent !== null; }); }
    function show(i) {
      var list = visibleTiles(); if (!list.length) return;
      idx = (i + list.length) % list.length;
      var t = list[idx];
      img.src = t.getAttribute('data-full'); img.alt = $('img', t).alt; cap.textContent = t.getAttribute('data-caption') || '';
    }
    function open(t) { lastFocus = document.activeElement; box.hidden = false; document.body.style.overflow = 'hidden'; show(visibleTiles().indexOf(t)); $('#lbClose').focus(); }
    function close() { box.hidden = true; document.body.style.overflow = ''; img.src = ''; if (lastFocus) lastFocus.focus(); }
    tiles.forEach(function (t) { t.addEventListener('click', function () { open(t); }); });
    $('#lbClose').addEventListener('click', close);
    $('#lbPrev').addEventListener('click', function () { show(idx - 1); });
    $('#lbNext').addEventListener('click', function () { show(idx + 1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(idx - 1);
      else if (e.key === 'ArrowRight') show(idx + 1);
      else if (e.key === 'Tab') { // keep focus inside the dialog
        var f = $$('button', box); var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  })();

  /* ---------- ALL-SECTIONS INDEX ---------- */
  (function sectionIndex() {
    var ov = $('#sectionIndex'), list = $('#indexList'), btn = $('#indexBtn'); if (!ov) return;
    var n = 0;
    $$('main > section[data-title]').forEach(function (s) {
      var title = s.getAttribute('data-title'); if (!title) return;
      n++;
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + s.id; a.innerHTML = '<small>' + (n < 10 ? '0' + n : n) + '</small><span>' + title + '</span>';
      a.addEventListener('click', close); li.appendChild(a); list.appendChild(li);
    });
    function open() { ov.hidden = false; btn.setAttribute('aria-expanded', 'true'); $('a', list).focus(); }
    function close() { ov.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); }
    btn.addEventListener('click', open);
    $('#indexClose').addEventListener('click', close);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !ov.hidden) close(); });
  })();

  /* ---------- FLOATING ACTION BUTTONS ---------- */
  (function fab() {
    var t = $('#fabToggle'), m = $('#fabMenu'), top = $('#toTop');
    t.addEventListener('click', function () { var open = m.hidden; m.hidden = !open; t.setAttribute('aria-expanded', String(open)); });
    document.addEventListener('click', function (e) { if (!e.target.closest('#fabStack') && !m.hidden) { m.hidden = true; t.setAttribute('aria-expanded', 'false'); } });
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
  })();

  /* ---------- SOCIAL LINKS (from SITE_CONFIG) ---------- */
  $$('[data-social]').forEach(function (a) {
    var key = a.getAttribute('data-social'), url = SITE_CONFIG.social[key], name = $('span', a).textContent;
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.setAttribute('aria-label', name + ' (opens in a new tab)'); }
    else {
      a.classList.add('is-empty'); a.setAttribute('aria-label', name + ' — link not added yet');
      a.addEventListener('click', function (e) { e.preventDefault(); toast(name + ' link not added yet — set it in SITE_CONFIG (script.js).'); });
    }
  });

  /* ---------- CONTACT FORM ---------- */
  (function form() {
    var f = $('#contactForm'); if (!f) return;
    var status = $('#formStatus');
    function check(input) {
      var fld = input.closest('.field'), err = $('.err', fld), msg = '';
      if (input.required && !input.value.trim()) msg = 'This field is required.';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim())) msg = 'Please enter a valid email address.';
      fld.classList.toggle('invalid', !!msg); if (err) err.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    }
    $$('input, textarea', f).forEach(function (i) { i.addEventListener('blur', function () { if (i.required) check(i); }); });
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true; $$('[required]', f).forEach(function (i) { if (!check(i)) ok = false; });
      if (!ok) { status.textContent = 'Please fix the highlighted fields.'; var bad = $('.invalid input, .invalid textarea', f); if (bad) bad.focus(); return; }
      var d = { name: f.name.value.trim(), email: f.email.value.trim(), subject: f.subject.value.trim() || 'Message from your portfolio website', message: f.message.value.trim() };
      if (SITE_CONFIG.formEndpoint) {
        status.textContent = 'Sending…';
        fetch(SITE_CONFIG.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(d) })
          .then(function (r) { if (!r.ok) throw new Error(); status.textContent = 'Thank you — your message has been sent.'; f.reset(); })
          .catch(function () { status.textContent = 'Could not send. Please email ' + SITE_CONFIG.contactEmail + ' directly.'; });
      } else {
        var body = d.message + '\n\n— ' + d.name + ' (' + d.email + ')';
        window.location.href = 'mailto:' + SITE_CONFIG.contactEmail + '?subject=' + encodeURIComponent(d.subject) + '&body=' + encodeURIComponent(body);
        status.textContent = 'Opening your email app… if nothing opens, write to ' + SITE_CONFIG.contactEmail + '.';
      }
    });
  })();

  /* ---------- MAP (loads only on click) ---------- */
  (function map() {
    var btn = $('#mapLoad'), card = $('#mapCard'), link = $('#mapLink'); if (!btn) return;
    var q = encodeURIComponent(SITE_CONFIG.mapQuery);
    link.href = 'https://www.google.com/maps/search/?api=1&query=' + q;
    btn.addEventListener('click', function () {
      var f = document.createElement('iframe');
      f.src = 'https://www.google.com/maps?q=' + q + '&output=embed'; f.title = 'Map showing ' + SITE_CONFIG.mapQuery;
      f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade'; f.allowFullscreen = true;
      card.innerHTML = ''; card.appendChild(f);
    });
  })();

  /* ---------- MISC ---------- */
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();
})();
