/* চ্যাপ্টার ১–৪ : সমস্যা ভাঙা, Big-O, Array, Hash Map */
D('two-sum-slow', { ch: 1, t: 'Two Sum — সব জোড়া পরীক্ষা', fn: 'twoSumSlow', big: ['O(n²)', 'O(1)'], lc: 'two-sum',
  story: '🛒 তোমার কাছে ঠিক ৯ টাকা আছে, দোকান থেকে **দুইটা** জিনিস কিনে টাকাটা পুরো শেষ করতে চাও। সবচেয়ে সোজা উপায়: প্রথম জিনিসের সাথে বাকি সবগুলো মিলিয়ে দেখো, তারপর দ্বিতীয়টার সাথে…',
  tip: 'একটা লুপের ভেতরে আরেকটা লুপ = সব জোড়া দেখা। ঠিক উত্তর দেয়, কিন্তু ধীর। আগে এটা ভাবো, তারপর দ্রুত করো।',
  code: `function twoSumSlow(nums, target) {
  for (let i = 0; i < nums.length; i++) { //@i
    for (let j = i + 1; j < nums.length; j++) {
      if (nums[i] + nums[j] === target) //@c
        return [i, j]; //@r
    }
  }
  return []; //@n
}`, in: { nums: [3, 8, 11, 2, 7], target: 9 },
  go(T, { nums, target }) {
    let i = 0, j, tries = 0, c = {};
    T.show(() => ({ i, j, target, 'কতবার মিলালাম': tries }), () => [Arr('a', nums, { c: (q) => c[q] || (q < i ? 'dim' : ''), p: { i, j } })]);
    for (i = 0; i < nums.length; i++) {
      j = undefined; c = { [i]: 'a' }; T.s('i', `প্রথম হাতে নিলাম **${nums[i]}**। এবার এর ডান পাশের সবার সাথে মিলাবো।`);
      for (j = i + 1; j < nums.length; j++) {
        tries++; const ok = nums[i] + nums[j] === target; c = { [i]: 'a', [j]: ok ? 'ok' : 'on' };
        T.s('c', `${nums[i]} + ${nums[j]} = ${nums[i] + nums[j]} — ${ok ? `এটাই তো ${target}! 🎉` : `${target} না, পরেরটা দেখি।`}`);
        if (ok) { c = { [i]: 'ok', [j]: 'ok' }; T.s('r', `উত্তর: জায়গা নম্বর **[${i}, ${j}]**। মোট ${bn(tries)} বার মেলাতে হলো।`); return [i, j]; }
      }
    }
    T.s('n', 'কোনো জোড়াই মিললো না।'); return [];
  } });

D('two-sum', { ch: 1, t: 'Two Sum — খাতায় লিখে রাখা', fn: 'twoSum', big: ['O(n)', 'O(n)'], lc: 'two-sum',
  story: '📒 এবার বুদ্ধি করি। একেকটা জিনিস দেখার সময় ভাবো: “আমার আর কত লাগবে?” যেগুলো আগে দেখেছ সেগুলো একটা **খাতায়** লিখে রাখো। লাগবে এমন সংখ্যাটা খাতায় থাকলেই কাজ শেষ!',
  tip: '“আমার কাকে দরকার?” → `target - এখনকারটা`। তাকে আগে দেখেছি কি না, খাতা (Map) এক লাফে বলে দেয়।',
  code: `function twoSum(nums, target) {
  const seen = new Map(); //@m
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i]; //@need
    if (seen.has(need)) { //@q
      return [seen.get(need), i]; //@r
    }
    seen.set(nums[i], i); //@set
  }
  return []; //@n
}`, in: { nums: [3, 8, 11, 2, 7], target: 9 },
  go(T, { nums, target }) {
    const seen = new Map(); let i = 0, need, c = {}, mk = {};
    T.show(() => ({ i, need, target }), () => [Arr('a', nums, { c, p: { i } }), Dict('m', seen, { label: 'খাতা seen: সংখ্যা → জায়গা', c: mk })]);
    T.s('m', 'একটা খালি খাতা খুললাম। এখানে লিখবো: কোন সংখ্যা কোথায় দেখেছি।');
    for (i = 0; i < nums.length; i++) {
      need = target - nums[i]; c = { [i]: 'on' }; mk = {};
      T.s('need', `এখন হাতে **${nums[i]}**। ${target} বানাতে আর লাগবে ${target} − ${nums[i]} = **${need}**।`);
      const ok = seen.has(need); if (ok) mk = { [need]: 'ok' };
      T.ask(`খাতায় কি ${need} আছে?`, ['আছে', 'নেই'], ok ? 0 : 1);
      T.s('q', ok ? `খাতায় **${need}** আছে! আগেই দেখেছিলাম।` : `খাতায় ${need} নেই।`);
      if (ok) { const r = [seen.get(need), i]; c = { [r[0]]: 'ok', [i]: 'ok' }; T.s('r', `উত্তর **[${r}]**। একবার হাঁটাতেই কাজ শেষ! 🎉`); return r; }
      seen.set(nums[i], i); mk = { [nums[i]]: 'on' }; T.s('set', `${nums[i]} কে খাতায় লিখে রাখি, পরে কারো কাজে লাগতে পারে।`);
    }
    T.s('n', 'শেষ পর্যন্ত গেলাম, জোড়া নেই।'); return [];
  } });

