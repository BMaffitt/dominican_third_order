(function () {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const app = $('#app');
  const store = {
    get(k, d) { try { const v = localStorage.getItem('top.' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('top.' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const cache = {};
  function getJSON(url) {
    if (!cache[url]) cache[url] = fetch(url).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
      .catch(e => { delete cache[url]; throw e; });
    return cache[url];
  }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- dates ---------- */
  const pad = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const todayISO = () => iso(new Date());
  const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const MON_LA = ['Ianuarii', 'Februarii', 'Martii', 'Aprilis', 'Maii', 'Iunii', 'Iulii', 'Augusti', 'Septembris', 'Octobris', 'Novembris', 'Decembris'];
  const MON_LA_NOM = ['Ianuarius', 'Februarius', 'Martius', 'Aprilis', 'Maius', 'Iunius', 'Iulius', 'Augustus', 'September', 'October', 'November', 'December'];
  const DAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const DAY_LA = ['Dominica', 'Feria II', 'Feria III', 'Feria IV', 'Feria V', 'Feria VI', 'Sabbatum'];
  const DAY_SH = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const CLASS = { 1: 'I. classis', 2: 'II. classis', 3: 'III. classis', 4: 'IV. classis' };
  const COLOR_EN = { white: 'White', red: 'Red', violet: 'Violet', green: 'Green', rose: 'Rose', black: 'Black' };
  const COLOR_HEX = { white: '#f4f1ea', red: '#b3261e', violet: '#5b2a86', green: '#2e7d32', rose: '#e3879c', black: '#1b1b1b' };
  const enDate = s => { const d = parse(s); return DAY_EN[d.getDay()] + ', ' + MON_EN[d.getMonth()] + ' ' + d.getDate() + ', ' + d.getFullYear(); };
  const laDate = s => { const d = parse(s); return DAY_LA[d.getDay()] + ', die ' + d.getDate() + ' ' + MON_LA[d.getMonth()] + ' ' + d.getFullYear(); };
  async function dayInfo(s) {
    try { const y = await getJSON('data/cal/' + s.slice(0, 4) + '.json'); return y[s.slice(5)] || null; } catch (e) { return null; }
  }

  /* ---------- settings ---------- */
  function applySettings() {
    document.documentElement.style.setProperty('--fs', store.get('fs', 19) + 'px');
    const t = store.get('theme', 'light');
    document.documentElement.dataset.theme = t === 'light' ? '' : t;
    document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#0b0a09' : '#1c1a17';
    document.querySelectorAll('#themeSeg button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
    const l = store.get('lang', 'both');
    document.querySelectorAll('#langSeg button').forEach(b => b.classList.toggle('on', b.dataset.l === l));
    const off = $('.office'); if (off) setLangClass(off);
    const bil = $('.read.bil'); if (bil) setLangClass(bil);
  }
  function setLangClass(el) {
    const l = store.get('lang', 'both');
    el.classList.remove('both', 'only-la', 'only-en');
    el.classList.add(l === 'both' ? 'both' : 'only-' + l);
  }
  document.querySelectorAll('[data-fs]').forEach(b => b.onclick = () => {
    store.set('fs', Math.max(14, Math.min(30, store.get('fs', 19) + Number(b.dataset.fs)))); applySettings();
  });
  document.querySelectorAll('#themeSeg button').forEach(b => b.onclick = () => { store.set('theme', b.dataset.t); applySettings(); });
  document.querySelectorAll('#langSeg button').forEach(b => b.onclick = () => { store.set('lang', b.dataset.l); applySettings(); });
  const HOUR_EN_NAV = { matutinum: 'Matins', laudes: 'Lauds', prima: 'Prime', tertia: 'Terce', sexta: 'Sext', nona: 'None', vesperae: 'Vespers', completorium: 'Compline' };
  const sheet = $('#sheet');
  const openMenu = () => { sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false'); document.body.classList.add('noscroll'); };
  const closeMenu = () => { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); document.body.classList.remove('noscroll'); };
  $('#settingsBtn').onclick = openMenu;
  $('#tabMenu').onclick = openMenu;
  $('#closeSheet').onclick = closeMenu;
  sheet.onclick = e => { if (e.target === sheet || e.target.closest('a[href]')) closeMenu(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // where "back" goes from each page, and which menu item is current
  function parentOf(p) {
    if (p[0] === 'office' && p[1]) return '#/office';
    if (p[0] === 'meditations' && p[1]) return '#/office/' + p[1];
    if (p[0] === 'meditations') return '#/office';
    return '#/';
  }
  function markNav() {
    const p = (location.hash || '#/').slice(2).split('/');
    const top = p[0] || '';
    document.querySelectorAll('#dnav a[data-r], #tabbar a[data-r]').forEach(a => a.classList.toggle('on', a.dataset.r === top));
    document.querySelectorAll('#dhours a').forEach(a => a.classList.toggle('on', top === 'office' && a.dataset.h === p[1]));
    const back = $('#backBtn');
    back.hidden = !top;
    back.href = parentOf(p);
    document.body.classList.toggle('at-home', !top);
  }
  $('#dhours').innerHTML = Object.keys(HOUR_EN_NAV).map(k => '<a href="#/office/' + k + '" data-h="' + k + '">' + HOUR_EN_NAV[k] + '</a>').join('');

  function crumbs(html) { $('#crumbs').innerHTML = html || ''; }
  function show(html, wide) {
    app.innerHTML = '<div class="wrap' + (wide ? ' wide' : '') + '">' + html + '</div>';
    window.scrollTo(0, 0);
  }

  /* ---------- home ---------- */
  let homeDay = null;
  const HOUR_BY_CLOCK = () => {
    const h = new Date().getHours();
    if (h < 6) return 'matutinum'; if (h < 7) return 'laudes'; if (h < 9) return 'prima'; if (h < 12) return 'tertia';
    if (h < 15) return 'sexta'; if (h < 17) return 'nona'; if (h < 20) return 'vesperae'; return 'completorium';
  };
  const HOUR_EN = { matutinum: 'Matins', laudes: 'Lauds', prima: 'Prime', tertia: 'Terce', sexta: 'Sext', nona: 'None', vesperae: 'Vespers', completorium: 'Compline' };
  const HOUR_LA = { matutinum: 'Ad Matutinum', laudes: 'Ad Laudes', prima: 'Ad Primam', tertia: 'Ad Tertiam', sexta: 'Ad Sextam', nona: 'Ad Nonam', vesperae: 'Ad Vesperas', completorium: 'Ad Completorium' };
  const PEN = { fa: 'Fast and abstinence', f: 'Fast', a: 'Abstinence' };
  // one clear line per obligation: who requires it, then what
  function penance(e, long) {
    if (!e || !e.p) return [];
    const out = [];
    const ch = e.p.find(t => PEN[t]);
    if (ch) out.push('<div class="obs ch"><span class="who">Church</span><span class="what">' + PEN[ch] + '</span></div>');
    if (e.p.includes('rv')) out.push('<div class="obs ru"><span class="who">Rule</span><span class="what">Fast · ' + esc(e.rv) + '</span></div>');
    if (long && e.p.includes('rf')) out.push('<div class="obs soft"><span class="who">Rule</span><span class="what">Friday · fasting commended</span></div>');
    return out;
  }
  async function home() {
    crumbs('');
    if (!homeDay) homeDay = todayISO();
    const s = homeDay, e = await dayInfo(s), isToday = s === todayISO(), hr = HOUR_BY_CLOCK();
    let feast;
    if (e) {
      const pen = penance(e, true);
      feast = (e.op ? '<div class="h-op">Feast of the Order</div>' : '') +
        '<h1 class="h-feast">' + esc(e.f) + '</h1>' +
        '<div class="h-meta">' + (CLASS[e.c] ? esc(CLASS[e.c]) + '<span class="sep">·</span>' : '') +
        '<span class="dot" style="background:' + COLOR_HEX[e.col] + '"></span>' + COLOR_EN[e.col] + '</div>' +
        (e.m ? '<div class="h-comm">' + e.m.map((c, i) => '<div><span class="r">Commemoratio</span> ' + esc(c) +
          (e.mo && e.mo.includes(i) ? ' <span class="opmark" title="Saint of the Order">✠</span>' : '') + '</div>').join('') + '</div>' : '') +
        (e.an ? '<div class="h-anniv"><span class="r">Anniversarium</span> ' + esc(e.an) + '</div>' : '') +
        (pen.length ? '<div class="h-pen">' + pen.join('') + '</div>' : '');
    } else feast = '<h1 class="h-feast">—</h1><div class="h-meta">This date is outside the calendar (2026–2040).</div>';
    // week ahead
    let week = '';
    for (let i = 1; i <= 7; i++) {
      const d = addDays(s, i), w = await dayInfo(d), dd = parse(d);
      week += '<li><span class="wd">' + DAY_SH[dd.getDay()] + ' <b>' + dd.getDate() + '</b></span><span class="wf">' +
        '<span class="cdot" style="background:' + (w ? COLOR_HEX[w.col] : 'transparent') + '"></span>' + (w ? esc(w.f) : '—') +
        (w && w.op ? ' <span class="opmark">✠</span>' : '') + '</span><div class="wp">' + (w ? penance(w, false).join('') : '') + '</div></li>';
    }
    const entry = (href, t, d, n) => '<a class="h-item" href="' + href + '"><span class="n">' + n + '</span><span class="t">' + t + '</span><span class="d">' + d + '</span></a>';
    show(
      '<section class="h-top" aria-live="polite">' +
        '<div class="h-dateline"><button id="pd" class="h-arrow" aria-label="Previous day">‹</button>' +
          '<div><div class="h-date">' + (isToday ? 'Today · ' : '') + enDate(s) + '</div><div class="h-ladate">' + laDate(s) + '</div></div>' +
          '<button id="nd" class="h-arrow" aria-label="Next day">›</button></div>' +
        '<div class="h-orn"><span></span><img src="img/shield-sm.png" alt=""><span></span></div>' + feast +
        '<div class="h-links">' + (isToday ? '' : '<button id="td">Back to today</button><span class="sep">·</span>') +
          '<a href="#/calendar/' + s.slice(0, 7) + '">The month’s calendar</a></div>' +
      '</section>' +
      (isToday ? '<a class="h-now" href="#/office/' + hr + '"><span class="k">The Little Office · now</span><span class="la">' + HOUR_LA[hr] + '</span><span class="en">' + HOUR_EN[hr] + ' ›</span></a>' : '') +
      '<div class="h-cols">' +
        '<section class="h-group"><h2>Prayer</h2>' +
          entry('#/office', 'The Little Office', 'Of the Blessed Virgin Mary, Dominican rite, Latin and English', 'I') +
          entry('#/meditations', 'Meditations on the Little Office', 'Explanations of each Hour, its psalms, hymns and prayers', 'II') +
          entry('#/prayers/' + (new Date().getHours() >= 14 ? 'evening-prayers' : 'morning-prayers'), 'Morning and Evening Prayers', 'Acts of faith, hope and love; litanies; examination of conscience', 'III') +
          entry('#/penitential', 'Penitential Psalms and Litany of the Saints', 'The seven psalms of penance and the great Litany, Latin and English', 'IV') +
          entry('#/devotions', 'Dominican Devotions', 'O Lumen, O Spem Miram, Litany of St. Dominic; St. Catherine, St. Rose, St. Thomas', 'V') +
        '</section>' +
        '<section class="h-group"><h2>The Third Order</h2>' +
          entry('#/rule', 'The Rule', 'Of the Secular Third Order of St. Dominic, 1923', 'I') +
          entry('#/observances', 'Observances of the Tertiaries', 'The daily, monthly and yearly obligations of the Rule', 'II') +
          entry('#/exercises', 'Spiritual Exercise of the Brethren and Sisters', 'Resolutions, Mass, examens, spiritual reading, mortification', 'III') +
          entry('#/calendar/' + todayISO().slice(0, 7), 'The Calendar', 'Dominican rite, 1962, with the fasts of the Church and the Rule', 'IV') +
        '</section>' +
      '</div>' +
      '<section class="h-week"><h2>The Week Ahead</h2><ul>' + week + '</ul></section>' +
      '<p class="foot">Calendar of the Order of Preachers, 1962 rubrics. Fasts according to the Code of Canon Law (1917) and the Rule of 1923.</p>'
    );
    $('#pd').onclick = () => { homeDay = addDays(s, -1); home(); };
    $('#nd').onclick = () => { homeDay = addDays(s, 1); home(); };
    const td = $('#td'); if (td) td.onclick = () => { homeDay = todayISO(); home(); };
  }

  /* ---------- calendar month ---------- */
  async function month(ym) {
    const [y, m] = ym.split('-').map(Number);
    crumbs('<a href="#/">Home</a> › Calendar');
    let data; try { data = await getJSON('data/cal/' + y + '.json'); } catch (e) { data = null; }
    const n = new Date(y, m, 0).getDate(), today = todayISO();
    let li = '';
    for (let d = 1; d <= n; d++) {
      const k = pad(m) + '-' + pad(d), s = y + '-' + k, e = data && data[k], dt = parse(s);
      const pen = penance(e, false);
      li += '<li' + (s === today ? ' class="is-today"' : '') + (e && e.op ? ' data-op="1"' : '') + '><span class="bar-c col-' + (e ? e.col : 'white') + '"></span>' +
        '<div class="d"><b>' + d + '</b><small>' + DAY_SH[dt.getDay()] + '</small></div><div class="f"><div class="n">' +
        (e ? esc(e.f) : '—') + (e && e.op ? ' <span class="opmark" title="Feast of the Order">✠</span>' : '') + '</div><div class="k">' + (e && CLASS[e.c] ? CLASS[e.c] : '') +
        (e && e.m ? ' · Commemoratio: ' + e.m.map((c, i) => esc(c) + (e.mo && e.mo.includes(i) ? ' <span class="opmark">✠</span>' : '')).join('; ') : '') + '</div>' +
        (e && e.an ? '<div class="k an">' + esc(e.an) + '</div>' : '') +
        (pen.length ? '<div class="pens">' + pen.join('') + '</div>' : '') + '</div></li>';
    }
    const prev = m === 1 ? (y - 1) + '-12' : y + '-' + pad(m - 1), next = m === 12 ? (y + 1) + '-01' : y + '-' + pad(m + 1);
    show('<div class="monthhead"><button onclick="location.hash=\'#/calendar/' + prev + '\'" aria-label="Previous month">‹</button>' +
      '<h1>' + MON_LA_NOM[m - 1] + ' ' + y + '</h1><button onclick="location.hash=\'#/calendar/' + next + '\'" aria-label="Next month">›</button></div>' +
      '<details class="key"><summary>What the markings mean</summary><dl>' +
        '<dt><span class="obs ch"><span class="who">Church</span></span></dt><dd><b>Fast and abstinence</b>, <b>Fast</b> or <b>Abstinence</b>, required of all Catholics by the law of the Church (Code of 1917).</dd>' +
        '<dt><span class="obs ru"><span class="who">Rule</span></span></dt><dd><b>Fast</b> required of tertiaries by the Rule (article 37), on the vigils of St. Catherine (April 29), St. Dominic (August 3) and the Holy Rosary (October 6). The Rule also commends fasting on every Friday.</dd>' +
        '<dt><span class="opmark big">✠</span></dt><dd>A feast or saint of the Order of Preachers.</dd>' +
        '<dt><span class="bar-c col-violet keybar"></span></dt><dd>The bar at the left shows the liturgical colour of the day.</dd>' +
      '</dl></details>' +
      (data ? '<ul class="mlist">' + li + '</ul>' : '<p class="soonbox">This month is outside the calendar (2026–2040).</p>') +
      '<p class="foot">Calendar of the Order of Preachers, 1962 rubrics. Fasts and abstinence according to the Code of Canon Law (1917); local laws and dispensations of the time may have differed. The Rule of 1923 (article 37) adds the fasts on the vigils of St. Catherine of Siena, St. Dominic and the Most Holy Rosary, and commends fasting on all Fridays.</p>');
  }

  /* ---------- Little Office ---------- */
  const ORDER = ['ante', 'matutinum', 'laudes', 'prima', 'tertia', 'sexta', 'nona', 'vesperae', 'completorium', 'litaniae', 'post'];
  const MED_IDS = ['ante', 'matutinum', 'laudes', 'prima', 'tertia', 'sexta', 'nona', 'vesperae', 'completorium', 'post'];
  async function officeIndex() {
    crumbs('<a href="#/">Home</a> › Little Office');
    const LO = await getJSON('data/little-office.json'), now = HOUR_BY_CLOCK();
    show('<div class="title"><img class="orn" src="img/shield-sm.png" alt=""><h1>Officium Parvum Beatæ Mariæ Virginis</h1>' +
      '<div class="sub">The Little Office of the Blessed Virgin Mary · Dominican Rite</div></div>' +
      '<div class="hours">' + LO.map(h => '<a href="#/office/' + h.id + '"' + (h.id === now ? ' class="now"' : '') + '><span class="la">' +
        h.la + '</span><span class="en">' + h.en + '</span></a>').join('') + '</div>' +
      '<p class="intro"><a href="#/meditations">Explanations and meditations on each Hour ›</a></p>' +
      '<p class="intro">Latin and English are shown side by side. Use the menu (☰) to show only one language or to change the text size.</p>');
  }
  async function hour(id) {
    const LO = await getJSON('data/little-office.json');
    const i = LO.findIndex(h => h.id === id); if (i < 0) return officeIndex();
    const h = LO[i];
    crumbs('<a href="#/office">Little Office</a> › ' + h.en);
    let rows = '';
    for (const r of h.rows) {
      const long = r.k === 'h' && (r.la.length > 120 || r.en.length > 120) ? ' long' : '';
      rows += '<div class="lat k-' + r.k + long + '">' + r.la + '</div><div class="eng k-' + r.k + long + '" lang="en">' + r.en + '</div>';
    }
    const prev = LO[i - 1], next = LO[i + 1];
    show('<article class="office">' +
      '<div class="hourhead"><div class="la"><h1>' + h.la + '</h1></div><div class="en"><h1>' + h.en + '</h1></div></div>' +
      (MED_IDS.includes(h.id) ? '<a class="medlink" href="#/meditations/' + h.id + '">Explanation and meditation on this Hour ›</a>' : '') +
      '<div class="rows">' + rows + '</div>' +
      '<nav class="pager">' + (prev ? '<a href="#/office/' + prev.id + '">‹ Previous<b>' + prev.en + '</b></a>' : '<span></span>') +
      (next ? '<a class="nx" href="#/office/' + next.id + '">Next ›<b>' + next.en + '</b></a>' : '') + '</nav></article>', true);
    setLangClass($('.office'));
  }

  /* ---------- Rule ---------- */
  async function rule(anchor) {
    crumbs('<a href="#/">Home</a> › The Rule');
    const R = await getJSON('data/rule.json');
    const toc = R.chapters.map((c, k) => '<li><a href="#/rule/' + (k + 1) + '"><span class="n">' + (c.n || '✠') +
      '</span><span>' + esc(c.title) + '</span></a></li>').join('');
    const body = R.chapters.map((c, k) => '<section class="chapter" id="ch' + (k + 1) + '"><h2>' +
      (c.n ? '<span class="cn">Chapter ' + c.n + '</span>' : '') + '<span class="ct">' + esc(c.title) + '</span></h2>' +
      c.items.map(it => it.t === 'a' ? '<p class="art"><span class="num">' + it.n + '.</span>' + esc(it.x) + '</p>'
        : it.t === 's' ? '<p class="sub-art"><span class="num">(' + it.n + ')</span>' + esc(it.x) + '</p>'
        : it.t === 'sig' ? '<p class="sig">' + esc(it.x) + '</p>' : '<p class="art">' + esc(it.x) + '</p>').join('') +
      '<a class="top" href="#/rule">↑ Contents</a></section>').join('<div class="fleuron">✠</div>');
    show('<div class="title"><img class="orn" src="img/shield-sm.png" alt=""><h1>' + esc(R.title) + '</h1>' +
      '<div class="sub">Approved by Pope Pius XI, 23 April 1923</div></div>' +
      '<ol class="toc">' + toc + '</ol>' + body);
    if (anchor) { const el = $('#ch' + anchor); if (el) setTimeout(() => el.scrollIntoView(), 0); }
  }

  /* ---------- reading pages (prayers, history, exercises) ---------- */
  function block(b) {
    switch (b.t) {
      case 'h2': return '<h2 class="pt">' + b.x + '</h2>';
      case 'h3': return '<h3 class="ps">' + b.x + '</h3>';
      case 'rub': return '<p class="rub">' + b.x + '</p>';
      case 'q': return '<blockquote class="q">' + b.x + '</blockquote>';
      case 'pr': return '<p class="pr">' + b.x + '</p>';
      case 'n': return '<p class="np">' + b.x.replace(/^(\d+\.|The \w+|Lastly, the \w+)/, '<b>$1</b>') + '</p>';
      case 'note': return '<p class="edn">' + b.x + '</p>';
      case 'v': return '<p class="vr-l"><i class="r vr">℣.</i> ' + b.x + '</p>';
      case 'r': return '<p class="vr-l"><i class="r vr">℟.</i> ' + b.x + '</p>';
      case 'rn': return '<aside class="rnote"><span class="rl">Rule of 1923</span>' + b.x + '</aside>';
      case 's': return '<p class="stz">' + b.x + '</p>';
      case 'bi': return '<div class="bi b-' + b.k + '"><div class="lat">' + b.la + '</div><div class="eng">' + b.en + '</div></div>';
      case 'l': return '<p class="lit">' + b.x + (b.r ? ' <i class="lr">' + b.r + '</i>' : '') + '</p>';
      default: return '<p class="tx">' + b.x + '</p>';
    }
  }
  async function reading(file, secId, base, crumb) {
    const D = await getJSON('data/' + file + '.json');
    const multi = D.sections.length > 1;
    let sec = D.sections.find(x => x.id === secId);
    if (!sec) sec = multi && file === 'prayers' ? D.sections[new Date().getHours() >= 14 ? 1 : 0] : D.sections[0];
    crumbs('<a href="#/">Home</a> › ' + crumb);
    const tabs = multi ? '<div class="seg tabs">' + D.sections.map(x => '<a href="#/' + base + '/' + x.id + '"' +
      (x === sec ? ' class="on"' : '') + '>' + x.title.replace(/^To /, '').replace(/ (of Siena|of Lima|Aquinas)$/, '').replace(/^Prayer (before|after) the Office$/, (m, w) => w[0].toUpperCase() + w.slice(1)) + '</a>').join('') + '</div>' : '';
    const heads = sec.blocks.filter(b => b.t === 'h2');
    const toc = heads.length > 4 ? '<details class="jump"><summary>Contents</summary><ol>' + heads.map((h, k) =>
      '<li><a href="#" data-j="' + k + '">' + h.x + '</a></li>').join('') + '</ol></details>' : '';
    show('<div class="title"><img class="orn" src="img/shield-sm.png" alt=""><h1>' + (file === 'prayers' ? sec.title : D.title) + '</h1>' +
      '<div class="sub">' + D.sub + '</div></div>' + tabs + toc +
      '<article class="read' + (sec.blocks.some(b => b.t === 'bi') ? ' bil' : '') + '">' + sec.blocks.map(block).join('') + '</article>' +
      '<div class="fleuron">✠</div><p class="foot">' + D.source + '</p>');
    const bil = $('.read.bil'); if (bil) setLangClass(bil);
    document.querySelectorAll('[data-j]').forEach(a => a.onclick = e => {
      e.preventDefault(); const h = document.querySelectorAll('.read h2.pt')[+a.dataset.j]; if (h) h.scrollIntoView({ behavior: 'smooth' });
    });
  }

  /* ---------- router ---------- */
  async function route() {
    markNav();
    const p = (location.hash || '#/').slice(2).split('/');
    try {
      if (p[0] === 'office') { p[1] ? await hour(p[1]) : await officeIndex(); }
      else if (p[0] === 'rule') await rule(p[1]);
      else if (p[0] === 'calendar') await month(p[1] || todayISO().slice(0, 7));
      else if (p[0] === 'prayers') await reading('prayers', p[1], 'prayers', 'Prayers');
      else if (p[0] === 'meditations') await reading('meditations', p[1], 'meditations', 'Meditations');
      else if (p[0] === 'observances') await reading('observances', p[1], 'observances', 'Observances');
      else if (p[0] === 'devotions') await reading('devotions', p[1], 'devotions', 'Devotions');
      else if (p[0] === 'penitential') await reading('penitential', p[1], 'penitential', 'Penitential Psalms');
      else if (p[0] === 'exercises') await reading('exercises', p[1], 'exercises', 'Spiritual Exercises');
      else await home();
    } catch (e) {
      show('<div class="soonbox">This page could not be loaded. Please connect to the internet once so it can be saved for offline use.</div>');
    }
  }
  window.addEventListener('hashchange', route);
  applySettings();
  route();
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
})();
