/* ফ্রন্টএন্ড ১৬–২২ : Browser, Security, Testing, Git, Build, System Design, Machine Coding */
F('url-journey', { ch: 16, t: 'URL লিখে Enter চাপলে কী হয়?', concept: true,
  story: '📮 বন্ধুকে চিঠি পাঠাবে। আগে ফোনবুকে **ঠিকানা** (DNS), তারপর ফোন করে “আছ?” (TCP), তারপর **গোপন ভাষা** ঠিক করা (TLS), তারপর চিঠি (HTTP), উত্তর এলে পড়ে **ছবি আঁকা**।',
  tip: 'DNS → TCP → TLS → HTTP → DOM + CSSOM → Layout → Paint → Composite।', say: 'DNS, TCP/QUIC, TLS, HTTP request, তারপর HTML parse করে DOM/CSSOM, render tree, layout, paint, composite।',
  code: `https://shop.com ⏎ //@u
1. DNS: shop.com → 93.184.10.5 //@d
2. TCP: SYN → SYN-ACK → ACK //@t
3. TLS: 🔒 চাবি বিনিময় //@s
4. GET / HTTP → 200 OK + HTML //@h
5. DOM + CSSOM → render tree //@p
6. layout → paint → composite //@r`,
  go(T) { let at = 0, pk = 'shop.com?', scr = '', c = 'ghost'; T.show(() => ({}), () => [Flow('f', ['URL', 'DNS', 'TCP', 'TLS', 'HTTP', 'DOM', 'আঁকা'], at, pk, { sp: 96 }), Win('w', 260, 60, [{ k: 's', x: 20, y: 10, w: 220, h: 40, s: scr || 'সাদা', c }])]); T.s('u', 'আগে দেখে cache এ আছে কি না। নেই।'); at = 1; pk = '93.184.10.5'; T.s('d', 'নাম থেকে **IP ঠিকানা** বের হলো।'); at = 2; pk = '🤝 ×3'; T.s('t', 'তিনবার হাত মেলানো: “আছ?” “আছি!” “চলো।”'); at = 3; pk = '🔒'; T.s('s', 'গোপন চাবি ঠিক হলো। মাঝে কেউ পড়তে পারবে না।'); at = 4; pk = '200 + HTML'; T.s('h', 'চাইলাম, সার্ভার HTML পাঠালো।'); at = 5; pk = '🌳'; T.s('p', 'HTML থেকে DOM, CSS থেকে CSSOM, দুটো মিলে **render tree**।'); at = 6; pk = '🎨'; scr = '🛍️ shop.com'; c = 'ok'; T.s('r', 'কে কোথায় (layout) → রঙ (paint) → স্তর জোড়া (composite)। পেজ হাজির!'); } });

F('layout-thrash', { ch: 16, t: 'Reflow: বারবার ফিতা দিয়ে মাপা', concept: true, in: { how: 'মাপো-লেখো-মাপো' }, opts: { how: ['মাপো-লেখো-মাপো', 'আগে সব মাপো'] },
  story: '📏 দর্জি একজনকে মেপে জামা কাটে, তারপর আবার ফিতা আনতে যায়… প্রতিবার! তার চেয়ে **সবাইকে একবারে মেপে**, তারপর সব কাটলে অনেক দ্রুত।',
  tip: 'পড়া (offsetWidth) আর লেখা (style) মিশিও না। নড়াচড়া `transform` দিয়ে করো, layout লাগে না।', say: 'write এর পর read করলে forced synchronous layout হয়; read batch করে তারপর write করো।',
  code: ({ how }) => how === 'আগে সব মাপো' ? `const w = items.map((el) => el.offsetWidth); // মাপো //@r
items.forEach((el, i) => { el.style.width = w[i] + 10 + "px"; }); //@w
// layout একবারই //@e` : `items.forEach((el) => {
  const w = el.offsetWidth; // মাপো → layout লাগবে! //@r
  el.style.width = w + 10 + "px"; // লেখো //@w
}); //@e`,
  go(T, { how }) { const B = how !== 'আগে সব মাপো', ev = []; let n = 0; T.show(() => ({ 'layout হলো': n }), () => [Arr('e', ev, { idx: false, slots: B ? 9 : 8, cw: 66, c: (i, v) => v.includes('layout') ? 'no' : v.includes('মাপো') ? 'a' : 'ok', label: 'ব্রাউজার যা করছে' })]); if (B) { for (let i = 0; i < 3; i++) { n++; ev.push('📐 layout', '👀 মাপো'); T.s('r', i ? 'আগের লেখায় মাপ বদলে গেছে, তাই আবার **পুরো layout**! 😫' : 'মাপতে হলে layout ঠিক থাকা চাই।'); ev.push('✏️ লেখো'); T.s('w', 'চওড়া বদলালাম। layout এখন **বাসি**।'); } T.s('e', '৩টার জন্য ৩ বার। ১০০০টা হলে ১০০০ বার! পেজ আটকে যাবে।'); } else { n = 1; ev.push('📐 layout', '👀 মাপো', '👀 মাপো', '👀 মাপো'); T.s('r', 'একবার layout, তারপর সবাইকে মাপলাম।'); ev.push('✏️ লেখো', '✏️ লেখো', '✏️ লেখো'); T.s('w', 'এবার সব লিখলাম, মাঝে কিছু মাপিনি।'); n = 2; ev.push('📐 layout'); T.s('e', 'শেষে আর মাত্র একবার। যত item ই হোক, মোট **২ বার**। ⚡'); } } });

F('http-cache', { ch: 16, t: 'HTTP cache: আবার আনবো?', concept: true, in: { file: 'app.3f9a2.js' }, opts: { file: ['app.3f9a2.js', 'index.html'] },
  story: '🥛 দুধের প্যাকেটে লেখা “১ বছর ভালো থাকবে” হলে দোকানে যেতে হয় না। আর “**প্রতিবার জিজ্ঞেস করে খেও**” লেখা থাকলে ফোন করো: “ঠিক আছে তো?” “আছে” (304), নতুন কেনা লাগলো না।',
  tip: 'hash ওয়ালা ফাইল → ১ বছর + immutable। index.html → no-cache। গোপন ডেটা → no-store।', say: 'Hashed asset long max-age; HTML no-cache সহ ETag revalidate, না বদলালে 304 (body ছাড়া)।',
  code: ({ file }) => file === 'index.html' ? `GET /index.html → 200 //@1
Cache-Control: no-cache //@c
ETag: "v1"
// আবার এলাম
If-None-Match: "v1" → 304 Not Modified //@2
// ডিপ্লয়ের পর
If-None-Match: "v1" → 200, ETag: "v2" //@3` : `GET /app.3f9a2.js → 200 //@1
Cache-Control: max-age=31536000, immutable //@c
// আবার এলাম → সার্ভারে গেলামই না //@2
// ডিপ্লয়ের পর নাম বদলে গেছে
GET /app.77c01.js → 200 //@3`,
  go(T, { file }) { const H = file === 'index.html'; let ch = null, kb = 0, w = null, m = ''; T.show(() => ({ 'নামলো': kb + 'KB' }), () => [Sc('s', 560, 120, [ob('c', -150, 10, '💾 ব্রাউজার cache', ch ? [[ch, undefined, 'ok']] : [], { min: 1, w: 190 }), bx('sv', 190, 48, 130, 56, '🖥️ সার্ভার', 'b'), w ? ar('w', w === 'go' ? -50 : 120, 48, w === 'go' ? 120 : -50, 48, 'good', { s: m }) : null])]); w = 'back'; m = '200 + ফাইল'; kb = H ? 5 : 80; ch = H ? 'index v1' : 'app.3f9a2'; T.s('1', 'প্রথমবার: পুরো ফাইল নামলো।'); w = null; T.s('c', H ? '`no-cache` মানে রাখো, কিন্তু **প্রতিবার জিজ্ঞেস করে** ব্যবহার করো।' : '`immutable`: এক বছর নিশ্চিন্ত, এই নামের ফাইল **কখনো বদলাবে না**।'); if (H) { w = 'go'; m = '"v1" ঠিক আছে?'; T.s('2', 'আবার এলাম, জিজ্ঞেস করলাম।'); w = 'back'; m = '304 ✔'; T.s('2', '“বদলায়নি”। শুধু ছোট্ট উত্তর, **ফাইল আবার নামেনি**।'); ch = 'index v2'; kb += 5; m = '200 v2'; T.s('3', 'ডিপ্লয়ের পর: “বদলেছে, এই নাও নতুনটা”।'); } else { T.s('2', 'আবার এলাম: সার্ভারকে **জিজ্ঞেসও করলাম না**। 0ms! ⚡'); w = 'back'; m = '200 নতুন নাম'; ch = 'app.77c01'; kb += 80; T.s('3', 'কোড বদলালে **ফাইলের নামই** বদলায়, তাই পুরনো cache সমস্যা করে না।'); } } });

