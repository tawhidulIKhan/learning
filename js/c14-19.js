/* চ্যাপ্টার ১৪–১৯ : Tree, BST, Heap, Trie, Graph */
const TREE = [1, 2, 3, 4, 5, null, 6], BST = [8, 3, 10, 1, 6, null, 14];
const fixTree = (i) => { const t = i.tree; if (!t.length || t[0] === null) return 'অন্তত একটা root দাও।'; if (t.length > 15) return '১৫টার বেশি নোড দিও না।'; if (JSON.stringify(fromTreeTrim(t)) !== JSON.stringify(trimNull(t))) return 'null এর নিচে child রাখা যায় না।'; };
const trimNull = (a) => { a = a.slice(); while (a.length && a.at(-1) === null) a.pop(); return a; };
const fromTreeTrim = (a) => trimNull(fromTree(toTree(a)));
const isBST = (n, lo = -Infinity, hi = Infinity) => !n || (n.val > lo && n.val < hi && isBST(n.left, lo, n.val) && isBST(n.right, n.val, hi));
const fixBST = (i) => fixTree(i) || (!isBST(toTree(i.tree)) && 'এটা BST না: বামে ছোট, ডানে বড় হতে হবে।');
const uniqTree = (i) => { const v = i.tree.filter((x) => x !== null); return new Set(v).size < v.length && 'সব মান আলাদা দাও।'; };
const treeCall = (f, i, H) => f(H.toTree(i.tree), ...Object.values(i).slice(1));

D('traversals', { ch: 14, t: 'তিন রকম হাঁটা: Pre, In, Post', fn: 'walk', big: ['O(n)', 'O(h)'], lc: 'binary-tree-inorder-traversal', call: treeCall, opts: { order: ['pre', 'in', 'post'] },
  story: '🚪 একটা বাড়ির প্রতিটা ঘর ঘুরে দেখবে, আর প্রতি ঘরে একবার নিজের নাম লিখবে। হাঁটার পথ একটাই: বাম ঘর, তারপর ডান ঘর। পার্থক্য শুধু নামটা **কখন** লিখছ। ঢুকেই? বাম দিক ঘুরে এসে? নাকি দুই দিক শেষ করে বের হওয়ার সময়? এই তিন উত্তরেই তিন রকম ক্রম।',
  tip: 'pre = আগে নিজে: tree কপি করতে বা ফোল্ডারের তালিকা দেখাতে। in = মাঝে নিজে: BST থেকে সাজানো ক্রম পেতে। post = শেষে নিজে: যখন child গুলোর উত্তর আগে লাগে, যেমন ফোল্ডারের মোট আকার বের করতে। নামেই লেখা আছে “নিজে” কোথায় বসে।',
  code: `function walk(n, order, out = []) {
  if (!n) return out;
  if (order === "pre") out.push(n.val); //@pre
  walk(n.left, order, out); //@l
  if (order === "in") out.push(n.val); //@in
  walk(n.right, order, out); //@r
  if (order === "post") out.push(n.val); //@post
  return out; //@u
}`, in: { tree: TREE, order: 'in' }, fix: (i) => fixTree(i) || (!['pre', 'in', 'post'].includes(i.order) && 'order: pre, in বা post'),
  go(T, { tree, order }) {
    const root = toTree(tree), out = [], path = [], dn = new Set(); T.show(() => ({ order }), () => [Tree('t', root, { c: (k) => path.at(-1) === k ? 'on' : dn.has(k) ? 'ok' : path.includes(k) ? 'a' : '' }), Arr('o', out, { label: 'out', idx: false, slots: tree.filter((x) => x !== null).length, c: () => 'ok' })]);
    const w = (n) => { path.push(n.k); const wr = (o) => { if (order === o) { out.push(n.val); dn.add(n.k); T.s(o, `**${n.val}** লিখলাম (${o === 'pre' ? 'ঢুকেই' : o === 'in' ? 'বাম দিক শেষ করে' : 'বাম-ডান দুটোই শেষ করে'})।`); } }; wr('pre'); if (n.left) { T.s('l', `${n.val} থেকে বামে যাই।`); w(n.left); } wr('in'); if (n.right) { T.s('r', `${n.val} থেকে ডানে যাই।`); w(n.right); } wr('post'); path.pop(); }; w(root); T.s('u', `${order}-order: [${out}]`); return out;
  } });

D('level-order', { ch: 14, t: 'Level Order: তলা ধরে ধরে', fn: 'levelOrder', big: ['O(n)', 'O(n)'], lc: 'binary-tree-level-order-traversal', call: treeCall,
  story: '🏢 অফিস বিল্ডিংয়ে দাওয়াত দিচ্ছ, তলা ধরে ধরে: আগে সবচেয়ে উপরের তলার সবাই, তারপর তার নিচের তলার সবাই। এক তলার লোকদের সাথে কথা বলার সময়ই জেনে নাও **নিচে তাদের কে কে আছে**। ওই তালিকাটাই তোমার পরের তলা।',
  tip: 'এখনকার তলার সবাইকে লেখো, আর ওদের child গুলো দিয়ে পরের তলা বানাও, child না থাকা পর্যন্ত। এটা tree এর উপর BFS। “প্রতি স্তরে”, “সবচেয়ে কম গভীর” বা “ডান পাশ থেকে দেখলে কে” ধরনের প্রশ্নে এটাই লাগে।',
  code: `function levelOrder(root) {
  if (!root) return [];
  const res = [];
  let level = [root]; //@a
  while (level.length) {
    res.push(level.map((n) => n.val)); //@p
    level = level.flatMap((n) => [n.left, n.right].filter(Boolean)); //@n
  }
  return res; //@r
}`, in: { tree: TREE }, fix: fixTree,
  go(T, { tree }) {
    const root = toTree(tree), res = [], dn = new Set(); let lv = [root]; T.show(() => ({}), () => [Tree('t', root, { c: (k) => lv.some((n) => n.k === k) ? 'on' : dn.has(k) ? 'ok' : '' }), Arr('l', lv.map((n) => n.val), { keys: lv.map((n) => n.k), label: 'level (এখনকার তলা)', idx: false, slots: 4, c: () => 'on' }), Txt('r', 'res = ' + show(res), 'say', 16)]);
    T.s('a', 'সবচেয়ে উপরের তলায় শুধু root।'); while (lv.length) { res.push(lv.map((n) => n.val)); T.s('p', `এই তলার সবাইকে লিখলাম: [${res.at(-1)}]`); lv.forEach((n) => dn.add(n.k)); lv = lv.flatMap((n) => [n.left, n.right].filter(Boolean)); T.s('n', lv.length ? `তাদের child গুলো: [${lv.map((n) => n.val)}]। এটাই পরের তলা।` : 'কারো child নেই, নিচে আর তলা নেই।'); } T.s('r', `মোট ${bn(res.length)} তলা।`); return res;
  } });

D('inorder-iter', { ch: 14, t: 'Inorder, recursion ছাড়া', fn: 'inorderIter', big: ['O(n)', 'O(h)'], call: treeCall,
  story: '🧗 পাহাড়ে নামছ বাম দিকের পথ ধরে। পথে যাদের পাচ্ছ, তাদের নাম stack এ রেখে যাচ্ছ: “ফিরে এসে তোমাকে দেখবো”। বামে আর পথ না থাকলে stack এর উপরের জনকে তোলো, **তার বাম দিক তো শেষ**, তাই এখন তার নাম লেখার পালা। তারপর তার ডান দিকে এক পা, আবার একই নিয়ম।',
  tip: 'তিনটা কাজ ঘুরে ঘুরে: **বামে শেষ পর্যন্ত নামো, একজনকে তোলো, ডানে এক পা যাও।** Recursion ভেতরে ভেতরে যে stack টা রাখে, এখানে সেটাই নিজের হাতে। সুবিধা: যেকোনো মুহূর্তে থামা যায়, যেমন BST তে k নম্বর জনকে পেলেই।',
  code: `function inorderIter(root) {
  const st = [], out = [];
  let cur = root; //@a
  while (cur || st.length) {
    while (cur) {
      st.push(cur); //@p
      cur = cur.left;
    }
    cur = st.pop();
    out.push(cur.val); //@o
    cur = cur.right; //@r
  }
  return out; //@e
}`, in: { tree: TREE }, fix: fixTree,
  go(T, { tree }) {
    const root = toTree(tree), st = [], out = []; let cur = root, hi; const dn = new Set(); T.show(() => ({ cur: cur ? cur.val : null }), () => [Row(Tree('t', root, { c: (k) => k === hi ? 'on' : dn.has(k) ? 'ok' : st.some((n) => n.k === k) ? 'a' : '' }), Stk('s', st.map((n) => n.val), { keys: st.map((n) => n.k), cap: 4, label: 'stack' })), Arr('o', out, { label: 'out', idx: false, slots: tree.filter((x) => x !== null).length, c: () => 'ok' })]); hi = cur.k; T.s('a', 'root থেকে শুরু।');
    while (cur || st.length) { while (cur) { st.push(cur); hi = cur.k; T.s('p', `**${cur.val}** কে stack এ রাখলাম, ফিরে এসে দেখবো। এবার বামে।`); cur = cur.left; } cur = st.pop(); hi = cur.k; dn.add(cur.k); out.push(cur.val); T.s('o', `আর বামে কেউ নেই। **${cur.val}** কে তুলে লিখলাম।`); const v = cur.val; cur = cur.right; hi = cur?.k; T.s('r', cur ? `${v} এর ডানে ${cur.val} আছে, ওদিকে যাই।` : `${v} এর ডানে কেউ নেই।`); } T.s('e', `উত্তর [${out}]`); return out;
  } });

D('max-depth', { ch: 14, t: 'Tree এর depth: child গুলোকে জিজ্ঞেস করো', fn: 'maxDepth', big: ['O(n)', 'O(h)'], lc: 'maximum-depth-of-binary-tree', call: treeCall,
  story: '👨‍👧‍👦 বড় একটা পরিবার কয় প্রজন্মের? দাদু নিজে গুনতে গেলেন না, দুই ছেলেমেয়েকে জিজ্ঞেস করলেন: “তোমার নিচে কয় প্রজন্ম?” তারাও তাদের ছেলেমেয়েদের জিজ্ঞেস করলো। যার কেউ নেই সে বলে “০”। উত্তর ফেরার পথে প্রত্যেকে **বড় সংখ্যাটায় নিজের ১ যোগ করে** উপরে জানায়।',
  tip: 'ছাঁচটা মুখস্থ রাখো: বাম থেকে উত্তর আনো, ডান থেকে উত্তর আনো, দুটো মিলিয়ে নিজের উত্তর বানিয়ে উপরে পাঠাও। Tree এর বেশিরভাগ প্রশ্ন এই এক ছাঁচেই পড়ে, বদলায় শুধু “মিলিয়ে” অংশটা।',
  code: `function maxDepth(n) {
  if (!n) return 0; // কেউ নেই = 0 তলা
  const L = maxDepth(n.left); //@l
  const R = maxDepth(n.right);
  return 1 + Math.max(L, R); //@r
}`, in: { tree: [1, 2, 3, 4, 5, null, 6, null, null, 7] }, fix: fixTree,
  go(T, { tree }) {
    const root = toTree(tree), nt = {}, wt = []; let c; T.show(() => ({}), () => [Tree('t', root, { note: nt, c: (k) => k === c ? 'on' : nt[k] ? 'ok' : wt.includes(k) ? 'a' : '' })]);
    const f = (n) => { if (!n) return 0; wt.push(n.k); c = n.k; T.s('l', `**${n.val}** তার child গুলোকে জিজ্ঞেস করছে: “কত গভীর?”`); const L = f(n.left), R = f(n.right); c = n.k; if (L || R) T.ask(`${n.val} এর বাম বললো ${L}, ডান বললো ${R}। ${n.val} কী বলবে?`, [String(1 + Math.max(L, R)), String(L + R + 2 === 1 + Math.max(L, R) ? L + R + 3 : L + R + 2)], 0); const r = 1 + Math.max(L, R); nt[n.k] = '↑ ' + r; T.s('r', `বাম ${L}, ডান ${R}। বড়টা + ১ = **${r}**।`); return r; }; return f(root);
  } });

