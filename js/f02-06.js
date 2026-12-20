/* ফ্রন্টএন্ড ২–৬ : HTML, Accessibility, CSS, SCSS, Tailwind */
F('semantic', { ch: 2, t: 'Semantic HTML: নাম লেখা দরজা', concept: true, in: { html: 'div' }, opts: { html: ['div', 'semantic'] },
  story: '🚪 স্কুলে সব দরজা একই রকম হলে চোখ বন্ধ করে লাইব্রেরি খুঁজবে কীভাবে? দরজায় **নাম** লেখা থাকলে স্ক্রিন রিডার এক লাফে পৌঁছে যায়।',
  tip: 'আগে দেখো সঠিক নামের ট্যাগ আছে কি না। শুধু সাজানোর জন্য হলে `<div>`।', say: 'Semantic ট্যাগ কনটেন্টের অর্থ বলে, তাই accessibility, SEO আর ফ্রি keyboard আচরণ পাওয়া যায়।',
  code: ({ html }) => html === 'div' ? `<div class="header">…</div> //@h
<div class="nav">…</div> //@n
<div class="content">…</div> //@m
<div class="btn" onclick="save()">Save</div> //@b` : `<header>…</header> //@h
<nav>…</nav> //@n
<main>…</main> //@m
<button type="button" onclick="save()">Save</button> //@b`,
  go(T, { html }) {
    const D0 = html === 'div', N = D0 ? ['div', 'div', 'div', 'div'] : ['header', 'nav', 'main', 'button']; let at = -1, v = '…', ok = ''; T.show(() => ({}), () => [Row(Win('w', 250, 180, N.map((n, i) => ({ k: 'n' + i, x: 15, y: 8 + i * 42, w: 220, h: 34, s: `<${n}>`, c: i === at ? ok || 'on' : '' })), 'পেজ'), Sc('r', 230, 90, [bx('v', 0, 45, 220, 60, v, ok || 'b', { fs: 17 })], '🔊 স্ক্রিন রিডার বলছে'))]); at = 0; v = D0 ? '“…”' : '“ব্যানার”'; T.s('h', D0 ? 'div: রিডার বুঝলো না এটা কী।' : 'header: “এটা পেজের মাথা”।'); at = 1; v = D0 ? '“…”' : '“নেভিগেশন”'; T.s('n', D0 ? 'আবারও নামহীন দরজা।' : 'nav: ইউজার চাইলে এটা **টপকে** যেতে পারে।'); at = 2; v = D0 ? '“…”' : '“মূল অংশ”'; ok = D0 ? '' : 'ok'; T.s('m', D0 ? 'মূল লেখা কোথায় শুরু, বলার উপায় নেই।' : 'এক বোতামে সোজা **main** এ লাফ! ✅'); at = 3; ok = D0 ? 'no' : 'ok'; v = D0 ? '“Save”' : '“Save, বাটন”'; T.s('b', D0 ? 'দেখতে বাটন, কিন্তু Tab এ **ফোকাস হয় না**, Enter এ চলে না। ❌' : 'Tab, Enter, Space সব **ফ্রি** তে কাজ করে।');
  } });

F('script-load', { ch: 2, t: 'script: normal, async, defer', concept: true, in: { type: 'normal' }, opts: { type: ['normal', 'async', 'defer'] },
  story: '📖 তুমি বই পড়ছ (HTML parse)। **normal**: পড়া থামিয়ে দোকানে গিয়ে কলম আনো। **async**: ভাই কলম আনতে গেছে, এনে দিলেই পড়া থামিয়ে লেখো। **defer**: ভাই এনে রাখুক, **বই শেষ করে** লিখবো।',
  tip: 'নিজের অ্যাপের কোড → defer। আলাদা জিনিস (analytics) → async।', say: 'async নামলেই চলে, ক্রম ঠিক থাকে না; defer HTML শেষে ক্রম মেনে চলে; normal parsing আটকায়।',
  code: ({ type }) => `<p>উপরের লেখা</p> //@a
<script ${type === 'normal' ? '' : type + ' '}src="app.js"></script> //@b
<p>নিচের লেখা</p> //@c
<!-- HTML শেষ → DOMContentLoaded --> //@d`,
  go(T, { type }) {
    const P = { normal: { h: [[0, 60], [200, 290]], d: [60, 150], r: [150, 200] }, async: { h: [[0, 150], [200, 240]], d: [60, 150], r: [150, 200] }, defer: { h: [[0, 190]], d: [60, 150], r: [190, 240] } }[type]; let now = 0; const ev = (a, s, c) => a.filter((x) => x[0] < now).map((x) => ({ t: x[0], to: Math.min(x[1], now), s, c })); T.show(() => ({}), () => [Time('t', [{ n: 'HTML পড়া', ev: ev(P.h, 'HTML', 'a') }, { n: 'ডাউনলোড', ev: ev([P.d], '⬇', 'b') }, { n: 'JS চলা', ev: ev([P.r], 'JS', 'on') }], { max: 300, now, tick: 50 })]); now = 60; T.s('a', 'HTML পড়া চলছে।'); now = 150; T.s('b', { normal: 'normal: পড়া **বন্ধ**! পুরো ডাউনলোড পর্যন্ত অপেক্ষা।', async: 'async: ডাউনলোড চলছে, পড়াও **চলছে**।', defer: 'defer: ডাউনলোড চলছে, পড়াও **চলছে**।' }[type]); if (type === 'defer') { now = 190; T.s('c', 'ফাইল নেমে গেছে, কিন্তু আগে HTML **শেষ** হোক।'); now = 240; T.s('d', 'HTML শেষ, এবার JS চললো। সব element তৈরি! ✅'); } else { now = 200; T.s('b', type === 'async' ? 'নেমেই **সাথে সাথে** চললো, পড়া একটু থামলো।' : 'নামার পর চললো। এতক্ষণ নিচের লেখা **কেউ দেখেনি**।'); now = type === 'async' ? 240 : 290; T.s('c', 'এবার বাকি HTML।'); T.s('d', type === 'async' ? 'দুটো async script থাকলে কে আগে চলবে **ঠিক নেই**।' : 'পেজ সবচেয়ে দেরিতে শেষ হলো। 🐢'); }
  } });

