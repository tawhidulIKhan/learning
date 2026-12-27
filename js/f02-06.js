/* ফ্রন্টএন্ড ২–৬ : HTML, Accessibility, CSS, SCSS, Tailwind */
F('semantic', { ch: 2, t: 'Semantic HTML: নাম লেখা দরজা', concept: true, in: { html: 'div' }, opts: { html: ['div', 'semantic'] },
  story: '🚪 চোখ বন্ধ করে একটা স্কুলে ঢুকেছ, লাইব্রেরি খুঁজছ। সব দরজা যদি একই রকম আর নামহীন হয়, একটা একটা করে খুলে দেখতে হবে। স্ক্রিন রিডার ব্যবহার করা মানুষের কাছে শুধু `<div>` দিয়ে বানানো পেজ ঠিক এমন। `<nav>`, `<main>`, `<button>` হলো **দরজায় লেখা নাম**, এক লাফে ঠিক জায়গায় যাওয়া যায়।',
  tip: 'আগে ভাবো “এই জিনিসটার নাম কী?” সেই নামে ট্যাগ থাকলে ওটাই নাও, না থাকলে `<div>`। বড় লাভ দেখো `<button>` এ: focus, Enter, Space সব বিনা পয়সায় পাও। `<div onClick>` দিলে এর সবকিছু নিজেকে লিখতে হয়, আর বেশিরভাগ মানুষ ভুলে যায়।', say: 'Semantic HTML মানে ট্যাগ দিয়েই বলে দেওয়া এটা কী। এতে স্ক্রিন রিডার আর সার্চ ইঞ্জিন পেজ বোঝে, আর button এর মতো ট্যাগে keyboard এমনিতেই কাজ করে।',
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
  story: '📖 তুমি মন দিয়ে একটা বই পড়ছ (ব্রাউজার HTML পড়ছে), হঠাৎ কলম লাগবে (script)। **normal**: পড়া থামিয়ে নিজেই দোকানে গেলে, পাঠক বসে রইলো। **async**: ভাই আনতে গেলো, তুমি পড়ছ, কিন্তু সে ফিরলেই পড়া থামিয়ে লিখতে হবে। **defer**: ভাই এনে টেবিলে রাখলো, তুমি **বই শেষ করে** লিখলে।',
  tip: 'নিজের অ্যাপের কোডে defer দাও: পুরো HTML তৈরি থাকে, আর একাধিক script লেখা ক্রমেই চলে। analytics এর মতো যে কারো উপর নির্ভর করে না, তাকে async। দুইটা async script এর একটা আরেকটার উপর নির্ভর করলে কখনো চলবে, কখনো ভাঙবে।', say: 'সাধারণ script HTML পড়া আটকে দেয়। async আর defer দুটোই পাশাপাশি নামে, কিন্তু async নামা মাত্র চলে, তাই ক্রম ঠিক থাকে না। defer পুরো HTML পড়া শেষে, লেখা ক্রমেই চলে।',
  code: ({ type }) => `<p>উপরের লেখা</p> //@a
<script ${type === 'normal' ? '' : type + ' '}src="app.js"></script> //@b
<p>নিচের লেখা</p> //@c
<!-- HTML শেষ → DOMContentLoaded --> //@d`,
  go(T, { type }) {
    const P = { normal: { h: [[0, 60], [200, 290]], d: [60, 150], r: [150, 200] }, async: { h: [[0, 150], [200, 240]], d: [60, 150], r: [150, 200] }, defer: { h: [[0, 190]], d: [60, 150], r: [190, 240] } }[type]; let now = 0; const ev = (a, s, c) => a.filter((x) => x[0] < now).map((x) => ({ t: x[0], to: Math.min(x[1], now), s, c })); T.show(() => ({}), () => [Time('t', [{ n: 'HTML পড়া', ev: ev(P.h, 'HTML', 'a') }, { n: 'ডাউনলোড', ev: ev([P.d], '⬇', 'b') }, { n: 'JS চলা', ev: ev([P.r], 'JS', 'on') }], { max: 300, now, tick: 50 })]); now = 60; T.s('a', 'HTML পড়া চলছে।'); now = 150; T.s('b', { normal: 'normal: পড়া **বন্ধ**! পুরো ডাউনলোড পর্যন্ত অপেক্ষা।', async: 'async: ডাউনলোড চলছে, পড়াও **চলছে**।', defer: 'defer: ডাউনলোড চলছে, পড়াও **চলছে**।' }[type]); if (type === 'defer') { now = 190; T.s('c', 'ফাইল নেমে গেছে, কিন্তু আগে HTML **শেষ** হোক।'); now = 240; T.s('d', 'HTML শেষ, এবার JS চললো। সব element তৈরি! ✅'); } else { now = 200; T.s('b', type === 'async' ? 'নেমেই **সাথে সাথে** চললো, পড়া একটু থামলো।' : 'নামার পর চললো। এতক্ষণ নিচের লেখা **কেউ দেখেনি**।'); now = type === 'async' ? 240 : 290; T.s('c', 'এবার বাকি HTML।'); T.s('d', type === 'async' ? 'দুটো async script থাকলে কে আগে চলবে **ঠিক নেই**।' : 'পেজ সবচেয়ে দেরিতে শেষ হলো। 🐢'); }
  } });

