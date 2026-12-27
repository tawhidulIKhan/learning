/* চ্যাপ্টার ২৫–২৭ : Bits, Math, Advanced Data Structures */
const bitsOf = (n, w) => Array.from({ length: w }, (_, i) => (n >> (w - 1 - i)) & 1);
const Bits = (id, n, w, o = {}) => Arr(id, bitsOf(n, w), { il: Array.from({ length: w }, (_, i) => 2 ** (w - 1 - i)), cw: 50, c: (i, v) => (o.c && o.c(w - 1 - i, v)) || (v ? 'on' : 'dim'), label: o.label });
const wOf = (...n) => Math.max(4, ...n.map((x) => x.toString(2).length));

D('binary', { ch: 25, t: 'বাইনারি: বাতি জ্বালিয়ে সংখ্যা', fn: 'toBits', big: ['O(log n)', 'O(log n)'],
  story: '💡 কম্পিউটারের ভেতরে সংখ্যা নেই, আছে শুধু ছোট ছোট সুইচ: চালু বা বন্ধ। তাহলে ১৩ রাখে কীভাবে? এক সারি বাতি ভাবো, ডান থেকে প্রতিটার দাম ১, ২, ৪, ৮, ১৬। ১৩ = ৮ + ৪ + ১, তাই ওই তিনটা বাতি জ্বালাও: 1101। প্রতিটা সংখ্যার জন্য **জ্বালানোর উপায় ঠিক একটাই**।',
  tip: '২ দিয়ে ভাগ করতে থাকো, ভাগশেষগুলো ডান থেকে বামে বসালেই বাইনারি। ভাগশেষ ১ মানে ডানের বাতিটা জ্বলছে, মানে সংখ্যাটা বিজোড়। ৮টা বাতিতে ২৫৬ রকম মান হয়, তাই রঙের কোডে সংখ্যা যায় ০ থেকে ২৫৫।',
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
  story: '🧦 ধোয়া মোজার স্তূপে সবার জোড়া আছে, শুধু একটার নেই। জোড়া মেলাতে বসলে জায়গা লাগবে। একটা জাদুর সুইচ আছে, নাম XOR (^): একই সুইচ **দুইবার টিপলে আগের অবস্থায় ফেরে**। সব মোজা একে একে XOR করো, জোড়ারা নিজেরাই কাটাকাটি হয়ে যাবে, পড়ে থাকবে একলাটা।',
  tip: 'a ^ a = 0, আর a ^ 0 = a। ক্রম যেমনই হোক, জোড়ারা মিলিয়ে যায়। Map দিয়ে গুনেও করা যেত, কিন্তু এখানে বাড়তি জায়গা লাগে মাত্র একটা variable। প্রশ্নে “সবাই দুইবার, একজন একবার” দেখলেই XOR।',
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
  story: '🕯️ এক সারি মোমবাতির মধ্যে কয়টা জ্বলছে গুনবে। প্রতিটা জায়গা দেখলে নেভানোগুলোতেও সময় যায়। `n & (n−1)` এক জাদুর ফুঁ: ঠিক **সবচেয়ে ডানের জ্বলা বাতিটা** নেভায়, বাকিদের ছোঁয় না। যতবার ফুঁ দিয়ে সব নিভলো, ততগুলোই জ্বলছিল।',
  tip: 'কেন কাজ করে? n থেকে ১ বিয়োগ করলে সবচেয়ে ডানের জ্বলা বাতিটা নেভে আর তার ডানের সবগুলো জ্বলে ওঠে; & করলে ওই পুরো অংশ মুছে যায়। তাই ৩২টা জায়গা না দেখে শুধু জ্বলাগুলোর সমান বার ঘোরে। এক ফুঁতেই শূন্য হলে n হলো ২ এর power।',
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
  story: '🪑 ০ থেকে n পর্যন্ত নম্বর দেওয়া টিকিট, সবাই এসেছে, শুধু একজন বাদে। কে আসেনি? চেয়ারের নম্বর আর মানুষের টিকিটের নম্বর সব একসাথে XOR করো। যে এসেছে তার নম্বর আছে দুইবার, চেয়ারে আর হাতে, তাই কাটাকাটি। **শুধু হারানো জনের চেয়ারটাই** জোড়া পায় না।',
  tip: 'আগের “একলা মোজা” প্রশ্নটাই এখানে লুকানো, শুধু জোড়াটা বানিয়ে নিতে হলো: ঘর নম্বর আর মান। যোগফলের সূত্র n(n+1)/2 থেকে বিয়োগ করেও হয়, ইন্টারভিউতে দুটোই বলো। XOR এর সুবিধা: সংখ্যা কখনো বিশাল হয়ে যায় না।',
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
  story: '🎚️ ৩টা জিনিস ব্যাগে নেবে কি নেবে না, সেটা তিনটা সুইচ দিয়ে লেখা যায়: চালু মানে নিয়েছি। 101 মানে প্রথম আর তৃতীয়টা নিয়েছি। এবার মজাটা দেখো: ০ থেকে ৭ পর্যন্ত শুধু **গুনলেই** তিন সুইচের সব রকম অবস্থা একবার করে এসে যায়। Backtracking ছাড়াই ৮টা ব্যাগ!',
  tip: '`(mask >> i) & 1` মানে “i নম্বর সুইচ কি চালু?” একটা সংখ্যাই পুরো একটা ব্যাগের ছবি, তাই এটাকে Map এর key বা DP এর ঘর হিসেবেও ব্যবহার করা যায়। জিনিস ২০টার মতো পর্যন্ত চলে, তার বেশি হলে ব্যাগের সংখ্যাই বিশাল।',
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
  story: '🕐 এখন ১০টা, ৫ ঘণ্টা পর কয়টা? ঘড়িতে ১৫টা বলে কিছু নেই, উত্তর **৩টা**। কাঁটা ১২ পার হয়ে আবার শুরু থেকে ঘোরে। এই ঘুরে আসার হিসাবটাই `%`: কতবার পুরো ঘুরলো তা ভুলে যাও, শুধু শেষে কোথায় থামলো সেটা বলো।',
  tip: 'ছবির স্লাইডার শেষ থেকে আবার প্রথমে যাওয়া, সপ্তাহের বার বের করা, গোল লাইন, সবখানে `%`। একটা ফাঁদ: JavaScript এ −7 % 3 = −1, মাইনাস! স্লাইডারে পেছনে যেতে গিয়ে এখানেই বাগ হয়। ঠিক রূপ: `((x % m) + m) % m`।',
  code: `function clockAdd(start, step, m) {
  const x = start + step; //@a
  return ((x % m) + m) % m; // negative হলেও ঠিক //@r
}`, in: { start: 10, step: 5, m: 12 }, fix: (i) => (i.m < 2 || i.m > 16 || i.start < 0 || i.start >= i.m || Math.abs(i.step) > 30) && 'm ২–১৬, start 0 থেকে m−1, step −৩০ থেকে ৩০।',
  go(T, { start, step, m }) {
    let p = start, k = 0; T.show(() => ({ 'এখন': p, 'পা': k }), () => [{ id: 'c', w: 300, h: 260, p: [...Array.from({ length: m }, (_, i) => box('n' + i, ...ringPt(i, m, 100, 125), 36, 36, i, i === p ? 'on' : i === start ? 'a' : '', { r: 18, fs: 15 })), line('h', 0, 125, ...ringPt(p, m, 78, 125), 'next', { ar: 4 })] }]); T.s('a', `কাঁটা ${start} এ। ${Math.abs(step)} ঘর ${step < 0 ? 'পেছনে' : 'সামনে'} যাবে।`);
    for (k = 1; k <= Math.abs(step); k++) { p = (p + Math.sign(step) + m) % m; T.s('a', (step > 0 && p === 0) || (step < 0 && p === m - 1) ? `**ঘুরে** ${p} এ চলে এলো! 🔄` : `${bn(k)} পা: ${p}`); } k = Math.abs(step); T.s('r', `(${start} ${step < 0 ? '−' : '+'} ${Math.abs(step)}) mod ${m} = **${p}**। হাঁটতে হয় না, এক হিসাবেই!`); return p;
  } });

