/* Liquid transitions: the theme switch (used by site.js) and the Georgian/English switch.
   Loaded early and without defer, because the new page has to catch its 'pagereveal' before it is first drawn. */
(function () {
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* liquid switch: a few drops land first, then the new colour pours out of the button and floods the page.
     Every frame is one clip path made of wobbly blobs; the same number of points in every frame. */
  function liquidFrames(x, y, R, lag) {
    var W = innerWidth, H = innerHeight, N = 64, P = 30, out = [], blobs = [], seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function ease(k) { return k <= 0 ? 0 : k >= 1 ? 1 : 1 - Math.pow(1 - k, 3); }
    // the drops: fall in sequence near the button, then across the page
    var nd = W < 700 ? 5 : 7;
    for (var i = 0; i < nd; i++) {
      var dx = x - (0.15 + rnd() * 0.75) * W * (i < 2 ? 0.35 : 1), dy = y + (0.12 + rnd() * 0.8) * H * (i < 2 ? 0.4 : 1);
      blobs.push({ x: Math.max(20, Math.min(W - 20, dx)), y: Math.max(20, Math.min(H - 20, dy)), t0: 0.04 + i * 0.05, t1: 0.42 + i * 0.05, r0: 26 + rnd() * 40, r1: 0, ph: rnd() * 6.3, drop: true });
    }
    // the flood from the button
    blobs.push({ x: x, y: y, t0: 0.18, t1: 1, r0: R * 1.25, ph: 1.3, drop: false });
    function shape(k, rev, wk) {
      if (wk == null) wk = k;
      var d = '';
      for (var b = 0; b < blobs.length; b++) {
        var o = blobs[b], r;
        if (o.drop) {
          // a drop splashes in fast, then keeps spreading slowly until the flood swallows it
          var a = (k - o.t0) / 0.12, sp = (k - o.t0) / 0.9;
          r = k < o.t0 ? 0 : o.r0 * ease(a) + (o.r0 * 3.2) * ease(sp) * ease(sp);
        } else {
          var q = Math.min(1, (k - o.t0) / (o.t1 - o.t0));
          r = k < o.t0 ? 0 : o.r0 * (q < 0.5 ? 2 * q * q : 1 - Math.pow(-2 * q + 2, 2) / 2);
        }
        for (var j = 0; j < P; j++) {
          var jj = rev ? P - j : j, th = jj / P * Math.PI * 2;
          var w = 1 + 0.09 * Math.sin(3 * th + o.ph + wk * 7) + 0.05 * Math.sin(5 * th - o.ph * 2 - wk * 5) + 0.03 * Math.sin(9 * th + wk * 11);
          var rr = Math.max(0, r * w), px = (o.x + Math.cos(th) * rr).toFixed(1), py = (o.y + Math.sin(th) * rr * (o.drop ? 1.08 : 1)).toFixed(1);
          d += (j ? 'L' : 'M') + px + ' ' + py;
        }
        d += 'Z';
      }
      return d;
    }
    if (!lag) {
      for (var f = 0; f <= N; f++) out.push('path("' + shape(f / N) + '")');
      return out;
    }
    // with a lag: a coloured rim runs ahead and the new page follows right behind it
    var page = [], ring = [];
    for (var g = 0; g <= N; g++) {
      var k = g / N * (1 + lag), wk = Math.min(1, k), inner = shape(k - lag, true, wk);
      page.push('path("' + shape(k - lag, false, wk) + '")');
      ring.push('path("' + shape(Math.min(1, k)) + inner + '")');
    }
    return { page: page, ring: ring };
  }
  window.gmLiquid = liquidFrames;
  // only the language switch animates between pages; every other link opens as usual
  var K = 'gm-vt-lang';
  function read() { try { var v = JSON.parse(sessionStorage.getItem(K) || 'null'); return v && Date.now() - v.t < 5000 ? v : null; } catch (e) { return null; } }
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a.seg');
    if (!a || RM) return;
    var x = e.clientX, y = e.clientY;
    if (!x && !y) { var r = a.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
    try { sessionStorage.setItem(K, JSON.stringify({ x: x / innerWidth, y: y / innerHeight, t: Date.now() })); } catch (err) {}
  }, true);
  addEventListener('pageswap', function (e) {
    if (!e.viewTransition) return;
    if (!read()) { e.viewTransition.skipTransition(); return; }
    document.documentElement.classList.add('vt-ink');
  });
  addEventListener('pagereveal', function (e) {
    var t = e.viewTransition; if (!t) return;
    var v = read(); try { sessionStorage.removeItem(K); } catch (err) {}
    if (!v || RM) { t.skipTransition(); return; }
    var de = document.documentElement, W = innerWidth, H = innerHeight, x = v.x * W, y = v.y * H;
    var R = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    de.classList.add('vt-ink');
    // a yellow layer that only exists for the transition: it becomes the rim of the wave
    var ink = document.createElement('div'); ink.className = 'vt-lang-ink'; ink.setAttribute('aria-hidden', 'true');
    (document.body || de).appendChild(ink);
    function done() { de.classList.remove('vt-ink'); if (ink.parentNode) ink.parentNode.removeChild(ink); }
    t.ready.then(function () {
      var fr = liquidFrames(x, y, R, 0.14), o = { duration: 1600, easing: 'linear' };
      de.animate({ clipPath: fr.page }, Object.assign({ pseudoElement: '::view-transition-new(root)' }, o));
      de.animate({ clipPath: fr.ring }, Object.assign({ pseudoElement: '::view-transition-new(gm-ink)' }, o));
      de.animate([{ opacity: 1 }, { opacity: 1, offset: .5 }, { opacity: 0 }], Object.assign({ pseudoElement: '::view-transition-group(gm-ink)' }, o));
    }).catch(done);
    t.finished.then(done, done);
  });
})();
