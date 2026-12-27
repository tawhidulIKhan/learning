/* SQL চ্যাপ্টার ২৬–৪১ : ভেতরের কলকব্জা, নিরাপত্তা, বড় করা, প্রজেক্ট */
const H = (a) => a.split(' ').map((c) => ({ c })), RW = (a) => a.map((d, i) => ({ k: i, d }));
Q('json', { ch: 26, t: 'JSON: এক ঘরে পুরো বাক্স', story: '🎒 ফোনের আছে RAM, বইয়ের আছে পাতা, জামার আছে সাইজ। সবার জন্য আলাদা কলাম বানালে শত শত **খালি ঘর**! তাই বিশেষ তথ্যগুলো এক JSON ব্যাগে রাখো, দরকারে **ঠিকানা ধরে** বের করো।', tip: '`->>` লেখা বের করে। যেটা দিয়ে বারবার খোঁজো সেটা সাধারণ কলামে রাখো, JSON এ না।', say: 'যার তথ্য একেক রকম, তার জন্য JSON column; ->> দিয়ে extract, generated column দিয়ে index।',
  db: () => ({ items: tbl('id name specs', [[1, 'Redmi', '{"ram":8,"color":"নীল"}'], [2, 'iPhone', '{"ram":6,"color":"কালো"}'], [3, 'বই', '{"pages":320}']]) }),
  sql: `SELECT name,
       specs->>'$.ram' AS ram,
       specs->>'$.pages' AS pages
FROM items
WHERE specs->>'$.ram' >= 6;`, n: { where: 'বইয়ের ব্যাগে ram নেই, তাই NULL, তাই বাদ।' } });
Q('procedure', { ch: 27, t: 'Stored procedure: সেভ করা রেসিপি', concept: true, in: { balance: 500 }, fix: (i) => (i.balance < 0 || i.balance > 9999) && 'balance ০ থেকে ৯৯৯৯।', story: '📜 “টাকা পাঠাও” মানে ৪টা কাজ: দেখো আছে কি না, একজন থেকে কমাও, আরেকজনে বাড়াও, খাতায় লেখো। পুরো রেসিপিটা ডেটাবেসের ভেতরেই রেখে **এক নামে call করো**।', tip: 'বেশিরভাগ ব্যবসার নিয়ম অ্যাপের কোডে রাখাই ভালো (টেস্ট ও Git সহজ)। টাকার মতো জরুরি কাজে procedure ভালো।', say: 'Procedure DB তে চলে, round-trip কমায় ও permission সহজ; কিন্তু testing, versioning কঠিন।',
  code: `CREATE PROCEDURE send_money(IN p_amount INT)
BEGIN
  SELECT balance INTO v_bal FROM wallets
    WHERE name = 'রিমি' FOR UPDATE; //@a
  IF v_bal < p_amount THEN //@b
    SIGNAL SQLSTATE '45000'; -- যথেষ্ট টাকা নেই //@x
  END IF;
  UPDATE wallets SET balance = balance - p_amount
    WHERE name = 'রিমি'; //@c
  UPDATE wallets SET balance = balance + p_amount
    WHERE name = 'সাদ'; //@d
END;
CALL send_money(300); //@s`,
  go(T, { balance }) { let a = balance, b = 100, h = -1, c = 'on'; T.show(() => ({ p_amount: 300 }), () => [Tbl('w', H('name balance'), RW([['রিমি', a], ['সাদ', b]]), { label: 'wallets', cc: (r, i) => i === 1 && r.k === h ? c : '' })]); T.s('s', 'অ্যাপ শুধু বললো: **CALL send_money(300)**। বাকিটা ডেটাবেসের ভেতরে।'); h = 0; T.s('a', `রিমির আছে ${balance}। \`FOR UPDATE\`: এখন অন্য কেউ এটা ছুঁতে পারবে না।`); if (balance < 300) { c = 'no'; T.s('b', `${balance} < 300, মানে **যথেষ্ট নেই**!`); T.s('x', 'SIGNAL দিয়ে error ছুড়লো। কিছুই বদলায়নি। 🛑'); return; } T.s('b', 'যথেষ্ট আছে, এগিয়ে যাও।'); a -= 300; c = 'no'; T.s('c', 'রিমির কমলো ৩০০।'); b += 300; h = 1; c = 'ok'; T.s('d', 'সাদের বাড়লো ৩০০। এক call এই পুরো কাজ শেষ। ✅'); } });
Q('trigger', { ch: 28, t: 'Trigger: নিজে নিজে চলা ঘণ্টা', concept: true, story: '🔔 দরজা খুললেই ঘণ্টা বাজে, কাউকে বাজাতে হয় না। কেউ পণ্যের দাম বদলালেই ডেটাবেস **নিজে থেকে** ইতিহাসের খাতায় লিখে রাখে কে কত থেকে কত করলো।', tip: 'Trigger **লুকানো** জাদু, তাই কম ব্যবহার করো। Audit log এর মতো কাজে দারুণ।', say: 'Trigger INSERT/UPDATE/DELETE এ row ধরে চলে (OLD, NEW); audit এ ভালো, কিন্তু লুকানো খরচ ও debug কঠিন।',
  code: `CREATE TRIGGER price_log
AFTER UPDATE ON products //@t
FOR EACH ROW
  INSERT INTO price_history
  VALUES (OLD.name, OLD.price, NEW.price); //@l
-- কেউ একজন শুধু এটুকু লিখলো:
UPDATE products SET price = 30000 //@u
WHERE name = 'Redmi';`,
  go(T) { let p = 28000, log = [], s = 0; T.show(() => ({}), () => [Row(Tbl('p', H('name price'), RW([['Redmi', p], ['DDIA', 3500]]), { label: 'products', max: 260, cc: (r, i) => r.k === 0 && i === 1 && s ? 'on' : '' }), s === 2 ? Sc('b', 70, 60, [bx('g', 0, 30, 60, 46, '🔔', 'on', { fs: 24 })]) : null, Tbl('h', H('name old new'), RW(log), { label: 'price_history', max: 260, c: () => 'ok' }))]); T.s('t', 'ঘণ্টা লাগালাম: products এ UPDATE হলেই বাজবে।'); p = 30000; s = 1; T.s('u', 'কেউ দাম বদলালো। সে ইতিহাসের কথা **জানেও না**।'); s = 2; T.s('t', '🔔 Trigger নিজে নিজে চললো! `OLD` = 28000, `NEW` = 30000।'); log = [['Redmi', 28000, 30000]]; T.s('l', 'ইতিহাস লেখা হয়ে গেলো। কে কবে বদলেছে, লুকানোর উপায় নেই।'); } });
Q('fulltext', { ch: 29, t: 'Full-text: বইয়ের পেছনের সূচি', concept: true, in: { word: 'মাছ' }, opts: { word: ['মাছ', 'ভাত', 'বিড়াল'] }, story: '📖 বইয়ে “মাছ” শব্দটা কোথায় আছে? প্রতিটা পাতা পড়বে (LIKE), নাকি **পেছনের সূচি** দেখবে: “মাছ: ১, ৩ পাতা”? FULLTEXT index ঠিক সেই সূচি।', tip: 'খুব ছোট বা সাধারণ শব্দ (“the”, “a”) সূচিতে থাকে না। বাংলার জন্য ngram parser লাগে।', say: 'FULLTEXT inverted index: শব্দ → কোন row; relevance score দেয়; LIKE %x% full scan।',
  code: ({ word }) => `CREATE FULLTEXT INDEX ft ON posts(body)
  WITH PARSER ngram; //@i
SELECT * FROM posts
WHERE MATCH(body) AGAINST('${word}'); //@m
-- সাজানো: যেখানে শব্দটা বেশি, সে আগে //@r`,
  go(T, { word }) { const P = ['বিড়াল মাছ খায়', 'মা ভাত রাঁধে', 'মাছ ভাত মাছ ভাজা', 'বিড়াল ঘুমায়'], ix = {}; let n = 0, f = null; T.show(() => ({}), () => [Tbl('p', H('id body'), RW(P.map((b, i) => [i + 1, b])), { label: 'posts', c: (r, i) => f ? (f.includes(i + 1) ? 'ok' : 'dim') : i === n - 1 ? 'on' : '' }), zM('সূচি: শব্দ → কোন কোন পোস্ট', Object.entries(ix).filter(([k]) => ['মাছ', 'ভাত', 'বিড়াল'].includes(k)).map(([k, v]) => [k, v.join(', ')]), (k) => f && k === word ? 'on' : '')]); P.forEach((b, i) => { n = i + 1; b.split(' ').forEach((w) => { ix[w] ||= []; if (!ix[w].includes(i + 1)) ix[w].push(i + 1); }); T.s('i', `পোস্ট ${bn(i + 1)} এর শব্দগুলো সূচিতে লিখলাম।`); }); f = ix[word]; T.s('m', `“${word}” খুঁজতে একটাও পোস্ট পড়িনি! সূচি বললো: **${f.map(bn).join(', ')}**।`); T.s('r', word === 'মাছ' ? 'পোস্ট ৩ এ “মাছ” দুইবার, তাই সে **আগে** দেখাবে।' : 'লাখ লাখ পোস্ট হলেও একই গতি। ⚡'); } });
const BT = (root, o) => { const mk = (n) => ({ k: n.k, t: n.t, c: o(n) || '', n: n.n || '', ch: (n.ch || []).map(mk) }); return NTree('bt', mk(root), { bw: 92, gap: 14, label: 'B+Tree index' }); };
Q('index', { ch: 30, t: 'Index: পাতা উল্টে, না সূচি দেখে?', concept: true, in: { idx: 'index ছাড়া', find: 42 }, opts: { idx: ['index ছাড়া', 'index সহ'] }, fix: (i) => ![5, 12, 18, 23, 31, 37, 42, 50, 58, 66, 71, 80].includes(i.find) && 'এগুলোর একটা দাও: 5, 12, 18, 23, 31, 37, 42, 50, 58, 66, 71, 80', story: '📚 ৫০০ পাতার বইয়ে একটা শব্দ খুঁজছ। **প্রতিটা পাতা** উল্টাবে, নাকি পেছনের **সাজানো সূচি** দেখে সোজা ঠিক পাতায় যাবে? Index ই সেই সূচি।', tip: 'Index পড়া দ্রুত করে, কিন্তু প্রতিটা INSERT/UPDATE এ সূচিও ঠিক করতে হয়। তাই সব কলামে না।', say: 'B+Tree index এ O(log n) seek, না থাকলে full table scan; write ধীর ও জায়গা বেশি লাগে।',
  code: ({ idx, find }) => (idx === 'index সহ' ? 'CREATE INDEX idx_age ON users(age); //@i\n' : '-- কোনো index নেই //@i\n') + `SELECT * FROM users
WHERE age = ${find}; //@q
-- মোট কয়টা দেখতে হলো? //@r`,
  go(T, { idx, find }) { const L = [[5, 12, 18], [23, 31, 37], [42, 50, 58], [66, 71, 80]], root = { k: 'r', t: '42', ch: [{ k: 'a', t: '23', ch: [{ k: 'l0', t: L[0].join(' ') }, { k: 'l1', t: L[1].join(' ') }] }, { k: 'b', t: '66', ch: [{ k: 'l2', t: L[2].join(' ') }, { k: 'l3', t: L[3].join(' ') }] }] }; let n = 0, cur = null, seen = []; if (idx === 'index সহ') { T.show(() => ({ 'পড়লাম': n + ' পাতা' }), () => [BT(root, (q) => q.k === cur ? 'on' : seen.includes(q.k) ? 'ok' : '')]); T.s('i', 'সূচি **সাজানো**, আর tree এর মতো: উপরে লেখা কোন দিকে যাবে, নিচে আসল value।'); const li = L.findIndex((x) => x.includes(find)), path = ['r', li < 2 ? 'a' : 'b', 'l' + li], why = [`${find} ${find < 42 ? '< 42, বামে যাও' : '≥ 42, ডানে যাও'}।`, li < 2 ? `${find} ${find < 23 ? '< 23, বামে' : '≥ 23, ডানে'}।` : `${find} ${find < 66 ? '< 66, বামে' : '≥ 66, ডানে'}।`, `পাতায় পেয়ে গেলাম **${find}**!`]; path.forEach((p, i) => { if (cur) seen.push(cur); cur = p; n++; T.s('q', why[i]); }); T.s('r', 'মাত্র **৩টা পাতা**। ১০ লাখ মানুষ হলেও প্রায় ৩–৪টা! ⚡'); } else { const A = [58, 12, 71, 5, 42, 31, 80, 18, 66, 23, 50, 37]; let i = -1; T.show(() => ({ 'পড়লাম': n + ' row' }), () => [zA('users.age (এলোমেলো)', A, { c: (q) => q === i ? (A[q] === find ? 'ok' : 'on') : q < i ? 'dim' : '' })]); T.s('i', 'Row গুলো এলোমেলো পড়ে আছে।'); for (i = 0; i < A.length; i++) { n++; T.s('q', A[i] === find ? `**${find}** পেয়েছি! কিন্তু আরও থাকতে পারে, তাই থামা যাবে না।` : `${A[i]}? না।`); } i = 99; T.s('r', `**${bn(A.length)}টাই** দেখতে হলো (full table scan)। ১০ লাখ হলে ১০ লাখ! 🐢`); } } });
