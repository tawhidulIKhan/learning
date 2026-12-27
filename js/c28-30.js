/* চ্যাপ্টার ২৮–৩০ : Strings, Frontend, Interview */
D('longest-palindrome', { ch: 28, t: 'মাঝখান থেকে ছড়ানো palindrome', fn: 'longestPalindrome', big: ['O(n²)', 'O(1)'], lc: 'longest-palindromic-substring',
  story: '🦋 একটা লেখার ভেতরে সবচেয়ে লম্বা palindrome কোনটা? সব টুকরা বের করে পরীক্ষা করলে অনেক সময়। প্রজাপতির কথা ভাবো: দুই ডানা একই, মাঝখানে শরীর। প্রতিটা অক্ষরকে **শরীর** ধরো আর দুই পাশে ডানা মেলো, যতক্ষণ দুই পাশ মেলে। যেখানে সবচেয়ে বড় ডানা মেললো, সেটাই উত্তর।',
  tip: 'শরীর দুই রকম হতে পারে: এক অক্ষর (aba) অথবা দুই অক্ষরের মাঝখান (abba)। দ্বিতীয়টা ভুলে যাওয়াই এই প্রশ্নের সবচেয়ে সাধারণ ভুল। সময় O(n²), কিন্তু বাড়তি জায়গা লাগে না আর কোড ছোট, তাই ইন্টারভিউতে এটাই ভালো।',
  code: `function longestPalindrome(s) {
  let start = 0, len = 0;
  const expand = (L, R) => {
    while (L >= 0 && R < s.length && s[L] === s[R]) {
      L--; R++; //@x
    }
    if (R - L - 1 > len) {
      start = L + 1;
      len = R - L - 1; //@b
    }
  };
  for (let i = 0; i < s.length; i++) {
    expand(i, i); // এক অক্ষর কেন্দ্র //@o
    expand(i, i + 1); // দুইয়ের মাঝে //@e
  }
  return s.slice(start, start + len); //@r
}`, in: { s: 'cabbad' }, max: 10,
  go(T, { s }) {
    let st = 0, len = 0, L, R, w = null, c = {}, e; T.show(() => ({ L, R, 'রেকর্ড': s.slice(st, st + len) }), () => [Arr('a', [...s], { win: w, c: (q) => e ? q >= st && q < st + len ? 'ok' : 'dim' : c[q] || '', p: { L, R } })]);
    const ex = (l, r, tag) => {
      if (r >= s.length) return; L = l; R = r; w = null; c = { [l]: 'on', [r]: 'on' }; T.s(tag, l === r ? `কেন্দ্র “${s[l]}”।` : `কেন্দ্র “${s[l]}” আর “${s[r]}” এর মাঝে। ${s[l] === s[r] ? 'মিলেছে!' : 'মেলেনি।'}`);
      while (L >= 0 && R < s.length && s[L] === s[R]) { w = [L, R]; c[L] = c[R] = 'ok'; if (L !== l) T.s('x', `“${s[L]}” = “${s[R]}”, ডানা ছড়ালো: **${s.slice(L, R + 1)}**`); L--; R++; }
      if (R - L - 1 > len) { st = L + 1; len = R - L - 1; T.s('b', `নতুন রেকর্ড **“${s.slice(st, st + len)}”** (${bn(len)})`); }
    };
    for (let i = 0; i < s.length; i++) { ex(i, i, 'o'); ex(i, i + 1, 'e'); } e = true; w = null; L = R = undefined; T.s('r', `সবচেয়ে লম্বা “${s.slice(st, st + len)}”।`); return s.slice(st, st + len);
  } });

D('kmp-lps', { ch: 28, t: 'KMP ১: নিজের ভেতরে নিজের মিল (lps)', fn: 'buildLPS', big: ['O(m)', 'O(m)'],
  story: '🪞 “ababa” শব্দের শুরুর তিন অক্ষর “aba”, শেষের তিন অক্ষরও “aba”। এই খবরটা কেন দামি? কারণ খুঁজতে খুঁজতে শেষের “aba” পর্যন্ত মিলিয়ে ফেললে, তুমি একই সাথে **শুরুর “aba” ও মিলিয়ে ফেলেছ**! ভুল হলে শূন্য থেকে শুরু না করে সেখান থেকেই চালানো যায়।',
  tip: 'lps[i] = এই পর্যন্ত অংশের শেষ কতগুলো অক্ষর শুরুর সাথে হুবহু এক (পুরো অংশটা বাদে)। না মিললে শূন্যে না গিয়ে `len = lps[len−1]` এ নামো, মানে তার পরের ছোট মিলটা চেষ্টা করো। এই তালিকাটা পরের ধাপের খোঁজার মানচিত্র।',
  code: `function buildLPS(p) {
  const lps = new Array(p.length).fill(0); //@a
  for (let i = 1, len = 0; i < p.length; ) {
    if (p[i] === p[len])
      lps[i++] = ++len; //@y
    else if (len)
      len = lps[len - 1]; // একটু পিছাই //@b
    else
      lps[i++] = 0; //@z
  }
  return lps; //@r
}`, in: { p: 'ababcab' }, max: 11,
  go(T, { p }) {
    const lps = Array(p.length).fill(0); let i = 1, len = 0, g; T.show(() => ({ i, len }), () => [Arr('p', [...p], { p: { i, len }, c: (q) => q === i || q === len ? g || 'on' : q < len ? 'a' : '' }), Arr('l', lps, { label: 'lps', idx: false, c: (q) => q < i ? 'ok' : 'ghost' })]); T.s('a', 'প্রথম অক্ষরের lps সবসময় ০।');
    while (i < p.length) { const m = `“${p[i]}” আর “${p[len]}”: `; if (p[i] === p[len]) { g = 'ok'; T.s('y', m + `মিলেছে! lps[${i}] = **${len + 1}**`); lps[i++] = ++len; } else if (len) { g = 'no'; T.s('b', m + `মেলেনি। len ${len} থেকে পিছিয়ে ${lps[len - 1]} এ।`); len = lps[len - 1]; } else { g = 'no'; T.s('z', m + `মেলেনি, আর পিছানোর জায়গা নেই। lps[${i}] = 0`); lps[i++] = 0; } }
    g = ''; T.s('r', `lps = [${lps}]`); return lps;
  } });

