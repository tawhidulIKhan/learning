/* qa.js — প্রশ্ন-উত্তরের বই: বইয়ের হোম, অধ্যায়ের পাতা, ঝটপট অনুশীলন (drill).
   কনটেন্ট ফাইলে লেখার নিয়ম:
     QA.book('iq-fe', { h1, p, hint, how: [[শিরোনাম, লেখা]…], chapters: [{ id, t, ic, intro }…] });
     QA.add('iq-fe', 'js', [{ q, eg, a, lv, ex, code, lang, pts, follow, link, flow }…]);
   অধ্যায়ে brief: { say, time, must: […], bonus: […], judge: […] } দিলে উপরে প্রজেক্টের brief দেখায়, must এ দাগ দেওয়া যায়।
   q = প্রশ্ন, a = উত্তর (string বা অনুচ্ছেদের তালিকা; '- ' দিয়ে শুরু হলে বুলেট),
   eg = রোজকার জীবনের ছোট একটা তুলনা (উত্তরের আগে আসে), ex = লেখা উদাহরণের অনুচ্ছেদ (কথোপকথন, নমুনা উত্তর),
   lv = 1 Junior / 2 Mid / 3 Senior, code = কোড, pts = মনে রাখার পয়েন্ট, follow = পরের সম্ভাব্য প্রশ্ন,
   link = অ্যানিমেশন টপিকের id, flow = 'Client > CDN > API > Cache | DB' (| মানে পাশাপাশি)। */