D('big-race', { ch: 2, t: 'Big-O দৌড়: কে কত ধাপ নেয়?', fn: 'stepsFor', big: ['চারটার তুলনা', ''],
  story: '🏁 চার বন্ধু একই কাজ করছে। কাজ (n) যত বাড়ে, কার কষ্ট কত বাড়ে? Big-O ঠিক এটাই মাপে। ঘড়ির সময় নয়, **ধাপ কীভাবে বাড়ে** সেটা।',
  tip: 'n দ্বিগুণ হলে: O(1) একই থাকে, O(log n) মাত্র ১ বাড়ে, O(n) দ্বিগুণ হয়, O(n²) **চারগুণ** হয়।',
  code: `function stepsFor(n) {
  const one  = 1;                        // O(1) //@a
  const log  = Math.ceil(Math.log2(n));  // O(log n) //@b
  const line = n;                        // O(n) //@c
  const sq   = n * n;                    // O(n²) //@d
  return [one, log, line, sq]; //@r
}`, in: { n: 16 }, fix: (i) => (i.n < 2 || i.n > 64) && 'n ২ থেকে ৬৪ এর মধ্যে দাও।',
  go(T, { n }) {
    const nm = ['O(1)', 'O(log n)', 'O(n)', 'O(n²)']; let v = [1, 1, 1, 1], k = 2, c = {};
    T.show(() => ({ n: k }), () => [Arr('a', v, { bars: true, il: nm, cw: 110, c, label: `n = ${k} হলে ধাপ লাগে` })]);
    for (k = 2; ; k = Math.min(n, k * 2)) {
      v = [1, Math.ceil(Math.log2(k)), k, k * k];
      c = { 0: 'ok' }; if (k === 2) T.s('a', 'O(1): যেমন তাকের প্রথম বইটা নেওয়া। বই যতই থাকুক, **এক** ধাপ।');
      c = { 1: 'ok' }; T.s('b', `n=${k}: O(log n) প্রতিবার অর্ধেক বাদ দেয়, লাগে মাত্র **${v[1]}** ধাপ।`);
      c = { 2: 'on' }; T.s('c', `n=${k}: O(n) সবাইকে একবার করে দেখে, **${k}** ধাপ।`);
      c = { 3: 'no' }; T.s('d', `n=${k}: O(n²) সবাইকে সবার সাথে মেলায়, **${k * k}** ধাপ! 😰`);
      if (k === n) break;
    }
    T.s('r', `n=${n} তেই এত তফাত। ১০ লাখ হলে O(log n) ≈ ২০ ধাপ, আর O(n²) = ১০ লাখ × ১০ লাখ!`); return v;
  } });

