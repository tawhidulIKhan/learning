/* চ্যাপ্টার ২৫–২৭ : Bits, Math, Advanced Data Structures */
const bitsOf = (n, w) => Array.from({ length: w }, (_, i) => (n >> (w - 1 - i)) & 1);
const Bits = (id, n, w, o = {}) => Arr(id, bitsOf(n, w), { il: Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i)), cw: 50, c: (i, v) => (o.c && o.c(w - 1 - i, v)) || (v ? 'on' : 'dim'), label: o.label });
const wOf = (...n) => Math.max(4, ...n.map((x) => x.toString(2).length));

D('binary', { ch: 25, t: 'বাইনারি: বাতি জ্বালিয়ে সংখ্যা', fn: 'toBits', big: ['O(log n)', 'O(log n)'],
  story: '💡 এক সারি বাতি, ডান থেকে দাম ১, ২, ৪, ৮, ১৬… কম্পিউটার সব সংখ্যা লেখে শুধু **কোন বাতি জ্বলছে** তা দিয়ে। ১৩ = ৮ + ৪ + ১।',
  tip: '২ দিয়ে ভাগ করতে থাকো, ভাগশেষগুলোই বাতি (ডান থেকে বামে)।',
  code: `function toBits(n) {
  let out = "";
  while (n > 0) {
    out = (n & 1) + out; // শেষ বাতিটা জ্বলছে? //@b
    n = n >> 1; // সবাই এক ঘর ডানে (÷2) //@s
  }
  return out || "0"; //@r
}`, in: { n: 13 }, fix: (i) => (i.n < 0 || i.n > 255) && 'n ০ থেকে ২৫৫ দাও।',
  go(T, { n }) {
    const N = n, w = wOf(n); let out = '', k = 0; T.show(() => ({ n, out }), () => [Bits('b', N, w, { c: (p) => p >= k ? 'ghost' : '' }), Txt('t', `n = ${n}`)]);
    while (n > 0) { const b = n & 1; out = b + out; k++; T.s('b', `${n} ${b ? 'বিজোড়, শেষ বাতি **জ্বলছে** (1)' : 'জোড়, শেষ বাতি **নেভা** (0)'}।`); n >>= 1; T.s('s', `২ দিয়ে ভাগ: n = ${n}`); }
    k = w; T.s('r', `${N} = ${out || '0'}। যোগ করে দেখো: ${bitsOf(N, w).map((b, i) => b ? 2 ** (w - 1 - i) : 0).filter(Boolean).join(' + ') || 0} ✔`); return out || '0';
  } });

