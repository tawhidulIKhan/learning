/* চ্যাপ্টার ২২–২৪ : Dynamic Programming, Intervals */
D('climb-stairs', { ch: 22, t: 'সিঁড়ি ভাঙা: DP এর প্রথম পাঠ', fn: 'climbStairs', big: ['O(n)', 'O(1)'], lc: 'climbing-stairs',
  story: '🪜 একবারে ১ বা ২ ধাপ ওঠা যায়। ৫ নম্বর ধাপে কতভাবে পৌঁছাবে? শেষ লাফটা ভাবো: হয় **৪** থেকে এসেছ, নয় **৩** থেকে। তাহলে ওদের উত্তর যোগ করলেই হলো!',
  tip: 'শেষ সিঁড়িতে আসা যায় দুইভাবে: এক ধাপ নিচ থেকে, বা দুই ধাপ নিচ থেকে। তাই ways[i] = ways[i−1] + ways[i−2]। শুধু আগের দুইটা মনে রাখলেই চলে।',
  code: `function climbStairs(n) {
  let a = 1, b = 1; // আগের দুই ধাপের উত্তর //@a
  for (let i = 2; i <= n; i++)
    [a, b] = [b, a + b]; //@s
  return b; //@r
}`, in: { n: 6 }, fix: (i) => (i.n < 1 || i.n > 12) && 'n ১ থেকে ১২ দাও।',
  go(T, { n }) {
    const w = [1, 1]; let i = 1, a = 1, b = 1;
    T.show(() => ({ i, a, b }), () => {
      const cw = Math.min(52, 600 / (n + 1)), p = [];
      for (let q = 0; q <= n; q++) { const h = 26 + q * 16, x = (q - n / 2) * cw; p.push(box('s' + q, x, 270 - h / 2, cw - 3, h, '', 'bar ' + (q === i ? 'on' : q < i && q >= i - 2 ? 'a' : ''), { r: 4 }), txt('i' + q, x, 282, q, 'idx', 12)); if (w[q] !== undefined) p.push(txt('w' + q, x, 270 - h - 13, w[q], 'val', 17)); }
      p.push(txt('m', (i - n / 2) * cw, 270 - 26 - i * 16 - 38, '🧒', '', 24)); return [{ id: 's', w: n * cw + 80, h: 292, p }];
    });
    T.s('a', '০ আর ১ নম্বর ধাপে যাওয়ার উপায় ১টা করে।');
    for (i = 2; i <= n; i++) { w[i] = a + b; [a, b] = [b, a + b]; T.s('s', `ধাপ ${i}: ${i - 1} থেকে এক পা (${w[i - 1]}) + ${i - 2} থেকে দুই পা (${w[i - 2]}) = **${b}** উপায়।`); }
    i = n; T.s('r', `${bn(n)} ধাপে উঠতে **${b}** ভাবে পারা যায়।`); return b;
  } });

D('rob', { ch: 22, t: 'House Robber: নেবো নাকি ছাড়বো', fn: 'rob', big: ['O(n)', 'O(1)'], lc: 'house-robber', fix: pos('nums'),
  story: '🍯 ভালুক মৌচাক থেকে মধু নেবে। কিন্তু **পাশাপাশি** দুটো থেকে নিলে মৌমাছি টের পেয়ে যায়! প্রতিটা চাকে ভাবো: এটা নিলে আগেরটা ছাড়তে হবে।',
  tip: 'প্রতিটা বাড়িতে দুইটা পথ: **ছেড়ে দিই** (তাহলে আগের বাড়ি পর্যন্ত সেরাটাই থাকে, dp[i−1]) অথবা **নিই** (তাহলে পাশেরটা নেওয়া যাবে না, dp[i−2] + এটা)। যেটা বেশি, সেটাই dp[i]।',
  code: `function rob(nums) {
  let prev2 = 0, prev1 = 0; //@a
  for (const x of nums)
    [prev2, prev1] = [prev1, Math.max(prev1, prev2 + x)]; //@m
  return prev1; //@r
}`, in: { nums: [2, 7, 9, 3, 1] },
  go(T, { nums }) {
    let p2 = 0, p1 = 0, i = -1; const dp = [], tk = {};
    T.show(() => ({ x: nums[i], prev2: p2, prev1: p1 }), () => [Arr('a', nums, { label: '🍯 চাকে মধু', c: (q) => tk[q] || (q === i ? 'on' : '') }), Arr('d', dp, { label: 'এ পর্যন্ত সবচেয়ে বেশি', idx: false, slots: nums.length, c: (q) => q === i ? 'ok' : q >= i - 2 ? 'a' : '' })]);
    T.s('a', 'এখনো কিছু নিইনি।');
    for (i = 0; i < nums.length; i++) {
      const t = p2 + nums[i], s = p1, o = p2; if (t !== s) T.ask(`নিলে ${o} + ${nums[i]} = ${t}, ছাড়লে ${s}। কী করবে?`, ['নেবো', 'ছাড়বো'], t > s ? 0 : 1);
      const v = Math.max(t, s); dp.push(v); [p2, p1] = [p1, v]; T.s('m', t > s ? `**নিলাম!** আগেরটা বাদে ${o} + ${nums[i]} = ${t}।` : `**ছাড়লাম।** আগের ${s} ই ভালো, নিলে হতো ${t}।`);
    }
    i = nums.length; for (let q = nums.length - 1; q >= 0;) if (dp[q] === (dp[q - 1] ?? 0)) q--; else { tk[q] = 'ok'; q -= 2; }
    T.s('r', `সবচেয়ে বেশি **${p1}** (সবুজগুলো থেকে)।`); return p1;
  } });