F('storage', { ch: 2, t: 'Cookie, localStorage, sessionStorage', concept: true, in: { event: 'রিকোয়েস্ট গেলো' }, opts: { event: ['রিকোয়েস্ট গেলো', 'ট্যাব বন্ধ', 'XSS হামলা'] },
  story: '🎒 ব্রাউজারে কিছু মনে রাখার তিনটা জায়গা। **Cookie** হলো গলার আইডি কার্ড, প্রতিবার গেট পার হতে নিজে থেকেই দেখানো হয়। **localStorage** বাসার আলমারি, নিজে না ফেললে বছরের পর বছর থাকে। **sessionStorage** হাতের তালুতে লেখা, ট্যাব বন্ধ করলেই মুছে যায়।',
  tip: 'প্রশ্ন করো: সার্ভারের কি এটা প্রতিবার লাগবে? কতদিন থাকবে? লগইনের পরিচয় রাখো HttpOnly cookie তে, কারণ JavaScript সেটা পড়তেই পারে না, তাই XSS এ চুরি হয় না। থিম বা খসড়া localStorage এ, এক ট্যাবের ফর্ম sessionStorage এ।', say: 'Cookie প্রতিটা request এর সাথে সার্ভারে যায় আর HttpOnly করা যায়, তাই লগইনের জন্য ভালো। localStorage স্থায়ী, sessionStorage শুধু ওই ট্যাব খোলা থাকা পর্যন্ত, আর দুটোই যেকোনো JavaScript পড়তে পারে।',
  code: `Set-Cookie: sid=abc; HttpOnly; Secure; SameSite=Lax //@c
localStorage.setItem("theme", "dark"); //@l
sessionStorage.setItem("step", "2"); //@s
// ঘটনা ঘটলো //@e`,
  go(T, { event }) {
    const B = [['🍪 Cookie', 'sid=abc'], ['🗄️ localStorage', 'theme=dark'], ['✋ sessionStorage', 'step=2']]; let n = 0, c = {}, out = {}; T.show(() => ({}), () => [Sc('s', 560, 130, B.map(([a, b], i) => i < n ? [ob('b' + i, (i - 1) * 185, 0, a, [[b, undefined, c[i] || '']], { w: 168 }), out[i] ? txt('o' + i, (i - 1) * 185, 88, out[i], 'val', 14) : null] : null))]); n = 1; T.s('c', 'সার্ভার cookie দিলো। `HttpOnly` মানে JS এটা **দেখতেই পায় না**।'); n = 2; T.s('l', 'থিম রাখলাম আলমারিতে।'); n = 3; T.s('s', 'ফর্মের ধাপ রাখলাম হাতের তালুতে।');
    if (event === 'রিকোয়েস্ট গেলো') { c = { 0: 'ok', 1: 'dim', 2: 'dim' }; out = { 0: '🚀 নিজে নিজে গেলো', 1: 'বসে আছে', 2: 'বসে আছে' }; T.s('e', 'সার্ভারে যেকোনো রিকোয়েস্টে **cookie নিজেই যায়**। বাকিরা যায় না।'); } else if (event === 'ট্যাব বন্ধ') { c = { 0: 'ok', 1: 'ok', 2: 'no' }; out = { 0: 'মেয়াদ পর্যন্ত', 1: 'আছে', 2: '💨 মুছে গেলো' }; T.s('e', 'ট্যাব বন্ধ: শুধু **sessionStorage** গেলো।'); } else { c = { 0: 'ok', 1: 'no', 2: 'no' }; out = { 0: '🔒 নিরাপদ', 1: '😈 পড়ে ফেললো', 2: '😈 পড়ে ফেললো' }; T.s('e', 'খারাপ JS ঢুকে পড়লে storage পড়তে পারে, কিন্তু **HttpOnly cookie পড়তে পারে না**। তাই টোকেন ওখানে।'); }
  } });

F('focus-trap', { ch: 3, t: 'Modal: ফোকাস আটকে রাখা', concept: true,
  story: '🔦 অন্ধকার ঘরে শুধু টর্চের আলোয় দেখছ। মাউস ছাড়া যারা Tab চেপে চলে, তাদের **টর্চ হলো focus**। popup খুললো, কিন্তু টর্চ রয়ে গেলো পেছনের পেজে: সে জানেই না popup এসেছে, আড়ালের বাটন টিপে যাচ্ছে। তাই নতুন ঘরে টর্চও সাথে নাও, আর বের হলে **যেখানে ছিলে** সেখানেই ফেরাও।',
  tip: 'চারটা কাজ মনে রাখো: খুললে focus ভেতরে, Tab ভেতরেই ঘোরে, Esc চাপলে বন্ধ, আর শেষে যে বাটন থেকে খুলেছিল সেখানে focus ফিরে যাবে। সবচেয়ে বেশি ভোলে শেষটা। native `<dialog>` কে `showModal()` দিয়ে খুললে এর অনেকটাই এমনি পাওয়া যায়।', say: 'Modal খুললে focus ভেতরে নিই, Tab যেন বাইরে না যায় সেটা দেখি, Esc এ বন্ধ করি, আর বন্ধ হলে যে বাটন থেকে খোলা হয়েছিল সেখানে focus ফিরিয়ে দিই। নইলে keyboard ইউজার পথ হারায়।',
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
  story: '📢 “কার্টে যোগ হয়েছে” লেখা ছোট একটা বার্তা কোণায় ভেসে উঠলো। তুমি দেখলে। কিন্তু যে চোখে দেখে না, তার কাছে **কিছুই ঘটেনি**। aria-live হলো পাশে বসা বন্ধু যে নতুন নোটিশ পড়ে শোনায়। polite বন্ধু তোমার কথা শেষ হওয়ার অপেক্ষা করে, assertive মাঝখানেই বলে ওঠে “শোনো!”',
  tip: 'সাধারণ খবরে `role="status"` (polite), সত্যিই জরুরি এররে `role="alert"` (assertive)। সবকিছুতে assertive দিলে কেউ একটা বাক্যও শান্তিতে শুনতে পারবে না। ফাঁদ: ঘোষণার বাক্সটা **আগে থেকেই** পেজে রাখো, পরে শুধু লেখা বদলাও, নইলে অনেক সময় পড়াই হয় না।', say: 'পেজ রিলোড ছাড়া কিছু বদলালে স্ক্রিন রিডার নিজে থেকে টের পায় না। aria-live দিয়ে সেটা ঘোষণা করাই: polite হলে এখনকার কথা শেষে বলে, assertive হলে থামিয়ে সাথে সাথে বলে।',
  code: ({ mode }) => `<div${mode === 'নেই' ? '' : ` aria-live="${mode}"`} id="msg"></div> //@a
<script>
  save().then(() => { msg.textContent = "Saved!"; }); //@b
</script>`,
  go(T, { mode }) { let txt0 = '', say = '“…তৃতীয় অনুচ্ছেদ…”', c = 'b'; T.show(() => ({}), () => [Row(Win('w', 220, 70, [{ k: 'm', x: 20, y: 16, w: 180, h: 38, s: txt0 || '(খালি)', c: txt0 ? 'on' : 'ghost' }], 'স্ক্রিন'), Sc('r', 280, 90, [bx('v', 0, 45, 270, 56, say, c)], '🔊 স্ক্রিন রিডার'))]); T.s('a', 'রিডার এখন লেখা পড়ছে।'); txt0 = 'Saved!'; T.s('b', 'স্ক্রিনে “Saved!” এলো।'); if (mode === 'নেই') { c = 'no'; T.s('b', 'রিডার **টেরই পেলো না**, আগের মতো পড়ে যাচ্ছে। ইউজার জানে না সেভ হয়েছে। ❌'); } else if (mode === 'polite') { T.s('b', 'polite: আগে বাক্যটা **শেষ করছে**…'); say = '“Saved!”'; c = 'ok'; T.s('b', 'তারপর ভদ্রভাবে জানালো। ✅'); } else { say = '“Saved!”'; c = 'on'; T.s('b', 'assertive: বাক্যের **মাঝখানেই** থামিয়ে বললো। শুধু জরুরি এররে ব্যবহার করো।'); } } });

