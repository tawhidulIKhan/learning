/* চ্যাপ্টার ৫–৮ : Two Pointers, Sliding Window, Prefix Sum, Recursion */
const isSorted = (a) => a.every((x, i) => !i || a[i - 1] <= x);
const needSorted = (k) => (i) => !isSorted(i[k]) && 'সংখ্যাগুলো ছোট থেকে বড় সাজিয়ে দাও।';

D('two-sum-sorted', { ch: 5, t: 'দুই প্রান্ত থেকে: Two Sum II', fn: 'twoSumSorted', big: ['O(n)', 'O(1)'], lc: 'two-sum-ii-input-array-is-sorted',
  story: '⚖️ সবাই ওজন অনুযায়ী লাইনে দাঁড়ানো, বামে সবচেয়ে হালকা, ডানে সবচেয়ে ভারী। দুজনের মোট ওজন ঠিক একটা সংখ্যা হতে হবে। দুই মাথার দুজনকে নাও। বেশি হয়ে গেলো? সবচেয়ে হালকা জনের সাথেও যদি ভারী জন বেশি হয়, তাহলে **আর কারো সাথেই তার হবে না**। সে চিরতরে বাদ।',
  tip: 'যোগফল বেশি হলে ডানের আঙুল বামে আনো, কম হলে বামেরটা ডানে। প্রতি ধাপে একজন **নিশ্চিতভাবে** বাদ পড়ে, তাই এক হাঁটাতেই শেষ। তালিকা সাজানো না থাকলে এই যুক্তি খাটে না, তখন Map ধরো।',
  code: `function twoSumSorted(a, target) {
  let L = 0, R = a.length - 1; //@a
  while (L < R) {
    const sum = a[L] + a[R]; //@s
    if (sum === target) return [L + 1, R + 1]; //@y
    if (sum < target) L++; //@l
    else R--; //@r
  }
  return []; //@n
}`, in: { a: [1, 3, 4, 6, 8, 11], target: 10 }, fix: needSorted('a'),
  go(T, { a, target }) {
    let L = 0, R = a.length - 1, sum, c; T.show(() => ({ L, R, sum, target }), () => [Arr('a', a, { c: (i) => i < L || i > R ? 'dim' : i === L || i === R ? c || 'on' : '', p: { L, R } })]);
    T.s('a', 'এক আঙুল সবচেয়ে বামে, আরেকটা সবচেয়ে ডানে।');
    while (L < R) {
      sum = a[L] + a[R]; T.s('s', `${a[L]} + ${a[R]} = **${sum}**`);
      if (sum !== target) T.ask(`যোগফল ${sum}, দরকার ${target}। কোন আঙুল নড়বে?`, ['L ডানে যাবে', 'R বামে যাবে'], sum < target ? 0 : 1);
      if (sum === target) { c = 'ok'; T.s('y', `মিলে গেছে! উত্তর [${L + 1}, ${R + 1}] (এই প্রশ্নে গোনা ১ থেকে)। 🎉`); return [L + 1, R + 1]; }
      if (sum < target) { L++; T.s('l', `কম হলো। ${a[L - 1]} সবচেয়ে বড়টাকে নিয়েও পারলো না, তাই ওকে বাদ।`); } else { R--; T.s('r', `বেশি হলো। ${a[R + 1]} সবচেয়ে ছোটটাকে নিয়েও বেশি, তাই ওকে বাদ।`); }
    }
    T.s('n', 'আঙুল দুটো মিলে গেছে, জোড়া নেই।'); return [];
  } });

D('palindrome', { ch: 5, t: 'Palindrome: আয়নায় একই?', fn: 'isPalindrome', big: ['O(n)', 'O(1)'], lc: 'valid-palindrome',
  story: '🪞 “madam” উল্টো করে পড়লেও “madam”। যাচাই করতে পুরো শব্দ উল্টে আরেকটা কপি বানাতে হয় না। দুই মাথায় দুই আঙুল রাখো, অক্ষর মেলাও, এক ঘর করে ভেতরে আসো। ফাঁকা, কমা এসব টপকে যাও। কোথাও না মিললে সেখানেই উত্তর “না”।',
  tip: 'বাইরে থেকে ভেতরে মেলাতে মেলাতে দুই আঙুল মাঝে এসে মিললে সেটা palindrome। বাড়তি কোনো জায়গা লাগে না, আর প্রথম অমিলেই থামা যায়।',
  code: `function isPalindrome(s) {
  const ok = (c) => /[a-z0-9]/i.test(c);
  let L = 0, R = s.length - 1; //@a
  while (L < R) {
    if (!ok(s[L])) { L++; continue; } //@l
    if (!ok(s[R])) { R--; continue; } //@r
    if (s[L].toLowerCase() !== s[R].toLowerCase()) return false; //@x
    L++; R--; //@m
  }
  return true; //@y
}`, in: { s: 'Race, e-car' }, max: 22,
  go(T, { s }) {
    const ok = (c) => /[a-z0-9]/i.test(c), dn = {}; let L = 0, R = s.length - 1, c; T.show(() => ({ L, R }), () => [Arr('a', [...s].map((q) => q === ' ' ? '␣' : q), { c: (i) => dn[i] || (i === L || i === R ? c || 'on' : ''), p: { L, R }, idx: false })]);
    T.s('a', 'দুই আঙুল দুই মাথায়।');
    while (L < R) {
      if (!ok(s[L])) { dn[L] = 'dim'; L++; T.s('l', 'বামেরটা অক্ষর না, টপকে গেলাম।'); continue; } if (!ok(s[R])) { dn[R] = 'dim'; R--; T.s('r', 'ডানেরটা অক্ষর না, টপকে গেলাম।'); continue; }
      const a = s[L].toLowerCase(), b = s[R].toLowerCase(); if (a !== b) { c = 'no'; T.s('x', `“${a}” আর “${b}” আলাদা! palindrome না।`); return false; }
      dn[L] = dn[R] = 'ok'; T.s('m', `“${a}” = “${b}” ✔ মিলেছে, দুজনেই ভেতরে আসবে।`); L++; R--;
    }
    T.s('y', 'সব মিলেছে! এটা palindrome। 🎉'); return true;
  } });

