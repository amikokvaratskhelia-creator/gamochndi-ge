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
  // Forms are sent to Formspree (the site is hosted on GitHub Pages, which has no form handling).
  var FORM_URL = window.GM_FORM_URL || 'https://formspree.io/f/xnpvdowb';
  window.GM_FORM_URL = FORM_URL;
  window.gmLead = function () { try { if (window.fbq) fbq('track', 'Lead'); } catch (x) {} };
  Array.prototype.forEach.call(document.querySelectorAll('form[name="contact"]'), function (f) {
    var box = f.parentNode, done = box.querySelector('.done-wrap'), err = f.querySelector('.form-err');
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (err) err.hidden = true;
      var fd = new FormData(f);
      if (!fd.get('_subject')) fd.append('_subject', 'gamochndi.ge: ახალი შეტყობინება საიტიდან');
      fetch(FORM_URL, { method: 'POST', headers: { 'Accept': 'application/json' }, body: fd })
        .then(function (r) { if (!r.ok) throw new Error(r.status); f.hidden = true; if (done) done.hidden = false; window.gmLead(); })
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
  // Analytics: the Meta pixel ID. Nothing loads unless it is a numeric ID.
  var PIXEL_ID = '1318699797338247';
  var pxOn = /^\d+$/.test(PIXEL_ID);
  if (pxOn) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL_ID); fbq('track', 'PageView');
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me/"]');
    if (!a) return;
    if (pxOn) fbq('track', 'Contact');
  });
})();
