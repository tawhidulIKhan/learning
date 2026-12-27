/* SQL চ্যাপ্টার ১–২৫ : query সত্যিই চলে */
Q('table', { ch: 1, t: 'টেবিল, row আর column', story: '📒 স্কুলের হাজিরা খাতার কথা ভাবো। প্রতিটা **লাইন** একজন ছাত্র (row), প্রতিটা **ঘরের নাম** একটা তথ্য (column), আর **রোল নম্বর** দিয়ে সবাইকে আলাদা চেনা যায় (primary key)। ডেটাবেস মানে এমন অনেকগুলো খাতা।', tip: 'Row = একটা জিনিস। Column = তার একটা তথ্য। Primary key = যা কখনো দুজনের এক হয় না।', say: 'Relational database এ ডেটা টেবিলে থাকে; row হলো record, column হলো attribute, primary key প্রতিটা row কে আলাদা চেনায়।',
  sql: `SELECT *
FROM customers;`, n: { from: 'প্রতিটা লাইন একজন মানুষ। `id` হলো তার রোল নম্বর।', select: '`*` মানে “যা আছে সব”।', end: 'যেখানে তথ্য নেই সেখানে লেখা **NULL**।' } });
Q('relation', { ch: 1, t: 'এক টেবিল থেকে আরেক টেবিলে', story: '🔗 অর্ডারের খাতায় কাস্টমারের পুরো নাম-ঠিকানা লেখা নেই, আছে শুধু তার **নম্বর**। নম্বর ধরে অন্য খাতায় গেলেই মানুষটাকে পাওয়া যায়। এই “নম্বর ধরে যাওয়া”ই সম্পর্ক।', tip: '`orders.customer_id` হলো `customers.id` এর দিকে আঙুল তোলা। একে বলে foreign key।', say: 'Foreign key এক টেবিলের এমন column, যেটা অন্য টেবিলের primary key কে দেখিয়ে দেয়। তাই একই তথ্য বারবার লিখতে হয় না।',
  sql: `SELECT name, city
FROM customers
WHERE id = (SELECT customer_id
            FROM orders
            WHERE id = 5);`, n: { sub: '৫ নম্বর অর্ডার কার? খাতায় লেখা শুধু তার নম্বর।', end: '৫ নম্বর অর্ডারটা **Tanvir** এর!' } });
Q('request', { ch: 1, t: 'বাটন চাপলে ডেটা আসে কীভাবে?', concept: true, story: '🍽️ রেস্টুরেন্টে তুমি ওয়েটারকে বলো (browser → API), ওয়েটার রান্নাঘরে যায় (API → database)। তুমি **সোজা রান্নাঘরে ঢোকো না**! ওয়েটার ঠিক করে কে কী চাইতে পারে।', tip: 'Browser কখনো সরাসরি ডেটাবেসের সাথে কথা বলে না। মাঝে সবসময় backend থাকে, পাসওয়ার্ড সেখানেই।', say: 'Client → API server → DB; server আগে দেখে কে চাইছে, তার permission আছে কি না, তারপর query করে। DB credential কখনো client এ যায় না।',
  code: `// browser
fetch("/api/orders") //@a
// server (Node.js)
const userId = checkLogin(req); //@b
db.execute("SELECT * FROM orders WHERE customer_id = ?", [userId]) //@c
// MySQL: index দেখে ডিস্ক/মেমোরি থেকে আনে //@d
// server → JSON → browser //@e`,
  go(T) { let at = 0, pk = '👆 ক্লিক', ok; T.show(() => ({}), () => [Flow('f', ['📱 Browser', '🧑‍🍳 API server', '🗄️ MySQL', '💾 ডিস্ক'], at, pk, { sp: 150 }), Win('w', 260, 50, [{ k: 's', x: 14, y: 8, w: 232, h: 34, s: ok ? '🧾 ২টা অর্ডার' : '⏳ লোডিং…', c: ok ? 'ok' : 'dim' }], 'স্ক্রিন')]); T.s('a', '“আমার অর্ডার” চাপলে।'); at = 1; pk = 'GET /orders'; T.s('b', 'সার্ভার আগে দেখে **তুমি কে**। অন্যের অর্ডার দেখতে দেবে না।'); at = 2; pk = 'SELECT …'; T.s('c', 'সার্ভার SQL এ প্রশ্ন করলো।'); at = 3; pk = 'খুঁজছে'; T.s('d', 'MySQL index দেখে ঠিক পাতাটা আনলো।'); at = 1; pk = '২টা row'; T.s('e', 'Row গুলো JSON হলো।'); at = 0; pk = 'JSON'; ok = true; T.s('e', 'স্ক্রিনে তালিকা! পুরোটা হলো চোখের পলকে।'); } });
Q('money-type', { ch: 4, t: 'টাকা কেন FLOAT এ রাখবে না', concept: true, in: { type: 'FLOAT' }, opts: { type: ['FLOAT', 'DECIMAL(10,2)'] }, story: '💸 ০.১ + ০.২ কত? তুমি বলবে ০.৩। কম্পিউটারের FLOAT বলে **০.৩০০০০০০০০০০০০০০০৪**! লাখ লাখ লেনদেনে এই ছোট ভুল জমে টাকা “হারিয়ে” যায়।', tip: 'টাকা → `DECIMAL(10,2)`, অথবা পয়সা হিসেবে `BIGINT`। `FLOAT` শুধু ওজন, তাপমাত্রার মতো আনুমানিক জিনিসে।', say: 'FLOAT binary approximation, তাই টাকার জন্য DECIMAL; ঠিক data type দিলে জায়গা কম লাগে, ভুলও কম হয়।',
  code: ({ type }) => `CREATE TABLE wallet (balance ${type}); //@a
INSERT INTO wallet VALUES (0.1); //@b
UPDATE wallet SET balance = balance + 0.2; //@c
SELECT * FROM wallet WHERE balance = 0.3; //@d`,
  go(T, { type }) { const F0 = type === 'FLOAT'; let b = '', c = 'a', r = ''; T.show(() => ({}), () => [Sc('s', 440, 80, [ob('w', 0, 0, `balance ${type}`, [[b || '(খালি)', undefined, c]], { w: 300 })]), r ? zT(r, F0 ? 'badt' : 'good') : null]); T.s('a', `টাকার ঘরটা **${type}**।`); b = '0.1'; T.s('b', '১০ পয়সা রাখলাম।'); b = F0 ? '0.30000000000000004' : '0.30'; c = F0 ? 'no' : 'ok'; T.s('c', F0 ? '২০ পয়সা যোগ করতেই অদ্ভুত লেজ গজালো! FLOAT ভেতরে বাইনারিতে রাখে, ০.১ ওখানে ঠিকঠাক লেখা যায় না।' : 'DECIMAL অঙ্কগুলো **হুবহু** রাখে।'); r = F0 ? '০টা row 😱' : '১টা row ✅'; T.s('d', F0 ? '০.৩ এর সাথে মিললোই না! হিসাব মেলে না।' : 'ঠিক মিলে গেলো।'); } });
Q('pick-type', { ch: 4, t: 'কোন তথ্য কোন ঘরে?', concept: true, story: '📦 জুতা রাখো জুতার বাক্সে, চাল রাখো বয়ামে। **ভুল বাক্সে** রাখলে হয় ধরে না, নয় নষ্ট হয়। ফোন নম্বর সংখ্যা মনে হলেও সেটা **লেখা**, কারণ শুরুর ০ হারিয়ে যায়!', tip: 'যা দিয়ে অঙ্ক করবে না (ফোন, পোস্টকোড, NID) সেটা VARCHAR।', say: 'INT/BIGINT id, VARCHAR নাম ও ফোন, DECIMAL টাকা, DATETIME সময়, BOOLEAN হ্যাঁ/না, utf8mb4 বাংলা ও emoji।',
  code: `CREATE TABLE users (
  id         INT UNSIGNED PRIMARY KEY, //@1
  name       VARCHAR(100), //@2
  phone      VARCHAR(20), //@3
  balance    DECIMAL(10,2), //@4
  birthday   DATE, //@5
  is_active  BOOLEAN //@6
) CHARACTER SET utf8mb4; //@7`,
  go(T) { const D0 = [['id', '1, 2, 3…', 'INT'], ['name', '"রিমি 🐱"', 'VARCHAR'], ['phone', '"01711…"', 'VARCHAR'], ['balance', '250.75', 'DECIMAL'], ['birthday', '2012-05-04', 'DATE'], ['is_active', '1 / 0', 'BOOLEAN']], M = ['গোনার নম্বর, শুধু বাড়ে: **INT**।', 'ছোট-বড় লেখা: **VARCHAR(সর্বোচ্চ)**। যতটুকু লেখা ততটুকুই জায়গা।', 'ফোন INT এ রাখলে `01711` হয়ে যায় `1711`! তাই **VARCHAR**।', 'টাকা হুবহু চাই: **DECIMAL**।', 'তারিখ লেখা হিসেবে রাখলে সাজানো আর বিয়োগ করা যায় না। তাই **DATE**।', 'হ্যাঁ/না: **BOOLEAN** (ভেতরে ১/০)।']; let n = 0; T.show(() => ({}), () => [Tbl('t', ['তথ্য', 'উদাহরণ', 'ঘরের ধরন'].map((c) => ({ c })), D0.slice(0, n).map((d, i) => ({ k: i, d })), { c: (r, i) => i === n - 1 ? 'on' : 'ok' })]); M.forEach((m, i) => { n = i + 1; T.s(String(n), m); }); T.s('7', '`utf8mb4` না দিলে বাংলার কিছু অক্ষর আর 🐱 ইমোজি **???** হয়ে যায়।'); } });