D('three-sum', { ch: 5, t: '3Sum: একজনকে ধরো, বাকি দুজন খোঁজো', fn: 'threeSum', big: ['O(n²)', 'O(1)'], lc: '3sum',
  story: '👨‍👩‍👦 তিনজনের পয়েন্ট যোগ করে ঠিক **০** বানাতে হবে। তিনজনকে একসাথে খুঁজতে গেলে মাথা ঘুরবে, লুপও লাগবে তিনটা। তাই একজনকে **চেয়ারে বসিয়ে দাও** (i)। এখন প্রশ্নটা ছোট হয়ে গেলো: বাকিদের মধ্যে কোন দুজন মিলে একে শূন্য করে? সেটা তো তুমি আগেই পারো!',
  tip: 'কঠিন প্রশ্নকে জানা প্রশ্নে নামিয়ে আনো: সাজাও, একজনকে স্থির করো, বাকিটা দুই আঙুলের Two Sum। একই উত্তর যেন দুবার না আসে, তাই পাশাপাশি একই মান পেলে টপকে যাও। সময় O(n³) থেকে O(n²) হয়ে যায়।',
  code: `function threeSum(nums) {
  nums.sort((a, b) => a - b); //@a
  const res = [];
  for (let i = 0; i < nums.length - 2; i++) {
    if (i > 0 && nums[i] === nums[i - 1]) continue; //@d
    let L = i + 1, R = nums.length - 1; //@i
    while (L < R) {
      const s = nums[i] + nums[L] + nums[R];
      if (s < 0) L++; //@l
      else if (s > 0) R--; //@r
      else {
        res.push([nums[i], nums[L], nums[R]]); //@p
        L++; R--;
        while (L < R && nums[L] === nums[L - 1]) L++; //@k
      }
    }
  }
  return res; //@e
}`, in: { nums: [-1, 0, 1, 2, -1, -4] }, max: 9,
  go(T, { nums }) {
    const keys = nums.map((_, i) => i).sort((a, b) => nums[a] - nums[b]); let i, L, R, s, c; const res = []; const orig = nums.slice(); let kk = nums.map((_, q) => q), v = orig;
    T.show(() => ({ i, L, R, s }), () => [Arr('a', v, { keys: kk, c: (q) => q === i ? 'b' : q === L || q === R ? c || 'on' : q < i ? 'dim' : '', p: i === undefined ? {} : { i, L, R } }), Dict('r', res.map((x) => [x]), { label: 'res (পাওয়া তিনজন)', c: () => 'ok' })]);
    T.s('a', 'এলোমেলো অবস্থা। আগে সাজাতে হবে।'); kk = keys; v = nums; nums.sort((a, b) => a - b); T.s('a', 'ছোট থেকে বড় সাজালাম।');
    for (i = 0; i < nums.length - 2; i++) {
      L = R = s = undefined; if (i > 0 && nums[i] === nums[i - 1]) { T.s('d', `${nums[i]} কে একটু আগেই স্থির ধরেছিলাম। আবার ধরলে একই উত্তর আসবে, টপকাই।`); continue; }
      L = i + 1; R = nums.length - 1; T.s('i', `**${nums[i]}** কে স্থির ধরলাম। বাকি দুজনের যোগ হতে হবে ${-nums[i]}।`);
      while (L < R) {
        s = nums[i] + nums[L] + nums[R]; const m = `${nums[i]} + ${nums[L]} + ${nums[R]} = ${s}`;
        if (s < 0) { T.s('l', `${m}, কম। L ডানে যাবে।`); L++; } else if (s > 0) { T.s('r', `${m}, বেশি। R বামে যাবে।`); R--; }
        else { c = 'ok'; res.push([nums[i], nums[L], nums[R]]); T.s('p', `${m} 🎉 লিখে রাখলাম।`); c = ''; L++; R--; while (L < R && nums[L] === nums[L - 1]) { L++; T.s('k', 'একই মান আবার, L আরেক ঘর এগোলো।'); } }
      }
    }
    i = L = R = undefined; T.s('e', `মোট ${bn(res.length)}টা দল পেলাম।`); return res;
  } });

D('max-area', { ch: 5, t: 'সবচেয়ে বেশি পানির পাত্র', fn: 'maxArea', big: ['O(n)', 'O(1)'], lc: 'container-with-most-water',
  story: '🪣 সারি সারি খাড়া দেয়াল, যেকোনো দুইটা বেছে মাঝে পানি রাখবে। পানি ওঠে শুধু **ছোট** দেয়ালটা পর্যন্ত, তার উপরে গেলেই উপচে পড়ে। শুরু করো সবচেয়ে দূরের দুই দেয়াল দিয়ে। এবার কোনটা সরাবে? ছোটটা, কারণ পানি আটকে আছে **ওর জন্যই**।',
  tip: 'পানি = ছোট দেয়াল × দূরত্ব। বড় দেয়াল সরালে দূরত্ব কমে, অথচ উচ্চতা ওই ছোটটাতেই আটকে থাকে, তাই লাভ হওয়া অসম্ভব। ছোটটা সরালে অন্তত আশা আছে। এই “এটা করে লাভ নেই” প্রমাণটাই হাজার হাজার জোড়া না দেখে বাদ দিতে দেয়।',
  code: `function maxArea(h) {
  let L = 0, R = h.length - 1, best = 0; //@a
  while (L < R) {
    const water = Math.min(h[L], h[R]) * (R - L); //@w
    best = Math.max(best, water); //@b
    if (h[L] < h[R]) L++; //@l
    else R--; //@r
  }
  return best; //@e
}`, in: { h: [1, 8, 6, 2, 5, 4, 8, 3, 7] }, fix: (i) => i.h.some((x) => x < 0) && 'দেয়াল negative হয় না।',
  go(T, { h }) {
    let L = 0, R = h.length - 1, best = 0, water, bi = [0, h.length - 1], e = false;
    T.show(() => ({ L, R, water, best }), () => {
      const A = Arr('a', h, { bars: true, c: (i) => e ? (bi.includes(i) ? 'ok' : 'dim') : i === L || i === R ? 'on' : i < L || i > R ? 'dim' : '', p: { L, R } });
      const l = e ? bi[0] : L, r = e ? bi[1] : R, n = h.length, cw = clamp(660 / n, 25, 50), H = (Math.min(h[l], h[r]) / Math.max(...h, 1)) * 112;
      if (l < r) A.p.push(box('wtr', ((l + r) / 2 - (n - 1) / 2) * cw, 122 - H / 2, (r - l) * cw, H, '', 'water', { z: 0, r: 2 })); return [A];
    });
    T.s('a', 'সবচেয়ে চওড়া পাত্র দিয়ে শুরু: দুই মাথার দুই দেয়াল।');
    while (L < R) {
      water = Math.min(h[L], h[R]) * (R - L); T.s('w', `ছোট দেয়াল ${Math.min(h[L], h[R])} × দূরত্ব ${R - L} = **${water}** পানি।`);
      if (water > best) { best = water; bi = [L, R]; T.s('b', `নতুন রেকর্ড ${best}! 🏆`); }
      T.ask(`বাম দেয়াল ${h[L]}, ডান দেয়াল ${h[R]}। কোনটা সরাবে?`, ['বামেরটা', 'ডানেরটা'], h[L] < h[R] ? 0 : 1);
      if (h[L] < h[R]) { L++; T.s('l', 'বামের দেয়াল ছোট, ওটাই আটকে রাখছে। L সরলো।'); } else { R--; T.s('r', 'ডানের দেয়াল ছোট (বা সমান), R সরলো।'); }
    }
    e = true; L = R = undefined; T.s('e', `সবচেয়ে বেশি পানি **${best}**।`); return best;
  } });

D('merge-two', { ch: 5, t: 'দুই সাজানো লাইন এক করা', fn: 'merge', big: ['O(n+m)', 'O(n+m)'], lc: 'merge-sorted-array',
  story: '🚶‍♂️🚶‍♀️ দুইটা লাইন, দুটোতেই সবাই উচ্চতা অনুযায়ী দাঁড়ানো। দুটো মিলিয়ে একটা সাজানো লাইন চাই। সবাইকে নতুন করে সাজাতে হবে? না! প্রতি লাইনের সামনের জনই তার লাইনের সবচেয়ে খাটো। তাই শুধু **সামনের দুজনকে** মেলাও, খাটো জন আগে যাবে।',
  tip: 'দুটো তালিকা আগেই সাজানো, সেই খাটুনিটা কাজে লাগাও। প্রতি ধাপে একজন জায়গা পায়, তাই মোট কাজ O(n + m)। একটা লাইন ফুরিয়ে গেলে অন্যটার বাকি সবাই এমনিতেই সাজানো, সোজা পেছনে বসিয়ে দাও। Merge Sort এর প্রাণ এটাই।',
  code: `function merge(a, b) {
  const out = [];
  let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] <= b[j]) out.push(a[i++]); //@a
    else out.push(b[j++]); //@b
  }
  return out.concat(a.slice(i), b.slice(j)); //@r
}`, in: { a: [1, 4, 9], b: [2, 3, 10, 12] }, fix: (i) => !(isSorted(i.a) && isSorted(i.b)) && 'দুটোই ছোট থেকে বড় সাজানো হতে হবে।', max: 7,
  go(T, { a, b }) {
    const out = []; let i = 0, j = 0; T.show(() => ({ i, j }), () => [Arr('a', a, { label: 'a', c: (q) => q < i ? 'dim' : q === i ? 'on' : '', p: { i } }), Arr('b', b, { label: 'b', c: (q) => q < j ? 'dim' : q === j ? 'on' : '', p: { j } }), Arr('o', out, { label: 'out', idx: false, slots: a.length + b.length, c: () => 'ok' })]);
    while (i < a.length && j < b.length) if (a[i] <= b[j]) { out.push(a[i]); T.s('a', `${a[i]} ≤ ${b[j]}, তাই a থেকে **${a[i]}** যাবে।`); i++; } else { out.push(b[j]); T.s('b', `${b[j]} < ${a[i]}, তাই b থেকে **${b[j]}** যাবে।`); j++; }
    out.push(...a.slice(i), ...b.slice(j)); i = a.length; j = b.length; T.s('r', 'একটা লাইন শেষ। অন্যটার বাকি সবাই আগে থেকেই সাজানো, একসাথে জুড়ে দিলাম।'); return out;
  } });

