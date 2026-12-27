/* ফ্রন্টএন্ড ১৬–২২ : Browser, Security, Testing, Git, Build, System Design, Machine Coding */
F('url-journey', { ch: 16, t: 'URL লিখে Enter চাপলে কী হয়?', concept: true,
  story: '📮 Enter চাপা থেকে পেজ দেখা পর্যন্ত আধা সেকেন্ডে কী কী হয়? অচেনা কাউকে চিঠি লেখার মতো। আগে ফোনবুকে **ঠিকানা** (DNS), তারপর ফোন করে “আছেন?” (TCP), তারপর দুজনের **গোপন ভাষা** ঠিক করা (TLS), এবার চিঠি (HTTP)। উত্তর এলো নকশা হয়ে, সেটা পড়ে **ছবি আঁকা** শুরু।',
  tip: 'DNS, TCP, TLS, HTTP, তারপর DOM + CSSOM, Layout, Paint, Composite। মুখস্থ বলার চেয়ে প্রতিটা ধাপে **কী ধীর হতে পারে** সেটা বলো: preconnect আগের তিন ধাপের সময় বাঁচায়, CDN দূরত্ব কমায়, আর CSS আসার আগে কিছুই আঁকা হয় না। ইন্টারভিউতে এখানেই আলাদা হওয়া যায়।', say: 'আগে DNS থেকে IP, তারপর TCP আর TLS দিয়ে নিরাপদ সংযোগ, তারপর HTTP request। HTML এলে DOM, CSS থেকে CSSOM, দুটো মিলে render tree, তারপর layout, paint আর composite।',
  code: `https://shop.com ⏎ //@u
1. DNS: shop.com → 93.184.10.5 //@d
2. TCP: SYN → SYN-ACK → ACK //@t
3. TLS: 🔒 key বিনিময় //@s
4. GET / HTTP → 200 OK + HTML //@h
5. DOM + CSSOM → render tree //@p
6. layout → paint → composite //@r`,
  go(T) { let at = 0, pk = 'shop.com?', scr = '', c = 'ghost'; T.show(() => ({}), () => [Flow('f', ['URL', 'DNS', 'TCP', 'TLS', 'HTTP', 'DOM', 'আঁকা'], at, pk, { sp: 96 }), Win('w', 260, 60, [{ k: 's', x: 20, y: 10, w: 220, h: 40, s: scr || 'সাদা', c }])]); T.s('u', 'আগে দেখে cache এ আছে কি না। নেই।'); at = 1; pk = '93.184.10.5'; T.s('d', 'নাম থেকে **IP ঠিকানা** বের হলো।'); at = 2; pk = '🤝 ×3'; T.s('t', 'তিনবার হাত মেলানো: “আছ?” “আছি!” “চলো।”'); at = 3; pk = '🔒'; T.s('s', 'গোপন key ঠিক হলো। মাঝে কেউ পড়তে পারবে না।'); at = 4; pk = '200 + HTML'; T.s('h', 'চাইলাম, সার্ভার HTML পাঠালো।'); at = 5; pk = '🌳'; T.s('p', 'HTML থেকে DOM, CSS থেকে CSSOM, দুটো মিলে **render tree**।'); at = 6; pk = '🎨'; scr = '🛍️ shop.com'; c = 'ok'; T.s('r', 'কে কোথায় (layout) → রঙ (paint) → স্তর জোড়া (composite)। পেজ হাজির!'); } });

F('layout-thrash', { ch: 16, t: 'Reflow: বারবার ফিতা দিয়ে মাপা', concept: true, in: { how: 'মাপো-লেখো-মাপো' }, opts: { how: ['মাপো-লেখো-মাপো', 'আগে সব মাপো'] },
  story: '📏 দর্জি একজনের মাপ নিলো, কাপড় কাটলো, আবার ফিতা খুঁজে পরের জনের মাপ, আবার কাটা। ১০০ জনে সারাদিন! **সবার মাপ একবারে নিয়ে**, তারপর সব কাটলে কত দ্রুত। ব্রাউজারেও তাই: তুমি style বদলে সাথে সাথে উচ্চতা জিজ্ঞেস করলে তাকে থেমে **পুরো পেজ আবার মাপতে** হয়।',
  tip: 'পড়া (`offsetWidth`, `getBoundingClientRect`) আর লেখা (`style`) মিশিও না: আগে সব পড়ো, তারপর সব লেখো। লুপের ভেতরে দুটো একসাথে দেখলেই বিপদ। নড়াচড়া করাতে `top`/`left` না দিয়ে `transform`, তাতে মাপজোখই লাগে না।', say: 'DOM এ কিছু বদলে সাথে সাথে তার মাপ পড়তে গেলে ব্রাউজারকে তখনই layout হিসাব করতে হয়। লুপে এটা বারবার হলে layout thrashing। তাই আগে সব পড়ি, পরে সব লিখি, আর animation এ transform ব্যবহার করি।',
  code: ({ how }) => how === 'আগে সব মাপো' ? `const w = items.map((el) => el.offsetWidth); // মাপো //@r
items.forEach((el, i) => { el.style.width = w[i] + 10 + "px"; }); //@w
// layout একবারই //@e` : `items.forEach((el) => {
  const w = el.offsetWidth; // মাপো → layout লাগবে! //@r
  el.style.width = w + 10 + "px"; // লেখো //@w
}); //@e`,
  go(T, { how }) { const B = how !== 'আগে সব মাপো', ev = []; let n = 0; T.show(() => ({ 'layout হলো': n }), () => [Arr('e', ev, { idx: false, slots: B ? 9 : 8, cw: 66, c: (i, v) => v.includes('layout') ? 'no' : v.includes('মাপো') ? 'a' : 'ok', label: 'ব্রাউজার যা করছে' })]); if (B) { for (let i = 0; i < 3; i++) { n++; ev.push('📐 layout', '👀 মাপো'); T.s('r', i ? 'আগের লেখায় মাপ বদলে গেছে, তাই আবার **পুরো layout**! 😫' : 'মাপতে হলে layout ঠিক থাকা চাই।'); ev.push('✏️ লেখো'); T.s('w', 'চওড়া বদলালাম। layout এখন **বাসি**।'); } T.s('e', '৩টার জন্য ৩ বার। ১০০০টা হলে ১০০০ বার! পেজ আটকে যাবে।'); } else { n = 1; ev.push('📐 layout', '👀 মাপো', '👀 মাপো', '👀 মাপো'); T.s('r', 'একবার layout, তারপর সবাইকে মাপলাম।'); ev.push('✏️ লেখো', '✏️ লেখো', '✏️ লেখো'); T.s('w', 'এবার সব লিখলাম, মাঝে কিছু মাপিনি।'); n = 2; ev.push('📐 layout'); T.s('e', 'শেষে আর মাত্র একবার। যত item ই হোক, মোট **২ বার**। ⚡'); } } });

