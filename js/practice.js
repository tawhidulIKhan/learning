/* practice.js — 🔁 আজকের ঝালাই (#/review) আর 🎤 mock interview (#/mock)। হিসাবটা (কোন প্রশ্ন কবে) qa.js এ, এখানে শুধু পাতা।
   চলমান mock থাকে store এর 'mock' এ, তাই ভুলে পাতা বন্ধ হলেও হারায় না। শেষ হওয়া ২০টা থাকে 'mocks' এ:
   { at, role, lv, min, n, q: [{ k: প্রশ্নের key, c: 'বই/অধ্যায়', s: 0 পারিনি | 1 অর্ধেক | 2 পেরেছি, t: কত সেকেন্ড }] } */
const Practice = (() => {
  const pct = (list) => Math.round((100 * list.reduce((a, x) => a + x.s, 0)) / (2 * Math.max(1, list.length)));
  const clock = (sec) => bn(`${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`);
  const inDays = (n) => n <= 0 ? 'আজ' : n === 1 ? 'কাল' : `${bn(n)} দিন পর`;
  const date = (t) => new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'long' }).format(t);
  const bookOf = (key) => key.split(':')[0];
  const href = (x) => `#/${bookOf(x.key)}/${x.ch.id}/${x.key.split(':')[1]}`;
  const crumb = (x) => `${esc(libOf(bookOf(x.key)).name)} · ${esc(x.ch.t)} · <span class="lv lv${x.lv}">${QA.LV[x.lv]}</span>`;
  const list = (key) => { const v = store.get(key, []); return Array.isArray(v) ? v : []; };

  /* দরকারি বইগুলো লোড করে key → প্রশ্ন। এর মধ্যে অন্য পাতায় চলে গেলে null */
  async function load(ids) {
    const t = QA.tok; ids = [...new Set(ids)].filter(QA.has);
    try { for (const id of ids) await Loader.load(id); } catch (src) { if (t === QA.tok) main.innerHTML = `<div class="page"><p class="err">${esc(src)} ফাইলটা লোড হলো না। ফাইলটা আছে কিনা দেখো, তারপর পাতাটা আবার খোলো।</p></div>`; return null; }
    if (t !== QA.tok) return null;
    return new Map(ids.flatMap((id) => QA.all(id)).map((q) => [q.key, q]));
  }
  const noteBtn = (x) => { main.querySelector('[data-note]').onclick = () => Notes.openFor(href(x), x.q); };

  /* ---------- 🔁 আজকের ঝালাই ---------- */
  function nextDays() { // সামনে কোন দিন কয়টা
    const n = {}, t = QA.day(); for (const { d } of Object.values(QA.srs())) if (d > t) n[d - t] = (n[d - t] || 0) + 1;
    return Object.entries(n).map(([d, c]) => [+d, c]).sort((a, b) => a[0] - b[0]);
  }
  const ahead = () => { const n = nextDays(); return n.length ? `<ul class="rv-next">${n.slice(0, 5).map(([d, c]) => `<li><b>${inDays(d)}</b> ${bn(c)}টা প্রশ্ন</li>`).join('')}</ul>` : ''; };

  async function review() {
    document.title = 'আজকের ঝালাই | দেখে শেখা';
    const keys = QA.due(), all = await load(keys.map(bookOf)); if (!all) return;
    QA.forget(keys.filter((k) => !all.has(k))); // প্রশ্নের লেখা বদলে গেলে বা বই বাদ পড়লে পুরনো দাগটা আর কাজে লাগে না
    const ready = keys.filter((k) => all.has(k)).map((k) => all.get(k)).sort((a, b) => QA.plan(a.key).d - QA.plan(b.key).d), qs = ready.slice(0, 20), more = ready.length - qs.length;
    let n = 0, ok = 0;
    if (!qs.length) {
      const any = nextDays().length;
      main.innerHTML = `<div class="quiz"><h1>🔁 আজ কোনো ঝালাই নেই</h1><p>${any ? 'আজকেরটা শেষ, বাকিগুলো নিজের দিনে ফিরে আসবে:' : 'কোনো প্রশ্নে “↻ আবার দেখবো” চাপলে, বা mock এ না পারলে, সেটা কাল থেকে এখানে আসবে। তারপর ৩, ৭ আর ২১ দিন পর।'}</p>${ahead()}<div class="cta rv-cta"><a class="btn pri" href="#/mock">🎤 Mock interview দাও</a><a class="btn" href="#/">হোম</a></div></div>`; return;
    }
    const show = () => {
      if (n >= qs.length) {
        main.innerHTML = `<div class="quiz"><h1>আজকের ঝালাই শেষ!</h1><p class="q">${bn(qs.length)}টার মধ্যে ${bn(ok)}টা মনে ছিল।</p><p>যেগুলো ভুলে গেছো সেগুলো কাল আবার আসবে, বাকিগুলো আরও পরে।</p>${ahead()}<div class="cta rv-cta">${more > 0 ? '<button class="btn pri" id="re">আরও আছে, চালিয়ে যাই</button>' : '<a class="btn pri" href="#/mock">🎤 Mock interview দাও</a>'}<a class="btn" href="#/">হোম</a></div></div>`;
        if ($('#re')) $('#re').onclick = review; return;
      }
      const x = qs[n], gap = QA.gapAfter(x.key, 'k');
      main.innerHTML = `<div class="quiz qdrill"><div class="hd"><span class="crumb"><a href="#/">হোম</a> / আজকের ঝালাই</span><h1>🔁 মনে আছে তো?</h1></div>
        <section class="card"><span class="crumb">${bn(n + 1)} / ${bn(qs.length)} · ${crumb(x)}</span><p class="q">${md(x.q)}</p>
        <div class="qb" hidden>${QA.body(x)}</div><div class="opts"><button class="btn pri" id="rev">উত্তর দেখাও</button></div></section></div>`;
      $('#rev').onclick = () => {
        $('.qdrill .qb').hidden = false;
        $('.qdrill .opts').innerHTML = `<button class="btn" data-v="k">✓ মনে আছে <small>${gap ? inDays(gap) : 'আর আসবে না'}</small></button><button class="btn" data-v="r">↻ ভুলে গেছি <small>কাল</small></button><button class="btn quiet" data-note>📝 নোট</button>`;
        main.querySelectorAll('[data-v]').forEach((b) => b.onclick = () => { QA.grade(x.key, b.dataset.v); if (b.dataset.v === 'k') { ok++; Extras.XP.add(2); } else Extras.XP.mark(); n++; show(); });
        noteBtn(x); main.querySelector('[data-v]').focus({ preventScroll: true }); // উত্তরের শুরুটাই চোখের সামনে থাকুক
      };
    };
    show();
  }

  /* ---------- 🎤 Mock interview ---------- */
  /* books এর সংখ্যাটা ওজন: 5 মানে 1 এর চেয়ে পাঁচগুণ বেশি প্রশ্ন আসার সম্ভাবনা */
  const ROLES = {
    fe: { t: 'Frontend Engineer', ic: '🎨', books: { 'iq-fe': 5, 'fe-arch': 3, sysdesign: 1, projects: 1 } },
    full: { t: 'Full-stack / Software Engineer', ic: '🛠️', books: { se: 3, sysdesign: 3, 'iq-fe': 2, projects: 2 } },
    fde: { t: 'Forward Deployed Engineer', ic: '🚀', books: { fde: 5, sysdesign: 2, projects: 2, se: 1 } },
  };
  const LEVELS = { 1: { t: 'Junior', mix: [6, 4, 0] }, 2: { t: 'Mid', mix: [3, 6, 1] }, 3: { t: 'Senior', mix: [1, 5, 4] } };
  const MIN = { 1: 3, 2: 4, 3: 6 }; // একটা প্রশ্নে মোটামুটি কত মিনিট
  const roleT = (r) => ROLES[r]?.t || 'মিশ্র';

  const weighted = (pairs) => { let r = Math.random() * pairs.reduce((a, [, w]) => a + w, 0); for (const [k, w] of pairs) if ((r -= w) < 0) return k; return pairs.at(-1)[0]; };
  /* সময় ভরা পর্যন্ত প্রশ্ন তোলে: অধ্যায় ঘুরিয়ে ফিরিয়ে, আর আগের ৩টা mock এর প্রশ্ন বাদ দিয়ে (ফুরিয়ে গেলে শর্তগুলো একে একে ছাড়ে) */
  function draw(role, lv, min) {
    const old = new Set(list('mocks').slice(0, 3).flatMap((m) => m.q.map((x) => x.k))), out = [], chs = new Set(); let used = 0;
    const books = Object.entries(ROLES[role].books), mix = LEVELS[lv].mix.map((w, i) => [i + 1, w]).filter(([, w]) => w);
    while (used < min - 2) {
      const pool = QA.all(weighted(books)).filter((q) => !out.includes(q)), L = weighted(mix);
      const tries = [(q) => q.lv === L && !old.has(q.key) && !chs.has(q.ch), (q) => q.lv === L && !old.has(q.key), (q) => q.lv === L, () => true];
      const from = tries.map((f) => pool.filter(f)).find((a) => a.length); if (!from) break;
      const q = from[Math.floor(Math.random() * from.length)]; out.push(q); chs.add(q.ch); used += MIN[q.lv];
    }
    return out.sort((a, b) => a.lv - b.lv); // আসল ইন্টারভিউয়ের মতো সহজ দিয়ে শুরু
  }

  function setup() {
    document.title = 'Mock interview | দেখে শেখা';
    const cur = store.get('mock', null), old = list('mocks'), pick = { role: 'fe', lv: '3', min: '45', ...store.get('mock-pick', {}) };
    const seg = (name, items) => `<fieldset class="mk-seg"><legend>${{ role: 'কোন পদ?', lv: 'কোন লেভেল?', min: 'কত সময়?' }[name]}</legend>${items.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${pick[name] === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>`;
    main.innerHTML = `<div class="page mk"><p class="crumb"><a href="#/">হোম</a> / Mock interview</p><h1>🎤 Mock interview</h1>
      <p class="story">ঘড়ি চলবে, প্রশ্ন আসবে একটার পর একটা। <strong>মুখে, জোরে জোরে</strong> উত্তর দাও, তারপর মিলিয়ে নিজেকে নম্বর দাও। মেলানোর সময় ঘড়ি থেমে থাকে।</p>
      ${cur ? `<section class="card mk-cur"><p><b>মাঝপথে একটা mock আছে:</b> ${esc(roleT(cur.role))}, ${bn(cur.i)} / ${bn(cur.keys.length)}টা প্রশ্ন শেষ, ${clock(cur.left)} বাকি।</p><div class="cta"><button class="btn pri" id="go-on">চালিয়ে যাও</button><button class="btn quiet" id="drop">বাদ দাও</button></div></section>` : ''}
      <form class="card">${seg('role', Object.entries(ROLES).map(([k, r]) => [k, `${r.ic} ${r.t}`]))}${seg('lv', Object.entries(LEVELS).map(([k, l]) => [k, l.t]))}${seg('min', ['30', '45', '60'].map((m) => [m, bn(m) + ' মিনিট']))}
        <button class="btn pri mk-go">${cur ? 'নতুন করে শুরু করো' : 'শুরু করো'}</button></form>
      ${old.length ? `<h2>আগের mock গুলো</h2><ul class="mk-old">${old.map((m) => `<li><a href="#/mock/${m.at}"><b class="mk-pct ${tone(pct(m.q))}">${bn(pct(m.q))}%</b><span>${esc(roleT(m.role))}, ${LEVELS[m.lv]?.t || ''}</span><small>${bn(m.min)} মিনিট, ${date(m.at)}</small></a></li>`).join('')}</ul>` : ''}</div>`;
    if (cur) { $('#go-on').onclick = () => run(cur); $('#drop').onclick = () => { store.del('mock'); setup(); }; }
    main.querySelector('form').onsubmit = async (e) => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target)); store.set('mock-pick', f);
      if (!await load(Object.keys(ROLES[f.role].books))) return;
      run({ role: f.role, lv: +f.lv, min: +f.min, left: f.min * 60, i: 0, t: 0, open: false, res: [], keys: draw(f.role, f.lv, +f.min).map((q) => q.key) });
    };
  }
  const tone = (p) => p >= 75 ? 'hi' : p >= 50 ? 'mid' : 'lo';

  let fresh = null; // সদ্য শেষ হওয়া mock: ব্রাউজারের জায়গা শেষ থাকলেও ফলটা যেন দেখা যায়
  async function run(M) {
    const all = await load(M.keys.map(bookOf)); if (!all) return;
    if (M.keys.some((k) => !all.has(k))) { store.del('mock'); Extras.toast('প্রশ্নগুলো বদলে গেছে, নতুন করে শুরু করো'); return setup(); }
    const save = () => store.set('mock', M); let last = 0, timer = 0, saved = 0;
    const tick = () => { // ঘড়ি মাপি আসল সময় দিয়ে, তাই ট্যাব পেছনে থাকলেও ভুল হয় না
      const now = Date.now(), d = (now - last) / 1000; last = now; const was = M.left; M.left = Math.max(0, M.left - d); M.t += d;
      if (was > 0 && !M.left) { Extras.toast('⏰ সময় শেষ! এই উত্তরটা শেষ করো।'); Extras.Snd.chime(); }
      face(); if (now - saved > 4000) { saved = now; save(); }
    };
    const face = () => { const c = $('.mk-clock'); if (!c) return; c.textContent = clock(Math.ceil(M.left)); c.classList.toggle('low', M.left < 300); $('.mk-line i').style.width = `${(100 * M.left) / (M.min * 60)}%`; const q = $('.mk-t'); if (q) q.textContent = clock(M.t); };
    const pause = () => { clearInterval(timer); timer = 0; }, start = () => { pause(); last = Date.now(); timer = setInterval(tick, 500); };
    const quit = () => { if (timer) tick(); pause(); if (M.i < M.keys.length && !M.over) save(); };
    addEventListener('pagehide', quit); cleanup = () => { quit(); removeEventListener('pagehide', quit); };

    const finish = () => {
      pause(); M.over = true; store.del('mock');
      if (!M.res.length) return setup();
      fresh = { at: Date.now(), role: M.role, lv: M.lv, min: M.min, n: M.keys.length, q: M.res };
      store.set('mocks', [fresh, ...list('mocks')].slice(0, 20)); Extras.XP.add(10); location.hash = '#/mock/' + fresh.at;
    };
    const show = () => {
      if (M.i >= M.keys.length || (!M.left && !M.open)) return finish();
      const x = all.get(M.keys[M.i]);
      main.innerHTML = `<div class="quiz qdrill mk-run"><div class="mk-bar"><span class="mk-clock" role="timer" aria-label="বাকি সময়"></span><span class="mk-line"><i></i></span><span class="mk-n">${bn(M.i + 1)} / ${bn(M.keys.length)}</span><button class="btn quiet" id="end">শেষ করো</button></div>
        <section class="card"><span class="crumb">${crumb(x)}</span><p class="q">${md(x.q)}</p>
        <p class="mk-hint"></p><div class="qb" hidden></div><div class="opts"></div></section></div>`;
      const ask = () => {
        $('.mk-hint').innerHTML = `জোরে জোরে উত্তর দাও। এই প্রশ্নে <b class="mk-t"></b>, মোটামুটি ${bn(MIN[x.lv])} মিনিট লাগার কথা।`;
        $('.mk-run .opts').innerHTML = '<button class="btn pri" id="rev">বলা শেষ, উত্তর মেলাই</button>';
        $('#rev').onclick = () => { tick(); pause(); M.open = true; save(); open(); }; start(); face();
      };
      const open = () => {
        face(); $('.mk-hint').innerHTML = `⏸ ঘড়ি থেমে আছে। তুমি বলেছ <b>${clock(M.t)}</b> মিনিট ধরে। এবার মিলিয়ে দেখো।`;
        $('.mk-run .qb').innerHTML = QA.body(x); $('.mk-run .qb').hidden = false;
        $('.mk-run .opts').innerHTML = '<button class="btn" data-s="2">✓ ভালো পেরেছি</button><button class="btn" data-s="1">½ অর্ধেক পেরেছি</button><button class="btn" data-s="0">✗ পারিনি</button><button class="btn quiet" data-note>📝 নোট</button>';
        main.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => {
          const s = +b.dataset.s; M.res.push({ k: x.key, c: `${bookOf(x.key)}/${x.ch.id}`, s, t: Math.round(M.t) }); QA.grade(x.key, s === 2 ? 'k' : 'r'); if (s === 2) Extras.XP.add(2);
          M.i++; M.t = 0; M.open = false; save(); show(); window.scrollTo(0, 0);
        });
        noteBtn(x);
      };
      const end = $('#end'); let sure = 0; // ভুলে চাপ লাগলে যেন পুরো mock না যায়
      end.onclick = () => { if (sure) return finish(); sure = setTimeout(() => { sure = 0; end.textContent = 'শেষ করো'; }, 3000); end.textContent = 'সত্যি শেষ? আবার চাপো'; };
      M.open ? open() : ask();
    };
    save(); show();
  }

  /* ফলের পাতা: #/mock/<কখন শেষ হয়েছে> */
  async function result(m) {
    document.title = 'Mock এর ফল | দেখে শেখা';
    const olds = list('mocks'), recent = olds.length ? olds.slice(0, 10) : [m], all = await load([...recent, m].flatMap((x) => x.q.map((q) => bookOf(q.k)))); if (!all) return;
    const p = pct(m.q), prev = olds.find((x) => x.at < m.at && x.role === m.role), diff = prev ? p - pct(prev.q) : 0, left = m.n - m.q.length;
    const chs = {}; for (const q of recent.flatMap((x) => x.q)) (chs[q.c] ??= []).push(q);
    const weak = Object.entries(chs).map(([c, qs]) => { const [b, id] = c.split('/'), ch = QA.books[b]?.chapters.find((x) => x.id === id); return { c, b, ch, n: qs.length, p: pct(qs) }; }).filter((x) => x.ch && x.p < 75).sort((a, b) => a.p - b.p || b.n - a.n).slice(0, 6);
    main.innerHTML = `<div class="page mk"><p class="crumb"><a href="#/mock">Mock interview</a> / ${date(m.at)}</p>
      <section class="card mk-top"><b class="mk-big ${tone(p)}">${bn(p)}%</b><div><h1>${p >= 75 ? 'দারুণ! তুমি প্রায় তৈরি।' : p >= 50 ? 'ভালো পথে আছো।' : 'শুরুটা হলো, এটাই আসল।'}</h1>
        <p>${esc(roleT(m.role))}, ${LEVELS[m.lv]?.t || ''}, ${bn(m.min)} মিনিট। ${bn(m.q.length)}টা প্রশ্নের উত্তর দিয়েছ${left > 0 ? `, ${bn(left)}টায় সময় কুলায়নি` : ''}।${prev ? ` ${diff > 0 ? `আগের বারের চেয়ে <b>${bn(diff)}% বেশি</b> 🎉` : diff < 0 ? `আগের বারের চেয়ে ${bn(-diff)}% কম, প্রশ্নও কিন্তু আলাদা ছিল` : 'আগের বারও ঠিক এতই ছিল'}।` : ''}</p></div></section>
      ${weak.length ? `<h2>দুর্বল অধ্যায়</h2><p class="mk-sub">${recent.length > 1 ? `শেষ ${bn(recent.length)}টা mock মিলিয়ে` : 'এই mock থেকে'}। উপরেরটা দিয়ে শুরু করো।</p><ul class="mk-weak">${weak.map((w) => `<li><a href="#/${w.c}"><span>${w.ch.ic || ''} ${esc(w.ch.t)}<small>${esc(libOf(w.b).name)}, ${bn(w.n)}টা প্রশ্নে</small></span><span class="bar"><i class="${tone(w.p)}" style="width:${Math.max(w.p, 3)}%"></i></span><b>${bn(w.p)}%</b></a></li>`).join('')}</ul>` : '<p class="mk-sub">কোনো অধ্যায়ে দুর্বলতা চোখে পড়ছে না। এবার লেভেল বা সময় বাড়িয়ে দেখো।</p>'}
      <h2>প্রশ্নগুলো</h2><p class="mk-sub">যেগুলো পুরো পারোনি, সেগুলো পরের দিন থেকে <a href="#/review">আজকের ঝালাই</a> তে আসে।</p>
      <ul class="mk-qs">${m.q.map((r) => { const x = all.get(r.k); return x ? `<li><a href="${href(x)}"><b class="${['lo', 'mid', 'hi'][r.s]}" title="${['পারিনি', 'অর্ধেক', 'পেরেছি'][r.s]}">${['✗', '½', '✓'][r.s]}</b><span>${md(x.q)}</span><small class="${r.t > MIN[x.lv] * 60 * 1.3 ? 'over' : ''}">${clock(r.t)} / ${bn(MIN[x.lv])}:০০</small></a></li>` : ''; }).join('')}</ul>
      <div class="cta rv-cta"><a class="btn pri" href="#/mock">আরেকটা mock</a><a class="btn" href="#/">হোম</a></div></div>`;
  }
  const mock = (at) => { const m = at && [...list('mocks'), fresh].find((x) => x?.at === +at); return m ? result(m) : setup(); };

  /* ---------- হোমের তিনটা কার্ড ---------- */
  function homeCards() {
    const n = QA.due().length, nx = nextDays()[0], cur = store.get('mock', null), last = list('mocks')[0], bk = Backup.status();
    const card = (to, ic, h, p, small, go) => `<a class="subj" href="#/${to}"><span class="ic">${ic}</span><h3>${h}</h3><p>${p}</p><small>${small}</small><span class="go">${go}</span></a>`;
    return `<section class="blk" id="today"><h2>আজ কী করবে?</h2><p class="sub">নতুন কিছু শেখার আগে পুরনোটা একবার ঝালিয়ে নাও। দশ মিনিটই যথেষ্ট।</p><div class="subjects">
      ${card('review', '🔁', n ? `আজ ${bn(n)}টা প্রশ্ন ঝালাই করো` : 'আজকের ঝালাই', 'যে প্রশ্ন পারোনি, সেটা ১, ৩, ৭ আর ২১ দিন পর ফিরে আসে, ভুলে যাওয়ার ঠিক আগে আগে।', n ? 'মনে থাকলে পরেরবার আরও দেরিতে আসবে' : nx ? `আজ কিছু নেই, পরেরটা ${inDays(nx[0])}` : '“আবার দেখবো” চাপলে কাল থেকে এখানে আসবে', n ? 'শুরু করো' : 'কী আসছে দেখো')}
      ${card('mock', '🎤', 'Mock interview', '৩০, ৪৫ বা ৬০ মিনিট, ঘড়ি ধরে। কয়েকটা বই মিলিয়ে প্রশ্ন, শেষে তোমার দুর্বল অধ্যায়ের তালিকা।', cur ? `মাঝপথে একটা আছে, ${clock(cur.left)} বাকি` : last ? `শেষবার ${bn(pct(last.q))}%, ${date(last.at)}` : 'এখনো একটাও দাওনি', cur ? 'চালিয়ে যাও' : 'শুরু করো')}
      ${card('backup', '💾', 'ব্যাকআপ', 'নোট, দাগ, স্ট্রিক, পয়েন্ট, সব একটা ফাইলে। অন্য ফোন বা ল্যাপটপেও নিয়ে যেতে পারবে।', bk, 'ফাইলে রাখো বা ফেরত আনো')}</div></section>`;
  }

  return { pages: { review, mock, backup: () => Backup.page() }, homeCards };
})();