D('gcd', { ch: 26, t: 'GCD: টাইলস দিয়ে মেঝে ঢাকা', fn: 'gcd', big: ['O(log min)', 'O(log min)'],
  story: '🧱 ৪৮ × ১৮ মাপের মেঝে, সবচেয়ে **বড় চৌকো টাইলস** দিয়ে ঢাকবে, একটাও কাটা যাবে না। টাইলস কত বড়? আগে ১৮ মাপের চৌকো বসাও, দুইটা বসে ১২ বাকি থাকে। এখন ১৮ × ১২ জায়গায় একই খেলা, তারপর ১২ × ৬। ৬ মাপের টাইলস ঠিকঠাক বসে যায়, কিছু বাকি থাকে না। উত্তর ৬।',
  tip: 'gcd(a, b) = gcd(b, a % b), b শূন্য হলে a ই উত্তর। যুক্তিটা: যে টাইলস পুরো মেঝেতে ঠিকঠাক বসে, সে বাকি অংশেও ঠিকঠাক বসবে। তাই বড় সমস্যা ছেড়ে শুধু বাকিটুকু দেখলেই চলে। ভগ্নাংশ ছোট করা বা 1920×1080 থেকে 16:9 বের করা এভাবেই হয়।',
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

D('sieve', { ch: 26, t: 'Sieve: prime সংখ্যা ছাঁকা', fn: 'countPrimes', big: ['O(n log log n)', 'O(n)'], lc: 'count-primes',
  story: '🥢 ১ থেকে ১০০ এর মধ্যে সব prime সংখ্যা চাই। প্রতিটাকে আলাদা করে পরীক্ষা করার চেয়ে উল্টো ভাবো: কারা **নিশ্চিত prime না**, তাদের কেটে ফেলো। ২ পেলে, তাহলে ৪, ৬, ৮ সব কাটা। ৩ পেলে ৯, ১৫, ২১ কাটা। যাদের গায়ে **কোনো দাগ পড়েনি**, তারাই prime।',
  tip: 'i এর গুণিতক কাটা শুরু করো i×i থেকে: তার ছোটগুলো, যেমন ২×i বা ৩×i, আগের ছোট সংখ্যারাই কেটে রেখেছে। একই কারণে i কে √n পর্যন্ত নিলেই চলে। একটা একটা যাচাই না করে একসাথে অনেককে বাদ দেওয়াই এখানের গতি।',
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
    T.show(() => ({ i, j }), () => [Grid('g', Array.from({ length: Math.ceil(n / W) }, (_, r) => Array.from({ length: Math.min(W, n - r * W) }, (_, c) => r * W + c)), { cell: 44, c: (r, c, v) => v === j ? 'no' : v === i ? 'on' : !p[v] ? 'dim' : e ? 'ok' : '' })]); T.s('a', '০ আর ১ prime না, শুরুতেই বাদ।');
    for (i = 2; i * i < n; i++) if (p[i]) { T.s('i', `**${i}** কে কেউ কাটেনি, তাই prime! এবার এর গুণিতক কাটি।`); for (j = i * i; j < n; j += i) { const w = p[j]; p[j] = 0; T.s('x', `${i} × ${j / i} = ${j} ${w ? 'কাটলাম ✂️' : 'আগেই কাটা'}`); } j = undefined; }
    i = undefined; e = true; const r = p.reduce((a, b) => a + b, 0); T.s('r', `সবুজগুলো prime, মোট **${bn(r)}**টা।`); return r;
  } });

D('pow-mod', { ch: 26, t: 'Fast Power: বাতি দেখে গুণ', fn: 'powMod', big: ['O(log exp)', 'O(1)'],
  story: '⚡ ৩¹³ বের করতে ১২ বার গুণ? ১৩ কে বাতিতে লেখো: ৮ + ৪ + ১। তাহলে ৩¹³ = ৩⁸ × ৩⁴ × ৩¹। আর ৩¹, ৩², ৩⁴, ৩⁸ পাওয়া খুব সহজ, প্রতিটা আগেরটাকে **নিজের সাথে গুণ**। বাতি জ্বললে সেটা উত্তরে লাগাও, না জ্বললে টপকে যাও।',
  tip: 'power যত বড়ই হোক, গুণ লাগে তার বাইনারির length এর সমান বার, তাই ১০০ কোটির ঘাতেও প্রায় ৩০ ধাপ। প্রতি গুণের পর % দাও, নইলে সংখ্যা বিশাল হয়ে যায়; JS এর সাধারণ number সেখানে নিখুঁত থাকে না বলে BigInt। RSA এর মতো গোপন লেখা এই হিসাবেই চলে।',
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
    T.show(() => ({ r, b, e }), () => [Bits('e', exp, w, { label: `power ${exp} এর বাতি`, c: (p, v) => p === k ? 'a' : p < k ? 'dim' : '' }), Row(Txt('b', `b = ${b}`, 'say', 18), Txt('r', `r = ${r}`, 'good', 20))]); T.s('a', 'উত্তর r শুরু ১ দিয়ে।');
    while (e > 0) { if (e & 1) { const o = r; r = (r * b) % mod; T.s('m', `বাতি **জ্বলছে**: ${o} × ${b} % ${mod} = **${r}**`); } else T.s('m', 'বাতি নেভা: r যেমন আছে থাক।'); const o = b; b = (b * b) % mod; e >>= 1; k++; T.s('s', `b কে নিজের সাথে গুণ: ${o} × ${o} % ${mod} = ${b}`); } T.s('r', `${base}^${exp} mod ${mod} = **${r}**, মাত্র ${bn(k)} ধাপে!`); return r;
  } });