F('storage', { ch: 2, t: 'Cookie, localStorage, sessionStorage', concept: true, in: { event: 'রিকোয়েস্ট গেলো' }, opts: { event: ['রিকোয়েস্ট গেলো', 'ট্যাব বন্ধ', 'XSS হামলা'] },
  story: '🎒 **Cookie** = গলার আইডি কার্ড, প্রতিবার গেটে দেখায়। **localStorage** = বাসার আলমারি, নিজে না ফেললে থাকে। **sessionStorage** = হাতের তালুতে লেখা, ট্যাব বন্ধ করলে মুছে যায়।',
  tip: 'লগইনের টোকেন → HttpOnly cookie। থিম, খসড়া → localStorage। এক ট্যাবের ফর্ম → sessionStorage।', say: 'Cookie প্রতি request এ যায় ও HttpOnly হতে পারে; localStorage স্থায়ী; sessionStorage ট্যাব পর্যন্ত।',
  code: `Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax //@c
localStorage.setItem("theme", "dark"); //@l
sessionStorage.setItem("step", "2"); //@s
// ঘটনা ঘটলো //@e`,
  go(T, { event }) {
    const B = [['🍪 Cookie', 'sid=abc'], ['🗄️ localStorage', 'theme=dark'], ['✋ sessionStorage', 'step=2']]; let n = 0, c = {}, out = {}; T.show(() => ({}), () => [Sc('s', 560, 130, B.map(([a, b], i) => i < n ? [ob('b' + i, (i - 1) * 185, 0, a, [[b, undefined, c[i] || '']], { w: 168 }), out[i] ? txt('o' + i, (i - 1) * 185, 88, out[i], 'val', 14) : null] : null))]); n = 1; T.s('c', 'সার্ভার cookie দিলো। `HttpOnly` মানে JS এটা **দেখতেই পায় না**।'); n = 2; T.s('l', 'থিম রাখলাম আলমারিতে।'); n = 3; T.s('s', 'ফর্মের ধাপ রাখলাম হাতের তালুতে।');
    if (event === 'রিকোয়েস্ট গেলো') { c = { 0: 'ok', 1: 'dim', 2: 'dim' }; out = { 0: '🚀 নিজে নিজে গেলো', 1: 'বসে আছে', 2: 'বসে আছে' }; T.s('e', 'সার্ভারে যেকোনো রিকোয়েস্টে **cookie নিজেই যায়**। বাকিরা যায় না।'); } else if (event === 'ট্যাব বন্ধ') { c = { 0: 'ok', 1: 'ok', 2: 'no' }; out = { 0: 'মেয়াদ পর্যন্ত', 1: 'আছে', 2: '💨 মুছে গেলো' }; T.s('e', 'ট্যাব বন্ধ: শুধু **sessionStorage** গেলো।'); } else { c = { 0: 'ok', 1: 'no', 2: 'no' }; out = { 0: '🔒 নিরাপদ', 1: '😈 পড়ে ফেললো', 2: '😈 পড়ে ফেললো' }; T.s('e', 'খারাপ JS ঢুকে পড়লে storage পড়তে পারে, কিন্তু **HttpOnly cookie পড়তে পারে না**। তাই টোকেন ওখানে।'); }
  } });

F('focus-trap', { ch: 3, t: 'Modal: ফোকাস আটকে রাখা', concept: true,
  story: '🔦 অন্ধকার ঘরে টর্চ (focus) দিয়ে দেখছ। নতুন ঘরে (modal) ঢুকলে টর্চও **সাথে** যাওয়া চাই, দেয়াল ভেদ করে বাইরে গেলে চলবে না। বের হলে **যেখান থেকে এসেছিলে** সেখানেই ফিরবে।',
  tip: 'খুললে ভেতরে → Tab ভেতরেই ঘোরে → Esc এ বন্ধ → আগের বাটনে ফেরে। native `<dialog>` এর অনেকটাই ফ্রি দেয়।', say: 'Modal খুললে focus ভেতরে নাও, trap করো, Esc এ বন্ধ, শেষে trigger এ focus ফেরাও।',
  code: `function open() {
  last = document.activeElement; // কোথা থেকে এলাম //@o
  dialog.hidden = false;
  first.focus(); //@f
}
dialog.onkeydown = (e) => {
  if (e.key === "Escape") close(); //@e
  if (e.key === "Tab") keepInside(e); //@t
};
function close() {
  dialog.hidden = true;
  last.focus(); // ফিরে যাও //@b
}`,
  go(T) {
    let f = 'open', m = false; const c = (k) => f === k ? 'on' : m && ['l1', 'open', 'l2'].includes(k) ? 'dim' : ''; T.show(() => ({ focus: f }), () => [Win('w', 440, 190, [{ k: 'l1', x: 14, y: 10, w: 90, h: 32, s: 'Home', c: c('l1') }, { k: 'open', x: 120, y: 10, w: 120, h: 32, s: 'Open modal', c: c('open') }, { k: 'l2', x: 256, y: 10, w: 90, h: 32, s: 'About', c: c('l2') }, ...(m ? [{ k: 'dlg', x: 70, y: 56, w: 300, h: 124, c: 'frame', z: 0 }, { k: 'inp', x: 90, y: 70, w: 260, h: 36, s: 'নাম…', c: c('inp') }, { k: 'sv', x: 90, y: 126, w: 120, h: 36, s: 'Save', c: c('sv') }, { k: 'cl', x: 230, y: 126, w: 120, h: 36, s: 'Close', c: c('cl') }] : [])])]);
    T.s('o', 'হলুদ = এখন focus এখানে। Enter চাপলাম।'); m = true; f = 'inp'; T.s('f', 'modal খুললো, focus **সাথে সাথে ভেতরে**।'); f = 'sv'; T.s('t', 'Tab → Save'); f = 'cl'; T.s('t', 'Tab → Close'); T.ask('আবার Tab চাপলে focus কোথায় যাবে?', ['পেছনের About এ', 'আবার নাম… এ'], 1); f = 'inp'; T.s('t', 'শেষ থেকে আবার **শুরুতে**। পেছনের পেজে পালাতে দিলাম না।'); m = false; f = 'open'; T.s('e', 'Esc চাপলাম, modal বন্ধ।'); T.s('b', 'focus ফিরলো ঠিক **আগের বাটনে**। হারিয়ে গেলো না! ✅');
  } });

