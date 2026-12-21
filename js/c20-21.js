/* চ্যাপ্টার ২০–২১ : Backtracking, Greedy */
const pos = (k) => (i) => i[k].some((x) => x < 0) && 'ঋণাত্মক সংখ্যা দিও না।';
const uniq = (k, m) => (i) => (new Set(i[k]).size < i[k].length || i[k].length > m) && `আলাদা আলাদা, সর্বোচ্চ ${bn(m)}টা দাও।`;
const fixIv = (k) => (i) => i[k].some((v) => v.length !== 2 || !(v[0] < v[1])) && 'প্রতিটা [শুরু, শেষ], শুরু < শেষ।';

D('subsets', { ch: 20, t: 'Subsets: নেবো, না নেবো না?', fn: 'subsets', big: ['O(n·2ⁿ)', 'O(n)'], lc: 'subsets',
  story: '🎒 পিকনিকের ব্যাগে ৩টা জিনিস থেকে যেকোনো কয়টা নিতে পারো (একটাও না নিলেও চলে)। মোট কত রকম ব্যাগ? **একটা নাও, সামনে এগোও, ফিরে এসে নামিয়ে রাখো**, তারপর পরেরটা।',
  tip: 'বাছো (push) → এগোও → **ফিরিয়ে নাও** (pop)। pop ভুললে সব এলোমেলো!',
  code: `function subsets(nums) {
  const res = [], path = [];
  const bt = (start) => {
    res.push([...path]); // কপি রাখো! //@s
    for (let i = start; i < nums.length; i++) {
      path.push(nums[i]); //@p
      bt(i + 1);
      path.pop(); //@o
    }
  };
  bt(0);
  return res; //@r
}`, in: { nums: [1, 2, 3] }, fix: uniq('nums', 4),
  go(T, { nums }) {
    const res = [], path = [], root = { k: 'r', t: '[ ]', ch: [] }; let cur = root, id = 0;
    T.show(() => ({ path }), () => [NTree('t', root, { bw: nums.length > 3 ? 46 : 66, gap: 6 }), Txt('p', `ব্যাগে এখন: [${path}]   •   মোট পেলাম: ${res.length}`, 'say', 17)]);
    const set = (n) => { if (cur !== n && cur.c === 'on') cur.c = 'ok'; cur = n; n.c = 'on'; };
    const bt = (st, nd) => {
      res.push([...path]); set(nd); T.s('s', `ব্যাগ **[${path}]** লিখে রাখলাম। ${bn(res.length)} নম্বর।`);
      for (let i = st; i < nums.length; i++) {
        path.push(nums[i]); const c = { k: 'x' + ++id, t: '[' + path + ']', ch: [], el: '+' + nums[i] }; nd.ch.push(c); set(c);
        T.s('p', `**${nums[i]}** ব্যাগে নিলাম।`); bt(i + 1, c); path.pop(); set(nd); T.s('o', `ফিরে এসে ${nums[i]} নামিয়ে রাখলাম।`);
      }
    };
    bt(0, root); cur.c = 'ok'; T.s('r', `মোট ${bn(res.length)} = ২^${bn(nums.length)} রকম ব্যাগ!`); return res;
  } });

