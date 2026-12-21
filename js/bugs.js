/* bugs.js — 🐞 বাগ খোঁজো: কোডে একটা ভুল লুকানো, অ্যানিমেশন দেখে ভুল লাইনটা ধরো
 * D(...) এর সাথে bug: { tag: 'ভুল লাইনের //@tag', why: 'কেন ভুল', fix: 'ঠিক লাইন' }
 */
D('bug-sum', { ch: 3, t: '🐞 বাগ খোঁজো: যোগফল কেন NaN?', fn: 'sum', big: ['O(n)', 'O(1)'],
  bug: { tag: 'i', why: '`i <= a.length` হলে লুপ একবার বেশি ঘোরে। শেষ ঘরের পরে আর কোনো ঘর নেই, তাই `a[i]` হয়ে যায় `undefined`। কোনো সংখ্যার সাথে undefined যোগ করলেই NaN (Not a Number, মানে “সংখ্যা না”)!', fix: 'for (let i = 0; i < a.length; i++) {' },
  story: '🧮 বন্ধুর জন্মদিনে কে কত টাকা দিলো, সব যোগ করবো। কিন্তু উত্তর আসছে **NaN**, মানে “এটা কোনো সংখ্যাই না”! কোথায় গড়বড়?',
  tip: 'Array এর ঘর গোনা শুরু হয় ০ থেকে, তাই শেষ ঘরের নম্বর `length - 1`। লুপে `<` দাও, `<=` না।',
  code: `function sum(a) {
  let s = 0; //@s
  for (let i = 0; i <= a.length; i++) { //@i
    s += a[i]; //@add
  }
  return s; //@r
}`, in: { a: [20, 50, 10, 30] }, max: 8,
  go(T, { a }) {
    let s = 0, i; const n = a.length;
    T.show(() => ({ i, 's (যোগফল)': s, 'a[i]': i !== undefined ? (i < n ? a[i] : 'undefined') : undefined }), () => [Arr('a', [...a, '❓'], { c: (q) => q === n ? (i === n ? 'no' : 'ghost') : q === i ? 'on' : q < i ? 'dim' : '', p: i >= 0 ? { i } : {}, il: [...a.map((_, q) => q), 'নেই!'] })]);
    T.s('s', 'যোগফল s শুরু করলাম ০ দিয়ে।');
    for (i = 0; i <= n; i++) {
      T.s('i', `i = ${i}। শর্ত: ${i} <= ${n}? ${i <= n ? 'হ্যাঁ, তাই লুপ চলবে।' : ''}`);
      if (i < n) { s += a[i]; T.s('add', `a[${i}] = ${a[i]} যোগ করলাম। এখন s = **${s}**`); }
      else { s = NaN; T.s('add', `😱 a[${i}] বলে কোনো ঘরই নেই, তাই এটা **undefined**। ${a.reduce((x, y) => x + y, 0)} + undefined = **NaN**!`); }
    }
    T.s('r', 'ফেরত দিলাম **NaN**। সব টাকা গেলো কোথায়? 🤔 কোন লাইনটা লুপকে একবার বেশি ঘুরালো?'); return s;
  } });