D('sort-colors', { ch: 5, t: 'Sort Colors: তিন রঙ আলাদা করা', fn: 'sortColors', big: ['O(n)', 'O(1)'], lc: 'sort-colors',
  story: '🔴⚪🔵 তিন রঙের বল এলোমেলো: 0, 1, 2। একবার হেঁটেই রঙ ধরে সাজাতে হবে। বুদ্ধি: 0 পেলে বাম দিকে পাঠাও, 2 পেলে ডান দিকে। **1 কে নিয়ে কিছুই করতে হয় না**, দুই পাশ গুছিয়ে গেলে সে নিজে থেকেই মাঝে পড়ে যায়।',
  tip: '0 পেলে বামে বদল করে এগোও, 1 পেলে শুধু এগোও। কিন্তু 2 পেলে ডানে বদল করে **দাঁড়িয়ে থাকো**: ডান দিক থেকে যে বলটা এলো, তার রঙ তো এখনো দেখোইনি! এই এক জায়গাতেই বেশিরভাগ মানুষ ভুল করে।',
  code: `function sortColors(a) {
  let low = 0, mid = 0, high = a.length - 1; //@a
  while (mid <= high) {
    if (a[mid] === 0) {
      [a[low], a[mid]] = [a[mid], a[low]]; //@z
      low++; mid++;
    } else if (a[mid] === 1) {
      mid++; //@o
    } else {
      [a[mid], a[high]] = [a[high], a[mid]]; //@t
      high--;
    }
  }
  return a; //@r
}`, in: { a: [2, 0, 2, 1, 1, 0] }, fix: (i) => i.a.some((x) => ![0, 1, 2].includes(x)) && 'শুধু 0, 1, 2 দাও।',
  go(T, { a }) {
    const keys = a.map((_, i) => i); let low = 0, mid = 0, high = a.length - 1; const sw = (x, y) => { [a[x], a[y]] = [a[y], a[x]]; [keys[x], keys[y]] = [keys[y], keys[x]]; };
    T.show(() => ({ low, mid, high }), () => [Arr('a', a, { keys, c: (i, v) => ['no', 'plain', 'a'][v], p: { low, mid, high } })]); T.s('a', 'low: পরের 0 কোথায় বসবে। high: পরের 2 কোথায় বসবে। mid: এখন দেখছি।');
    while (mid <= high) {
      if (a[mid] === 0) { sw(low, mid); low++; mid++; T.s('z', '**0** পেলাম, বাম দলে পাঠালাম। low আর mid দুটোই এগোলো।'); }
      else if (a[mid] === 1) { mid++; T.s('o', '**1** মাঝেই ঠিক আছে, শুধু mid এগোলো।'); }
      else { sw(mid, high); high--; T.s('t', '**2** পেলাম, ডান দলে পাঠালাম। বদলে যে এলো তাকে এখনো দেখিনি, তাই mid দাঁড়িয়ে।'); }
    }
    T.s('r', 'mid high কে পার হলো, সব আলাদা হয়ে গেছে!'); return a;
  } });

D('trap-rain', { ch: 5, t: 'বৃষ্টির পানি জমা', fn: 'trap', big: ['O(n)', 'O(1)'], lc: 'trapping-rain-water',
  story: '🌧️ উঁচুনিচু দেয়ালের সারিতে বৃষ্টি হলো, মোট কত পানি জমবে? একটা ঘরের কথা ভাবো। তার বামের সবচেয়ে উঁচু দেয়াল আর ডানের সবচেয়ে উঁচু দেয়াল, এই দুটোর মধ্যে **যেটা নিচু**, পানি ততদূরই উঠবে। এর বেশি হলে সেদিক দিয়েই গড়িয়ে যাবে।',
  tip: 'ঘরের পানি = দুই পাশের নিচু দেয়ালটা − ঘরের নিজের উচ্চতা। দুই আঙুলে হাঁটলে যে পাশের সর্বোচ্চ দেয়াল নিচু, সেই পাশের হিসাব **এখনই পাকা**, কারণ অন্য পাশে অন্তত ততটা উঁচু দেয়াল আছেই। তাই মাঝের বাকি দেয়াল না দেখেই হিসাব করা যায়।',
  code: `function trap(h) {
  let L = 0, R = h.length - 1; //@a
  let lm = 0, rm = 0, water = 0;
  while (L < R) {
    if (h[L] < h[R]) {
      lm = Math.max(lm, h[L]);
      water += lm - h[L]; //@l
      L++;
    } else {
      rm = Math.max(rm, h[R]);
      water += rm - h[R]; //@r
      R--;
    }
  }
  return water; //@e
}`, in: { h: [0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1] }, fix: (i) => i.h.some((x) => x < 0) && 'উচ্চতা negative হয় না।',
  go(T, { h }) {
    const f = h.map(() => 0); let L = 0, R = h.length - 1, lm = 0, rm = 0, water = 0;
    T.show(() => ({ L, R, lm, rm, water }), () => [Arr('a', h, { bars: true, fill: f, c: (i) => i === L || i === R ? 'on' : '', p: { L, R } })]); T.s('a', 'দুই পাশ থেকে দুই আঙুল। lm = বামের সর্বোচ্চ, rm = ডানের সর্বোচ্চ।');
    while (L < R) if (h[L] < h[R]) { lm = Math.max(lm, h[L]); f[L] = lm - h[L]; water += f[L]; T.s('l', f[L] ? `বামে সর্বোচ্চ ${lm}, এখানে ${h[L]}। তাই **${f[L]}** পানি জমলো। 💧` : `${h[L]} উচ্চতায় পানি দাঁড়াবে না। বামের সর্বোচ্চ ${lm}।`); L++; } else { rm = Math.max(rm, h[R]); f[R] = rm - h[R]; water += f[R]; T.s('r', f[R] ? `ডানে সর্বোচ্চ ${rm}, এখানে ${h[R]}। তাই **${f[R]}** পানি জমলো। 💧` : `${h[R]} উচ্চতায় পানি দাঁড়াবে না। ডানের সর্বোচ্চ ${rm}।`); R--; }
    T.s('e', `মোট পানি **${water}**।`); return water;
  } });

