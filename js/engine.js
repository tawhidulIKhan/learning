/* engine.js — ছবি আঁকা ও ধাপ রেকর্ড করার ইঞ্জিন
 * 1) Widgets  : Arr, Stk, Dict, Tree, NTree, Graph, Grid, List, Iv, Calls, Txt, Row ...
 *               প্রতিটা widget {w,h,p:[primitive]} ফেরত দেয়
 * 2) Tracer   : T.s('tag','মেসেজ') → একটা ধাপ (কোডের লাইন + ছবি + variable) জমা রাখে
 * 3) Stage    : দুই ধাপের মাঝে primitive গুলোকে মসৃণভাবে নাড়ায় (SVG)
 */
const DS = { demos: [], chapters: [] };
const D = (id, o) => { o.id = id; DS.demos.push(o); };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const bn = (n) => String(n).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
const show = (v) => v === Infinity ? '∞' : v === -Infinity ? '−∞' : v === null ? 'null' : v === undefined ? '' :
  typeof v === 'string' ? v : typeof v === 'boolean' ? String(v) :
  v instanceof Map ? '{' + [...v].map(([k, x]) => show(k) + '→' + show(x)).join(', ') + '}' :
  v instanceof Set ? '{' + [...v].map(show).join(', ') + '}' :
  Array.isArray(v) ? '[' + v.map(show).join(', ') + ']' : typeof v === 'object' ? ('val' in v ? show(v.val) : JSON.stringify(v)) : String(v);

/* ---------- primitives ---------- */
const box = (k, x, y, w, h, s, c = '', o = {}) => ({ k, t: 'box', x, y, w, h, s: s === undefined ? '' : show(s), c, r: 9, fs: 19, z: 1, ...o });
const txt = (k, x, y, s, c = '', fs = 13, o = {}) => ({ k, t: 'txt', x, y, s: show(s), c, fs, z: 2, ...o });
const line = (k, x1, y1, x2, y2, c = '', o = {}) => ({ k, t: 'line', x: x1, y: y1, x2, y2, c, cv: 0, z: 0, s: '', ...o });
const pickC = (c, i, v) => (typeof c === 'function' ? c(i, v) : c && c[i]) || '';
const titled = (w, label) => {
  if (!label) return w;
  w.p.forEach((q) => { q.y += 26; if (q.t === 'line') q.y2 += 26; });
  w.p.push(txt('ttl', 0, 10, label, 'ttl', 14));
  return { ...w, h: w.h + 26, w: Math.max(w.w, label.length * 8) };
};