Q('composite', { ch: 30, t: 'Composite index: বাম দিকের নিয়ম', concept: true, in: { where: "city = 'Dhaka'" }, opts: { where: ["city = 'Dhaka'", "city = 'Dhaka' AND age = 30", 'age = 30'] }, story: '📒 ফোনবুক সাজানো **আগে পদবি, তারপর ডাকনাম**। পদবি জানলে খুব দ্রুত। কিন্তু শুধু ডাকনাম “Rafi” জানলে? পুরো বই পড়তে হবে, Rafi রা **সব জায়গায় ছড়ানো**।', tip: '`INDEX(a, b)` কাজ করে a এর জন্য, আর a+b এর জন্য। **শুধু b** এর জন্য না।', say: 'Leftmost prefix rule; equality column আগে, তারপর range/sort column।',
  code: ({ where }) => `CREATE INDEX i ON users(city, age); //@i
SELECT * FROM users
WHERE ${where}; //@q`,
  go(T, { where }) { const D0 = [['Bogura', 22], ['Bogura', 30], ['Dhaka', 18], ['Dhaka', 30], ['Dhaka', 45], ['Khulna', 30], ['Sylhet', 19], ['Sylhet', 30]], hit = (r) => (!where.includes('city') || r[0] === 'Dhaka') && (!where.includes('age') || r[1] === 30), bad = !where.includes('city'); let i = -1, s = 0; T.show(() => ({}), () => [Tbl('x', H('city age'), RW(D0), { label: 'index: আগে city, তারপর age', c: (r, q) => s === 2 ? (hit(r.d) ? 'ok' : 'dim') : bad && s === 1 && q <= i ? (hit(r.d) ? 'ok' : 'no') : s === 1 && !bad && hit(r.d) ? 'on' : '' })]); T.s('i', 'দেখো: শহর ধরে সাজানো, **একই শহরের ভেতরে** বয়স ধরে।'); s = 1; if (bad) { i = 3; T.s('q', '৩০ বছরের লোক খুঁজছি। তারা **সব শহরে ছড়ানো**! লাফ দেওয়ার জায়গা নেই।'); i = 7; T.s('q', 'পুরোটাই দেখতে হলো। Index আছে, কিন্তু **কাজে লাগলো না**। 🐢'); } else T.s('q', where.includes('age') ? 'সোজা Dhaka তে লাফ, তার ভেতরে ৩০ ও সাজানো, তাই **ঠিক এক জায়গায়**!' : 'Dhaka র সবাই **পাশাপাশি**। শুরুতে লাফ দিয়ে টানা পড়ে গেলাম।'); s = 2; T.s('q', bad ? 'শুধু age দিয়ে খুঁজলে আলাদা `INDEX(age)` লাগবে।' : 'Index পুরো কাজে লাগলো। ⚡'); } });
Q('covering', { ch: 30, t: 'Covering index: বই খুলতেই হলো না', concept: true, in: { cols: 'name, city, phone' }, opts: { cols: ['name, city, phone', 'city, age'] }, story: '📑 সূচিতে লেখা “বিড়াল, পাতা ৪২”। ছবি দেখতে হলে ৪২ পাতায় যেতে হবে। কিন্তু যা জানতে চাও সেটা **সূচিতেই লেখা** থাকলে? বই খোলার দরকারই নেই!', tip: 'EXPLAIN এ `Using index` দেখলে বুঝবে: শুধু index থেকেই উত্তর এসেছে।', say: 'Secondary index এ PK থাকে, তাই বাকি column এর জন্য দ্বিতীয় lookup লাগে; covering index সেটা বাঁচায়।',
  code: ({ cols }) => `CREATE INDEX i ON users(city, age);
SELECT ${cols} //@s
FROM users
WHERE city = 'Dhaka'; //@w`,
  go(T, { cols }) { const C = cols === 'city, age'; let s = 0, g = []; T.show(() => ({ 'টেবিলে যাওয়া': g.length }), () => [Row(Tbl('i', H('city age id'), RW([['Bogura', 22, 7], ['Dhaka', 18, 4], ['Dhaka', 30, 1], ['Dhaka', 45, 6]]), { label: 'index', max: 240, c: (r) => s && r.k > 0 ? (C ? 'ok' : 'on') : '' }), Tbl('t', H('id name city phone'), RW([[1, 'Rahim', 'Dhaka', '0171'], [4, 'Tania', 'Dhaka', '0191'], [6, 'Mim', 'Dhaka', '0151'], [7, 'Arif', 'Bogura', '0131']]), { label: 'আসল টেবিল', max: 340, c: (r) => g.includes(r.d[0]) ? 'on' : '' }))]); s = 1; T.s('w', 'Index এ Dhaka র ৩ জনকে সাথে সাথেই পেলাম।'); if (C) { T.s('s', 'চাই শুধু city আর age। **দুটোই index এ আছে!** টেবিলে যেতেই হলো না। ⚡⚡'); return; } for (const id of [4, 1, 6]) { g = [...g, id]; T.s('s', `name আর phone index এ নেই। তাই id **${id}** নিয়ে আসল টেবিলে গেলাম।`); } T.s('s', '৩ জনের জন্য ৩ বার দৌড়। হাজার জন হলে হাজার বার!'); } });
Q('sargable', { ch: 30, t: 'কলামের গায়ে ফাংশন দিও না', concept: true, in: { q: 'YEAR(order_date) = 2025' }, opts: { q: ['YEAR(order_date) = 2025', "order_date >= '2025-01-01'"] }, story: '🎭 সূচি সাজানো আসল নামে। তুমি বললে, “নামটা **উল্টো করে** লিখলে যেটা ‘মির’ হয়।” এখন সূচি অকেজো, প্রতিটা নাম উল্টে দেখতে হবে!', tip: 'কলামকে একা থাকতে দাও: `col >= …`। হিসাবটা **অন্য পাশে** করো।', say: 'Function(column), leading wildcard, type mismatch এ index কাজে লাগে না; predicate sargable রাখো।',
  code: ({ q }) => `-- INDEX(order_date) আছে
SELECT * FROM orders
WHERE ${q}${q.includes('>=') ? "\n  AND order_date < '2026-01-01'" : ''}; //@q
-- EXPLAIN: ${q.includes('YEAR') ? 'type = ALL 🐢' : 'type = range ⚡'} //@e`,
  go(T, { q }) { const bad = q.includes('YEAR'), D0 = ['2023-04-02', '2024-02-11', '2024-12-30', '2025-01-15', '2025-06-08', '2025-11-03', '2026-02-01']; let i = -1, s = 0; T.show(() => ({}), () => [Tbl('x', H(bad ? 'order_date YEAR()' : 'order_date'), RW(D0.map((d, j) => bad ? [d, j <= i ? +d.slice(0, 4) : undefined] : [d])), { label: 'index (সাজানো)', c: (r, j) => s === 2 ? (r.d[0].startsWith('2025') ? 'ok' : 'dim') : bad ? (j === i ? 'on' : j < i ? 'dim' : '') : s === 1 && j === 3 ? 'on' : '' })]); T.s('q', bad ? 'সূচিতে আছে পুরো তারিখ, `YEAR()` এর ফল **নেই**। তাই প্রতিটায় ফাংশন চালাতে হবে।' : 'কলামটা একা আছে, সূচি কাজে লাগবে।'); if (bad) for (i = 0; i < 7; i++) T.s('q', `YEAR(${D0[i]}) = ${D0[i].slice(0, 4)}`); else { s = 1; T.s('q', 'সাজানো সূচিতে **এক লাফে** 2025-01-01 এর পরের প্রথমটায়।'); } s = 2; T.s('e', bad ? 'ফল ঠিক, কিন্তু **সব row** দেখতে হলো।' : 'ওখান থেকে 2026 পর্যন্ত টানা পড়লাম। ফল একই, কাজ অনেক কম।'); } });
Q('explain', { ch: 31, t: 'EXPLAIN: ডেটাবেসের পরিকল্পনা পড়া', concept: true, in: { index: 'নেই' }, opts: { index: ['নেই', 'আছে'] }, story: '🗺️ ভ্রমণের আগে Google Maps দেখায় কোন পথে যাবে, কত সময়। **EXPLAIN** দেখায় ডেটাবেস কোন পথে খুঁজবে, কয়টা row ছোঁবে। ধীর query সারানোর **প্রথম ধাপ**।', tip: '`type` দেখো: ALL 🐢 < index < range < ref < const ⚡। আর `rows` যত কম তত ভালো।', say: 'EXPLAIN এ type, key, rows, Extra দেখি; EXPLAIN ANALYZE আসল সময় দেয়; Using filesort/temporary দেখলে সাবধান।',
  code: ({ index }) => `${index === 'আছে' ? 'CREATE INDEX i ON orders(customer_id, order_date);\n' : ''}EXPLAIN
SELECT * FROM orders
WHERE customer_id = 42
ORDER BY order_date DESC
LIMIT 10; //@q
-- ফল পড়ি //@r
-- সিদ্ধান্ত //@d`,
  go(T, { index }) { const Y = index === 'আছে', R0 = Y ? [['type', 'ref', 'একটা মান দিয়ে index এ খোঁজা'], ['key', 'i', 'এই index ব্যবহার করছে'], ['rows', '10', 'আনুমানিক কয়টা পড়বে'], ['Extra', '–', 'আলাদা সাজানো লাগেনি']] : [['type', 'ALL', 'পুরো টেবিল পড়বে!'], ['key', 'NULL', 'কোনো index নেই'], ['rows', '1000000', 'দশ লাখ row!'], ['Extra', 'filesort', 'তারপর আলাদা করে সাজাবে']]; let n = 0; T.show(() => ({}), () => [Tbl('e', [{ c: 'ঘর' }, { c: 'মান' }, { c: 'মানে' }], RW(R0.slice(0, n)), { label: 'EXPLAIN', cc: (r, i) => i === 1 ? (Y ? 'ok' : 'no') : '' }), zT(n > 3 ? (Y ? '⏱️ ~১ms' : '⏱️ ~৮০০ms') : ' ', Y ? 'good' : 'badt')]); T.s('q', 'Query চালালাম না, শুধু **পরিকল্পনা** জিজ্ঞেস করলাম।'); R0.forEach((r, i) => { n = i + 1; T.s('r', `**${r[0]} = ${r[1]}**: ${r[2]}।`); }); T.s('d', Y ? 'Index এ customer ধরে আছে, ভেতরে তারিখ **আগেই সাজানো**। তাই ১০টা পড়েই শেষ!' : 'ওষুধ: `INDEX(customer_id, order_date)`। উপরে index = **আছে** বেছে দেখো।'); } });
Q('transaction', { ch: 32, t: 'Transaction: হয় সবটা, নয় কিছুই না', story: '💸 রিমি সাদকে ২০০ টাকা পাঠালো। রিমির থেকে কাটা গেলো, আর ঠিক তখনই **বিদ্যুৎ গেলো**! টাকা গেলো কোথায়? Transaction বলে: দুই কাজ **একসাথে গাঁথা**, হয় দুটোই হবে, নয় একটাও না।', tip: 'একাধিক INSERT/UPDATE একসাথে সত্যি হতে হলে → transaction। শেষ লাইন `ROLLBACK` করে চালিয়ে দেখো!', say: 'ACID: Atomic, Consistent, Isolated, Durable; COMMIT পাকা করে, ROLLBACK ফেরায়।',
  db: () => ({ wallets: tbl('id name balance', [[1, 'রিমি', 500], [2, 'সাদ', 100]], { ck: ['balance >= 0'] }) }),
  sql: `START TRANSACTION;
UPDATE wallets SET balance = balance - 200
WHERE id = 1;
UPDATE wallets SET balance = balance + 200
WHERE id = 2;
COMMIT;`, n: { set: 'এখনো শুধু **আমি** দেখছি, বাকিরা পুরোনোটাই দেখছে।', commit: 'মোট টাকা আগেও ৬০০, এখনো ৬০০।' } });
Q('crash', { ch: 32, t: 'মাঝপথে বিদ্যুৎ গেলে', concept: true, in: { tx: 'ছাড়া' }, opts: { tx: ['ছাড়া', 'সহ'] }, story: '⚡ টাকা কাটার পর, জমা দেওয়ার আগে সার্ভার বন্ধ! Transaction **ছাড়া** আর **সহ** দুই রকম হয়। বোতাম বদলে দেখো।', tip: 'সার্ভার আবার চালু হলে InnoDB নিজের খাতা (undo log) দেখে অসমাপ্ত কাজ **ফিরিয়ে দেয়**।', say: 'Atomicity undo log দিয়ে: crash recovery তে uncommitted transaction rollback হয়।',
  code: ({ tx }) => (tx === 'সহ' ? 'START TRANSACTION; //@s\n' : '-- transaction নেই, প্রতিটা লাইন সাথে সাথে পাকা //@s\n') + `UPDATE wallets SET balance = balance - 200
WHERE name = 'রিমি'; //@a
-- ⚡ বিদ্যুৎ গেলো! //@x
UPDATE wallets SET balance = balance + 200
WHERE name = 'সাদ'; -- চললোই না
-- সার্ভার আবার চালু //@r`,
  go(T, { tx }) { const Y = tx === 'সহ'; let a = 500, s = '🟢 চালু', c = 'ok', h = ''; T.show(() => ({ 'মোট টাকা': a + 100 }), () => [Row(Sc('m', 160, 60, [bx('s', 0, 30, 140, 46, s, c)], '🖥️ সার্ভার'), Tbl('w', H('name balance'), RW([['রিমি', a], ['সাদ', 100]]), { label: 'wallets', max: 260, cc: (r, i) => r.k === 0 && i ? h : '' }))]); T.s('s', Y ? 'এখন থেকে সব **খসড়া**।' : 'প্রতিটা UPDATE আলাদা, সাথে সাথে পাকা।'); a = 300; h = 'on'; T.s('a', 'রিমির থেকে ২০০ কাটা হলো।'); s = '⚡ বন্ধ'; c = 'no'; T.s('x', 'ঠিক এই সময় সব অন্ধকার! সাদ এখনো টাকা পায়নি।'); s = '🟢 চালু'; c = 'ok'; if (Y) { a = 500; h = 'ok'; T.s('r', 'COMMIT হয়নি দেখে ডেটাবেস খসড়া **ফিরিয়ে দিলো**। মোট ৬০০, একটাও টাকা হারায়নি। ✅'); } else { h = 'no'; T.s('r', 'রিমির কাটা গেছে, সাদ পায়নি। মোট ছিল ৬০০, এখন **৪০০**! ২০০ টাকা হাওয়া। 😱'); } } });
