/* sql.js — ছোট্ট SQL ইঞ্জিন (MySQL এর মতো) + টেবিলের ছবি
 * Q('id', { sql:`...` , n:{where:'বাড়তি কথা'} })  → query সত্যিই চলে, প্রতিটা ধাপ ছবি হয়
 * Q('id', { code, go })                            → শুধু ধারণা দেখানোর অ্যানিমেশন
 * পারে: SELECT, JOIN, GROUP BY, HAVING, window, CTE (recursive ও), subquery, UNION/INTERSECT/EXCEPT,
 *       INSERT (upsert ও), UPDATE, DELETE, TRUNCATE, CREATE TABLE/VIEW, ALTER ADD, DROP, transaction
 */
const Q = (id, o) => D('sql-' + id, { book: 'sql', lang: 'sql', in: o.sql ? { sql: o.sql.trim() } : {}, ...o, ...(o.sql ? { isSql: true, go(T, { sql }) { return sqlRun(sql, T, o); }, code: ({ sql }) => sql.split('\n').map((l, i) => l + ' //@L' + i).join('\n') } : {}) });

/* ---------- অনুশীলনের ডেটা ---------- */
const tbl = (cols, rows, o = {}) => ({ cols: cols.split(' '), rows: rows.map((d, i) => ({ k: 'r' + i, d })), pk: 'id', nn: [], uq: [], fk: {}, ck: [], def: {}, ...o });
const sqlDB = () => ({
  customers: tbl('id name city phone', [[1, 'Rahim', 'Dhaka', '01711'], [2, 'Karim', 'Chattogram', null], [3, 'Nusrat', 'Dhaka', '01811'], [4, 'Tanvir', 'Sylhet', '01911'], [5, 'Farhana', 'Khulna', null], [6, 'Mim', null, '01511']], { nn: ['name'], uq: ['phone'] }),
  products: tbl('id name category price stock', [[1, 'iPhone 15', 'Phone', 125000, 10], [2, 'Redmi', 'Phone', 28000, 40], [3, 'MacBook', 'Laptop', 165000, 5], [4, 'IdeaPad', 'Laptop', 65000, 0], [5, 'Clean Code', 'Book', 1800, 50], [6, 'DDIA', 'Book', 3500, 20], [7, 'Cat Food', 'Pet', 1200, 100], [8, 'Dog Leash', 'Pet', 650, 0]], { nn: ['name', 'price'], ck: ['price >= 0', 'stock >= 0'], def: { stock: 0 } }),
  orders: tbl('id customer_id amount status order_date', [[1, 1, 125000, 'delivered', '2025-08-01'], [2, 3, 4200, 'paid', '2025-08-20'], [3, 1, 3600, 'delivered', '2025-09-12'], [4, 2, 28000, 'delivered', '2025-09-15'], [5, 4, 65000, 'cancelled', '2025-10-02'], [6, 3, 1200, 'pending', '2025-10-15'], [7, 2, 3500, 'paid', '2025-11-03']], { nn: ['customer_id'], fk: { customer_id: ['customers', 'RESTRICT'] }, def: { status: 'pending' } }),
  order_items: tbl('order_id product_id qty', [[1, 1, 1], [2, 7, 2], [2, 5, 1], [3, 5, 2], [4, 2, 1], [5, 4, 1], [6, 7, 1], [7, 6, 1]], { pk: null, fk: { order_id: ['orders', 'CASCADE'], product_id: ['products', 'RESTRICT'] } }),
  employees: tbl('id name dept salary manager_id', [[1, 'Ayesha', 'Tech', 250000, null], [2, 'Rafiq', 'Tech', 180000, 1], [3, 'Sumaiya', 'Tech', 120000, 2], [4, 'Habib', 'Tech', 95000, 2], [5, 'Nadia', 'Sales', 140000, 1], [6, 'Riya', 'Sales', 60000, 5], [7, 'Lamia', 'Sales', 60000, 5]], { fk: { manager_id: ['employees', 'RESTRICT'] } }),
});

