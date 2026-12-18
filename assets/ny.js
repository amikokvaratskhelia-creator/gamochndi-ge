/* New Year 2027: one slim strip, a small hat on the logo, light snow (can be turned off) and a small flying reindeer with a sleigh. Switches itself off after 31 Dec 2026 (Tbilisi time). */
(function () {
  var END = new Date('2027-01-01T00:00:00+04:00').getTime();
  if (Date.now() >= END || document.getElementById('ny-bar')) return;
  var en = document.body.classList.contains('en');
  var T = en
    ? { txt: 'New Year prices until 31 December<span class="ny-x">, plus a free short Reel with your website for the first 5 clients</span>', btn: 'Details', snowOn: 'Snow on', snowOff: 'Snow off', wa: 'Hello, I would like the New Year offer (website + free Reel).' }
    : { txt: 'საახალწლო ფასები 31 დეკემბრამდე<span class="ny-x">, პირველ 5 კლიენტს საიტთან ერთად უფასო რილსიც</span>', btn: 'მინდა', snowOn: 'თოვლი ჩართულია', snowOff: 'თოვლი გამორთულია', wa: 'გამარჯობა, მინდა ახალი წლის შეთავაზება (საიტი + უფასო რილსი).' };
  var st = document.createElement('style');
  st.textContent = '#ny-bar{display:flex;align-items:center;justify-content:center;gap:10px;padding:7px 14px;background:#15171C;color:#FFFFFF;font:600 13.5px/1.35 FiraGO,"Noto Sans Georgian",system-ui,sans-serif;text-align:center}' +
    '#ny-bar a{flex:none;background:#FFD500;color:#15171C;border-radius:999px;padding:4px 12px;font-size:12.5px;text-decoration:none}' +
    '.brand{position:relative}.ny-hat{position:absolute;left:-6px;top:-13px;width:28px;height:24px;transform:rotate(-14deg);pointer-events:none}' +
    '@media (max-width:720px){#ny-bar .ny-x{display:none}}@media (max-width:480px){#ny-bar{font-size:12.5px;padding:6px 10px;text-align:left}}' +
    '#ny-bar .ny-cd{flex:none;color:#FFD500;font-feature-settings:"tnum"}#ny-bar .ny-snow{flex:none;border:0;background:rgba(255,255,255,.14);color:#FFFFFF;border-radius:999px;width:26px;height:26px;padding:0;cursor:pointer;font-size:13px;line-height:26px}#ny-bar .ny-snow[aria-pressed="false"]{opacity:.4}' +
    '#ny-snow{position:fixed;inset:0;width:100%;height:100%;z-index:55;pointer-events:none}' +
    '#ny-deer{position:fixed;left:0;top:24vh;z-index:15;pointer-events:none;filter:drop-shadow(0 8px 10px rgba(0,0,0,.35));transform:translate(-220px,30px);animation:nyFly 16s linear infinite;animation-delay:1.5s}' +
    '#ny-deer .ny-wave{display:flex;align-items:flex-end;animation:nyWave 1.7s ease-in-out infinite alternate}' +
    '#ny-deer svg{display:block;overflow:visible}#ny-deer .ny-rd{width:88px;height:80px}#ny-deer .ny-sl{width:62px;height:47px;margin:0 -6px 4px 0}' +
    '#ny-deer .ny-bob{animation:nyBob .42s ease-in-out infinite}' +
    '#ny-deer .ny-head{transform-origin:88px 30px;animation:nyHead .84s ease-in-out infinite}' +
    '#ny-deer .ny-leg{animation:nyLeg .42s ease-in-out infinite alternate}#ny-deer .ny-leg.b{animation-delay:-.21s}' +
    '#ny-deer .ny-lf .ny-leg{transform-origin:79px 59px}#ny-deer .ny-lb .ny-leg{transform-origin:43px 57px}' +
    '#ny-deer .ny-nose{animation:nyNose 1.6s ease-in-out infinite}' +
    '@keyframes nyFly{0%{transform:translate(-220px,40px)}65%{transform:translate(calc(100vw + 40px),-30px)}100%{transform:translate(calc(100vw + 40px),-30px)}}' +
    '@keyframes nyWave{from{transform:translateY(-34px) rotate(-5deg)}to{transform:translateY(34px) rotate(5deg)}}' +
    '@keyframes nyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}' +
    '@keyframes nyHead{0%,100%{transform:rotate(0)}50%{transform:rotate(-5deg)}}' +
    '@keyframes nyLeg{from{transform:rotate(-30deg)}to{transform:rotate(24deg)}}' +
    '@keyframes nyNose{0%,100%{opacity:1}50%{opacity:.5}}' +
    '@media (prefers-reduced-motion: reduce){#ny-deer{display:none}}' +
    '@media (max-width:720px){#ny-deer{top:var(--ny-top,150px);animation-name:nyFlyM;animation-duration:11s}#ny-deer .ny-rd{width:62px;height:56px}#ny-deer .ny-sl{width:44px;height:33px;margin:0 -4px 3px 0}#ny-deer .ny-wave{animation-name:nyWaveM}}' +
    '@keyframes nyFlyM{0%{transform:translate(-170px,0)}65%{transform:translate(calc(100vw + 30px),0)}100%{transform:translate(calc(100vw + 30px),0)}}' +
    '@keyframes nyWaveM{from{transform:translateY(-4px) rotate(-6deg)}to{transform:translateY(16px) rotate(6deg)}}';
  document.head.appendChild(st);
  var bar = document.createElement('div'); bar.id = 'ny-bar';
  bar.innerHTML = '<span>' + T.txt + '</span><a href="https://wa.me/995593519476?text=' + encodeURIComponent(T.wa) + '" rel="noopener" target="_blank">' + T.btn + '</a>';
  document.body.insertBefore(bar, document.body.firstChild);
  var hat = '<svg class="ny-hat" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 22 C6 6 17 2 25 10 C22 9 17 10 15 14 L5 22Z" fill="#E5322D"/><path d="M2 20 L16 13 L19 19 L5 25Z" fill="#F7F7F5"/><circle cx="25" cy="8" r="3.6" fill="#F7F7F5"/></svg>';
  var br = document.querySelectorAll('.hdr a.brand');
  for (var i = 0; i < br.length; i++) br[i].insertAdjacentHTML('afterbegin', hat);
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'ny-snow', snowOn = false;
  try { var saved = localStorage.getItem(KEY); if (saved === '0') snowOn = false; if (saved === '1') snowOn = true; } catch (e) {}
  bar.insertAdjacentHTML('beforeend', '<button type="button" class="ny-snow" aria-pressed="' + snowOn + '" title="' + (snowOn ? T.snowOn : T.snowOff) + '" aria-label="' + (snowOn ? T.snowOn : T.snowOff) + '">❄</button>');
  /* time left on the holiday prices */
  var cd = document.createElement('span'); cd.className = 'ny-cd'; bar.insertBefore(cd, bar.querySelector('a'));
  function left() { var ms = Math.max(0, END - Date.now()), d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5);
    var txt = en ? (d ? d + (d === 1 ? ' day ' : ' days ') : '') + h + ' h left' : 'დარჩა ' + (d ? d + ' დღე ' : '') + h + ' სთ'; if (window.gmOdo) gmOdo(cd, txt); else cd.textContent = txt; }
  left(); setInterval(left, 60000);

  /* light snow on a canvas, paused when the tab is hidden */
  var cv = null, ctx, flakes = [], raf = 0, W = 0, H = 0, dpr = 1;
  function size() { dpr = Math.min(window.devicePixelRatio || 1, 2); W = window.innerWidth; H = window.innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function flake(top) { return { x: Math.random() * W, y: top ? -10 : Math.random() * H, r: 0.8 + Math.random() * 1.8, s: 0.25 + Math.random() * 0.55, d: Math.random() * 6.28, a: 0.25 + Math.random() * 0.4 }; }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.s; f.d += 0.01; f.x += Math.sin(f.d) * 0.3;
      if (f.y > H + 5) flakes[i] = flake(true);
      ctx.globalAlpha = f.a; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
    }
    raf = requestAnimationFrame(tick);
  }
  function start() {
    if (!cv) {
      cv = document.createElement('canvas'); cv.id = 'ny-snow'; cv.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cv); ctx = cv.getContext('2d'); size();
      window.addEventListener('resize', size);
    }
    cv.style.display = '';
    ctx.fillStyle = document.body.classList.contains('dark') ? '#FFFFFF' : '#9AA6B8';
    var n = W < 720 ? 45 : 95; flakes = [];
    for (var i = 0; i < n; i++) flakes.push(flake(false));
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stop() { if (raf) cancelAnimationFrame(raf); raf = 0; if (cv) { ctx.clearRect(0, 0, W, H); cv.style.display = 'none'; } }
  document.addEventListener('visibilitychange', function () { if (!snowOn) return; if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else if (!raf && cv) raf = requestAnimationFrame(tick); });

  var btn = bar.querySelector('.ny-snow');
  btn.addEventListener('click', function () {
    snowOn = !snowOn;
    try { localStorage.setItem(KEY, snowOn ? '1' : '0'); } catch (e) {}
    btn.setAttribute('aria-pressed', snowOn); btn.title = snowOn ? T.snowOn : T.snowOff;
    btn.setAttribute('aria-label', btn.title);
    if (snowOn) start(); else stop();
  });
  if (snowOn) start();
})();