D('max-sum-k', { ch: 6, t: 'ফিক্সড জানালা: k টার সেরা যোগফল', fn: 'maxSumK', big: ['O(n)', 'O(1)'], lc: 'maximum-average-subarray-i',
  story: '🚌 বাসের জানালা দিয়ে একসাথে ৩টা দোকান দেখা যায়। কোন তিনটার মোট বিক্রি সবচেয়ে বেশি? বাস একটু এগোলে আগের দুইটা দোকান তো থেকেই যায়, শুধু ডানে **একটা নতুন** ঢোকে আর বামে **একটা হারায়**। তাহলে তিনটাই আবার যোগ করবে কেন?',
  tip: 'নতুন যোগফল = পুরনো যোগফল + যে ঢুকলো − যে বেরোলো। জানালা ৩ এর হোক বা ৩০০০ এর, প্রতি ধাপে কাজ মাত্র দুইটা। প্রশ্নে “পরপর k টা” দেখলেই এই চলন্ত জানালার কথা ভাবো।',
  code: `function maxSumK(a, k) {
  let sum = 0;
  for (let i = 0; i < k; i++) sum += a[i]; //@i
  let best = sum; //@a
  for (let R = k; R < a.length; R++) {
    sum += a[R] - a[R - k]; //@s
    best = Math.max(best, sum); //@b
  }
  return best; //@r
}`, in: { a: [2, 1, 5, 1, 3, 2], k: 3 }, fix: (i) => (i.k < 1 || i.k > i.a.length) && 'k ১ থেকে অ্যারের length এর মধ্যে দাও।',
  go(T, { a, k }) {
    let sum = 0, best, R = -1, w = [0, -1], c = {}; T.show(() => ({ sum, best, k }), () => [Arr('a', a, { win: w, c }), Txt('t', `জানালার যোগফল = ${sum}`)]);
    for (let i = 0; i < k; i++) { sum += a[i]; w = [0, i]; c = { [i]: 'on' }; T.s('i', `প্রথম জানালা বানাচ্ছি: ${a[i]} ঢুকলো, যোগফল ${sum}।`); }
    best = sum; c = {}; T.s('a', `প্রথম জানালার যোগফল ${sum}, এটাই এখন রেকর্ড।`);
    for (R = k; R < a.length; R++) { sum += a[R] - a[R - k]; w = [R - k + 1, R]; c = { [R]: 'ok', [R - k]: 'no' }; T.s('s', `জানালা এক ঘর সরলো: **+${a[R]}** ঢুকলো, **−${a[R - k]}** বেরোলো → ${sum}`); if (sum > best) { best = sum; T.s('b', `নতুন রেকর্ড **${best}**!`); } }
    c = {}; T.s('r', `সেরা যোগফল ${best}।`); return best;
  } });

D('longest-unique', { ch: 6, t: 'ছোট-বড় হওয়া জানালা: রিপিট ছাড়া সবচেয়ে লম্বা', fn: 'lengthOfLongestSubstring', big: ['O(n)', 'O(1)'], lc: 'longest-substring-without-repeating-characters',
  story: '🐛 একটা শুঁয়োপোকা অক্ষর খেতে খেতে এগোচ্ছে, কিন্তু তার পেটে একই অক্ষর দুইটা থাকলে অসুখ করে। মাথা (R) এগিয়ে নতুন অক্ষর খায়। ডাবল হয়ে গেলে লেজ (L) পেছন থেকে গুটিয়ে আনে, **যতক্ষণ না ডাবলটা বেরিয়ে যায়**। সুস্থ অবস্থায় সে সবচেয়ে লম্বা কত হয়েছিল?',
  tip: 'সব “ছোট-বড় হওয়া জানালা” একই তিন ধাপে চলে: **ঢোকাও, নিয়ম ভাঙলে বাম থেকে ছোট করো, তারপর মাপো।** L আর R কখনো পেছনে ফেরে না, তাই প্রতিটা অক্ষর সর্বোচ্চ দুইবার ছোঁয়া হয়: O(n)।',
  code: `function lengthOfLongestSubstring(s) {
  const cnt = new Map();
  let L = 0, best = 0;
  for (let R = 0; R < s.length; R++) {
    cnt.set(s[R], (cnt.get(s[R]) ?? 0) + 1); //@a
    while (cnt.get(s[R]) > 1) {
      cnt.set(s[L], cnt.get(s[L]) - 1); //@w
      L++;
    }
    best = Math.max(best, R - L + 1); //@b
  }
  return best; //@r
}`, in: { s: 'abcabcbb' }, max: 14,
  go(T, { s }) {
    const cnt = new Map(); let L = 0, R = 0, best = 0, hi = {}; T.show(() => ({ L, R, best }), () => [Arr('a', [...s], { win: [L, R], p: { L, R }, c: hi }), Dict('m', [...cnt].filter(([, v]) => v), { label: 'জানালার ভেতরে কে কয়টা', c: (k, v) => v > 1 ? 'no' : '' })]);
    for (R = 0; R < s.length; R++) {
      cnt.set(s[R], (cnt.get(s[R]) ?? 0) + 1); const bad = cnt.get(s[R]) > 1; hi = { [R]: bad ? 'no' : 'ok' }; T.s('a', `“${s[R]}” ঢুকলো। ${bad ? 'ওহো, এটা **দুইবার** হয়ে গেলো!' : 'নতুন, ঠিক আছে।'}`);
      while (cnt.get(s[R]) > 1) { const o = s[L]; cnt.set(o, cnt.get(o) - 1); hi = { [L]: 'dim' }; L++; T.s('w', `লেজ গুটাই: “${o}” বেরিয়ে গেলো।`); }
      const n = R - L + 1; hi = {}; if (n > best) { best = n; T.s('b', `জানালার length ${bn(n)}, নতুন রেকর্ড!`); }
    }
    R = s.length - 1; T.s('r', `সবচেয়ে লম্বা ${bn(best)}।`); return best;
  } });

D('char-replace', { ch: 6, t: 'k টা অক্ষর বদলে সবচেয়ে লম্বা একরঙা', fn: 'characterReplacement', big: ['O(n)', 'O(1)'], lc: 'longest-repeating-character-replacement',
  story: '🎨 দেয়ালে A আর B দুই রকম টাইলস। তোমার কাছে k কৌটা রঙ, এক কৌটায় একটা টাইলস বদলানো যায়। একটানা একই রঙের সবচেয়ে লম্বা অংশ কত বানাতে পারবে? যেকোনো অংশে **যে রঙটা সবচেয়ে বেশি আছে সেটা রেখে দাও**, বাকি কয়টা রঙ করতে হবে গোনো। কৌটায় কুলাবে?',
  tip: 'রঙ করতে হবে = জানালার length − সবচেয়ে বেশি আসা অক্ষরের সংখ্যা। এটা k এর মধ্যে থাকলে জানালা বড় করো, ছাড়িয়ে গেলে বাম থেকে ছোট করো। কোন অক্ষর রাখবে তা আলাদা ভাবতে হয় না, সংখ্যাই বলে দেয়।',
  code: `function characterReplacement(s, k) {
  const cnt = new Array(26).fill(0);
  let L = 0, maxF = 0, best = 0;
  for (let R = 0; R < s.length; R++) {
    maxF = Math.max(maxF, ++cnt[s.charCodeAt(R) - 65]); //@a
    while (R - L + 1 - maxF > k) { //@w
      cnt[s.charCodeAt(L) - 65]--;
      L++;
    }
    best = Math.max(best, R - L + 1); //@b
  }
  return best; //@r
}`, in: { s: 'AABABBA', k: 1 }, max: 14, fix: (i) => (!/^[A-Z]+$/.test(i.s) || i.k < 0) && 'বড় হাতের ইংরেজি অক্ষর আর k ≥ 0 দাও।',
  go(T, { s, k }) {
    const cnt = new Map(); let L = 0, R = 0, maxF = 0, best = 0; T.show(() => ({ L, R, maxF, k, best }), () => [Arr('a', [...s], { win: [L, R], p: { L, R }, c: (i) => i === R ? 'on' : '' }), Dict('m', [...cnt].filter(([, v]) => v), { label: 'জানালায় কোন রঙ কয়টা' }), Txt('t', `বদলাতে হবে: ${R - L + 1} − ${maxF} = ${R - L + 1 - maxF}   (কৌটা ${k})`, 'say', 16)]);
    for (R = 0; R < s.length; R++) {
      cnt.set(s[R], (cnt.get(s[R]) ?? 0) + 1); maxF = Math.max(maxF, cnt.get(s[R])); T.s('a', `“${s[R]}” ঢুকলো। সবচেয়ে বেশি যেটা, সেটা ছিল ${bn(maxF)}টা।`);
      while (R - L + 1 - maxF > k) { cnt.set(s[L], cnt.get(s[L]) - 1); L++; T.s('w', 'কৌটায় কুলাচ্ছে না! বাম দিক থেকে একটা ছাড়লাম।'); }
      if (R - L + 1 > best) { best = R - L + 1; T.s('b', `এই জানালা চলবে। রেকর্ড **${bn(best)}**।`); }
    }
    R = s.length - 1; T.s('r', `উত্তর ${bn(best)}।`); return best;
  } });