const QA = {
  books: {}, tok: 0, LV: { 1: 'Junior', 2: 'Mid', 3: 'Senior' },
  has: (id) => libOf(id)?.kind === 'qa',
  book(id, meta) { this.books[id] = { ...libOf(id), ...meta, chapters: meta.chapters.map((c) => ({ ...c, qs: [] })) }; },
  add(id, ch, list) {
    const c = this.books[id].chapters.find((x) => x.id === ch);
    for (const q of list) c.qs.push({ ...q, lv: q.lv || 1, key: id + ':' + this.hash(q.q), ch: c });
  },
  hash(s) { let h = 7; for (const k of s) h = (h * 31 + k.charCodeAt(0)) >>> 0; return h.toString(36); },
  all(id) { return this.books[id].chapters.flatMap((c) => c.qs); },
  /* অবস্থা: k = জানি, r = আবার দেখবো */
  st() { return this._st ??= store.get('qa', {}); },
  /* অধ্যায়ের বোতাম: একই বোতাম আবার চাপলে দাগ উঠে যায় */
  mark(key, v) {
    const s = this.st(); if (s[key] !== v) return this.grade(key, v);
    delete s[key]; if (v === 'r') { delete this.srs()[key]; store.set('srs', this._srs); } store.set('qa', s);
  },

  /* 🔁 ঝালাই: না পারা প্রশ্ন ১, ৩, ৭ আর ২১ দিন পর ফিরে আসে, চারবারই পারলে তালিকা থেকে বাদ।
     srs = { প্রশ্নের key: { s: কততম ধাপ, d: কোন দিন আসবে } }, দিন গোনা হয় নিজের এলাকার তারিখে। */
  GAP: [1, 3, 7, 21],
  day(t = new Date()) { return Math.floor((t.getTime() - t.getTimezoneOffset() * 60000) / 86400000); },
  srs() { return this._srs ??= store.get('srs', {}); },
  plan(key) { return this.srs()[key] || (this.st()[key] === 'r' ? { s: 0, d: this.day() } : null); }, // আগে থেকে 'আবার দেখবো' থাকলে আজই
  /* উত্তর দিলে কত দিন পর আবার আসবে; 0 মানে আর আসবে না */
  gapAfter(key, v) { return v === 'r' ? this.GAP[0] : this.GAP[(this.plan(key)?.s ?? 9) + 1] || 0; },
  grade(key, v) {
    const s = this.st(), r = this.srs(), p = this.plan(key), gap = this.gapAfter(key, v);
    if (v === 'r') r[key] = { s: 0, d: this.day() + gap };
    else if (p && p.d <= this.day()) { if (gap) r[key] = { s: p.s + 1, d: this.day() + gap }; else delete r[key]; } // সময়ের আগে পারলে তারিখ বদলায় না
    s[key] = v; store.set('qa', s); store.set('srs', r);
  },
  forget(keys) { if (!keys.length) return; const s = this.st(), r = this.srs(); for (const k of keys) { delete s[k]; delete r[k]; } store.set('qa', s); store.set('srs', r); },
  due() { const s = this.st(), t = this.day(); return [...new Set([...Object.keys(this.srs()), ...Object.keys(s).filter((k) => s[k] === 'r')])].filter((k) => this.plan(k).d <= t); },
  count(list) { const s = this.st(); return { k: list.filter((q) => s[q.key] === 'k').length, r: list.filter((q) => s[q.key] === 'r').length }; },
  known(id) { const s = this.st(); return Object.keys(s).filter((k) => k.startsWith(id + ':') && s[k] === 'k').length; },

  async open(id, sub, sub2) {
    const t = this.tok, meta = libOf(id);
    $('#q').placeholder = 'খোঁজো: প্রশ্নের যেকোনো শব্দ…';
    if (!this.books[id]) main.innerHTML = `<div class="page"><p class="qload">${meta.icon} ${esc(meta.name)} খোলা হচ্ছে…</p></div>`;
    try { await Loader.load(id); } catch (src) { if (t === this.tok) main.innerHTML = `<div class="page"><p class="err">${esc(src)} ফাইলটা লোড হলো না। ফাইলটা আছে কিনা দেখো, তারপর পাতাটা আবার খোলো।</p></div>`; return; }
    if (t !== this.tok) return; // এর মধ্যে অন্য পাতায় চলে গেছে
    const b = this.books[id]; store.set('qa-count-' + id, this.all(id).length); $('#q').placeholder = b.hint || $('#q').placeholder;
    const c = b.chapters.find((x) => x.id === sub);
    if (sub === 'drill') this.drill(b); else if (c) this.chapter(b, c, sub2); else this.home(b);
    this.toc(id, sub);
  },

  toc(id, cur) {
    const b = this.books[id]; if (!b) return;
    const q = $('#q').value.trim().toLowerCase(), hit = (x) => (x.q + ' ' + [].concat(x.a).join(' ')).toLowerCase().includes(q);
    let h = `<a class="home-l" href="#/">🏠 হোম: সব বিষয়</a><a class="home-l" href="#/${id}">${b.icon} ${esc(b.name)}</a><a class="home-l${cur === 'drill' ? ' cur' : ''}" href="#/${id}/drill">🎴 ঝটপট অনুশীলন</a>${this.due().length ? `<a class="home-l" href="#/review">🔁 আজকের ঝালাই (${bn(this.due().length)})</a>` : ''}<h4>অধ্যায়</h4>`;
    b.chapters.forEach((c, n) => {
      const qs = q ? c.qs.filter(hit) : [], { k } = this.count(c.qs);
      if (q && !qs.length && !c.t.toLowerCase().includes(q)) return;
      h += `<a href="#/${id}/${c.id}" class="qtoc${c.id === cur ? ' cur' : ''}"><b>${bn(n + 1)}</b>${c.ic || ''} ${esc(c.t)}<small>${bn(k)}/${bn(c.qs.length)}</small></a>`;
      h += qs.slice(0, 8).map((x) => `<a class="qhit" href="#/${id}/${c.id}/${x.key.split(':')[1]}">${esc(x.q)}</a>`).join('');
    });
    $('#toc').innerHTML = h;
    const all = this.all(id); $('#prog').textContent = `জানি ${bn(this.count(all).k)} / ${bn(all.length)}`;
  },

  home(b) {
    document.title = b.name + ' | দেখে শেখা';
    const all = this.all(b.id), { k, r } = this.count(all), first = b.chapters[0];
    main.innerHTML = `<div class="page land qhome"><section class="qhero"><p class="crumb"><a href="#/">হোম</a> / ইন্টারভিউ প্রস্তুতি</p><h1>${b.icon} ${esc(b.h1 || b.name)}</h1><p class="lead">${G(md(b.p || b.desc))}</p>
      <div class="cta"><a class="btn pri" href="#/${b.id}/${first.id}">প্রথম অধ্যায় থেকে শুরু</a><a class="btn" href="#/${b.id}/drill">🎴 ঝটপট অনুশীলন</a><a class="btn" href="#/mock">🎤 Mock interview</a></div>
      <p class="stats"><span><b>${bn(all.length)}</b>টা প্রশ্ন</span><span><b>${bn(b.chapters.length)}</b>টা অধ্যায়</span><span><b>${bn(k)}</b>টা জানি ✓</span><span><b>${bn(r)}</b>টা আবার দেখবো ↻</span></p></section>
      ${b.how ? `<section class="blk"><h2>কীভাবে পড়বে</h2><ol class="steps">${b.how.map(([h, p]) => `<li><h3>${h}</h3><p>${G(md(p))}</p></li>`).join('')}</ol></section>` : ''}
      <section class="blk"><h2>অধ্যায়গুলো</h2><p class="sub">সবুজ বৃত্ত মানে কতগুলো প্রশ্নে “জানি” দিয়েছ।</p><div class="chs">${b.chapters.map((c, n) => { const m = this.count(c.qs), lv = [1, 2, 3].map((v) => c.qs.filter((x) => x.lv === v).length);
        return `<a class="chc qch" href="#/${b.id}/${c.id}"><div class="chh">${ring(m.k / Math.max(1, c.qs.length), bn(n + 1))}<h3>${c.ic || ''} ${esc(c.t)}<small>${bn(c.qs.length)}টা প্রশ্ন${m.k ? `, ${bn(m.k)}টা জানি` : ''}</small></h3></div><p>${G(md(c.intro || ''))}</p><span class="lvmix">${lv.map((x, v) => x ? `<i class="lv lv${v + 1}">${this.LV[v + 1]} ${bn(x)}</i>` : '').join('')}</span></a>`; }).join('')}</div></section></div>`;
  },

  rich(a) {
    const out = []; let ul = [];
    const flush = () => { if (ul.length) out.push(`<ul>${ul.map((x) => `<li>${G(md(x))}</li>`).join('')}</ul>`); ul = []; };
    for (const p of [].concat(a)) { if (p.startsWith('- ')) ul.push(p.slice(2)); else { flush(); out.push(`<p>${G(md(p))}</p>`); } }
    flush(); return out.join('');
  },
  flow: (f) => `<div class="flow" role="img" aria-label="${esc(f)}">${f.split(' > ').map((s) => `<div class="fst">${s.split(' | ').map((x) => `<span>${esc(x)}</span>`).join('')}</div>`).join('<i aria-hidden="true">→</i>')}</div>`,
  body(x) {
    const ln = x.link && typeof byId !== 'undefined' && byId[x.link];
    return `${x.eg ? `<div class="qeg"><h4>🧠 সহজ করে ভাবো</h4><p>${G(md(x.eg))}</p></div>` : ''}${this.rich(x.a)}${x.flow ? this.flow(x.flow) : ''}${x.ex || x.code ? '<h4 class="qexh">🧪 উদাহরণ</h4>' : ''}${x.ex ? `<div class="qex">${this.rich(x.ex)}</div>` : ''}${x.code ? `<div class="codebox qc"><pre tabindex="0"><div>${parseCode(x.code.trim(), x.lang).html}</div></pre></div>` : ''}${x.pts ? `<div class="qpts"><h4>💡 মনে রাখো</h4><ul>${x.pts.map((p) => `<li>${G(md(p))}</li>`).join('')}</ul></div>` : ''}${x.follow ? `<p class="qfol"><b>পরের প্রশ্ন হতে পারে:</b> ${[].concat(x.follow).map((f) => md(f)).join(' · ')}</p>` : ''}${ln ? `<p class="qlink"><a href="#/${x.link}">▶ অ্যানিমেশনে দেখো: ${esc(ln.t)}</a></p>` : ''}`;
  },

  /* প্রজেক্টের brief: কী বানাতে বলবে, কী কী থাকতেই হবে (দাগ দেওয়া যায়), আর কী দেখে নম্বর দেয় */
  brief(b, c) {
    const x = c.brief, s = store.get('brief', {}), li = (a) => `<ul>${a.map((t) => `<li>${G(md(t))}</li>`).join('')}</ul>`;
    return `<section class="brief"><h2>📋 প্রজেক্টের brief</h2><blockquote>${G(md(x.say))}</blockquote><p class="btime">⏱ ${esc(x.time)}</p>
      <div class="bcols"><div class="bmust"><h3>থাকতেই হবে <small></small></h3>${x.must.map((t) => { const k = `${b.id}/${c.id}:${this.hash(t)}`; return `<label><input type="checkbox" data-k="${k}" ${s[k] ? 'checked' : ''}><span>${md(t)}</span></label>`; }).join('')}</div>
      <div><h3>সময় থাকলে</h3>${li(x.bonus)}</div><div><h3>ওরা যা দেখবে</h3>${li(x.judge)}</div></div></section>`;
  },

  chapter(b, c, open) {
    document.title = c.t + ' | ' + b.name; store.set('qa-last-' + b.id, c.id);
    const n = b.chapters.indexOf(c), prev = b.chapters[n - 1], next = b.chapters[n + 1], f = { lv: 0, st: '', q: '' };
    main.innerHTML = `<div class="page qpage"><header class="dh"><div><p class="crumb"><a href="#/${b.id}">${esc(b.name)}</a> / অধ্যায় ${bn(n + 1)}</p><h1>${c.ic || ''} ${esc(c.t)}</h1></div></header>
      ${c.intro ? `<p class="story">${G(md(c.intro))}</p>` : ''}${c.brief ? this.brief(b, c) : ''}
      <div class="qbar"><nav class="seg2" aria-label="লেভেল">${[[0, 'সব লেভেল'], [1, 'Junior'], [2, 'Mid'], [3, 'Senior']].map(([v, t]) => `<button data-lv="${v}" aria-selected="${!v}">${t}</button>`).join('')}</nav>
        <nav class="seg2" aria-label="অবস্থা">${[['', 'সব'], ['new', 'নতুন'], ['r', '↻ আবার দেখবো'], ['k', '✓ জানি']].map(([v, t]) => `<button data-st="${v}" aria-selected="${!v}">${t}</button>`).join('')}</nav>
        <input type="search" class="qsearch" placeholder="এই অধ্যায়ে খোঁজো…" aria-label="এই অধ্যায়ে খোঁজো"><button class="btn" id="qall">সব খোলো</button></div>
      <p class="qcount" aria-live="polite"></p>
      <div class="qlist">${c.qs.map((x, i) => `<details class="qi" id="q-${x.key.split(':')[1]}"><summary><span class="qn">${bn(i + 1)}</span><span class="qt">${md(x.q)}</span><span class="lv lv${x.lv}">${this.LV[x.lv]}</span><span class="qs" aria-hidden="true"></span></summary><div class="qb">${this.body(x)}<div class="qact"><button class="btn" data-m="k">✓ জানি</button><button class="btn" data-m="r">↻ আবার দেখবো</button><button class="btn" data-note>📝 নোট</button></div></div></details>`).join('')}</div>
      <nav class="foot" aria-label="আগে পরে">${prev ? `<a class="prev" href="#/${b.id}/${prev.id}"><small>◀ আগের অধ্যায়</small>${esc(prev.t)}</a>` : ''}<span class="sp"></span><a class="btn" href="#/${b.id}/drill">🎴 ঝটপট অনুশীলন</a>${next ? `<a class="btn pri next" href="#/${b.id}/${next.id}"><small>পরের অধ্যায় ▶</small>${esc(next.t)}</a>` : ''}</nav></div>`;
    const items = [...main.querySelectorAll('.qi')];
    const paint = () => { const s = this.st(); items.forEach((el, i) => { const v = s[c.qs[i].key] || ''; el.dataset.st = v; el.querySelectorAll('[data-m]').forEach((x) => x.classList.toggle('right', x.dataset.m === v)); }); };
    const apply = () => { let shown = 0; items.forEach((el, i) => { const x = c.qs[i], v = el.dataset.st; const ok = (!f.lv || x.lv === f.lv) && (!f.st || (f.st === 'new' ? !v : v === f.st)) && (!f.q || (x.q + ' ' + [].concat(x.a).join(' ')).toLowerCase().includes(f.q)); el.hidden = !ok; shown += ok; }); $('.qcount').textContent = `${bn(shown)} / ${bn(items.length)}টা প্রশ্ন দেখাচ্ছে`; };
    main.querySelectorAll('[data-lv]').forEach((x) => x.onclick = () => { f.lv = +x.dataset.lv; main.querySelectorAll('[data-lv]').forEach((y) => y.setAttribute('aria-selected', y === x)); apply(); });
    main.querySelectorAll('[data-st]').forEach((x) => x.onclick = () => { f.st = x.dataset.st; main.querySelectorAll('[data-st]').forEach((y) => y.setAttribute('aria-selected', y === x)); apply(); });
    $('.qsearch').oninput = (e) => { f.q = e.target.value.trim().toLowerCase(); apply(); };
    $('#qall').onclick = () => { const o = !items.every((el) => el.hidden || el.open); items.forEach((el) => { if (!el.hidden) el.open = o; }); $('#qall').textContent = o ? 'সব বন্ধ করো' : 'সব খোলো'; };
    items.forEach((el, i) => el.querySelectorAll('[data-m]').forEach((x) => x.onclick = () => { const was = this.st()[c.qs[i].key]; this.mark(c.qs[i].key, x.dataset.m); if (was !== x.dataset.m && typeof Extras !== 'undefined') { if (x.dataset.m === 'k') { Extras.XP.add(2); Extras.toast('✓ +২ ⭐'); } else Extras.toast('↻ কাল আবার জিজ্ঞেস করবো'); } paint(); apply(); this.toc(b.id, c.id); }));
    items.forEach((el, i) => { el.querySelector('[data-note]').onclick = () => Notes.openFor(`#/${b.id}/${c.id}/${c.qs[i].key.split(':')[1]}`, c.qs[i].q); });
    const ticks = [...main.querySelectorAll('.bmust input')], tick = () => { if (ticks.length) $('.bmust small').textContent = `${bn(ticks.filter((x) => x.checked).length)} / ${bn(ticks.length)}`; };
    ticks.forEach((x) => x.onchange = () => { const s = store.get('brief', {}); if (x.checked) s[x.dataset.k] = 1; else delete s[x.dataset.k]; store.set('brief', s); tick(); }); tick();
    paint(); apply();
    const t = open && $('#q-' + CSS.escape(open)); if (t) { t.open = true; requestAnimationFrame(() => t.scrollIntoView({ block: 'start' })); }
  },

  /* ঝটপট অনুশীলন: আগে “আবার দেখবো”, তারপর নতুন, শেষে জানাগুলো। */
  drill(b) {
    document.title = 'ঝটপট অনুশীলন | ' + b.name;
    let scope = '', list = [], n = 0, ok = 0;
    const sh = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const pick = () => { const s = this.st(), src = scope ? b.chapters.find((c) => c.id === scope).qs : this.all(b.id); list = [...sh(src.filter((x) => s[x.key] === 'r')), ...sh(src.filter((x) => !s[x.key])), ...sh(src.filter((x) => s[x.key] === 'k'))].slice(0, 15); n = 0; ok = 0; };
    const show = () => {
      if (n >= list.length) { main.innerHTML = `<div class="quiz"><h1>এই রাউন্ড শেষ!</h1><p class="q">${bn(list.length)}টার মধ্যে ${bn(ok)}টা পেরেছ।</p><p>যেগুলো পারোনি সেগুলো “আবার দেখবো” তালিকায় গেছে। পরের রাউন্ডে ওগুলোই আগে আসবে, আর কাল <a href="#/review">আজকের ঝালাই</a> তেও পাবে।</p><div class="cta" style="margin-top:16px"><button class="btn pri" id="re">আরেক রাউন্ড</button><a class="btn" href="#/${b.id}">অধ্যায়গুলো দেখো</a></div></div>`; $('#re').onclick = () => { pick(); show(); }; return; }
      const x = list[n];
      main.innerHTML = `<div class="quiz qdrill"><div class="hd"><span class="crumb"><a href="#/${b.id}">${esc(b.name)}</a> / ঝটপট অনুশীলন</span><h1>🎴 মুখে উত্তর দাও, তারপর মিলিয়ে নাও</h1></div>
        <label class="qscope">কোন অধ্যায়: <select id="sc"><option value="">সব অধ্যায় মিলিয়ে</option>${b.chapters.map((c) => `<option value="${c.id}" ${c.id === scope ? 'selected' : ''}>${esc(c.t)}</option>`).join('')}</select></label>
        <section class="card"><span class="crumb">${bn(n + 1)} / ${bn(list.length)}, পেরেছি ${bn(ok)} · ${esc(x.ch.t)} · <span class="lv lv${x.lv}">${this.LV[x.lv]}</span></span><p class="q">${md(x.q)}</p>
        <div class="qb" hidden>${this.body(x)}</div><div class="opts"><button class="btn pri" id="rev">উত্তর দেখাও</button></div></section></div>`;
      $('#sc').onchange = (e) => { scope = e.target.value; pick(); show(); };
      $('#rev').onclick = () => {
        $('.qdrill .qb').hidden = false;
        $('.qdrill .opts').innerHTML = '<button class="btn" data-v="k">✓ পেরেছি</button><button class="btn" data-v="r">↻ পারিনি, আবার দেখবো</button>';
        main.querySelectorAll('[data-v]').forEach((y) => y.onclick = () => { this.grade(x.key, y.dataset.v); if (y.dataset.v === 'k') { ok++; if (typeof Extras !== 'undefined') Extras.XP.add(2); } n++; show(); this.toc(b.id, 'drill'); });
        main.querySelector('[data-v]').focus({ preventScroll: true }); // উত্তরের শুরুটাই চোখের সামনে থাকুক
      };
    };
    pick(); show();
  },
};
/* অন্য ট্যাবে দাগ বদলালে এখানকার পুরনো কপি দিয়ে যেন মুছে না যায় */
addEventListener('storage', () => { QA._st = QA._srs = null; });