F('cors', { ch: 16, t: 'CORS: দারোয়ানের অনুমতি', concept: true, in: { server: 'অনুমতি নেই' }, opts: { server: ['অনুমতি নেই', 'অনুমতি আছে'] },
  story: '💂 app.com এর বাচ্চা api.com এর বাড়ি থেকে জিনিস আনতে চায়। **ব্রাউজার-দারোয়ান** আগে ওই বাড়িতে ফোন করে (OPTIONS): “ও কি নিতে পারে?” না বললে জিনিস হাতে দেয় না।',
  tip: 'সমাধান **সার্ভারে** (header), ফ্রন্টএন্ডে না। CORS ব্রাউজারের নিয়ম, curl মানে না।', say: 'Same-Origin Policy ব্রাউজার চাপায়; non-simple request এ OPTIONS preflight; সার্ভার Allow-Origin দিলে পড়া যায়।',
  code: ({ server }) => `// https://app.com থেকে
fetch("https://api.com/me", {
  method: "PUT", headers: { "Content-Type": "application/json" } }); //@f
// ব্রাউজার আগে পাঠায়:
OPTIONS /me   Origin: https://app.com //@o
// সার্ভারের উত্তর:
${server === 'অনুমতি আছে' ? 'Access-Control-Allow-Origin: https://app.com' : '(কোনো Allow header নেই)'} //@a
PUT /me → 200 //@p`,
  go(T, { server }) { const ok = server === 'অনুমতি আছে'; let w = null, m = '', c = '', g = 'a'; T.show(() => ({}), () => [Sc('s', 640, 110, [bx('j', -250, 55, 110, 50, 'app.com JS', c), bx('b', -60, 55, 130, 70, '💂 ব্রাউজার', g), bx('v', 240, 55, 120, 50, 'api.com', 'b'), ar('0', -193, 55, -128, 55, 'good'), w ? ar('w', w > 0 ? 8 : 176, 55, w > 0 ? 176 : 8, 55, m.includes('✗') ? 'bad' : 'good', { s: m }) : null])]); T.s('f', 'JS অন্য origin এ PUT করতে চায়।'); w = 1; m = 'OPTIONS?'; g = 'on'; T.s('o', 'দারোয়ান আসল রিকোয়েস্ট **আটকে রেখে** আগে অনুমতি চাইলো (preflight)।'); w = -1; m = ok ? 'Allow ✔' : 'চুপ ✗'; T.s('a', ok ? 'সার্ভার বললো: app.com **আসতে পারে**।' : 'সার্ভার কোনো অনুমতি দিলো না।'); if (ok) { w = 1; m = 'PUT'; g = 'ok'; T.s('p', 'এবার আসল PUT গেলো।'); w = -1; m = '200'; c = 'ok'; T.s('p', 'উত্তর JS এর হাতে। ✅'); } else { w = null; g = 'no'; c = 'no'; T.s('p', '**CORS error**। PUT পাঠানোই হলো না। ঠিক করতে হবে api.com এর সার্ভারে।'); } } });

F('realtime', { ch: 16, t: 'Polling, SSE, WebSocket', concept: true, in: { way: 'polling' }, opts: { way: ['polling', 'SSE', 'WebSocket'] },
  story: '🍕 **Polling**: প্রতি মিনিটে দোকানে ফোন “হয়েছে?” **SSE**: দোকান লাইনে থাকে, হলেই জানায় (তুমি শুধু শোনো)। **WebSocket**: ফোনে দুজনেই **যখন খুশি** কথা বলে।',
  tip: 'নোটিফিকেশন, AI এর লেখা আসা → SSE। চ্যাট, গেম → WebSocket। কম বদলায় → polling।', say: 'Polling সহজ কিন্তু অপচয়; SSE server→client stream, auto reconnect; WebSocket full duplex।',
  code: ({ way }) => ({ polling: 'setInterval(() => fetch("/new"), 5000); //@a\n// বেশিরভাগ সময় উত্তর: "কিছু নেই" //@b\n// খবর এলেও জানতে দেরি //@c', SSE: 'const es = new EventSource("/stream"); //@a\nes.onmessage = (e) => show(e.data); //@b\n// লাইন খোলাই থাকে, একমুখী //@c', WebSocket: 'const ws = new WebSocket("wss://chat"); //@a\nws.onmessage = (e) => show(e.data); //@b\nws.send("হ্যালো"); // আমিও পাঠাই //@c' }[way]),
  go(T, { way }) { let cl = [], sv = [], now = 0, n = 0; T.show(() => ({ 'রিকোয়েস্ট': n }), () => [Time('t', [{ n: '🧑 তুমি', ev: cl }, { n: '🖥️ সার্ভার', ev: sv }], { max: 400, now, tick: 100 })]); const c = (t, s, k = 'a') => cl.push({ t, s, c: k }), s = (t, x, k) => sv.push({ t, s: x, c: k }); if (way === 'polling') { for (const t of [0, 100, 200]) { n++; now = t; c(t, '?'); s(t, t === 200 ? '✉️' : '✗', t === 200 ? 'ok' : 'dimb'); if (t === 100) T.s('b', '“হয়েছে?” “না।” “হয়েছে?” “না।” অপচয়!'); else if (!t) T.s('a', '“নতুন কিছু?” “না।”'); else T.s('c', 'খবরটা এসেছিল ১২০ এ, জানলাম **২০০ তে**।'); } } else { n = 1; c(0, '📞'); sv.push({ t: 5, to: 400, s: '', c: 'win', k: 'ln' }); now = 10; T.s('a', 'একবারই ফোন। লাইন **খোলা থাকলো**।'); now = 120; s(120, '✉️', 'ok'); T.s('b', 'খবর আসা **মাত্রই** পেলাম।'); now = 220; s(220, '✉️', 'ok'); T.s('b', 'আরেকটা। নতুন রিকোয়েস্ট লাগেনি।'); if (way === 'SSE') T.s('c', 'কিন্তু এই লাইনে আমি কিছু **বলতে পারি না**। বলতে হলে আলাদা fetch।'); else { now = 300; c(300, '💬', 'on'); T.s('c', 'একই লাইনে আমিও **পাঠালাম**! দুই দিকেই কথা।'); } } } });

F('cls', { ch: 16, t: 'CLS: লাফানো পেজ', concept: true, in: { img: 'মাপ ছাড়া' }, opts: { img: ['মাপ ছাড়া', 'width/height সহ'] },
  story: '🪑 বসতে যাচ্ছ, ঠিক তখনই কেউ চেয়ার **সরিয়ে দিলো**! পেজে “বাতিল” চাপতে গিয়ে ছবি লোড হলো, সব নিচে নামলো, আর আঙুল পড়লো “**কিনুন**” এ।',
  tip: 'ছবি, বিজ্ঞাপন, ভিডিওর জন্য **আগে থেকে জায়গা রাখো**। লক্ষ্য: CLS ≤ ০.১, LCP ≤ ২.৫s, INP ≤ ২০০ms।', say: 'CLS visual stability মাপে; media তে dimension/aspect-ratio দিয়ে জায়গা reserve করলে layout shift হয় না।',
  code: ({ img }) => `<img src="cat.jpg"${img === 'মাপ ছাড়া' ? '' : ' width="400" height="200"'}> //@i
<button>কিনুন</button>
<button>বাতিল</button> //@b`,
  go(T, { img }) { const B = img === 'মাপ ছাড়া'; let L = false, f = false; T.show(() => ({}), () => { const o = B && !L ? 0 : 92; return [Win('w', 260, 200, [B && !L ? null : { k: 'i', x: 15, y: 8, w: 230, h: 84, s: L ? '🐱' : 'জায়গা রাখা', c: L ? 'b' : 'ghost', fs: L ? 34 : 14 }, { k: 'k', x: 15, y: 10 + o, w: 230, h: 40, s: 'কিনুন', c: f && B ? 'no' : '' }, { k: 'c', x: 15, y: 58 + o, w: 230, h: 40, s: 'বাতিল', c: f && !B ? 'ok' : '' }, { k: 'p', x: 170, y: B ? 64 : 158, w: 32, h: 28, s: '👆', c: 'on', z: 2, fs: 17 }])]; }); T.s('b', 'পেজ এলো, ছবি এখনো আসেনি। তুমি “বাতিল” এ চাপতে যাচ্ছ।'); if (B) T.ask('এই মুহূর্তে ছবি এলে কী হবে?', ['কিছু না', 'সব নিচে নামবে'], 1); L = true; T.s('i', B ? 'ছবি এসে সবাইকে **ধাক্কা দিয়ে** নিচে নামালো!' : 'ছবি এসে নিজের **রাখা জায়গায়** বসলো। কেউ নড়েনি।'); f = true; T.s('b', B ? 'আঙুল পড়লো ছবির উপর, “বাতিল” চলে গেছে নিচে। 😡' : '“বাতিল” এ ঠিকঠাক চাপ পড়লো। 😌'); } });