D('kmp-search', { ch: 28, t: 'KMP ২: পেছনে না ফিরে খোঁজা', fn: 'kmpSearch', big: ['O(n + m)', 'O(m)'], lc: 'find-the-index-of-the-first-occurrence-in-a-string',
  story: '🔍 লম্বা উপন্যাসে একটা শব্দ খুঁজছ। ৫ অক্ষর মিলে ৬ নম্বরে গিয়ে ভুল। সাধারণ উপায়ে এক ঘর সরে আবার প্রথম থেকে মেলাতে হয়, আগের ৫টা অক্ষরের কষ্ট পুরো পানিতে। কিন্তু ওই ৫টা অক্ষর তো **তুমি চেনো**! lps দেখে বলা যায় এর কতটুকু নতুন চেষ্টার শুরু হিসেবেই কাজে লাগবে।',
  tip: 'উপন্যাসের আঙুল i কখনো পেছনে ফেরে না, শুধু শব্দের ভেতরের আঙুল লাফ দেয়। তাই কাজ O(n + m), সবচেয়ে খারাপ ক্ষেত্রেও। মূল শিক্ষা: ব্যর্থ চেষ্টা থেকেও যা জানা গেছে, সেটা ফেলে দিও না।',
  code: `function kmpSearch(text, p) {
  if (!p) return 0;
  const lps = new Array(p.length).fill(0);
  for (let i = 1, len = 0; i < p.length; ) {
    if (p[i] === p[len]) lps[i++] = ++len;
    else if (len) len = lps[len - 1];
    else lps[i++] = 0;
  } //@a
  for (let i = 0, j = 0; i < text.length; ) {
    if (text[i] === p[j]) { //@y
      i++; j++;
      if (j === p.length) return i - j; //@f
    } else if (j) j = lps[j - 1]; // শব্দটা সরাও //@b
    else i++; //@z
  }
  return -1; //@n
}`, in: { text: 'ababcabababd', p: 'ababd' }, max: 18,
  go(T, { text, p }) {
    const lps = Array(p.length).fill(0); for (let i = 1, l = 0; i < p.length;) if (p[i] === p[l]) lps[i++] = ++l; else if (l) l = lps[l - 1]; else lps[i++] = 0; let i = 0, j = 0, g;
    T.show(() => ({ i, j }), () => { const N = Math.max(text.length, 1), cw = Math.min(50, 660 / N), x = (q) => (q - (N - 1) / 2) * cw, o = i - j; return [Arr('t', [...text], { cw, c: (q) => q === i ? g || 'on' : q >= o && q < i ? 'ok' : '', p: { i } }), { id: 'p', w: N * cw + 60, h: 48, p: [...p].map((ch, q) => box('c' + q, x(o + q), 22, cw - 4, 40, ch, q < j ? 'ok' : q === j ? g || 'on' : 'b', { fs: Math.min(18, cw * 0.6) })) }, Arr('l', lps, { label: 'lps', il: [...p], c: (q) => q === j - 1 ? 'a' : '' })]; }); T.s('a', `“${p}” খুঁজছি, lps আগেই বানানো।`);
    while (i < text.length) {
      if (text[i] === p[j]) { g = 'ok'; T.s('y', `“${text[i]}” মিলেছে।`); i++; j++; if (j === p.length) { g = ''; T.s('f', `পুরোটা মিলে গেছে! শুরু **${i - j}** নম্বরে। 🎉`); return i - j; } }
      else if (j) { g = 'no'; T.s('b', `“${text[i]}” ≠ “${p[j]}”। কিন্তু ${bn(lps[j - 1])}টা অক্ষর এখনো মিলে আছে, শব্দটাকে সরাই।`); j = lps[j - 1]; g = ''; T.s('b', 'i নড়লো না, শুধু শব্দটা ডানে সরলো। ➡️'); }
      else { g = 'no'; T.s('z', `“${text[i]}” ≠ “${p[0]}”, সামনে এগোই।`); i++; }
    }
    g = ''; T.s('n', 'পাওয়া গেলো না।'); return -1;
  } });

D('rabin-karp', { ch: 28, t: 'Rolling Hash: সংখ্যা দিয়ে শব্দ মেলানো', fn: 'rabinKarp', big: ['O(n + m) গড়ে', 'O(1)'], lc: 'repeated-dna-sequences',
  story: '🎡 ৩ অক্ষরের একটা শব্দ লম্বা লেখায় খুঁজছ। প্রতিবার ৩টা অক্ষর মেলানোর বদলে প্রতিটা টুকরাকে একটা **সংখ্যা** বানাও, তারপর শুধু সংখ্যা মেলাও। জানালা এক ঘর সরলে সংখ্যাটাও নতুন করে বানাতে হয় না: বামের অক্ষর বাদ, ১০ দিয়ে গুণ, ডানের অক্ষর যোগ।',
  tip: 'দুই আলাদা টুকরার সংখ্যা কাকতালীয়ভাবে এক হতে পারে (collision), তাই সংখ্যা মিললে আসল অক্ষরও মিলিয়ে নাও। আসল কোডে বড় base আর mod থাকে, যাতে এমন কাকতাল কমে। একসাথে অনেকগুলো শব্দ খুঁজতে, যেমন নকল লেখা ধরতে, এটা বিশেষ কাজের।',
  code: `function rabinKarp(text, p) { // শেখার জন্য base 10
  const val = (c) => c.charCodeAt(0) - 96, B = 10;
  const n = text.length, m = p.length;
  if (m > n) return -1;
  const high = B ** (m - 1);
  let hp = 0, ht = 0;
  for (let i = 0; i < m; i++) {
    hp = hp * B + val(p[i]);
    ht = ht * B + val(text[i]); //@a
  }
  for (let i = 0; i <= n - m; i++) {
    if (hp === ht && text.slice(i, i + m) === p) return i; //@c
    if (i + m < n)
      ht = (ht - val(text[i]) * high) * B + val(text[i + m]); //@s
  }
  return -1; //@n
}`, in: { text: 'abcdabce', p: 'dab' }, max: 14, fix: (i) => (!/^[a-i]+$/.test(i.text + i.p) || !i.p || i.p.length > 6) && 'শুধু a থেকে i অক্ষর, p সর্বোচ্চ ৬।',
  go(T, { text, p }) {
    const val = (c) => c.charCodeAt(0) - 96, n = text.length, m = p.length, high = 10 ** (m - 1); let hp = 0, ht = 0, i = 0, g;
    T.show(() => ({ hp, ht }), () => [Arr('t', [...text], { il: [...text].map(val), win: m > n ? null : [i, i + m - 1], c: (q) => q >= i && q < i + m ? g || 'on' : '' }), Row(Txt('h', `জানালার hash: ${ht}`, 'say', 17), Txt('p', `“${p}” এর hash: ${hp}`, 'good', 17))]); if (m > n) { T.s('n', 'শব্দটাই লেখার চেয়ে লম্বা।'); return -1; }
    for (let q = 0; q < m; q++) { hp = hp * 10 + val(p[q]); ht = ht * 10 + val(text[q]); } T.s('a', `“${p}” → **${hp}**, প্রথম জানালা “${text.slice(0, m)}” → **${ht}**`);
    for (; i <= n - m;) { const ok = hp === ht; g = ok ? 'ok' : ''; T.s('c', ok ? `${ht} = ${hp}! অক্ষরও মিলেছে, শুরু **${i}** এ। 🎉` : `${ht} ≠ ${hp}, এগোই।`); if (ok) return i; if (i === n - m) break; const a = ht - val(text[i]) * high; ht = a * 10 + val(text[i + m]); i++; T.s('s', `“${text[i - 1]}” বাদ → ${a}, ×১০ → ${a * 10}, “${text[i + m - 1]}” যোগ → **${ht}**`); }
    T.s('n', 'পাওয়া গেলো না।'); return -1;
  } });

