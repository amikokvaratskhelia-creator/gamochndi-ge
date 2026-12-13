/* New Year 2027 promo: top strip, light snow, countdown. Switches itself off after 31 Dec 2026 (Tbilisi time). */
(function () {
  var END = new Date('2027-01-01T00:00:00+04:00').getTime();
  var now = Date.now();
  if (now >= END || document.getElementById('ny-bar')) return;
  var en = document.body.classList.contains('en') || document.documentElement.lang === 'en';
  var days = Math.max(1, Math.ceil((END - now) / 86400000));
  var T = en
    ? { lead: 'New Year offer', txt: 'First 5 clients get a free short Reel with their website.', left: days === 1 ? 'Last day' : days + ' days left', btn: 'Claim it', snow: 'Snow', wa: 'Hello, I would like the New Year offer (website + free Reel).' }
    : { lead: 'ახალი წლის შეთავაზება', txt: 'პირველ 5 კლიენტს საიტთან ერთად უფასო მოკლე რილსი.', left: days === 1 ? 'ბოლო დღეა' : 'დარჩა ' + days + ' დღე', btn: 'მინდა', snow: 'თოვლი', wa: 'გამარჯობა, მინდა ახალი წლის შეთავაზება (საიტი + უფასო რილსი).' };
  var css = '#ny-bar{position:relative;z-index:60;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px 14px;padding:9px 16px;background:linear-gradient(90deg,#FFD400,#FF7A1A 60%,#FF3D7F);color:#0B0B0D;font:600 14px/1.35 "Noto Sans Georgian","Inter",system-ui,sans-serif;text-align:center}' +
    '#ny-bar b{font-weight:700}#ny-bar .ny-left{background:#0B0B0D;color:#FFD400;border-radius:999px;padding:3px 10px;font-size:12.5px;white-space:nowrap}' +
    '#ny-bar a.ny-btn{background:#0B0B0D;color:#F7F7F5;border-radius:999px;padding:6px 14px;text-decoration:none;font-size:13px;white-space:nowrap}' +
    '#ny-bar a.ny-btn:hover{color:#FFD400}' +
    '#ny-snowbtn{background:none;border:0;color:#0B0B0D;font:600 12px "Inter",sans-serif;opacity:.7;cursor:pointer;text-decoration:underline;padding:2px}' +
    '#ny-snow{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}' +
    '#ny-bar{margin-bottom:20px}#ny-lights{position:absolute;left:0;right:0;bottom:-22px;height:24px;overflow:hidden;pointer-events:none}#ny-lights svg{display:block;width:100%;height:24px}' +
    '.ny-bulb{animation:nyTw 1.8s ease-in-out infinite}@keyframes nyTw{0%,100%{opacity:1}50%{opacity:.35}}' +
    '.brand{position:relative}.ny-hat{position:absolute;left:-6px;top:-13px;width:30px;height:26px;transform:rotate(-14deg);pointer-events:none;z-index:2}' +
    '@media (max-width:720px){#ny-bar{font-size:13px;padding:8px 12px}#ny-snowbtn{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bar = document.createElement('div'); bar.id = 'ny-bar';
  bar.innerHTML = '<span><b>' + T.lead + ':</b> ' + T.txt + '</span><span class="ny-left">' + T.left + '</span>' +
    '<a class="ny-btn" href="https://wa.me/995593519476?text=' + encodeURIComponent(T.wa) + '" rel="noopener">' + T.btn + '</a>' +
    '<button id="ny-snowbtn" type="button" aria-pressed="true">' + T.snow + '</button>';
  document.body.insertBefore(bar, document.body.firstChild);
  /* string lights */
  var cols = ['#FFD400', '#FF7A1A', '#FF3D7F', '#F7F7F5'], vw = 1600, bulbs = '', i;
  for (i = 0; i < 36; i++) {
    var x = 22 + i * 44, y = 8 + Math.sin(i * .9) * 4;
    bulbs += '<line x1="' + x + '" y1="' + (y - 5) + '" x2="' + x + '" y2="' + (y + 1) + '" stroke="#444" stroke-width="1.5"/><circle class="ny-bulb" style="animation-delay:' + ((i % 5) * .35) + 's" cx="' + x + '" cy="' + (y + 6) + '" r="4.6" fill="' + cols[i % 4] + '"/>';
  }
  var path = 'M0 5'; for (i = 0; i <= 36; i++) path += ' L' + (22 + i * 44) + ' ' + (8 + Math.sin(i * .9) * 4 - 5);
  var lt = document.createElement('div'); lt.id = 'ny-lights';
  lt.innerHTML = '<svg viewBox="0 0 ' + vw + ' 24" preserveAspectRatio="xMinYMin slice" aria-hidden="true"><path d="' + path + '" fill="none" stroke="#444" stroke-width="1.5"/>' + bulbs + '</svg>';
  bar.appendChild(lt);
  /* santa hat on the logo */
  var hat = '<svg class="ny-hat" viewBox="0 0 30 26" aria-hidden="true"><path d="M3 22 C6 6 17 2 25 10 C22 9 17 10 15 14 L5 22Z" fill="#FF3D7F"/><path d="M2 20 L16 13 L19 19 L5 25Z" fill="#F7F7F5"/><circle cx="25" cy="8" r="3.6" fill="#F7F7F5"/></svg>';
  var br = document.querySelectorAll('a.brand'); for (i = 0; i < br.length; i++) br[i].insertAdjacentHTML('afterbegin', hat);

  /* snow */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* effects start ON for every visit; turning snow off lasts only for this visit (tab) */
  var off = false; try { off = sessionStorage.getItem('ny-snow-off') === '1'; localStorage.removeItem('ny-snow-off'); } catch (e) {}

  /* gift box in the corner: opens to show the offer */
  var G = en
    ? { t: 'New Year gift', p: 'The first 5 clients get a free short Reel (15–25 s) with their website. The offer runs until 31 December.', b: 'Claim the gift', a: 'Open the New Year gift', c: 'Close' }
    : { t: 'საახალწლო საჩუქარი', p: 'პირველ 5 კლიენტს საიტთან ერთად უფასოდ ვუკეთებთ მოკლე რილსს (15–25 წამი). შეთავაზება 31 დეკემბრამდე მოქმედებს.', b: 'მინდა საჩუქარი', a: 'საახალწლო საჩუქრის გახსნა', c: 'დახურვა' };
  var gcss = '#ny-gift{position:fixed;left:20px;bottom:22px;z-index:70;width:86px;height:86px;padding:0;border:0;background:none;cursor:pointer;filter:drop-shadow(0 8px 16px rgba(0,0,0,.45));-webkit-tap-highlight-color:transparent}' +
    '#ny-gift svg{width:100%;height:100%;overflow:visible;display:block}' +
    '#ny-gift .lid{transition:transform .45s cubic-bezier(.3,1.6,.5,1);transform-origin:31px 24px}#ny-gift.open .lid{transform:translate(-6px,-16px) rotate(-22deg)}' +
    '#ny-gift .wig{transform-origin:31px 60px;animation:nyWig 4.5s ease-in-out infinite}#ny-gift.open .wig,#ny-gift:hover .wig{animation:none}' +
    '@keyframes nyWig{0%,78%,100%{transform:rotate(0)}82%{transform:rotate(-9deg)}86%{transform:rotate(8deg)}90%{transform:rotate(-6deg)}94%{transform:rotate(4deg)}}' +
    '#ny-gift .dot{position:absolute;top:-4px;right:-4px;width:24px;height:24px;border-radius:50%;background:#FFD400;color:#0B0B0D;font:700 13px/24px Inter,sans-serif;text-align:center;box-shadow:0 0 0 3px #0B0B0D}#ny-gift.seen .dot{display:none}' +
    '#ny-giftcard{position:fixed;left:20px;bottom:122px;z-index:71;width:min(330px,calc(100% - 40px));padding:20px 20px 18px;border-radius:20px;background:#1C1C20;color:#F7F7F5;border:1px solid rgba(255,212,0,.35);box-shadow:0 18px 50px rgba(0,0,0,.55);font:400 15px/1.5 "Noto Sans Georgian",Inter,system-ui,sans-serif;transform-origin:30px 100%;transform:scale(.6) translateY(20px);opacity:0;pointer-events:none;transition:transform .35s cubic-bezier(.3,1.4,.5,1),opacity .25s}' +
    '#ny-giftcard.on{transform:none;opacity:1;pointer-events:auto}' +
    '#ny-giftcard h3{margin:0 0 6px;font-size:18px;font-weight:700;background:linear-gradient(90deg,#FFD400,#FF7A1A,#FF3D7F);-webkit-background-clip:text;background-clip:text;color:transparent}' +
    '#ny-giftcard p{margin:0 0 14px;color:#cfcfd4}#ny-giftcard a{display:inline-flex;align-items:center;justify-content:center;width:100%;height:46px;border-radius:999px;background:#FFD400;color:#0B0B0D;font-weight:700;text-decoration:none}' +
    '#ny-giftcard .x{position:absolute;top:8px;right:10px;width:32px;height:32px;border:0;background:none;color:#9a9aa2;font-size:22px;cursor:pointer}' +
    '.ny-conf{position:fixed;z-index:72;width:8px;height:12px;border-radius:2px;pointer-events:none}' +
    '@media (max-width:720px){#ny-gift{left:14px;bottom:calc(84px + env(safe-area-inset-bottom));width:70px;height:70px}#ny-giftcard{left:14px;bottom:calc(166px + env(safe-area-inset-bottom));width:calc(100% - 28px)}}' +
    '#ny-gift.ride{left:0;top:0;bottom:auto;width:70px;height:70px;display:none;will-change:transform}#ny-gift.ride .dot{display:none}' +
    '#ny-giftcard.ride{left:50%;bottom:250px;transform-origin:50% 100%;transform:translateX(-50%) scale(.6) translateY(20px)}#ny-giftcard.ride.on{transform:translateX(-50%)}' +
    '#ny-gtip{position:fixed;left:0;top:0;z-index:70;pointer-events:none;display:none;will-change:transform}' +
    '#ny-gtip span{position:relative;display:block;white-space:nowrap;background:#FFD400;color:#0B0B0D;font:700 14px/1 "Noto Sans Georgian",Inter,sans-serif;padding:9px 13px;border-radius:999px;box-shadow:0 6px 16px rgba(0,0,0,.45);animation:nyTip 1s ease-in-out infinite}' +
    '#ny-gtip span:after{content:"";position:absolute;left:50%;top:100%;margin-left:-6px;border:6px solid transparent;border-top-color:#FFD400}' +
    '@keyframes nyTip{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}' +
    '@media (max-width:720px){#ny-gift.ride{width:56px;height:56px}#ny-giftcard.ride{left:50%;bottom:calc(250px + env(safe-area-inset-bottom));width:calc(100% - 28px)}#ny-gtip span{font-size:13px;padding:8px 11px}}' +
    '';
  var gs = document.createElement('style'); gs.textContent = gcss; document.head.appendChild(gs);
  var gb = document.createElement('button'); gb.id = 'ny-gift'; gb.type = 'button'; gb.setAttribute('aria-label', G.a); gb.setAttribute('aria-expanded', 'false');
  gb.innerHTML = '<svg viewBox="0 0 62 62" aria-hidden="true"><g class="wig">' +
    '<rect x="8" y="26" width="46" height="32" rx="5" fill="#FF3D7F"/><rect x="27" y="26" width="8" height="32" fill="#FFD400"/><rect x="8" y="26" width="46" height="6" fill="#000" opacity=".15"/>' +
    '<g class="lid"><rect x="4" y="16" width="54" height="12" rx="4" fill="#FF5B93"/><rect x="27" y="16" width="8" height="12" fill="#FFD400"/>' +
    '<path d="M31 16 C22 4 10 8 16 14 C19 17 26 16 31 16Z M31 16 C40 4 52 8 46 14 C43 17 36 16 31 16Z" fill="#FFD400" stroke="#E0B800" stroke-width="1.2"/><circle cx="31" cy="15" r="3.4" fill="#FF7A1A"/></g>' +
    '</g></svg><span class="dot">1</span>';
  var gc = document.createElement('div'); gc.id = 'ny-giftcard'; gc.setAttribute('role', 'dialog'); gc.setAttribute('aria-label', G.t);
  gc.innerHTML = '<button class="x" type="button" aria-label="' + G.c + '">&times;</button><h3>' + G.t + '</h3><p>' + G.p + '</p>' +
    '<a href="https://wa.me/995593519476?text=' + encodeURIComponent(T.wa) + '" rel="noopener">' + G.b + '</a>';
  document.body.appendChild(gc); document.body.appendChild(gb);
  try { if (localStorage.getItem('ny-gift-seen') === '1') gb.classList.add('seen'); } catch (e) {}
  function confetti(x, y) {
    if (!document.body.animate) return;
    var cc = ['#FFD400', '#FF7A1A', '#FF3D7F', '#F7F7F5'];
    for (var k = 0; k < 22; k++) {
      var d = document.createElement('i'); d.className = 'ny-conf'; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.background = cc[k % 4];
      document.body.appendChild(d);
      var ang = -Math.PI / 2 + (Math.random() - .5) * 2.2, sp = 70 + Math.random() * 110;
      var dx = Math.cos(ang) * sp, dy = Math.sin(ang) * sp;
      var an = d.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx * 1.2 + 'px,' + (dy + 120) + 'px) rotate(' + (Math.random() * 900) + 'deg)', opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.4,1)' });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(d);
    }
  }
  function giftToggle(open) {
    gb.classList.toggle('open', open); gc.classList.toggle('on', open); gb.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) { gb.classList.add('seen'); try { localStorage.setItem('ny-gift-seen', '1'); } catch (e) {} var r = gb.getBoundingClientRect(); if (!reduce) confetti(r.left + r.width / 2, r.top + r.height * .3); }
  }
  gb.addEventListener('click', function () { giftToggle(!gc.classList.contains('on')); });
  gc.querySelector('.x').addEventListener('click', function () { giftToggle(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') giftToggle(false); });

  reduce = false;
  var cv = document.createElement('canvas'); cv.id = 'ny-snow'; cv.setAttribute('aria-hidden', 'true');
  document.body.appendChild(cv);
  var cx = cv.getContext('2d'), W = 0, H = 0, flakes = [], raf = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
  function size() { W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function init() {
    size(); flakes = [];
    var n = W < 720 ? 26 : 48;
    for (var i = 0; i < n; i++) flakes.push({ x: Math.random() * W, y: Math.random() * H, r: 1.2 + Math.random() * 4.2, v: .25 + Math.random() * .7, s: Math.random() * 6.28, c: Math.random() < .18 ? '255,212,0' : '247,247,245' });
  }
  function tick(t) {
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.y += f.v; f.x += Math.sin(t / 1600 + f.s) * .35;
      if (f.y > H + 6) { f.y = -6; f.x = Math.random() * W; }
      var al = .3 + f.r / 7;
      if (f.r > 2.4) { cx.save(); cx.translate(f.x, f.y); cx.rotate(t / 3000 + f.s); cx.strokeStyle = 'rgba(' + f.c + ',' + al + ')'; cx.lineWidth = 1.1; cx.lineCap = 'round'; var L = f.r * 2.2;
        for (var a = 0; a < 3; a++) { cx.rotate(1.0472); cx.beginPath(); cx.moveTo(-L, 0); cx.lineTo(L, 0); cx.moveTo(L * .55, -L * .28); cx.lineTo(L * .55 + 0, 0); cx.moveTo(L * .55, L * .28); cx.lineTo(L * .55, 0); cx.moveTo(-L * .55, -L * .28); cx.lineTo(-L * .55, 0); cx.moveTo(-L * .55, L * .28); cx.lineTo(-L * .55, 0); cx.stroke(); }
        cx.restore(); }
      else { cx.beginPath(); cx.fillStyle = 'rgba(' + f.c + ',' + al + ')'; cx.arc(f.x, f.y, f.r, 0, 6.283); cx.fill(); }
    }
    raf = requestAnimationFrame(tick);
  }
  function run(on) {
    cancelAnimationFrame(raf); cv.style.display = on ? 'block' : 'none';
    var b = document.getElementById('ny-snowbtn'); if (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.style.opacity = on ? '.7' : '.4'; }
    if (on) raf = requestAnimationFrame(tick);
  }
  init(); addEventListener('resize', init); run(!off);
  document.addEventListener('visibilitychange', function () { if (document.hidden) cancelAnimationFrame(raf); else if (cv.style.display !== 'none') raf = requestAnimationFrame(tick); });
  document.getElementById('ny-snowbtn').addEventListener('click', function () {
    off = !off; try { sessionStorage.setItem('ny-snow-off', off ? '1' : '0'); } catch (e) {} run(!off);
  });

  /* walking reindeer: walks back and forth along the bottom of the screen, stops to sniff the snow or look around */
  var rcv = document.createElement('canvas'); rcv.id = 'ny-deer'; rcv.setAttribute('aria-hidden', 'true');
  var rst = document.createElement('style');
  rst.textContent = '#ny-deer{position:fixed;left:0;bottom:0;width:100%;height:215px;pointer-events:none;z-index:58}@media (max-width:720px){#ny-deer{bottom:calc(76px + env(safe-area-inset-bottom));height:160px}}';
  document.head.appendChild(rst); document.body.appendChild(rcv);
  var rc = rcv.getContext('2d'), RW, RH, RS, rdpr = Math.min(2, window.devicePixelRatio || 1);
  function rsize() { RW = innerWidth; RH = rcv.offsetHeight || 215; rcv.width = RW * rdpr; rcv.height = RH * rdpr; RS = RW < 720 ? .72 : 1.05; }
  rsize(); addEventListener('resize', rsize);
  var CYC = .82, STANCE = .62, STRIDE = 44, LIFT = 15, SPEED = STRIDE / (STANCE * CYC);
  var D = { x: -9999, dir: -1, ph: 0, mv: 1, st: 'away', tm: 1.5, since: 0, next: 6 + Math.random() * 5, kind: 'graze', neck: 0, ear: 0, tail: 0, turnU: 0 };
  function footAt(p) {
    p = p - Math.floor(p);
    if (p < STANCE) return [STRIDE / 2 - STRIDE * (p / STANCE), 0];
    var q = (p - STANCE) / (1 - STANCE), e = (1 - Math.cos(q * Math.PI)) / 2;
    return [-STRIDE / 2 + STRIDE * e, -Math.sin(q * Math.PI) * LIFT];
  }
  function knee(hx, hy, fx, fy, l1, l2, bend) {
    var dx = fx - hx, dy = fy - hy, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01), a = Math.atan2(dy, dx);
    var c = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)))), k = a - bend * c;
    return [hx + Math.cos(k) * l1, hy + Math.sin(k) * l1];
  }
  function drawLeg(hx, hy, p, front, dark) {
    var f = footAt(p), fx = hx + f[0] * D.mv + (front ? 2 : -2), fy = f[1] * D.mv;
    var l1 = front ? 31 : 35, l2 = front ? 35 : 33, k = knee(hx, hy, fx, fy, l1, l2, front ? 1 : -1);
    rc.lineCap = 'round'; rc.lineJoin = 'round';
    rc.strokeStyle = dark ? '#4d3018' : '#6b4424'; rc.lineWidth = front ? 9 : 11;
    rc.beginPath(); rc.moveTo(hx, hy); rc.lineTo(k[0], k[1]); rc.stroke();
    rc.strokeStyle = dark ? '#3a2412' : '#55351b'; rc.lineWidth = 6;
    rc.beginPath(); rc.moveTo(k[0], k[1]); rc.lineTo(fx, fy - 3); rc.stroke();
    rc.fillStyle = dark ? '#d9d2c4' : '#efe8da'; rc.beginPath(); rc.ellipse(fx, fy - 6, 4, 3.4, 0, 0, 6.283); rc.fill();
    rc.fillStyle = '#1b120b'; rc.beginPath(); rc.ellipse(fx + 1.5, fy - 1.6, 5, 2.6, 0, 0, 6.283); rc.fill();
  }
  function antler(dx, dy, col) {
    rc.save(); rc.translate(dx, dy); rc.strokeStyle = col; rc.lineWidth = 3.6; rc.lineCap = 'round';
    rc.beginPath(); rc.moveTo(0, 0); rc.bezierCurveTo(-10, -16, -8, -32, 8, -46); rc.stroke();
    rc.lineWidth = 2.8; rc.beginPath();
    rc.moveTo(-6, -14); rc.quadraticCurveTo(4, -18, 10, -24);
    rc.moveTo(-6, -28); rc.quadraticCurveTo(-16, -34, -18, -44);
    rc.moveTo(2, -40); rc.quadraticCurveTo(14, -40, 20, -46);
    rc.moveTo(-1, -5); rc.quadraticCurveTo(10, -6, 14, -2);
    rc.stroke(); rc.restore();
  }
  function drawSleigh(sb) {
    rc.save(); rc.translate(0, sb); rc.lineCap = 'round'; rc.lineJoin = 'round';
    rc.strokeStyle = '#5a3a1e'; rc.lineWidth = 2.4; rc.beginPath();
    rc.moveTo(-100, -42); rc.quadraticCurveTo(-40, -34, 34, -60); rc.moveTo(-104, -54); rc.quadraticCurveTo(-30, -60, 28, -82); rc.stroke();
    rc.strokeStyle = '#E0B800'; rc.lineWidth = 3; rc.beginPath();
    [-222, -176, -130].forEach(function (x) { rc.moveTo(x, -22); rc.lineTo(x, -6); }); rc.stroke();
    rc.strokeStyle = '#FFD400'; rc.lineWidth = 4; rc.beginPath();
    rc.moveTo(-244, -11); rc.quadraticCurveTo(-252, -4, -240, -4); rc.lineTo(-110, -4);
    rc.bezierCurveTo(-92, -4, -86, -18, -96, -27); rc.quadraticCurveTo(-104, -31, -107, -23); rc.stroke();
    var g = rc.createLinearGradient(0, -88, 0, -20); g.addColorStop(0, '#FF6B9E'); g.addColorStop(1, '#C21F55');
    rc.fillStyle = g; rc.beginPath();
    rc.moveTo(-248, -84); rc.quadraticCurveTo(-240, -92, -230, -85); rc.lineTo(-226, -48);
    rc.lineTo(-130, -47); rc.quadraticCurveTo(-112, -49, -108, -63); rc.quadraticCurveTo(-104, -76, -93, -71);
    rc.quadraticCurveTo(-90, -58, -101, -40); rc.quadraticCurveTo(-112, -22, -140, -22);
    rc.lineTo(-232, -22); rc.quadraticCurveTo(-248, -24, -248, -42); rc.closePath(); rc.fill();
    rc.strokeStyle = '#FFD400'; rc.lineWidth = 2.6; rc.stroke();
    rc.lineWidth = 2; rc.beginPath(); rc.moveTo(-222, -34); rc.lineTo(-138, -34); rc.stroke();
    rc.fillStyle = '#FFD400'; [-206, -180, -154].forEach(function (x) { rc.beginPath(); rc.arc(x, -34, 2.6, 0, 6.283); rc.fill(); });
    rc.restore();
  }
  function drawDeer(t) {
    var bob = D.mv * Math.sin(D.ph * 4 * Math.PI) * 1.6, hipY = -62 + bob, shY = -64 + bob;
    rc.fillStyle = 'rgba(0,0,0,.28)'; rc.beginPath(); rc.ellipse(0, 1, 62, 5, 0, 0, 6.283); rc.fill();
    drawLeg(-40, hipY, D.ph, false, true); drawLeg(32, shY, D.ph + .25, true, true);
    /* tail */
    rc.save(); rc.translate(-60, -76 + bob); rc.rotate(-.5 + D.tail); rc.fillStyle = '#efe6d4'; rc.beginPath(); rc.ellipse(-5, 0, 8, 4.5, 0, 0, 6.283); rc.fill(); rc.restore();
    /* body */
    var g = rc.createLinearGradient(0, -92, 0, -44); g.addColorStop(0, '#8f6037'); g.addColorStop(.7, '#7a4e2b'); g.addColorStop(1, '#c9b394');
    rc.fillStyle = g; rc.beginPath();
    rc.moveTo(-62, -70 + bob); rc.bezierCurveTo(-56, -92 + bob, 0, -90 + bob, 30, -88 + bob);
    rc.bezierCurveTo(48, -86 + bob, 58, -74 + bob, 54, -58 + bob); rc.bezierCurveTo(50, -46 + bob, 20, -44 + bob, -10, -46 + bob);
    rc.bezierCurveTo(-36, -46 + bob, -58, -46 + bob, -64, -58 + bob); rc.closePath(); rc.fill();
    rc.fillStyle = 'rgba(0,0,0,.12)'; rc.beginPath(); rc.ellipse(-42, -64 + bob, 20, 17, 0, 0, 6.283); rc.fill();
    drawLeg(-40, hipY, D.ph + .5, false, false); drawLeg(32, shY, D.ph + .75, true, false);
    /* neck + head, rotated around the neck base */
    rc.save(); rc.translate(40, -78 + bob); rc.rotate(D.neck + D.mv * Math.sin(D.ph * 4 * Math.PI + 1) * .035);
    antler(36, -46, '#bfae8c');
    rc.fillStyle = '#86592f'; rc.beginPath();
    rc.moveTo(-16, -8); rc.quadraticCurveTo(10, -30, 26, -38); rc.lineTo(42, -30); rc.quadraticCurveTo(24, -6, 14, 16); rc.closePath(); rc.fill();
    rc.fillStyle = '#eadfca'; rc.beginPath(); rc.moveTo(12, 16);
    for (var m = 0; m < 6; m++) rc.lineTo(16 + m * 4.6 + (m % 2 ? 5 : 0), 10 - m * 7);
    rc.lineTo(38, -30); rc.quadraticCurveTo(24, -6, 12, 16); rc.fill();
    rc.save(); rc.translate(36, -36);
    rc.save(); rc.translate(-4, -8); rc.rotate(-.7 + D.ear); rc.fillStyle = '#7a4e2b'; rc.beginPath(); rc.ellipse(-8, 0, 10, 4.2, 0, 0, 6.283); rc.fill(); rc.restore();
    rc.fillStyle = '#8f6037'; rc.beginPath(); rc.ellipse(8, 0, 16, 10, .25, 0, 6.283); rc.fill();
    rc.fillStyle = '#a77a4f'; rc.beginPath(); rc.ellipse(22, 6, 10, 7.5, .35, 0, 6.283); rc.fill();
    rc.fillStyle = '#2a1a10'; rc.beginPath(); rc.ellipse(30, 8, 4.4, 3.6, .3, 0, 6.283); rc.fill();
    rc.fillStyle = '#140c07'; rc.beginPath(); rc.arc(9, -3, 2.6, 0, 6.283); rc.fill();
    rc.fillStyle = '#fff'; rc.beginPath(); rc.arc(9.8, -3.8, .9, 0, 6.283); rc.fill();
    rc.restore();
    antler(30, -44, '#e9dcc0');
    rc.restore();
    /* scarf + bell */
    rc.save(); rc.translate(0, bob);
    rc.lineCap = 'round'; rc.lineWidth = 9; rc.strokeStyle = '#FFD400';
    rc.beginPath(); rc.moveTo(30, -86); rc.quadraticCurveTo(44, -80, 54, -66); rc.stroke();
    rc.strokeStyle = '#FF3D7F'; rc.setLineDash([4, 6]); rc.stroke(); rc.setLineDash([]);
    var sw = Math.sin(t * 5) * 4 * (.4 + D.mv);
    rc.lineWidth = 7; rc.strokeStyle = '#FF7A1A'; rc.beginPath(); rc.moveTo(36, -82); rc.quadraticCurveTo(30 - sw, -66, 28 - sw * 1.6, -54); rc.stroke();
    rc.fillStyle = '#FFD400'; rc.beginPath(); rc.arc(52, -62, 4.6, 0, 6.283); rc.fill(); rc.fillStyle = '#b38f00'; rc.beginPath(); rc.arc(52, -60.5, 1.4, 0, 6.283); rc.fill();
    rc.restore();
  }
  /* the gift rides on the sleigh: it is the same clickable button, moved every frame */
  gb.classList.add('ride'); gc.classList.add('ride');
  var gt = document.createElement('div'); gt.id = 'ny-gtip'; gt.setAttribute('aria-hidden', 'true');
  gt.innerHTML = '<span>' + (en ? 'Tap the gift!' : 'დააჭირე საჩუქარს!') + '</span>'; document.body.appendChild(gt);
  function placeGift(show, sb) {
    if (!show) { gb.style.display = 'none'; gt.style.display = 'none'; return; }
    var S = RW < 720 ? 56 : 70, gx = D.x - 178 * RS * D.dir, base = rcv.getBoundingClientRect().top + RH - 12 + (-47 + (sb || 0)) * RS;
    gb.style.display = 'block'; gb.style.transform = 'translate(' + (gx - S / 2).toFixed(1) + 'px,' + (base - S * 58 / 62).toFixed(1) + 'px)';
    var vis = gx > 30 && gx < RW - 30 && !gc.classList.contains('on');
    gt.style.display = vis ? 'block' : 'none';
    if (vis) { var w = gt.offsetWidth, lx = Math.max(8, Math.min(RW - w - 8, gx - w / 2)); gt.style.transform = 'translate(' + lx.toFixed(1) + 'px,' + (base - S - 46).toFixed(1) + 'px)'; }
  }
  var rlast = 0, corner = false;
  function deerTick(now) {
    requestAnimationFrame(deerTick);
    var dt = Math.min(.1, (now - (rlast || now)) / 1000); rlast = now;
    rc.setTransform(rdpr, 0, 0, rdpr, 0, 0); rc.clearRect(0, 0, RW, RH);
    if (off) { if (!corner) { corner = true; gb.classList.remove('ride'); gc.classList.remove('ride'); gb.style.display = ''; gb.style.transform = ''; gt.style.display = 'none'; } return; }
    if (corner) { corner = false; gb.classList.add('ride'); gc.classList.add('ride'); }
    var t = now / 1000, edge = RW < 720 ? 60 : 150;
    if (D.st === 'walk') {
      D.mv = Math.min(1, D.mv + dt * 2.5); D.next -= dt;
      var tail = 140 + 270 * RS;
      if (gc.classList.contains('on') && D.x > 0 && D.x < RW) { D.st = 'idle'; D.kind = 'look'; D.tm = 1e9; }
      if ((D.dir > 0 && D.x > RW + tail) || (D.dir < 0 && D.x < -tail)) { D.st = 'away'; D.tm = Math.max(1.5, 20 - D.since); placeGift(false); return; }
      else if (D.next <= 0 && D.x > edge && D.x < RW - edge && (D.x - 178 * RS * D.dir) > RW * .25 && (D.x - 178 * RS * D.dir) < RW * .75) { D.st = 'idle'; D.tm = 1.8 + Math.random() * 1.2; D.kind = Math.random() < .55 ? 'graze' : 'look'; }
    } else if (D.st === 'away') {
      placeGift(false); D.tm -= dt; if (D.tm > 0) return;
      D.dir = -D.dir; D.x = D.dir > 0 ? -110 : RW + 110; D.st = 'walk'; D.mv = 1; D.since = 0; D.next = 2 + Math.random() * 3;
    } else {
      D.mv = Math.max(0, D.mv - dt * 2.5);
      if (D.st === 'turn' && D.mv < .2) { D.turnU += dt / .7; if (D.turnU >= 1) { D.dir = -D.dir; D.turnU = 0; D.st = 'walk'; } }
      if (D.st === 'idle') { if (D.tm > 1e8 && !gc.classList.contains('on')) D.tm = .6; D.tm -= dt; if (D.tm <= 0) { D.st = 'walk'; D.next = 999; } }
    }
    if (D.st !== 'away') D.since += dt;
    D.ph += dt / CYC * Math.max(D.mv, .0001) ;
    D.x += D.dir * SPEED * D.mv * dt * RS;
    var targetNeck = D.st === 'idle' ? (D.kind === 'graze' ? 1.05 : -.18) : 0;
    D.neck += (targetNeck - D.neck) * Math.min(1, dt * 3);
    D.ear = Math.sin(t * 1.7) > .93 ? Math.sin(t * 40) * .35 : 0;
    D.tail = Math.sin(t * 2.3) > .85 ? Math.sin(t * 30) * .4 : 0;
    var sx = D.st === 'turn' ? Math.cos(Math.PI * D.turnU) : 1;
    var sb = Math.sin(t * 7) * 1.2 * D.mv;
    placeGift(true, sb);
    rc.translate(D.x, RH - 12); rc.scale(RS * D.dir * (Math.abs(sx) < .08 ? .08 * (sx < 0 ? -1 : 1) : sx), RS);
    drawSleigh(sb); drawDeer(t);
  }
  requestAnimationFrame(deerTick);

  /* snowball: flies across now and then; tap it and it bursts into snowflakes */
  var B = en ? ['Nice shot!', 'Bullseye!', 'Snow day!'] : ['ზუსტი სროლაა!', 'მოარტყი!', 'ყოჩაღ!'];
  var bst = document.createElement('style');
  bst.textContent = '#ny-ball{position:fixed;left:0;top:0;z-index:59;width:60px;height:60px;opacity:0;cursor:pointer;pointer-events:none;-webkit-tap-highlight-color:transparent}' +
    '#ny-ball .core{position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0 30%,#e8eef7 55%,#b9c6d8 100%);box-shadow:inset -6px -7px 12px rgba(80,100,130,.35),0 0 22px rgba(255,255,255,.45),0 8px 16px rgba(0,0,0,.35);animation:nySpin 1.1s linear infinite}' +
    '@keyframes nySpin{to{transform:rotate(360deg)}}#ny-ball .lb{position:absolute;left:50%;bottom:100%;margin-bottom:8px;transform:translateX(-50%);white-space:nowrap;background:#FFD400;color:#0B0B0D;font:700 13px/1 "Noto Sans Georgian",Inter,sans-serif;padding:6px 10px;border-radius:999px;box-shadow:0 4px 12px rgba(0,0,0,.35)}#ny-ball.hit .lb{display:none}' +
    '#ny-ball::before{content:"";position:absolute;inset:-16px;border-radius:50%}#ny-ball.fly{pointer-events:auto}' +
    '#ny-ball .core::after{content:"";position:absolute;left:12px;top:18px;width:7px;height:7px;border-radius:50%;background:#fff;box-shadow:22px 10px 0 -1px #fff,10px 24px 0 -2px #dde6f2}' +
    '.ny-shard{position:fixed;z-index:61;pointer-events:none;color:#F7F7F5;font:16px/1 sans-serif}' +
    '.ny-pop{position:fixed;z-index:61;pointer-events:none;font:700 18px "Noto Sans Georgian",Inter,sans-serif;color:#FFD400;text-shadow:0 2px 8px rgba(0,0,0,.6);white-space:nowrap}';
  document.head.appendChild(bst);
  var ball = document.createElement('div'); ball.id = 'ny-ball'; ball.setAttribute('aria-hidden', 'true');
  ball.innerHTML = '<span class="core"></span><span class="lb">' + (en ? 'Tap me!' : 'დამიჭირე!') + '</span>';
  try { if (localStorage.getItem('ny-ball-hit') === '1') ball.classList.add('hit'); } catch (e) {}
  document.body.appendChild(ball);
  var ballAn = null, ballLtr = true;
  function throwBall() {
    if (ballAn || document.hidden || off || !ball.animate) return;
    var vw = innerWidth, vh = innerHeight, x0 = ballLtr ? -60 : vw + 60, x1 = ballLtr ? vw + 60 : -60;
    var yb = vh * (.62 + Math.random() * .12), yt = vh * (.3 + Math.random() * .12), kf = [];
    for (var i = 0; i <= 24; i++) { var p = i / 24, y = yb - (yb - yt) * 4 * p * (1 - p); kf.push({ offset: p, opacity: 1, transform: 'translate(' + (x0 + (x1 - x0) * p - 30).toFixed(1) + 'px,' + (y - 30).toFixed(1) + 'px)' }); }
    ball.classList.add('fly');
    ballAn = ball.animate(kf, { duration: vw < 720 ? 5600 : 7000, easing: 'linear', fill: 'forwards' });
    ballAn.onfinish = endBall; ballLtr = !ballLtr;
  }
  function endBall() { ball.classList.remove('fly'); if (ballAn) { ballAn.cancel(); ballAn = null; } ball.style.opacity = '0'; }
  function burst(x, y) {
    for (var k = 0; k < 18; k++) {
      var d = document.createElement('span'); d.className = 'ny-shard'; d.textContent = k % 3 ? '•' : '❄';
      d.style.left = (x - 6) + 'px'; d.style.top = (y - 8) + 'px'; d.style.fontSize = (k % 3 ? 10 + Math.random() * 8 : 14 + Math.random() * 10) + 'px';
      document.body.appendChild(d);
      var ang = Math.random() * 6.283, sp = 40 + Math.random() * 90;
      var an = d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: 'translate(' + Math.cos(ang) * sp + 'px,' + (Math.sin(ang) * sp + 50) + 'px) scale(.4) rotate(' + (Math.random() * 360) + 'deg)', opacity: 0 }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.15,.8,.4,1)' });
      an.onfinish = (function (el) { return function () { el.remove(); }; })(d);
    }
    var t = document.createElement('span'); t.className = 'ny-pop'; t.textContent = B[Math.floor(Math.random() * B.length)];
    document.body.appendChild(t); t.style.left = Math.min(innerWidth - t.offsetWidth - 10, Math.max(10, x - t.offsetWidth / 2)) + 'px'; t.style.top = (y - 40) + 'px';
    t.animate([{ transform: 'translateY(10px) scale(.7)', opacity: 0 }, { transform: 'translateY(0) scale(1.05)', opacity: 1, offset: .2 }, { transform: 'translateY(-30px)', opacity: 0 }], { duration: 1300, easing: 'ease-out' }).onfinish = function () { t.remove(); };
  }
  ball.addEventListener('pointerdown', function (e) {
    if (!ballAn) return;
    e.preventDefault();
    ball.classList.add('hit'); try { localStorage.setItem('ny-ball-hit', '1'); } catch (x) {}
    var r = ball.getBoundingClientRect(); endBall(); burst(r.left + r.width / 2, r.top + r.height / 2);
  });
  setTimeout(throwBall, 12000);
  setInterval(throwBall, 20000);
})();