/* ---------- ১৭ ---------- */
F('xss', { ch: 17, t: 'XSS: কমেন্টে লুকানো কোড', fn: 'render', in: { comment: '<img onerror=steal()>', escape: 'না' }, opts: { escape: ['না', 'হ্যাঁ'] }, max: 30,
  story: '🎭 কেউ দেয়ালে কাগজ সাঁটালো: “যে পড়বে সে চাবি দাও”। পড়ে **কাজ করলে** সর্বনাশ, শুধু **লেখা হিসেবে দেখলে** সমস্যা নেই। escape মানে কাগজকে কাগজই রাখা।',
  tip: 'React এর `{text}` নিজেই escape করে। `innerHTML`/`dangerouslySetInnerHTML` লাগলে আগে DOMPurify।', say: 'Untrusted ডেটা HTML হিসেবে চললে XSS; output escape, sanitize, CSP ও HttpOnly cookie দিয়ে ঠেকাও।',
  code: `function render(comment, escape) {
  if (escape === "না") return comment; // innerHTML এ সরাসরি //@x
  return comment
    .replace(/&/g, "&amp;") //@a
    .replace(/</g, "&lt;") //@l
    .replace(/>/g, "&gt;"); //@g
} //@r`,
  go(T, { comment: c0, escape }) { let s = c0, st = '', c = ''; const tag = /<[a-z]/i.test(c0); T.show(() => ({}), () => [Sc('s', 560, 60, [bx('v', 0, 30, 520, 44, s, 'on', { fs: 17 })], 'HTML এ যা বসবে'), Win('w', 300, 60, [{ k: 'p', x: 15, y: 10, w: 270, h: 40, s: st || '…', c }], 'পেজ')]); if (escape === 'না') { T.s('x', 'কমেন্ট **যেমন আছে তেমনই** বসালাম।'); st = tag ? '😈 ব্রাউজার কোড চালালো!' : c0; c = tag ? 'no' : 'ok'; T.s('r', tag ? 'ব্রাউজার এটাকে **আসল ট্যাগ** ভাবলো। খারাপ কোড এখন ইউজারের নামে চলছে!' : 'এবার ক্ষতি হয়নি, কিন্তু দরজা খোলা আছে।'); return s; } s = s.replace(/&/g, '&amp;'); T.s('a', '`&` → `&amp;`'); s = s.replace(/</g, '&lt;'); T.s('l', '`<` → `&lt;` এখন আর ট্যাগ **শুরু হতে পারে না**।'); s = s.replace(/>/g, '&gt;'); T.s('g', '`>` → `&gt;`'); st = c0; c = 'ok'; T.s('r', 'পেজে **শুধু লেখা** হিসেবে দেখা গেলো। কিছু চললো না। ✅'); return s; } });

F('csrf', { ch: 17, t: 'CSRF: তোমার নামে অন্যের কাজ', concept: true, in: { cookie: 'SameSite=None' }, opts: { cookie: ['SameSite=None', 'SameSite=Lax'] },
  story: '🪪 তোমার আইডি কার্ড গলায়। দুষ্টু লোক তোমাকে ঠেলে ব্যাংকের কাউন্টারে পাঠালো, হাতে চিরকুট “টাকা পাঠাও”। ব্যাংক কার্ড দেখে ভাবলো **তুমিই** চেয়েছ!',
  tip: '`SameSite=Lax` + CSRF token। আর GET দিয়ে কখনো কিছু বদলাবে না।', say: 'ব্রাউজার নিজে cookie জুড়ে দেয় বলে CSRF হয়; SameSite, CSRF token, Origin check দিয়ে ঠেকাও।',
  code: ({ cookie }) => `Set-Cookie: sid=abc; HttpOnly; Secure; ${cookie} //@c
// তুমি bank.com এ লগইন করা //@l
// evil.com এর পেজ নিজে নিজে ফর্ম পাঠায়:
POST https://bank.com/transfer?to=thief //@e
// ব্রাউজার কি cookie জুড়বে? //@b`,
  go(T, { cookie }) { const bad = cookie === 'SameSite=None'; let s = 0; T.show(() => ({}), () => [Sc('s', 600, 130, [bx('u', -220, 65, 120, 50, '🧑 🪪 sid', 'a'), s > 0 ? bx('e', 0, 24, 130, 40, '😈 evil.com', 'no') : null, bx('b', 220, 65, 130, 60, s === 3 ? bad ? '💸 পাঠালাম' : '🚫 তুমি কে?' : '🏦 bank.com', s === 3 ? bad ? 'no' : 'ok' : 'b'), s > 1 ? ar('w', -158, 80, 152, 80, bad ? 'bad' : '', { s: bad ? 'POST + 🪪 cookie' : 'POST (cookie ছাড়া)' }) : null])]); T.s('l', 'ব্যাংকে লগইন, ব্রাউজারে cookie আছে।'); s = 1; T.s('e', 'অন্য ট্যাবে evil.com খুললে। সে গোপনে ব্যাংকে ফর্ম পাঠালো।'); s = 2; T.s('b', bad ? 'ব্রাউজার **নিজে থেকেই** ব্যাংকের cookie জুড়ে দিলো!' : '`SameSite=Lax`: অন্য সাইট থেকে আসা POST এ cookie **গেলো না**।'); s = 3; T.s('c', bad ? 'ব্যাংক ভাবলো তুমিই। টাকা চলে গেলো। 😱' : 'ব্যাংক চিনলোই না। টাকা নিরাপদ। ✅'); } });

F('token-refresh', { ch: 17, t: 'Access ও Refresh token', concept: true,
  story: '🎡 মেলার **হাতের ব্যান্ড** (access token) ১৫ মিনিটে রঙ হারায়। পকেটে আছে **মূল টিকিট** (refresh token), সেটা দেখিয়ে গেট থেকে নতুন ব্যান্ড নাও। ব্যান্ড চুরি হলেও বেশিক্ষণ চলবে না।',
  tip: 'access → মেমোরিতে, অল্প সময়। refresh → HttpOnly cookie। ৪০১ পেলে একবার refresh করে আবার চেষ্টা।', say: 'Short-lived access token মেমোরিতে, refresh token HttpOnly cookie তে; 401 এ refresh করে request আবার পাঠাও।',
  code: `let access = "A1"; // মেমোরিতে, ১৫ মিনিট
let res = await api("/me"); //@1
if (res.status === 401) { //@x
  access = await post("/refresh"); // cookie নিজেই যায় //@r
  res = await api("/me"); // আবার //@2
}`,
  go(T) { let a = 'A1 ✔', ac = 'ok', w = null, m = '', bad = false; T.show(() => ({}), () => [Sc('s', 580, 120, [ob('c', -180, 0, '🧑 ব্রাউজার', [['access', a, ac], ['refresh 🔒', 'cookie', 'b']], { w: 200 }), bx('v', 210, 48, 120, 56, '🖥️ সার্ভার', 'b'), w ? ar('w', w > 0 ? -76 : 146, 48, w > 0 ? 146 : -76, 48, bad ? 'bad' : 'good', { s: m }) : null])]); w = 1; m = '/me + A1'; T.s('1', 'ব্যান্ড দেখিয়ে ঢুকলাম। ঠিকঠাক।'); a = 'A1 ⌛'; ac = 'no'; T.s('1', '১৫ মিনিট পর একই ব্যান্ড, কিন্তু **মেয়াদ শেষ**।'); w = -1; m = '401'; bad = true; T.s('x', 'সার্ভার: **401**, ব্যান্ড চলবে না।'); bad = false; w = 1; m = '/refresh + 🍪'; T.s('r', 'ইউজারকে না জানিয়েই মূল টিকিট দেখালাম।'); w = -1; m = 'নতুন A2'; a = 'A2 ✔'; ac = 'ok'; T.s('r', 'নতুন ব্যান্ড **A2** পেলাম।'); w = 1; m = '/me + A2'; T.s('2', 'আগের রিকোয়েস্ট আবার। ইউজার টেরই পেলো না! 🎉'); } });