Q('create-alter', { ch: 5, t: 'টেবিল বানানো আর বদলানো', story: '🏗️ আগে খাতার **ঘর আঁকো** (CREATE TABLE), তারপর লেখো। পরে মনে হলো আরেকটা ঘর দরকার? পুরো খাতা ফেলতে হবে না, পাশে **নতুন কলাম জুড়ে** দাও (ALTER)।', tip: 'প্রতিটা টেবিলে primary key দাও। নতুন কলামে DEFAULT দিলে পুরোনো row ও একটা মান পায়।', say: 'CREATE/ALTER/DROP হলো DDL (structure); INSERT/UPDATE/DELETE হলো DML (ডেটা)।',
  sql: `CREATE TABLE todos (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL
);
INSERT INTO todos (title) VALUES
  ('পড়া শেষ করো'),
  ('গাছে পানি দাও');
ALTER TABLE todos
  ADD COLUMN done BOOLEAN DEFAULT 0;
SELECT * FROM todos;`, n: { insert: 'AUTO_INCREMENT নিজেই পরের নম্বর দেয়।' } });
Q('delete-ways', { ch: 5, t: 'DELETE, TRUNCATE, DROP: কে কতটা মোছে', in: { how: 'DELETE' }, opts: { how: ['DELETE', 'TRUNCATE', 'DROP'] }, story: '🧽 **DELETE**: খাতার কিছু লাইন রাবার দিয়ে মোছা। **TRUNCATE**: সব পাতা ছিঁড়ে নতুন পাতা, মলাট আছে। **DROP**: পুরো খাতাটাই আগুনে!', tip: 'DELETE এ WHERE চলে, transaction এ ফেরানো যায়। TRUNCATE আর DROP ফেরানো যায় না।', say: 'DELETE row ধরে, WHERE ও rollback সম্ভব; TRUNCATE সব row দ্রুত ও auto-increment reset; DROP টেবিলসহ শেষ।', concept: true,
  code: ({ how }) => ({ DELETE: "DELETE FROM products //@L0\nWHERE stock = 0; //@L1", TRUNCATE: 'TRUNCATE TABLE products; //@L0', DROP: 'DROP TABLE products; //@L0' }[how]), go(T, { how }) { sqlRun({ DELETE: 'DELETE FROM products\nWHERE stock = 0;', TRUNCATE: 'TRUNCATE TABLE products;', DROP: 'DROP TABLE products;' }[how], T); } });
Q('insert', { ch: 6, t: 'INSERT: নতুন লাইন লেখা', story: '✍️ দোকানে নতুন পণ্য এলো, খাতায় লিখতে হবে। কোন ঘরে কী বসবে **নাম ধরে** বলে দাও। যেটা বলবে না সেখানে ডেটাবেস **default** বসাবে।', tip: 'একসাথে অনেক row দিলে (`VALUES (...), (...)`) আলাদা আলাদা INSERT এর চেয়ে অনেক দ্রুত।', say: 'সবসময় column list লেখো; bulk insert এ অনেক row এক statement এ দিলে round-trip ও commit কমে।',
  sql: `INSERT INTO products (name, category, price, stock)
VALUES
  ('AirPods', 'Phone', 25000, 12),
  ('SQL বই', 'Book', 900, 30);`, n: { insert: 'বাকি সব আগের মতোই আছে।' } });
Q('upsert', { ch: 6, t: 'Upsert: থাকলে বদলাও, না থাকলে লেখো', story: '❤️ লাইক বাটন। প্রথমবার চাপলে নতুন লাইন, আবার চাপলে **গোনা বাড়ে**। আগে “আছে কি না” দেখে তারপর লিখলে দুজন একসাথে চাপলে গোলমাল হয়। তাই **এক কাজেই** দুটো।', tip: 'কাজ করতে হলে primary বা unique key থাকতে হবে, নইলে ডেটাবেস বুঝবে কীভাবে “আগে থেকে আছে”?', say: 'INSERT … ON DUPLICATE KEY UPDATE atomic upsert; unique key এর সংঘর্ষ হলে update চলে।',
  db: () => ({ likes: tbl('post_id total', [[1, 5], [2, 9]], { pk: 'post_id' }) }),
  sql: `INSERT INTO likes (post_id, total)
VALUES (2, 1), (3, 1)
ON DUPLICATE KEY UPDATE
  total = total + 1;`, n: { insert: 'এই পোস্টে আগে কেউ লাইক দেয়নি।' } });
Q('select', { ch: 7, t: 'SELECT: শুধু যা দরকার', story: '🛒 বাজারের পুরো তালিকা চাই না, শুধু **নাম আর দাম** বলো। আর দামের সাথে ভ্যাট যোগ করে **নতুন একটা ঘর** বানিয়ে দাও।', tip: 'অ্যাপে `SELECT *` লিখো না। যেটা দরকার সেটাই চাও: কম ডেটা, দ্রুত পেজ।', say: 'যেটুকু লাগে শুধু সেই column নিলে network কমে ও covering index কাজে লাগে; AS দিয়ে alias।',
  sql: `SELECT name,
       price,
       price * 1.05 AS with_vat
FROM products;`, n: { select: 'with_vat কলামটা টেবিলে **নেই**, এইমাত্র হিসাব হলো।', end: 'আসল টেবিল একটুও বদলায়নি।' } });
Q('distinct', { ch: 7, t: 'DISTINCT: একই জিনিস একবার', story: '🏙️ ফিল্টারের ড্রপডাউনে কোন কোন category আছে দেখাবো। “Phone” দুইবার এলে বিশ্রী লাগবে, তাই **একবারই** চাই।', tip: 'DISTINCT পুরো row মিলিয়ে দেখে, শুধু প্রথম কলাম না।', say: 'DISTINCT duplicate result row বাদ দেয়; JOIN এর ভুল ঢাকতে DISTINCT ব্যবহার কোরো না।',
  sql: `SELECT DISTINCT category
FROM products;` });
Q('run-order', { ch: 7, t: 'লেখা এক ক্রমে, চলে আরেক ক্রমে!', story: '🍳 রেসিপিতে প্রথমে লেখা থাকে “ডিম ভাজি” (কী চাই), কিন্তু রান্না শুরু হয় **ডিম আনা** দিয়ে। SQL ও তাই: লিখি SELECT আগে, কিন্তু চলে **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**।', tip: 'হলুদ লাইনটা লক্ষ্য করো, সেটা **উপর-নিচ লাফায়**! এজন্যই WHERE এ SELECT এর নতুন নাম (alias) চেনা যায় না।', say: 'Logical order: FROM/JOIN, WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, LIMIT।',
  sql: `SELECT category, COUNT(*) AS total
FROM products
WHERE stock > 0
GROUP BY category
HAVING COUNT(*) >= 2
ORDER BY total DESC, category
LIMIT 1;`, n: { from: '**সবার আগে** এটা, যদিও লেখা ২ নম্বরে।', having: 'দল বানানোর **পরে** দল ছাঁকা।', select: 'SELECT চললো **এতক্ষণে**!' } });
Q('where', { ch: 8, t: 'WHERE: ছাঁকনি', story: '🕵️ দারোয়ান প্রতিটা row কে একই প্রশ্ন করে: “দাম কি ৫০০০ এর কম?” **হ্যাঁ** বললে ঢোকে, **না** বললে বাদ।', tip: 'প্রশ্নটা প্রতি row এ আলাদা আলাদা করা হয়। উত্তর “জানি না” (NULL) হলেও বাদ।', say: 'WHERE row-level filter, GROUP BY এর আগে চলে; শুধু TRUE হলে row থাকে।',
  sql: `SELECT name, price
FROM products
WHERE price < 5000;` });
Q('and-or', { ch: 8, t: 'AND আর OR: ব্র্যাকেট না দিলে বিপদ', in: { br: 'ব্র্যাকেট ছাড়া' }, opts: { br: ['ব্র্যাকেট ছাড়া', 'ব্র্যাকেটসহ'] }, concept: true, story: '🍨 “আইসক্রিম অথবা কেক, আর ঠান্ডা কিছু।” মানে কি কেকও ঠান্ডা? SQL আগে **AND** জোড়া লাগায়, তারপর OR। তাই ব্র্যাকেট না দিলে সে **অন্য মানে** বোঝে!', tip: 'AND আর OR একসাথে থাকলে **সবসময় ব্র্যাকেট**।', say: 'AND এর precedence OR এর চেয়ে বেশি; দুটো একসাথে থাকলে parentheses দাও।',
  code: ({ br }) => (br === 'ব্র্যাকেটসহ' ? `SELECT name, category, stock //@L0
FROM products //@L1
WHERE (category = 'Phone' OR category = 'Laptop') //@L2
  AND stock > 0; //@L3` : `SELECT name, category, stock //@L0
FROM products //@L1
WHERE category = 'Phone' OR category = 'Laptop' //@L2
  AND stock > 0; //@L3`),
  go(T, { br }) { sqlRun(`SELECT name, category, stock\nFROM products\nWHERE ${br === 'ব্র্যাকেটসহ' ? "(category = 'Phone' OR category = 'Laptop')" : "category = 'Phone' OR category = 'Laptop'"}\n  AND stock > 0;`, T, { n: { where: 'চাই: ফোন বা ল্যাপটপ, **আর স্টকে আছে**।', end: br === 'ব্র্যাকেটসহ' ? 'এবার ঠিক যা চেয়েছিলাম।' : 'এখানে ফোনের স্টক **দেখাই হয়নি**! SQL পড়েছে: Phone **অথবা** (Laptop আর stock > 0)। এবার ভাগ্য ভালো যে সব ফোনই স্টকে ছিল।' } }); } });