D('coin-change', { ch: 22, t: 'Coin Change: সবচেয়ে কম কয়েন', fn: 'coinChange', big: ['O(amount · coins)', 'O(amount)'], lc: 'coin-change',
  story: '🪙 কয়েন ১, ৩, ৪ টাকার। ৬ টাকা দাও সবচেয়ে কম কয়েনে। লোভ করে বড়টা (৪) আগে নিলে লাগে ৩টা (৪+১+১), কিন্তু ৩+৩ এ মাত্র **২টা**! তাই ছোট টাকা থেকে সব হিসাব করে রাখি।',
  tip: 'শেষ কয়েনটা c হলে, বাকি a−c এর উত্তর তো আগেই জানা। সব c এর মধ্যে সবচেয়ে কমটা + ১।',
  code: `function coinChange(coins, amount) {
  const dp = new Array(amount + 1).fill(Infinity);
  dp[0] = 0; //@a
  for (let a = 1; a <= amount; a++)
    for (const c of coins)
      if (c <= a)
        dp[a] = Math.min(dp[a], dp[a - c] + 1); //@m
  return dp[amount] === Infinity ? -1 : dp[amount]; //@r
}`, in: { coins: [1, 3, 4], amount: 6 }, max: 5, fix: (i) => (i.amount < 0 || i.amount > 14 || i.coins.some((c) => c < 1)) && 'amount ০–১৪, কয়েন ≥ ১।',
  go(T, { coins, amount }) {
    const dp = Array(amount + 1).fill(Infinity); dp[0] = 0; let a = 0, c, hi = { 0: 'ok' };
    T.show(() => ({ a, c }), () => [Arr('c', coins, { idx: false, label: 'কয়েন', c: (q) => coins[q] === c ? 'on' : 'b' }), Arr('d', dp, { label: 'dp[টাকা] = কয়টা কয়েন লাগে', c: hi })]);
    T.s('a', '০ টাকা দিতে ০টা কয়েন। বাকি সব এখনো ∞ (জানি না)।');
    for (a = 1; a <= amount; a++) for (c of coins) if (c <= a) { const t = dp[a - c] + 1, up = t < dp[a]; dp[a] = Math.min(dp[a], t); hi = { [a]: 'on', [a - c]: 'ok' }; T.s('m', `${a} টাকা, শেষ কয়েন ${c}: বাকি ${a - c} টাকায় লাগে ${show(dp[a - c])}, তার সাথে ১ = **${show(t)}**।${up ? ' এটা ভালো!' : ' আগেরটাই থাক।'}`); }
    c = undefined; a = amount; hi = { [amount]: 'ok' }; const r = dp[amount] === Infinity ? -1 : dp[amount]; T.s('r', r < 0 ? 'এই কয়েন দিয়ে হবে না: −1' : `${amount} টাকায় সবচেয়ে কম **${bn(r)}**টা কয়েন।`); return r;
  } });

D('lis', { ch: 22, t: 'LIS: ক্রমে বাড়তে থাকা সবচেয়ে লম্বা সারি', fn: 'lengthOfLIS', big: ['O(n²)', 'O(n)'], lc: 'longest-increasing-subsequence', min: 1,
  story: '🧱 ইটের সারি থেকে কিছু ইট তুলে এমন সিঁড়ি বানাও যা শুধু **উপরে** ওঠে। প্রতিটা ইট জিজ্ঞেস করে: “আমার আগের ছোটদের মধ্যে কার সিঁড়ি সবচেয়ে লম্বা? আমি তার মাথায় চড়বো।”',
  tip: 'dp[i] = ঠিক i নম্বরে এসে **শেষ হওয়া** সবচেয়ে লম্বা বাড়ন্ত সিঁড়ি কত লম্বা। আগের যেকোনো ছোট সংখ্যার সিঁড়ির পেছনে আমি দাঁড়াতে পারি।',
  code: `function lengthOfLIS(a) {
  const dp = new Array(a.length).fill(1); //@a
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < i; j++)
      if (a[j] < a[i]) //@c
        dp[i] = Math.max(dp[i], dp[j] + 1); //@m
  return Math.max(...dp); //@r
}`, in: { a: [9, 2, 5, 3, 7, 10, 8] }, max: 9,
  go(T, { a }) {
    const dp = a.map(() => 1), pv = a.map(() => -1); let i, j, c = {};
    T.show(() => ({ i, j }), () => [Arr('a', a, { c, p: { i, j } }), Arr('d', dp, { label: 'dp: এখানে শেষ হলে কত লম্বা', idx: false, c: (q) => q === i ? 'on' : q === j ? 'a' : '' })]); T.s('a', 'একা একটা ইটও ১ ধাপের সিঁড়ি।');
    for (i = 0; i < a.length; i++) for (j = 0; j < i; j++) {
      if (a[j] < a[i]) { const up = dp[j] + 1 > dp[i]; if (up) { dp[i] = dp[j] + 1; pv[i] = j; } c = { [i]: 'on', [j]: 'ok' }; T.s('m', `${a[j]} < ${a[i]}: ${a[j]} এর মাথায় চড়লে ${bn(dp[j] + 1)} ধাপ।${up ? ' **ভালো!**' : ' আগেরটাই থাক।'}`); }
      else { c = { [i]: 'on', [j]: 'no' }; T.s('c', `${a[j]} ≥ ${a[i]}, এর উপর চড়া যায় না।`); }
    }
    const m = Math.max(...dp); c = {}; for (let q = dp.indexOf(m); q >= 0; q = pv[q]) c[q] = 'ok'; i = j = undefined; T.s('r', `সবচেয়ে লম্বা **${bn(m)}** ধাপ (সবুজগুলো)।`); return m;
  } });