const DUO = (id, ch, t, o) => Q(id, { ch, t, concept: true, ...o });
/* দুজনের পাশাপাশি কাজ: rows=[কে(0/1), লেখা, রঙ] */
const duo = (a, b, rows, n) => Sc('duo', 640, 40 + Math.max(3, rows.length) * 36, [bx('ha', -165, 16, 300, 30, a, 'a'), bx('hb', 165, 16, 300, 30, b, 'b'), rows.slice(0, n).map(([w, s, c], i) => bx('x' + i, w === 2 ? 0 : w ? 165 : -165, 56 + i * 36, w === 2 ? 620 : 300, 30, s, i === n - 1 ? 'on' : c || '', { fs: 14 }))]);
DUO('isolation', 33, 'অন্যের খসড়া কি দেখা যায়?', { in: { level: 'READ UNCOMMITTED' }, opts: { level: ['READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ'] }, story: '👀 সাদ দাম বদলাচ্ছে, এখনো সেভ করেনি। তুমি ওই মুহূর্তে কী দেখবে? **কতটা আড়াল** থাকবে, সেটাই isolation level। MySQL এ ডিফল্ট: REPEATABLE READ।', tip: 'Dirty read = খসড়া দেখে ফেলা। Non-repeatable = একই প্রশ্নে দুই উত্তর। REPEATABLE READ এ দুটোই বন্ধ।', say: 'চার level: RU, RC, RR (MySQL default), Serializable; যত উপরে তত কম anomaly, তত কম concurrency।',
  code: ({ level }) => `SET SESSION TRANSACTION ISOLATION LEVEL
  ${level}; //@s
-- তুমি: SELECT price … //@1
-- সাদ:  UPDATE … (COMMIT করেনি) //@u
-- তুমি: SELECT price … //@2
-- সাদ:  COMMIT //@c
-- তুমি: SELECT price … //@3`,
  go(T, { level }) { const a = level === 'READ UNCOMMITTED' ? 50 : 100, b = level === 'REPEATABLE READ' ? 100 : 50, R0 = [[0, 'দাম কত? → 100', 'ok'], [1, 'দাম = 50 করলাম (খসড়া)', ''], [0, `দাম কত? → ${a}`, a === 50 ? 'no' : 'ok'], [1, 'COMMIT', 'ok'], [0, `দাম কত? → ${b}`, level === 'READ COMMITTED' ? 'no' : 'ok']]; let n = 0; T.show(() => ({}), () => [duo('🧑 তুমি', '👨 সাদ', R0, n)]); T.s('s', `Level: **${level}**। দুজনেই transaction শুরু করলো।`); n = 1; T.s('1', 'তুমি দেখলে ১০০।'); n = 2; T.s('u', 'সাদ ৫০ লিখলো, কিন্তু এখনো **পাকা না**।'); n = 3; T.s('2', a === 50 ? 'তুমি তার **খসড়া** দেখে ফেললে! সে ROLLBACK করলে? এটাই **dirty read**। ❌' : 'এখনো ১০০। খসড়া লুকানো আছে। ✅'); n = 4; T.s('c', 'এবার সাদ পাকা করলো।'); n = 5; T.s('3', level === 'REPEATABLE READ' ? 'তবুও ১০০! তোমার transaction শুরুর সময়ের **ছবি** (snapshot) দেখছ। শেষ হলে নতুনটা দেখবে।' : level === 'READ COMMITTED' ? 'এবার ৫০। একই প্রশ্ন, **দুই উত্তর**: non-repeatable read।' : '৫০।'); } });
DUO('lost-update', 33, 'শেষ পিসটা দুজনকে বেচে দিলে!', { in: { fix: 'কিছু না' }, opts: { fix: ['কিছু না', 'FOR UPDATE', 'এক UPDATE এ'] }, story: '🎫 শেষ **একটা** টিকিট। রিমি আর সাদ একই মুহূর্তে দেখলো “১টা আছে”, দুজনেই কিনলো। এখন এক সিটে দুজন! Flash sale এর সবচেয়ে বড় দুঃস্বপ্ন।', tip: 'সবচেয়ে সহজ ওষুধ: `UPDATE … SET stock = stock - 1 WHERE id = ? AND stock > 0`, তারপর দেখো ১টা row বদলেছে কি না।', say: 'Read-then-write race; atomic conditional UPDATE, SELECT … FOR UPDATE, বা optimistic version check দিয়ে সমাধান।',
  code: ({ fix }) => fix === 'এক UPDATE এ' ? `UPDATE tickets SET stock = stock - 1
WHERE id = 1 AND stock > 0; //@u
-- affectedRows = 1 → পেয়েছ, 0 → শেষ //@r` : `SELECT stock FROM tickets WHERE id = 1${fix === 'FOR UPDATE' ? '\n  FOR UPDATE' : ''}; //@s
-- অ্যাপ: if (stock > 0)
UPDATE tickets SET stock = stock - 1
WHERE id = 1; //@u
COMMIT; //@r`,
  go(T, { fix }) { const S = { 'কিছু না': [[[0, 'stock দেখলো → 1'], 's', 'রিমি দেখলো ১টা আছে।', 1], [[1, 'stock দেখলো → 1'], 's', 'সাদও একই সময়ে দেখলো ১টা আছে!', 1], [[0, 'কিনলো', 'ok'], 'u', 'রিমি কিনলো। Stock এখন ০।', 0], [[1, 'কিনলো', 'no'], 'u', 'সাদ তো আগেই দেখেছে “আছে”, সেও কিনলো!', -1], [[2, '💥 stock = -1, এক টিকিটে দুজন', 'no'], 'r', 'Stock **−১**! একজনকে ফোন করে মাফ চাইতে হবে।', -1]], 'FOR UPDATE': [[[0, 'FOR UPDATE → 1 🔒'], 's', 'রিমি দেখলো **আর তালা দিলো**।', 1], [[1, 'FOR UPDATE → ⏳ অপেক্ষা'], 's', 'সাদ দেখতে চাইলো, কিন্তু তালা! **দাঁড়িয়ে আছে**।', 1], [[0, 'কিনলো, COMMIT 🔓', 'ok'], 'u', 'রিমি কিনে তালা খুললো।', 0], [[1, 'এবার দেখলো → 0'], 's', 'সাদ এবার **আসল** সংখ্যা দেখলো: ০।', 0], [[1, '“দুঃখিত, শেষ”', 'ok'], 'r', 'কেউ ঠকেনি। ✅', 0]], 'এক UPDATE এ': [[[0, 'UPDATE … stock > 0 → 1 row', 'ok'], 'u', 'দেখা আর কমানো **এক কাজেই**। মাঝে কেউ ঢুকতে পারে না।', 0], [[1, 'UPDATE … stock > 0 → 0 row'], 'u', 'সাদের সময় stock = 0, condition মিললো না, **কিছু বদলায়নি**।', 0], [[1, '“দুঃখিত, শেষ”', 'ok'], 'r', 'অ্যাপ দেখলো ০টা row, তাই জানিয়ে দিলো। সবচেয়ে সহজ আর দ্রুত! ⚡', 0]] }[fix]; let n = 0, st = 1; T.show(() => ({}), () => [zT(`🎟️ stock = ${st}`, st < 0 ? 'badt' : 'good', 24), duo('👧 রিমি', '👦 সাদ', S.map((x) => x[0]), n)]); S.forEach(([, tag, m, k], i) => { n = i + 1; st = k; T.s(tag, m); }); } });
DUO('deadlock', 33, 'Deadlock: দুজনেই দাঁড়িয়ে', { in: { order: 'উল্টো ক্রমে' }, opts: { order: ['উল্টো ক্রমে', 'একই ক্রমে'] }, story: '🥢 দুজনের মাঝে একজোড়া কাঠি। রিমি বামেরটা নিয়ে ডানেরটার অপেক্ষায়, সাদ ডানেরটা নিয়ে বামেরটার অপেক্ষায়। **কেউ ছাড়বে না, কেউ খাবে না!**', tip: 'সবাই **একই ক্রমে** তালা নিলে (ছোট id আগে) এটা হয়ই না। তবুও error 1213 এলে আবার চেষ্টা (retry) করো।', say: 'Circular wait; InnoDB ধরে একটাকে rollback করে (1213); একই lock order, ছোট transaction, retry।',
  code: ({ order }) => `-- রিমি: LOCK id 1, তারপর id 2 //@a
-- সাদ:  LOCK id ${order === 'উল্টো ক্রমে' ? '2, তারপর id 1' : '1, তারপর id 2'} //@b
-- অপেক্ষা //@w
-- ফল //@r`,
  go(T, { order }) { const X = order === 'উল্টো ক্রমে'; let l = ['', ''], w = [], e = ''; T.show(() => ({}), () => [Sc('d', 560, 190, [bx('r', -210, 95, 110, 50, '👧 রিমি', e === 'r' ? 'ok' : 'a'), bx('s', 210, 95, 110, 50, e === 'x' ? '💥 বাতিল' : '👦 সাদ', e === 'x' ? 'no' : 'b'), bx('1', 0, 35, 120, 44, 'id 1 ' + (l[0] ? '🔒' : ''), l[0]), bx('2', 0, 155, 120, 44, 'id 2 ' + (l[1] ? '🔒' : ''), l[1]), l[0] === 'a' ? ar('r1', -152, 80, -64, 42, 'good') : null, l[1] === 'a' ? ar('r2', -152, 110, -64, 148, 'good') : null, l[0] === 'b' ? ar('s1', 152, 80, 64, 42, 'good') : null, l[1] === 'b' ? ar('s2', 152, 110, 64, 148, 'good') : null, w.map(([k, a, b, c, d]) => ar(k, a, b, c, d, 'bad', { s: '⏳' }))])]); l = ['a', '']; T.s('a', 'রিমি **id 1** এ তালা দিলো।'); if (X) { l = ['a', 'b']; T.s('b', 'সাদ **id 2** এ তালা দিলো।'); w = [['w1', -152, 110, -64, 148]]; T.s('w', 'রিমি চায় id 2, কিন্তু ওটা সাদের কাছে। **অপেক্ষা…**'); w = [...w, ['w2', 152, 80, 64, 42]]; T.s('w', 'সাদ চায় id 1, ওটা রিমির কাছে। দুজনেই **চিরকাল** অপেক্ষায়! 🔁'); w = []; e = 'x'; l = ['a', 'a']; T.s('r', 'InnoDB গোল চক্রটা ধরে ফেলে **একজনকে বাতিল** করলো (ERROR 1213)। রিমি এগোলো, সাদের অ্যাপ আবার চেষ্টা করবে।'); } else { w = [['w2', 152, 80, 64, 42]]; T.s('b', 'সাদও আগে id 1 চায়। তালা দেখে **শুরুতেই** দাঁড়ালো, হাতে কিছু নেই।'); l = ['a', 'a']; T.s('w', 'রিমি নিশ্চিন্তে id 2 ও নিলো, কাজ শেষ।'); l = ['b', 'b']; w = []; e = 'r'; T.s('r', 'এবার সাদ দুটোই নিলো। কোনো গিঁট লাগেনি। ✅'); } } });
