/* "We build your site" scene: as you scroll, a laptop rises, its lid opens and a site assembles on the screen,
   block by block, until the real client site appears. Transforms and opacity only, one rAF per scroll. */
(function () {
  var sec = document.getElementById('build'); if (!sec) return;
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (RM) { sec.classList.add('rise-done'); return; }
  sec.classList.add('rise-on');
  var steps = sec.querySelectorAll('.rise-steps li'), raf = 0;
  function cl(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function ease(x) { return 1 - Math.pow(1 - x, 3); }
  function upd() {
    raf = 0;
    var r = sec.getBoundingClientRect(), H = innerHeight, span = r.height - H;
    var p = span > 0 ? cl(-r.top / span) : 1;
    // 0 .. .3 rise, .2 .. .45 lid opens, .45 .. .85 site builds, .85 .. 1 real site
    var st = sec.style;
    st.setProperty('--lift', ease(cl(p / .3)).toFixed(3));
    st.setProperty('--lid', ease(cl((p - .18) / .27)).toFixed(3));
    var b = cl((p - .42) / .4);
    st.setProperty('--b', b.toFixed(3));
    st.setProperty('--real', ease(cl((p - .84) / .12)).toFixed(3));
    for (var i = 0; i < steps.length; i++) steps[i].classList.toggle('on', b > i / steps.length + .02 || p > .9);
  }
  function q() { if (!raf) raf = requestAnimationFrame(upd); }
  addEventListener('scroll', q, { passive: true }); addEventListener('resize', q); upd();
})();