D('invert', { ch: 14, t: 'Tree আয়নায় উল্টানো', fn: 'invertTree', big: ['O(n)', 'O(h)'], lc: 'invert-binary-tree', call: (f, i, H) => H.fromTree(f(H.toTree(i.tree))),
  story: '🪞 গাছটাকে আয়নার সামনে ধরলে বামের সব ডানে, ডানের সব বামে চলে যায়। এত বড় গাছ উল্টাবে কীভাবে? পুরো গাছের কথা ভেবো না। প্রতিটা নোড শুধু **নিজের দুই হাতের জিনিস অদলবদল** করুক। সবাই নিজের ছোট কাজটা করলেই পুরো গাছ উল্টে যায়।',
  tip: 'প্রতি নোডে কাজ একটাই: left আর right বদলাও, তারপর দুই child কেও একই কথা বলো। বড় tree এর সমস্যাকে “একটা নোডের কাজ কী?” এই প্রশ্নে নামিয়ে আনা, এটাই recursion দিয়ে ভাবার অভ্যাস।',
  code: `function invertTree(n) {
  if (!n) return null;
  [n.left, n.right] = [n.right, n.left]; //@s
  invertTree(n.left);
  invertTree(n.right);
  return n; //@r
}`, in: { tree: [4, 2, 7, 1, 3, 6, 9] }, fix: fixTree,
  go(T, { tree }) { const root = toTree(tree), dn = new Set(); let c; T.show(() => ({}), () => [Tree('t', root, { c: (k) => k === c ? 'on' : dn.has(k) ? 'ok' : '' })]); T.s('r', 'এটা আসল tree।'); const f = (n) => { if (!n) return; c = n.k; [n.left, n.right] = [n.right, n.left]; dn.add(n.k); T.s('s', n.left || n.right ? `**${n.val}** তার বাম আর ডান branch বদলে নিলো।` : `${n.val} leaf, বদলানোর কিছু নেই।`); f(n.left); f(n.right); }; f(root); c = null; T.s('r', 'পুরো tree আয়নায়! 🎉'); return fromTree(root); } });

D('diameter', { ch: 14, t: 'Diameter: সবচেয়ে লম্বা পথ', fn: 'diameterOfBinaryTree', big: ['O(n)', 'O(h)'], lc: 'diameter-of-binary-tree', call: treeCall,
  story: '🐜 পিঁপড়া গাছের এক পাতা থেকে আরেক পাতায় হাঁটবে, সবচেয়ে লম্বা পথ কোনটা? যে পথই হোক, একটা জায়গায় সে উপরে ওঠা থামিয়ে নিচে নামবে, সেটাই **মোড়**। প্রতিটা নোডকে জিজ্ঞেস করো: “তুমি মোড় হলে পথটা কত লম্বা?” উত্তর: বাম দিকের depth + ডান দিকের depth। সবচেয়ে বড়টাই জেতে।',
  tip: 'দুইটা আলাদা জিনিস গুলিয়ে ফেলো না। উপরের জনকে **জানাও** শুধু লম্বা দিকের depth (+১), কারণ পথ তো দুই branch এ একসাথে যেতে পারে না। কিন্তু নিজের কাছে **মনে রাখো** L + R, সেটাই সম্ভাব্য উত্তর। লম্বা পথটা root দিয়ে নাও যেতে পারে।',
  code: `function diameterOfBinaryTree(root) {
  let best = 0; //@a
  const h = (n) => {
    if (!n) return 0;
    const L = h(n.left), R = h(n.right);
    best = Math.max(best, L + R); //@b
    return 1 + Math.max(L, R); //@u
  };
  h(root);
  return best; //@r
}`, in: { tree: [1, 2, 3, 4, 5, null, null, 6, null, null, 7] }, fix: fixTree,
  go(T, { tree }) {
    const root = toTree(tree), nt = {}; let c, best = 0; T.show(() => ({ best }), () => [Tree('t', root, { note: nt, c: (k) => k === c ? 'on' : nt[k] ? 'ok' : '' })]); T.s('a', 'রেকর্ড এখন ০। leaf গুলো থেকে শুরু করে উপরে উঠবো।');
    const f = (n) => { if (!n) return 0; const L = f(n.left), R = f(n.right); c = n.k; const up = L + R > best; best = Math.max(best, L + R); T.s('b', `**${n.val}** এ মোড় নিলে পথ ${L} + ${R} = ${L + R}।${up ? ' নতুন রেকর্ড! 🏆' : ''}`); nt[n.k] = 'উচ্চতা ' + (1 + Math.max(L, R)); T.s('u', `উপরে জানালো উচ্চতা ${1 + Math.max(L, R)}। (উপরের parent তো শুধু এক দিক দিয়েই নামতে পারবে)`); return 1 + Math.max(L, R); }; f(root); c = null; T.s('r', `সবচেয়ে লম্বা পথে **${best}**টা branch।`); return best;
  } });

D('lca', { ch: 14, t: 'LCA: সবচেয়ে কাছের common ancestor', fn: 'lca', big: ['O(n)', 'O(h)'], lc: 'lowest-common-ancestor-of-a-binary-tree', call: treeCall,
  story: '👵 দুই কাজিনের সবচেয়ে কাছের common parent কে? প্রতিটা মানুষ তার দুই child কে জিজ্ঞেস করে: “তোমার দিকে কি ওদের কাউকে পেয়েছ?” একজনের কাছে যদি **দুই দিক থেকেই “হ্যাঁ”** আসে, মানে একজন এক দিকে, আরেকজন অন্য দিকে, তাহলে দুই পথ তার কাছেই এসে মিলেছে। সে-ই উত্তর।',
  tip: 'দুই পাশ থেকে খবর এলে উত্তর আমি নিজে। এক পাশ থেকে এলে সেই খবরটাই উপরে পাঠাই। দুজনের একজন যদি অন্যজনের ancestor হয়, তাহলে উপরের জনই উত্তর, কোড নিজে থেকেই সেটা সামলায়।',
  code: `function lca(n, p, q) { // নোটে p, q নোড; এখানে মান
  if (!n) return null;
  if (n.val === p || n.val === q) return n.val; //@f
  const L = lca(n.left, p, q); //@g
  const R = lca(n.right, p, q);
  return L !== null && R !== null ? n.val : L ?? R; //@r
}`, in: { tree: [1, 2, 3, 4, 5, null, 6], p: 4, q: 5 }, fix: (i) => fixTree(i) || uniqTree(i) || (!(i.tree.includes(i.p) && i.tree.includes(i.q)) && 'p আর q tree তে থাকতে হবে।'),
  go(T, { tree, p, q }) {
    const root = toTree(tree), nt = {}, ec = {}; let c; T.show(() => ({ p, q }), () => [Tree('t', root, { note: nt, c: (k, n) => ec[k] || (k === c ? 'on' : n.val === p || n.val === q ? 'b' : nt[k] ? 'dim' : '') })]);
    const f = (n) => { if (!n) return null; c = n.k; if (n.val === p || n.val === q) { nt[n.k] = '↑ ' + n.val; T.s('f', `**${n.val}** কেই খুঁজছিলাম! উপরে জানাই।`); return n.val; } T.s('g', `${n.val}: না, আমি না। দুই দিকে খোঁজ নিই।`); const L = f(n.left), R = f(n.right), r = L !== null && R !== null ? n.val : L ?? R; c = n.k; nt[n.k] = '↑ ' + (r ?? 'নেই'); if (L !== null && R !== null) { ec[n.k] = 'ok'; T.s('r', `বাম থেকে ${L}, ডান থেকে ${R}! তাহলে **${n.val}** ই উত্তর। 🎉`); } else T.s('r', r === null ? `${n.val} এর নিচে কেউ নেই।` : `${n.val} এক দিক থেকে ${r} পেলো, সেটাই উপরে পাঠালো।`); return r; }; return f(root);
  } });

D('search-bst', { ch: 15, t: 'BST তে খোঁজা', fn: 'searchBST', big: ['O(h)', 'O(1)'], lc: 'search-in-a-binary-search-tree', call: (f, i, H) => f(H.toTree(i.tree), i.val)?.val ?? null,
  story: '🚸 এমন একটা শহর যেখানে প্রতিটা মোড়ে সাইনবোর্ড: “আমার চেয়ে ছোট নম্বরের বাড়ি **বামে**, বড় নম্বরের **ডানে**।” ৪০ নম্বর বাড়ি খুঁজছ, ৫০ লেখা মোড়ে দাঁড়িয়ে। ডান দিকের পুরো এলাকায় যাওয়ার দরকারই নেই। প্রতি মোড়ে একটা দিক চিরতরে বাদ।',
  tip: 'এটা tree এর রূপে binary search। tree ভারসাম্যে থাকলে প্রতি ধাপে অর্ধেক বাদ, তাই O(log n)। কিন্তু 1, 2, 3, 4 ক্রমে ঢোকালে tree টা এক দিকে লম্বা দড়ি হয়ে যায়, তখন O(n)। আসল ডাটাবেস তাই নিজে নিজে ভারসাম্য রাখা tree ব্যবহার করে।',
  code: `function searchBST(n, val) {
  while (n && n.val !== val) //@c
    n = val < n.val ? n.left : n.right; //@g
  return n; //@r
}`, in: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7, 13], val: 7 }, fix: fixBST,
  go(T, { tree, val }) { const root = toTree(tree), pt = new Set(); let n = root, e; T.show(() => ({ val }), () => [Tree('t', root, { c: (k) => k === n?.k ? e ? 'ok' : 'on' : pt.has(k) ? 'a' : '', ec: (p, q) => pt.has(p.k) && (pt.has(q.k) || q.k === n?.k) ? 'good' : '' })]); while (n && n.val !== val) { T.s('c', `এখন **${n.val}** এ। খুঁজছি ${val}।`); T.ask(`${val} কোন দিকে থাকবে?`, ['বামে', 'ডানে'], val < n.val ? 0 : 1); pt.add(n.k); const v = n.val; n = val < v ? n.left : n.right; T.s('g', `${val} ${val < v ? '<' : '>'} ${v}, তাই ${val < v ? 'বামে' : 'ডানে'}। অন্য দিকের সবাই বাদ!`); } e = true; T.s('r', n ? `পেয়ে গেছি **${n.val}**! 🎉` : 'রাস্তা শেষ, নেই।'); return n ? n.val : null; } });

D('insert-bst', { ch: 15, t: 'BST তে নতুন নোড বসানো', fn: 'insertIntoBST', pre: 'tree', big: ['O(h)', 'O(h)'], lc: 'insert-into-a-binary-search-tree', call: (f, i, H) => H.fromTree(f(H.toTree(i.tree), i.val)),
  story: '🪑 নতুন অতিথি এসেছে, কোথায় বসবে? সে এমনভাবে হাঁটে যেন **নিজেকেই খুঁজছে**: ছোট হলে বামে, বড় হলে ডানে। খুঁজতে খুঁজতে যেখানে গিয়ে দেখলো চেয়ার ফাঁকা, সেখানেই বসে গেলো। পরে কেউ তাকে খুঁজলে একই পথ ধরে ঠিক ওই চেয়ারেই পৌঁছাবে।',
  tip: 'খোঁজার কোডটাই চালাও, null পেলে সেখানে বসাও। নতুন নোড সবসময় leaf হয়েই ঢোকে, তাই পুরনো কাউকে সরাতে হয় না। Array এর মাঝখানে ঢোকানোর সাথে তুলনা করো, সেখানে সবাইকে সরতে হতো।',
  code: `function insertIntoBST(root, val) {
  if (!root) return new TreeNode(val); //@n
  if (val < root.val)
    root.left = insertIntoBST(root.left, val); //@l
  else
    root.right = insertIntoBST(root.right, val); //@r
  return root; //@u
}`, in: { tree: BST, val: 5 }, fix: (i) => fixBST(i) || (i.tree.includes(i.val) && 'এই মান আগেই আছে।'),
  go(T, { tree, val }) { const root = toTree(tree); let c = root.k, nw; T.show(() => ({ val }), () => [Tree('t', root, { c: (k) => k === nw ? 'ok' : k === c ? 'on' : '' })]); const f = (n) => { c = n.k; const d = val < n.val ? 'left' : 'right'; T.s(d === 'left' ? 'l' : 'r', `${val} ${d === 'left' ? '<' : '>'} ${n.val}, ${d === 'left' ? 'বামে' : 'ডানে'} যাই।`); if (n[d]) f(n[d]); else { n[d] = tnode(val); nw = n[d].k; c = null; T.s('n', `এখানে ফাঁকা! **${val}** বসে গেলো। 🎉`); } }; f(root); T.s('u', 'নিয়ম ঠিক আছে: বামে ছোট, ডানে বড়।'); return fromTree(root); } });