/* ---------- ১৮ ---------- */
F('test-trophy', { ch: 18, t: 'Testing: কোন টেস্ট কত?', concept: true,
  story: '🚲 সাইকেল বানিয়ে পরীক্ষা: নাটবল্টু আলাদা দেখা (**unit**), চাকা-চেইন একসাথে ঘোরানো (**integration**), রাস্তায় চালানো (**e2e**)। রাস্তায় রোজ ১০০ বার চালাবে না, কিন্তু একবারও না চালিয়ে বেচবেও না।',
  tip: 'ফ্রন্টএন্ডে integration সবচেয়ে লাভের। e2e শুধু লগইন, পেমেন্টের মতো জরুরি পথে।', say: 'Testing trophy: static, unit, সবচেয়ে বেশি integration, অল্প e2e; ব্যবহারকারীর মতো করে টেস্ট।',
  code: `tsc --noEmit && eslint . // static //@s
expect(formatPrice(1999)).toBe("$19.99"); // unit //@u
await user.click(getByRole("button")); // integration //@i
await page.goto("/checkout"); // e2e //@e`,
  go(T) { const L = [['e2e 🐢', 130, 'no'], ['integration', 300, 'ok'], ['unit', 210, 'a'], ['static', 250, 'b']], info = { 3: 'ফ্রি, সবসময় চালু', 2: 'খুব দ্রুত', 1: 'সবচেয়ে লাভ', 0: 'ধীর, অল্প রাখো' }; let n = 4; T.show(() => ({}), () => [Sc('s', 560, 200, [L.map(([t, w, c], i) => i >= n ? [bx('l' + i, -90, 28 + i * 46, w, 38, t, c), txt('t' + i, 170, 28 + i * 46, info[i], 'val', 15)] : null)])]); n = 3; T.s('s', 'ভিত্তি: TypeScript আর ESLint কোনো টেস্ট না লিখেই অনেক বাগ ধরে।'); n = 2; T.s('u', 'ছোট ফাংশন একা একা।'); n = 1; T.s('i', 'component আসল বাচ্চাসহ, **ইউজারের মতো** ক্লিক করে। সবচেয়ে মোটা অংশ।'); n = 0; T.s('e', 'আসল ব্রাউজারে পুরো পথ। দামি, তাই অল্প।'); } });

F('rtl-query', { ch: 18, t: 'getBy, queryBy, findBy', concept: true, in: { when: 'আছে' }, opts: { when: ['আছে', 'নেই', 'পরে আসে'] },
  story: '🙋 হাজিরা ডাকা। **getBy**: “রিমি থাকতেই হবে!” না থাকলে চিৎকার। **queryBy**: “রিমি আছ?” না থাকলে চুপচাপ null। **findBy**: “রিমি আসছে, একটু **অপেক্ষা** করি”।',
  tip: 'আছে → getBy। নেই প্রমাণ করতে → queryBy। পরে আসবে → await findBy। আগে `getByRole` চেষ্টা করো।', say: 'getBy না পেলে throw, queryBy null (absence), findBy async অপেক্ষা; role দিয়ে খোঁজা সবচেয়ে ভালো।',
  code: `screen.getByRole("alert"); //@g
screen.queryByRole("alert"); //@q
await screen.findByRole("alert"); //@f`,
  go(T, { when }) { const R = { 'আছে': ['✔ element', '✔ element', '✔ element'], 'নেই': ['💥 throw', 'null', '⏳ → 💥 reject'], 'পরে আসে': ['💥 throw', 'null', '⏳ → ✔ element'] }[when]; let n = 0, v = when === 'আছে'; T.show(() => ({}), () => [Row(Win('w', 170, 80, [{ k: 'a', x: 15, y: 20, w: 140, h: 40, s: v ? '🔔 alert' : 'নেই', c: v ? 'on' : 'ghost' }], 'পর্দা'), Rows('r', ['getBy', 'queryBy', 'findBy'].map((q, i) => ({ s: `${q}: ${i < n ? R[i] : '…'}`, c: i < n ? R[i].endsWith('element') ? 'ok' : R[i] === 'null' ? 'a' : 'no' : '' })), { w: 260 }))]); n = 1; T.s('g', R[0].startsWith('✔') ? 'পেয়ে গেছে।' : 'এখনই নেই? টেস্ট **সাথে সাথে ফেল**।'); n = 2; T.s('q', R[1] === 'null' ? 'চুপচাপ **null**। “নেই” প্রমাণ করতে এটাই লাগে।' : 'এটাও পেলো।'); if (when === 'পরে আসে') { T.s('f', 'findBy বারবার দেখছে (ডিফল্ট ১ সেকেন্ড পর্যন্ত)…'); v = true; } n = 3; T.s('f', { 'আছে': 'আছে বলে সাথে সাথেই পেলো।', 'নেই': '১ সেকেন্ড অপেক্ষা করেও এলো না, তাই reject।', 'পরে আসে': 'এসে গেছে! API এর পর যা দেখা যায় তার জন্য **findBy**।' }[when]); } });

/* ---------- ১৯ Git ---------- */
const gitG = (nodes, edges, refs) => [Sc('g', 600, 190, [edges.map(([a, b]) => { const A = nodes[a], B = nodes[b]; return A && B ? line('e' + a + b, A[0], A[1], B[0], B[1], 'edge') : null; }), Object.entries(nodes).map(([k, [x, y, c, t]]) => box('c' + k, x, y, 46, 46, t || k, c || 'a', { r: 23, fs: 16 })), refs.map(([n, x, y, c]) => bx('r' + n, x, y, Math.max(58, n.length * 9 + 16), 26, n, c || 'ptr', { r: 13, fs: 13.5, z: 2 }))])];
F('git-areas', { ch: 19, t: 'Git এর তিন ঘর', concept: true,
  story: '📸 ছবি তোলা: ঘরে সবাই এলোমেলো (working dir) → যাদের ছবি চাই তাদের **মঞ্চে** দাঁড় করাও (git add) → **ক্লিক!** (git commit)। অ্যালবামে চিরকালের মতো।',
  tip: 'add = মঞ্চে তোলা, commit = ছবি তোলা, push = অ্যালবাম বন্ধুদের পাঠানো।', say: 'Working directory → staging (index) → repository; commit হলো পুরো প্রজেক্টের snapshot।',
  code: `# a.js আর b.js বদলালাম //@e
git add a.js //@a
git commit -m "feat: a" //@c
git push //@p`,
  go(T) { const A = { w: [], s: [], r: [], o: [] }; T.show(() => ({}), () => [Sc('s', 640, 130, [['w', 'Working dir'], ['s', 'Staging 🎭'], ['r', 'Local repo 📚'], ['o', 'GitHub ☁️']].map(([k, t], i) => ob(k, (i - 1.5) * 160, 0, t, A[k].map((f) => [f, undefined, k === 'w' ? 'on' : k === 's' ? 'a' : 'ok']), { w: 146, min: 3 })))]); A.w = ['a.js', 'b.js']; T.s('e', 'দুইটা ফাইল বদলেছে।'); A.w = ['b.js']; A.s = ['a.js']; T.s('a', 'শুধু a.js কে **মঞ্চে** তুললাম। b.js ঘরেই।'); A.s = []; A.r = ['📸 feat: a']; T.s('c', 'ক্লিক! শুধু মঞ্চের জন ছবিতে এলো।'); A.o = ['📸 feat: a']; T.s('p', 'ছবি GitHub এ গেলো। b.js এখনো বাকি।'); } });