/* ---------- লেখা → টোকেন → গাছ ---------- */
const SQL_RES = new Set('SELECT FROM WHERE GROUP HAVING ORDER LIMIT OFFSET JOIN INNER LEFT RIGHT CROSS ON AS AND OR NOT IN IS LIKE BETWEEN UNION INTERSECT EXCEPT ALL DISTINCT CASE WHEN THEN ELSE END EXISTS WITH SET VALUES USING BY ASC DESC OUTER OVER ROWS'.split(' '));
const sErr = (m) => { throw new Error(m); };
function sqlTok(s) {
  const out = [], re = /(\s+|--[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|(\d+(?:\.\d+)?)|'((?:[^']|'')*)'|"((?:[^"]|"")*)"|`([^`]+)`|([A-Za-z_\u0980-\u09FF][\w\u0980-\u09FF]*)|(->>|->|<=>|<>|!=|<=|>=|\|\||[-+*\/%=<>(),.;])/y;
  let line = 0;
  while (re.lastIndex < s.length) {
    const at = re.lastIndex, m = re.exec(s); if (!m) sErr(`“${s.slice(at, at + 8)}” বুঝতে পারলাম না। উদ্ধৃতি চিহ্ন (') ঠিক আছে?`);
    const ln = line; line += (m[0].match(/\n/g) || []).length; if (m[1]) continue;
    out.push(m[2] !== undefined ? { t: 'num', v: +m[2], ln } : m[3] !== undefined || m[4] !== undefined ? { t: 'str', v: (m[3] ?? m[4]).replace(/''/g, "'"), ln } : m[5] ? { t: 'id', v: m[5], ln, q: 1 } : m[6] ? { t: 'id', v: m[6], ln } : { t: 'op', v: m[7], ln });
  }
  return out;
}
function sqlParse(text) {
  const T = sqlTok(text); let p = 0;
  const pk = (o = 0) => T[p + o], ln = () => (pk() || T.at(-1) || { ln: 0 }).ln;
  const is = (w, o = 0) => { const t = pk(o); return !!t && !t.q && (t.t === 'op' ? t.v === w : t.t === 'id' && t.v.toUpperCase() === w); };
  const eat = (...ws) => ws.every((w, i) => is(w, i)) && (p += ws.length, true);
  const need = (...ws) => eat(...ws) || sErr(`এখানে ${ws.join(' ')} থাকার কথা ছিল${pk() ? `, কিন্তু পেলাম “${pk().v}”` : ', কিন্তু query শেষ হয়ে গেছে'} (লাইন ${bn(ln() + 1)})।`);
  const name = () => { const t = pk(); if (!t || t.t !== 'id' || (!t.q && SQL_RES.has(t.v.toUpperCase()))) sErr(`এখানে একটা নাম থাকার কথা ছিল${t ? `, কিন্তু পেলাম “${t.v}”` : ''} (লাইন ${bn(ln() + 1)})।`); p++; return t.v; };
  const list = (f) => { const a = [f()]; while (eat(',')) a.push(f()); return a; };
  const expr = () => { let a = and(); while (eat('OR')) a = { k: 'or', a, b: and() }; return a; };
  const and = () => { let a = not(); while (eat('AND')) a = { k: 'and', a, b: not() }; return a; };
  const not = () => eat('NOT') ? { k: 'not', a: not() } : cmp();
  const cmp = () => {
    let a = add();
    for (;;) {
      const t = pk(); if (!t) return a;
      if (t.t === 'op' && ['=', '<>', '!=', '<', '>', '<=', '>=', '<=>'].includes(t.v)) { p++; a = { k: 'cmp', op: t.v === '!=' ? '<>' : t.v, a, b: add() }; continue; }
      if (eat('IS', 'NOT', 'NULL')) { a = { k: 'isnull', a, n: 1 }; continue; } if (eat('IS', 'NULL')) { a = { k: 'isnull', a }; continue; }
      const n = is('NOT') && (is('IN', 1) || is('LIKE', 1) || is('BETWEEN', 1)) ? (p++, 1) : 0;
      if (eat('IN')) { need('('); const q = is('SELECT') || is('WITH') ? query() : null, l = q ? null : list(expr); need(')'); a = { k: 'in', a, q, l, n }; continue; }
      if (eat('LIKE')) { a = { k: 'like', a, b: add(), n }; continue; }
      if (eat('BETWEEN')) { const lo = add(); need('AND'); a = { k: 'between', a, lo, hi: add(), n }; continue; }
      return a;
    }
  };
  const bin = (f, ops) => () => { let a = f(); while (pk()?.t === 'op' && ops.includes(pk().v)) { const op = T[p++].v; a = { k: 'bin', op, a, b: f() }; } return a; };
  const una = () => { if (eat('-')) { const a = una(); return a.k === 'lit' ? { k: 'lit', v: -a.v } : { k: 'bin', op: '-', a: { k: 'lit', v: 0 }, b: a }; } let a = prim(); while (is('->>') || is('->')) { const op = T[p++].v; a = { k: 'json', a, path: T[p++].v, un: op === '->>' }; } return a; };
  const mul = bin(una, ['*', '/', '%']), add = bin(mul, ['+', '-']);
  const prim = () => {
    const t = pk() || sErr('query টা অসম্পূর্ণ, শেষে কিছু একটা বাকি আছে।');
    if (t.t === 'num' || t.t === 'str') { p++; return { k: 'lit', v: t.v }; }
    if (eat('(')) { const e = is('SELECT') || is('WITH') ? { k: 'sub', q: query() } : expr(); need(')'); return e; }
    if (eat('*')) return { k: 'star' };
    if (eat('NULL')) return { k: 'lit', v: null }; if (eat('TRUE')) return { k: 'lit', v: 1 }; if (eat('FALSE')) return { k: 'lit', v: 0 };
    if (eat('EXISTS')) { need('('); const q = query(); need(')'); return { k: 'exists', q }; }
    if (eat('CASE')) { const s = is('WHEN') ? null : expr(), w = []; while (eat('WHEN')) { const c = expr(); need('THEN'); w.push([s ? { k: 'cmp', op: '=', a: s, b: c } : c, expr()]); } const el = eat('ELSE') ? expr() : null; need('END'); return { k: 'case', w, el }; }
    if (t.t === 'id' && is('(', 1) && !(SQL_RES.has(t.v.toUpperCase()) && !['LEFT', 'RIGHT'].includes(t.v.toUpperCase()))) {
      p += 2; const f = { k: 'fn', f: t.v.toUpperCase(), a: [], ln: t.ln }; f.d = eat('DISTINCT');
      if (!is(')')) { f.a = list(expr); if (f.f === 'CAST') { need('AS'); f.a.push({ k: 'lit', v: T[p].v.toUpperCase() }); let d = 0; while (d || !is(')')) { if (is('(')) d++; if (is(')')) d--; p++; } } if (eat('ORDER', 'BY')) f.o = order(); if (eat('SEPARATOR')) f.sep = T[p++].v; } need(')');
      if (eat('OVER')) { need('('); f.w = { part: eat('PARTITION', 'BY') ? list(expr) : [], o: eat('ORDER', 'BY') ? order() : [] }; if (eat('ROWS')) { const b = eat('BETWEEN'); f.w.n = eat('UNBOUNDED') ? Infinity : T[p++].v; need('PRECEDING'); if (b) need('AND', 'CURRENT', 'ROW'); f.w.rows = 1; } need(')'); f.ln = T[p - 1].ln; }
      return f;
    }
    if (eat('DATE') && pk()?.t === 'str') return { k: 'lit', v: T[p++].v };
    const a = name(); if (eat('.')) { if (eat('*')) return { k: 'star', t: a }; return { k: 'col', t: a, c: name() }; } return { k: 'col', c: a };
  };
  const order = () => list(() => { const e = expr(); return { e, desc: eat('DESC') || (eat('ASC'), false) }; });
  const src = () => { let s; if (eat('(')) { s = { q: query() }; need(')'); } else s = { name: name() }; if (eat('AS') || (pk()?.t === 'id' && !SQL_RES.has(pk().v.toUpperCase()))) s.as = name(); s.as ||= s.name || sErr('FROM এর ভেতরের query র একটা নাম (alias) দিতে হবে।'); return s; };
  const core = () => {
    const q = { k: 'select', ln: { select: ln() } }; need('SELECT'); q.distinct = eat('DISTINCT');
    q.items = list(() => { const L = ln(), p0 = p, e = expr(), raw = T.slice(p0, p).map((x) => x.t === 'str' ? `'${x.v}'` : x.v).join(' ').replace(/ ?([().]) ?/g, '$1').replace(/ ,/g, ','); let as = null; if (eat('AS') || (pk()?.t === 'id' && !SQL_RES.has(pk().v.toUpperCase())) || pk()?.t === 'str') as = pk().t === 'str' ? T[p++].v : name(); return { e, as, raw, ln: L }; });
    const at = (k) => { q.ln[k] = ln(); };
    at('from'); if (eat('FROM')) {
      q.from = src(); q.joins = [];
      for (;;) {
        const L = ln(); let ty = eat(',') || eat('CROSS', 'JOIN') ? 'CROSS' : eat('LEFT', 'OUTER', 'JOIN') || eat('LEFT', 'JOIN') ? 'LEFT' : eat('RIGHT', 'OUTER', 'JOIN') || eat('RIGHT', 'JOIN') ? 'RIGHT' : eat('INNER', 'JOIN') || eat('JOIN') ? 'INNER' : null;
        if (!ty) break; const s = src(), j = { ty, s, ln: L }; if (eat('ON')) j.on = expr(); else if (eat('USING')) { need('('); j.us = name(); need(')'); } else if (ty !== 'CROSS') sErr('JOIN এর পরে ON দিয়ে বলতে হবে কীসের সাথে কী মিলবে।'); q.joins.push(j);
      }
    }
    at('where'); if (eat('WHERE')) q.where = expr();
    at('group'); if (eat('GROUP', 'BY')) q.group = list(expr);
    at('having'); if (eat('HAVING')) q.having = expr();
    return q;
  };
  const tail = (q) => { q.ln ||= {}; q.ln.order = ln(); if (eat('ORDER', 'BY')) q.order = order(); q.ln.limit = ln(); if (eat('LIMIT')) { const a = expr(); if (eat(',')) { q.offset = a; q.limit = expr(); } else { q.limit = a; if (eat('OFFSET')) q.offset = expr(); } } return q; };
  const query = () => {
    let w = null, rec = false; if (eat('WITH')) { rec = eat('RECURSIVE'); w = list(() => { const L = ln(), n = name(); let c = null; if (eat('(')) { c = list(name); need(')'); } need('AS', '('); const q = query(); need(')'); return { n, c, q, ln: L }; }); }
    const one = () => { if (eat('(')) { const q = query(); need(')'); return q; } return core(); };
    let q = one(); const parts = [{ q }];
    for (;;) { const L = ln(), op = ['UNION', 'INTERSECT', 'EXCEPT'].find((x) => eat(x)); if (!op) break; const all = eat('ALL'); parts.push({ op, all, q: one(), ln: L }); }
    if (parts.length > 1) q = { k: 'set', parts }; tail(q); if (w) { q.with = w; q.rec = rec; } return q;
  };
  const type = () => { name(); if (eat('(')) { while (!eat(')')) p++; } eat('UNSIGNED'); };
  const colDef = () => { const c = { c: name() }; type(); for (;;) { if (eat('PRIMARY', 'KEY')) c.pk = 1; else if (eat('NOT', 'NULL')) c.nn = 1; else if (eat('NULL') || eat('AUTO_INCREMENT')) ; else if (eat('UNIQUE')) c.uq = 1; else if (eat('DEFAULT')) c.def = una(); else if (eat('CHECK')) { need('('); const a = p; expr(); c.ck = T.slice(a, p).map((x) => x.t === 'str' ? `'${x.v}'` : x.v).join(' '); need(')'); } else if (eat('REFERENCES')) { c.ref = [name(), 'RESTRICT']; need('('); name(); need(')'); if (eat('ON', 'DELETE')) c.ref[1] = eat('CASCADE') ? 'CASCADE' : eat('SET', 'NULL') ? 'SET NULL' : (p++, 'RESTRICT'); } else return c; } };
  const stmt = () => {
    const L = ln();
    if (is('SELECT') || is('WITH') || is('(')) return { ...query(), L };
    if (eat('INSERT')) { eat('INTO'); const s = { k: 'insert', t: name(), L }; if (eat('(')) { s.cols = list(name); need(')'); } if (is('SELECT')) s.q = query(); else { need('VALUES'); s.rows = list(() => { const l = ln(); need('('); const r = list(expr); need(')'); r.ln = l; return r; }); } if (eat('AS')) s.as = name(); s.up = ln(); if (eat('ON', 'DUPLICATE', 'KEY', 'UPDATE')) s.dup = list(() => { const c = name(); need('='); return [c, expr()]; }); return s; }
    if (eat('UPDATE')) { const s = { k: 'update', t: name(), L }; s.sl = ln(); need('SET'); s.set = list(() => { const c = name(); need('='); return [c, expr()]; }); s.wl = ln(); if (eat('WHERE')) s.where = expr(); return s; }
    if (eat('DELETE')) { need('FROM'); const s = { k: 'delete', t: name(), L }; s.wl = ln(); if (eat('WHERE')) s.where = expr(); return s; }
    if (eat('TRUNCATE')) { eat('TABLE'); return { k: 'truncate', t: name(), L }; }
    if (eat('DROP')) { const v = eat('VIEW') || (need('TABLE'), false); return { k: 'drop', v, t: name(), L }; }
    if (eat('CREATE', 'VIEW')) { const n = name(); need('AS'); return { k: 'view', n, q: query(), L }; }
    if (eat('CREATE', 'TABLE')) { const n = name(); need('('); const cols = list(colDef); need(')'); return { k: 'create', n, cols, L }; }
    if (eat('ALTER', 'TABLE')) { const n = name(); need('ADD'); eat('COLUMN'); return { k: 'alter', n, col: colDef(), L }; }
    if (eat('START', 'TRANSACTION') || eat('BEGIN')) return { k: 'begin', L }; if (eat('COMMIT')) return { k: 'commit', L }; if (eat('ROLLBACK')) return { k: 'rollback', L };
    sErr(`“${pk()?.v ?? ''}” দিয়ে শুরু হওয়া কাজটা এই ছোট ইঞ্জিন পারে না। SELECT, INSERT, UPDATE, DELETE দিয়ে চেষ্টা করো।`);
  };
  const out = []; while (p < T.length) { if (eat(';')) continue; out.push(stmt()); if (p < T.length && !is(';')) sErr(`“${pk().v}” এখানে কেন? (লাইন ${bn(ln() + 1)})। আগের অংশে কমা বা শব্দ বাদ গেছে কি না দেখো।`); }
  if (!out.length) sErr('একটা query লেখো।'); return out;
}