D('validate-bst', { ch: 15, t: 'এটা কি সত্যিই BST?', fn: 'isValidBST', big: ['O(n)', 'O(h)'], lc: 'validate-binary-search-tree', call: treeCall,
  story: '🎫 গাছটা কি সত্যিই নিয়ম মানা BST? অনেকে শুধু parent এর সাথে মেলায়, আর সেখানেই ঠকে। ধরো root ৫০, তার বাম পাশে সবাইকে ৫০ এর ছোট হতে হবে। বামের child ৩০, আর ৩০ এর ডানে বসলো ৬০। ৩০ এর হিসাবে ঠিক, কিন্তু **root এর নিয়ম ভেঙেছে**! তাই নামার সময় প্রত্যেকের হাতে একটা সীমার টিকিট (lo, hi) দাও।',
  tip: 'বামে নামলে উপরের সীমা কমে (hi = আমি), ডানে নামলে নিচের সীমা বাড়ে (lo = আমি)। যত নিচে নামো, সীমা তত সরু। কেউ সীমার বাইরে গেলেই tree টা BST না। ইন্টারভিউতে এই প্রশ্নের ফাঁদটাই হলো শুধু parent এর সাথে মেলানো।',
  code: `function isValidBST(n, lo = -Infinity, hi = Infinity) {
  if (!n) return true;
  if (n.val <= lo || n.val >= hi) return false; //@x
  return isValidBST(n.left, lo, n.val) //@k
    && isValidBST(n.right, n.val, hi);
}`, in: { tree: [5, 3, 8, 1, 4, 2, 9] }, fix: fixTree,
  go(T, { tree }) { const root = toTree(tree), nt = {}; let c, bad; T.show(() => ({}), () => [Tree('t', root, { note: nt, c: (k) => k === bad ? 'no' : k === c ? 'on' : nt[k] ? 'ok' : '' })]); const f = (n, lo, hi) => { if (!n) return true; c = n.k; nt[n.k] = `(${show(lo)}, ${show(hi)})`; if (n.val <= lo || n.val >= hi) { bad = n.k; T.s('x', `**${n.val}** কে ${show(lo)} আর ${show(hi)} এর মাঝে থাকতে হতো। নেই! BST না। ❌`); return false; } T.s('k', `${n.val} এর সীমা (${show(lo)}, ${show(hi)}): ঠিক আছে ✔`); return f(n.left, lo, n.val) && f(n.right, n.val, hi); }; const r = f(root, -Infinity, Infinity); if (r) { c = null; T.s('k', 'সবাই নিজের সীমায় আছে, এটা BST! 🎉'); } return r; } });

D('kth-smallest', { ch: 15, t: 'k নম্বর ছোট মান', fn: 'kthSmallest', big: ['O(h + k)', 'O(h)'], lc: 'kth-smallest-element-in-a-bst', call: treeCall,
  story: '🪜 BST তে যদি “বাম, নিজে, ডান” ক্রমে হাঁটো, মজার একটা ব্যাপার ঘটে: সংখ্যাগুলো **ছোট থেকে বড় হয়ে** বের হয়। কারণ যার বামে যারা আছে তারা সবাই ছোট, তাদের নাম আগে আসে। তাহলে ৩ নম্বর ছোট মান চাইলে হাঁটতে হাঁটতে তৃতীয় জনকে পেলেই থেমে যাও।',
  tip: 'BST + inorder = সাজানো তালিকা, আলাদা করে sort লাগে না। পুরো তালিকা বানিও না, একটা গোনা রাখো আর k তে পৌঁছালেই থামো। tree তে লাখ নোড থাকলেও k ছোট হলে কাজ খুব কম।',
  code: `function kthSmallest(root, k) {
  const st = [];
  let cur = root;
  while (cur || st.length) {
    while (cur) {
      st.push(cur); //@p
      cur = cur.left;
    }
    cur = st.pop(); //@o
    if (--k === 0) return cur.val; //@y
    cur = cur.right;
  }
}`, in: { tree: [8, 3, 10, 1, 6, null, 14], k: 3 }, fix: (i) => fixBST(i) || ((i.k < 1 || i.k > i.tree.filter((x) => x !== null).length) && 'k ১ থেকে নোডের সংখ্যার মধ্যে দাও।'),
  go(T, { tree, k }) { const root = toTree(tree), st = [], o = {}; let cur = root, c, n = 0, e; T.show(() => ({ 'বাকি k': k }), () => [Row(Tree('t', root, { note: o, c: (q) => q === c ? e ? 'ok' : 'on' : o[q] ? 'dim' : st.some((x) => x.k === q) ? 'a' : '' }), Stk('s', st.map((x) => x.val), { keys: st.map((x) => x.k), cap: 4, label: 'stack' }))]); while (cur || st.length) { while (cur) { st.push(cur); c = cur.k; T.s('p', `${cur.val} কে stack এ রেখে বামে যাই।`); cur = cur.left; } cur = st.pop(); c = cur.k; o[cur.k] = `#${++n}`; k--; T.s('o', `**${cur.val}** বের হলো: ${bn(n)} নম্বর ছোট।`); if (!k) { e = true; T.s('y', `এটাই চেয়েছিলাম: **${cur.val}**! বাকিদের দেখতেই হলো না।`); return cur.val; } cur = cur.right; } } });

D('lca-bst', { ch: 15, t: 'BST তে LCA: রাস্তা কোথায় ভাগ হয়', fn: 'lcaBST', big: ['O(h)', 'O(1)'], lc: 'lowest-common-ancestor-of-a-binary-search-tree', call: treeCall,
  story: '🛤️ দুই বন্ধু একই জায়গা থেকে রওনা দিলো, দুজনের বাড়ি আলাদা নম্বরে। প্রতি মোড়ে ছোট নম্বর বামে, বড় নম্বর ডানে। যতক্ষণ দুজনের দিক এক, একসাথে হাঁটে। যে মোড়ে একজনকে বামে আর একজনকে ডানে যেতে হয়, সেই **বিদায়ের মোড়টাই** ওদের শেষ একসাথে থাকার জায়গা, মানে উত্তর।',
  tip: 'দুজনই ছোট হলে বামে, দুজনই বড় হলে ডানে, নইলে এখানেই উত্তর। সাধারণ tree তে দুই দিকেই খুঁজতে হতো, BST তে সাজানো থাকার সুবিধায় শুধু **একটা পথ** ধরে নামলেই চলে।',
  code: `function lcaBST(n, p, q) {
  while (n) {
    if (p < n.val && q < n.val) n = n.left; //@l
    else if (p > n.val && q > n.val) n = n.right; //@r
    else return n.val; //@y
  }
  return null;
}`, in: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], p: 4, q: 7 }, fix: (i) => fixBST(i) || (!(i.tree.includes(i.p) && i.tree.includes(i.q)) && 'p আর q tree তে থাকতে হবে।'),
  go(T, { tree, p, q }) { const root = toTree(tree); let n = root, e; T.show(() => ({ p, q }), () => [Tree('t', root, { c: (k, x) => k === n.k ? e ? 'ok' : 'on' : x.val === p || x.val === q ? 'b' : '' })]); for (;;) { const l = p < n.val && q < n.val, r = p > n.val && q > n.val; if (!l && !r) { e = true; T.s('y', `**${n.val}** এ এসে রাস্তা ভাগ হয়ে গেলো (বা এদের একজনই ${n.val})। এটাই উত্তর!`); return n.val; } T.s(l ? 'l' : 'r', `${p} আর ${q} দুজনই ${n.val} এর চেয়ে ${l ? 'ছোট, একসাথে বামে' : 'বড়, একসাথে ডানে'}।`); n = l ? n.left : n.right; } } });

D('delete-bst', { ch: 15, t: 'BST থেকে মোছা: ৩টা অবস্থা', fn: 'deleteNode', big: ['O(h)', 'O(h)'], lc: 'delete-node-in-a-bst', call: (f, i, H) => H.fromTree(f(H.toTree(i.tree), i.key)),
  story: '👑 রাজা চলে গেলে সিংহাসনে কে বসবে? ছেলেমেয়ে না থাকলে সিংহাসন তুলে ফেলো। একজন থাকলে সে-ই বসবে। দুজন থাকলে ঝামেলা: এমন কাউকে চাই যে বামের **সবার চেয়ে বড়**, আবার ডানের **সবার চেয়ে ছোট**। সেই মানুষটা হলো ডান দিকের সবচেয়ে ছোট জন (successor)।',
  tip: 'দুই child এর ক্ষেত্রে: ডানে এক পা, তারপর যতদূর পারো বামে। তার মান এখানে কপি করো, তারপর তাকে পুরনো জায়গা থেকে মোছো। সেটা সবসময় সহজ মোছা, কারণ তার left child থাকতেই পারে না: থাকলে তো সে-ই আরও ছোট হতো।',
  code: `function deleteNode(root, key) {
  if (!root) return null; //@z
  if (key < root.val) root.left = deleteNode(root.left, key); //@l
  else if (key > root.val) root.right = deleteNode(root.right, key); //@r
  else {
    if (!root.left) return root.right; //@a
    if (!root.right) return root.left; //@b
    let s = root.right;
    while (s.left) s = s.left; //@s
    root.val = s.val; //@c
    root.right = deleteNode(root.right, s.val); //@d
  }
  return root; //@e
}`, in: { tree: [8, 3, 10, 1, 6, null, 14, null, null, 4, 7], key: 3 }, fix: fixBST,
  go(T, { tree, key }) { let root = toTree(tree), c, s; const C = {}; T.show(() => ({ key }), () => [Tree('t', root, { c: (k) => C[k] || (k === c ? 'on' : '') })]);
    const f = (n, key, set) => { if (!n) { T.s('z', `${key} tree তে নেই।`); return; } c = n.k; if (key < n.val) { T.s('l', `${key} < ${n.val}, বামে যাই।`); f(n.left, key, (x) => n.left = x); } else if (key > n.val) { T.s('r', `${key} > ${n.val}, ডানে যাই।`); f(n.right, key, (x) => n.right = x); } else { C[n.k] = 'no'; if (!n.left || !n.right) { const t = !n.left ? 'a' : 'b', ch = n.left || n.right; T.s(t, `**${key}** পেয়েছি। ${ch ? `একটাই child (${ch.val}), সে-ই জায়গা নেবে।` : 'কোনো child নেই, সোজা মুছে ফেলি।'}`); set(ch); T.s(t, 'মোছা হলো।'); return; } T.s('s', `**${key}** পেয়েছি, কিন্তু দুই child! successor খুঁজি: ডানে যাই…`); s = n.right; C[s.k] = 'b'; T.s('s', `ডানে ${s.val}।`); while (s.left) { delete C[s.k]; s = s.left; C[s.k] = 'b'; T.s('s', `আরও বামে: ${s.val}।`); } n.val = s.val; C[n.k] = 'ok'; T.s('c', `successor **${s.val}** এর মান উপরে কপি করলাম। এখন ${s.val} দুই জায়গায়।`); const sv = s.val; delete C[s.k]; T.s('d', `এবার নিচের পুরনো ${sv} কে মুছি।`); f(n.right, sv, (x) => n.right = x); } };
    f(root, key, (x) => root = x); c = null; T.s('e', 'Tree এখনো ঠিকঠাক BST।'); return fromTree(root); } });