D('word-break', { ch: 22, t: 'Word Break: শব্দে শব্দে ভাগ', fn: 'wordBreak', big: ['O(n²)', 'O(n)'], lc: 'word-break',
  story: '✂️ “ilovecats” ফাঁকা ছাড়া লেখা। অভিধানের শব্দ দিয়ে পুরোটা কাটা যাবে? i পর্যন্ত কাটা যায় যদি কোনো **j পর্যন্ত আগেই কাটা যায়**, আর j থেকে i একটা শব্দ হয়।',
  tip: 'dp[i] = প্রথম i টা অক্ষরকে কি পুরোপুরি অভিধানের শব্দে কাটা যায়? আগের এমন একটা জায়গা j পেলেই হলো যেখানে dp[j] সত্যি, আর j থেকে i একটা আসল শব্দ।',
  code: `function wordBreak(s, words) {
  const ws = new Set(words);
  const dp = [true, ...new Array(s.length).fill(false)]; //@a
  for (let i = 1; i <= s.length; i++)
    for (let j = 0; j < i && !dp[i]; j++)
      dp[i] = dp[j] && ws.has(s.slice(j, i)); //@m
  return dp[s.length]; //@r
}`, in: { s: 'ilovecats', words: ['i', 'love', 'cat', 'cats'] }, max: 12,
  go(T, { s, words }) {
    const ws = new Set(words), dp = [true, ...Array(s.length).fill(false)]; let i = 0, w = null, g;
    T.show(() => ({ i }), () => [Arr('s', [...s], { idx: false, win: w, c: (q) => w && q >= w[0] && q <= w[1] ? g ? 'ok' : 'on' : '' }), Arr('d', dp.map((x) => x ? '✔' : '·'), { label: 'dp[i]: প্রথম i অক্ষর কাটা যায়?', c: (q) => dp[q] ? 'ok' : q === i ? 'on' : '' }), Dict('w', ws, { label: 'অভিধান', c: (k) => w && s.slice(w[0], w[1] + 1) === k ? 'ok' : '' })]);
    T.s('a', 'খালি লেখা সবসময় কাটা যায়, তাই dp[0] ✔।');
    for (i = 1; i <= s.length; i++) for (let j = 0; j < i && !dp[i]; j++) { if (!dp[j]) continue; const q = s.slice(j, i); g = ws.has(q); dp[i] = g; w = [j, i - 1]; T.s('m', g ? `**“${q}”** একটা শব্দ, আর তার আগ পর্যন্ত কাটা যায়। dp[${i}] ✔` : `“${q}” অভিধানে নেই।`); }
    w = null; i = s.length; T.s('r', dp[s.length] ? 'পুরোটা কাটা যায়! 🎉' : 'পুরোটা কাটা গেলো না।'); return dp[s.length];
  } });

D('unique-paths', { ch: 23, t: 'Grid পথ: কতভাবে যাওয়া যায়', fn: 'uniquePaths', big: ['O(m·n)', 'O(m·n)'], lc: 'unique-paths',
  story: '🤖 রোবট শুধু **ডানে** বা **নিচে** যেতে পারে। কোনো ঘরে আসার রাস্তা মাত্র দুটো: উপর থেকে, না হয় বাম থেকে। দুই সংখ্যা যোগ করো!',
  tip: 'ঘর = উপর + বাম। (নোটে এক সারিতেই জায়গা বাঁচিয়ে করা, এখানে পুরো ছক দেখাচ্ছি।)',
  code: `function uniquePaths(m, n) {
  const dp = Array.from({ length: m }, () => new Array(n).fill(1)); //@a
  for (let r = 1; r < m; r++)
    for (let c = 1; c < n; c++)
      dp[r][c] = dp[r - 1][c] + dp[r][c - 1]; //@m
  return dp[m - 1][n - 1]; //@r
}`, in: { m: 4, n: 5 }, fix: (i) => (i.m < 1 || i.n < 1 || i.m > 7 || i.n > 8) && 'm ১–৭, n ১–৮।',
  go(T, { m, n }) {
    const dp = Array.from({ length: m }, (_, r) => Array.from({ length: n }, (_, c) => r && c ? '' : 1)); let R, C;
    T.show(() => ({ r: R, c: C }), () => [Grid('g', dp, { cell: 52, c: (r, c, v) => r === R && c === C ? 'on' : (r === R - 1 && c === C) || (r === R && c === C - 1) ? 'ok' : v === '' ? 'ghost' : '' })]); T.s('a', 'প্রথম সারি আর প্রথম কলামে যাওয়ার রাস্তা একটাই (সোজা)।');
    for (R = 1; R < m; R++) for (C = 1; C < n; C++) { dp[R][C] = dp[R - 1][C] + dp[R][C - 1]; T.s('m', `উপর ${dp[R - 1][C]} + বাম ${dp[R][C - 1]} = **${dp[R][C]}**`); }
    R = m - 1; C = n - 1; T.s('r', `শেষ ঘরে **${dp[m - 1][n - 1]}** ভাবে যাওয়া যায়।`); return dp[m - 1][n - 1];
  } });