Q('in-between', { ch: 8, t: 'IN আর BETWEEN', story: '📋 “Phone বা Laptop বা Book” বারবার OR না লিখে একটা **তালিকা** দাও: `IN (...)`। আর “১০০০ থেকে ৩০০০০ এর মধ্যে”: `BETWEEN`। দুই মাথাই **ধরা থাকে**।', tip: 'তারিখে BETWEEN এ সাবধান: `BETWEEN … AND \'2025-10-31\'` দিলে ৩১ তারিখ **সকালের পরের** সময়গুলো বাদ যায়।', say: 'BETWEEN দুই প্রান্ত inclusive; datetime এ >= শুরু AND < পরের দিন ব্যবহার করো।',
  sql: `SELECT name, category, price
FROM products
WHERE category IN ('Phone', 'Book')
  AND price BETWEEN 1800 AND 30000;` });
Q('like', { ch: 8, t: 'LIKE: আধা মনে আছে এমন নাম', story: '🔎 নামটা পুরো মনে নেই, শুধু মনে আছে **মাঝে “ar”** ছিল। `%` মানে “যা খুশি, যত খুশি”, `_` মানে “ঠিক একটা অক্ষর”।', tip: '`\'ab%\'` index ব্যবহার করতে পারে, `\'%ab\'` পারে না (অভিধানে শেষ অক্ষর দিয়ে খোঁজার মতো)।', say: 'LIKE prefix search এ index চলে, leading wildcard এ full scan; বড় লেখায় FULLTEXT।',
  sql: `SELECT name
FROM customers
WHERE name LIKE '%ar%';` });
Q('order-by', { ch: 9, t: 'ORDER BY: কার পরে কে', story: '🏆 দোকানে “দাম: বেশি থেকে কম”। একই category র ভেতরে সাজাতে চাইলে **আগে category, তারপর দাম**। ORDER BY না দিলে ক্রমের **কোনো নিশ্চয়তা নেই**!', tip: '`DESC` শুধু তার ঠিক আগের কলামের জন্য। প্রতিটা কলামে আলাদা করে লেখো।', say: 'ORDER BY ছাড়া ক্রম undefined; multi-column sort বাম থেকে ডানে; MySQL এ ASC এ NULL আগে।',
  sql: `SELECT name, category, price
FROM products
ORDER BY category, price DESC;`, n: { order: 'category সমান হলে তবেই দাম দেখা হয়।' } });
Q('limit', { ch: 9, t: 'LIMIT ও OFFSET: পাতায় পাতায়', story: '📄 প্রতি পাতায় ৩টা পণ্য। ২ নম্বর পাতা মানে: প্রথম ৩টা **টপকে যাও**, তারপর ৩টা দাও।', tip: 'OFFSET = (পাতা − ১) × প্রতি পাতায় কয়টা। সাথে ORDER BY না থাকলে একই জিনিস দুই পাতায় আসতে পারে।', say: 'Pagination এ deterministic ORDER BY (শেষে id) দাও; অনেক পেছনের পাতায় OFFSET ধীর।',
  sql: `SELECT id, name, price
FROM products
ORDER BY price DESC, id
LIMIT 3 OFFSET 3;` });
Q('keyset', { ch: 9, t: 'অনেক পেছনের পাতাও দ্রুত: keyset', concept: true, in: { how: 'OFFSET' }, opts: { how: ['OFFSET', 'keyset'] }, story: '📚 ৯০ পাতা পড়া শেষ, আবার বই খুললে। **OFFSET**: প্রথম পাতা থেকে গুনে গুনে ৯০ পর্যন্ত যাও। **Keyset**: বুকমার্ক রাখা আছে, **সোজা সেখানে**!', tip: 'Infinite scroll এ keyset: শেষ দেখা id মনে রাখো। “৫ নম্বর পাতায় যাও” বোতাম লাগলে OFFSET।', say: 'OFFSET আগের সব row পড়ে ফেলে দেয়, O(offset); keyset index এ seek করে, সবসময় দ্রুত।',
  code: ({ how }) => how === 'OFFSET' ? `SELECT * FROM posts
ORDER BY id
LIMIT 3 OFFSET 12; //@a` : `SELECT * FROM posts
WHERE id > 12 -- শেষ যেটা দেখেছি //@b
ORDER BY id
LIMIT 3; //@a`,
  go(T, { how }) { const O = how === 'OFFSET'; let n = O ? 0 : 12, rd = 0; T.show(() => ({ 'পড়তে হলো': rd + ' row' }), () => [Grid('g', [0, 1, 2].map((r) => Array.from({ length: 5 }, (_, c) => r * 5 + c + 1)), { label: 'posts (id ধরে সাজানো)', cell: 58, c: (r, c, v) => v > 12 && v <= n ? 'ok' : O && v <= n ? 'no' : !O && v <= 12 ? 'dim' : '' })]); T.s('a', O ? '১২টা টপকাতে হবে। কিন্তু টপকাতে হলে আগে **পড়তে** হয়!' : 'মনে আছে, শেষ দেখেছি ১২ নম্বর।'); if (O) { n = rd = 6; T.s('a', '৬টা পড়ে **ফেলে দিলাম**…'); n = rd = 12; T.s('a', '১২টা পড়ে ফেলে দিলাম। পুরোটাই নষ্ট।'); } else T.s('b', 'Index ধরে **এক লাফে** ১২ এর পরে চলে গেলাম।'); n = 15; rd += 3; T.s('a', O ? 'অবশেষে দরকারি ৩টা। মোট পড়লাম ১৫টা। ১০ লাখ নম্বর পাতায় ১০ লাখ পড়তে হবে! 🐢' : 'মাত্র **৩টা** পড়লাম। ১০ লাখ নম্বরেও ঠিক ৩টাই। ⚡'); } });
Q('update', { ch: 10, t: 'UPDATE: ঠিক জায়গায় বদলাও', story: '🏷️ শুধু ল্যাপটপে ৫০০০ টাকা ছাড়। আগে WHERE দিয়ে **ঠিক row গুলো খুঁজো**, তারপর SET দিয়ে বদলাও।', tip: 'আগে একই WHERE দিয়ে `SELECT` চালিয়ে দেখে নাও কারা ধরা পড়ছে। তারপর SELECT কে UPDATE বানাও।', say: 'UPDATE এর আগে একই WHERE দিয়ে SELECT, তারপর transaction এর ভেতরে চালাও।',
  sql: `UPDATE products
SET price = price - 5000
WHERE category = 'Laptop';` });
Q('no-where', { ch: 10, t: 'WHERE ভুলে গেলে 😱', story: '💥 একজনের বেতন বাড়াতে গিয়ে **সবার** বেতন এক করে ফেললে! সবচেয়ে বিখ্যাত SQL ভুল। ভাগ্যিস আগে **START TRANSACTION** লিখেছিলে।', tip: 'হাতে UPDATE/DELETE চালালে আগে `START TRANSACTION`, দেখে নাও, তারপর `COMMIT`। ভুল হলে `ROLLBACK`।', say: 'WHERE ছাড়া UPDATE/DELETE সব row এ লাগে; transaction, sql_safe_updates ও backup দিয়ে রক্ষা।',
  sql: `START TRANSACTION;
UPDATE employees
SET salary = 99999;
ROLLBACK;`, n: { set: 'সবার বেতন এক! বসের ফোন আসছে… 📞', rollback: 'বেঁচে গেলে! 😮‍💨' } });
Q('soft-delete', { ch: 10, t: 'Soft delete: মোছা, কিন্তু না মোছা', story: '🗑️ ফোনের গ্যালারিতে ছবি মুছলে “Recently deleted” এ থাকে। ডেটাবেসেও row না মুছে শুধু **মোছার তারিখ** লিখে রাখা যায়। ভুল হলে ফেরানো যায়।', tip: 'এরপর **প্রতিটা** SELECT এ `deleted_at IS NULL` দিতে হবে। একটা view বানিয়ে নিলে ভোলার ভয় নেই।', say: 'Soft delete এ deleted_at column; undo ও audit সহজ, কিন্তু সব query ও unique index এ খেয়াল রাখতে হয়।',
  db: () => ({ photos: tbl('id title deleted_at', [[1, 'বিড়াল', null], [2, 'সমুদ্র', null], [3, 'ঝাপসা', null]]) }),
  sql: `UPDATE photos
SET deleted_at = '2025-12-17'
WHERE id = 3;
SELECT id, title
FROM photos
WHERE deleted_at IS NULL;`, n: { set: 'Row টা আছে, শুধু গায়ে লেখা “মোছা”।', end: 'গ্যালারিতে আর দেখা যাচ্ছে না, কিন্তু ফেরানো যাবে।' } });
Q('null', { ch: 11, t: 'NULL মানে “জানি না”', in: { how: "phone = NULL" }, opts: { how: ['phone = NULL', 'phone IS NULL'] }, concept: true, story: '🎁 বন্ধ বাক্সে কী আছে জানো না। আরেকটা বন্ধ বাক্সেও জানো না। দুটোর জিনিস কি **এক**? উত্তর: **জানি না**! তাই `NULL = NULL` ও সত্যি না।', tip: 'NULL খুঁজতে **সবসময়** `IS NULL` বা `IS NOT NULL`। NULL ০ ও না, খালি লেখাও না।', say: 'NULL unknown; যেকোনো তুলনা NULL দেয় (three-valued logic), WHERE শুধু TRUE রাখে, তাই IS NULL।',
  code: ({ how }) => `SELECT name, phone //@L0
FROM customers //@L1
WHERE ${how}; //@L2`,
  go(T, { how }) { sqlRun(`SELECT name, phone\nFROM customers\nWHERE ${how};`, T, { n: { where: 'কার ফোন নম্বর নেই?', end: how.includes('=') ? 'একজনও এলো না! অথচ Karim আর Farhana র ফোন নেই। `= NULL` **কখনোই** সত্যি হয় না।' : 'এবার ঠিক দুজনকেই পেলাম। ✅' } }); } });