D('array-to-bst', { ch: 15, t: 'সাজানো অ্যারে → balanced tree', fn: 'sortedArrayToBST', pre: 'tree', big: ['O(n)', 'O(log n)'], lc: 'convert-sorted-array-to-binary-search-tree', call: (f, i, H) => H.fromTree(f(i.a)),
  story: '⚖️ সাজানো সংখ্যা একটা একটা করে গাছে ঢোকালে গাছটা এক দিকে হেলে দড়ি হয়ে যায়, খোঁজা ধীর। ভারসাম্য চাইলে **মাঝের জনকে** উপরে বসাও: তার চেয়ে ছোটরা বামে, বড়রা ডানে, দুই পাশে প্রায় সমান। প্রতি পাশে আবার তাদের মাঝের জনকে উপরে বসাও।',
  tip: 'প্রতিবার মাঝেরটা root হয় বলে দুই পাশের আকারে পার্থক্য হয় বড়জোর একজনের। তাই tree এর উচ্চতা থাকে log n এর কাছাকাছি, খোঁজা থাকে দ্রুত। মনে করে দেখো, binary search যে ক্রমে মাঝখানগুলো দেখে, এই tree সেই ছবিটাই।',
  code: `function sortedArrayToBST(a, lo = 0, hi = a.length - 1) {
  if (lo > hi) return null;
  const m = (lo + hi) >> 1; //@m
  return new TreeNode(a[m],
    sortedArrayToBST(a, lo, m - 1),
    sortedArrayToBST(a, m + 1, hi)); //@r
}`, in: { a: [1, 3, 4, 6, 8, 10, 14] }, fix: needSorted('a'), min: 1,
  go(T, { a }) { let root = null, lo = 0, hi = a.length - 1, m; const us = new Set(); T.show(() => ({ lo, hi, m }), () => [Arr('a', a, { win: [lo, hi], c: (i) => i === m ? 'on' : us.has(i) ? 'dim' : '' }), Tree('t', root, { c: (k, n) => n.i === m ? 'on' : 'a' })]); const f = (l, h, set) => { if (l > h) return; lo = l; hi = h; m = (l + h) >> 1; const n = tnode(a[m]); n.i = m; set(n); us.add(m); T.s('m', `${l}–${h} এর মাঝে **${a[m]}**। সে-ই এই দলের রাজা।`); const q = m; f(l, q - 1, (x) => n.left = x); f(q + 1, h, (x) => n.right = x); }; f(0, a.length - 1, (x) => root = x); lo = 0; hi = -1; m = undefined; T.s('r', 'Balanced tree তৈরি!'); return fromTree(root); } });

/* heap: array + tree একসাথে */
const heapTree = (a, keys) => { const f = (i) => i < a.length ? { val: a[i], k: 'h' + keys[i], i, left: f(2 * i + 1), right: f(2 * i + 2) } : null; return f(0); };
const heapView = (a, keys, c, lab) => [Tree('t', heapTree(a, keys), { c: (k, n) => c(n.i) }), Arr('a', a, { keys, c, label: lab || 'আসলে এভাবে array তে থাকে' })];
const isHeap = (a) => a.every((x, i) => !i || a[(i - 1) >> 1] <= x);
D('heap-push', { ch: 16, t: 'Heap এ ঢোকানো: বুদবুদের মতো ওঠা', fn: 'heapPush', big: ['O(log n)', 'O(1)'],
  story: '🫧 হাসপাতালের জরুরি বিভাগে সবচেয়ে গুরুতর রোগী (সবচেয়ে **ছোট** নম্বর) সবসময় সামনে থাকবে। নতুন রোগী এলে সবাইকে আবার সাজাতে হয়? না। সে শেষ চেয়ারে বসে, তারপর নিজের ঠিক উপরের জনের সাথে মেলায়। ওর অবস্থা বেশি গুরুতর হলে **জায়গা বদলে** এক ধাপ উঠে যায়, যতক্ষণ দরকার।',
  tip: 'Heap পুরো সাজানো থাকে না, শুধু একটা কথা দেয়: **উপরের জন তার নিচের দুজনের চেয়ে বড় না**। তাই ঢোকাতে লাগে O(log n), সবাইকে ছুঁতে হয় না। ভেতরে এটা সাধারণ array: i নম্বর ঘরের parent থাকে (i − 1) / 2 এর পূর্ণ অংশে।',
  code: `function heapPush(a, x) {
  a.push(x); //@p
  let i = a.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1; // parent কে? //@c
    if (a[i] >= a[p]) break; //@b
    [a[i], a[p]] = [a[p], a[i]]; //@s
    i = p;
  }
  return a; //@r
}`, in: { a: [1, 3, 2, 7, 4, 5], x: 0 }, max: 14, fix: (i) => !isHeap(i.a) && 'a একটা min-heap হতে হবে (parent ≤ child)।',
  go(T, { a, x }) { const keys = a.map((_, i) => i), sw = swapper(a, keys); let i = -1, p = -1, e; a.push(x); keys.push('x'); i = a.length - 1; T.show(() => ({ i, 'parent p': p < 0 ? undefined : p }), () => heapView(a, keys, (q) => q === i ? e ? 'ok' : 'on' : q === p ? 'a' : '')); T.s('p', `**${x}** শেষ চেয়ারে বসলো।`); while (i > 0) { p = (i - 1) >> 1; T.s('c', `আমার parent (${i}−1)/2 = ${p} নম্বর ঘরে: **${a[p]}**।`); if (a[i] >= a[p]) { T.s('b', `${a[i]} ≥ ${a[p]}, parent ঠিকই আছে। থামি।`); break; } sw(i, p); [i, p] = [p, i]; T.s('s', `${x} < ${a[p]}, জায়গা বদল! 🫧`); } p = -1; e = true; T.s('r', `${x} ঠিক জায়গায়। সবচেয়ে ছোট সবসময় চূড়ায়: ${a[0]}।`); return a; } });

D('heap-pop', { ch: 16, t: 'Heap থেকে সবচেয়ে ছোট বের করা', fn: 'heapPop', big: ['O(log n)', 'O(1)'],
  story: '🪨 সবচেয়ে জরুরি রোগীকে ডাক্তার ডেকে নিলেন, চূড়াটা এখন খালি। কাকে বসাবে? ভেবে সময় নষ্ট না করে **শেষের জনকে** তুলে চূড়ায় বসাও, এতে মাঝে কোনো ফাঁক থাকে না। সে হয়তো ওখানের যোগ্য না, তাই পাথরের মতো নামে: প্রতিবার দুই child এর মধ্যে **ছোটজনের** সাথে জায়গা বদলায়।',
  tip: 'i এর দুই child থাকে 2i+1 আর 2i+2 তে। ছোট child এর সাথেই বদলাতে হবে: বড়টাকে উপরে তুললে সে ছোটটার parent হয়ে যেতো, নিয়ম ভাঙতো। এক এক করে সবাইকে বের করলে সাজানো তালিকা পাও, সেটাই Heap Sort।',
  code: `function heapPop(a) {
  const top = a[0]; //@t
  const last = a.pop();
  if (a.length) {
    a[0] = last; //@l
    let i = 0;
    while (true) {
      const l = 2 * i + 1, r = l + 1;
      let m = i;
      if (l < a.length && a[l] < a[m]) m = l;
      if (r < a.length && a[r] < a[m]) m = r; //@m
      if (m === i) break; //@b
      [a[i], a[m]] = [a[m], a[i]]; //@s
      i = m;
    }
  }
  return [top, a]; //@r
}`, in: { a: [0, 3, 1, 7, 4, 5, 2] }, min: 1, max: 15, fix: (i) => !isHeap(i.a) && 'a একটা min-heap হতে হবে।',
  go(T, { a }) { const keys = a.map((_, i) => i), sw = swapper(a, keys); let i = 0, m = -1, out; T.show(() => ({ i, m: m < 0 ? undefined : m, top: out }), () => [...heapView(a, keys, (q) => q === i ? 'on' : q === m ? 'a' : ''), Txt('o', out === undefined ? '…' : `বের হলো: ${out}`, 'good')]); const top = a[0]; T.s('t', `চূড়ার **${top}** সবচেয়ে ছোট, একেই বের করবো।`); out = top; const last = a.pop(), lk = keys.pop(); if (a.length) { a[0] = last; keys[0] = lk; T.s('l', `শেষের **${last}** কে চূড়ায় বসালাম।`); for (;;) { const l = 2 * i + 1, r = l + 1; m = i; if (l < a.length && a[l] < a[m]) m = l; if (r < a.length && a[r] < a[m]) m = r; if (m === i) { m = -1; T.s('b', 'কোনো child এর চেয়ে ছোট না, থামি।'); break; } T.s('m', `child গুলোর মধ্যে সবচেয়ে ছোট **${a[m]}**।`); sw(i, m); [i, m] = [m, i]; T.s('s', `${last} নিচে নামলো, ${a[m]} উপরে উঠলো।`); m = -1; } } i = -1; T.s('r', 'Heap আবার ঠিক।'); return [top, a]; } });