D('lcs', { ch: 23, t: 'LCS: দুই শব্দের মিল', fn: 'longestCommonSubsequence', big: ['O(m·n)', 'O(m·n)'], lc: 'longest-common-subsequence',
  story: '🧬 দুই শব্দে একই ক্রমে আসা সবচেয়ে লম্বা মিল কত? ছকে প্রতিটা ঘর একটা ছোট প্রশ্ন। অক্ষর **মিললে কোণা থেকে +১**, না মিললে উপর আর বামের বড়টা।',
  tip: 'মিল → কোণাকুণি + ১। অমিল → max(উপর, বাম)। `git diff` এর পেছনের মূল বুদ্ধি এটাই।',
  code: `function longestCommonSubsequence(a, b) {
  const dp = Array.from({ length: a.length + 1 },
    () => new Array(b.length + 1).fill(0)); //@a
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      if (a[i - 1] === b[j - 1])
        dp[i][j] = dp[i - 1][j - 1] + 1; //@y
      else
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]); //@n
  return dp[a.length][b.length]; //@r
}`, in: { a: 'abcde', b: 'ace' }, max: 7,
  go(T, { a, b }) {
    const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0)), path = new Set(); let i = 0, j = 0, y, w = '';
    T.show(() => ({ i, j }), () => [Grid('g', dp, { cell: 46, ch: ['∅', ...b], rh: ['∅', ...a], c: (r, c) => path.has(r + ',' + c) ? 'ok' : !i || path.size ? '' : r === i && c === j ? 'on' : y && r === i - 1 && c === j - 1 ? 'ok' : !y && ((r === i - 1 && c === j) || (r === i && c === j - 1)) ? 'a' : r && c && (r > i || (r === i && c > j)) ? 'ghost' : '' })]); T.s('a', 'খালি শব্দের সাথে কারো মিল নেই, তাই কিনারায় ০।');
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      y = a[i - 1] === b[j - 1]; const v = y ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]); dp[i][j] = v;
      T.ask(`“${a[i - 1]}” আর “${b[j - 1]}”। ঘরের মান কোথা থেকে আসবে?`, ['কোণা + ১', 'উপর/বামের বড়টা'], y ? 0 : 1);
      T.s(y ? 'y' : 'n', y ? `“${a[i - 1]}” = “${b[j - 1]}” মিলেছে! কোণার ${dp[i - 1][j - 1]} + ১ = **${v}**` : `“${a[i - 1]}” ≠ “${b[j - 1]}”। উপর ${dp[i - 1][j]}, বাম ${dp[i][j - 1]}, বড়টা **${v}**।`);
    }
    i = a.length; j = b.length; path.add('-'); while (i && j) if (a[i - 1] === b[j - 1]) { path.add(i + ',' + j); w = a[i - 1] + w; i--; j--; } else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
    i = a.length; j = b.length; T.s('r', `মিল **“${w}”**, দৈর্ঘ্য ${bn(dp[i][j])}। সবুজ ঘরগুলোতে অক্ষর মিলেছিল।`); return dp[i][j];
  } });

D('edit-distance', { ch: 23, t: 'Edit Distance: কয়টা বদলে এক শব্দ আরেকটা', fn: 'minDistance', big: ['O(m·n)', 'O(m·n)'], lc: 'edit-distance',
  story: '⌨️ মোবাইলের autocorrect! “horse” থেকে “ros” কত দূরে? একটা অক্ষর **মোছো, ঢোকাও বা বদলাও**, প্রতিটায় খরচ ১। সবচেয়ে কম খরচ চাই।',
  tip: 'মিললে কোণারটাই (ফ্রি)। নইলে ১ + min(উপর = মোছা, বাম = ঢোকানো, কোণা = বদল)।',
  code: `function minDistance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) =>
      i === 0 ? j : j === 0 ? i : 0)); //@a
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      if (a[i - 1] === b[j - 1])
        dp[i][j] = dp[i - 1][j - 1]; //@y
      else
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]); //@n
  return dp[a.length][b.length]; //@r
}`, in: { a: 'horse', b: 'ros' }, max: 7,
  go(T, { a, b }) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => i === 0 ? j : j === 0 ? i : '')); let i = 0, j = 0, y;
    T.show(() => ({ i, j }), () => [Grid('g', dp, { cell: 46, ch: ['∅', ...b], rh: ['∅', ...a], c: (r, c, v) => r === i && c === j && i ? 'on' : i && r === i - 1 && c === j - 1 ? 'ok' : i && !y && ((r === i - 1 && c === j) || (r === i && c === j - 1)) ? 'a' : v === '' ? 'ghost' : '' })]); T.s('a', 'কিনারা: খালি শব্দ থেকে n অক্ষর বানাতে n বার ঢোকাতে হয়।');
    for (i = 1; i <= a.length; i++) for (j = 1; j <= b.length; j++) {
      y = a[i - 1] === b[j - 1]; const u = dp[i - 1][j], l = dp[i][j - 1], d = dp[i - 1][j - 1], m = Math.min(u, l, d); dp[i][j] = y ? d : 1 + m;
      T.s(y ? 'y' : 'n', y ? `“${a[i - 1]}” = “${b[j - 1]}”, কিছু করতে হবে না। কোণার **${d}** ই থাকলো।` : `মোছা ${u}, ঢোকানো ${l}, বদল ${d}। সবচেয়ে কম ${m}, তার সাথে ১ = **${m + 1}** (${m === d ? 'বদল' : m === u ? 'মোছা' : 'ঢোকানো'})`);
    }
    i = a.length; j = b.length; y = true; T.s('r', `“${a}” → “${b}”: সবচেয়ে কম **${bn(dp[i][j])}**টা কাজ।`); return dp[i][j];
  } });