F('contrast', { ch: 3, t: 'রঙের contrast: পড়া যাচ্ছে তো?', fn: 'contrast', max: 7,
  story: '🌫️ ডিজাইনারের দামি মনিটরে সাদার উপর হালকা ছাই লেখা দারুণ লাগে। এবার দুপুরের রোদে বাসে বসে সস্তা ফোনে পড়ো, কিছুই দেখা যায় না। “আমার চোখে তো ঠিকই লাগছে” দিয়ে বিচার হয় না, তাই দুই রঙের আলোর পার্থক্য মাপার একটা **অঙ্ক** আছে। সাধারণ লেখায় অন্তত **৪.৫** চাই।',
  tip: 'WCAG AA: সাধারণ লেখা ৪.৫ : ১, বড় লেখা ৩ : ১। কালো-সাদায় সর্বোচ্চ ২১। সবচেয়ে বেশি ফেল করে placeholder, নিষ্ক্রিয় বাটনের আশেপাশের লেখা আর ব্র্যান্ডের হালকা রঙ। Chrome DevTools এ রঙে ক্লিক করলেই অনুপাতটা দেখা যায়।', say: 'Contrast হলো লেখা আর পেছনের রঙের উজ্জ্বলতার অনুপাত। WCAG AA তে সাধারণ লেখায় অন্তত 4.5:1, আর বড় লেখা ও বাটনের বর্ডারের মতো UI অংশে 3:1 লাগে।',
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
  story: '🥇 CSS লিখলে, কাজ করলো না, রাগ করে `!important` দিলে। আসলে কী হলো? অলিম্পিকের পদক তালিকার মতো হিসাব: আগে **সোনা** (ID), সমান হলে রুপা (class), তারপর ব্রোঞ্জ (element)। ১০০টা রুপা নিয়েও তুমি **একটা সোনার** কাছে হারবে।',
  tip: 'তিনটা সংখ্যা (ID, class, element) বাম থেকে মেলাও, প্রথম যেখানে পার্থক্য সেখানেই ফয়সালা। সব সমান হলে যে **পরে লেখা** সে জেতে। তাই স্টাইলে ID এড়িয়ে শুধু class ব্যবহার করলে লড়াইটাই লাগে না। (এখানে সহজ selector: #id .class tag)', say: 'Specificity হলো তিন সংখ্যার তুলনা: ID, class, element। বাম দিক থেকে মেলানো হয়, সমান হলে পরে লেখা নিয়ম জেতে। inline style আর !important এই হিসাবের উপরে।',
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
  go(T, { selA, selB }) { const sc = (s) => [(s.match(/#[\w-]+/g) || []).length, (s.match(/\.[\w-]+|\[[^\]]+\]|:[\w-]+/g) || []).length, (s.match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length], S = [sc(selA), sc(selB)]; let n = 0, hi = -1, w; T.show(() => ({}), () => [Sc('s', 560, 150, [['🥇 ID', '🥈 class', '🥉 element'].map((t, i) => txt('h' + i, 60 + i * 90, 12, t, 'ttl', 14)), [selA, selB].map((s, r) => [bx('n' + r, -155, 50 + r * 56, 230, 44, s, w === 'AB'[r] ? 'ok' : ''), S[r].map((v, i) => bx('v' + r + i, 60 + i * 90, 50 + r * 56, 76, 44, i < n ? v : '?', i === hi ? 'on' : w === 'AB'[r] ? 'ok' : '', { fs: 20 }))])])]); n = 1; T.s('a', `ID গুনি: ${S[0][0]} আর ${S[1][0]}`); n = 2; T.s('b', `class গুনি: ${S[0][1]} আর ${S[1][1]}`); n = 3; T.s('c', `element গুনি: ${S[0][2]} আর ${S[1][2]}`); for (let i = 0; i < 3; i++) { hi = i; if (S[0][i] !== S[1][i]) { w = S[0][i] > S[1][i] ? 'A' : 'B'; T.s('d', `${['সোনায়', 'রুপায়', 'ব্রোঞ্জে'][i]} তফাত: **${w === 'A' ? selA : selB}** জিতলো! বাকি আর দেখতেই হবে না।`); return w; } T.s('d', `${['সোনা', 'রুপা', 'ব্রোঞ্জ'][i]} সমান, পরেরটা দেখি।`); } hi = -1; w = 'B'; T.s('e', 'সব সমান! তাহলে যে **পরে লেখা** সে জিতবে।'); return w; } });

F('box-model', { ch: 4, t: 'Box model: বাক্সটা আসলে কত বড়?', concept: true, in: { sizing: 'content-box' }, opts: { sizing: ['content-box', 'border-box'] },
  story: '🎁 `width: 200px` লিখলে, অথচ বাক্সটা পাশের জায়গায় ধরছে না! মেপে দেখো ২৫০। কেন? উপহারের মতো: ভেতরে জিনিস (content), চারপাশে তুলা (padding), তারপর বাক্সের গা (border)। ব্রাউজার ধরে নেয় তুমি শুধু **ভেতরের জিনিসের** মাপ বলেছ, তুলা আর গা তার উপর যোগ হয়েছে।',
  tip: 'প্রতিটা প্রজেক্টের শুরুতে `* { box-sizing: border-box }` রাখো, তাহলে width যা লেখো বাক্স ঠিক **ততটাই** হয়, তুলা আর গা ভেতর থেকেই জায়গা নেয়। margin কোনোটাতেই গোনা হয় না, ওটা পাশের বাক্স থেকে দূরত্ব।', say: 'ডিফল্ট content-box এ width মানে শুধু ভেতরের অংশ, padding আর border বাইরে যোগ হয়। border-box দিলে ওগুলো width এর ভেতরেই পড়ে, তাই লেআউটের হিসাব সহজ হয়।',
  code: ({ sizing }) => `.card {
  box-sizing: ${sizing}; //@s
  width: 200px; //@w
  padding: 20px; //@p
  border: 5px solid; //@b
  margin: 15px; //@m
}`,
  go(T, { sizing }) { const C = sizing === 'content-box'; let s = 0; const cw = () => C ? 200 : 200 - (s > 0 ? 40 : 0) - (s > 1 ? 10 : 0), tot = () => C ? 200 + (s > 0 ? 40 : 0) + (s > 1 ? 10 : 0) : 200; T.show(() => ({ 'আসল চওড়া': tot() + 'px' }), () => { const y = 85, p = []; const t = tot(); if (s > 2) p.push(box('m', 0, y, t + 30, 150, '', 'ghost', { z: 0, r: 4 }), txt('mt', 0, y - 66, 'margin 15', 'idx', 11)); if (s > 1) p.push(box('b', 0, y, t, 120, '', 'no', { z: 0, r: 4 })); if (s > 0) p.push(box('p', 0, y, t - (s > 1 ? 10 : 0), 110, '', 'ok', { z: 0, r: 2 }), txt('pt', 0, y - 45, 'padding 20', 'idx', 11)); p.push(box('c', 0, y, cw(), 70, 'content ' + cw(), 'a', { r: 2, fs: 16 })); return [Sc('s', 320, 170, p), Txt('t', `মোট চওড়া = ${t}px`, t === 200 ? 'good' : 'badt')]; }); T.s('w', 'width: 200px লিখলাম।'); s = 1; T.s('p', C ? 'দুই পাশে ২০ করে padding **বাইরে** যোগ হলো: ২৪০!' : 'padding **ভেতরেই** জায়গা নিলো, content ছোট হলো।'); s = 2; T.s('b', C ? 'border আরও ১০। আমি ২০০ চেয়েছিলাম, পেলাম **২৫০**! 😵' : 'border ও ভেতরে। মোট এখনো ঠিক **২০০**। 😌'); s = 3; T.s('m', 'margin বাক্সের বাইরে ফাঁকা জায়গা, কোনো ক্ষেত্রেই width এ ধরা হয় না।'); } });

F('position', { ch: 4, t: 'position: কে কোথায় আটকায়', concept: true, in: { position: 'relative' }, opts: { position: ['static', 'relative', 'absolute', 'fixed', 'sticky'] },
  story: '📌 ক্লাসে সবাই বেঞ্চে বসা। **relative**: নিজের জায়গা রেখেই একটু কাত হয়ে বসলে। **absolute**: বেঞ্চ ছেড়ে দেয়ালে টাঙানো পোস্টার হয়ে গেলে, বাকিরা তোমার জায়গায় সরে এলো। **fixed**: চশমার কাচে লাগানো স্টিকার, যেদিকে তাকাও সাথে যায়। **sticky**: সাধারণভাবে বসা, কিন্তু স্ক্রল করে উপরে ঠেকলেই আটকে যায়।',
  tip: '“absolute দিলাম, উড়ে পেজের কোণায় চলে গেলো” মানে তার উপরে কোনো positioned parent নেই। যে বাক্সের ভেতরে রাখতে চাও তাকে `position: relative` দাও। sticky কাজ না করলে দেখো `top` দিয়েছ কি না, আর উপরের কোনো parent এ `overflow: hidden` আছে কি না।', say: 'relative নিজের জায়গা রেখে সরে। absolute সাধারণ সারি থেকে বেরিয়ে সবচেয়ে কাছের positioned parent ধরে বসে। fixed স্ক্রিন ধরে বসে, আর sticky স্ক্রল করে নির্দিষ্ট জায়গায় এলে আটকে যায়।',
  code: ({ position }) => `.box2 {
  position: ${position}; //@p
${position === 'static' ? '  /* top/left কাজ করে না */' : position === 'sticky' || position === 'fixed' ? '  top: 0;' : '  top: 20px; left: 60px;'} //@t
}
/* এবার পেজ স্ক্রল করি */ //@s`,
  go(T, { position: P }) { let on = false, sc = 0; const gone = () => on && (P === 'absolute' || P === 'fixed'); T.show(() => ({ scroll: sc }), () => { const y = (i) => 10 + i * 56 - sc, vis = (v) => v > -12 && v < 176; let bx2 = [20, y(1)]; if (on) bx2 = { static: [20, y(1)], relative: [80, y(1) + 20], absolute: [80, 20 - sc], fixed: [20, 0], sticky: [20, Math.max(0, y(1))] }[P]; const it = [{ k: '1', x: 20, y: y(0), s: 'box 1', c: 'a' }, { k: '3', x: 20, y: gone() ? y(1) : y(2), s: 'box 3', c: 'a' }, { k: '4', x: 20, y: gone() ? y(2) : y(3), s: 'box 4', c: 'a' }, { k: '2', x: bx2[0], y: bx2[1], s: 'box 2', c: 'on', z: 2 }].filter((q) => vis(q.y)).map((q) => ({ ...q, w: 130, h: 44 })); return [Win('w', 300, 230, it)]; }); T.s('p', 'সাধারণ অবস্থা: একের নিচে আরেকজন।'); on = true; T.s('t', { static: 'static এ top/left **কিছুই করে না**।', relative: 'নিজের জায়গা **ফাঁকা রেখে** একটু সরলো। box 3 নড়েনি।', absolute: 'flow থেকে **উঠে গেলো**, box 3 ওর জায়গা নিয়ে নিলো। মাপ শুরু হলো parent এর কোণা থেকে।', fixed: 'flow থেকে উঠে **স্ক্রিনের** উপরে লেগে গেলো।', sticky: 'এখনো স্বাভাবিক জায়গায়। স্ক্রল করলে মজা দেখবে।' }[P]); sc = P === 'absolute' ? 15 : 45; T.s('s', 'একটু স্ক্রল করলাম…'); if (P !== 'absolute') sc = 90; else sc = 30; T.s('s', { static: 'সবার সাথে ভেসে গেলো।', relative: 'সবার সাথেই উপরে গেলো।', absolute: 'পেজের সাথে এটাও উপরে যাচ্ছে।', fixed: 'সবাই গেলো, box 2 **নড়লো না**! চ্যাট বাটন এমন।', sticky: 'উপরে ঠেকে **আটকে গেলো**! টেবিলের হেডার এমন।' }[P]); } });

F('stacking', { ch: 4, t: 'z-index: 9999 কেন কাজ করে না?', concept: true, in: { fix: 'না' }, opts: { fix: ['না', 'portal'] },
  story: '🏢 tooltip এ `z-index: 9999` দিলে, তবু সে পাশের কার্ডের নিচে চাপা! ভাবো, টিলার নিচে তিন তলা বাড়ির **ছাদে** উঠেছ, পাশে টিলার উপরে আরেকটা বাড়ি। তুমি নিজের বাড়িতে সবার উঁচুতে, কিন্তু **বাড়িটাই তো নিচে**। ৯৯৯৯ তলা উঠলেও সেটা শুধু নিজের বাড়ির ভেতরের হিসাব।',
  tip: 'আগে তুলনা হয় দুই **parent** এর (stacking context), তারপর ভেতরের। সংখ্যা বাড়িয়ে লাভ নেই, খুঁজে দেখো কোন parent নতুন stacking context বানিয়েছে: `transform`, `opacity` ১ এর কম, বা `position` এর সাথে `z-index`। tooltip আর modal কে portal দিয়ে সোজা body তে নিলে ঝামেলাই থাকে না।', say: 'z-index শুধু নিজের stacking context এর ভেতরে তুলনা হয়। parent নিচে থাকলে child এর 9999 দিয়েও লাভ হয় না। transform বা opacity 1 এর কম দিলেও নতুন context তৈরি হয়, আর অনেকে সেটাই খেয়াল করে না।',
  code: ({ fix }) => `.card { transform: scale(1); z-index: 1; position: relative; } //@c
.card .tooltip { position: absolute; z-index: 9999; } //@t
.header { position: relative; z-index: 2; } //@h
${fix === 'না' ? '/* tooltip এখনো .card এর ভেতরে */' : 'createPortal(<Tooltip />, document.body);'} //@f`,
  go(T, { fix }) { let s = 0; const F0 = fix === 'portal'; T.show(() => ({}), () => { const z = { card: 60, tip: 0, head: 0 }; const up = s === 3 && F0; const card = [box('card', -80, 150, 220, 110, '', 'a', { r: 8 }), txt('ct', -130, 190, '.card  z:1', 'val', 14, { z: 1 })], tip = [bx('tip', 10, 96, 190, 44, 'tooltip z:9999', s === 3 ? up ? 'ok' : 'no' : 'on', { z: up ? 2 : 1 })], head = s > 1 ? [box('head', 60, 60, 260, 70, '', 'b', { r: 8, z: up ? 1 : 2 }), txt('ht', 60, 42, '.header  z:2', 'val', 14, { z: 2 })] : []; return [Sc('s', 440, 215, up ? [head, card, tip] : [card, s > 0 ? tip : null, head])]; }); T.s('c', '.card এ `transform` আছে, তাই এটা **নিজেই একটা বাড়ি** (stacking context)।'); s = 1; T.s('t', 'বাড়ির ভেতরে tooltip সবার উপরে: 9999।'); s = 2; T.ask('header এর z-index মাত্র 2। কে উপরে?', ['tooltip (9999)', 'header (2)'], 1); T.s('h', 'header **উপরে উঠে গেলো**! কারণ তুলনা হয় .card (1) আর .header (2)।'); s = 3; T.s('f', F0 ? 'portal দিয়ে tooltip কে বাড়ি থেকে বের করে body তে আনলাম। এবার 9999 **সত্যিই** কাজ করলো। ✅' : 'z-index ৯৯৯৯৯৯ দিলেও লাভ নেই। উপরে fix = portal দিয়ে দেখো।'); } });

const AL = ['flex-start', 'center', 'flex-end', 'stretch'], JU = ['flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'];
F('flexbox', { ch: 4, t: 'Flexbox খেলার মাঠ', concept: true, in: { justify: 'space-between', align: 'center', direction: 'row' }, opts: { justify: JU, align: AL, direction: ['row', 'column'] },
  story: '🧲 একসময় CSS এ একটা জিনিস মাঝখানে আনা ছিল বিখ্যাত মাথাব্যথা। Flexbox সেটাকে দুইটা প্রশ্ন বানিয়ে দিলো। বাচ্চারা এক সারিতে দাঁড়িয়েছে: **সারি বরাবর** কোথায় দাঁড়াবে (`justify-content`)? আর **আড়াআড়ি** কোথায়, সামনে না পেছনে (`align-items`)? দুটোতেই center দিলে একদম মাঝখানে।',
  tip: 'justify আর align মানে “ডান-বাম” আর “উপর-নিচ” না, মানে **main axis** আর **cross axis**। তাই `flex-direction: column` দিলে দুজনের কাজ অদলবদল হয়ে যায়, আর এখানেই সবাই গুলিয়ে ফেলে।', say: 'Flexbox এক দিকের সারি বা কলাম সাজানোর জন্য। justify-content কাজ করে main axis এ, align-items কাজ করে cross axis এ, আর direction column করলে দুই axis জায়গা বদলায়।',
  code: ({ justify, align, direction }) => `.row {
  display: flex; //@f
  flex-direction: ${direction}; //@d
  justify-content: ${justify}; //@j
  align-items: ${align}; //@a
}`,
  go(T, { justify, align, direction }) { let s = 0; const W = 440, H = 220; T.show(() => ({}), () => { const d = s > 1 ? direction : 'row', M = d === 'row' ? W : H, X = d === 'row' ? H : W, sz = [60, 90, 50].map((v) => d === 'row' ? v : v * 0.6 + 8), sum = sz.reduce((a, b) => a + b, 0), fr = M - sum, j = s > 2 ? justify : 'flex-start', al = s > 3 ? align : 'flex-start'; let [st, gp] = { 'flex-start': [0, 0], center: [fr / 2, 0], 'flex-end': [fr, 0], 'space-between': [0, fr / 2], 'space-around': [fr / 6, fr / 3], 'space-evenly': [fr / 4, fr / 4] }[j]; return [Win('w', W, H, [0, 1, 2].map((i) => { const m = st, cs = al === 'stretch' ? X - 4 : d === 'row' ? 50 : 90, cp = al === 'center' ? (X - cs) / 2 : al === 'flex-end' ? X - cs : al === 'stretch' ? 2 : 0; st += sz[i] + gp; const q = s === 0 ? { x: 0, y: i * 44, w: W, h: 40 } : d === 'row' ? { x: m, y: cp, w: sz[i], h: cs } : { x: cp, y: m, w: cs, h: sz[i] }; return { k: i, ...q, s: i + 1, c: ['a', 'on', 'b'][i], fs: 18 }; }))]; }); T.s('f', 'flex ছাড়া: block গুলো একের নিচে এক, পুরো চওড়া।'); s = 1; T.s('f', '`display: flex`: সবাই **এক সারিতে**!'); s = 2; T.s('d', direction === 'row' ? 'direction row: main axis ➡️' : 'direction column: main axis এখন ⬇️'); s = 3; T.s('j', `\`${justify}\`: main axis এর ফাঁকা জায়গাটা এভাবে ভাগ হলো।`); s = 4; T.s('a', `\`${align}\`: cross axis এ এভাবে বসলো। উপরের অপশন বদলে দেখো!`); } });

F('grid-fill', { ch: 4, t: 'Grid: নিজে নিজে কলাম বদলায়', fn: 'columns', in: { width: 700, min: 220, gap: 16, items: 5 }, fix: (i) => (i.width < 200 || i.width > 1200 || i.min < 80 || i.min > 400 || i.gap < 0 || i.gap > 60 || i.items < 1 || i.items > 12 || i.min > i.width) && 'width ২০০–১২০০, min ৮০–৪০০ (width এর কম), gap ০–৬০, items ১–১২।',
  story: '🧺 মোবাইলে ১টা, ট্যাবলেটে ২টা, বড় স্ক্রিনে ৪টা কার্ড। এর জন্য কি তিনটা media query? তাকে বয়াম সাজানোর কথা ভাবো: যতগুলো **ধরে** ততগুলো রাখো, বাকি ফাঁকটা বয়ামগুলো একটু মোটা হয়ে ভরে ফেলুক। তাক ছোট হলে নিজে থেকেই কম ধরবে। স্ক্রিনের মাপ নিয়ে ভাবতেই হলো না।',
  tip: '`repeat(auto-fill, minmax(220px, 1fr))` পড়ো এভাবে: যত ধরে তত কলাম, প্রতিটা কমপক্ষে ২২০px, বাড়তি জায়গা সমান ভাগ। কার্ড কম থাকলে auto-fill ফাঁকা কলাম রেখে দেয়, আর auto-fit কার্ডগুলোকে টেনে পুরো জায়গা ভরায়।', say: 'auto-fill জায়গায় যত কলাম ধরে তত বানায়, minmax প্রতিটার সবচেয়ে ছোট মাপ ঠিক করে, আর 1fr বাকি জায়গা সমান ভাগ করে। তাই media query ছাড়াই গ্রিড responsive হয়।',
  code: `/* grid-template-columns: repeat(auto-fill, minmax(min, 1fr)) */
function columns(width, min, gap) {
  return Math.floor((width + gap) / (min + gap)); //@c
} //@r`,
  go(T, { width, min, gap, items }) { const n = Math.floor((width + gap) / (min + gap)), k = 480 / width, cw = (width - gap * (n - 1)) / n; let s = 0; T.show(() => ({ width, min, gap }), () => [Win('w', 480, Math.ceil(items / n) * 58 + 6, Array.from({ length: items }, (_, i) => ({ k: i, x: (i % n) * ((s ? cw : min) + gap) * k, y: 4 + Math.floor(i / n) * 58, w: (s ? cw : min) * k, h: 50, s: i + 1, c: s ? 'ok' : 'a', fs: 18 })), `${width}px চওড়া`)]); T.s('c', `প্রতিটা অন্তত ${min}px। ${width}px এ ধরে **${bn(n)}টা** কলাম।`); s = 1; T.s('r', `\`1fr\`: বাকি ফাঁকা জায়গা ভাগ করে প্রতিটা **${Math.round(cw)}px** হলো। width বদলে দেখো!`); return n; } });

F('margin-collapse', { ch: 4, t: 'Margin collapse: ২০ + ৩০ = ৩০?!', fn: 'gapBetween', in: { bottom: 20, top: 30, parent: 'block' }, opts: { parent: ['block', 'flex'] }, fix: (i) => (i.bottom < 0 || i.top < 0 || i.bottom > 80 || i.top > 80) && '০ থেকে ৮০।',
  story: '🤗 উপরের বাক্সের নিচে ২০ margin, নিচের বাক্সের উপরে ৩০। মাপলে ৫০ হওয়ার কথা, অথচ পাও ৩০! দুজন মানুষ ভাবো: একজন বলে “আমার থেকে অন্তত ২০ সেমি দূরে থাকো”, আরেকজন “অন্তত ৩০”। **৩০ দূরে দাঁড়ালেই দুজনের কথা রাখা হয়**। CSS ও এভাবেই ভাবে।',
  tip: 'এটা হয় শুধু উপর-নিচের margin এ, সাধারণ block এর মধ্যে। child এর margin যে parent এর বাইরে বেরিয়ে যায়, সেটাও একই কারণে। flex বা grid এ হয় না, তাই দূরত্ব দিতে `gap` ব্যবহার করলে এই ধাঁধায় পড়তেই হয় না।', say: 'পাশাপাশি দুই block এর উপর-নিচের margin যোগ হয় না, মিশে গিয়ে বড়টা থাকে। flex বা grid এর ভেতরে এটা হয় না, তাই আমি দূরত্বের জন্য gap পছন্দ করি।',
  code: `// .a { margin-bottom } আর .b { margin-top } এর মাঝে
// আসলে ফাঁক কত?
function gapBetween(bottom, top, parent) {
  return parent === "block" ? Math.max(bottom, top) //@c
    : bottom + top; //@f
}`,
  go(T, { bottom, top, parent }) { const r = parent === 'block' ? Math.max(bottom, top) : bottom + top; let s = 0; T.show(() => ({}), () => { const g = s ? r : bottom + top; return [Sc('s', 340, 290, [bx('a', 0, 30, 220, 50, '.a', 'a', { fs: 18 }), box('m1', -30, 55 + bottom / 2, 130, bottom, '', 'on', { r: 0, z: 0 }), box('m2', 30, 55 + g - top / 2, 130, top, '', 'ok', { r: 0, z: 0 }), bx('b', 0, 55 + g + 25, 220, 50, '.b', 'a', { fs: 18 }), txt('g', 145, 55 + g / 2, g + 'px', 'val', 16)])]; }); T.s('f', `হলুদ = a এর ${bottom}, সবুজ = b এর ${top}। যোগ করলে ${bottom + top}।`); s = 1; T.s(parent === 'block' ? 'c' : 'f', parent === 'block' ? `কিন্তু block এ margin দুটো **একে অপরের উপর চলে আসে**: ফাঁক মাত্র **${r}px**।` : `flex এর ভেতরে collapse হয় না: পুরো **${r}px**।`); return r; } });

/* ---------- ৫, ৬ ---------- */
F('scss-nesting', { ch: 5, t: 'SCSS: & দিয়ে নাম জোড়া', concept: true,
  story: '🪄 একই কার্ডের স্টাইলে বারবার `.card__title`, `.card__title:hover` লিখতে লিখতে ক্লান্ত? SCSS এ **শর্টহ্যান্ডে** লেখো, compiler সেটাকে পুরো CSS এ লিখে দেয়। ব্রাউজার শর্টহ্যান্ডটা কোনোদিন দেখেই না। `&` মানে “এখানে parent selector টা বসাও”, তাই `&__title` হয়ে যায় `.card__title`।',
  tip: '২-৩ স্তরের বেশি ভেতরে যেও না। HTML এর মতো করে ৬ স্তর সাজালে বের হয় লম্বা একটা selector, পরে সেটা বদলাতে গেলে specificity এর যুদ্ধ লাগে। `&__title` ধরনের লেখায় ফল হয় একটামাত্র class, তাই এটা নিরাপদ।', say: 'SCSS build এর সময় সাধারণ CSS হয়ে যায়, ব্রাউজার শুধু CSS ই পায়। nesting এ & এর জায়গায় parent selector বসে, তাই hover বা BEM এর নাম লেখা সহজ হয়।',
  code: `.btn {
  padding: 8px; //@a
  &:hover { opacity: 0.8; } //@b
  &--big { padding: 16px; } //@c
  .icon { width: 1em; } //@d
  @media (min-width: 768px) { padding: 12px; } //@e
}`,
  go(T) { const o = []; T.show(() => ({}), () => [Rows('r', o.map((s, i) => ({ s, c: i === o.length - 1 ? 'on' : 'ok' })), { w: 400, label: 'ব্রাউজার যা পায় (CSS)', min: 5 })]); [['a', '.btn { padding: 8px }', 'সাধারণ নিয়ম, যেমন আছে।'], ['b', '.btn:hover { opacity: 0.8 }', '`&` এর জায়গায় বসলো **.btn**।'], ['c', '.btn--big { padding: 16px }', 'নাম **জোড়া লাগলো**: .btn--big। BEM এর জন্য দারুণ।'], ['d', '.btn .icon { width: 1em }', '`&` ছাড়া: মাঝে **ফাঁকা** পড়ে, মানে “ভেতরের”।'], ['e', '@media … { .btn { padding: 12px } }', 'media query ভেতরে লিখলেও বাইরে বেরিয়ে আসে।']].forEach(([t, s, m]) => { o.push(s); T.s(t, m); }); } });

F('scss-mixin', { ch: 5, t: 'Mixin নাকি @extend?', concept: true, in: { how: '@include' }, opts: { how: ['@include', '@extend'] },
  story: '📋 দুইটা বাটনেরই একই ৫ লাইনের স্টাইল লাগবে। **mixin** হলে নিয়মটা দুজনের খাতাতেই **কপি** হয়ে যায়, ফাইলে লেখা দুইবার। **@extend** হলে নিয়ম লেখা থাকে এক জায়গায়, মাথায় দুজনের **নাম পাশাপাশি**। শুনে extend ভালো মনে হয়, ফাইল তো ছোট! তাহলে সবাই mixin নেয় কেন?',
  tip: 'কারণ কপি করা লেখা gzip প্রায় মুছে ফেলে, তাই মাপের লাভটা সামান্য। আর @extend অচেনা জায়গার selector জোড়া দিয়ে ক্রম পাল্টে দিতে পারে, বাগ খুঁজে পাওয়া কঠিন হয়। mixin এ argument ও দেওয়া যায়। তাই নিশ্চিত না হলে mixin।', say: 'mixin পুরো নিয়মগুলো কপি করে বসায় আর argument নিতে পারে। @extend selector গুলোকে এক নিয়মের নিচে জোড়া দেয়, ফাইল ছোট হয়, কিন্তু অপ্রত্যাশিত জোড়া লাগতে পারে। তাই আমি সাধারণত mixin নিই।',
  code: ({ how }) => `${how === '@include' ? '@mixin' : '%'}${how === '@include' ? ' truncate' : 'truncate'} { overflow: hidden; } //@m
.title { ${how} ${how === '@include' ? '' : '%'}truncate; } //@a
.name { ${how} ${how === '@include' ? '' : '%'}truncate; } //@b`,
  go(T, { how }) { const I = how === '@include', o = []; T.show(() => ({}), () => [Rows('r', o.map((s, i) => ({ s, c: i === o.length - 1 ? 'on' : 'ok' })), { w: 380, label: 'তৈরি হওয়া CSS', min: 2 })]); T.s('m', 'নিয়মটা একবার লিখলাম। এখনো CSS এ **কিছুই আসেনি**।'); o.push('.title { overflow: hidden }'); T.s('a', '.title ব্যবহার করলো।'); if (I) { o.push('.name { overflow: hidden }'); T.s('b', '.name এর জন্য **আবার কপি**। CSS একটু বড়, কিন্তু সোজাসাপ্টা।'); } else { o[0] = '.title, .name { overflow: hidden }'; T.s('b', 'নতুন লাইন না, **নামটা পাশে** বসলো। CSS ছোট, কিন্তু selector গুলো এখন একসাথে বাঁধা।'); } } });

F('tw-dynamic', { ch: 6, t: 'Tailwind এর ১ নম্বর বাগ', concept: true, in: { code: 'জোড়া লাগানো' }, opts: { code: ['জোড়া লাগানো', 'পুরো নাম'] },
  story: '🔎 `"bg-" + color + "-500"` লিখলে, নিজের কম্পিউটারে লাল দেখা গেলো, production এ গিয়ে রঙ উধাও! Tailwind আসলে একজন **পাঠক**: সে তোমার ফাইলগুলো লেখা হিসেবে পড়ে ক্লাসের নাম খোঁজে, কোড চালিয়ে দেখে না। তার চোখে “bg-red-500” কথাটা কোথাও **লেখাই নেই**, তাই CSS ও বানায়নি।',
  tip: 'নিয়ম একটাই: ক্লাসের **পুরো নাম** কোডের কোথাও আস্ত লেখা থাকতে হবে। একটা map রাখো: `{ red: "bg-red-500", blue: "bg-blue-500" }`, তারপর `map[color]`। আগে কাজ করছিল কেন? কারণ অন্য কোনো ফাইলে ওই নামটা আস্ত লেখা ছিল।', say: 'Tailwind build এর সময় source কোড লেখা হিসেবে স্ক্যান করে ক্লাস খোঁজে, কোড চালায় না। তাই string জোড়া দিয়ে বানানো ক্লাস সে দেখে না, আর আমি পুরো নাম লেখা একটা map ব্যবহার করি।',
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
  story: '🧥 নতুনরা ভাবে `md:` মানে “ট্যাবলেটে”। তারপর ল্যাপটপেও একই স্টাইল দেখে অবাক হয়। আসলে এটা জামার উপর জামা পরা: `p-2` সবসময় গায়ে। স্ক্রিন ৭৬৮px হলে তার উপর `md:p-4`, ১০২৪ হলে আরও উপর `lg:p-8`। **সবার উপরের জামাটাই** চোখে পড়ে।',
  tip: 'prefix ছাড়া মানে সব মাপে, `md:` মানে “৭৬৮px **থেকে শুরু করে** উপরে সব”। তাই আগে মোবাইলের জন্য লেখো, তারপর বড় স্ক্রিনে যেটুকু বদলায় শুধু সেটুকু যোগ করো। মোবাইলের জন্য `sm:` লেখা সবচেয়ে সাধারণ ভুল।', say: 'Tailwind mobile first: prefix ছাড়া ক্লাস সব স্ক্রিনে চলে, আর md বা lg হলো min-width media query। তাই ছোট স্ক্রিন থেকে শুরু করে বড়তে শুধু যা বদলায় সেটুকু লিখি।',
  code: `// class="p-2 md:p-4 lg:p-8"
function active(width) {
  let now = "p-2"; //@a
  if (width >= 768) now = "md:p-4"; //@b
  if (width >= 1024) now = "lg:p-8"; //@c
  return now; //@r
}`,
  go(T, { width }) { const L = [['p-2', 0], ['md:p-4', 768], ['lg:p-8', 1024]]; let n = 0, now = 'p-2'; T.show(() => ({ width, now }), () => [Sc('s', 520, 110, [line('ax', -240, 80, 240, 80, 'cup'), L.map(([c, b], i) => [bx('l' + i, -240 + (b / 1600) * 480 + 42, 30, 84, 34, c, i >= n ? 'ghost' : c === now ? 'ok' : width >= b ? 'dimb' : 'no'), line('t' + i, -240 + (b / 1600) * 480, 48, -240 + (b / 1600) * 480, 86, 'cup'), txt('b' + i, -240 + (b / 1600) * 480, 98, b, 'idx', 12)]), line('w', -240 + (width / 1600) * 480, 4, -240 + (width / 1600) * 480, 90, 'sweep', { z: 2 })])]); n = 1; T.s('a', 'p-2 সবার জন্য। লাল দাগ = স্ক্রিনের চওড়া।'); n = 2; if (width >= 768) now = 'md:p-4'; T.s('b', width >= 768 ? `${width} ≥ ৭৬৮, md **চালু**।` : `${width} < ৭৬৮, md বন্ধ।`); n = 3; if (width >= 1024) now = 'lg:p-8'; T.s('c', width >= 1024 ? `${width} ≥ ১০২৪, lg ও **চালু**, md এর উপরে।` : `${width} < ১০২৪, lg বন্ধ।`); T.s('r', `এখন কাজ করছে **${now}**।`); return now; } });