DUO('skip-locked', 33, 'কাজের লাইন: SKIP LOCKED', { story: '🧑‍🍳 ৪টা অর্ডার, ২ জন রাঁধুনি। দুজনেই প্রথম অর্ডারটা ধরলে একজন বসে থাকে। “যেটা **কেউ ধরেছে সেটা টপকে** পরেরটা নাও” বললে দুজনই সাথে সাথে কাজ পায়।', tip: 'ইমেইল পাঠানো, ছবি ছোট করা: ছোট job queue MySQL দিয়েই হয়, Redis না থাকলেও।', say: 'SELECT … FOR UPDATE SKIP LOCKED দিয়ে MySQL এ job queue; worker রা একে অন্যকে আটকায় না।',
  code: `START TRANSACTION;
SELECT id FROM jobs
WHERE status = 'pending' ORDER BY id LIMIT 1
FOR UPDATE SKIP LOCKED; //@s
UPDATE jobs SET status = 'running' WHERE id = ?;
COMMIT; //@c`,
  go(T) { const J = ['ইমেইল', 'ছবি', 'SMS', 'রিপোর্ট'], o = ['', '', '', '']; T.show(() => ({}), () => [Tbl('j', H('id job worker'), RW(J.map((x, i) => [i + 1, x, o[i].replace('✅', '') || '–'])), { label: 'jobs', c: (r, i) => o[i].includes('✅') ? 'ok' : o[i].includes('A') ? 'a' : o[i].includes('B') ? 'b' : '' })]); T.s('s', '৪টা কাজ বাকি।'); o[0] = 'A 🔒'; T.s('s', 'Worker **A** প্রথমটা নিলো, তালা দিলো।'); o[1] = 'B 🔒'; T.s('s', 'Worker **B** এলো। ১ নম্বরে তালা, তাই **টপকে** ২ নম্বর নিলো। একটুও দাঁড়ায়নি!'); o[0] = 'A ✅'; o[2] = 'A 🔒'; T.s('c', 'A শেষ করে ৩ নম্বর ধরলো।'); o[1] = 'B ✅'; o[3] = 'B 🔒'; T.s('c', 'B ধরলো ৪ নম্বর। কোনো কাজ **দুইবার হয়নি**, কেউ বসেও থাকেনি।'); } });
DUO('optimistic', 33, 'Version দিয়ে ধরা: কেউ বদলেছে?', { story: '📝 দুজন admin একই পণ্যের ফর্ম খুললো। ১০ মিনিট ধরে তালা দিয়ে রাখা যায় না! তাই খাতায় **version নম্বর** রাখো। সেভ করার সময় মিলিয়ে দেখো: “আমি যেটা দেখেছিলাম, এখনো কি সেটাই?”', tip: 'সংঘর্ষ কম → optimistic (version)। সংঘর্ষ বেশি → pessimistic (FOR UPDATE)।', say: 'Optimistic locking: WHERE id = ? AND version = ?; affectedRows 0 মানে conflict।',
  code: `SELECT price, version FROM products WHERE id = 1; //@s
-- ফর্মে বদলানো…
UPDATE products
SET price = ?, version = version + 1
WHERE id = 1 AND version = 3; //@u
-- 0 row বদলালে: "অন্য কেউ বদলে ফেলেছে" //@r`,
  go(T) { let p = 100, v = 3, n = 0; const R0 = [[0, 'ফর্ম খুললো (version 3)'], [1, 'ফর্ম খুললো (version 3)'], [0, 'দাম 90, version 3? ✔ সেভ', 'ok'], [1, 'দাম 120, version 3? ✗ 0 row', 'no'], [1, '“কেউ বদলেছে, রিফ্রেশ দাও”', 'ok']]; T.show(() => ({}), () => [Tbl('p', H('id price version'), RW([[1, p, v]]), { label: 'products' }), duo('👩‍💼 Admin রিমি', '👨‍💼 Admin সাদ', R0, n)]); n = 1; T.s('s', 'রিমি ফর্ম খুললো, সাথে version ৩ মনে রাখলো।'); n = 2; T.s('s', 'সাদও খুললো, একই version। কোনো তালা নেই।'); n = 3; p = 90; v = 4; T.s('u', 'রিমি সেভ করলো। Version মিলেছে, তাই হলো, আর **version এখন ৪**।'); n = 4; T.s('u', 'সাদের হাতে পুরোনো ৩। WHERE মিললো না, **কিছু বদলালো না**।'); n = 5; T.s('r', 'রিমির কাজ চুপচাপ মুছে যায়নি! সাদ নতুন দাম দেখে আবার ঠিক করবে।'); } });
Q('buffer-pool', { ch: 34, t: 'Buffer pool: টেবিলে রাখা বই', concept: true, story: '📚 লাইব্রেরির তাক (ডিস্ক) দূরে, পড়ার টেবিল (মেমোরি) কাছে। যে বই বারবার লাগে সেটা **টেবিলেই** রাখো। টেবিলে জায়গা শেষ হলে অনেকদিন না ধরা বইটা তাকে তুলে রাখো।', tip: 'সার্ভারে MySQL এর জন্য মেমোরির ৫০–৭৫% buffer pool এ দাও (`innodb_buffer_pool_size`)।', say: 'InnoDB 16KB page ধরে পড়ে, buffer pool এ cache (LRU); hit ratio ৯৯% এর কাছে চাই।',
  code: `SELECT … -- পাতা 5 লাগবে //@1
SELECT … -- পাতা 8 লাগবে //@2
SELECT … -- পাতা 5 আবার! //@3
SELECT … -- পাতা 2 লাগবে, জায়গা নেই //@4`,
  go(T) { let m = [], d = null, ms = 0, hit; T.show(() => ({ 'মোট সময়': ms + 'ms' }), () => [zA('⚡ মেমোরি (buffer pool): বামে পুরোনো', m.map((x) => 'পাতা ' + x), { slots: 2, cw: 100, keys: m, c: (i) => m[i] === hit ? 'ok' : 'a' }), zA('💾 ডিস্ক', [1, 2, 3, 4, 5, 6, 7, 8], { c: (i, x) => x === d ? 'on' : '' })]); d = 5; m = [5]; ms = 5; T.s('1', 'মেমোরিতে নেই। ডিস্ক থেকে আনলাম: **৫ms** 🐢'); d = 8; m = [5, 8]; ms = 10; T.s('2', 'এটাও ডিস্ক থেকে।'); d = null; m = [8, 5]; hit = 5; ms = 10.01; T.s('3', 'আরে, মেমোরিতেই আছে! **০.০১ms** ⚡ আর সে এখন নতুনদের দলে।'); hit = null; d = 2; m = [5, 2]; ms = 15.01; T.s('4', 'জায়গা নেই। সবচেয়ে পুরোনো **পাতা ৮** বিদায়, তার জায়গায় ২।'); } });
Q('redo-log', { ch: 34, t: 'Redo log: আগে চিরকুট, পরে খাতা', concept: true, story: '🧾 দোকানে ভিড়। প্রতিটা বিক্রি মোটা খাতায় ঠিক জায়গায় লিখতে সময় লাগে। তাই আগে **চিরকুটে পরপর** লিখে কাস্টমারকে বিদায়, ফাঁকা সময়ে খাতায় তোলা। বিদ্যুৎ গেলেও চিরকুট আছে!', tip: 'একেই বলে write-ahead log (WAL)। পরপর লেখা, এলোমেলো লেখার চেয়ে অনেক দ্রুত।', say: 'COMMIT এ redo log fsync হয়, data page পরে flush; crash এ log replay করে durability।',
  code: `UPDATE products SET stock = 9 WHERE id = 1; //@u
COMMIT; -- redo log ডিস্কে লেখা হলো //@c
-- ডেটার পাতা পরে লেখা হবে…
-- ⚡ ক্র্যাশ! //@x
-- চালু হয়ে redo log আবার চালায় //@r`,
  go(T) { let m = 10, l = [], d = 10, c = {}; T.show(() => ({}), () => [Sc('r', 600, 100, [ob('m', -200, 0, '⚡ মেমোরি', [['stock', m, c.m || 'a']], { w: 160 }), ob('l', 0, 0, '🧾 redo log (ডিস্ক)', l.length ? [[l[0], undefined, c.l || 'ok']] : [], { w: 180, min: 1 }), ob('d', 205, 0, '💾 ডেটা ফাইল', [['stock', d, c.d || '']], { w: 160 })])]); m = 9; c = { m: 'on' }; T.s('u', 'বদলালো শুধু **মেমোরিতে**। ডিস্কে এখনো ১০।'); l = ['id1: stock=9']; c = { l: 'on' }; T.s('c', 'COMMIT: চিরকুটে লেখা হলো। “হয়ে গেছে” বলে দিলাম, যদিও ডেটা ফাইল এখনো পুরোনো!'); m = '?'; c = { m: 'no' }; T.s('x', 'ক্র্যাশ! মেমোরি **সব মুছে গেলো**। ডেটা ফাইলে ১০। ৯ কি হারিয়ে গেলো?'); m = 9; d = 9; c = { l: 'on', d: 'ok' }; T.s('r', 'না! চিরকুট পড়ে আবার করে নিলো। COMMIT বলা মানেই **পাকা কথা**। ✅'); } });
Q('mvcc', { ch: 34, t: 'MVCC: পুরোনো version রেখে দেওয়া', concept: true, story: '📸 কেউ দেয়ালের ছবি নতুন করে আঁকছে। তুমি কি দাঁড়িয়ে থাকবে? না! **আগের ছবির একটা কপি** রাখা আছে, তুমি সেটাই দেখো। যে আঁকে সে আঁকুক, যে দেখে সে দেখুক।', tip: 'লম্বা সময় খোলা রাখা transaction পুরোনো কপি জমিয়ে রাখে, ডেটাবেস ফুলে যায়। তাড়াতাড়ি শেষ করো।', say: 'InnoDB undo log থেকে পুরোনো row version বানায়; reader writer কে আটকায় না; snapshot read।',
  code: `-- রিমি: START TRANSACTION; SELECT … //@a
-- সাদ:  UPDATE price = 90; COMMIT; //@b
-- রিমি: SELECT … আবার //@c
-- নতুন কেউ: SELECT … //@d`,
  go(T) { let v = [['দাম 100', 'v1']], r = null, s = null; T.show(() => ({}), () => [Sc('m', 600, 150, [v.map(([t, k], i) => [bx(k, (i - (v.length - 1) / 2) * 180, 40, 140, 44, t, i === v.length - 1 ? 'ok' : 'dim'), i ? ar('u' + k, (i - (v.length - 1) / 2) * 180 - 72, 40, (i - 1 - (v.length - 1) / 2) * 180 + 72, 40, '', { s: 'undo' }) : null]), r !== null ? [bx('ri', -130, 125, 100, 36, '👧 রিমি', 'a'), ar('ra', -130, 106, (r - (v.length - 1) / 2) * 180, 64, 'good')] : null, s !== null ? [bx('ne', 150, 125, 110, 36, '🧑 নতুন জন', 'b'), ar('na', 150, 106, (s - (v.length - 1) / 2) * 180, 64, 'good')] : null])]); r = 0; T.s('a', 'রিমি পড়া শুরু করলো, দেখলো ১০০।'); v = [['দাম 100', 'v1'], ['দাম 90', 'v2']]; T.s('b', 'সাদ ৯০ করে COMMIT করলো। পুরোনো কপিটা **undo log** এ রয়ে গেলো। কাউকে দাঁড়াতে হয়নি!'); T.s('c', 'রিমি আবার দেখলো: **এখনো ১০০**। তার কাছে দুনিয়া স্থির।'); s = 1; T.s('d', 'নতুন কেউ এলে সে দেখে **৯০**। একই সময়ে দুজন দুই version দেখছে!'); } });
Q('injection', { ch: 35, t: 'SQL injection: লেখার ভেতর লুকানো command', concept: true, in: { way: 'জোড়া লাগিয়ে' }, opts: { way: ['জোড়া লাগিয়ে', 'prepared (?)'] }, story: '🦹 ফর্মে লেখা: “তোমার নাম?” দুষ্টু লোক লিখলো: `\' OR \'1\'=\'1`। লেখাটা query র সাথে **জোড়া লাগালে** সেটা আর নাম থাকে না, **command** হয়ে যায়! আর সব ইউজারের তথ্য বেরিয়ে আসে।', tip: 'কখনো string জোড়া দিয়ে SQL না। **সবসময় `?`**। ডেটা আর command আলাদা খামে যাক।', say: 'Parameterized query তে input কখনো SQL হিসেবে parse হয় না; সাথে least privilege user।',
  code: ({ way }) => `const input = "' OR '1'='1"; //@i
` + (way === 'prepared (?)' ? `db.execute(
  "SELECT * FROM customers WHERE name = ?",
  [input]); //@q` : `db.query("SELECT * FROM customers WHERE name = '"
  + input + "'"); //@q`) + '\n// ফল //@r',
  go(T, { way }) { const bad = way === 'জোড়া লাগিয়ে'; let s = 0; const db = sqlDB().customers.rows.map((r) => [r.d[1], r.d[3]]); T.show(() => ({}), () => [Sc('q', 640, 46, [bx('q', 0, 22, 620, 40, s ? (bad ? "… WHERE name = '' OR '1'='1'" : "… WHERE name = ?      খাম: [ ' OR '1'='1 ]") : "… WHERE name = …", s ? (bad ? 'no' : 'ok') : '', { fs: 17 })], 'MySQL যা পেলো'), Tbl('r', H('name phone'), RW(s > 1 && bad ? db : []), { label: 'ফল', c: () => 'no' })]); T.s('i', 'হ্যাকার নামের ঘরে এটা লিখলো।'); s = 1; T.s('q', bad ? 'জোড়া লেগে নতুন condition তৈরি হলো: `OR \'1\'=\'1\'`, যেটা **সবসময় সত্যি**!' : 'Query আগে গেলো, ডেটা **আলাদা খামে**। MySQL জানে এটা শুধু একটা নাম।'); s = 2; T.s('r', bad ? 'সবার ফোন নম্বর ফাঁস! 😱 আরও খারাপ: `; DROP TABLE` ও লেখা যেত।' : 'এই অদ্ভুত নামে কেউ নেই, তাই ০টা row। হামলা ব্যর্থ। 🛡️'); } });