D('min-subarray', { ch: 6, t: 'সবচেয়ে ছোট জানালা যেটায় কাজ হয়', fn: 'minSubArrayLen', big: ['O(n)', 'O(1)'], lc: 'minimum-size-subarray-sum',
  story: '🧃 অন্তত ৭ টাকা চাই, কিন্তু **পাশাপাশি যত কম** পকেট হাতড়ে পারা যায়। ডান দিকে একটা একটা করে পকেট যোগ করো। ৭ হয়ে গেলে থেমে যেও না, বাম দিকের একটা পকেট বাদ দিয়ে দেখো: এখনও কি হয়? যতক্ষণ হয়, ততক্ষণ ছোট করতে থাকো।',
  tip: 'সবচেয়ে **লম্বা** জানালা চাইলে নিয়ম ভাঙলে ছোট করো। সবচেয়ে **ছোট** চাইলে উল্টো: নিয়ম পূরণ হলে যতক্ষণ পূরণ থাকে ততক্ষণ ছোট করো, আর প্রতিবার মাপো। এই কৌশল খাটে সংখ্যাগুলো positive বলেই, কারণ তখন ছোট করলে যোগফল কমবেই।',
  code: `function minSubArrayLen(target, nums) {
  let L = 0, sum = 0, best = Infinity;
  for (let R = 0; R < nums.length; R++) {
    sum += nums[R]; //@a
    while (sum >= target) {
      best = Math.min(best, R - L + 1); //@b
      sum -= nums[L++]; //@w
    }
  }
  return best === Infinity ? 0 : best; //@r
}`, in: { target: 7, nums: [2, 3, 1, 2, 4, 3] }, fix: (i) => (i.target < 1 || i.nums.some((x) => x <= 0)) && 'সব সংখ্যা ১ বা তার বেশি দাও।',
  go(T, { target, nums }) {
    let L = 0, R = 0, sum = 0, best = Infinity, c = {}; T.show(() => ({ L, R, sum, target, best }), () => [Arr('a', nums, { win: [L, R], p: { L, R }, c }), Txt('t', `যোগফল ${sum} / দরকার ${target}`, sum >= target ? 'good' : 'say')]);
    for (R = 0; R < nums.length; R++) { sum += nums[R]; c = { [R]: 'on' }; T.s('a', `${nums[R]} ঢুকলো, যোগফল **${sum}**। ${sum >= target ? 'হয়ে গেছে!' : 'এখনো কম।'}`); while (sum >= target) { best = Math.min(best, R - L + 1); c = {}; T.s('b', `${bn(R - L + 1)} ঘরেই কাজ হয়। সবচেয়ে ছোট এখন ${bn(best)}।`); const o = nums[L]; sum -= o; c = { [L]: 'dim' }; L++; T.s('w', `${o} বাদ দিয়ে দেখি… যোগফল ${sum}।`); } }
    R = nums.length - 1; const r = best === Infinity ? 0 : best; T.s('r', r ? `সবচেয়ে ছোট জানালা ${bn(r)} ঘরের।` : 'কোনোভাবেই হলো না, তাই 0।'); return r;
  } });

D('num-array', { ch: 7, t: 'Prefix Sum: আগে থেকে জমা হিসাব', fn: 'rangeSum', big: ['বানাতে O(n), প্রশ্নে O(1)', 'O(n)'], lc: 'range-sum-query-immutable',
  story: '🛣️ রাস্তার মাইলফলকে লেখা থাকে শুরু থেকে কত কিমি। ৩০ আর ৪৫ লেখা দুই ফলকের দূরত্ব কত? রাস্তা মাপতে হয় না, শুধু **বিয়োগ**: ১৫। সংখ্যার তালিকাতেও এমন মাইলফলক বসিয়ে রাখো, তাহলে মাঝের যেকোনো অংশের যোগফল এক বিয়োগেই বেরিয়ে আসবে।',
  tip: 'P[i] = শুরু থেকে i টা সংখ্যার যোগফল। তাহলে L থেকে R এর যোগফল `P[R+1] − P[L]`। একবার খেটে P বানাও, তারপর হাজারটা প্রশ্নের উত্তর এক ধাপে। শুরুতে একটা 0 রাখো, যাতে একদম প্রথম থেকে শুরু হওয়া অংশেও একই সূত্র চলে।',
  code: `function rangeSum(nums, L, R) {
  const P = [0]; //@a
  for (const x of nums)
    P.push(P.at(-1) + x); //@p
  return P[R + 1] - P[L]; //@q
}`, in: { nums: [3, 1, 4, 1, 5], L: 1, R: 3 }, fix: (i) => !(i.L >= 0 && i.L <= i.R && i.R < i.nums.length) && '0 ≤ L ≤ R < length হতে হবে।',
  go(T, { nums, L, R }) {
    const P = [0]; let c = {}, pc = { 0: 'on' }, w; T.show(() => ({ L, R }), () => [Arr('a', nums, { c, win: w, label: 'nums' }), Arr('p', P, { c: pc, label: 'P (মাইলফলক)', slots: nums.length + 1 })]);
    T.s('a', 'প্রথম মাইলফলকে 0। এখনো হাঁটিনি।'); nums.forEach((x, i) => { P.push(P.at(-1) + x); c = { [i]: 'on' }; pc = { [i]: 'a', [i + 1]: 'ok' }; T.s('p', `আগের ${P[i]} + ${x} = **${P[i + 1]}** লিখলাম।`); });
    c = {}; pc = {}; w = [L, R]; T.s('q', `প্রশ্ন: ${L} থেকে ${R} নম্বর ঘরের যোগফল কত?`); pc = { [R + 1]: 'ok', [L]: 'no' }; const r = P[R + 1] - P[L]; T.s('q', `P[${R + 1}] − P[${L}] = ${P[R + 1]} − ${P[L]} = **${r}**। এক বিয়োগেই উত্তর! 🎉`); return r;
  } });