Q('null-count', { ch: 11, t: 'COUNT(*) আর COUNT(phone) এক না', story: '🧮 “ক্লাসে কয়জন?” আর “কয়জনের **ফোন আছে**?” দুইটা আলাদা প্রশ্ন। `COUNT(*)` সব row গোনে, `COUNT(phone)` NULL গুলো **বাদ দিয়ে** গোনে।', tip: 'AVG ও NULL বাদ দিয়ে গড় করে। ০ ধরতে চাইলে `AVG(COALESCE(x, 0))`।', say: 'COUNT(*) row গোনে, COUNT(col) non-NULL; SUM/AVG/MIN/MAX NULL এড়িয়ে যায়।',
  sql: `SELECT COUNT(*) AS everyone,
       COUNT(phone) AS has_phone
FROM customers;` });
Q('coalesce', { ch: 11, t: 'COALESCE: না থাকলে অন্য কিছু', story: '📞 প্রোফাইলে “phone: NULL” দেখানো বিশ্রী। COALESCE বলে: “প্রথমটা না থাকলে **পরেরটা দাও**”।', tip: 'NULL এর সাথে যোগ বা CONCAT করলে পুরোটাই NULL হয়। আগে COALESCE দিয়ে ঢেকে নাও।', say: 'COALESCE প্রথম non-NULL মান দেয়; NULL যেকোনো expression কে NULL বানায়।',
  sql: `SELECT name,
       COALESCE(city, 'ঠিকানা নেই') AS city,
       CONCAT('📱 ', phone) AS risky
FROM customers;`, n: { select: '`risky` দেখো: phone NULL হলে পুরো লেখাটাই **NULL**!' } });
Q('not-in-null', { ch: 11, t: 'NOT IN এর গোপন ফাঁদ', story: '🪤 “কে কারও বস **না**?” তালিকায় একটা NULL থাকলেই SQL বলে: “ওই অজানা জন তুমিও হতে পারো, **জানি না**।” ফল: একজনও আসে না!', tip: 'তালিকায় NULL থাকতে পারলে `NOT EXISTS` ব্যবহার করো, অথবা ভেতরে `WHERE manager_id IS NOT NULL` দাও।', say: 'NOT IN এর list এ NULL থাকলে ফল সবসময় খালি; NOT EXISTS নিরাপদ।',
  sql: `SELECT name
FROM employees
WHERE id NOT IN (SELECT manager_id
                 FROM employees);`, n: { sub: 'এই তালিকায় Ayesha র জন্য একটা **NULL** আছে!', end: 'একজনও না! 😱 ভেতরের query তে `WHERE manager_id IS NOT NULL` যোগ করে আবার চালাও।' } });
Q('text-fn', { ch: 12, t: 'লেখা সাজানোর যন্ত্রপাতি', story: '✂️ ডেটা যেমন আছে স্ক্রিনে তেমন দেখাতে হয় না। নাম বড় হাতের করো, জোড়া লাগাও, লম্বা মাপো। **আসল ডেটা বদলায় না**, শুধু দেখার রূপ।', tip: '`LENGTH` byte গোনে, `CHAR_LENGTH` অক্ষর গোনে। বাংলায় দুটো আলাদা!', say: 'CONCAT, UPPER, SUBSTRING, TRIM; বাংলা/emoji তে CHAR_LENGTH ব্যবহার করো, LENGTH byte।',
  sql: `SELECT name,
       UPPER(LEFT(name, 3)) AS code,
       CHAR_LENGTH(name) AS letters,
       CONCAT(name, ' (', category, ')') AS label
FROM products;` });
Q('date-fn', { ch: 12, t: 'তারিখ নিয়ে খেলা', story: '📆 “কত দিন আগে অর্ডার দিয়েছে?” “কোন মাসে?” তারিখ ঠিকমতো DATE এ রাখলে এসব **এক ফাংশনেই** হয়।', tip: 'সময় UTC তে রাখো, দেখানোর সময় বাংলাদেশের সময়ে বদলাও।', say: 'DATE_FORMAT, DATEDIFF, INTERVAL; WHERE এ column এর উপর ফাংশন দিলে index কাজ করে না।',
  sql: `SELECT id,
       DATE_FORMAT(order_date, '%d %b') AS day,
       DATEDIFF('2025-11-10', order_date) AS days_ago
FROM orders
ORDER BY days_ago;` });
Q('aggregate', { ch: 13, t: 'অনেক row থেকে এক সংখ্যা', story: '🥤 অনেকগুলো ফল ব্লেন্ডারে দিলে **এক গ্লাস** জুস। SUM, AVG, MIN, MAX, COUNT ও অনেক row কে চেপে **এক লাইন** বানায়। JavaScript এর `reduce()` এর মতো।', tip: 'GROUP BY না দিলে পুরো টেবিলটাই এক দল, তাই ফল সবসময় এক লাইন।', say: 'Aggregate function অনেক row থেকে এক মান দেয়; NULL বাদ যায় (COUNT(*) ছাড়া)।',
  sql: `SELECT COUNT(*) AS orders,
       SUM(amount) AS total,
       ROUND(AVG(amount)) AS average,
       MAX(amount) AS biggest
FROM orders
WHERE status <> 'cancelled';` });
Q('group-by', { ch: 13, t: 'GROUP BY: দলে দলে ভাগ', story: '🧺 কাপড় ধোয়ার আগে রঙ ধরে আলাদা ঝুড়িতে রাখো। তারপর **প্রতি ঝুড়িতে** কয়টা গুনো। GROUP BY ঝুড়ি বানায়, COUNT ঝুড়ি গোনে।', tip: 'SELECT এ যা লিখবে: হয় GROUP BY তে আছে, নয় COUNT/SUM এর মতো হিসাব। অন্য কিছু না।', say: 'GROUP BY key অনুযায়ী row কে দলে ভাগ করে, প্রতি দলে এক output row; ONLY_FULL_GROUP_BY নিয়ম।',
  sql: `SELECT dept,
       COUNT(*) AS people,
       AVG(salary) AS avg_salary
FROM employees
GROUP BY dept;`, n: { group: 'এখনো সবাই আছে, শুধু পাশাপাশি বসেছে।' } });
Q('having', { ch: 13, t: 'WHERE আর HAVING: কে আগে, কে পরে', story: '🧺 **WHERE**: ঝুড়িতে দেওয়ার **আগে** ছেঁড়া কাপড় ফেলে দাও। **HAVING**: ঝুড়ি ভরার **পরে** যে ঝুড়িতে কম কাপড় সেটাই ফেলে দাও।', tip: 'condition এ COUNT/SUM আছে? → HAVING। নেই? → WHERE (আগে ছাঁকলে কাজ কম)।', say: 'WHERE row ছাঁকে grouping এর আগে, HAVING group ছাঁকে পরে; aggregate শুধু HAVING এ।',
  sql: `SELECT customer_id,
       SUM(amount) AS spent
FROM orders
WHERE status <> 'cancelled'
GROUP BY customer_id
HAVING SUM(amount) > 5000
ORDER BY spent DESC;`, n: { where: 'বাতিল অর্ডার দল বানানোর **আগেই** বাদ।' } });
Q('constraints', { ch: 14, t: 'Constraint: ডেটাবেসের দারোয়ান', in: { row: "একই ফোন" }, opts: { row: ['একই ফোন', 'নাম নেই', 'দাম negative', 'ভূতুড়ে কাস্টমার'] }, concept: true, story: '💂 অ্যাপের কোডে validation আছে, কিন্তু কোডে ভুল হতে পারে। ডেটাবেসের **নিজের দারোয়ান** থাকলে ভুল ডেটা কোনোভাবেই ঢুকতে পারে না।', tip: 'NOT NULL, UNIQUE, CHECK, FOREIGN KEY: চারজন দারোয়ান। শেষ ভরসা সবসময় ডেটাবেস।', say: 'Constraint থাকলে ভুল ডেটা ঢুকতেই পারে না, race condition হলেও না; app validation শুধু ভালো error দেখানোর জন্য।',
  code: ({ row }) => CONS[row].split('\n').map((l, i) => l + ' //@L' + i).join('\n'), go(T, { row }) { sqlRun(CONS[row], T, { n: { err: { 'একই ফোন': '**UNIQUE**: এই নম্বর Rahim এর। দুজনের এক হতে পারে না।', 'নাম নেই': '**NOT NULL**: নাম ছাড়া মানুষ হয় না।', 'দাম negative': '**CHECK**: দাম শূন্যের কম হতে পারে না।', 'ভূতুড়ে কাস্টমার': '**FOREIGN KEY**: ৯৯ নম্বর কাস্টমার **নেই**, তার নামে অর্ডারও হবে না।' }[row] } }); } });