/* Frontend: সময়ের খেলা */
const fixT = (i) => (i.wait < 50 || i.wait > 600 || i.calls.some((c, q) => c < 0 || c > 1500 || (q && c <= i.calls[q - 1]))) && 'সময়গুলো ক্রমে বাড়বে (০–১৫০০), wait ৫০–৬০০।';
/* পরীক্ষার জন্য নকল ঘড়ি */
const FAKE = `function play(make, calls, wait) {
  let now = 0, timers = [], id = 0; const fired = [];
  const env = { now: () => now, set: (fn, ms) => { timers.push({ id: ++id, at: now + ms, fn }); return id; }, clear: (x) => { timers = timers.filter((t) => t.id !== x); } };
  const f = make(() => fired.push(now), wait, env);
  const run = (until) => { for (;;) { const t = timers.filter((x) => x.at <= until).sort((a, b) => a.at - b.at)[0]; if (!t) break; timers = timers.filter((x) => x !== t); now = t.at; t.fn(); } now = until; };
  for (const c of calls) { run(c); f(); } run(Infinity); return fired;
}\n`;
D('debounce', { ch: 29, t: 'Debounce: থামলে তবেই', fn: 'runDebounce', big: ['প্রতি call এ O(1)', 'O(1)'], live: 'debounce', test: FAKE + 'function runDebounce(calls, wait){ return play((fn, w, e) => { let t; return () => { e.clear(t); t = e.set(fn, w); }; }, calls, wait); }',
  story: '🛗 লিফটের দরজা বন্ধ হতে যাচ্ছে, কেউ দৌড়ে ঢুকলো, গোনা **আবার শুরু**। আরেকজন এলো, আবার শুরু। সবাই ঢোকা থামালে তবেই দরজা বন্ধ। সার্চ বক্সেও তাই: “রিয়েক্ট” লিখতে ৬ বার বোতাম চাপলে ৬ বার সার্ভারে যাওয়ার মানে হয় না, লেখা থামলে একবার গেলেই চলে।',
  tip: 'প্রতিবার ডাক এলে পুরনো টাইমার মুছে নতুন টাইমার বসাও। তাই শেষ call এর পর wait সময় চুপচাপ গেলে তবেই কাজটা একবার চলে। **শেষ অবস্থাটাই** যেখানে জরুরি (সার্চ, খসড়া সেভ, resize), সেখানে debounce।',
  code: `function debounce(fn, wait) {
  let t;
  return function (...args) { //@c
    clearTimeout(t); // পুরনো গোনা বাতিল //@x
    t = setTimeout(() => fn.apply(this, args), wait); //@s
  }; //@f
} //@r`, in: { calls: [0, 100, 200, 700], wait: 300 }, max: 8, fix: fixT,
  go(T, { calls, wait }) {
    const fired = [], tm = []; let now = 0, cur, seen = 0; const mx = Math.max(...calls, 0) + wait + 100;
    T.show(() => ({ 'সময়': now + 'ms', wait }), () => [Time('t', [{ n: '⌨️ ডাক', ev: calls.slice(0, seen).map((c) => ({ t: c, s: '⌨', c: 'a' })) }, { n: '⏱️ গোনা', ev: tm.map((q) => ({ t: q.a, to: q.b, s: q.x ? '✗' : q.d ? '✔' : '…', c: q.x ? 'no' : q.d ? 'ok' : 'on' })) }, { n: '🚀 fn চলে', ev: fired.map((c) => ({ t: c, s: '🚀', c: 'ok' })) }], { max: mx, now, tick: mx > 900 ? 200 : 100 })]);
    const fire = () => { now = cur.b; cur.d = true; fired.push(now); T.s('f', `${now}ms: সবাই চুপ ছিল, তাই **চললো!** 🚀`); };
    for (const c of calls) { if (cur && !cur.d && cur.b <= c) fire(); now = c; seen++; T.s('c', `${now}ms: ডাক এলো।`); if (cur && !cur.d) { cur.b = now; cur.x = true; T.s('x', 'আগের গোনা শেষ হয়নি, **বাতিল**!'); } cur = { a: now, b: now + wait }; tm.push(cur); T.s('s', `নতুন গোনা: ${now + wait}ms এ চলবে, যদি এর মধ্যে আর ডাক না আসে।`); }
    if (cur) fire(); T.s('r', `${bn(calls.length)} বার ডাক, চললো মাত্র **${bn(fired.length)}** বার।`); return fired;
  } });