Q('privileges', { ch: 35, t: 'কাকে কতটা চাবি দেবে', concept: true, in: { user: 'report' }, opts: { user: ['root', 'app', 'report'] }, story: '🔑 বাড়ির সব চাবির গোছা কি ডেলিভারি ম্যানকে দেবে? অ্যাপকেও `root` দিও না! যার যেটুকু কাজ, **শুধু সেটুকু চাবি**।', tip: 'অ্যাপের user: SELECT, INSERT, UPDATE, DELETE। DROP, ALTER শুধু migration এর user এর।', say: 'Least privilege: প্রতি কাজের আলাদা user, যেটুকু লাগে শুধু সেটুকু GRANT। তাহলে injection হলেও ক্ষতি অল্প।',
  code: ({ user }) => (user === 'root' ? '-- root: GRANT ALL //@g' : `CREATE USER '${user}'@'10.0.%' IDENTIFIED BY '…';
GRANT ${user === 'app' ? 'SELECT, INSERT, UPDATE, DELETE' : 'SELECT'} ON shop_db.* TO '${user}'@'10.0.%'; //@g`) + '\n-- চেষ্টা করি //@t',
  go(T, { user }) { const A = [['SELECT', 1, 1], ['UPDATE', 1, 0], ['DROP TABLE', 0, 0]]; let n = 0; const ok = (a) => user === 'root' || (user === 'app' ? a[1] : a[2]); T.show(() => ({}), () => [Tbl('g', H('কাজ ফল'), RW(A.slice(0, n).map((a) => [a[0], ok(a) ? 'হলো' : 'ERROR 1142: denied'])), { label: '👤 ' + user, cc: (r, i) => i ? (r.d[1] === 'হলো' ? (user === 'root' && r.k === 2 ? 'no' : 'ok') : 'on') : '' })]); T.s('g', user === 'root' ? 'root সব পারে। অ্যাপে এটা ব্যবহার করলে এক ভুলেই সর্বনাশ।' : `**${user}** এর চাবি ঠিক যেটুকু দরকার।`); A.forEach((a, i) => { n = i + 1; T.s('t', `**${a[0]}**: ${ok(a) ? (user === 'root' && i === 2 ? 'হয়ে গেলো! 💥 হ্যাকার পেলে কী হতো ভাবো।' : 'পারলো।') : 'ডেটাবেস বললো **না**। 🛡️'}`); }); } });
Q('pitr', { ch: 36, t: 'Backup: সময়ে ফিরে যাওয়া', concept: true, story: '⏪ রাত ২টায় পুরো ডেটাবেসের ছবি (backup)। তারপর প্রতিটা বদল লেখা থাকে **binlog** এ। সকাল ১০:১৫ তে কেউ ভুলে `DROP TABLE` দিলো! ছবি ফেরাও, তারপর binlog চালাও **১০:১৪ পর্যন্ত**।', tip: 'Backup নিলে হবে না, মাঝে মাঝে **ফিরিয়ে দেখতে** হবে। না হলে সেটা শুধু আশা, backup না।', say: 'Full backup + binlog = point-in-time recovery; RPO/RTO; restore নিয়মিত টেস্ট করো।',
  code: `mysqldump shop_db > 02-00.sql -- রাত ২টা //@b
-- সারা সকাল অর্ডার আসছে (binlog) //@l
DROP TABLE orders; -- ১০:১৫ 😱 //@x
mysql shop_db < 02-00.sql //@r
mysqlbinlog --stop-datetime="10:14" … | mysql //@p`,
  go(T) { let ev0 = [], now = 0, r = []; T.show(() => ({}), () => [Time('t', [{ n: 'আসল', ev: ev0 }, { n: 'ফিরিয়ে আনা', ev: r }], { max: 12, now, tick: 2, label: 'ঘড়ি (টা)' })]); now = 2; ev0 = [{ t: 2, s: '📸', c: 'b' }]; T.s('b', 'রাত ২টায় পুরো ছবি।'); now = 9; ev0 = [...ev0, ...[4, 6, 8, 9].map((t) => ({ t, s: '+', c: 'ok' }))]; T.s('l', 'সকাল পর্যন্ত অনেক অর্ডার। সব binlog এ লেখা।'); now = 10.2; ev0 = [...ev0, { t: 10.2, s: '💥', c: 'no' }]; T.s('x', 'সব শেষ! শুধু রাতের ছবি ফেরালে **৮ ঘণ্টার** অর্ডার হারাবে।'); r = [{ t: 2, s: '📸', c: 'b' }]; T.s('r', 'ধাপ ১: রাত ২টার ছবি ফেরালাম।'); r = [...r, ...[4, 6, 8, 9].map((t) => ({ t, s: '+', c: 'ok' }))]; T.s('p', 'ধাপ ২: binlog আবার চালালাম, **দুর্ঘটনার ঠিক আগ পর্যন্ত**। একটা অর্ডারও হারায়নি! 🎉'); } });
Q('migration', { ch: 36, t: 'চলন্ত গাড়ির চাকা বদলানো', concept: true, story: '🚗 লাখ লাখ ইউজার চালাচ্ছে, তখন `name` কলাম ভেঙে `first_name` বানাতে হবে। একবারে বদলালে পুরোনো কোড **সাথে সাথে ভাঙে**। তাই তিন ধাপ: **যোগ করো → কপি করো → পুরোনোটা সরাও**।', tip: 'Expand → migrate → contract। প্রতিটা ধাপে পুরোনো আর নতুন কোড **দুটোই** চলতে পারে।', say: 'Zero-downtime migration: expand (nullable column), dual write ও backfill, read switch, তারপর contract।',
  code: `-- ১. expand: নতুন কলাম, পুরোনোটা থাকুক
ALTER TABLE users ADD first_name VARCHAR(50); //@1
-- ২. নতুন কোড দুই জায়গাতেই লেখে //@2
-- ৩. backfill: পুরোনোদের কপি, অল্প অল্প করে
UPDATE users SET first_name = … LIMIT 1000; //@3
-- ৪. কোড এখন শুধু নতুনটা পড়ে //@4
-- ৫. contract
ALTER TABLE users DROP COLUMN name; //@5`,
  go(T) { let c = 'id name', r = [[1, 'Rahim'], [2, 'Karim']], o = '✅ চলছে', nw = '…'; T.show(() => ({}), () => [Tbl('u', H(c), RW(r), { label: 'users', cc: (q, i) => c.split(' ')[i] === 'first_name' ? (q.d[i] === null ? 'nullc' : 'ok') : '' }), zM('কোড', [['পুরোনো কোড', o], ['নতুন কোড', nw]], (k, v) => v.includes('✅') ? 'ok' : v.includes('❌') ? 'no' : '')]); T.s('1', 'শুরুতে।'); c = 'id name first_name'; r = r.map((x) => [...x, null]); T.s('1', 'নতুন কলাম যোগ। পুরোনো কোড **টেরই পায়নি**।'); r = [...r, [3, 'Mim', 'Mim']]; nw = '✅ দুটোতেই লেখে'; T.s('2', 'নতুন কেউ এলে দুই ঘরেই লেখা হয়।'); r = r.map((x) => [x[0], x[1], x[1]]); T.s('3', 'পুরোনোদের অল্প অল্প করে কপি, যাতে টেবিলে তালা না পড়ে।'); nw = '✅ শুধু first_name'; o = 'বন্ধ'; T.s('4', 'সব সার্ভারে নতুন কোড। পুরোনো কলাম আর কেউ পড়ে না।'); c = 'id first_name'; r = r.map((x) => [x[0], x[2]]); T.s('5', 'এবার নিশ্চিন্তে পুরোনোটা বাদ। এক সেকেন্ডও সাইট বন্ধ হয়নি! 🎉'); } });
Q('replication', { ch: 37, t: 'Replica: পড়ার জন্য আরও কপি', concept: true, in: { read: 'replica থেকে' }, opts: { read: ['replica থেকে', 'primary থেকে'] }, story: '👩‍🏫 একজন শিক্ষক বোর্ডে লেখেন (primary), তিনজন সহকারী **কপি করে** ছাত্রদের দেখায় (replica)। পড়া ভাগ হয়ে গেলো! কিন্তু সহকারীর কপি করতে **একটু দেরি** হয়।', tip: 'নিজের লেখা জিনিস সাথে সাথে পড়তে হলে primary থেকে পড়ো। বাকিদের জন্য replica।', say: 'Async replication এ read scale হয়, কিন্তু lag থাকে; read-your-writes এর জন্য primary থেকে পড়ো।',
  code: ({ read }) => `// প্রোফাইলের নাম বদলালাম
primary: UPDATE users SET name = 'Rimi' //@w
// সাথে সাথে পেজ রিফ্রেশ
${read === 'replica থেকে' ? 'replica' : 'primary'}: SELECT name FROM users //@r
// একটু পরে //@l`,
  go(T, { read }) { const R0 = read === 'replica থেকে'; let p = 'Rim', r = 'Rim', s = null, w = 0; T.show(() => ({}), () => [Sc('rp', 620, 170, [ob('p', 0, 0, '✍️ primary', [['name', p, w ? 'on' : 'a']], { w: 150 }), [-210, 210].map((x, i) => [ob('r' + i, x, 95, '📖 replica ' + bn(i + 1), [['name', r, r === p ? 'ok' : 'no']], { w: 150 }), ar('a' + i, x > 0 ? 80 : -80, 50, x, 92, w > 1 ? 'good' : '')]), s ? bx('u', 0, 125, 170, 44, '📱 দেখছে: ' + s, s === 'Rimi' ? 'ok' : 'no') : null])]); T.s('w', 'সবার কাছে নাম “Rim”।'); p = 'Rimi'; w = 1; T.s('w', 'নাম ঠিক করে “Rimi” করলাম। লেখা **শুধু primary তে** যায়।'); s = R0 ? r : p; T.s('r', R0 ? 'সাথে সাথে replica থেকে পড়লাম: এখনো **“Rim”**! ইউজার ভাবলো সেভ হয়নি। 😕' : 'নিজের লেখা primary থেকে পড়লাম: **“Rimi”** ✅'); r = 'Rimi'; w = 2; if (R0) s = 'Rimi'; T.s('l', 'এক সেকেন্ডের কম সময়ে replica রাও জেনে গেলো। এই দেরিটাই **replication lag**।'); } });
Q('partition', { ch: 37, t: 'Partition আর Shard', concept: true, in: { how: 'partition' }, opts: { how: ['partition', 'shard'] }, story: '🗂️ ১০ বছরের কাগজ এক আলমারিতে। **Partition**: একই আলমারিতে বছর ধরে আলাদা ড্রয়ার। **Shard**: আলমারিই আলাদা, আলাদা ঘরে!', tip: 'আগে index, তারপর cache, তারপর replica, তারপর partition। **Sharding সবার শেষে**, ওটা জীবন কঠিন করে।', say: 'Partition এক সার্ভারে টেবিল ভাগ (pruning, দ্রুত drop); sharding আলাদা সার্ভারে, cross-shard join/transaction কঠিন।',
  code: ({ how }) => how === 'partition' ? `CREATE TABLE logs (…)
PARTITION BY RANGE (YEAR(created_at)) (…); //@c
SELECT * FROM logs
WHERE created_at >= '2025-01-01'; //@q
ALTER TABLE logs DROP PARTITION p2023; //@d` : `// কোন সার্ভার? হিসাব করে বের করি
const shard = userId % 3; //@c
db[shard].query("… WHERE user_id = ?", [userId]); //@q
// সব ইউজারের মোট? //@d`,
  go(T, { how }) { const P = how === 'partition', N = P ? ['p2023', 'p2024', 'p2025'] : ['সার্ভার ০', 'সার্ভার ১', 'সার্ভার ২'], D0 = P ? [['লগ', 'লগ', 'লগ'], ['লগ', 'লগ'], ['লগ', 'লগ', 'লগ']] : [['id 3', 'id 6'], ['id 1', 'id 4'], ['id 2', 'id 5']]; let hi = [], gone = false; T.show(() => ({}), () => [Row(...N.map((n, i) => gone && i === 0 ? null : zS((P ? '🗄️ ' : '🖥️ ') + n, D0[i], { cap: 3, w: 100, keys: D0[i].map((_, q) => i + '' + q), c: () => hi.includes(i) ? 'on' : 'dim' })))]); T.s('c', P ? 'একই টেবিল, ভেতরে বছর ধরে আলাদা ড্রয়ার।' : 'ইউজার নম্বর ÷ ৩ এর ভাগশেষ বলে দেয় কোন সার্ভার।'); hi = P ? [2] : [1]; T.s('q', P ? '২০২৫ এর লগ চাই: শুধু **এক ড্রয়ার** খুললো, বাকি ছোঁয়ইনি (pruning)।' : 'ইউজার ৪: 4 % 3 = **১**। সোজা ১ নম্বর সার্ভারে।'); if (P) { gone = true; T.s('d', '২০২৩ আর লাগবে না: ড্রয়ারটাই খুলে ফেললাম। কোটি row মোছা, **এক পলকে**!'); } else { hi = [0, 1, 2]; T.s('d', 'সব ইউজারের মোট চাইলে **তিন সার্ভারকেই** জিজ্ঞেস করে যোগ করতে হবে। JOIN তো আরও কঠিন। তাই শেষ উপায়।'); } } });