D('permute', { ch: 20, t: 'Permutations: কতভাবে লাইনে দাঁড়ানো যায়', fn: 'permute', big: ['O(n·n!)', 'O(n)'], lc: 'permutations',
  story: '📸 তিন বন্ধু ছবি তুলবে, কতভাবে পাশাপাশি দাঁড়ানো যায়? প্রথম জায়গায় যে কেউ, তারপর বাকিদের যে কেউ। যে দাঁড়িয়ে গেছে তাকে আবার নেওয়া যাবে না (**used**)।',
  tip: 'subset এ start থাকে, permutation এ **used**। কারণ এখানে ক্রম আলাদা হলে উত্তরও আলাদা।',
  code: `function permute(nums) {
  const res = [], path = [];
  const used = new Array(nums.length).fill(false);
  const bt = () => {
    if (path.length === nums.length) {
      res.push([...path]); //@s
      return;
    }
    for (let i = 0; i < nums.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      path.push(nums[i]); //@p
      bt();
      path.pop(); //@o
      used[i] = false;
    }
  };
  bt();
  return res; //@r
}`, in: { nums: [1, 2, 3] }, fix: uniq('nums', 3),
  go(T, { nums }) {
    const res = [], path = [], used = nums.map(() => false), root = { k: 'r', t: '?', ch: [] }; let cur = root, id = 0;
    T.show(() => ({ path }), () => [NTree('t', root, { bw: 58, gap: 6 }), Arr('u', nums, { idx: false, label: 'কে দাঁড়িয়ে গেছে?', c: (i) => used[i] ? 'ok' : '' })]);
    const set = (n) => { if (cur !== n && cur.c === 'on') cur.c = 'a'; cur = n; n.c = n.full ? 'ok' : 'on'; };
    const bt = (nd) => {
      if (path.length === nums.length) { nd.full = true; res.push([...path]); set(nd); T.s('s', `সবাই দাঁড়িয়ে গেছে: **[${path}]** 📸 (${bn(res.length)} নম্বর)`); return; }
      for (let i = 0; i < nums.length; i++) {
        if (used[i]) continue; used[i] = true; path.push(nums[i]); const c = { k: 'x' + ++id, t: path.join(' '), ch: [] }; nd.ch.push(c); set(c);
        T.s('p', `${bn(path.length)} নম্বর জায়গায় **${nums[i]}**।`); bt(c); path.pop(); used[i] = false; set(nd); T.s('o', `${nums[i]} সরে দাঁড়ালো, অন্য কেউ চেষ্টা করুক।`);
      }
    };
    bt(root); T.s('r', `মোট ${bn(res.length)} ভাবে।`); return res;
  } });

D('combination-sum', { ch: 20, t: 'Combination Sum: ডাল ছাঁটাই', fn: 'combinationSum', big: ['শাখার সংখ্যা অনুযায়ী', 'O(target)'], lc: 'combination-sum',
  story: '🪙 ২, ৩, ৬, ৭ টাকার নোট, যত খুশি ব্যবহার করা যায়। ঠিক ৭ টাকা বানাতে হবে। নোট যদি বাকি টাকার চেয়ে **বড়** হয়, তাহলে ওটা আর ওর চেয়ে বড় সব নোট একসাথে বাদ: ডাল **ছেঁটে** দাও।',
  tip: 'আবার নেওয়া যায় বলে `bt(i, …)`। একবারই নেওয়া গেলে হতো `bt(i + 1, …)`।',
  code: `function combinationSum(cands, target) {
  cands.sort((a, b) => a - b); //@a
  const res = [], path = [];
  const bt = (start, remain) => {
    if (remain === 0) {
      res.push([...path]); //@s
      return;
    }
    for (let i = start; i < cands.length; i++) {
      if (cands[i] > remain) break; // ছাঁটাই ✂️ //@x
      path.push(cands[i]); //@p
      bt(i, remain - cands[i]);
      path.pop(); //@o
    }
  };
  bt(0, target);
  return res; //@r
}`, in: { cands: [2, 3, 6, 7], target: 7 }, fix: (i) => uniq('cands', 4)(i) || ((i.target < 1 || i.target > 9 || i.cands.some((x) => x < 2)) && 'নোট ≥ ২, target ১–৯ দাও।'),
  go(T, { cands, target }) {
    cands.sort((a, b) => a - b); const res = [], path = [], root = { k: 'r', t: target, ch: [] }; let cur = root, id = 0;
    T.show(() => ({ path }), () => [Arr('c', cands, { idx: false, label: 'নোট' }), NTree('t', root, { bw: 40, gap: 10, round: true }), Dict('r', res.map((x) => [x]), { label: 'পাওয়া উত্তর', c: () => 'ok' })]);
    const set = (n) => { if (cur !== n && cur.c === 'on') cur.c = 'a'; cur = n; if (n.c !== 'ok') n.c = 'on'; };
    set(root); T.s('a', `গাছের প্রতি ঘরে লেখা: আর কত টাকা **বাকি**। শুরু ${target}।`);
    const bt = (st, rem, nd) => {
      if (!rem) { res.push([...path]); nd.c = 'ok'; T.s('s', `বাকি ০! **${path.join(' + ')}** 🎉`); return; }
      for (let i = st; i < cands.length; i++) {
        if (cands[i] > rem) { set(nd); T.s('x', `${cands[i]} > বাকি ${rem}। এটা আর এর পরের সব বড় নোট বাদ ✂️`); break; }
        path.push(cands[i]); const c = { k: 'x' + ++id, t: rem - cands[i], ch: [], el: '−' + cands[i] }; nd.ch.push(c); set(c);
        T.s('p', `${cands[i]} টাকার নোট নিলাম, বাকি **${rem - cands[i]}**।`); bt(i, rem - cands[i], c); path.pop(); set(nd); T.s('o', `${cands[i]} ফেরত নিলাম।`);
      }
    };
    bt(0, target, root); T.s('r', `মোট ${bn(res.length)} ভাবে।`); return res;
  } });