D('throttle', { ch: 29, t: 'Throttle: নির্দিষ্ট সময়ে একবার', fn: 'runThrottle', big: ['প্রতি call এ O(1)', 'O(1)'], live: 'throttle', test: FAKE + 'function runThrottle(calls, wait){ return play((fn, w, e) => { let last = -Infinity, timer = null; return () => { const now = e.now(), remaining = w - (now - last); if (remaining <= 0) { e.clear(timer); timer = null; last = now; fn(); } else if (!timer) timer = e.set(() => { last = e.now(); timer = null; fn(); }, remaining); }; }, calls, wait); }',
  story: '🚰 একটা কল, যত জোরেই ঘোরাও, প্রতি ৩০০ms এ **এক ফোঁটাই** পড়ে। স্ক্রল করলে ব্রাউজার সেকেন্ডে বহুবার খবর দেয়, প্রতিবার ভারী হিসাব করলে পেজ আটকে যাবে। আবার স্ক্রল থামা পর্যন্ত অপেক্ষা করলে স্ক্রিন জমে থাকবে। তাই মাঝামাঝি: চলতে থাকুক, কিন্তু নির্দিষ্ট তালে।',
  tip: 'debounce বলে “**থামলে** একবার”, throttle বলে “চলতে থাকলেও **নিয়মিত** একবার করে”। স্ক্রলের progress bar, গেমের গুলি, মাউসের পেছনে চলা জিনিস: এসবে মাঝপথের খবরও দরকার, তাই throttle। এই পার্থক্যটা ইন্টারভিউতে প্রায়ই জিজ্ঞেস করে।',
  code: `function throttle(fn, wait) {
  let last = 0, timer = null, lastArgs;
  return function (...args) {
    const now = Date.now(), remaining = wait - (now - last);
    lastArgs = args;
    if (remaining <= 0) {
      clearTimeout(timer); timer = null;
      last = now;
      fn.apply(this, args); // সাথে সাথে //@n
    } else if (!timer) {
      timer = setTimeout(() => { //@w
        last = Date.now(); timer = null;
        fn.apply(this, lastArgs); // জমানো ডাক //@l
      }, remaining);
    } //@i
  };
} //@r`, in: { calls: [0, 100, 200, 350, 800], wait: 300 }, max: 8, fix: fixT,
  go(T, { calls, wait }) {
    const fired = [], tm = [], seen = []; let now = 0, last = -Infinity, tr = null; const mx = Math.max(...calls, 0) + wait + 100;
    T.show(() => ({ 'সময়': now + 'ms', wait }), () => [Time('t', [{ n: '🖱️ ডাক', ev: seen.map((c) => ({ t: c, s: '•', c: 'a' })) }, { n: '⏱️ অপেক্ষা', ev: tm.map((q) => ({ t: q.a, to: q.b, s: q.d ? '✔' : '…', c: q.d ? 'ok' : 'on' })) }, { n: '🚀 fn চলে', ev: fired.map((c) => ({ t: c, s: '🚀', c: 'ok' })) }], { max: mx, now, tick: mx > 900 ? 200 : 100 })]);
    const flush = (u) => { if (tr && tr.b <= u) { now = tr.b; tr.d = true; last = now; fired.push(now); tr = null; T.s('l', `${now}ms: অপেক্ষা শেষ, জমানো ডাকটা **চললো** 🚀`); } };
    for (const c of calls) { flush(c); now = c; seen.push(c); const rem = wait - (now - last); if (rem <= 0) { last = now; fired.push(now); T.s('n', `${now}ms: অনেকক্ষণ চলেনি, **সাথে সাথে** চললো 🚀`); } else if (!tr) { tr = { a: now, b: now + rem }; tm.push(tr); T.s('w', `${now}ms: একটু আগেই চলেছে। আরও ${rem}ms পরে চলবে।`); } else T.s('i', `${now}ms: একটা অপেক্ষায় আছেই, শুধু নতুন মানটা মনে রাখলাম।`); }
    flush(Infinity); T.s('r', `${bn(calls.length)} ডাক → **${bn(fired.length)}** বার চললো, মাঝে সবসময় অন্তত ${wait}ms।`); return fired;
  } });

const jT = (v) => Array.isArray(v) ? '[ ]' : v && typeof v === 'object' ? '{ }' : show(v);
const jTree = (v, k = 'r', el = '') => ({ k, el, v, t: jT(v), ch: v && typeof v === 'object' ? Object.entries(v).map(([q, x]) => jTree(x, k + '.' + q, Array.isArray(v) ? '' : q)) : [] });
const jCount = (v) => v && typeof v === 'object' ? 1 + Object.values(v).reduce((a, x) => a + jCount(x), 0) : 1;
const fixJ = (k) => (i) => (!i[k] || typeof i[k] !== 'object' || jCount(i[k]) > 14) && 'একটু ছোট (১৪ ঘরের মধ্যে) দাও।';
D('flatten', { ch: 29, t: 'Flatten: বাক্সের ভেতর বাক্স খোলা', fn: 'flat', big: ['O(n)', 'O(depth)'],
  story: '📦 জন্মদিনের উপহার খুলে দেখো ভেতরে আরেকটা বাক্স, তার ভেতরে আরেকটা! সব খুলে খেলনাগুলো **এক সারিতে** সাজাতে চাও। হাতে একটা জিনিস এলে প্রশ্ন একটাই: এটা বাক্স, নাকি খেলনা? খেলনা হলে সারিতে রাখো, বাক্স হলে খুলে ভেতরের সবার জন্য একই প্রশ্ন।',
  tip: 'Array পেলে ভেতরে ঢোকো, তবে depth এক কমিয়ে; depth শেষ হলে বাক্সটা না খুলে যেমন আছে তেমনই রাখো। JS এ `arr.flat(depth)` আছে, পুরোটা খুলতে `flat(Infinity)`। কিন্তু ইন্টারভিউতে নিজে লিখতে বলে, recursion বোঝো কি না দেখতে।',
  code: `function flat(arr, depth = 1) {
  const out = [];
  for (const x of arr) {
    if (Array.isArray(x) && depth > 0)
      out.push(...flat(x, depth - 1)); //@o
    else
      out.push(x); //@p
  }
  return out; //@r
}`, in: { arr: [1, [2, [3, 4]], 5], depth: 2 }, fix: (i) => fixJ('arr')(i) || ((!Array.isArray(i.arr) || i.depth < 0 || i.depth > 9) && 'depth ০–৯।'),
  go(T, { arr, depth }) {
    const root = jTree(arr), out = []; T.show(() => ({}), () => [NTree('t', root, { bw: 46, gap: 12 }), Arr('o', out.map((x) => typeof x === 'object' ? JSON.stringify(x) : x), { idx: false, label: 'সারি', slots: 4, c: () => 'ok' })]);
    const f = (n, d) => n.ch.forEach((c) => { if (Array.isArray(c.v) && d > 0) { c.c = 'on'; T.s('o', `বাক্স পেলাম, খুলে ভেতরে ঢুকি (আরও ${bn(d - 1)} স্তর খোলা যাবে)।`); f(c, d - 1); c.c = 'dim'; } else { out.push(c.v); c.c = 'ok'; T.s('p', Array.isArray(c.v) ? 'বাক্স, কিন্তু depth শেষ। না খুলেই রেখে দিলাম।' : `খেলনা **${show(c.v)}** সারিতে।`); } });
    f(root, depth); T.s('r', `ফল: ${JSON.stringify(out)}`); return out;
  } });