Q('cache-aside', { ch: 37, t: 'Cache: বারবার না রেঁধে', concept: true, story: '🍲 প্রতিবার খিদে পেলে নতুন করে রান্না? না, **ফ্রিজে** রাখো। ফ্রিজে আছে? খাও। নেই? রাঁধো, খাও, আর ফ্রিজেও রাখো। রেসিপি বদলালে ফ্রিজের পুরোনোটা **ফেলে দাও**।', tip: 'সবচেয়ে কঠিন অংশ: কখন ফেলতে হবে। বদলালে মুছে দাও, সাথে একটা মেয়াদও (TTL) রাখো।', say: 'Cache-aside: get → miss হলে DB → set TTL; update এ DB লিখে cache delete।',
  code: `let p = await redis.get("product:1"); //@g
if (!p) {
  p = await db.query("SELECT … WHERE id = 1"); //@d
  await redis.set("product:1", p, { EX: 60 }); //@s
}
// দাম বদলালে
await db.query("UPDATE …"); //@u
await redis.del("product:1"); //@x`,
  go(T) { let c = null, db = 100, w = '', n = 0, hl = ''; T.show(() => ({ 'DB তে গেলো': n + ' বার' }), () => [Sc('c', 620, 110, [bx('a', -240, 55, 110, 50, '🧑‍💻 অ্যাপ', 'a'), ob('r', 0, 15, '⚡ Redis', [[c === null ? '(খালি)' : 'দাম ' + c, undefined, hl === 'r' ? 'on' : c === null ? 'dimb' : 'ok']], { w: 150 }), ob('d', 230, 15, '🗄️ MySQL', [['দাম', db, hl === 'd' ? 'on' : '']], { w: 130 }), w ? ar('w', -182, 55, w === 'r' ? -78 : 162, w === 'r' ? 55 : 92, 'good', { cv: w === 'r' ? 0 : 8 }) : null])]); w = 'r'; hl = 'r'; T.s('g', 'আগে ফ্রিজ দেখি। **খালি** (miss)।'); w = 'd'; hl = 'd'; n = 1; T.s('d', 'ডেটাবেস থেকে আনলাম।'); c = 100; hl = 'r'; w = 'r'; T.s('s', 'ফ্রিজে রেখে দিলাম, ৬০ সেকেন্ডের জন্য।'); T.s('g', 'পরের ১০০০ জন ফ্রিজ থেকেই পেলো! DB তে যেতে হয়নি। ⚡'); db = 80; hl = 'd'; w = 'd'; T.s('u', 'দাম কমে ৮০। কিন্তু ফ্রিজে এখনো **১০০**! 😬'); c = null; hl = 'r'; w = 'r'; T.s('x', 'পুরোনোটা ফেলে দিলাম। পরেরজন এসে টাটকা ৮০ পাবে। ✅'); } });
Q('pool', { ch: 38, t: 'Connection pool: ট্যাক্সি স্ট্যান্ড', concept: true, in: { pool: 'নেই' }, opts: { pool: ['নেই', 'আছে'] }, story: '🚕 প্রতিবার কোথাও যেতে **নতুন গাড়ি কেনা**, তারপর ফেলে দেওয়া? পাগলামি! স্ট্যান্ডে কয়েকটা ট্যাক্সি দাঁড়িয়ে থাকে, চড়ো, নামো, পরেরজন চড়ে। Connection খোলাও তেমনি দামি।', tip: 'Pool এ ১০টা মানে একসাথে ১০টা query, বাকিরা লাইনে। কাজ শেষে **ছেড়ে দিতেই হবে** (`release()`), নইলে সব আটকে যায়।', say: 'Connection খোলা TCP + auth, দামি; pool reuse করে ও সীমা রাখে; transaction এ getConnection ও finally release।',
  code: ({ pool }) => pool === 'আছে' ? `const pool = mysql.createPool({ connectionLimit: 2 }); //@o
await pool.execute("SELECT …"); //@q
// শেষে connection নিজেই pool এ ফিরে যায় //@r` : `const c = await mysql.createConnection(…); //@o
await c.execute("SELECT …"); //@q
await c.end(); //@r`,
  go(T, { pool }) { const P = pool === 'আছে', ev0 = [[], [], []]; let now = 0; T.show(() => ({}), () => [Time('t', ['রিকোয়েস্ট ১', 'রিকোয়েস্ট ২', 'রিকোয়েস্ট ৩'].map((n, i) => ({ n, ev: ev0[i] })), { max: 100, now, tick: 20, label: 'ms' })]); T.s('o', P ? 'শুরুতেই ২টা connection খুলে **দাঁড় করিয়ে** রাখলাম।' : 'প্রতি রিকোয়েস্টে নতুন connection।'); if (P) { now = 10; ev0[0] = [{ t: 0, to: 10, s: 'SQL', c: 'ok' }]; ev0[1] = [{ t: 0, to: 10, s: 'SQL', c: 'ok' }]; T.s('q', 'দুজন সাথে সাথে চড়লো, ১০ms এ শেষ।'); now = 20; ev0[2] = [{ t: 0, to: 10, s: '⏳', c: 'on' }, { t: 10, to: 20, s: 'SQL', c: 'ok' }]; T.s('q', '৩ নম্বর একটু দাঁড়ালো, তারপর **ফিরে আসা** connection এ চড়লো।'); T.s('r', 'সব শেষ ২০ms এ। নতুন connection একটাও না। ⚡'); } else { now = 50; ev0.forEach((_, i) => { ev0[i] = [{ t: 0, to: 50, s: 'connection খোলা', c: 'no' }]; }); T.s('o', 'হাত মেলানো, পাসওয়ার্ড মেলানো… **৫০ms শুধু খুলতেই**!'); now = 60; ev0.forEach((e) => e.push({ t: 50, to: 60, s: 'SQL', c: 'ok' })); T.s('q', 'আসল কাজ মাত্র ১০ms।'); now = 70; ev0.forEach((e) => e.push({ t: 60, to: 70, s: 'বন্ধ', c: 'no' })); T.s('r', 'তারপর বন্ধ। হাজার ইউজার এলে MySQL বলে **“Too many connections”**। 💥'); } } });
Q('n-plus-1', { ch: 38, t: 'N+1: দোকানে ১০১ বার যাওয়া', concept: true, in: { how: 'লুপে query' }, opts: { how: ['লুপে query', 'এক JOIN'] }, story: '🛒 ১০টা জিনিস কিনতে দোকানে ১০ বার গেলে? একটা তালিকা নিয়ে **একবার** গেলেই তো হয়! লুপের ভেতরে query লেখা মানে বারবার দোকানে যাওয়া।', tip: 'ORM এ (Prisma, Sequelize) এটা চুপচাপ হয়! লগে একই query বারবার দেখলে সন্দেহ করো; `include` / JOIN / `IN (…)` দাও।', say: 'N+1: এক list query + প্রতি row এ এক query; JOIN বা WHERE id IN (…) দিয়ে ২টায় নামাও।',
  code: ({ how }) => how === 'এক JOIN' ? `SELECT c.name, o.amount
FROM customers c
JOIN orders o ON o.customer_id = c.id; //@q` : `const users = await db.query("SELECT * FROM customers"); //@l
for (const u of users) {
  u.orders = await db.query(
    "SELECT * FROM orders WHERE customer_id = ?", [u.id]); //@q
}`,
  go(T, { how }) { const J = how === 'এক JOIN', N = ['Rahim', 'Karim', 'Nusrat', 'Tanvir', 'Farhana', 'Mim']; let n = 0, g = 0; T.show(() => ({ 'query': n, 'সময়': n * 5 + 'ms' }), () => [zA('কার অর্ডার এলো', N, { c: (i) => J ? (n ? 'ok' : '') : i < g - 1 ? 'ok' : i === g - 1 ? 'on' : '' }), zT(`🏃 ডেটাবেসে গেলাম ${bn(n)} বার`, n > 3 ? 'badt' : 'good')]); if (J) { T.s('q', 'সব একবারে চাইবো।'); n = 1; T.s('q', '**এক যাত্রায়** সবার সব অর্ডার! ১০০০ কাস্টমার হলেও ১টাই query। ⚡'); return; } n = 1; T.s('l', 'প্রথম query: কাস্টমারের তালিকা।'); N.forEach((x, i) => { g = i + 1; n++; T.s('q', `**${x}** এর অর্ডারের জন্য আবার গেলাম।`); }); T.s('q', '৬ জনের জন্য ১ + ৬ = **৭টা** query। ১০০০ জন হলে ১০০১টা! 🐢'); } });
Q('nosql', { ch: 39, t: 'SQL না NoSQL?', concept: true, in: { need: 'টাকা লেনদেন' }, opts: { need: ['টাকা লেনদেন', 'লগইন session', 'বন্ধুর বন্ধু', 'সেন্সরের কোটি ডেটা'] }, story: '🧰 হাতুড়ি দিয়ে সব কাজ হয় না। **সম্পর্ক আর নিয়ম** দরকার হলে SQL। শুধু **key দিয়ে চটপট** পেতে Redis। সম্পর্কের জাল হলে graph। একটাই “সেরা” বলে কিছু নেই।', tip: 'সন্দেহ হলে SQL দিয়ে শুরু করো। ৯০% অ্যাপের জন্য এটাই যথেষ্ট, JSON কলামও আছে।', say: 'Default relational; key-value cache, document এ schema ইচ্ছেমতো, wide-column বিশাল write, graph সম্পর্ক; access pattern দেখে বাছো।',
  code: ({ need }) => `-- দরকার: ${need} //@n
SQL (MySQL)        সম্পর্ক, transaction //@1
Key-value (Redis)  key → value, খুব দ্রুত //@2
Wide-column        বিশাল লেখা //@3
Graph (Neo4j)      সম্পর্কের জাল //@4`,
  go(T, { need }) { const A = [['🗄️ SQL', 'নিয়ম + transaction'], ['⚡ Key-value', 'মেমোরি, মেয়াদ আছে'], ['📈 Wide-column', 'কোটি লেখা/সেকেন্ড'], ['🕸️ Graph', 'ধাপে ধাপে সম্পর্ক']], w = { 'টাকা লেনদেন': 0, 'লগইন session': 1, 'সেন্সরের কোটি ডেটা': 2, 'বন্ধুর বন্ধু': 3 }[need], why = ['টাকা হারানো চলবে না। **ACID transaction** চাই, তাই SQL।', 'প্রতি রিকোয়েস্টে লাগে, ৩০ মিনিট পর নিজে মুছে যাবে। **Redis** একদম মানানসই।', 'প্রতি সেকেন্ডে লাখ লাখ লেখা, JOIN লাগে না। **Wide-column** (Cassandra)।', '“বন্ধুর বন্ধুর বন্ধু” SQL এ অনেক JOIN, **graph** এ শুধু হাঁটা।'][w]; let n = -1; T.show(() => ({}), () => [Sc('n', 620, 120, A.map(([a, b], i) => [bx('b' + i, (i - 1.5) * 152, 40, 138, 46, a, n === 9 ? (i === w ? 'ok' : 'dim') : i === n ? 'on' : ''), txt('t' + i, (i - 1.5) * 152, 82, b, 'idx', 12)]))]); T.s('n', `কাজ: **${need}**। কোন বাক্সটা খুলবো?`); for (n = 0; n < 4; n++) T.s(String(n + 1), `${A[n][0]}: ${A[n][1]}।`); n = 9; T.s(String(w + 1), why); } });