D('word-search', { ch: 20, t: 'Word Search: ছকে শব্দ খোঁজা', fn: 'exist', big: ['O(R·C·4^L)', 'O(L)'], lc: 'word-search',
  story: '🔠 খবরের কাগজের শব্দ খোঁজার খেলা। এক অক্ষর মিললে পাশের ঘরে পরেরটা খোঁজো। একই ঘর দুইবার পাড়ানো যাবে না, তাই **# দিয়ে ঢেকে** রাখো, ফেরার সময় ঢাকনা তোলো।',
  tip: 'চিহ্ন দাও → চার দিকে চেষ্টা → চিহ্ন মোছো।',
  code: `function exist(board, word) {
  const R = board.length, C = board[0].length;
  const dfs = (r, c, i) => {
    if (i === word.length) return true; //@y
    if (r < 0 || c < 0 || r >= R || c >= C || board[r][c] !== word[i])
      return false; //@x
    const tmp = board[r][c];
    board[r][c] = "#"; //@m
    const found = dfs(r + 1, c, i + 1) || dfs(r - 1, c, i + 1)
      || dfs(r, c + 1, i + 1) || dfs(r, c - 1, i + 1);
    board[r][c] = tmp; //@u
    return found;
  };
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (dfs(r, c, 0)) return true;
  return false; //@n
}`, in: { board: [['A', 'B', 'C', 'E'], ['S', 'F', 'C', 'S'], ['A', 'D', 'E', 'E']], word: 'SEE' }, max: 6, fix: (i) => (i.board.some((r) => r.length !== i.board[0].length) || !i.word) && 'সব সারি সমান দাও।',
  go(T, { board, word }) {
    const R = board.length, C = board[0].length, path = []; let bad;
    T.show(() => ({ word }), () => [Arr('w', [...word], { idx: false, c: (i) => i < path.length ? 'ok' : i === path.length ? 'on' : '' }), Grid('g', board, { cell: 50, c: (r, c) => { const k = r + ',' + c; return path.includes(k) ? 'ok' : k === bad ? 'no' : ''; } })]);
    const f = (r, c, i) => {
      if (i === word.length) { T.s('y', `সব অক্ষর মিলেছে! “${word}” আছে। 🎉`); return true; }
      if (r < 0 || c < 0 || r >= R || c >= C) return false; const k = r + ',' + c; if (path.includes(k)) return false;
      if (board[r][c] !== word[i]) { bad = k; T.s('x', `দরকার “${word[i]}”, এখানে “${board[r][c]}”। না।`); bad = null; return false; }
      path.push(k); T.s('m', `**“${word[i]}”** মিলেছে! ঘরটা ঢেকে রাখলাম।`);
      if (f(r + 1, c, i + 1) || f(r - 1, c, i + 1) || f(r, c + 1, i + 1) || f(r, c - 1, i + 1)) return true;
      path.pop(); T.s('u', `এখান থেকে “${word[i + 1]}” পাওয়া গেলো না। ঢাকনা তুলে ফিরলাম।`); return false;
    };
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (f(r, c, 0)) return true;
    T.s('n', 'শব্দটা নেই।'); return false;
  } });