D('deep-clone', { ch: 29, t: 'Deep Clone: cycle সহ হুবহু কপি', fn: 'cloneShape', big: ['O(n)', 'O(n)'],
  test: 'function deepClone(v, seen = new WeakMap()) { if (v === null || typeof v !== "object") return v; if (seen.has(v)) return seen.get(v); const out = Array.isArray(v) ? [] : {}; seen.set(v, out); for (const k of Object.keys(v)) out[k] = deepClone(v[k], seen); return out; } function cloneShape(obj, loop) { if (loop) obj.self = obj; const c = deepClone(obj); const ok = !loop || (c.self === c && c !== obj); if (loop) delete c.self; return [c, ok]; }',
  story: '🗺️ গুপ্তধনের মানচিত্র কপি করছ, ঘর ধরে ধরে। একটা ঘরে লেখা “শুরুর ঘরে ফিরে যাও”। তুমিও শুরু থেকে আবার কপি করতে লাগলে, আবার ওই ঘর, আবার শুরু… **কোনোদিন শেষ হবে না**। বাঁচার উপায়: কোন ঘর কপি হয়ে গেছে তার তালিকা রাখো, আগে হয়ে থাকলে সেই কপিটাই দেখিয়ে দাও।',
  tip: 'seen রাখে আসল থেকে কপির খোঁজ। জরুরি সূক্ষ্মতা: নতুন কপির নাম seen এ লেখো **ভেতরে ঢোকার আগে**, পরে না, নইলে cycle ধরা পড়বে না। বাস্তবে `structuredClone(obj)` ই ব্যবহার করো, সে cycle সামলায়। (loop = true দিলে `self` নামে নিজের দিকে একটা তীর থাকে।)',
  code: `function deepClone(v, seen = new WeakMap()) {
  if (v === null || typeof v !== "object") return v; //@v
  if (seen.has(v)) return seen.get(v); // cycle! //@l
  const out = Array.isArray(v) ? [] : {};
  seen.set(v, out); // আগে লিখে রাখো //@s
  for (const k of Object.keys(v))
    out[k] = deepClone(v[k], seen); //@k
  return out; //@r
}`, in: { obj: { x: [1, 2], y: { z: 3 } }, loop: true }, fix: (i) => fixJ('obj')(i) || (Array.isArray(i.obj) && i.loop && 'loop চালু থাকলে obj একটা {…} হতে হবে।'),
  go(T, { obj, loop }) {
    const src = jTree(obj), dst = { k: 'r', t: ' ', ch: [], c: 'ghost' }, seen = []; if (loop) src.ch.push({ k: 'r.self', el: 'self', t: '↺', ch: [], lp: true }); const nm = (k) => k.replace(/^r/, 'obj');
    T.show(() => ({}), () => [Row(NTree('a', src, { bw: 42, gap: 10, label: 'আসল' }), NTree('b', dst, { bw: 42, gap: 10, label: 'কপি' })), Dict('s', seen.map((x) => [x]), { label: 'seen (যাদের কপি আছে)' })]);
    const f = (n, set) => {
      n.c = 'on'; const c = { k: n.k, t: n.t, el: n.el, ch: [], c: 'ok' }; set(c);
      if (n.lp) { T.s('l', '`self` আবার **obj** কেই দেখাচ্ছে! seen এ আছে, তাই নতুন না বানিয়ে আগের কপিটাই ধরিয়ে দিলাম। 🔄'); n.c = 'dim'; return; }
      if (n.v === null || typeof n.v !== 'object') { T.s('v', `সাধারণ মান **${show(n.v)}**, সোজা কপি।`); n.c = 'dim'; return; }
      seen.push(nm(n.k)); T.s('s', `${Array.isArray(n.v) ? 'অ্যারে' : 'অবজেক্ট'} \`${nm(n.k)}\`: নতুন খালি খাঁচা বানিয়ে seen এ লিখলাম।`); n.ch.forEach((q) => { T.s('k', `\`${q.k.split('.').at(-1)}\` এর ভেতরে যাই।`); f(q, (x) => c.ch.push(x)); }); n.c = 'dim';
    };
    f(src, (c) => Object.assign(dst, c)); T.s('r', 'পুরো কপি তৈরি! কপি বদলালে আসলটা বদলাবে না।'); return [structuredClone(obj), true];
  } });

D('find-same', { ch: 29, t: 'দুই DOM tree তে একই নোড', fn: 'findSame', big: ['O(depth · child)', 'O(depth)'],
  test: 'function findSame(tree, target) { const build = () => { const ns = Array.from({ length: tree }, (_, i) => ({ id: i, ch: [], p: null })); ns.forEach((n, i) => { if (i) { const p = ns[(i - 1) >> 1]; n.p = p; p.ch.push(n); } }); return ns; }; const A = build(), B = build(), path = []; for (let n = A[target]; n !== A[0]; n = n.p) path.push(n.p.ch.indexOf(n)); let n = B[0]; while (path.length) n = n.ch[path.pop()]; return n.id; }',
  story: '🏠 হুবহু একই নকশার দুইটা বাড়ি। প্রথম বাড়ির একটা ঘরে তুমি দাঁড়িয়ে, দ্বিতীয় বাড়ির **ঠিক একই ঘরে** বন্ধুকে পাঠাতে চাও। তাকে পথ বলতে হবে। ঘর থেকে মূল দরজার দিকে উঠতে উঠতে লেখো: “আমি ছিলাম আমার parent এর ২ নম্বর child, সে ছিল তার parent এর ০ নম্বর…” বন্ধু দরজা থেকে সেই তালিকা **শেষ দিক থেকে** ধরে নামবে।',
  tip: 'ওঠার সময় path এ লেখো, নামার সময় pop করো, উল্টো ক্রমটা stack নিজেই দেয়। পুরো tree খোঁজার দরকার নেই, শুধু tree এর উচ্চতার সমান কাজ। (ইনপুট: tree = মোট নোড, target = কোন নোড)',
  code: `function findSame(rootA, rootB, nodeA) {
  const path = [];
  for (let n = nodeA; n !== rootA; n = n.parentElement)
    path.push([...n.parentElement.children].indexOf(n)); //@u
  let n = rootB; //@b
  while (path.length)
    n = n.children[path.pop()]; //@d
  return n; //@r
}`, in: { tree: 9, target: 8 }, fix: (i) => (i.tree < 1 || i.tree > 12 || i.target < 0 || i.target >= i.tree) && 'tree ১–১২, target 0 থেকে tree−1।',
  go(T, { tree, target }) {
    const mk = (i) => i < tree ? { k: 'n' + i, i, t: 'div', ch: [2 * i + 1, 2 * i + 2].map(mk).filter(Boolean) } : null, A = mk(0), B = mk(0), path = [], va = new Set(), vb = new Set(); let a = target, b, e;
    const paint = (n, cur, vis) => { n.c = n.i === cur ? (e ? 'ok' : 'on') : vis.has(n.i) ? 'a' : ''; n.ch.forEach((c) => paint(c, cur, vis)); };
    T.show(() => ({ path }), () => { paint(A, a, va); paint(B, b, vb); return [Row(NTree('a', A, { bw: 40, label: 'tree A' }), NTree('b', B, { bw: 40, label: 'tree B' })), Arr('p', path, { label: 'path', idx: false, slots: 3 })]; }); T.s('u', 'tree A তে হলুদ নোড থেকে শুরু, উপরে উঠবো।');
    while (a) { const ix = (a - 1) % 2; path.push(ix); va.add(a); a = (a - 1) >> 1; T.s('u', `parent এর **${ix}** নম্বর child ছিলাম, লিখে উপরে উঠলাম।`); } b = 0; T.s('b', 'A এর মাথায় পৌঁছেছি। এবার B এর মাথা থেকে নামি।');
    while (path.length) { const ix = path.pop(); vb.add(b); b = 2 * b + 1 + ix; T.s('d', `শেষ লেখাটা তুললাম: **${ix}** নম্বর child এ যাই।`); } e = true; a = target; T.s('r', 'একই জায়গা! 🎉'); return b;
  } });