F('http-cache', { ch: 16, t: 'HTTP cache: আবার আনবো?', concept: true, in: { file: 'app.3f9a2.js' }, opts: { file: ['app.3f9a2.js', 'index.html'] },
  story: '🥛 দুধের প্যাকেটে লেখা “এক বছর ভালো থাকবে”: দোকানে যাওয়াই লাগে না। আরেকটায় লেখা “**প্রতিবার জিজ্ঞেস করে খাবে**”: ফোন করলে, “আগেরটা ঠিক আছে?” “আছে” (304), ব্যস, নতুন কিনতে হলো না। আর “ঘরে রাখাই নিষেধ” মানে no-store। “আমি তো ঠিক করলাম, ইউজার পুরনোটা দেখছে কেন?” প্রশ্নের উত্তর এখানেই।',
  tip: 'নামে hash থাকা ফাইল (`app.3f9a.js`): এক বছর + immutable, কারণ বদলালে তো নামই বদলাবে। `index.html`: no-cache, যাতে নতুন নামগুলো জানা যায়। নামটা ঠকায়: **no-cache মানে “রেখো না” নয়**, মানে “ব্যবহারের আগে জিজ্ঞেস করো”। রাখতে মানা হলো no-store।', say: 'hash দেওয়া ফাইল এক বছরের জন্য cache করি, কারণ বদলালে নাম বদলায়। HTML এ no-cache দিই, তখন ব্রাউজার ETag দিয়ে জিজ্ঞেস করে, না বদলালে body ছাড়া 304 আসে। গোপন ডেটায় no-store।',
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
  story: '💂 Postman এ API চলে, ব্রাউজারে লাল লেখা: “blocked by CORS policy”! তোমার কোড ভাঙেনি। app.com এর পেজ api.com এর জিনিস চাইছে, আর **ব্রাউজার নামের দারোয়ান** আগে ওই বাড়িতে ফোন করে (OPTIONS): “একে দেবো?” বাড়ি পরিষ্কার “হ্যাঁ” না বললে জিনিসটা তোমার হাতে দেয় না।',
  tip: 'ঠিক করতে হবে **সার্ভারে**, `Access-Control-Allow-Origin` header দিয়ে; ফ্রন্টএন্ডে হাজার চেষ্টাতেও হবে না। dev এ Vite এর proxy একটা সহজ পথ। Cookie পাঠালে `*` চলে না, নির্দিষ্ট origin লাগে। আর এটা API এর পাহারা না, curl তো মানেই না; আসল সুরক্ষা authentication।', say: 'ব্রাউজার ডিফল্টে এক origin এর পেজকে অন্য origin এর উত্তর পড়তে দেয় না। সার্ভার Access-Control-Allow-Origin header দিলে তবেই দেয়। সাধারণ না এমন request এ আগে OPTIONS preflight যায়।',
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
  story: '🍕 পিৎজা কখন আসবে? **Polling**: প্রতি মিনিটে ফোন, “হয়েছে?” “না।” “হয়েছে?” “না।” দুজনেই বিরক্ত। **SSE**: দোকান লাইনটা ধরে রাখে, খবর হলেই জানায়, তুমি শুধু শোনো। **WebSocket**: লাইন খোলা, দুজনেই **যখন খুশি** কথা বলে।',
  tip: 'কে কথা বলবে? শুধু সার্ভার (নোটিফিকেশন, AI এর লেখা ভেসে আসা): SSE, সাধারণ HTTP তেই চলে, ছিঁড়ে গেলে নিজে জোড়ে। দুজনেই অনেক (চ্যাট, গেম): WebSocket, তবে আবার জোড়ার কাজ নিজেকে করতে হয়। কয়েক মিনিট পর পর হলেই চলে: polling, লজ্জার কিছু নেই।', say: 'Polling এ বারবার জিজ্ঞেস করি, সহজ কিন্তু অপচয়। SSE তে সার্ভার থেকে একমুখী খবর আসে আর নিজে থেকে reconnect করে। WebSocket এ দুই দিকেই কথা চলে, তাই চ্যাট বা গেমে মানায়।',
  code: ({ way }) => ({ polling: 'setInterval(() => fetch("/new"), 5000); //@a\n// বেশিরভাগ সময় উত্তর: "কিছু নেই" //@b\n// খবর এলেও জানতে দেরি //@c', SSE: 'const es = new EventSource("/stream"); //@a\nes.onmessage = (e) => show(e.data); //@b\n// লাইন খোলাই থাকে, একমুখী //@c', WebSocket: 'const ws = new WebSocket("wss://chat"); //@a\nws.onmessage = (e) => show(e.data); //@b\nws.send("হ্যালো"); // আমিও পাঠাই //@c' }[way]),
  go(T, { way }) { let cl = [], sv = [], now = 0, n = 0; T.show(() => ({ 'রিকোয়েস্ট': n }), () => [Time('t', [{ n: '🧑 তুমি', ev: cl }, { n: '🖥️ সার্ভার', ev: sv }], { max: 400, now, tick: 100 })]); const c = (t, s, k = 'a') => cl.push({ t, s, c: k }), s = (t, x, k) => sv.push({ t, s: x, c: k }); if (way === 'polling') { for (const t of [0, 100, 200]) { n++; now = t; c(t, '?'); s(t, t === 200 ? '✉️' : '✗', t === 200 ? 'ok' : 'dimb'); if (t === 100) T.s('b', '“হয়েছে?” “না।” “হয়েছে?” “না।” অপচয়!'); else if (!t) T.s('a', '“নতুন কিছু?” “না।”'); else T.s('c', 'খবরটা এসেছিল ১২০ এ, জানলাম **২০০ তে**।'); } } else { n = 1; c(0, '📞'); sv.push({ t: 5, to: 400, s: '', c: 'win', k: 'ln' }); now = 10; T.s('a', 'একবারই ফোন। লাইন **খোলা থাকলো**।'); now = 120; s(120, '✉️', 'ok'); T.s('b', 'খবর আসা **মাত্রই** পেলাম।'); now = 220; s(220, '✉️', 'ok'); T.s('b', 'আরেকটা। নতুন রিকোয়েস্ট লাগেনি।'); if (way === 'SSE') T.s('c', 'কিন্তু এই লাইনে আমি কিছু **বলতে পারি না**। বলতে হলে আলাদা fetch।'); else { now = 300; c(300, '💬', 'on'); T.s('c', 'একই লাইনে আমিও **পাঠালাম**! দুই দিকেই কথা।'); } } } });

F('cls', { ch: 16, t: 'CLS: লাফানো পেজ', concept: true, in: { img: 'মাপ ছাড়া' }, opts: { img: ['মাপ ছাড়া', 'width/height সহ'] },
  story: '🪑 বসতে যাচ্ছ, ঠিক তখন কেউ চেয়ারটা **সরিয়ে দিলো**! পেজে “বাতিল” চাপতে গেলে, উপরে একটা বিজ্ঞাপন লোড হয়ে সব নিচে নেমে গেলো, আঙুল পড়লো “**কিনুন**” এ। এই লাফানো মাপার সংখ্যাটাই CLS। এটা শুধু বিরক্তি না, Google এর সার্চের বিচারেও ধরা হয়।',
  tip: 'যা পরে আসবে তার **জায়গা আগেই রাখো**: ছবিতে width/height বা aspect-ratio, বিজ্ঞাপনে নির্দিষ্ট উচ্চতা। ফন্ট বদলানোর সময়ও লেখা লাফায়। লক্ষ্য: CLS ≤ ০.১, LCP ≤ ২.৫s, INP ≤ ২০০ms।', say: 'CLS মাপে পেজ লোড হতে হতে জিনিসপত্র কতটা লাফায়। ছবি, ভিডিও আর বিজ্ঞাপনের জন্য আগে থেকে জায়গা রেখে দিলে লাফায় না। ভালো মান 0.1 বা কম।',
  code: ({ img }) => `<img src="cat.jpg"${img === 'মাপ ছাড়া' ? '' : ' width="400" height="200"'}> //@i
<button>কিনুন</button>
<button>বাতিল</button> //@b`,
  go(T, { img }) { const B = img === 'মাপ ছাড়া'; let L = false, f = false; T.show(() => ({}), () => { const o = B && !L ? 0 : 92; return [Win('w', 260, 200, [B && !L ? null : { k: 'i', x: 15, y: 8, w: 230, h: 84, s: L ? '🐱' : 'জায়গা রাখা', c: L ? 'b' : 'ghost', fs: L ? 34 : 14 }, { k: 'k', x: 15, y: 10 + o, w: 230, h: 40, s: 'কিনুন', c: f && B ? 'no' : '' }, { k: 'c', x: 15, y: 58 + o, w: 230, h: 40, s: 'বাতিল', c: f && !B ? 'ok' : '' }, { k: 'p', x: 170, y: B ? 64 : 158, w: 32, h: 28, s: '👆', c: 'on', z: 2, fs: 17 }])]; }); T.s('b', 'পেজ এলো, ছবি এখনো আসেনি। তুমি “বাতিল” এ চাপতে যাচ্ছ।'); if (B) T.ask('এই মুহূর্তে ছবি এলে কী হবে?', ['কিছু না', 'সব নিচে নামবে'], 1); L = true; T.s('i', B ? 'ছবি এসে সবাইকে **ধাক্কা দিয়ে** নিচে নামালো!' : 'ছবি এসে নিজের **রাখা জায়গায়** বসলো। কেউ নড়েনি।'); f = true; T.s('b', B ? 'আঙুল পড়লো ছবির উপর, “বাতিল” চলে গেছে নিচে। 😡' : '“বাতিল” এ ঠিকঠাক চাপ পড়লো। 😌'); } });

