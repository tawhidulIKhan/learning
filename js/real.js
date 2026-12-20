/* real.js — প্রতিটা DS-Algo টপিকের “বাস্তবে” অংশ
 * R('টপিক-id', { t:'শিরোনাম', s:'গল্প', u:'আরও কোথায় লাগে', d:`ডেটা`, c:`কোড`, v:(v)=>[ছবি], w:'যে variable দেখাবে' })
 * কোডের লাইনের শেষে  //@ মেসেজ {variable}  লিখলেই সেখানে একটা ধাপ হয়।
 * [[...]] এর ভেতরের কথা শুধু মূল ডেটায় দেখায় (ইউজার ডেটা বদলালে বাদ)।
 * কোডটা সত্যিই চলে, ছবি আঁকা হয় তার আসল variable থেকে। শেষ লাইনটা ফাংশনের ডাক, {R} = তার ফল।
 */
const REAL = {};
const R = (id, o) => { if (REAL[id]) throw new Error('দুইবার: ' + id); REAL[id] = o; };

/* কোডে ব্যবহারের জন্য তৈরি জিনিস: Heap, toList, আর নকল ঘড়ি (timer সাথে সাথে চলে) */
class RealHeap {
  constructor(cmp = (a, b) => a - b) { this.a = []; this.cmp = cmp; }
  get size() { return this.a.length; }
  peek() { return this.a[0]; }
  push(x) { this.a.push(x); this.a.sort(this.cmp); }
  pop() { return this.a.shift(); }
}
const toList = (xs) => { const all = xs.map((v, k) => ({ v, next: null, k })); all.forEach((n, i) => { n.next = all[i + 1] || null; }); if (all[0]) Object.defineProperty(all[0], 'all', { value: all }); return all[0] || null; };
function fakeClock() {
  let now = 0, id = 0, q = []; const set = (f, ms = 0, ...a) => { q.push({ id: ++id, at: now + ms, f, a }); return id; };
  return { now: () => now, setTimeout: set, clearTimeout: (i) => { q = q.filter((x) => x.id !== i); }, at: (t, f) => set(f, t - now),
    drain() { let n = 0; while (q.length && n++ < 500) { q.sort((a, b) => a.at - b.at || a.id - b.id); const x = q.shift(); now = x.at; x.f(...x.a); } } };
}