D('bug-max', { ch: 3, t: '🐞 বাগ খোঁজো: সবচেয়ে বড় সংখ্যা ০?', fn: 'maxOf', big: ['O(n)', 'O(1)'],
  bug: { tag: 'b', why: 'best শুরু করেছি ০ দিয়ে। কিন্তু সব সংখ্যা যদি ঋণাত্মক (০ এর চেয়ে ছোট) হয়, কেউই ০ কে হারাতে পারে না। ফলে উত্তর আসে ০, অথচ ০ তো লিস্টেই নেই! প্রথম সংখ্যাটা দিয়েই শুরু করা উচিত।', fix: 'let best = a[0];' },
  story: '🥶 শীতের এক সপ্তাহে প্রতিদিনের তাপমাত্রা লিখেছি। সবচেয়ে **কম ঠান্ডা** দিনটা খুঁজবো, মানে সবচেয়ে বড় সংখ্যা। কিন্তু উত্তর আসছে ০ ডিগ্রি, যেটা কোনো দিনই ছিলো না!',
  tip: 'সবচেয়ে বড় বা ছোট খোঁজার সময় শুরু করো লিস্টের প্রথম জিনিস দিয়ে (অথবা -Infinity দিয়ে)। কোনো মনগড়া সংখ্যা দিয়ে না।',
  code: `function maxOf(a) {
  let best = 0; //@b
  for (const x of a) {
    if (x > best) best = x; //@c
  }
  return best; //@r
}`, in: { a: [-5, -2, -9, -3] }, max: 8,
  go(T, { a }) {
    let best = 0, i;
    T.show(() => ({ x: a[i], best }), () => [Arr('a', a, { c: (q) => a[q] === best && q <= i ? 'ok' : q === i ? 'on' : q < i ? 'dim' : '', p: i >= 0 ? { x: i } : {}, label: 'তাপমাত্রা' }), Txt('b', `best = ${best}`, 'head', 22)]);
    T.s('b', 'best শুরু করলাম **০** দিয়ে।');
    for (i = 0; i < a.length; i++) { const x = a[i]; if (x > best) { best = x; T.s('c', `${x} > ${best}? হ্যাঁ! best এখন ${x}।`); } else T.s('c', `${x} কি ${best} এর চেয়ে বড়? **না**। best বদলালো না।`); }
    T.s('r', `উত্তর এলো **${best}**। কিন্তু ${best} তো লিস্টেই নেই! 😵 কোন লাইনে গোলমাল?`); return best;
  } });

D('bug-two-sum', { ch: 4, t: '🐞 বাগ খোঁজো: নিজের সাথেই জোড়া?', fn: 'twoSum', big: ['O(n)', 'O(n)'],
  bug: { tag: 'set', why: 'নিজেকে খাতায় আগে লিখে ফেলেছি, তারপর খুঁজছি। তাই 3 খুঁজতে গিয়ে নিজেকেই (3) পেয়ে গেছি, উত্তর এলো [0, 0]। একই জিনিস দুইবার কেনা যায় না! আগে খুঁজতে হবে, তারপর খাতায় লিখতে হবে।', fix: 'seen.set(nums[i], i); // এই লাইনটা if এর পরে যাবে' },
  story: '🛒 ৬ টাকায় **দুইটা আলাদা** জিনিস কিনবো। দাম: 3, 4, 2। ঠিক উত্তর 4 + 2। কিন্তু কোড বলছে [0, 0], মানে একই 3 টাকার জিনিস দুইবার! কেন?',
  tip: 'Two Sum এ ক্রম খুব জরুরি: আগে “আমার সঙ্গী আছে কি?” দেখো, তারপর নিজেকে খাতায় লেখো।',
  code: `function twoSum(nums, target) {
  const seen = new Map();
  for (let i = 0; i < nums.length; i++) {
    seen.set(nums[i], i); //@set
    const need = target - nums[i]; //@need
    if (seen.has(need)) //@q
      return [seen.get(need), i]; //@r
  }
  return []; //@n
}`, in: { nums: [3, 4, 2], target: 6 },
  go(T, { nums, target }) {
    const seen = new Map(); let i, need, hit = -1;
    T.show(() => ({ i, need, target }), () => [Arr('a', nums, { c: (q) => q === hit ? 'no' : q === i ? 'on' : q < i ? 'dim' : '', p: i >= 0 ? { i } : {} }), Dict('m', seen, { label: 'খাতা (দাম → জায়গা)', c: (k) => k === need && seen.has(k) ? 'no' : '' })]);
    for (i = 0; i < nums.length; i++) {
      seen.set(nums[i], i); need = undefined; T.s('set', `${nums[i]} কে খাতায় লিখে ফেললাম: ${nums[i]} → ${i}।`);
      need = target - nums[i]; T.s('need', `${nums[i]} এর সঙ্গী লাগবে ${target} − ${nums[i]} = **${need}**।`);
      if (seen.has(need)) { hit = seen.get(need); T.s('q', `খাতায় ${need} আছে! জায়গা ${seen.get(need)}…`); T.s('r', `উত্তর [${seen.get(need)}, ${i}]। ${seen.get(need) === i ? '😱 কিন্তু এটা তো **নিজের সাথেই** জোড়া! একই জিনিস দুইবার কেনা যায় না।' : ''}`); return [seen.get(need), i]; }
      T.s('q', `খাতায় ${need} নেই, সামনে যাই।`);
    }
    T.s('n', 'কিছু পেলাম না।'); return [];
  } });