F('live-region', { ch: 3, t: 'aria-live: বদলটা জানিয়ে দাও', concept: true, in: { mode: 'polite' }, opts: { mode: ['নেই', 'polite', 'assertive'] },
  story: '📢 বোর্ডে নতুন নোটিশ লাগালে যে চোখে দেখে না সে জানবে কীভাবে? কেউ একজন **পড়ে শোনাক**। polite = কথা শেষ হলে বলে। assertive = কথার মাঝেই “শোনো!”',
  tip: 'সাধারণ খবর → polite (role="status")। জরুরি এরর → role="alert"। region আগে থেকেই DOM এ থাকতে হবে।', say: 'DOM এর নীরব বদল aria-live দিয়ে ঘোষণা হয়; polite অপেক্ষা করে, assertive থামিয়ে দেয়।',
  code: ({ mode }) => `<div${mode === 'নেই' ? '' : ` aria-live="${mode}"`} id="msg"></div> //@a
<script>
  save().then(() => { msg.textContent = "Saved!"; }); //@b
</script>`,
  go(T, { mode }) { let txt0 = '', say = '“…তৃতীয় অনুচ্ছেদ…”', c = 'b'; T.show(() => ({}), () => [Row(Win('w', 220, 70, [{ k: 'm', x: 20, y: 16, w: 180, h: 38, s: txt0 || '(খালি)', c: txt0 ? 'on' : 'ghost' }], 'পর্দা'), Sc('r', 280, 90, [bx('v', 0, 45, 270, 56, say, c)], '🔊 স্ক্রিন রিডার'))]); T.s('a', 'রিডার এখন লেখা পড়ছে।'); txt0 = 'Saved!'; T.s('b', 'পর্দায় “Saved!” এলো।'); if (mode === 'নেই') { c = 'no'; T.s('b', 'রিডার **টেরই পেলো না**, আগের মতো পড়ে যাচ্ছে। ইউজার জানে না সেভ হয়েছে। ❌'); } else if (mode === 'polite') { T.s('b', 'polite: আগে বাক্যটা **শেষ করছে**…'); say = '“Saved!”'; c = 'ok'; T.s('b', 'তারপর ভদ্রভাবে জানালো। ✅'); } else { say = '“Saved!”'; c = 'on'; T.s('b', 'assertive: বাক্যের **মাঝখানেই** থামিয়ে বললো। শুধু জরুরি এররে ব্যবহার করো।'); } } });