D('promise-all', { ch: 29, t: 'Promise.all: সবার জন্য অপেক্ষা', fn: 'promiseAll', big: ['সবচেয়ে ধীরটার সময়', 'O(n)'],
  test: "function promiseAll(times, fail) { const ev = times.map((t, i) => ({ t, i })).sort((a, b) => a.t - b.t || a.i - b.i); const res = []; let done = 0; for (const { i } of ev) { if (i === fail) return 'reject ' + i; res[i] = 'R' + i; if (++done === times.length) return res; } return res; }",
  story: '🍔 তিন বন্ধু তিন রকম খাবার অর্ডার দিলো। রান্নাঘরে তিনটাই **একসাথে** চলছে, যেটা আগে হয় আগে আসে। কিন্তু প্লেটগুলো রাখা হয় **যার যার সামনে**, কে আগে এলো তার হিসাবে না। আর সবারটা এলে তবেই খাওয়া শুরু। একজনের খাবার পুড়ে গেলে? পুরো অর্ডারটাই বাতিল ধরা হয়।',
  tip: '`res[i] = v` লেখো, `push` না: শেষ হওয়ার ক্রম আর উত্তরের ক্রম আলাদা, আর এটাই এই প্রশ্নের আসল ফাঁদ। `length` দেখেও বোঝা যায় না সবাই শেষ কি না, তাই আলাদা করে গোনো। (times = কার কত সময়, fail = কোনটা ব্যর্থ, −1 = কেউ না)',
  code: `function promiseAll(items) {
  return new Promise((resolve, reject) => {
    const res = [];
    let done = 0; //@a
    if (!items.length) return resolve(res);
    items.forEach((p, i) =>
      Promise.resolve(p).then((v) => {
        res[i] = v; // নিজের জায়গায় //@v
        if (++done === items.length) resolve(res); //@y
      }, reject)); //@x
  });
}`, in: { times: [300, 100, 200], fail: -1 }, min: 1, max: 5, fix: (i) => (i.times.some((t) => t < 10 || t > 900) || i.fail < -1 || i.fail >= i.times.length) && 'সময় ১০–৯০০, fail −১ বা index।',
  go(T, { times, fail }) {
    const mx = Math.max(...times) + 60, res = times.map(() => ''), dn = {}; let now = 0, done = 0;
    T.show(() => ({ 'সময়': now + 'ms', done }), () => [Time('t', times.map((t, i) => ({ n: 'p' + i, ev: [{ t: 0, to: Math.max(Math.min(t, now), mx / 30), s: dn[i] ? dn[i] === 'ok' ? '✔' : '✗' : '…', c: dn[i] || 'on' }] })), { max: mx, now, tick: mx > 500 ? 200 : 100 }), Arr('r', res, { label: 'res (যার যার জায়গায়)', c: (i) => dn[i] || 'ghost' })]); T.s('a', 'সবগুলো একসাথে শুরু হলো। done = 0।');
    for (const { t, i } of times.map((t, i) => ({ t, i })).sort((a, b) => a.t - b.t || a.i - b.i)) { now = t; if (i === fail) { dn[i] = 'no'; T.s('x', `p${i} ব্যর্থ! পুরো Promise.all সাথে সাথে **reject**। বাকিদের জন্য আর অপেক্ষা নয়।`); return 'reject ' + i; } dn[i] = 'ok'; res[i] = 'R' + i; done++; T.s('v', `${t}ms: p${i} শেষ। ফল রাখলাম **${i} নম্বর** ঘরে (${bn(done)}/${bn(times.length)})।`); }
    T.s('y', `সবাই শেষ! মোট সময় ${now}ms (যোগফল ${times.reduce((a, b) => a + b, 0)}ms নয়)। 🎉`); return res;
  } });

D('event-emitter', { ch: 29, t: 'Event Emitter: ঘণ্টা আর শ্রোতা', fn: 'runEmitter', big: ['emit O(শ্রোতা)', 'O(n)'],
  story: '🔔 স্কুলে নানা রকম ঘণ্টা: টিফিন, ছুটি, খেলা। টিফিনের ঘণ্টা যে বাজায়, সে জানেই না কারা শুনছে। আর যারা টিফিনের জন্য **নাম লিখিয়েছে**, শুধু তারাই দৌড়ায়। কেউ কাউকে সরাসরি চেনে না, তবু সব ঠিকঠাক চলে। বাটনের `addEventListener` ও এই একই ব্যবস্থা।',
  tip: 'ভেতরে একটা Map: ঘটনার নাম থেকে শ্রোতাদের তালিকা। on নাম লেখায়, off কাটে, emit সবাইকে call করে। কোডের এক অংশকে অন্য অংশ থেকে আলাদা রাখার সহজ উপায় এটা, তবে off করতে ভুললে memory leak হয়। (ইনপুট: ["on", ঘটনা, কে], ["off", ঘটনা, কে], ["emit", ঘটনা])',
  code: `class EventEmitter {
  #events = new Map();
  on(name, fn) {
    if (!this.#events.has(name)) this.#events.set(name, []);
    this.#events.get(name).push(fn); //@on
  }
  off(name, fn) {
    const l = this.#events.get(name);
    if (l) this.#events.set(name, l.filter((f) => f !== fn)); //@off
  }
  emit(name, ...args) {
    for (const fn of [...(this.#events.get(name) ?? [])])
      fn(...args); //@emit
  }
}
function runEmitter(ops) {
  const e = new EventEmitter(), log = [], fns = {};
  for (const [op, name, who] of ops) {
    const fn = (fns[name + who] ??= () => log.push(who + ":" + name));
    if (op === "emit") e.emit(name); else e[op](name, fn);
  }
  return log; //@r
}`, in: { ops: [['on', 'টিফিন', 'রাফি'], ['on', 'টিফিন', 'মিতু'], ['on', 'ছুটি', 'রাফি'], ['emit', 'টিফিন'], ['off', 'টিফিন', 'রাফি'], ['emit', 'টিফিন'], ['emit', 'ছুটি']] }, max: 10, fix: (i) => i.ops.some((o) => !['on', 'off', 'emit'].includes(o[0]) || o.length !== (o[0] === 'emit' ? 2 : 3)) && 'on/off/emit এর নিয়ম মেনে দাও।',
  go(T, { ops }) {
    const m = new Map(), log = []; let i = -1, hot, w;
    T.show(() => ({}), () => [Dict('o', ops.map((o, q) => [q + 1 + '. ' + o.join(' ')]), { label: 'কী কী হবে', c: (k) => parseInt(k) === i + 1 ? 'on' : parseInt(k) <= i ? 'dim' : '' }), m.size ? Row(...[...m].map(([k, v]) => Stk('s' + k, v, { cap: 3, w: 92, label: '🔔 ' + k, c: (_, x) => hot === k && x === w ? 'ok' : 'a' }))) : null, Arr('l', log, { label: 'কে দৌড়ালো', idx: false, cw: Math.min(110, 640 / Math.max(5, log.length)), slots: 3, c: () => 'ok' })]);
    for (i = 0; i < ops.length; i++) {
      const [op, n, p] = ops[i]; hot = n; w = p;
      if (op === 'on') { m.set(n, [...(m.get(n) || []), p]); T.s('on', `**${p}** “${n}” ঘণ্টার জন্য নাম লেখালো।`); }
      else if (op === 'off') { if (m.has(n)) m.set(n, m.get(n).filter((x) => x !== p)); T.s('off', `${p} “${n}” থেকে নাম কাটালো।`); }
      else { const l = m.get(n) || []; if (!l.length) T.s('emit', `“${n}” বাজলো, কিন্তু কেউ শুনছে না।`); for (const x of l) { w = x; log.push(x + ':' + n); T.s('emit', `🔔 “${n}” বাজলো, **${x}** দৌড়ালো!`); } }
    }
    hot = null; T.s('r', `মোট ${bn(log.length)} বার কেউ দৌড়ালো।`); return log;
  } });