const CONS = { 'একই ফোন': "INSERT INTO customers (name, phone)\nVALUES ('Sadia', '01711');", 'নাম নেই': "INSERT INTO customers (name, city)\nVALUES (NULL, 'Dhaka');", 'দাম negative': "INSERT INTO products (name, price)\nVALUES ('ভুল পণ্য', -50);", 'ভূতুড়ে কাস্টমার': 'INSERT INTO orders (customer_id, amount)\nVALUES (99, 500);' };
Q('fk-actions', { ch: 14, t: 'Parent row মুছলে child row এর কী হবে?', in: { action: 'RESTRICT' }, opts: { action: ['RESTRICT', 'CASCADE', 'SET NULL'] }, concept: true, story: '🧵 পোস্ট মুছবে, কিন্তু তার কমেন্ট আছে। **RESTRICT**: “আগে কমেন্ট সরাও!” **CASCADE**: পোস্টের সাথে কমেন্টও যায়। **SET NULL**: কমেন্ট থাকে, কিন্তু কোন পোস্টের ছিল সেটা আর লেখা থাকে না।', tip: 'পোস্ট-কমেন্ট → CASCADE। কাস্টমার-অর্ডার → RESTRICT (হিসাব হারানো যাবে না!)।', say: 'ON DELETE RESTRICT/CASCADE/SET NULL; টাকার হিসাবে RESTRICT, আর parent ছাড়া যার মানে নেই সেখানে CASCADE।',
  code: ({ action }) => `-- comments.post_id → posts.id
-- ON DELETE ${action}
DELETE FROM posts //@L0
WHERE id = 1; //@L1`,
  go(T, { action }) { sqlRun('DELETE FROM posts\nWHERE id = 1;', T, { db: () => ({ posts: tbl('id title', [[1, 'আমার বিড়াল'], [2, 'SQL শিখি']]), comments: tbl('id post_id body', [[1, 1, 'কী সুন্দর!'], [2, 1, 'নাম কী?'], [3, 2, 'ধন্যবাদ']], { fk: { post_id: ['posts', action] } }) }), n: { err: 'child row আছে বলে parent row মোছা **গেলো না**।' } }); } });
Q('relationships', { ch: 15, t: 'এক-অনেক, অনেক-অনেক', concept: true, in: { kind: 'এক-অনেক' }, opts: { kind: ['এক-অনেক', 'এক-এক', 'অনেক-অনেক'] }, story: '🏫 একজন কাস্টমারের অনেক অর্ডার: **এক-অনেক**। একজনের একটাই পাসপোর্ট: **এক-এক**। একজন ছাত্র অনেক কোর্স করে, একটা কোর্সে অনেক ছাত্র: **অনেক-অনেক**, এর জন্য মাঝে **ভর্তির খাতা** লাগে।', tip: 'এক-অনেক: foreign key থাকে “অনেক” এর দিকে। অনেক-অনেক: মাঝে তৃতীয় টেবিল।', say: '1:N এ FK many side এ; 1:1 এ FK + UNIQUE; M:N এ junction table, composite primary key।',
  code: ({ kind }) => ({ 'এক-অনেক': `CREATE TABLE orders (
  id INT PRIMARY KEY, //@a
  customer_id INT REFERENCES customers(id) //@b
); //@c`, 'এক-এক': `CREATE TABLE passports (
  id INT PRIMARY KEY, //@a
  user_id INT UNIQUE REFERENCES users(id) //@b
); //@c`, 'অনেক-অনেক': `CREATE TABLE enrollments ( -- ভর্তির খাতা //@a
  student_id INT REFERENCES students(id), //@b
  course_id  INT REFERENCES courses(id),
  PRIMARY KEY (student_id, course_id) //@c
);` }[kind]),
  go(T, { kind }) { const K = { 'এক-অনেক': [['Rahim', 'Karim'], ['অর্ডার ১', 'অর্ডার ৩', 'অর্ডার ৪'], [[0, 0], [0, 1], [1, 2]]], 'এক-এক': [['রিমি', 'সাদ'], ['পাসপোর্ট A', 'পাসপোর্ট B'], [[0, 0], [1, 1]]], 'অনেক-অনেক': [['রিমি', 'সাদ', 'নীলা'], ['SQL', 'React'], [[0, 0], [0, 1], [1, 0], [2, 1]]] }[kind], mm = kind === 'অনেক-অনেক'; let n = 0; T.show(() => ({}), () => { const Y = (i, m) => 30 + (i - (m - 1) / 2) * 62 + 70, E = K[2]; return [Sc('r', 620, 200, [K[0].map((s, i) => bx('l' + i, -230, Y(i, K[0].length), 110, 42, s, 'a')), K[1].map((s, i) => bx('r' + i, 230, Y(i, K[1].length), 120, 42, s, 'ok')), mm ? E.slice(0, n).map(([a, b], i) => [bx('m' + i, 0, 25 + i * 48, 120, 34, `${bn(a + 1)} – ${bn(b + 1)}`, i === n - 1 ? 'on' : 'b'), ar('p' + i, -172, Y(a, K[0].length), -64, 25 + i * 48), ar('q' + i, 64, 25 + i * 48, 166, Y(b, K[1].length))]) : E.slice(0, n).map(([a, b], i) => ar('e' + i, 168, Y(b, K[1].length), -172, Y(a, K[0].length), i === n - 1 ? 'good' : ''))])]; }); T.s('a', mm ? 'তিন ছাত্র, দুই কোর্স। ছাত্রের row এ কোর্স লিখবো? কয়টা কলাম রাখবো?!' : 'দুই পাশের জিনিস।'); K[2].forEach(([a, b], i) => { n = i + 1; T.s('b', mm ? `ভর্তির খাতায় এক লাইন: **${K[0][a]}** করছে **${K[1][b]}**।` : `**${K[1][b]}** নিজের গায়ে লিখে রাখে সে **${K[0][a]}** এর।`); }); T.s('c', { 'এক-অনেক': 'Rahim এর দুই অর্ডার, কিন্তু প্রতিটা অর্ডার **একজনেরই**। তাই নম্বরটা অর্ডারের গায়ে।', 'এক-এক': '`UNIQUE` আছে বলে একজনের নামে **দুইটা** পাসপোর্ট ঢুকতেই পারবে না।', 'অনেক-অনেক': 'যত খুশি ছাত্র, যত খুশি কোর্স। PRIMARY KEY দুই কলাম মিলে, তাই একই কোর্সে **দুইবার ভর্তি** হওয়া যাবে না।' }[kind]); } });
Q('inner-join', { ch: 16, t: 'JOIN: দুই খাতা জোড়া', story: '🧩 অর্ডারের খাতায় শুধু কাস্টমারের নম্বর। নাম দেখাতে হলে প্রতিটা কাস্টমার **নিজের নম্বর লেখা** অর্ডারগুলো খুঁজে তার পাশে বসে। যার অর্ডার নেই সে **বাদ**।', tip: '`ON` = কীসের সাথে কী মিলবে। প্রায় সবসময়: foreign key = primary key।', say: 'INNER JOIN শুধু দুই দিকেই মিল আছে এমন row দেয়; একাধিক মিল থাকলে row গুণ হয়।',
  sql: `SELECT c.name, o.amount
FROM customers AS c
JOIN orders AS o
  ON o.customer_id = c.id;`, n: { joined: 'Farhana আর Mim নেই, তাদের কোনো অর্ডার নেই।' } });
Q('left-join', { ch: 16, t: 'LEFT JOIN: কাউকে ফেলবে না', story: '🪑 বার্থডে পার্টি। সবাই **আসবেই** (বামের সবাই), উপহার আনুক বা না আনুক। যে উপহার আনেনি তার পাশের জায়গা **খালি** (NULL)।', tip: '“সবার তালিকা চাই, থাকলে সাথে X” → LEFT JOIN।', say: 'LEFT JOIN বামের সব row রাখে, মিল না থাকলে ডানের column NULL।',
  sql: `SELECT c.name, o.id AS order_id, o.amount
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id;`, n: { joined: 'লাল NULL গুলো দেখো: তারা অর্ডার দেয়নি, তবুও তালিকায় আছে।' } });
Q('anti-join', { ch: 16, t: 'কে এখনো কিছু কেনেনি?', story: '📧 যারা অ্যাকাউন্ট খুলেছে কিন্তু **একবারও কেনেনি**, তাদের কুপন পাঠাবো। কৌশল: LEFT JOIN করো, তারপর যাদের ডান পাশ **খালি** শুধু তাদের রাখো।', tip: '“X নেই এমন” খুঁজতে: `LEFT JOIN … WHERE ডানের_id IS NULL`, অথবা `NOT EXISTS`।', say: 'Anti-join: LEFT JOIN + IS NULL বা NOT EXISTS।',
  sql: `SELECT c.name
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
WHERE o.id IS NULL;` });
Q('on-vs-where', { ch: 16, t: 'Condition টা ON এ, না WHERE এ?', in: { place: 'WHERE এ' }, opts: { place: ['WHERE এ', 'ON এ'] }, concept: true, story: '🪤 “সব কাস্টমার দেখাও, সাথে তাদের **paid** অর্ডার।” condition টা WHERE এ দিলে যাদের paid অর্ডার নেই তারা **হারিয়ে যায়**! LEFT JOIN আর LEFT থাকে না।', tip: 'ডান টেবিলের condition → `ON` এ। বাম টেবিলের condition → `WHERE` এ।', say: 'LEFT JOIN এ ডান টেবিলের filter WHERE এ দিলে NULL row বাদ গিয়ে INNER JOIN হয়ে যায়; ON এ দাও।',
  code: ({ place }) => ONW(place).split('\n').map((l, i) => l + ' //@L' + i).join('\n'), go(T, { place }) { sqlRun(ONW(place), T, { n: { end: place === 'WHERE এ' ? 'মাত্র দুজন! বাকি কাস্টমাররা কোথায়? WHERE তাদের **NULL** দেখে ফেলে দিয়েছে। 🐛' : 'ছয়জনই আছে। যাদের paid অর্ডার নেই তাদের পাশে NULL। ✅' } }); } });