D('bug-binary', { ch: 10, t: '🐞 বাগ খোঁজো: Binary Search আটকে গেলো!', fn: 'search', big: ['O(log n)', 'O(1)'],
  bug: { tag: 'L', why: '`lo = mid` লিখলে mid ঘরটা আবার খোঁজার ভেতরে থেকে যায়। শেষে lo আর mid একই জায়গায় দাঁড়িয়ে থাকে, জানালা আর ছোট হয় না, লুপ চলতেই থাকে (infinite loop)! mid তো দেখা শেষ, তাই lo কে mid এর এক ঘর ডানে নিতে হবে।', fix: 'if (a[mid] < x) lo = mid + 1;' },
  story: '📖 অভিধানে শব্দ খোঁজার মতো, প্রতিবার অর্ধেক বাদ দিয়ে খুঁজছি। কিন্তু 11 খুঁজতে গিয়ে কোড **একই জায়গায় ঘুরপাক** খাচ্ছে, আর থামছেই না!',
  tip: 'Binary Search এ প্রতিবার খোঁজার জানালা ছোট হতেই হবে। mid দেখা শেষ হলে `mid + 1` বা `mid - 1`, শুধু mid না।',
  code: `function search(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; //@m
    if (a[mid] === x) return mid; //@y
    if (a[mid] < x) lo = mid; //@L
    else hi = mid - 1; //@R
  }
  return -1; //@n
}`, in: { a: [1, 3, 5, 7, 9, 11], x: 11 }, max: 10,
  fix: (i) => i.a.some((v, j) => j && i.a[j - 1] > v) && 'a সাজানো (ছোট থেকে বড়) হতে হবে।',
  go(T, { a, x }) {
    let lo = 0, hi = a.length - 1, mid, same = 0;
    T.show(() => ({ lo, mid, hi, x }), () => [Arr('a', a, { win: [lo, hi], c: (q) => q === mid ? 'on' : q < lo || q > hi ? 'dim' : '', p: { lo, mid, hi } })]);
    while (lo <= hi) {
      mid = (lo + hi) >> 1; T.s('m', `জানালা ${lo} থেকে ${hi}। মাঝখানে mid = ${mid}, সেখানে **${a[mid]}**।`);
      if (a[mid] === x) { T.s('y', `পেয়ে গেছি! ${x} আছে ${mid} নম্বর ঘরে। 🎉`); return mid; }
      if (a[mid] < x) { const old = lo; lo = mid; T.s('L', `${a[mid]} < ${x}, তাই ডানে যাই: lo = ${mid}।${old === lo ? ' 😵 কিন্তু lo তো **একটুও নড়লো না**!' : ''}`); if (old === lo && ++same >= 2) { T.s('L', '🔁 আবার একই জায়গা, আবার একই জায়গা… লুপটা কখনোই থামবে না! কোন লাইনটা জানালা ছোট করছে না?'); return -1; } }
      else { hi = mid - 1; T.s('R', `${a[mid]} > ${x}, তাই বামে যাই: hi = ${hi}।`); }
    }
    T.s('n', 'পাওয়া গেলো না।'); return -1;
  } });
