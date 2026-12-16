(function () {
  var b = document.body;
  var tb = document.getElementById('themeBtn');
  if (tb) tb.addEventListener('click', function () {
    var light = b.classList.contains('light');
    b.classList.toggle('light', !light);
    b.classList.toggle('dark', light);
    try { localStorage.setItem('gm-theme', light ? 'dark' : 'light'); } catch (e) {}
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
      var fd = new FormData(f); if (fd.get('bot-field')) { f.hidden = true; if (done) done.hidden = false; return; } fd.delete('bot-field'); if (!fd.get('_subject')) fd.append('_subject', 'gamochndi.ge: ' + (f.getAttribute('name') || 'form'));
      fetch((window.GM_FORM_URL || 'https://formspree.io/f/xnpvdowb'), { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.hidden = true; if (done) done.hidden = false; if (pxOn && f.hasAttribute('data-demo')) fbq('track', 'Lead'); })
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