const ONW = (p) => p === 'WHERE এ' ? `SELECT c.name, o.amount\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id\nWHERE o.status = 'paid';` : `SELECT c.name, o.amount\nFROM customers c\nLEFT JOIN orders o\n  ON o.customer_id = c.id\n  AND o.status = 'paid';`;
Q('join3', { ch: 16, t: 'তিন টেবিলের শিকল', story: '🧾 রসিদে লাগবে পণ্যের **নাম**। অর্ডার → অর্ডারের লাইন → পণ্য, তিন খাতা পরপর জোড়া। প্রতিবার আগের ফলের সাথে **আরেকটা** জোড়ে।', tip: 'এক JOIN, এক ON। একটা একটা করে জোড়ো আর দেখো row সংখ্যা ঠিক আছে কি না।', say: 'M:N সম্পর্ক পড়তে junction table সহ দুইটা JOIN লাগে।',
  sql: `SELECT o.id, p.name, i.qty
FROM orders AS o
JOIN order_items AS i ON i.order_id = o.id
JOIN products AS p ON p.id = i.product_id
WHERE o.status = 'paid';` });
Q('self-join', { ch: 16, t: 'Self join: নিজের সাথে নিজে', story: '🪞 কর্মচারী আর তার বস দুজনেই **একই খাতায়**। খাতাটা ফটোকপি করে দুই নামে ভাবো: একটায় কর্মচারী (e), আরেকটায় বস (m)।', tip: 'একই টেবিল দুইবার, তাই **দুইটা আলাদা নাম** (alias) দিতেই হবে।', say: 'Self join এ একই টেবিল দুই alias এ; hierarchy এর এক ধাপ, পুরো tree এর জন্য recursive CTE।',
  sql: `SELECT e.name AS employee,
       m.name AS boss
FROM employees AS e
LEFT JOIN employees AS m
  ON m.id = e.manager_id;`, n: { end: 'Ayesha র কোনো বস নেই, তাই NULL। সে-ই সবার বড়!' } });
Q('cross-join', { ch: 16, t: 'CROSS JOIN: সব জোড়া', story: '👕 ৩টা রঙ, ২টা সাইজ। সম্ভব সব টি-শার্ট? **প্রত্যেকের সাথে প্রত্যেকে**: ৩ × ২ = ৬। ভুল করে ON বাদ দিলে এটাই হয়, আর হাজার × হাজার = **দশ লাখ** row!', tip: 'ইচ্ছে করে লাগলে দারুণ (ক্যালেন্ডার, সব combination)। ভুলে হলে সার্ভার হাঁপিয়ে যায়।', say: 'CROSS JOIN cartesian product; সব combination বা calendar বানাতে কাজে লাগে।',
  db: () => ({ colors: tbl('color', [['লাল'], ['নীল'], ['সবুজ']], { pk: null }), sizes: tbl('size', [['M'], ['L']], { pk: null }) }),
  sql: `SELECT color, size
FROM colors
CROSS JOIN sizes;` });
Q('subquery', { ch: 17, t: 'Query র ভেতরে query', story: '🪆 “গড় দামের চেয়ে দামি পণ্য কোনগুলো?” কিন্তু গড় কত? আগে **সেটা** জানতে হবে। ভেতরের ছোট query আগে উত্তর দেয়, বাইরেরটা সেটা ব্যবহার করে।', tip: '`=`, `>` এর পাশে বসালে ভেতরের query কে **একটাই মান** দিতে হবে। অনেকগুলো হলে `IN`।', say: 'Scalar subquery এক মান দেয়, uncorrelated হলে একবারই চলে; list হলে IN।',
  sql: `SELECT name, price
FROM products
WHERE price > (SELECT AVG(price)
               FROM products);` });
Q('correlated', { ch: 17, t: 'Correlated: প্রতি row তে আলাদা প্রশ্ন', story: '🏅 “**নিজের বিভাগে** সবচেয়ে বেশি বেতন কার?” বিভাগ বদলালে উত্তরও বদলায়। তাই ভেতরের query **প্রতিটা row এর জন্য আবার** চলে।', tip: 'ভেতরের query বাইরের টেবিলের নাম (`e.dept`) ব্যবহার করলেই সেটা correlated। ছোট টেবিলে ঠিক আছে, বড় টেবিলে window function ভালো।', say: 'Correlated subquery outer row এর উপর নির্ভর করে, তাই ধরে নাও প্রতি row এ একবার চলে; JOIN বা window এ বদলানো যায়।',
  sql: `SELECT e.name, e.dept, e.salary
FROM employees AS e
WHERE e.salary = (SELECT MAX(x.salary)
                  FROM employees AS x
                  WHERE x.dept = e.dept);`, n: { where: 'প্রতিটা row এর জন্য ভেতরের MAX **আলাদা** হিসাব হচ্ছে।' } });
Q('exists', { ch: 17, t: 'EXISTS: আছে কি নেই?', story: '🚪 “ঘরে কেউ আছে?” জানতে সবাইকে **গুনতে হয় না**, একজনকে দেখলেই উত্তর হ্যাঁ। EXISTS ও প্রথম মিল পেলেই থেমে যায়।', tip: 'শুধু আছে/নেই জানতে EXISTS। NULL এর ফাঁদও নেই।', say: 'EXISTS প্রথম match এ থামে; NOT EXISTS NULL-safe anti-join।',
  sql: `SELECT c.name
FROM customers AS c
WHERE EXISTS (SELECT 1
              FROM orders AS o
              WHERE o.customer_id = c.id
                AND o.amount > 20000);` });