/* ---------- হিসাব ---------- */
const AGG = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'GROUP_CONCAT']);
const kids = (e) => !e ? [] : [e.a, e.b, e.lo, e.hi, e.el, ...(e.l || []), ...(e.w && Array.isArray(e.w) ? e.w.flat() : [])].flat().filter((x) => x && x.k);
const some = (e, f) => !!e && (f(e) || kids(e).some((x) => some(x, f)));
const hasAgg = (e) => some(e, (x) => x.k === 'fn' && AGG.has(x.f) && !x.w);
const wins = (e, o = []) => { if (e) { if (e.k === 'fn' && e.w) o.push(e); else kids(e).forEach((x) => wins(x, o)); } return o; };
const sNum = (v) => v === null ? null : typeof v === 'number' ? v : parseFloat(v) || 0;
const r4 = (v) => v === null ? null : Math.round(v * 1e6) / 1e6;
const sCmp = (a, b) => { if (typeof a === 'number' || typeof b === 'number') { a = sNum(a); b = sNum(b); return a - b; } a = String(a).toLowerCase(); b = String(b).toLowerCase(); return a < b ? -1 : a > b ? 1 : 0; };
const oCmp = (a, b) => a === null ? (b === null ? 0 : -1) : b === null ? 1 : sCmp(a, b);
const key = (v) => JSON.stringify(v.map((x) => typeof x === 'string' ? x.toLowerCase() : x));
const sf = (v) => v === null ? 'NULL' : typeof v === 'number' ? String(Math.round(v * 100) / 100) : typeof v === 'object' ? JSON.stringify(v) : String(v);
const MON = 'January February March April May June July August September October November December'.split(' ');
const day = (s) => Math.round(Date.parse(String(s).slice(0, 10) + 'T00:00:00Z') / 864e5);
const FN = {
  COALESCE: (...a) => a.find((x) => x !== null) ?? null, IFNULL: (a, b) => a ?? b, NULLIF: (a, b) => a !== null && b !== null && sCmp(a, b) === 0 ? null : a, IF: (c, a, b) => c ? a : b,
  CONCAT: (...a) => a.includes(null) ? null : a.map(sf).join(''), CONCAT_WS: (s, ...a) => a.filter((x) => x !== null).map(sf).join(s),
  UPPER: (a) => a && String(a).toUpperCase(), LOWER: (a) => a && String(a).toLowerCase(), LENGTH: (a) => a === null ? null : new TextEncoder().encode(String(a)).length, CHAR_LENGTH: (a) => a === null ? null : [...String(a)].length, TRIM: (a) => a && String(a).trim(),
  LEFT: (a, n) => a === null ? null : String(a).slice(0, n), RIGHT: (a, n) => a === null ? null : String(a).slice(-n), SUBSTRING: (a, s, n) => a === null ? null : String(a).substr(s > 0 ? s - 1 : s, n), REPLACE: (a, b, c) => a && String(a).split(b).join(c),
  ROUND: (a, n = 0) => a === null ? null : Math.round((a + Number.EPSILON) * 10 ** n) / 10 ** n, FLOOR: (a) => a === null ? null : Math.floor(a), CEIL: (a) => a === null ? null : Math.ceil(a), ABS: (a) => a === null ? null : Math.abs(a), GREATEST: (...a) => a.includes(null) ? null : a.reduce((x, y) => sCmp(x, y) >= 0 ? x : y), LEAST: (...a) => a.includes(null) ? null : a.reduce((x, y) => sCmp(x, y) <= 0 ? x : y),
  YEAR: (a) => a && +a.slice(0, 4), MONTH: (a) => a && +a.slice(5, 7), DAY: (a) => a && +a.slice(8, 10), DATE: (a) => a && a.slice(0, 10), MONTHNAME: (a) => a && MON[+a.slice(5, 7) - 1], DATEDIFF: (a, b) => a === null || b === null ? null : day(a) - day(b),
  DATE_FORMAT: (a, f) => a && f.replace(/%(.)/g, (_, c) => ({ Y: a.slice(0, 4), m: a.slice(5, 7), d: a.slice(8, 10), M: MON[+a.slice(5, 7) - 1], b: MON[+a.slice(5, 7) - 1].slice(0, 3) }[c] ?? c)), CAST: (a, t) => a === null ? null : /CHAR/.test(t) ? sf(a) : /DATE/.test(t) ? String(a).slice(0, 10) : /SIGNED|INT/.test(t) ? Math.round(sNum(a)) : sNum(a),
  JSON_EXTRACT: (a, p) => jget(a, p), JSON_OBJECT: (...a) => { const o = {}; for (let i = 0; i < a.length; i += 2) o[a[i]] = a[i + 1]; return JSON.stringify(o); },
};
const jget = (a, p) => { if (a === null) return null; let o = typeof a === 'string' ? JSON.parse(a) : a; for (const m of p.slice(1).matchAll(/\.(\w+)|\[(\d+)\]/g)) o = o?.[m[1] ?? +m[2]]; return o ?? null; };
const tf = (b) => b === null ? null : b ? 1 : 0;

/* env = { rel, row, group?, win?, al?, par } */
function look(e, env) {
  for (let v = env; v; v = v.par) {
    if (!v.rel) continue; const hit = []; v.rel.cols.forEach((q, i) => { if (q.c.toLowerCase() === e.c.toLowerCase() && (!e.t || q.t === e.t)) hit.push(i); });
    if (hit.length > 1 && !e.t && !v.rel.us?.has(e.c)) sErr(`“${e.c}” কলামটা দুই টেবিলেই আছে। কোনটা চাও বলে দাও, যেমন ${v.rel.cols[hit[0]].t}.${e.c}`);
    if (hit.length) return { v: v.row ? v.row.d[hit[0]] : null, env: v };
    if (!e.t && v.al && e.c in v.al) return { v: v.al[e.c], env: v };
  }
  const er = new Error(`“${e.t ? e.t + '.' : ''}${e.c}” নামে কোনো কলাম নেই।`); er.nocol = 1; throw er;
}
function ev(e, env, X) {
  const g = (x) => ev(x, env, X);
  switch (e.k) {
    case 'lit': return e.v;
    case 'col': return look(e, env).v;
    case 'or': { const a = g(e.a); if (a) return 1; const b = g(e.b); return b ? 1 : a === null || b === null ? null : 0; }
    case 'and': { const a = g(e.a); if (a === 0) return 0; const b = g(e.b); return b === 0 ? 0 : a === null || b === null ? null : a && b ? 1 : 0; }
    case 'not': { const a = g(e.a); return a === null ? null : a ? 0 : 1; }
    case 'cmp': { const a = g(e.a), b = g(e.b); if (e.op === '<=>') return tf(a === null || b === null ? a === b : sCmp(a, b) === 0); if (a === null || b === null) return null; const c = sCmp(a, b); return tf({ '=': c === 0, '<>': c !== 0, '<': c < 0, '>': c > 0, '<=': c <= 0, '>=': c >= 0 }[e.op]); }
    case 'bin': { const a = sNum(g(e.a)), b = sNum(g(e.b)); if (a === null || b === null) return null; return r4({ '+': a + b, '-': a - b, '*': a * b, '/': b ? a / b : null, '%': b ? a % b : null }[e.op]); }
    case 'isnull': return tf((g(e.a) === null) !== !!e.n);
    case 'like': { const a = g(e.a), b = g(e.b); if (a === null || b === null) return null; return tf(new RegExp('^' + b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/%/g, '[\\s\\S]*').replace(/_/g, '.') + '$', 'i').test(String(a)) !== !!e.n); }
    case 'between': { const a = g(e.a), l = g(e.lo), h = g(e.hi); if (a === null || l === null || h === null) return null; return tf((sCmp(a, l) >= 0 && sCmp(a, h) <= 0) !== !!e.n); }
    case 'in': { const a = g(e.a), L = e.q ? subq(e.q, env, X).rows.map((r) => r.d[0]) : e.l.map(g); if (!L.length) return tf(!!e.n); if (a === null) return null; if (L.some((x) => x !== null && sCmp(a, x) === 0)) return tf(!e.n); return L.includes(null) ? null : tf(!!e.n); }
    case 'exists': return tf(subq(e.q, env, X).rows.length > 0);
    case 'sub': { const r = subq(e.q, env, X); if (r.rows.length > 1) sErr(`ভেতরের query ${bn(r.rows.length)}টা row দিলো, কিন্তু = এর পাশে একটাই মান বসে। IN ব্যবহার করো।`); return r.rows[0]?.d[0] ?? null; }
    case 'case': { for (const [c, v] of e.w) if (g(c)) return g(v); return e.el ? g(e.el) : null; }
    case 'json': { const v = jget(g(e.a), e.path); return v !== null && typeof v === 'object' ? JSON.stringify(v) : v; }
    case 'fn': {
      if (e.w) return env.win?.get(e) ?? null;
      if (AGG.has(e.f)) { let v = env; while (v && !v.group) v = v.par; if (!v) sErr(`${e.f}() অনেকগুলো row একসাথে দেখে, তাই WHERE এ ব্যবহার করা যায় না। HAVING এ দাও।`); return agg(e, v.group.map((row) => ({ rel: v.rel, row, par: v.par })), X); }
      const f = FN[e.f] || sErr(`${e.f}() ফাংশনটা এই ছোট ইঞ্জিন চেনে না।`); return f(...e.a.map(g)) ?? null;
    }
    case 'star': return 1;
  }
}
function agg(e, envs, X) {
  if (e.f === 'COUNT' && e.a[0]?.k === 'star') return envs.length;
  if (e.o) envs = envs.slice().sort((a, b) => ordBy(e.o, (x) => ev(x, a, X), (x) => ev(x, b, X)));
  let v = envs.map((q) => ev(e.a[0], q, X)).filter((x) => x !== null); if (e.d) v = [...new Map(v.map((x) => [key([x]), x])).values()];
  if (e.f === 'COUNT') return v.length; if (!v.length) return null;
  if (e.f === 'GROUP_CONCAT') return v.map(sf).join(e.sep ?? ',');
  if (e.f === 'MIN' || e.f === 'MAX') return v.reduce((a, b) => (sCmp(a, b) < 0) === (e.f === 'MIN') ? a : b);
  const s = r4(v.reduce((a, b) => a + sNum(b), 0)); return e.f === 'SUM' ? s : r4(s / v.length);
}
const ordBy = (o, fa, fb) => { for (const { e, desc } of o) { const c = oCmp(fa(e), fb(e)); if (c) return desc ? -c : c; } return 0; };
/* ভেতরের query: বাইরের row এর উপর নির্ভর না করলে একবারই চলে */
function subq(q, env, X) {
  if (X.memo.has(q)) return X.memo.get(q); if (X.corr.has(q)) return select(q, { ...X, tr: null }, env);
  try { const r = select(q, { ...X, tr: null }, null); X.memo.set(q, r); return r; } catch (er) { if (!er.nocol) throw er; X.corr.add(q); return select(q, { ...X, tr: null }, env); }
}
/* শর্তটাকে আসল মান বসিয়ে লেখা: “Dhaka = 'Dhaka'” */
function tell(e, env, X) {
  const g = (x) => tell(x, env, X), lit = (v) => typeof v === 'string' ? `'${v}'` : sf(v);
  switch (e.k) {
    case 'lit': return lit(e.v); case 'col': return lit(look(e, env).v);
    case 'or': return `${g(e.a)} OR ${g(e.b)}`; case 'and': return `${g(e.a)} AND ${g(e.b)}`; case 'not': return `NOT (${g(e.a)})`;
    case 'cmp': case 'bin': return `${g(e.a)} ${e.op} ${g(e.b)}`; case 'isnull': return `${g(e.a)} IS ${e.n ? 'NOT ' : ''}NULL`;
    case 'like': return `${g(e.a)} ${e.n ? 'NOT ' : ''}LIKE ${g(e.b)}`; case 'between': return `${g(e.a)} ${e.n ? 'NOT ' : ''}BETWEEN ${g(e.lo)} AND ${g(e.hi)}`;
    case 'in': { const L = e.q ? subq(e.q, env, X).rows.map((r) => lit(r.d[0])) : e.l.map(g); return `${g(e.a)} ${e.n ? 'NOT ' : ''}IN (${L.length > 5 ? L.slice(0, 5).join(', ') + '…' : L.join(', ')})`; }
    case 'exists': return `ভেতরে ${bn(subq(e.q, env, X).rows.length)}টা row`;
    default: return lit(ev(e, env, X));
  }
}