F('contrast', { ch: 3, t: 'রঙের contrast: পড়া যাচ্ছে তো?', fn: 'contrast', max: 7,
  story: '🌫️ সাদা কাগজে হালকা ছাই রঙের লেখা রোদে পড়া যায়? চোখের কষ্ট মাপার একটা **অঙ্ক** আছে। সাধারণ লেখায় অনুপাত অন্তত **৪.৫** চাই।',
  tip: 'সাধারণ লেখা ৪.৫ : ১, বড় লেখা ৩ : ১ (WCAG AA)। কালো-সাদা = ২১।', say: 'WCAG AA: normal text 4.5:1, large text ও UI component 3:1।',
  code: `function contrast(a, b) {
  const lum = (hex) => {
    const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); //@p
    const [r, g, bl] = rgb.map((v) =>
      v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl; // চোখ সবুজ বেশি দেখে //@l
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return +((hi + 0.05) / (lo + 0.05)).toFixed(2); //@r
}`, in: { a: '#777777', b: '#ffffff' }, fix: (i) => [i.a, i.b].some((c) => !/^#[0-9a-f]{6}$/i.test(c)) && 'রঙ এভাবে দাও: #1a2b3c',
  go(T, { a, b }) { const lum = (h) => { const [r, g, bl] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * bl; }; const la = lum(a), lb = lum(b), r = +((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)).toFixed(2); let s = 0; T.show(() => ({}), () => [Sc('s', 420, 130, [a, b].map((c, i) => [bx('c' + i, (i * 2 - 1) * 100, 30, 150, 44, c, '', { fs: 18, bg: c, fg: (i ? lb : la) > 0.18 ? '#000' : '#fff' }), box('bar', 0, 0, 0, 0, '', 'hide'), s ? [box('m' + i, (i * 2 - 1) * 100 - 75 + Math.max(4, (i ? lb : la) * 150) / 2, 76, Math.max(4, (i ? lb : la) * 150), 20, '', 'on', { r: 3 }), txt('t' + i, (i * 2 - 1) * 100, 104, 'উজ্জ্বলতা ' + (i ? lb : la).toFixed(3), 'idx', 13)] : null]).flat(2).filter((q) => q && q.c !== 'hide')), Sc('p', 420, 60, [bx('try', 0, 30, 350, 52, 'এই লেখাটা পড়া যায়?', '', { fs: 22, bg: b, fg: a })]), s > 1 ? Txt('r', `${r} : 1`, r >= 4.5 ? 'good' : 'badt', 30) : null]); T.s('p', 'দুই রঙকে লাল-সবুজ-নীলে ভাঙলাম।'); s = 1; T.s('l', 'চোখ কতটা উজ্জ্বল দেখে, সেটা মাপলাম।'); s = 2; T.s('r', r >= 4.5 ? `**${r}** ≥ ৪.৫, আরামে পড়া যাবে। ✅` : r >= 3 ? `**${r}**: বড় লেখায় চলবে, কিন্তু সাধারণ লেখায় ৪.৫ এর কম। ⚠️` : `**${r}**: খুবই কম, পড়তে কষ্ট হবে। ❌`); return r; } });

/* ---------- ৪ CSS ---------- */
F('specificity', { ch: 4, t: 'Specificity: কে জিতবে?', fn: 'winner', in: { selA: '.card .title p', selB: '#main p' }, max: 30,
  story: '🥇 অলিম্পিকের মেডেল তালিকা: আগে **সোনা** (ID), তারপর রুপা (class), তারপর ব্রোঞ্জ (element)। ১০০ টা রুপা থাকলেও **একটা সোনার** কাছে হার!',
  tip: '(ID, class, element)। বাম থেকে মেলাও। সমান হলে যে **পরে** লেখা। (এখানে সহজ selector: #id .class tag)', say: 'Specificity (a,b,c) বাম থেকে তুলনা হয়; সমান হলে source order; inline ও !important আলাদা।',
  code: `function score(sel) {
  const ids = (sel.match(/#[\\w-]+/g) || []).length; //@a
  const cls = (sel.match(/\\.[\\w-]+|\\[[^\\]]+\\]|:[\\w-]+/g) || []).length; //@b
  const tags = (sel.match(/(^|[\\s>+~])[a-z][\\w-]*/gi) || []).length; //@c
  return [ids, cls, tags];
}
function winner(selA, selB) {
  const A = score(selA), B = score(selB);
  for (let i = 0; i < 3; i++)
    if (A[i] !== B[i]) return A[i] > B[i] ? "A" : "B"; //@d
  return "B"; // সমান হলে পরেরটা //@e
}`, fix: (i) => [i.selA, i.selB].some((s) => !/^[\w\s.#:[\]="'>+~-]+$/.test(s)) && 'সহজ selector দাও, যেমন #main .card p',
  go(T, { selA, selB }) { const sc = (s) => [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) || []).length, (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length], S = [sc(selA), sc(selB)]; let n = 0, hi = -1, w; T.show(() => ({}), () => [Sc('s', 560, 150, [['🥇 ID', '🥈 class', '🥉 element'].map((t, i) => txt('h' + i, 60 + i * 90, 12, t, 'ttl', 14)), [selA, selB].map((s, r) => [bx('n' + r, -155, 50 + r * 56, 230, 44, s, w === 'AB'[r] ? 'ok' : ''), S[r].map((v, i) => bx('v' + r + i, 60 + i * 90, 50 + r * 56, 76, 44, i < n ? v : '?', i === hi ? 'on' : w === 'AB'[r] ? 'ok' : '', { fs: 20 }))])])]); n = 1; T.s('a', `ID গুনি: ${S[0][0]} বনাম ${S[1][0]}`); n = 2; T.s('b', `class গুনি: ${S[0][1]} বনাম ${S[1][1]}`); n = 3; T.s('c', `element গুনি: ${S[0][2]} বনাম ${S[1][2]}`); for (let i = 0; i < 3; i++) { hi = i; if (S[0][i] !== S[1][i]) { w = S[0][i] > S[1][i] ? 'A' : 'B'; T.s('d', `${['সোনায়', 'রুপায়', 'ব্রোঞ্জে'][i]} তফাত: **${w === 'A' ? selA : selB}** জিতলো! বাকি আর দেখতেই হবে না।`); return w; } T.s('d', `${['সোনা', 'রুপা', 'ব্রোঞ্জ'][i]} সমান, পরেরটা দেখি।`); } hi = -1; w = 'B'; T.s('e', 'সব সমান! তাহলে যে **পরে লেখা** সে জিতবে।'); return w; } });

F('box-model', { ch: 4, t: 'Box model: বাক্সটা আসলে কত বড়?', concept: true, in: { sizing: 'content-box' }, opts: { sizing: ['content-box', 'border-box'] },
  story: '🎁 উপহারের বাক্স: ভেতরে জিনিস (content), চারপাশে তুলা (padding), তারপর বাক্সের গা (border), আর পাশের বাক্স থেকে দূরত্ব (margin)।',
  tip: '`* { box-sizing: border-box }` দিয়ে রাখো, তাহলে width যা লেখো **তাই পাও**।', say: 'content-box এ width শুধু content; border-box এ padding ও border width এর ভেতরেই।',
  code: ({ sizing }) => `.card {
  box-sizing: ${sizing}; //@s
  width: 200px; //@w
  padding: 20px; //@p
  border: 5px solid; //@b
  margin: 15px; //@m
}`,
  go(T, { sizing }) { const C = sizing === 'content-box'; let s = 0; const cw = () => C ? 200 : 200 - (s > 0 ? 40 : 0) - (s > 1 ? 10 : 0), tot = () => C ? 200 + (s > 0 ? 40 : 0) + (s > 1 ? 10 : 0) : 200; T.show(() => ({ 'আসল চওড়া': tot() + 'px' }), () => { const y = 85, p = []; const t = tot(); if (s > 2) p.push(box('m', 0, y, t + 30, 150, '', 'ghost', { z: 0, r: 4 }), txt('mt', 0, y - 66, 'margin 15', 'idx', 11)); if (s > 1) p.push(box('b', 0, y, t, 120, '', 'no', { z: 0, r: 4 })); if (s > 0) p.push(box('p', 0, y, t - (s > 1 ? 10 : 0), 110, '', 'ok', { z: 0, r: 2 }), txt('pt', 0, y - 45, 'padding 20', 'idx', 11)); p.push(box('c', 0, y, cw(), 70, 'content ' + cw(), 'a', { r: 2, fs: 16 })); return [Sc('s', 320, 170, p), Txt('t', `মোট চওড়া = ${t}px`, t === 200 ? 'good' : 'badt')]; }); T.s('w', 'width: 200px লিখলাম।'); s = 1; T.s('p', C ? 'দুই পাশে ২০ করে padding **বাইরে** যোগ হলো: ২৪০!' : 'padding **ভেতরেই** জায়গা নিলো, content ছোট হলো।'); s = 2; T.s('b', C ? 'border আরও ১০। আমি ২০০ চেয়েছিলাম, পেলাম **২৫০**! 😵' : 'border ও ভেতরে। মোট এখনো ঠিক **২০০**। 😌'); s = 3; T.s('m', 'margin বাক্সের বাইরে ফাঁকা জায়গা, কোনো ক্ষেত্রেই width এ ধরা হয় না।'); } });

F('position', { ch: 4, t: 'position: কে কোথায় আটকায়', concept: true, in: { position: 'relative' }, opts: { position: ['static', 'relative', 'absolute', 'fixed', 'sticky'] },
  story: '📌 ক্লাসে ৩টা বেঞ্চ। **relative**: নিজের জায়গা রেখে একটু সরে বসা। **absolute**: বেঞ্চ ছেড়ে দেয়ালে টাঙানো। **fixed**: চশমার কাচে লাগানো, যেদিকে তাকাও সাথে যায়। **sticky**: স্বাভাবিক বসা, ছাদে ঠেকলে আটকে যায়।',
  tip: 'absolute তার কাছের **positioned** বাবাকে ধরে মাপে। তাই বাবাকে `position: relative` দাও।', say: 'absolute flow থেকে বের হয়ে nearest positioned ancestor ধরে; fixed viewport ধরে; sticky threshold এ আটকায়।',
  code: ({ position }) => `.box2 {
  position: ${position}; //@p
${position === 'static' ? '  /* top/left কাজ করে না */' : position === 'sticky' || position === 'fixed' ? '  top: 0;' : '  top: 20px; left: 60px;'} //@t
}
/* এবার পেজ স্ক্রল করি */ //@s`,
  go(T, { position: P }) { let on = false, sc = 0; const gone = () => on && (P === 'absolute' || P === 'fixed'); T.show(() => ({ scroll: sc }), () => { const y = (i) => 10 + i * 56 - sc, vis = (v) => v > -12 && v < 176; let bx2 = [20, y(1)]; if (on) bx2 = { static: [20, y(1)], relative: [80, y(1) + 20], absolute: [80, 20 - sc], fixed: [20, 0], sticky: [20, Math.max(0, y(1))] }[P]; const it = [{ k: '1', x: 20, y: y(0), s: 'box 1', c: 'a' }, { k: '3', x: 20, y: gone() ? y(1) : y(2), s: 'box 3', c: 'a' }, { k: '4', x: 20, y: gone() ? y(2) : y(3), s: 'box 4', c: 'a' }, { k: '2', x: bx2[0], y: bx2[1], s: 'box 2', c: 'on', z: 2 }].filter((q) => vis(q.y)).map((q) => ({ ...q, w: 130, h: 44 })); return [Win('w', 300, 230, it)]; }); T.s('p', 'সাধারণ অবস্থা: একের নিচে আরেকজন।'); on = true; T.s('t', { static: 'static এ top/left **কিছুই করে না**।', relative: 'নিজের জায়গা **ফাঁকা রেখে** একটু সরলো। box 3 নড়েনি।', absolute: 'flow থেকে **উঠে গেলো**, box 3 ওর জায়গা নিয়ে নিলো। মাপলো বাবার কোণা থেকে।', fixed: 'flow থেকে উঠে **পর্দার** উপরে লেগে গেলো।', sticky: 'এখনো স্বাভাবিক জায়গায়। স্ক্রল করলে মজা দেখবে।' }[P]); sc = P === 'absolute' ? 15 : 45; T.s('s', 'একটু স্ক্রল করলাম…'); if (P !== 'absolute') sc = 90; else sc = 30; T.s('s', { static: 'সবার সাথে ভেসে গেলো।', relative: 'সবার সাথেই উপরে গেলো।', absolute: 'পেজের সাথে এটাও উপরে যাচ্ছে।', fixed: 'সবাই গেলো, box 2 **নড়লো না**! চ্যাট বাটন এমন।', sticky: 'উপরে ঠেকে **আটকে গেলো**! টেবিলের হেডার এমন।' }[P]); } });

F('stacking', { ch: 4, t: 'z-index: 9999 কেন কাজ করে না?', concept: true, in: { fix: 'না' }, opts: { fix: ['না', 'portal'] },
  story: '🏢 তিন তলা বাড়ির **ছাদে** উঠলেও দশ তলা বাড়ির দোতলার চেয়ে নিচে! তুমি নিজের বাড়ির (stacking context) ভেতরেই উঁচু।',
  tip: 'আগে দুই **বাবার** z-index তুলনা হয়। tooltip/modal কে portal দিয়ে body তে নাও।', say: 'z-index শুধু নিজের stacking context এ তুলনা হয়; transform, opacity<1 ইত্যাদি নতুন context বানায়।',
  code: ({ fix }) => `.card { transform: scale(1); z-index: 1; position: relative; } //@c
.card .tooltip { position: absolute; z-index: 9999; } //@t
.header { position: relative; z-index: 2; } //@h
${fix === 'না' ? '/* tooltip এখনো .card এর ভেতরে */' : 'createPortal(<Tooltip />, document.body);'} //@f`,
  go(T, { fix }) { let s = 0; const F0 = fix === 'portal'; T.show(() => ({}), () => { const z = { card: 60, tip: 0, head: 0 }; const up = s === 3 && F0; const card = [box('card', -80, 150, 220, 110, '', 'a', { r: 8 }), txt('ct', -130, 190, '.card  z:1', 'val', 14, { z: 1 })], tip = [bx('tip', 10, 96, 190, 44, 'tooltip z:9999', s === 3 ? up ? 'ok' : 'no' : 'on', { z: up ? 2 : 1 })], head = s > 1 ? [box('head', 60, 60, 260, 70, '', 'b', { r: 8, z: up ? 1 : 2 }), txt('ht', 60, 42, '.header  z:2', 'val', 14, { z: 2 })] : []; return [Sc('s', 440, 215, up ? [head, card, tip] : [card, s > 0 ? tip : null, head])]; }); T.s('c', '.card এ `transform` আছে, তাই এটা **নিজেই একটা বাড়ি** (stacking context)।'); s = 1; T.s('t', 'বাড়ির ভেতরে tooltip সবার উপরে: 9999।'); s = 2; T.ask('header এর z-index মাত্র 2। কে উপরে?', ['tooltip (9999)', 'header (2)'], 1); T.s('h', 'header **উপরে উঠে গেলো**! কারণ তুলনা হয় .card (1) বনাম .header (2)।'); s = 3; T.s('f', F0 ? 'portal দিয়ে tooltip কে বাড়ি থেকে বের করে body তে আনলাম। এবার 9999 **সত্যিই** কাজ করলো। ✅' : 'z-index ৯৯৯৯৯৯ দিলেও লাভ নেই। উপরে fix = portal দিয়ে দেখো।'); } });

const AL = ['flex-start', 'center', 'flex-end', 'stretch'], JU = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'];
F('flexbox', { ch: 4, t: 'Flexbox খেলার মাঠ', concept: true, in: { justify: 'space-between', align: 'center', direction: 'row' }, opts: { justify: JU, align: AL, direction: ['row', 'column'] },
  story: '🧲 বাক্সগুলো এক সারিতে দাঁড়ানো বাচ্চা। `justify-content` বলে **সারি বরাবর** কোথায় দাঁড়াবে, `align-items` বলে **আড়াআড়ি** কোথায়।',
  tip: 'justify = মূল অক্ষ। align = আড়াআড়ি অক্ষ। direction: column দিলে দুজন **জায়গা বদলায়**!', say: 'Flexbox এক মাত্রার layout; justify-content main axis এ, align-items cross axis এ কাজ করে।',
  code: ({ justify, align, direction }) => `.row {
  display: flex; //@f
  flex-direction: ${direction}; //@d
  justify-content: ${justify}; //@j
  align-items: ${align}; //@a
}`,
  go(T, { justify, align, direction }) { let s = 0; const W = 440, H = 220; T.show(() => ({}), () => { const d = s > 1 ? direction : 'row', M = d === 'row' ? W : H, X = d === 'row' ? H : W, sz = [60, 90, 50].map((v) => d === 'row' ? v : v * 0.6 + 8), sum = sz.reduce((a, b) => a + b, 0), fr = M - sum, j = s > 2 ? justify : 'flex-start', al = s > 3 ? align : 'flex-start'; let [st, gp] = { 'flex-start': [0, 0], center: [fr / 2, 0], 'flex-end': [fr, 0], 'space-between': [0, fr / 2], 'space-around': [fr / 6, fr / 3], 'space-evenly': [fr / 4, fr / 4] }[j]; return [Win('w', W, H, [0, 1, 2].map((i) => { const m = st, cs = al === 'stretch' ? X - 4 : d === 'row' ? 50 : 90, cp = al === 'center' ? (X - cs) / 2 : al === 'flex-end' ? X - cs : al === 'stretch' ? 2 : 0; st += sz[i] + gp; const q = s === 0 ? { x: 0, y: i * 44, w: W, h: 40 } : d === 'row' ? { x: m, y: cp, w: sz[i], h: cs } : { x: cp, y: m, w: cs, h: sz[i] }; return { k: i, ...q, s: i + 1, c: ['a', 'on', 'b'][i], fs: 18 }; }))]; }); T.s('f', 'flex ছাড়া: block গুলো একের নিচে এক, পুরো চওড়া।'); s = 1; T.s('f', '`display: flex`: সবাই **এক সারিতে**!'); s = 2; T.s('d', direction === 'row' ? 'direction row: মূল অক্ষ ➡️' : 'direction column: মূল অক্ষ এখন ⬇️'); s = 3; T.s('j', `\`${justify}\`: মূল অক্ষ বরাবর বাড়তি জায়গা ভাগ হলো।`); s = 4; T.s('a', `\`${align}\`: আড়াআড়ি দিকে ঠিক হলো। উপরের অপশন বদলে দেখো!`); } });

F('grid-fill', { ch: 4, t: 'Grid: নিজে নিজে কলাম বদলায়', fn: 'columns', in: { width: 700, min: 220, gap: 16, items: 5 }, fix: (i) => (i.width < 200 || i.width > 1200 || i.min < 80 || i.min > 400 || i.gap < 0 || i.gap > 60 || i.items < 1 || i.items > 12 || i.min > i.width) && 'width ২০০–১২০০, min ৮০–৪০০ (width এর কম), gap ০–৬০, items ১–১২।',
  story: '🧺 তাকে যতগুলো বয়াম **ধরে** ততগুলো রাখো, বাকি ফাঁকটা বয়ামগুলো একটু মোটা হয়ে ভরে ফেলুক। তাক ছোট হলে কম ধরবে। কোনো media query লাগবে না!',
  tip: '`repeat(auto-fill, minmax(220px, 1fr))` = যত ধরে তত, কমপক্ষে ২২০, বাকি সমান ভাগ।', say: 'auto-fill যত track ধরে বানায়, minmax ন্যূনতম রাখে, 1fr বাকি জায়গা ভাগ করে।',
  code: `/* grid-template-columns: repeat(auto-fill, minmax(min, 1fr)) */
function columns(width, min, gap) {
  return Math.floor((width + gap) / (min + gap)); //@c
} //@r`,
  go(T, { width, min, gap, items }) { const n = Math.floor((width + gap) / (min + gap)), k = 480 / width, cw = (width - gap * (n - 1)) / n; let s = 0; T.show(() => ({ width, min, gap }), () => [Win('w', 480, Math.ceil(items / n) * 58 + 6, Array.from({ length: items }, (_, i) => ({ k: i, x: (i % n) * ((s ? cw : min) + gap) * k, y: 4 + Math.floor(i / n) * 58, w: (s ? cw : min) * k, h: 50, s: i + 1, c: s ? 'ok' : 'a', fs: 18 })), `${width}px চওড়া`)]); T.s('c', `প্রতিটা অন্তত ${min}px। ${width}px এ ধরে **${bn(n)}টা** কলাম।`); s = 1; T.s('r', `\`1fr\`: বাকি ফাঁকা জায়গা ভাগ করে প্রতিটা **${Math.round(cw)}px** হলো। width বদলে দেখো!`); return n; } });

F('margin-collapse', { ch: 4, t: 'Margin collapse: ২০ + ৩০ = ৩০?!', fn: 'gapBetween', in: { bottom: 20, top: 30, parent: 'block' }, opts: { parent: ['block', 'flex'] }, fix: (i) => (i.bottom < 0 || i.top < 0 || i.bottom > 80 || i.top > 80) && '০ থেকে ৮০।',
  story: '🤗 দুজন মানুষ। একজন বলে “আমার ২০ সেমি দূরত্ব চাই”, আরেকজন “আমার ৩০”। ৫০ দূরে দাঁড়াতে হয় না, **৩০ এ দুজনই খুশি**!',
  tip: 'শুধু উপর-নিচে, শুধু block এ। flex/grid এ হয় না। ঝামেলা এড়াতে `gap` ব্যবহার করো।', say: 'পাশাপাশি block এর vertical margin মিশে বড়টা থাকে; flex/grid container এ collapse হয় না।',
  code: `// .a { margin-bottom } আর .b { margin-top } এর মাঝে
// আসলে ফাঁক কত?
function gapBetween(bottom, top, parent) {
  return parent === "block" ? Math.max(bottom, top) //@c
    : bottom + top; //@f
}`,
  go(T, { bottom, top, parent }) { const r = parent === 'block' ? Math.max(bottom, top) : bottom + top; let s = 0; T.show(() => ({}), () => { const g = s ? r : bottom + top; return [Sc('s', 340, 290, [bx('a', 0, 30, 220, 50, '.a', 'a', { fs: 18 }), box('m1', -30, 55 + bottom / 2, 130, bottom, '', 'on', { r: 0, z: 0 }), box('m2', 30, 55 + g - top / 2, 130, top, '', 'ok', { r: 0, z: 0 }), bx('b', 0, 55 + g + 25, 220, 50, '.b', 'a', { fs: 18 }), txt('g', 145, 55 + g / 2, g + 'px', 'val', 16)])]; }); T.s('f', `হলুদ = a এর ${bottom}, সবুজ = b এর ${top}। যোগ করলে ${bottom + top}।`); s = 1; T.s(parent === 'block' ? 'c' : 'f', parent === 'block' ? `কিন্তু block এ margin দুটো **একে অপরের উপর চলে আসে**: ফাঁক মাত্র **${r}px**।` : `flex এর ভেতরে collapse হয় না: পুরো **${r}px**।`); return r; } });

/* ---------- ৫, ৬ ---------- */
F('scss-nesting', { ch: 5, t: 'SCSS: & দিয়ে নাম জোড়া', concept: true,
  story: '🪄 SCSS হলো **শর্টহ্যান্ড** লেখা। অনুবাদক (compiler) সেটাকে পুরো CSS বানিয়ে দেয়। ব্রাউজার শর্টহ্যান্ড কখনো দেখেই না। `&` মানে “আমার বাবার নাম”।',
  tip: 'বেশি ভেতরে ঢুকো না (২-৩ স্তর)। গভীর nesting মানে লম্বা selector আর specificity যুদ্ধ।', say: 'SCSS build time এ CSS হয়; & parent selector এর জায়গায় বসে, BEM এ সুবিধা।',
  code: `.btn {
  padding: 8px; //@a
  &:hover { opacity: 0.8; } //@b
  &--big { padding: 16px; } //@c
  .icon { width: 1em; } //@d
  @media (min-width: 768px) { padding: 12px; } //@e
}`,
  go(T) { const o = []; T.show(() => ({}), () => [Rows('r', o.map((s, i) => ({ s, c: i === o.length - 1 ? 'on' : 'ok' })), { w: 400, label: 'ব্রাউজার যা পায় (CSS)', min: 5 })]); [['a', '.btn { padding: 8px }', 'সাধারণ নিয়ম, যেমন আছে।'], ['b', '.btn:hover { opacity: 0.8 }', '`&` এর জায়গায় বসলো **.btn**।'], ['c', '.btn--big { padding: 16px }', 'নাম **জোড়া লাগলো**: .btn--big। BEM এর জন্য দারুণ।'], ['d', '.btn .icon { width: 1em }', '`&` ছাড়া: মাঝে **ফাঁকা** পড়ে, মানে “ভেতরের”।'], ['e', '@media … { .btn { padding: 12px } }', 'media query ভেতরে লিখলেও বাইরে বেরিয়ে আসে।']].forEach(([t, s, m]) => { o.push(s); T.s(t, m); }); } });

F('scss-mixin', { ch: 5, t: 'Mixin বনাম @extend', concept: true, in: { how: '@include' }, opts: { how: ['@include', '@extend'] },
  story: '📋 একই নিয়ম দুজনকে দিতে হবে। **mixin**: দুজনের খাতাতেই **কপি করে** লেখো। **extend**: এক জায়গায় লিখে দুজনের **নাম পাশাপাশি** বসাও।',
  tip: 'বেশিরভাগ সময় mixin: নিশ্চিন্ত, আর argument ও নিতে পারে। gzip কপি করা লেখা ছোট করে দেয়।', say: 'Mixin declaration কপি করে, argument নেয়; @extend selector গ্রুপ করে, কিন্তু selector জট পাকাতে পারে।',
  code: ({ how }) => `${how === '@include' ? '@mixin' : '%'}${how === '@include' ? ' truncate' : 'truncate'} { overflow: hidden; } //@m
.title { ${how} ${how === '@include' ? '' : '%'}truncate; } //@a
.name { ${how} ${how === '@include' ? '' : '%'}truncate; } //@b`,
  go(T, { how }) { const I = how === '@include', o = []; T.show(() => ({}), () => [Rows('r', o.map((s, i) => ({ s, c: i === o.length - 1 ? 'on' : 'ok' })), { w: 380, label: 'তৈরি হওয়া CSS', min: 2 })]); T.s('m', 'নিয়মটা একবার লিখলাম। এখনো CSS এ **কিছুই আসেনি**।'); o.push('.title { overflow: hidden }'); T.s('a', '.title ব্যবহার করলো।'); if (I) { o.push('.name { overflow: hidden }'); T.s('b', '.name এর জন্য **আবার কপি**। CSS একটু বড়, কিন্তু সোজাসাপ্টা।'); } else { o[0] = '.title, .name { overflow: hidden }'; T.s('b', 'নতুন লাইন না, **নামটা পাশে** বসলো। CSS ছোট, কিন্তু selector গুলো এখন একসাথে বাঁধা।'); } } });

F('tw-dynamic', { ch: 6, t: 'Tailwind এর ১ নম্বর বাগ', concept: true, in: { code: 'জোড়া লাগানো' }, opts: { code: ['জোড়া লাগানো', 'পুরো নাম'] },
  story: '🔎 Tailwind একজন পাঠক, সে তোমার কোড **চোখ দিয়ে পড়ে** নাম খোঁজে, কোড চালায় না। `"bg-" + color` লেখা থাকলে সে “bg-red-500” দেখতেই পায় না!',
  tip: 'ক্লাসের **পুরো নাম** কোডের কোথাও না কোথাও লেখা থাকতে হবে।', say: 'Tailwind build time এ source text স্ক্যান করে; dynamic string থেকে class তৈরি হয় না, পুরো নামের map ব্যবহার করো।',
  code: ({ code }) => code === 'পুরো নাম' ? `const COLORS = {
  red: "bg-red-500", //@a
  blue: "bg-blue-500", //@b
};
<div className={COLORS[color]} /> //@r` : `// color = "red"
<div className={"bg-" + color + "-500"} /> //@a
// Tailwind যা পড়ে: "bg-"  color  "-500" //@b
// পেজে //@r`,
  go(T, { code }) { const ok = code === 'পুরো নাম', css = []; let see = '', box0 = 'ghost'; T.show(() => ({}), () => [Row(Sc('e', 230, 70, [bx('s', 0, 35, 216, 44, see || '👀 …', see ? ok ? 'ok' : 'no' : '')], 'Tailwind দেখছে'), Rows('c', css.map((s) => ({ s, c: 'ok' })), { w: 180, label: 'তৈরি CSS', min: 2 })), Win('w', 200, 60, [{ k: 'd', x: 30, y: 8, w: 140, h: 44, s: 'div', c: box0 }], 'পেজ')]); if (ok) { see = '"bg-red-500"'; css.push('.bg-red-500'); T.s('a', 'পুরো নাম দেখতে পেলো, CSS **তৈরি করলো**।'); see = '"bg-blue-500"'; css.push('.bg-blue-500'); T.s('b', 'এটাও।'); box0 = 'no'; T.s('r', 'div লাল হলো। ✅'); } else { see = '"bg-" + color + …'; T.s('a', 'build এর সময় color এর মান **জানা নেই**।'); see = '“bg-” মানে কী? 🤷'; T.s('b', 'এমন কোনো ক্লাস নেই। CSS তৈরি **হলো না**।'); T.s('r', 'HTML এ class="bg-red-500" আছে, কিন্তু CSS নেই। রঙ নেই! 🐛'); } } });

F('tw-responsive', { ch: 6, t: 'md: lg: কীভাবে কাজ করে', fn: 'active', in: { width: 800 }, fix: (i) => (i.width < 200 || i.width > 1600) && 'width ২০০ থেকে ১৬০০।',
  story: '🧥 ছোট জামার উপর বড় জামা। `p-2` সব সময় পরা। ৭৬৮px পার হলে তার উপর `md:p-4`, ১০২৪ পার হলে আরও উপর `lg:p-8`। **সবার উপরেরটাই** দেখা যায়।',
  tip: 'Mobile first: prefix ছাড়া = সব মাপে। `md:` মানে “৭৬৮px **থেকে** উপরে”, “শুধু ট্যাবলেট” নয়।', say: 'Variant গুলো min-width media query; ছোট থেকে শুরু, বড় breakpoint এ override।',
  code: `// class="p-2 md:p-4 lg:p-8"
function active(width) {
  let now = "p-2"; //@a
  if (width >= 768) now = "md:p-4"; //@b
  if (width >= 1024) now = "lg:p-8"; //@c
  return now; //@r
}`,
  go(T, { width }) { const L = [['p-2', 0], ['md:p-4', 768], ['lg:p-8', 1024]]; let n = 0, now = 'p-2'; T.show(() => ({ width, now }), () => [Sc('s', 520, 110, [line('ax', -240, 80, 240, 80, 'cup'), L.map(([c, b], i) => [bx('l' + i, -240 + (b / 1600) * 480 + 42, 30, 84, 34, c, i >= n ? 'ghost' : c === now ? 'ok' : width >= b ? 'dimb' : 'no'), line('t' + i, -240 + (b / 1600) * 480, 48, -240 + (b / 1600) * 480, 86, 'cup'), txt('b' + i, -240 + (b / 1600) * 480, 98, b, 'idx', 12)]), line('w', -240 + (width / 1600) * 480, 4, -240 + (width / 1600) * 480, 90, 'sweep', { z: 2 })])]); n = 1; T.s('a', 'p-2 সবার জন্য। লাল দাগ = পর্দার চওড়া।'); n = 2; if (width >= 768) now = 'md:p-4'; T.s('b', width >= 768 ? `${width} ≥ ৭৬৮, md **চালু**।` : `${width} < ৭৬৮, md বন্ধ।`); n = 3; if (width >= 1024) now = 'lg:p-8'; T.s('c', width >= 1024 ? `${width} ≥ ১০২৪, lg ও **চালু**, md এর উপরে।` : `${width} < ১০২৪, lg বন্ধ।`); T.s('r', `এখন কাজ করছে **${now}**।`); return now; } });