/* ---------- widgets (সবগুলোর x কেন্দ্র = 0) ---------- */
function Arr(id, items, o = {}) {
  const n = items.length, p = [], N = Math.max(n, o.slots || 0, 1);
  const longest = Math.max(1, ...items.map((v) => show(v).length));
  const cw = o.cw || clamp(660 / N, 25, Math.max(50, longest * 11 + 14)), H = 46;
  const x = (i) => (i - (N - 1) / 2) * cw;
  let top = 0;
  if (o.bars) {
    const mx = Math.max(1, ...items.map(Number)); top = 120;
    items.forEach((v, i) => {
      const k = o.keys ? o.keys[i] : i, h = Math.max(4, (v / mx) * 112);
      if (o.fill) { const f = (o.fill[i] / mx) * 112; if (f) p.push(box('f' + i, x(i), 120 - h - f / 2 + 2, cw - 4, f, '', 'water', { r: 2 })); }
      p.push(box('b' + k, x(i), 122 - h / 2, cw - 8, h, '', 'bar ' + pickC(o.c, i, v), { r: 5 }));
    });
  }
  if (!n) p.push(box('empty', 0, H / 2, 120, H - 6, 'খালি', 'ghost', { fs: 15 }));
  if (o.win && o.win[1] >= o.win[0]) {
    const [l, r] = o.win; p.push(box('win', (x(l) + x(r)) / 2, top + H / 2, (r - l + 1) * cw + 6, H + 10, '', 'win', { z: 0, r: 13 }));
  }
  items.forEach((v, i) => {
    const k = o.keys ? o.keys[i] : i;
    p.push(box('c' + k, x(i), top + H / 2, cw - 4, H - 4, v, pickC(o.c, i, v), { fs: clamp((cw - 6) / Math.max(1, show(v).length) * 1.6, 9, 20) }));
    if (o.idx !== false) p.push(txt('i' + i, x(i), top + H + 10, o.il ? o.il[i] : i, 'idx', 12));
  });
  let h = top + H + (o.idx === false ? 4 : 20);
  if (o.p) {
    const rows = {}; let mr = 1;
    for (const [name, i] of Object.entries(o.p)) {
      if (i === null || i === undefined || !isFinite(i)) continue;
      const r = (rows[i] = (rows[i] || 0) + 1) - 1; mr = Math.max(mr, r + 1);
      const c = Object.keys(o.p).indexOf(name) % 4;
      p.push(box('p' + name, x(i), h + 13 + r * 25, Math.max(26, name.length * 10 + 12), 21, (r ? '' : '▲') + name, 'ptr p' + c, { fs: 13, r: 10, z: 2 }));
    }
    h += 26 * Math.max(mr, Object.keys(o.p).length > 1 ? 2 : 1);
  }
  return titled({ w: N * cw + 20, h, p, id }, o.label);
}
function Stk(id, items, o = {}) {
  const cap = Math.max(o.cap || 5, items.length), rh = 32, w = o.w || Math.max(84, ...items.map((s) => show(s).length * 11 + 24)), H = cap * rh + 8, p = [];
  p.push(line('l', -w / 2 - 5, 0, -w / 2 - 5, H, 'cup'), line('r', w / 2 + 5, 0, w / 2 + 5, H, 'cup'), line('b', -w / 2 - 5, H, w / 2 + 5, H, 'cup'));
  items.forEach((v, i) => p.push(box('s' + (o.keys ? o.keys[i] : i), 0, H - rh * i - rh / 2 - 2, w - 4, rh - 4, v, pickC(o.c, i, v) || (i === items.length - 1 ? 'a' : ''), { fs: 16, r: 7 })));
  if (!items.length) p.push(txt('e', 0, H / 2, 'খালি', 'idx', 14));
  return titled({ w: w + 30, h: H + 6, p, id }, o.label);
}
function Dict(id, entries, o = {}) {
  entries = entries instanceof Map ? [...entries] : entries instanceof Set ? [...entries].map((k) => [k]) : entries;
  const p = [], rows = [[]]; let rw = 0; const max = o.max || 560;
  entries.forEach(([k, v], i) => {
    const s = v === undefined ? show(k) : show(k) + ' → ' + show(v), w = Math.max(44, s.length * 9.6 + 20);
    if (rw + w + 8 > max && rw) { rows.push([]); rw = 0; }
    rows.at(-1).push({ k, v, s, w, i }); rw += w + 8;
  });
  let W = 140;
  rows.forEach((r, ri) => {
    const tot = r.reduce((a, q) => a + q.w + 8, -8); let x = -tot / 2; W = Math.max(W, tot);
    r.forEach((q) => { p.push(box('m' + show(q.k), x + q.w / 2, 18 + ri * 40, q.w, 32, q.s, pickC(o.c, q.k, q.v) || 'mapc', { fs: 15, r: 16 })); x += q.w + 8; });
  });
  if (!entries.length) p.push(box('empty', 0, 18, 110, 30, 'খালি', 'ghost', { fs: 14, r: 16 }));
  return titled({ w: W + 20, h: rows.length * 40 + 2, p, id }, o.label);
}
let _uid = 0;
const tnode = (val, left = null, right = null) => ({ val, left, right, k: 'n' + (++_uid) });
/* level-order array → tree: [1,2,3,null,4] */
function toTree(a) {
  if (!a.length || a[0] === null) return null;
  _uid = 0; const root = tnode(a[0]), q = [root]; let i = 1;
  while (q.length && i < a.length) {
    const n = q.shift();
    if (i < a.length) { if (a[i] !== null) q.push(n.left = tnode(a[i])); i++; }
    if (i < a.length) { if (a[i] !== null) q.push(n.right = tnode(a[i])); i++; }
  }
  return root;
}
const fromTree = (r) => { const o = []; let q = [r]; while (q.some(Boolean)) { const n = q.shift(); o.push(n ? n.val : null); if (n) q.push(n.left, n.right); } return o; };
function Tree(id, root, o = {}) {
  const p = []; let i = 0, md = 0; const all = [];
  (function go(n, d, par) { if (!n) return; go(n.left, d + 1, n); all.push({ n, d, i: i++, par }); md = Math.max(md, d); go(n.right, d + 1, n); })(root, 0, null);
  const gap = clamp(600 / Math.max(all.length, 1), 38, 62), pos = {};
  all.forEach((q) => pos[q.n.k] = [(q.i - (all.length - 1) / 2) * gap, 24 + q.d * 66]);
  all.forEach(({ n, par }) => {
    const [x, y] = pos[n.k];
    if (par) p.push(line('e' + n.k, pos[par.k][0], pos[par.k][1], x, y, 'edge ' + ((o.ec && o.ec(par, n)) || '')));
    p.push(box(n.k, x, y, 42, 42, n.val, pickC(o.c, n.k, n), { r: 21, fs: 17 }));
    const nt = o.note && (typeof o.note === 'function' ? o.note(n) : o.note[n.k]);
    if (nt !== undefined && nt !== null && nt !== '' && nt !== false) p.push(txt('t' + n.k, x, y + 31, nt, 'note', 12.5));
  });
  if (!all.length) p.push(box('empty', 0, 24, 110, 36, 'খালি ট্রি', 'ghost', { fs: 14 }));
  return titled({ w: Math.max(all.length * gap, 120), h: 24 + md * 66 + 44, p, id }, o.label);
}
/* যেকোনো সংখ্যক বাচ্চাওয়ালা গাছ: {k,t,ch:[],c,n} */
function NTree(id, root, o = {}) {
  const p = []; let leaf = 0, md = 0, mw = 34;
  (function m(n) { mw = Math.max(mw, show(n.t).length * 9 + 16); n.ch.forEach(m); })(root);
  const bw = o.bw || mw, gap = bw + (o.gap || 8), pos = new Map(), rowH = o.rowH || 62;
  (function go(n, d) { md = Math.max(md, d); if (!n.ch.length) { pos.set(n, [leaf++ * gap, d]); return; } n.ch.forEach((c) => go(c, d + 1)); pos.set(n, [(pos.get(n.ch[0])[0] + pos.get(n.ch.at(-1))[0]) / 2, d]); })(root, 0);
  const W = (leaf - 1) * gap, at = (n) => [pos.get(n)[0] - W / 2, 20 + pos.get(n)[1] * rowH];
  (function dr(n, par) {
    const [x, y] = at(n);
    if (par) p.push(line('e' + n.k, at(par)[0], at(par)[1], x, y, 'edge ' + (n.ec || ''), { s: n.el || '' }));
    p.push(box(n.k, x, y, bw, 34, n.t, n.c || '', { fs: Math.min(16, bw / Math.max(1, show(n.t).length) * 1.6), r: o.round ? 17 : 9 }));
    if (n.n !== undefined && n.n !== '') p.push(txt('t' + n.k, x, y + 27, n.n, 'note', 12.5));
    n.ch.forEach((c) => dr(c, n));
  })(root, null);
  return titled({ w: W + bw + 16, h: 20 + md * rowH + 40, p, id }, o.label);
}
function autoPos(n, edges, directed) {
  if (directed) {
    const lv = Array(n).fill(0); let ch = true, r = 0;
    while (ch && r++ <= n) { ch = false; for (const [u, v] of edges) if (lv[v] < lv[u] + 1) { lv[v] = lv[u] + 1; ch = true; } }
    if (r <= n) { const by = {}; lv.forEach((l, i) => (by[l] = by[l] || []).push(i)); const L = Math.max(...lv), skip = edges.some(([u, v]) => lv[v] - lv[u] > 1); return lv.map((l, i) => [(l - L / 2) * 125, (by[l].indexOf(i) - (by[l].length - 1) / 2) * 92 + (skip && by[l].length === 1 ? (l % 2 ? 55 : -55) : 0)]); }
  }
  return Array.from({ length: n }, (_, i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [Math.cos(a) * 175, Math.sin(a) * 92]; });
}
function Graph(id, g, o = {}) {
  const pos = g.pos || autoPos(g.n, g.edges, g.dir), ys = pos.map((q) => q[1]), y0 = Math.min(...ys), p = [];
  const Y = (i) => pos[i][1] - y0 + 26;
  g.edges.forEach(([u, v, w], i) => p.push(line('e' + i, pos[u][0], Y(u), pos[v][0], Y(v), 'edge ' + (pickC(o.ec, i, g.edges[i])), { ar: g.dir ? 23 : 0, s: w === undefined ? '' : show(w), cv: g.dir && g.edges.some(([a, b]) => a === v && b === u) ? 18 : 0 })));
  for (let i = 0; i < g.n; i++) {
    p.push(box('n' + i, pos[i][0], Y(i), 42, 42, g.names ? g.names[i] : i, pickC(o.c, i), { r: 21, fs: 17 }));
    const nt = o.note && (typeof o.note === 'function' ? o.note(i) : o.note[i]);
    if (nt !== undefined && nt !== '') p.push(txt('t' + i, pos[i][0], Y(i) + 32, nt, 'note', 13));
  }
  const xs = pos.map((q) => Math.abs(q[0]));
  return titled({ w: Math.max(...xs) * 2 + 80, h: Math.max(...ys) - y0 + 70, p, id }, o.label);
}
function Grid(id, m, o = {}) {
  const R = m.length, C = Math.max(...m.map((r) => r.length)), cs = o.cell || clamp(560 / (C + (o.rh ? 1 : 0)), 24, 46), p = [], ch = Math.min(cs, 42);
  const ox = o.rh ? cs / 2 : 0, oy = o.ch ? 24 : 0, x = (c) => (c - (C - 1) / 2) * cs + ox, y = (r) => oy + r * ch + ch / 2;
  if (o.ch) for (let c = 0; c < C; c++) p.push(txt('h' + c, x(c), 12, o.ch[c], 'head', 14));
  if (o.rh) for (let r = 0; r < R; r++) p.push(txt('v' + r, x(0) - cs / 2 - 14, y(r), o.rh[r], 'head', 14, { an: 'end' }));
  m.forEach((row, r) => row.forEach((v, c) => p.push(box((o.key ? o.key(r, c) : r + ',' + c), x(c), y(r), cs - 3, ch - 3, v, (o.c && o.c(r, c, v)) || '', { fs: clamp(cs / Math.max(1, show(v).length) * 1.3, 9, 18), r: 6 }))));
  return titled({ w: C * cs + (o.rh ? 2 * cs + 30 : 10), h: oy + R * ch + 6, p, id }, o.label);
}
/* linked list: nodes=[{k,v,next:k|null,row?,col?}], ptr={name:k|null} */
function List(id, nodes, o = {}) {
  const p = [], gap = clamp(660 / Math.max(nodes.length, 1), 58, 76), rows = Math.max(0, ...nodes.map((n) => n.row || 0)) + 1;
  const cols = Math.max(...nodes.map((n, i) => n.col ?? i)) + 1, X = {}, Yy = {}, rowH = 112;
  nodes.forEach((n, i) => { X[n.k] = ((n.col ?? i) - (cols - 1) / 2) * gap; Yy[n.k] = 58 + (n.row || 0) * rowH; });
  nodes.forEach((n, i) => {
    const x = X[n.k], y = Yy[n.k];
    p.push(box('n' + n.k, x, y, 40, 38, n.v, pickC(o.c, n.k, n), { r: 12, fs: 17 }));
    if (n.next == null) { if (!n.hide) p.push(txt('z' + n.k, x + (n.back ? -gap / 2 : gap / 2), y, '∅', 'nul', 15)); }
    else {
      const x2 = X[n.next], y2 = Yy[n.next], far = y === y2 && Math.abs(x2 - x) > gap * 1.2;
      p.push(line('a' + n.k, x, y, x2, y2, 'next ' + ((o.ec && o.ec(n)) || (x2 < x ? 'rev' : '')), { ar: 22, st: 21, cv: far ? (x2 < x ? 46 : -46) : 0 }));
    }
  });
  const rc = {};
  for (const [name, k] of Object.entries(o.p || {})) {
    const c = Object.keys(o.p).indexOf(name) % 4;
    const at = k == null || X[k] === undefined ? [cols / 2 * gap + 14, 58] : [X[k], Yy[k]], key = at.join(), r = (rc[key] = (rc[key] || 0) + 1) - 1;
    p.push(box('p' + name, at[0], at[1] + 34 + r * 23, name.length * 9 + 16, 20, (r ? '' : '▲') + name + (k == null ? '=∅' : ''), 'ptr p' + c, { fs: 12.5, r: 10, z: 2, w: name.length * 9 + (k == null ? 40 : 20) }));
  }
  return titled({ w: (cols + 1) * gap + 30, h: 58 + (rows - 1) * rowH + 44 + 23 * Math.max(1, Object.keys(o.p || {}).length - 1), p, id }, o.label);
}
function Iv(id, ivs, o = {}) {
  const lo = o.lo ?? Math.min(...ivs.map((v) => v[0])), hi = o.hi ?? Math.max(...ivs.map((v) => v[1])), W = 520, sx = (t) => ((t - lo) / Math.max(1, hi - lo) - 0.5) * W, p = [], H = ivs.length * 34;
  ivs.forEach(([s, e], i) => {
    const k = o.keys ? o.keys[i] : i;
    p.push(box('v' + k, (sx(s) + sx(e)) / 2, i * 34 + 17, Math.max(22, sx(e) - sx(s)), 27, `${s}–${e}`, pickC(o.c, i, ivs[i]) || 'a', { fs: 14, r: 8 }));
  });
  p.push(line('ax', -W / 2 - 8, H + 6, W / 2 + 8, H + 6, 'cup'));
  const t = [...new Set([lo, hi, ...(o.ticks || ivs.flat())])].sort((a, b) => a - b); let last = -999;
  t.forEach((v) => { if (sx(v) - last > 18) { p.push(txt('k' + v, sx(v), H + 19, v, 'idx', 12)); last = sx(v); } });
  if (o.at !== undefined && isFinite(o.at)) p.push(line('sweep', sx(clamp(o.at, lo, hi)), -4, sx(clamp(o.at, lo, hi)), H + 8, 'sweep', { z: 2 }));
  return titled({ w: W + 40, h: H + 30, p, id }, o.label);
}
function Calls(id, fr, o = {}) {
  const cap = Math.max(o.cap || 4, fr.length), p = [], rh = 33, w = o.w || Math.max(150, ...fr.map((s) => show(s.t ?? s).length * 9.5 + 24)), H = cap * rh + 6;
  p.push(line('b', -w / 2 - 6, H, w / 2 + 6, H, 'cup'));
  fr.forEach((f, i) => p.push(box('f' + i, 0, H - i * rh - rh / 2 - 2, w, rh - 4, f.t ?? f, f.c || (i === fr.length - 1 ? 'on' : 'dimb'), { fs: 15, r: 7 })));
  return titled({ w: w + 20, h: H + 6, p, id }, o.label ?? 'Call stack (জমে থাকা কাজ)');
}
/* সময়ের দাগ: rows=[{n:'নাম',ev:[{t,s,c}]}] */
function Time(id, rows, o) {
  const W = 480, sx = (t) => (t / o.max - 0.5) * W + 40, p = [];
  rows.forEach((r, i) => {
    const y = 24 + i * 52; p.push(line('r' + i, sx(0), y, sx(o.max), y, 'cup'), txt('n' + i, sx(0) - 24, y, r.n, 'head', 13, { an: 'end' }));
    r.ev.forEach((e, j) => { if (e.to !== undefined) p.push(box('w' + i + (e.k ?? j), (sx(e.t) + sx(e.to)) / 2, y, sx(e.to) - sx(e.t), 22, e.s, e.c || 'win', { r: 6, fs: clamp(((sx(e.to) - sx(e.t)) / Math.max(1, show(e.s).length)) * 1.8, 8, 12) })); else p.push(box('x' + i + (e.k ?? j), sx(e.t), y, 30, 30, e.s, e.c || 'a', { r: 15, fs: 14 })); });
  });
  const H = rows.length * 52; for (let t = 0; t <= o.max; t += o.tick || 100) p.push(txt('k' + t, sx(t), H + 8, t, 'idx', 11));
  p.push(line('now', sx(o.now), 0, sx(o.now), H, 'sweep', { z: 2 }));
  return titled({ w: W + 220, h: H + 22, p, id }, o.label);
}
const Txt = (id, s, c = 'say', fs = 20) => ({ id, w: show(s).length * fs * 0.62, h: fs + 16, p: [txt('t', 0, fs / 2 + 6, s, c, fs)] });
function Row(...ws) {
  ws = ws.filter(Boolean); const gap = 26, W = ws.reduce((a, w) => a + w.w + gap, -gap), H = Math.max(...ws.map((w) => w.h)); let x = -W / 2; const p = [];
  ws.forEach((w) => { const cx = x + w.w / 2, dy = H - w.h; w.p.forEach((q) => p.push({ ...q, k: w.id + '/' + q.k, x: q.x + cx, y: q.y + dy, ...(q.t === 'line' ? { x2: q.x2 + cx, y2: q.y2 + dy } : {}) })); x += w.w + gap; });
  return { w: W, h: H, p, id: '' };
}

