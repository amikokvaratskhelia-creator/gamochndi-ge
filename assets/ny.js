/* New Year 2027: one slim strip, a small hat on the logo, light snow (can be turned off) and one small reindeer. Switches itself off after 31 Dec 2026 (Tbilisi time). */
(function () {
  var END = new Date('2027-01-01T00:00:00+04:00').getTime();
  if (Date.now() >= END || document.getElementById('ny-bar')) return;
  var en = document.body.classList.contains('en');
  var T = en
    ? { txt: 'New Year offer: a free short Reel with your website (first 5 clients).', btn: 'Details', snowOn: 'Snow on', snowOff: 'Snow off', wa: 'Hello, I would like the New Year offer (website + free Reel).' }
    : { txt: 'საახალწლო: საიტთან ერთად უფასო მოკლე რილსი (პირველ 5 კლიენტს).', btn: 'მინდა', snowOn: 'თოვლი ჩართულია', snowOff: 'თოვლი გამორთულია', wa: 'გამარჯობა, მინდა ახალი წლის შეთავაზება (საიტი + უფასო რილსი).' };
  var st = document.createElement('style');
  st.textContent = '#ny-bar{display:flex;align-items:center;justify-content:center;gap:10px;padding:7px 14px;background:#FFD400;color:#0B0B0D;font:600 13.5px/1.35 "Noto Sans Georgian",Inter,system-ui,sans-serif;text-align:center}' +
    '#ny-bar a{flex:none;background:#0B0B0D;color:#FFD400;border-radius:999px;padding:4px 12px;font-size:12.5px;text-decoration:none}' +
    '.brand{position:relative}.ny-hat{position:absolute;left:-6px;top:-13px;width:28px;height:24px;transform:rotate(-14deg);pointer-events:none}' +
    '@media (max-width:480px){#ny-bar{font-size:12.5px;padding:6px 10px;text-align:left}}' +
    '#ny-bar .ny-snow{flex:none;border:0;background:rgba(11,11,13,.12);color:#0B0B0D;border-radius:999px;width:26px;height:26px;padding:0;cursor:pointer;font-size:13px;line-height:26px}#ny-bar .ny-snow[aria-pressed="false"]{opacity:.4}' +
    '#ny-snow{position:fixed;inset:0;width:100%;height:100%;z-index:55;pointer-events:none}' +
    '#ny-deer{position:fixed;left:16px;bottom:14px;z-index:25;width:50px;height:50px;pointer-events:none;filter:drop-shadow(0 6px 10px rgba(0,0,0,.35))}#ny-deer svg{display:block;width:100%;height:100%}' +
    '#ny-deer .ny-nose{animation:nyNose 2.4s ease-in-out infinite}#ny-deer .ny-body{animation:nyBob 6s ease-in-out infinite}' +
    '@keyframes nyNose{0%,100%{opacity:1}50%{opacity:.55}}@keyframes nyBob{0%,86%,100%{transform:translateY(0)}90%{transform:translateY(-3px)}94%{transform:translateY(0)}}' +
    '@media (prefers-reduced-motion: reduce){#ny-deer .ny-nose,#ny-deer .ny-body{animation:none}}' +
    '@media (max-width:720px){#ny-deer{width:38px;height:38px;left:10px;bottom:calc(92px + env(safe-area-inset-bottom))}}';
  document.head.appendChild(st);
  var bar = document.createElement('div'); bar.id = 'ny-bar';
  bar.innerHTML = '<span>' + T.txt + '</span><a href="https://wa.me/995593519476?text=' + encodeURIComponent(T.wa) + '" rel="noopener" target="_blank">' + T.btn + '</a>';
  document.body.insertBefore(bar, document.body.firstChild);
  var hat = '<svg class="ny-hat" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 22 C6 6 17 2 25 10 C22 9 17 10 15 14 L5 22Z" fill="#E5322D"/><path d="M2 20 L16 13 L19 19 L5 25Z" fill="#F7F7F5"/><circle cx="25" cy="8" r="3.6" fill="#F7F7F5"/></svg>';
  var br = document.querySelectorAll('.hdr a.brand');
  for (var i = 0; i < br.length; i++) br[i].insertAdjacentHTML('afterbegin', hat);
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var KEY = 'ny-snow', snowOn = !calm;
  try { var saved = localStorage.getItem(KEY); if (saved === '0') snowOn = false; if (saved === '1') snowOn = true; } catch (e) {}
  bar.insertAdjacentHTML('beforeend', '<button type="button" class="ny-snow" aria-pressed="' + snowOn + '" title="' + (snowOn ? T.snowOn : T.snowOff) + '" aria-label="' + (snowOn ? T.snowOn : T.snowOff) + '">❄</button>');
  /* small reindeer, bottom left (the chat button is bottom right) */
  var deer = document.createElement('div'); deer.id = 'ny-deer'; deer.setAttribute('aria-hidden', 'true');
  deer.innerHTML = '<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><g class="ny-body">' +
    '<path d="M44 15c-1-5-3-8-6-11M41 9l-5 0M44 15c2-5 5-8 9-10M49 9l4 3" fill="none" stroke="#7A4A22" stroke-width="2.2" stroke-linecap="round"/>' +
    '<rect x="17" y="43" width="3.4" height="15" rx="1.7" fill="#8F5A2C"/><rect x="23" y="44" width="3.4" height="14" rx="1.7" fill="#A66B37"/>' +
    '<rect x="36" y="44" width="3.4" height="14" rx="1.7" fill="#A66B37"/><rect x="41" y="43" width="3.4" height="15" rx="1.7" fill="#8F5A2C"/>' +
    '<ellipse cx="30" cy="39" rx="17" ry="9.5" fill="#B97A44"/><ellipse cx="29" cy="43" rx="11" ry="4.2" fill="#D9A877"/>' +
    '<circle cx="13.5" cy="35" r="3" fill="#F2E3CF"/>' +
    '<path d="M38 35l6-14 7 2-4 16z" fill="#B97A44"/>' +
    '<path d="M38.5 31.5c3 1.6 6.5 2.1 9.5 1.6l-.8 3.6c-3.2.4-6.6-.2-9.8-1.8z" fill="#FFD400"/><path d="M44 34l-1.5 7 3 .4 .6-6.6z" fill="#FF7A1A"/>' +
    '<ellipse cx="49" cy="20" rx="7" ry="5" fill="#B97A44"/><ellipse cx="55" cy="22.5" rx="5" ry="3.6" fill="#C98A55"/>' +
    '<ellipse cx="43.5" cy="16.5" rx="3.4" ry="1.6" transform="rotate(-28 43.5 16.5)" fill="#8F5A2C"/>' +
    '<circle cx="49.5" cy="18.5" r="1.2" fill="#0B0B0D"/>' +
    '<circle class="ny-nose" cx="59.6" cy="22.2" r="2.6" fill="#FF3D3D"/></g></svg>';
  document.body.appendChild(deer);

  /* light snow on a canvas, few flakes, paused when the tab is hidden */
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
    ctx.fillStyle = '#FFFFFF';
    var n = W < 720 ? 16 : 34; flakes = [];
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