D('get-path', { ch: 29, t: 'get(obj, "a.b[0].c"): ঠিকানা ধরে যাওয়া', fn: 'get', big: ['O(পথের length)', 'O(পথের length)'], call: (f, i) => f(i.obj, i.path, 'নেই'),
  story: '📬 সার্ভার থেকে আসা ডেটার অনেক গভীরে একটা নাম: `user.address[0].city`। মাঝখানে address না থাকলেই কোড ভেঙে পড়ে: “Cannot read properties of undefined”। তার চেয়ে ঠিকানাটা **টুকরা** করো, এক এক করে দরজা খোলো, আর কোনো দরজা না থাকলে ভেঙে না পড়ে শান্তভাবে বলো “**নেই**”।',
  tip: '`[0]` কে `.0` বানাও, ডট ধরে ভাগ করো, তারপর এক ধাপ করে নামো। মাঝে null বা undefined পেলে fallback return করো। ঠিকানা আগে থেকে জানা থাকলে `?.` ই যথেষ্ট; ঠিকানা যখন string হয়ে আসে (ফর্ম, টেবিলের কলাম), তখন এই ফাংশন লাগে।',
  code: `function get(obj, path, fallback) {
  const keys = path.replace(/\\[(\\w+)\\]/g, ".$1")
    .split(".").filter(Boolean); //@k
  let cur = obj;
  for (const k of keys) {
    if (cur == null) return fallback; //@x
    cur = cur[k]; //@g
  }
  return cur === undefined ? fallback : cur; //@r
}`, in: { obj: { a: { b: [{ c: 42 }, 7] }, d: 1 }, path: 'a.b[0].c' }, max: 24, fix: (i) => fixJ('obj')(i) || (!/^\w+((\.\w+)|(\[\w+\]))*$/.test(i.path) && 'পথ এভাবে দাও: a.b[0].c'),
  go(T, { obj, path }) {
    const root = jTree(obj), keys = path.replace(/\[(\w+)\]/g, '.$1').split('.').filter(Boolean), vis = [root]; let i = -1, cur = root, v = obj;
    const lab = (n) => { if (Array.isArray(n.v)) n.ch.forEach((c, q) => c.el = '[' + q + ']'); n.ch.forEach(lab); }; lab(root); const paint = (n) => { n.c = n === cur ? i >= keys.length ? 'ok' : 'on' : vis.includes(n) ? 'a' : ''; n.ch.forEach(paint); };
    T.show(() => ({ k: keys[i] }), () => { paint(root); return [Arr('k', keys, { idx: false, label: 'keys', c: (q) => q === i ? 'on' : q < i ? 'ok' : '' }), NTree('t', root, { bw: 46, gap: 14 })]; }); T.s('k', `ঠিকানা টুকরা হলো: [${keys.join(', ')}]`);
    for (i = 0; i < keys.length; i++) { if (v == null) { T.s('x', 'মাঝপথেই রাস্তা শেষ। return: **নেই**'); return 'নেই'; } v = v[keys[i]]; cur = cur && cur.ch.find((c) => c.k === cur.k + '.' + keys[i]); if (cur) vis.push(cur); T.s('g', cur ? `\`${keys[i]}\` দরজা খুললাম → ${cur.t}` : `\`${keys[i]}\` নামে কিছু নেই।`); }
    T.s('r', v === undefined ? 'শেষে কিছু নেই, তাই fallback: **নেই**' : `পৌঁছে গেছি: **${v && typeof v === 'object' ? JSON.stringify(v) : show(v)}** 🎉`); return v === undefined ? 'নেই' : v;
  } });