Q('cap', { ch: 39, t: 'CAP: তার ছিঁড়লে কী বাঁচাবে?', concept: true, in: { pick: 'CP (ব্যাংক)' }, opts: { pick: ['CP (ব্যাংক)', 'AP (লাইক)'] }, story: '☎️ দুই শহরে দুই শাখা, মাঝের **ফোন লাইন কাটা**। এখন কেউ টাকা তুলতে এলে? হয় বলো “লাইন ঠিক হলে আসুন” (**সঠিক** থাকা), নয় দিয়ে দাও, পরে মিলিয়ে নিও (**চালু** থাকা)। দুটো একসাথে হয় না।', tip: 'লাইন ঠিক থাকলে দুটোই পাও। CAP শুধু **বিপদের সময়ের** পছন্দ।', say: 'Network partition এ consistency বা availability একটা বাছতে হয়; ব্যাংক CP, social feed AP (eventual consistency)।',
  code: ({ pick }) => `-- ঢাকা ⇄ সিলেট: একই ডেটার দুই কপি //@a
-- ✂️ মাঝের তার ছিঁড়ে গেলো //@b
-- সিলেটে একজন লিখতে চায় //@c
-- ${pick.startsWith('CP') ? '"এখন হবে না"' : '"ঠিক আছে, নিলাম"'} //@d
-- তার জোড়া লাগলো //@e`,
  go(T, { pick }) { const C = pick.startsWith('CP'); let a = 10, b = 10, cut = 0, m = ''; T.show(() => ({}), () => [Sc('c', 560, 120, [ob('a', -190, 10, '🏢 ঢাকা', [['মান', a, 'a']], { w: 140 }), ob('b', 190, 10, '🏢 সিলেট', [['মান', b, a === b ? 'a' : 'on']], { w: 140 }), cut ? txt('x', 0, 48, '✂️', '', 26) : line('l', -118, 48, 118, 48, 'edge good'), m ? bx('m', 190, 105, 200, 32, m, C ? 'no' : 'ok') : null])]); T.s('a', 'দুই জায়গায় একই মান।'); cut = 1; T.s('b', 'তার ছিঁড়লো। দুজন আর কথা বলতে পারে না।'); T.s('c', 'সিলেটে কেউ মান ৭ করতে চায়।'); if (C) { m = '⛔ এখন হবে না'; T.s('d', '**CP**: ভুল হিসাবের চেয়ে “পরে আসুন” ভালো।'); } else { b = 7; m = '✅ নিলাম'; T.s('d', '**AP**: কাজ চালু থাকুক! কিছুক্ষণ দুই জায়গায় **দুই রকম** মান।'); } cut = 0; a = b = 7; m = ''; T.s('e', C ? 'তার ঠিক হলো, এবার লিখলো। কখনো ভুল দেখায়নি।' : 'তার ঠিক হলো, দুজনে মিলিয়ে নিলো। **Eventually consistent**।'); } });

/* ---------- ৪০: ছোট ছোট প্রজেক্ট (sql-projects) ---------- */
Q('p-todo', { ch: 40, t: '১. Todo: আজকের কাজ', story: '✅ Todo অ্যাপের “Today” স্ক্রিন: যেগুলো **শেষ হয়নি** আর সময় আজ বা আগে। জরুরি আগে।', tip: 'স্ক্রিনে কী আছে বাংলায় বলো, তারপর একটা একটা করে WHERE আর ORDER BY তে বদলাও।', say: 'UI র প্রতিটা filter একটা WHERE condition, প্রতিটা sort এক ORDER BY।',
  db: () => ({ todos: tbl('id title priority due done', [[1, 'বাড়ির কাজ', 1, '2025-12-17', 0], [2, 'গাছে পানি', 3, '2025-12-16', 0], [3, 'খেলা', 2, '2025-12-20', 0], [4, 'বাজার', 2, '2025-12-17', 1], [5, 'ওষুধ', 1, '2025-12-15', 0]]) }),
  sql: `SELECT title, priority, due
FROM todos
WHERE done = 0
  AND due <= '2025-12-17'
ORDER BY priority, due;` });
Q('p-movies', { ch: 40, t: '২. আজ রাতে কী দেখবো?', story: '🍿 হাতে ২ ঘণ্টা, ভালো কিছু চাই, আর **আগে দেখিনি** এমন। রেটিং না থাকলে “নতুন” লিখে দাও।', tip: 'NULL রেটিং সবার শেষে পাঠাতে: `ORDER BY rating IS NULL, rating DESC`।', say: 'ORDER BY expr IS NULL দিয়ে MySQL এ NULLS LAST।',
  db: () => ({ movies: tbl('id title minutes rating watched', [[1, 'Robot Dog', 95, 8.1, 0], [2, 'Long War', 190, 8.9, 0], [3, 'Moon Cat', 110, null, 0], [4, 'Sea Song', 100, 7.2, 1], [5, 'Tiny Chef', 88, 8.6, 0]]) }),
  sql: `SELECT title, minutes,
       COALESCE(rating, 'নতুন') AS rating_text
FROM movies
WHERE watched = 0 AND minutes <= 120
ORDER BY rating IS NULL, rating DESC
LIMIT 3;` });
Q('p-expense', { ch: 40, t: '৩. খরচের অ্যাপ: মাস × খাত', story: '💸 মাস হবে লাইন, খরচের খাত হবে কলাম। এক নজরে দেখা যাবে কোন মাসে কোথায় বেশি গেলো।', tip: 'GROUP BY মাস + SUM(CASE WHEN খাত …) = pivot টেবিল।', say: 'GROUP BY + conditional aggregation দিয়ে matrix report।',
  db: () => ({ expenses: tbl('id spent_on category amount', [[1, '2025-10-03', 'খাবার', 300], [2, '2025-10-10', 'বাস', 120], [3, '2025-10-21', 'খাবার', 200], [4, '2025-11-02', 'বাস', 150], [5, '2025-11-09', 'খাবার', 450]]) }),
  sql: `SELECT DATE_FORMAT(spent_on, '%Y-%m') AS month,
  SUM(CASE WHEN category = 'খাবার' THEN amount ELSE 0 END) AS food,
  SUM(CASE WHEN category = 'বাস' THEN amount ELSE 0 END) AS bus,
  SUM(amount) AS total
FROM expenses
GROUP BY DATE_FORMAT(spent_on, '%Y-%m')
ORDER BY month;` });
Q('p-blog', { ch: 40, t: '৪. ব্লগ: গোনা বেড়ে গেলো কেন? 🐛', concept: true, in: { how: 'দুই JOIN' }, opts: { how: ['দুই JOIN', 'আগে গুনে JOIN'] }, story: '🐞 পোস্টে ২টা কমেন্ট, ৩টা লাইক। দুটোই JOIN করে গুনলে দেখায় **৬টা কমেন্ট**! কারণ প্রতিটা কমেন্ট প্রতিটা লাইকের সাথে জোড়া বাঁধে: ২ × ৩ = ৬।', tip: 'দুইটা “অনেক” টেবিল একসাথে JOIN করার আগে **আলাদা আলাদা গুনে** নাও।', say: 'Join fan-out: একাধিক 1:N একসাথে join করলে count গুণ হয়; আগে aggregate করো বা COUNT(DISTINCT)।',
  code: ({ how }) => BLG(how).split('\n').map((l, i) => l + ' //@L' + i).join('\n'), go(T, { how }) { sqlRun(BLG(how), T, { db: BDB, n: { joined: how === 'দুই JOIN' ? '২ × ৩ = ৬টা row! এখানেই গোলমাল।' : '', end: how === 'দুই JOIN' ? 'কমেন্ট ৬? আসলে ২টা! 🐛' : 'কমেন্ট ২, লাইক ৩। একদম ঠিক। ✅' } }); } });
const BDB = () => ({ posts: tbl('id title', [[1, 'আমার বিড়াল']]), comments: tbl('id post_id', [[1, 1], [2, 1]]), likes: tbl('id post_id', [[1, 1], [2, 1], [3, 1]]) });
const BLG = (h) => h === 'দুই JOIN' ? `SELECT p.title,\n  COUNT(c.id) AS comments,\n  COUNT(l.id) AS likes\nFROM posts p\nLEFT JOIN comments c ON c.post_id = p.id\nLEFT JOIN likes l ON l.post_id = p.id\nGROUP BY p.id, p.title;` : `WITH c AS (SELECT post_id, COUNT(*) AS n FROM comments GROUP BY post_id),\n     l AS (SELECT post_id, COUNT(*) AS n FROM likes GROUP BY post_id)\nSELECT p.title, c.n AS comments, l.n AS likes\nFROM posts p\nLEFT JOIN c ON c.post_id = p.id\nLEFT JOIN l ON l.post_id = p.id;`;
Q('p-course', { ch: 40, t: '৫. React কিনেছে, কিন্তু SQL না', story: '🎓 যারা React কোর্স কিনেছে কিন্তু SQL কেনেনি, তাদের SQL এ ছাড় দাও। “**আছে** এটা, **নেই** ওটা” খোঁজার প্রশ্ন।', tip: 'EXISTS দিয়ে “আছে”, NOT EXISTS দিয়ে “নেই”। বাংলার মতোই পড়া যায়।', say: 'Relational division ও anti-join: EXISTS + NOT EXISTS।',
  db: () => ({ students: tbl('id name', [[1, 'রিমি'], [2, 'সাদ'], [3, 'নীলা'], [4, 'তপু']]), buys: tbl('student_id course', [[1, 'React'], [1, 'SQL'], [2, 'React'], [3, 'SQL'], [4, 'React']], { pk: null }) }),
  sql: `SELECT s.name
FROM students s
WHERE EXISTS (SELECT 1 FROM buys b
              WHERE b.student_id = s.id AND b.course = 'React')
  AND NOT EXISTS (SELECT 1 FROM buys b
                  WHERE b.student_id = s.id AND b.course = 'SQL');` });