F('merge-rebase', { ch: 19, t: 'Merge বনাম Rebase', concept: true, in: { cmd: 'merge' }, opts: { cmd: ['merge', 'rebase', 'squash'] },
  story: '🚂 দুই লাইনের ট্রেন। **Merge**: একটা জংশন বানিয়ে জুড়ে দাও, দুই লাইনই দেখা যায়। **Rebase**: তোমার বগিগুলো খুলে মূল ট্রেনের **পেছনে** আবার লাগাও, এক সোজা লাইন।',
  tip: 'অন্যরা যে branch ব্যবহার করে সেটা **কখনো rebase না**। নিজের branch এ করলে `--force-with-lease`।', say: 'Merge ইতিহাস অক্ষত রেখে merge commit বানায়; rebase commit নতুন hash এ আবার বসায়, history সরল।',
  code: ({ cmd }) => ({ merge: 'git switch main\ngit merge feature //@m', rebase: 'git switch feature\ngit rebase main //@m', squash: 'git switch main\ngit merge --squash feature && git commit //@m' }[cmd]) + '\n# main: A-B-C   feature: D-E //@s\n# ফল //@r',
  go(T, { cmd }) { let N = { A: [-250, 60], B: [-160, 60], C: [-70, 60], D: [-70, 140, 'on'], E: [20, 140, 'on'] }, E = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E']], R = [['main', -70, 20], ['feature', 20, 178]]; T.show(() => ({}), () => gitG(N, E, R)); T.s('s', 'B থেকে আলাদা হয়েছিলাম। main এ এসেছে C, আমার কাজ D, E।'); if (cmd === 'merge') { N = { ...N, M: [130, 60, 'ok'] }; E = [...E, ['C', 'M'], ['E', 'M']]; R = [['main', 130, 20], ['feature', 20, 178]]; T.s('m', 'নতুন commit **M** এর দুই বাবা: C আর E। জংশন!'); T.s('r', 'কিছুই বদলায়নি, সব ইতিহাস আছে। তবে অনেক merge হলে জট লাগে।'); } else if (cmd === 'rebase') { N = { ...N, D: [-70, 140, 'dim'], E: [20, 140, 'dim'], 'D2': [40, 60, 'ok', "D'"] }; E = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['C', 'D2']]; R = [['main', -70, 20], ['feature', 40, 20]]; T.s('m', 'D কে খুলে C এর **পেছনে নতুন করে** বসালো: D′ (নতুন hash)।'); N = { ...N, E2: [150, 60, 'ok', "E'"] }; E = [...E, ['D2', 'E2']]; R = [['main', -70, 20], ['feature', 150, 20]]; T.s('m', 'E ও: E′।'); delete N.D; delete N.E; N = { ...N }; T.s('r', 'এক সোজা লাইন! কিন্তু hash বদলে গেছে, তাই **ভাগাভাগি করা branch এ না**।'); } else { N = { ...N, S: [40, 60, 'ok', 'D+E'] }; E = [...E, ['C', 'S']]; R = [['main', 40, 20], ['feature', 20, 178]]; T.s('m', 'D আর E এর সব বদল **এক commit** এ।'); T.s('r', 'main পরিষ্কার: এক PR = এক commit। ছোট ছোট ধাপের ইতিহাস হারালো।'); } } });

F('git-undo', { ch: 19, t: 'ভুল ফেরানো: reset আর revert', concept: true, in: { cmd: 'reset --soft' }, opts: { cmd: ['reset --soft', 'reset (mixed)', 'reset --hard', 'revert'] },
  story: '⏪ **reset** = ডায়েরির শেষ পাতা ছিঁড়ে ফেলা। **revert** = নতুন পাতায় লেখা “আগেরটা ভুল ছিল, বাতিল”। ডায়েরি অন্যরা পড়ে ফেললে পাতা ছেঁড়া যায় না, revert করো।',
  tip: 'push করিনি → reset। **push করে ফেলেছি → revert**। হারিয়ে ফেললে `git reflog`।', say: 'soft রাখে staged, mixed রাখে working dir এ, hard সব মোছে; shared history তে revert।',
  code: ({ cmd }) => `# শেষ commit C টা ভুল ছিল //@s
git ${cmd === 'revert' ? 'revert C' : cmd.replace(' (mixed)', '') + ' HEAD~1'} //@c
# C এর বদলগুলো কোথায় গেলো? //@w`,
  go(T, { cmd }) { const V = cmd === 'revert'; let N = { A: [-200, 50], B: [-100, 50], C: [0, 50, 'no'] }, E = [['A', 'B'], ['B', 'C']], R = [['HEAD', 0, 12]], st = [], wd = []; T.show(() => ({}), () => [Sc('g', 560, 90, gitG(N, E, R)[0].p.map((q) => ({ ...q }))), Row(Rows('s', st.map((s) => ({ s, c: 'a' })), { w: 160, label: 'Staging' }), Rows('w', wd.map((s) => ({ s, c: 'on' })), { w: 160, label: 'Working dir' }))]); T.s('s', 'C তে ভুল আছে।'); if (V) { N.R = [100, 50, 'ok', 'C⁻¹']; E.push(['C', 'R']); R = [['HEAD', 100, 12]]; T.s('c', 'C থাকলো। নতুন commit এ C এর **ঠিক উল্টোটা** হলো।'); T.s('w', 'ইতিহাস মোছেনি, তাই বন্ধুদের কোনো ঝামেলা নেই। ✅'); return; } N = { A: N.A, B: N.B }; R = [['HEAD', -100, 12]]; if (cmd.includes('soft')) st = ['C এর বদল']; else if (cmd.includes('mixed')) wd = ['C এর বদল']; T.s('c', 'HEAD এক ধাপ **পেছনে** গেলো।'); T.s('w', { 'reset --soft': 'কাজ **staging এ** আছে। ঠিক করে আবার commit দাও।', 'reset (mixed)': 'কাজ **working dir এ** আছে, আবার add করতে হবে।', 'reset --hard': 'কাজ **উধাও**! ⚠️ ভুল করে করলে: `git reflog` এ C এর hash খুঁজে ফেরাও।' }[cmd]); } });

F('bisect', { ch: 19, t: 'git bisect: বাগ কোন commit এ?', fn: 'bisect', in: { commits: 12, badAt: 8 }, fix: (i) => (i.commits < 3 || i.commits > 16 || i.badAt < 2 || i.badAt > i.commits) && 'commits ৩–১৬, badAt ২ থেকে commits।',
  story: '🔦 ১২টা commit এর কোনটায় বাগ ঢুকলো? একটা একটা না দেখে **মাঝেরটা** দেখো। ভালো? তাহলে পরের অর্ধেকে। এটা তো চেনা চেনা: **Binary Search**!',
  tip: 'DS-Algo এর “প্রথম হ্যাঁ” খোঁজা মনে আছে? হুবহু সেটাই। ১০০০ commit এ মাত্র ১০ বার।', say: 'bisect ভালো-খারাপ commit এর মাঝে binary search করে; script দিয়ে পুরো automate করা যায়।',
  code: `function bisect(commits, badAt) {
  let good = 1, bad = commits; //@a
  while (bad - good > 1) {
    const mid = (good + bad) >> 1; //@m
    const broken = mid >= badAt; // npm test চালাও
    if (broken) bad = mid; //@b
    else good = mid; //@g
  }
  return bad; // প্রথম খারাপ commit //@r
}`,
  go(T, { commits: n, badAt }) { let g = 1, b = n, mid, t = 0, e; T.show(() => ({ good: g, bad: b, 'পরীক্ষা': t }), () => [Arr('c', Array.from({ length: n }, (_, i) => i + 1), { idx: false, c: (i) => e && i + 1 === b ? 'no' : i + 1 === mid ? 'on' : i + 1 <= g ? 'ok' : i + 1 >= b ? 'no' : '', p: { good: g - 1, bad: b - 1 } })]); T.s('a', '১ নম্বর ভালো ছিল, শেষেরটা খারাপ। মাঝে কোথাও বাগ ঢুকেছে।'); while (b - g > 1) { mid = (g + b) >> 1; t++; T.s('m', `মাঝের **${mid}** এ গিয়ে টেস্ট চালালাম।`); if (mid >= badAt) { b = mid; mid = 0; T.s('b', 'খারাপ! বাগ এখানেই বা **আগে**।'); } else { g = mid; mid = 0; T.s('g', 'ভালো! বাগ এর **পরে**।'); } } e = true; T.s('r', `ধরা পড়লো: commit **${b}**, মাত্র ${bn(t)} পরীক্ষায়। 🕵️`); return b; } });

/* ---------- ২০ ---------- */
F('tree-shaking', { ch: 20, t: 'Tree-shaking: শুকনা পাতা ঝরানো', fn: 'shake', in: { use: ['add'] }, max: 3, fix: (i) => i.use.some((u) => !['add', 'sub', 'mul', 'area'].includes(u)) && 'শুধু add, sub, mul, area।',
  story: '🌳 গাছ ধরে **ঝাঁকাও**: যে পাতা ডালের সাথে লাগানো (ব্যবহার হচ্ছে) থাকে, শুকনাগুলো ঝরে পড়ে। ইউজারকে শুকনা পাতা নামাতে হয় না।',
  tip: 'শুধু ESM (`import/export`) এ হয়। `import _ from "lodash"` পুরো গাছ আনে, `lodash-es` থেকে নাম ধরে আনো।', say: 'Static ESM graph থেকে unused export বাদ যায়; CommonJS বা side effect থাকলে ব্যর্থ হয়।',
  code: `const deps = { add: [], sub: [], mul: ["add"], area: ["mul"] }; // কে কাকে ডাকে //@d
function shake(use) {
  const keep = new Set();
  const visit = (n) => {
    if (keep.has(n)) return;
    keep.add(n); //@k
    deps[n].forEach(visit); //@v
  };
  use.forEach(visit); //@u
  return [...keep].sort(); // বাকি সব বাদ //@r
}`,
  go(T, { use }) { const D0 = { add: [], sub: [], mul: ['add'], area: ['mul'] }, K = new Set(), X = { add: -225, sub: -75, mul: 75, area: 225 }; let cur, e = false; T.show(() => ({}), () => [Sc('s', 580, 170, [bx('m', 0, 24, 130, 40, 'main.js', 'b'), use.filter((u, i) => use.indexOf(u) === i).map((u) => ar('u' + u, 0, 45, X[u], 96, K.has(u) ? 'good' : '')), Object.keys(D0).map((n) => e && !K.has(n) ? null : bx('n' + n, X[n], e || K.has(n) ? 120 : 120, 120, 44, n + '()', n === cur ? 'on' : K.has(n) ? 'ok' : 'dimb')), ar('ma', 15, 136, -164, 136, K.has('mul') ? 'good' : 'weak', { cv: 10 }), e && !K.has('area') ? null : ar('am', 165, 128, 137, 128, K.has('area') ? 'good' : 'weak')].filter((q) => !(e && q && q.k === 'ma' && !K.has('mul'))))]); T.s('d', 'ম্যাথ লাইব্রেরিতে ৪টা ফাংশন। mul আর area অন্যদের ডাকে।'); const v = (n, by) => { if (K.has(n)) return; cur = n; K.add(n); T.s(by ? 'v' : 'k', by ? `${by} এর ভেতরে **${n}** লাগে, তাই এটাও থাকবে।` : `main.js **${n}** ব্যবহার করে। রাখো।`); D0[n].forEach((m) => v(m, n)); }; T.s('u', `main.js import করেছে: ${use.join(', ')}`); use.forEach((u) => v(u)); cur = null; e = true; const r = [...K].sort(); T.s('r', `ঝাঁকি! ${bn(4 - r.length)}টা ফাংশন **ঝরে গেলো**। bundle ছোট হলো।`); return r; } });

F('bundler', { ch: 20, t: 'Vite বনাম webpack: dev চালু হওয়া', concept: true, in: { tool: 'webpack' }, opts: { tool: ['webpack', 'Vite'] },
  story: '🍱 **webpack**: অতিথি আসার আগে মেনুর **সব রান্না** শেষ করে। **Vite**: দোকান সাথে সাথে খোলে, যে যা চায় শুধু **সেটাই** রাঁধে।',
  tip: 'dev এ Vite ব্রাউজারের নিজস্ব ESM ব্যবহার করে। production এ দুজনই bundle করে।', say: 'webpack dev এ আগে পুরো bundle করে; Vite native ESM দিয়ে চাহিদা মতো transform করে, তাই start দ্রুত।',
  code: ({ tool }) => tool === 'webpack' ? `npm run dev //@a
# entry থেকে সব ফাইল পড়ো → transform → bundle //@b
# তারপর সার্ভার চালু //@c
# একটা ফাইল বদলালে //@d` : `npm run dev //@a
# সার্ভার সাথে সাথে চালু //@b
# ব্রাউজার যে ফাইল চায় শুধু সেটা transform //@c
# একটা ফাইল বদলালে //@d`,
  go(T, { tool }) { const W = tool === 'webpack', f = ['main', 'Home', 'About', 'Cart', 'Admin', 'Chart']; let d = [], r = '⏳', rc = 'on', hot; T.show(() => ({ 'transform হলো': d.length }), () => [Sc('s', 560, 110, f.map((n, i) => bx('f' + n, ((i % 6) - 2.5) * 92, 30, 82, 40, n, n === hot ? 'on' : d.includes(n) ? 'ok' : 'dimb')).concat(bx('s', 0, 88, 260, 36, r, rc)))]); T.s('a', '৬টা ফাইলের প্রজেক্ট।'); if (W) { d = f.slice(0, 3); T.s('b', 'সব ফাইল রান্না হচ্ছে…'); d = f.slice(); T.s('b', 'Admin, Chart কেউ চায়নি, তবুও।'); r = '🟢 localhost তৈরি'; rc = 'ok'; T.s('c', 'এতক্ষণে চালু। বড় প্রজেক্টে অনেক সেকেন্ড লাগতে পারে।'); hot = 'Cart'; T.s('d', 'Cart বদলালে ওই অংশের bundle আবার বানায় (HMR)।'); } else { r = '🟢 localhost তৈরি'; rc = 'ok'; T.s('b', 'কিছু রান্না না করেই **দোকান খোলা**!'); d = ['main', 'Home']; T.s('c', 'ব্রাউজার হোম পেজ চাইলো: শুধু main আর Home।'); d = [...d, 'Cart']; T.s('c', 'Cart এ ক্লিক করলে তখন Cart।'); hot = 'Cart'; T.s('d', 'Cart বদলালে শুধু **ওই একটা ফাইল** আবার পাঠায়। সাথে সাথে! ⚡'); } } });

F('cicd', { ch: 20, t: 'CI/CD: কারখানার বেল্ট', concept: true, in: { bug: 'নেই' }, opts: { bug: ['নেই', 'test ফেল'] },
  story: '🏭 খেলনা বাজারে যাওয়ার আগে বেল্টে কয়েকজন পরীক্ষক। কেউ একজন **লাল বাতি** জ্বালালে বেল্ট থামে, খারাপ খেলনা বাজারে যায় না।',
  tip: 'দ্রুত পরীক্ষা আগে (lint), ধীরটা পরে (e2e)। PR এ preview লিংক দাও।', say: 'Pipeline: install, lint/typecheck, test, build, deploy; কোনো ধাপ ফেল হলে বাকিটা থামে।',
  code: `on: pull_request //@p
  - npm ci //@i
  - eslint . && tsc --noEmit //@l
  - vitest run //@t
  - vite build //@b
  - deploy //@d`,
  go(T, { bug }) { const B = bug !== 'নেই', S = ['push', 'install', 'lint', 'test', 'build', 'deploy'], c = {}; let at = 0, pk = '📦 PR', pc = 'b'; T.show(() => ({}), () => [Flow('f', S, at, pk, { sp: 108, c, pc })]); T.s('p', 'PR খুললাম, বেল্ট চালু।'); at = 1; T.s('i', '`npm ci`: lock ফাইল ধরে হুবহু একই package।'); at = 2; T.s('l', 'লেখার ভুল, টাইপের ভুল। দ্রুত ধরা পড়ে।'); at = 3; if (B) { c[3] = 'no'; pk = '✗'; pc = 'no'; T.s('t', '**লাল বাতি!** একটা টেস্ট ফেল। বেল্ট থামলো।'); c[4] = c[5] = 'dim'; T.s('t', 'build, deploy হলোই না। ইউজার **নিরাপদ**। ঠিক করে আবার push দাও।'); return; } T.s('t', 'সব টেস্ট পাস।'); at = 4; T.s('b', 'ছোট, hash করা ফাইল তৈরি।'); at = 5; pk = '🚀'; pc = 'ok'; T.s('d', 'মানুষের হাত ছাড়াই ইউজারের কাছে! 🎉'); } });

/* ---------- ২১ ---------- */
F('radio', { ch: 21, t: 'RADIO: Autocomplete ডিজাইন', concept: true,
  story: '🏗️ বাড়ি বানানোর আগে কেউ ইট গাঁথে না। আগে জিজ্ঞেস করো কয়জন থাকবে (**R**), নকশা আঁকো (**A**), কোন ঘরে কী (**D**), দরজা কোথায় (**I**), তারপর আরাম (**O**)।',
  tip: 'সাথে সাথে কোড/ডিজাইনে ঝাঁপ দিও না। প্রথম ৫ মিনিট **শুধু প্রশ্ন**।', say: 'Requirements, Architecture, Data model, Interface, Optimisations; প্রতিটা সিদ্ধান্তে trade-off বলো।',
  code: `R: কত ইউজার? মোবাইল? কয়টা ফল দেখাবো? //@r
A: Input → Controller → Cache → API //@a
D: cache = { "re": [...] }, activeIndex //@d
I: GET /search?q=re&limit=10 //@i
O: debounce, cancel, cache, keyboard, a11y //@o`,
  go(T) { let n = 0, ex = []; const L = ['R', 'A', 'D', 'I', 'O'], F0 = ['প্রশ্ন', 'নকশা', 'ডেটা', 'API', 'উন্নতি']; T.show(() => ({}), () => [Sc('r', 560, 60, L.map((l, i) => bx('l' + l, (i - 2) * 108, 30, 96, 46, l + ' ' + F0[i], i === n ? 'on' : i < n ? 'ok' : '', { fs: 17 }))), Sc('a', 600, 110, [['⌨️ Input', 1], ['🧠 Controller', 1], ['💾 Cache', 1], ['🌐 API', 1]].map(([t], i) => n < 1 ? null : [bx('b' + i, (i - 1.5) * 148, 28, 124, 42, t, 'a'), i ? ar('e' + i, (i - 1.5) * 148 - 86, 28, (i - 1.5) * 148 - 64, 28, 'good') : null, ex[i] ? bx('x' + i, (i - 1.5) * 148, 80, 134, 32, ex[i], 'b') : null]))]); T.s('r', 'আগে **প্রশ্ন**। উত্তরগুলো লিখে রাখো, সীমা ঠিক করো।'); n = 1; T.s('a', 'বড় বড় বাক্স আঁকো, তীর দাও।'); n = 2; ex = [, 'activeIndex', '{"re": […]}']; T.s('d', 'কোন তথ্য কার কাছে থাকবে।'); n = 3; ex = [...ex, '?q=re&limit=10']; T.s('i', 'সার্ভারের সাথে কথার ভাষা।'); n = 4; ex = ['debounce ২০০ms', 'পুরনোটা cancel', 'আগেরটা রাখো', 'prefix ধরে']; T.s('o', 'এখানেই senior বোঝা যায়: debounce, race condition, cache, keyboard, screen reader।'); } });

F('pagination', { ch: 21, t: 'Offset বনাম Cursor pagination', fn: 'page2', in: { how: 'offset', newPosts: 1 }, opts: { how: ['offset', 'cursor'] }, fix: (i) => (i.newPosts < 0 || i.newPosts > 3) && 'newPosts ০ থেকে ৩।',
  story: '📚 বইয়ের স্তূপ থেকে ৩টা পড়েছ। এর মধ্যে কেউ উপরে **নতুন বই** রাখলো। “৪ নম্বর থেকে দাও” বললে পড়া বই **আবার** পাবে! “**‘গ’ এর পরেরটা** দাও” বললে ভুল হয় না।',
  tip: 'ফিড, চ্যাট (নতুন আসতেই থাকে) → cursor। পেজ নম্বর দরকার এমন টেবিল → offset।', say: 'Offset এ insert হলে duplicate/skip হয় ও গভীর পেজ ধীর; cursor শেষ দেখা item ধরে এগোয়, স্থির।',
  code: `function page2(how, newPosts) {
  let feed = ["F", "E", "D", "C", "B", "A"]; // নতুন আগে
  const p1 = feed.slice(0, 3); // F E D //@1
  feed = ["I", "H", "G"].slice(3 - newPosts).concat(feed); //@n
  if (how === "offset") return feed.slice(3, 6); //@o
  const i = feed.indexOf(p1.at(-1)); // D কোথায়?
  return feed.slice(i + 1, i + 4); //@c
}`,
  go(T, { how, newPosts: k }) { let f = ['F', 'E', 'D', 'C', 'B', 'A'], p2 = [], w = [0, 2]; const s1 = f.slice(0, 3); T.show(() => ({}), () => [Arr('f', f, { keys: f, win: w, label: 'সার্ভারের feed (নতুন আগে)', c: (i, v) => s1.includes(v) ? p2.includes(v) ? 'no' : 'dim' : p2.includes(v) ? 'ok' : 'GHI'.includes(v) ? 'on' : '' }), Arr('p', p2, { label: 'পেজ ২', idx: false, slots: 3, c: (i, v) => s1.includes(v) ? 'no' : 'ok' })]); T.s('1', 'পেজ ১ দেখলে: F, E, D।'); f = ['I', 'H', 'G'].slice(3 - k).concat(f); w = null; T.s('n', k ? `স্ক্রল করার ফাঁকে ${bn(k)}টা **নতুন পোস্ট** এলো। সবাই সরে গেলো।` : 'এর মধ্যে নতুন কিছু আসেনি।'); if (how === 'offset') { p2 = f.slice(3, 6); w = [3, 5]; T.s('o', k ? `“৪ থেকে ৬ নম্বর দাও” → ${p2.join(', ')}। **${p2.filter((x) => s1.includes(x)).join(', ')} আবার** এলো! 😖` : `${p2.join(', ')}। এবার ঠিক আছে, কারণ নতুন কিছু আসেনি।`); } else { const i = f.indexOf('D'); p2 = f.slice(i + 1, i + 4); w = [i + 1, i + 3]; T.s('c', `“**D এর পরের** ৩টা দাও” → ${p2.join(', ')}। যত নতুনই আসুক, ঠিক থাকে। ✅`); } return p2; } });

F('optimistic', { ch: 21, t: 'Optimistic update: আগে দেখাও', concept: true, in: { server: 'সফল' }, opts: { server: ['সফল', 'ব্যর্থ'] },
  story: '❤️ লাইক চাপলে হার্ট **সাথে সাথে** লাল হয়, সার্ভারের “ঠিক আছে” এর জন্য বসে থাকে না। না হলে চুপচাপ **আগের মতো** করে দেয়।',
  tip: 'আগে পুরনো মান **রেখে দাও** (snapshot), ব্যর্থ হলে ফেরাও। পেমেন্টে এটা কোরো না!', say: 'Snapshot রেখে UI আগে বদলাও, request পাঠাও, ব্যর্থ হলে rollback ও জানাও, শেষে refetch।',
  code: `const prev = liked; // মনে রাখো //@s
setLiked(true); // আগে দেখাও //@u
try {
  await api.like(id); //@w
} catch {
  setLiked(prev); // ফিরিয়ে নাও //@r
  toast("হলো না, আবার চেষ্টা করো");
} //@e`,
  go(T, { server }) { let h = '🤍', n = 41, w = '', c = ''; T.show(() => ({ prev: '🤍 41' }), () => [Sc('s', 480, 90, [bx('b', -130, 45, 140, 60, `${h} ${n}`, c, { fs: 26 }), bx('v', 150, 45, 120, 50, '🖥️ সার্ভার', 'b'), w ? ar('w', -54, 45, 86, 45, w.includes('✗') ? 'bad' : 'good', { s: w }) : null])]); T.s('s', 'আগের মান পকেটে রাখলাম।'); h = '❤️'; n = 42; c = 'on'; T.s('u', 'চাপা **মাত্রই** লাল! 0ms অপেক্ষা।'); w = 'like…'; T.s('w', 'পেছনে পেছনে সার্ভারে খবর গেলো।'); if (server === 'সফল') { w = '✔'; c = 'ok'; T.s('e', 'সার্ভার রাজি। কিছু করতে হলো না। ইউজার ভাবলো অ্যাপটা **বিদ্যুতের মতো** দ্রুত।'); } else { w = '✗ 500'; T.s('w', 'সার্ভার পারলো না।'); h = '🤍'; n = 41; c = 'no'; T.s('r', 'পকেট থেকে আগের মান **ফেরত**, সাথে ছোট একটা বার্তা।'); } } });

/* ---------- ২২ ---------- */
F('infinite-scroll', { ch: 22, t: 'Infinite scroll: শেষের পাহারাদার', concept: true,
  story: '🍿 বাটির পপকর্ন **শেষ হওয়ার একটু আগেই** মা আরও ঢেলে দেন। তালিকার শেষে একটা অদৃশ্য পাহারাদার (sentinel) বসাও। সে চোখে পড়লেই পরের পেজ আনো।',
  tip: 'scroll event এ হিসাব কোরো না, `IntersectionObserver` ব্যবহার করো। loading চলাকালে আবার ডেকো না।', say: 'তালিকার শেষে sentinel observe করো; intersect হলে পরের page, loading ও hasMore guard সহ।',
  code: `const obs = new IntersectionObserver(([e]) => { //@o
  if (e.isIntersecting && !loading && hasMore) loadMore(); //@i
}, { rootMargin: "100px" });
obs.observe(sentinel); //@s
async function loadMore() {
  setLoading(true); //@l
  const next = await fetchPage(cursor);
  setItems((old) => [...old, ...next]); //@a
}`,
  go(T) { let n = 4, sc = 0, ld = false, see = false; T.show(() => ({ items: n }), () => { const it = []; for (let i = 0; i < n; i++) { const y = 6 + i * 38 - sc; if (y > -10 && y < 170) it.push({ k: 'i' + i, x: 20, y, w: 200, h: 32, s: 'পোস্ট ' + bn(i + 1), c: i >= 4 ? 'ok' : 'a' }); } const y = 6 + n * 38 - sc; if (y < 175) it.push({ k: 's', x: 20, y, w: 200, h: 26, s: ld ? '⏳ আনছি…' : '💂 পাহারাদার', c: see ? 'on' : 'ghost' }); return [Win('w', 240, 200, it)]; }); sc = -40; n = 5; T.s('s', 'তালিকার একদম শেষে পাহারাদার বসলো।'); sc = 30; T.s('o', 'নিচে স্ক্রল করছি…'); see = true; T.s('i', 'পাহারাদারকে **দেখা যাচ্ছে**! IntersectionObserver জানালো।'); ld = true; T.s('l', 'loading = true, যাতে **দুইবার না ডাকে**।'); n = 9; ld = false; see = false; T.s('a', 'নতুন পোস্ট জুড়লো। পাহারাদার আবার **নিচে সরে গেলো**, পরেরবারের অপেক্ষায়।'); sc = 150; T.s('o', 'ইউজারের কাছে তালিকা যেন অসীম!'); } });

F('file-explorer', { ch: 22, t: 'File explorer: ফোল্ডারে ফোল্ডার', fn: 'lines', in: { open: ['src', 'ui'] }, max: 3, fix: (i) => i.open.some((o) => !['src', 'ui', 'public'].includes(o)) && 'শুধু src, ui, public।',
  story: '📁 ফোল্ডার খুললে ভেতরে আবার ফোল্ডার। নিয়ম একটাই: “নিজের নাম দেখাও, খোলা থাকলে **বাচ্চাদের একই কথা বলো**”। এটাই recursive component।',
  tip: 'depth পাঠাও, বাম পাশের ফাঁকা বানাতে। কে খোলা সেটা id র **Set** এ রাখো।', say: 'Recursive component নিজেকেই children এর জন্য রেন্ডার করে; expanded id Set এ, depth দিয়ে indent।',
  code: `const tree = { src: { ui: { "Button.js": 0 }, "app.js": 0 }, public: { "logo.svg": 0 } };
function lines(open) {
  const out = [];
  const walk = (node, depth) => {
    for (const [name, kids] of Object.entries(node)) {
      out.push("  ".repeat(depth) + name); //@n
      if (kids && open.includes(name)) walk(kids, depth + 1); //@o
    }
  };
  walk(tree, 0); //@s
  return out; //@r
}`,
  go(T, { open }) { const tree = { src: { ui: { 'Button.js': 0 }, 'app.js': 0 }, public: { 'logo.svg': 0 } }, out = [], row = []; let cur = -1; T.show(() => ({}), () => [Win('w', 320, 220, row.map(([n, d, k, o], i) => ({ k: n, x: 14 + d * 34, y: 8 + i * 35, w: 180, h: 30, s: (k ? o ? '📂 ' : '📁 ' : '📄 ') + n, c: i === cur ? 'on' : k ? 'a' : '' })))]); T.s('s', `খোলা আছে: ${open.join(', ')}`); const walk = (nd, d) => { for (const [n, k] of Object.entries(nd)) { const o = !!k && open.includes(n); out.push('  '.repeat(d) + n); row.push([n, d, k, o]); cur = row.length - 1; T.s('n', `${n} দেখালাম, depth ${bn(d)}।`); if (o) { T.s('o', `**${n}** খোলা, ভেতরে ঢুকি (নিজেকেই ডাকি)।`); walk(k, d + 1); } else if (k) T.s('o', `${n} বন্ধ, ভেতরে যাবো না।`); } }; walk(tree, 0); cur = -1; T.s('r', 'পুরো গাছ আঁকা শেষ।'); return out; } });

F('todo-derived', { ch: 22, t: 'Todo: ফিল্টার কি state এ রাখবো?', concept: true, in: { how: 'আলাদা state' }, opts: { how: ['আলাদা state', 'হিসাব করে'] },
  story: '🎂 বয়স কি খাতায় লিখে রাখো? প্রতি বছর বদলাতে ভুলে যাবে! **জন্মসাল** রাখো, বয়স দরকার হলে **হিসাব** করে নাও।',
  tip: 'যা অন্য state থেকে বের করা যায় (filtered, total, fullName), সেটা state এ রেখো না।', say: 'Derived data render এ হিসাব করো; duplicate state sync হারিয়ে বাগ বানায়।',
  code: ({ how }) => how === 'আলাদা state' ? `const [todos, setTodos] = useState([...]);
const [left, setLeft] = useState(2); // "বাকি কয়টা" //@s
function toggle(id) {
  setTodos(/* ... */); //@t
  // setLeft বদলাতে ভুলে গেছি! //@x
}` : `const [todos, setTodos] = useState([...]);
const left = todos.filter((t) => !t.done).length; //@s
function toggle(id) {
  setTodos(/* ... */); //@t
} // left নিজেই ঠিক হয়ে যায় //@x`,
  go(T, { how }) { const S = how === 'আলাদা state', td = [['দুধ', 0], ['ডিম', 0]]; let left = 2, hi; const real = () => td.filter((t) => !t[1]).length; T.show(() => ({}), () => [Row(Rows('t', td.map(([n, d]) => ({ k: n, s: (d ? '✅ ' : '⬜ ') + n, c: hi === n ? 'on' : '' })), { w: 150, label: 'todos' }), Sc('l', 170, 70, [bx('b', 0, 35, 150, 46, `বাকি: ${left}`, left === real() ? 'ok' : 'no', { fs: 19 })], 'পর্দায়'))]); T.s('s', S ? '“বাকি” আলাদা করে state এ রাখলাম।' : '“বাকি” state এ নেই, todos থেকে **হিসাব** হয়।'); td[0][1] = 1; hi = 'দুধ'; if (!S) left = 1; T.s('t', S ? 'দুধ এ টিক দিলাম।' : 'দুধ এ টিক দিলাম। আবার রেন্ডার, আবার হিসাব: ঠিকই **১**।'); T.s('x', S ? 'পর্দায় এখনো **২**! দুই জায়গায় একই তথ্য, একটা বদলাতে ভুলে গেছি। 🐛' : 'ভুলে যাওয়ার **সুযোগই নেই**। ✅'); } });

/* আউটপুট বলো: code সত্যিই চালিয়ে a মেলানো হয়েছে */
DS.quizFe = [
  { code: 'for (var i = 0; i < 3; i++)\n  setTimeout(() => console.log(i), 0);', a: '3 3 3', w: ['0 1 2', '0 0 0'], id: 'fe-loop-closure' },
  { code: 'for (let i = 0; i < 3; i++)\n  setTimeout(() => console.log(i), 0);', a: '0 1 2', w: ['3 3 3', '2 1 0'], id: 'fe-loop-closure' },
  { code: 'console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");', a: 'A D C B', w: ['A B C D', 'A D B C'], id: 'fe-event-loop' },
  { code: 'const a = { n: 1 };\nconst b = a;\nb.n = 5;\nconsole.log(a.n);', a: '5', w: ['1', 'undefined'], id: 'fe-value-ref' },
  { code: 'console.log(x);\nvar x = 5;', a: 'undefined', w: ['5', 'ReferenceError'], id: 'fe-hoisting' },
  { code: 'console.log(0 || 10, 0 ?? 10);', a: '10 0', w: ['0 0', '10 10'], id: 'fe-nullish' },
  { code: 'console.log("5" + 1, "5" - 1);', a: '51 4', w: ['6 4', '51 51'], id: 'fe-weird' },
  { code: 'console.log([] == ![]);', a: 'true', w: ['false', 'TypeError'], id: 'fe-coercion' },
  { code: 'const u = { a: { b: 1 } };\nconst c = { ...u };\nc.a.b = 9;\nconsole.log(u.a.b);', a: '9', w: ['1', 'undefined'], id: 'fe-shallow-deep' },
  { code: '(async () => {\n  console.log(1);\n  await null;\n  console.log(2);\n})();\nconsole.log(3);', a: '1 3 2', w: ['1 2 3', '3 1 2'], id: 'fe-event-loop' },
  { code: 'const add = (a) => (b) => a + b;\nconst five = add(5);\nconsole.log(five(3));', a: '8', w: ['53', 'function'], id: 'fe-curry' },
  { code: 'console.log(typeof null, typeof []);', a: 'object object', w: ['null array', 'object array'], id: 'fe-weird' },
  { code: 'Promise.reject("x")\n  .then(() => console.log("then"))\n  .catch((e) => console.log("catch", e))\n  .then(() => console.log("শেষ"));', a: 'catch x শেষ', w: ['catch x', 'then catch x শেষ'], id: 'fe-promise-chain' },
  { code: 'function f() {\n  let n = 0;\n  return () => ++n;\n}\nconst a = f(), b = f();\na(); a();\nconsole.log(a(), b());', a: '3 1', w: ['3 4', '1 1'], id: 'fe-closure' },
];
DS.chaptersFe = [[2, 'HTML ও Semantics'], [3, 'Accessibility'], [4, 'CSS ও Layout'], [5, 'SCSS'], [6, 'Tailwind CSS'],
  [7, 'JavaScript Core'], [8, 'this, Prototype, Class'], [9, 'Async ও Event Loop'], [10, 'Modern JS ও Polyfill'], [11, 'TypeScript'],
  [12, 'React: রেন্ডারিং'], [13, 'React Hooks'], [14, 'React Performance'], [15, 'Redux ও State'],
  [16, 'ব্রাউজার ও Performance'], [17, 'Web Security'], [18, 'Testing'], [19, 'Git'], [20, 'Build Tools'],
  [21, 'System Design'], [22, 'Machine Coding'], [23, 'আউটপুট বলো: খেলা']];
DS.partsFe = [['জাভাস্ক্রিপ্ট', 7, 11], ['HTML ও CSS', 2, 6], ['React ও State', 12, 15], ['ব্রাউজার ও প্ল্যাটফর্ম', 16, 20], ['বড় প্রশ্ন', 21, 23]];