const heapSift = (a, keys) => { /* ছবির জন্য এক ধাপে push/pop */ const sw = swapper(a, keys); return { push(x, k) { a.push(x); keys.push(k); let i = a.length - 1; while (i && a[i] < a[(i - 1) >> 1]) { sw(i, (i - 1) >> 1); i = (i - 1) >> 1; } }, pop() { const t = a[0], l = a.pop(), k = keys.pop(); if (a.length) { a[0] = l; keys[0] = k; let i = 0; for (;;) { const c = 2 * i + 1; let m = i; if (c < a.length && a[c] < a[m]) m = c; if (c + 1 < a.length && a[c + 1] < a[m]) m = c + 1; if (m === i) break; sw(i, m); i = m; } } return t; } }; };
D('kth-largest', { ch: 16, t: 'Top K: ছোট ভিআইপি ঘর', fn: 'findKthLargest', pre: 'heap', big: ['O(n log k)', 'O(k)'], lc: 'kth-largest-element-in-an-array',
  story: '🛋️ লাখো খেলোয়াড়ের মধ্যে সেরা k জনকে চাই। সবাইকে সাজানো অপচয়, বাকিদের ক্রম কে জানতে চায়? একটা ভিআইপি ঘর বানাও, চেয়ার মাত্র k টা। নতুন কেউ এলে ঢোকাও, ভিড় হলে **ঘরের সবচেয়ে দুর্বলকে** বের করে দাও। শেষ পর্যন্ত যারা টিকে থাকলো তারাই সেরা k জন, আর দুর্বলতম জনই k নম্বর সেরা।',
  tip: 'শুনতে উল্টো লাগে: সবচেয়ে **বড়** k টা চাইলে **min**-heap। কারণ বারবার যে প্রশ্নটা আসে সেটা হলো “কাকে বের করবো?”, আর সেটা সবচেয়ে ছোটজন। সময় O(n log k), আর মনে রাখতে হয় মাত্র k জনকে, ডেটা যত বড়ই হোক।',
  code: `function findKthLargest(nums, k) {
  const h = new Heap(); // min-heap
  for (const x of nums) {
    h.push(x); //@p
    if (h.size > k) h.pop(); //@o
  }
  return h.peek(); //@r
}`, in: { nums: [3, 2, 1, 5, 6, 4], k: 2 }, fix: (i) => (i.k < 1 || i.k > i.nums.length) && 'k ১ থেকে length এর মধ্যে দাও।',
  go(T, { nums, k }) { const a = [], keys = [], h = heapSift(a, keys); let i = -1; T.show(() => ({ x: nums[i], k, size: a.length }), () => [Arr('n', nums, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Tree('t', heapTree(a, keys), { label: `ভিআইপি ঘর (সর্বোচ্চ ${k} জন)`, c: (q, n) => n.i ? 'a' : 'ok' })]); for (i = 0; i < nums.length; i++) { h.push(nums[i], i); T.s('p', `**${nums[i]}** ঢুকলো। ঘরে ${bn(a.length)} জন।`); if (a.length > k) { const t = a[0]; T.ask('ঘরে ভিড়! কে বেরোবে?', [String(t), String(Math.max(...a))], 0); h.pop(); T.s('o', `ভিড়! সবচেয়ে ছোট **${t}** বেরিয়ে গেলো।`); } } T.s('r', `চূড়ায় **${a[0]}**। এটাই ${bn(k)} নম্বর বড়।`); return a[0]; } });

D('merge-k', { ch: 16, t: 'K টা সাজানো লিস্ট জোড়া', fn: 'mergeKSorted', pre: 'heap', big: ['O(N log k)', 'O(k)'], lc: 'merge-k-sorted-lists',
  story: '🏃 কয়েকটা কাউন্টারে আলাদা আলাদা সাজানো লাইন, সব মিলিয়ে একটা সাজানো লাইন বানাবে। এই মুহূর্তে সবচেয়ে ছোট কে হতে পারে? শুধু লাইনগুলোর **সামনের কেউ**। তাই প্রতি লাইনের সামনের জনকে একটা ছোট ঘরে (heap) বসাও। সবচেয়ে ছোটজন বেরোলে, তার লাইনের পরের জন ঘরে ঢোকে।',
  tip: 'Heap এ একসাথে থাকে বড়জোর k জন, মোট জিনিস কোটি হলেও। তাই সময় O(N log k)। ডেটা এত বড় যে মেমোরিতে ধরে না, তখন টুকরো টুকরো সাজিয়ে ঠিক এভাবেই জোড়া লাগানো হয়।',
  code: `function mergeKSorted(lists) { // নোটে linked list, এখানে array
  const h = new Heap((a, b) => a[0] - b[0] || a[1] - b[1]);
  lists.forEach((l, i) => { if (l.length) h.push([l[0], i, 0]); }); //@a
  const out = [];
  while (h.size) {
    const [v, i, j] = h.pop();
    out.push(v); //@o
    if (j + 1 < lists[i].length) h.push([lists[i][j + 1], i, j + 1]); //@n
  }
  return out; //@r
}`, in: { lists: [[1, 4, 7], [2, 5], [3, 6, 8]] }, max: 4, fix: (i) => i.lists.some((l) => !isSorted(l) || l.length > 6) && 'প্রতি লাইন সাজানো আর ৬ এর মধ্যে রাখো।',
  go(T, { lists }) { const out = [], hp = []; lists.forEach((l, i) => l.length && hp.push([l[0], i, 0])); const N = lists.flat().length; let c = -1; T.show(() => ({}), () => [...lists.map((l, i) => Arr('l' + i, l, { idx: false, c: (q) => { const h = hp.find((x) => x[1] === i); return h && h[2] === q ? 'on' : !h || q < h[2] ? 'dim' : ''; } })), Arr('h', hp.map((x) => x[0]), { keys: hp.map((x) => x[1]), idx: false, label: 'heap: সামনের জনেরা', slots: lists.length, c: () => 'a' }), Arr('o', out, { idx: false, slots: N, label: 'out', c: () => 'ok' })]); T.s('a', 'প্রতি লাইনের সামনের জন heap এ ঢুকলো।'); while (hp.length) { const b = hp.reduce((x, y) => y[0] < x[0] || (y[0] === x[0] && y[1] < x[1]) ? y : x), q = hp.indexOf(b); out.push(b[0]); hp.splice(q, 1); T.s('o', `সবচেয়ে ছোট **${b[0]}** বেরোলো (লাইন ${bn(b[1] + 1)})।`); if (b[2] + 1 < lists[b[1]].length) { hp.splice(q, 0, [lists[b[1]][b[2] + 1], b[1], b[2] + 1]); T.s('n', `ওর লাইনের পরের জন **${lists[b[1]][b[2] + 1]}** heap এ ঢুকলো।`); } } T.s('r', 'সব লাইন মিলে এক সাজানো লাইন!'); return out; } });

D('median', { ch: 16, t: 'দুই Heap: চলমান মাঝের মান', fn: 'runningMedian', pre: 'heap', big: ['প্রতি add O(log n)', 'O(n)'], lc: 'find-median-from-data-stream',
  story: '⚖️ রোজ নতুন নতুন বাড়ির দাম আসছে, আর প্রতিবার জানতে চাও **মাঝের দাম** কত। প্রতিবার সব দাম নতুন করে সাজানো কষ্টের। তার চেয়ে সবাইকে দুই দলে রাখো: সস্তার দল আর দামির দল, মাঝে একটা দাগ। দাগের দুই পাশে দাঁড়ানো দুজনকে দেখলেই মাঝের দাম জানা যায়।',
  tip: 'ছোটদের দলে max-heap (চূড়ায় ওদের সবচেয়ে বড়), বড়দের দলে min-heap (চূড়ায় ওদের সবচেয়ে ছোট)। দুই দলের সংখ্যার পার্থক্য কখনো ১ এর বেশি হতে দিও না। নতুন মান যোগ O(log n), মাঝের মান দেখা O(1)।',
  code: `function runningMedian(nums) {
  const small = new Heap((a, b) => b - a); // max-heap
  const large = new Heap();                // min-heap
  const out = [];
  for (const x of nums) {
    small.push(x); //@a
    large.push(small.pop()); //@b
    if (large.size > small.size) small.push(large.pop()); //@c
    out.push(small.size > large.size ? small.peek() : (small.peek() + large.peek()) / 2); //@m
  }
  return out; //@r
}`, in: { nums: [5, 2, 8, 1, 9] }, max: 10,
  go(T, { nums }) { const s = [], l = [], out = []; let i = -1; const f = (x) => [x, i]; T.show(() => ({ x: nums[i] }), () => [Arr('n', nums, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Row(Arr('s', s.map((q) => q[0]), { keys: s.map((q) => 'k' + q[1]), idx: false, label: 'ছোটদের দল', slots: 3, c: (q) => q === s.length - 1 ? 'ok' : 'a' }), Arr('l', l.map((q) => q[0]), { keys: l.map((q) => 'k' + q[1]), idx: false, label: 'বড়দের দল', slots: 3, c: (q) => q ? 'b' : 'ok' })), Arr('o', out, { idx: false, slots: nums.length, label: 'মাঝের মান' })]); const so = (a) => a.sort((p, q) => p[0] - q[0]); for (i = 0; i < nums.length; i++) { s.push(f(nums[i])); so(s); T.s('a', `**${nums[i]}** আগে ছোটদের দলে ঢুকলো।`); const m = s.pop(); l.push(m); so(l); T.s('b', `ছোটদের সবচেয়ে বড় **${m[0]}** বড়দের দলে গেলো।`); if (l.length > s.length) { const q = l.shift(); s.push(q); so(s); T.s('c', `বড়দের দল ভারী, তাই ওদের সবচেয়ে ছোট **${q[0]}** ফিরে এলো।`); } const md = s.length > l.length ? s.at(-1)[0] : (s.at(-1)[0] + l[0][0]) / 2; out.push(md); T.s('m', s.length > l.length ? `ছোটদের দলে একজন বেশি, তাই মাঝের মান **${md}**।` : `সমান সমান: (${s.at(-1)[0]} + ${l[0][0]}) / 2 = **${md}**`); } T.s('r', 'পুরোটা বারবার না সাজিয়েই মাঝের মান পেলাম!'); return out; } });

/* trie */
const trieNode = (k, t) => ({ k, t, ch: [], end: false });
const trieAdd = (root, w) => { let n = root; for (const c of w) { let x = n.ch.find((q) => q.t === c); if (!x) { x = trieNode(n.k + c, c); n.ch.push(x); n.ch.sort((a, b) => a.t < b.t ? -1 : 1); } n = x; } n.end = true; return n; };
const triePaint = (root, f) => { (function g(n) { n.c = f(n) || (n.end ? 'ok' : ''); n.n = n.end ? '★' : ''; n.ch.forEach(g); })(root); return NTree('t', root, { bw: 38, gap: 18, round: true }); };
const fixWords = (i) => (i.words.some((w) => !/^[a-z]{1,6}$/.test(w)) || i.words.length > 8) && 'ছোট হাতের ১–৬ অক্ষরের শব্দ দাও (সর্বোচ্চ ৮টা)।';
const TRIE_CODE = `class Trie {
  constructor() { this.root = { children: new Map(), end: false }; }
  insert(word) {
    let n = this.root;
    for (const c of word) {
      if (!n.children.has(c))
        n.children.set(c, { children: new Map(), end: false }); //@n
      n = n.children.get(c); //@g
    }
    n.end = true; //@e
  }`;
D('trie', { ch: 17, t: 'Trie: অক্ষরের tree', fn: 'useTrie', big: ['O(L)', 'O(সব অক্ষর)'], lc: 'implement-trie-prefix-tree',
  story: '🌿 car, cat, cart: তিনটা শব্দের শুরু একই, “ca”। তিনবার লেখার কী দরকার? গাছের মতো **একই ডাল ভাগাভাগি** করো, যেখানে অক্ষর আলাদা হয় সেখানে নতুন ডাল। শুধু একটা ব্যাপার মনে রাখতে হয়: “car” একটা পুরো শব্দ, কিন্তু “ca” না। তাই শব্দ যেখানে শেষ সেখানে একটা তারা ★।',
  tip: 'পথ থাকলেই শব্দ আছে তা না, শেষে ★ থাকতে হবে; শুধু পথ থাকলে সেটা কোনো শব্দের শুরু (prefix)। খোঁজার সময় নির্ভর করে শব্দটা **কত লম্বা** তার উপর, অভিধানে ১০০ শব্দ না ১০ লাখ তার উপর না।',
  code: TRIE_CODE + `
  search(word) {
    let n = this.root;
    for (const c of word) {
      n = n.children.get(c); //@w
      if (!n) return false; //@x
    }
    return n.end; //@r
  }
}
function useTrie(words, find) {
  const t = new Trie();
  for (const w of words) t.insert(w);
  return t.search(find);
}`, in: { words: ['car', 'cat', 'cart', 'dog'], find: 'ca' }, fix: fixWords,
  go(T, { words, find }) { const root = trieNode('#', '•'); let cur, w, ci, pt = new Set(); T.show(() => ({ word: w, c: w && w[ci] }), () => [triePaint(root, (n) => n === cur ? 'on' : pt.has(n) ? 'a' : ''), Txt('w', w || ' ', 'say')]); for (w of words) { cur = root; pt = new Set([root]); for (ci = 0; ci < w.length; ci++) { const c = w[ci]; let x = cur.ch.find((q) => q.t === c); if (!x) { x = trieNode(cur.k + c, c); cur.ch.push(x); cur.ch.sort((a, b) => a.t < b.t ? -1 : 1); cur = x; T.s('n', `“${c}” এর branch নেই, নতুন বানালাম।`); } else { cur = x; T.s('g', `“${c}” আগে থেকেই আছে, একই branch ধরে যাই!`); } pt.add(cur); } cur.end = true; T.s('e', `“${w}” শেষ, এখানে ★ দিলাম।`); }
    w = find; cur = root; pt = new Set([root]); for (ci = 0; ci < w.length; ci++) { const x = cur.ch.find((q) => q.t === w[ci]); if (!x) { T.s('x', `“${w[ci]}” এর branch ই নেই। “${w}” পাওয়া গেলো না।`); return false; } cur = x; pt.add(x); T.s('w', `খুঁজছি “${w}”: “${w[ci]}” পেলাম।`); } T.s('r', cur.end ? `এখানে ★ আছে, “${w}” একটা শব্দ! 🎉` : `পথ আছে, কিন্তু ★ নেই। “${w}” শুধু একটা **শুরু (prefix)**, পুরো শব্দ না।`); return cur.end; } });

D('autocomplete', { ch: 17, t: 'Autocomplete: বাকিটা অনুমান', fn: 'suggest', big: ['O(L + ফল)', 'O(L)'], lc: 'search-suggestions-system',
  story: '🔎 সার্চ বক্সে “ca” লিখতেই car, cat, cart চলে আসে। অ্যাপ কি সব শব্দ ঘেঁটে দেখে কোনটা “ca” দিয়ে শুরু? না। সে অক্ষরের গাছে c, তারপর a পর্যন্ত হেঁটে যায়। “ca” দিয়ে শুরু **সব শব্দ ওই এক ডালের নিচেই** ঝুলছে, শুধু ★ গুলো কুড়িয়ে আনলেই হয়।',
  tip: 'দুই ধাপ: prefix ধরে নামো, তারপর ওখান থেকে নিচের সব ★ কুড়াও (DFS)। আসল সার্চে branch এ লাখো শব্দ থাকতে পারে, তাই প্রতি নোডে জনপ্রিয় কয়েকটা সাজেশন আগে থেকেই লিখে রাখা হয়।',
  code: `function suggest(words, prefix, limit = 5) {
  const root = { ch: new Map(), end: false };
  for (const w of words) {
    let n = root;
    for (const c of w) {
      if (!n.ch.has(c)) n.ch.set(c, { ch: new Map(), end: false });
      n = n.ch.get(c);
    }
    n.end = true; //@b
  }
  let start = root;
  for (const c of prefix) {
    start = start.ch.get(c); //@w
    if (!start) return []; //@x
  }
  const out = [];
  const dfs = (n, path) => {
    if (out.length >= limit) return;
    if (n.end) out.push(path); //@o
    for (const [c, kid] of [...n.ch].sort(([a], [b]) => (a < b ? -1 : 1)))
      dfs(kid, path + c); //@d
  };
  dfs(start, prefix);
  return out; //@r
}`, in: { words: ['car', 'cat', 'cart', 'care', 'dog'], prefix: 'ca' }, fix: fixWords,
  go(T, { words, prefix }) { const root = trieNode('#', '•'); words.forEach((w) => trieAdd(root, w)); let cur = root, pt = new Set([root]); const out = []; T.show(() => ({ prefix }), () => [triePaint(root, (n) => n === cur ? 'on' : pt.has(n) ? 'a' : ''), Dict('o', out.map((w) => [w]), { label: 'সাজেশন', c: () => 'ok' })]); T.s('b', 'সব শব্দ দিয়ে tree বানানো আছে।'); for (const c of prefix) { const x = cur.ch.find((q) => q.t === c); if (!x) { T.s('x', `“${c}” এর branch নেই, কোনো সাজেশন নেই।`); return []; } cur = x; pt.add(x); T.s('w', `“${c}” ধরে এগোলাম।`); } const f = (n, p) => { if (out.length >= 5) return; cur = n; if (n.end) { out.push(p); T.s('o', `★ পেলাম: **${p}**`); } for (const k of n.ch) { if (out.length < 5) { cur = k; pt.add(k); T.s('d', `“${k.t}” branch এ নামি।`); } f(k, p + k.t); } }; f(cur, prefix); cur = null; T.s('r', `সাজেশন: ${out.join(', ')}`); return out; } });

D('wildcard', { ch: 17, t: 'Wildcard: “.” মানে যেকোনো অক্ষর', fn: 'searchWild', big: ['O(26^ডট · L)', 'O(L)'], lc: 'design-add-and-search-words-data-structure',
  story: '🃏 শব্দজটে লেখা “c.t”, মাঝের অক্ষরটা জানো না। cat? cut? cot? “.” হলো তাসের **জোকার**, যেকোনো অক্ষর সাজতে পারে। সাধারণ অক্ষরে পথ একটাই, কিন্তু জোকার পেলে **প্রতিটা ডালে** উঁকি দিতে হয়। এক ডালে না মিললে ফিরে এসে পরেরটা।',
  tip: 'সাধারণ অক্ষর = একটা পথ, “.” = সব পথ, আর যেকোনো একটায় মিললেই যথেষ্ট। এই “চেষ্টা করো, না হলে ফিরে এসো” ধারণাটাই backtracking। জোকার যত বেশি, বিশেষ করে শুরুতে, খোঁজা তত ধীর।',
  code: `function searchWild(words, word) {
  const root = { ch: new Map(), end: false };
  for (const w of words) {
    let n = root;
    for (const c of w) {
      if (!n.ch.has(c)) n.ch.set(c, { ch: new Map(), end: false });
      n = n.ch.get(c);
    }
    n.end = true;
  }
  const go = (n, i) => {
    if (i === word.length) return n.end; //@e
    const c = word[i];
    if (c === ".")
      return [...n.ch.values()].some((k) => go(k, i + 1)); //@d
    const next = n.ch.get(c);
    return !!next && go(next, i + 1); //@g
  };
  return go(root, 0); //@s
}`, in: { words: ['cat', 'bat', 'car'], word: '.ar' }, fix: (i) => fixWords(i) || (!/^[a-z.]{1,6}$/.test(i.word) && 'word এ ছোট হাতের অক্ষর আর . দাও।'),
  go(T, { words, word }) { const root = trieNode('#', '•'); words.forEach((w) => trieAdd(root, w)); let cur = root, pt = [root], i = 0; const bad = new Set(); T.show(() => ({ i, c: word[i] }), () => [Arr('w', [...word], { idx: false, c: (q) => q === i ? 'on' : q < i ? 'ok' : '' }), triePaint(root, (n) => n === cur ? 'on' : pt.includes(n) ? 'a' : bad.has(n) ? 'no' : '')]); T.s('s', `“${word}” মিলবে এমন শব্দ আছে?`); const f = (n, k) => { i = k; cur = n; if (k === word.length) { T.s('e', n.end ? 'অক্ষর শেষ, আর এখানে ★! মিলে গেছে। 🎉' : 'অক্ষর শেষ, কিন্তু ★ নেই।'); return n.end; } const c = word[k], ks = c === '.' ? n.ch : n.ch.filter((q) => q.t === c); if (!ks.length) { T.s(c === '.' ? 'd' : 'g', `“${c}” এর পথ নেই এখানে। ফিরে যাই।`); return false; } for (const q of ks) { i = k; cur = q; pt.push(q); T.s(c === '.' ? 'd' : 'g', c === '.' ? `জোকার! “${q.t}” দিয়ে চেষ্টা করি।` : `“${c}” পেলাম।`); if (f(q, k + 1)) return true; pt.pop(); bad.add(q); } return false; }; const r = f(root, 0); T.s('s', r ? 'হ্যাঁ, মিলেছে।' : 'কোনো শব্দই মিললো না।'); return r; } });

/* graph */
const fixG = (w) => (i) => { if (i.n < 1 || i.n > 9) return 'n ১ থেকে ৯ এর মধ্যে দাও।'; if (i.edges.length > 14) return '১৪টার বেশি দাগ দিও না।'; if (i.edges.some((e) => e.length !== (w ? 3 : 2) || e[0] === e[1] || e.slice(0, 2).some((x) => x < 0 || x >= i.n))) return 'প্রতিটা edge ঠিকমতো দাও, নোড 0 থেকে n−1।'; if (new Set(i.edges.map((e) => e[0] + '-' + e[1])).size < i.edges.length) return 'একই দাগ দুইবার দিও না।'; if (w && i.edges.some((e) => e[2] < 0)) return 'ওজন negative হলে চলবে না।'; };
const adj = (n, edges, dir) => { const g = Array.from({ length: n }, () => []); edges.forEach(([u, v]) => { g[u].push(v); if (!dir) g[v].push(u); }); return g; };
const eHit = (u, v, dir) => (_, e) => (e[0] === u && e[1] === v) || (!dir && e[0] === v && e[1] === u) ? 'good' : '';
const G6 = { n: 7, edges: [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [4, 6], [5, 6]] };
const POS7 = [[-210, 70], [-100, 10], [-100, 130], [20, -10], [30, 60], [60, 140], [180, 90]];
const gOf = (i, dir) => ({ n: i.n, edges: i.edges, dir, pos: i.n === 7 && JSON.stringify(i.edges) === JSON.stringify(G6.edges) ? POS7 : undefined });

D('build-graph', { ch: 18, t: 'গ্রাফ: বন্ধুদের তালিকা', fn: 'buildGraph', big: ['O(V+E)', 'O(V+E)'],
  story: '🧑‍🤝‍🧑 ফেসবুকে কে কার বন্ধু? কাগজে আঁকলে মানুষ হলো বিন্দু, বন্ধুত্ব হলো দাগ, এটাই গ্রাফ। কম্পিউটার তো দাগ দেখতে পায় না, তাই সে ফোনবুকের মতো লিখে রাখে: প্রত্যেকের নামের পাশে তার **সরাসরি বন্ধুদের তালিকা**। এই তালিকা থেকেই পরে “বন্ধুর বন্ধু” বা “সবচেয়ে ছোট পথ” বের হয়।',
  tip: 'বন্ধুত্ব দুই দিকের, তাই দুজনের তালিকাতেই দুজনের নাম লেখো। Follow একতরফা, তাই শুধু একজনের তালিকায়। গ্রাফের বাগ বেশিরভাগ সময় এখানেই: এক দিক লিখতে ভুলে যাওয়া। রাস্তা, ওয়েবপেজের লিংক, কোডের import, সবই গ্রাফ।',
  code: `function buildGraph(n, edges) {
  const g = Array.from({ length: n }, () => []); //@a
  for (const [u, v] of edges) {
    g[u].push(v); //@u
    g[v].push(u); // দুই দিকেই //@v
  }
  return g; //@r
}`, in: { n: 5, edges: [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]] }, fix: fixG(),
  go(T, i0) { const { n, edges } = i0, g = Array.from({ length: n }, () => []); let E = -1, c = {}; T.show(() => ({}), () => [Graph('g', { n, edges }, { c, ec: (i) => i === E ? 'good' : i < E ? '' : 'weak' }), Dict('l', g.map((x, i) => [i, '[' + x + ']']), { label: 'বন্ধুতালিকা g', c: (k) => c[k] })]); T.s('a', 'প্রত্যেকের জন্য খালি তালিকা।'); for (const [u, v] of edges) { E++; g[u].push(v); c = { [u]: 'on', [v]: 'a' }; T.s('u', `${u} এর তালিকায় **${v}** লিখলাম।`); g[v].push(u); c = { [v]: 'on', [u]: 'a' }; T.s('v', `${v} এর তালিকায় **${u}** লিখলাম।`); } c = {}; E = edges.length; T.s('r', 'তালিকা তৈরি। এখন “কার বন্ধু কারা” সাথে সাথে বলা যায়।'); return g; } });

D('dfs', { ch: 18, t: 'DFS: এক পথ শেষ না করে ফিরবো না', fn: 'dfs', big: ['O(V+E)', 'O(V)'],
  story: '🕯️ গোলকধাঁধায় মোমবাতি হাতে ঢুকেছ। নিয়ম: একটা রাস্তা ধরলে **শেষ পর্যন্ত যাও**। দেয়ালে ঠেকলে আগের মোড়ে ফিরে অন্য রাস্তা ধরো। আর যেখানে গেছ সেখানে চক দিয়ে দাগ দাও, নইলে গোল রাস্তায় একই জায়গায় সারারাত ঘুরবে।',
  tip: 'আগে গভীরে যাও, পরে ফেরো: এর জন্য recursion বা stack। visited দাগ না দিলে গ্রাফে চক্কর থাকলে কোড কোনোদিন থামবে না। “সব জায়গায় পৌঁছানো যায় কি?”, “কয়টা আলাদা দল?” এমন প্রশ্নে DFS। সবচেয়ে ছোট পথ চাইলে DFS না, BFS।',
  code: `function dfs(g, start) {
  const seen = new Set(), order = [];
  const go = (u) => {
    seen.add(u);
    order.push(u); //@v
    for (const v of g[u])
      if (!seen.has(v)) go(v); //@g
  }; //@b
  go(start);
  return order; //@r
}`, in: { ...G6, start: 0 }, fix: (i) => fixG()(i) || ((i.start < 0 || i.start >= i.n) && 'start ভুল।'), call: (f, i) => f(adj(i.n, i.edges), i.start),
  go(T, i) { const { n, edges, start } = i, g = adj(n, edges), seen = new Set(), order = [], st = [], used = new Set(); T.show(() => ({}), () => [Row(Graph('g', gOf(i), { c: (k) => k === st.at(-1) ? 'on' : st.includes(k) ? 'a' : seen.has(k) ? 'ok' : '', ec: (q) => used.has(q) ? 'good' : '' }), Calls('c', st.map((u) => `go(${u})`), { cap: 5, w: 90, label: 'stack' })), Arr('o', order, { idx: false, label: 'order', slots: n, c: () => 'ok' })]); const go = (u) => { st.push(u); seen.add(u); order.push(u); T.s('v', `**${u}** এ ঢুকলাম, দাগ দিলাম।`); for (const v of g[u]) if (!seen.has(v)) { used.add(edges.findIndex((e) => eHit(u, v)(0, e))); T.s('g', `${u} থেকে ${v} তে যাওয়া হয়নি, ওদিকে যাই।`); go(v); } st.pop(); if (st.length) T.s('b', `${u} এর সব রাস্তা শেষ। **${st.at(-1)}** এ ফিরলাম।`); }; go(start); T.s('r', `ঘোরার ক্রম: ${order.join(' → ')}`); return order; } });

D('bfs', { ch: 18, t: 'BFS: পানির ঢেউয়ের মতো, ছোটতম পথ', fn: 'shortestPath', big: ['O(V+E)', 'O(V)'], lc: 'shortest-path-in-binary-matrix',
  story: '🌊 পুকুরে ঢিল ছুড়লে ঢেউ চারদিকে **সমান তালে** ছড়ায়: আগে ১ হাত দূরে, তারপর ২ হাত। গুজবও এভাবে ছড়ায়: আগে তোমার বন্ধুরা শোনে, তারপর বন্ধুর বন্ধুরা। তাই ঢেউ কোনো জায়গায় **প্রথমবার** যখন পৌঁছালো, এর চেয়ে ছোট পথ থাকতেই পারে না। থাকলে ঢেউ আগেই পৌঁছে যেতো।',
  tip: 'কাছেরা আগে, দূরেরা পরে: এর জন্য queue। “সবচেয়ে কম ধাপে” শুনলেই BFS, তবে শর্ত আছে: প্রতিটা ধাপের খরচ সমান হতে হবে। রাস্তার length আলাদা আলাদা হলে লাগবে Dijkstra।',
  code: `function shortestPath(g, src, dst) {
  const dist = new Map([[src, 0]]);
  const q = [src]; //@a
  for (let i = 0; i < q.length; i++) {
    const u = q[i]; //@u
    if (u === dst) return dist.get(u); //@y
    for (const v of g[u])
      if (!dist.has(v)) {
        dist.set(v, dist.get(u) + 1); //@v
        q.push(v);
      }
  }
  return -1; //@n
}`, in: { ...G6, src: 0, dst: 6 }, fix: (i) => fixG()(i) || ([i.src, i.dst].some((x) => x < 0 || x >= i.n) && 'src/dst ভুল।'), call: (f, i) => f(adj(i.n, i.edges), i.src, i.dst),
  go(T, i0) { const { n, edges, src, dst } = i0, g = adj(n, edges), dist = new Map([[src, 0]]), q = [src], used = new Set(); let i = -1, e; T.show(() => ({ u: q[i], dst }), () => [Graph('g', gOf(i0), { c: (k) => e === k ? 'ok' : k === q[i] ? 'on' : dist.has(k) ? 'a' : k === dst ? 'b' : '', note: (k) => dist.has(k) ? dist.get(k) + ' পা' : '', ec: (z) => used.has(z) ? 'good' : '' }), Arr('q', q, { idx: false, label: 'queue (লাইন)', slots: n, c: (z) => z < i ? 'dim' : z === i ? 'on' : 'a' })]); T.s('a', `**${src}** এ ঢিল পড়লো, দূরত্ব ০।`); for (i = 0; i < q.length; i++) { const u = q[i]; T.s('u', `লাইনের সামনে **${u}**, দূরত্ব ${dist.get(u)}।`); if (u === dst) { e = u; T.s('y', `পৌঁছে গেছি! সবচেয়ে কম **${bn(dist.get(u))}** ধাপ। 🎉`); return dist.get(u); } for (const v of g[u]) if (!dist.has(v)) { dist.set(v, dist.get(u) + 1); q.push(v); used.add(edges.findIndex((z) => eHit(u, v)(0, z))); T.s('v', `ঢেউ পৌঁছালো **${v}** তে: ${dist.get(v)} পা। লাইনে দাঁড়াও।`); } } T.s('n', 'কোনো পথ নেই।'); return -1; } });

D('islands', { ch: 18, t: 'দ্বীপ গোনা', fn: 'numIslands', big: ['O(R·C)', 'O(R·C)'], lc: 'number-of-islands',
  story: '🏝️ প্লেন থেকে সমুদ্রের ছবি: 1 মানে মাটি, 0 মানে পানি। গায়ে গায়ে লাগা মাটি মিলে একটা দ্বীপ। কয়টা দ্বীপ? সমস্যা হলো একই দ্বীপের অনেকগুলো ঘর, সবগুলো গুনলে ভুল হবে। বুদ্ধি: মাটি পেলে দ্বীপ +১, আর সাথে সাথে **পুরো দ্বীপটা ডুবিয়ে দাও**, যাতে ওটা আর চোখে না পড়ে।',
  tip: 'ছকও একটা গ্রাফ: প্রতি ঘরের প্রতিবেশী উপর, নিচ, বাম, ডান। দেখা ঘরকে 0 করে দিলে আলাদা visited লাগে না, তবে মূল ছকটা বদলে যায়, দরকার হলে কপি রাখো। Paint এর রঙ ঢালার বালতিও ঠিক এভাবে কাজ করে।',
  code: `function numIslands(grid) {
  const R = grid.length, C = grid[0].length;
  let count = 0;
  const sink = (r, c) => {
    if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== 1) return;
    grid[r][c] = 0; // ডুবিয়ে দাও //@s
    sink(r + 1, c); sink(r - 1, c);
    sink(r, c + 1); sink(r, c - 1);
  };
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++)
      if (grid[r][c] === 1) {
        count++; //@f
        sink(r, c);
      }
  return count; //@r
}`, in: { grid: [[1, 1, 0, 0, 1], [1, 0, 0, 1, 1], [0, 0, 1, 0, 0], [1, 0, 1, 1, 0]] }, max: 8, fix: (i) => i.grid.some((r) => r.length !== i.grid[0].length || r.some((x) => x !== 0 && x !== 1)) && 'সব সারি সমান, আর শুধু 0/1।',
  go(T, { grid }) { const R = grid.length, C = grid[0].length, id = {}; let count = 0, cur; const CL = ['ok', 'b', 'on', 'no', 'a']; T.show(() => ({ count }), () => [Grid('g', grid.map((r, a) => r.map((v, b) => id[a + ',' + b] || (v ? '▲' : ''))), { c: (r, c, v) => cur === r + ',' + c ? 'on' : id[r + ',' + c] ? CL[(id[r + ',' + c] - 1) % 5] : v ? 'land' : 'sea' }), Txt('t', `দ্বীপ: ${count}`)]); const sink = (r, c) => { if (r < 0 || c < 0 || r >= R || c >= C || grid[r][c] !== 1) return; grid[r][c] = 0; id[r + ',' + c] = count; cur = r + ',' + c; T.s('s', `এই ঘরও ${bn(count)} নম্বর দ্বীপের। ডুবিয়ে দিলাম, চারপাশ দেখি।`); sink(r + 1, c); sink(r - 1, c); sink(r, c + 1); sink(r, c - 1); }; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (grid[r][c] === 1) { count++; cur = r + ',' + c; T.s('f', `নতুন মাটি! 🏝️ **${bn(count)} নম্বর** দ্বীপ।`); sink(r, c); } cur = null; T.s('r', `মোট ${bn(count)}টা দ্বীপ।`); return count; } });

D('cycle-directed', { ch: 18, t: 'Cycle ধরা: তিন রঙ', fn: 'hasCycleDirected', big: ['O(V+E)', 'O(V)'], lc: 'course-schedule',
  story: '🚦 A করতে B লাগবে, B করতে C, আর C করতে আবার A! এমন কাজ কোনোদিন শুরুই হবে না। এই ফাঁস ধরতে তিন রঙ লাগাও: সাদা = এখনো যাইনি, হলুদ = **এই মুহূর্তের পথে আছি**, সবুজ = ওদিকের সব দেখা শেষ, নিরাপদ। হাঁটতে হাঁটতে আবার হলুদ কারো গায়ে ধাক্কা খেলে মানে গোল হয়ে ঘুরছি।',
  tip: 'হলুদে ফিরলে cycle, সবুজে পড়লে সমস্যা নেই। এজন্যই শুধু “দেখেছি / দেখিনি” দুই রঙে চলে না: দুই আলাদা পথ একই জায়গায় মিললে সেটা cycle না। “Circular dependency” এর সতর্কবার্তা এভাবেই আসে।',
  code: `function hasCycleDirected(n, g) {
  const color = new Array(n).fill(0); // 0 সাদা, 1 হলুদ, 2 সবুজ
  const dfs = (u) => {
    color[u] = 1; //@e
    for (const v of g[u]) {
      if (color[v] === 1) return true; //@y
      if (color[v] === 0 && dfs(v)) return true; //@g
    }
    color[u] = 2; //@d
    return false;
  };
  for (let u = 0; u < n; u++)
    if (color[u] === 0 && dfs(u)) return true;
  return false; //@n
}`, in: { n: 5, edges: [[0, 1], [1, 2], [2, 3], [3, 1], [0, 4]] }, fix: fixG(), call: (f, i) => f(i.n, adj(i.n, i.edges, true)),
  go(T, { n, edges }) { const g = adj(n, edges, true), col = Array(n).fill(0); let hot = [], bad; T.show(() => ({}), () => [Graph('g', { n, edges, dir: true }, { c: (k) => bad === k ? 'no' : ['', 'on', 'ok'][col[k]], ec: (_, e) => e[0] === hot[0] && e[1] === hot[1] ? bad !== undefined ? 'bad' : 'good' : '' })]); const f = (u) => { col[u] = 1; T.s('e', `**${u}** এ ঢুকলাম, হলুদ করলাম।`); for (const v of g[u]) { hot = [u, v]; if (col[v] === 1) { bad = v; T.s('y', `${u} থেকে **${v}** তে এলাম, কিন্তু ${v} তো হলুদ! গোল হয়ে ঘুরছি। 🔄`); return true; } if (!col[v]) { T.s('g', `${u} → ${v}: সাদা, ওদিকে যাই।`); if (f(v)) return true; } } hot = []; col[u] = 2; T.s('d', `${u} এর সব পথ শেষ, সবুজ করলাম।`); return false; }; for (let u = 0; u < n; u++) if (!col[u] && f(u)) return true; T.s('n', 'সব সবুজ, কোনো cycle নেই।'); return false; } });

D('topo', { ch: 19, t: 'Topological Sort: আগে কোনটা, পরে কোনটা', fn: 'topoSort', big: ['O(V+E)', 'O(V+E)'], lc: 'course-schedule-ii',
  story: '🧦 মোজার আগে জুতা পরা যায় না, প্যান্টের আগে বেল্ট বাঁধা যায় না। এত নিয়মের মধ্যে কোন ক্রমে পরবে? এমন জিনিস খোঁজো যার আগে **কিছুই করা বাকি নেই**, সেটা পরে ফেলো। এতে যারা ওর জন্য অপেক্ষায় ছিল তাদের একটা বাধা কমলো, কেউ কেউ এখন তৈরি।',
  tip: 'in-degree মানে “আমার আগে আর কয়টা কাজ বাকি”। সেটা ০ হলেই লাইনে ঢোকো। শেষে যদি কেউ বাদ পড়ে থাকে, তারা একে অপরের জন্য অপেক্ষা করছে, মানে cycle আছে। কোর্সের prerequisite, npm এর install, build টুল, সবখানে এই হিসাব।',
  code: `function topoSort(n, edges) {
  const g = Array.from({ length: n }, () => []);
  const indeg = new Array(n).fill(0);
  for (const [u, v] of edges) { g[u].push(v); indeg[v]++; } //@a
  const q = [];
  for (let i = 0; i < n; i++) if (indeg[i] === 0) q.push(i); //@q
  const order = [];
  for (let i = 0; i < q.length; i++) {
    const u = q[i];
    order.push(u); //@o
    for (const v of g[u])
      if (--indeg[v] === 0) q.push(v); //@d
  }
  return order.length === n ? order : []; //@r
}`, in: { n: 6, edges: [[0, 2], [1, 2], [2, 3], [2, 4], [3, 5], [4, 5]] }, fix: fixG(),
  go(T, { n, edges }) { const g = adj(n, edges, true), ind = Array(n).fill(0), q = [], o = []; edges.forEach((e) => ind[e[1]]++); let u; T.show(() => ({}), () => [Graph('g', { n, edges, dir: true }, { c: (k) => k === u ? 'on' : o.includes(k) ? 'ok' : q.includes(k) ? 'a' : '', note: (k) => o.includes(k) ? '✔' : 'বাকি ' + bn(ind[k]), ec: (_, e) => e[0] === u ? 'good' : o.includes(e[0]) ? 'weak' : '' }), Arr('o', o, { idx: false, slots: n, label: 'order', c: () => 'ok' })]); T.s('a', 'প্রতিটা নোডের নিচে লেখা: তার আগে কয়টা কাজ বাকি।'); for (let i = 0; i < n; i++) if (!ind[i]) q.push(i); T.s('q', q.length ? `যাদের বাকি ০, তারা এখনই তৈরি: ${q.join(', ')}` : 'কেউই তৈরি না!'); for (let i = 0; i < q.length; i++) { u = q[i]; o.push(u); T.s('o', `**${u}** করে ফেললাম।`); for (const v of g[u]) { ind[v]--; if (!ind[v]) q.push(v); T.s('d', `${v} এর বাকি এখন ${bn(ind[v])}।${ind[v] ? '' : ' তৈরি! লাইনে ঢুকলো।'}`); } } u = undefined; T.s('r', o.length === n ? `ক্রম: ${o.join(' → ')}` : 'সবাইকে শেষ করা গেলো না, মানে cycle আছে!'); return o.length === n ? o : []; } });

D('dijkstra', { ch: 19, t: 'Dijkstra: সবচেয়ে কম খরচের রাস্তা', fn: 'dijkstra', pre: 'heap', big: ['O((V+E) log V)', 'O(V+E)'], lc: 'network-delay-time',
  story: '🗺️ ম্যাপে বাসা থেকে অফিস, কোন পথে সময় সবচেয়ে কম? কম মোড়ের পথ সবসময় দ্রুত না, এক লম্বা জ্যামের রাস্তার চেয়ে তিনটা ছোট গলি ভালো হতে পারে। নিয়ম: যেসব জায়গার খবর জানো, তাদের মধ্যে **সবচেয়ে কম সময়ে পৌঁছানো যায়** যেটায় সেখানে যাও, আর দেখো ওখান দিয়ে গেলে প্রতিবেশীদের পথ আরও ছোট হয় কি না।',
  tip: 'BFS এর queue এর জায়গায় heap বসালেই Dijkstra: সবচেয়ে কম দূরত্বের জন আগে। তাকে তোলা মাত্র তার দূরত্ব **পাকা**, কারণ অন্য সব পথ ইতিমধ্যেই এর চেয়ে লম্বা। negative ওজন থাকলে এই যুক্তি ভেঙে যায়, তখন লাগে Bellman-Ford।',
  code: `function dijkstra(n, edges, src) {
  const g = Array.from({ length: n }, () => []);
  for (const [u, v, w] of edges) g[u].push([v, w]);
  const dist = new Array(n).fill(Infinity);
  dist[src] = 0;
  const h = new Heap((a, b) => a[0] - b[0]);
  h.push([0, src]); //@a
  while (h.size) {
    const [d, u] = h.pop(); //@p
    if (d > dist[u]) continue; // পুরনো খবর //@s
    for (const [v, w] of g[u])
      if (d + w < dist[v]) { //@c
        dist[v] = d + w; //@r
        h.push([dist[v], v]);
      }
  }
  return dist; //@e
}`, in: { n: 5, edges: [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 6], [3, 4, 3]], src: 0 }, fix: (i) => fixG(1)(i) || ((i.src < 0 || i.src >= i.n) && 'src ভুল।'),
  go(T, { n, edges, src }) { const d = Array(n).fill(Infinity), h = [[0, src]], fin = new Set(); d[src] = 0; let u, hot = [], hc; T.show(() => ({ u }), () => [Graph('g', { n, edges, dir: true }, { c: (k) => k === u ? 'on' : fin.has(k) ? 'ok' : d[k] < Infinity ? 'a' : '', note: (k) => show(d[k]), ec: (_, e) => e[0] === hot[0] && e[1] === hot[1] ? hc : '' }), Dict('h', h.map(([a, b], i) => ['নোড ' + b + ': ' + a]), { label: 'heap (সবচেয়ে কাছেরটা আগে)', c: (k) => k === (h.length ? 'নোড ' + h[0][1] + ': ' + h[0][0] : '') ? 'ok' : '' })]); T.s('a', `${src} এর দূরত্ব ০, বাকি সবার ∞ (এখনো জানি না)।`);
    while (h.length) { const [x, k] = h.shift(); hot = []; u = k; if (x > d[k]) { T.s('s', `heap থেকে (${k}: ${x}) এলো, কিন্তু আগেই ${d[k]} এ পৌঁছেছি। পুরনো খবর, বাদ।`); continue; } fin.add(k); T.s('p', `সবচেয়ে কাছের **${k}**, দূরত্ব ${x}। এটা এখন পাকা।`); for (const [a, v, w] of edges) if (a === k) { hot = [a, v]; if (x + w < d[v]) { hc = 'good'; const o = d[v]; d[v] = x + w; h.push([d[v], v]); h.sort((p, q) => p[0] - q[0]); T.s('r', `${v} এ যেতে ${x} + ${w} = **${x + w}**, আগের ${show(o)} এর চেয়ে কম! আপডেট।`); } else { hc = 'bad'; T.s('c', `${v} এ যেতে ${x} + ${w} = ${x + w}, আগের ${d[v]} ই ভালো।`); } } } u = undefined; hot = []; T.s('e', 'সবার সবচেয়ে কম দূরত্ব পাওয়া গেছে!'); return d; } });