D('n-queens', { ch: 20, t: 'N-Queens: রানিরা মারামারি করবে না', fn: 'nQueens', big: ['O(n!)', 'O(n)'], lc: 'n-queens',
  story: '👑 দাবার রানি সোজা আর কোণাকুণি মারে। প্রতি সারিতে একজন করে রানি বসাও যেন কেউ কাউকে মারতে না পারে। আটকে গেলে **আগের রানিকে সরিয়ে** আবার চেষ্টা।',
  tip: 'তিনটা খাতা রাখো: কোন কলাম দখল, কোন ↘ কোণাকুণি দখল (r − c), আর কোন ↙ কোণাকুণি দখল (r + c)। একবার খাতা দেখেই বোঝা যায় নতুন রানি নিরাপদ কি না।',
  code: `function nQueens(n) { // প্রথম সমাধান: কোন সারিতে কোন কলাম
  const cols = new Set(), d1 = new Set(), d2 = new Set(), q = [];
  const place = (r) => {
    if (r === n) return true; //@y
    for (let c = 0; c < n; c++) {
      if (cols.has(c) || d1.has(r - c) || d2.has(r + c)) continue; //@x
      cols.add(c); d1.add(r - c); d2.add(r + c);
      q.push(c); //@p
      if (place(r + 1)) return true;
      cols.delete(c); d1.delete(r - c); d2.delete(r + c);
      q.pop(); //@u
    }
    return false;
  };
  return place(0) ? q : []; //@n
}`, in: { n: 4 }, fix: (i) => (i.n < 1 || i.n > 6) && 'n ১ থেকে ৬ দাও।',
  go(T, { n }) {
    const q = []; let tr, done; const hit = (r, c) => q.some((y, x) => y === c || x - y === r - c || x + y === r + c);
    T.show(() => ({ q }), () => [Grid('g', Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => q[r] === c ? '👑' : tr && tr[0] === r && tr[1] === c ? '✗' : '')), { cell: 46, c: (r, c) => q[r] === c ? done ? 'ok' : 'on' : tr && tr[0] === r && tr[1] === c ? 'no' : hit(r, c) ? 'dimb' : '' })]);
    const f = (r) => {
      if (r === n) { done = true; T.s('y', 'সব রানি নিরাপদ! 🎉'); return true; }
      for (let c = 0; c < n; c++) {
        if (hit(r, c)) { tr = [r, c]; T.s('x', `সারি ${bn(r + 1)}, কলাম ${bn(c + 1)}: কোনো রানির নজরে। না।`); tr = null; continue; }
        q.push(c); T.s('p', `সারি ${bn(r + 1)}, কলাম ${bn(c + 1)}: নিরাপদ, বসালাম।`); if (f(r + 1)) return true;
        q.pop(); T.s('u', `সামনে আর জায়গা নেই। সারি ${bn(r + 1)} এর রানিকে সরালাম। ↩️`);
      }
      return false;
    };
    if (f(0)) return q; T.s('n', `${bn(n)} ঘরে এটা সম্ভবই না।`); return [];
  } });

D('can-jump', { ch: 21, t: 'Jump Game: শেষ পর্যন্ত যাওয়া যাবে?', fn: 'canJump', big: ['O(n)', 'O(1)'], lc: 'jump-game', fix: pos('nums'),
  story: '🐸 ব্যাঙ পাথর থেকে পাথরে লাফায়। পাথরে লেখা “সর্বোচ্চ কত দূর লাফাতে পারো”। কোন লাফ দেবে তা না ভেবে শুধু মনে রাখো: **এ পর্যন্ত সবচেয়ে দূরে কোথায় পৌঁছাতে পারি?**',
  tip: 'i যদি reach এর বাইরে চলে যায়, তাহলে আটকে গেছ।',
  code: `function canJump(nums) {
  let reach = 0; //@a
  for (let i = 0; i < nums.length; i++) {
    if (i > reach) return false; //@x
    reach = Math.max(reach, i + nums[i]); //@m
  }
  return true; //@r
}`, in: { nums: [3, 2, 1, 0, 4] },
  go(T, { nums }) {
    let reach = 0, i = 0, bad; const N = nums.length - 1;
    T.show(() => ({ i, reach }), () => [Arr('a', nums, { win: [0, Math.min(reach, N)], c: (q) => q === i ? bad ? 'no' : 'on' : '', p: { '🐸': i, reach: Math.min(reach, N) } })]);
    T.s('a', 'রঙিন এলাকা = যতদূর পৌঁছানো সম্ভব।');
    for (i = 0; i <= N; i++) {
      if (i > reach) { bad = true; T.s('x', `${i} নম্বর পাথর এলাকার বাইরে! ব্যাঙ আটকে গেলো। 😢`); return false; }
      const o = reach; reach = Math.max(reach, i + nums[i]); T.s('m', `এখান থেকে ${i} + ${nums[i]} = ${i + nums[i]} পর্যন্ত যাওয়া যায়। ${reach > o ? `এলাকা বেড়ে **${reach}**।` : `এলাকা ${reach} ই থাকলো।`}`);
    }
    i = N; T.s('r', 'শেষ পর্যন্ত পৌঁছানো যায়! 🎉'); return true;
  } });

