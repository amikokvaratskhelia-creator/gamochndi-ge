(function () {
  var b = document.body;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var liquidFrames = window.gmLiquid;
  var tb = document.getElementById('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    var light = b.classList.contains('light'), de = document.documentElement;
    function swap() {
      b.classList.toggle('light', !light);
      b.classList.toggle('dark', light);
      try { localStorage.setItem('gm-theme', light ? 'dark' : 'light'); } catch (e) {}
    }
    if (RM || !document.startViewTransition || !liquidFrames) { swap(); return; }
    // ink wipe: the new theme spreads out from the button as a growing circle
    var r = tb.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    var R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    de.classList.add('vt-ink');
    var t;
    try { t = document.startViewTransition(swap); } catch (e) { de.classList.remove('vt-ink'); swap(); return; }
    t.ready.then(function () {
      de.animate({ clipPath: liquidFrames(x, y, R) }, { duration: 1700, easing: 'linear', pseudoElement: '::view-transition-new(root)' });
    }).catch(function () {});
    t.finished.then(function () { de.classList.remove('vt-ink'); }, function () { de.classList.remove('vt-ink'); });
  });

  /* odometer: each digit rolls into place like a car's speedometer */
  var odoIO = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { odoIO.unobserve(e.target); e.target._odoSeen = true; if (e.target._odoPending != null) gmOdo(e.target, e.target._odoPending); } });
  }, { threshold: 0.3 }) : null;
  function odoCol() {
    var c = document.createElement('span'), s = document.createElement('span'), h = '';
    for (var i = 0; i < 20; i++) h += '<span>' + (i % 10) + '</span>';
    c.className = 'odo-c'; s.className = 'odo-s'; s.innerHTML = h; c.appendChild(s); c._pos = 0; return c;
  }
  function odoSet(c, pos, delay, instant) {
    var s = c.firstChild; c._pos = pos;
    s.style.transitionDelay = delay ? delay + 'ms' : '';
    if (instant) s.style.transition = 'none';
    s.style.transform = 'translateY(' + (-pos * 5) + '%)';
    if (instant) { void s.offsetHeight; s.style.transition = ''; }
  }
  function gmOdo(el, str) {
    str = String(str);
    if (!el._odo) {
      el._odo = true; el.classList.add('odo'); el.textContent = '';
      var sr = document.createElement('span'); sr.className = 'odo-sr'; el.appendChild(sr);
      var vis = document.createElement('span'); vis.className = 'odo-v'; vis.setAttribute('aria-hidden', 'true'); el.appendChild(vis);
      el._sr = sr; el._vis = vis; el._shape = null;
      if (odoIO && !RM) { el._odoSeen = false; odoIO.observe(el); } else el._odoSeen = true;
    }
    el._sr.textContent = str;
    if (!el._odoSeen) {
      el._odoPending = str;
      if (el._shape === null) { var z = str.replace(/\d/g, '0'); odoBuild(el, z); }
      return;
    }
    el._odoPending = null;
    var shape = str.replace(/\d/g, '#'), first = !el._rolled;
    if (shape !== el._shape) odoBuild(el, str.replace(/\d/g, '0'));
    var cols = el._vis.querySelectorAll('.odo-c'), ds = str.replace(/\D/g, ''), n = cols.length;
    if (first || RM) void el._vis.offsetHeight;
    for (var i = 0; i < n; i++) {
      var d = +ds.charAt(i), c = cols[i];
      if (RM) { odoSet(c, 10 + d, 0, true); continue; }
      // first roll spins through a full turn, right-hand digits a bit later
      odoSet(c, 10 + d, first ? (n - 1 - i) * 70 + 120 : 0, false);
    }
    el._rolled = true;
  }
  function odoBuild(el, z) {
    var v = el._vis, old = Array.prototype.map.call(v.querySelectorAll('.odo-c'), function (c) { return c._pos; });
    v.textContent = ''; el._shape = z.replace(/\d/g, '#');
    var cols = [];
    for (var i = 0; i < z.length; i++) {
      var ch = z.charAt(i);
      if (/\d/.test(ch)) { var c = odoCol(); v.appendChild(c); cols.push(c); }
      else { var t = document.createElement('span'); t.className = 'odo-t'; t.textContent = ch; v.appendChild(t); }
    }
    // keep the digits that were already showing (lined up from the right), new ones start at 0
    for (var k = 0; k < cols.length; k++) {
      var o = old[old.length - cols.length + k];
      odoSet(cols[k], o != null ? o : (el._rolled ? 10 : 0), 0, true);
    }
  }
  window.gmOdo = gmOdo;
  Array.prototype.forEach.call(document.querySelectorAll('.stat-n .count'), function (el) { gmOdo(el, el.textContent.trim()); });
  /* prices and countdowns roll too: wrap the leading number text of each price so the struck-through New Year price next to it stays */
  Array.prototype.forEach.call(document.querySelectorAll('.svc2-p,.ptag-n,.plan-price,.prow-price,.price,.pricebox .big,.duo b'), function (el) {
    if (el.closest('[data-noprice],.rs-scr,form,.odo')) return;
    var n = el.firstChild;
    while (n && n.nodeType === 3 && !/\d/.test(n.nodeValue)) n = n.nextSibling;
    if (!n || n.nodeType !== 3) return;
    var m = n.nodeValue.match(/^(\s*)([\s\S]*?)(\s*)$/), sp = document.createElement('span');
    el.replaceChild(sp, n);
    if (m[1]) el.insertBefore(document.createTextNode(m[1]), sp);
    if (m[3]) el.insertBefore(document.createTextNode(m[3]), sp.nextSibling);
    gmOdo(sp, m[2]);
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-countdown],.ny-cd'), function (el) { var t = el.textContent.trim(); if (t) gmOdo(el, t); });

  /* check mark: a ring closes, fills, then the tick draws itself */
  function gmCheck(box) {
    var ico = box && box.querySelector('.done-ico'); if (!ico) return;
    ico.classList.add('ck'); ico.classList.remove('go');
    ico.innerHTML = '<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle class="ck-fill" cx="32" cy="32" r="30"/><circle class="ck-ring" cx="32" cy="32" r="30" pathLength="100"/><path class="ck-mark" d="M20.5 33.5l7.5 7.5 15.5-16.5" pathLength="100"/></svg>';
    void ico.offsetWidth; ico.classList.add('go');
  }
  window.gmCheck = gmCheck;
  /* main buttons lean slightly toward the cursor (desktop only) */
  if (!RM && matchMedia('(hover: hover) and (pointer: fine)').matches) Array.prototype.forEach.call(document.querySelectorAll('.hx-actions .btn,.calc-band .btn'), function (bt) {
    bt.classList.add('mag');
    bt.addEventListener('pointermove', function (e) { var r = bt.getBoundingClientRect(); bt.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * .25).toFixed(1) + 'px)'; });
    bt.addEventListener('pointerleave', function () { bt.style.transform = ''; });
  });

  /* works carousel with depth: centre card sharp, side cards smaller and softly blurred */
  Array.prototype.forEach.call(document.querySelectorAll('.grid2.works3'), function (g) {
    var items = Array.prototype.slice.call(g.children).filter(function (x) { return x.classList.contains('work'); });
    var n = items.length; if (n < 3) return;
    var EN = b.classList.contains('en'), cur = 0, half = Math.floor(n / 2);
    g.classList.add('wk-car'); g.classList.add('rv');
    g.setAttribute('role', 'region'); g.setAttribute('aria-roledescription', EN ? 'carousel' : 'კარუსელი');
    g.setAttribute('aria-label', EN ? 'Our work' : 'ნამუშევრები'); g.tabIndex = 0;
    items.forEach(function (it) { it.classList.remove('rv'); it.classList.add('wk-it'); });
    var nav = document.createElement('div'); nav.className = 'wk-nav';
    var arrow = function (d) { return '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (d < 0 ? 'M15 18l-6-6 6-6' : 'M9 6l6 6-6 6') + '"/></svg>'; };
    var dots = '';
    for (var i = 0; i < n; i++) dots += '<button type="button" class="wk-dot" aria-label="' + (i + 1) + ' / ' + n + '"></button>';
    nav.innerHTML = '<button type="button" class="iconbtn wk-btn" data-d="-1" aria-label="' + (EN ? 'Previous' : 'წინა') + '">' + arrow(-1) + '</button><div class="wk-dots">' + dots + '</div><button type="button" class="iconbtn wk-btn" data-d="1" aria-label="' + (EN ? 'Next' : 'შემდეგი') + '">' + arrow(1) + '</button>';
    g.parentNode.insertBefore(nav, g.nextSibling);
    var dotEls = nav.querySelectorAll('.wk-dot');
    function off(i) { var o = ((i - cur) % n + n) % n; return o > half ? o - n : o; }
    function lay() {
      items.forEach(function (it, i) {
        var o = off(i), a = Math.abs(o);
        it.style.setProperty('--o', o); it.style.setProperty('--a', a);
        it.classList.toggle('is-c', o === 0); it.classList.toggle('is-far', a > 1);
        it.style.zIndex = String(10 - a);
        if (o === 0) { it.removeAttribute('tabindex'); it.removeAttribute('aria-hidden'); }
        else { it.tabIndex = -1; it.setAttribute('aria-hidden', 'true'); }
      });
      for (var j = 0; j < dotEls.length; j++) { dotEls[j].classList.toggle('on', j === cur); dotEls[j].setAttribute('aria-current', j === cur ? 'true' : 'false'); }
    }
    function fit() { var h = 0; items.forEach(function (it) { h = Math.max(h, it.offsetHeight); }); if (h) g.style.height = h + 'px'; }
    function go(i) { cur = ((i % n) + n) % n; lay(); }
    nav.addEventListener('click', function (e) {
      var bt = e.target.closest('.wk-btn'); if (bt) { go(cur + +bt.getAttribute('data-d')); return; }
      var d = e.target.closest('.wk-dot'); if (d) go(Array.prototype.indexOf.call(dotEls, d));
    });
    g.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); } });
    var sx = null, sy = 0, dx = 0, drag = false, moved = false;
    g.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; sx = e.clientX; sy = e.clientY; dx = 0; drag = false; moved = false; });
    g.addEventListener('pointermove', function (e) {
      if (sx === null) return; dx = e.clientX - sx;
      if (!drag && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - sy)) { drag = true; g.classList.add('drag'); }
      if (drag) { moved = true; g.style.setProperty('--dx', Math.max(-160, Math.min(160, dx)) + 'px'); }
    });
    function end() {
      if (sx === null) return;
      if (drag && Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1));
      sx = null; drag = false; g.classList.remove('drag'); g.style.setProperty('--dx', '0px');
    }
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end); g.addEventListener('pointerleave', end);
    g.addEventListener('dragstart', function (e) { e.preventDefault(); });
    items.forEach(function (it, i) {
      it.addEventListener('click', function (e) {
        if (moved) { e.preventDefault(); moved = false; return; }
        if (off(i) !== 0) { e.preventDefault(); go(i); }
      });
      var im = it.querySelector('img'); if (im && !im.complete) im.addEventListener('load', fit);
    });
    lay(); fit();
    window.addEventListener('resize', fit);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
  });
  var mb = document.getElementById('menuBtn'), mm = document.getElementById('mmenu');
  if (mb && mm) mb.addEventListener('click', function () {
    var opening = mm.hasAttribute('hidden');
    if (opening) mm.removeAttribute('hidden'); else mm.setAttribute('hidden', '');
    mb.setAttribute('aria-expanded', opening ? 'true' : 'false');
  });
  if (b.classList.contains('io') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    Array.prototype.forEach.call(document.querySelectorAll('.rv'), function (el) { io.observe(el); });
  } else { b.classList.remove('io'); }
  if (window.matchMedia('(hover: hover)').matches) {
    Array.prototype.forEach.call(document.querySelectorAll('.card'), function (c) {
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
  }
  Array.prototype.forEach.call(document.querySelectorAll('form[data-netlify],form[data-demo],form[name="contact"]'), function (f) {
    var box = f.parentNode, done = box.querySelector('.done-wrap'), err = f.querySelector('.form-err');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (err) err.hidden = true;
      /* forms go to Formspree: the site is on Cloudflare Pages, which has no form handling */
      var fd = new FormData(f); if (fd.get('bot-field')) { f.hidden = true; if (done) { done.hidden = false; gmCheck(done); } return; } fd.delete('bot-field'); if (!fd.get('_subject')) fd.append('_subject', 'gamochndi.ge: ' + (f.getAttribute('name') || 'form'));
      fetch((window.GM_FORM_URL || 'https://formspree.io/f/xnpvdowb'), { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.hidden = true; if (done) { done.hidden = false; gmCheck(done); } if (pxOn && f.hasAttribute('data-demo')) fbq('track', 'Lead'); })
        .catch(function () { if (err) err.hidden = false; });
    });
    if (done) {
      var again = done.querySelector('[data-reset]');
      if (again) again.addEventListener('click', function () { f.reset(); done.hidden = true; f.hidden = false; });
    }
  });
  var en = document.body.classList.contains('en');
  Array.prototype.forEach.call(document.querySelectorAll('.plan'), function (card) {
    var nameEl = card.querySelector('.plan-name'), priceEl = card.querySelector('.plan-price');
    if (!nameEl || !priceEl) return;
    var name = nameEl.textContent.trim(), small = priceEl.querySelector('small');
    var num = (priceEl.firstChild && priceEl.firstChild.textContent || '').replace(/[^\d]/g, '');
    var monthly = small && /^\s*\//.test(small.textContent), price = (en ? '$' + num : num + ' ₾') + (monthly ? (en ? '/month' : '/თვე') : '');
    var alt = card.querySelector('.plan-alt b'), hasInst = !!alt;
    Array.prototype.forEach.call(card.querySelectorAll('a[href^="https://wa.me/"]'), function (a) {
      var site = /შეუკვეთეთ|Order/.test(a.textContent), inst = a.hasAttribute('data-inst'), msg;
      if (site) {
        msg = en ? 'Hello, I am interested in the $' + num + ' website (' + name + ' plan)' : 'გამარჯობა, დაინტერესებული ვარ ' + num + '-ლარიანი საიტის შეძენით (პაკეტი „' + name + '“)';
        if (inst) msg += en ? ', paid in instalments: ' + alt.textContent + ' for 7 months.' : ', განვადებით: ' + alt.textContent + ', 7 თვე.';
        else msg += hasInst ? (en ? ', paid in one payment.' : ', ერთიანად გადახდით.') : '.';
      } else {
        msg = en ? 'Hello, I am interested in: ' + name + ' (' + price + ').' : 'გამარჯობა, დაინტერესებული ვარ: ' + name + ' (' + price + ').';
      }
      a.href = 'https://wa.me/995593519476?text=' + encodeURIComponent(msg);
    });
  });
  Array.prototype.forEach.call(document.querySelectorAll('select[name="plan"]'), function (s) {
    var fs = s.form.querySelector('.pay-field'), amt = fs && fs.querySelector('.pay-amt');
    if (!fs) return;
    function upd() {
      var o = s.options[s.selectedIndex], on = !!o && o.hasAttribute('data-inst');
      fs.hidden = !on; fs.disabled = !on;
      if (amt) amt.textContent = on ? o.getAttribute('data-inst') : '';
    }
    var p = new URLSearchParams(location.search).get('plan');
    if (p) Array.prototype.forEach.call(s.options, function (o, i) { if (o.getAttribute('data-key') === p) s.selectedIndex = i; });
    s.addEventListener('change', upd);
    s.form.addEventListener('reset', function () { setTimeout(upd, 0); });
    upd();
  });
  // First visit on a Georgian page from a non-Georgian browser: offer this page's English version once. Never redirects.
  var lc = 'x', bl = ((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  var enLink = document.querySelector('a.seg[hreflang="en"]');
  try { lc = localStorage.getItem('lang-choice'); } catch (e) {}
  if (!en && enLink && lc === null && bl.indexOf('ka') !== 0 && !/^\/en(\/|$)/.test(location.pathname)) {
    window.addEventListener('load', function () { setTimeout(function () {
      var bar = document.createElement('div');
      bar.className = 'langp'; bar.setAttribute('role', 'dialog'); bar.setAttribute('aria-labelledby', 'langp-t');
      bar.innerHTML = '<p id="langp-t" lang="en">Continue in English?</p><div class="langp-b"><button type="button" class="langp-en" lang="en">English</button><button type="button" class="langp-ka">ქართული</button></div><button type="button" class="langp-x" aria-label="Close" lang="en">&times;</button>';
      function pick(v) {
        try { localStorage.setItem('lang-choice', v); } catch (e) {}
        document.removeEventListener('keydown', esc); bar.remove();
        if (v === 'en') location.href = enLink.getAttribute('href');
      }
      function esc(e) { if (e.key === 'Escape') pick('ka'); }
      bar.querySelector('.langp-en').addEventListener('click', function () { pick('en'); });
      bar.querySelector('.langp-ka').addEventListener('click', function () { pick('ka'); });
      bar.querySelector('.langp-x').addEventListener('click', function () { pick('ka'); });
      document.addEventListener('keydown', esc);
      var mbar = document.querySelector('.mbar');
      if (mbar && mbar.offsetHeight) bar.style.bottom = mbar.offsetHeight + 'px';
      var cw = document.documentElement.clientWidth;
      bar.style.left = cw / 2 + 'px'; bar.style.width = Math.min(560, cw - 16) + 'px';
      var sk = b.querySelector('.skip');
      b.insertBefore(bar, sk ? sk.nextSibling : b.firstChild);
    }, 800); });
  }
  // Analytics: put the real IDs here. Nothing loads while they are the placeholders.
  var GA_ID = 'G-XXXXXXX', PIXEL_ID = '1318699797338247';
  var gaOn = /^G-[A-Z0-9]+$/.test(GA_ID) && GA_ID !== 'G-XXXXXXX', pxOn = /^\d+$/.test(PIXEL_ID);
  if (gaOn) {
    var gs = document.createElement('script'); gs.async = true;
    gs.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID; document.head.appendChild(gs);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag('js', new Date()); gtag('config', GA_ID);
  }
  if (pxOn) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    if (gaOn) gtag('event', 'Contact', { method: 'WhatsApp', link_url: a.href.split('?')[0] });
    if (pxOn) fbq('track', 'Contact');
  });
})();
