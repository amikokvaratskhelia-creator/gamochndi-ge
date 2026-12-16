(function () {
  var f = document.getElementById('calc'); if (!f) return;
  var en = document.body.classList.contains('en'), cur = en ? '$' : ' ₾', SITE = 600;
  function fmt(n) { n = Math.round(n); var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' '); return en ? '$' + s : s + ' ₾'; }
  var plat = f.elements.platform, n = f.elements.count, price = f.elements.price, pct = f.elements.pct;
  var note = document.getElementById('c-note'), cw = document.getElementById('c-pctwrap');
  var oM = document.getElementById('c-month'), oY = document.getElementById('c-year'), oP = document.getElementById('c-pay'), sum = document.getElementById('demo-calc');
  function upd() {
    var o = plat.options[plat.selectedIndex], custom = o.value === 'custom';
    cw.hidden = !custom;
    if (!custom) pct.value = o.getAttribute('data-pct');
    note.textContent = o.getAttribute('data-note') || '';
    var p = Math.max(0, parseFloat(pct.value) || 0), m = Math.max(0, +n.value || 0) * Math.max(0, +price.value || 0) * p / 100;
    oM.textContent = fmt(m); oY.textContent = fmt(m * 12);
    if (m <= 0) oP.textContent = '—';
    else if (m >= SITE) oP.textContent = en ? 'less than 1 month' : '1 თვეზე ნაკლებში';
    else { var k = Math.ceil(SITE / m); oP.textContent = en ? k + (k === 1 ? ' month' : ' months') : k + ' თვეში'; }
    if (sum) sum.value = (en ? 'Calculator: ' : 'კალკულატორი: ') + o.text + ', ' + p + '%, ' + n.value + (en ? '/month × ' : '/თვე × ') + price.value + cur.trim() + ' → ' + fmt(m) + (en ? '/month' : '/თვე') + ', ' + fmt(m * 12) + (en ? '/year' : '/წელი');
  }
  f.addEventListener('input', upd); f.addEventListener('change', upd);
  f.addEventListener('submit', function (e) { e.preventDefault(); upd(); });
  upd();
})();