D('single-number', { ch: 25, t: 'XOR: জোড়ারা কাটাকাটি', fn: 'singleNumber', big: ['O(n)', 'O(1)'], lc: 'single-number',
  story: '🧦 সব মোজার জোড়া আছে, শুধু একটার নেই। XOR (^) হলো সুইচ: একই সুইচ **দুইবার টিপলে** আগের অবস্থা। তাই জোড়ারা মিলিয়ে যায়, একলাটা থেকে যায়।',
  tip: 'a ^ a = 0 (জোড়া কেটে যায়), a ^ 0 = a (শূন্যের সাথে কিছুই হয় না)। ক্রম যেমনই হোক, শেষে একা জনই বাকি থাকে।',
  code: `function singleNumber(nums) {
  return nums.reduce((a, b) => a ^ b, 0); //@x
}`, in: { nums: [4, 1, 2, 1, 2] }, max: 9, fix: (i) => { const m = new Map(); i.nums.forEach((x) => m.set(x, (m.get(x) || 0) + 1)); const v = [...m.values()]; return (i.nums.some((x) => x < 0 || x > 255) || v.filter((c) => c === 1).length !== 1 || v.some((c) => c > 2)) && 'একটা বাদে সবাই ঠিক দুইবার (০–২৫৫)।'; },
  go(T, { nums }) {
    const w = wOf(...nums); let a = 0, i = -1, b = 0, r = 0;
    T.show(() => ({ a: r }), () => [Arr('n', nums, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Bits('a', a, w, { label: `আগের a = ${a}` }), Bits('b', b, w, { label: `^ নতুন b = ${b}` }), Bits('r', r, w, { label: `= ${r}`, c: (_, v) => v ? 'ok' : '' })]); T.s('x', 'সব বাতি নেভা দিয়ে শুরু (0)।');
    for (i = 0; i < nums.length; i++) { a = r; b = nums[i]; r = a ^ b; T.s('x', `${a} ^ ${b} = **${r}**। যেখানে দুটো আলাদা সেখানে 1, একই হলে 0।`); }
    i = -1; T.s('x', `জোড়ারা সব মিলিয়ে গেছে, রইলো **${r}**।`); return r;
  } });

D('hamming', { ch: 25, t: 'কয়টা বাতি জ্বলছে?', fn: 'hammingWeight', big: ['O(জ্বলা বাতি)', 'O(1)'], lc: 'number-of-1-bits',
  story: '🕯️ `n & (n−1)` একটা জাদু: সবচেয়ে **ডানের জ্বলা বাতিটা** নিভিয়ে দেয়। কয়বার ফুঁ দিলে সব নিভলো? ততগুলো বাতি জ্বলছিল!',
  tip: '`n & (n−1)` করলে n এর সবচেয়ে ডানের জ্বলা বাতিটা নিভে যায়। যতবার এটা করে শূন্য হয়, ততগুলো বাতি জ্বলছিলো। একবারেই শূন্য হলে n ছিলো ২ এর ঘাত (১, ২, ৪, ৮…)।',
  code: `function hammingWeight(n) {
  let c = 0; //@a
  while (n) {
    n &= n - 1; // ডানের 1 নেভাও //@x
    c++;
  }
  return c; //@r
}`, in: { n: 11 }, fix: (i) => (i.n < 0 || i.n > 255) && 'n ০ থেকে ২৫৫।',
  go(T, { n }) {
    const w = wOf(n); let c = 0, m; T.show(() => ({ n, c }), () => [Bits('n', n, w, { label: `n = ${n}` }), m === undefined ? null : Bits('m', m, w, { label: `n − 1 = ${m}`, c: (_, v) => v ? 'a' : '' }), Txt('t', `নিভিয়েছি: ${c}`)]); T.s('a', 'গোনা শুরু।');
    while (n) { m = n - 1; T.s('x', `n = ${n}, n − 1 = ${m}। **দুই জায়গাতেই জ্বলা** বাতিগুলো থাকবে।`); n &= m; c++; m = undefined; T.s('x', `ফুঁ! ডানের একটা বাতি নিভলো। n = **${n}**`); } T.s('r', `মোট ${bn(c)}টা বাতি জ্বলছিল।`); return c;
  } });

D('missing-number', { ch: 25, t: 'হারানো সংখ্যা', fn: 'missingNumber', big: ['O(n)', 'O(1)'], lc: 'missing-number',
  story: '🪑 চেয়ার নম্বর ০–n, কিন্তু একজন আসেনি। চেয়ারের নম্বর আর মানুষের নম্বর সব একসাথে XOR করো। যারা এসেছে তারা চেয়ারের সাথে কাটাকাটি, বাকি থাকে **হারানো জন**।',
  tip: 'XOR এর জাদু: একই সংখ্যা দুইবার XOR করলে কেটে যায়। ০ থেকে n পর্যন্ত সব ঘর নম্বর আর সব মান XOR করলে জোড়ারা কেটে যায়, একা থেকে যায় হারানো সংখ্যাটা।',
  code: `function missingNumber(nums) {
  let x = nums.length; //@a
  for (let i = 0; i < nums.length; i++)
    x ^= i ^ nums[i]; //@x
  return x; //@r
}`, in: { nums: [3, 0, 1, 5, 2] }, fix: (i) => (new Set(i.nums).size < i.nums.length || i.nums.some((x) => x < 0 || x > i.nums.length)) && '০ থেকে n এর মধ্যে আলাদা আলাদা সংখ্যা।',
  go(T, { nums }) {
    let x = nums.length, i = -1; const n = nums.length, ch = new Set([n]), pp = new Set();
    T.show(() => ({ i, x }), () => [Arr('a', nums, { label: 'এসেছে', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Arr('s', Array.from({ length: n + 1 }, (_, q) => q), { idx: false, label: 'সবুজ = চেয়ার ও মানুষ দুটোই পেলাম', c: (q) => ch.has(q) && pp.has(q) ? 'ok' : ch.has(q) || pp.has(q) ? 'on' : 'ghost' }), Bits('x', x, wOf(n), { label: `x = ${x}` })]); T.s('a', `x শুরু ${n} দিয়ে, কারণ ${n} নম্বর চেয়ারের index লুপে আসে না।`);
    for (i = 0; i < n; i++) { ch.add(i); pp.add(nums[i]); x ^= i ^ nums[i]; T.s('x', `চেয়ার ${i} আর মানুষ ${nums[i]} দুটোই XOR করলাম → x = **${x}**`); } i = -1; T.s('r', `কাটাকাটি না হওয়া একজনই: **${x}**।`); return x;
  } });

D('bitmask-subsets', { ch: 25, t: 'Bitmask: বাতি দিয়ে ব্যাগ', fn: 'subsetsBitmask', big: ['O(n·2ⁿ)', 'O(1)'], lc: 'subsets',
  story: '🎚️ ৩টা জিনিস = ৩টা বাতি। বাতি জ্বললে জিনিসটা ব্যাগে আছে। ০ থেকে ৭ পর্যন্ত **গুনলেই** সব রকম ব্যাগ বেরিয়ে আসে, কোনো recursion লাগে না!',
  tip: '`(mask >> i) & 1` মানে “mask এর i নম্বর বাতি কি জ্বলছে?” জ্বললে i নম্বর জিনিসটা ব্যাগে আছে।',
  code: `function subsetsBitmask(nums) {
  const res = [];
  for (let mask = 0; mask < 1 << nums.length; mask++)
    res.push(nums.filter((_, i) => (mask >> i) & 1)); //@m
  return res; //@r
}`, in: { nums: ['ক', 'খ', 'গ'] }, fix: (i) => uniq('nums', 4)(i),
  go(T, { nums }) {
    const res = [], n = nums.length; let m = 0;
    T.show(() => ({ mask: m }), () => [Arr('n', [...nums].reverse(), { idx: false, cw: 50, label: 'জিনিস', c: (q) => (m >> (n - 1 - q)) & 1 ? 'ok' : 'dim' }), Bits('b', m, n), Dict('r', res.map((r) => ['{' + r.join(',') + '}']), { label: 'পাওয়া ব্যাগ' })]);
    for (m = 0; m < 1 << n; m++) { const s = nums.filter((_, i) => (m >> i) & 1); res.push(s); T.s('m', `mask = ${m}: জ্বলা বাতির জিনিস নিলাম → **{${s}}**`); } m = (1 << n) - 1; T.s('r', `মোট ${bn(res.length)}টা।`); return res;
  } });

const ringPt = (i, n, r, cy) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [Math.cos(t) * r, cy + Math.sin(t) * r]; };
D('modulo', { ch: 26, t: 'Modulo: ঘড়ির অঙ্ক', fn: 'clockAdd', big: ['O(1)', 'O(1)'],
  story: '🕐 ১০টার ৫ ঘণ্টা পর ১৫টা নয়, **৩টা**! ঘড়ি ১২ তে গিয়ে আবার ঘুরে আসে। এই ঘুরে আসাটাই %।',
  tip: 'JS এ −7 % 3 = −1 আসে! ঠিক করতে `((x % m) + m) % m`।',
  code: `function clockAdd(start, step, m) {
  const x = start + step; //@a
  return ((x % m) + m) % m; // ঋণাত্মক হলেও ঠিক //@r
}`, in: { start: 10, step: 5, m: 12 }, fix: (i) => (i.m < 2 || i.m > 16 || i.start < 0 || i.start >= i.m || Math.abs(i.step) > 30) && 'm ২–১৬, start 0 থেকে m−1, step −৩০ থেকে ৩০।',
  go(T, { start, step, m }) {
    let p = start, k = 0; T.show(() => ({ 'এখন': p, 'পা': k }), () => [{ id: 'c', w: 300, h: 260, p: [...Array.from({ length: m }, (_, i) => box('n' + i, ...ringPt(i, m, 100, 125), 36, 36, i, i === p ? 'on' : i === start ? 'a' : '', { r: 18, fs: 15 })), line('h', 0, 125, ...ringPt(p, m, 78, 125), 'next', { ar: 4 })] }]); T.s('a', `কাঁটা ${start} এ। ${Math.abs(step)} ঘর ${step < 0 ? 'পেছনে' : 'সামনে'} যাবে।`);
    for (k = 1; k <= Math.abs(step); k++) { p = (p + Math.sign(step) + m) % m; T.s('a', (step > 0 && p === 0) || (step < 0 && p === m - 1) ? `**ঘুরে** ${p} এ চলে এলো! 🔄` : `${bn(k)} পা: ${p}`); } k = Math.abs(step); T.s('r', `(${start} ${step < 0 ? '−' : '+'} ${Math.abs(step)}) mod ${m} = **${p}**। হাঁটতে হয় না, এক হিসাবেই!`); return p;
  } });

D('gcd', { ch: 26, t: 'GCD: টাইলস দিয়ে মেঝে ঢাকা', fn: 'gcd', big: ['O(log min)', 'O(log min)'],
  story: '🧱 ৪৮×১৮ মেঝে সবচেয়ে **বড় চৌকো টাইলস** দিয়ে পুরো ঢাকতে হবে। আগে বড় চৌকো বসাও, যা বাকি থাকে তাতে আবার বড় চৌকো… শেষে যেটা ঠিকঠাক বসে, সেটাই GCD।',
  tip: 'gcd(a, b) = gcd(b, a % b)। b শূন্য হলে a ই উত্তর।',
  code: `function gcd(a, b) {
  if (b === 0) return a; //@b
  return gcd(b, a % b); //@g
}`, in: { a: 48, b: 18 }, fix: (i) => (i.a < 1 || i.b < 1 || i.a > 200 || i.b > 200 || i.a / i.b > 20 || i.b / i.a > 20) && '১ থেকে ২০০ এর মধ্যে, খুব অসমান না।',
  go(T, { a, b }) {
    const A = a, B = b, sc = Math.min(440 / A, 230 / B), sq = [], cl = ['a', 'b', 'on', 'no']; let x = 0, y = 0, W = A, H = B, lv = 0;
    T.show(() => ({ a, b }), () => [{ id: 'f', w: A * sc + 20, h: B * sc + 10, p: [box('fl', 0, B * sc / 2, A * sc, B * sc, '', 'ghost', { r: 2, z: 0 }), ...sq.map((q, i) => box('s' + i, (q.x + q.s / 2 - A / 2) * sc, (q.y + q.s / 2) * sc, q.s * sc - 2, q.s * sc - 2, q.s * sc > 20 ? q.s : '', q.c, { r: 3 }))] }]); T.s('g', `মেঝে ${A} × ${B}।`);
    while (b) {
      if (a >= b) { const s = Math.min(W, H), n = Math.floor(Math.max(W, H) / s), r = a % b; for (let i = 0; i < n; i++) { sq.push({ x, y, s, c: cl[lv % 4] }); if (W >= H) { x += s; W -= s; } else { y += s; H -= s; } } lv++; T.s('g', `${s} মাপের টাইলস ${bn(n)}টা বসলো। ${a} % ${b} = **${r}**${r ? ' বাকি।' : ', কিছু বাকি নেই!'}`); } else T.s('g', `a ছোট, তাই জায়গা বদল: gcd(${b}, ${a})।`);
      [a, b] = [b, a % b];
    }
    T.s('b', `b = 0, থামলাম। সবচেয়ে বড় টাইলস **${a}**।`); return a;
  } });

D('sieve', { ch: 26, t: 'Sieve: মৌলিক সংখ্যা ছাঁকা', fn: 'countPrimes', big: ['O(n log log n)', 'O(n)'], lc: 'count-primes',
  story: '🥢 সব সংখ্যা চালনিতে ঢালো। ২ পেলে ২ এর সব গুণিতক কেটে দাও। তারপর ৩ এর, ৫ এর… যাদের **কেউ কাটেনি** তারাই মৌলিক।',
  tip: 'i এর গুণিতক কাটা শুরু করো i×i থেকে। কারণ 2×i, 3×i এর মতো ছোটগুলো আগের ছোট মৌলিক সংখ্যারা আগেই কেটে রেখেছে।',
  code: `function countPrimes(n) { // n এর চেয়ে ছোট
  if (n < 3) return 0;
  const isP = new Uint8Array(n).fill(1);
  isP[0] = isP[1] = 0; //@a
  for (let i = 2; i * i < n; i++)
    if (isP[i]) //@i
      for (let j = i * i; j < n; j += i)
        isP[j] = 0; //@x
  return isP.reduce((a, b) => a + b, 0); //@r
}`, in: { n: 30 }, fix: (i) => (i.n < 3 || i.n > 80) && 'n ৩ থেকে ৮০।',
  go(T, { n }) {
    const p = Array(n).fill(1), W = 10; p[0] = p[1] = 0; let i, j, e;
    T.show(() => ({ i, j }), () => [Grid('g', Array.from({ length: Math.ceil(n / W) }, (_, r) => Array.from({ length: Math.min(W, n - r * W) }, (_, c) => r * W + c)), { cell: 44, c: (r, c, v) => v === j ? 'no' : v === i ? 'on' : !p[v] ? 'dim' : e ? 'ok' : '' })]); T.s('a', '০ আর ১ মৌলিক না, শুরুতেই বাদ।');
    for (i = 2; i * i < n; i++) if (p[i]) { T.s('i', `**${i}** কে কেউ কাটেনি, তাই মৌলিক! এবার এর গুণিতক কাটি।`); for (j = i * i; j < n; j += i) { const w = p[j]; p[j] = 0; T.s('x', `${i} × ${j / i} = ${j} ${w ? 'কাটলাম ✂️' : 'আগেই কাটা'}`); } j = undefined; }
    i = undefined; e = true; const r = p.reduce((a, b) => a + b, 0); T.s('r', `সবুজগুলো মৌলিক, মোট **${bn(r)}**টা।`); return r;
  } });

D('pow-mod', { ch: 26, t: 'Fast Power: বাতি দেখে গুণ', fn: 'powMod', big: ['O(log exp)', 'O(1)'],
  story: '⚡ ৩¹³ = ৩⁸ × ৩⁴ × ৩¹, কারণ ১৩ = ৮+৪+১। প্রতি ধাপে base কে **নিজের সাথে গুণ** করো, আর ঘাতের বাতি জ্বললে উত্তরে লাগাও।',
  tip: 'খুব বড় সংখ্যায় JS এর সাধারণ number নিখুঁত থাকে না, তাই BigInt। প্রতি গুণের পর % দাও।',
  code: `function powMod(base, exp, mod) {
  let b = BigInt(base) % BigInt(mod);
  let e = BigInt(exp), r = 1n; //@a
  const m = BigInt(mod);
  while (e > 0n) {
    if (e & 1n) r = (r * b) % m; //@m
    b = (b * b) % m; //@s
    e >>= 1n;
  }
  return Number(r); //@r
}`, in: { base: 3, exp: 13, mod: 1000 }, fix: (i) => (i.base < 1 || i.base > 999 || i.exp < 1 || i.exp > 255 || i.mod < 2 || i.mod > 1e6) && 'base ১–৯৯৯, exp ১–২৫৫, mod ২–১০ লাখ।',
  go(T, { base, exp, mod }) {
    let b = base % mod, e = exp, r = 1, k = 0; const w = wOf(exp);
    T.show(() => ({ r, b, e }), () => [Bits('e', exp, w, { label: `ঘাত ${exp} এর বাতি`, c: (p, v) => p === k ? 'a' : p < k ? 'dim' : '' }), Row(Txt('b', `b = ${b}`, 'say', 18), Txt('r', `r = ${r}`, 'good', 20))]); T.s('a', 'উত্তর r শুরু ১ দিয়ে।');
    while (e > 0) { if (e & 1) { const o = r; r = (r * b) % mod; T.s('m', `বাতি **জ্বলছে**: ${o} × ${b} % ${mod} = **${r}**`); } else T.s('m', 'বাতি নেভা: r যেমন আছে থাক।'); const o = b; b = (b * b) % mod; e >>= 1; k++; T.s('s', `b কে নিজের সাথে গুণ: ${o} × ${o} % ${mod} = ${b}`); } T.s('r', `${base}^${exp} mod ${mod} = **${r}**, মাত্র ${bn(k)} ধাপে!`); return r;
  } });

D('comb', { ch: 26, t: 'nCk: কতভাবে দল বানানো যায়', fn: 'comb', big: ['O(k)', 'O(1)'],
  story: '⚽ ৬ জন থেকে ৩ জন বাছতে হবে। Pascal এর ত্রিভুজ দেখো: প্রতিটা ঘর = উপরের **দুই ঘরের যোগফল**। কোড অবশ্য ত্রিভুজ না এঁকেই সূত্রে বের করে।',
  tip: 'C(n, k) = C(n, n−k)। তাই ছোটটা দিয়ে হিসাব করো।',
  code: `function comb(n, k) {
  k = Math.min(k, n - k); //@a
  let r = 1;
  for (let i = 1; i <= k; i++)
    r = (r * (n - k + i)) / i; //@m
  return Math.round(r); //@r
}`, in: { n: 6, k: 3 }, fix: (i) => (i.n < 1 || i.n > 9 || i.k < 0 || i.k > i.n) && 'n ১–৯, 0 ≤ k ≤ n।',
  go(T, { n, k }) {
    const K = k, tri = [[1]]; for (let i = 1; i <= n; i++) tri.push(Array.from({ length: i + 1 }, (_, j) => (tri[i - 1][j - 1] || 0) + (tri[i - 1][j] || 0))); let r = 1, e;
    T.show(() => ({ n, k, r }), () => [{ id: 't', w: (n + 1) * 46, h: (n + 1) * 36 + 6, p: tri.flatMap((row, i) => row.map((v, j) => box(i + ',' + j, (j - i / 2) * 46, i * 36 + 18, 40, 30, v, i === n && j === K ? (e ? 'ok' : 'on') : i === n - 1 && (j === K || j === K - 1) ? 'a' : '', { fs: 14, r: 8 }))) }, Txt('r', `r = ${r}`)]); k = Math.min(k, n - k); T.s('a', `হলুদ ঘরটাই C(${n}, ${K}), উপরের নীল ঘরের যোগফল। কোডে k = ${k} দিয়ে হিসাব করি।`);
    for (let i = 1; i <= k; i++) { const o = r; r = r * (n - k + i) / i; T.s('m', `${o} × ${n - k + i} ÷ ${i} = **${r}**`); } e = true; T.s('r', `**${Math.round(r)}** ভাবে। ত্রিভুজের সাথে মিলে গেছে! 🎉`); return Math.round(r);
  } });

D('shuffle', { ch: 26, t: 'Fisher–Yates: ন্যায্যভাবে তাস মেশানো', fn: 'shuffle', big: ['O(n)', 'O(1)'], lc: 'shuffle-an-array',
  story: '🎩 টুপিতে সব নাম। একটা একটা করে **চোখ বুজে তোলো** আর শেষ থেকে সাজাও। সবার সুযোগ সমান, কারো প্রতি পক্ষপাত নেই।',
  tip: 'i শেষ থেকে, j = 0 থেকে **i পর্যন্ত** (i সহ) এলোমেলো। (একই খেলা আবার দেখা যায় এমন করতে এখানে seed ব্যবহার করেছি, নোটে আছে `Math.random()`।)',
  code: `function shuffle(a, seed) {
  const rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1)); //@j
    [a[i], a[j]] = [a[j], a[i]]; //@s
  }
  return a; //@r
}`, in: { a: [1, 2, 3, 4, 5, 6], seed: 7 }, fix: (i) => i.seed < 0 && 'seed ≥ 0।',
  go(T, { a, seed }) {
    const keys = a.map((_, i) => i), sw = swapper(a, keys), rand = () => (seed = (seed * 9301 + 49297) % 233280) / 233280; let i = a.length, j, dn = a.length;
    T.show(() => ({ i, j }), () => [Arr('a', a, { keys, win: dn > 0 ? [0, dn - 1] : null, p: { i: i >= 0 && i < a.length ? i : null, j }, c: (q) => q >= dn ? 'ok' : q === j ? 'on' : '' })]);
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rand() * (i + 1)); T.s('j', `টুপিতে ${bn(i + 1)}টা। চোখ বুজে তুললাম ${j} নম্বরটা: **${a[j]}**`); sw(i, j); j = undefined; dn = i; T.s('s', `${i} নম্বর জায়গায় বসলো, আর নড়বে না।`); }
    i = -1; dn = 0; T.s('r', 'মেশানো শেষ, প্রতিটা ক্রম আসার সম্ভাবনা সমান।'); return a;
  } });