Q('union', { ch: 18, t: 'UNION: উপর-নিচে জোড়া', story: '📚 JOIN জোড়া লাগায় **পাশাপাশি** (কলাম বাড়ে), UNION জোড়া লাগায় **উপর-নিচে** (লাইন বাড়ে)। UNION একই লাইন একবার রাখে, `UNION ALL` সব রাখে।', tip: 'রিপিট হলে সমস্যা নেই বা রিপিট অসম্ভব? `UNION ALL` দাও, দ্রুত।', say: 'UNION duplicate বাদ দিতে বাড়তি কাজ করে; UNION ALL দ্রুত; column সংখ্যা ও ধরন মিলতে হবে।',
  sql: `SELECT customer_id FROM orders
WHERE status = 'paid'
UNION
SELECT customer_id FROM orders
WHERE amount > 20000;` });
Q('except', { ch: 18, t: 'INTERSECT ও EXCEPT', in: { op: 'EXCEPT' }, opts: { op: ['EXCEPT', 'INTERSECT'] }, concept: true, story: '⭕ দুইটা গোল দাগ একটার উপর আরেকটা। **INTERSECT** = মাঝের কমন অংশ। **EXCEPT** = প্রথম গোলের যে অংশ দ্বিতীয়টায় নেই।', tip: 'MySQL ৮.০.৩১ থেকে আছে। পুরোনো version এ IN / NOT EXISTS দিয়ে করতে হয়।', say: 'INTERSECT কমন row, EXCEPT প্রথমটায় আছে দ্বিতীয়টায় নেই; MySQL 8.0.31+।',
  code: ({ op }) => `-- সব পণ্য ${op === 'EXCEPT' ? 'বাদ' : 'আর'} যেগুলো বিক্রি হয়েছে
SELECT id FROM products //@L0
${op} //@L1
SELECT product_id FROM order_items; //@L2`, go(T, { op }) { sqlRun(`SELECT id FROM products\n${op}\nSELECT product_id FROM order_items;`, T, { n: { end: op === 'EXCEPT' ? 'এই পণ্যগুলো **একবারও বিক্রি হয়নি**। অফার দাও!' : 'এগুলো অন্তত একবার বিক্রি হয়েছে।' } }); } });
Q('case', { ch: 19, t: 'CASE: SQL এর if-else', story: '🏷️ দাম দেখে নিজে নিজে লেবেল: ২০০০ এর নিচে “সস্তা”, ৫০ হাজারের নিচে “মাঝারি”, নইলে “দামি”। উপর থেকে দেখে, **প্রথম যেটা সত্যি** সেটাই।', tip: 'ELSE না দিলে বাকিরা NULL পায়। কোনটা আগে লিখলে, সেটা জরুরি!', say: 'CASE WHEN উপর থেকে প্রথম যেটা TRUE সেটাই নেয়; SELECT, ORDER BY, UPDATE, aggregate সব জায়গায় চলে।',
  sql: `SELECT name, price,
       CASE
         WHEN price < 2000 THEN 'সস্তা'
         WHEN price < 50000 THEN 'মাঝারি'
         ELSE 'দামি'
       END AS label
FROM products;` });
Q('pivot', { ch: 19, t: 'Pivot: লাইনকে কলাম বানানো', story: '📊 বস চায় এক লাইনে: কয়টা delivered, কয়টা paid, কয়টা বাকি। প্রতিটা row কে জিজ্ঞেস করো “তুমি কি paid?” হ্যাঁ হলে ১, না হলে ০। তারপর **যোগ**।', tip: '`SUM(CASE WHEN … THEN 1 ELSE 0 END)` মুখস্থ না, মানে: “মিললে ১ যোগ করো”।', say: 'Conditional aggregation দিয়ে pivot: SUM(CASE WHEN …)।',
  sql: `SELECT
  SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS delivered,
  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS waiting
FROM orders;` });
Q('view', { ch: 20, t: 'View: সেভ করা প্রশ্ন', story: '🪟 View হলো দেয়ালে কাটা **জানালা**। জানালা দিয়ে ঘরের একটা অংশ দেখা যায়, কিন্তু জিনিসগুলো ঘরেই আছে। ঘরে কিছু বদলালে জানালাতেও **সাথে সাথে** বদলায়।', tip: 'লম্বা query বারবার লিখতে হচ্ছে, বা সবাইকে বেতন না দেখিয়ে বাকিটা দেখাতে চাও? View।', say: 'View হলো stored query, ডেটা রাখে না; সহজ করা ও নিরাপত্তার জন্য; performance নিজে বাড়ায় না।',
  sql: `CREATE VIEW in_stock AS
SELECT name, stock FROM products
WHERE stock > 0;
UPDATE products SET stock = 0
WHERE id = 1;
SELECT * FROM in_stock;`, n: { view: 'জানালায় iPhone দেখা যাচ্ছে।', end: 'আসল টেবিলে iPhone শেষ, জানালা থেকেও **নিজে নিজেই** উধাও!' } });
Q('er', { ch: 21, t: 'ER diagram: আগে নকশা, পরে টেবিল', concept: true, story: '📐 বাড়ি বানানোর আগে নকশা। অ্যাপের গল্প পড়ে **বিশেষ্য** খোঁজো (কাস্টমার, অর্ডার, পণ্য) → টেবিল। **ক্রিয়া** খোঁজো (অর্ডার **দেয়**) → সম্পর্ক।', tip: 'রেখার মাথায় 🍴 কাকের পা = “অনেক”। একদিকে এক, আরেকদিকে অনেক।', say: 'Entity → table, attribute → column, relationship → FK; crow’s foot notation এ cardinality।',
  code: `গল্প: "কাস্টমার অর্ডার দেয়। এক অর্ডারে
অনেক পণ্য থাকে।" //@a
বিশেষ্য: কাস্টমার, অর্ডার, পণ্য //@b
কাস্টমার ১ ──< অনেক অর্ডার //@c
অর্ডার অনেক >──< অনেক পণ্য //@d
মাঝে লাগবে: order_items (qty, unit_price) //@e`,
  go(T) { let n = 0; T.show(() => ({}), () => [Sc('er', 660, 150, [n > 0 ? [ob('c', -250, 20, 'customers', [['id 🔑'], ['name']], { w: 120 }), ob('o', -80, 20, 'orders', n > 1 ? [['id 🔑'], ['customer_id 🔗', undefined, 'on']] : [['id 🔑']], { w: 130 }), ob('p', 260, 20, 'products', [['id 🔑'], ['name']], { w: 120 })] : [bx('s', 0, 60, 420, 50, '“কাস্টমার অর্ডার দেয়, অর্ডারে পণ্য থাকে”', 'b')], n > 1 ? ar('1', -146, 82, -190, 60, 'good') : null, n === 3 ? line('mm', -14, 60, 198, 60, 'edge bad', { s: 'অনেক : অনেক ?' }) : null, n > 3 ? [ob('i', 92, 20, 'order_items', [['order_id 🔗', undefined, 'on'], ['product_id 🔗', undefined, 'on'], ['qty, unit_price']], { w: 140 }), ar('2', 22, 78, -14, 78, 'good'), ar('3', 162, 78, 200, 78, 'good')] : null])]); T.s('a', 'গল্পটা মন দিয়ে পড়ো।'); n = 1; T.s('b', 'বিশেষ্যগুলো হলো **টেবিল**।'); n = 2; T.s('c', 'একজন কাস্টমারের অনেক অর্ডার, তাই নম্বরটা **অর্ডারের** ভেতরে।'); n = 3; T.s('d', 'অর্ডার আর পণ্য: দুই দিকেই অনেক। সরাসরি জোড়া **যায় না**!'); n = 4; T.s('e', 'মাঝে নতুন টেবিল। কয়টা কিনলো, কত দামে, সেটাও এখানেই থাকে।'); } });
Q('normalize', { ch: 22, t: 'Normalization: এক কথা এক জায়গায়', concept: true, story: '📇 প্রতিটা অর্ডারের লাইনে কাস্টমারের শহর লেখা। Rahim বাসা বদলালো: ৫০ জায়গায় কাটাকাটি, একটা ভুলে গেলে **দুই রকম শহর**! সমাধান: কথাটা **একবারই** লেখো, বাকিরা নম্বর দিয়ে দেখিয়ে দিক।', tip: '১NF: এক ঘরে এক মান। ২NF: প্রতিটা তথ্য পুরো key এর কথা বলবে, আধা key এর না। ৩NF: **শুধু** key এর কথাই বলবে, অন্য কলামের না।', say: 'Every non-key depends on the key, the whole key, and nothing but the key; update anomaly দূর হয়।',
  code: `-- সব এক টেবিলে
orders(id, customer, city, items) //@a
-- সমস্যা: city বারবার, items এ কমা //@b
-- 1NF: এক ঘরে এক মান //@1
-- 2NF/3NF: কাস্টমারের কথা কাস্টমারের টেবিলে //@3
orders(id, customer_id)
customers(id, name, city)
-- শহর বদলাও: এক জায়গায় //@u`,
  go(T) { let s = 0; const big = [[1, 'Rahim', 'Dhaka', 'Phone, Book'], [2, 'Karim', 'Sylhet', 'Book'], [3, 'Rahim', 'Dhaka', 'Laptop']], one = [[1, 'Rahim', 'Dhaka', 'Phone'], [1, 'Rahim', 'Dhaka', 'Book'], [2, 'Karim', 'Sylhet', 'Book'], [3, 'Rahim', 'Dhaka', 'Laptop']], R0 = (a) => a.map((d, i) => ({ k: i, d })), H = (a) => a.split(' ').map((c) => ({ c })); T.show(() => ({}), () => s < 2 ? [Tbl('T', H('id customer city items'), R0(big), { cc: (r, i) => s === 1 && (i === 3 && r.k === 0 || i === 2 && r.k !== 1) ? 'no' : '' })] : s === 2 ? [Tbl('T', H('id customer city item'), R0(one), { cc: (r, i) => i === 3 ? 'ok' : i === 2 && r.k !== 2 ? 'no' : '' })] : [Row(Tbl('O', H('id customer_id'), R0([[1, 1], [2, 2], [3, 1]]), { label: 'orders', max: 180, cc: (r, i) => i ? 'a' : '' }), Tbl('I', H('order_id item'), R0([[1, 'Phone'], [1, 'Book'], [2, 'Book'], [3, 'Laptop']]), { label: 'order_items', max: 200 }), Tbl('C', H('id name city'), R0([[1, 'Rahim', s === 4 ? 'Khulna' : 'Dhaka'], [2, 'Karim', 'Sylhet']]), { label: 'customers', max: 230, cc: (r, i) => i === 2 && r.k === 0 ? (s === 4 ? 'ok' : 'on') : '' }))]); T.s('a', 'সব এক টেবিলে। দেখতে সহজ, কিন্তু…'); s = 1; T.s('b', 'লাল দেখো: “Dhaka” বারবার লেখা, আর এক ঘরে **দুইটা** জিনিস।'); s = 2; T.s('1', '**1NF**: প্রতি ঘরে একটাই মান। কিন্তু শহর এখন আরও বেশিবার!'); s = 3; T.s('3', '**3NF**: শহর নির্ভর করে কাস্টমারের উপর, অর্ডারের উপর না। তাই তাকে **নিজের টেবিলে** পাঠালাম।'); s = 4; T.s('u', 'Rahim বাসা বদলালো: **এক ঘর** বদলালেই সব ঠিক। 🎉'); } });