const dsuView = (p, hi) => { const n = p.length, mk = (i) => ({ k: 'u' + i, t: i, c: hi[i] || (p[i] === i ? 'ok' : 'a'), ch: p.map((x, j) => j).filter((j) => p[j] === i && j !== i).map(mk) }); return Row(...p.map((x, i) => i).filter((i) => p[i] === i).map((i) => NTree('r' + i, mk(i), { bw: 38, round: true, gap: 8 }))); };
/* সব tree এর নোড একই key পাবে, যাতে দল বদলালে উড়ে যেতে দেখা যায় */
const dsuFlat = (p, hi) => { const w = dsuView(p, hi); w.p.forEach((q) => q.k = q.k.replace(/^r\d+\//, '')); w.id = 'dsu'; w.w = Math.max(w.w, 240); w.h = Math.max(w.h, 190); return w; };
D('union-find', { ch: 19, t: 'Union-Find: কে কার দলে', fn: 'runUnions', big: ['প্রায় O(1)', 'O(n)'], lc: 'number-of-provinces',
  story: '🚩 এলাকায় অনেক ছোট ছোট দল, মাঝে মাঝে দুই দল এক হয়ে যায়। রিমি আর তুহিন কি এখন একই দলে? সবার তালিকা মেলানো ঝামেলা। তার চেয়ে প্রতি দলে একজন **নেতা** থাকুক, আর দুজনকেই জিজ্ঞেস করো “তোমার নেতা কে?” একই নাম এলে একই দল। দুই দল এক করতে শুধু এক নেতা অন্য নেতার নিচে যায়।',
  tip: 'find = নেতা পর্যন্ত ওঠো, union = ছোট দলকে বড় দলের নিচে বসাও। ওঠার পথে সবাইকে সোজা নেতার সাথে জুড়ে দিলে পরের বার প্রায় এক ধাপেই উত্তর। দুজনের নেতা আগে থেকেই এক হলে নতুন দাগ টানলে cycle হবে।',
  code: `class DSU {
  constructor(n) {
    this.p = Array.from({ length: n }, (_, i) => i); //@a
    this.sz = new Array(n).fill(1);
  }
  find(x) {
    while (this.p[x] !== x) {
      this.p[x] = this.p[this.p[x]]; // পথ ছোট করি
      x = this.p[x];
    }
    return x;
  }
  union(a, b) {
    let ra = this.find(a), rb = this.find(b); //@f
    if (ra === rb) return false; //@s
    if (this.sz[ra] < this.sz[rb]) [ra, rb] = [rb, ra];
    this.p[rb] = ra; //@u
    this.sz[ra] += this.sz[rb];
    return true;
  }
}
function runUnions(n, pairs) {
  const d = new DSU(n);
  return pairs.map(([a, b]) => d.union(a, b)); //@r
}`, in: { n: 6, pairs: [[0, 1], [2, 3], [1, 3], [0, 2], [4, 5], [5, 1]] }, max: 10, fix: (i) => (i.n < 2 || i.n > 9 || i.pairs.some((e) => e.length !== 2 || e.some((x) => x < 0 || x >= i.n))) && 'n ২–৯, জোড়া 0 থেকে n−1।',
  go(T, { n, pairs }) { const p = Array.from({ length: n }, (_, i) => i), sz = Array(n).fill(1), out = []; let hi = {}, cur; const find = (x) => { while (p[x] !== x) { p[x] = p[p[x]]; x = p[x]; } return x; }; T.show(() => ({ union: cur }), () => [dsuFlat(p, hi), Arr('p', p, { label: 'p[i] = i এর parent', c: hi })]); T.s('a', 'সবাই একা, সবাই নিজের নেতা।'); for (const [a, b] of pairs) { cur = [a, b]; let ra = find(a), rb = find(b); hi = { [a]: 'on', [b]: 'on' }; T.s('f', `union(${a}, ${b}): ${a} এর নেতা **${ra}**, ${b} এর নেতা **${rb}**।`); if (ra === rb) { hi = { [ra]: 'no' }; T.s('s', 'নেতা একই! আগেই এক দলে, এই দাগ দিলে cycle হতো। false'); out.push(false); continue; } if (sz[ra] < sz[rb]) [ra, rb] = [rb, ra]; p[rb] = ra; sz[ra] += sz[rb]; hi = { [rb]: 'on' }; out.push(true); T.s('u', `${rb} তার পুরো দল নিয়ে **${ra}** এর নিচে গেলো।`); } hi = {}; cur = undefined; T.s('r', `এখন মোট ${bn(p.filter((x, i) => x === i).length)}টা দল।`); return out; } });

D('kruskal', { ch: 19, t: 'Kruskal (MST): সবচেয়ে কম তারে সবাইকে জোড়া', fn: 'kruskal', big: ['O(E log E)', 'O(V)'], lc: 'min-cost-to-connect-all-points',
  story: '💡 সব গ্রামে বিদ্যুৎ পৌঁছাতে হবে, তারের খরচ যত কম হয় তত ভালো। **সবচেয়ে সস্তা তারটা** আগে টানো, তারপর তার পরেরটা। শুধু একটা জিনিস দেখো: দুই গ্রাম যদি অন্য পথে আগেই জোড়া থাকে, তাহলে সেখানে তার টানা মানে টাকা নষ্ট, বাদ দাও।',
  tip: 'তারগুলো দাম ধরে সাজাও, আর “আগেই কি জোড়া?” এই প্রশ্নের উত্তর দেয় Union-Find। n টা গ্রাম জুড়তে লাগে ঠিক n − ১ টা তার, ততগুলো হলেই থামো। এখানে লোভ করে সস্তাটা আগে নেওয়াই সেরা উত্তর দেয়, যেটা সব সমস্যায় হয় না।',
  code: `function kruskal(n, edges) { // [u, v, w]
  const p = Array.from({ length: n }, (_, i) => i);
  const find = (x) => (p[x] === x ? x : (p[x] = find(p[x])));
  edges.sort((a, b) => a[2] - b[2]); //@a
  let total = 0, used = 0;
  for (const [u, v, w] of edges) {
    const a = find(u), b = find(v);
    if (a === b) continue; // cycle হতো //@x
    p[a] = b;
    total += w; //@t
    used++;
  }
  return used === n - 1 ? total : -1; //@r
}`, in: { n: 5, edges: [[0, 1, 2], [1, 2, 3], [0, 2, 1], [2, 3, 5], [1, 3, 4], [3, 4, 1]] }, fix: fixG(1),
  go(T, { n, edges }) { const orig = edges.map((e) => e.slice()), p = Array.from({ length: n }, (_, i) => i), find = (x) => p[x] === x ? x : (p[x] = find(p[x])), st = {}; let total = 0, used = 0, cur; const key = (e) => e.join(); edges.sort((a, b) => a[2] - b[2]); T.show(() => ({ total }), () => [Graph('g', { n, edges: orig }, { c: (k) => cur && (cur[0] === k || cur[1] === k) ? 'on' : orig.some((e) => st[key(e)] === 'good' && e.slice(0, 2).includes(k)) ? 'ok' : '', ec: (_, e) => st[key(e)] || (cur && key(cur) === key(e) ? '' : 'weak') }), Dict('d', edges.map((e) => [`${e[0]}–${e[1]}`, e[2]]), { label: 'সস্তা থেকে দামি', c: (k) => { const e = edges.find((z) => `${z[0]}–${z[1]}` === k); return st[key(e)] === 'good' ? 'ok' : st[key(e)] === 'bad' ? 'no' : e === cur ? 'on' : ''; } })]); T.s('a', 'সব তার দাম অনুযায়ী সাজালাম।'); for (const e of edges) { cur = e; const a = find(e[0]), b = find(e[1]); if (a === b) { st[key(e)] = 'bad'; T.s('x', `${e[0]}–${e[1]} আগেই অন্য পথে জোড়া। এই তার **বাদ**।`); continue; } p[a] = b; total += e[2]; used++; st[key(e)] = 'good'; T.s('t', `${e[0]}–${e[1]} (দাম ${e[2]}) টানলাম। মোট **${total}**।`); } cur = null; const r = used === n - 1 ? total : -1; T.s('r', r < 0 ? 'সবাইকে জোড়া গেলো না: −1' : `সবাই জোড়া, সবচেয়ে কম খরচ **${total}**। 💡`); return r; } });
