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
    '@media (max-width:720px){#ny-bar{font-size:13px;padding:8px 12px}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var bar = document.createElement('div'); bar.id = 'ny-bar';
  bar.innerHTML = '<span><b>' + T.lead + ':</b> ' + T.txt + '</span><span class="ny-left">' + T.left + '</span>' +
    '<a class="ny-btn" href="https://wa.me/995593519476?text=' + encodeURIComponent(T.wa) + '" rel="noopener">' + T.btn + '</a>';
  document.body.insertBefore(bar, document.body.firstChild);
})();