/* ---------- Tracer ---------- */
const MAX_STEPS = 700;
class Tracer {
  constructor() { this.steps = []; this._v = () => ({}); this._w = () => []; this._ask = null; }
  show(vars, view) { this._v = vars; this._w = view; }
  /* পরের ধাপ দেখানোর আগে একটা প্রশ্ন: ask('প্রশ্ন', ['ক','খ'], সঠিক index) */
  ask(q, opts, a) { this._ask = { q, opts, a }; }
  s(tag, msg) {
    if (this.steps.length >= MAX_STEPS) throw new Error('ইনপুট অনেক বড়, একটু ছোট করে দাও।');
    const ws = this._w().filter(Boolean), prims = []; let y = 0, W = 0;
    ws.forEach((w) => { w.p.forEach((q) => prims.push({ ...q, k: w.id + '/' + q.k, y: q.y + y, ...(q.t === 'line' ? { y2: q.y2 + y } : {}) })); y += w.h + 16; W = Math.max(W, w.w); });
    const vars = Object.entries(this._v()).filter(([, v]) => v !== undefined).map(([k, v]) => [k, show(v)]);
    this.steps.push({ tag, msg, vars, prims, w: W, h: y, ask: this._ask }); this._ask = null;
  }
}

/* ---------- Stage (SVG) ---------- */
const NS = 'http://www.w3.org/2000/svg', NUM = ['x', 'y', 'w', 'h', 'x2', 'y2', 'r', 'cv'];
class Stage {
  constructor(svg) {
    this.svg = svg; svg.innerHTML = ''; this.m = new Map(); this.L = [0, 1, 2].map(() => svg.appendChild(document.createElementNS(NS, 'g'))); this.raf = 0;
  }
  size(steps) {
    const W = Math.max(400, ...steps.map((s) => s.w)) + 24, H = Math.max(190, ...steps.map((s) => s.h)) + 12;
    this.svg.setAttribute('viewBox', `${-W / 2} -8 ${W} ${H}`); this.svg.style.aspectRatio = `${W}/${H}`;
  }
  mk(q) {
    const g = document.createElementNS(NS, 'g'), e = { g }; g.dataset.k = q.k;
    if (q.t === 'box') { e.r = g.appendChild(document.createElementNS(NS, 'rect')); }
    if (q.t === 'line') { e.l = g.appendChild(document.createElementNS(NS, 'path')); e.a = g.appendChild(document.createElementNS(NS, 'path')); e.a.setAttribute('class', 'head'); }
    e.t = g.appendChild(document.createElementNS(NS, 'text'));
    e.t.setAttribute('dy', '.35em'); this.L[q.z].appendChild(g); return e;
  }
  go(prims, ms) {
    cancelAnimationFrame(this.raf); const seen = new Set();
    for (const q of prims) {
      const k = q.t + q.k; seen.add(k); let e = this.m.get(k);
      if (!e) { e = this.mk(q); e.cur = { ...q, o: 0, sc: 0.5 }; this.m.set(k, e); }
      e.from = { ...e.cur }; e.to = { ...q, o: 1, sc: 1 }; e.dead = false;
      e.g.setAttribute('class', q.t + ' ' + q.c); if (e.s !== q.s) { e.t.textContent = q.s; if (e.s !== undefined && q.t === 'box' && ms) { e.pp = !e.pp; e.g.classList.add(e.pp ? 'pop' : 'pop2'); } e.s = q.s; }
      if (e.r) e.r.style.fill = q.bg || ''; e.t.style.fill = q.fg || '';
      e.t.setAttribute('font-size', q.fs || 13); e.t.setAttribute('text-anchor', q.an || 'middle');
    }
    for (const [k, e] of this.m) if (!seen.has(k)) { e.from = { ...e.cur }; e.to = { ...e.cur, o: 0, sc: 0.5 }; e.dead = true; }
    const t0 = performance.now(), tick = (now) => {
      const u = ms ? clamp((now - t0) / ms, 0, 1) : 1, f = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      for (const [k, e] of this.m) {
        const c = (e.cur = { ...e.to });
        for (const a of NUM) if (e.to[a] !== undefined) c[a] = e.from[a] + (e.to[a] - e.from[a]) * f;
        c.o = e.from.o + (e.to.o - e.from.o) * f; c.sc = e.from.sc + (e.to.sc - e.from.sc) * f; this.draw(e, c);
        if (u === 1 && e.dead) { e.g.remove(); this.m.delete(k); }
      }
      if (u < 1) this.raf = requestAnimationFrame(tick);
    };
    ms ? (this.raf = requestAnimationFrame(tick)) : tick(0);
  }
  draw(e, c) {
    e.g.setAttribute('opacity', c.o);
    if (c.t === 'line') {
      const dx = c.x2 - c.x, dy = c.y2 - c.y, d = Math.hypot(dx, dy) || 1, mx = (c.x + c.x2) / 2 - (dy / d) * c.cv * 2, my = (c.y + c.y2) / 2 + (dx / d) * c.cv * 2;
      const a1 = Math.atan2(my - c.y, mx - c.x), a2 = Math.atan2(c.y2 - my, c.x2 - mx), st = c.st || 0, en = c.ar || 0;
      const ex = c.x2 - Math.cos(a2) * en, ey = c.y2 - Math.sin(a2) * en;
      e.l.setAttribute('d', `M${c.x + Math.cos(a1) * st} ${c.y + Math.sin(a1) * st}Q${mx} ${my} ${ex} ${ey}`);
      e.a.setAttribute('d', en ? `M${ex} ${ey}l${-10 * Math.cos(a2 - 0.45)} ${-10 * Math.sin(a2 - 0.45)}L${ex - 10 * Math.cos(a2 + 0.45)} ${ey - 10 * Math.sin(a2 + 0.45)}Z` : '');
      e.t.setAttribute('x', (c.x + c.x2) / 2 - (dy / d) * c.cv); e.t.setAttribute('y', (c.y + c.y2) / 2 + (dx / d) * c.cv - 9); return;
    }
    e.g.setAttribute('transform', `translate(${c.x} ${c.y}) scale(${c.sc})`);
    if (e.r) { const w = Math.max(0, c.w), h = Math.max(0, c.h); e.r.setAttribute('x', -w / 2); e.r.setAttribute('y', -h / 2); e.r.setAttribute('width', w); e.r.setAttribute('height', h); e.r.setAttribute('rx', Math.min(c.r, w / 2, h / 2)); }
  }
}
if (typeof module !== 'undefined') module.exports = { DS, D, Tracer, toTree, fromTree, tnode, show };