D('knapsack', { ch: 23, t: 'Knapsack: ব্যাগে সবচেয়ে দামি জিনিস', fn: 'knapsack', big: ['O(n·W)', 'O(W)'], lc: 'partition-equal-subset-sum',
  story: '🎒 ব্যাগে ধরে মাত্র W কেজি। প্রতিটা জিনিস **একবারই** নেওয়া যায়। প্রতি জিনিসে দুটো রাস্তা: নিলে দাম যোগ কিন্তু জায়গা কমে, না নিলে আগের মতো।',
  tip: 'ব্যাগের জায়গা w কে **বড় থেকে ছোটর দিকে** চালাও। ছোট থেকে বড় চালালে একই জিনিস বারবার ব্যাগে ঢুকে যাবে, অথচ প্রতিটা জিনিস তো একটাই আছে।',
  code: `function knapsack(wt, val, W) {
  const dp = new Array(W + 1).fill(0); //@a
  for (let i = 0; i < wt.length; i++)
    for (let w = W; w >= wt[i]; w--) // বড় → ছোট
      dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]); //@m
  return dp[W]; //@r
}`, in: { wt: [1, 3, 4], val: [15, 20, 30], W: 5 }, max: 5, fix: (i) => (i.wt.length !== i.val.length || i.wt.some((x) => x < 1) || i.W < 1 || i.W > 10 || i.val.some((x) => x < 0)) && 'wt আর val সমান লম্বা, ওজন ≥ ১, W ১–১০।',
  go(T, { wt, val, W }) {
    const dp = Array(W + 1).fill(0); let i = -1, w, hi = {};
    T.show(() => ({ w }), () => [Arr('i', wt.map((x, q) => `${x}kg ৳${val[q]}`), { cw: 104, idx: false, label: 'জিনিস', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Arr('d', dp, { label: 'dp[w]: w কেজির ব্যাগে সবচেয়ে বেশি দাম', c: hi })]); T.s('a', 'কিছু না নিলে সব ব্যাগের দাম ০।');
    for (i = 0; i < wt.length; i++) for (w = W; w >= wt[i]; w--) { const b = dp[w - wt[i]], t = b + val[i], o = dp[w]; dp[w] = Math.max(o, t); hi = { [w]: 'on', [w - wt[i]]: 'ok' }; T.s('m', `${w} কেজির ব্যাগ: না নিলে ${o}, নিলে dp[${w - wt[i]}] (${b}) + ${val[i]} = ${t}। রাখলাম **${dp[w]}**।`); }
    hi = { [W]: 'ok' }; w = undefined; T.s('r', `${W} কেজির ব্যাগে সবচেয়ে বেশি দাম **${dp[W]}**।`); return dp[W];
  } });

D('lps-interval', { ch: 23, t: 'Interval DP: লুকানো palindrome', fn: 'longestPalindromeSubseq', big: ['O(n²)', 'O(n²)'], lc: 'longest-palindromic-subsequence', min: 1,
  story: '🔍 শব্দ থেকে কিছু অক্ষর ফেলে সবচেয়ে লম্বা palindrome বানাও। আগে ছোট টুকরার উত্তর বের করো, তারপর **দুই পাশে** একটা করে অক্ষর বাড়াও।',
  tip: 'দুই মাথা মিললে ভেতরের উত্তর + ২। না মিললে বাম বা ডান মাথা ফেলে যেটা বড়।',
  code: `function longestPalindromeSubseq(s) {
  const n = s.length;
  const dp = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let L = n - 1; L >= 0; L--) {
    dp[L][L] = 1; //@a
    for (let R = L + 1; R < n; R++)
      dp[L][R] = s[L] === s[R]
        ? dp[L + 1][R - 1] + 2 //@y
        : Math.max(dp[L + 1][R], dp[L][R - 1]); //@n
  }
  return dp[0][n - 1]; //@r
}`, in: { s: 'bbbab' }, max: 7,
  go(T, { s }) {
    const n = s.length, dp = Array.from({ length: n }, () => Array(n).fill(0)); let L = n - 1, R = n - 1, y;
    T.show(() => ({ L, R }), () => [Arr('s', [...s], { win: [L, R], p: { L, R }, c: { [L]: 'on', [R]: 'on' } }), Grid('g', dp.map((r, a) => r.map((v, b) => b < a ? '' : v || '')), { cell: 42, ch: [...s], rh: [...s], c: (r, c) => r === L && c === R ? 'on' : c < r ? 'dim' : y === true && r === L + 1 && c === R - 1 ? 'ok' : y === false && ((r === L + 1 && c === R) || (r === L && c === R - 1)) ? 'a' : '' })]);
    for (L = n - 1; L >= 0; L--) {
      dp[L][L] = 1; R = L; y = undefined; T.s('a', `একা “${s[L]}” নিজেই palindrome, দৈর্ঘ্য ১।`);
      for (R = L + 1; R < n; R++) { y = s[L] === s[R]; dp[L][R] = y ? dp[L + 1][R - 1] + 2 : Math.max(dp[L + 1][R], dp[L][R - 1]); T.s(y ? 'y' : 'n', y ? `দুই মাথা “${s[L]}” মিলেছে: ভেতরের ${dp[L + 1][R - 1]} + ২ = **${dp[L][R]}**` : `“${s[L]}” ≠ “${s[R]}”। এক মাথা ফেলে যেটা বড়: **${dp[L][R]}**`); }
    }
    L = 0; R = n - 1; y = undefined; T.s('r', `উত্তর ${bn(dp[0][n - 1])}।`); return dp[0][n - 1];
  } });

D('stock-cooldown', { ch: 23, t: 'State Machine DP: কেনা, বেচা, বিশ্রাম', fn: 'maxProfitCooldown', big: ['O(n)', 'O(1)'], lc: 'best-time-to-buy-and-sell-stock-with-cooldown', fix: pos('prices'),
  story: '🎮 তিনটা ঘরের খেলা: **হাতে আছে**, **এইমাত্র বেচলাম**, **বিশ্রাম**। বেচার পরদিন কেনা যায় না। প্রতিদিন প্রতিটা ঘরে সবচেয়ে বেশি কত টাকা থাকতে পারে, সেটা হিসাব করো।',
  tip: 'আজকের প্রতি অবস্থা = গতকাল কোন কোন অবস্থা থেকে আসা যায়, তাদের সেরা।',
  code: `function maxProfitCooldown(prices) {
  let hold = -Infinity, sold = 0, rest = 0; //@a
  for (const p of prices)
    [hold, sold, rest] = [
      Math.max(hold, rest - p), // ধরে রাখি / আজ কিনি
      hold + p,                 // আজ বেচি
      Math.max(rest, sold),     // বসে থাকি
    ]; //@m
  return Math.max(sold, rest); //@r
}`, in: { prices: [1, 2, 3, 0, 2] },
  go(T, { prices }) {
    let h = -Infinity, s = 0, r = 0, i = -1;
    T.show(() => ({ p: prices[i] }), () => {
      const G = Graph('g', { n: 3, dir: true, pos: [[-150, 0], [150, 0], [0, 110]], edges: [[0, 1, 'বেচি +p'], [1, 2, 'বিশ্রাম'], [2, 0, 'কিনি −p']] }, { note: ['hold: হাতে আছে', 'sold: বেচলাম', 'rest: বিশ্রাম'] });
      G.p.forEach((q) => { if (q.t === 'box') { const z = +q.k.slice(1); q.w = 72; q.h = 46; q.r = 12; q.s = show([h, s, r][z]); q.c = ['a', 'ok', 'b'][z]; } else if (q.t === 'line') q.ar = 42; else q.y += 6; });
      return [Arr('p', prices, { label: 'দিনের দাম', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), G];
    });
    T.s('a', 'শুরুতে হাতে কিছু নেই, তাই hold অসম্ভব (−∞)।');
    for (i = 0; i < prices.length; i++) { const p = prices[i], [a, b, c] = [h, s, r]; h = Math.max(a, c - p); s = a + p; r = Math.max(c, b); T.s('m', `দাম ${p}। hold: ${c - p > a ? 'আজ কিনলে ভালো' : 'ধরেই রাখি'} → **${show(h)}**, sold: ${show(a)} + ${p} → **${show(s)}**, rest → **${r}**`); }
    const z = Math.max(s, r); T.s('r', `সবচেয়ে বেশি লাভ **${z}**।`); return z;
  } });

D('merge-intervals', { ch: 24, t: 'Merge Intervals: মিলে যাওয়া সময় এক করা', fn: 'merge', big: ['O(n log n)', 'O(n)'], lc: 'merge-intervals',
  story: '🖍️ হাইলাইটার দিয়ে লাইনের কিছু অংশ রঙ করা। দুটো দাগ গায়ে গায়ে লাগলে আসলে **একটাই লম্বা দাগ**। শুরু অনুযায়ী সাজালে শুধু শেষ দাগটার সাথে মেলালেই হয়।',
  tip: 'শুরু অনুযায়ী সাজাও। নতুনটার শুরু ≤ আগেরটার শেষ হলে জোড়া লাগাও।',
  code: `function merge(intervals) {
  intervals.sort((a, b) => a[0] - b[0]); //@a
  const out = [];
  for (const [s, e] of intervals) {
    if (out.length && s <= out.at(-1)[1])
      out.at(-1)[1] = Math.max(out.at(-1)[1], e); //@m
    else
      out.push([s, e]); //@n
  }
  return out; //@r
}`, in: { intervals: [[1, 3], [8, 10], [2, 6], [15, 18]] }, max: 7, fix: fixIv('intervals'),
  go(T, { intervals: iv }) {
    const o = iv.slice(), lo = Math.min(...iv.map((v) => v[0])), hi = Math.max(...iv.map((v) => v[1])), out = []; let keys = iv.map((_, i) => i), v = o, i = -1;
    T.show(() => ({}), () => [Iv('v', v, { keys, lo, hi, c: (q) => q === i ? 'on' : q < i ? 'dimb' : 'a' }), out.length ? Iv('o', out, { lo, hi, label: 'out', c: () => 'ok' }) : null]); T.s('a', 'দাগগুলো এলোমেলো।');
    iv.sort((a, b) => a[0] - b[0]); keys = iv.map((x) => o.indexOf(x)); v = iv; T.s('a', 'শুরু অনুযায়ী সাজালাম।');
    for (i = 0; i < iv.length; i++) { const [s, e] = iv[i]; if (out.length && s <= out.at(-1)[1]) { const p = out.at(-1)[1]; out.at(-1)[1] = Math.max(p, e); T.s('m', `${s} ≤ ${p}, গায়ে লেগেছে! জুড়ে হলো **${out.at(-1)[0]}–${out.at(-1)[1]}**।`); } else { out.push([s, e]); T.s('n', out.length > 1 ? `${s} এর আগে ফাঁকা আছে, নতুন দাগ ${s}–${e}।` : `প্রথম দাগ ${s}–${e}।`); } }
    T.s('r', `${bn(iv.length)}টা থেকে ${bn(out.length)}টা হলো।`); return out;
  } });

D('insert-interval', { ch: 24, t: 'নতুন সময় ঢোকানো', fn: 'insert', big: ['O(n)', 'O(n)'], lc: 'insert-interval',
  story: '📅 ক্যালেন্ডারে নতুন মিটিং। তিন দল: যারা **আগেই শেষ** (যেমন আছে থাক), যারা **গায়ে লাগে** (সবাই মিলে এক), যারা **পরে** (যেমন আছে থাক)।',
  tip: 'আগে → মিলানো → পরে। গায়ে লাগলে min শুরু, max শেষ।',
  code: `function insert(intervals, nw) {
  const out = [];
  let i = 0;
  while (i < intervals.length && intervals[i][1] < nw[0])
    out.push(intervals[i++]); //@b
  while (i < intervals.length && intervals[i][0] <= nw[1]) {
    nw = [Math.min(nw[0], intervals[i][0]), Math.max(nw[1], intervals[i][1])]; //@m
    i++;
  }
  return [...out, nw, ...intervals.slice(i)]; //@r
}`, in: { intervals: [[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]], nw: [4, 8] }, max: 7, fix: (i) => fixIv('intervals')(i) || ((i.nw.length !== 2 || i.nw[0] >= i.nw[1] || i.intervals.some((v, q) => q && i.intervals[q - 1][1] >= v[0])) && 'তালিকা সাজানো ও আলাদা, nw = [শুরু, শেষ]।'),
  go(T, { intervals: iv, nw }) {
    let i = 0, res; const out = [], st = {}, lo = Math.min(nw[0], ...iv.map((v) => v[0])), hi = Math.max(nw[1], ...iv.map((v) => v[1]));
    T.show(() => ({ i, nw }), () => [Iv('v', res || [...iv, nw], { lo, hi, keys: res ? res.map((r) => r === nw ? 'new' : iv.indexOf(r)) : [...iv.keys(), 'new'], c: (q, v) => v === nw ? 'on' : st[iv.indexOf(v)] || 'a' })]); T.s('b', `হলুদটা নতুন: ${nw[0]}–${nw[1]}।`);
    while (i < iv.length && iv[i][1] < nw[0]) { out.push(iv[i]); st[i] = 'ok'; T.s('b', `${iv[i][0]}–${iv[i][1]} আগেই শেষ, যেমন আছে থাক।`); i++; }
    while (i < iv.length && iv[i][0] <= nw[1]) { st[i] = 'no'; const [a, b] = iv[i]; nw = [Math.min(nw[0], a), Math.max(nw[1], b)]; T.s('m', `${a}–${b} গায়ে লেগেছে, মিশে গিয়ে হলো **${nw[0]}–${nw[1]}**।`); i++; }
    for (let q = i; q < iv.length; q++) st[q] = 'ok'; res = [...out, nw, ...iv.slice(i)]; T.s('r', 'বাকিরা পরে, ওরাও যেমন আছে থাকলো। শেষ!'); return res;
  } });

D('meeting-rooms', { ch: 24, t: 'Meeting Rooms: কয়টা রুম লাগবে', fn: 'minMeetingRooms', big: ['O(n log n)', 'O(n)'], lc: 'meeting-rooms-ii',
  story: '🚪 দরজায় দাঁড়িয়ে গোনো: কেউ ঢুকলে +১, কেউ বেরোলে −১। সবচেয়ে বেশি যত হয়েছিল, **ততগুলো রুম** লাগবে।',
  tip: 'শুরু আর শেষ আলাদা করে সাজাও, তারপর সময় ধরে হাঁটো।',
  code: `function minMeetingRooms(iv) {
  const starts = iv.map((x) => x[0]).sort((a, b) => a - b);
  const ends = iv.map((x) => x[1]).sort((a, b) => a - b); //@a
  let rooms = 0, best = 0, j = 0;
  for (let i = 0; i < starts.length; i++) {
    while (ends[j] <= starts[i]) {
      rooms--; //@o
      j++;
    }
    rooms++;
    best = Math.max(best, rooms); //@i
  }
  return best; //@r
}`, in: { iv: [[0, 30], [5, 10], [15, 20], [18, 25]] }, max: 7, fix: fixIv('iv'),
  go(T, { iv }) {
    const S = iv.map((x) => x[0]).sort((a, b) => a - b), E = iv.map((x) => x[1]).sort((a, b) => a - b); let rooms = 0, best = 0, j = 0, i = -1, at;
    T.show(() => ({ rooms, best }), () => [Iv('v', iv, { at, c: (_, v) => at === undefined ? 'a' : v[0] <= at && at < v[1] ? 'on' : v[1] <= at ? 'dimb' : 'a' }), Row(Arr('s', S, { label: 'starts', idx: false, c: (q) => q === i ? 'ok' : q < i ? 'dim' : '' }), Arr('e', E, { label: 'ends', idx: false, c: (q) => q < j ? 'dim' : q === j ? 'no' : '' })), Txt('t', `এখন চলছে: ${rooms}`)]); T.s('a', 'শুরুর সময় আর শেষের সময় আলাদা করে সাজালাম।');
    for (i = 0; i < S.length; i++) { at = S[i]; while (E[j] <= S[i]) { rooms--; j++; T.s('o', `${E[j - 1]} টায় একটা মিটিং শেষ, রুম খালি হলো।`); } rooms++; best = Math.max(best, rooms); T.s('i', `${S[i]} টায় একটা শুরু। একসাথে চলছে **${bn(rooms)}**টা।`); }
    T.s('r', `সবচেয়ে বেশি একসাথে ছিল ${bn(best)}, তাই **${bn(best)}টা রুম**।`); return best;
  } });

D('interval-intersection', { ch: 24, t: 'দুজনের কমন ফাঁকা সময়', fn: 'intervalIntersection', big: ['O(n+m)', 'O(1)'], lc: 'interval-list-intersections',
  story: '🤙 তোমার আর বন্ধুর ফাঁকা সময়ের তালিকা। দুজনেই কখন ফাঁকা? **শুরু = পরে যেটা শুরু, শেষ = আগে যেটা শেষ।** যার সময় আগে ফুরায়, তার পরেরটা দেখো।',
  tip: 'lo = max(শুরু), hi = min(শেষ)। lo ≤ hi হলে মিল আছে।',
  code: `function intervalIntersection(A, B) {
  let i = 0, j = 0;
  const out = [];
  while (i < A.length && j < B.length) {
    const lo = Math.max(A[i][0], B[j][0]);
    const hi = Math.min(A[i][1], B[j][1]);
    if (lo <= hi) out.push([lo, hi]); //@y
    if (A[i][1] < B[j][1]) i++; //@i
    else j++; //@j
  }
  return out; //@r
}`, in: { A: [[0, 4], [6, 10], [13, 18]], B: [[2, 7], [9, 15]] }, max: 4, fix: (i) => fixIv('A')(i) || fixIv('B')(i) || ([i.A, i.B].some((l) => l.some((v, q) => q && l[q - 1][1] >= v[0])) && 'দুই তালিকাই সাজানো আর নিজেদের মধ্যে আলাদা হতে হবে।'),
  go(T, { A, B }) {
    let i = 0, j = 0; const out = [], all = [...A, ...B], lo = Math.min(...all.map((v) => v[0])), hi = Math.max(...all.map((v) => v[1]));
    T.show(() => ({ i, j }), () => [Iv('a', A, { lo, hi, label: 'তুমি (A)', c: (q) => q === i ? 'on' : q < i ? 'dimb' : 'a' }), Iv('b', B, { lo, hi, label: 'বন্ধু (B)', c: (q) => q === j ? 'on' : q < j ? 'dimb' : 'b' }), Dict('o', out.map((v) => [v[0] + '–' + v[1]]), { label: 'দুজনেই ফাঁকা', c: () => 'ok' })]);
    while (i < A.length && j < B.length) { const a = Math.max(A[i][0], B[j][0]), b = Math.min(A[i][1], B[j][1]); if (a <= b) out.push([a, b]); T.s('y', a <= b ? `দুজনেই ফাঁকা **${a}–${b}**। 🎉` : `${a} > ${b}, মিল নেই।`); if (A[i][1] < B[j][1]) { i++; T.s('i', 'তোমার সময়টা আগে ফুরালো, তোমার পরেরটা দেখি।'); } else { j++; T.s('j', 'বন্ধুর সময়টা আগে ফুরালো, ওর পরেরটা দেখি।'); } }
    T.s('r', `${bn(out.length)}টা কমন সময় পেলাম।`); return out;
  } });