/* ---------- ছবি ---------- */
const GC = ['ok', 'a', 'b', 'on', 'no', 'mapc'];
/* cols=[{c,t?,k?}], rows=[{k,d}] ; o.c(row,i)=রঙ, o.cc(row,ci)=এক ঘরের রঙ */
function Tbl(id, cols, rows, o = {}) {
  const max = o.max || 660, rh = 28, p = [], pick = cols.map((_, i) => i).filter((i) => !o.only || o.only(cols[i]));
  cols = cols.map((c) => ({ ...c, h: c.t && cols.some((x) => x !== c && x.c === c.c && x.t !== c.t) ? c.t + '.' + c.c : c.c })); const len = (s) => [...String(s)].reduce((a, ch) => a + (ch > '\u0980' ? 0.95 : 1), 0);
  let w = pick.map((i) => clamp(Math.max(len(cols[i].h), ...rows.map((r) => len(sf(r.d[i] ?? null)))) * 8.8 + 16, 38, 210)); const W0 = w.reduce((a, b) => a + b, 0), f = Math.min(1, max / W0); w = w.map((x) => x * f); const W = W0 * f;
  let x = -W / 2; const X = w.map((q) => { const c = x + q / 2; x += q; return c; }), fs = (s, q) => Math.min(14.5, ((q - 6) / Math.max(1, len(s))) * 1.75);
  pick.forEach((i, j) => p.push(box('h' + (cols[i].k || i), X[j], 13, w[j] - 2, 24, cols[i].h, 'hdr', { r: 5, fs: Math.min(13, fs(cols[i].h, w[j])) })));
  rows.forEach((r, y) => pick.forEach((i, j) => { const v = r.d[i] === undefined ? '' : r.d[i], s = v === '' ? '' : sf(v); p.push(box(r.k + '|' + (cols[i].k || i), X[j], 40 + y * rh, w[j] - 2, rh - 3, s, (o.cc && o.cc(r, i)) || (o.c && o.c(r, y)) || (v === null ? 'nullc' : ''), { r: 5, fs: fs(s, w[j]) })); }));
  if (!rows.length) p.push(box('none', 0, 42, Math.max(120, Math.min(W, 200)), 28, 'কোনো row নেই', 'ghost', { fs: 13 }));
  return titled({ id, w: Math.max(W, 120) + 12, h: 30 + Math.max(1, rows.length) * rh + 2, p }, o.label);
}

