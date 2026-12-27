/* চ্যাপ্টার ১–৪ : সমস্যা ভাঙা, Big-O, Array, Hash Map */
D('two-sum-slow', { ch: 1, t: 'Two Sum — সব জোড়া পরীক্ষা', fn: 'twoSumSlow', big: ['O(n²)', 'O(1)'], lc: 'two-sum',
  story: '🛒 পকেটে ঠিক ৯ টাকা। দোকান থেকে **দুইটা** জিনিস কিনে টাকাটা পুরো শেষ করতে চাও, এক টাকাও যেন না বাঁচে। কোন দুইটা? সবচেয়ে সোজা উপায় হলো প্রথম জিনিসটা হাতে নিয়ে বাকি সবগুলোর সাথে দাম মিলিয়ে দেখা। না মিললে দ্বিতীয়টা হাতে নিয়ে আবার শুরু।',
  tip: 'সব জোড়া মিলিয়ে দেখলে উত্তর বাদ পড়ার ভয় নেই, কিন্তু সময় লাগে অনেক: ১০০টা জিনিসে প্রায় ৫ হাজার বার, ১০০০টায় প্রায় ৫ লাখ বার। ইন্টারভিউতে আগে এই সোজা সমাধানটাই বলো, তারপর বলো কোথায় সময় নষ্ট হচ্ছে।',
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
  story: '📒 আগের উপায়ে একই জিনিসের দাম বারবার দেখতে হচ্ছিল। এবার প্রশ্নটা উল্টে দাও। ৩ টাকার জিনিস হাতে নিয়ে ভাবো: “৯ হতে আর ৬ লাগবে। ৬ কি আগে দেখেছি?” যা যা দেখেছ তা একটা **খাতায়** লেখা থাকলে উত্তর সাথে সাথে পাবে, পেছনে ফিরে খুঁজতে হবে না।',
  tip: 'জোড়া খোঁজার বদলে খোঁজো **যেটা কম পড়ছে**: `target - এখনকারটা`। খাতাটা হলো Map, সে এক ধাপে বলে দেয় সংখ্যাটা আগে এসেছে কি না। একটু বাড়তি জায়গা খরচ করে অনেকটা সময় বাঁচানো, এই লেনদেনটা সামনে বারবার দেখবে।',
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
  story: '🏁 তোমার অ্যাপ ১০০ জন ইউজারে দারুণ চলে, ১ লাখ জনে গিয়ে বসে পড়ে। কেন? কারণ কাজ (n) বাড়লে সব কোডের কষ্ট সমান তালে বাড়ে না। Big-O বলে দেয় **কাজ বাড়লে ধাপ কী হারে বাড়বে**। সেকেন্ড গোনে না, কারণ সেকেন্ড তো কম্পিউটার ভেদে বদলায়।',
  tip: 'কোনো কোড বুঝতে একটাই প্রশ্ন করো: কাজ দ্বিগুণ হলে ধাপ কত হবে? O(1) একই থাকে, O(log n) মাত্র ১ বাড়ে, O(n) দ্বিগুণ হয়, আর O(n²) হয় **চারগুণ**। ছোট তালিকায় সবাই দ্রুত, আসল পার্থক্য ধরা পড়ে তালিকা বড় হলে।',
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
  story: '🍬 দোকানে সারি সারি চকলেটের বয়াম। “প্রথম বয়ামে কয়টা?” একবার তাকিয়েই বলা যায়, দোকানে ১০টা বয়াম থাকুক বা ১০ হাজার: এটা O(1)। কিন্তু “সব মিলিয়ে কয়টা?” জানতে প্রতিটা বয়াম একবার করে দেখতেই হবে। বয়াম দ্বিগুণ মানে খাটুনিও দ্বিগুণ: এটা O(n)।',
  tip: 'একটা লুপ তালিকার প্রতিটা জিনিস একবার করে ছুঁলে সেটা O(n)। এটা খারাপ কিছু না: সব সংখ্যার যোগফল জানতে হলে প্রতিটা সংখ্যা অন্তত একবার দেখতেই হবে, এর চেয়ে কমে হয় না।',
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
  story: '🤝 ক্লাসে দুজনের রোল এক হয়ে গেছে কি না খুঁজছ। প্রত্যেকে যদি বাকি সবার সাথে রোল মেলায়, ১০ জনে লাগে ৪৫ বার। ১০০ জনে? ৪,৯৫০ বার! মানুষ বাড়লো ১০ গুণ, খাটুনি বাড়লো প্রায় **১০০ গুণ**। O(n²) এভাবেই চুপচাপ বড় হয়।',
  tip: 'একই তালিকার উপর লুপের ভেতরে লুপ দেখলে থামো, এটা সম্ভবত O(n²)। ছবির ছকটা ত্রিভুজের মতো ভরছে, কারণ প্রতিটা জোড়া একবারই দেখা হয়। এই কাজটাই Set দিয়ে O(n) এ হয়, সেটা আসছে Hash Map চ্যাপ্টারে।',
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
  story: '📄 ১ কিলোমিটার লম্বা একটা ফিতা বারবার অর্ধেক করে কাটছ। কয়বার কাটলে ১ মিটারের মতো থাকবে? মাত্র **১০ বার**। ফিতা দ্বিগুণ লম্বা, মানে ২ কিলোমিটার হলে? মাত্র **একবার বেশি**। কাজ দ্বিগুণ হলেও কষ্ট প্রায় একই থাকে, এটাই O(log n) এর মজা।',
  tip: 'প্রতি ধাপে বাকি কাজের **অর্ধেক ফেলে দিতে** পারলে সেটা O(log n)। তাই ১০ লাখ জিনিসও শেষ হয় ২০ ধাপে। অভিধানে শব্দ খোঁজা, ডাটাবেসের index, সুষম গাছে খোঁজা, সবার গতির রহস্য এটাই।',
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
  story: '🎬 সিনেমা হলের এক সারিতে সবাই গায়ে গা লাগিয়ে বসা, একটা সিটও খালি নেই। “৫ নম্বর সিটে কে?” সাথে সাথে বলা যায়। কিন্তু মাঝখানে নতুন একজন বসতে চাইলে তার ডানের **সবাইকে** উঠে এক সিট করে সরতে হবে। Array ও মেমোরিতে ঠিক এভাবেই পাশাপাশি বসে থাকে।',
  tip: 'নম্বর জানা থাকলে `a[i]` পড়া O(1), কারণ ঠিকানাটা হিসাব করেই বের হয়। মাঝখানে ঢোকানো বা মোছা O(n), কারণ বাকিদের সরতে হয়। তাই বড় তালিকায় বারবার শুরুতে `unshift` করলে কোড ধীর হয়, শেষে `push` করলে হয় না।',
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
  story: '🧹 তাকে কিছু বাক্স খালি (0), কিছু ভরা। খালিগুলো সব শেষে পাঠাবে, কিন্তু ভরাগুলোর ক্রম যেন না বদলায়, আর নতুন তাক কেনাও চলবে না। দুইটা আঙুল লাগবে: একটা (r) সামনে হেঁটে সব বাক্স **দেখে**, আরেকটা (w) দাঁড়িয়ে থাকে **পরের ভরা বাক্সটা যেখানে বসবে** সেখানে।',
  tip: 'r প্রতি ধাপে এগোয়, w এগোয় শুধু ভরা বাক্স বসালে। তাই w এর বামে সবসময় গোছানো অংশ থাকে। “নতুন array না বানিয়ে, একই জায়গায় ছেঁকে ফেলো” ধরনের প্রশ্নে এই পড়া-লেখার দুই আঙুলই প্রথমে ভাবো।',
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
  story: '🔤 “rat” এর অক্ষরগুলো নেড়েচেড়ে কি “tar” বানানো যায়? সব রকম সাজিয়ে দেখার দরকার নেই, শুধু জানতে হবে দুই শব্দে **একই অক্ষর সমান সংখ্যায়** আছে কি না। দাঁড়িপাল্লার মতো: প্রথম শব্দের অক্ষরে +১, দ্বিতীয়টার অক্ষরে −১। শেষে পাল্লা সমান, মানে সব শূন্য হলে উত্তর “হ্যাঁ”।',
  tip: 'শব্দ সাজিয়ে মেলালে O(n log n), শুধু গুনলে O(n)। যেখানে জিনিসের **ক্রম জরুরি না, সংখ্যাটা জরুরি**, সেখানে সাজানোর আগে গোনার কথা ভাবো। শুরুতেই দৈর্ঘ্য মিলিয়ে নিলে অনেক সময় গুনতেও হয় না।',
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
  story: '📈 আমের দাম রোজ ওঠানামা করে। একদিন কিনে **পরের** কোনো একদিন বেচবে, সবচেয়ে বেশি লাভ কত? প্রতিদিন সব পুরনো দাম ঘাঁটার দরকার নেই। শুধু জিজ্ঞেস করো: “এ পর্যন্ত যেদিন **সবচেয়ে সস্তা** ছিল, সেদিন কিনে আজ বেচলে কত থাকতো?”',
  tip: 'পুরো অতীত মনে রাখতে হয় না, অতীতের **একটা সারাংশ** (সবচেয়ে কম দাম) রাখলেই চলে। তাতেই দুইটা লুপের কাজ একটা লুপে নেমে আসে। আগে কেনা, পরে বেচা, এই শর্তও নিজে থেকেই ঠিক থাকে, কারণ আমরা বাম থেকে ডানে হাঁটি।',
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
  story: '🎒 রাস্তায় হাঁটছ, কোথাও টাকা কুড়িয়ে পাচ্ছ, কোথাও জরিমানা দিচ্ছ। পরপর কোন অংশটুকু হাঁটলে লাভ সবচেয়ে বেশি? প্রতি মোড়ে ব্যাগটা দেখো। ব্যাগে যদি **ঋণ** (মাইনাস) জমে থাকে, সেটা বয়ে বেড়ালে সামনের লাভও কমবে। ব্যাগটা ফেলে দিয়ে এখান থেকেই নতুন করে শুরু করো।',
  tip: 'প্রতি ধাপে একটাই সিদ্ধান্ত: পুরনো যোগফলের সাথে চলবো, নাকি এখান থেকে নতুন শুরু করবো? যেটা বড়, সেটাই। তবে পথে সেরা যোগফলটা আলাদা করে লিখে রেখো, কারণ সেরা মুহূর্তটা মাঝপথেও আসতে পারে।',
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
  story: '🐌 একটা ছকের সব সংখ্যা শামুকের খোলের মতো ঘুরে ঘুরে পড়তে হবে: ডানে, নিচে, বামে, উপরে, তারপর আরও ভেতরে। কখন মোড় ঘুরবে বুঝবে কীভাবে? ছকের চারপাশে চারটা দেয়াল ভাবো। একটা পাশ পড়া শেষ হলেই সেই দেয়াল **এক ঘর ভেতরে** সরে আসে।',
  tip: 'চারটা দেয়াল রাখো: top, bottom, left, right। এক পাশ পড়া শেষ হলে সেই দেয়াল ভেতরে টানো, আর দেয়ালেরা একে অপরকে পার হয়ে গেলেই থামো। সবচেয়ে বেশি ভুল হয় শেষে এক সারি বা এক কলাম বাকি থাকলে: বামে আর উপরে যাওয়ার আগে আরেকবার দেখে নিও জায়গা আছে কি না।',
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
  story: '🗄️ অফিসে হাজারটা চিঠি, “রিমি” নামেরটা চাই। একটা একটা করে দেখলে দিন শেষ। কিন্তু এমন একটা নিয়ম থাকলে, যেটা নামটা দেখেই হিসাব করে বলে “**৩ নম্বর ড্রয়ার**”? রাখার সময়ও ওই নিয়ম, খোঁজার সময়ও ওই নিয়ম, তাই সোজা ঠিক ড্রয়ারটাই খোলো। এই নিয়মের নাম **hash function**।',
  tip: 'Hash Map খোঁজে না, ঠিকানা **হিসাব করে**, তাই গড়ে O(1)। দুইটা নাম একই ড্রয়ারে পড়লে সেটা collision, তখন ড্রয়ারের ভেতরে একটু খুঁজতে হয়। এক ড্রয়ারে বেশি ভিড় হলে ধীর হয়ে যায়, তাই ভেতরে ভেতরে ড্রয়ারের সংখ্যা বাড়িয়ে নেওয়া হয়।',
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
  story: '🎟️ কনসার্টের গেটে দারোয়ান। একই টিকিট ফটোকপি করে দুজন ঢুকতে চাইছে। দারোয়ান যদি প্রতিবার ভেতরে গিয়ে সবার টিকিট মেলায়, লাইন আর এগোবে না। তার বদলে সে ঢোকা প্রতিটা নম্বর একটা তালিকায় রাখে, যেটা দেখে সাথে সাথে বলা যায়: **“এই নম্বর তো আগেই ঢুকেছে!”**',
  tip: 'প্রশ্নে “আগে কি দেখেছি?” লুকিয়ে থাকলে উত্তর প্রায় সবসময় **Set**। আগের হ্যান্ডশেকের O(n²) কাজটা এখানে O(n) হয়ে গেলো, দাম শুধু একটু বাড়তি জায়গা।',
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
  story: '🗳️ লাইনে অনেকে দাঁড়িয়ে, কারো কারো নাম একই। এমন **প্রথম** জনকে চাই যার নাম আর কারো নেই। প্রথম জনকে দেখেই বলা যায় না সে একা কি না, কারণ তার মিতা লাইনের একদম শেষেও থাকতে পারে। তাই আগে পুরো লাইন একবার গুনে নাও, তারপর শুরু থেকে দেখো কার গোনা **ঠিক ১**।',
  tip: 'এক হাঁটায় না হলে দুইবার হাঁটতে ভয় পেও না: প্রথমবার **গোনো**, দ্বিতীয়বার **খোঁজো**। দুইবার হাঁটা মানে 2n ধাপ, সেটাও O(n)। দ্বিতীয়বার লাইনের ক্রম ধরে হাঁটা হয় বলেই “প্রথম” জনকেই পাওয়া যায়।',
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
  story: '🧺 ধোয়া কাপড়ের স্তূপ থেকে মোজা গোছাচ্ছ: একই রঙের মোজা এক ঝুড়িতে। শব্দের বেলায় “রঙ” কী হবে? eat, tea আর ate এর অক্ষরগুলো সাজালে তিনজনই হয়ে যায় **“aet”**। এটাই ওদের রঙ। এখন শব্দ দেখো, রঙ বের করো, সেই ঝুড়িতে ফেলো। কারো সাথে কাউকে মেলাতে হলো না।',
  tip: 'দলে ভাগ করার প্রশ্নে আসল কাজ একটাই: এমন একটা **চাবি (key)** বানানো, যা একই দলের সবার জন্য হুবহু এক আর অন্য দলের জন্য আলাদা। চাবি পেয়ে গেলে বাকিটা Map এর কাজ।',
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
  story: '🚂 এলোমেলো কিছু সংখ্যা, এদের মধ্যে 1, 2, 3, 4 এর মতো পরপর সবচেয়ে লম্বা ট্রেনটা কত বগির? মাঝের বগি থেকে গোনা শুরু করলে একই ট্রেন বারবার গুনবে। তাই গোনো শুধু **ইঞ্জিন** থেকে। x কি ইঞ্জিন? দেখো তার আগের সংখ্যা x−1 আছে কি না। না থাকলে সে-ই ইঞ্জিন।',
  tip: 'সব সংখ্যা Set এ রাখলে “অমুক আছে?” এক ধাপে জানা যায়। শুধু ইঞ্জিন থেকে গোনা হয় বলে প্রতিটা বগি একবারই গোনা পড়ে। তাই লুপের ভেতরে লুপ থাকলেও এটা O(n)। লুপ কয়টা তা না গুনে **মোট কাজ কতটা** সেটা গুনতে শেখো।',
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