D('subarray-sum', { ch: 7, t: 'যোগফল ঠিক k এমন টুকরা কয়টা', fn: 'subarraySum', big: ['O(n)', 'O(n)'], lc: 'subarray-sum-equals-k',
  story: '👣 হাঁটতে হাঁটতে প্রতি মোড়ে লিখে রাখছ মোট কত কদম হলো। এখন লেখা ২০। কেউ জিজ্ঞেস করলো, “ঠিক ৭ কদমের কোনো অংশ কি হেঁটেছ?” দেখো কোনো মোড়ে **১৩** লেখা আছে কি না। থাকলে সেই মোড় থেকে এই মোড় পর্যন্ত অংশটাই ঠিক ৭ কদমের!',
  tip: 'এখনকার মোট S হলে খোঁজো আগে কোথাও মোট `S − k` ছিল কি না, আর কতবার। যতবার ছিল, এখানে শেষ হওয়া উত্তর ততগুলো। এটা আসলে Two Sum এরই খাতা, শুধু মোট কদমের উপর। খাতায় শুরুতে {0 → 1} লিখে রাখো, নইলে একদম প্রথম থেকে শুরু হওয়া অংশগুলো বাদ পড়বে।',
  code: `function subarraySum(nums, k) {
  const seen = new Map([[0, 1]]); //@a
  let sum = 0, count = 0;
  for (const x of nums) {
    sum += x; //@s
    count += seen.get(sum - k) ?? 0; //@c
    seen.set(sum, (seen.get(sum) ?? 0) + 1); //@m
  }
  return count; //@r
}`, in: { nums: [3, 4, 7, 2, -3, 1, 4, 2], k: 7 },
  go(T, { nums, k }) {
    const seen = new Map([[0, 1]]); let sum = 0, count = 0, i = -1, mc = {}; T.show(() => ({ x: nums[i], sum, 'sum − k': sum - k, count }), () => [Arr('a', nums, { c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Dict('m', seen, { label: 'seen: চলমান যোগফল → কয়বার', c: mc }), Txt('t', `পেয়েছি: ${count}টা`)]);
    T.s('a', 'হাঁটার আগেই যোগফল 0, সেটা ১ বার দেখা ধরলাম।');
    for (i = 0; i < nums.length; i++) { sum += nums[i]; mc = {}; T.s('s', `${nums[i]} যোগ হলো, চলমান যোগফল **${sum}**।`); const g = seen.get(sum - k) ?? 0; count += g; mc = g ? { [sum - k]: 'ok' } : {}; T.s('c', g ? `${sum} − ${k} = ${sum - k} আগে **${bn(g)} বার** দেখেছি! তাই আরও ${bn(g)}টা টুকরা পেলাম।` : `${sum - k} আগে দেখিনি।`); seen.set(sum, (seen.get(sum) ?? 0) + 1); mc = { [sum]: 'on' }; T.s('m', `${sum} কে খাতায় লিখলাম।`); }
    mc = {}; T.s('r', `মোট **${bn(count)}**টা টুকরার যোগফল ${k}।`); return count;
  } });

D('prefix-2d', { ch: 7, t: '2D Prefix Sum: ছকের যেকোনো rectangle', fn: 'regionSum', big: ['O(R·C), প্রশ্নে O(1)', 'O(R·C)'], lc: 'range-sum-query-2d-immutable',
  story: '🍫 বাদাম দেওয়া একটা বড় চকলেট বার, মাঝখানের একটা টুকরায় কয়টা বাদাম জানতে চাও। একটা একটা না গুনে বড় হিসাব থেকে ছোট হিসাব বাদ দাও: উপরের অংশ বাদ, বামের অংশ বাদ। কিন্তু উপর-বামের **কোণাটা দুইবার** বাদ পড়ে গেছে! তাই সেটা একবার ফেরত দাও।',
  tip: 'টুকরা = বড় − উপর − বাম + কোণা। সূত্র মুখস্থ না করে ছবিটা মনে রাখো: যেটা দুইবার কাটা পড়েছে সেটা একবার ফেরত। আগে একবার ছকটা বানিয়ে নিলে, টুকরা যত বড়ই হোক, উত্তর আসে চারটা ঘর দেখেই।',
  code: `function regionSum(g, r1, c1, r2, c2) {
  const R = g.length, C = g[0].length;
  const P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0)); //@a
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      P[r + 1][c + 1] = g[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]; //@f
  return P[r2 + 1][c2 + 1] - P[r1][c2 + 1] - P[r2 + 1][c1] + P[r1][c1]; //@q
}`, in: { g: [[3, 0, 1], [5, 6, 3], [1, 2, 0]], r1: 1, c1: 1, r2: 2, c2: 2 }, fix: (i) => !(i.r1 >= 0 && i.c1 >= 0 && i.r1 <= i.r2 && i.c1 <= i.c2 && i.r2 < i.g.length && i.c2 < i.g[0].length) && 'rectangle ছকের ভেতরে হতে হবে।', max: 5,
  go(T, { g, r1, c1, r2, c2 }) {
    const R = g.length, C = g[0].length, P = Array.from({ length: R + 1 }, () => new Array(C + 1).fill(0)); let pc = {}, gc = () => '';
    T.show(() => ({}), () => [Row(Grid('g', g, { label: 'আসল ছক g', c: (r, c) => gc(r, c) }), Grid('p', P, { label: 'জমা হিসাব P', c: (r, c) => pc[r + ',' + c] || (r && c ? '' : 'dim') }))]); T.s('a', 'P এর চারপাশে এক সারি 0 রাখলাম, যাতে কিনারায় সমস্যা না হয়।');
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { P[r + 1][c + 1] = g[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c]; gc = (a, b) => a === r && b === c ? 'on' : a <= r && b <= c ? 'a' : ''; pc = { [`${r + 1},${c + 1}`]: 'on', [`${r},${c + 1}`]: 'ok', [`${r + 1},${c}`]: 'ok', [`${r},${c}`]: 'no' }; T.s('f', `${g[r][c]} + উপর ${P[r][c + 1]} + বাম ${P[r + 1][c]} − কোণা ${P[r][c]} = **${P[r + 1][c + 1]}**`); }
    gc = (a, b) => a >= r1 && a <= r2 && b >= c1 && b <= c2 ? 'on' : ''; pc = {}; T.s('q', 'প্রশ্ন: হলুদ rectangle এর যোগফল কত?'); const A = P[r2 + 1][c2 + 1], B = P[r1][c2 + 1], Cc = P[r2 + 1][c1], E = P[r1][c1]; pc = { [`${r1},${c2 + 1}`]: 'no', [`${r2 + 1},${c1}`]: 'no', [`${r1},${c1}`]: 'b', [`${r2 + 1},${c2 + 1}`]: 'ok' };
    T.s('q', `বড় ${A} − উপর ${B} − বাম ${Cc} + কোণা ${E} = **${A - B - Cc + E}** 🎉`); return A - B - Cc + E;
  } });

D('difference', { ch: 7, t: 'Difference Array: চালু আর বন্ধ সুইচ', fn: 'applyUpdates', big: ['O(n + q)', 'O(n)'], lc: 'car-pooling',
  story: '💡 লম্বা বারান্দায় সারি সারি ঘর। হুকুম এলো: “১ থেকে ৩ নম্বর ঘরে ২টা করে বাতি বাড়াও।” এমন হাজারটা হুকুম এলে প্রতি ঘরে দৌড়ানো অসম্ভব। তার চেয়ে শুধু দুইটা চিরকুট লাগাও: ১ নম্বরে **“এখান থেকে +২”**, আর ৪ নম্বরে **“এখান থেকে −২”**। শেষে একবার হাঁটলেই সব ঘরের হিসাব জানা যায়।',
  tip: 'পুরো অংশ না বদলে শুধু **কোথায় শুরু, কোথায় শেষ** লেখো: শুরুতে +v, শেষের পরের ঘরে −v। সব হুকুম লেখা হলে বাম থেকে ডানে যোগ করতে করতে হাঁটো। এটা Prefix Sum এর উল্টো পিঠ: ওখানে পড়া সস্তা, এখানে বদলানো সস্তা।',
  code: `function applyUpdates(n, ups) {
  const D = new Array(n + 1).fill(0); //@a
  for (const [L, R, v] of ups) {
    D[L] += v; //@l
    D[R + 1] -= v; //@r
  }
  const out = [];
  let s = 0;
  for (let i = 0; i < n; i++) {
    s += D[i];
    out.push(s); //@s
  }
  return out; //@e
}`, in: { n: 6, ups: [[1, 3, 2], [2, 4, 1]] }, fix: (i) => (i.n < 1 || i.n > 12 || i.ups.some((u) => !(u.length === 3 && u[0] >= 0 && u[0] <= u[1] && u[1] < i.n))) && 'প্রতিটা আপডেট [L, R, v], আর 0 ≤ L ≤ R < n।', max: 5,
  go(T, { n, ups }) {
    const d = new Array(n + 1).fill(0), out = []; let s = 0, c = {}, w, u; T.show(() => ({ আপডেট: u, s }), () => [Arr('d', d, { label: 'D (সুইচ)', c, win: w }), Arr('o', out, { label: 'out', slots: n + 1, c: (q) => q === out.length - 1 ? 'ok' : '' })]); T.s('a', 'সব সুইচ শূন্য। একটা ঘর বেশি রাখলাম।');
    for (const [L, R, v] of ups) { u = [L, R, v]; w = [L, R]; d[L] += v; c = { [L]: 'ok' }; T.s('l', `${L} নম্বরে **চালু**: +${v}`); d[R + 1] -= v; c = { [R + 1]: 'no' }; T.s('r', `${R + 1} নম্বরে **বন্ধ**: −${v}`); }
    w = u = undefined; for (let i = 0; i < n; i++) { s += d[i]; out.push(s); c = { [i]: 'on' }; T.s('s', `হাঁটছি: ${d[i] >= 0 ? '+' : ''}${d[i]} → এখন জ্বলছে **${s}**`); } c = {}; T.s('e', 'সব আপডেট একবারে বসে গেছে!'); return out;
  } });

D('factorial', { ch: 8, t: 'Recursion: নিজেকেই call করা', fn: 'factorial', big: ['O(n)', 'O(n) স্ট্যাক'],
  story: '🪆 রাশিয়ান পুতুল খুলছ: ভেতরে আরেকটা ছোট, তার ভেতরে আরও ছোট। সবচেয়ে ছোটটা আর খোলে না (**base case**), সেখান থেকেই ফেরা শুরু। 4! ও তাই: “4 × (3 এর উত্তর)”, আর 3 এর উত্তর জানতে 2 কে জিজ্ঞেস করা। একদম ভেতরের জন উত্তর দিলে একে একে সবাই নিজের গুণটা সেরে ফেরত পাঠায়।',
  tip: 'Recursion লিখতে দুইটা প্রশ্নের উত্তর দাও: কোথায় **থামবো**, আর প্রতিবার সমস্যাটা কীভাবে **ছোট হবে**। বাকিটা মাথায় পুরো চালিয়ে দেখতে যেও না। ধরে নাও ছোটটার উত্তর ঠিকঠাক আসবে, তুমি শুধু নিজের অংশটা করো।',
  code: `function factorial(n) {
  if (n <= 1) return 1; // থামো //@b
  return n * factorial(n - 1); //@c
}`, in: { n: 5 }, fix: (i) => (i.n < 0 || i.n > 9) && 'n ০ থেকে ৯ এর মধ্যে দাও।',
  go(T, { n }) {
    const st = []; T.show(() => ({}), () => [Calls('c', st, { cap: n || 1, w: 260 })]);
    const f = (k) => { const fr = { t: `factorial(${k})` }; st.push(fr); if (k <= 1) { fr.t = `factorial(${k}) = 1`; fr.c = 'ok'; T.s('b', 'সবচেয়ে ছোট পুতুল! সরাসরি উত্তর **1**। এবার ফেরার পালা।'); st.pop(); return 1; } fr.t = `${k} × factorial(${k - 1})`; T.s('c', `${k} এর উত্তর জানতে ${k - 1} এর উত্তর লাগবে। নিজেকেই call করি, ${k} অপেক্ষা করুক।`); const r = f(k - 1); fr.t = `${k} × ${r} = ${k * r}`; fr.c = 'ok'; T.s('c', `${k - 1} এর উত্তর ${r} এসেছে। ${k} × ${r} = **${k * r}**।`); st.pop(); return k * r; };
    return f(n);
  } });

D('pow', { ch: 8, t: 'দ্রুত power: অর্ধেক করে করে', fn: 'myPow', big: ['O(log n)', 'O(log n)'], lc: 'powx-n',
  story: '🪄 ২ কে ১০ বার গুণ করতে হবে। একটা একটা করে করবে? একটা কাগজ মাঝ বরাবর ভাঁজ করলে যেমন একবারেই দ্বিগুণ স্তর হয়, গুণেও তেমন লাফ দেওয়া যায়: ২⁵ জানা থাকলে ২¹⁰ মানে শুধু **২⁵ × ২⁵**। অর্ধেক কাজ করো, বাকি অর্ধেক ফ্রি।',
  tip: 'power জোড় হলে অর্ধেকটা একবার কষে নিজের সাথে গুণ দাও, বিজোড় হলে সাথে আরেকটা x। power ১০০০ হলেও লাগে মাত্র ১০ ধাপের মতো। সাবধান: `half` একবার কষে রেখে দাও। দুইবার call করলে সব লাভ শেষ।',
  code: `function myPow(x, n) {
  if (n === 0) return 1; //@b
  if (n < 0) return 1 / myPow(x, -n); //@g
  const half = myPow(x, Math.floor(n / 2)); //@h
  return n % 2 === 0 ? half * half : half * half * x; //@r
}`, in: { x: 2, n: 10 }, fix: (i) => (Math.abs(i.n) > 30 || (i.x === 0 && i.n < 0)) && 'n −৩০ থেকে ৩০ এর মধ্যে দাও।',
  go(T, { x, n }) {
    const st = []; T.show(() => ({}), () => [Calls('c', st, { cap: 6, w: 300 })]);
    const f = (k) => { const fr = { t: `pow(${x}, ${k})` }; st.push(fr); if (k === 0) { fr.t += ' = 1'; fr.c = 'ok'; T.s('b', 'যেকোনো সংখ্যার power 0 হলে **1**।'); st.pop(); return 1; } if (k < 0) { T.s('g', 'power negative, তাই ১ ভাগ করে দেবো।'); const r = 1 / f(-k); fr.t += ' = ' + +r.toPrecision(4); T.s('g', 'উল্টে দিলাম।'); st.pop(); return r; } T.s('h', `${x}^${k} চাই। আগে অর্ধেকটা, ${x}^${Math.floor(k / 2)} বের করি।`); const h = f(Math.floor(k / 2)), r = k % 2 ? h * h * x : h * h; fr.t = `${x}^${k} = ${+r.toPrecision(8)}`; fr.c = 'ok'; T.s('r', k % 2 ? `${k} বিজোড়: ${+h.toPrecision(6)} × ${+h.toPrecision(6)} × ${x} = **${+r.toPrecision(8)}**` : `${k} জোড়: ${+h.toPrecision(6)} × ${+h.toPrecision(6)} = **${+r.toPrecision(8)}**`); st.pop(); return r; };
    return f(n);
  } });

D('fib', { ch: 8, t: 'Fibonacci tree আর মনে রাখা (memo)', fn: 'fib', big: ['O(n)', 'O(n)'], lc: 'fibonacci-number',
  story: '🌳 fib(5) জানতে fib(4) আর fib(3) লাগে। fib(4) আবার নিজেও fib(3) চায়। একই অঙ্ক বারবার কষা হচ্ছে! fib(40) এ এমন ডাক পড়ে কোটি কোটি বার। অথচ আলাদা অঙ্ক মাত্র ৪০টা। প্রতিটা উত্তর **একবার কষে খাতায় লিখে** রাখলে পরের বার শুধু দেখে নিলেই হয়।',
  tip: 'একই প্রশ্ন বারবার এলে উত্তর লিখে রাখো, এটাই memoization। ছবির সবুজ ঘরগুলো নতুন করে কষা হয়নি, খাতা থেকে নেওয়া। সামনের পুরো Dynamic Programming চ্যাপ্টার এই একটা idea দিয়েই চলে।',
  code: `function fib(n, memo = new Map()) {
  if (n <= 1) return n; //@b
  if (memo.has(n)) return memo.get(n); //@m
  const v = fib(n - 1, memo) + fib(n - 2, memo); //@c
  memo.set(n, v); //@s
  return v;
}`, in: { n: 6 }, fix: (i) => (i.n < 0 || i.n > 9) && 'n ০ থেকে ৯ এর মধ্যে দাও।',
  go(T, { n }) {
    const memo = new Map(), root = { k: 'r', t: 'fib ' + n, ch: [] }; let id = 0, ms = {}; T.show(() => ({}), () => [NTree('t', root, { bw: 56 }), Dict('m', memo, { label: 'খাতা memo: n → উত্তর', c: ms })]);
    const f = (k, nd) => { nd.c = 'on'; ms = {}; if (k <= 1) { nd.c = 'a'; nd.n = '= ' + k; T.s('b', `fib(${k}) = ${k}, সরাসরি জানা।`); return k; } if (memo.has(k)) { nd.c = 'ok'; nd.n = '= ' + memo.get(k); ms = { [k]: 'ok' }; T.s('m', `fib(${k}) তো খাতায় আছে: **${memo.get(k)}**! নিচের পুরো branch আর কষতে হলো না। ✂️`); return memo.get(k); } T.s('c', `fib(${k}) = fib(${k - 1}) + fib(${k - 2})`); nd.c = 'b'; const go = (q) => { const c = { k: 'q' + ++id, t: 'fib ' + q, ch: [] }; nd.ch.push(c); return f(q, c); }; const v = go(k - 1) + go(k - 2); memo.set(k, v); nd.c = 'a'; nd.n = '= ' + v; ms = { [k]: 'on' }; T.s('s', `fib(${k}) = **${v}**। খাতায় লিখলাম।`); return v; };
    return f(n, root);
  } });

D('hanoi', { ch: 8, t: 'Tower of Hanoi', fn: 'hanoi', big: ['O(2ⁿ)', 'O(n)'],
  story: '🗼 তিনটা খুঁটি, A তে ছোট-বড় চাকতির স্তূপ, সব C তে নিতে হবে। একবারে একটা, আর বড়টা কখনো ছোটর উপরে না। সবচেয়ে বড়টা সরাতে হলে তার উপরের সবাইকে আগে সরাতে হবে। তাই তিন ধাপ: উপরের সবগুলো B তে **তুলে রাখো**, বড়টা C তে নাও, বাকিগুলো তার উপর বসাও। “উপরের সবগুলো” কীভাবে সরাবে? ঠিক একই নিয়মে!',
  tip: 'n টা চাকতির সমস্যা মানে n−১ টার সমস্যা দুইবার, মাঝে একটা চাল। তাই মোট চাল ২ⁿ − ১: একটা চাকতি বাড়লেই কাজ দ্বিগুণ। ৬৪টা চাকতি সেকেন্ডে একটা করে সরালে লাগবে প্রায় ৫৮ হাজার কোটি বছর!',
  code: `function hanoi(n, from = "A", to = "C", via = "B", moves = []) {
  if (n === 0) return moves; //@b
  hanoi(n - 1, from, via, to, moves); // ছোটগুলো পাশে রাখো
  moves.push(from + "→" + to); // বড়টা নাও //@m
  hanoi(n - 1, via, to, from, moves); // ছোটগুলো উপরে আনো
  return moves; //@r
}`, in: { n: 3 }, fix: (i) => (i.n < 1 || i.n > 5) && 'চাকতি ১ থেকে ৫ টা দাও।',
  go(T, { n }) {
    const pg = { A: Array.from({ length: n }, (_, i) => n - i), B: [], C: [] }, mv = []; let cur, cols = ['no', 'on', 'ok', 'a', 'b'];
    T.show(() => ({ 'চাল': mv.length }), () => { const p = []; ['A', 'B', 'C'].forEach((q, i) => { const x = (i - 1) * 180; p.push(line('pl' + q, x, 10, x, 180, 'cup'), line('bs' + q, x - 80, 180, x + 80, 180, 'cup'), txt('nm' + q, x, 200, q, 'head', 18)); pg[q].forEach((d, j) => p.push(box('d' + d, x, 165 - j * 28, 34 + d * 23, 25, d, cols[d - 1], { r: 12, fs: 15 }))); }); return [{ id: 'h', w: 560, h: 215, p }]; });
    T.s('b', `${bn(n)}টা চাকতি A তে। সবগুলো C তে নেবো।`); const h = (k, a, c, b) => { if (!k) return; h(k - 1, a, b, c); pg[c].push(pg[a].pop()); mv.push(a + '→' + c); T.s('m', `চাকতি **${k}**: ${a} → ${c}${k === n ? '। সবচেয়ে বড়টা জায়গামতো!' : ''}`); h(k - 1, b, c, a); }; h(n, 'A', 'C', 'B'); T.s('r', `শেষ! মোট ${bn(mv.length)} চাল = ২^${bn(n)} − ১।`); return mv;
  } });

D('sum-iter', { ch: 8, t: 'Recursion থেকে লুপ: নিজের স্ট্যাক', fn: 'sumIter', big: ['O(n)', 'O(1)'],
  story: '📚 ফোনে কথা বলছ, আরেকটা কল এলো। আগেরটা “হোল্ড” এ রেখে নতুনটা ধরলে, শেষ করে আগেরটায় ফিরলে। Recursion এ কম্পিউটার নিজেই এই হোল্ডের তালিকা রাখে, আর সেটার জায়গা সীমিত। তালিকাটা **নিজের হাতে** রাখলে নিজেকে call না করেও একই কাজ লুপ দিয়ে করা যায়।',
  tip: 'যেকোনো recursion কে লুপ বানানো যায়: “বাকি কাজ” গুলো নিজের একটা stack এ রাখো। কখন দরকার? সমস্যা খুব গভীর হলে, যখন recursion এ “Maximum call stack size exceeded” আসে।',
  code: `function sumIter(a) {
  const stack = [0]; // কোন index বাকি //@a
  let s = 0;
  while (stack.length) {
    const i = stack.pop(); //@p
    if (i < a.length) {
      s += a[i];
      stack.push(i + 1); //@q
    }
  }
  return s; //@r
}`, in: { a: [3, 5, 2, 4] },
  go(T, { a }) {
    const st = [0]; let s = 0, i; T.show(() => ({ i, s }), () => [Row(Arr('a', a, { c: { [i]: 'on' } }), Stk('s', st, { cap: 2, label: 'stack' }))]); T.s('a', 'stack এ প্রথম কাজ: index 0 দেখো।');
    while (st.length) { i = st.pop(); T.s('p', `stack থেকে কাজ তুললাম: index ${i}।`); if (i < a.length) { s += a[i]; st.push(i + 1); T.s('q', `${a[i]} যোগ হলো → **${s}**। পরের কাজ (${i + 1}) stack এ রাখলাম।`); } } T.s('r', `index শেষ, stack ও খালি। যোগফল ${s}।`); return s;
  } });