D('comb', { ch: 26, t: 'nCk: কতভাবে দল বানানো যায়', fn: 'comb', big: ['O(k)', 'O(1)'],
  story: '⚽ ৬ জন থেকে ৩ জনের দল কত রকমে হয়? একজন বন্ধুর কথা ভাবো, ধরো রাফি। হয় সে **দলে আছে**, তখন বাকি ৫ জন থেকে ২ জন লাগবে। নয় সে **দলে নেই**, তখন ৫ জন থেকে ৩ জন। দুটোর যোগফলই উত্তর। Pascal এর ত্রিভুজে প্রতিটা ঘর যে উপরের দুই ঘরের যোগফল, কারণ এটাই।',
  tip: 'কোড ত্রিভুজ না এঁকে সোজা সূত্রে গুণ-ভাগ করে। ৩ জনকে বাছা মানে বাকি ৩ জনকে বাদ দেওয়া, তাই C(n, k) = C(n, n−k), ছোট k টা দিয়ে হিসাব করলে কাজ কম। ক্রম জরুরি না হলে combination, জরুরি হলে permutation।',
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
  story: '🎩 তাস মেশাবে এমনভাবে যেন **প্রতিটা সাজানোর সুযোগ সমান** থাকে। টুপিতে সব নাম রেখে চোখ বুজে একটা তোলো, সেটা শেষ জায়গায় বসাও। বাকি নাম থেকে আরেকটা তোলো, শেষের আগের জায়গায়। টুপি খালি হলে মেশানো শেষ। কেউ বাড়তি সুবিধা পায়নি।',
  tip: 'i শেষ থেকে, আর j হলো 0 থেকে **i পর্যন্ত** (i সহ) এলোমেলো। অনেকে `sort(() => Math.random() - 0.5)` লেখে, সেটায় কিছু সাজানো বেশি আসে, মানে পক্ষপাত আছে। (একই খেলা আবার দেখা যায় এমন করতে এখানে seed ব্যবহার করেছি, নোটে আছে `Math.random()`।)',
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
  story: '🎮 পড়ার টেবিলে জায়গা মাত্র ২টা বইয়ের। যেটা পড়লে সেটা **সামনে** রাখো। নতুন বই আনলে কোনটা তাকে ফিরবে? যেটা **সবচেয়ে বেশিদিন ছোঁওনি**, কারণ সেটা এখনই আবার লাগার সম্ভাবনা কম। ব্রাউজারের cache, ফোনের খোলা অ্যাপ, সবাই এই নিয়মে জায়গা খালি করে।',
  tip: 'JavaScript এর Map ঢোকানোর ক্রম মনে রাখে। তাই ব্যবহার করলেই মুছে আবার ঢোকাও, সে হয়ে যায় সবচেয়ে নতুন, আর প্রথম key সবসময় সবচেয়ে পুরনো। অন্য ভাষায় লাগে Hash Map + দুই দিকের Linked List, ইন্টারভিউতে সেটাও বলে রেখো। (ইনপুট: [key, value] = put, [key] = get)',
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
  story: '📚 দোকানের প্রতিদিনের বিক্রি বদলায়, আবার বারবার জানতে চাও “১ থেকে ৭ দিনে মোট কত?” শুধু দিনের হিসাব রাখলে যোগ করতে সময় লাগে, আর মোট হিসাব লিখে রাখলে একটা দিন বদলালে সব পাল্টাতে হয়। মাঝামাঝি পথ: কিছু খাতায় ১ দিনের, কিছুতে ২ দিনের, কিছুতে ৪ দিনের যোগফল। দুই কাজেই ছুঁতে হয় **মাত্র কয়েকটা খাতা**।',
  tip: '৭ দিনের মোট = ৪ দিনের খাতা + ২ দিনের + ১ দিনের, কারণ ৭ = ৪ + ২ + ১। `i & −i` বলে দেয় i নম্বর খাতা কয় দিনের হিসাব রাখে। মোট জানতে সেটুকু বিয়োগ করে পেছনে নামো, মান বদলাতে সেটুকু যোগ করে সামনে যাও। দুটোই O(log n)।',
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

D('segment-tree', { ch: 27, t: 'Segment Tree: parent জানে দলের হিসাব', fn: 'runSeg', big: ['O(log n)', 'O(n)'], lc: 'range-sum-query-mutable',
  story: '🏢 বড় কোম্পানিতে CEO জানতে চান “১ থেকে ৬ নম্বর কর্মীর মোট বিক্রি কত?” ছয়জনকেই ফোন করা যায়, কিন্তু প্রতি দুজনের উপর একজন বস আছে, যে তার **দলের যোগফল জানে**, তার উপরের বস জানে চারজনেরটা। তাই মাত্র দুইজন বসকে জিজ্ঞেস করলেই হয়। কারো বিক্রি বদলালে শুধু তার উপরের বসদের খাতা ঠিক করো।',
  tip: 'প্রশ্ন আর বদল দুটোই O(log n)। Fenwick এর চেয়ে কোড বড়, কিন্তু যোগফল ছাড়াও সবচেয়ে ছোট, সবচেয়ে বড় এমন প্রশ্নও পারে। আসল সংখ্যা থাকে n থেকে 2n−1 ঘরে, i এর parent i/2 তে। (tree টা সুন্দর দেখাতে এখানে length ২, ৪ বা ৮ রাখো।)',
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
}`, in: { a: [2, 1, 5, 3, 4, 6, 1, 7], l: 1, r: 6, at: 3, v: 10 }, fix: (i) => (![2, 4, 8].includes(i.a.length) || !(i.l >= 0 && i.l <= i.r && i.r < i.a.length) || i.at < 0 || i.at >= i.a.length) && 'a এর length ২, ৪ বা ৮; l ≤ r; at সঠিক index।',
  go(T, { a, l, r, at, v }) {
    const n = a.length, t = Array(2 * n).fill(''); let hi = {}, s; const nd = (i) => i < 2 * n ? { val: t[i], k: 't' + i, i, left: nd(2 * i), right: nd(2 * i + 1) } : null;
    T.show(() => ({ s }), () => [Tree('t', nd(1), { c: (k, x) => hi[x.i] || (x.i >= n && x.i - n >= l && x.i - n <= r ? 'b' : ''), note: (x) => x.i >= n ? '#' + (x.i - n) : '' })]); a.forEach((x, i) => t[n + i] = x); T.s('l', 'leaf এ আসল সংখ্যাগুলো। বেগুনি = যাদের যোগফল চাই।');
    for (let i = n - 1; i > 0; i--) { t[i] = t[2 * i] + t[2 * i + 1]; hi = { [i]: 'on', [2 * i]: 'ok', [2 * i + 1]: 'ok' }; T.s('b', `${t[2 * i]} + ${t[2 * i + 1]} = **${t[i]}**, parent লিখে রাখলো।`); }
    const q = () => { let L = l + n, R = r + n + 1; s = 0; hi = {}; T.s('ql', `প্রশ্ন: #${l} থেকে #${r} এর যোগফল?`); for (; L < R; L >>= 1, R >>= 1) { if (L & 1) { s += t[L]; hi[L] = 'ok'; T.s('ql', `বাম মাথার **${t[L]}** নিলাম, মোট ${s}।`); L++; } if (R & 1) { R--; s += t[R]; hi[R] = 'ok'; T.s('qr', `ডান মাথার **${t[R]}** নিলাম, মোট ${s}।`); } } return s; };
    const f = q(); T.s('qr', `উত্তর **${f}**, মাত্র ${bn(Object.keys(hi).length)}জনকে জিজ্ঞেস করে!`); s = undefined; let i = at + n; t[i] = v; hi = { [i]: 'no' }; T.s('u', `এবার #${at} বদলে **${v}** করলাম। শুধু ওর উপরের parent গুলোকে জানাতে হবে।`);
    for (i >>= 1; i >= 1; i >>= 1) { t[i] = t[2 * i] + t[2 * i + 1]; hi[i] = 'on'; T.s('w', `parent আপডেট: **${t[i]}**`); } const g = q(); T.s('r', `নতুন উত্তর **${g}**।`); return [f, g];
  } });