Q('p-pets', { ch: 40, t: '৬. পোষা প্রাণী দত্তক: সবটা একসাথে', story: '🐶 মিনিকে রিমি দত্তক পেলো। একসাথে তিন কাজ: রিমির আবেদন **approved**, বাকিদের **rejected**, মিনি আর **available না**। একটা হলো, আরেকটা হলো না, এমন চলবে না!', tip: 'ব্যবসার এক ঘটনা = এক transaction।', say: 'Multi-step state change এক transaction এ; partial state কেউ দেখে না।',
  db: () => ({ pets: tbl('id name status', [[1, 'মিনি', 'available'], [2, 'টমি', 'available']]), applications: tbl('id pet_id person status', [[1, 1, 'রিমি', 'pending'], [2, 1, 'সাদ', 'pending'], [3, 2, 'নীলা', 'pending']]) }),
  sql: `START TRANSACTION;
UPDATE applications SET status = 'approved'
WHERE id = 1;
UPDATE applications SET status = 'rejected'
WHERE pet_id = 1 AND id <> 1;
UPDATE pets SET status = 'adopted'
WHERE id = 1;
COMMIT;` });
Q('p-youtube', { ch: 40, t: '৭. YouTube: প্রতি ধরনে সেরা ভিডিও', story: '▶️ Shorts আর Long, দুই ধরনের ভিডিও। প্রতি ধরনে **সেরা ২টা** আর সাথে তার মোট ভিউয়ের **কত শতাংশ**।', tip: 'একই CTE তে rank আর SUM() OVER একসাথে নেওয়া যায়।', say: 'ROW_NUMBER + SUM() OVER দিয়ে top-N ও share of total।',
  db: () => ({ videos: tbl('id title format views', [[1, 'বিড়াল নাচ', 'Short', 900], [2, 'কুকুর গান', 'Short', 600], [3, 'পাখি', 'Short', 100], [4, 'SQL কোর্স', 'Long', 700], [5, 'ভ্লগ', 'Long', 200], [6, 'রিভিউ', 'Long', 500]]) }),
  sql: `WITH r AS (
  SELECT title, format, views,
    ROW_NUMBER() OVER (PARTITION BY format
      ORDER BY views DESC) AS rn,
    SUM(views) OVER () AS all_views
  FROM videos
)
SELECT title, format,
       ROUND(100 * views / all_views) AS percent
FROM r
WHERE rn <= 2
ORDER BY format, percent DESC;` });
Q('p-thread', { ch: 40, t: '৮. Comment tree সাজানো', story: '💬 রিপ্লাই যেন ঠিক তার কমেন্টের **নিচেই** বসে। কৌশল: প্রতিটা কমেন্টের **ঠিকানা** বানাও: ১ → ১/৩ → ১/৩/৪। ঠিকানা ধরে সাজালেই tree!', tip: 'path দিয়ে সাজানো, depth দিয়ে কতটা ডানে সরবে। id ১০ ছাড়ালে path এ সংখ্যা সমান অঙ্কে লেখো (`LPAD`)।', say: 'Recursive CTE তে path ও depth জমিয়ে ORDER BY path দিলে depth-first thread।',
  db: () => ({ comments: tbl('id parent_id body', [[1, null, 'দারুণ!'], [2, null, 'কোন দেশ?'], [3, 1, 'ঠিক বলেছ'], [4, 3, 'ধন্যবাদ'], [5, 2, 'বাংলাদেশ']]) }),
  sql: `WITH RECURSIVE t AS (
  SELECT id, body, 0 AS depth,
         CAST(id AS CHAR(50)) AS path
  FROM comments WHERE parent_id IS NULL
  UNION ALL
  SELECT c.id, c.body, t.depth + 1,
         CONCAT(t.path, '/', c.id)
  FROM comments c JOIN t ON c.parent_id = t.id
)
SELECT path, depth, body FROM t
ORDER BY path;` });
Q('p-catalog', { ch: 40, t: '৯. দোকানের ফিল্টার: পাশে সংখ্যা', story: '🔍 ফিল্টারের পাশে ছোট সংখ্যা: “কালো (২), নীল (১)”। রঙ লুকানো আছে JSON এর ভেতরে, বের করে দল বানিয়ে গুনো।', tip: 'এই সংখ্যাগুলোকে বলে **facet**। বেশি খোঁজা হয় এমন JSON মানে generated column + index দাও।', say: 'Faceted search: JSON extract করে GROUP BY; hot path এ generated column index।',
  db: () => ({ phones: tbl('id name specs', [[1, 'Redmi', '{"ram":8,"color":"নীল"}'], [2, 'iPhone', '{"ram":6,"color":"কালো"}'], [3, 'Galaxy', '{"ram":12,"color":"কালো"}'], [4, 'Nokia', '{"ram":2,"color":"কালো"}']]) }),
  sql: `SELECT specs->>'$.color' AS color,
       COUNT(*) AS total
FROM phones
WHERE specs->>'$.ram' >= 6
GROUP BY specs->>'$.color'
ORDER BY total DESC;` });
Q('p-flash', { ch: 40, t: '১০. Flash sale: স্টক কমানো', story: '⚡ শেষ ১টা ফোন। `stock > 0` condition টা **UPDATE এর ভেতরেই** আছে, তাই দ্বিতীয়বার চালালে আর কমে না। স্টক কখনো negative হবে না।', tip: 'অ্যাপে `affectedRows` দেখো: ১ মানে পেয়েছ, ০ মানে “দুঃখিত, শেষ”।', say: 'Atomic conditional UPDATE দিয়ে overselling ঠেকানো; সাথে CHECK (stock >= 0)।',
  db: () => ({ flash: tbl('id name stock', [[1, 'Phone', 1], [2, 'Watch', 4]], { ck: ['stock >= 0'] }) }),
  sql: `UPDATE flash SET stock = stock - 1
WHERE id = 1 AND stock > 0;
UPDATE flash SET stock = stock - 1
WHERE id = 1 AND stock > 0;
SELECT name, stock FROM flash;`, n: { end: 'দ্বিতীয় UPDATE ০টা row বদলেছে। স্টক ০ তেই থেমে আছে।' } });
Q('p-summary', { ch: 40, t: '১১. ধীর ড্যাশবোর্ড: আগে গুনে রাখো', concept: true, in: { how: 'প্রতিবার গোনা' }, opts: { how: ['প্রতিবার গোনা', 'summary টেবিল'] }, story: '📊 বস দিনে ১০০ বার ড্যাশবোর্ড খোলে, প্রতিবার **দশ লাখ** অর্ডার যোগ হয়! তার বদলে প্রতি রাতে দিনের মোটটা **একবার** লিখে রাখলে?', tip: 'পুরোনো দিন আর বদলায় না, তাই একবার গুনলেই যথেষ্ট। আজকেরটা শুধু লাইভ গোনো।', say: 'Pre-aggregated summary table (event/cron দিয়ে) OLAP query দ্রুত করে; freshness এর trade-off।',
  code: ({ how }) => how === 'প্রতিবার গোনা' ? `SELECT DATE(created_at), SUM(amount)
FROM orders -- ১০ লাখ row //@q
GROUP BY DATE(created_at); //@r` : `-- প্রতি রাতে একবার
INSERT INTO daily_sales
SELECT DATE(created_at), SUM(amount) FROM orders … //@n
-- ড্যাশবোর্ড
SELECT * FROM daily_sales; -- ৩০টা row //@r`,
  go(T, { how }) { const S = how !== 'প্রতিবার গোনা'; let r = 0, v = 0; T.show(() => ({ 'পড়া হলো': r.toLocaleString('en') + ' row' }), () => [Row(S ? Tbl('d', H('day total'), RW(v ? [['১ ডিসে', 52000], ['২ ডিসে', 61000], ['৩ ডিসে', 48000]] : []), { label: 'daily_sales', max: 240, c: () => 'ok' }) : Grid('o', Array.from({ length: 5 }, () => Array(8).fill('•')), { label: 'orders', cell: 34, c: () => v ? 'no' : '' }), Win('w', 220, 60, [{ k: 'a', x: 14, y: 12, w: 192, h: 38, s: v > 1 || (S && v) ? (S ? '📊 ২ms' : '📊 ৯০০ms') : '⏳', c: S ? 'ok' : 'no' }], 'ড্যাশবোর্ড'))]); if (S) { T.s('n', 'রাতে, যখন ভিড় নেই…'); v = 1; r = 30; T.s('r', 'দিনে ড্যাশবোর্ড শুধু **৩০টা** তৈরি row পড়ে। চোখের পলকে! ⚡'); } else { T.s('q', 'বস ড্যাশবোর্ড খুললো।'); v = 1; r = 1000000; T.s('q', 'দশ লাখ row পড়ছে…'); v = 2; T.s('r', '৯০০ms। আর এটা **প্রতিবার**। ১০০ বার খুললে সার্ভার হাঁপায়। 🥵'); } } });
Q('p-wallet', { ch: 40, t: '১২. ওয়ালেট: টাকার হিসাব মেলে তো?', story: '👛 ব্যালেন্স শুধু একটা সংখ্যা, কেউ ভুলে বদলাতে পারে। আসল সত্যি হলো **লেনদেনের খাতা** (ledger)। খাতার যোগফল আর ব্যালেন্স না মিললে গোলমাল আছে!', tip: 'Ledger এ শুধু **যোগ** হয়, কখনো UPDATE/DELETE না। ভুল হলে উল্টো এন্ট্রি দাও।', say: 'Append-only ledger source of truth; reconciliation query তে balance <> SUM(ledger)।',
  db: () => ({ accounts: tbl('id name balance', [[1, 'রিমি', 300], [2, 'সাদ', 250], [3, 'নীলা', 100]]), ledger: tbl('id account_id amount', [[1, 1, 500], [2, 1, -200], [3, 2, 200], [4, 3, 100]]) }),
  sql: `SELECT a.name, a.balance,
       SUM(l.amount) AS ledger_total
FROM accounts a
JOIN ledger l ON l.account_id = a.id
GROUP BY a.id, a.name, a.balance
HAVING a.balance <> SUM(l.amount);`, n: { end: 'সাদের ব্যালেন্সে ৫০ টাকা **বেশি**! কোথাও ভুল বা চুরি। 🚨' } });
Q('p-short', { ch: 40, t: '১৩. Short link: ক্লিক গোনা', story: '🔗 `sho.rt/cat` এ ক্লিক করলে আসল ঠিকানায় যাও, আর **ক্লিক এক বাড়াও**। একই সেকেন্ডে হাজার ক্লিক এলেও গোনা ঠিক থাকতে হবে।', tip: '`clicks = clicks + 1` ডেটাবেসের ভেতরে করো। অ্যাপে পড়ে, যোগ করে, লিখলে ক্লিক **হারায়**।', say: 'Atomic increment DB তে; code এ UNIQUE; redirect path এ covering index ও cache।',
  db: () => ({ links: tbl('code url clicks', [['cat', 'youtube.com/…', 41], ['sql', 'mysql.com/doc', 7]], { pk: 'code' }) }),
  sql: `UPDATE links SET clicks = clicks + 1
WHERE code = 'cat';
SELECT url, clicks FROM links
WHERE code = 'cat';` });
Q('play', { ch: 41, t: 'খেলার মাঠ: নিজের query লেখো', story: '🛝 এখানে যা খুশি লেখো! নিচের ঘরে query বদলে **চালাও** চাপো, প্রতিটা ধাপ ছবিতে দেখবে। ভুল করলে কিছু নষ্ট হবে না, প্রতিবার টেবিলগুলো **নতুন করে** আসে।', tip: 'চেষ্টা করো: কোন শহরে কয়জন কাস্টমার? কোন পণ্য সবচেয়ে বেশি বিক্রি হয়েছে? কার বেতন তার বসের চেয়ে বেশি?', say: 'Query লেখার ক্রম: FROM কোথা থেকে, JOIN কী লাগবে, WHERE কী বাদ, GROUP BY কী ধরে, তারপর SELECT।',
  sql: `SELECT p.name, SUM(i.qty) AS sold
FROM products AS p
JOIN order_items AS i ON i.product_id = p.id
GROUP BY p.id, p.name
ORDER BY sold DESC, p.name
LIMIT 3;` });

/* কী আসবে? উত্তরগুলো ইঞ্জিন ও আসল সার্ভার দুটোতেই মেলানো */
DS.quizSql = [
  { code: 'SELECT COUNT(*), COUNT(phone)\nFROM customers;\n-- ৬ জন, ২ জনের phone NULL', a: '6 4', w: ['6 6', '4 4'], id: 'sql-null-count' },
  { code: 'SELECT COUNT(*)\nFROM customers\nWHERE phone = NULL;\n-- ২ জনের phone NULL', a: '0', w: ['2', '6'], id: 'sql-null' },
  { code: "SELECT COUNT(*)\nFROM customers\nWHERE city <> 'Dhaka';\n-- Dhaka, Chattogram, Dhaka,\n-- Sylhet, Khulna, NULL", a: '3', w: ['4', '2'], id: 'sql-null' },
  { code: 'SELECT NULL + 5;', a: 'NULL', w: ['5', '0'], id: 'sql-coalesce' },
  { code: 'SELECT COUNT(*)\nFROM employees\nWHERE id NOT IN\n  (SELECT manager_id FROM employees);\n-- একজনের manager_id NULL', a: '0', w: ['4', '3'], id: 'sql-not-in-null' },
  { code: 'SELECT COUNT(*)\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id;\n-- ৭টা অর্ডার, ২ জনের কোনো অর্ডার নেই', a: '9', w: ['7', '6'], id: 'sql-left-join' },
  { code: 'SELECT COUNT(*)\nFROM customers c\nJOIN orders o\n  ON o.customer_id = c.id;\n-- একই ডেটা', a: '7', w: ['9', '6'], id: 'sql-inner-join' },
  { code: 'SELECT COUNT(*)\nFROM customers\nCROSS JOIN employees;\n-- ৬ জন ও ৭ জন', a: '42', w: ['13', '7'], id: 'sql-cross-join' },
  { code: 'SELECT COUNT(DISTINCT category)\nFROM products;\n-- Phone Phone Laptop Laptop\n-- Book Book Pet Pet', a: '4', w: ['8', '2'], id: 'sql-distinct' },
  { code: "SELECT COALESCE(NULL, NULL, 'ক', 'খ');", a: 'ক', w: ['NULL', 'খ'], id: 'sql-coalesce' },
  { code: 'SELECT COUNT(*) FROM (\n  SELECT 1 AS n\n  UNION\n  SELECT 1\n) t;', a: '1', w: ['2', '0'], id: 'sql-union' },
  { code: "SELECT CASE\n  WHEN 5 > 1 THEN 'A'\n  WHEN 5 > 3 THEN 'B'\n  ELSE 'C' END;", a: 'A', w: ['B', 'A B'], id: 'sql-case' },
];
DS.chaptersSql = [[1, 'ডেটাবেস কী?'], [4, 'Data type'], [5, 'টেবিল বানানো ও মোছা'], [6, 'INSERT'], [7, 'SELECT'], [8, 'WHERE: ছাঁকা'], [9, 'সাজানো ও পাতা ভাগ'], [10, 'UPDATE ও DELETE'], [11, 'NULL এর রহস্য'], [12, 'ফাংশন'],
  [13, 'GROUP BY ও HAVING'], [14, 'Key ও Constraint'], [15, 'সম্পর্ক'], [16, 'JOIN'], [17, 'Subquery'], [18, 'UNION ও দলবল'], [19, 'CASE'], [20, 'View'],
  [21, 'ER নকশা'], [22, 'Normalization'], [23, 'Schema র কৌশল'], [24, 'CTE ও Recursive'], [25, 'Window Function'], [26, 'JSON'], [27, 'Stored Procedure'], [28, 'Trigger'], [29, 'Full-Text Search'],
  [30, 'Index'], [31, 'EXPLAIN'], [32, 'Transaction'], [33, 'Isolation ও Lock'], [34, 'InnoDB র ভেতরে'], [35, 'নিরাপত্তা'], [36, 'Backup ও Migration'], [37, 'Replica, Shard, Cache'], [38, 'Node.js এর সাথে'], [39, 'SQL না NoSQL'],
  [40, '১৩টা ছোট প্রজেক্ট'], [41, 'নিজে লেখো'], [42, 'কী আসবে? খেলা']];
DS.partsSql = [['শুরু', 1, 12], ['অনেক টেবিল', 13, 20], ['নকশা', 21, 23], ['অ্যাডভান্সড query', 24, 29], ['গতি ও ভেতরের কথা', 30, 34], ['আসল সার্ভারে', 35, 39], ['হাতে-কলমে', 40, 42]];
