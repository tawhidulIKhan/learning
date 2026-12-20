/* app.js — পেজ, প্লেয়ার, ইনপুট, অগ্রগতি */
const $ = (s, r = document) => r.querySelector(s), main = $('#main');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('dsa-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('dsa-' + k, JSON.stringify(v)); } catch { /* প্রাইভেট মোড */ } } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const done = new Set(store.get('done', []));
const byId = Object.fromEntries(DS.demos.map((d) => [d.id, d]));
/* দুইটা বই: উপরের ড্রপডাউন দিয়ে বদলায়। একটা খোলা থাকলে অন্যটার কিছুই দেখা যায় না। */
const BOOKS = {
  dsa: { name: 'DS & Algo', parts: DS.parts, chapters: DS.chapters, quizCh: 30, quizId: 'pattern', quizTxt: 'প্রশ্ন শুনে প্যাটার্ন চেনার খেলা', hint: 'খোঁজো: stack, tree, twoSum…',
    h1: 'মুখস্থ নয়, চোখে দেখে বোঝো', p: 'প্রতিটা ফাংশনের কোড একপাশে, তার কাজ আরেকপাশে। ▶ চাপো, কোন লাইন চলছে আর কী বদলাচ্ছে দুটোই একসাথে দেখো। নিজের সংখ্যা বসিয়েও চালানো যায়। সাথে প্রতিটা টপিকের 🌍 বাস্তব উদাহরণ: সত্যিকারের অ্যাপে এই কৌশল দিয়ে কী বানানো হয়।', hero: ['quick-sort', { a: [6, 3, 8, 1, 7, 2, 5, 4] }] },
  fe: { name: 'Frontend & JavaScript', parts: DS.partsFe, chapters: DS.chaptersFe, quizCh: 23, quizId: 'fe-quiz', quizTxt: 'কোড দেখে আউটপুট বলার খেলা', hint: 'খোঁজো: closure, flexbox, useEffect…',
    h1: 'ব্রাউজারের ভেতরে কী চলে, দেখে নাও', p: 'closure এর ব্যাগ, event loop এর লাইন, React এর রেন্ডার, CSS এর বাক্স: সব চোখের সামনে নড়বে। ▶ চাপো, আর অপশন বদলে দেখো কী বদলায়।', hero: ['fe-event-loop', {}] },
  sql: { name: 'SQL ডাটাবেস', parts: DS.partsSql, chapters: DS.chaptersSql, quizCh: 42, quizId: 'sql-quiz', quizTxt: 'Query দেখে উত্তর বলার খেলা', hint: 'খোঁজো: join, index, null…',
    h1: 'Query চালাও, টেবিল নড়তে দেখো', p: 'FROM, JOIN, WHERE, GROUP BY: প্রতিটা ধাপে কোন row থাকলো, কোনটা বাদ গেলো, চোখের সামনে। Query বদলে নিজেরটাও চালাতে পারো, কিছু ইনস্টল করতে হবে না।', hero: ['sql-group-by', null] },
};
for (const [k, b] of Object.entries(BOOKS)) b.demos = b.parts.flatMap(([, x, y]) => DS.demos.filter((d) => (d.book || 'dsa') === k && d.ch >= x && d.ch <= y).sort((p, q) => p.ch - q.ch));
let bk = BOOKS[store.get('book')] ? store.get('book') : 'dsa';
const B = () => BOOKS[bk], doneIn = () => B().demos.filter((d) => done.has(d.id)).length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanup = () => {};

/* ---------- কোড রঙ করা ---------- */
const KW = /^(function|const|let|var|return|for|while|if|else|of|in|new|class|constructor|get|true|false|null|break|continue|this|typeof|undefined|async|await|import|export|from|try|catch|finally|throw|extends|static|super|yield|delete|instanceof|type|interface|default|switch|case|as)$/;
function paint(src) {
  return src.replace(/((?<!:)\/\/.*$|\/\*.*?\*\/|<!--.*?-->|^#? ?# .*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|\/\\\[.*?\/g)|(\b\d+n?\b)|([A-Za-z_#$][\w$]*)|([&<>])/g, (m, c, s, n, w, e) => c ? `<span class="c">${esc(c)}</span>` : s ? `<span class="s">${esc(s)}</span>` : n ? `<span class="m">${n}</span>` : w ? KW.test(w) ? `<span class="k">${w}</span>` : w : esc(e));
}
function parseCode(code, lang) {
  const tag = {};
  const html = code.split('\n').map((l, i) => { const m = l.match(/\s*\/\/@(\w+)$/); if (m) { tag[m[1]] = i; l = l.slice(0, m.index); } return `<span class="ln"><i>${i + 1}</i>${(lang === 'sql' ? paintSql : paint)(l) || ' '}</span>`; }).join('');
  return { html, tag };
}

/* ---------- ইনপুট পড়া ও যাচাই ---------- */
const isFree = (d, k) => ['flatten', 'deep-clone', 'get-path', 'fe-deep-equal'].includes(d.id) && typeof d.in[k] === 'object';
const toText = (v) => typeof v === 'string' ? v : JSON.stringify(v).replace(/,/g, ', ');
function readInput(d, k, text) {
  const def = d.in[k]; text = text.trim();
  if (typeof def === 'string') { if (!text) throw `${k} খালি রাখা যাবে না।`; const mx = d.max ?? 12; if (text.length > mx && !d.opts?.[k]) throw `${k} সর্বোচ্চ ${bn(mx)} অক্ষর।`; return text; }
  let v; try { v = JSON.parse(Array.isArray(def) && !text.startsWith('[') ? `[${text}]` : text); } catch { throw `${k} ঠিকমতো লেখা হয়নি। উদাহরণ: ${toText(def)}`; }
  const num = (x) => { if (!Number.isInteger(x) || Math.abs(x) > 9999) throw `${k}: পূর্ণসংখ্যা দাও (−৯৯৯৯ থেকে ৯৯৯৯)।`; };
  if (typeof def === 'boolean') { if (typeof v !== 'boolean') throw `${k}: true বা false দাও।`; return v; }
  if (typeof def === 'number') { num(v); return v; }
  if (isFree(d, k)) return v;
  if (!Array.isArray(v)) throw `${k} একটা তালিকা হবে। উদাহরণ: ${toText(def)}`;
  const mx = k === 'tree' ? 31 : d.max ?? 12;
  if (!v.length && k !== 'edges') throw `${k} খালি রাখা যাবে না।`;
  if (v.length > mx && k !== 'edges') throw `${k} তে সর্বোচ্চ ${bn(mx)}টা দাও।`;
  const kinds = new Set(def.map((x) => Array.isArray(x) ? 'list' : x === null ? 'null' : typeof x)); if (k === 'tree') kinds.add('null');
  for (const x of v) {
    const t = Array.isArray(x) ? 'list' : x === null ? 'null' : typeof x; if (!kinds.has(t)) throw `${k} এর উদাহরণ: ${toText(def)}`;
    if (t === 'number') num(x); if (t === 'string' && x.length > 8) throw `${k}: প্রতিটা শব্দ ৮ অক্ষরের মধ্যে রাখো।`;
    if (t === 'list') { const inner = typeof def[0][0]; if (!x.length || x.length > 12 || x.some((y) => typeof y !== inner)) throw `${k} এর উদাহরণ: ${toText(def)}`; if (inner === 'number') x.forEach(num); }
  }
  if (['m', 'g', 'grid', 'board'].includes(k) && v.some((r) => r.length !== v[0].length)) throw `${k} এর সব সারি সমান লম্বা হতে হবে।`;
  return v;
}
function build(d, input) {
  const e = d.fix && d.fix(structuredClone(input)); if (e) throw e;
  const T = new Tracer(); d.go(T, structuredClone(input)); return T.steps;
}
/* এলোমেলো ইনপুট: ডিফল্টটাকেই নেড়েচেড়ে */
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function mutate(v, name) {
  if (typeof v === 'number') return name === 'loop' ? v : v + ri(-3, 3);
  if (typeof v === 'string') { const c = [...new Set(v)]; return Array.from({ length: v.length }, () => c[ri(0, c.length - 1)]).join(''); }
  if (Array.isArray(v) && v.every((x) => typeof x === 'number')) { const lo = Math.min(...v), hi = Math.max(...v); const a = v.map(() => ri(lo, hi + 2)); return v.every((x, i) => !i || v[i - 1] <= x) ? a.sort((x, y) => x - y) : a; }
  if (Array.isArray(v) && v.every((x) => Array.isArray(x) && x.length === 2 && x.every((y) => typeof y === 'number'))) return v.map(() => { const s = ri(0, 15); return [s, s + ri(1, 6)]; });
  if (Array.isArray(v) && v.every((x) => Array.isArray(x) && x.every((y) => y === 0 || y === 1))) return v.map((r) => r.map(() => ri(0, 1)));
  return v;
}
const onlyOpts = (d) => d.opts && Object.keys(d.in).every((k) => d.opts[k]);
const canRand = (d) => !d.real && !d.book && !d.opts && !Object.keys(d.in).some((k) => ['tree', 'edges', 'pairs', 'words', 'board', 'ops'].includes(k)) && !['flatten', 'deep-clone', 'get-path', 'rotated', 'missing-number', 'single-number', 'rpn', 'valid-paren', 'insert-interval', 'interval-intersection', 'heap-push', 'heap-pop', 'word-break', 'merge-k', 'lru'].includes(d.id);
function randomInput(d) {
  for (let t = 0; t < 400; t++) { const i = {}; for (const k in d.in) i[k] = Math.random() < 0.85 ? mutate(d.in[k], k) : d.in[k]; try { for (const k in i) readInput(d, k, toText(i[k])); const s = build(d, i); if (s.length > 3 && JSON.stringify(i) !== JSON.stringify(d.in)) return i; } catch { /* আবার চেষ্টা */ } }
  return d.in;
}

/* ---------- সূচিপত্র ---------- */
function toc(cur) {
  const q = $('#q').value.trim().toLowerCase(), d0 = byId[cur]; let h = '';
  for (const [pn, a, b] of B().parts) {
    let sec = '';
    for (const [n, name] of B().chapters.filter(([n]) => n >= a && n <= b)) {
      const ds = B().demos.filter((d) => d.ch === n && (!q || (d.t + d.fn + d.id + name + (REAL[d.id]?.t || '')).toLowerCase().includes(q)));
      if (n === B().quizCh) { if (!q || name.includes(q) || 'pattern quiz interview output'.includes(q)) sec += `<a href="#/${B().quizId}" class="${cur === B().quizId ? 'cur' : ''}"><b>${bn(n)}</b> ${name}</a>`; continue; }
      if (ds.length) sec += `<details ${q || d0?.ch === n ? 'open' : ''}><summary><b>${bn(n)}</b><span>${name}</span></summary>${ds.map((d) => `<a href="#/${d.id}" class="${d.id === cur ? 'cur ' : ''}${done.has(d.id) ? 'done' : ''}" ${d.id === cur ? 'aria-current="page"' : ''}>${esc(d.t)}</a>`).join('')}</details>`;
    }
    if (sec) h += `<h4>${pn}</h4>${sec}`;
  }
  $('#toc').innerHTML = h || '<p style="padding:8px">কিছু পাওয়া গেলো না। অন্য শব্দ দিয়ে খোঁজো।</p>';
  $('#prog').textContent = `বুঝেছি ${bn(doneIn())} / ${bn(B().demos.length)}`;
}

/* ---------- হোম ---------- */
function home() {
  const last = byId[store.get('last-' + bk)], first = B().demos[0], go = last || first;
  main.innerHTML = `<section class="hero"><div><h1>${B().h1}</h1><p>${B().p}</p>
  <a class="btn pri" href="#/${go.id}">${last ? 'যেখানে ছিলে: ' + esc(last.t) : 'প্রথমটা দিয়ে শুরু করো'}</a></div><div class="stage"><svg role="img" aria-label="${esc(byId[B().hero[0]].t)}"></svg></div></section>
  ${B().parts.map(([pn, a, b]) => `<h2 class="part">${pn}</h2><div class="chs">${B().chapters.filter(([n]) => n >= a && n <= b).map(([n, name]) => { const ds = B().demos.filter((d) => d.ch === n); return `<section class="card chc"><h3>${bn(n)}. ${name}${ds.length ? `<small>${bn(ds.filter((d) => done.has(d.id)).length)} / ${bn(ds.length)}</small>` : ''}</h3><ul>${n === B().quizCh ? `<li><a href="#/${B().quizId}">${B().quizTxt}</a></li>` : ds.map((d) => `<li><a href="#/${d.id}" class="${done.has(d.id) ? 'done' : ''}">${esc(d.t)}</a></li>`).join('')}</ul></section>`; }).join('')}</div>`).join('')}`;
  const st = new Stage($('.hero svg')), steps = build(byId[B().hero[0]], B().hero[1] || byId[B().hero[0]].in); st.size(steps); let i = 0; st.go(steps[0].prims, 0);
  if (!calm) { const t = setInterval(() => { i = (i + 1) % steps.length; st.go(steps[i].prims, 420); }, 750); cleanup = () => clearInterval(t); }
}

/* ---------- প্লেয়ার ---------- */
const NEED = {
  list: '<p class="need"><code>toList([...])</code> অ্যারে থেকে linked list বানায়। প্রতি নোডে <code>v</code> = মান, <code>next</code> = পরের জন।</p>',
  clock: '<p class="need"><code>now()</code> = এখন কত সময়। <code>at(ms, fn)</code> = ঠিক ওই সময়ে ইউজার কিছু করলো। ঘড়িটা এখানে দ্রুত চলে।</p>',
  heap: '<p class="need"><code>Heap</code> এর ভেতরে কী হয়: <a href="#/heap-push">push</a>, <a href="#/heap-pop">pop</a></p>',
  node: '<p class="need"><code>ListNode(val, next)</code> মানে একটা মান আর পরের জনের ঠিকানা।</p>',
  tree: '<p class="need"><code>TreeNode(val, left, right)</code> মানে একটা মান আর দুই বাচ্চা।</p>',
};
/* শুধু অপশন থাকলে ছবির উপরেই বোতাম */
const optBar = (d) => `<form class="inp opt">${Object.entries(d.opts).map(([k, os]) => os.length > 4 ? `<label class="os"><span>${k}</span><select name="${k}">${os.map((o) => `<option ${o === d.in[k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>` : `<fieldset><legend>${k}</legend>${os.map((o) => `<label class="seg"><input type="radio" name="${k}" value="${esc(o)}" ${o === d.in[k] ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}</form>`;
const SPEED = { '0.5': 2600, '1': 1500, '2': 750, '4': 330 };
function demo(d, base = d) {
  const src = (inp) => parseCode(typeof d.code === 'function' ? d.code(inp) : d.code, d.lang), L0 = B().demos, idx = L0.indexOf(base), prev = L0[idx - 1], next = L0[idx + 1], ch = B().chapters.find(([n]) => n === d.ch);
  store.set('last-' + bk, d.id); const keys = Object.keys(d.in), bar = onlyOpts(d), say1 = d.say ? `<h2 style="margin-top:12px">ইন্টারভিউতে এক লাইনে</h2><p>${md(d.say)}</p>` : '';
  main.innerHTML = `<div class="hd"><span class="crumb">চ্যাপ্টার ${bn(d.ch)}: ${ch[1]}${d.real ? ' / ' + esc(base.t) : ''}</span><h1>${esc(d.t)}</h1><button class="btn" id="got" aria-pressed="false"></button></div>
  ${REAL[d.id] ? `<nav class="tabs" aria-label="কোন অংশ"><a href="#/${d.id}" ${d.real ? '' : 'aria-current="page"'}>📘 মূল ধারণা</a><a href="#/${d.id}/real" ${d.real ? 'aria-current="page"' : ''}>🌍 বাস্তবে</a></nav>` : ''}
  <p class="story">${md(d.story)}</p>
  <div class="player"><section class="left" aria-label="অ্যানিমেশন">${bar ? optBar(d) : ''}<div class="stage"><svg role="img" aria-label="${esc(d.t)}"></svg></div>
    <div class="msg"><span class="n"></span><div id="say" aria-live="polite"></div></div>
    <div class="ctl"><button class="btn" id="first" aria-label="শুরুতে যাও">⏮</button><button class="btn" id="back" aria-label="এক ধাপ পেছনে">◀</button><button class="btn pri play" id="play"></button><button class="btn" id="fwd" aria-label="এক ধাপ সামনে">▶|</button><input type="range" id="seek" min="0" value="0" aria-label="ধাপ">
      <label>গতি <select id="spd"><option value="0.5">🐢 ধীরে</option><option value="1">স্বাভাবিক</option><option value="2">দ্রুত</option><option value="4">🐇 খুব দ্রুত</option></select></label>
      <label id="qzl"><input type="checkbox" id="qz"> আগে আমাকে জিজ্ঞেস করো</label></div>
    <div class="leg"><span><i style="background:var(--on);border-color:var(--onb)"></i>এখন দেখছি</span><span><i style="background:var(--ok);border-color:var(--okb)"></i>মিলেছে / শেষ</span><span><i style="background:var(--a);border-color:var(--ab)"></i>কাজে আছে</span><span><i style="background:var(--no);border-color:var(--nob)"></i>বাদ / মেলেনি</span><span><i style="background:var(--dim);border-color:var(--line)"></i>দেখা শেষ</span></div></section>
    <section class="codebox${d.real || d.lang ? ' wrap' : ''}" aria-label="কোড"><pre tabindex="0"><div></div></pre>${NEED[d.pre] || ''}<div class="vars"></div></section></div>
  <div class="low${keys.length && !bar ? '' : ' one'}">${!keys.length || bar ? '' : `<section class="card"><h2>${d.real ? 'ডেটা বদলে আবার চালাও' : d.isSql ? 'Query বদলে আবার চালাও' : 'নিজের ইনপুট দিয়ে চালাও'}</h2><form class="inp">${d.real ? `<label class="full">নাম, দাম, সংখ্যা যা খুশি বদলাও<textarea name="data" rows="${Math.min(12, d.in.data.split('\n').length + 1)}" spellcheck="false">${esc(d.in.data)}</textarea></label>` : d.isSql ? `<label class="full">যা খুশি লেখো, প্রতিবার টেবিল নতুন করে আসে<textarea name="sql" rows="${Math.min(14, d.in.sql.split('\n').length + 1)}" spellcheck="false">${esc(d.in.sql)}</textarea></label><p class="schema">${Object.entries((d.db || sqlDB)()).map(([t, q]) => `<span><b>${t}</b> (${q.cols.join(', ')})</span>`).join('')}</p>` : Object.entries(d.in).map(([k, v]) => `<label class="${typeof v === 'number' || typeof v === 'boolean' ? 'sm' : toText(v).length > 16 ? 'lg' : ''}">${k}${d.opts?.[k] ? `<select name="${k}">${d.opts[k].map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input name="${k}" value="${esc(toText(v))}" autocomplete="off" spellcheck="false">`}</label>`).join('')}<button class="btn pri">চালাও</button>${canRand(d) ? '<button type="button" class="btn" id="rnd">🎲 এলোমেলো</button>' : ''}<button type="button" class="btn" id="rst">আগেরটা</button></form><p class="err" role="alert"></p>${d.live ? livePad(d) : ''}</section>`}
  <section class="card"><h2>${d.real ? 'আরও কোথায় কাজে লাগে' : 'মনে রাখার কৌশল'}</h2><p>${md(d.tip)}</p>${say1}${d.big ? `<p class="big"><span>সময়: <b>${esc(d.big[0])}</b></span>${d.big[1] ? `<span>বাড়তি জায়গা: <b>${esc(d.big[1])}</b></span>` : ''}</p>` : ''}${d.lc ? `<p style="margin-top:8px"><a href="https://leetcode.com/problems/${d.lc}/" target="_blank" rel="noopener">LeetCode এ নিজে করে দেখো ↗</a></p>` : ''}</section></div>
  <nav class="nav" aria-label="আগে পরে">${prev ? `<a class="btn" href="#/${prev.id}${d.real ? '/real' : ''}">◀ ${esc(prev.t)}</a>` : '<span></span>'}${REAL[d.id] ? d.real ? `<a class="btn" href="#/${d.id}">📘 মূল ধারণা</a>` : `<a class="btn pri" href="#/${d.id}/real">🌍 বাস্তবে দেখো: ${esc(REAL[d.id].t)}</a>` : ''}${next ? `<a class="btn" href="#/${next.id}${d.real ? '/real' : ''}">${esc(next.t)} ▶</a>` : `<a class="btn" href="#/${B().quizId}">${B().quizTxt} ▶</a>`}</nav>`;

  const st = new Stage($('.stage svg', main)), pre = $('.codebox pre'), say = $('#say'), seek = $('#seek'), err = $('.err') || {}, form = $('form.inp') || {};
  let lines = [], tag = {}, steps = [], i = 0, playing = false, timer = 0, asking = false, old = {};
  const spd = $('#spd'); spd.value = store.get('spd', '1'); $('#qz').checked = store.get('qz', false);
  const wait = () => { const b = SPEED[spd.value] || 1500; return b + Math.min(steps[i].msg.length * 14, 1600) * (b / 1500); };
  const btn = () => { $('#play').textContent = playing ? '⏸ থামাও' : i >= steps.length - 1 ? '↻ আবার' : '▶ চালাও'; $('#back').disabled = $('#first').disabled = i === 0 && !asking; $('#fwd').disabled = i >= steps.length - 1; };
  const draw = (ms) => {
    const s = steps[i]; asking = false; st.go(s.prims, calm ? 0 : ms); lines.forEach((l, q) => l.classList.toggle('cur', q === tag[s.tag]));
    const L = lines[tag[s.tag]]; if (L) { const t = L.offsetTop, h = pre.clientHeight; if (t < pre.scrollTop + 20 || t > pre.scrollTop + h - 50) pre.scrollTo({ top: t - h / 2, behavior: calm || !ms ? 'auto' : 'smooth' }); }
    say.innerHTML = md(s.msg); $('.msg .n').textContent = `${bn(i + 1)} / ${bn(steps.length)}`; seek.value = i; seek.max = steps.length - 1;
    const nw = Object.fromEntries(s.vars); $('.vars').innerHTML = s.vars.map(([k, v]) => `<span class="${old[k] !== v ? 'ch' : ''}"><b>${esc(k)} =</b> ${esc(v === '' ? '""' : v)}</span>`).join(''); old = nw; btn();
  };
  const stop = () => { playing = false; clearTimeout(timer); btn(); };
  const loop = () => { clearTimeout(timer); if (!playing) return; timer = setTimeout(() => { if (i >= steps.length - 1) return stop(); step(1); if (!asking) loop(); }, wait()); };
  const step = (k) => {
    const j = clamp(i + k, 0, steps.length - 1); if (j === i) { if (asking) draw(0); return; }
    const a = steps[j].ask;
    if (k === 1 && a && $('#qz').checked && !asking) {
      asking = true; clearTimeout(timer);
      say.innerHTML = `<div class="ask"><p>🤔 ${md(a.q)}</p>${a.opts.map((o, q) => `<button class="btn" data-o="${q}">${esc(o)}</button>`).join('')}</div>`; btn();
      say.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const ok = +b.dataset.o === a.a; say.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (+x.dataset.o === a.a) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); $('p', say).textContent = ok ? 'ঠিক ধরেছ! 🎉' : 'হয়নি, দেখো কেন…'; timer = setTimeout(() => { i = j; draw(450); loop(); }, ok ? 800 : 1300); });
      return;
    }
    i = j; draw(Math.min(520, (SPEED[spd.value] || 1500) * 0.7));
  };
  const load = (input) => { const s = build(d, input); stop(); const c = src(input); $('.codebox pre>div').innerHTML = c.html; tag = c.tag; lines = [...main.querySelectorAll('.ln')]; pre.scrollTop = 0; st.m.forEach((e) => e.g.remove()); st.m.clear(); steps = s; i = 0; old = {}; st.size(steps); $('#qzl').hidden = !steps.some((q) => q.ask); draw(0); };
  const read = () => { if (d.real) return { data: form.elements.data.value }; if (d.isSql) return { sql: form.elements.sql.value.trim() }; const r = {}; for (const k in d.in) r[k] = readInput(d, k, form.elements[k].value); return r; };
  const guard = (f) => { try { err.textContent = ''; f(); } catch (e) { err.textContent = d.real && e?.message && !/[ঀ-৿]/.test(e.message) ? 'ডেটায় কোথাও ভুল আছে (' + e.message + ')। কমা, উদ্ধৃতি চিহ্ন আর ব্র্যাকেটগুলো দেখো।' : typeof e === 'string' ? e : /[ঀ-৿]/.test(e.message) ? e.message : 'এই ইনপুটে চালানো গেলো না। উদাহরণটার মতো করে দাও।'; } };
  const play = () => { if (playing) return stop(); if (i >= steps.length - 1) { i = 0; draw(300); } if (asking) return; playing = true; btn(); step(1); if (!asking) loop(); };
  const man = (k) => { stop(); step(k); };
  $('#play').onclick = play; $('#fwd').onclick = () => man(1); $('#back').onclick = () => asking ? (stop(), draw(0)) : man(-1); $('#first').onclick = () => { stop(); i = 0; draw(300); };
  seek.oninput = () => { stop(); i = +seek.value; draw(250); };
  spd.onchange = () => { store.set('spd', spd.value); loop(); }; $('#qz').onchange = (e) => store.set('qz', e.target.checked);
  form.onchange = (e) => { if (bar || d.opts?.[e.target.name]) guard(() => { load(read()); play(); }); };
  form.onsubmit = (e) => { e.preventDefault(); guard(() => { load(read()); play(); $('.left').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }); };
  const fill = (v) => { for (const k in v) form.elements[k].value = toText(v[k]); guard(() => load(v)); };
  if ($('#rnd')) $('#rnd').onclick = () => fill(randomInput(d)); if ($('#rst')) $('#rst').onclick = () => fill(d.in);
  const got = $('#got'), gl = () => { const y = done.has(d.id); got.textContent = y ? '✓ বুঝেছি' : 'বুঝেছি বলে দাগ দাও'; got.classList.toggle('right', y); got.setAttribute('aria-pressed', y); };
  got.onclick = () => { done.has(d.id) ? done.delete(d.id) : done.add(d.id); store.set('done', [...done]); gl(); toc(d.id); }; gl();
  const key = (e) => { if (e.target.closest('input,select,textarea,button,a') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { e.preventDefault(); play(); } else if (e.key === 'ArrowRight') { e.preventDefault(); man(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); man(-1); } };
  document.addEventListener('keydown', key);
  const offLive = d.live ? wireLive(d) : () => {};
  cleanup = () => { clearTimeout(timer); cancelAnimationFrame(st.raf); document.removeEventListener('keydown', key); offLive(); };
  load(d.in);
}

/* ---------- debounce / throttle: হাতে-কলমে ---------- */
const livePad = (d) => `<h2 style="margin-top:14px">হাতে পরীক্ষা করো</h2><button type="button" class="pad" id="pad"><span>এখানে মাউস বা আঙুল ঘোরাও, অথবা দ্রুত চাপো<br>(wait = ৫০০ms)</span></button><p>ডাক: <b id="nc">০</b></p><div class="track" id="tc"></div><p style="margin-top:8px">${d.live} এর পর fn চললো: <b id="nf">০</b></p><div class="track f" id="tf"></div>`;
function wireLive(d) {
  let a = 0, b = 0, t0 = 0; const tick = (el) => { const x = ((performance.now() - t0) / 6000) * 100; const m = document.createElement('i'); m.style.left = x + '%'; el.append(m); };
  const fn = () => { $('#nf').textContent = bn(++b); tick($('#tf')); }, W = 500; let t = null, last = -Infinity;
  const call = d.live === 'debounce' ? () => { clearTimeout(t); t = setTimeout(fn, W); } : () => { const now = performance.now(), rem = W - (now - last); if (rem <= 0) { clearTimeout(t); t = null; last = now; fn(); } else if (!t) t = setTimeout(() => { last = performance.now(); t = null; fn(); }, rem); };
  const hit = () => { const now = performance.now(); if (!t0 || now - t0 > 5400) { t0 = now; $('#tc').textContent = ''; $('#tf').textContent = ''; } $('#nc').textContent = bn(++a); tick($('#tc')); call(); };
  let lm = 0; const pad = $('#pad'); pad.onpointermove = () => { const n = performance.now(); if (n - lm > 50) { lm = n; hit(); } }; pad.onclick = hit;
  return () => clearTimeout(t);
}

/* ---------- খেলা: DSA তে প্যাটার্ন, Frontend এ আউটপুট ---------- */
function quiz() {
  const fe = bk !== 'dsa', sh = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const qs = sh(fe ? (bk === 'sql' ? DS.quizSql : DS.quizFe) : DS.quiz.map(([q, a, id, w]) => ({ q, a, id, w }))); let n = 0, ok = 0;
  const ask = () => {
    if (n === qs.length) { main.innerHTML = `<div class="quiz"><h1>খেলা শেষ!</h1><p class="q">${bn(qs.length)}টার মধ্যে ${bn(ok)}টা ঠিক।</p><p>যেগুলো ভুল হয়েছে সেগুলোর অ্যানিমেশন আরেকবার দেখে আবার খেলো।</p><button class="btn pri" id="re">আবার খেলি</button></div>`; $('#re').onclick = quiz; return; }
    const { q, code, a, id, w } = qs[n];
    main.innerHTML = `<div class="quiz"><div class="hd"><span class="crumb">চ্যাপ্টার ${bn(B().quizCh)}</span><h1>${bk === 'sql' ? 'কী উত্তর আসবে?' : fe ? 'কী ছাপা হবে?' : 'কোন প্যাটার্ন লাগবে?'}</h1></div><p>${fe ? 'মনে মনে কোডটা চালাও, তারপর উত্তর দাও।' : 'প্রশ্নের কিছু শব্দই বলে দেয় কোন কৌশল লাগবে। সেটা ধরতে পারলেই অর্ধেক কাজ শেষ।'}</p><section class="card"><span class="crumb">${bn(n + 1)} / ${bn(qs.length)}, ঠিক ${bn(ok)}</span>${fe ? `<div class="codebox qc"><pre tabindex="0"><div>${parseCode(code, bk === 'sql' ? 'sql' : '').html}</div></pre></div>` : `<p class="q">${md(q)}</p>`}<div class="opts">${sh([a, ...w]).map((o) => `<button class="btn">${esc(o)}</button>`).join('')}</div><div class="fb" aria-live="polite"></div></section></div>`;
    main.querySelectorAll('.opts .btn').forEach((b) => b.onclick = () => { const y = b.textContent === a; if (y) ok++; main.querySelectorAll('.opts .btn').forEach((x) => { x.disabled = true; if (x.textContent === a) x.classList.add('right'); }); if (!y) b.classList.add('wrong'); $('.fb').innerHTML = `<p>${y ? 'একদম ঠিক! 🎉' : `এটা হবে <b>${esc(a)}</b>।`} <a href="#/${id}">অ্যানিমেশনটা দেখো: ${esc(byId[id].t)}</a></p><button class="btn pri" id="nx">পরের প্রশ্ন</button>`; $('#nx').onclick = () => { n++; ask(); }; $('#nx').focus(); });
  }; ask();
}

/* ---------- রাউটার ---------- */
function route() {
  cleanup(); cleanup = () => {}; const [id, sub] = decodeURIComponent(location.hash.slice(2)).split('/'), d = byId[id], real = d && sub === 'real' && REAL[id];
  const want = d ? d.book || 'dsa' : Object.keys(BOOKS).find((k) => k === id || BOOKS[k].quizId === id); if (want && want !== bk) { bk = want; $('#q').value = ''; }
  store.set('book', bk); $('#book').value = bk; $('#q').placeholder = B().hint;
  toc(id); $('#side').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
  document.title = d ? (real ? REAL[id].t : d.t) : B().name + ' | দেখে শেখা';
  real ? demo(realDemo(d), d) : d ? demo(d) : id === B().quizId ? quiz() : home();
  const c = $('#toc .cur'); if (c) { const s = $('#side'), y = c.offsetTop; if (y < s.scrollTop + 60 || y > s.scrollTop + s.clientHeight - 60) s.scrollTop = y - s.clientHeight / 2; }
}
$('#q').oninput = () => toc(decodeURIComponent(location.hash.slice(2)).split('/')[0]);
$('#book').onchange = (e) => { location.hash = '#/' + e.target.value; };
$('#menu').onclick = () => { const o = $('#side').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); };
const setT = (t) => { document.documentElement.dataset.t = t; $('#theme').textContent = t === 'dark' ? '☀️' : '🌙'; };
setT(store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => { const t = document.documentElement.dataset.t === 'dark' ? 'light' : 'dark'; setT(t); store.set('theme', t); };
addEventListener('hashchange', route); route();