/* ---------- ১৭ ---------- */
F('xss', { ch: 17, t: 'XSS: কমেন্টে লুকানো কোড', fn: 'render', in: { comment: '<img onerror=steal()>', escape: 'না' }, opts: { escape: ['না', 'হ্যাঁ'] }, max: 30,
  story: '🎭 একজন কমেন্টে লিখলো `<img src=x onerror="…">`। তুমি সেটা innerHTML এ বসালে, আর যে-ই পেজ খুললো, তার ব্রাউজারে **ওই লোকের কোড চললো**, তার লগইন নিয়ে! দেয়ালে সাঁটা কাগজে “যে পড়বে সে চাবি দাও” লেখা: **শুধু পড়লে** ক্ষতি নেই, **আদেশ ভেবে মানলে** সর্বনাশ। escape মানে লেখাকে লেখাই রাখা।',
  tip: 'React এর `{text}` নিজেই escape করে, তাই বিপদ আসে যেখানে তুমি পাশ কাটাও: `dangerouslySetInnerHTML`, `innerHTML`, আর ইউজারের দেওয়া লিংকে `javascript:`। HTML দেখাতেই হলে আগে DOMPurify। CSP হলো দ্বিতীয় দেয়াল, প্রথমটা ভাঙলেও যেন কোড না চলে।', say: 'XSS হয় যখন ইউজারের দেওয়া লেখা পেজে কোড হিসেবে চলে। React ডিফল্টে escape করে, HTML দেখাতে হলে sanitize করি, আর CSP ও HttpOnly cookie দিয়ে ক্ষতি কমাই।',
  code: `function render(comment, escape) {
  if (escape === "না") return comment; // innerHTML এ সরাসরি //@x
  return comment
    .replace(/&/g, "&amp;") //@a
    .replace(/</g, "&lt;") //@l
    .replace(/>/g, "&gt;"); //@g
} //@r`,
  go(T, { comment: c0, escape }) { let s = c0, st = '', c = ''; const tag = /<[a-z]/i.test(c0); T.show(() => ({}), () => [Sc('s', 560, 60, [bx('v', 0, 30, 520, 44, s, 'on', { fs: 17 })], 'HTML এ যা বসবে'), Win('w', 300, 60, [{ k: 'p', x: 15, y: 10, w: 270, h: 40, s: st || '…', c }], 'পেজ')]); if (escape === 'না') { T.s('x', 'কমেন্ট **যেমন আছে তেমনই** বসালাম।'); st = tag ? '😈 ব্রাউজার কোড চালালো!' : c0; c = tag ? 'no' : 'ok'; T.s('r', tag ? 'ব্রাউজার এটাকে **আসল ট্যাগ** ভাবলো। খারাপ কোড এখন ইউজারের নামে চলছে!' : 'এবার ক্ষতি হয়নি, কিন্তু দরজা খোলা আছে।'); return s; } s = s.replace(/&/g, '&amp;'); T.s('a', '`&` → `&amp;`'); s = s.replace(/</g, '&lt;'); T.s('l', '`<` → `&lt;` এখন আর ট্যাগ **শুরু হতে পারে না**।'); s = s.replace(/>/g, '&gt;'); T.s('g', '`>` → `&gt;`'); st = c0; c = 'ok'; T.s('r', 'পেজে **শুধু লেখা** হিসেবে দেখা গেলো। কিছু চললো না। ✅'); return s; } });

F('csrf', { ch: 17, t: 'CSRF: তোমার নামে অন্যের কাজ', concept: true, in: { cookie: 'SameSite=None' }, opts: { cookie: ['SameSite=None', 'SameSite=Lax'] },
  story: '🪪 তুমি ব্যাংকে লগইন করা, আরেক ট্যাবে একটা মজার সাইট খুললে। সেই সাইট লুকিয়ে ব্যাংকে একটা ফর্ম পাঠালো: “টাকা পাঠাও”। ব্রাউজার ভদ্রভাবে **তোমার আইডি কার্ড (cookie) নিজেই লাগিয়ে দিলো**। ব্যাংক কার্ড দেখে ভাবলো তুমিই চেয়েছ। চোর কার্ড চুরি করেনি, তোমার হাত দিয়েই কাজ করিয়েছে।',
  tip: 'প্রতিরোধ: `SameSite=Lax` cookie (অন্য সাইটের ফর্মে কার্ড যাবে না) আর CSRF token (গোপন কথা, যেটা চোরের সাইট জানে না)। GET দিয়ে কখনো কিছু বদলাবে না, একটা ছবির লিংকই তখন অস্ত্র। XSS এর সাথে গুলিও না: XSS এ চোরের কোড **তোমার সাইটে** চলে, CSRF এ অন্য সাইট থেকে।', say: 'ব্রাউজার cookie নিজে থেকে জুড়ে দেয় বলে অন্য সাইট ইউজারের নামে request পাঠাতে পারে, এটাই CSRF। SameSite cookie, CSRF token আর Origin check দিয়ে ঠেকাই।',
  code: ({ cookie }) => `Set-Cookie: sid=abc; HttpOnly; Secure; ${cookie} //@c
// তুমি bank.com এ লগইন করা //@l
// evil.com এর পেজ নিজে নিজে ফর্ম পাঠায়:
POST https://bank.com/transfer?to=thief //@e
// ব্রাউজার কি cookie জুড়বে? //@b`,
  go(T, { cookie }) { const bad = cookie === 'SameSite=None'; let s = 0; T.show(() => ({}), () => [Sc('s', 600, 130, [bx('u', -220, 65, 120, 50, '🧑 🪪 sid', 'a'), s > 0 ? bx('e', 0, 24, 130, 40, '😈 evil.com', 'no') : null, bx('b', 220, 65, 130, 60, s === 3 ? bad ? '💸 পাঠালাম' : '🚫 তুমি কে?' : '🏦 bank.com', s === 3 ? bad ? 'no' : 'ok' : 'b'), s > 1 ? ar('w', -158, 80, 152, 80, bad ? 'bad' : '', { s: bad ? 'POST + 🪪 cookie' : 'POST (cookie ছাড়া)' }) : null])]); T.s('l', 'ব্যাংকে লগইন, ব্রাউজারে cookie আছে।'); s = 1; T.s('e', 'অন্য ট্যাবে evil.com খুললে। সে গোপনে ব্যাংকে ফর্ম পাঠালো।'); s = 2; T.s('b', bad ? 'ব্রাউজার **নিজে থেকেই** ব্যাংকের cookie জুড়ে দিলো!' : '`SameSite=Lax`: অন্য সাইট থেকে আসা POST এ cookie **গেলো না**।'); s = 3; T.s('c', bad ? 'ব্যাংক ভাবলো তুমিই। টাকা চলে গেলো। 😱' : 'ব্যাংক চিনলোই না। টাকা নিরাপদ। ✅'); } });

F('token-refresh', { ch: 17, t: 'Access ও Refresh token', concept: true,
  story: '🎡 মেলার **হাতের ব্যান্ড** (access token) দেখালে রাইডে ওঠা যায়, কিন্তু ১৫ মিনিটে রঙ উঠে যায়। পকেটে যত্নে রাখা **মূল টিকিট** (refresh token) শুধু গেটে দেখিয়ে নতুন ব্যান্ড নাও। এত ঝামেলা কেন? কারণ ব্যান্ড সারাদিন হাতে থাকে, চুরি হতেই পারে, তবে চোরের হাতে থাকবে মাত্র কয়েক মিনিট।',
  tip: 'access মেমোরিতে, refresh HttpOnly cookie তে। 401 পেলে একবার নতুন ব্যান্ড এনে আসল request আবার পাঠাও। ফাঁদ: একসাথে ৫টা request 401 পেলে ৫বার refresh কোরো না, প্রথমটার জন্য বাকিরা **অপেক্ষা** করুক। refresh ও ব্যর্থ হলে লগইন পেজ।', say: 'Access token অল্প সময়ের, মেমোরিতে রাখি। Refresh token লম্বা সময়ের, HttpOnly cookie তে। 401 এলে একবার refresh করে request আবার পাঠাই, আর একসাথে অনেকগুলো এলে সবাই ওই এক refresh এর অপেক্ষা করে।',
  code: `let access = "A1"; // মেমোরিতে, ১৫ মিনিট
let res = await api("/me"); //@1
if (res.status === 401) { //@x
  access = await post("/refresh"); // cookie নিজেই যায় //@r
  res = await api("/me"); // আবার //@2
}`,
  go(T) { let a = 'A1 ✔', ac = 'ok', w = null, m = '', bad = false; T.show(() => ({}), () => [Sc('s', 580, 120, [ob('c', -180, 0, '🧑 ব্রাউজার', [['access', a, ac], ['refresh 🔒', 'cookie', 'b']], { w: 200 }), bx('v', 210, 48, 120, 56, '🖥️ সার্ভার', 'b'), w ? ar('w', w > 0 ? -76 : 146, 48, w > 0 ? 146 : -76, 48, bad ? 'bad' : 'good', { s: m }) : null])]); w = 1; m = '/me + A1'; T.s('1', 'ব্যান্ড দেখিয়ে ঢুকলাম। ঠিকঠাক।'); a = 'A1 ⌛'; ac = 'no'; T.s('1', '১৫ মিনিট পর একই ব্যান্ড, কিন্তু **মেয়াদ শেষ**।'); w = -1; m = '401'; bad = true; T.s('x', 'সার্ভার: **401**, ব্যান্ড চলবে না।'); bad = false; w = 1; m = '/refresh + 🍪'; T.s('r', 'ইউজারকে না জানিয়েই মূল টিকিট দেখালাম।'); w = -1; m = 'নতুন A2'; a = 'A2 ✔'; ac = 'ok'; T.s('r', 'নতুন ব্যান্ড **A2** পেলাম।'); w = 1; m = '/me + A2'; T.s('2', 'আগের রিকোয়েস্ট আবার। ইউজার টেরই পেলো না! 🎉'); } });