Q('price-snapshot', { ch: 23, t: 'রসিদের দাম কেন আলাদা রাখি?', in: { price: 'products থেকে' }, opts: { price: ['products থেকে', 'unit_price কলাম'] }, concept: true, story: '🧾 গত মাসে ৳১০০০ এ কিনলে। আজ দাম ৳১৫০০। পুরোনো রসিদ খুললে কি ১৫০০ দেখাবে?! রসিদ হলো **তখনকার ছবি**, তাই দামটা কপি করে রাখতে হয়।', tip: 'এটা ভুল করে রিপিট না, **ইচ্ছে করে** কপি (denormalization)। ইতিহাস বদলাতে নেই।', say: 'Order line এ unit_price snapshot রাখো; historical fact ও denormalized counter ইচ্ছে করে রাখা redundancy।',
  code: ({ price }) => PSN(price).split('\n').map((l, i) => l + ' //@L' + i).join('\n'), go(T, { price }) { sqlRun(PSN(price), T, { db: () => ({ products: tbl('id name price', [[1, 'Bag', 1000]]), receipts: tbl('id product_id unit_price', [[1, 1, 1000]]) }), n: { end: price === 'products থেকে' ? 'পুরোনো রসিদে আজকের দাম! কাস্টমার রেগে যাবে। 😡' : 'রসিদ যেমন ছিল তেমনই আছে। ✅' } }); } });
const PSN = (p) => `UPDATE products SET price = 1500\nWHERE id = 1;\nSELECT p.name, ${p === 'products থেকে' ? 'p.price' : 'r.unit_price'} AS paid\nFROM receipts r\nJOIN products p ON p.id = r.product_id;`;
Q('cte', { ch: 24, t: 'CTE: ধাপে ধাপে নাম দিয়ে', story: '🧱 বড় অঙ্ক এক লাইনে না করে **খাতায় ধাপে ধাপে** করো: আগে প্রতি কাস্টমারের মোট, তার নাম দাও `spent`। তারপর `spent` কে সাধারণ টেবিলের মতো ব্যবহার করো।', tip: 'Subquery র ভেতরে subquery হলে CTE দিয়ে লেখো। উপর থেকে নিচে গল্পের মতো পড়া যায়।', say: 'CTE একটা statement এর জন্য named result; readability বাড়ায়, recursive হতে পারে।',
  sql: `WITH spent AS (
  SELECT customer_id, SUM(amount) AS total
  FROM orders
  GROUP BY customer_id
)
SELECT c.name, s.total
FROM spent AS s
JOIN customers AS c ON c.id = s.customer_id
WHERE s.total > 20000;` });
Q('recursive', { ch: 24, t: 'Recursive CTE: কার নিচে কে কে, পুরোটা', story: '🌳 CEO থেকে শুরু। প্রতি পাকে আগের পাকের লোকদের **নিচে কারা** আছে তাদের যোগ করো। নতুন কেউ না এলে থামো। কয় ধাপ নিচে যেতে হবে, আগে জানার দরকার নেই!', tip: 'দুই ভাগ: **শুরু** (anchor) UNION ALL **পরের ধাপ** (নিজের নাম ব্যবহার করে)।', say: 'Recursive CTE: anchor + recursive member; নতুন row না এলে থামে; org chart, category tree, comment thread।',
  sql: `WITH RECURSIVE org AS (
  SELECT id, name, 1 AS level
  FROM employees
  WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.name, org.level + 1
  FROM employees AS e
  JOIN org ON e.manager_id = org.id
)
SELECT name, level FROM org;` });
Q('numbers', { ch: 24, t: 'শূন্য থেকে ক্যালেন্ডার বানানো', story: '📅 চার্টে যেদিন কোনো বিক্রি নেই সেদিনও **০** দেখাতে হবে। কিন্তু টেবিলে তো ওই দিনের row ই নেই! তাই আগে নিজেই **সব মাসের তালিকা** বানাও, তারপর LEFT JOIN।', tip: 'রিপোর্টে “ফাঁকা দিন” দেখানোর চেনা কৌশল: ক্যালেন্ডার + LEFT JOIN + COALESCE।', say: 'Recursive CTE দিয়ে date/number series বানিয়ে LEFT JOIN করলে gap fill হয়।',
  sql: `WITH RECURSIVE months AS (
  SELECT 7 AS m
  UNION ALL
  SELECT m + 1 FROM months WHERE m < 11
)
SELECT months.m,
       COALESCE(SUM(o.amount), 0) AS sales
FROM months
LEFT JOIN orders AS o
  ON MONTH(o.order_date) = months.m
GROUP BY months.m;`, n: { end: 'জুলাইয়ে (৭) কোনো অর্ডার ছিল না, তবুও ০ দেখাচ্ছে।' } });
Q('window', { ch: 25, t: 'Window: দলও দেখি, নিজেও থাকি', story: '🪟 GROUP BY সবাইকে চেপে এক লাইন করে। কিন্তু চাই: **প্রত্যেকের** বেতনের পাশে তার বিভাগের গড়। Window function বলে: “যার যার জায়গায় থাকো, শুধু জানালা দিয়ে দলটা দেখো।”', tip: '`OVER` দেখলেই বুঝবে: row **কমবে না**।', say: 'Window function OVER(PARTITION BY …) row না কমিয়ে হিসাব যোগ করে; SELECT পর্যায়ে, WHERE এর পরে চলে।',
  sql: `SELECT name, dept, salary,
       AVG(salary) OVER (PARTITION BY dept) AS dept_avg
FROM employees;` });
Q('ranking', { ch: 25, t: 'ROW_NUMBER, RANK, DENSE_RANK', story: '🥇 দৌড়ে দুজন একসাথে ২য় হলো। এরপরের জন কি ৩য়, নাকি ৪র্থ? **RANK**: ৪র্থ (জায়গা ফাঁকা যায়)। **DENSE_RANK**: ৩য়। **ROW_NUMBER**: সমান মানে না, সবাইকে আলাদা নম্বর।', tip: 'পরীক্ষার মেধাতালিকা → RANK। “সেরা ৩টা **আলাদা** নম্বর” → DENSE_RANK। শুধু গোনা → ROW_NUMBER।', say: 'Tie তে ROW_NUMBER আলাদা, RANK gap রাখে, DENSE_RANK gap রাখে না।',
  db: () => ({ race: tbl('name points', [['মিলা', 90], ['রাফি', 80], ['সাদ', 80], ['তপু', 70]], { pk: null }) }),
  sql: `SELECT name, points,
  ROW_NUMBER() OVER (ORDER BY points DESC) AS row_no,
  RANK() OVER (ORDER BY points DESC) AS rnk,
  DENSE_RANK() OVER (ORDER BY points DESC) AS dense
FROM race;` });
Q('top-n', { ch: 25, t: 'প্রতি বিভাগে সেরা ২ জন', story: '🏆 “সবচেয়ে বেশি বেতনের ২ জন” সহজ: LIMIT 2। কিন্তু **প্রতি বিভাগে** ২ জন? LIMIT তো পুরোটার উপর চলে। তাই বিভাগ ধরে **নম্বর দাও**, তারপর নম্বর ≤ ২ রাখো।', tip: 'Window এর ফল WHERE এ সরাসরি চলে না (WHERE আগে চলে!)। তাই CTE র ভেতরে রাখতে হয়।', say: 'Top-N per group: ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC) তারপর বাইরে rn <= N।',
  sql: `WITH ranked AS (
  SELECT name, dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept
           ORDER BY salary DESC, id) AS rn
  FROM employees
)
SELECT name, dept, salary
FROM ranked
WHERE rn <= 2;` });
Q('lag', { ch: 25, t: 'LAG: আগেরজনের চেয়ে কত বাড়লো', story: '📈 প্রতিদিন উচ্চতা মাপো। আজ কত বাড়লে জানতে **ঠিক আগের লাইনটা** দেখতে হয়। LAG মানে “আগের row এর মানটা দাও”, LEAD মানে পরেরটা।', tip: 'প্রথমজনের আগে কেউ নেই, তাই NULL। চাইলে default দাও: `LAG(views, 1, 0)`।', say: 'LAG/LEAD self join ছাড়াই পাশের row এর মান দেয়; day-over-day growth এ কাজে লাগে।',
  db: () => ({ stats: tbl('day views', [['শনি', 100], ['রবি', 150], ['সোম', 120], ['মঙ্গল', 200]].map((r, i) => [i + 1, r[1]]), { pk: 'day' }) }),
  sql: `SELECT day, views,
       LAG(views) OVER (ORDER BY day) AS before_day,
       views - LAG(views) OVER (ORDER BY day) AS growth
FROM stats;` });
Q('running', { ch: 25, t: 'চলমান যোগফল আর গড়', in: { frame: 'শুরু থেকে এ পর্যন্ত' }, opts: { frame: ['শুরু থেকে এ পর্যন্ত', 'শেষ ৩ দিন'] }, concept: true, story: '💰 মাটির ব্যাংকে রোজ টাকা ফেলো। প্রতিদিন পর্যন্ত **মোট কত** জমলো? আর “শেষ ৩ দিনের গড়” মানে জানালাটা তোমার সাথে সাথে **সরে**।', tip: '`ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` = আগের ২টা + আমি = ৩টা।', say: 'SUM() OVER (ORDER BY) running total; ROWS frame দিয়ে moving average।',
  code: ({ frame }) => RUN(frame).split('\n').map((l, i) => l + ' //@L' + i).join('\n'), go(T, { frame }) { sqlRun(RUN(frame), T, { db: RDB }); } });
const RDB = () => ({ savings: tbl('day amount', [[1, 10], [2, 20], [3, 60], [4, 10], [5, 50]], { pk: 'day' }) });
const RUN = (f) => f === 'শেষ ৩ দিন' ? `SELECT day, amount,\n  AVG(amount) OVER (ORDER BY day\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS avg3\nFROM savings;` : `SELECT day, amount,\n  SUM(amount) OVER (ORDER BY day) AS total\nFROM savings;`;