D('jump-min', { ch: 21, t: 'Jump Game II: সবচেয়ে কম লাফ', fn: 'jump', big: ['O(n)', 'O(1)'], lc: 'jump-game-ii',
  fix: (i) => { let r = 0; if (i.nums.some((x) => x < 0)) return 'ঋণাত্মক দিও না।'; for (let q = 0; q < i.nums.length; q++) { if (q > r) return 'শেষ পর্যন্ত পৌঁছানো যায় এমন ইনপুট দাও।'; r = Math.max(r, q + i.nums[q]); } },
  story: '🐸 এবার সবচেয়ে **কম** লাফে যেতে হবে। ভাবো এলাকা ধরে: ১ লাফে কোন পাথরগুলোতে যাওয়া যায়, ২ লাফে কোনগুলো। এলাকার শেষে এলে তবেই একটা লাফ গুনো।',
  tip: 'curEnd = এই লাফে সবচেয়ে দূরে যেখানে যেতে পারি। far = পরের লাফে সবচেয়ে দূরে যেখানে যেতে পারবো। curEnd এ পৌঁছালেই একটা লাফ গুনি। আসলে এটা লুকানো BFS!',
  code: `function jump(nums) {
  let jumps = 0, curEnd = 0, far = 0; //@a
  for (let i = 0; i < nums.length - 1; i++) {
    far = Math.max(far, i + nums[i]); //@m
    if (i === curEnd) {
      jumps++;
      curEnd = far; //@j
    }
  }
  return jumps; //@r
}`, in: { nums: [2, 3, 1, 1, 4] },
  go(T, { nums }) {
    let jumps = 0, ce = 0, far = 0, i = 0; const N = nums.length - 1;
    T.show(() => ({ i, jumps, curEnd: ce, far }), () => [Arr('a', nums, { win: [0, Math.min(ce, N)], c: (q) => q === i ? 'on' : q > ce && q <= far ? 'a' : '', p: { '🐸': i, curEnd: Math.min(ce, N), far: Math.min(far, N) } }), Txt('t', `লাফ: ${jumps}`)]);
    T.s('a', 'শুরুতে ০ লাফ।');
    for (i = 0; i < N; i++) { far = Math.max(far, i + nums[i]); T.s('m', `এখান থেকে ${i + nums[i]} পর্যন্ত যায়। পরের লাফের সীমা far = **${far}**।`); if (i === ce) { jumps++; ce = far; T.s('j', `এই এলাকা শেষ, লাফ দিতেই হবে! লাফ **${bn(jumps)}**, নতুন এলাকা ${ce} পর্যন্ত।`); } }
    i = N; T.s('r', `সবচেয়ে কম ${bn(jumps)} লাফ।`); return jumps;
  } });

