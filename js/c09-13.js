/* চ্যাপ্টার ৯–১৩ : Sorting, Binary Search, Linked List, Stack, Queue */
const swapper = (a, keys) => (x, y) => { [a[x], a[y]] = [a[y], a[x]]; [keys[x], keys[y]] = [keys[y], keys[x]]; };

D('insertion-sort', { ch: 9, t: 'Insertion Sort: হাতের তাস সাজানো', fn: 'insertionSort', big: ['O(n²)', 'O(1)'],
  story: '🃏 তাস খেলতে বসেছ, একটা একটা করে তাস হাতে আসছে। হাতের তাসগুলো আগেই সাজানো, নতুনটা এলে ডান দিক থেকে দেখো, যেগুলো ওর চেয়ে বড় সেগুলো এক ঘর সরিয়ে ফাঁকে **ঢুকিয়ে** দাও। কেউ শেখায়নি, তবু সবাই এভাবেই তাস সাজায়।',
  tip: 'বাম দিকটা সবসময় সাজানো থাকে, প্রতি ধাপে সেটা এক ঘর বড় হয়। তালিকা প্রায় সাজানো থাকলে দারুণ দ্রুত (O(n)), উল্টো সাজানো থাকলে সবচেয়ে ধীর (O(n²))। ছোট তালিকায় এটা এতই ভালো যে বড় বড় sort ও শেষের ছোট টুকরাগুলো এভাবে সাজায়।',
  code: `function insertionSort(a) {
  for (let i = 1; i < a.length; i++) {
    const x = a[i]; //@x
    let j = i - 1;
    while (j >= 0 && a[j] > x) {
      a[j + 1] = a[j]; //@m
      j--;
    }
    a[j + 1] = x; //@p
  }
  return a; //@r
}`, in: { a: [5, 2, 4, 6, 1, 3] }, max: 10,
  go(T, { a }) {
    const keys = a.map((_, i) => i), sw = swapper(a, keys); let i, j, x, h = -1, end = false; const pos = a.every((v) => v > 0);
    T.show(() => ({ i, j, x }), () => [Arr('a', a, { bars: pos, keys, c: (q) => end ? 'ok' : q === h ? 'on' : i !== undefined && q <= i ? 'a' : '' })]);
    for (i = 1; i < a.length; i++) { x = a[i]; h = i; j = i - 1; T.s('x', `নতুন তাস **${x}** হাতে নিলাম।`); while (j >= 0 && a[j] > x) { const b = a[j]; sw(j, j + 1); h = j; j--; T.s('m', `${b} বড়, তাই ডানে সরলো।`); } T.s('p', j < 0 ? `${x} সবচেয়ে ছোট, একদম সামনে বসলো।` : `${a[j]} আর বড় না, তাই ${x} এখানেই বসবে।`); }
    end = true; T.s('r', 'সব তাস সাজানো! 🎉'); return a;
  } });

D('merge-sort', { ch: 9, t: 'Merge Sort: ভাঙো, তারপর জোড়ো', fn: 'mergeSort', big: ['O(n log n)', 'O(n)'],
  story: '✂️ ৫২টা এলোমেলো তাস সাজানো কঠিন, কিন্তু দুইটা **আগে থেকে সাজানো** গাদা এক করা সহজ। তাই গাদাটা অর্ধেক করো, আবার অর্ধেক, যতক্ষণ না হাতে একটা করে তাস থাকে। একটা তাস তো নিজে থেকেই সাজানো! এবার দুই দুই করে জোড়া লাগাতে লাগাতে উপরে ওঠো।',
  tip: 'আসল কাজ ভাঙায় না, **জোড়ায়**। ভাঙলে log n টা স্তর হয়, প্রতি স্তরে সবাইকে একবার করে ছোঁয়া লাগে, তাই সবসময় O(n log n)। কপাল খারাপ হলেও ধীর হয় না। দাম: জোড়ার জন্য সমান মাপের বাড়তি জায়গা লাগে।',
  code: `function mergeSort(a) {
  if (a.length <= 1) return a; //@b
  const mid = a.length >> 1; //@s
  const L = mergeSort(a.slice(0, mid));
  const R = mergeSort(a.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < L.length && j < R.length)
    out.push(L[i] <= R[j] ? L[i++] : R[j++]); //@m
  return out.concat(L.slice(i), R.slice(j)); //@r
}`, in: { a: [5, 2, 4, 6, 1, 3] }, max: 8,
  go(T, { a }) {
    const rows = [[]]; let act = [0, a.length, 0], its = a.map((v, i) => ({ v, k: i, x: i, d: 0 })), hi = {}; const n = a.length, cw = 62;
    T.show(() => ({}), () => [{ id: 's', w: n * cw + 60, h: 5 * 62, p: [...its.map((q) => box('c' + q.k, (q.x - (n - 1) / 2) * cw, 28 + q.d * 62, 50, 42, q.v, hi[q.k] || (q.x >= act[0] && q.x < act[1] ? 'a' : ''))), box('w', ((act[0] + act[1] - 1) / 2 - (n - 1) / 2) * cw, 28 + act[2] * 62, (act[1] - act[0]) * cw, 54, '', 'win', { z: 0, r: 12 })] }]);
    const at = (lo, hi2) => its.filter((q) => q.x >= lo && q.x < hi2).sort((p, q) => p.x - q.x);
    const go = (lo, h, d) => {
      act = [lo, h, d]; const seg = at(lo, h); hi = {}; if (h - lo <= 1) { if (seg[0]) { hi = { [seg[0].k]: 'ok' }; T.s('b', `একা **${seg[0].v}**, নিজেই সাজানো।`); } return; }
      const m = lo + ((h - lo) >> 1); seg.forEach((q) => q.d = d + 1); act = [lo, h, d + 1]; T.s('s', `[${seg.map((q) => q.v)}] কে দুই ভাগ করি: [${seg.slice(0, m - lo).map((q) => q.v)}] আর [${seg.slice(m - lo).map((q) => q.v)}]।`);
      go(lo, m, d + 1); go(m, h, d + 1); const L = at(lo, m), R = at(m, h); let i = 0, j = 0, o = lo; const total = [...L, ...R]; act = [lo, h, d];
      const tgt = new Map(); const put = (q) => { tgt.set(q, o++); q.d = d; };
      const ord = []; while (i < L.length && j < R.length) { const l = L[i], r = R[j], t = l.v <= r.v ? L[i++] : R[j++]; ord.push([t, `সামনের দুজন ${l.v} আর ${r.v}। ছোট **${t.v}** আগে যাবে।`]); } const rest = [...L.slice(i), ...R.slice(j)];
      ord.forEach(([t, msg]) => { put(t); t.sx = t.x; t.x = tgt.get(t); hi = { [t.k]: 'ok' }; T.s('m', msg); }); rest.forEach((t) => { put(t); t.x = tgt.get(t); }); hi = Object.fromEntries(total.map((q) => [q.k, 'ok'])); T.s('r', `জোড়া লাগলো: **[${at(lo, h).map((q) => q.v)}]**`);
    }; go(0, n, 0); return at(0, n).map((q) => q.v);
  } });

D('quick-sort', { ch: 9, t: 'Quick Sort: নেতা বেছে দুই দল', fn: 'quickSort', big: ['O(n log n) গড়ে', 'O(log n)'],
  story: '🚩 মাঠভর্তি ছেলেমেয়ে, উচ্চতা ধরে সাজাতে হবে। একজনকে নেতা (pivot) বানিয়ে বলো: “এর চেয়ে খাটোরা বামে, লম্বারা ডানে।” দুই পাশ এখনও এলোমেলো, কিন্তু একটা ব্যাপার পাকা হয়ে গেলো: **নেতা তার শেষ জায়গা পেয়ে গেছে**, সে আর নড়বে না। এবার দুই পাশে একই খেলা।',
  tip: 'p দাগটা বলে “এর বামে সবাই নেতার চেয়ে ছোট”। ছোট কাউকে পেলে p এর ঘরে এনে p এক ঘর এগোও। নেতা মাঝামাঝি মানের হলে দুই দল সমান হয়, গড়ে O(n log n)। প্রতিবার সবচেয়ে ছোট বা বড় জন নেতা হলে O(n²)। তাই আসল কোডে নেতা এলোমেলো বাছা হয়; এখানে বোঝার সুবিধার জন্য শেষের জনকে নিলাম।',
  code: `function quickSort(a, lo = 0, hi = a.length - 1) {
  if (lo >= hi) return a; //@b
  const pivot = a[hi]; //@v
  let p = lo;
  for (let i = lo; i < hi; i++)
    if (a[i] < pivot) { //@c
      [a[i], a[p]] = [a[p], a[i]]; //@w
      p++;
    }
  [a[p], a[hi]] = [a[hi], a[p]]; //@e
  quickSort(a, lo, p - 1);
  quickSort(a, p + 1, hi);
  return a; //@r
}`, in: { a: [3, 8, 2, 5, 1, 4] }, max: 10,
  go(T, { a }) {
    const keys = a.map((_, i) => i), sw = swapper(a, keys), done = new Set(); let lo, hi, p, i, pv;
    T.show(() => ({ pivot: pv, i, p }), () => [Arr('a', a, { keys, win: lo === undefined ? null : [lo, hi], c: (q) => done.has(q) ? 'ok' : pv !== undefined && q === hi ? 'b' : q === i ? 'on' : pv !== undefined && q >= lo && q < p ? 'a' : '', p: { p, i } })]);
    const go = (l, h) => { if (l >= h) { if (l === h) { done.add(l); pv = i = p = undefined; lo = hi = l; T.s('b', `একা ${a[l]}, নিজের জায়গায় আছে।`); } return; } lo = l; hi = h; i = undefined; pv = a[h]; p = l; T.s('v', `নেতা (pivot) **${pv}**। ছোটরা বামে আসবে।`);
      for (i = l; i < h; i++) { T.s('c', `${a[i]} ${a[i] < pv ? '<' : '≥'} ${pv}, ${a[i] < pv ? 'ছোট, বাম দলে যাবে।' : 'বড়, থাকুক।'}`); if (a[i] < pv) { const same = i === p; sw(i, p); p++; if (!same) { const ii = i; i = p - 1; T.s('w', 'বদল করে বাম দলে আনলাম।'); i = ii; } } }
      const q = p; i = undefined; sw(p, h); pv = undefined; done.add(q); T.s('e', `নেতা **${a[q]}** দুই দলের মাঝে বসলো। এটাই ওর চূড়ান্ত জায়গা! ✅`); go(l, q - 1); go(q + 1, h); };
    go(0, a.length - 1); lo = p = i = undefined; T.s('r', 'সব নেতা জায়গা পেয়ে গেছে, মানে সাজানো শেষ!'); return a;
  } });