D('pipe', { ch: 29, t: 'pipe ও memoize: কারখানার লাইন', fn: 'runPipe', big: ['O(ধাপ)', 'O(আলাদা ইনপুট)'],
  story: '🏭 জুসের কারখানা: ফল ধোয়া, তারপর কাটা, তারপর চাপা। প্রতিটা মেশিন একটাই কাজ জানে, আর একজনের ফল পরেরজনের কাঁচামাল। সংখ্যাতেও তাই: +১, ×২, −৩। আর পাশে একটা খাতা: একই ফল আবার এলে মেশিন না চালিয়ে **আগের উত্তরটাই** ধরিয়ে দাও।',
  tip: 'pipe ছোট ছোট ফাংশনকে এক লাইনে জোড়ে, ভেতরে শুধু একটা reduce। memoize আগে cache দেখে, না থাকলে তবেই হিসাব করে। memoize নিরাপদ শুধু সেই ফাংশনে যার একই ইনপুটে **সবসময় একই উত্তর** আসে।',
  code: `const pipe = (...fns) => (x) => fns.reduce((acc, f) => f(acc), x); //@p
function memoize(fn) {
  const cache = new Map();
  return (x) => {
    if (!cache.has(x)) cache.set(x, fn(x)); //@s
    return cache.get(x); //@h
  };
}
function runPipe(xs) {
  const line = memoize(pipe((x) => x + 1, (x) => x * 2, (x) => x - 3));
  return xs.map((x) => line(x)); //@r
}`, in: { xs: [5, 2, 5] }, max: 7,
  go(T, { xs }) {
    const ms = [['+1', (x) => x + 1], ['×2', (x) => x * 2], ['−3', (x) => x - 3]], cache = new Map(), out = []; let i = 0, st = -1, v = xs[0], hit;
    T.show(() => ({ x: xs[i] }), () => [Arr('x', xs, { idx: false, label: 'কাঁচামাল', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), { id: 'm', w: 480, h: 92, p: [line('b', -230, 74, 230, 74, 'cup'), ...ms.map(([n], q) => box('m' + q, (q - 1) * 130, 30, 70, 44, n, q === st ? 'on' : 'b')), box('v', st < 0 ? -215 : st >= 3 ? 215 : (st - 1) * 130, 74, 44, 30, v ?? '', hit ? 'ok' : 'a', { r: 15, fs: 15, z: 2 })] }, Dict('c', cache, { label: 'খাতা cache', c: (k) => hit && k === xs[i] ? 'ok' : '' }), Arr('o', out, { idx: false, label: 'out', slots: xs.length, c: () => 'ok' })]);
    for (i = 0; i < xs.length; i++) { const x = xs[i]; v = x; st = -1; hit = false; if (cache.has(x)) { hit = true; v = cache.get(x); st = 3; out.push(v); T.s('h', `${x} আগে এসেছিল! মেশিন চালাতেই হলো না: **${v}** ⚡`); continue; } ms.forEach(([n, f], q) => { st = q; const o = v; v = f(v); T.s('p', `মেশিন ${n}: ${o} → **${v}**`); }); st = 3; cache.set(x, v); out.push(v); T.s('s', `খাতায় লিখলাম: ${x} → ${v}`); }
    i = xs.length; T.s('r', `ফল [${out}]`); return out;
  } });

/* চ্যাপ্টার ৩০: কোন প্রশ্নে কোন প্যাটার্ন? [প্রশ্ন, উত্তর, demo id, ভুল উত্তর] */
DS.quiz = [
  ['সাজানো লাইনে একটা সংখ্যা খোঁজো, O(log n) এ।', 'Binary Search', 'binary-search', ['Sliding Window', 'Heap']],
  ['রিপিট অক্ষর ছাড়া সবচেয়ে লম্বা **পাশাপাশি** টুকরা।', 'Sliding Window', 'longest-unique', ['Backtracking', 'Binary Search']],
  ['যোগফল ঠিক k এমন টুকরা কয়টা? negative সংখ্যাও আছে।', 'Prefix Sum + Map', 'subarray-sum', ['Sliding Window', 'Stack']],
  ['**সাজানো** লাইনে দুজনের যোগফল target, বাড়তি মেমরি ছাড়া।', 'Two Pointers', 'two-sum-sorted', ['Stack', 'DP']],
  ['এই সংখ্যাটা কি আগে এসেছে?', 'Hash Map / Set', 'contains-dup', ['Heap', 'Trie']],
  ['ব্র্যাকেটগুলো ঠিকমতো বন্ধ হয়েছে কি না।', 'Stack', 'valid-paren', ['Queue', 'Greedy']],
  ['প্রতি দিনের জন্য: কবে আরও গরম পড়বে (পরের বড়)?', 'Monotonic Stack', 'daily-temps', ['BFS', 'Binary Search']],
  ['লাখ লাখ সংখ্যা থেকে সবচেয়ে বড় ১০টা।', 'Heap (Top K)', 'kth-largest', ['Stack', 'Two Pointers']],
  ['“ca” দিয়ে শুরু সব শব্দ দেখাও।', 'Trie', 'autocomplete', ['Heap', 'Union-Find']],
  ['গোলকধাঁধায় **সবচেয়ে কম ধাপে** বের হও।', 'BFS', 'bfs', ['DFS', 'Greedy']],
  ['কোন কোর্স আগে, কোনটা পরে?', 'Topological Sort', 'topo', ['Dijkstra', 'Binary Search']],
  ['এই দুজন কি একই দলে? মাঝে মাঝে দল জুড়তেও হবে।', 'Union-Find', 'union-find', ['Trie', 'Stack']],
  ['রাস্তার length আলাদা আলাদা, সবচেয়ে কম খরচের পথ।', 'Dijkstra', 'dijkstra', ['BFS', 'DFS']],
  ['**সব রকম** সাজানোর তালিকা দাও (n ছোট)।', 'Backtracking', 'permute', ['Greedy', 'Prefix Sum']],
  ['১, ৩, ৪ টাকার কয়েনে ৬ টাকা, সবচেয়ে কম কয়েনে।', 'Dynamic Programming', 'coin-change', ['Greedy', 'Sliding Window']],
  ['সবচেয়ে বেশি মিটিং রাখো যেন সময় না মেলে।', 'Greedy + Sort', 'erase-overlap', ['Backtracking', 'Trie']],
  ['লিস্টের মাঝের নোড, একবার হেঁটেই।', 'Fast & Slow Pointers', 'middle', ['Stack', 'Binary Search']],
  ['tree এর প্রতি নোডের উত্তর তার দুই child এর উত্তর থেকে আসে।', 'Tree DFS', 'max-depth', ['Queue', 'Two Pointers']],
];
DS.chapters = [
  [1, 'সমস্যা কীভাবে ভাঙবো'], [2, 'Big-O: কে কত দ্রুত'], [3, 'Array ও String'], [4, 'Hash Map ও Set'],
  [5, 'Two Pointers'], [6, 'Sliding Window'], [7, 'Prefix Sum'], [8, 'Recursion'], [9, 'Sorting'], [10, 'Binary Search'],
  [11, 'Linked List'], [12, 'Stack'], [13, 'Queue ও Deque'],
  [14, 'Binary Tree'], [15, 'Binary Search Tree'], [16, 'Heap'], [17, 'Trie'], [18, 'Graph: BFS ও DFS'], [19, 'Advanced Graph'],
  [20, 'Backtracking'], [21, 'Greedy'], [22, 'Dynamic Programming 1D'], [23, 'Dynamic Programming 2D'], [24, 'Intervals'], [25, 'Bit Manipulation'], [26, 'Math'],
  [27, 'Advanced Data Structures'], [28, 'String Algorithms'], [29, 'Frontend DSA'], [30, 'কোন প্যাটার্ন? খেলা'],
];
DS.parts = [['ভিত্তি', 1, 4], ['মূল প্যাটার্ন', 5, 10], ['সারি বেঁধে থাকা ডেটা', 11, 13], ['tree ও গ্রাফ', 14, 19], ['সমাধানের কৌশল', 20, 26], ['অ্যাডভান্সড', 27, 30]];