/* এক লাইনে ধাপ বসানো */
function plant(l, i, msg) {
  const S = `__s(${i},${JSON.stringify(msg)},(__c)=>eval(__c));`, t = l.trimEnd();
  if (t.endsWith('{')) return t + S;
  const m = t.match(/^(\s*(?:\}\s*)?(?:else\s+)?)(if|for|while)\s*\(/);
  let cut = -1;
  if (m) { let d = 0; for (let j = m[0].length - 1; j < t.length; j++) { if (t[j] === '(') d++; if (t[j] === ')' && !--d) { cut = j + 1; break; } } }
  else { const e = t.match(/^\s*(?:\}\s*)?else\s+/); if (e) cut = e[0].length; }
  const put = (s) => /^\s*(return|break|continue|throw)\b/.test(s) ? S + s : s + S;
  return cut < 0 ? put(t) : `${t.slice(0, cut)} {${put(t.slice(cut))}}`;
}
/* ডেটা + কোড চালাও, ধাপগুলো T তে জমা হয়, ফল ফেরত */
/* engine এর নিজের নাম (line, box ...) যেন কোডের variable এর সাথে গুলিয়ে না যায় */
const outer = (n) => { try { return (0, eval)(n); } catch { return undefined; } };
function runReal(r, data, T) {
  const raw = (data.trim() + '\n\n' + r.c.trim()).split('\n'), last = raw.length - 1, last$ = {}, clock = fakeClock(); let ev = null;
  const val = (n) => { try { const x = ev(n); if (x !== undefined && x === outer(n)) throw 0; last$[n] = x; return x; } catch (e) { if (T && T.miss && !(n in last$)) T.miss.add(n); return last$[n]; } };
  const V = new Proxy({}, { get: (_, n) => n === 'now' ? clock.now() : val(n) });
  if (T) T.show(() => Object.fromEntries((r.w || '').split(' ').filter(Boolean).map((n) => { const s = show(val(n)); return [n, val(n) === undefined ? undefined : s.length > 46 ? s.slice(0, 45) + '…' : s]; })), () => r.v(V));
  const same = data.trim() === r.d.trim(); // [[...]] অংশ শুধু মূল ডেটায় সত্যি, তাই ডেটা বদলালে বাদ
  const step = (i, msg, e) => {
    if (!T) return; ev = e; msg = msg.replace(/\[\[(.*?)\]\]/g, same ? '$1' : '');
    if (i === last && !/R (\?|<|===)/.test(msg)) { const x = e('R'); if (x === null || x === undefined || x === -1 || (Array.isArray(x) && !x.length)) msg = 'এই ডেটায় কোনো উত্তর পাওয়া গেলো না। ডেটা একটু বদলে আবার চালাও।'; }
    const t = '`' + msg.replace(/\{([^{}]+)\}/g, (_, x) => '${__f(' + x + ')}') + '`'; let m;
    /* শেষ ধাপে ফাংশনের ভেতরের variable আর নাগালে নেই, তাই শেষ জানা মানগুলো ব্যবহার করি */
    try { m = e(t); } catch (x) { if (!(x instanceof ReferenceError)) throw x; r.v(V); m = new Function('P', 'with(P){return ' + t + '}')(new Proxy({ __f: show }, { has: (o, n) => n === '__f' || val(n) !== undefined, get: (o, n) => n === Symbol.unscopables ? undefined : o[n] ?? val(n) })); }
    T.s('L' + i, m); };
  let endMsg = 'শেষ। ফল: **{R}**';
  const body = raw.map((l, i) => {
    const j = l.indexOf('//@ '); if (j < 0 && i < last) return l;
    const msg = j < 0 ? endMsg : l.slice(j + 4), code = j < 0 ? l : l.slice(0, j);
    return i === last ? `__drain(); const R = ${code.trim().replace(/;$/, '')}; __drain(); __s(${i},${JSON.stringify(msg)},(__c)=>eval(__c)); return R;` : plant(code, i, msg);
  }).join('\n');
  const f = new Function('__s', '__f', '__drain', 'Heap', 'toList', 'setTimeout', 'clearTimeout', 'now', 'at', body);
  return f(step, show, clock.drain, RealHeap, toList, clock.setTimeout, clock.clearTimeout, clock.now, clock.at);
}
/* বাস্তব উদাহরণকে প্লেয়ারের চেনা রূপে আনা */
const resText = (x) => { const s = typeof x === 'string' ? JSON.stringify(x) : x && typeof x === 'object' && 'next' in x ? 'list' : JSON.stringify(x instanceof Map ? Object.fromEntries(x) : x instanceof Set ? [...x] : x); return s === undefined ? '' : s.length > 60 ? s.slice(0, 59) + '…' : s; };
function realDemo(d) {
  const r = REAL[d.id];
  return { id: d.id, ch: d.ch, real: true, pre: /new Heap/.test(r.c) ? 'heap' : /toList/.test(r.c) ? 'list' : /\bnow\(\)/.test(r.c) ? 'clock' : '', t: r.t, story: r.s, tip: r.u, in: { data: r.d.trim() },
    go(T, { data }) { return (this.res = runReal(r, data, T)); },
    code({ data }) { const a = (data.trim() + '\n\n' + r.c.trim()).split('\n'); return a.map((l, i) => l.replace(/\s*\/\/@ .*$/, '') + (i === a.length - 1 && resText(this.res) ? ' // → ' + resText(this.res) : '') + ' //@L' + i).join('\n'); } };
}

