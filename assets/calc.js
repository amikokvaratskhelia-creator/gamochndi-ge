(function () {
  var f = document.getElementById('calc'); if (!f) return;
  var en = document.body.classList.contains('en'), SITE = (window.gmPrice ? gmPrice(600) : 600);
  function fmt(n) { n = Math.round(n); var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return en ? '$' + s : s + ' ₾'; }
  var $ = function (id) { return document.getElementById(id); };
  var plat = $('c-plat'), pct = $('c-pct'), pctOut = $('c-pct-out'), n = $('c-n'), price = $('c-price');
  var chips = f.querySelectorAll('.cx-chip'), quick = f.querySelectorAll('#c-pctq button');
  var note = $('c-note'), oY = $('c-year'), oY2 = $('c-year2'), oF = $('c-formula'), oP = $('c-pay'), oN = $('c-pname');
  var bY = $('c-bar-y'), bS = $('c-bar-s'), sum = $('demo-calc'), oL = $('c-live');
  var shown = 0, raf = 0, pname = 'Booking.com';
  function fill(r) { var mn = +r.min, mx = +r.max, v = Math.min(mx, Math.max(mn, +r.value)); r.style.setProperty('--p', ((v - mn) / (mx - mn) * 100) + '%'); }
  function anim(to) {
    cancelAnimationFrame(raf); var from = shown, t0 = 0;
    function st(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 450), e = 1 - Math.pow(1 - k, 3); shown = from + (to - from) * e; oY.textContent = fmt(shown); if (oL) oL.textContent = fmt(shown); if (k < 1) raf = requestAnimationFrame(st); }
    raf = requestAnimationFrame(st);
  }
  function pickChip(c) {
    for (var i = 0; i < chips.length; i++) { var on = chips[i] === c; chips[i].classList.toggle('on', on); chips[i].setAttribute('aria-checked', on ? 'true' : 'false'); }
    plat.value = c.getAttribute('data-v'); pname = c.querySelector('b').textContent;
    note.textContent = c.getAttribute('data-note') || '';
    pct.value = c.getAttribute('data-pct');
  }
  function upd() {
    var p = Math.max(0, parseFloat(pct.value) || 0), cnt = Math.max(0, +n.value || 0), pr = Math.max(0, +price.value || 0);
    pctOut.textContent = String(p).replace('.', en ? '.' : ',');
    for (var i = 0; i < quick.length; i++) quick[i].classList.toggle('on', +quick[i].getAttribute('data-pct') === p);
    f.querySelectorAll('.cx-range').forEach(function (r) { var s = r.getAttribute('data-sync'); if (s && document.activeElement !== r) r.value = $(s).value; fill(r); });
    var m = cnt * pr * p / 100, y = m * 12;
    if (window.gmOdo) { gmOdo(oY, fmt(y)); if (oL) gmOdo(oL, fmt(y)); } else anim(y); oY2.textContent = fmt(y); oN.textContent = pname;
    var ord = /glovo|wolt/.test(plat.value);
    oF.innerHTML = cnt + (en ? ' × ' : (ord ? ' შეკვეთა × ' : ' ჯავშანი × ')) + fmt(pr) + ' × ' + p + '% = <b>' + fmt(m) + (en ? ' a month' : ' თვეში') + '</b>';
    var mx = Math.max(y, SITE) || 1; bY.style.width = (y / mx * 100) + '%'; bS.style.width = (SITE / mx * 100) + '%';
    if (m <= 0) oP.textContent = '—';
    else if (m >= SITE) oP.textContent = en ? 'less than 1 month' : '1 თვეზე ნაკლებში';
    else { var k = Math.ceil(SITE / m); oP.textContent = en ? k + (k === 1 ? ' month' : ' months') : k + ' თვეში'; }
    if (sum) sum.value = (en ? 'Calculator: ' : 'კალკულატორი: ') + pname + ', ' + p + '%, ' + cnt + (en ? '/month × ' : '/თვე × ') + fmt(pr) + ' → ' + fmt(m) + (en ? '/month' : '/თვე') + ', ' + fmt(y) + (en ? '/year' : '/წელი');
  }
  f.addEventListener('click', function (e) {
    var c = e.target.closest('.cx-chip'); if (c) { pickChip(c); upd(); return; }
    var q = e.target.closest('#c-pctq button'); if (q) { pct.value = q.getAttribute('data-pct'); upd(); return; }
    var b = e.target.closest('.cx-pm'); if (b) { var t = $(b.getAttribute('data-for')), d = +b.getAttribute('data-d'); t.value = Math.max(+t.min || 0, (+t.value || 0) + d); upd(); }
  });
  f.addEventListener('input', function (e) { var s = e.target.getAttribute && e.target.getAttribute('data-sync'); if (s) $(s).value = e.target.value; upd(); });
  f.addEventListener('submit', function (e) { e.preventDefault(); upd(); });
  pickChip(f.querySelector('.cx-chip.on') || chips[0]); upd();
})();