/* ---------- SELECT চালানো ---------- */
const relOf = (t, as) => ({ cols: t.cols.map((c) => ({ t: as, c, k: as + '.' + c })), rows: t.rows.map((r) => ({ k: as + ':' + r.k, d: r.d })) });
function load(s, X) {
  if (s.q) { const r = select(s.q, { ...X, tr: null }, null); return relOf({ cols: r.cols.map((c) => c.c), rows: r.rows.map((x, i) => ({ k: 'd' + i, d: x.d })) }, s.as); }
  const n = Object.keys(X.ctes).concat(Object.keys(X.db)).find((k) => k.toLowerCase() === s.name.toLowerCase()) || sErr(`“${s.name}” নামে কোনো টেবিল নেই। আছে: ${Object.keys(X.db).join(', ')}`);
  if (X.ctes[n]) return relOf(X.ctes[n], s.as); const t = X.db[n];
  if (t.view) { const r = select(t.view, { ...X, tr: null }, null); return relOf({ cols: r.cols.map((c) => c.c), rows: r.rows.map((x, i) => ({ k: 'v' + i, d: x.d })) }, s.as); } return relOf(t, s.as);
}
function used(q) { const s = new Set(); let star = false; (function w(o) { if (!o || typeof o !== 'object') return; if (o.k === 'star') star = true; if (o.k === 'col') s.add(o.c.toLowerCase()); Object.values(o).forEach((v) => typeof v === 'object' && w(v)); })([q.items, q.joins, q.where, q.group, q.having, q.order]); return star && !q.group ? null : s; }
function select(q, X, par) {
  const S = X.tr, n = X.n || {}; X = { ...X, ctes: { ...X.ctes } };
  for (const c of q.with || []) {
    const put = (rows, cols) => { X.ctes[c.n] = { cols: c.c || cols.map((x) => x.c), rows: rows.map((r, i) => ({ k: 'c' + i, d: r.d })) }; };
    if (q.rec && c.q.k === 'set' && JSON.stringify(c.q.parts.slice(1)).includes(`"name":"${c.n}"`)) {
      const base = select(c.q.parts[0].q, { ...X, tr: null }, par); let all = base.rows.slice(), cur = base.rows, it = 0; const show1 = (fresh, msg) => S && S(c.ln, msg, [Tbl(c.n, base.cols.map((x, i) => ({ c: c.c?.[i] || x.c })), all.map((r, i) => ({ k: 'a' + i, d: r.d })), { label: `${c.n} (জমছে)`, c: (r, i) => i >= all.length - fresh ? 'on' : 'ok' })]);
      show1(all.length, `**শুরু (anchor):** প্রথম SELECT দিলো ${bn(all.length)}টা row।`);
      while (cur.length && it++ < 60) { put(cur, base.cols); cur = c.q.parts.slice(1).flatMap((pt) => select(pt.q, { ...X, tr: null }, par).rows); if (!cur.length) break; all = all.concat(cur); if (all.length > 300) sErr('Recursive query থামছেই না! WHERE এ থামার condition দাও।'); if (all.length <= 24) show1(cur.length, `**পাক ${bn(it)}:** আগের পাকের নতুন row গুলো দিয়ে আবার চালালাম, পেলাম আরও ${bn(cur.length)}টা।`); }
      put(all, base.cols); if (S) show1(0, 'আর নতুন কিছু নেই, তাই **থামলো**।');
    } else { const r = select(c.q, { ...X, tr: null }, par); put(r.rows, r.cols); if (S) S(c.ln, `**${c.n}**: আগে এই query চালিয়ে ফলটার একটা নাম দিলাম। ${n.with || ''}`, [Tbl(c.n, X.ctes[c.n].cols.map((x) => ({ c: x })), X.ctes[c.n].rows, { label: `অস্থায়ী টেবিল: ${c.n}`, c: () => 'a' })]); }
  }
  let out, cols, shown = null;
  if (q.k === 'set') {
    const rs = q.parts.map((pt) => select(pt.q, { ...X, tr: null }, par)); cols = rs[0].cols.map((c) => ({ c: c.c })); let acc = rs[0].rows.map((r, i) => ({ k: '0.' + i, d: r.d }));
    rs.forEach((r) => r.cols.length !== cols.length && sErr('দুই SELECT এ কলামের সংখ্যা সমান হতে হবে।'));
    const two = (a, b, ca, cb, la, lb) => Row(Tbl('A', cols, a, { max: 320, label: la, c: ca }), Tbl('B', cols, b, { max: 320, label: lb, c: cb }));
    q.parts.slice(1).forEach((pt, i) => {
      const B = rs[i + 1].rows.map((r, j) => ({ k: i + 1 + '.' + j, d: r.d })), kb = new Set(B.map((r) => key(r.d))), ka = new Set(acc.map((r) => key(r.d)));
      if (S) S(pt.ln, `দুই SELECT আলাদা আলাদা চললো। এবার **${pt.op}${pt.all ? ' ALL' : ''}** দুটোকে মেলাবে।`, [two(acc, B, () => 'a', () => 'b', i ? 'এ পর্যন্ত' : 'প্রথম SELECT', 'পরের SELECT')]);
      const uniq = (a) => { const s = new Set(); return a.filter((r) => !s.has(key(r.d)) && s.add(key(r.d))); };
      if (S && !(pt.op === 'UNION' && pt.all)) S(pt.ln, pt.op === 'UNION' ? 'যেগুলো **দুই জায়গায়** আছে (লাল) সেগুলো একবারই থাকবে।' : pt.op === 'INTERSECT' ? 'শুধু **দুই জায়গাতেই** আছে যারা (সবুজ) তারা থাকবে।' : 'প্রথমটায় আছে কিন্তু দ্বিতীয়টায় **নেই** যারা (সবুজ) তারা থাকবে।', [two(acc, B, (r) => pt.op === 'UNION' ? 'ok' : kb.has(key(r.d)) === (pt.op === 'INTERSECT') ? 'ok' : 'no', (r) => pt.op === 'UNION' ? (ka.has(key(r.d)) ? 'no' : 'ok') : 'dim', '১ম', '২য়')]);
      acc = pt.op === 'UNION' ? (pt.all ? acc.concat(B) : uniq(acc.concat(B))) : uniq(acc.filter((r) => kb.has(key(r.d)) === (pt.op === 'INTERSECT')));
    });
    out = acc.map((r) => ({ k: r.k, d: r.d, env: { rel: { cols }, row: r } })); if (S) S(q.parts[1].ln, `মিলিয়ে হলো **${bn(out.length)}টা** row।`, [Tbl('T', cols, out, { label: 'ফল', c: () => 'ok' })]);
  } else {
    let rel = q.from ? load(q.from, X) : { cols: [], rows: [{ k: 'x', d: [] }] }; const us = used(q);
    const only = () => rel.cols.length > 7 && us ? (c) => us.has(c.c.toLowerCase()) : null, V = (o = {}, r = rel) => Tbl('T', r.cols, r.rows, { only: only(), ...o });
    for (const e of [q.where, ...(q.items || []).map((i) => i.e), q.having]) if (S) (function f(z) { if (!z) return; if (z.q && ['sub', 'in'].includes(z.k)) { try { const r = subq(z.q, { rel, row: rel.rows[0], par }, X); if (!X.corr.has(z.q)) S(z.q.ln.select ?? q.ln.where, `আগে **ভেতরের query** চললো। ফল: ${r.rows.length === 1 && r.cols.length === 1 ? `**${sf(r.rows[0].d[0])}**` : bn(r.rows.length) + 'টা মান'}। বাইরের query এখন এটা ব্যবহার করবে। ${n.sub || ''}`, [Tbl('S', r.cols, r.rows, { label: 'ভেতরের query র ফল', c: () => 'b' })]); } catch (er) { if (!er.nocol) throw er; } } kids(z).forEach(f); })(e);
    if (S && q.from) S(q.ln.from, `**FROM:** ${q.from.name ? `**${q.from.name}** টেবিল` : 'ভেতরের query র ফল'} সামনে আনলাম, ${bn(rel.rows.length)}টা row। ${n.from || ''}`, [V({ label: q.from.as === q.from.name || !q.from.name ? q.from.as : `${q.from.name} (${q.from.as})` })]);
    (q.joins || []).forEach((j, ji) => {
      const B = load(j.s, X), cs = [...rel.cols, ...B.cols], L = rel, rows = []; if (j.us) { j.on = { k: 'cmp', op: '=', a: { k: 'col', t: L.cols.find((c) => c.c === j.us)?.t, c: j.us }, b: { k: 'col', t: j.s.as, c: j.us } }; }
      const ok = (a, b) => !j.on || ev(j.on, { rel: { cols: cs }, row: { d: [...a.d, ...b.d] }, par }, X) === 1, hitB = new Set();
      const pic = (cur, m) => { const u = us && L.cols.length + B.cols.length > 5 ? (c) => us.has(c.c.toLowerCase()) || c.c === 'id' : null; return [Row(Tbl('L', L.cols, L.rows, { max: 330, only: u, label: ji ? 'এ পর্যন্ত' : q.from.name && q.from.name !== q.from.as ? `${q.from.name} (${q.from.as})` : q.from.as, c: (r) => r === cur ? (m.length ? 'on' : j.ty === 'LEFT' ? 'on' : 'no') : L.rows.indexOf(r) < L.rows.indexOf(cur) ? 'dim' : '' }), Tbl('R', B.cols, B.rows, { max: 330, only: u, label: j.s.name && j.s.name !== j.s.as ? `${j.s.name} (${j.s.as})` : j.s.as, c: (r) => m.includes(r) ? 'ok' : '' }))]; };
      if (S && j.ty !== 'CROSS') S(j.ln, `**${j.ty === 'INNER' ? 'JOIN' : j.ty + ' JOIN'}:** পাশে আনলাম **${j.s.name || j.s.as}**। বামের প্রতিটা row ডানে নিজের মিল খুঁজবে। ${ji ? '' : n.join || ''}`, pic(null, []));
      L.rows.forEach((a) => {
        const m = B.rows.filter((b) => ok(a, b)); m.forEach((b) => { hitB.add(b); rows.push({ k: a.k + '+' + b.k, d: [...a.d, ...b.d] }); }); if (!m.length && j.ty === 'LEFT') rows.push({ k: a.k + '+', d: [...a.d, ...B.cols.map(() => null)] });
        const nm = sf(a.d[L.cols.findIndex((c) => c.c === 'name')] ?? a.d[0]);
        if (S && j.ty !== 'CROSS' && L.rows.length <= 10) S(j.ln, m.length ? `**${nm}** এর মিল ${bn(m.length)}টা ✅${m.length > 1 ? ' তাই এই row টা ' + bn(m.length) + ' বার আসবে।' : ''}` : j.ty === 'LEFT' ? `**${nm}** এর কোনো মিল নেই। LEFT JOIN তাকে **তবুও রাখে**, ডান পাশে NULL বসায়।` : `**${nm}** এর কোনো মিল নেই, ${j.ty === 'RIGHT' ? 'বামের এই row বাদ' : 'তাই **বাদ**'}।`, pic(a, m));
      });
      if (j.ty === 'RIGHT') B.rows.forEach((b) => { if (!hitB.has(b)) rows.push({ k: '+' + b.k, d: [...L.cols.map(() => null), ...b.d] }); });
      if (rows.length > 400) sErr('JOIN এর ফল অনেক বড় হয়ে গেলো। ON এর condition টা দেখো।'); const u0 = new Set(L.us || []); if (j.us) u0.add(j.us); rel = { cols: cs, rows, us: u0 };
      if (S) S(j.ln, j.ty === 'CROSS' ? `**CROSS JOIN:** সবার সাথে সবার জোড়া! ${bn(L.rows.length)} × ${bn(B.rows.length)} = **${bn(rows.length)}টা** row। ${n.join || ''}` : `জোড়া লাগানোর পর **${bn(rows.length)}টা** row। ${n.joined && ji === q.joins.length - 1 ? n.joined : ''}`, [V({ label: 'জোড়া লাগানো টেবিল', cc: (r, i) => r.d[i] === null && i >= L.cols.length && r.k.endsWith('+') ? 'no' : '' }, rows.length > 16 ? { ...rel, rows: rows.slice(0, 16) } : rel)]);
    });
    if (q.where) {
      if (hasAgg(q.where)) sErr('WHERE এ COUNT/SUM এর মতো হিসাব চলে না, কারণ তখনও দল বানানোই হয়নি। HAVING ব্যবহার করো।');
      const st = new Map(); if (S && n.where) S(q.ln.where, `**WHERE:** ${n.where}`, [V()]);
      const keep = rel.rows.filter((r) => { const env = { rel, row: r, par }, v = ev(q.where, env, X); st.set(r, v); if (S && rel.rows.length <= 14) S(q.ln.where, `\`${tell(q.where, env, X)}\` → ${v === null ? '**NULL** (জানি না), তাই বাদ ❌' : v ? '**সত্যি**, থাকলো ✅' : '**মিথ্যা**, বাদ ❌'}`, [V({ c: (x) => x === r ? (v ? 'ok' : 'no') : !st.has(x) ? '' : st.get(x) ? 'ok' : 'dim' })]); return v; });
      rel = { ...rel, rows: keep }; if (S) S(q.ln.where, `**WHERE** শেষে টিকলো **${bn(keep.length)}টা** row।`, [V({ c: () => 'ok' })]);
    }
    if (!q.items.some((i) => i.e.k === 'star') || q.from) ; else sErr('SELECT * লিখলে FROM দিয়ে টেবিলের নামও দিতে হবে।');
    const al = Object.fromEntries(q.items.filter((i) => i.as).map((i) => [i.as.toLowerCase(), i.e])), un = (e) => e.k === 'col' && !e.t && !rel.cols.some((c) => c.c.toLowerCase() === e.c.toLowerCase()) && al[e.c.toLowerCase()] || (e.k === 'lit' && typeof e.v === 'number' ? q.items[e.v - 1]?.e : null) || e;
    let envs = rel.rows.map((row) => ({ rel, row, par })); const grp = q.group || q.items.some((i) => hasAgg(i.e)) || hasAgg(q.having);
    const items = q.items.flatMap((i) => i.e.k !== 'star' ? [i] : rel.cols.filter((c) => !i.e.t || c.t === i.e.t).map((c) => ({ e: { k: 'col', t: c.t, c: c.c }, ln: i.ln }))); cols = items.map((i, j) => { const src = i.e.k === 'col' && !i.as ? rel.cols.find((c) => c.c.toLowerCase() === i.e.c.toLowerCase() && (!i.e.t || c.t === i.e.t)) : null; return { c: i.as || (i.e.k === 'col' ? i.e.c : i.raw), k: src && !grp ? src.k : 'o' + j }; });
    const GT = (G, o) => Tbl('G', cols, G, o);
    if (grp) {
      const ge = (q.group || []).map(un), m = new Map(); envs.forEach((e) => { const k = key(ge.map((x) => ev(x, e, X))); m.has(k) ? m.get(k).push(e.row) : m.set(k, [e.row]); }); if (!q.group && !m.size) m.set('[]', []);
      const same = (a, b) => JSON.stringify({ ...a, t: 0 }) === JSON.stringify({ ...b, t: 0 }), pkg = ge.some((g) => g.k === 'col' && g.c === 'id');
      items.forEach((i) => { if (!pkg && !hasAgg(i.e) && !wins(i.e).length && i.e.k === 'col' && !ge.some((g) => same(g, i.e))) sErr(`“${i.e.c}” GROUP BY তে নেই। এক দলে অনেকগুলো ${i.e.c} থাকতে পারে, ডেটাবেস কোনটা দেখাবে? GROUP BY তে যোগ করো, অথবা MAX(${i.e.c}) এর মতো হিসাব দাও।`); });
      const gs = [...m.values()], gi = new Map(); gs.forEach((g, i) => g.forEach((r) => gi.set(r, i)));
      if (S && q.group) S(q.ln.group, `**GROUP BY:** একই রকমদের পাশাপাশি এনে **${bn(gs.length)}টা দল** বানালাম। ${n.group || ''}`, [V({ c: (r) => GC[gi.get(r) % 6] }, { ...rel, rows: gs.flat() })]);
      envs = gs.map((g) => ({ rel, row: g[0] || { d: rel.cols.map(() => null) }, group: g, par })); const done = [];
      if (S) { const L = q.group ? q.ln.group : q.ln.select, w0 = !items.some((i) => wins(i.e).length); envs.forEach((e, i) => { done.push({ k: 'g' + i, d: items.map((it) => wins(it.e).length ? undefined : ev(it.e, e, X)) }); if (w0 && envs.length <= 10) S(L, `${q.group ? `দল **${ge.map((x) => sf(ev(x, e, X))).join(', ')}**: ` : 'সব row মিলে একটাই দল: '}${bn(e.group.length)}টা row চেপে **এক লাইন**: ${items.map((it, j) => hasAgg(it.e) ? `${cols[j].c} = **${sf(done[i].d[j])}**` : '').filter(Boolean).join(', ') || 'এই দলের নাম'}`, [V({ max: 660, c: (r) => gi.get(r) === i ? GC[i % 6] : 'dim' }, { ...rel, rows: gs.flat() }), GT(done.slice(), { label: 'দলের হিসাব', c: (r, y) => GC[y % 6] })]); }); }
      if (q.having) { const st = []; envs = envs.filter((e, i) => { const av = Object.fromEntries(q.items.filter((x) => x.as).map((x) => [x.as, ev(x.e, e, X)])), v = ev(q.having, { ...e, al: av }, X); st.push(v); if (S) S(q.ln.having, `**HAVING:** দল ${ge.map((x) => sf(ev(x, e, X))).join(', ') || ''} → \`${tell(q.having, { ...e, al: av }, X)}\` ${v ? '**থাকলো** ✅' : '**পুরো দলটাই বাদ** ❌'} ${i ? '' : n.having || ''}`, [GT(done, { label: 'দলের হিসাব', c: (r, y) => y >= st.length ? '' : st[y] ? 'ok' : 'no' })]); return v; }); }
      envs.forEach((e) => { e.gk = 'g' + gs.indexOf(e.group); });
    }
    const W = [...q.items.map((i) => i.e), ...(q.order || []).map((o) => o.e)].flatMap((e) => wins(e)); envs.forEach((e) => { e.win = new Map(); });
    const kOf = (e) => e.gk || e.row.k;
    const nameW = (w) => q.items.find((x) => wins(x.e).includes(w))?.as || w.f.toLowerCase();
    W.forEach((w, wi) => {
      const g = (x, e) => ev(x, e, X), P = new Map(); envs.forEach((e) => { const k = key(w.w.part.map((x) => g(x, e))); P.has(k) ? P.get(k).push(e) : P.set(k, [e]); });
      const ps = [...P.values()].map((a) => a.slice().sort((x, y) => ordBy(w.w.o, (z) => g(z, x), (z) => g(z, y))));
      ps.forEach((a) => { let rk = 0, dr = 0; a.forEach((e, i) => { const peer = i && !ordBy(w.w.o, (z) => g(z, a[i - 1]), (z) => g(z, e)); if (!peer) { rk = i + 1; dr++; } const off = w.a[1] ? g(w.a[1], e) : 1; let v;
        if (w.f === 'ROW_NUMBER') v = i + 1; else if (w.f === 'RANK') v = rk; else if (w.f === 'DENSE_RANK') v = dr; else if (w.f === 'NTILE') { const t = g(w.a[0], e), b = Math.floor(a.length / t), ex = a.length % t; v = i < ex * (b + 1) ? Math.floor(i / (b + 1)) + 1 : ex + Math.floor((i - ex * (b + 1)) / b) + 1; }
        else if (w.f === 'LAG' || w.f === 'LEAD') { const t = a[i + (w.f === 'LAG' ? -off : off)]; v = t ? g(w.a[0], t) : w.a[2] ? g(w.a[2], e) : null; } else if (w.f === 'FIRST_VALUE') v = g(w.a[0], a[0]);
        else if (AGG.has(w.f)) { let hi = i; if (w.w.o.length && !w.w.rows) while (a[hi + 1] && !ordBy(w.w.o, (z) => g(z, e), (z) => g(z, a[hi + 1]))) hi++; const fr = w.w.o.length ? a.slice(w.w.rows ? Math.max(0, i - w.w.n) : 0, hi + 1) : a; v = e.group ? agg({ ...w, w: null, k: 'fn' }, fr.map((z) => ({ ...z })), X) : agg({ ...w, w: null }, fr, X); } else sErr(`${w.f}() window ফাংশনটা এই ছোট ইঞ্জিন চেনে না।`); e.win.set(w, v); }); });
      if (S) {
        /* window টা বড় হিসাবের অংশ হলে (views - LAG(…)) পুরো হিসাবের মান দেখাও */
        const wv = (e, x) => { const t = q.items.find((z) => wins(z.e).includes(x)); return t && t.e !== x && wins(t.e).every((z) => e.win.has(z)) ? ev(t.e, e, X) : e.win.get(x); };
        const flat = ps.flat(), nm = nameW(w), prev = W.slice(0, wi).filter((x) => nameW(x) !== nm), bc = [...(grp ? cols.filter((_, i) => !wins(items[i].e).length) : rel.cols), ...prev.map((x) => ({ c: nameW(x), k: 'w' + nameW(x) }))], bv = (e) => [...(grp ? items.filter((x) => !wins(x.e).length).map((x) => ev(x.e, e, X)) : e.row.d), ...prev.map((x) => wv(e, x))], pi = new Map(); ps.forEach((a, i) => a.forEach((e) => pi.set(e, i)));
        const pic = (upTo) => [Tbl('T', [...bc, { c: nm, k: 'w' + nm }], flat.map((e, i) => ({ k: kOf(e), d: [...bv(e), i <= upTo ? wv(e, w) : undefined] })), { only: us && !grp && rel.cols.length > 4 ? (c) => us.has(c.c.toLowerCase()) || /^w/.test(c.k) && !c.t : null, c: (r, i) => i > upTo ? (ps.length > 1 ? GC[pi.get(flat[i]) % 3] : '') : i === upTo ? 'on' : 'dim', cc: (r, ci) => ci === bc.length && flat.findIndex((e) => kOf(e) === r.k) <= upTo ? 'ok' : '' })];
        S(w.ln, `**${w.f} OVER:** row গুলো ${w.w.part.length ? `**${bn(ps.length)}টা ভাগে** (PARTITION BY)` : 'এক ভাগেই'}${w.w.o.length ? ', ভেতরে সাজানো (ORDER BY)' : ''}। কোনো row **চেপে যাচ্ছে না**। ${n.win || ''}`, pic(-1));
        if (flat.length <= 12) flat.forEach((e, i) => S(w.ln, `এই row এর ${nm} = **${sf(wv(e, w))}**${w.f === 'LAG' && e.win.get(w) === null ? ' (আগে কেউ নেই)' : ''}`, pic(i)));
      }
    });
    out = envs.map((e) => ({ k: kOf(e), env: e, d: items.map((i) => ev(i.e, e, X)) })); const lnS = q.ln.select; shown = true;
    if (S && (!grp || W.length || q.having)) S(lnS, `**SELECT:** ${q.items.some((i) => i.e.k === 'star') ? 'সব কলাম' : `শুধু **${cols.map((c) => c.c).slice(0, 5).join(', ')}**`} রাখলাম। ${n.select || ''}`, [Tbl(grp ? 'G' : 'T', cols, out, { c: () => 'a' })]);
    if (q.distinct) { const s = new Set(), dup = new Set(); out.forEach((r) => { const k = key(r.d); s.has(k) ? dup.add(r) : s.add(k); }); if (S) S(lnS, `**DISTINCT:** ${dup.size ? `আগে দেখা ${bn(dup.size)}টা (লাল) **বাদ**।` : 'কোনোটাই দুইবার নেই।'}`, [Tbl('T', cols, out, { c: (r) => dup.has(r) ? 'no' : 'ok' })]); out = out.filter((r) => !dup.has(r)); }
  }
  const id = q.k !== 'set' && (q.group || (out[0] && out[0].env.group)) ? 'G' : 'T';
  if (q.order) {
    const val = (e, r) => { if (e.k === 'lit' && typeof e.v === 'number') return r.d[e.v - 1]; if (e.k === 'col' && !e.t) { const i = cols.findIndex((c) => c.c.toLowerCase() === e.c.toLowerCase()); if (i >= 0) return r.d[i]; } return ev(e, { ...r.env, al: Object.fromEntries(cols.map((c, i) => [c.c, r.d[i]])) }, X); };
    out = out.map((r, i) => [r, i]).sort((a, b) => ordBy(q.order, (e) => val(e, a[0]), (e) => val(e, b[0])) || a[1] - b[1]).map((x) => x[0]);
    if (S) S(q.ln.order, `**ORDER BY:** ${q.order.map((o) => o.desc ? 'বড় থেকে ছোট' : 'ছোট থেকে বড়').join(', তারপর ')} সাজালাম। ${n.order || ''}`, [Tbl(id, cols, out, { c: () => 'a' })]);
  }
  if (q.limit) {
    const l = ev(q.limit, {}, X), o = q.offset ? ev(q.offset, {}, X) : 0; if (S) S(q.ln.limit, `**LIMIT:** ${o ? `প্রথম ${bn(o)}টা **টপকে** তারপর ` : 'উপরের '}${bn(l)}টা রাখো, বাকি বাদ। ${n.limit || ''}`, [Tbl(id, cols, out, { c: (r, i) => i < o ? 'dim' : i < o + l ? 'ok' : 'no' })]); out = out.slice(o, o + l);
  }
  if (S) S(-1, `**ফল:** ${bn(out.length)}টা row। ${n.end || ''}`, [Tbl(id, cols, out, { label: '✅ ফল', c: () => 'ok' })]);
  return { cols, rows: out.map((r, i) => ({ k: 'f' + i, d: r.d })) };
}