D('sum-n', { ch: 2, t: 'O(1) বনাম O(n): একটা দেখা, সবগুলো দেখা', fn: 'sum', big: ['O(n)', 'O(1)'],
  story: '🍬 প্রথম বয়ামে কয়টা চকলেট আছে? একবার তাকালেই হয়: O(1)। সব বয়াম মিলিয়ে কয়টা? প্রতিটা বয়াম একবার করে গুনতে হবে: O(n)।',
  tip: 'একটা লুপ, প্রতিটা জিনিস একবার = O(n)।',
  code: `function sum(arr) {
  let s = 0; //@a
  for (const x of arr)
    s += x; //@b
  return s; //@r
}`, in: { arr: [4, 2, 7, 1, 5] },
  go(T, { arr }) {
    let s = 0, i = -1; T.show(() => ({ s, x: arr[i], 'ধাপ': i + 1 }), () => [Arr('a', arr, { c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Txt('t', `যোগফল = ${s}`)]);
    T.s('a', 'শুরুতে যোগফল শূন্য।'); for (i = 0; i < arr.length; i++) { s += arr[i]; T.s('b', `${arr[i]} যোগ করলাম, এখন **${s}**।`); }
    T.s('r', `${bn(arr.length)}টা বয়াম, ${bn(arr.length)}টা ধাপ। তাই O(n)।`); return s;
  } });

D('dup-slow', { ch: 2, t: 'O(n²): সবার সাথে সবার হ্যান্ডশেক', fn: 'hasDuplicateSlow', big: ['O(n²)', 'O(1)'], lc: 'contains-duplicate',
  story: '🤝 ক্লাসে কারো রোল কি দুইবার এসেছে? প্রতিজন যদি বাকি সবার সাথে রোল মেলায়, তাহলে হ্যান্ডশেকের সংখ্যা হুহু করে বাড়ে।',
  tip: 'লুপের ভেতরে লুপ দেখলেই সন্দেহ করো: O(n²)। ছকটা দেখো, ত্রিভুজের মতো ভরছে।',
  code: `function hasDuplicateSlow(arr) {
  for (let i = 0; i < arr.length; i++)
    for (let j = i + 1; j < arr.length; j++)
      if (arr[i] === arr[j]) //@c
        return true; //@y
  return false; //@n
}`, in: { arr: [5, 1, 4, 2, 1] }, max: 8,
  go(T, { arr }) {
    let i, j, n = 0; const g = arr.map(() => arr.map(() => '')), c = {};
    T.show(() => ({ i, j, 'মিলানো হয়েছে': n }), () => [Arr('a', arr, { c: { [i]: 'a', [j]: 'on' }, p: { i, j } }), Grid('g', g, { ch: arr, rh: arr, cell: 34, c: (r, q) => r === i && q === j ? (arr[i] === arr[j] ? 'ok' : 'on') : g[r][q] ? 'a' : 'dim' })]);
    for (i = 0; i < arr.length; i++) for (j = i + 1; j < arr.length; j++) {
      n++; g[i][j] = '✓'; T.s('c', `${arr[i]} আর ${arr[j]} কি সমান? ${arr[i] === arr[j] ? '**হ্যাঁ!**' : 'না।'} (${bn(n)} নম্বর মিলানো)`);
      if (arr[i] === arr[j]) { T.s('y', 'ডুপ্লিকেট পেয়ে গেছি, থামলাম।'); return true; }
    }
    T.s('n', `সব মিলানো শেষ: ${bn(n)} বার। ডুপ্লিকেট নেই।`); return false;
  } });

D('halving', { ch: 2, t: 'O(log n): কাগজ অর্ধেক করা', fn: 'countHalvings', big: ['O(log n)', 'O(1)'],
  story: '📄 একটা লম্বা কাগজ বারবার অর্ধেক করে কাটো। কয়বার কাটলে ১ সেমি থাকবে? অবাক করা কম! এটাই log n।',
  tip: 'প্রতি ধাপে সমস্যা **অর্ধেক** হলে O(log n)। ১০ লাখও মাত্র ২০ বারে শেষ।',
  code: `function countHalvings(n) {
  let c = 0; //@a
  while (n > 1) {
    n = Math.floor(n / 2); //@h
    c++;
  }
  return c; //@r
}`, in: { n: 40 }, fix: (i) => (i.n < 1 || i.n > 5000) && 'n ১ থেকে ৫০০০ এর মধ্যে দাও।',
  go(T, { n }) {
    const h = [n], st = n; let c = 0; T.show(() => ({ n, c }), () => [Grid('p', h.map(() => [''])), Txt('t', `n = ${n}`)]);
    T.show(() => ({ n, c }), () => [{ id: 'p', w: 480, h: h.length * 30 + 6, p: h.map((v, i) => box('b' + i, (Math.max(26, (v / st) * 440) - 440) / 2, i * 30 + 16, Math.max(26, (v / st) * 440), 25, v, i === h.length - 1 ? 'on' : 'dimb', { fs: 14, r: 5 })) }]);
    T.s('a', `কাগজটা ${n} সেমি লম্বা।`);
    while (n > 1) { n = Math.floor(n / 2); c++; h.push(n); T.s('h', `অর্ধেক করলাম, থাকলো **${n}**। কাটা হলো ${bn(c)} বার।`); }
    T.s('r', `${st} থেকে ১ এ আসতে মাত্র **${bn(c)}** বার!`); return c;
  } });

D('array-insert', { ch: 3, t: 'Array-র মাঝখানে ঢোকানো', fn: 'insertAt', big: ['O(n)', 'O(1)'],
  story: '🎬 সিনেমা হলের এক সারিতে সবাই পাশাপাশি বসে আছে। ৫ নম্বর সিটে কে, সাথে সাথে বলা যায় (O(1))। কিন্তু মাঝে নতুন কেউ বসতে চাইলে ডানের **সবাইকে** এক সিট করে সরতে হবে।',
  tip: '`a[i]` পড়া O(1)। মাঝে ঢোকানো বা মোছা O(n), কারণ বাকিদের সরাতে হয়।',
  code: `function insertAt(a, pos, x) {
  for (let i = a.length; i > pos; i--) //@l
    a[i] = a[i - 1]; // ডানে এক ঘর সরাও //@m
  a[pos] = x; //@p
  return a; //@r
}`, in: { a: [10, 20, 30, 40, 50], pos: 2, x: 25 }, fix: (i) => (i.pos < 0 || i.pos > i.a.length) && 'pos অ্যারের ভেতরে হতে হবে।',
  go(T, { a, pos, x }) {
    let i = a.length, c = {}; const n = a.length, keys = a.map((_, q) => 'k' + q); const v = a.slice(); v.push('');
    keys.push('hole'); T.show(() => ({ i, pos, x }), () => [Arr('a', v, { keys, c, p: { i, pos } })]);
    c = { [n]: 'ghost' }; T.s('l', `${x} কে বসাতে হবে ${pos} নম্বর ঘরে। সবার শেষে একটা ফাঁকা ঘর আছে।`);
    for (i = n; i > pos; i--) { [v[i], v[i - 1]] = [v[i - 1], v[i]]; [keys[i], keys[i - 1]] = [keys[i - 1], keys[i]]; c = { [i]: 'on', [i - 1]: 'ghost' }; T.s('m', `**${v[i]}** এক ঘর ডানে সরলো। ফাঁকা ঘরটা বামে এলো।`); }
    v[pos] = x; c = { [pos]: 'ok' }; T.s('p', `জায়গা তৈরি! **${x}** বসে গেলো।`); T.s('r', `${bn(n - pos)} জনকে সরতে হলো। সামনে ঢোকালে সবাইকেই সরতে হতো।`); return v;
  } });

D('move-zeroes', { ch: 3, t: 'Move Zeroes: পড়া আর লেখার দুই আঙুল', fn: 'moveZeroes', big: ['O(n)', 'O(1)'], lc: 'move-zeroes',
  story: '🧹 তাকের খালি বাক্সগুলো (0) সব শেষে পাঠাতে হবে, বাকিদের ক্রম ঠিক রেখে। এক আঙুল (r) **পড়ে** যায়, আরেক আঙুল (w) বলে পরেরটা **কোথায় লিখবো**।',
  tip: 'r সবসময় দৌড়ায়, w শুধু কাজের জিনিস পেলে এগোয়।',
  code: `function moveZeroes(nums) {
  let w = 0; //@a
  for (let r = 0; r < nums.length; r++)
    if (nums[r] !== 0) //@c
      nums[w++] = nums[r]; //@w
  while (w < nums.length)
    nums[w++] = 0; //@z
  return nums; //@e
}`, in: { nums: [0, 1, 0, 3, 12] },
  go(T, { nums }) {
    let w = 0, r = 0, c = {}; T.show(() => ({ r, w }), () => [Arr('a', nums, { c, p: { r, w } })]);
    T.s('a', 'দুই আঙুলই শুরুতে। r পড়বে, w লিখবে।');
    for (r = 0; r < nums.length; r++) {
      c = { [r]: 'on' }; T.s('c', nums[r] !== 0 ? `${nums[r]} শূন্য না, এটা রাখতে হবে।` : '0 পেলাম, একে পাত্তা দিই না। শুধু r এগোবে।');
      if (nums[r] !== 0) { const at = w; nums[w++] = nums[r]; c = { [at]: 'ok' }; T.s('w', `**${nums[at]}** কে ${at} নম্বর ঘরে লিখলাম, w এক ঘর এগোলো।`); }
    }
    while (w < nums.length) { nums[w] = 0; c = { [w]: 'a' }; w++; T.s('z', 'বাকি ঘরগুলোতে 0 বসাই।'); }
    c = {}; T.s('e', `শেষ: [${nums}]। নতুন কোনো অ্যারে লাগেনি!`); return nums;
  } });

D('anagram', { ch: 3, t: 'Anagram: অক্ষর গোনা', fn: 'isAnagram', big: ['O(n)', 'O(1)'], lc: 'valid-anagram',
  story: '🔤 “rat” এর অক্ষর নেড়েচেড়ে কি “tar” হয়? একটা দাঁড়িপাল্লা ভাবো: প্রথম শব্দের অক্ষর +১, দ্বিতীয়টার −১। শেষে সব **শূন্য** হলে সমান।',
  tip: 'এক হাতে যোগ, এক হাতে বিয়োগ। সব শূন্য = একই অক্ষর।',
  code: `function isAnagram(s, t) {
  if (s.length !== t.length) return false; //@l
  const cnt = new Array(26).fill(0); //@a
  for (let i = 0; i < s.length; i++) {
    cnt[s.charCodeAt(i) - 97]++; //@p
    cnt[t.charCodeAt(i) - 97]--; //@m
  }
  return cnt.every((c) => c === 0); //@r
}`, in: { s: 'listen', t: 'silent' }, fix: (i) => !/^[a-z]+$/.test(i.s + i.t) && 'শুধু ছোট হাতের ইংরেজি অক্ষর দাও।',
  go(T, { s, t }) {
    const L = [...new Set(s + t)].sort(), cnt = {}; L.forEach((c) => cnt[c] = 0); let i = -1, hi = {};
    T.show(() => ({ i: i < 0 ? undefined : i }), () => [Arr('s', [...s], { c: { [i]: 'ok' }, idx: false, label: 's' }), Arr('t', [...t], { c: { [i]: 'no' }, idx: false, label: 't' }), Arr('c', L.map((c) => cnt[c]), { il: L, c: hi, label: 'cnt (শুধু দরকারি অক্ষরগুলো দেখাচ্ছি)' })]);
    if (s.length !== t.length) { T.s('l', 'দৈর্ঘ্যই আলাদা, তাই মিলবে না।'); return false; } T.s('l', 'দৈর্ঘ্য সমান, তাহলে গোনা যাক।');
    T.s('a', 'সব অক্ষরের হিসাব শূন্য দিয়ে শুরু।');
    for (i = 0; i < s.length; i++) { cnt[s[i]]++; hi = { [L.indexOf(s[i])]: 'ok' }; T.s('p', `s থেকে “${s[i]}”: **+১**`); cnt[t[i]]--; hi = { [L.indexOf(t[i])]: 'no' }; T.s('m', `t থেকে “${t[i]}”: **−১**`); }
    const ok = L.every((c) => cnt[c] === 0); hi = (q) => cnt[L[q]] === 0 ? 'ok' : 'no'; i = -1; T.s('r', ok ? 'সব শূন্য! পাল্লা সমান, এরা anagram। 🎉' : 'কিছু শূন্য হয়নি, তাই anagram না।'); return ok;
  } });

D('max-profit', { ch: 3, t: 'শেয়ার কেনাবেচা: সবচেয়ে কম দাম মনে রাখা', fn: 'maxProfit', big: ['O(n)', 'O(1)'], lc: 'best-time-to-buy-and-sell-stock',
  story: '📈 আমের দাম রোজ ওঠানামা করে। একদিন কিনে পরে একদিন বেচবে। প্রতিদিন নিজেকে জিজ্ঞেস করো: “আগের **সবচেয়ে কম** দামে কিনে আজ বেচলে কত লাভ?”',
  tip: 'পেছনে তাকাতে হয় না। শুধু “এ পর্যন্ত সবচেয়ে কম” মনে রাখলেই চলে।',
  code: `function maxProfit(prices) {
  let minP = Infinity, best = 0; //@a
  for (const p of prices) {
    minP = Math.min(minP, p); //@m
    best = Math.max(best, p - minP); //@b
  }
  return best; //@r
}`, in: { prices: [7, 1, 5, 3, 6, 4] }, fix: (i) => i.prices.some((x) => x < 0) && 'দাম ঋণাত্মক হয় না।',
  go(T, { prices }) {
    let m = Infinity, best = 0, i = -1, mi = -1, bi = [];
    T.show(() => ({ p: prices[i], minP: m, best }), () => [Arr('a', prices, { bars: true, il: prices.map((_, q) => 'দিন ' + bn(q + 1)), c: (q) => bi.includes(q) && i >= prices.length ? 'ok' : q === mi ? 'a' : q === i ? 'on' : '' })]);
    T.s('a', 'এখনো কিছু দেখিনি। লাভ শূন্য।');
    for (i = 0; i < prices.length; i++) {
      const p = prices[i], nw = p < m; if (nw) { m = p; mi = i; } T.s('m', nw ? `আজ দাম ${p}, এটাই এ পর্যন্ত **সবচেয়ে কম**!` : `আজ ${p}, সবচেয়ে কম এখনো ${m}।`);
      const g = p - m, up = g > best; if (up) { best = g; bi = [mi, i]; } T.s('b', `আজ বেচলে লাভ ${p} − ${m} = ${g}। ${up ? '**নতুন রেকর্ড!**' : `রেকর্ড ${best} ই থাকলো।`}`);
    }
    mi = -1; T.s('r', `সবচেয়ে বেশি লাভ **${best}**।`); return best;
  } });

D('kadane', { ch: 3, t: 'Kadane: সবচেয়ে বড় যোগফলের টুকরা', fn: 'maxSubArray', big: ['O(n)', 'O(1)'], lc: 'maximum-subarray',
  story: '🎒 রাস্তায় হাঁটছ, কোথাও টাকা পাচ্ছ, কোথাও হারাচ্ছ। ব্যাগে যদি **ঋণ** (মাইনাস) জমে যায়, পুরনো ব্যাগ ফেলে নতুন করে শুরু করাই ভালো।',
  tip: '“আগেরটার সাথে চলবো, নাকি এখান থেকে নতুন শুরু করবো?” যেটা বড় সেটাই।',
  code: `function maxSubArray(nums) {
  let cur = nums[0], best = nums[0]; //@a
  for (let i = 1; i < nums.length; i++) {
    cur = Math.max(nums[i], cur + nums[i]); //@c
    best = Math.max(best, cur); //@b
  }
  return best; //@r
}`, in: { nums: [-2, 1, -3, 4, -1, 2, 1, -5, 4] }, min: 1,
  go(T, { nums }) {
    let cur = nums[0], best = cur, i = 0, st = 0, b = [0, 0], end = false;
    T.show(() => ({ i, cur, best }), () => [Arr('a', nums, { win: end ? b : [st, i], c: (q) => end ? (q >= b[0] && q <= b[1] ? 'ok' : 'dim') : q === i ? 'on' : '', p: end ? {} : { i } }), Txt('t', `ব্যাগে: ${cur}    রেকর্ড: ${best}`)]);
    T.s('a', `প্রথমটা দিয়ে শুরু: ব্যাগে ${cur}।`);
    for (i = 1; i < nums.length; i++) {
      const j = cur + nums[i], f = nums[i] > j; if (f) st = i; T.ask(`ব্যাগে ${cur}, সামনে ${nums[i]}। কী করবে?`, ['সাথে নিয়ে চলবো', 'ফেলে নতুন শুরু'], f ? 1 : 0); cur = Math.max(nums[i], j);
      T.s('c', f ? `ব্যাগ মাইনাসে ছিল, ফেলে দিলাম। **${nums[i]}** থেকে নতুন শুরু।` : `সাথে নিলাম: ব্যাগে এখন **${cur}**।`);
      if (cur > best) { best = cur; b = [st, i]; T.s('b', `নতুন রেকর্ড **${best}**! 🏆`); }
    }
    end = true; i = nums.length - 1; T.s('r', `সেরা টুকরার যোগফল **${best}**।`); return best;
  } });

D('spiral', { ch: 3, t: 'Spiral Matrix: ছকে ঘুরে ঘুরে হাঁটা', fn: 'spiralOrder', big: ['O(R·C)', 'O(1)'], lc: 'spiral-matrix',
  story: '🐌 শামুকের খোলের মতো বাইরে থেকে ভেতরে ঘুরে হাঁটো: ডানে → নিচে → বামে → উপরে। প্রতিটা দেয়াল ছোঁয়ার পর দেয়ালটা এক ঘর **ভেতরে** সরে আসে।',
  tip: 'চারটা দেয়াল (top, bottom, left, right)। একপাশ শেষ হলে সেই দেয়াল ভেতরে আনো।',
  code: `function spiralOrder(m) {
  const out = [];
  let top = 0, bot = m.length - 1, left = 0, right = m[0].length - 1; //@a
  while (top <= bot && left <= right) {
    for (let c = left; c <= right; c++) out.push(m[top][c]); //@r
    top++;
    for (let r = top; r <= bot; r++) out.push(m[r][right]); //@d
    right--;
    if (top <= bot) {
      for (let c = right; c >= left; c--) out.push(m[bot][c]); //@l
      bot--;
    }
    if (left <= right) {
      for (let r = bot; r >= top; r--) out.push(m[r][left]); //@u
      left++;
    }
  }
  return out; //@e
}`, in: { m: [[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]] },
  go(T, { m }) {
    const out = [], sn = new Set(); let top = 0, bot = m.length - 1, left = 0, right = m[0].length - 1, cur;
    T.show(() => ({ top, bot, left, right }), () => [Grid('g', m, { c: (r, c) => cur === r + ',' + c ? 'on' : sn.has(r + ',' + c) ? 'dim' : '' }), Arr('o', out, { label: 'out', idx: false, slots: m.length * m[0].length })]);
    const v = (r, c, tag, w) => { cur = r + ',' + c; sn.add(cur); out.push(m[r][c]); T.s(tag, `${w} যাচ্ছি: **${m[r][c]}**`); };
    T.s('a', 'চার দেয়াল ঠিক করলাম।');
    while (top <= bot && left <= right) {
      for (let c = left; c <= right; c++) v(top, c, 'r', '➡️ ডানে'); top++;
      for (let r = top; r <= bot; r++) v(r, right, 'd', '⬇️ নিচে'); right--;
      if (top <= bot) { for (let c = right; c >= left; c--) v(bot, c, 'l', '⬅️ বামে'); bot--; }
      if (left <= right) { for (let r = bot; r >= top; r--) v(r, left, 'u', '⬆️ উপরে'); left++; }
    }
    cur = ''; T.s('e', 'দেয়ালগুলো মিলে গেছে, সব ঘর দেখা শেষ!'); return out;
  } });

D('hash-buckets', { ch: 4, t: 'Hash Map ভেতরে কীভাবে কাজ করে', fn: 'buildMap', big: ['O(1) গড়ে', 'O(n)'],
  story: '🗄️ হাজারটা চিঠি খুঁজতে সময় লাগে। কিন্তু যদি একটা **জাদুর নিয়ম** নাম দেখেই বলে দেয় “৩ নম্বর ড্রয়ার”? তাহলে সোজা সেই ড্রয়ার খুললেই হয়! নিয়মটার নাম hash function।',
  tip: 'key → hash → ড্রয়ার নম্বর। একই ড্রয়ারে দুজন পড়লে সেটা collision, তখন ওই ড্রয়ারের ভেতরে পাশাপাশি থাকে।',
  code: `function buildMap(words, size) {
  const buckets = Array.from({ length: size }, () => []); //@a
  for (const w of words) {
    let h = 0;
    for (const c of w) h += c.charCodeAt(0) - 96; // a=1, b=2 … //@h
    const i = h % size; //@m
    buckets[i].push(w); //@p
  }
  return buckets; //@r
}`, in: { words: ['cat', 'dog', 'ant', 'bee', 'cow'], size: 5 }, fix: (i) => (i.size < 1 || i.size > 8 || i.words.some((w) => !/^[a-z]{1,7}$/.test(w))) && 'size ১–৮, আর শব্দ ছোট হাতের ইংরেজিতে দাও।',
  go(T, { words, size }) {
    const b = Array.from({ length: size }, () => []); let w, h, i;
    T.show(() => ({ w, h, i }), () => [Arr('w', words, { idx: false, c: (q) => words[q] === w ? 'on' : '' }), Row(...b.map((x, q) => Stk('b' + q, x, { cap: 3, w: 78, label: 'ড্রয়ার ' + bn(q), c: () => q === i ? 'ok' : 'a' })))]);
    T.s('a', `${bn(size)}টা খালি ড্রয়ার বানালাম।`);
    for (w of words) {
      i = undefined; h = [...w].reduce((s, c) => s + c.charCodeAt(0) - 96, 0); T.s('h', `“${w}” এর অক্ষরের নম্বর যোগ: ${[...w].map((c) => c + '=' + (c.charCodeAt(0) - 96)).join(', ')} → **${h}**`);
      const j = h % size; T.s('m', `${h} কে ${size} দিয়ে ভাগ করলে ভাগশেষ **${j}**। মানে ${bn(j)} নম্বর ড্রয়ার।`); i = j; b[j].push(w);
      T.s('p', b[j].length > 1 ? `ড্রয়ার ${bn(j)} এ আগেই কেউ আছে। এটাই **collision**! পাশেই রাখি।` : `“${w}” ড্রয়ার ${bn(j)} এ রাখলাম।`);
    }
    w = undefined; T.s('r', 'এখন কাউকে খুঁজতে হলে নামের hash বের করো, আর সোজা সেই ড্রয়ারে যাও। বাকিগুলো দেখতেই হবে না!'); return b;
  } });

D('contains-dup', { ch: 4, t: 'Set: আগে দেখেছি?', fn: 'containsDuplicate', big: ['O(n)', 'O(n)'], lc: 'contains-duplicate',
  story: '🎟️ অনুষ্ঠানের গেটে দারোয়ান সবার টিকিট নম্বর লিখে রাখে। একই নম্বর আবার এলে সাথে সাথে ধরে ফেলে।',
  tip: '“আগে দেখেছি কি না” প্রশ্ন মানেই **Set**।',
  code: `function containsDuplicate(nums) {
  const seen = new Set(); //@a
  for (const x of nums) {
    if (seen.has(x)) return true; //@c
    seen.add(x); //@p
  }
  return false; //@r
}`, in: { nums: [4, 7, 1, 9, 7, 3] },
  go(T, { nums }) {
    const seen = new Set(); let i = -1, c = {}; T.show(() => ({ x: nums[i] }), () => [Arr('a', nums, { c: { [i]: 'on' }, p: { x: i } }), Dict('s', seen, { label: 'seen (দেখা টিকিট)', c })]);
    T.s('a', 'খাতা খালি।');
    for (i = 0; i < nums.length; i++) { const x = nums[i], h = seen.has(x); c = h ? { [x]: 'no' } : {}; T.ask(`${x} কি আগে এসেছিল?`, ['হ্যাঁ', 'না'], h ? 0 : 1); T.s('c', h ? `**${x}** আগেই আছে! ডুপ্লিকেট ধরা পড়লো।` : `${x} নতুন।`); if (h) return true; seen.add(x); c = { [x]: 'on' }; T.s('p', `${x} লিখে রাখলাম।`); }
    T.s('r', 'সবাই আলাদা।'); return false;
  } });

D('first-uniq', { ch: 4, t: 'প্রথম একলা অক্ষর', fn: 'firstUniqChar', big: ['O(n)', 'O(1)'], lc: 'first-unique-character-in-a-string',
  story: '🗳️ আগে সবাইকে একবার গুনে ফেলো (ভোট গোনা), তারপর লাইনের শুরু থেকে দেখো কার ভোট **ঠিক ১**।',
  tip: 'দুইবার হাঁটো: প্রথমবার শুধু **গোনো** কে কতবার এসেছে, দ্বিতীয়বার **খোঁজো** কার গোনা ঠিক ১। দুইবার হাঁটলেও কাজ বাড়ে লাইনের সমান তালে, তাই এটা O(n)।',
  code: `function firstUniqChar(s) {
  const cnt = new Map();
  for (const c of s)
    cnt.set(c, (cnt.get(c) ?? 0) + 1); //@p
  for (let i = 0; i < s.length; i++)
    if (cnt.get(s[i]) === 1) return i; //@c
  return -1; //@n
}`, in: { s: 'loveleetcode' }, max: 14,
  go(T, { s }) {
    const cnt = new Map(); let i, r = false, hi = {}; T.show(() => ({ i, c: s[i] }), () => [Arr('a', [...s], { c: { [i]: r && cnt.get(s[i]) === 1 ? 'ok' : 'on' }, p: { i } }), Dict('m', cnt, { label: 'cnt: অক্ষর → কয়বার', c: hi })]);
    for (i = 0; i < s.length; i++) { cnt.set(s[i], (cnt.get(s[i]) ?? 0) + 1); hi = { [s[i]]: 'on' }; T.s('p', `“${s[i]}” গুনলাম: এখন ${bn(cnt.get(s[i]))} বার।`); }
    r = true; for (i = 0; i < s.length; i++) { const k = cnt.get(s[i]); hi = { [s[i]]: k === 1 ? 'ok' : 'no' }; T.s('c', k === 1 ? `“${s[i]}” মাত্র **১ বার**! উত্তর ${i}।` : `“${s[i]}” ${bn(k)} বার আছে, একলা না।`); if (k === 1) return i; }
    T.s('n', 'কেউ একলা নেই।'); return -1;
  } });

D('group-anagrams', { ch: 4, t: 'Group Anagrams: একই চাবির বাক্স', fn: 'groupAnagrams', big: ['O(n·k log k)', 'O(n·k)'], lc: 'group-anagrams',
  story: '🧺 মোজা গোছানোর মতো: একই রঙের মোজা এক ঝুড়িতে। এখানে “রঙ” হলো অক্ষরগুলো **সাজিয়ে** লেখা: eat, tea, ate সাজালে সবাই “aet”।',
  tip: 'গ্রুপ করতে হলে এমন একটা **চাবি (key)** বানাও যা একই দলের সবার জন্য একই।',
  code: `function groupAnagrams(strs) {
  const groups = new Map();
  for (const w of strs) {
    const key = [...w].sort().join(""); //@k
    if (!groups.has(key))
      groups.set(key, []); //@n
    groups.get(key).push(w); //@p
  }
  return [...groups.values()]; //@r
}`, in: { strs: ['eat', 'tea', 'tan', 'ate', 'nat', 'bat'] }, max: 8, fix: (i) => new Set(i.strs.map((w) => [...w].sort().join(''))).size > 5 && '৫টার বেশি আলাদা দল হয়ে যাচ্ছে, কম শব্দ দাও।',
  go(T, { strs }) {
    const g = new Map(); let w, key, i; T.show(() => ({ w, key }), () => [Arr('a', strs, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), g.size ? Row(...[...g].map(([k, v]) => Stk('g' + k, v, { cap: 3, w: 80, label: '“' + k + '”', c: () => k === key ? 'ok' : 'a' }))) : Txt('e', 'এখনো কোনো ঝুড়ি নেই', 'say', 16)]);
    for (i = 0; i < strs.length; i++) { w = strs[i]; key = [...w].sort().join(''); T.s('k', `“${w}” এর অক্ষর সাজালে হয় **“${key}”**। এটাই ঝুড়ির নাম।`); if (!g.has(key)) { g.set(key, []); T.s('n', `“${key}” নামে ঝুড়ি নেই, নতুন বানালাম।`); } g.get(key).push(w); T.s('p', `“${w}” কে “${key}” ঝুড়িতে রাখলাম।`); }
    key = null; w = undefined; T.s('r', `মোট ${bn(g.size)}টা দল হলো।`); return [...g.values()];
  } });

D('longest-consecutive', { ch: 4, t: 'পরপর সংখ্যার সবচেয়ে লম্বা ট্রেন', fn: 'longestConsecutive', big: ['O(n)', 'O(n)'], lc: 'longest-consecutive-sequence',
  story: '🚂 সংখ্যাগুলো ট্রেনের বগি। ট্রেন গোনা শুরু করো শুধু **ইঞ্জিন** থেকে, মানে যার আগে কেউ নেই (x−1 নেই)। মাঝের বগি থেকে গুনলে একই কাজ বারবার হবে।',
  tip: 'যার ঠিক আগের সংখ্যাটা (x−1) আছে, সে ইঞ্জিন না, মাঝের বগি। তাকে বাদ দাও। শুধু ইঞ্জিন থেকে গুনলে প্রতিটা বগি একবারই গোনা হয়, তাই O(n²) এর কাজ নেমে আসে O(n) এ।',
  code: `function longestConsecutive(nums) {
  const set = new Set(nums); //@a
  let best = 0;
  for (const x of set) {
    if (set.has(x - 1)) continue; // ইঞ্জিন না //@s
    let len = 1; //@e
    while (set.has(x + len)) len++; //@w
    best = Math.max(best, len); //@b
  }
  return best; //@r
}`, in: { nums: [100, 4, 200, 1, 3, 2] },
  go(T, { nums }) {
    const set = new Set(nums); let best = 0, x, len, hi = {}; T.show(() => ({ x, len, best }), () => [Dict('s', set, { label: 'set (সব বগি)', c: hi }), len ? Arr('t', Array.from({ length: len }, (_, i) => x + i), { idx: false, c: () => 'ok', label: '🚂 ট্রেন' }) : Txt('t', '🚂 …')]);
    T.s('a', 'সব সংখ্যা Set এ রাখলাম, যাতে “আছে কি না” এক লাফে জানা যায়।');
    for (x of set) {
      len = undefined; if (set.has(x - 1)) { hi = { [x]: 'on', [x - 1]: 'no' }; T.s('s', `${x} এর আগে ${x - 1} আছে। তাই ${x} ইঞ্জিন না, বাদ।`); continue; }
      len = 1; hi = { [x]: 'ok' }; T.s('e', `${x - 1} নেই, তাই **${x}** একটা ইঞ্জিন!`);
      while (set.has(x + len)) { hi[x + len] = 'ok'; len++; T.s('w', `${x + len - 1} আছে, বগি জুড়লো। লম্বা ${bn(len)}।`); }
      best = Math.max(best, len); T.s('b', `${x + len} নেই, ট্রেন শেষ। রেকর্ড **${bn(best)}**।`);
    }
    T.s('r', `সবচেয়ে লম্বা ট্রেন ${bn(best)} বগির।`); return best;
  } });
