
function gmQuizFlat(D){ var out=[]; D.groups.forEach(function(g,gi){ g.q.forEach(function(x,qi){ out.push({gi:gi,qi:qi,g:g,x:x}); }); }); return out; }
function gmQuizVisible(D, ans){ var noSite = ans['0_0'] === '0'; return gmQuizFlat(D).filter(function(it){ return !(noSite && (it.g.needSite || it.x.needSite)); }); }
function gmQuizScore(D, ans, L){
  var U = D.ui[L], score = 0, subs = [], fixes = [], items = [], miss = {}, noSite = ans['0_0'] === '0';
  D.groups.forEach(function(g, gi){
    var got = 0, max = 0; miss[g.id] = [];
    g.q.forEach(function(x, qi){
      var a = ans[gi+'_'+qi]; var skip = noSite && (g.needSite || x.needSite);
      max += x.w;
      if (a === '1') got += x.w; else { miss[g.id].push(qi); if (!skip) fixes.push(x.fix[L]); }
      if (skip) return;
      items.push({ q: x.q[L], cls: a === '1' ? 'ok' : (a === '?' ? 'unk' : 'bad'), ico: a === '1' ? '✓' : (a === '?' ? '?' : '!'),
                   t: a === '1' ? U.good : (a === '?' ? U.dkPre + x.t[L] : x.t[L]) });
    });
    score += got; subs.push({ v: got + '/' + max, t: g.title[L] });
  });
  var lv = score >= 80 ? U.lv[0] : (score >= 50 ? U.lv[1] : U.lv[2]);
  var recs = [];
  if (noSite) recs.push('site'); else if (miss.site.length || miss.seo.length) recs.push('seo');
  if (miss.mkt.indexOf(0) > -1 || miss.mkt.indexOf(1) > -1) recs.push('smm');
  if (miss.mkt.indexOf(2) > -1 || miss.mkt.indexOf(3) > -1) recs.push('ads');
  if (!noSite && !recs.length) recs.push('seom');
  return { score: score, subs: subs, fixes: fixes, items: items, level: lv[0], levelDesc: lv[1], noSite: noSite,
           recs: recs.slice(0, 3).map(function(k){ var r = D.recs[k]; return { name: r.name[L], note: r.note[L], price: r.price, href: r.href }; }) };
}
function gmQuizWa(D, L, biz, res){
  var U = D.ui[L];
  var txt = U.waHello + '\n' + U.waBiz + biz + '\n' + U.waScore + res.score + '/100' + (res.fixes.length ? '\n' + U.waMiss + res.fixes.slice(0, 4).join('; ') : '') + '\n' + U.waWant;
  return 'https://wa.me/' + D.wa + '?text=' + encodeURIComponent(txt);
}
(function () {
  var root = document.getElementById('quiz');
  var dataEl = document.getElementById('quiz-data');
  if (!root || !dataEl) return;
  var D = JSON.parse(dataEl.textContent);
  var L = document.documentElement.lang === 'en' ? 'en' : 'ka';
  var U = D.ui[L];
  var state = { step: 0, f: {}, ans: {}, sent: false };
  var holder = document.createElement('div'); root.appendChild(holder);
  var ICON = {
    yes: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"></path></svg>',
    no: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg>',
    dk: '<span style="font-weight:700;font-size:15px">?</span>',
    arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>',
    back: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5M11 18l-6-6 6-6"></path></svg>',
    check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"></path></svg>',
    chat: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2.1-5.6A8.4 8.4 0 1 1 21 11.5z"></path></svg>'
  };
  var T = L === 'en' ? {
    chip: 'Free check', meta: '2 min · 13 questions', ih: '13 short questions, one per screen', isub: 'Answer yes, no or not sure. At the end you see your score out of 100.', h: 'See your result', sub: 'Last step: leave your contact details and your score appears right away.', go: 'See my result',
    person: 'Your name', biz: 'Business name', type: 'Business type', email: 'Email', phone: 'Phone', start: 'Start',
    phPerson: 'e.g. Nino', phBiz: 'e.g. Ia Salon',
    agree: 'I agree that Gamochndi may contact me by email or phone about this result. My data will not be used for anything else.'
  } : {
    chip: 'უფასო შემოწმება', meta: '2 წუთი · 13 კითხვა', ih: '13 მოკლე კითხვა, თითო ეკრანზე თითო', isub: 'პასუხობთ: დიახ, არა ან არ ვიცი. ბოლოს ნახავთ ქულას 100-დან.', h: 'ნახეთ შედეგი', sub: 'ბოლო ნაბიჯი: დაგვიტოვეთ კონტაქტი და ქულა მაშინვე გამოჩნდება.', go: 'შედეგის ნახვა',
    person: 'თქვენი სახელი', biz: 'ბიზნესის სახელი', type: 'ბიზნესის ტიპი', email: 'მეილი', phone: 'ტელეფონი', start: 'დაწყება',
    phPerson: 'მაგ. ნინო', phBiz: 'მაგ. სალონი „ია“',
    agree: 'ვეთანხმები, რომ Gamochndi დამიკავშირდეს მეილით ან ტელეფონით ამ შედეგის შესახებ. ჩემს მონაცემებს სხვა მიზნით არ გამოიყენებენ.'
  };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var ov = null;
  var CLOSE = '<button class="qz-close" type="button" data-close aria-label="' + (L === 'en' ? 'Close' : 'დახურვა') + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button>';
  function openLayer(html, label) {
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'qz-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
      document.body.appendChild(ov);
      document.documentElement.style.overflow = 'hidden';
      ov.addEventListener('click', function (e) { if (e.target === ov) closeLayer(); });
      document.addEventListener('keydown', onKey);
    }
    ov.setAttribute('aria-label', label);
    ov.innerHTML = '<div class="qz-panel">' + html + '</div>';
    var c = ov.querySelector('[data-close]'); if (c) c.addEventListener('click', closeLayer);
    ov.querySelector('.qz-panel').scrollTop = 0;
  }
  function onKey(e) { if (e.key === 'Escape') closeLayer(); }
  function closeLayer() {
    if (!ov) return;
    ov.remove(); ov = null; document.documentElement.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    state.step = 0;
    var b = root.querySelector('button[type=submit]'); if (b) b.focus({ preventScroll: true });
  }
  function focusTop() { var r = root.getBoundingClientRect(); if (r.top < 70 || r.top > window.innerHeight * 0.6) window.scrollTo({ top: window.scrollY + r.top - 90, behavior: 'smooth' }); }

  function renderIntro() {
    holder.innerHTML = '<form class="form" novalidate>' +
      '<div class="qz-top"><span class="qz-chip">' + T.chip + '</span><span class="qz-count">' + T.meta + '</span></div>' +
      '<h2 class="h3">' + T.ih + '</h2><p class="p" style="margin-top:-8px">' + T.isub + '</p>' +
      '<button class="btn btn-gold" type="submit" style="width:100%">' + T.start + ICON.arrow + '</button></form>';
    holder.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); state.step = 1; render(); });
  }

  function renderContact(err) {
    var f = state.f;
    var opts = U.types.map(function (o) { return '<option' + (f.type === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('');
    openLayer('<form class="form" novalidate>' +
      '<div class="qz-top"><span class="qz-chip">' + T.chip + '</span>' + CLOSE + '</div>' +
      '<h2 class="h3">' + T.h + '</h2><p class="p" style="margin-top:-8px">' + T.sub + '</p>' +
      '<div class="form-row"><div class="field"><label for="q-person">' + T.person + '</label><input id="q-person" name="person" autocomplete="name" value="' + esc(f.person) + '" placeholder="' + T.phPerson + '"></div>' +
      '<div class="field"><label for="q-biz">' + T.biz + '</label><input id="q-biz" name="business" autocomplete="organization" value="' + esc(f.business) + '" placeholder="' + T.phBiz + '"></div></div>' +
      '<div class="field"><label for="q-type">' + T.type + '</label><select id="q-type" name="type">' + opts + '</select></div>' +
      '<div class="form-row"><div class="field"><label for="q-email">' + T.email + '</label><input id="q-email" name="email" type="email" inputmode="email" autocomplete="email" value="' + esc(f.email) + '" placeholder="name@gmail.com"></div>' +
      '<div class="field"><label for="q-phone">' + T.phone + '</label><input id="q-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" value="' + esc(f.phone) + '" placeholder="5XX XX XX XX"></div></div>' +
      '<label class="check-row"><input type="checkbox" name="agree"' + (f.agree ? ' checked' : '') + '><span>' + T.agree + ' <a href="mailto:gamochndi@gmail.com" style="color:var(--gold)">gamochndi@gmail.com</a></span></label>' +
      (err ? '<p class="form-err" role="alert">' + esc(err) + '</p>' : '') +
      '<button class="btn btn-gold" type="submit" style="width:100%">' + T.go + ICON.arrow + '</button></form>', T.h);
    var form = ov.querySelector('form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      state.f = { person: (fd.get('person') || '').trim(), business: (fd.get('business') || '').trim(), type: fd.get('type'),
                  email: (fd.get('email') || '').trim(), phone: (fd.get('phone') || '').trim(), agree: !!fd.get('agree') };
      var f2 = state.f, er = '', field = null;
      if (!f2.person) { er = U.errName; field = 'person'; }
      else if (!f2.business) { er = U.errBiz; field = 'business'; }
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f2.email)) { er = U.errEmail; field = 'email'; }
      else if (f2.phone.replace(/\D/g, '').length < 9) { er = U.errPhone; field = 'phone'; }
      else if (!f2.agree) { er = U.errAgree; field = 'agree'; }
      if (er) { renderContact(er); var el = ov.querySelector('[name="' + field + '"]'); if (el) el.focus(); return; }
      state.step = 'r'; render();
    });
  }

  function renderQ() {
    var vis = gmQuizVisible(D, state.ans);
    var idx = Math.min(state.step, vis.length) - 1, it = vis[idx], key = it.gi + '_' + it.qi, cur = state.ans[key];
    var skip = state.ans['0_0'] === '0' && it.gi === 2 && it.qi === 0;
    function opt(v, k, label) { return '<button class="qz-opt' + (cur === v ? ' on' : '') + '" type="button" data-v="' + v + '"><span class="qz-ico">' + ICON[k] + '</span>' + label + '</button>'; }
    openLayer('<div class="qz-q">' +
      '<div class="qz-top"><span class="qz-chip">' + esc(it.g.title[L]) + '</span><span class="qz-right"><span class="qz-count">' + (idx + 1) + ' / ' + vis.length + '</span>' + CLOSE + '</span></div>' +
      '<div class="qz-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + vis.length + '" aria-valuenow="' + (idx + 1) + '"><span style="width:' + Math.round(idx / vis.length * 100) + '%"></span></div>' +
      '<h2 class="qz-title" tabindex="-1">' + esc(it.x.q[L]) + '</h2>' +
      (it.x.hint ? '<p class="qz-hint">' + esc(it.x.hint[L]) + '</p>' : '') +
      (skip ? '<p class="qz-note">' + esc(U.skipNote) + '</p>' : '') +
      '<div class="qz-opts">' + opt('1', 'yes', U.yes) + opt('0', 'no', U.no) + opt('?', 'dk', U.dk) + '</div>' +
      '<button class="qz-back" type="button">' + ICON.back + U.back + '</button></div>', it.g.title[L]);
    requestAnimationFrame(function () { var bar = ov.querySelector('.qz-bar span'); if (bar) bar.style.width = Math.round((idx + 1) / vis.length * 100) + '%'; });
    var busy = false;
    Array.prototype.forEach.call(ov.querySelectorAll('.qz-opt'), function (b) {
      b.addEventListener('click', function () {
        if (busy) return; busy = true;
        Array.prototype.forEach.call(ov.querySelectorAll('.qz-opt'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        state.ans[key] = b.getAttribute('data-v');
        var nv = gmQuizVisible(D, state.ans);
        setTimeout(function () { state.step = idx + 2 > nv.length ? 'c' : idx + 2; render(); }, 260);
      });
    });
    ov.querySelector('.qz-back').addEventListener('click', function () { if (idx === 0) { closeLayer(); return; } state.step = idx; render(); });
    var h = ov.querySelector('.qz-title'); if (h) h.focus({ preventScroll: true });
  }

  function sendLead(res) {
    if (state.sent || location.protocol === 'file:') return;
    state.sent = true;
    var flat = [], noSite = state.ans['0_0'] === '0';
    D.groups.forEach(function (g, gi) { g.q.forEach(function (x, qi) {
      var a = state.ans[gi + '_' + qi], sk = noSite && (g.needSite || x.needSite);
      flat.push(x.q[L] + ' → ' + (sk ? '—' : (a === '1' ? U.yes : (a === '0' ? U.no : U.dk))));
    }); });
    var data = { 'form-name': 'leads', _subject: 'gamochndi.ge: უფასო შემოწმება, ' + state.f.business, lang: L, person: state.f.person, business: state.f.business, type: state.f.type, email: state.f.email,
                 phone: state.f.phone, score: res.score + '/100', missing: res.fixes.join('; '), answers: flat.join('\n'), consent: 'yes ' + new Date().toISOString() };
    var url = window.GM_FORM_URL || 'https://formspree.io/f/xnpvdowb';
    try { fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { if (r.ok && window.gmLead) window.gmLead(); }).catch(function () {}); } catch (e) {}
  }

  function renderResult() {
    var r = gmQuizScore(D, state.ans, L);
    sendLead(r);
    var fixHead = r.fixes.length ? (r.fixes.length + ' ' + U.fixN) : U.allGood;
    openLayer('<div class="qz-top" style="margin-bottom:4px"><span class="qz-chip">' + (L === 'en' ? 'Result' : 'შედეგი') + '</span>' + CLOSE + '</div><div class="qz-res">' +
      '<div class="qz-head"><div class="qz-score" style="--p:0"><b>0</b><span>/ 100</span></div><div><span class="small">' + esc(U.result + state.f.business) + '</span><h2 class="h3" style="margin-top:4px">' + esc(r.level) + '</h2><p class="p" style="margin-top:6px">' + esc(r.levelDesc) + '</p></div></div>' +
      '<div class="qz-subs">' + r.subs.map(function (s) { return '<div class="qz-sub"><b>' + s.v + '</b><span>' + esc(s.t) + '</span></div>'; }).join('') + '</div>' +
      '<h3 class="qz-h">' + esc(fixHead) + '</h3>' +
      (r.fixes.length ? '<ul class="list">' + r.fixes.slice(0, 6).map(function (f) { return '<li>' + ICON.check + '<span>' + esc(f) + '</span></li>'; }).join('') + '</ul>' : '') +
      '<h3 class="qz-h">' + U.rec + '</h3>' +
      '<div class="qz-recs">' + r.recs.map(function (x) { return '<a class="qz-rec" href="' + x.href + '"><span><b>' + esc(x.name) + '</b><small>' + esc(x.note) + '</small></span><span class="prow-price">' + x.price + '</span></a>'; }).join('') + '</div>' +
      '<div class="qz-actions"><a class="btn btn-gold" href="' + gmQuizWa(D, L, state.f.business, r) + '" target="_blank" rel="noopener">' + ICON.chat + U.wa + '</a><button class="btn btn-ghost" type="button" data-again>' + U.again + '</button></div>' +
      '<details><summary>' + U.detail + '</summary><div class="qz-items">' + r.items.map(function (it) { return '<div class="qz-item"><span class="qz-dot ' + it.cls + '" aria-hidden="true">' + it.ico + '</span><div><b>' + esc(it.q) + '</b><span class="t">' + esc(it.t) + '</span></div></div>'; }).join('') + '</div></details>' +
      '<p class="small">' + U.note + '</p></div>', L === 'en' ? 'Result' : 'შედეგი');
    var ring = ov.querySelector('.qz-score'), num = ring.querySelector('b'), t0 = null, dur = 1400;
    function tick(ts) { if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / dur), e = 1 - Math.pow(1 - k, 3), v = Math.round(r.score * e);
      ring.style.setProperty('--p', v); num.textContent = v; if (k < 1) requestAnimationFrame(tick); }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { ring.style.setProperty('--p', r.score); num.textContent = r.score; } else requestAnimationFrame(tick);
    ov.querySelector('[data-again]').addEventListener('click', function () { state = { step: 1, f: state.f, ans: {}, sent: false }; render(); });
  }

  function render() { if (state.step === 0) { if (ov) closeLayer(); return; } if (state.step === 'r') renderResult(); else if (state.step === 'c') renderContact(); else renderQ(); }
  renderIntro();
})();