D('erase-overlap', { ch: 21, t: 'সবচেয়ে বেশি অনুষ্ঠান দেখা', fn: 'eraseOverlapIntervals', big: ['O(n log n)', 'O(1)'], lc: 'non-overlapping-intervals',
  story: '📺 টিভিতে অনেক অনুষ্ঠান, সময় মিলে যায়। সবচেয়ে বেশি দেখতে চাইলে যেটা **সবার আগে শেষ** হয় সেটা দেখো, যাতে বাকি সময় বেশি থাকে।',
  tip: 'শেষের সময় অনুযায়ী সাজাও (শুরুর সময় নয়!)। শুরু ≥ আগেরটার শেষ হলে রাখো।',
  code: `function eraseOverlapIntervals(iv) {
  iv.sort((a, b) => a[1] - b[1]); //@a
  let end = -Infinity, kept = 0;
  for (const [s, e] of iv)
    if (s >= end) { //@x
      kept++;
      end = e; //@k
    }
  return iv.length - kept; //@r
}`, in: { iv: [[1, 4], [2, 3], [3, 6], [5, 7], [6, 9]] }, max: 8, fix: fixIv('iv'),
  go(T, { iv }) {
    const o = iv.slice(), st = {}; let keys = iv.map((_, i) => i), v = o, end = -Infinity, kept = 0, i = -1;
    T.show(() => ({ end, kept }), () => [Iv('v', v, { keys, at: end, c: (q) => st[keys[q]] || (q === i ? 'on' : 'a') })]); T.s('a', 'অনুষ্ঠানগুলো এলোমেলো।');
    iv.sort((a, b) => a[1] - b[1]); keys = iv.map((x) => o.indexOf(x)); v = iv; T.s('a', 'যেটা আগে শেষ হয় সেটা উপরে, এভাবে সাজালাম।');
    for (i = 0; i < iv.length; i++) { const [s, e] = iv[i]; if (s >= end) { kept++; end = e; st[keys[i]] = 'ok'; T.s('k', `${s}–${e} দেখা যাবে! ✔ এখন ${e} টা পর্যন্ত ব্যস্ত।`); } else { st[keys[i]] = 'no'; T.s('x', `${s} টায় তো এখনো ব্যস্ত (${end} পর্যন্ত)। বাদ।`); } }
    T.s('r', `রাখলাম ${bn(kept)}টা, বাদ **${bn(iv.length - kept)}**টা।`); return iv.length - kept;
  } });

D('gas-station', { ch: 21, t: 'Gas Station: কোথা থেকে শুরু', fn: 'canCompleteCircuit', big: ['O(n)', 'O(1)'], lc: 'gas-station',
  story: '⛽ গোল রাস্তায় পাম্প। ট্যাংক মাইনাসে গেলে বুঝবে এই শুরুটা ভুল, আর **মাঝের কোনো পাম্প থেকেও** হবে না। সোজা পরেরটা থেকে নতুন শুরু।',
  tip: 'মোট তেল ≥ মোট খরচ হলে কোথাও না কোথাও থেকে পুরো চক্কর দেওয়া যাবেই। পথে ট্যাংক মাইনাস হয়ে গেলে বুঝবে এর আগের কোনো স্টেশন থেকে শুরু করে লাভ নেই, তাই পরের স্টেশন (i + 1) থেকে নতুন শুরু।',
  code: `function canCompleteCircuit(gas, cost) {
  let total = 0, tank = 0, start = 0; //@a
  for (let i = 0; i < gas.length; i++) {
    const d = gas[i] - cost[i];
    total += d;
    tank += d; //@t
    if (tank < 0) {
      start = i + 1;
      tank = 0; //@x
    }
  }
  return total < 0 ? -1 : start; //@r
}`, in: { gas: [1, 2, 3, 4, 5], cost: [3, 4, 5, 1, 2] }, fix: (i) => (i.gas.length !== i.cost.length || [...i.gas, ...i.cost].some((x) => x < 0)) && 'gas আর cost সমান লম্বা, ঋণাত্মক ছাড়া।',
  go(T, { gas, cost }) {
    let total = 0, tank = 0, start = 0, i = -1;
    T.show(() => ({ tank, total, start }), () => [Arr('g', gas, { label: '⛽ পাম্পে গ্যাস', idx: false, c: (q) => q === i ? 'on' : q === start ? 'ok' : q < start ? 'dim' : '' }), Arr('c', cost, { label: '🛣️ পরের রাস্তায় খরচ', c: (q) => q === i ? 'no' : '', p: { start: start < gas.length ? start : null } }), Txt('t', `ট্যাংক: ${tank}`, tank < 0 ? 'badt' : 'good')]);
    T.s('a', '০ নম্বর পাম্প থেকে শুরু করে দেখি।');
    for (i = 0; i < gas.length; i++) { const d = gas[i] - cost[i]; total += d; tank += d; T.s('t', `+${gas[i]} গ্যাস, −${cost[i]} খরচ। ট্যাংক **${tank}**।`); if (tank < 0) { start = i + 1; tank = 0; T.s('x', `গাড়ি থেমে গেলো! ${start} নম্বর থেকে নতুন শুরু।`); } }
    i = -1; const r = total < 0 ? -1 : start; T.s('r', r < 0 ? `মোট গ্যাসই কম (${total}), কোনোভাবেই না: −1` : `মোট ${total} ≥ ০, তাই **${start}** থেকে শুরু করলে পুরো চক্কর হবে! 🎉`); return r;
  } });
