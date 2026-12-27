/* extras.js — দেখার পাশাপাশি নিজে করার খেলা
 * 🔊 শব্দ · 🔥 কোন লাইন কতবার · 📈 Big-O গ্রাফ · 🏁 দৌড় · 🎮 তুমি চালাও · 🐞 বাগ খোঁজো
 * ✋ হাতে বানাও (বার, গ্রাফ, ছক) · 🗺️ যাত্রাপথ, স্ট্রিক, আজকের চ্যালেঞ্জ · 🎬 Shorts ভিডিও
 * app.js এর demo() একটা ctx দেয়, Extras.mount(ctx) সেটাতে সব জুড়ে দেয়।
 */
const Extras = (() => {
  const h = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
  const isNumArr = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => typeof x === 'number');
  const today = () => { const t = new Date(); return `${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`; };
  const plain = (s) => String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1');


  /* ---------- 📖 নতুন শব্দের সহজ মানে ---------- */
  const GL = (typeof GLOSS !== 'undefined' ? GLOSS : []).map(([re, name, txt]) => ({ re: new RegExp(`(^|[^A-Za-z0-9_ঀ-৿])(${re})(?![A-Za-z0-9_])`), name, txt }));
  function gloss(html) {
    if (!GL.length || !html) return html;
    const used = new Set();
    for (let g = 0; g < GL.length; g++) {
      const parts = html.split(/(<[^>]+>)/); let depth = 0, hit = false;
      for (let j = 0; j < parts.length && !hit; j++) {
        const t = parts[j];
        if (t.startsWith('<')) { if (/^<(code|span class="gl")/.test(t)) depth++; else if (/^<\/(code|span)>/.test(t) && depth) depth--; continue; }
        if (depth) continue;
        const m = t.match(GL[g].re); if (!m) continue;
        const at = m.index + m[1].length;
        parts[j] = t.slice(0, at) + `<span class="gl" tabindex="0" role="button" data-g="${g}">${m[2]}</span>` + t.slice(at + m[2].length); hit = true; used.add(g);
      }
      if (hit) html = parts.join('');
    }
    return html;
  }
  const pop = () => document.querySelector('.glpop') || document.body.appendChild(h('<div class="glpop" role="tooltip" hidden></div>'));
  const showGl = (el) => {
    const g = GL[+el.dataset.g], p = pop(); if (!g) return;
    p.innerHTML = `<b>${esc(g.name)}</b><span>${esc(g.txt)}</span>`; p.hidden = false;
    const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 20); p.style.width = w + 'px';
    p.style.left = clamp(r.left + r.width / 2 - w / 2, 10, innerWidth - w - 10) + scrollX + 'px'; p.style.top = r.bottom + scrollY + 8 + 'px';
  };
  document.addEventListener('click', (e) => { const el = e.target.closest('.gl'); if (el) { e.stopPropagation(); showGl(el); } else if (!e.target.closest('.glpop')) pop().hidden = true; }, true);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') pop().hidden = true; if ((e.key === 'Enter' || e.key === ' ') && e.target.classList?.contains('gl')) { e.preventDefault(); showGl(e.target); } });
  addEventListener('hashchange', () => { pop().hidden = true; });

  /* ---------- 🔊 শব্দ ---------- */
  const Snd = (() => {
    let ac = null, tap = null;
    const on = () => store.get('snd', false);
    const A = () => { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); return ac; };
    const tone = (f, dur = 0.12, type = 'sine', vol = 0.1, when = 0, force) => {
      if (!on() && !force) return; const a = A(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(a.destination); if (tap) g.connect(tap); o.start(t); o.stop(t + dur + 0.03);
    };
    return {
      on, tone,
      tick: () => tone(1500, 0.03, 'square', 0.025),
      chime: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, 'triangle', 0.09, i * 0.09)),
      good: () => { tone(784, 0.1, 'triangle', 0.11); tone(1175, 0.18, 'triangle', 0.11, 0.08); },
      bad: () => tone(170, 0.22, 'sawtooth', 0.05),
      stream() { const a = A(); tap = a.createMediaStreamDestination(); return tap.stream; },
      unstream() { tap = null; },
    };
  })();
  /* ধাপ বদলালে: যেটার দিকে তাকাচ্ছি (on) তার মান অনুযায়ী সুর, শেষ ধাপে ঘণ্টা */
  function stepSound(steps, i) {
    if (!Snd.on()) return;
    if (i === steps.length - 1) return Snd.chime();
    const s = steps[i], nums = s.prims.filter((q) => q.t === 'box' && q.s !== '' && isFinite(+q.s) && !/\bptr\b/.test(q.c)).map((q) => +q.s);
    const hot = s.prims.filter((q) => q.t === 'box' && /\b(on|ok)\b/.test(q.c) && q.s !== '' && isFinite(+q.s)).map((q) => +q.s).slice(0, 2);
    if (!hot.length) return Snd.tick();
    const lo = Math.min(...nums), hi = Math.max(...nums);
    hot.forEach((v, j) => Snd.tone(220 * Math.pow(2, (2.4 * (v - lo)) / (hi - lo || 1)), 0.16, 'triangle', 0.08, j * 0.07));
  }

  /* ---------- ⭐ পয়েন্ট, স্ট্রিক ---------- */
  const XP = {
    get: () => store.get('xp', 0),
    add(n) { store.set('xp', XP.get() + n); XP.mark(); },
    mark() { const d = store.get('days', []); if (!d.includes(today())) { d.push(today()); store.set('days', d.slice(-400)); } },
    streak() {
      const s = new Set(store.get('days', [])), t = new Date(); let n = 0;
      if (!s.has(today())) t.setDate(t.getDate() - 1); // আজ এখনো কিছু না করলেও কালকেরটা গোনা হবে
      while (s.has(`${t.getFullYear()}-${t.getMonth() + 1}-${t.getDate()}`)) { n++; t.setDate(t.getDate() - 1); }
      return n;
    },
  };
  const toast = (msg) => { const t = h(`<div class="toast" role="status">${msg}</div>`); document.body.append(t); setTimeout(() => t.classList.add('out'), 1800); setTimeout(() => t.remove(), 2300); };

  /* ---------- 🔥 কোন লাইন কতবার চললো ---------- */
  function paintHeat(ctx) {
    const on = store.get('heat', false), { lines, tag, steps, i } = ctx;
    ctx.main.querySelector('.codebox').classList.toggle('heat', on);
    if (!on) { lines.forEach((l) => { l.removeAttribute('data-n'); l.style.removeProperty('--h'); }); return; }
    const cnt = {}, tot = {};
    steps.forEach((s, q) => { const L = tag[s.tag]; if (L === undefined) return; tot[L] = (tot[L] || 0) + 1; if (q <= i) cnt[L] = (cnt[L] || 0) + 1; });
    const mx = Math.max(1, ...Object.values(tot));
    lines.forEach((l, q) => { if (cnt[q]) { l.dataset.n = '×' + bn(cnt[q]); l.style.setProperty('--h', (0.15 + 0.85 * cnt[q] / mx).toFixed(2)); } else { l.removeAttribute('data-n'); l.style.removeProperty('--h'); } });
  }

  /* ---------- 📈 Big-O: সত্যিই কত ধাপ লাগে, মেপে দেখি ---------- */
  class Counter extends Tracer { constructor() { super(); this.n = 0; } show() {} ask() {} s() { if (++this.n > 40000) throw new Error('big'); } }
  const BAD_KEYS = ['tree', 'edges', 'pairs', 'words', 'board', 'ops', 'grid', 'm', 'g', 'ivs', 'intervals'];
  function sized(d, n, mode = 0) {
    const out = {}; let grew = false;
    for (const [k, v] of Object.entries(d.in)) {
      if (isNumArr(v) && !BAD_KEYS.includes(k)) {
        const sorted = v.every((x, j) => !j || v[j - 1] <= x), neg = v.some((x) => x < 0);
        let a = Array.from({ length: n }, () => ri(neg ? -n * 2 : 1, n * 3)); if (mode === 1) { const u = [...new Set(Array.from({ length: n * 3 }, (_, j) => j + 1))].sort(() => Math.random() - 0.5); a = u.slice(0, n); } if (sorted) a.sort((x, y) => x - y); out[k] = a; grew = true;
      } else if (typeof v === 'string' && v.length > 2 && !d.opts?.[k] && !d.isSql) {
        const c = [...new Set(v)]; let t = Array.from({ length: n }, () => c[ri(0, c.length - 1)]).join('');
        if (mode === 1) t = t.slice(0, n >> 1) + [...t.slice(0, n - (n >> 1))].reverse().join(''); // উল্টালেও একই (palindrome)
        if (mode === 2 && c.every((x) => '()[]{}'.includes(x))) t = '('.repeat(n >> 1) + ')'.repeat(n >> 1); // ঠিকঠাক ব্র্যাকেট
        out[k] = t; grew = true;
      } else out[k] = structuredClone(v);
    }
    return grew ? out : null;
  }
  const NO_BIGO = ['coin-change', 'knapsack', 'longest-palindrome']; // ইনপুটের সংখ্যাটা বড় না করলে এদের আসল গতি বোঝা যায় না
  const measurable = (d) => !NO_BIGO.includes(d.id) && /O\(/.test(d.big?.[0] || '') && !d.book && !d.real && !d.bug && d.big && !/প্রতি|\/|ধাপ/.test(d.big[0]) && d.big[0] !== 'O(1)' && !Object.keys(d.in).some((k) => BAD_KEYS.includes(k)) && sized(d, 5);
  const SIZES = [4, 6, 8, 12, 16, 24, 32, 48, 64];
  function measure(d) {
    const pts = [];
    for (const n of SIZES) {
      let worst = 0; // সবচেয়ে খারাপটা (worst case) রাখি, Big-O তো সেটাই বলে
      for (let r = 0; r < 5; r++) {
        const inp = sized(d, n, r % 3); if (r === 0) for (const k of ['target', 'x', 'k']) if (typeof inp[k] === 'number' && !d.opts?.[k]) inp[k] = -1; // এমন কিছু খুঁজি যা নেই, তাহলে পুরোটা দেখতে হয়
        try { if (d.fix && d.fix(structuredClone(inp))) continue; const T = new Counter(); d.go(T, structuredClone(inp)); worst = Math.max(worst, T.n); } catch { /* এই সাইজে হলো না */ }
      }
      if (worst) pts.push([n, worst]);
    }
    return pts.length >= 4 ? pts : null;
  }
  const MC = new Map(), measureC = (d) => { if (!MC.has(d.id)) MC.set(d.id, measure(d)); return MC.get(d.id); };
  const MODELS = [['O(1)', () => 1], ['O(log n)', (n) => Math.log2(n)], ['O(n)', (n) => n], ['O(n log n)', (n) => n * Math.log2(n)], ['O(n²)', (n) => n * n]];
  function fit(pts) { // y ≈ a + c·f(n), যার ভুল সবচেয়ে কম সেটাই
    let best = null;
    for (const [name, f] of MODELS) {
      const xs = pts.map(([n]) => f(n)), ys = pts.map(([, y]) => y), N = xs.length, mx = xs.reduce((a, b) => a + b) / N, my = ys.reduce((a, b) => a + b) / N;
      const sxx = xs.reduce((a, x) => a + (x - mx) ** 2, 0), c = sxx ? xs.reduce((a, x, j) => a + (x - mx) * (ys[j] - my), 0) / sxx : 0, a = my - c * mx;
      const err = ys.reduce((s, y, j) => s + (y - (a + c * xs[j])) ** 2, 0) / Math.max(1e-9, ys.reduce((s, y) => s + (y - my) ** 2, 0));
      const cand = { name, f, a, c, err: c < 0 ? 9 : err };
      if (!best || cand.err < best.err - 0.0015) best = cand;
    }
    return best;
  }
  function chart(series) {
    const W = 640, H = 300, L = 54, B = 40, R = 16, T = 14, all = series.flatMap((s) => s.pts), nx = Math.max(...all.map((p) => p[0])), ny = Math.max(...all.map((p) => p[1])) * 1.12;
    const X = (n) => L + (n / nx) * (W - L - R), Y = (y) => H - B - (Math.min(y, ny) / ny) * (H - B - T);
    let g = `<svg viewBox="0 0 ${W} ${H}" class="bigo" role="img" aria-label="ইনপুট বাড়লে ধাপ কত বাড়ে">`;
    for (let k = 0; k <= 4; k++) { const y = (ny * k) / 4; g += `<line x1="${L}" x2="${W - R}" y1="${Y(y)}" y2="${Y(y)}" class="gl2"/><text x="${L - 8}" y="${Y(y)}" class="ax" text-anchor="end" dy=".35em">${bn(Math.round(y))}</text>`; }
    SIZES.filter((n) => n <= nx).forEach((n) => { g += `<text x="${X(n)}" y="${H - B + 18}" class="ax" text-anchor="middle">${bn(n)}</text>`; });
    g += `<text x="${(W + L) / 2}" y="${H - 4}" class="ax" text-anchor="middle">ইনপুটে কয়টা জিনিস (n)</text><text x="14" y="${H / 2}" class="ax" text-anchor="middle" transform="rotate(-90 14 ${H / 2})">কত ধাপ লাগলো</text>`;
    series.forEach((s, si) => {
      const ft = s.fit, cl = si ? 'b' : 'a', curve = [];
      for (let n = 2; n <= nx; n += 1) curve.push(`${X(n)},${Y(ft.a + ft.c * ft.f(n))}`);
      g += `<polyline points="${curve.join(' ')}" class="fit ${cl}"/>`;
      g += `<polyline points="${s.pts.map(([n, y]) => `${X(n)},${Y(y)}`).join(' ')}" class="ms ${cl}"/>`;
      s.pts.forEach(([n, y]) => { g += `<circle cx="${X(n)}" cy="${Y(y)}" r="5" class="dot ${cl}"><title>n=${n}: ${Math.round(y)} ধাপ</title></circle>`; });
      const [ln, ly] = s.pts.at(-1); g += `<text x="${X(ln) - 6}" y="${Y(ly) - 12}" class="lab ${cl}" text-anchor="end">${esc(s.name)}</text>`;
    });
    return g + '</svg>';
  }
  function bigoPanel(ctx, box) {
    const d = ctx.base, pts = measureC(d);
    if (!pts) { box.innerHTML = '<p>এই টপিকের ইনপুট বড় করে মাপা যায় না, তাই গ্রাফ দেখানো গেলো না।</p>'; return; }
    const same = (o) => o !== d && !o.bug && measurable(o) && JSON.stringify(Object.keys(o.in).sort()) === JSON.stringify(Object.keys(d.in).sort());
    const others = DS.demos.filter(same);
    const s0 = { name: d.fn || d.t, pts, fit: fit(pts) };
    const render = (other) => {
      const ser = [s0]; if (other) { const p = measureC(other); if (p) ser.push({ name: other.fn || other.t, pts: p, fit: fit(p) }); }
      const guess = s0.fit.name, said = d.big[0], norm = (x) => x.replace(/log k/g, '').replace(/\s+/g, '').replace(/·|\*/g, '').replace(/amountcoins|mn|nW|nm/g, 'n²').replace(/n\+m|m\+n/g, 'n').replace(/O\(m\)/, 'O(n)').replace(/গড়ে/, ''), match = norm(said).includes(norm(guess));
      box.innerHTML = `<p class="note">🧪 ইনপুট ছোট থেকে বড় করে (৪ থেকে ৬৪টা জিনিস) ফাংশনটা সত্যি সত্যি চালালাম আর গুনলাম কতগুলো ধাপ লাগলো। <b>গোল ফোঁটা</b> = মাপা ধাপ, <b>হালকা রেখা</b> = যে বক্ররেখার সাথে সবচেয়ে বেশি মেলে।</p>
        ${chart(ser)}
        <p class="verdict">মাপ দেখে মনে হচ্ছে <b>${guess}</b>${match ? ' — বইয়ে যা লেখা, ঠিক তাই! ✅' : `, বইয়ে লেখা <b>${esc(said)}</b>। ছোট আর এলোমেলো ইনপুটে মাঝে মাঝে এমন একটু আলাদা দেখায়, কারণ অনেক সময় আগেভাগেই উত্তর পেয়ে লুপ থেমে যায়।`}</p>
        ${ser[1] ? `<p class="verdict">৬৪টা জিনিসে <b>${esc(ser[0].name)}</b> নিলো ${bn(Math.round(ser[0].pts.at(-1)[1]))} ধাপ, আর <b>${esc(ser[1].name)}</b> নিলো ${bn(Math.round(ser[1].pts.at(-1)[1]))} ধাপ। n যত বাড়ে, ফারাক তত বড় হয়। 🚀</p>` : ''}
        ${others.length ? `<label class="cmp">পাশাপাশি তুলনা করো: <select><option value="">কারো সাথে না</option>${others.map((o) => `<option value="${o.id}" ${other === o ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label>` : ''}`;
      const sel = box.querySelector('select'); if (sel) sel.onchange = () => render(byId[sel.value]);
    };
    render(null);
  }

  /* ---------- 🏁 দৌড়: একই ইনপুটে দুই ফাংশন ---------- */
  function racePanel(ctx, box) {
    const d = ctx.base, inp = ctx.input, keyOf = (o) => JSON.stringify(Object.keys(o.in).sort());
    const rivals = DS.demos.filter((o) => o !== d && !o.bug && !o.real && (o.book || 'dsa') === (d.book || 'dsa') && keyOf(o) === keyOf(d) && !o.opts && !o.isSql).filter((o) => { try { return build(o, inp).length > 1; } catch { return false; } });
    if (d.real || d.isSql || !rivals.length) { box.innerHTML = '<p>এই টপিকের সাথে একই ইনপুটে দৌড়াতে পারে এমন আর কোনো ফাংশন নেই। 😅 Sorting, Two Sum বা Binary Search এর টপিকে গিয়ে চেষ্টা করো।</p>'; return; }
    box.innerHTML = `<p class="note">একই ইনপুট, দুইটা ফাংশন। প্রতি টিকে দুজনেই এক ধাপ করে এগোবে। যে কম ধাপে শেষ করবে, সে জিতবে! 🏆</p>
      <div class="rbar"><label>প্রতিপক্ষ <select>${rivals.map((o) => `<option value="${o.id}">${esc(o.t)}</option>`).join('')}</select></label><button class="btn pri" id="rgo">🏁 দৌড় শুরু</button></div>
      <div class="lanes"></div>`;
    let timer = 0;
    const lane = (o) => { const el = h(`<section class="lane"><h3>${esc(o.t)}</h3><div class="stage"><svg></svg></div><div class="rp"><i></i></div><p class="rs"></p></section>`); const st = new Stage(el.querySelector('svg')), steps = build(o, inp); st.size(steps); st.go(steps[0].prims, 0); return { o, el, st, steps, i: 0 }; };
    const setup = () => { clearInterval(timer); const L = box.querySelector('.lanes'); L.innerHTML = ''; const ls = [lane(d), lane(byId[box.querySelector('select').value])]; ls.forEach((l) => { L.append(l.el); paint(l); }); return ls; };
    const paint = (l) => { l.el.querySelector('.rp i').style.width = (100 * l.i / (l.steps.length - 1)) + '%'; l.el.querySelector('.rs').textContent = `ধাপ ${bn(l.i + 1)} / ${bn(l.steps.length)}`; };
    let ls = setup();
    box.querySelector('select').onchange = () => { ls = setup(); };
    box.querySelector('#rgo').onclick = () => {
      ls = setup(); let t = 0;
      timer = setInterval(() => {
        t++; let moving = false;
        ls.forEach((l) => { if (l.i < l.steps.length - 1) { l.i++; l.st.go(l.steps[l.i].prims, 260); paint(l); moving = true; if (l.i === l.steps.length - 1) { l.done = t; } } });
        Snd.tick();
        if (!moving) {
          clearInterval(timer); const [a, b] = ls, w = a.steps.length === b.steps.length ? null : a.steps.length < b.steps.length ? a : b;
          ls.forEach((l) => l.el.classList.toggle('won', l === w));
          if (w) { Snd.chime(); w.el.querySelector('.rs').textContent += ` 🏆 জিতেছে! ${bn(Math.abs(a.steps.length - b.steps.length))} ধাপ কম লেগেছে।`; XP.add(3); } else ls.forEach((l) => l.el.querySelector('.rs').textContent += ' 🤝 সমান সমান!');
        }
      }, calm ? 120 : 340);
    };
    return () => clearInterval(timer);
  }

  /* ---------- 🎮 তুমি চালাও: পরের ধাপে কী বদলাবে, তুমি ট্যাপ করো ---------- */
  const SKIP = /\b(ghost|win|water|hdr|frame|poster)\b/;
  function targets(a, b) {
    const A = new Map(a.prims.filter((q) => q.t === 'box').map((q) => [q.k, q])), T = new Set();
    for (const q of b.prims) {
      if (q.t !== 'box') continue; const p = A.get(q.k);
      if (/\bptr\b/.test(q.c)) { // পয়েন্টার সরলে: তার মাথার উপরের ঘরটাই উত্তর
        if (!p || Math.abs(p.x - q.x) + Math.abs(p.y - q.y) < 3) continue;
        const pre = q.k.slice(0, q.k.lastIndexOf('/') + 1); let best = null;
        for (const c of A.values()) if (!SKIP.test(c.c) && !/\bptr\b/.test(c.c) && c.k.startsWith(pre) && Math.abs(c.x - q.x) < c.w / 2 + 2 && c.y < q.y && (!best || c.y > best.y)) best = c;
        if (best) T.add(best.k); continue;
      }
      if (!p || SKIP.test(q.c) || q.k.endsWith('/empty')) continue;
      const moved = Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > 3, lit = /\b(on|ok|no)\b/.test(q.c) && q.c !== p.c;
      if (q.s !== p.s || moved || lit) T.add(q.k);
    }
    return T;
  }
  function drive(ctx) {
    const left = ctx.main.querySelector('.left'), bar = h(`<div class="drive"><span class="dq">👆 এই লাইনটা চললে ছবির <b>কোন ঘরটা</b> বদলাবে বা জ্বলবে? ছবিতে ট্যাপ করো।</span><span class="ds"></span><button class="btn" id="dskip">দেখিয়ে দাও</button><button class="btn" id="dexit">✕ বন্ধ</button></div>`);
    let ok = 0, tried = 0, miss = 0, T = new Set(), busy = false, over = false;
    left.classList.add('driving'); left.querySelector('.msg').after(bar); ctx.stop(); ctx.go(0, 0);
    const score = () => { bar.querySelector('.ds').textContent = `ঠিক ${bn(ok)} / ${bn(tried)}`; };
    const nxt = () => { ctx.lines.forEach((l) => l.classList.remove('nxt')); const s = ctx.steps[ctx.i + 1]; if (s) { const L = ctx.lines[ctx.tag[s.tag]]; if (L) L.classList.add('nxt'); } };
    const gOf = (k) => { for (const [key, e] of ctx.st.m) if (key === 'box' + k) return e.g; return null; };
    const prep = () => {
      if (over || !left.isConnected) return; busy = false; miss = 0; score(); nxt();
      if (ctx.i >= ctx.steps.length - 1) return finish();
      T = targets(ctx.steps[ctx.i], ctx.steps[ctx.i + 1]);
      [...T].forEach((k) => { if (!gOf(k)) T.delete(k); });
      if (!T.size) { busy = true; bar.querySelector('.dq').innerHTML = '👀 এই ধাপে নতুন কিছু আসছে, এটা আমি দেখাই…'; setTimeout(() => { if (!left.isConnected) return; ctx.go(ctx.i + 1, 450); ask(); }, calm ? 300 : 1100); }
    };
    const ask = () => { bar.querySelector('.dq').innerHTML = '👆 পরের ধাপে ছবির <b>কোন ঘরটা</b> বদলাবে বা জ্বলবে? নীল দাগের কোড লাইনটা পড়ে ভাবো, তারপর ছবিতে ট্যাপ করো।'; prep(); };
    const advance = () => { busy = true; ctx.go(ctx.i + 1, 450); setTimeout(ask, calm ? 50 : 520); };
    const click = (e) => {
      if (busy || over) return; const g = e.target.closest('g.box'); if (!g || !g.dataset.k) return;
      if (T.has(g.dataset.k)) { if (!miss) ok++; tried++; Snd.good(); g.classList.add('yay'); setTimeout(() => g.classList.remove('yay'), 600); bar.querySelector('.dq').innerHTML = miss ? '👍 এবার হয়েছে!' : '🎉 একদম ঠিক!'; advance(); }
      else {
        miss++; Snd.bad(); g.classList.remove('shake'); void g.getBBox(); g.classList.add('shake');
        if (miss === 1) bar.querySelector('.dq').innerHTML = '🤔 উহু, ওটা না। কোড লাইনটা আরেকবার পড়ো তো?';
        if (miss >= 2) { bar.querySelector('.dq').innerHTML = '💡 সংকেত: ঝিকমিক করা ঘরগুলো দেখো।'; T.forEach((k) => gOf(k)?.classList.add('hint')); }
      }
    };
    const finish = () => {
      over = true;
      ctx.lines.forEach((l) => l.classList.remove('nxt')); const pct = tried ? ok / tried : 1, stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : 1;
      const key = 'drive-' + ctx.d.id, best = store.get(key, 0); if (stars > best) store.set(key, stars);
      XP.add(ok * 2 + stars * 5); Snd.chime();
      bar.innerHTML = `<span class="dq">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)} শেষ! ${bn(tried)}টার মধ্যে ${bn(ok)}টা প্রথম চেষ্টাতেই ঠিক। ${stars === 3 ? 'তুমি তো ওস্তাদ! 🏆' : stars === 2 ? 'বেশ ভালো! আরেকবার খেললে ৩ তারা পাবে। 💪' : 'প্রথমবার এমনই হয়, আরেকবার চেষ্টা করো! 🌱'}</span><button class="btn pri" id="dagain">আবার খেলি</button><button class="btn" id="dexit">✕ বন্ধ</button>`;
      bar.querySelector('#dagain').onclick = () => { exit(); drive(ctx); };
      bar.querySelector('#dexit').onclick = exit;
      if (ctx.opt.drive && !store.get('daily-' + today(), false)) { store.set('daily-' + today(), true); toast('🎯 আজকের চ্যালেঞ্জ শেষ! +১০ ⭐'); XP.add(10); }
    };
    const exit = () => { ctx.svg.removeEventListener('click', click); bar.remove(); left.classList.remove('driving'); ctx.lines.forEach((l) => l.classList.remove('nxt')); ctx.svg.querySelectorAll('.hint').forEach((g) => g.classList.remove('hint')); ctx.driving = false; };
    ctx.driving = true; ctx.exitDrive = exit;
    ctx.svg.addEventListener('click', click);
    bar.querySelector('#dskip').onclick = () => { if (busy) return; tried++; T.forEach((k) => gOf(k)?.classList.add('hint')); bar.querySelector('.dq').innerHTML = '👉 এই ঘরগুলো বদলাবে।'; busy = true; setTimeout(() => { if (left.isConnected) advance(); }, 900); };
    bar.querySelector('#dexit').onclick = exit;
    ask();
  }

  /* ---------- 🐞 বাগ খোঁজো ---------- */
  function bugHunt(ctx) {
    const d = ctx.d, card = h(`<section class="card bug"><h2>🐞 এই কোডে একটা লুকানো ভুল আছে!</h2><p>আগে ▶ চাপো আর দেখো কোথায় গড়বড় হচ্ছে। তারপর ডান পাশের কোডে <b>যে লাইনটা ভুল</b>, তার উপর ট্যাপ করো।</p><p class="bf" aria-live="polite"></p></section>`);
    ctx.main.querySelector('.player').before(card);
    const solved = () => store.get('bug-' + d.id, false), fb = card.querySelector('.bf');
    const showFix = () => { fb.innerHTML = `✅ <b>ধরে ফেলেছ!</b> ${md(d.bug.why)}<br>ঠিক লাইনটা হবে: <code>${esc(d.bug.fix)}</code>`; };
    if (solved()) showFix();
    const pre = ctx.main.querySelector('.codebox pre'); pre.classList.add('pick');
    const onClick = (e) => {
      const ln = e.target.closest('.ln'); if (!ln) return; const idx = ctx.lines.indexOf(ln);
      if (idx === ctx.tag[d.bug.tag]) { ln.classList.add('found'); Snd.good(); showFix(); if (!solved()) { store.set('bug-' + d.id, true); XP.add(15); toast('🐞 বাগ ধরা পড়েছে! +১৫ ⭐'); } }
      else { Snd.bad(); ln.classList.remove('nope'); void ln.offsetWidth; ln.classList.add('nope'); fb.innerHTML = '🙂 এই লাইনটা ঠিকই আছে। অ্যানিমেশনে কোথায় অদ্ভুত লাগছে খেয়াল করো, তারপর আবার খোঁজো।'; }
    };
    pre.addEventListener('click', onClick);
  }

  /* ---------- ✋ হাতে বানাও: বার টেনে, গ্রাফ এঁকে, ছক রঙ করে ---------- */
  function builder(ctx) {
    const d = ctx.d, card = ctx.main.querySelector('[data-pane=input] .hand'); if (!card || d.real || d.isSql || d.book) return;
    const keys = Object.keys(d.in), cur = () => ctx.input || d.in;
    const wrap = h('<div class="build"><h3>✋ টেনে বা ট্যাপ করে বানাও</h3><div class="bin"></div><p class="bhint"></p></div>'), bin = wrap.querySelector('.bin'), hint = wrap.querySelector('.bhint');
    const send = (patch) => ctx.run({ ...cur(), ...patch });
    const arrKey = keys.find((k) => isNumArr(d.in[k]) && !BAD_KEYS.includes(k) && d.in[k].every((x) => x >= 0));
    const gridKey = keys.find((k) => Array.isArray(d.in[k]) && Array.isArray(d.in[k][0]) && new Set(d.in[k].flat()).size === 2 && d.in[k].flat().every((x) => typeof x !== 'object'));
    const graph = keys.includes('n') && keys.includes('edges');
    if (arrKey) {
      const sorted = d.in[arrKey].every((x, j, a) => !j || a[j - 1] <= x), max = d.max ?? 12;
      let a = cur()[arrKey].slice(); const top = () => Math.max(20, ...a);
      const draw = () => {
        bin.innerHTML = `<div class="bars" aria-label="${arrKey} এর মান টেনে বদলাও">${a.map((v, j) => `<div class="bb" data-j="${j}" style="--v:${(v / top()) * 100}%"><span>${v}</span></div>`).join('')}</div><div class="brow"><button type="button" class="btn" data-x="-">➖ একটা কমাও</button><button type="button" class="btn" data-x="+">➕ একটা বাড়াও</button></div>`;
        bin.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { if (b.dataset.x === '+' && a.length < max) a.push(ri(1, 15)); if (b.dataset.x === '-' && a.length > 1) a.pop(); if (sorted) a.sort((x, y) => x - y); draw(); send({ [arrKey]: a }); });
        bin.querySelectorAll('.bb').forEach((el) => el.onpointerdown = (e) => {
          e.preventDefault(); const j = +el.dataset.j, box = bin.querySelector('.bars').getBoundingClientRect(), T = top();
          const mv = (ev) => { a[j] = clamp(Math.round(((box.bottom - ev.clientY) / box.height) * T), 0, 99); el.style.setProperty('--v', (a[j] / T) * 100 + '%'); el.querySelector('span').textContent = a[j]; };
          const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); if (sorted) a.sort((x, y) => x - y); draw(); send({ [arrKey]: a }); };
          mv(e); addEventListener('pointermove', mv); addEventListener('pointerup', up);
        });
      };
      draw(); hint.textContent = `বারগুলো উপরে-নিচে টেনে ${arrKey} এর সংখ্যা বদলাও। ছেড়ে দিলেই নতুন করে চলবে।${sorted ? ' (এই ফাংশনে সাজানো লাইন লাগে, তাই নিজে থেকেই সাজিয়ে নেবো।)' : ''}`;
    } else if (graph) {
      const W = 420, H = 260, wt = Array.isArray(d.in.edges[0]) && d.in.edges[0].length === 3;
      let n = cur().n, E = cur().edges.map((e) => e.slice()), sel = null;
      const pos = (k) => { const ang = -Math.PI / 2 + (k * 2 * Math.PI) / n; return [W / 2 + Math.cos(ang) * 150, H / 2 + Math.sin(ang) * 95]; };
      const draw = () => {
        bin.innerHTML = `<svg class="gb" viewBox="0 0 ${W} ${H}">${E.map(([u, v, w], j) => { const [x1, y1] = pos(u), [x2, y2] = pos(v); return `<g class="ge" data-e="${j}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>${wt ? `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 6}">${w}</text>` : ''}</g>`; }).join('')}${Array.from({ length: n }, (_, k) => { const [x, y] = pos(k); return `<g class="gn ${sel === k ? 'sel' : ''}" data-n="${k}"><circle cx="${x}" cy="${y}" r="19"/><text x="${x}" y="${y}" dy=".35em">${k}</text></g>`; }).join('')}</svg><div class="brow"><button type="button" class="btn" data-x="+">➕ নতুন বিন্দু</button><button type="button" class="btn" data-x="-">➖ শেষ বিন্দু মুছো</button><button type="button" class="btn pri" data-x="go">▶ এটা দিয়ে চালাও</button></div>`;
        bin.querySelectorAll('.gn').forEach((g) => g.onclick = () => { const k = +g.dataset.n; if (sel === null) sel = k; else if (sel === k) sel = null; else { const j = E.findIndex(([u, v]) => (u === sel && v === k) || (u === k && v === sel)); if (j >= 0) E.splice(j, 1); else if (E.length < 14) E.push(wt ? [sel, k, ri(1, 9)] : [sel, k]); sel = null; } draw(); });
        bin.querySelectorAll('.ge').forEach((g) => g.onclick = () => { E.splice(+g.dataset.e, 1); draw(); });
        bin.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { const x = b.dataset.x; if (x === '+' && n < 9) n++; if (x === '-' && n > 2) { n--; E = E.filter(([u, v]) => u < n && v < n); } if (x === 'go') { const p = { n, edges: E }; ['src', 'start', 'dst'].forEach((k) => { if (k in cur() && cur()[k] >= n) p[k] = k === 'dst' ? n - 1 : 0; }); return send(p); } draw(); });
      };
      draw(); hint.textContent = 'দুইটা বিন্দুতে পরপর ট্যাপ করলে দাগ (edge) জুড়বে, আবার করলে মুছবে। দাগে ট্যাপ করলেও মুছে যায়। তারপর ▶ চাপো।';
    } else if (gridKey) {
      const vals = [...new Set(d.in[gridKey].flat())]; let m = cur()[gridKey].map((r) => r.slice());
      const on = vals.includes(1) ? 1 : vals.includes('1') ? '1' : vals[1], off = vals.find((v) => v !== on);
      const draw = () => {
        bin.innerHTML = `<div class="gp" style="--c:${m[0].length}">${m.map((r, i) => r.map((v, j) => `<button type="button" class="gc ${v === on ? 'on' : ''}" data-i="${i}" data-j="${j}" aria-label="${i},${j}">${v}</button>`).join('')).join('')}</div><div class="brow"><button type="button" class="btn" data-x="r+">➕ সারি</button><button type="button" class="btn" data-x="r-">➖ সারি</button><button type="button" class="btn" data-x="c+">➕ কলাম</button><button type="button" class="btn" data-x="c-">➖ কলাম</button><button type="button" class="btn pri" data-x="go">▶ এটা দিয়ে চালাও</button></div>`;
        bin.querySelectorAll('.gc').forEach((b) => b.onclick = () => { const i = +b.dataset.i, j = +b.dataset.j; m[i][j] = m[i][j] === on ? off : on; draw(); });
        bin.querySelectorAll('[data-x]').forEach((b) => b.onclick = () => { const x = b.dataset.x, C = m[0].length; if (x === 'r+' && m.length < 8) m.push(Array(C).fill(off)); if (x === 'r-' && m.length > 1) m.pop(); if (x === 'c+' && C < 8) m.forEach((r) => r.push(off)); if (x === 'c-' && C > 1) m.forEach((r) => r.pop()); if (x === 'go') return send({ [gridKey]: m }); draw(); });
      };
      draw(); hint.textContent = 'ঘরে ট্যাপ করে মাটি/পানি (বা দেয়াল/রাস্তা) বদলাও, তারপর ▶ চাপো।';
    } else return;
    card.append(wrap, h('<p class="or">অথবা নিচে লিখে দাও</p>'));
  }

  /* ---------- 🎬 Shorts ভিডিও (৯:১৬) ---------- */
  function wrapWords(g, text, maxW) { // ** দিয়ে ঘেরা অংশ আলাদা রঙে
    const parts = String(text).replace(/`([^`]+)`/g, '$1').split(/\*\*(.+?)\*\*/), words = [];
    parts.forEach((p, j) => p.split(/\s+/).filter(Boolean).forEach((w) => words.push({ w, hi: j % 2 === 1 })));
    const lines = [[]]; let lw = 0; const sp = g.measureText(' ').width;
    for (const x of words) { const ww = g.measureText(x.w).width; if (lw + ww > maxW && lines.at(-1).length) { lines.push([]); lw = 0; } lines.at(-1).push({ ...x, ww }); lw += ww + sp; }
    return lines;
  }
  function rrect(g, x, y, w, h2, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h2, r) : g.rect(x, y, w, h2); }
  function paintFrame(cv, ctx, codeText) {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height, cs = getComputedStyle(document.documentElement), V = (n) => cs.getPropertyValue(n).trim();
    const s = ctx.steps[ctx.i];
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = V('--bg'); g.fillRect(0, 0, W, H);
    // মাথা
    g.fillStyle = V('--pen'); rrect(g, 60, 70, 300, 70, 35); g.fill(); g.fillStyle = V('--penink'); g.font = '700 38px Baloo, Hind'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText('দেখে শেখা', 210, 107);
    g.fillStyle = V('--soft'); g.font = '600 34px Hind'; g.textAlign = 'right'; g.fillText(`ধাপ ${bn(ctx.i + 1)} / ${bn(ctx.steps.length)}`, W - 60, 107);
    g.fillStyle = V('--ink'); g.font = '700 66px Baloo, Hind'; g.textAlign = 'left';
    wrapWords(g, ctx.d.t, W - 120).slice(0, 2).forEach((ln, j) => g.fillText(ln.map((x) => x.w).join(' '), 60, 215 + j * 82));
    // মঞ্চ
    const ax = 40, ay = 390, aw = W - 80, ah = 880;
    g.fillStyle = V('--paper'); rrect(g, ax, ay, aw, ah, 36); g.fill(); g.save(); g.clip();
    g.strokeStyle = V('--rule'); g.lineWidth = 2; for (let x = ax; x < ax + aw; x += 40) { g.beginPath(); g.moveTo(x, ay); g.lineTo(x, ay + ah); g.stroke(); } for (let y = ay; y < ay + ah; y += 40) { g.beginPath(); g.moveTo(ax, y); g.lineTo(ax + aw, y); g.stroke(); }
    const vb = ctx.svg.viewBox.baseVal, sc = Math.min((aw - 40) / vb.width, (ah - 40) / vb.height, 3.2), ox = ax + (aw - vb.width * sc) / 2 - vb.x * sc, oy = ay + (ah - vb.height * sc) / 2 - vb.y * sc;
    const byG = new Map([...ctx.st.m.values()].map((e) => [e.g, e]));
    ctx.st.L.forEach((layer) => [...layer.children].forEach((el) => {
      const e = byG.get(el); if (!e || !e.cur) return; const c = e.cur; g.setTransform(sc, 0, 0, sc, ox, oy); g.globalAlpha = clamp(c.o, 0, 1);
      if (e.l) {
        const ls = getComputedStyle(e.l); g.strokeStyle = ls.stroke; g.lineWidth = parseFloat(ls.strokeWidth) || 2.5; g.globalAlpha *= +ls.opacity || 1; g.setLineDash(ls.strokeDasharray && ls.strokeDasharray !== 'none' ? ls.strokeDasharray.split(/[ ,]+/).map(parseFloat) : []);
        const dd = e.l.getAttribute('d'); if (dd) g.stroke(new Path2D(dd)); g.setLineDash([]);
        const ad = e.a.getAttribute('d'); if (ad) { g.fillStyle = getComputedStyle(e.a).fill; g.fill(new Path2D(ad)); }
        if (e.t.textContent) { const ts = getComputedStyle(e.t); g.font = `600 ${e.t.getAttribute('font-size') || 13}px Hind`; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = V('--paper'); g.strokeText(e.t.textContent, +e.t.getAttribute('x'), +e.t.getAttribute('y')); g.fillStyle = ts.fill; g.fillText(e.t.textContent, +e.t.getAttribute('x'), +e.t.getAttribute('y')); }
        return;
      }
      g.translate(c.x, c.y); g.scale(c.sc, c.sc);
      if (e.r) {
        const rs = getComputedStyle(e.r), w = Math.max(0, c.w), hh = Math.max(0, c.h);
        rrect(g, -w / 2, -hh / 2, w, hh, Math.min(c.r, w / 2, hh / 2));
        if (rs.fill !== 'none') { g.save(); g.globalAlpha *= +rs.fillOpacity || 1; g.fillStyle = rs.fill; g.fill(); g.restore(); }
        if (rs.stroke !== 'none') { g.strokeStyle = rs.stroke; g.lineWidth = parseFloat(rs.strokeWidth) || 2; g.setLineDash(rs.strokeDasharray && rs.strokeDasharray !== 'none' ? rs.strokeDasharray.split(/[ ,]+/).map(parseFloat) : []); g.stroke(); g.setLineDash([]); }
      }
      if (e.t.textContent) { g.fillStyle = getComputedStyle(e.t).fill; g.font = `600 ${e.t.getAttribute('font-size') || 13}px Hind`; const an = e.t.getAttribute('text-anchor'); g.textAlign = an === 'end' ? 'right' : an === 'start' ? 'left' : 'center'; g.textBaseline = 'middle'; g.fillText(e.t.textContent, 0, 1); }
    }));
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    // কোড লাইন
    if (codeText) { g.fillStyle = V('--mark'); rrect(g, 40, 1300, W - 80, 110, 24); g.fill(); g.fillStyle = V('--on'); g.fillRect(40, 1300, 12, 110); g.fillStyle = V('--ink'); g.font = '400 36px Mono, Hind'; g.textAlign = 'left'; g.textBaseline = 'middle'; let t = codeText.trim(); while (g.measureText(t).width > W - 150 && t.length > 4) t = t.slice(0, -2); g.fillText(t === codeText.trim() ? t : t + '…', 80, 1355); }
    // ক্যাপশন
    g.font = '600 52px Hind'; g.textAlign = 'left'; g.textBaseline = 'middle'; const lines = wrapWords(g, s.msg, W - 120).slice(0, 5), sp = g.measureText(' ').width;
    lines.forEach((ln, j) => { let x = 60; const y = 1490 + j * 72; ln.forEach((w) => { if (w.hi) { g.fillStyle = V('--mark'); rrect(g, x - 6, y - 32, w.ww + 12, 64, 10); g.fill(); } g.fillStyle = w.hi ? V('--pen') : V('--ink'); g.fillText(w.w, x, y); x += w.ww + sp; }); });
    // অগ্রগতি
    g.fillStyle = V('--line'); rrect(g, 60, 1850, W - 120, 14, 7); g.fill(); g.fillStyle = V('--pen'); rrect(g, 60, 1850, (W - 120) * ((ctx.i + 1) / ctx.steps.length), 14, 7); g.fill();
  }
  function shortsPanel(ctx, box) {
    const can = !!(window.MediaRecorder && HTMLCanvasElement.prototype.captureStream);
    if (!can) { box.innerHTML = '<p>এই ব্রাউজারে ভিডিও রেকর্ড করা যায় না। Chrome বা Edge দিয়ে খুলে দেখো।</p>'; return; }
    const est = (k) => Math.round(ctx.steps.reduce((a, s) => a + k + Math.min(plain(s.msg).length * 22, 2200), 0) / 1000 + 2);
    box.innerHTML = `<p class="note">🎬 এই অ্যানিমেশনটা <b>খাড়া (৯:১৬) ভিডিও</b> বানিয়ে দেবো: উপরে নাম, মাঝে ছবি, নিচে বাংলা ক্যাপশন। YouTube Shorts, Reels বা TikTok এ সরাসরি দেওয়া যাবে। ${Snd.on() ? '🔊 শব্দও থাকবে।' : '(🔊 শব্দ চালু করলে ভিডিওতে শব্দও থাকবে।)'}</p>
      <div class="rbar"><label>গতি <select id="vsp"><option value="700">দ্রুত (~${bn(est(700))} সেকেন্ড)</option><option value="1100" selected>স্বাভাবিক (~${bn(est(1100))} সেকেন্ড)</option><option value="1600">ধীরে (~${bn(est(1600))} সেকেন্ড)</option></select></label><button class="btn pri" id="vrec">⏺ রেকর্ড শুরু</button></div>
      <p class="vwarn">রেকর্ডের সময় এই ট্যাবটা খোলা রাখো, অন্য ট্যাবে গেলে ভিডিও আটকে যাবে।</p>
      <div class="vout"><canvas width="1080" height="1920"></canvas><div class="vres"></div></div>`;
    const cv = box.querySelector('canvas'); let stop = false, raf = 0;
    const codeOf = () => { const L = ctx.lines[ctx.tag[ctx.steps[ctx.i].tag]]; return L ? L.textContent.replace(/^\s*\d+/, '') : ''; };
    const loop = () => { paintFrame(cv, ctx, codeOf()); raf = requestAnimationFrame(loop); };
    paintFrame(cv, ctx, codeOf());
    box.querySelector('#vrec').onclick = async (ev) => {
      const btn = ev.currentTarget; btn.disabled = true; btn.textContent = '⏺ রেকর্ড হচ্ছে…'; box.querySelector('.vres').innerHTML = '';
      if (ctx.driving) ctx.exitDrive();
      try { await Promise.all(['600 52px Hind', '700 66px Baloo', '400 36px Mono'].map((f) => document.fonts.load(f, 'অa'))); } catch { /* ফন্ট না পেলেও চলবে */ }
      const per = +box.querySelector('#vsp').value, stream = cv.captureStream(30);
      if (Snd.on()) Snd.stream().getAudioTracks().forEach((t) => stream.addTrack(t));
      const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || '';
      const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 6e6 }), chunks = [];
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      rec.onstop = () => {
        cancelAnimationFrame(raf); Snd.unstream(); const type = (mime || 'video/webm').split(';')[0], blob = new Blob(chunks, { type }), url = URL.createObjectURL(blob), ext = type.includes('mp4') ? 'mp4' : 'webm';
        box.querySelector('.vres').innerHTML = `<video src="${url}" controls playsinline></video><a class="btn pri" download="${ctx.d.id}-short.${ext}" href="${url}">⬇️ ভিডিও নামাও (${ext})</a>${ext === 'webm' ? '<p class="vwarn">webm ফাইল YouTube সরাসরি নেয়। Instagram এর জন্য mp4 লাগলে Safari বা নতুন Chrome দিয়ে রেকর্ড করো।</p>' : ''}`;
        btn.disabled = false; btn.textContent = '⏺ আবার রেকর্ড'; XP.add(5);
      };
      stop = false; ctx.stop(); ctx.go(0, 0); loop(); rec.start(500);
      const wait = (ms) => new Promise((r) => setTimeout(r, ms));
      await wait(1200);
      for (let j = 1; j < ctx.steps.length && !stop && box.isConnected; j++) { ctx.go(j, 520); await wait(per + Math.min(plain(ctx.steps[j].msg).length * 22, 2200)); }
      await wait(1500); rec.stop();
    };
    return () => { stop = true; cancelAnimationFrame(raf); };
  }

  /* ---------- অনুশীলনের ট্যাব ---------- */
  function mount(ctx) {
    const d = ctx.d, tabs = ctx.main.querySelector('.ptabs'), body = ctx.main.querySelector('.pbody');
    const list = [
      ['drive', '🎮 তুমি চালাও'],
      body.querySelector('[data-pane=input]') && ['input', d.real ? '✏️ ডেটা বদলাও' : d.isSql ? '✏️ Query বদলাও' : '✋ নিজের ইনপুট'],
      !d.real && measurable(ctx.base) && ['bigo', '📈 কত দ্রুত?'],
      !d.real && !d.isSql && ['race', '🏁 দৌড়'],
      ['shorts', '🎬 ভিডিও বানাও'],
    ].filter(Boolean);
    tabs.innerHTML = list.map(([k, t]) => `<button role="tab" data-p="${k}" aria-selected="false" aria-controls="pane-${k}">${t}</button>`).join('');
    let off = () => {}, open = '';
    const pane = (k) => { let p = body.querySelector(`[data-pane=${k}]`); if (!p) { p = h(`<div class="pp" data-pane="${k}" hidden></div>`); body.append(p); } p.id = 'pane-' + k; p.setAttribute('role', 'tabpanel'); return p; };
    const FILL = {
      drive(_, p) { p.innerHTML = `<div class="start"><p><b>নিজে চালাও, দেখো কতটা বুঝেছ।</b> অ্যানিমেশন প্রতি ধাপে থেমে থাকবে। কোডের যে লাইনটা চলবে সেটা নীল দাগে দেখাবে। পড়ে ভাবো, তারপর ছবির যে ঘরটা বদলাবে তাতে ট্যাপ করো। শেষে ⭐ তারা পাবে।</p><button class="btn pri" id="dgo">🎮 খেলা শুরু</button></div>`; p.querySelector('#dgo').onclick = () => { if (!ctx.driving) drive(ctx); ctx.main.querySelector('.player').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' }); }; },
      bigo: bigoPanel, race: racePanel, shorts: shortsPanel,
    };
    const show = (k) => {
      off(); off = () => {}; open = k;
      tabs.querySelectorAll('[data-p]').forEach((b) => b.setAttribute('aria-selected', b.dataset.p === k));
      body.querySelectorAll('.pp').forEach((p) => p.hidden = true);
      const p = pane(k); p.hidden = false;
      if (FILL[k]) { p.innerHTML = '<p class="note">একটু দাঁড়াও…</p>'; setTimeout(() => { if (open === k) off = FILL[k](ctx, p) || (() => {}); }, 20); }
    };
    tabs.onclick = (e) => { const b = e.target.closest('[data-p]'); if (b) show(b.dataset.p); };
    tabs.onkeydown = (e) => { if (!/Arrow(Left|Right)/.test(e.key)) return; const bs = [...tabs.querySelectorAll('[data-p]')], j = bs.findIndex((b) => b.dataset.p === open), n = bs[(j + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); show(n.dataset.p); };
    show(list.find(([k]) => k === (d.real || d.isSql || d.book ? 'input' : 'drive'))?.[0] || list[0][0]);
    const bb = tabs.querySelector('[data-p=bigo]'); if (bb) setTimeout(() => { if (bb.isConnected && !measureC(ctx.base)) { if (open === 'bigo') show(list[0][0]); bb.remove(); } }, 400);
    // ⚙︎ মেনুর সুইচ
    const snd = ctx.main.querySelector('#snd'), heat = ctx.main.querySelector('#heat');
    if (snd) { snd.checked = Snd.on(); snd.onchange = () => { store.set('snd', snd.checked); if (snd.checked) Snd.good(); }; }
    if (heat) { heat.checked = store.get('heat', false); heat.onchange = () => { store.set('heat', heat.checked); paintHeat(ctx); }; }
    if (d.bug) bugHunt(ctx);
    builder(ctx);
    let last = -1;
    return {
      step(ms) { paintHeat(ctx); if (ms && ctx.i !== last) stepSound(ctx.steps, ctx.i); last = ctx.i; },
      load() { last = -1; if (ctx.driving) ctx.exitDrive(); if (open === 'race' || open === 'bigo') show(open); },
      start() { if (ctx.opt.drive) drive(ctx); },
      off() { off(); },
    };
  }

  /* ---------- আজকের চ্যালেঞ্জ ---------- */
  function daily() {
    const pool = B().demos.filter((d) => !d.real && !d.bug && !d.book), all = pool.length ? pool : B().demos, seed = [...today()].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
    const todo = all.filter((d) => !done.has(d.id)).slice(0, 12), from = todo.length ? todo : all;
    return { pick: from[seed % from.length], done: store.get('daily-' + today(), false) };
  }

  return { mount, daily, XP, Snd, toast, gloss };
})();