/* ---------- INSERT / UPDATE / DELETE ---------- */
const SQLE = { dup: (v, c) => `ERROR 1062: Duplicate entry '${v}' for key '${c}'`, nn: (c) => `ERROR 1048: Column '${c}' cannot be null`, ck: (c) => `ERROR 3819: Check constraint (${c}) is violated`, fk: () => 'ERROR 1452: Cannot add or update a child row: a foreign key constraint fails', par: () => 'ERROR 1451: Cannot delete or update a parent row: a foreign key constraint fails' };
const ckAst = (s) => sqlParse('SELECT ' + s)[0].items[0].e;
function sqlRun(text, T, o = {}) {
  const st = sqlParse(text), db = o.db ? o.db() : sqlDB(), last = text.split('\n').length - 1; let view = [], res = null, snap = null, uid = 0, cur = 0; T && T.show(() => ({}), () => view);
  const S = T && ((l, msg, v) => { view = v; T.s('L' + (l < 0 ? cur : l), msg.trim()); });
  for (const s of st) {
    cur = s.L; const X = { db, ctes: {}, memo: new Map(), corr: new Set(), tr: S, n: o.n || {} };
    const t = s.t && (db[s.t] || sErr(`“${s.t}” নামে কোনো টেবিল নেই। আছে: ${Object.keys(db).join(', ')}`)), ci = (c) => { const i = t.cols.findIndex((x) => x.toLowerCase() === c.toLowerCase()); return i < 0 ? sErr(`${s.t} টেবিলে “${c}” নামে কলাম নেই।`) : i; };
    const cs = t && t.cols && t.cols.map((c) => ({ t: s.t, c, k: c })), V = (c, cc, rows = t.rows, label = s.t) => [Tbl('D', cs, rows, { label, c, cc })], env = (r) => ({ rel: { cols: cs }, row: r }), bad = (m, l, v) => { if (S) S(l, `❌ \`${m}\`। ডেটাবেস **মানা করে দিলো**, কিছুই বদলায়নি। ${o.n?.err || ''}`, v || V()); res = { err: m }; };
    const check = (d, self, skip) => { for (const c of t.nn) if (d[ci(c)] === null) return SQLE.nn(c); if (!skip) for (const c of [t.pk, ...t.uq].filter(Boolean)) { const v = d[ci(c)]; if (v !== null && t.rows.some((r) => r !== self && r.d[ci(c)] !== null && sCmp(r.d[ci(c)], v) === 0)) return SQLE.dup(v, c); } for (const c of t.ck) if (ev(ckAst(c), env({ d }), X) === 0) return SQLE.ck(c); for (const [c, [pt]] of Object.entries(t.fk)) { const v = d[ci(c)]; if (v !== null && db[pt] && !db[pt].rows.some((r) => r.d[0] === v)) return SQLE.fk(); } return null; };
    if (s.k === 'select' || s.k === 'set') { res = select(s, X, null); continue; }
    if (s.k === 'begin') { snap = structuredClone(db); if (S) S(s.L, `**START TRANSACTION:** এখন থেকে যা করবো সব **খসড়া**। ${o.n?.begin || ''}`, view.length ? view : [zT('📝 খসড়া শুরু')]); continue; }
    if (s.k === 'commit') { snap = null; if (S) S(s.L, `**COMMIT:** খসড়া পাকা হলো। এখন সবাই দেখতে পাবে, বিদ্যুৎ গেলেও থাকবে। ✅ ${o.n?.commit || ''}`, view); continue; }
    if (s.k === 'rollback') { if (snap) { for (const k in db) delete db[k]; Object.assign(db, snap); snap = null; } const nm = st.filter((x) => x.t).map((x) => x.t), u = [...new Set(nm)].filter((x) => db[x]); if (S) S(s.L, `**ROLLBACK:** সব খসড়া **ছিঁড়ে ফেললাম**। ঠিক আগের মতো! ↩️ ${o.n?.rollback || ''}`, u.map((x) => Tbl('D', db[x].cols.map((c) => ({ c, k: c })), db[x].rows, { label: x, c: () => 'ok' }))); continue; }
    if (s.k === 'view') { db[s.n] = { view: s.q }; const r = select(s.q, { ...X, tr: null }, null); if (S) S(s.L, `**CREATE VIEW:** query টার নাম দিলাম **${s.n}**। ডেটা কপি হয়নি, শুধু **প্রশ্নটা** সেভ হলো। ${o.n?.view || ''}`, [Tbl('V', r.cols, r.rows, { label: `জানালা: ${s.n}`, c: () => 'b' })]); continue; }
    if (s.k === 'create') { const c = s.cols; db[s.n] = { cols: c.map((x) => x.c), rows: [], pk: c.find((x) => x.pk)?.c || null, nn: c.filter((x) => x.nn).map((x) => x.c), uq: c.filter((x) => x.uq).map((x) => x.c), ck: c.filter((x) => x.ck).map((x) => x.ck), fk: Object.fromEntries(c.filter((x) => x.ref).map((x) => [x.c, x.ref])), def: Object.fromEntries(c.filter((x) => x.def).map((x) => [x.c, x.def.v])) }; if (S) S(s.L, `**CREATE TABLE:** খালি টেবিল **${s.n}** তৈরি। কলামগুলো ঠিক হলো, এখনো কোনো row নেই। ${o.n?.create || ''}`, [Tbl('D', c.map((x) => ({ c: x.c, k: x.c })), [], { label: s.n })]); continue; }
    if (s.k === 'alter') { const a = db[s.n] || sErr(`“${s.n}” টেবিল নেই।`), v = s.col.def ? s.col.def.v : null; a.cols.push(s.col.c); a.rows.forEach((r) => { r.d = [...r.d, v]; }); if (S) S(s.L, `**ALTER TABLE:** নতুন কলাম **${s.col.c}** এলো। পুরোনো সব row এ বসলো ${sf(v)}। ${o.n?.alter || ''}`, [Tbl('D', a.cols.map((c) => ({ c, k: c })), a.rows, { label: s.n, cc: (r, i) => i === a.cols.length - 1 ? 'on' : '' })]); continue; }
    if (s.k === 'drop') { if (S && t.cols) S(s.L, `**${s.t}** টেবিলটা দেখে নাও, শেষবারের মতো।`, V()); delete db[s.t]; if (S) S(s.L, `**DROP:** টেবিল, কলাম, ডেটা **সব শেষ**। 💥`, [zT('💨 ' + s.t + ' আর নেই', 'badt')]); continue; }
    if (s.k === 'truncate') { if (S) S(s.L, 'TRUNCATE এর আগে।', V()); t.rows = []; if (S) S(s.L, '**TRUNCATE:** সব row একবারে শেষ, কিন্তু **টেবিলটা আছে**। id আবার ১ থেকে শুরু হবে।', V()); continue; }
    if (s.k === 'insert') {
      const C = s.cols || t.cols, rows = s.q ? select(s.q, { ...X, tr: null }, null).rows.map((r) => r.d) : s.rows.map((r) => Object.assign(r.map((e) => ev(e, {}, X)), { ln: r.ln })); if (S) S(s.L, `**INSERT:** ${s.t} টেবিলে ${bn(rows.length)}টা নতুন row ঢুকবে।`, V()); const back = structuredClone(t.rows); let fail = null;
      for (const v of rows) {
        if (v.length !== C.length) sErr(`কলাম ${bn(C.length)}টা, কিন্তু মান দিয়েছ ${bn(v.length)}টা।`); const l = v.ln ?? s.L, d = t.cols.map((c) => { const i = C.findIndex((x) => x.toLowerCase() === c.toLowerCase()); return i >= 0 ? v[i] : c === t.pk ? Math.max(0, ...t.rows.map((r) => r.d[ci(c)])) + 1 : t.def[c] ?? null; }); C.forEach(ci);
        const ex = [t.pk, ...t.uq].filter(Boolean).map((c) => t.rows.find((r) => d[ci(c)] !== null && r.d[ci(c)] !== null && sCmp(r.d[ci(c)], d[ci(c)]) === 0)).find(Boolean);
        if (ex && s.dup) { if (S) S(l, `এই key এর row **আগে থেকেই আছে**! Error না দিয়ে ওটাকেই বদলাবো।`, V((r) => r === ex ? 'on' : '')); const nd = ex.d.slice(), ne = { rel: { cols: [...cs, ...t.cols.map((c) => ({ t: s.as || 'new', c }))], us: new Set(t.cols) }, row: { d: [...ex.d, ...d] } }, vf = (e) => e.k === 'fn' && e.f === 'VALUES' ? d[ci(e.a[0].c)] : e.k === 'bin' ? r4({ '+': vf(e.a) + vf(e.b), '-': vf(e.a) - vf(e.b), '*': vf(e.a) * vf(e.b), '/': vf(e.a) / vf(e.b) }[e.op]) : ev(e, ne, X); s.dup.forEach(([c, e]) => { nd[ci(c)] = vf(e); }); const old = ex.d; ex.d = nd; if (S) S(s.up, `**ON DUPLICATE KEY UPDATE:** ${s.dup.map(([c]) => `${c}: ${sf(old[ci(c)])} → **${sf(nd[ci(c)])}**`).join(', ')}`, V((r) => r === ex ? 'a' : '', (r, i) => r === ex && old[i] !== nd[i] ? 'ok' : '')); continue; }
        fail = check(d, null); const row = { k: 'n' + uid++, d }; if (fail) { bad(fail, l, [...V(), Tbl('N', cs, [row], { label: '🚫 ঢুকতে চেয়েছিল', c: () => 'no' })]); break; }
        t.rows.push(row); if (S) S(l, `**${sf(d[ci(t.cols.includes('name') ? 'name' : t.cols[0])])}** ঢুকলো। ${t.pk && !C.includes(t.pk) ? `id নিজেই বসলো: ${d[ci(t.pk)]}।` : ''} ${o.n?.insert || ''}`, V((r) => r === row ? 'ok' : ''));
      }
      if (fail) { t.rows = back; break; } res = { cols: cs, rows: t.rows };
    }
    if (s.k === 'update' || s.k === 'delete') {
      const hit = [], seen = new Map(); if (S) S(s.L, `**${s.k.toUpperCase()}:** ${s.where ? 'আগে WHERE দিয়ে ঠিক row গুলো খুঁজি।' : '😱 **WHERE নেই!** তার মানে টেবিলের **সব row**!'}`, V());
      t.rows.forEach((r) => { const v = s.where ? ev(s.where, env(r), X) : 1; seen.set(r, v); if (v) hit.push(r); if (S && s.where && t.rows.length <= 10) S(s.wl, `\`${tell(s.where, env(r), X)}\` → ${v ? '**এইটা** 🎯' : 'না'}`, V((x) => x === r ? (v ? 'on' : 'dim') : seen.get(x) ? 'on' : '')); });
      if (s.k === 'update') {
        const nw = hit.map((r) => { const d = r.d.slice(); s.set.forEach(([c, e]) => { d[ci(c)] = ev(e, { rel: { cols: cs }, row: { d } }, X); }); return d; }); let f = null; hit.forEach((r, i) => { f ||= check(nw[i], r); }); if (f) { bad(f, s.sl); break; }
        const old = new Map(hit.map((r) => [r, r.d])); hit.forEach((r, i) => { r.d = nw[i]; }); if (S) S(s.sl, `**SET:** ${bn(hit.length)}টা row বদলালো${hit.length === 1 ? `: ${s.set.map(([c]) => `${c} ${sf(old.get(hit[0])[ci(c)])} → **${sf(hit[0].d[ci(c)])}**`).join(', ')}` : ''}। ${o.n?.set || ''}`, V((r) => hit.includes(r) ? 'a' : '', (r, i) => old.has(r) && old.get(r)[i] !== r.d[i] ? 'ok' : ''));
      } else {
        const ids = hit.map((r) => r.d[0]), kidsT = Object.entries(db).flatMap(([n, q]) => q.fk ? Object.entries(q.fk).filter(([, f]) => f[0] === s.t).map(([c, f]) => ({ n, q, c: q.cols.indexOf(c), act: f[1], col: c })) : []).map((z) => ({ ...z, rows: z.q.rows.filter((r) => ids.includes(r.d[z.c]) && !(z.q === t && hit.includes(r))) })).filter((z) => z.rows.length), two = (c, z) => [...V(c), Tbl('K', z.q.cols.map((x) => ({ c: x, k: x })), z.q.rows, { label: z.n, c: (r) => z.rows.includes(r) ? 'no' : '' })], blk = kidsT.find((z) => z.act === 'RESTRICT');
        if (blk) { bad(SQLE.par(), s.L, two((r) => hit.includes(r) ? 'no' : '', blk)); break; }
        if (S) S(s.L, `এই ${bn(hit.length)}টা row মোছা হবে।`, kidsT[0] ? two((r) => hit.includes(r) ? 'no' : '', kidsT[0]) : V((r) => hit.includes(r) ? 'no' : ''));
        t.rows = t.rows.filter((r) => !hit.includes(r)); kidsT.forEach((z) => { if (z.act === 'CASCADE') z.q.rows = z.q.rows.filter((r) => !z.rows.includes(r)); else z.rows.forEach((r) => { r.d = r.d.slice(); r.d[z.c] = null; }); });
        if (S) S(s.L, `**মুছে গেলো।** ${kidsT.map((z) => z.act === 'CASCADE' ? `**CASCADE:** ${z.n} এর ${bn(z.rows.length)}টা child row ও সাথে গেলো!` : `**SET NULL:** ${z.n} এর ${bn(z.rows.length)}টা row এ ${z.col} এখন NULL।`).join(' ')} ${o.n?.del || ''}`, kidsT[0] ? two(() => '', { ...kidsT[0], rows: [] }) : V());
      }
      res = { cols: cs, rows: t.rows };
    }
  }
  sqlRun.db = db; return res;
}
/* ফলকে এক লাইনে: খেলা ও পরীক্ষার জন্য */
const sqlOut = (r) => r.err ? 'ERROR' : r.rows.map((x) => x.d.map(sf).join(' ')).join(', ');