D('counting-sort', { ch: 9, t: 'Counting Sort: শুধু গুনে সাজানো', fn: 'countingSort', big: ['O(n + k)', 'O(k)'],
  story: '🎯 এক লাখ ছাত্রের খাতা, নম্বর ০ থেকে ৯। একজনের সাথে আরেকজনকে মেলানোর দরকারই নেই। দশটা বাক্স নাও, গোনো কতজন ০ পেয়েছে, কতজন ১… তারপর বাক্স ধরে ধরে বের করো: এতগুলো ০, এতগুলো ১। **কাউকে কারো সাথে তুলনা না করেই** সব সাজানো হয়ে গেলো।',
  tip: 'সময় O(n + k), যেখানে k হলো কত রকম মান হতে পারে। বয়স, গ্রেড বা রেটিং এর মতো ছোট পরিসরে এর চেয়ে দ্রুত কিছু নেই। কিন্তু মান কোটি পর্যন্ত গেলে কোটিটা বাক্স লাগবে, তখন এটা বোকামি।',
  code: `function countingSort(a, maxVal) {
  const cnt = new Array(maxVal + 1).fill(0); //@a
  for (const x of a) cnt[x]++; //@c
  const out = [];
  for (let v = 0; v <= maxVal; v++)
    for (let t = 0; t < cnt[v]; t++)
      out.push(v); //@o
  return out; //@r
}`, in: { a: [4, 1, 3, 1, 0, 4, 1], maxVal: 5 }, fix: (i) => (i.maxVal > 12 || i.maxVal < 0 || i.a.some((x) => x < 0 || x > i.maxVal)) && 'সব সংখ্যা ০ থেকে maxVal (≤ ১২) এর মধ্যে দাও।',
  go(T, { a, maxVal }) {
    const cnt = Array(maxVal + 1).fill(0), out = []; let i = -1, v = -1; T.show(() => ({}), () => [Arr('a', a, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Arr('c', cnt, { label: 'cnt: কোন নম্বর কয়বার', c: (q) => q === v ? 'on' : '' }), Arr('o', out, { label: 'out', idx: false, slots: a.length, c: () => 'ok' })]);
    T.s('a', `০ থেকে ${bn(maxVal)} পর্যন্ত গোনার ঘর বানালাম।`); for (i = 0; i < a.length; i++) { v = a[i]; cnt[v]++; T.s('c', `${v} পেলাম, ${v} এর ঘরে +১।`); } for (v = 0; v <= maxVal; v++) for (let t = 0; t < cnt[v]; t++) { out.push(v); T.s('o', `${v} আছে ${bn(cnt[v])}টা, বের করছি ${bn(t + 1)} নম্বরটা।`); } v = -1; T.s('r', 'একটাও তুলনা না করেই সাজানো!'); return out;
  } });

const halfView = (a, st, extra) => () => [Arr('a', a, { c: (i) => i < st.L || i > st.R ? 'dim' : i === st.m ? st.c || 'on' : '', p: { L: st.L, R: st.R, mid: st.m } }), ...(extra ? [extra()] : [])];
D('binary-search', { ch: 10, t: 'Binary Search: অর্ধেক ফেলে দাও', fn: 'search', big: ['O(log n)', 'O(1)'], lc: 'binary-search',
  story: '📖 অভিধানে “মাছ” খুঁজছ। প্রথম পাতা থেকে উল্টাও? কেউ না। মাঝখানে খোলো, “প” পেলে। বাংলা বর্ণমালায় “ম” আসে “প” এর পরে, তাই বামের অর্ধেক অভিধান **না দেখেই বাদ**। বাকিটার আবার মাঝখানে খোলো। প্রতিবার অর্ধেক উধাও।',
  tip: 'শর্ত একটাই: তালিকা সাজানো থাকতে হবে, কারণ সাজানো বলেই মাঝের একজনকে দেখে অর্ধেককে বাদ দেওয়ার সাহস পাও। ১০ লাখ জিনিসে লাগে মাত্র ২০ বার দেখা, ১০০ কোটিতেও মাত্র ৩০ বার।',
  code: `function search(a, target) {
  let L = 0, R = a.length - 1; //@a
  while (L <= R) {
    const mid = L + ((R - L) >> 1); //@m
    if (a[mid] === target) return mid; //@y
    if (a[mid] < target) L = mid + 1; //@l
    else R = mid - 1; //@r
  }
  return -1; //@n
}`, in: { a: [1, 3, 5, 7, 9, 11, 13, 15, 17, 19], target: 15 }, max: 16, fix: needSorted('a'),
  go(T, { a, target }) {
    const s = { L: 0, R: a.length - 1 }; T.show(() => ({ L: s.L, R: s.R, mid: s.m, target }), halfView(a, s)); T.s('a', `**${target}** খুঁজছি। পুরো লাইনটাই এখন সম্ভাব্য।`);
    while (s.L <= s.R) { s.m = s.L + ((s.R - s.L) >> 1); const v = a[s.m]; T.s('m', `মাঝখানে দেখলাম: **${v}**`); if (v === target) { s.c = 'ok'; T.s('y', `পেয়ে গেছি, ${s.m} নম্বর ঘরে! 🎉`); return s.m; } T.ask(`${v} আর ${target}। কোন অর্ধেক ফেলে দেবে?`, ['বাম অর্ধেক', 'ডান অর্ধেক'], v < target ? 0 : 1); if (v < target) { s.L = s.m + 1; s.m = undefined; T.s('l', `${v} ছোট, তাই বামের সবাইও ছোট। বাম অর্ধেক বাদ।`); } else { s.R = s.m - 1; s.m = undefined; T.s('r', `${v} বড়, তাই ডানের সবাইও বড়। ডান অর্ধেক বাদ।`); } }
    T.s('n', 'আর কোনো ঘর বাকি নেই, মানে সংখ্যাটা নেই।'); return -1;
  } });

D('lower-bound', { ch: 10, t: 'প্রথম “হ্যাঁ” খোঁজা (lower bound)', fn: 'lowerBound', big: ['O(log n)', 'O(1)'], lc: 'search-insert-position',
  story: '🚦 একটা অ্যাপের কোন version থেকে বাগটা শুরু? পুরনোগুলোয় বাগ নেই, একটা জায়গা থেকে পরের সবগুলোয় আছে: না, না, না, হ্যাঁ, হ্যাঁ, হ্যাঁ। **প্রথম হ্যাঁ** টাই চাই। মাঝেরটা পরীক্ষা করো। “হ্যাঁ” হলে উত্তর সে নিজে, নয়তো তার বামের কেউ। “না” হলে সে আর তার বামের সবাই নির্দোষ।',
  tip: '“হ্যাঁ” পেলে তাকে ফেলো না, সে নিজেই উত্তর হতে পারে: `hi = mid`। “না” পেলে সে নিশ্চিত বাদ: `lo = mid + 1`। হুবহু একটা সংখ্যা খোঁজার চেয়ে এই “প্রথম হ্যাঁ” রূপটাই বাস্তবে বেশি কাজে লাগে, git bisect ও এভাবেই চলে।',
  code: `function lowerBound(a, x) {
  let lo = 0, hi = a.length; //@a
  while (lo < hi) {
    const mid = lo + ((hi - lo) >> 1);
    if (a[mid] >= x) hi = mid; //@h
    else lo = mid + 1; //@l
  }
  return lo; //@r
}`, in: { a: [1, 2, 4, 4, 5, 8], x: 4 }, max: 14, fix: needSorted('a'),
  go(T, { a, x }) {
    let lo = 0, hi = a.length, mid, kn = {}, e; T.show(() => ({ lo, hi, mid, x }), () => [Arr('a', a, { c: (i) => e ? (i === lo ? 'ok' : '') : i === mid ? 'on' : i < lo || i >= hi ? 'dim' : '', p: { lo, hi, mid } }), Arr('k', a.map((_, i) => kn[i] || '?'), { idx: false, label: `a[i] ≥ ${x} ?`, c: (i) => kn[i] === 'হ্যাঁ' ? 'ok' : kn[i] ? 'no' : 'ghost' })]); T.s('a', `${x} বা তার বড় প্রথম কে? hi শেষের পরের ঘরে, কারণ উত্তর “কেউ না” ও হতে পারে।`);
    while (lo < hi) { mid = lo + ((hi - lo) >> 1); if (a[mid] >= x) { for (let i = mid; i < a.length; i++) kn[i] = 'হ্যাঁ'; hi = mid; T.s('h', `${a[mid]} ≥ ${x}: **হ্যাঁ**। ডানের সবাইও হ্যাঁ। কিন্তু এটাই প্রথম হতে পারে, তাই রেখে দিলাম।`); } else { for (let i = 0; i <= mid; i++) kn[i] = 'না'; lo = mid + 1; T.s('l', `${a[mid]} ≥ ${x}: **না**। বামের সবাইও না, বাদ।`); } }
    mid = undefined; e = true; T.s('r', `lo আর hi মিলে গেছে। প্রথম হ্যাঁ **${lo}** নম্বর ঘরে।`); return lo;
  } });

D('koko', { ch: 10, t: 'উত্তরের উপর Binary Search: কলা খাওয়া', fn: 'minEatingSpeed', big: ['O(n log max)', 'O(1)'], lc: 'koko-eating-bananas',
  story: '🐵 কোকো বানরের সামনে কয়েক কাঁদি কলা, হাতে ৮ ঘণ্টা। সে আয়েশি, তাই **যত ধীরে খেয়ে পারা যায়** সেই গতিটা চায়। ঘণ্টায় ১টা করে খেলে সময়ে কুলাবে না, ১১টা করে খেলে কুলাবে, কিন্তু অকারণে তাড়াহুড়া। গতি বাড়ালে একসময় “হবে না” বদলে “হবে” হয়, আর তারপর সবসময়ই হবে। এই বদলের জায়গাটাই খোঁজো!',
  tip: 'এখানে কোনো সাজানো তালিকা দেওয়া নেই, কিন্তু **সম্ভাব্য উত্তরগুলোই** একটা সাজানো লাইন: না, না, হ্যাঁ, হ্যাঁ। “কমপক্ষে কত হলে কাজ হয়?” শুনলেই একটা গতি ধরো, যাচাই করো কুলায় কি না, আর অর্ধেক করে করে প্রথম “হ্যাঁ” খোঁজো।',
  code: `function minEatingSpeed(piles, h) {
  let lo = 1, hi = Math.max(...piles); //@a
  while (lo < hi) {
    const k = (lo + hi) >> 1; //@k
    const hours = piles.reduce((t, p) => t + Math.ceil(p / k), 0); //@h
    if (hours <= h) hi = k; //@y
    else lo = k + 1; //@n
  }
  return lo; //@r
}`, in: { piles: [3, 6, 7, 11], h: 8 }, max: 6, fix: (i) => (i.piles.some((p) => p < 1 || p > 20) || i.h < i.piles.length) && 'প্রতি স্তূপ ১–২০, আর h ≥ স্তূপের সংখ্যা।',
  go(T, { piles, h }) {
    const M = Math.max(...piles); let lo = 1, hi = M, k, hr; T.show(() => ({ lo, hi, k, hours: hr, h }), () => [Arr('s', Array.from({ length: M }, (_, i) => i + 1), { idx: false, label: 'সম্ভাব্য গতি (ঘণ্টায় কয়টা কলা)', c: (i) => i + 1 === k ? 'on' : i + 1 < lo || i + 1 > hi ? 'dim' : lo === hi ? 'ok' : '' }), Arr('p', piles, { idx: true, il: piles.map((p) => k ? Math.ceil(p / k) + ' ঘ.' : ''), label: '🍌 কলার স্তূপ', c: () => 'b' })]); T.s('a', `গতি ১ থেকে ${M} এর মধ্যে। ${M} হলে প্রতি স্তূপ ১ ঘণ্টায় শেষ।`);
    while (lo < hi) { k = (lo + hi) >> 1; T.s('k', `মাঝের গতি **${k}** দিয়ে চেষ্টা করি।`); hr = piles.reduce((t, p) => t + Math.ceil(p / k), 0); T.s('h', `লাগবে ${piles.map((p) => Math.ceil(p / k)).join(' + ')} = **${hr}** ঘণ্টা।`); if (hr <= h) { hi = k; T.s('y', `${hr} ≤ ${h}, হয়ে যায়! আরও ধীরে পারা যায় কি না দেখি।`); } else { lo = k + 1; T.s('n', `${hr} > ${h}, দেরি হয়ে যায়। আরও জোরে খেতে হবে।`); } }
    k = lo; hr = undefined; T.s('r', `সবচেয়ে ধীর গতি **${lo}**। 🐵`); return lo;
  } });

D('rotated', { ch: 10, t: 'ঘোরানো সাজানো লাইনে খোঁজা', fn: 'searchRotated', big: ['O(log n)', 'O(1)'], lc: 'search-in-rotated-sorted-array',
  story: '🎡 ০ থেকে ৭ পর্যন্ত সাজানো চাকাটা কেউ ঘুরিয়ে দিয়েছে: 4 5 6 7 0 1 2। পুরোটা আর সাজানো নেই, তাহলে কি binary search শেষ? না! মাঝখানে কাটো: 4 5 6 7 আর 0 1 2। যেখানেই কাটো, **অন্তত একটা পাশ ঠিকঠাক সাজানো** থাকবেই। সেই পাশে যাকে খুঁজছ সে থাকতে পারে কি না, দুই মাথা দেখেই বলা যায়।',
  tip: 'প্রতি ধাপে দুইটা প্রশ্ন: কোন পাশটা সাজানো? target কি সেই পাশের দুই মাথার মাঝে পড়ে? পড়লে সেখানে যাও, না পড়লে অন্য পাশে। দুই ক্ষেত্রেই অর্ধেক বাদ, তাই সময় সেই O(log n)।',
  code: `function searchRotated(a, t) {
  let L = 0, R = a.length - 1; //@a
  while (L <= R) {
    const m = (L + R) >> 1; //@m
    if (a[m] === t) return m; //@y
    if (a[L] <= a[m]) { // বাম পাশ সাজানো
      if (a[L] <= t && t < a[m]) R = m - 1; //@l1
      else L = m + 1; //@l2
    } else { // ডান পাশ সাজানো
      if (a[m] < t && t <= a[R]) L = m + 1; //@r1
      else R = m - 1; //@r2
    }
  }
  return -1; //@n
}`, in: { a: [4, 5, 6, 7, 0, 1, 2], t: 0 }, max: 14, fix: (i) => (new Set(i.a).size < i.a.length || i.a.filter((x, q) => x > i.a[(q + 1) % i.a.length]).length > 1) && 'একটা সাজানো (রিপিট ছাড়া) লাইন ঘুরিয়ে দাও।',
  go(T, { a, t }) {
    const s = { L: 0, R: a.length - 1 }; let nt = ' '; T.show(() => ({ L: s.L, R: s.R, m: s.m, t }), halfView(a, s)); T.s('a', `খুঁজছি **${t}**।`);
    while (s.L <= s.R) { const m = s.m = (s.L + s.R) >> 1; T.s('m', `মাঝে **${a[m]}**।`); if (a[m] === t) { s.c = 'ok'; T.s('y', `পেয়ে গেছি, ঘর ${m}! 🎉`); return m; }
      if (a[s.L] <= a[m]) { nt = `বাম পাশ (${a[s.L]}…${a[m]}) সাজানো। `; if (a[s.L] <= t && t < a[m]) { s.R = m - 1; s.m = undefined; T.s('l1', nt + `${t} এর ভেতরেই পড়ে, ডান বাদ।`); } else { s.L = m + 1; s.m = undefined; T.s('l2', nt + `${t} এখানে নেই, বাম বাদ।`); } } else { nt = `ডান পাশ (${a[m]}…${a[s.R]}) সাজানো। `; if (a[m] < t && t <= a[s.R]) { s.L = m + 1; s.m = undefined; T.s('r1', nt + `${t} এর ভেতরেই পড়ে, বাম বাদ।`); } else { s.R = m - 1; s.m = undefined; T.s('r2', nt + `${t} এখানে নেই, ডান বাদ।`); } } }
    T.s('n', 'নেই।'); return -1;
  } });

const lnodes = (a, pre = 'n', row = 0, c0 = 0) => a.map((v, i) => ({ k: pre + i, v, next: i + 1 < a.length ? pre + (i + 1) : null, row, col: c0 + i }));
const L_PRE = `// ListNode: { val, next }\n`;
const listCall = (f, i, H) => H.toArray(f(H.fromArray(Object.values(i)[0]), ...Object.values(i).slice(1)));

D('reverse-list', { ch: 11, t: 'Linked List উল্টানো', fn: 'reverseList', big: ['O(n)', 'O(1)'], lc: 'reverse-linked-list', call: listCall,
  story: '🤝 বাচ্চারা একজন আরেকজনের কাঁধে হাত রেখে রেলগাড়ি হয়েছে। এবার গাড়ি উল্টো দিকে যাবে: প্রত্যেকে **পেছনের জনের** কাঁধে হাত রাখবে। বিপদ একটাই: সামনের জনের কাঁধ থেকে হাত সরালেই তার সাথে আর কোনো যোগ নেই। তাই হাত ছাড়ার আগে মনে রেখো সামনে কে ছিল।',
  tip: 'প্রতি ধাপে এই ক্রমে চার কাজ: পরের জনকে মনে রাখো (next), নিজের হাত পেছনের জনের দিকে ঘোরাও, prev এগোও, cur এগোও। প্রথম কাজটা ভুলে গেলে বাকি পুরো তালিকা হারিয়ে যায়। শেষে cur ফাঁকা হলে prev ই নতুন মাথা।',
  code: `function reverseList(head) {
  let prev = null, cur = head; //@a
  while (cur) {
    const next = cur.next; //@n
    cur.next = prev; //@f
    prev = cur; //@p
    cur = next; //@c
  }
  return prev; //@r
}`, in: { list: [1, 2, 3, 4] }, max: 8,
  go(T, { list }) {
    const N = lnodes(list), by = Object.fromEntries(N.map((n) => [n.k, n])); let prev = null, cur = N[0]?.k ?? null, next; const v = (k) => k ? by[k].v : null;
    T.show(() => ({ prev: v(prev), cur: v(cur), next: next === undefined ? undefined : v(next) }), () => [List('l', N, { p: next === undefined ? { prev, cur } : { prev, cur, next }, c: { [cur]: 'on', [prev]: 'ok' } })]); T.s('a', 'prev এখনো কেউ না (null), cur প্রথম জনের উপর।');
    while (cur) { next = by[cur].next; T.s('n', `পরের জনকে (**${v(next)}**) মনে রাখলাম, যাতে হারিয়ে না যায়।`); by[cur].next = prev; by[cur].back = true; T.s('f', `${v(cur)} এর তীর **উল্টে** দিলাম, এখন সে ${prev ? v(prev) : 'null'} কে দেখাচ্ছে।`); prev = cur; T.s('p', 'prev এক ঘর এগোলো।'); cur = next; T.s('c', 'cur এক ঘর এগোলো।'); }
    next = undefined; T.s('r', 'cur শেষ। prev ই এখন নতুন মাথা! 🎉'); const o = []; for (let k = prev; k; k = by[k].next) o.push(by[k].v); return o;
  } });

D('merge-lists', { ch: 11, t: 'দুই লিস্ট জোড়া: dummy নোড', fn: 'mergeTwoLists', pre: 'node', big: ['O(n+m)', 'O(1)'], lc: 'merge-two-sorted-lists', call: (f, i, H) => H.toArray(f(H.fromArray(i.a), H.fromArray(i.b))),
  story: '🧵 ছোট থেকে বড় সাজানো দুইটা পুঁতির মালা মিলিয়ে একটা মালা গাঁথবে। প্রতিবার দুই মালার সামনের ছোট পুঁতিটা নাও। ঝামেলা শুধু একদম শুরুতে: নতুন মালা তো খালি, প্রথম পুঁতিটা কার পেছনে লাগাবে? তাই আগে একটা **নকল পুঁতি (dummy)** গেঁথে নাও। এখন সবারই একজন “আগের জন” আছে।',
  tip: '“মাথা যদি খালি হয়” ধরনের আলাদা if লিখতে লিখতে বিরক্ত হলে dummy নোড বসাও। সব নোডের জন্য একই নিয়ম চলে, শেষে `dummy.next` return করলেই আসল মালা। Linked list এর বেশিরভাগ প্রশ্নে এই কৌশল বাগ কমায়।',
  code: `function mergeTwoLists(a, b) {
  const dummy = new ListNode(0); //@d
  let t = dummy;
  while (a && b) {
    if (a.val <= b.val) {
      t.next = a; a = a.next; //@a
    } else {
      t.next = b; b = b.next; //@b
    }
    t = t.next; //@t
  }
  t.next = a || b; //@e
  return dummy.next; //@r
}`, in: { a: [1, 3, 7], b: [2, 4, 5] }, max: 6, fix: (i) => !(isSorted(i.a) && isSorted(i.b)) && 'দুটো লিস্টই সাজানো দাও।',
  go(T, { a, b }) {
    const A = lnodes(a, 'a', 0, 1), B = lnodes(b, 'b', 1, 1), d = { k: 'd', v: 'D', next: null, row: 0, col: 0, hide: true }, all = [d, ...A, ...B], by = Object.fromEntries(all.map((n) => [n.k, n])); let x = A[0]?.k ?? null, y = B[0]?.k ?? null, t = 'd'; const used = new Set(['d']);
    T.show(() => ({ a: x && by[x].v, b: y && by[y].v }), () => [List('l', all, { p: { t, a: x, b: y }, c: (k) => k === 'd' ? 'ghost' : used.has(k) ? 'ok' : k === x || k === y ? 'on' : '', ec: (n) => used.has(n.k) && n.next && used.has(n.next) ? 'good' : 'weak' })]); T.s('d', 'D হলো নকল পুঁতি। t মালার শেষ মাথা ধরে আছে।');
    while (x && y) { const ta = by[x].v <= by[y].v, k = ta ? x : y, m = `${by[x].v} আর ${by[y].v}: ছোট **${by[k].v}**, মালায় গাঁথলাম।`; by[t].next = k; used.add(k); if (ta) x = by[x].next; else y = by[y].next; T.s(ta ? 'a' : 'b', m); t = k; T.s('t', 't নতুন শেষ মাথায় গেলো।'); }
    by[t].next = x || y; for (let k = by[t].next; k; k = by[k].next) used.add(k); T.s('e', 'একটা মালা শেষ। অন্যটার বাকি অংশ একবারেই জুড়ে গেলো।'); T.s('r', 'সবুজ তীর ধরে হাঁটো: সাজানো এক মালা! (D বাদ)'); const o = []; for (let k = d.next; k; k = by[k].next) o.push(by[k].v); return o;
  } });

D('middle', { ch: 11, t: 'খরগোশ আর কচ্ছপ: মাঝের নোড', fn: 'middleNode', big: ['O(n)', 'O(1)'], lc: 'middle-of-the-linked-list', call: (f, i, H) => f(H.fromArray(i.list))?.val ?? null,
  story: '🐢🐇 অচেনা একটা রাস্তার ঠিক মাঝখানটা চাই, কিন্তু রাস্তা কত লম্বা জানো না। আগে পুরোটা মেপে আবার অর্ধেক হাঁটা যায়, তবে আরও মজার উপায় আছে: কচ্ছপ আর খরগোশকে একসাথে ছাড়ো, খরগোশ **দ্বিগুণ গতিতে**। খরগোশ যখন শেষ মাথায়, কচ্ছপ তখন ঠিক মাঝখানে।',
  tip: 'slow এক ধাপ, fast দুই ধাপ। length না গুনে এক হাঁটাতেই মাঝখান। Linked list এ পেছনে ফেরা যায় না বলে এই কৌশলটা এত দামি। তালিকাকে দুই ভাগ করা বা palindrome যাচাইয়ের প্রথম ধাপও এটা।',
  code: `function middleNode(head) {
  let slow = head, fast = head; //@a
  while (fast && fast.next) { //@q
    slow = slow.next;
    fast = fast.next.next; //@m
  }
  return slow; //@r
}`, in: { list: [1, 2, 3, 4, 5, 6, 7] }, max: 9,
  go(T, { list }) {
    const N = lnodes(list); let s = 0, f = 0, e; const K = (i) => i < N.length ? 'n' + i : null; T.show(() => ({ slow: N[s]?.v, fast: N[f]?.v ?? null }), () => [List('l', N, { p: { '🐢': K(s), '🐇': K(f) }, c: { [K(s)]: e ? 'ok' : 'a', ...(e ? {} : { [K(f)]: 'on' }) } })]); if (!N.length) { T.s('r', 'লিস্ট খালি।'); return null; }
    T.s('a', 'দুজনেই শুরুতে।'); while (f < N.length && f + 1 < N.length) { s++; f += 2; T.s('m', `🐢 এক ঘর → ${N[s].v}, 🐇 দুই ঘর → ${N[f]?.v ?? 'শেষ পার'}`); } T.s('q', '🐇 আর এগোতে পারবে না।'); e = true; T.s('r', `মাঝের নোড **${N[s].v}**! 🎉`); return N[s].v;
  } });

D('has-cycle', { ch: 11, t: 'লিস্টে cycle আছে কি না', fn: 'hasCycle', big: ['O(n)', 'O(1)'], lc: 'linked-list-cycle', call: (f, i, H) => { const n = i.list.map((v) => ({ val: v, next: null })); n.forEach((x, q) => x.next = n[q + 1] || null); if (i.back >= 0 && n.length) n.at(-1).next = n[i.back]; return f(n[0] || null); },
  story: '🏟️ রাতে অচেনা রাস্তায় দুই বন্ধু দৌড়াচ্ছে, একজন দ্বিগুণ জোরে। রাস্তা সোজা হলে দ্রুতজন একসময় শেষ মাথায় পৌঁছে যাবে, আর দেখা হবে না। কিন্তু রাস্তাটা যদি কোথাও **গোল হয়ে ঘুরে আসে**, দ্রুতজন ঘুরে এসে একসময় ধীরজনকে পেছন থেকে ধরবেই। দেখা হওয়া মানেই রাস্তায় চক্কর আছে।',
  tip: 'চক্করে ঢোকার পর দুজনের ফাঁক প্রতি ধাপে ঠিক ১ করে কমে, তাই টপকে যাওয়ার উপায় নেই, দেখা হবেই। Set এ সব নোড লিখেও ধরা যেত, কিন্তু এভাবে বাড়তি জায়গা লাগে না। (ইনপুটের back = শেষের নোড কোন ঘরে ফিরে যায়, −1 মানে কোথাও ফেরে না।)',
  code: `function hasCycle(head) {
  let s = head, f = head; //@a
  while (f && f.next) {
    s = s.next;
    f = f.next.next; //@m
    if (s === f) return true; //@y
  }
  return false; //@n
}`, in: { list: [3, 2, 0, 4, 7, 1], back: 2 }, max: 9, fix: (i) => (i.back < -1 || i.back >= i.list.length) && 'back −১ থেকে শেষ index এর মধ্যে দাও।',
  go(T, { list, back }) {
    const N = lnodes(list), by = Object.fromEntries(N.map((n) => [n.k, n])); if (back >= 0 && N.length) N.at(-1).next = 'n' + back; let s = N[0]?.k ?? null, f = s, c; const nx = (k) => k && by[k].next; T.show(() => ({}), () => [List('l', N, { p: { '🐢': s, '🐇': f }, c: { [s]: c || 'a', [f]: c || 'on' } })]); T.s('a', 'দুজন একসাথে শুরু করলো।');
    while (f && nx(f)) { s = nx(s); f = nx(nx(f)); T.s('m', `🐢 → ${by[s].v}, 🐇 → ${f ? by[f].v : 'শেষ'}`); if (s === f) { c = 'ok'; T.s('y', `**${by[s].v}** এ দেখা হয়ে গেছে! তার মানে চক্কর আছে। 🔄`); return true; } } T.s('n', '🐇 শেষে পৌঁছে গেছে, চক্কর নেই।'); return false;
  } });

D('remove-nth', { ch: 11, t: 'শেষ থেকে n নম্বর মোছা', fn: 'removeNthFromEnd', pre: 'node', big: ['O(n)', 'O(1)'], lc: 'remove-nth-node-from-end-of-list', call: listCall,
  story: '📏 লাইনের **শেষ দিক থেকে** ২ নম্বর জনকে বের করতে হবে, কিন্তু লাইনটা শুধু সামনে থেকে পেছনে হাঁটা যায়, লম্বা কত তাও অজানা। দুই বন্ধু একটা লাঠির দুই মাথা ধরে হাঁটলো, তাই দুজনের দূরত্ব কখনো বদলায় না। সামনের জন লাইনের শেষে পৌঁছালে, পেছনের জন **নিজে থেকেই** ঠিক জায়গায়।',
  tip: 'সামনের জনকে (f) আগে n+1 ধাপ এগিয়ে দাও, তারপর দুজন একসাথে হাঁটো। n না হয়ে n+1 কেন? কারণ কাউকে মুছতে হলে দাঁড়াতে হয় তার **আগের জনের** কাছে, হাতটা তো সে-ই ধরে আছে।',
  code: `function removeNthFromEnd(head, n) {
  const dummy = new ListNode(0, head); //@a
  let f = dummy, s = dummy;
  for (let i = 0; i <= n; i++) f = f.next; //@g
  while (f) {
    f = f.next; s = s.next; //@m
  }
  s.next = s.next.next; //@x
  return dummy.next; //@r
}`, in: { list: [1, 2, 3, 4, 5], n: 2 }, max: 8, min: 1, fix: (i) => (i.n < 1 || i.n > i.list.length) && 'n ১ থেকে length এর মধ্যে দাও।',
  go(T, { list, n }) {
    const N = [{ k: 'd', v: 'D', next: list.length ? 'n0' : null, col: 0 }, ...lnodes(list, 'n', 0, 1)]; let f = 0, s = 0, x; const K = (i) => N[i]?.k ?? null; T.show(() => ({ n }), () => [List('l', N, { p: { s: K(s), f: K(f) }, c: (k) => k === x ? 'no' : k === 'd' ? 'ghost' : k === K(s) ? 'a' : k === K(f) ? 'on' : '' })]); T.s('a', 'সামনে নকল নোড D রাখলাম। প্রথমটা মুছতে হলেও ঝামেলা হবে না।');
    for (let i = 0; i <= n; i++) { f++; T.s('g', `f একা এগোচ্ছে: ${bn(i + 1)} ধাপ।`); } while (f < N.length) { f++; s++; T.s('m', 'দূরত্ব একই রেখে দুজন একসাথে এগোলো।'); } x = K(s + 1); T.s('x', `f শেষ। s এর পরের **${N[s + 1].v}** কেই মুছতে হবে।`); N[s].next = N[s + 1].next; N[s + 1].next = null; N[s + 1].hide = true; T.s('x', `${N[s].v === 'D' ? 'D' : N[s].v} এখন ওকে টপকে পরের জনকে ধরলো।`); N.splice(s + 1, 1); T.s('r', 'মোছা শেষ! 🎉'); return N.slice(1).map((q) => q.v);
  } });

D('valid-paren', { ch: 12, t: 'ব্র্যাকেট মেলানো', fn: 'isValid', big: ['O(n)', 'O(n)'], lc: 'valid-parentheses',
  story: '🍽️ হোটেলে ধোয়া প্লেটের স্তূপ: যেটা **সবশেষে** রাখা হয়েছে, সেটাই **সবার আগে** উঠবে। ব্র্যাকেটও এই নিয়ম মানে। `([` লিখলে আগে `]` দিয়ে বন্ধ করতে হবে, তারপর `)`। সংখ্যা সমান হলেই চলে না: `([)]` তে সব জোড়া আছে, তবু ভুল। তাই গোনা যথেষ্ট না, স্তূপ লাগবে।',
  tip: 'খোলা ব্র্যাকেট পেলে stack এ রাখো। বন্ধ পেলে উপরেরটার সাথে মেলাও, না মিললে সেখানেই ভুল। শেষে stack খালি কি না দেখতে ভুলো না, কিছু পড়ে থাকলে মানে কেউ বন্ধই হয়নি। তোমার কোড editor ব্র্যাকেটের ভুল এভাবেই ধরে।',
  code: `function isValid(s) {
  const pair = { ")": "(", "]": "[", "}": "{" };
  const st = []; //@a
  for (const c of s) {
    if (c in pair) {
      if (st.pop() !== pair[c]) return false; //@c
    } else st.push(c); //@p
  }
  return st.length === 0; //@r
}`, in: { s: '({[]})' }, max: 14, fix: (i) => !/^[()[\]{}]*$/.test(i.s) && 'শুধু ব্র্যাকেট দাও: ( ) [ ] { }',
  go(T, { s }) {
    const pair = { ')': '(', ']': '[', '}': '{' }, st = []; let i = -1, c = {}; T.show(() => ({ c: s[i] }), () => [Row(Arr('a', [...s], { c: (q) => c[q] || (q < i ? 'dim' : ''), p: { i } }), Stk('s', st, { label: 'stack' }))]); T.s('a', 'stack খালি।');
    for (i = 0; i < s.length; i++) { const q = s[i]; if (q in pair) { const t = st.at(-1), ok = t === pair[q]; c = { [i]: ok ? 'ok' : 'no' }; T.ask(`“${q}” এলো। উপরে আছে “${t ?? 'কিছু না'}”। মিলবে?`, ['মিলবে', 'মিলবে না'], ok ? 0 : 1); st.pop(); T.s('c', ok ? `“${q}” এর জোড়া “${t}” উপরেই ছিল। মিলে গেলো, তুলে ফেললাম।` : `“${q}” এর জোড়া উপরে নেই। **ভুল!**`); if (!ok) return false; } else { st.push(q); c = { [i]: 'on' }; T.s('p', `“${q}” খুললো, stack এ রাখলাম।`); } }
    T.s('r', st.length ? 'stack এ এখনো খোলা ব্র্যাকেট আছে, তাই **ভুল**।' : 'stack খালি, সব মিলেছে! 🎉'); return !st.length;
  } });

D('rpn', { ch: 12, t: 'উল্টো অঙ্ক (RPN)', fn: 'evalRPN', big: ['O(n)', 'O(n)'], lc: 'evaluate-reverse-polish-notation',
  story: '🧮 `(2+1)×3` লিখতে ব্র্যাকেট লাগে, নইলে কোনটা আগে করবে বোঝা যায় না। অথচ `2 1 + 3 *` এভাবে লিখলে ব্র্যাকেটের দরকারই নেই! নিয়ম: সংখ্যা পেলে stack এ রাখো, চিহ্ন পেলে উপরের **দুইটা** তুলে হিসাব করো, ফলটা আবার stack এ। পুরনো ক্যালকুলেটর এভাবেই চলতো।',
  tip: 'চিহ্ন পেলে প্রথমে যেটা ওঠে সেটা **ডানের** সংখ্যা (b), পরেরটা **বামের** (a)। যোগ আর গুণে উল্টো হলেও চলে, কিন্তু 5 − 2 আর 2 − 5 এক না। তাই বিয়োগ আর ভাগে এই ক্রমটা গুলিয়ে ফেললেই উত্তর ভুল।',
  code: `function evalRPN(tokens) {
  const st = [];
  const ops = {
    "+": (a, b) => a + b, "-": (a, b) => a - b,
    "*": (a, b) => a * b, "/": (a, b) => Math.trunc(a / b),
  };
  for (const t of tokens) {
    if (t in ops) {
      const b = st.pop(), a = st.pop(); //@o
      st.push(ops[t](a, b)); //@q
    } else st.push(Number(t)); //@p
  }
  return st[0]; //@r
}`, in: { tokens: ['2', '1', '+', '3', '*'] }, max: 12, fix: (i) => { let n = 0; for (const t of i.tokens) { if ('+-*/'.includes(t)) { if (n < 2) return 'চিহ্নের আগে দুইটা সংখ্যা লাগবে।'; n--; } else if (isNaN(Number(t)) || t === '') return 'শুধু সংখ্যা আর + - * / দাও।'; else n++; } return n !== 1 && 'শেষে একটাই সংখ্যা থাকতে হবে।'; },
  go(T, { tokens }) {
    const st = [], ops = { '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => Math.trunc(a / b) }; let i = -1, a, b; T.show(() => ({ a, b }), () => [Row(Arr('a', tokens, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Stk('s', st, { cap: 4, label: 'stack' }))]);
    for (i = 0; i < tokens.length; i++) { const t = tokens[i]; if (t in ops) { b = st.pop(); a = st.pop(); T.s('o', `চিহ্ন **${t}**: উপরের দুইটা তুললাম। b=${b}, a=${a}।`); st.push(ops[t](a, b)); T.s('q', `${a} ${t} ${b} = **${st.at(-1)}**, ফলটা আবার stack এ।`); a = b = undefined; } else { st.push(Number(t)); T.s('p', `সংখ্যা ${t}, stack এ রাখলাম।`); } } T.s('r', `stack এ একটাই আছে: **${st[0]}**। এটাই উত্তর।`); return st[0];
  } });

D('min-stack', { ch: 12, t: 'Min Stack: সবচেয়ে ছোটটা সবসময় জানা', fn: 'runMinStack', big: ['সব O(1)', 'O(n)'], lc: 'min-stack',
  story: '🏷️ প্লেটের স্তূপ থেকে যেকোনো সময় জানতে চাই সবচেয়ে সস্তা প্লেটটার দাম কত, কিন্তু পুরো স্তূপ না ঘেঁটে। শুধু একটা সংখ্যা মনে রাখলে বিপদ: সেই সস্তা প্লেটটাই তুলে নিলে এরপর কে সবচেয়ে সস্তা? তাই প্রতিটা প্লেটের গায়ে স্টিকার লাগাও: **“আমাকে রাখার সময় সবচেয়ে কম দাম ছিল এত”**।',
  tip: 'প্রতিটা মানের সাথে সেই মুহূর্তের min ও রেখে দাও। উপরেরটা উঠে গেলে নিচের স্টিকারেই আগের উত্তর লেখা আছে, নতুন করে খুঁজতে হয় না। সব কাজ O(1)। (ইনপুটে "pop" লিখলে উপরেরটা তুলবে।)',
  code: `class MinStack {
  constructor() { this.st = []; }
  push(x) {
    const m = this.st.length ? Math.min(x, this.st.at(-1)[1]) : x;
    this.st.push([x, m]); //@p
  }
  pop() { this.st.pop(); } //@o
  top() { return this.st.at(-1)[0]; }
  getMin() { return this.st.at(-1)[1]; } //@g
}
function runMinStack(ops) {
  const s = new MinStack(), mins = [];
  for (const o of ops) {
    if (o === "pop") s.pop(); else s.push(o);
    mins.push(s.st.length ? s.getMin() : null);
  }
  return mins;
}`, in: { ops: [5, 3, 7, 2, 'pop', 'pop', 'pop'] }, max: 12, fix: (i) => { let n = 0; for (const o of i.ops) { if (o === 'pop') { if (--n < 0) return 'খালি stack থেকে তোলা যায় না।'; } else if (typeof o !== 'number') return 'সংখ্যা বা "pop" দাও।'; else n++; } },
  go(T, { ops }) {
    const st = [], r = []; let i; T.show(() => ({}), () => [Arr('o', ops, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '', label: 'কাজের তালিকা' }), Row(Stk('a', st.map((x) => x[0]), { label: 'মান' }), Stk('b', st.map((x) => x[1]), { label: 'স্টিকার: min', c: (q) => q === st.length - 1 ? 'ok' : 'b' }))]);
    for (i = 0; i < ops.length; i++) { const o = ops[i]; if (o === 'pop') { const x = st.pop(); T.s('o', `উপরের **${x[0]}** তুললাম, ওর স্টিকারও গেলো।`); } else { const m = st.length ? Math.min(o, st.at(-1)[1]) : o; st.push([o, m]); T.s('p', `**${o}** রাখলাম। স্টিকারে লিখলাম: এখন সবচেয়ে ছোট ${m}।`); } r.push(st.length ? st.at(-1)[1] : null); if (o === 'pop' && st.length) T.s('g', `সবচেয়ে ছোট কে? উপরের স্টিকার দেখলেই হয়: **${st.at(-1)[1]}**।`); } return r;
  } });

D('daily-temps', { ch: 12, t: 'Monotonic Stack: কবে আরও গরম পড়বে?', fn: 'dailyTemperatures', big: ['O(n)', 'O(n)'], lc: 'daily-temperatures',
  story: '🌡️ প্রতিটা দিন জানতে চায়: “আমার চেয়ে গরম দিন আসতে আর কয়দিন?” উত্তর তো ভবিষ্যতে, তাই দিনগুলো **অপেক্ষার স্তূপে** বসে থাকে। হঠাৎ একটা গরম দিন এলো! তার চেয়ে ঠান্ডা যারা বসে ছিল, তারা একে একে উত্তর পেয়ে উঠে গেলো। বেশি গরম যারা, তারা বসেই রইলো।',
  tip: 'stack এ নিচ থেকে উপরে তাপমাত্রা কমতে থাকে, তাই নতুন গরম দিনকে শুধু উপর থেকে মেলালেই চলে। প্রতিটা দিন একবার ঢোকে, একবার বেরোয়, তাই মোট O(n)। “আমার পরে প্রথম বড় কে?” শুনলেই এই Monotonic Stack।',
  code: `function dailyTemperatures(t) {
  const ans = new Array(t.length).fill(0);
  const st = []; // অপেক্ষায় থাকা দিনের index //@a
  for (let i = 0; i < t.length; i++) {
    while (st.length && t[i] > t[st.at(-1)]) {
      const j = st.pop();
      ans[j] = i - j; //@o
    }
    st.push(i); //@p
  }
  return ans; //@r
}`, in: { t: [73, 74, 75, 71, 69, 72, 76, 73] }, max: 10,
  go(T, { t }) {
    const ans = t.map(() => 0), st = []; let i = -1, j, dn = {}; T.show(() => ({ i, j }), () => [Row({ ...(() => { const a = Arr('t', t, { label: 'তাপমাত্রা', c: (q) => q === i ? 'on' : q === j ? 'ok' : st.includes(q) ? 'a' : q < i ? 'dim' : '' }), b = Arr('n', ans, { label: 'ans: কয়দিন পরে', idx: false, c: dn }); b.p.forEach((q) => { q.y += a.h + 10; if (q.y2 !== undefined) q.y2 += a.h + 10; }); return { id: 'z', w: a.w, h: a.h + b.h + 10, p: [...a.p.map((q) => ({ ...q, k: 't' + q.k })), ...b.p.map((q) => ({ ...q, k: 'n' + q.k }))] }; })() }, Stk('s', st.map((q) => t[q] + '°'), { keys: st, label: 'অপেক্ষায়', cap: 5 }))]); T.s('a', 'অপেক্ষার stack খালি।');
    for (i = 0; i < t.length; i++) { while (st.length && t[i] > t[st.at(-1)]) { j = st.pop(); ans[j] = i - j; dn[j] = 'ok'; T.s('o', `${t[i]}° > ${t[j]}°! দিন ${j} এর অপেক্ষা শেষ: **${bn(i - j)} দিন**।`); } j = undefined; st.push(i); T.s('p', `দিন ${i} (${t[i]}°) এবার নিজে অপেক্ষায় বসলো।`); }
    i = -1; T.s('r', 'stack এ যারা রয়ে গেলো, তাদের আর গরম দিন আসেনি: 0।'); return ans;
  } });

D('undo-redo', { ch: 12, t: 'Undo / Redo: দুই stack', fn: 'runHistory', big: ['প্রতি কাজ O(1)', 'O(n)'],
  story: '↩️ লিখতে লিখতে ভুল হলো, Ctrl+Z চাপলে। কোন কাজটা আগে ফিরবে? সবার শেষেরটা। শেষে যা এসেছে তা আগে ফেরে, মানে এটা একটা **stack**। ফেরানো কাজটা ফেলে দেওয়া হয় না, পাশের আরেকটা stack এ যায়, যাতে মন বদলালে redo করা যায়।',
  tip: 'দুইটা stack: undo আর redo, এক stack থেকে তুলে আরেকটায় রাখা। সূক্ষ্ম জায়গা: undo করার পর **নতুন কিছু লিখলে redo stack মুছে যায়**, কারণ তুমি এখন অন্য পথে হাঁটছ, পুরনো ভবিষ্যৎটা আর নেই।',
  code: `function runHistory(ops) {
  let undoSt = [], redoSt = [];
  for (const o of ops) {
    if (o === "undo") {
      if (undoSt.length) redoSt.push(undoSt.pop()); //@u
    } else if (o === "redo") {
      if (redoSt.length) undoSt.push(redoSt.pop()); //@r
    } else {
      undoSt.push(o); //@d
      redoSt = [];
    }
  }
  return undoSt; //@e
}`, in: { ops: ['ক', 'খ', 'গ', 'undo', 'undo', 'redo', 'ঘ'] }, max: 12,
  go(T, { ops }) {
    let u = [], r = [], i; T.show(() => ({}), () => [Arr('o', ops, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Row(Stk('u', u, { label: 'undo stack' }), Txt('x', '📝 ' + (u.join('') || '…'), 'say', 26), Stk('r', r, { label: 'redo stack' }))]);
    for (i = 0; i < ops.length; i++) { const o = ops[i]; if (o === 'undo') { const h = u.length; if (h) r.push(u.pop()); T.s('u', h ? `“${r.at(-1)}” ফিরিয়ে নিলাম, redo stack এ রাখলাম।` : 'ফেরানোর কিছু নেই।'); } else if (o === 'redo') { const h = r.length; if (h) u.push(r.pop()); T.s('r', h ? `“${u.at(-1)}” আবার করলাম।` : 'redo করার কিছু নেই।'); } else { const had = r.length; u.push(o); r = []; T.s('d', `নতুন লেখা **“${o}”**।${had ? ' redo stack মুছে গেলো!' : ''}`); } } i = -1; T.s('e', `লেখাটা এখন: ${u.join('') || 'খালি'}`); return u;
  } });

D('histogram', { ch: 12, t: 'হিস্টোগ্রামে সবচেয়ে বড় rectangle', fn: 'largestRectangleArea', big: ['O(n)', 'O(n)'], lc: 'largest-rectangle-in-histogram',
  story: '🏙️ নানা উচ্চতার বিল্ডিং গায়ে গায়ে দাঁড়ানো। এদের গায়ে সবচেয়ে বড় আয়তাকার পোস্টার লাগাবে। প্রতিটা বিল্ডিং ভাবে: “পোস্টার আমার উচ্চতার হলে দুই পাশে কতদূর যাবে?” উঁচু প্রতিবেশী থাকলে সমস্যা নেই, কিন্তু **নিচু কেউ** এলেই পোস্টার থামে। তাই প্রত্যেকের জানা চাই: দুই পাশে প্রথম নিচু বিল্ডিং কোথায়?',
  tip: 'stack এ উচ্চতা নিচ থেকে উপরে বাড়তে থাকে। নিচু একজন এলে উপরের জনের ডান সীমা জানা হয়ে গেলো (এই নতুন জন), বাম সীমা হলো stack এ তার ঠিক নিচের জন। তাকে তুলে এখনই মাপো। প্রতিটা বিল্ডিং একবার ঢোকে আর একবার বেরোয়: O(n)।',
  code: `function largestRectangleArea(h) {
  const st = [];
  let best = 0;
  for (let i = 0; i <= h.length; i++) {
    const cur = i === h.length ? 0 : h[i]; // শেষে নকল 0
    while (st.length && cur < h[st.at(-1)]) {
      const H = h[st.pop()];
      const left = st.length ? st.at(-1) + 1 : 0;
      best = Math.max(best, H * (i - left)); //@o
    }
    st.push(i); //@p
  }
  return best; //@r
}`, in: { h: [2, 1, 5, 6, 2, 3] }, max: 10, min: 1, fix: (i) => i.h.some((x) => x < 0) && 'উচ্চতা negative হয় না।',
  go(T, { h }) {
    const st = []; let best = 0, i, rc, br; T.show(() => ({ i, best }), () => { const A = Arr('a', h, { bars: true, c: (q) => q === i ? 'on' : st.includes(q) ? 'a' : '', p: { i } }), R = rc || (i === undefined && br); if (R && R[2]) { const cw = clamp(660 / h.length, 25, 50), H = (R[2] / Math.max(...h, 1)) * 112; A.p.push(box('rc', ((R[0] + R[1]) / 2 - (h.length - 1) / 2) * cw, 122 - H / 2, (R[1] - R[0] + 1) * cw - 2, H, '', 'poster', { z: 1, r: 3 })); } return [Row(A, Stk('s', st.map((q) => q === h.length ? 'শেষ' : h[q]), { keys: st, label: 'stack (উচ্চতা)' }))]; });
    for (i = 0; i <= h.length; i++) { const cur = i === h.length ? 0 : h[i]; while (st.length && cur < h[st.at(-1)]) { const H = h[st.pop()], l = st.length ? st.at(-1) + 1 : 0, a = H * (i - l); rc = [l, i - 1, H]; if (a > best) { best = a; br = rc; } T.s('o', `${cur} ছোট, তাই ${H} উচ্চতা আর ডানে যাবে না। ${H} × ${i - l} = **${a}**। রেকর্ড ${best}।`); rc = null; } st.push(i); if (i < h.length) T.s('p', `${cur} stack এ গেলো, এখনো জানে না কতদূর যাবে।`); }
    i = undefined; T.s('r', `সবচেয়ে বড় পোস্টার **${best}**।`); return best;
  } });

D('queue', { ch: 13, t: 'Queue: আগে এলে আগে', fn: 'runQueue', big: ['push/shift O(1)', 'O(n)'],
  story: '🎫 ট্রেনের টিকিট কাউন্টার: যে আগে এসেছে সে আগে পাবে। প্রথম জন টিকিট নিয়ে চলে গেলে সবাই কি এক পা করে এগোবে? ১০ হাজার মানুষের লাইনে সেটা বিরাট কাজ। তার চেয়ে সবাই দাঁড়িয়ে থাকুক, শুধু **“এখন কার পালা” তীরটা (head)** এক ঘর সরাও।',
  tip: '`array.shift()` করলে বাকি সবাইকে এক ঘর সরতে হয়, তাই O(n)। head তীর সরালে O(1)। ছোট লাইনে পার্থক্য চোখে পড়ে না, কিন্তু বড় গ্রাফে BFS চালাতে গিয়ে এখানেই কোড ধীর হয়। (ইনপুটে "out" মানে লাইন থেকে একজন বেরোলো।)',
  code: `class Queue {
  constructor() { this.items = []; this.head = 0; }
  push(x) { this.items.push(x); } //@p
  shift() { return this.items[this.head++]; } //@s
  get size() { return this.items.length - this.head; }
}
function runQueue(ops) {
  const q = new Queue(), served = [];
  for (const o of ops)
    if (o === "out") served.push(q.shift()); else q.push(o);
  return served; //@r
}`, in: { ops: ['রিমি', 'তুহিন', 'out', 'নীলা', 'out', 'সাদ', 'out'] }, max: 12, fix: (i) => { let n = 0; for (const o of i.ops) if (o === 'out') { if (--n < 0) return 'লাইন খালি থাকলে কেউ বেরোতে পারে না।'; } else n++; },
  go(T, { ops }) {
    const it = [], sv = []; let h = 0; T.show(() => ({ head: h, size: it.length - h }), () => [Arr('q', it, { label: 'লাইন', cw: 84, slots: 4, c: (i) => i < h ? 'dim' : i === h ? 'on' : 'a', p: { head: h } }), Arr('s', sv, { label: 'টিকিট পেয়েছে', cw: 84, idx: false, slots: 4, c: () => 'ok' })]);
    for (const o of ops) if (o === 'out') { const x = it[h++]; sv.push(x); T.s('s', `**${x}** সবার আগে এসেছিল, তাই সে পেলো। head এক ঘর সরলো।`); } else { it.push(o); T.s('p', `**${o}** লাইনের শেষে দাঁড়ালো।`); } T.s('r', 'যে ক্রমে এসেছে, সেই ক্রমেই পেয়েছে: FIFO।'); return sv;
  } });

D('window-max', { ch: 13, t: 'Monotonic Deque: জানালার সবচেয়ে বড়', fn: 'maxSlidingWindow', big: ['O(n)', 'O(k)'], lc: 'sliding-window-maximum',
  story: '🏀 কোচ শুধু শেষ k টা ম্যাচের খেলোয়াড়দের থেকে ক্যাপ্টেন বাছবেন, সবচেয়ে ভালো যে। নতুন একজন এলো, পুরনো কয়েকজনের চেয়ে ভালো। ওই দুর্বলরা আর কোনোদিন ক্যাপ্টেন হবে না: নতুন জন ওদের চেয়ে **ভালো, আর থাকবেও বেশিদিন**। তাহলে ওদের লাইনে রেখে লাভ কী?',
  tip: 'লাইনের পেছন থেকে দুর্বলদের বাদ দাও, সামনে থেকে যাদের মেয়াদ শেষ (জানালার বাইরে) তাদের বাদ দাও। যা থাকে তাতে সামনের জনই সেরা। জানালা যত বড়ই হোক, মোট কাজ O(n), কারণ প্রত্যেকে একবার ঢোকে আর একবার বেরোয়।',
  code: `function maxSlidingWindow(nums, k) {
  const dq = [], out = []; // dq তে index
  let head = 0;
  for (let i = 0; i < nums.length; i++) {
    while (dq.length > head && nums[dq.at(-1)] <= nums[i])
      dq.pop(); //@o
    dq.push(i); //@p
    if (dq[head] <= i - k) head++; //@h
    if (i >= k - 1) out.push(nums[dq[head]]); //@w
  }
  return out; //@r
}`, in: { nums: [1, 3, -1, -3, 5, 3, 6, 7], k: 3 }, fix: (i) => (i.k < 1 || i.k > i.nums.length) && 'k ১ থেকে length এর মধ্যে দাও।',
  go(T, { nums, k }) {
    const dq = [], out = []; let i = 0; T.show(() => ({ i, k }), () => [Arr('a', nums, { win: [Math.max(0, i - k + 1), i], c: { [i]: 'on' } }), Arr('d', dq.map((q) => nums[q]), { keys: dq, label: 'deque (সামনে সেরা জন)', slots: k, il: dq.map((q) => '#' + q), c: (q) => q ? 'a' : 'ok' }), Arr('o', out, { label: 'out', idx: false, slots: nums.length - k + 1 })]);
    for (i = 0; i < nums.length; i++) { while (dq.length && nums[dq.at(-1)] <= nums[i]) { const x = nums[dq.pop()]; T.s('o', `${nums[i]} এসে গেছে, পেছনের ${x} আর কখনো সেরা হবে না। বাদ।`); } dq.push(i); T.s('p', `${nums[i]} পেছনে দাঁড়ালো।`); if (dq[0] <= i - k) { const x = nums[dq.shift()]; T.s('h', `${x} জানালার বাইরে চলে গেছে, সামনে থেকে বাদ।`); } if (i >= k - 1) { out.push(nums[dq[0]]); T.s('w', `এই জানালার সবচেয়ে বড় = সামনের জন = **${nums[dq[0]]}**`); } } i = nums.length - 1; T.s('r', `উত্তর [${out}]।`); return out;
  } });

D('ring-buffer', { ch: 13, t: 'Ring Buffer: গোল লাইন', fn: 'runRing', big: ['O(1)', 'O(cap)'], lc: 'design-circular-queue',
  story: '🎠 দোকানের সিসি ক্যামেরা শুধু শেষ কয়েক ঘণ্টার ভিডিও রাখে। জায়গা ভরে গেলে নতুন ভিডিও **সবচেয়ে পুরনোটার উপরেই** লেখা হয়। ৪ সিটের নাগরদোলার মতো: শেষ সিটের পর আবার প্রথম সিট। কাউকে সরাতে হয় না, জায়গাও কখনো বাড়ে না।',
  tip: 'ঘুরে আসার জাদুটা `% cap`: ৪ সিটে ৫ নম্বর ঘর মানে 5 % 4 = 1 নম্বর সিট। “শুধু শেষ N টা দরকার” এমন জায়গায় (log, অডিও, সাম্প্রতিক কাজের তালিকা) এটা আদর্শ, কারণ মেমোরি শুরু থেকেই বাঁধা।',
  code: `function runRing(cap, xs) {
  const a = new Array(cap).fill(null);
  let head = 0, n = 0; //@a
  for (const x of xs) {
    a[(head + n) % cap] = x; //@p
    if (n < cap) n++;
    else head = (head + 1) % cap; // পুরনোটা গেলো //@o
  }
  return Array.from({ length: n }, (_, i) => a[(head + i) % cap]); //@r
}`, in: { cap: 4, xs: [10, 20, 30, 40, 50, 60] }, fix: (i) => (i.cap < 2 || i.cap > 8) && 'cap ২ থেকে ৮ দাও।',
  go(T, { cap, xs }) {
    const a = Array(cap).fill(null); let head = 0, n = 0, w; T.show(() => ({ head, n }), () => [{ id: 'r', w: 300, h: 235, p: a.map((v, i) => { const t = -Math.PI / 2 + i * 2 * Math.PI / cap, x = Math.cos(t) * 85, y = 115 + Math.sin(t) * 85; return [box('c' + i, x, y, 50, 50, v === null ? '' : v, i === w ? 'on' : v === null ? 'ghost' : 'a', { r: 25 }), txt('i' + i, Math.cos(t) * 48, 115 + Math.sin(t) * 48, i, 'idx', 13)]; }).flat().concat((() => { const t = -Math.PI / 2 + head * 2 * Math.PI / cap; return [line('h', 0, 115, Math.cos(t) * 85, 115 + Math.sin(t) * 85, 'next', { ar: 52 }), txt('ht', 0, 133, 'head', 'note', 13)]; })()) }]); T.s('a', `${bn(cap)}টা সিট, সব খালি।`);
    for (const x of xs) { w = (head + n) % cap; const old = a[w]; a[w] = x; if (n < cap) { n++; T.s('p', `**${x}** বসলো ${w} নম্বর সিটে।`); } else { head = (head + 1) % cap; T.s('o', `জায়গা নেই! সবচেয়ে পুরনো ${old} উঠে গেলো, **${x}** বসলো। head সরলো।`); } } w = undefined; const r = Array.from({ length: n }, (_, i) => a[(head + i) % cap]); T.s('r', `পুরনো থেকে নতুন: [${r}]`); return r;
  } });

D('pool', { ch: 13, t: 'Task Pool: একসাথে সর্বোচ্চ কয়টা', fn: 'poolOrder', big: ['O(n · limit)', 'O(n)'],
  story: '🏦 ব্যাংকে কাউন্টার মাত্র ২টা, গ্রাহক অনেক। সবাইকে একসাথে ঢুকতে দিলে হট্টগোল, একজন একজন করে ডাকলে একটা কাউন্টার বসে থাকে। ঠিক নিয়ম: **যেই কাউন্টার খালি হলো, পরের জন ঢুকলো**। ১০০টা ছবি আপলোডের সময়ও এভাবে একসাথে ২-৩টা করে পাঠানো হয়, যাতে সার্ভার বা নেট হাঁপিয়ে না যায়।',
  tip: '`active < limit` হলে সাথে সাথে চালাও, নইলে লাইনে রাখো। আসল কৌশল কাজ শেষের মুহূর্তে: active এক কমাও, আর লাইনের পরের জনকে ডাকো। (নোটের `createPool` এর ভেতরের নিয়ম এটাই, এখানে সময়টা হাতে গোনা হয়েছে।)',
  code: `// times[i] = i নম্বর কাজে কত সময় লাগে
function poolOrder(limit, times) {
  const queue = times.map((t, i) => ({ i, t }));
  let active = [], now = 0;
  const finished = [];
  while (queue.length || active.length) {
    while (active.length < limit && queue.length) {
      const job = queue.shift();
      active.push({ i: job.i, end: now + job.t }); //@s
    }
    active.sort((a, b) => a.end - b.end || a.i - b.i);
    const done = active.shift();
    now = done.end; //@d
    finished.push(done.i);
  }
  return finished; //@r
}`, in: { limit: 2, times: [3, 5, 2, 4, 1] }, max: 7, fix: (i) => (i.limit < 1 || i.limit > 4 || i.times.some((t) => t < 1 || t > 9)) && 'limit ১–৪, প্রতি কাজ ১–৯ সময়।',
  go(T, { limit, times }) {
    const q = times.map((t, i) => ({ i, t })), fin = [], sl = Array(limit).fill(null), hist = Array.from({ length: limit }, () => []); let now = 0; const nm = (i) => 'কাজ' + bn(i + 1), mx = times.reduce((a, b) => a + b, 0);
    T.show(() => ({ 'সময়': now, active: sl.filter(Boolean).length, limit }), () => [Arr('q', q.map((x) => nm(x.i)), { keys: q.map((x) => x.i), cw: 68, idx: false, label: 'লাইনে অপেক্ষায়', slots: 1 }), Time('t', hist.map((h, i) => ({ n: 'কাউন্টার ' + bn(i + 1), ev: h.map((e) => ({ ...e, c: e.to <= now ? 'ok' : 'on' })) })), { now, max: Math.max(mx, 4), tick: 1 }), Arr('f', fin.map(nm), { cw: 68, idx: false, label: 'শেষ', slots: 1, c: () => 'ok' })]);
    while (q.length || sl.some(Boolean)) { for (let s = 0; s < limit; s++) if (!sl[s] && q.length) { const j = q.shift(); sl[s] = { i: j.i, end: now + j.t }; hist[s].push({ t: now, to: now + j.t, s: nm(j.i), k: 'j' + j.i }); T.s('s', `কাউন্টার ${bn(s + 1)} খালি, **${nm(j.i)}** ঢুকলো (${bn(j.t)} সময় লাগবে)।`); } const d = sl.filter(Boolean).sort((a, b) => a.end - b.end || a.i - b.i)[0]; now = d.end; sl[sl.indexOf(d)] = null; fin.push(d.i); T.s('d', `সময় ${bn(now)}: **${nm(d.i)}** শেষ।`); } T.s('r', `কখনোই ${bn(limit)}টার বেশি একসাথে চলেনি।`); return fin;
  } });
