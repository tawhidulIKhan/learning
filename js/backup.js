/* backup.js — 💾 ব্যাকআপ (#/backup): সব অগ্রগতি একটা .json ফাইলে রাখা, আর ফেরত আনা।
   ফেরত আনার দুই উপায়: মিলিয়ে দাও (দুই দিকের কিছুই হারায় না) বা পুরোটা বদলে দাও। দুটোই এক চাপে ফেরানো যায়।
   নতুন কিছু store এ রাখলে নিচের RULES এ একটা লাইন দাও, না হলে সেটা ব্যাকআপে যাবে না। */
const Backup = (() => {
  const P = 'dsa-', UNDO = 'dsa-undo', obj = (v) => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  const strs = (v) => Array.isArray(v) ? v.filter((x) => typeof x === 'string') : undefined;
  const pairs = (v, ok) => Object.fromEntries(Object.entries(obj(v)).filter(([, x]) => ok(x)));
  const str = (v) => typeof v === 'string' ? v : undefined, bool = (v) => typeof v === 'boolean' ? v : undefined, num = (v) => Number.isFinite(v) && v >= 0 ? v : undefined, int = Number.isInteger;
  const union = (a, b) => [...new Set([...a, ...b])], mine = (a) => a, dayNo = (s) => new Date(...s.split('-').map((x, i) => i === 1 ? x - 1 : +x)).getTime();

  /* [কোন key, ফাইল থেকে নেওয়ার আগে যাচাই, দুই দিক মেলানো (a = এখানকার, b = ফাইলের)]
     ফাইলটা বাইরের জিনিস, তাই যেটা চেনা না বা যেটার চেহারা ঠিক না, সেটা ঢোকে না। */
  const RULES = [
    [/^done$/, strs, union],
    [/^days$/, (v) => strs(v)?.filter((x) => /^\d{4}-\d{1,2}-\d{1,2}$/.test(x)), (a, b) => union(a, b).sort((x, y) => dayNo(x) - dayNo(y)).slice(-400)],
    [/^notes$/, (v) => Array.isArray(v) ? v.filter((n) => ['id', 'text', 'href', 'label'].every((k) => typeof n?.[k] === 'string') && n.href.startsWith('#/') && num(n.at) !== undefined).map(({ id, text, at, href, label }) => ({ id, text, at, href, label })) : undefined,
      (a, b) => { const m = new Map(a.map((n) => [n.id, n])); for (const n of b) if (!(m.get(n.id)?.at >= n.at)) m.set(n.id, n); return [...m.values()].sort((x, y) => y.at - x.at); }],
    [/^qa$/, (v) => pairs(v, (x) => x === 'k' || x === 'r'), (a, b) => { const o = { ...b, ...a }; for (const k in a) if (b[k] && b[k] !== a[k]) o[k] = 'r'; return o; }], // এক জায়গায় জানি, আরেক জায়গায় না: আরেকবার জিজ্ঞেস করাই নিরাপদ
    [/^srs$/, (v) => pairs(v, (x) => int(x?.s) && x.s >= 0 && x.s < 4 && int(x.d)), (a, b) => { const o = { ...b, ...a }; for (const k in a) if (b[k]) o[k] = { s: Math.min(a[k].s, b[k].s), d: Math.min(a[k].d, b[k].d) }; return o; }],
    [/^brief$/, (v) => pairs(v, (x) => x === 1), (a, b) => ({ ...a, ...b })],
    [/^mocks$/, (v) => Array.isArray(v) ? v.filter((m) => [m?.at, m?.lv, m?.min, m?.n].every(int) && typeof m.role === 'string' && Array.isArray(m.q) && m.q.length && m.q.every((q) => typeof q?.k === 'string' && typeof q.c === 'string' && [0, 1, 2].includes(q.s) && num(q.t) !== undefined)) : undefined,
      (a, b) => [...new Map([...b, ...a].map((m) => [m.at, m])).values()].sort((x, y) => y.at - x.at).slice(0, 20)],
    [/^(xp|drive-.+|qa-count-.+)$/, num, Math.max],
    [/^(daily|bug)-.+$/, bool, (a, b) => a || b],
    [/^(snd|heat|qz)$/, bool, mine],
    [/^(theme|spd|book|last-.+|qa-last-.+)$/, str, mine],
  ];
  const ruleOf = (k) => RULES.find(([re]) => re.test(k));

  const keys = () => { try { return Object.keys(localStorage).filter((k) => k.startsWith(P) && ruleOf(k.slice(P.length))); } catch { return []; } }; // storage বন্ধ থাকলে (প্রাইভেট মোড) খালি
  const lastState = () => { try { return sessionStorage.getItem(UNDO); } catch { return null; } };
  const refresh = () => { window.scrollTo(0, 0); location.reload(); }; // মাথায় রাখা পুরনো হিসাবগুলো নতুন করে পড়ুক, আর উপরের বার্তাটা দেখা যাক
  const clean = (data) => { const out = {}; for (const [k, v] of Object.entries(obj(data))) { const ok = ruleOf(k)?.[1](v); if (ok !== undefined) out[k] = ok; } return out; };
  const now = () => clean(Object.fromEntries(keys().map((k) => [k.slice(P.length), store.get(k.slice(P.length), undefined)])));
  const merge = (a, b) => { const out = { ...b, ...a }; for (const k in a) if (k in b) out[k] = ruleOf(k)[2](a[k], b[k]); return out; };

  /* সবটা একসাথে লেখে। মাঝপথে জায়গা শেষ হলে আগের অবস্থায় ফিরিয়ে দেয়, আধাআধি কিছু থাকে না */
  function put(data) {
    const old = Object.fromEntries(keys().map((k) => [k, localStorage.getItem(k)])), wipe = () => keys().forEach((k) => localStorage.removeItem(k));
    try { wipe(); for (const [k, v] of Object.entries(data)) localStorage.setItem(P + k, JSON.stringify(v)); return true; } catch { wipe(); for (const k in old) localStorage.setItem(k, old[k]); return false; }
  }

  const ago = (t) => { const d = QA.day() - QA.day(new Date(t)); return d <= 0 ? 'আজ' : d === 1 ? 'গতকাল' : `${bn(d)} দিন আগে`; };
  const status = () => { const t = store.get('backup-at', 0); return t ? `শেষ ব্যাকআপ: ${ago(t)}` : 'এখনো কোনো ব্যাকআপ নেওয়া হয়নি'; };
  const COUNT = [['নোট', (d) => d.notes?.length], ['শেষ করা টপিক', (d) => d.done?.length], ['জানা প্রশ্ন', (d) => Object.values(obj(d.qa)).filter((x) => x === 'k').length], ['আবার দেখার প্রশ্ন', (d) => Object.values(obj(d.qa)).filter((x) => x === 'r').length], ['Mock interview', (d) => d.mocks?.length], ['পয়েন্ট', (d) => d.xp]];
  const table = (cols) => `<table class="bk-tb"><thead><tr><th></th>${cols.map(([h]) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${COUNT.map(([t, f]) => `<tr><th>${t}</th>${cols.map(([, d]) => `<td>${bn(f(d) || 0)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

  function save() {
    const t = new Date(), d = [t.getFullYear(), t.getMonth() + 1, t.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: 'dekhe-shekha', v: 1, at: t.getTime(), data: now() })], { type: 'application/json' }));
    a.download = `dekhe-shekha-${d}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    store.set('backup-at', t.getTime()); $('.bk-st').textContent = status(); Extras.toast('💾 ফাইল নামানো হলো');
  }

  async function read(file) {
    const box = $('.bk-in'), bad = (m) => { box.innerHTML = `<p class="err" role="alert">${m}</p>`; };
    let f; try { f = JSON.parse(await file.text()); } catch { return bad('ফাইলটা পড়া গেলো না। এখান থেকে নামানো .json ফাইলটাই দাও।'); }
    if (f?.app !== 'dekhe-shekha') return bad('এটা এই সাইটের ব্যাকআপ ফাইল না। নাম <b>dekhe-shekha-…json</b>, এমন ফাইল খোঁজো।');
    if (f.v !== 1) return bad('এই ফাইলটা সাইটের আরও নতুন version এ বানানো। আগে সাইটটা আপডেট করো।');
    const data = clean(f.data), here = now();
    box.innerHTML = `${table([['ফাইলে', data], ['এখন এখানে', here], ['মেলালে', merge(here, data)]])}
      <div class="bk-pick"><div><button class="btn pri" data-a="mix">মিলিয়ে দাও</button><p>দুই দিকের কিছুই হারায় না। এক প্রশ্নে দুই রকম দাগ থাকলে সেটা “আবার দেখবো” তে যায়।</p></div>
      <div><button class="btn" data-a="swap">পুরোটা বদলে দাও</button><p>এখানকার সব সরিয়ে শুধু ফাইলেরটা বসবে।</p></div></div><p class="err" role="alert"></p>`;
    box.querySelectorAll('[data-a]').forEach((b) => b.onclick = () => {
      const cur = now(); // ফাইল বাছার পরে অন্য ট্যাবে কিছু বদলে থাকতে পারে
      try { sessionStorage.setItem(UNDO, JSON.stringify(cur)); } catch { box.querySelector('.err').textContent = 'আগের অবস্থাটা তুলে রাখার জায়গা নেই, তাই কিছুই বদলাইনি। আগে উপরের বোতামে একটা ব্যাকআপ নামাও, তারপর ট্যাবটা বন্ধ করে আবার খোলো।'; return; }
      if (put(b.dataset.a === 'mix' ? merge(cur, data) : data)) refresh();
      else { sessionStorage.removeItem(UNDO); box.querySelector('.err').textContent = 'ব্রাউজারের জায়গা শেষ, তাই কিছুই বদলানো হয়নি।'; }
    });
  }

  function page() {
    document.title = 'ব্যাকআপ | দেখে শেখা'; const undo = lastState();
    main.innerHTML = `<div class="page mk"><p class="crumb"><a href="#/">হোম</a> / ব্যাকআপ</p><h1>💾 ব্যাকআপ</h1>
      <p class="story">তোমার নোট, দাগ, স্ট্রিক আর পয়েন্ট শুধু এই ব্রাউজারেই আছে। ব্রাউজারের ডেটা মুছলে সব চলে যাবে, তাই মাঝে মাঝে একটা ফাইলে তুলে রাখো।</p>
      ${undo ? '<section class="card mk-cur" role="status"><p><b>✓ ফেরত আনা হয়েছে।</b> ঠিকঠাক না লাগলে আগের অবস্থায় ফেরা যায়, এই ট্যাবটা বন্ধ করার আগে পর্যন্ত।</p><div class="cta"><button class="btn" id="undo">আগের অবস্থায় ফিরে যাও</button></div><p class="err" role="alert"></p></section>' : ''}
      <section class="card"><h2>১. ফাইলে রাখো</h2>${table([['এখন এখানে', now()]])}<div class="cta"><button class="btn pri" id="save">⬇ ব্যাকআপ নামাও</button></div><p class="mk-sub"><span class="bk-st">${status()}</span>। ফাইলটা Google Drive এ বা নিজেকে email করে রাখতে পারো। ভেতরে তোমার নোট সোজা পড়া যায়, তাই সবাইকে দিও না।</p></section>
      <section class="card"><h2>২. ফাইল থেকে ফেরত আনো</h2><p>অন্য ফোন বা ল্যাপটপ থেকে আনা ফাইলটা এখানে দাও। আগে দেখাবো ভেতরে কী আছে, তারপর তুমি ঠিক করবে।</p><div class="cta"><label class="btn bk-file">⬆ ফাইল বাছো<input type="file" accept=".json,application/json"></label></div><div class="bk-in"></div></section></div>`;
    $('#save').onclick = save;
    $('.bk-file input').onchange = (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) read(f); };
    if (undo) $('#undo').onclick = () => { if (put(clean(JSON.parse(undo)))) { sessionStorage.removeItem(UNDO); refresh(); } else $('.mk-cur .err').textContent = 'ব্রাউজারের জায়গা শেষ, তাই ফেরানো গেলো না।'; };
  }

  return { page, status };
})();
