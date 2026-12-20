/* fe-kit.js — ফ্রন্টএন্ড বইয়ের জন্য বাড়তি widget
 * F('id', {...}) : D() এর মতোই, শুধু book = 'fe'
 *   run: true  → code সত্যিই চালালে console এ যা আসে, go() ঠিক সেটাই ফেরত দেয়
 *   code       → লেখা, অথবা (input) => লেখা (অপশন বদলালে কোডও বদলায়)
 *   say        → ইন্টারভিউতে এক লাইনে বলার মতো উত্তর
 */
const F = (id, o) => D('fe-' + id, { book: 'fe', in: {}, ...o });
const bx = (k, x, y, w, h, s, c = '', o = {}) => box(k, x, y, w, h, s, c, { ...o, fs: Math.min(o.fs || 16, ((w - 8) / Math.max(1, show(s).length)) * 1.8) });
const ar = (k, x1, y1, x2, y2, c = '', o = {}) => line(k, x1, y1, x2, y2, c, { ar: 3, ...o });
const Sc = (id, w, h, p, label) => titled({ id, w, h, p: p.flat(Infinity).filter(Boolean) }, label);

/* object বাক্স: rows = [['key','value','রঙ'], ...], y = উপরের কিনারা */
function ob(k, x, y, name, rows, o = {}) {
  const w = o.w || 150, rh = 30, h = 32 + Math.max(rows.length, o.min || 0) * rh;
  return [box(k, x, y + h / 2, w, h, '', 'frame ' + (o.c || ''), { z: 0, r: 12 }), txt(k + 't', x, y + 16, name, 'ttl', 14),
    ...rows.map(([a, b, c], i) => bx(k + '.' + (a || i), x, y + 32 + i * rh + 12, w - 12, 26, b === undefined ? a : a + ': ' + show(b), c || '', { fs: 14.5, r: 7 }))];
}
/* console: প্রতিটা আউটপুট একটা চিপ */
function Con(log, o = {}) {
  const p = [], rows = [[]]; let rw = 0, W = 180;
  log.forEach((s, i) => { const w = Math.max(36, show(s).length * 8.6 + 20); if (rw + w > 560 && rw) { rows.push([]); rw = 0; } rows.at(-1).push([s, w, i]); rw += w + 6; });
  rows.forEach((r, q) => { const t = r.reduce((a, z) => a + z[1] + 6, -6); let x = -t / 2; W = Math.max(W, t); r.forEach(([s, w, i]) => { p.push(box('l' + i, x + w / 2, 18 + q * 36, w, 30, s, /^❌|Error/.test(s) ? 'no' : i === log.length - 1 ? 'on' : 'ok', { fs: 15, r: 7 })); x += w + 6; }); });
  if (!log.length) p.push(txt('e', 0, 18, '…', 'idx', 18));
  return titled({ id: 'con', w: W + 20, h: Math.max(rows.length, o.rows || 1) * 36 + 4, p }, o.label || '🖥️ Console');
}
/* স্টেশন ধরে ধরে প্যাকেট যায় */
function Flow(id, st, at, pk, o = {}) {
  const n = st.length, sp = Math.min(o.sp || 132, 680 / n), x = (i) => (i - (n - 1) / 2) * sp, p = [];
  st.forEach((s, i) => { if (i) p.push(ar('a' + i, x(i - 1) + sp / 2 - 9, 74, x(i) - sp / 2 + 7, 74, i <= at ? 'good' : '')); p.push(bx('s' + i, x(i), 74, sp - 22, 46, s, (o.c && o.c[i]) || (i === at ? 'on' : i < at ? 'ok' : ''), { fs: 15 })); });
  if (pk !== undefined && pk !== null && at >= 0) { const w = Math.max(44, show(pk).length * 8.4 + 18); p.push(box('pk', x(at), 24, w, 30, pk, o.pc || 'b', { fs: 14, r: 15, z: 2 })); }
  return titled({ id, w: n * sp + 40, h: 102, p }, o.label);
}
/* উপর-নিচে সারি */
function Rows(id, items, o = {}) {
  const w = o.w || Math.max(150, ...items.map((q) => show(q.s ?? q).length * 8 + 26)), p = [];
  items.forEach((q, i) => p.push(bx('r' + (q.k ?? i), 0, i * 34 + 17, w, 29, q.s ?? q, q.c || '', { fs: 14.5, r: 7 })));
  if (!items.length) p.push(box('e', 0, 17, Math.min(w, 110), 28, 'খালি', 'ghost', { fs: 13 }));
  return titled({ id, w: w + 10, h: Math.max(items.length, o.min || 1) * 34 + 4, p }, o.label);
}
/* ব্রাউজারের জানালা: ভেতরে যেকোনো জায়গায় বাক্স, (0,0) = উপরের বাম কোণ */
function Win(id, w, h, items, label) {
  const p = [box('f', 0, h / 2 + 12, w, h + 24, '', 'frame', { z: 0, r: 10 }), ...['no', 'on', 'ok'].map((c, i) => box('d' + i, -w / 2 + 14 + i * 14, 12, 8, 8, '', c, { r: 4, z: 0 }))];
  items.filter(Boolean).forEach((q) => p.push(bx(q.k, -w / 2 + q.x + q.w / 2, 24 + q.y + q.h / 2, q.w, q.h, q.s ?? '', q.c || '', { r: q.r ?? 6, fs: q.fs || 14, z: q.z ?? 1 })));
  return titled({ id, w: w + 10, h: h + 28, p }, label);
}
/* event loop এর মঞ্চ */
function loopKit(T, o = {}) {
  const s = { stack: [], web: [], micro: [], macro: [], log: [] };
  const col = (id, x, name, arr, c, n = 3) => [box(id, x, 78, 148, 124, '', 'frame', { z: 0, r: 12 }), txt(id + 't', x, 28, name, 'ttl', 13), ...arr.map((v, i) => bx(id + v, x, (id === 'st' ? 124 - i * 30 : 52 + i * 30), 134, 26, v, c, { fs: 14, r: 7 })), arr.length ? null : txt(id + 'e', x, 84, 'খালি', 'idx', 13)];
  T.show(() => ({}), () => [Sc('loop', 660, 146, [col('st', -244, 'Call Stack', s.stack, 'on'), col('wb', -81, 'Web API ⏱️', s.web, 'b'), col('mi', 81, 'Microtask 👑', s.micro, 'ok'), col('ma', 244, 'Macrotask 🎫', s.macro, 'a')]), Con(s.log, { rows: o.rows || 1 })]);
  return s;
}
/* React component গাছ: defs = {name:[children]} */
const compTree = (defs, root) => { const m = {}; const f = (n, k) => (m[k] = { k, t: n, ch: (defs[n] || []).map((c) => f(c, k + '/' + c)), c: '', n: '' }); const r = f(root, root); r.all = () => Object.values(m); r.get = (n) => Object.values(m).find((q) => q.t === n); return r; };