/* লেখার রঙ */
const SQLKW = /^(select|from|where|group|by|having|order|limit|offset|join|inner|left|right|cross|outer|on|as|and|or|not|in|is|null|like|between|union|intersect|except|all|distinct|case|when|then|else|end|exists|with|recursive|set|values|insert|into|update|delete|create|table|view|index|alter|add|column|drop|truncate|primary|key|foreign|references|unique|check|default|auto_increment|asc|desc|over|partition|rows|preceding|current|row|unbounded|start|transaction|begin|commit|rollback|for|share|skip|locked|nowait|explain|analyze|duplicate|int|varchar|decimal|datetime|timestamp|date|boolean|text|json|float|enum|char|cascade|restrict|trigger|before|after|each|procedure|call|if|signal|sqlstate|event|every|schedule|do|grant|revoke|to|user|identified|match|against|fulltext|session|isolation|level|read|committed|uncommitted|repeatable|serializable|savepoint|true|false|separator|using|constraint|engine|modify|rename)$/i;
const paintSql = (l) => l.replace(/(--.*$|(?:^|\s)#.*$|\/\/.*$)|('(?:[^']|'')*'|"(?:[^"])*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][\w]*)|([&<>])/g, (m, c, s, n, w, e) => c ? `<span class="c">${esc(c)}</span>` : s ? `<span class="s">${esc(s)}</span>` : n ? `<span class="m">${n}</span>` : w ? SQLKW.test(w) ? `<span class="k">${w}</span>` : w : esc(e));