/* ---------- ১৮ ---------- */
F('test-trophy', { ch: 18, t: 'Testing: কোন টেস্ট কত?', concept: true,
  story: '🚲 নতুন সাইকেল বানিয়েছ। নাটবল্টু আলাদা দেখলে (**unit**), চাকা-চেইন একসাথে ঘোরালে (**integration**), রাস্তায় চালালে (**e2e**)। প্রতিটা নাট ঠিক থেকেও চেইন চাকায় না লাগলে সাইকেল চলে না। আবার প্রতিটা নাট পরীক্ষা করতে রোজ ১০০ বার রাস্তায় চালানোও সম্ভব না। তাহলে কোনটা কত?',
  tip: 'ফ্রন্টএন্ডে সবচেয়ে লাভ integration এ: ফর্ম ভরো, বাটন চাপো, দেখো ঠিক বার্তা এলো কি না। e2e ধীর আর মাঝে মাঝে অকারণে ফেল করে, তাই শুধু লগইন, পেমেন্টের মতো পথে। ভালো টেস্ট চেনার উপায়: ভেতরের কোড গুছালে টেস্ট ভাঙবে না, ইউজারের ক্ষতি হলে ভাঙবে।', say: 'Testing trophy তে নিচে type আর lint, তারপর কিছু unit, সবচেয়ে বেশি integration, আর উপরে অল্প e2e। কোডের ভেতরের গঠন না, ইউজার যা করে আর দেখে সেটাই test করি।',
  code: `tsc --noEmit && eslint . // static //@s
expect(formatPrice(1999)).toBe("$19.99"); // unit //@u
await user.click(getByRole("button")); // integration //@i
await page.goto("/checkout"); // e2e //@e`,
  go(T) { const L = [['e2e 🐢', 130, 'no'], ['integration', 300, 'ok'], ['unit', 210, 'a'], ['static', 250, 'b']], info = { 3: 'ফ্রি, সবসময় চালু', 2: 'খুব দ্রুত', 1: 'সবচেয়ে লাভ', 0: 'ধীর, অল্প রাখো' }; let n = 4; T.show(() => ({}), () => [Sc('s', 560, 200, [L.map(([t, w, c], i) => i >= n ? [bx('l' + i, -90, 28 + i * 46, w, 38, t, c), txt('t' + i, 170, 28 + i * 46, info[i], 'val', 15)] : null)])]); n = 3; T.s('s', 'ভিত্তি: TypeScript আর ESLint কোনো টেস্ট না লিখেই অনেক বাগ ধরে।'); n = 2; T.s('u', 'ছোট ফাংশন একা একা।'); n = 1; T.s('i', 'component টা তার আসল child গুলো সহ render করে, **ইউজারের মতো** ক্লিক করে। সবচেয়ে মোটা অংশ।'); n = 0; T.s('e', 'আসল ব্রাউজারে পুরো পথ। দামি, তাই অল্প।'); } });

F('rtl-query', { ch: 18, t: 'getBy, queryBy, findBy', concept: true, in: { when: 'আছে' }, opts: { when: ['আছে', 'নেই', 'পরে আসে'] },
  story: '🙋 টিচার হাজিরা নিচ্ছেন, তিন মেজাজে। **getBy**: “রিমি এখানে থাকতেই হবে!” না থাকলে হইচই। **queryBy**: “রিমি আছ নাকি?” না থাকলে চুপচাপ খাতায় null। **findBy**: “রিমি রাস্তায়, একটু **অপেক্ষা** করি”, সময় পেরোলে তবেই হইচই। কোন মেজাজ লাগবে তা নির্ভর করে তুমি কী প্রমাণ করতে চাও।',
  tip: 'এখনই থাকার কথা: getBy। **নেই** প্রমাণ করতে: queryBy, কারণ getBy তো আগেই চেঁচিয়ে টেস্ট ভেঙে দেবে। API থেকে আসবে: `await findBy`, await ভুললে টেস্ট মিছেমিছি পাস করতে পারে। খোঁজার সময় আগে `getByRole`, না পেলে বুঝবে স্ক্রিন রিডারও পাচ্ছে না।', say: 'getBy না পেলে এরর দেয়, queryBy null দেয় তাই কিছু নেই প্রমাণ করতে লাগে, আর findBy একটু অপেক্ষা করে, async জিনিসের জন্য। আমি আগে getByRole দিয়ে খুঁজি।',
  code: `screen.getByRole("alert"); //@g
screen.queryByRole("alert"); //@q
await screen.findByRole("alert"); //@f`,
  go(T, { when }) { const R = { 'আছে': ['✔ element', '✔ element', '✔ element'], 'নেই': ['💥 throw', 'null', '⏳ → 💥 reject'], 'পরে আসে': ['💥 throw', 'null', '⏳ → ✔ element'] }[when]; let n = 0, v = when === 'আছে'; T.show(() => ({}), () => [Row(Win('w', 170, 80, [{ k: 'a', x: 15, y: 20, w: 140, h: 40, s: v ? '🔔 alert' : 'নেই', c: v ? 'on' : 'ghost' }], 'স্ক্রিন'), Rows('r', ['getBy', 'queryBy', 'findBy'].map((q, i) => ({ s: `${q}: ${i < n ? R[i] : '…'}`, c: i < n ? R[i].endsWith('element') ? 'ok' : R[i] === 'null' ? 'a' : 'no' : '' })), { w: 260 }))]); n = 1; T.s('g', R[0].startsWith('✔') ? 'পেয়ে গেছে।' : 'এখনই নেই? টেস্ট **সাথে সাথে ফেল**।'); n = 2; T.s('q', R[1] === 'null' ? 'চুপচাপ **null**। “নেই” প্রমাণ করতে এটাই লাগে।' : 'এটাও পেলো।'); if (when === 'পরে আসে') { T.s('f', 'findBy বারবার দেখছে (ডিফল্ট ১ সেকেন্ড পর্যন্ত)…'); v = true; } n = 3; T.s('f', { 'আছে': 'আছে বলে সাথে সাথেই পেলো।', 'নেই': '১ সেকেন্ড অপেক্ষা করেও এলো না, তাই reject।', 'পরে আসে': 'এসে গেছে! API এর পর যা দেখা যায় তার জন্য **findBy**।' }[when]); } });

/* ---------- ১৯ Git ---------- */
const gitG = (nodes, edges, refs) => [Sc('g', 600, 190, [edges.map(([a, b]) => { const A = nodes[a], B = nodes[b]; return A && B ? line('e' + a + b, A[0], A[1], B[0], B[1], 'edge') : null; }), Object.entries(nodes).map(([k, [x, y, c, t]]) => box('c' + k, x, y, 46, 46, t || k, c || 'a', { r: 23, fs: 16 })), refs.map(([n, x, y, c]) => bx('r' + n, x, y, Math.max(58, n.length * 9 + 16), 26, n, c || 'ptr', { r: 13, fs: 13.5, z: 2 }))])];
F('git-areas', { ch: 19, t: 'Git এর তিন ঘর', concept: true,
  story: '📸 দলের ছবি তুলবে। ঘরে সবাই এলোমেলো ঘুরছে (working directory)। এই ছবিতে যাদের চাও তাদের **মঞ্চে** ডাকো (git add)। তারপর **ক্লিক!** (git commit), ছবি অ্যালবামে। মাঝের মঞ্চটা বিরক্তিকর মনে হয়, কিন্তু ওটার জন্যই দশটা বদলের মধ্যে **শুধু সম্পর্কিত তিনটা** নিয়ে একটা পরিষ্কার ছবি তোলা যায়।',
  tip: 'add মঞ্চে তোলে, commit ছবি তোলে, push অ্যালবামটা বন্ধুদের পাঠায়। একই ফাইলের কিছু অংশ তুলতে `git add -p`, দারুণ অভ্যাস। add করার পর ফাইল আবার বদলালে মঞ্চে আগেরটাই থাকে, নতুনটা আবার add করতে হয়।', say: 'Git এ বদল থাকে তিন জায়গায়: working directory, staging area, আর repository। add দিয়ে বাছাই করি কোনটা যাবে, commit সেটার snapshot রাখে, push অন্যদের কাছে পাঠায়।',
  code: `# a.js আর b.js বদলালাম //@e
git add a.js //@a
git commit -m "feat: a" //@c
git push //@p`,
  go(T) { const A = { w: [], s: [], r: [], o: [] }; T.show(() => ({}), () => [Sc('s', 640, 130, [['w', 'Working dir'], ['s', 'Staging 🎭'], ['r', 'Local repo 📚'], ['o', 'GitHub ☁️']].map(([k, t], i) => ob(k, (i - 1.5) * 160, 0, t, A[k].map((f) => [f, undefined, k === 'w' ? 'on' : k === 's' ? 'a' : 'ok']), { w: 146, min: 3 })))]); A.w = ['a.js', 'b.js']; T.s('e', 'দুইটা ফাইল বদলেছে।'); A.w = ['b.js']; A.s = ['a.js']; T.s('a', 'শুধু a.js কে **মঞ্চে** তুললাম। b.js ঘরেই।'); A.s = []; A.r = ['📸 feat: a']; T.s('c', 'ক্লিক! শুধু মঞ্চের জন ছবিতে এলো।'); A.o = ['📸 feat: a']; T.s('p', 'ছবি GitHub এ গেলো। b.js এখনো বাকি।'); } });