/* ---------- ছবির ছোট ছোট সহায়ক ---------- */
/* zC({on:i, ok:[0,1], dim:(i,v)=>...}) : কোন ঘরের কী রঙ */
const zC = (m) => (i, v) => { for (const k in m) { const x = m[k]; if (typeof x === 'function' ? x(i, v) : Array.isArray(x) ? x.includes(i) : x instanceof Set || x instanceof Map ? x.has(i) : x !== undefined && x !== null && x === i) return k; } return ''; };
const zA = (label, xs, o = {}) => Arr(label, [...(xs || [])], { label, idx: !!(o.il || o.p || o.idx), ...o, ...(typeof o.c === 'object' ? { c: zC(o.c) } : {}) });
const zM = (label, m, c, o = {}) => Dict(label, m instanceof Map || m instanceof Set ? m : Array.isArray(m) ? m : Object.entries(m || {}), { label, c: typeof c === 'object' ? zC(c) : c, ...o });
const zS = (label, xs, o = {}) => Stk(label, [...(xs || [])], { label, cap: 4, ...o });
const zT = (s, c, fs) => Txt('zt' + (c || ''), s, c || 'say', fs || 20);
const zR = (label, xs, o = {}) => Rows(label, (xs || []).map((q, i) => typeof q === 'object' && q ? q : { s: show(q), k: i }), { label, ...o });
/* {n, kids:[]} গাছ */
const zN = (label, root, o = {}) => { const f = (n, p) => { const k = p + '/' + (n.id ?? (o.name ? o.name(n) : n.n)); return { k, t: o.name ? o.name(n) : n.n, c: o.c ? o.c(n) || '' : '', n: o.note ? o.note(n) ?? '' : '', ch: (o.kids ? o.kids(n) : n.kids || []).map((c) => f(c, k)) }; }; return root ? NTree(label, f(root, ''), { label, gap: 12, ...o }) : zT('খালি'); };
/* {v, l, r} BST */
const zB = (label, root, o = {}) => {
  const m = new Map(), f = (n) => { if (!n) return null; const q = { val: o.name ? o.name(n) : n.v, left: f(n.l), right: f(n.r), k: 'n' + (n.id ?? n.v) }; m.set(q, n); return q; };
  const w = Tree(label, f(root), { label, c: (k, q) => (o.c && o.c(m.get(q))) || '', note: o.note && ((q) => o.note(m.get(q))) }), bw = o.bw || 52;
  w.p.forEach((q) => { if (q.t === 'box' && q.w === 42) { q.w = bw; q.h = 34; q.r = 10; q.fs = Math.min(16, (bw - 6) / show(q.s).length * 1.75); } }); return { ...w, w: w.w + 20 };
};
/* toList এর নোড: অ্যারে হিসেবে দাও, তীর আঁকা হয় আসল next থেকে */
const zL = (label, nodes, o = {}) => {
  nodes = (nodes || []).flat(); const rows = o.rows || [nodes], n = Math.max(...rows.map((r) => r.length)), gap = Math.min(132, 690 / n), bw = gap - 32, P = new Map(), p = [];
  rows.forEach((r, y) => r.forEach((q, i) => P.set(q, [(i - (n - 1) / 2) * gap, 40 + y * 92])));
  const K = (q) => q.k + '_' + show(q.v);
  P.forEach(([x, y], q) => {
    p.push(bx('b' + K(q), x, y, bw, 38, q.v, (o.c && o.c(q)) || '', { fs: 15 })); const t = P.get(q.next);
    if (!t) { if (q.next === null) p.push(txt('z' + K(q), x + gap / 2 - 4, y, '∅', 'nul', 13)); return; }
    const [X, Y] = t, f = X > x ? 1 : -1;
    if (Y !== y) { const s = Y > y ? 1 : -1; p.push(ar('a' + K(q), x, y + s * 20, X, Y - s * 21, 'good')); }
    else if (Math.abs(X - x) > gap * 1.2) p.push(ar('a' + K(q), x, y - 20, X, Y - 21, f < 0 ? 'bad' : 'good', { cv: f < 0 ? 13 : -13 }));
    else p.push(ar('a' + K(q), x + f * bw / 2, y, X - f * bw / 2, Y, f < 0 ? 'good' : ''));
  });
  const used = {}; Object.entries(o.p || {}).forEach(([nm, q], i) => { const a = P.get(q); if (!a) return; const r = (used[a] = (used[a] || 0) + 1) - 1; p.push(box('p' + nm, a[0], a[1] + 32 + r * 23, nm.length * 9 + 20, 20, '▲' + nm, 'ptr p' + i % 4, { fs: 12.5, r: 10, z: 2 })); });
  return titled({ id: label, w: n * gap + 20, h: rows.length * 92 - 6 + (Object.keys(o.p || {}).length > 1 ? 22 : 0), p }, label);
};
/* নাম দিয়ে গ্রাফ: edges = [['ক','খ',খরচ], ...] */
const zG = (label, names, edges, o = {}) => {
  const ix = (x) => names.indexOf(x), w = Graph(label, { n: names.length, names, dir: o.dir, pos: o.pos, edges: edges.map(([a, b, c]) => [ix(a), ix(b), c]) }, { label, c: (i) => (o.c && o.c(names[i])) || '', note: o.note && ((i) => o.note(names[i]) ?? ''), ec: (i) => (o.ec && o.ec(edges[i], i)) || '' });
  const bw = o.bw || Math.max(44, ...names.map((s) => show(s).length * 9 + 16));
  w.p.forEach((q) => { if (q.t === 'box') { q.w = bw; q.h = 36; q.r = 11; q.fs = Math.min(15.5, (bw - 6) / show(q.s).length * 1.8); } if (q.t === 'line' && q.ar) q.ar = Math.min(bw / 2 + 4, 36); }); return { ...w, w: w.w + bw - 30 };
};
