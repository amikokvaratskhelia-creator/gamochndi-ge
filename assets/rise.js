/* "How your site comes to life": a laptop flies in from the side as the section scrolls into view, opens,
   and its screen tells the story with the scroll: a chat with us, the layout assembling, the finished site,
   then a booking coming in. One rAF per scroll; elements carry data-at / data-off thresholds (0..1 of the pinned part). */
(function () {
  var sec = document.getElementById('build'); if (!sec) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = Array.prototype.slice.call(sec.querySelectorAll('[data-at],[data-off]')).map(function (el) {
    return { el: el, at: el.hasAttribute('data-at') ? +el.getAttribute('data-at') : -1, off: el.hasAttribute('data-off') ? +el.getAttribute('data-off') : 2, on: null };
  });
  var stage = sec.querySelector('.rise-stage') || sec, prices = sec.querySelectorAll('.ms-p,.ms-rn'), cn = sec.querySelector('.rs-cn'), lastN = -1;
  function showAll() { items.forEach(function (o) { o.el.classList.toggle('on', o.off > 1); }); }
  if (RM) { sec.classList.add('rise-done'); showAll(); return; }
  sec.classList.add('rise-on');
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  var raf = 0, rolled = false;
  function upd() {
    raf = 0; var odo = window.gmOdo;
    var r = sec.getBoundingClientRect(), H = innerHeight, span = r.height - H;
    // a: the approach, while the section climbs from the bottom of the screen to the top
    var sr = stage.getBoundingClientRect(), a = cl((H - sr.top) / (H * .5));
    var q = span > 0 ? cl(-r.top / span) : 1;
    var st = sec.style, f = ease(a);
    st.setProperty('--fly', f.toFixed(3));
    st.setProperty('--lid', (.35 + .65 * ease(cl((a - .3) / .7 + q * 4))).toFixed(3));
    for (var i = 0; i < items.length; i++) {
      var o = items[i], on = q < o.off && (o.at < 0 || (q >= o.at && (o.at > 0 || a > .98)));
      if (on !== o.on) { o.on = on; o.el.classList.toggle('on', on); }
    }
    // prices on the little site roll in once it appears
    if (!rolled && q >= .7 && odo) { rolled = true; Array.prototype.forEach.call(prices, function (p) { odo(p, p.textContent); }); }
    // the booking counter ticks up as you keep scrolling
    if (cn && odo) {
      var n = 3 + Math.round(cl((q - .86) / .13) * 21);
      if (n !== lastN) { lastN = n; odo(cn, String(n)); }
    }
  }
  function q() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); upd();
})();
