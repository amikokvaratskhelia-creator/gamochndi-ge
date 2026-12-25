/* New Year pricing. Until 31 Dec 2026 23:59 (Tbilisi) the current prices are the holiday discount and the
   1 January price is shown struck through next to them. From 1 Jan 2027 the new prices replace the old ones
   everywhere on the page by themselves. Calculator inputs and results are left alone (data-noprice).
   Text that only holds from 1 Jan sits in [data-2027-only] (hidden until then, already in 2027 prices, never remapped);
   text that only holds until 31 Dec sits in [data-ny-only]. data-was on a price overrides the struck 1 January label. */
(function () {
  var END = new Date('2027-01-01T00:00:00+04:00').getTime();
  var MAP = { 300: 400, 600: 799, 999: 1299, 1000: 1299, 1500: 1999, 100: 130, 150: 200, 700: 910, 1050: 1400 };
  var en = document.body.classList.contains('en'), after = Date.now() >= END;
  window.GM_PRICE_AFTER = after;
  window.gmPrice = function (n) { return after && MAP[n] ? MAP[n] : n; };
  function money(n) { return n + ' ₾'; }
  var PRICE_SEL = '.plan-price,.prow-price,.price,.pricebox .big,.duo b,.ptag-n,[data-p]';
  function skip(el) { return !!(el.closest && el.closest('[data-noprice],[data-2027-only],#calc .cx-num,script,style,textarea,input')); }
  function numOf(el) { var t = (el.firstChild && el.firstChild.nodeType === 3 ? el.firstChild.textContent : el.textContent) || ''; var m = t.replace(/\s/g, '').match(/\$?(\d{2,4})/); return m ? +m[1] : 0; }
  if (!after) {
    // struck-through 1 January price next to each price
    Array.prototype.forEach.call(document.querySelectorAll(PRICE_SEL), function (el) {
      if (skip(el) || el.querySelector('.was')) return;
      var n = numOf(el); if (!MAP[n] || n < 300) return;
      var w = el.getAttribute('data-was') || money(MAP[n]);
      var s = document.createElement('s'); s.className = 'was'; s.textContent = w;
      s.setAttribute('aria-label', (en ? 'from 1 January ' : '1 იანვრიდან ') + w);
      el.appendChild(s);
    });
    // countdown to the end of the discount
    var cds = document.querySelectorAll('[data-countdown]');
    if (cds.length) {
      var tick = function () {
        var ms = Math.max(0, END - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
        var t = en ? (d ? d + (d === 1 ? ' day ' : ' days ') : '') + h + ' h ' + m + ' min left' : 'დარჩა ' + (d ? d + ' დღე ' : '') + h + ' სთ ' + m + ' წთ';
        Array.prototype.forEach.call(cds, function (c) { c.textContent = t; });
        if (ms <= 0) location.reload();
      };
      tick(); setInterval(tick, 30000);
    }
    return;
  }
  // after 1 January: swap old amounts for new ones in the page text, now and in anything added later (chat, free check)
  document.documentElement.classList.add('prices-2027');
  var reList = /\b(300|600|999)\b(?=(?:,\s?\d{3,4})*,?\s(?:ან|და)\s\d{3,4}\s?₾)/g, reKa = /(^|[^\d])(\d{2,4})(\s?₾)/g, reEn = /\$(\d{2,4})(?!\d)/g;
  // One-page also gets the monthly fee: add it where the text lists Start's fee next to it, and in the contact form option
  var reOne = /((?:ერთგვერდიანი|One-page),? 300 ₾)(?=, (?:სტარტი|Start) 300 ₾ \+ (50 ₾(?:\/თვე| თვეში|\/month| a month)))/g, reOpt = /(ერთგვერდიანი|One-page), 300 ₾$/;
  function remap(t) {
    return t.replace(reOne, '$1 + $2').replace(reOpt, '$& + 50 ₾' + (en ? '/month' : '/თვე'))
      .replace(reList, function (num) { return MAP[num] || num; })
      .replace(reKa, function (a, pre, num, cur) { return a === '–300 ₾' ? a : pre + (MAP[num] || num) + cur; }) // 150–300 ₾ is what clients pay Meta, not our price
      .replace(reEn, function (a, num) { return '$' + (MAP[num] || num); });
  }
  function fix(node) {
    if (node.nodeType === 3) {
      var p = node.parentNode; if (!p || skip(p)) return;
      var t = node.nodeValue, n = remap(t);
      if (n !== t) node.nodeValue = n;
      return;
    }
    if (node.nodeType !== 1 || skip(node)) return;
    if (node.hasAttribute && node.hasAttribute('data-ny-only')) { node.remove(); return; }
    for (var c = node.firstChild, nx; c; c = nx) { nx = c.nextSibling; fix(c); }
  }
  function run() { fix(document.body); }
  run();
  document.title = remap(document.title);
  // the contact form sends the option's value, not its text
  Array.prototype.forEach.call(document.querySelectorAll('select[name="plan"] option[value]'), function (o) { o.value = remap(o.value); });
  if ('MutationObserver' in window) new MutationObserver(function (ms) {
    ms.forEach(function (m) { Array.prototype.forEach.call(m.addedNodes, fix); });
  }).observe(document.body, { childList: true, subtree: true });
})();
