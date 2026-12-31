/* app.js — পেজ, প্লেয়ার, ইনপুট, অগ্রগতি */
const $ = (s, r = document) => r.querySelector(s), main = $('#main');
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('dsa-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('dsa-' + k, JSON.stringify(v)); } catch { /* প্রাইভেট মোড */ } }, del(k) { try { localStorage.removeItem('dsa-' + k); } catch { /* প্রাইভেট মোড */ } } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const md = (s) => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const done = new Set(store.get('done', []));
addEventListener('storage', (e) => { if (e.key === 'dsa-done') { done.clear(); store.get('done', []).forEach((x) => done.add(x)); } }); // অন্য ট্যাবের সাথে মিল রাখা
const byId = Object.fromEntries(DS.demos.map((d) => [d.id, d]));
/* দুইটা বই: উপরের ড্রপডাউন দিয়ে বদলায়। একটা খোলা থাকলে অন্যটার কিছুই দেখা যায় না। */
const BOOKS = {
  dsa: { name: 'DS & Algo', parts: DS.parts, chapters: DS.chapters, quizCh: 30, quizId: 'pattern', quizTxt: 'প্রশ্ন শুনে প্যাটার্ন চেনার খেলা', hint: 'খোঁজো: stack, tree, twoSum…',
    h1: 'মুখস্থ নয়, চোখে দেখে বোঝো', p: 'কোডিংয়ের কঠিন জিনিসগুলো এখানে গল্প আর ছবিতে। ▶ চাপো, দেখো কোডের কোন লাইন চলছে আর ছবিতে কী বদলাচ্ছে। তারপর 🎮 “তুমি চালাও” মোডে নিজেই পরের ধাপ ধরো, 🐞 লুকানো বাগ খোঁজো, 🏁 দুই ফাংশনের দৌড় লাগাও। নিচে দাগ দেওয়া নতুন শব্দে ট্যাপ করলেই সহজ মানে দেখবে।', hero: ['quick-sort', { a: [6, 3, 8, 1, 7, 2, 5, 4] }] },
  fe: { name: 'Frontend & JavaScript', parts: DS.partsFe, chapters: DS.chaptersFe, quizCh: 23, quizId: 'fe-quiz', quizTxt: 'কোড দেখে আউটপুট বলার খেলা', hint: 'খোঁজো: closure, flexbox, useEffect…',
    h1: 'ব্রাউজারের ভেতরে কী চলে, দেখে নাও', p: 'ওয়েবসাইটের পর্দার আড়ালে কী চলে, সব চোখের সামনে নড়বে: closure এর ব্যাগ, event loop এর লাইন, React এর রেন্ডার, CSS এর বাক্স। ▶ চাপো, অপশন বদলাও, আর দেখো কী বদলায়। অচেনা শব্দে ট্যাপ করলেই সহজ মানে।', hero: ['fe-event-loop', {}] },
  sql: { name: 'SQL ডাটাবেস', parts: DS.partsSql, chapters: DS.chaptersSql, quizCh: 42, quizId: 'sql-quiz', quizTxt: 'Query দেখে উত্তর বলার খেলা', hint: 'খোঁজো: join, index, null…',
    h1: 'Query চালাও, টেবিল নড়তে দেখো', p: 'ডাটাবেস মানে অনেকগুলো ছক (টেবিল)। প্রশ্ন (query) করলে কোন সারি থাকে আর কোনটা বাদ যায়, ধাপে ধাপে চোখের সামনে দেখো। নিজের প্রশ্ন লিখেও চালাতে পারো, কিছুই ইনস্টল করতে হবে না।', hero: ['sql-group-by', null] },
};
for (const [k, b] of Object.entries(BOOKS)) b.demos = b.parts.flatMap(([, x, y]) => DS.demos.filter((d) => (d.book || 'dsa') === k && d.ch >= x && d.ch <= y).sort((p, q) => p.ch - q.ch));
let bk = BOOKS[store.get('book')] || QA.has(store.get('book')) ? store.get('book') : 'dsa';
const B = () => BOOKS[bk] || BOOKS.dsa, /* প্রশ্ন-উত্তরের বই খোলা থাকলে অ্যানিমেশনের জায়গায় DS & Algo */ doneIn = () => B().demos.filter((d) => done.has(d.id)).length;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let cleanup = () => {};
const G = (html) => typeof Extras !== 'undefined' ? Extras.gloss(html) : html; G.ext = typeof Extras !== 'undefined'; // নতুন শব্দে ট্যাপ করলে সহজ মানে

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
  const num = (x) => { if (!Number.isInteger(x) || Math.abs(x) > 9999) throw `${k}: দশমিক ছাড়া সংখ্যা দাও (−৯৯৯৯ থেকে ৯৯৯৯)।`; };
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
  $('#toc').innerHTML = `<a class="home-l" href="#/">🏠 হোম: কীভাবে পড়বে, সব টপিক</a>` + (h || '<p style="padding:8px;color:var(--soft)">কিছু পাওয়া গেলো না। অন্য শব্দ দিয়ে খোঁজো।</p>');
  $('#prog').textContent = `বুঝেছি ${bn(doneIn())} / ${bn(B().demos.length)}`;
}