D('lru', { ch: 27, t: 'LRU Cache: পুরনোকে বিদায়', fn: 'runLRU', big: ['get/put O(1)', 'O(cap)'], lc: 'lru-cache',
  story: '🎮 টেবিলে মাত্র ২টা খেলনা রাখা যায়। যেটা নিয়ে খেললে সেটা **সামনে** আসে। নতুন খেলনা এলে যেটা **অনেকদিন ছোঁওনি** সেটা বাক্সে ফেরে।',
  tip: 'JS Map ঢোকানোর ক্রম মনে রাখে! মুছে আবার ঢোকালেই “সবচেয়ে নতুন”। প্রথম key = সবচেয়ে পুরনো। (ইনপুট: [key, value] = put, [key] = get)',
  code: `class LRUCache {
  constructor(capacity) { this.cap = capacity; this.m = new Map(); }
  get(key) {
    if (!this.m.has(key)) return -1; //@x
    const v = this.m.get(key);
    this.m.delete(key);
    this.m.set(key, v); // সবচেয়ে নতুন //@g
    return v;
  }
  put(key, value) {
    this.m.delete(key);
    this.m.set(key, value); //@p
    if (this.m.size > this.cap)
      this.m.delete(this.m.keys().next().value); // পুরনোটা বাদ //@e
  }
}
function runLRU(cap, ops) {
  const c = new LRUCache(cap), out = [];
  for (const [k, v] of ops)
    if (v === undefined) out.push(c.get(k)); else c.put(k, v);
  return out; //@r
}`, in: { cap: 2, ops: [[1, 10], [2, 20], [1], [3, 30], [2], [1]] }, max: 10, fix: (i) => (i.cap < 1 || i.cap > 6 || i.ops.some((o) => !o.length || o.length > 2)) && 'cap ১–৬, প্রতিটা [key, value] বা [key]।',
  go(T, { cap, ops }) {
    const m = new Map(), out = []; let i = -1, hi = {};
    T.show(() => ({ cap }), () => [Arr('o', ops.map((o) => o.length > 1 ? `put ${o}` : `get ${o[0]}`), { cw: Math.min(92, 660 / ops.length), idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Arr('m', [...m].map(([k, v]) => `${k}: ${v}`), { keys: [...m.keys()], cw: 84, idx: false, slots: cap + 1, label: '⬅ পুরনো        নতুন ➡', c: (q) => hi[[...m.keys()][q]] || 'a' }), Dict('r', out.map((v, q) => ['#' + (q + 1) + ' = ' + v]), { label: 'get এর উত্তর' })]);
    for (i = 0; i < ops.length; i++) {
      const [k, v] = ops[i]; hi = {};
      if (v === undefined) { if (!m.has(k)) { out.push(-1); T.s('x', `${k} টেবিলে নেই: **−1**`); continue; } const x = m.get(k); m.delete(k); m.set(k, x); out.push(x); hi = { [k]: 'ok' }; T.s('g', `${k} পেলাম: **${x}**। ব্যবহার করলাম, তাই সবচেয়ে নতুনের দিকে গেলো।`); }
      else { m.delete(k); m.set(k, v); hi = { [k]: 'on' }; T.s('p', `${k} → ${v} রাখলাম, সবচেয়ে নতুন।`); if (m.size > cap) { const o = m.keys().next().value; hi = { [o]: 'no' }; T.s('e', `জায়গা নেই! সবচেয়ে পুরনো **${o}** কে বিদায়।`); m.delete(o); hi = {}; T.s('e', `${o} চলে গেলো।`); } }
    }
    T.s('r', `get এর উত্তর: [${out}]`); return out;
  } });

D('fenwick', { ch: 27, t: 'Fenwick Tree: ভাগ করা হিসাবের খাতা', fn: 'runFenwick', big: ['update/query O(log n)', 'O(n)'], lc: 'range-sum-query-mutable',
  story: '📚 দোকানের ৮ দিনের বিক্রি। কিছু খাতায় ১ দিনের, কিছুতে ২ দিনের, কিছুতে ৪ দিনের যোগফল। যেকোনো প্রশ্নে **কয়েকটা খাতা** দেখলেই হয়, বিক্রি বদলালেও কয়েকটাতেই লিখতে হয়।',
  tip: '`i & −i` দিয়ে বের হয় i এর সবচেয়ে ডানের জ্বলা বাতি, আর সেটাই বলে ওই খাতা কয়টা ঘরের হিসাব রাখে। নতুন মান যোগ করতে সামনে এগোও, মোট জানতে পেছনে নামো।',
  code: `class Fenwick {
  constructor(n) { this.t = new Array(n + 1).fill(0); }
  update(i, delta) {
    for (i++; i < this.t.length; i += i & -i)
      this.t[i] += delta; //@u
  }
  query(i) { // যোগফল [0..i]
    let s = 0;
    for (i++; i > 0; i -= i & -i)
      s += this.t[i]; //@q
    return s;
  }
}
function runFenwick(a, q) {
  const f = new Fenwick(a.length);
  a.forEach((x, i) => f.update(i, x)); //@b
  return f.query(q); //@r
}`, in: { a: [3, 2, 5, 1, 4, 6, 2, 7], q: 6 }, max: 10, fix: (i) => (i.q < 0 || i.q >= i.a.length) && 'q একটা সঠিক index দাও।',
  go(T, { a, q }) {
    const n = a.length, t = Array(n + 1).fill(0); let hi = {}, ai, s;
    T.show(() => ({ s }), () => { const cw = Math.min(62, 620 / n), x = (i) => (i - (n + 1) / 2) * cw, p = []; for (let i = 1; i <= n; i++) { const l = i & -i; p.push(box('t' + i, (x(i) + x(i - l + 1)) / 2, 150 - Math.log2(l) * 38, l * cw - 5, 32, t[i], hi[i] || 'a', { fs: 16, r: 7 })); } return [{ id: 'f', w: n * cw + 20, h: 172, p }, Arr('a', a, { cw, label: 'আসল বিক্রি (index ০ থেকে)', c: (i) => i === ai ? 'on' : s !== undefined && i <= q ? 'ok' : '' })]; });
    T.s('b', 'উপরের প্রতিটা পাত তার নিচের কয়েক দিনের যোগফল রাখবে।');
    a.forEach((v, k) => { ai = k; hi = {}; const tc = []; for (let i = k + 1; i <= n; i += i & -i) { t[i] += v; hi[i] = 'on'; tc.push(i); } T.s('u', `দিন ${k} এর **${v}** যোগ করলাম ${bn(tc.length)}টা খাতায়: t[${tc.join('], t[')}]`); });
    ai = undefined; hi = {}; s = 0; T.s('q', `প্রশ্ন: দিন ০ থেকে ${q} পর্যন্ত মোট কত?`);
    for (let i = q + 1; i > 0; i -= i & -i) { s += t[i]; hi[i] = 'ok'; T.s('q', `t[${i}] = ${t[i]} নিলাম (${bn(i & -i)} দিনের হিসাব)। মোট **${s}**। পরের খাতা: ${i - (i & -i) || 'নেই'}।`); }
    T.s('r', `উত্তর **${s}**, মাত্র ${bn(Object.keys(hi).length)}টা খাতা দেখে!`); return s;
  } });

D('segment-tree', { ch: 27, t: 'Segment Tree: বস জানে দলের হিসাব', fn: 'runSeg', big: ['O(log n)', 'O(n)'], lc: 'range-sum-query-mutable',
  story: '🏢 প্রতিটা বস তার নিচের দুজনের যোগফল জানে। “১ থেকে ৬ নম্বর কর্মীর মোট?” সবাইকে না জিজ্ঞেস করে **কয়েকজন বসকে** জিজ্ঞেস করলেই হয়।',
  tip: 'পাতাগুলো (আসল সংখ্যা) থাকে n থেকে 2n−1 নম্বর ঘরে, আর i নম্বর ঘরের বস থাকে i/2 তে। বস তার দুই বাচ্চার যোগফল জানে। (গাছটা সুন্দর দেখাতে এখানে দৈর্ঘ্য ২, ৪ বা ৮ রাখো।)',
  code: `class SegTree {
  constructor(a) {
    this.n = a.length;
    this.t = new Array(2 * this.n).fill(0);
    for (let i = 0; i < this.n; i++) this.t[this.n + i] = a[i]; //@l
    for (let i = this.n - 1; i > 0; i--)
      this.t[i] = this.t[2 * i] + this.t[2 * i + 1]; //@b
  }
  update(i, v) {
    i += this.n;
    this.t[i] = v; //@u
    for (i >>= 1; i >= 1; i >>= 1)
      this.t[i] = this.t[2 * i] + this.t[2 * i + 1]; //@w
  }
  query(l, r) { // দুই মাথা সহ
    let s = 0;
    for (l += this.n, r += this.n + 1; l < r; l >>= 1, r >>= 1) {
      if (l & 1) s += this.t[l++]; //@ql
      if (r & 1) s += this.t[--r]; //@qr
    }
    return s;
  }
}
function runSeg(a, l, r, at, v) {
  const s = new SegTree(a), first = s.query(l, r);
  s.update(at, v);
  return [first, s.query(l, r)]; //@r
}`, in: { a: [2, 1, 5, 3, 4, 6, 1, 7], l: 1, r: 6, at: 3, v: 10 }, fix: (i) => (![2, 4, 8].includes(i.a.length) || !(i.l >= 0 && i.l <= i.r && i.r < i.a.length) || i.at < 0 || i.at >= i.a.length) && 'a এর দৈর্ঘ্য ২, ৪ বা ৮; l ≤ r; at সঠিক index।',
  go(T, { a, l, r, at, v }) {
    const n = a.length, t = Array(2 * n).fill(''); let hi = {}, s; const nd = (i) => i < 2 * n ? { val: t[i], k: 't' + i, i, left: nd(2 * i), right: nd(2 * i + 1) } : null;
    T.show(() => ({ s }), () => [Tree('t', nd(1), { c: (k, x) => hi[x.i] || (x.i >= n && x.i - n >= l && x.i - n <= r ? 'b' : ''), note: (x) => x.i >= n ? '#' + (x.i - n) : '' })]); a.forEach((x, i) => t[n + i] = x); T.s('l', 'পাতায় আসল সংখ্যাগুলো। বেগুনি = যাদের যোগফল চাই।');
    for (let i = n - 1; i > 0; i--) { t[i] = t[2 * i] + t[2 * i + 1]; hi = { [i]: 'on', [2 * i]: 'ok', [2 * i + 1]: 'ok' }; T.s('b', `${t[2 * i]} + ${t[2 * i + 1]} = **${t[i]}**, বস লিখে রাখলো।`); }
    const q = () => { let L = l + n, R = r + n + 1; s = 0; hi = {}; T.s('ql', `প্রশ্ন: #${l} থেকে #${r} এর যোগফল?`); for (; L < R; L >>= 1, R >>= 1) { if (L & 1) { s += t[L]; hi[L] = 'ok'; T.s('ql', `বাম মাথার **${t[L]}** নিলাম, মোট ${s}।`); L++; } if (R & 1) { R--; s += t[R]; hi[R] = 'ok'; T.s('qr', `ডান মাথার **${t[R]}** নিলাম, মোট ${s}।`); } } return s; };
    const f = q(); T.s('qr', `উত্তর **${f}**, মাত্র ${bn(Object.keys(hi).length)}জনকে জিজ্ঞেস করে!`); s = undefined; let i = at + n; t[i] = v; hi = { [i]: 'no' }; T.s('u', `এবার #${at} বদলে **${v}** করলাম। শুধু ওর বসদের জানাতে হবে।`);
    for (i >>= 1; i >= 1; i >>= 1) { t[i] = t[2 * i] + t[2 * i + 1]; hi[i] = 'on'; T.s('w', `বস আপডেট: **${t[i]}**`); } const g = q(); T.s('r', `নতুন উত্তর **${g}**।`); return [f, g];
  } });