F('merge-rebase', { ch: 19, t: 'Merge নাকি Rebase', concept: true, in: { cmd: 'merge' }, opts: { cmd: ['merge', 'rebase', 'squash'] },
  story: '🚂 তুমি আলাদা লাইনে ৩টা বগি জুড়েছ, ততক্ষণে মূল ট্রেনও এগিয়ে গেছে। এক করবে কীভাবে? **Merge**: একটা জংশন বানাও, দুই লাইনের ইতিহাসই থাকে। **Rebase**: তোমার বগিগুলো খুলে মূল ট্রেনের **পেছনে** আবার লাগাও, এক সোজা লাইন, যেন শুরু থেকেই ওখানে ছিলে।',
  tip: 'rebase বগিগুলো আসলে **নতুন করে বানায়** (নতুন hash)। তাই যে branch অন্যরাও ব্যবহার করছে সেটা কখনো rebase না, ওদের পুরনো বগি আর মিলবে না। শুধু নিজের branch এ করো, তারপর `--force` না দিয়ে `--force-with-lease`, যাতে কারো কাজ মুছে না যায়।', say: 'Merge দুই ইতিহাস রেখে একটা merge commit বানায়। Rebase আমার commit গুলো নতুন ভিত্তির উপর আবার বসায়, ইতিহাস সোজা হয় কিন্তু hash বদলায়, তাই ভাগাভাগির branch এ করি না।',
  code: ({ cmd }) => ({ merge: 'git switch main\ngit merge feature //@m', rebase: 'git switch feature\ngit rebase main //@m', squash: 'git switch main\ngit merge --squash feature && git commit //@m' }[cmd]) + '\n# main: A-B-C   feature: D-E //@s\n# ফল //@r',
  go(T, { cmd }) { let N = { A: [-250, 60], B: [-160, 60], C: [-70, 60], D: [-70, 140, 'on'], E: [20, 140, 'on'] }, E = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E']], R = [['main', -70, 20], ['feature', 20, 178]]; T.show(() => ({}), () => gitG(N, E, R)); T.s('s', 'B থেকে আলাদা হয়েছিলাম। main এ এসেছে C, আমার কাজ D, E।'); if (cmd === 'merge') { N = { ...N, M: [130, 60, 'ok'] }; E = [...E, ['C', 'M'], ['E', 'M']]; R = [['main', 130, 20], ['feature', 20, 178]]; T.s('m', 'নতুন commit **M** এর দুইটা parent: C আর E। জংশন!'); T.s('r', 'কিছুই বদলায়নি, সব ইতিহাস আছে। তবে অনেক merge হলে জট লাগে।'); } else if (cmd === 'rebase') { N = { ...N, D: [-70, 140, 'dim'], E: [20, 140, 'dim'], 'D2': [40, 60, 'ok', "D'"] }; E = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['D', 'E'], ['C', 'D2']]; R = [['main', -70, 20], ['feature', 40, 20]]; T.s('m', 'D কে খুলে C এর **পেছনে নতুন করে** বসালো: D′ (নতুন hash)।'); N = { ...N, E2: [150, 60, 'ok', "E'"] }; E = [...E, ['D2', 'E2']]; R = [['main', -70, 20], ['feature', 150, 20]]; T.s('m', 'E ও: E′।'); delete N.D; delete N.E; N = { ...N }; T.s('r', 'এক সোজা লাইন! কিন্তু hash বদলে গেছে, তাই **ভাগাভাগি করা branch এ না**।'); } else { N = { ...N, S: [40, 60, 'ok', 'D+E'] }; E = [...E, ['C', 'S']]; R = [['main', 40, 20], ['feature', 20, 178]]; T.s('m', 'D আর E এর সব বদল **এক commit** এ।'); T.s('r', 'main পরিষ্কার: এক PR = এক commit। ছোট ছোট ধাপের ইতিহাস হারালো।'); } } });

F('git-undo', { ch: 19, t: 'ভুল ফেরানো: reset আর revert', concept: true, in: { cmd: 'reset --soft' }, opts: { cmd: ['reset --soft', 'reset (mixed)', 'reset --hard', 'revert'] },
  story: '⏪ ভুল commit করে বুক ধড়ফড়। দুই ওষুধ। **reset**: ডায়েরির শেষ পাতা ছিঁড়ে ফেলা, যেন লেখাই হয়নি। **revert**: নতুন পাতায় লেখা “আগের পাতাটা ভুল ছিল, বাতিল”। ডায়েরি এখনো তোমার ড্রয়ারে থাকলে ছেঁড়ো। **সবাই পড়ে ফেললে** ছিঁড়ে লাভ নেই, ওদের কাছে তো কপি আছে।',
  tip: 'push করিনি: reset। **push করে ফেলেছি: revert**। reset এর তিন মাত্রা: `--soft` বদলগুলো মঞ্চে রাখে, `--mixed` মঞ্চ থেকে নামায় কিন্তু ফাইলে রাখে, `--hard` ফাইল থেকেও মোছে। ভয় পেও না: commit করা থাকলে `git reflog` এ প্রায় সবই ফিরে পাওয়া যায়।', say: 'reset branch কে পেছনে নেয়, ইতিহাস বদলায়, তাই শুধু push না করা কাজে। revert উল্টো বদলের নতুন commit বানায়, তাই ভাগাভাগির branch এ নিরাপদ। হারানো commit reflog এ পাওয়া যায়।',
  code: ({ cmd }) => `# শেষ commit C টা ভুল ছিল //@s
git ${cmd === 'revert' ? 'revert C' : cmd.replace(' (mixed)', '') + ' HEAD~1'} //@c
# C এর বদলগুলো কোথায় গেলো? //@w`,
  go(T, { cmd }) { const V = cmd === 'revert'; let N = { A: [-200, 50], B: [-100, 50], C: [0, 50, 'no'] }, E = [['A', 'B'], ['B', 'C']], R = [['HEAD', 0, 12]], st = [], wd = []; T.show(() => ({}), () => [Sc('g', 560, 90, gitG(N, E, R)[0].p.map((q) => ({ ...q }))), Row(Rows('s', st.map((s) => ({ s, c: 'a' })), { w: 160, label: 'Staging' }), Rows('w', wd.map((s) => ({ s, c: 'on' })), { w: 160, label: 'Working dir' }))]); T.s('s', 'C তে ভুল আছে।'); if (V) { N.R = [100, 50, 'ok', 'C⁻¹']; E.push(['C', 'R']); R = [['HEAD', 100, 12]]; T.s('c', 'C থাকলো। নতুন commit এ C এর **ঠিক উল্টোটা** হলো।'); T.s('w', 'ইতিহাস মোছেনি, তাই বন্ধুদের কোনো ঝামেলা নেই। ✅'); return; } N = { A: N.A, B: N.B }; R = [['HEAD', -100, 12]]; if (cmd.includes('soft')) st = ['C এর বদল']; else if (cmd.includes('mixed')) wd = ['C এর বদল']; T.s('c', 'HEAD এক ধাপ **পেছনে** গেলো।'); T.s('w', { 'reset --soft': 'কাজ **staging এ** আছে। ঠিক করে আবার commit দাও।', 'reset (mixed)': 'কাজ **working dir এ** আছে, আবার add করতে হবে।', 'reset --hard': 'কাজ **উধাও**! ⚠️ ভুল করে করলে: `git reflog` এ C এর hash খুঁজে ফেরাও।' }[cmd]); } });

F('bisect', { ch: 19, t: 'git bisect: বাগ কোন commit এ?', fn: 'bisect', in: { commits: 12, badAt: 8 }, fix: (i) => (i.commits < 3 || i.commits > 16 || i.badAt < 2 || i.badAt > i.commits) && 'commits ৩–১৬, badAt ২ থেকে commits।',
  story: '🔦 গত সপ্তাহে সব চলছিল, আজ ভাঙা, মাঝে ১২টা commit। একটা একটা করে চালিয়ে দেখবে? **মাঝেরটা** দেখো। ভালো? তাহলে আগের সব নির্দোষ, দোষী পরের অর্ধেকে। আবার মাঝেরটা। চেনা লাগছে? এটা সেই অভিধানে শব্দ খোঁজা, **Binary Search**, এবার অপরাধী খুঁজতে।',
  tip: 'DS-Algo এর “প্রথম হ্যাঁ” খোঁজা হুবহু এটাই। ১০০০ commit এ মাত্র ১০ বার পরীক্ষা। `git bisect start`, তারপর `bad` আর `good` বলে যাও, অথবা `git bisect run npm test` দিয়ে চা খেতে যাও। ছোট ছোট commit করার আসল পুরস্কার এখানেই: দোষী পেলে দেখার মতো কোডও অল্প।', say: 'git bisect একটা ভালো আর একটা খারাপ commit এর মাঝে binary search করে বাগ ঢোকার প্রথম commit বের করে। একটা test script দিলে পুরোটা নিজে নিজেই চলে।',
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
  story: '🌳 একটা মাত্র ফাংশন নিলে lodash থেকে, আর bundle এ ঢুকলো পুরো লাইব্রেরি! গাছ ধরে **ঝাঁকাও**: যে পাতা ডালের সাথে লাগানো (কোথাও ব্যবহার হচ্ছে) সে থাকে, শুকনোগুলো ঝরে পড়ে। ইউজারের ফোনে শুকনো পাতা পাঠানোর মানে নেই।',
  tip: 'ঝাঁকানো যায় শুধু ESM এ, কারণ `import` ফাইলের মাথায় স্থির লেখা থাকে, build এর সময়ই বোঝা যায় কে লাগছে। `require` চলার সময় ঠিক হয়, তাই bundler ঝুঁকি নেয় না। `lodash` না, `lodash-es` থেকে নাম ধরে আনো। আর সত্যিই ঝরলো কি না bundle analyzer দিয়ে দেখো।', say: 'Tree shaking এ bundler দেখে কোন export কোথাও ব্যবহার হয়নি, আর সেগুলো বাদ দেয়। এটা ESM এর স্থির import এর উপর নির্ভর করে, তাই CommonJS বা side effect থাকা ফাইলে ভালো কাজ করে না।',
  code: `const deps = { add: [], sub: [], mul: ["add"], area: ["mul"] }; // কে কাকে call করে //@d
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
  go(T, { use }) { const D0 = { add: [], sub: [], mul: ['add'], area: ['mul'] }, K = new Set(), X = { add: -225, sub: -75, mul: 75, area: 225 }; let cur, e = false; T.show(() => ({}), () => [Sc('s', 580, 170, [bx('m', 0, 24, 130, 40, 'main.js', 'b'), use.filter((u, i) => use.indexOf(u) === i).map((u) => ar('u' + u, 0, 45, X[u], 96, K.has(u) ? 'good' : '')), Object.keys(D0).map((n) => e && !K.has(n) ? null : bx('n' + n, X[n], e || K.has(n) ? 120 : 120, 120, 44, n + '()', n === cur ? 'on' : K.has(n) ? 'ok' : 'dimb')), ar('ma', 15, 136, -164, 136, K.has('mul') ? 'good' : 'weak', { cv: 10 }), e && !K.has('area') ? null : ar('am', 165, 128, 137, 128, K.has('area') ? 'good' : 'weak')].filter((q) => !(e && q && q.k === 'ma' && !K.has('mul'))))]); T.s('d', 'ম্যাথ লাইব্রেরিতে ৪টা ফাংশন। mul আর area অন্যদের call করে।'); const v = (n, by) => { if (K.has(n)) return; cur = n; K.add(n); T.s(by ? 'v' : 'k', by ? `${by} এর ভেতরে **${n}** লাগে, তাই এটাও থাকবে।` : `main.js **${n}** ব্যবহার করে। রাখো।`); D0[n].forEach((m) => v(m, n)); }; T.s('u', `main.js import করেছে: ${use.join(', ')}`); use.forEach((u) => v(u)); cur = null; e = true; const r = [...K].sort(); T.s('r', `ঝাঁকি! ${bn(4 - r.length)}টা ফাংশন **ঝরে গেলো**। bundle ছোট হলো।`); return r; } });

F('bundler', { ch: 20, t: 'Vite নাকি webpack: dev চালু হওয়া', concept: true, in: { tool: 'webpack' }, opts: { tool: ['webpack', 'Vite'] },
  story: '🍱 বড় প্রজেক্টে `npm run dev` দিয়ে চা বানিয়ে ফিরে দেখো এখনো চালু হয়নি। **webpack** অতিথি আসার আগেই মেনুর **সব রান্না** শেষ করে, অথচ অতিথি খাবে একটা পদ। **Vite** সাথে সাথে দরজা খোলে, যে যা চায় শুধু **সেটাই** রাঁধে। তাই মেনু যত বড়ই হোক, দোকান খুলতে একই সময়।',
  tip: 'Vite পারে কারণ এখনকার ব্রাউজার নিজেই `import` বোঝে, একটা একটা ফাইল চেয়ে নেয়। ফাইল বদলালেও শুধু সেটাই বদলায়। production এ কিন্তু দুজনেই bundle করে, নইলে হাজার ছোট ফাইল নামাতে হতো। পুরনো বড় প্রজেক্টে webpack এখনো অনেক, দুটোই চেনা ভালো।', say: 'webpack dev server চালুর আগে পুরো অ্যাপ bundle করে, তাই বড় প্রজেক্টে ধীর। Vite ব্রাউজারের native ESM ব্যবহার করে, শুধু যে ফাইল চাওয়া হয় সেটাই তৈরি করে। production এ দুটোই bundle করে।',
  code: ({ tool }) => tool === 'webpack' ? `npm run dev //@a
# entry থেকে সব ফাইল পড়ো → transform → bundle //@b
# তারপর সার্ভার চালু //@c
# একটা ফাইল বদলালে //@d` : `npm run dev //@a
# সার্ভার সাথে সাথে চালু //@b
# ব্রাউজার যে ফাইল চায় শুধু সেটা transform //@c
# একটা ফাইল বদলালে //@d`,
  go(T, { tool }) { const W = tool === 'webpack', f = ['main', 'Home', 'About', 'Cart', 'Admin', 'Chart']; let d = [], r = '⏳', rc = 'on', hot; T.show(() => ({ 'transform হলো': d.length }), () => [Sc('s', 560, 110, f.map((n, i) => bx('f' + n, ((i % 6) - 2.5) * 92, 30, 82, 40, n, n === hot ? 'on' : d.includes(n) ? 'ok' : 'dimb')).concat(bx('s', 0, 88, 260, 36, r, rc)))]); T.s('a', '৬টা ফাইলের প্রজেক্ট।'); if (W) { d = f.slice(0, 3); T.s('b', 'সব ফাইল রান্না হচ্ছে…'); d = f.slice(); T.s('b', 'Admin, Chart কেউ চায়নি, তবুও।'); r = '🟢 localhost তৈরি'; rc = 'ok'; T.s('c', 'এতক্ষণে চালু। বড় প্রজেক্টে অনেক সেকেন্ড লাগতে পারে।'); hot = 'Cart'; T.s('d', 'Cart বদলালে ওই অংশের bundle আবার বানায় (HMR)।'); } else { r = '🟢 localhost তৈরি'; rc = 'ok'; T.s('b', 'কিছু রান্না না করেই **দোকান খোলা**!'); d = ['main', 'Home']; T.s('c', 'ব্রাউজার হোম পেজ চাইলো: শুধু main আর Home।'); d = [...d, 'Cart']; T.s('c', 'Cart এ ক্লিক করলে তখন Cart।'); hot = 'Cart'; T.s('d', 'Cart বদলালে শুধু **ওই একটা ফাইল** আবার পাঠায়। সাথে সাথে! ⚡'); } } });

F('cicd', { ch: 20, t: 'CI/CD: কারখানার বেল্ট', concept: true, in: { bug: 'নেই' }, opts: { bug: ['নেই', 'test ফেল'] },
  story: '🏭 শুক্রবার সন্ধ্যা, একজন নিজের কম্পিউটার থেকে কোড তুলে দিলো, টেস্ট চালাতে ভুলে গেছে। সাইট বন্ধ! কারখানায় এমন হয় না: খেলনা বেল্টে ওঠে, পথে কয়েকজন পরীক্ষক, কেউ **লাল বাতি** জ্বালালে বেল্ট থেমে যায়। মানুষ ভুলে যায়, **বেল্ট কখনো ভোলে না**।',
  tip: 'দ্রুত আর সস্তা পরীক্ষা আগে (lint, type), ধীরগুলো পরে (e2e), যাতে ভুলের খবর এক মিনিটেই আসে। প্রতিটা PR এ preview লিংক দাও, রিভিউ অনেক সহজ হয়। আর এমনভাবে সাজাও যেন আগের version এ ফেরা এক ক্লিকের কাজ হয়।', say: 'প্রতিটা push এ pipeline চলে: install, lint আর type check, test, build, তারপর deploy। কোনো ধাপ ফেল করলে সেখানেই থামে, তাই ভাঙা কোড production এ পৌঁছায় না।',
  code: `on: pull_request //@p
  - npm ci //@i
  - eslint . && tsc --noEmit //@l
  - vitest run //@t
  - vite build //@b
  - deploy //@d`,
  go(T, { bug }) { const B = bug !== 'নেই', S = ['push', 'install', 'lint', 'test', 'build', 'deploy'], c = {}; let at = 0, pk = '📦 PR', pc = 'b'; T.show(() => ({}), () => [Flow('f', S, at, pk, { sp: 108, c, pc })]); T.s('p', 'PR খুললাম, বেল্ট চালু।'); at = 1; T.s('i', '`npm ci`: lock ফাইল ধরে হুবহু একই package।'); at = 2; T.s('l', 'লেখার ভুল, টাইপের ভুল। দ্রুত ধরা পড়ে।'); at = 3; if (B) { c[3] = 'no'; pk = '✗'; pc = 'no'; T.s('t', '**লাল বাতি!** একটা টেস্ট ফেল। বেল্ট থামলো।'); c[4] = c[5] = 'dim'; T.s('t', 'build, deploy হলোই না। ইউজার **নিরাপদ**। ঠিক করে আবার push দাও।'); return; } T.s('t', 'সব টেস্ট পাস।'); at = 4; T.s('b', 'ছোট, hash করা ফাইল তৈরি।'); at = 5; pk = '🚀'; pc = 'ok'; T.s('d', 'মানুষের হাত ছাড়াই ইউজারের কাছে! 🎉'); } });

/* ---------- ২১ ---------- */
F('radio', { ch: 21, t: 'RADIO: Autocomplete ডিজাইন', concept: true,
  story: '🏗️ ইন্টারভিউয়ার বললেন “একটা autocomplete ডিজাইন করো”, আর তুমি সাথে সাথে কোড লেখা শুরু করলে। এটা কয়জন থাকবে না জেনেই বাড়ির ইট গাঁথার মতো। আগে জিজ্ঞেস করো কী লাগবে (**R**), নকশা আঁকো (**A**), কোন ঘরে কী থাকবে (**D**), দরজা কোথায় (**I**), সবশেষে আরাম-আয়েশ (**O**)।',
  tip: 'প্রথম ৫ মিনিট **শুধু প্রশ্ন**: মোবাইলেও চলবে? কত ডেটা? অফলাইন লাগবে? উত্তরগুলো নকশা পুরো বদলে দেয়। প্রতিটা সিদ্ধান্তে বলো বদলে কী হারাচ্ছ, যেমন “cache দিলে দ্রুত, কিন্তু পুরনো ফল আসতে পারে”। তাঁরা উত্তরের চেয়ে তোমার **ভাবার ধরন** দেখেন।', say: 'RADIO মানে Requirements, Architecture, Data model, Interface, Optimisations। আগে প্রশ্ন করে সীমা ঠিক করি, তারপর এই ক্রমে নকশা বলি, আর প্রতিটা সিদ্ধান্তের trade-off জানাই।',
  code: `R: কত ইউজার? মোবাইল? কয়টা ফল দেখাবো? //@r
A: Input → Controller → Cache → API //@a
D: cache = { "re": [...] }, activeIndex //@d
I: GET /search?q=re&limit=10 //@i
O: debounce, cancel, cache, keyboard, a11y //@o`,
  go(T) { let n = 0, ex = []; const L = ['R', 'A', 'D', 'I', 'O'], F0 = ['প্রশ্ন', 'নকশা', 'ডেটা', 'API', 'উন্নতি']; T.show(() => ({}), () => [Sc('r', 560, 60, L.map((l, i) => bx('l' + l, (i - 2) * 108, 30, 96, 46, l + ' ' + F0[i], i === n ? 'on' : i < n ? 'ok' : '', { fs: 17 }))), Sc('a', 600, 110, [['⌨️ Input', 1], ['🧠 Controller', 1], ['💾 Cache', 1], ['🌐 API', 1]].map(([t], i) => n < 1 ? null : [bx('b' + i, (i - 1.5) * 148, 28, 124, 42, t, 'a'), i ? ar('e' + i, (i - 1.5) * 148 - 86, 28, (i - 1.5) * 148 - 64, 28, 'good') : null, ex[i] ? bx('x' + i, (i - 1.5) * 148, 80, 134, 32, ex[i], 'b') : null]))]); T.s('r', 'আগে **প্রশ্ন**। উত্তরগুলো লিখে রাখো, সীমা ঠিক করো।'); n = 1; T.s('a', 'বড় বড় বাক্স আঁকো, তীর দাও।'); n = 2; ex = [, 'activeIndex', '{"re": […]}']; T.s('d', 'কোন তথ্য কার কাছে থাকবে।'); n = 3; ex = [...ex, '?q=re&limit=10']; T.s('i', 'সার্ভারের সাথে কথার ভাষা।'); n = 4; ex = ['debounce ২০০ms', 'পুরনোটা cancel', 'আগেরটা রাখো', 'prefix ধরে']; T.s('o', 'এখানেই senior বোঝা যায়: debounce, race condition, cache, keyboard, screen reader।'); } });

F('pagination', { ch: 21, t: 'Offset নাকি Cursor pagination', fn: 'page2', in: { how: 'offset', newPosts: 1 }, opts: { how: ['offset', 'cursor'] }, fix: (i) => (i.newPosts < 0 || i.newPosts > 3) && 'newPosts ০ থেকে ৩।',
  story: '📚 ফিডে স্ক্রল করছ, একটু আগে দেখা পোস্ট **আবার** এলো! বইয়ের স্তূপ ভাবো: উপর থেকে ৩টা পড়েছ, এর মধ্যে কেউ উপরে নতুন একটা রাখলো। এখন “৪ নম্বরটা দাও” বললে পড়া বইটাই পাবে, কারণ সবাই এক ঘর নেমেছে। কিন্তু “**‘গ’ বইটার পরেরটা** দাও” বললে যত বইই ঢুকুক ভুল হয় না।',
  tip: 'নতুন জিনিস আসতেই থাকে (ফিড, চ্যাট): cursor। “১৭ নম্বর পেজে যাও” বাটন লাগে (admin টেবিল): offset, কারণ cursor লাফ দিতে পারে না। offset আরও এক কারণে ধীর: ১০ লাখ পেরিয়ে ২০টা চাইলে ডেটাবেস আগের ১০ লাখও গুনে গুনে ফেলে।', say: 'Offset বলে কয়টা বাদ দিয়ে শুরু করবো, মাঝে নতুন কিছু ঢুকলে একই item আবার আসে বা বাদ পড়ে, আর গভীরে ধীর। Cursor শেষ দেখা item এর পর থেকে দেয়, তাই স্থির, কিন্তু সরাসরি ১৭ নম্বর পেজে লাফ দেওয়া যায় না।',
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
  story: '❤️ লাইক চাপলে হার্ট **সাথে সাথে** লাল হয়। সার্ভার তখনো খবরই পায়নি! অ্যাপ ধরে নিয়েছে “প্রায় সবসময় তো কাজ হয়ই”, তাই তোমাকে আধা সেকেন্ড বসিয়ে রাখেনি। কদাচিৎ ব্যর্থ হলে হার্ট চুপচাপ **আগের মতো** হয়ে যায়। দ্রুত অ্যাপ আর দ্রুত **মনে হওয়া** অ্যাপ এক না, এটা দ্বিতীয়টার কৌশল।',
  tip: 'ক্রম: আগের মান **রেখে দাও**, স্ক্রিন বদলাও, request পাঠাও, ব্যর্থ হলে রাখা মান ফেরাও আর ইউজারকে জানাও। আগের মান না রাখলে ফেরার পথ নেই। পেমেন্ট, অ্যাকাউন্ট মোছা বা আসন বুকিং এ কোরো না, সেখানে মিথ্যা “হয়ে গেছে” ভয়ংকর।', say: 'Optimistic update এ সার্ভারের উত্তরের আগেই UI বদলে দিই, আগের মানটা রেখে। ব্যর্থ হলে সেটা ফিরিয়ে এনে জানাই। লাইকের মতো কাজে ভালো, পেমেন্টে না।',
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
  story: '🍿 সিনেমা দেখছ, বাটির পপকর্ন **শেষ হওয়ার একটু আগেই** মা এসে ঢেলে দিলেন। তুমি টেরই পেলে না কখন ফুরাচ্ছিল। তালিকার শেষের দিকে একটা অদৃশ্য পাহারাদার (sentinel) বসাও, সে জানালায় উঁকি দেওয়া মাত্র পরের পেজ আনো।',
  tip: 'scroll event প্রতি মুহূর্তে চলে, তাতে হিসাব করা ভারী; `IntersectionObserver` শুধু দরকারের সময় call করে। `rootMargin` দিয়ে একটু আগেই call করাও। loading চলার সময় আবার call কোরো না, নইলে একই পেজ দুইবার আসবে। আর মনে রেখো, এতে footer এ আর পৌঁছানো যায় না।', say: 'তালিকার শেষে একটা ছোট element রেখে IntersectionObserver দিয়ে নজর রাখি, সেটা স্ক্রিনের কাছে এলে পরের পেজ আনি। loading আর hasMore দিয়ে পাহারা রাখি যাতে বারবার বা অকারণে না call করে।',
  code: `const obs = new IntersectionObserver(([e]) => { //@o
  if (e.isIntersecting && !loading && hasMore) loadMore(); //@i
}, { rootMargin: "100px" });
obs.observe(sentinel); //@s
async function loadMore() {
  setLoading(true); //@l
  const next = await fetchPage(cursor);
  setItems((old) => [...old, ...next]); //@a
}`,
  go(T) { let n = 4, sc = 0, ld = false, see = false; T.show(() => ({ items: n }), () => { const it = []; for (let i = 0; i < n; i++) { const y = 6 + i * 38 - sc; if (y > -10 && y < 170) it.push({ k: 'i' + i, x: 20, y, w: 200, h: 32, s: 'পোস্ট ' + bn(i + 1), c: i >= 4 ? 'ok' : 'a' }); } const y = 6 + n * 38 - sc; if (y < 175) it.push({ k: 's', x: 20, y, w: 200, h: 26, s: ld ? '⏳ আনছি…' : '💂 পাহারাদার', c: see ? 'on' : 'ghost' }); return [Win('w', 240, 200, it)]; }); sc = -40; n = 5; T.s('s', 'তালিকার একদম শেষে পাহারাদার বসলো।'); sc = 30; T.s('o', 'নিচে স্ক্রল করছি…'); see = true; T.s('i', 'পাহারাদারকে **দেখা যাচ্ছে**! IntersectionObserver জানালো।'); ld = true; T.s('l', 'loading = true, যাতে **দুইবার না call করে**।'); n = 9; ld = false; see = false; T.s('a', 'নতুন পোস্ট জুড়লো। পাহারাদার আবার **নিচে সরে গেলো**, পরেরবারের অপেক্ষায়।'); sc = 150; T.s('o', 'ইউজারের কাছে তালিকা যেন অসীম!'); } });

F('file-explorer', { ch: 22, t: 'File explorer: ফোল্ডারে ফোল্ডার', fn: 'lines', in: { open: ['src', 'ui'] }, max: 3, fix: (i) => i.open.some((o) => !['src', 'ui', 'public'].includes(o)) && 'শুধু src, ui, public।',
  story: '📁 ফোল্ডারের ভেতরে ফোল্ডার, তার ভেতরে আরও। কয় স্তর হবে আগে জানা নেই, তাহলে component লিখবে কীভাবে? একটাই নিয়ম দাও: “নিজের নাম দেখাও, আর খোলা থাকলে **child গুলোকেও একই কথা বলো**”। component নিজেকেই নিজে call করে। ২ ধাপ হোক বা ২০ ধাপ, কোড একই।',
  tip: 'depth পাঠাও, বামের ফাঁকা বানাতে লাগে। কোনগুলো খোলা তা রাখো id র **Set** এ, উপরের component এ; তাহলে “সব বন্ধ করো” বাটন এক লাইনের কাজ। React এ নতুন Set বানিয়ে দাও, পুরনোটায় add করলে React বুঝবেই না। কমেন্টের উত্তরের উত্তরও এই একই গড়ন।', say: 'Recursive component বানাই, যে নিজের children দের জন্য নিজেকেই রেন্ডার করে। কোন ফোল্ডার খোলা তা id এর Set এ রাখি, আর depth দিয়ে indent দিই।',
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
  go(T, { open }) { const tree = { src: { ui: { 'Button.js': 0 }, 'app.js': 0 }, public: { 'logo.svg': 0 } }, out = [], row = []; let cur = -1; T.show(() => ({}), () => [Win('w', 320, 220, row.map(([n, d, k, o], i) => ({ k: n, x: 14 + d * 34, y: 8 + i * 35, w: 180, h: 30, s: (k ? o ? '📂 ' : '📁 ' : '📄 ') + n, c: i === cur ? 'on' : k ? 'a' : '' })))]); T.s('s', `খোলা আছে: ${open.join(', ')}`); const walk = (nd, d) => { for (const [n, k] of Object.entries(nd)) { const o = !!k && open.includes(n); out.push('  '.repeat(d) + n); row.push([n, d, k, o]); cur = row.length - 1; T.s('n', `${n} দেখালাম, depth ${bn(d)}।`); if (o) { T.s('o', `**${n}** খোলা, ভেতরে ঢুকি (নিজেকেই call করি)।`); walk(k, d + 1); } else if (k) T.s('o', `${n} বন্ধ, ভেতরে যাবো না।`); } }; walk(tree, 0); cur = -1; T.s('r', 'পুরো tree দেখানো শেষ।'); return out; } });

F('todo-derived', { ch: 22, t: 'Todo: ফিল্টার কি state এ রাখবো?', concept: true, in: { how: 'আলাদা state' }, opts: { how: ['আলাদা state', 'হিসাব করে'] },
  story: '🎂 খাতায় কি বয়স লিখে রাখো? পরের জন্মদিনে বদলাতে ভুলবে, আর খাতা মিথ্যা বলবে। বুদ্ধিমান লেখে **জন্মসাল**, বয়স লাগলে তখন **হিসাব** করে। todos আর filteredTodos দুটোই state এ রাখলে একদিন একটা বদলাবে, অন্যটা ভুলে যাবে। **দুই জায়গায় এক সত্য** মানেই বাগের অপেক্ষা।',
  tip: 'প্রশ্ন করো: “এটা কি অন্য state থেকে বের করা যায়?” গেলে (filtered, total, fullName) state এ রেখো না, রেন্ডারের সময় বের করো। `useEffect` দিয়ে এক state থেকে আরেক state বসাচ্ছ? প্রায় সবসময় এই ভুলটাই। হিসাব ভারী হলে useMemo।', say: 'যা অন্য state থেকে হিসাব করে পাওয়া যায় সেটা আলাদা state এ রাখি না, রেন্ডারের সময় বের করি। দুই জায়গায় রাখলে একসময় তারা মেলে না, আর সেটাই বাগ।',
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
  go(T, { how }) { const S = how === 'আলাদা state', td = [['দুধ', 0], ['ডিম', 0]]; let left = 2, hi; const real = () => td.filter((t) => !t[1]).length; T.show(() => ({}), () => [Row(Rows('t', td.map(([n, d]) => ({ k: n, s: (d ? '✅ ' : '⬜ ') + n, c: hi === n ? 'on' : '' })), { w: 150, label: 'todos' }), Sc('l', 170, 70, [bx('b', 0, 35, 150, 46, `বাকি: ${left}`, left === real() ? 'ok' : 'no', { fs: 19 })], 'স্ক্রিনে'))]); T.s('s', S ? '“বাকি” আলাদা করে state এ রাখলাম।' : '“বাকি” state এ নেই, todos থেকে **হিসাব** হয়।'); td[0][1] = 1; hi = 'দুধ'; if (!S) left = 1; T.s('t', S ? 'দুধ এ টিক দিলাম।' : 'দুধ এ টিক দিলাম। আবার রেন্ডার, আবার হিসাব: ঠিকই **১**।'); T.s('x', S ? 'স্ক্রিনে এখনো **২**! দুই জায়গায় একই তথ্য, একটা বদলাতে ভুলে গেছি। 🐛' : 'ভুলে যাওয়ার **সুযোগই নেই**। ✅'); } });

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