/* ---------- হোম: পরিচিতি, কীভাবে পড়বে, কী করা যায়, সব টপিক ---------- */
const SUBJ = {
  dsa: ['🧠', 'সমস্যা সমাধানের কৌশল: array, hash map, sorting, tree, graph, DP। প্রোগ্রামিং আর ইন্টারভিউয়ের মূল ভিত্তি।'],
  fe: ['🎨', 'ওয়েবসাইট কীভাবে কাজ করে: HTML, CSS, JavaScript এর ভেতরের রহস্য, আর React।'],
  sql: ['🗄️', 'ডেটা জমা রাখা আর খুঁজে বের করা: টেবিল, query, JOIN, index।'],
};
const STEPS = [
  ['গল্পটা পড়ো', 'প্রতিটা টপিক শুরু হয় ছোট একটা গল্প দিয়ে। আগে বোঝো সমস্যাটা কী।'],
  ['▶ চালিয়ে দেখো', 'ধাপে ধাপে দেখো কোডের কোন লাইন চলছে আর ছবিতে কী বদলাচ্ছে। আটকে গেলে ◀ দিয়ে পিছিয়ে যাও।'],
  ['মূল কথা মনে রাখো', '“💡 মনে রাখো” বাক্সে পুরো টপিকের আসল বুদ্ধিটা এক-দুই লাইনে লেখা।'],
  ['নিজে করে দেখো', '🎮 তুমি চালাও খেলো, বা নিজের সংখ্যা বসিয়ে চালাও। নিজে করলেই সবচেয়ে ভালো মনে থাকে।'],
  ['দাগ দাও, সামনে যাও', 'বুঝে গেলে “বুঝেছি” চাপো, তারপর পরের টপিক। চ্যাপ্টারের বৃত্ত ভরতে থাকবে।'],
];
const FEATS = [
  ['▶', 'চলন্ত ছবি আর কোড', 'কোডের প্রতিটা লাইন চলার সাথে সাথে ছবিতে কী বদলায়, পাশাপাশি দেখো।', 'প্রতিটা টপিকে'],
  ['🎮', 'তুমি চালাও', 'পরের ধাপে ছবির কোন ঘরটা বদলাবে, আন্দাজ করে ট্যাপ করো। ঠিক হলে ⭐ পাবে।', 'টপিকের নিচে, “নিজে করে দেখো” তে'],
  ['✋', 'নিজের ইনপুট', 'বার টেনে, গ্রাফ এঁকে বা নিজের সংখ্যা লিখে চালাও। দেখো ফাংশনটা কী করে।', 'টপিকের নিচে, “নিজে করে দেখো” তে'],
  ['📈', 'কত দ্রুত?', 'ফাংশনটা ছোট থেকে বড় ইনপুটে চালিয়ে ধাপ গুনে গ্রাফ আঁকে। Big-O চোখের সামনে।', 'DS & Algo এর টপিকে'],
  ['🏁', 'দৌড়', 'একই ইনপুটে দুইটা ফাংশন পাশাপাশি চলে। কে কম ধাপে শেষ করে?', 'Sorting, Two Sum, Search এ জমে'],
  ['🐞', 'বাগ খোঁজো', 'কোডে একটা ভুল লুকানো। অ্যানিমেশন দেখে ভুল লাইনটা ধরো।', '🐞 চিহ্ন দেওয়া টপিকে'],
  ['🌍', 'বাস্তবে', 'এই কৌশল দিয়ে আসল অ্যাপে কী বানানো হয়, চালিয়ে দেখো।', 'DS & Algo টপিকের উপরের ট্যাবে'],
  ['🧩', 'কুইজ খেলা', 'প্রশ্ন দেখে কৌশল চেনা, বা কোড দেখে উত্তর বলা।', 'প্রতিটা বিষয়ের শেষ চ্যাপ্টারে'],
  ['📖', 'শব্দের মানে', 'নিচে দাগ দেওয়া ইংরেজি শব্দে ট্যাপ করলে সহজ বাংলায় মানে দেখাবে।', 'গল্প আর ধাপের লেখায়'],
  ['🎬', 'ভিডিও বানাও', 'যেকোনো অ্যানিমেশনকে Shorts বা Reels এর মতো খাড়া ভিডিও বানিয়ে নামাও।', 'টপিকের নিচে, “নিজে করে দেখো” তে'],
  ['⚙︎', 'শব্দ আর লাইন গোনা', 'প্রতি ধাপে ছোট্ট সুর, আর কোন লাইন কতবার চললো তার রঙ।', 'প্লেয়ারের ⚙︎ বোতামে'],
  ['🔥', 'স্ট্রিক আর পয়েন্ট', 'প্রতিদিন একটু করে শিখলে স্ট্রিক বাড়ে, খেলায় জিতলে ⭐ পয়েন্ট।', 'এই পাতার উপরে'],
  ['🔁', 'আজকের ঝালাই', 'যে প্রশ্ন পারোনি, সেটা ১, ৩, ৭ আর ২১ দিন পর নিজে থেকে ফিরে আসে। ভুলে যাওয়ার ঠিক আগে আগে।', 'এই পাতার উপরে'],
  ['🎤', 'Mock interview', 'পদ আর সময় বাছো, ঘড়ি ধরে প্রশ্ন আসবে। শেষে দেখবে কোন অধ্যায়ে তুমি দুর্বল।', 'এই পাতার উপরে'],
  ['📝', 'নোট খাতা', 'পড়তে পড়তে যা মনে হলো, নিজের ভাষায় লিখে রাখো। যে পাতায় লিখলে, নোটটা সেই পাতার সাথেই থাকে।', 'উপরের বারের 📝 বোতামে, আর প্রতিটা প্রশ্নের নিচে'],
];
const ring = (f, label) => { const C = 2 * Math.PI * 15; return `<svg class="ring" viewBox="0 0 38 38" aria-hidden="true"><circle class="bg" cx="19" cy="19" r="15"/><circle class="fg" cx="19" cy="19" r="15" stroke-dasharray="${(C * f).toFixed(1)} ${C.toFixed(1)}"/><text x="19" y="19">${label}</text></svg>`; };
function landing(scrollAll) {
  const last = byId[store.get('last-' + bk)], first = B().demos[0], go = last || first, X = typeof Extras !== 'undefined' ? Extras : null;
  const total = Object.values(BOOKS).reduce((a, b) => a + b.demos.filter((d) => done.has(d.id)).length, 0), xp = X ? X.XP.get() : 0, streak = X ? X.XP.streak() : 0, daily = X && X.daily();
  const lastCh = last?.ch, b = B();
  main.innerHTML = `<div class="page land">
  <section class="hero2"><div><h1>কোডিং মুখস্থ না করে, চোখে দেখে বোঝো</h1>
    <p class="lead">প্রতিটা টপিকে একটা ছোট গল্প, একটা চলন্ত ছবি আর আসল কোড। ▶ চাপলেই দেখবে কোডের কোন লাইন চলছে আর ছবিতে কী বদলাচ্ছে। একদম নতুনরাও শুরু করতে পারো, কিছু ইনস্টল করতে হয় না।</p>
    <div class="cta"><a class="btn pri" href="#/${go.id}">${last ? 'যেখানে ছিলে, সেখান থেকে শুরু' : 'প্রথম টপিক দিয়ে শুরু করো'}</a>${daily && !daily.done ? `<a class="btn" href="#/${daily.pick.id}/drive">🎯 আজকের চ্যালেঞ্জ</a>` : '<button class="btn" data-to="how">কীভাবে পড়বে?</button>'}</div>
    ${total || xp ? `<p class="stats"><span><b>${bn(streak)}</b>দিনের স্ট্রিক 🔥</span><span><b>${bn(xp)}</b>পয়েন্ট ⭐</span><span><b>${bn(total)}</b>টা টপিক বুঝেছি ✓</span></p>` : ''}</div>
    <div class="stage"><svg role="img" aria-label="Quick Sort এর অ্যানিমেশন"></svg></div></section>
  ${Practice.homeCards()}
  <section class="blk"><h2>কী শিখবে</h2><p class="sub">তিনটা বিষয়। যেকোনোটা দিয়ে শুরু করা যায়, তবে নতুন হলে DS & Algo এর প্রথম চ্যাপ্টারগুলো দিয়ে শুরু করাই সবচেয়ে সহজ।</p>
    <div class="subjects">${Object.entries(BOOKS).map(([k, o]) => { const dn = o.demos.filter((d) => done.has(d.id)).length; return `<a class="subj" href="#/${k}"><span class="ic">${SUBJ[k][0]}</span><h3>${o.name}</h3><p>${SUBJ[k][1]}</p><small>${bn(o.chapters.length - 1)}টা চ্যাপ্টার, ${bn(o.demos.length)}টা টপিক${dn ? `, ${bn(dn)}টা শেষ` : ''}</small><span class="bar"><i style="width:${(100 * dn / o.demos.length).toFixed(1)}%"></i></span><span class="go">টপিকগুলো দেখো</span></a>`; }).join('')}</div></section>
  <section class="blk"><h2>ইন্টারভিউ প্রস্তুতি</h2><p class="sub">প্রশ্ন আর উত্তর, লেভেল ধরে সাজানো। পড়ো, মুখে উত্তর দাও, তারপর “জানি” বা “আবার দেখবো” দাগ দাও।</p>
    <div class="subjects">${LIBRARY.filter((o) => o.kind === 'qa').map((o) => { const n = store.get('qa-count-' + o.id, 0), dn = QA.known(o.id); return `<a class="subj" href="#/${o.id}"><span class="ic">${o.icon}</span><h3>${esc(o.name)}</h3><p>${o.desc}</p><small>${n ? `${bn(n)}টা প্রশ্ন${dn ? `, ${bn(dn)}টা জানি` : ''}` : 'প্রথমবার খুললে প্রশ্নগুলো আসবে'}</small><span class="bar"><i style="width:${n ? (100 * dn / n).toFixed(1) : 0}%"></i></span><span class="go">প্রশ্নগুলো দেখো</span></a>`; }).join('')}</div></section>
  <section class="blk" id="how"><h2>কীভাবে পড়বে</h2><p class="sub">প্রতিটা টপিক এই পাঁচ ধাপে পড়ো। দিনে ২–৩টা টপিকই যথেষ্ট, তাড়াহুড়ার দরকার নেই।</p>
    <ol class="steps">${STEPS.map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ol>
    <p class="keys">কিবোর্ড: <kbd>Space</kbd> চালাও বা থামাও, <kbd>←</kbd> <kbd>→</kbd> এক ধাপ পেছনে বা সামনে।</p></section>
  <section class="blk"><h2>এখানে কী কী করা যায়</h2><p class="sub">শুধু দেখা না, খেলা আর পরীক্ষাও। কোনটা কোথায় পাবে, নিচে লেখা আছে।</p>
    <div class="feats">${FEATS.map(([ic, h, p, w]) => `<div class="feat"><span class="ic" aria-hidden="true">${ic}</span><h3>${h}</h3><p>${p}</p><small>${w}</small></div>`).join('')}</div></section>
  <section class="blk" id="all"><div class="blkh"><div><h2>সব টপিক</h2><p class="sub" style="margin-bottom:0">চ্যাপ্টারের ক্রমে সাজানো। সবুজ বৃত্ত যত ভরবে, তত বেশি শেষ করেছ।</p></div>
    <nav class="seg2" role="tablist" aria-label="বিষয়">${Object.entries(BOOKS).map(([k, o]) => `<button role="tab" data-bk="${k}" aria-selected="${k === bk}">${o.name}</button>`).join('')}</nav></div>
    ${b.parts.map(([pn, x, y]) => `<h3 class="part">${pn}</h3><div class="chs">${b.chapters.filter(([n]) => n >= x && n <= y).map(([n, name]) => { const ds = b.demos.filter((d) => d.ch === n), dn = ds.filter((d) => done.has(d.id)).length, quizCh = n === b.quizCh;
      return `<section class="chc${n === lastCh ? ' here' : ''}"><div class="chh">${ring(quizCh ? 0 : dn / Math.max(1, ds.length), bn(n))}<h3>${name}<small>${quizCh ? 'শেষের খেলা' : `${bn(dn)} / ${bn(ds.length)} শেষ`}${n === lastCh ? ', এখানে আছো' : ''}</small></h3></div><ul>${quizCh ? `<li><a href="#/${b.quizId}">${b.quizTxt}</a></li>` : ds.map((d) => `<li><a href="#/${d.id}" class="${done.has(d.id) ? 'done' : ''}">${esc(d.t)}</a></li>`).join('')}</ul></section>`; }).join('')}</div>`).join('')}</section></div>`;
  main.querySelectorAll('[data-to]').forEach((x) => x.onclick = () => $('#' + x.dataset.to).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
  main.querySelectorAll('[data-bk]').forEach((x) => x.onclick = () => { location.hash = '#/' + x.dataset.bk; });
  const hd = byId['quick-sort'], st = new Stage($('.hero2 svg')), steps = build(hd, { a: [6, 3, 8, 1, 7, 2, 5, 4] }); st.size(steps); let i = 0; st.go(steps[0].prims, 0);
  if (!calm) { const t = setInterval(() => { i = (i + 1) % steps.length; st.go(steps[i].prims, 420); }, 800); cleanup = () => clearInterval(t); }
  if (scrollAll) requestAnimationFrame(() => $('#all').scrollIntoView());
}

/* ---------- প্লেয়ার ---------- */
const NEED = {
  list: '<p class="need"><code>toList([...])</code> অ্যারে থেকে linked list বানায়। প্রতি নোডে <code>v</code> = value, <code>next</code> = পরের জন।</p>',
  clock: '<p class="need"><code>now()</code> = এখন কত সময়। <code>at(ms, fn)</code> = ঠিক ওই সময়ে ইউজার কিছু করলো। ঘড়িটা এখানে দ্রুত চলে।</p>',
  heap: '<p class="need"><code>Heap</code> এর ভেতরে কী হয়: <a href="#/heap-push">push</a>, <a href="#/heap-pop">pop</a></p>',
  node: '<p class="need"><code>ListNode(val, next)</code> মানে একটা মান আর পরের জনের ঠিকানা।</p>',
  tree: '<p class="need"><code>TreeNode(val, left, right)</code> মানে একটা মান আর দুইটা child।</p>',
};
/* শুধু অপশন থাকলে ছবির উপরেই বোতাম */
const optBar = (d) => `<form class="inp opt">${Object.entries(d.opts).map(([k, os]) => os.length > 4 ? `<label class="os"><span>${k}</span><select name="${k}">${os.map((o) => `<option ${o === d.in[k] ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>` : `<fieldset><legend>${k}</legend>${os.map((o) => `<label class="seg"><input type="radio" name="${k}" value="${esc(o)}" ${o === d.in[k] ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`).join('')}</form>`;
const SPEED = { '0.5': 2600, '1': 1500, '2': 750, '4': 330 };
function demo(d, base = d, opt = {}) {
  const src = (inp) => parseCode(typeof d.code === 'function' ? d.code(inp) : d.code, d.lang), L0 = B().demos, idx = L0.indexOf(base), prev = L0[idx - 1], next = L0[idx + 1], ch = B().chapters.find(([n]) => n === d.ch);
  store.set('last-' + bk, d.id); const keys = Object.keys(d.in), bar = onlyOpts(d), say1 = d.say ? `<h2 style="margin-top:12px">ইন্টারভিউতে এক লাইনে</h2><p>${md(d.say)}</p>` : '';
  const hasIn = keys.length && !bar, inTitle = d.real ? 'ডেটা বদলাও' : d.isSql ? 'Query বদলাও' : 'নিজের ইনপুট';
  const inputPane = hasIn ? `<div class="pp" data-pane="input" hidden><p class="pnote">${d.real ? 'নিচের ডেটায় নাম, দাম, সংখ্যা যা খুশি বদলাও, তারপর চালাও। অ্যানিমেশন নতুন ডেটা দিয়ে আবার চলবে।' : d.isSql ? 'নিজের Query লিখে চালাও। প্রতিবার টেবিলগুলো নতুন করে আসে, তাই ভয় নেই, কিছু নষ্ট হবে না।' : 'নিজের সংখ্যা বা শব্দ বসিয়ে চালাও। দেখো তোমার ইনপুটে ফাংশনটা কী করে।'}</p><div class="hand"></div><form class="inp">${d.real ? `<label class="full"><textarea aria-label="ডেটা" name="data" rows="${Math.min(12, d.in.data.split('\n').length + 1)}" spellcheck="false">${esc(d.in.data)}</textarea></label>` : d.isSql ? `<label class="full"><textarea aria-label="Query" name="sql" rows="${Math.min(14, d.in.sql.split('\n').length + 1)}" spellcheck="false">${esc(d.in.sql)}</textarea></label><p class="schema">${Object.entries((d.db || sqlDB)()).map(([t, q]) => `<span><b>${t}</b> (${q.cols.join(', ')})</span>`).join('')}</p>` : Object.entries(d.in).map(([k, v]) => `<label class="${typeof v === 'number' || typeof v === 'boolean' ? 'sm' : toText(v).length > 16 ? 'lg' : ''}">${k}${d.opts?.[k] ? `<select name="${k}">${d.opts[k].map((o) => `<option ${o === v ? 'selected' : ''}>${o}</option>`).join('')}</select>` : `<input name="${k}" value="${esc(toText(v))}" autocomplete="off" spellcheck="false">`}</label>`).join('')}<button class="btn pri">চালাও</button>${canRand(d) ? '<button type="button" class="btn" id="rnd">🎲 এলোমেলো</button>' : ''}<button type="button" class="btn" id="rst">আগেরটা</button></form><p class="err" role="alert"></p>${d.live ? livePad(d) : ''}</div>` : '';
  main.innerHTML = `<div class="page"><header class="dh"><div><p class="crumb"><a href="#/${bk}">${esc(B().name)}</a> / চ্যাপ্টার ${bn(d.ch)}: ${ch[1]}</p><h1>${esc(d.t)}</h1></div>
  ${REAL[d.id] ? `<nav class="seg2" aria-label="কোন অংশ"><a href="#/${d.id}" ${d.real ? '' : 'aria-current="page"'}>📘 মূল ধারণা</a><a href="#/${d.id}/real" ${d.real ? 'aria-current="page"' : ''}>🌍 বাস্তবে</a></nav>` : ''}</header>
  <p class="story">${G(md(d.story))}</p>
  <section class="player" aria-label="অ্যানিমেশন আর কোড"><div class="left">${bar ? optBar(d) : ''}<div class="stage"><svg role="img" aria-label="${esc(d.t)}"></svg></div>
    <div class="msg"><span class="n"></span><div id="say" aria-live="polite"></div></div>
    <div class="ctl"><button class="ib2" id="first" aria-label="শুরুতে যাও" title="শুরুতে যাও">⏮</button><button class="ib2" id="back" aria-label="আগের ধাপ" title="আগের ধাপ (←)">◀</button><button class="btn pri play" id="play"></button><button class="ib2" id="fwd" aria-label="পরের ধাপ" title="পরের ধাপ (→)">▶</button><input type="range" id="seek" min="0" value="0" aria-label="কোন ধাপ">
      <select id="spd" aria-label="গতি" title="গতি"><option value="0.5">ধীরে</option><option value="1">স্বাভাবিক গতি</option><option value="2">দ্রুত</option><option value="4">খুব দ্রুত</option></select>
      <div class="more"><button class="ib2" id="gear" aria-label="আরও সেটিং" aria-expanded="false" aria-controls="menu2" title="আরও সেটিং">⚙︎</button><div class="menu" id="menu2" hidden>
        <label class="tg"><span>🔊 প্রতি ধাপে শব্দ</span><input type="checkbox" id="snd"></label>
        <label class="tg"><span>🔥 কোন লাইন কতবার চললো</span><input type="checkbox" id="heat"></label>
        <label class="tg" id="qzl"><span>🤔 আগে আমাকে জিজ্ঞেস করো</span><input type="checkbox" id="qz"></label>
        <p class="mh">ছবির রঙের মানে</p><div class="leg"><span><i style="background:var(--on);border-color:var(--onb)"></i>এখন দেখছি</span><span><i style="background:var(--ok);border-color:var(--okb)"></i>মিলেছে / শেষ</span><span><i style="background:var(--a);border-color:var(--ab)"></i>কাজে আছে</span><span><i style="background:var(--no);border-color:var(--nob)"></i>বাদ / মেলেনি</span><span><i style="background:var(--dim);border-color:var(--line2)"></i>দেখা শেষ</span></div></div></div></div></div>
    <div class="codebox${d.real || d.lang ? ' wrap' : ''}"><pre tabindex="0" aria-label="কোড"><div></div></pre>${NEED[d.pre] || ''}<div class="vars"></div></div></section>
  <section class="keep"><h2>${d.real ? 'আরও কোথায় কাজে লাগে' : '💡 মনে রাখো'}</h2><p>${G(md(d.tip))}</p>${d.say ? `<h3>ইন্টারভিউতে এক লাইনে</h3><p>${md(d.say)}</p>` : ''}${d.big || d.lc ? `<div class="meta">${d.big ? `<span class="chip">সময় <b>${esc(d.big[0])}</b></span>${d.big[1] ? `<span class="chip">বাড়তি জায়গা <b>${esc(d.big[1])}</b></span>` : ''}` : ''}${d.lc ? `<a href="https://leetcode.com/problems/${d.lc}/" target="_blank" rel="noopener">LeetCode এ নিজে করে দেখো ↗</a>` : ''}</div>` : ''}</section>
  <section class="practice" aria-label="নিজে করে দেখো"><h2 class="ph">নিজে করে দেখো</h2><p class="phs">দেখা শেষ? এবার হাতে-কলমে। নিচের যেকোনো একটা বেছে নাও।</p><nav class="ptabs" role="tablist" aria-label="অনুশীলন"></nav><div class="pbody">${inputPane}</div></section>
  <nav class="foot" aria-label="আগে পরে">${prev ? `<a class="prev" href="#/${prev.id}${d.real ? '/real' : ''}"><small>◀ আগের টপিক</small>${esc(prev.t)}</a>` : ''}<span class="sp"></span><button class="btn" id="got" aria-pressed="false"></button>${next ? `<a class="btn pri next" href="#/${next.id}${d.real ? '/real' : ''}"><small>পরের টপিক ▶</small>${esc(next.t)}</a>` : `<a class="btn pri next" href="#/${B().quizId}"><small>শেষ ধাপ ▶</small>${B().quizTxt}</a>`}</nav></div>`;
  if (!G.ext) { const ip = $('[data-pane=input]', main); if (ip) ip.hidden = false; }

  const st = new Stage($('.stage svg', main)), pre = $('.codebox pre'), say = $('#say'), seek = $('#seek'), err = $('.err') || {}, form = $('form.inp') || {};
  let lines = [], tag = {}, steps = [], i = 0, playing = false, timer = 0, asking = false, old = {}, X = null, curIn = null, ctx = {};
  const spd = $('#spd'); spd.value = store.get('spd', '1'); $('#qz').checked = store.get('qz', false);
  const wait = () => { const b = SPEED[spd.value] || 1500; return b + Math.min(steps[i].msg.length * 14, 1600) * (b / 1500); };
  const btn = () => { $('#play').textContent = playing ? '⏸ থামাও' : i >= steps.length - 1 ? '↻ আবার' : '▶ চালাও'; $('#back').disabled = $('#first').disabled = i === 0 && !asking; $('#fwd').disabled = i >= steps.length - 1; };
  const draw = (ms) => {
    const s = steps[i]; asking = false; st.go(s.prims, calm ? 0 : ms); lines.forEach((l, q) => l.classList.toggle('cur', q === tag[s.tag]));
    const L = lines[tag[s.tag]]; if (L) { const t = L.offsetTop, h = pre.clientHeight; if (t < pre.scrollTop + 20 || t > pre.scrollTop + h - 50) pre.scrollTo({ top: t - h / 2, behavior: calm || !ms ? 'auto' : 'smooth' }); }
    say.innerHTML = G(md(s.msg)); $('.msg .n').textContent = `${bn(i + 1)} / ${bn(steps.length)}`; seek.value = i; seek.max = steps.length - 1;
    const nw = Object.fromEntries(s.vars); $('.vars').innerHTML = s.vars.map(([k, v]) => `<span class="${old[k] !== v ? 'ch' : ''}"><b>${esc(k)} =</b> ${esc(v === '' ? '""' : v)}</span>`).join(''); old = nw; btn(); if (X) X.step(ms);
  };
  const stop = () => { playing = false; clearTimeout(timer); btn(); };
  const loop = () => { clearTimeout(timer); if (!playing) return; timer = setTimeout(() => { if (i >= steps.length - 1) return stop(); step(1); if (!asking) loop(); }, wait()); };
  const step = (k) => {
    const j = clamp(i + k, 0, steps.length - 1); if (j === i) { if (asking) draw(0); return; }
    const a = steps[j].ask;
    if (k === 1 && a && $('#qz').checked && !asking && !ctx.driving) {
      asking = true; clearTimeout(timer);
      say.innerHTML = `<div class="ask"><p>🤔 ${md(a.q)}</p>${a.opts.map((o, q) => `<button class="btn" data-o="${q}">${esc(o)}</button>`).join('')}</div>`; btn();
      say.querySelectorAll('[data-o]').forEach((b) => b.onclick = () => { const ok = +b.dataset.o === a.a; if (X) Extras.Snd[ok ? 'good' : 'bad'](); say.querySelectorAll('[data-o]').forEach((x) => { x.disabled = true; if (+x.dataset.o === a.a) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); $('p', say).textContent = ok ? 'ঠিক ধরেছ! 🎉' : 'হয়নি, দেখো কেন…'; timer = setTimeout(() => { i = j; draw(450); loop(); }, ok ? 800 : 1300); });
      return;
    }
    i = j; draw(Math.min(520, (SPEED[spd.value] || 1500) * 0.7));
  };
  const load = (input) => { const s = build(d, input); curIn = structuredClone(input); stop(); const c = src(input); $('.codebox pre>div').innerHTML = c.html; tag = c.tag; lines = [...main.querySelectorAll('.ln')]; pre.scrollTop = 0; st.m.forEach((e) => e.g.remove()); st.m.clear(); steps = s; i = 0; old = {}; st.size(steps); $('#qzl').hidden = !steps.some((q) => q.ask); draw(0); if (X) X.load(); };
  const read = () => { if (d.real) return { data: form.elements.data.value }; if (d.isSql) return { sql: form.elements.sql.value.trim() }; const r = {}; for (const k in d.in) r[k] = readInput(d, k, form.elements[k].value); return r; };
  const guard = (f) => { try { err.textContent = ''; f(); } catch (e) { err.textContent = d.real && e?.message && !/[ঀ-৿]/.test(e.message) ? 'ডেটায় কোথাও ভুল আছে (' + e.message + ')। কমা, উদ্ধৃতি চিহ্ন আর ব্র্যাকেটগুলো দেখো।' : typeof e === 'string' ? e : /[ঀ-৿]/.test(e.message) ? e.message : 'এই ইনপুটে চালানো গেলো না। উদাহরণটার মতো করে দাও।'; } };
  const play = () => { if (playing) return stop(); if (i >= steps.length - 1) { i = 0; draw(300); } if (asking) return; playing = true; btn(); step(1); if (!asking) loop(); };
  const man = (k) => { stop(); step(k); };
  $('#play').onclick = play; $('#fwd').onclick = () => man(1); $('#back').onclick = () => asking ? (stop(), draw(0)) : man(-1); $('#first').onclick = () => { stop(); i = 0; draw(300); };
  seek.oninput = () => { stop(); i = +seek.value; draw(250); };
  const gear = $('#gear'), menu2 = $('#menu2'), closeMenu = (e) => { if (!e.target.closest('.more')) { menu2.hidden = true; gear.setAttribute('aria-expanded', 'false'); } };
  gear.onclick = () => { menu2.hidden = !menu2.hidden; gear.setAttribute('aria-expanded', !menu2.hidden); }; document.addEventListener('click', closeMenu);
  spd.onchange = () => { store.set('spd', spd.value); loop(); }; $('#qz').onchange = (e) => store.set('qz', e.target.checked);
  form.onchange = (e) => { if (bar || d.opts?.[e.target.name]) guard(() => { load(read()); play(); }); };
  form.onsubmit = (e) => { e.preventDefault(); guard(() => { load(read()); play(); $('.left').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); }); };
  const fill = (v) => { for (const k in v) form.elements[k].value = toText(v[k]); guard(() => load(v)); };
  if ($('#rnd')) $('#rnd').onclick = () => fill(randomInput(d)); if ($('#rst')) $('#rst').onclick = () => fill(d.in);
  const got = $('#got'), gl = () => { const y = done.has(d.id); got.textContent = y ? '✓ বুঝেছি' : 'বুঝেছি'; got.classList.toggle('right', y); got.setAttribute('aria-pressed', y); };
  got.onclick = () => { done.has(d.id) ? done.delete(d.id) : (done.add(d.id), typeof Extras !== 'undefined' && (Extras.XP.add(10), Extras.toast('✓ দারুণ! +১০ ⭐'))); store.set('done', [...done]); gl(); toc(d.id); }; gl();
  const key = (e) => { if (ctx.driving) return; if (e.target.closest('input,select,textarea,button,a,.gl') || e.metaKey || e.ctrlKey || e.altKey) return; if (e.key === ' ') { e.preventDefault(); play(); } else if (e.key === 'ArrowRight') { e.preventDefault(); man(1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); man(-1); } };
  document.addEventListener('keydown', key);
  const offLive = d.live ? wireLive(d) : () => {};
  ctx = { d, base, opt, main, st, svg: st.svg, say, get steps() { return steps; }, get i() { return i; }, get input() { return curIn; }, get lines() { return lines; }, get tag() { return tag; },
    go(j, ms = 450) { i = clamp(j, 0, steps.length - 1); draw(ms); }, stop, play,
    run(v) { guard(() => { if (form.elements) for (const k in v) if (form.elements[k]) form.elements[k].value = toText(v[k]); load(v); play(); }); } };
  X = typeof Extras !== 'undefined' ? Extras.mount(ctx) : null;
  cleanup = () => { clearTimeout(timer); cancelAnimationFrame(st.raf); document.removeEventListener('keydown', key); document.removeEventListener('click', closeMenu); offLive(); if (X) X.off(); };
  load(d.in); if (X) X.start();
}

/* ---------- debounce / throttle: হাতে-কলমে ---------- */
const livePad = (d) => `<h2 style="margin-top:14px">হাতে পরীক্ষা করো</h2><button type="button" class="pad" id="pad"><span>এখানে মাউস বা আঙুল ঘোরাও, অথবা দ্রুত চাপো<br>(wait = ৫০০ms)</span></button><p>call হলো: <b id="nc">০</b></p><div class="track" id="tc"></div><p style="margin-top:8px">${d.live} এর পর fn চললো: <b id="nf">০</b></p><div class="track f" id="tf"></div>`;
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
  cleanup(); cleanup = () => {}; QA.tok++; const [id, sub, sub2] = decodeURIComponent(location.hash.slice(2)).split('/'), d = byId[id], real = d && sub === 'real' && REAL[id];
  if (Object.hasOwn(Practice.pages, id)) { // ঝালাই, mock interview, ব্যাকআপ: কোনো বইয়ের না, তাই পাশের সূচি থাকে না
    $('.shell').classList.add('wide'); $('#side').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); $('#book').value = bk; $('#prog').textContent = ''; window.scrollTo(0, 0);
    return Practice.pages[id](sub);
  }
  if (QA.has(id)) { // প্রশ্ন-উত্তরের বই: দরকার হলে লোড করে তারপর দেখায়
    bk = id; store.set('book', bk); $('#book').value = bk; $('.shell').classList.remove('wide'); $('#side').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
    return QA.open(id, sub, sub2);
  }
  const want = d ? d.book || 'dsa' : Object.keys(BOOKS).find((k) => k === id || BOOKS[k].quizId === id); if (want && want !== bk) { bk = want; $('#q').value = ''; }
  store.set('book', bk); $('#book').value = bk; $('#q').placeholder = B().hint;
  const isQuiz = !d && id === B().quizId; $('.shell').classList.toggle('wide', !d && !isQuiz);
  toc(id); $('#side').classList.remove('open'); $('#menu').setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
  document.title = d ? (real ? REAL[id].t : d.t) + ' | দেখে শেখা' : 'দেখে শেখা: কোডিং চোখে দেখে বোঝো';
  real ? demo(realDemo(d), d) : d ? demo(d, d, { drive: sub === 'drive' }) : isQuiz ? quiz() : landing(!!BOOKS[id]);
  const c = $('#toc .cur'); if (c) { const s = $('#side'), y = c.offsetTop; if (y < s.scrollTop + 60 || y > s.scrollTop + s.clientHeight - 60) s.scrollTop = y - s.clientHeight / 2; }
}
$('#q').oninput = () => { const [id, sub] = decodeURIComponent(location.hash.slice(2)).split('/'); QA.has(id) ? QA.toc(id, sub) : toc(id); };
/* ড্রপডাউন: books.js এর তালিকা থেকে */
$('#book').innerHTML = [['শিখি', 'visual'], ['ইন্টারভিউ প্রস্তুতি', 'qa']].map(([g, k]) => `<optgroup label="${g}">${LIBRARY.filter((o) => o.kind === k).map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</optgroup>`).join('');
$('#book').onchange = (e) => { location.hash = '#/' + e.target.value; };
$('#menu').onclick = () => { const o = $('#side').classList.toggle('open'); $('#menu').setAttribute('aria-expanded', o); };
const setT = (t) => { document.documentElement.dataset.t = t; $('#theme').textContent = t === 'dark' ? '☀️' : '🌙'; };
setT(store.get('theme', matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
$('#theme').onclick = () => { const t = document.documentElement.dataset.t === 'dark' ? 'light' : 'dark'; setT(t); store.set('theme', t); };
addEventListener('hashchange', route); route();
