/* "How your site comes to life": a laptop flies in from the side as the section scrolls into view, opens,
   and its screen then tells the story by itself: a chat with us, the layout assembling, the finished site,
   then a booking coming in. The page is never held: elements carry data-at / data-off thresholds (0..1 of the story, PLAY ms long). */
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
  var raf = 0, rolled = false, t0 = 0, PLAY = 4000;
  function upd() {
    raf = 0; var odo = window.gmOdo;
    var H = innerHeight;
    // a: the approach, while the section climbs from the bottom of the screen to the top
    var sr = stage.getBoundingClientRect(), a = cl((H - sr.top) / (H * .5));
    // q: the story, which starts once the laptop is in view
    if (!t0 && a > .98) t0 = Date.now();
    var q = t0 ? cl((Date.now() - t0) / PLAY) : 0;
    var st = sec.style, f = ease(a);
    st.setProperty('--fly', f.toFixed(3));
    st.setProperty('--lid', (.35 + .65 * ease(cl((a - .3) / .7 + q * 4))).toFixed(3));
    for (var i = 0; i < items.length; i++) {
      var o = items[i], on = q < o.off && (o.at < 0 || (q >= o.at && (o.at > 0 || a > .98)));
      if (on !== o.on) { o.on = on; o.el.classList.toggle('on', on); }
    }
    // prices on the little site roll in once it appears
    // the booking counter ticks up at the end of the story
    if (cn && odo) {
      var n = 3 + Math.round(cl((q - .86) / .13) * 21);
      if (n !== lastN) { lastN = n; odo(cn, String(n)); }
    }
    if (t0 && q < 1) raf = requestAnimationFrame(upd);
  }
  function q() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); upd();
})();
