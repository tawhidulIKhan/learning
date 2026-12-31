/* Interview Projects 2027: টিকিট বুকিং, task board, dashboard */
QA.add('projects', 'booking', [
  { lv: 2, q: 'শুরুতে কী জিজ্ঞেস করবে, আর টেবিলগুলো কেমন হবে?',
    eg: 'কমিউনিটি সেন্টারের **খাতা**। প্রতিটা চেয়ারের জন্য আগে থেকেই একটা ঘর কাটা: খালি, ধরে রাখা, না বিক্রি। কেউ এলে নতুন লাইন লেখে না, ওই ঘরটাই বদলায়।',
    a: ['প্রশ্ন তিনটাই যথেষ্ট: একজন কয়টা সিট নিতে পারে, সিট কি নির্দিষ্ট (A1) না শুধু সংখ্যা (৫০টা সাধারণ টিকিট), আর hold কতক্ষণ। দ্বিতীয়টার উত্তরে পুরো নকশা বদলে যায়।',
      'নির্দিষ্ট সিট হলে প্রতিটা সিটের একটা row আগে থেকেই বানিয়ে রাখো। তাহলে “একই সিট দুজন” ঠেকানোর কাজটা ওই একটা row এর উপরেই হয়, আলাদা তালা লাগে না।',
      'Order আলাদা টেবিলে, কারণ টাকার গল্প সিটের গল্পের চেয়ে লম্বা। সিট ছেড়ে দেওয়ার পরেও order এর ইতিহাস থাকতে হয়।'],
    lang: 'sql',
    code: `CREATE TABLE seats (
  show_id    BIGINT NOT NULL,
  seat_no    TEXT   NOT NULL,
  status     TEXT   NOT NULL DEFAULT 'free' CHECK (status IN ('free', 'held', 'sold')),
  order_id   BIGINT,                 -- কার জন্য ধরা
  held_until TIMESTAMPTZ,            -- কতক্ষণ ধরা
  PRIMARY KEY (show_id, seat_no)     -- একটা সিট, একটাই row
);

CREATE TABLE orders (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id     BIGINT NOT NULL,
  amount      BIGINT NOT NULL,       -- পয়সায়, দশমিক না
  status      TEXT   NOT NULL DEFAULT 'pending'
              CHECK (status IN ('pending', 'paid', 'expired', 'refunded')),
  payment_ref TEXT UNIQUE            -- একই পেমেন্ট দুইবার বসবে না
);`,
    pts: ['সিটের row আগে থেকে বানানো থাকলে race condition সামলানো অনেক সহজ', 'টাকা সবসময় পূর্ণ সংখ্যায় রাখো'],
    follow: 'নির্দিষ্ট সিট না হয়ে শুধু ৫০০টা সাধারণ টিকিট হলে নকশা কী বদলাবে?' },
  { lv: 3, q: 'একই সিটে দুজন একই মুহূর্তে চাপলে কী হবে?',
    eg: 'শেষ সিঙ্গারাটা। দুজনেই দেখলো একটা আছে, দুজনেই হাত বাড়ালো। **দেখা আর তোলা যদি এক ঝটকায় না হয়**, ঝগড়া হবেই।',
    a: ['সবচেয়ে সাধারণ ভুল: আগে `SELECT` করে দেখা সিট খালি কি না, তারপর `UPDATE`। দুইটার মাঝের কয়েক মিলিসেকেন্ডে আরেকজন ঢুকে পড়ে, আর দুজনেই ভাবে সে পেয়েছে।',
      'সমাধান হলো দেখা আর লেখা **একটাই query** তে করা। শর্তটা `WHERE` এ দাও, তারপর গোনো কয়টা row বদলালো। একটা হলে তোমার, শূন্য হলে অন্য কেউ আগে নিয়েছে।',
      'একসাথে কয়েকটা সিট চাইলে সবগুলো এক transaction এ নাও। যতগুলো চেয়েছ ততগুলো row না বদলালে `ROLLBACK`। আর আগে `SELECT … ORDER BY seat_no FOR UPDATE` দিয়ে একই ক্রমে ধরো, না হলে দুজন দুজনের জন্য আটকে থাকবে (deadlock)।'],
    code: `const wait = () => new Promise((r) => setTimeout(r, 5));   // DB তে যাওয়া-আসা

// ভুল: আগে দেখি, পরে লিখি। মাঝের ফাঁকে আরেকজন ঢুকে পড়ে
const a = { by: null };
async function holdBad(user) {
  const free = a.by === null;
  await wait();
  if (!free) return false;
  a.by = user; return true;
}
console.log(await Promise.all([holdBad('rafi'), holdBad('mim')])); // [ true, true ]

// ঠিক: দেখা আর লেখা এক ধাপে
const b = { by: null };
async function hold(user) {
  if (b.by !== null) return false;
  b.by = user;
  await wait(); return true;
}
console.log(await Promise.all([hold('rafi'), hold('mim')])); // [ true, false ]

// Postgres এ ওই এক ধাপটা এমন। rowCount 1 হলে সিট তোমার, 0 হলে অন্যের:
//   UPDATE seats
//   SET status = 'held', order_id = $1, held_until = now() + interval '5 minutes'
//   WHERE show_id = $2 AND seat_no = $3
//     AND (status = 'free' OR (status = 'held' AND held_until < now()));`,
    pts: ['“আগে দেখি, পরে লিখি” দেখলেই থামো, মাঝে একটা ফাঁক আছে', 'হেরে যাওয়া মানুষটাকে error না, পরিষ্কার কথা দেখাও: “এইমাত্র আরেকজন নিয়ে নিলো, পাশেরটা খালি”'],
    follow: 'Redis lock দিয়ে করলে কী সুবিধা, কী ঝুঁকি?', link: 'sql-p-flash' },
  { lv: 2, q: 'Hold এর ৫ মিনিট শেষ হলে সিটটা ছাড়বে কে?',
    eg: 'লাইব্রেরিতে টেবিলে ব্যাগ রেখে চা খেতে গেছো, পাশে চিরকুট: “**৪টা পর্যন্ত**”। ৪টা বাজলে দারোয়ানের আসার দরকার নেই, চিরকুট দেখলেই সবাই বোঝে টেবিল খালি।',
    a: ['অনেকে `setTimeout` দেয়। Server restart হলেই সব timer উধাও, আর সিটগুলো চিরদিনের জন্য আটকে থাকে।',
      'ভালো উপায় হলো সময়টা **ডেটার ভেতরেই** রাখা (`held_until`)। যে কেউ সিট চাইলে query নিজেই দেখে নেয় সময় পার হয়েছে কি না। তাই কোনো job না চললেও হিসাব ঠিক থাকে।',
      'সাথে একটা ছোট job রাখো, প্রতি মিনিটে পুরনো hold গুলো মুছে দেয়। এটা শুধু গোছানোর জন্য, এটা থেমে গেলেও কেউ ভুল সিট পাবে না।',
      'Browser এর countdown টা শুধু দেখানোর জন্য। আসল সময় server এর ঘড়িতে, কারণ ইউজারের ফোনের ঘড়ি ভুল থাকতে পারে।'],
    code: `const MIN = 60_000;
const isFree = (seat, now) => seat.status === 'free' || (seat.status === 'held' && seat.heldUntil <= now);

const t0 = Date.UTC(2027, 0, 5, 10, 0);                    // সময়টা বাইরে থেকে দিই, তাই টেস্ট সহজ
const seat = { status: 'held', heldUntil: t0 + 5 * MIN };

console.log(isFree(seat, t0 + 4 * MIN)); // false
console.log(isFree(seat, t0 + 5 * MIN)); // true
console.log(isFree({ status: 'sold' }, t0 + 99 * MIN)); // false`,
    pts: ['সময় ডেটায় রাখো, timer এ না', '`now` বাইরে থেকে দিলে টেস্টে ৫ মিনিট বসে থাকতে হয় না'] },
  { lv: 3, q: 'টাকা কাটা হয়ে গেছে, কিন্তু ততক্ষণে hold এর সময় শেষ। এখন কী হবে?',
    eg: 'বাসের টিকিটের টাকা bKash এ পাঠালে, কিন্তু মেসেজ পৌঁছালো দশ মিনিট পরে। কাউন্টারের লোক তখন দেখে: সিট এখনো খালি? **দাও। চলে গেছে? টাকা ফেরত।** “কিছু জানি না” বলার উপায় নেই।',
    a: ['এই প্রশ্নটা আসবেই। পেমেন্ট হয় আরেকজনের server এ, তাই তোমার ঘড়ি আর তার ঘড়ি কখনো পুরোপুরি মিলবে না।',
      'প্রথম নিয়ম: পেমেন্ট হয়েছে কি না, সেটা **browser এর কথায় বিশ্বাস করো না**। ইউজার টাকা দিয়েই ট্যাব বন্ধ করে দিতে পারে। Provider এর webhook (আর signature মিলিয়ে দেখা) হলো আসল খবর।',
      'দ্বিতীয় নিয়ম: webhook একাধিকবার আসতে পারে, দেরিতে আসতে পারে, আবার নাও আসতে পারে। তাই:',
      '- আগে সামলানো হয়ে গেলে চুপচাপ ২০০ দাও',
      '- সিট এখনো তোমার বা খালি থাকলে বিক্রি করো',
      '- অন্য কেউ নিয়ে নিলে নিজে থেকেই refund, আর ইউজারকে সোজা কথায় জানাও',
      '- ১০ মিনিটেও খবর না এলে একটা job provider কে জিজ্ঞেস করে'],
    code: `// পেমেন্ট সফল হওয়ার webhook এসেছে। সিটের row টা লক করে এই সিদ্ধান্ত, এক transaction এ
function onPaid(order, seat, now) {
  if (order.status === 'paid' || order.status === 'refunded') return 'আগেই হয়ে গেছে';
  const mine = seat.status === 'held' && seat.orderId === order.id;
  const free = seat.status === 'free' || (seat.status === 'held' && seat.heldUntil <= now);
  return mine || free ? 'সিট দাও' : 'টাকা ফেরত';
}

const order = { id: 7, status: 'pending' };
console.log(onPaid(order, { status: 'held', orderId: 7, heldUntil: 100 }, 50)); // সিট দাও
console.log(onPaid(order, { status: 'free' }, 200)); // সিট দাও
console.log(onPaid(order, { status: 'sold', orderId: 9 }, 200)); // টাকা ফেরত
console.log(onPaid({ id: 7, status: 'paid' }, { status: 'sold', orderId: 7 }, 200)); // আগেই হয়ে গেছে`,
    pts: ['প্রতিটা অবস্থার একটা উত্তর থাকতে হবে, “এটা হবে না” কোনো উত্তর না', 'Hold ৫ মিনিট হলে পেমেন্টের পাতা ৪ মিনিটে বন্ধ করো, ধাক্কা অনেক কমে যাবে'],
    follow: 'Refund ও যদি ব্যর্থ হয়?' },
  { lv: 2, q: 'এই প্রজেক্টে কোন টেস্টগুলো লিখবে, আর কোনগুলো লিখবে না?',
    eg: 'নৌকা ছাড়ার আগে মাঝি **তলার ফুটো** দেখে, পালের রঙ না।',
    a: ['সময় কম, তাই যেখানে ভাঙলে টাকা যায় সেখানে লেখো:',
      '- ৫০ জন একসাথে একই সিট চাইলে ঠিক একজন পায়',
      '- একই webhook তিনবার এলে একবারই কাজ হয়',
      '- সময় শেষ হওয়া hold অন্যজন নিতে পারে',
      '- পুরো পথের একটা browser টেস্ট: সিট বাছা থেকে টিকিট পর্যন্ত',
      'প্রথমটা **আসল Postgres** এ চালাতে হবে (Docker এ)। নকল DB দিয়ে race condition ধরা যায় না, কারণ তালাটাই তো DB এর ভেতরে।',
      'যেটা লিখবে না: বোতামের রঙ, library এর নিজের কাজ, আর প্রতিটা ছোট function এর আলাদা টেস্ট।'],
    code: `test('৫০ জন, এক সিট, একজন বিজয়ী', async () => {
  await db.query("UPDATE seats SET status = 'free', order_id = NULL WHERE seat_no = 'A1'");

  const tries = Array.from({ length: 50 }, (_, i) =>
    fetch(BASE + '/seats/A1/hold', { method: 'POST', headers: { 'x-user': String(i) } }));
  const codes = (await Promise.all(tries)).map((r) => r.status);

  expect(codes.filter((c) => c === 200)).toHaveLength(1);
  expect(codes.filter((c) => c === 409)).toHaveLength(49);   // 500 একটাও না, এটাও দেখছি
});`,
    pts: ['Race condition এর টেস্ট আসল DB তে', 'আলোচনায় এই টেস্টটা চালিয়ে দেখাও, একশো কথার চেয়ে বেশি কাজে দেয়'], link: 'fe-test-trophy' },
  { lv: 3, q: 'ওরা বললো: “প্রথম ১০ মিনিটে ৫ লাখ মানুষ আসবে।” কী বদলাবে?',
    eg: 'মেলার গেট। ভেতরে জায়গা দুই হাজার জনের, বাইরে লাখ মানুষ। গেট ভেঙে সবাইকে ঢোকায় না, **লাইন করায় আর বলে দেয় কত সময় লাগবে**।',
    a: ['আগে হিসাব: সিট হয়তো ২০ হাজার, মানুষ ৫ লাখ। মানে বেশিরভাগ মানুষ টিকিট পাবেই না। তাহলে আসল কাজ দুইটা: যারা পাবে তাদের মসৃণভাবে পার করা, আর বাকিদের **তাড়াতাড়ি আর ভদ্রভাবে** জানানো।',
      '- **Waiting room**: CDN এ বসানো হালকা একটা পাতা। প্রতি সেকেন্ডে যতজন DB সামলাতে পারে ততজনকে একটা সই করা token দিয়ে ঢোকাও',
      '- **সিটের ম্যাপ cache করো**: এক সেকেন্ড পুরনো হলেও চলবে, কারণ hold করার সময় আসল যাচাই তো DB তেই হয়',
      '- **লেখার জায়গা ছোট রাখো**: hold আর sell ছাড়া কিছুই মূল DB তে লিখবে না, বাকি সব queue তে',
      '- **শেষ হলে সাথে সাথে বলো**: সব সিট গেলে লাইনে থাকা সবাইকে তখনই জানাও, এক ঘণ্টা দাঁড় করিয়ে না'],
    flow: 'ইউজার > CDN: waiting room > Booking API > Postgres | Queue',
    code: `const people = 500_000, seats = 20_000, perSecond = 200;

const lastWaitMin = Math.round(people / perSecond / 60);
console.log(lastWaitMin); // 42

// একজন গড়ে ২টা সিট নিলে সব শেষ হতে কতজন লাগে?
const buyers = seats / 2;
console.log(Math.round(buyers / perSecond)); // 50
// সবাই কিনলে ৫০ সেকেন্ডেই সব সিট ধরা হয়ে যায়। তাই লাইনের বাকিদের ৪২ মিনিট বসিয়ে রাখার মানে নেই`,
    pts: ['আগে হিসাব, পরে নকশা', 'Cache এ পুরনো ম্যাপ চলে, পুরনো **সিদ্ধান্ত** চলে না'],
    follow: 'Bot রা সব সিট নিয়ে নিলে?' },
]);

QA.add('projects', 'board', [
  { lv: 2, q: 'একজনের বদল আরেকজনের কাছে পৌঁছাবে কোন পথে?',
    eg: 'অফিসের মাইক। কাজের কথা তুমি **কাউন্টারে গিয়ে জমা দাও**, রসিদ পাও। তারপর মাইকে ঘোষণা হয়, সবাই শোনে। মাইকের ঘোষণা মিস করলে নম্বর দেখে বোঝা যায় কয়টা মিস হলো।',
    a: ['দুইটা কাজ আলাদা রাখো। **লেখা** যাক সাধারণ HTTP request এ, কারণ ওখানে status code, retry আর auth সব আগে থেকেই আছে। **শোনা** হোক WebSocket বা SSE তে।',
      'শুধু শোনার জন্য SSE যথেষ্ট, আর নিজে থেকেই আবার connect করে। কার mouse কোথায়, এমন জিনিস দেখাতে হলে WebSocket নাও। Polling দিয়েও শুরু করা যায়, তবে “১ সেকেন্ডের মধ্যে” শর্তে সেটা দামি হয়ে যায়।',
      'প্রতিটা event এর একটা ক্রমিক নম্বর (`seq`) দাও। নেট কেটে আবার এলে client বলে “আমি ৪১ পর্যন্ত পেয়েছি”, server বাকিগুলো পাঠায়। নম্বর না থাকলে মিস হওয়া বদল কেউ টেরই পায় না।'],
    flow: 'রাফির browser > API > Postgres > Pub/Sub > WebSocket server > মিমের browser',
    code: `let last = 41;                             // এ পর্যন্ত পেয়েছি
function onEvent(e) {
  if (e.seq <= last) return 'আগেই পেয়েছি';
  if (e.seq > last + 1) return 'ফাঁক আছে, ' + (last + 1) + ' থেকে আবার চাও';
  last = e.seq;
  return 'বসালাম';
}
console.log(onEvent({ seq: 42 })); // বসালাম
console.log(onEvent({ seq: 42 })); // আগেই পেয়েছি
console.log(onEvent({ seq: 45 })); // ফাঁক আছে, 43 থেকে আবার চাও`,
    pts: ['লেখা HTTP তে, শোনা socket এ', '`seq` ছাড়া realtime মানে চুপচাপ ডেটা হারানো'],
    follow: 'WebSocket server দুইটা হলে রাফি আর মিম আলাদা server এ পড়লে কী হবে?', link: 'fe-realtime' },
  { lv: 3, q: 'Card এর ক্রম কীভাবে রাখবে, যাতে একটা সরালে সব row বদলাতে না হয়?',
    eg: 'লাইনে দাঁড়ানো মানুষের গায়ে ১, ২, ৩ লেখা থাকলে মাঝে একজন ঢুকলে **সবার নম্বর মুছে নতুন করে** লিখতে হয়। তার চেয়ে নতুন জনকে দাও ১.৫।',
    a: ['Position ১, ২, ৩ রাখলে মাঝখানে একটা card বসাতে নিচের সবগুলোর row বদলাতে হয়। দুজন একসাথে সরালে তো আরও গোলমাল।',
      'তার বদলে দুই পাশের position এর **মাঝামাঝি** একটা সংখ্যা দাও। একটা card সরালে একটাই row বদলায়।',
      'দুইটা জিনিস মনে করে বলো, এগুলোতেই নম্বর:',
      '- একই ফাঁকে বারবার ঢোকালে সংখ্যার জায়গা ফুরিয়ে যায়। তখন ওই কলামটা নতুন করে ১, ২, ৩ করে সাজাও। অথবা সংখ্যার বদলে লেখা key নাও (fractional indexing), ওটা ফুরায় না, শুধু লম্বা হয়',
      '- দুজন একই ফাঁকে একসাথে ঢোকালে position একই হয়। তাই সাজাও `pos` ধরে, সমান হলে `id` ধরে, যাতে সবার পর্দায় একই ক্রম আসে'],
    code: `const between = (a, b) => (a + b) / 2;
const cards = [{ t: 'Login', pos: 1 }, { t: 'Cart', pos: 2 }, { t: 'Email', pos: 3 }];

// Email কে Login আর Cart এর মাঝে আনলাম: একটাই row বদলালো
cards[2].pos = between(1, 2);
console.log(cards.toSorted((x, y) => x.pos - y.pos).map((c) => c.t)); // [ 'Login', 'Email', 'Cart' ]

// একই ফাঁকে বারবার ঢোকালে কতবার চলে?
let lo = 1, hi = 2, n = 0;
for (let m = between(lo, hi); m !== lo && m !== hi; m = between(lo, hi)) { hi = m; n++; }
console.log(n); // 52`,
    pts: ['৫২ বারের পর জায়গা শেষ, তাই নতুন করে সাজানোর পথ রাখো', 'সমান হলে `id` দিয়ে ভাঙো'] },
  { lv: 3, q: 'Optimistic update এ server “না” বললে ঠিকঠাক ফেরত যাবে কীভাবে?',
    eg: 'খাতায় **পেন্সিলে** লেখো, নিশ্চিত হলে কলম দিয়ে। ভুল হলে শুধু ওই পেন্সিলের দাগটা মোছো, পুরো পাতা ছিঁড়ে ফেলো না।',
    a: ['সহজ উপায় হলো বদলানোর আগে পুরো state এর একটা কপি রাখা, ভুল হলে সেটা ফিরিয়ে আনা। একটা বদল হলে চলে। কিন্তু ইউজার পরপর দুইটা card সরালে প্রথমটার ভুলে **দ্বিতীয় ঠিক কাজটাও মুছে যায়**।',
      'ভালো উপায়: দুইটা জিনিস আলাদা রাখো। `server` হলো নিশ্চিত হওয়া অবস্থা, `pending` হলো এখনো উত্তর না পাওয়া কাজের তালিকা। পর্দায় দেখাও `server` এর উপর `pending` গুলো বসিয়ে।',
      'এখন কিছু ব্যর্থ হলে তালিকা থেকে শুধু ওটা বাদ দাও। অন্য কারো বদল এলে `server` বদলাও, নিজের pending কাজ উপরে থেকেই যায়।'],
    code: `const apply = (cards, op) => cards.map((c) => (c.id === op.id ? { ...c, col: op.col } : c));
let server = [{ id: 1, col: 'todo' }, { id: 2, col: 'todo' }], pending = [];
const view = () => pending.reduce(apply, server).map((c) => c.col).join(' ');

pending.push({ key: 'a', id: 1, col: 'done' });
pending.push({ key: 'b', id: 2, col: 'doing' });
console.log(view()); // done doing

// 'a' তে server না বললো: শুধু ওটাই ফেরে, 'b' থেকে যায়
pending = pending.filter((op) => op.key !== 'a');
console.log(view()); // todo doing

// 'b' মেনে নিলো: pending থেকে server এ
server = apply(server, pending.shift());
console.log(view(), pending.length); // todo doing 0`,
    pts: ['পর্দা = নিশ্চিত অবস্থা + আমার অপেক্ষায় থাকা কাজ', 'ফেরত গেলে ইউজারকে বলো কেন, card টা চুপচাপ লাফ দিলে মানুষ ভয় পায়'],
    link: 'fe-optimistic' },
  { lv: 3, q: 'দুজন একই card একসাথে বদলালে কারটা থাকবে?',
    eg: 'একই ফর্ম দুজনের হাতে। একজন ঠিকানা কাটলো, আরেকজন ফোন নম্বর। **দুটোই রাখা যায়।** কিন্তু দুজনেই ঠিকানা কাটলে একজনকে জিজ্ঞেস করতেই হবে।',
    a: ['পুরো card টা পাঠালে শেষেরজন জেতে, আর আগেরজনের কাজ চুপচাপ হারায়। কেউ জানতেও পারে না। এটা এই প্রজেক্টের সবচেয়ে বড় ফাঁদ।',
      '- **শুধু যেটা বদলেছে সেটা পাঠাও**: একজন কলাম বদলালো, আরেকজন নাম, দুটোই থাকবে',
      '- **একই field এ ধাক্কা লাগলে**: পাঠানোর সময় বলো “আমি version ১ দেখে বদলেছি”। Server এ version ২ হয়ে গেলে ৪০৯ দেয়, সাথে এখনকার লেখাটা',
      '- **তারপর ইউজারকে দেখাও**: “মিম এটা বদলে ‘Login page’ করেছে। তোমারটা রাখবে?”',
      'কলাম বা রঙের মতো ছোট জিনিসে শেষেরজন জিতলেও চলে। লম্বা বর্ণনায় দুজন একসাথে লিখলে তখন CRDT এর কথা ভাবো, আর বলো কেন এখন লাগছে না।'],
    code: `let card = { title: 'Login', col: 'todo', v: { title: 1, col: 1 } };

function patch(field, value, saw) {                    // saw = কোন version দেখে বদলেছি
  if (card.v[field] !== saw) return { ok: false, now: card[field] };
  card = { ...card, [field]: value, v: { ...card.v, [field]: saw + 1 } };
  return { ok: true };
}
// মিম সরালো, রাফি নাম বদলালো: ধাক্কা নেই
console.log(patch('col', 'done', 1), patch('title', 'Login page', 1)); // { ok: true } { ok: true }
// তুলিও পুরনো নাম দেখে বদলাতে গেলো
console.log(patch('title', 'Sign in', 1)); // { ok: false, now: 'Login page' }
console.log(card.title, card.col); // Login page done`,
    pts: ['চুপচাপ হারানোর চেয়ে জিজ্ঞেস করা ভালো', 'CRDT নাম জানা ভালো, কখন **লাগবে না** সেটা জানা আরও ভালো'],
    follow: 'একজন card মুছলো, আরেকজন তখন সেটা edit করছে। কী হবে?' },
  { lv: 2, q: 'নেট চলে গেলে ইউজারের কাজগুলো কোথায় থাকবে?',
    eg: 'পোস্ট অফিস বন্ধ, তাই চিঠিগুলো **বাসার বাক্সে জমাও**। খুললে একটা একটা করে পাঠাও, ক্রম ঠিক রেখে। রসিদ না পেলে আবার পাঠাও, কিন্তু খামে একই নম্বর থাকায় ওরা দুইবার ধরবে না।',
    a: ['প্রতিটা বদলকে একটা ছোট “কাজ” বানাও আর browser এর IndexedDB তে একটা লাইনে রাখো (outbox)। নেট থাকলে সাথে সাথে যায়, না থাকলে জমে থাকে, পাতা বন্ধ করলেও থাকে।',
      'তিনটা নিয়ম:',
      '- ক্রম ভাঙবে না: আগে “card বানাও”, তারপর “card সরাও”',
      '- প্রতিটা কাজের একটা নিজের id থাকবে, যেটা browser ই বানায়। Server পেয়েছে কিন্তু উত্তর আসার আগে নেট গেলে আবার পাঠাতে হয়, তখন id দেখে server দ্বিতীয়টা ফেলে দেয়',
      '- একটা কাজ বারবার ব্যর্থ হলে (৪০০) পুরো লাইন আটকে রেখো না, ইউজারকে দেখিয়ে সরিয়ে দাও',
      'আর উপরে ছোট করে লেখা থাক: “৩টা বদল পাঠানো বাকি”। এতে মানুষ ভরসা পায়।'],
    code: `const seen = new Set(), saved = [];                  // server
const server = (op) => { if (!seen.has(op.id)) { seen.add(op.id); saved.push(op.text); } };

let online = false; const outbox = [];               // browser, আসলে IndexedDB তে
const flush = () => { while (online && outbox.length) { server(outbox[0]); outbox.shift(); } };
const send = (op) => { outbox.push(op); flush(); };

send({ id: 'k1', text: 'card বানাও' });
send({ id: 'k2', text: 'card সরাও' });
console.log(outbox.length, saved.length); // 2 0

server(outbox[0]);          // পৌঁছেছে, কিন্তু উত্তর আসার আগেই নেট গেলো
online = true; flush();     // তাই k1 আবার যায়
console.log(saved); // [ 'card বানাও', 'card সরাও' ]`,
    pts: ['Server উত্তর দিলে তবেই লাইন থেকে সরাও, পাঠানোর আগে না', 'id বানায় browser, server না'],
    follow: 'দুই দিন পর নেট এলো, ততদিনে board টাই মুছে গেছে। কী দেখাবে?' },
  { lv: 2, q: 'Drag and drop সবার জন্য চলবে কীভাবে, আর পুরোটা টেস্ট করবে কীভাবে?',
    eg: 'দোতলায় ওঠার শুধু **দড়ি** থাকলে অনেকে উঠতে পারবে না। সিঁড়িও রাখো। দড়িটা মজার, সিঁড়িটা দরকারি।',
    a: ['Mouse দিয়ে টানা সবাই পারে না। কারো হাত কাঁপে, কেউ screen reader ব্যবহার করে, কেউ ফোনে এক হাতে।',
      '- কিবোর্ডে: `Space` চাপলে card ওঠে, তীর চাপলে সরে, আবার `Space` এ বসে, `Escape` এ ফেরে',
      '- প্রতিবার সরলে একটা `aria-live` লেখায় বলো: “চলছে কলামে, ৩টার মধ্যে ২ নম্বরে”',
      '- প্রতিটা card এ একটা ছোট মেনু: “সরাও ▸ শেষ”। ফোনে এটাই সবচেয়ে সহজ',
      'dnd-kit এর মতো library কিবোর্ডের বড় অংশটা দেয়, লেখাগুলো নিজের দিতে হয়।',
      'টেস্টে সবচেয়ে দামি হলো দুইটা আলাদা browser খুলে দেখা, একজনের বদল আরেকজন পায় কি না। কিবোর্ড দিয়ে করলে টেস্ট স্থিরও থাকে, আর accessibility ও একসাথে পরীক্ষা হয়ে যায়।'],
    code: `test('রাফি সরালে মিম দেখে', async ({ browser }) => {
  const rafi = await (await browser.newContext()).newPage();
  const mim = await (await browser.newContext()).newPage();
  await rafi.goto('/board/1');
  await mim.goto('/board/1');

  await rafi.getByRole('button', { name: 'Login পাতা' }).focus();
  await rafi.keyboard.press('Space');         // তুললাম
  await rafi.keyboard.press('ArrowRight');    // পাশের কলামে
  await rafi.keyboard.press('Space');         // রাখলাম

  const doing = mim.getByRole('region', { name: 'চলছে' });
  await expect(doing.getByText('Login পাতা')).toBeVisible({ timeout: 1000 });
});`,
    pts: ['কিবোর্ডের পথটা টেস্টেরও সবচেয়ে ভরসার পথ'] },
]);

QA.add('projects', 'dashboard', [
  { lv: 2, q: '৫ কোটি সারি থেকে চার্টটা ২ সেকেন্ডের মধ্যে আনবে কীভাবে?',
    eg: 'মাসের বিক্রি জানতে দোকানদার বছরের **সব রসিদ** গোনে না। প্রতি রাতে খাতায় দিনের মোটটা লিখে রাখে, মাস শেষে ৩০টা সংখ্যা যোগ করে।',
    a: ['আগে মাপো। `EXPLAIN ANALYZE` দিয়ে দেখো সময়টা কোথায় যাচ্ছে, সংখ্যাটা লিখে রাখো। তারপর এই ক্রমে এগোও:',
      '- ঠিক index দিয়ে দেখো। ৩০ দিন যদি মোট ডেটার ছোট অংশ হয়, এতেই অনেকটা কমে',
      '- তাতেও না হলে **rollup** টেবিল: দিন, দেশ আর product ধরে আগে থেকে যোগ করে রাখা মোট',
      'হিসাবটা দেখো: ৩০ দিন × ৬০ দেশ × ২০০ product, সব মিলিয়ে বড়জোর ৩ লাখ ৬০ হাজার সারি। ৫ কোটির জায়গায় এটুকু যোগ করতে চোখের পলক লাগে।',
      'ClickHouse বা BigQuery এর নাম বলতে পারো, কিন্তু সাথে বলো কখন: যখন ফিল্টারের ধরন অনেক, আর আগে থেকে যোগ করে রাখা যায় না। ৬ ঘণ্টার প্রজেক্টে Postgres এই চলবে।'],
    flow: 'বিক্রি > events টেবিল > ৫ মিনিট পরপর rollup > API > Dashboard',
    lang: 'sql',
    code: `CREATE TABLE sales_daily (
  day DATE, country CHAR(2), product_id BIGINT,
  orders INT NOT NULL, amount BIGINT NOT NULL,        -- পয়সায়
  PRIMARY KEY (day, country, product_id)
);

-- প্রতি ৫ মিনিটে: আজ আর আগের দুই দিন নতুন করে গোনা
INSERT INTO sales_daily
SELECT (paid_at AT TIME ZONE 'Asia/Dhaka')::date, country, product_id, count(*), sum(amount)
FROM events
WHERE paid_at >= (date_trunc('day', now() AT TIME ZONE 'Asia/Dhaka') - interval '2 days')
                 AT TIME ZONE 'Asia/Dhaka'
GROUP BY 1, 2, 3
ON CONFLICT (day, country, product_id)
DO UPDATE SET orders = EXCLUDED.orders, amount = EXCLUDED.amount;   -- বসাও, যোগ করো না`,
    pts: ['আগে মাপো, পরে ঠিক করো, তারপর আবার মাপো। তিনটা সংখ্যাই README তে', 'পর্দায় লিখে দাও “৫ মিনিট আগের ডেটা”'],
    follow: 'ঘণ্টা ধরে চার্ট চাইলে rollup কেমন হবে?', link: 'sql-explain' },
  { lv: 3, q: 'Dashboard এর সংখ্যা মাঝে মাঝে ভুল আসে। Timezone আর দেরিতে আসা ডেটা কীভাবে ঝামেলা করে?',
    eg: 'রাত দেড়টার বিক্রি **কোন দিনের** খাতায় যাবে? ঢাকার দোকানদার বলবে আজকের, লন্ডনের হিসাবরক্ষক বলবে গতকালের। আগে ঠিক না করলে দুজনের খাতা কখনো মিলবে না।',
    a: ['**Timezone**: সময় সবসময় UTC তে জমাও, কিন্তু “দিন” কাটো ব্যবসার timezone এ। কোনটা, সেটা প্রশ্ন করে জেনে নাও, আর চার্টের নিচে লিখে রাখো।',
      '**দেরিতে আসা ডেটা**: কারো ফোন offline ছিল, event এলো দুই দিন পরে। তুমি যদি প্রতিবার শুধু নতুনগুলো যোগ করো, তাহলে হয় এটা বাদ পড়বে, নয়তো job দুইবার চললে মোটটা দ্বিগুণ হবে।',
      'তাই শেষ কয়েক দিন **নতুন করে গুনে পুরোটা বসিয়ে দাও**। দশবার চললেও ফল একই থাকে। Refund এ পুরনো event মুছো না, মাইনাস টাকার একটা নতুন event লেখো।'],
    code: `const day = (iso, timeZone) => new Intl.DateTimeFormat('en-CA', { timeZone }).format(new Date(iso));

const sale = '2027-01-01T19:30:00Z';              // ঢাকায় তখন রাত দেড়টা
console.log(day(sale, 'UTC')); // 2027-01-01
console.log(day(sale, 'Asia/Dhaka')); // 2027-01-02

// job দুইবার চললো, মাঝে একটা দেরির event এলো
const events = [500, 300];
let added = 0, replaced = 0;
const job = () => { const sum = events.reduce((a, b) => a + b, 0); added += sum; replaced = sum; };
job(); events.push(200); job();
console.log(added, replaced); // 1800 1000`,
    pts: ['জমাও UTC তে, দিন কাটো ব্যবসার timezone এ', 'যোগ না, নতুন করে বসানো: তাহলে job যতবার খুশি চলুক'],
    link: 'sql-date-fn' },
  { lv: 2, q: 'ফিল্টারগুলো state এ রাখবে, না URL এ?',
    eg: 'বন্ধুকে বলো “লাইব্রেরিতে যাও”, নাকি “**তিন তলা, ৪ নম্বর তাক, বাম থেকে দ্বিতীয়**”? Dashboard এর লিংকও দ্বিতীয়টার মতো হওয়া চাই।',
    a: ['URL এ। Dashboard এর লিংক মানুষ Slack এ পাঠায়, bookmark করে, back বোতাম চাপে। ফিল্টার শুধু `useState` এ থাকলে এর একটাও কাজ করে না।',
      '- URL থেকে পড়ার সময় যাচাই করো। কেউ হাতে লিখে `days=abc` দিলে পাতা যেন না ভাঙে, default এ চলে যায়',
      '- Default গুলো URL এ লিখো না, লিংক ছোট থাকে',
      '- ফিল্টার বদলালে নতুন history entry, কিন্তু লেখা টাইপ করার সময় `replaceState`, না হলে back চাপতে চাপতে হাত ব্যথা',
      'URL থেকে যেটা পেলে সেটাই query এর key। তাই ফিল্টার, cache আর লিংক, তিনটা সবসময় এক কথা বলে।'],
    code: `const DAYS = [7, 30, 90], COUNTRIES = ['BD', 'IN', 'US'];

const read = (qs) => {
  const p = new URLSearchParams(qs), days = Number(p.get('days')), country = p.get('country');
  return { days: DAYS.includes(days) ? days : 30, country: COUNTRIES.includes(country) ? country : null };
};
const write = ({ days, country }) => {
  const p = new URLSearchParams();
  if (days !== 30) p.set('days', days);
  if (country) p.set('country', country);
  return p.toString();
};
console.log(read('days=7&country=BD')); // { days: 7, country: 'BD' }
console.log(read('days=abc&country=XX')); // { days: 30, country: null }
console.log(write({ days: 30, country: 'BD' })); // country=BD`,
    pts: ['লিংক পাঠালে ওপাশে হুবহু একই জিনিস খোলা চাই', 'URL ও ইউজারের input, তাই যাচাই ছাড়া বিশ্বাস না'] },
  { lv: 2, q: 'নিচের টেবিলে লাখ লাখ সারি। ধীর না করে দেখাবে কীভাবে?',
    eg: 'ট্রেনের জানালা। বাইরে পুরো দেশ, কিন্তু জানালায় **এক টুকরো**। ট্রেন এগোলে শুধু ওই টুকরোটা বদলায়।',
    a: ['দুই জায়গায় দুই সমস্যা:',
      '**Server এ**: `OFFSET 500000` মানে DB ৫ লাখ সারি পড়ে ফেলে দেয়। তার বদলে “শেষ যেটা দেখেছি তার পর থেকে দাও” (keyset pagination), সাথে একই ক্রমে index। কত নম্বর পাতাতেই যাও, সময় একই।',
      '**Browser এ**: লাখ সারির DOM বানালে পাতা জমে যায়। শুধু চোখের সামনের ২০–২৫টা সারি আঁকো (virtualization), scroll করলে ওগুলোই বদলায়।',
      'Virtualization এর দাম আছে: `Ctrl+F` এ সব সারি পাওয়া যায় না, screen reader কে `aria-rowcount` দিয়ে মোট সংখ্যা বলে দিতে হয়। এটা নিজে থেকে বললে বোঝা যায় তুমি সত্যি বানিয়েছ।'],
    code: `const ROW = 40, EXTRA = 5;                       // px, আর উপরে-নিচে কয়টা বাড়তি
const range = (scrollTop, height, total) => {
  const from = Math.max(0, Math.floor(scrollTop / ROW) - EXTRA);
  const to = Math.min(total, Math.ceil((scrollTop + height) / ROW) + EXTRA);
  return { from, to, dom: to - from };
};
console.log(range(0, 600, 100_000)); // { from: 0, to: 20, dom: 20 }
console.log(range(2_000_000, 600, 100_000)); // { from: 49995, to: 50020, dom: 25 }

// Server এ keyset, index (paid_at DESC, id DESC) সহ:
//   SELECT * FROM events WHERE (paid_at, id) < ($1, $2)
//   ORDER BY paid_at DESC, id DESC LIMIT 100;`,
    pts: ['Server এ keyset, browser এ virtualization, দুটো আলাদা সমস্যার সমাধান', '`paid_at` সমান হতে পারে, তাই সাথে `id`'],
    follow: 'ইউজার “৫০০ নম্বর পাতায় যাও” চাইলে?', link: 'fe-virtual' },
  { lv: 3, q: 'ফিল্টার দ্রুত বদলালে মাঝে মাঝে ভুল দেশের ডেটা দেখায়। কেন, আর কী করবে?',
    eg: 'আগে চা চাইলে, তারপর মত বদলে কফি। কফি আগে এলো, খুশি। দুই মিনিট পর ওয়েটার এসে **কফি সরিয়ে চা রেখে গেলো**।',
    a: ['দুইটা request গেছে, আগেরটার উত্তর পরে এসেছে, আর নতুন ডেটার উপর বসে গেছে। নিজের ল্যাপটপে ধরা পড়ে না, কারণ local API সবসময় দ্রুত।',
      '- উত্তর এলে দেখো এটা **এখনকার** ফিল্টারের কি না, না হলে ফেলে দাও',
      '- পুরনো request টা `AbortController` দিয়ে বাতিল করো, server আর নেট দুটোই বাঁচে',
      '- TanStack Query ব্যবহার করলে ফিল্টারগুলো `queryKey` তে দাও, তাহলে এই ভুলটা আর হয় না',
      'নতুন ডেটা আসা পর্যন্ত পুরনো চার্টটা একটু ঝাপসা করে রেখে দাও। প্রতিবার ফাঁকা করে spinner দেখালে চোখে লাগে।'],
    code: `const api = (q, ms) => new Promise((r) => setTimeout(() => r(q), ms));
let shown = '';

const bad = async (q, ms) => { shown = await api(q, ms); };
await Promise.all([bad('BD', 30), bad('US', 5)]);      // শেষে বেছেছে US
console.log(shown); // BD

let turn = 0;
const good = async (q, ms) => {
  const mine = ++turn, data = await api(q, ms);
  if (mine === turn) shown = data;                     // আমার পরে আর কেউ আসেনি তো?
};
await Promise.all([good('BD', 30), good('US', 5)]);
console.log(shown); // US`,
    pts: ['DevTools এ নেট ধীর করে ফিল্টার টিপে দেখো, আলোচনার আগেই ধরা পড়বে'],
    link: 'fe-abort-race' },
  { lv: 3, q: 'উপরের সংখ্যা আর চার্টের যোগফল মেলে না। কীভাবে খুঁজবে, আর আবার যেন না হয় তার ব্যবস্থা কী?',
    eg: 'দোকানের ক্যাশ আর খাতা মিলছে না। ভালো দোকানদার **প্রতি রাতে মেলায়**, বছর শেষে না। তাই গরমিল হলে সেটা আজকেরই।',
    a: ['একবার ভুল সংখ্যা দেখলে মানুষ dashboard আর বিশ্বাস করে না। তাই এটা শুধু bug না, ভরসার প্রশ্ন।',
      'সাধারণত তিনটা কারণের একটা:',
      '- **সংজ্ঞা আলাদা**: এক জায়গায় refund বাদ, আরেক জায়গায় ধরা। প্রতিটা সংখ্যার হিসাব এক জায়গায় লেখো, সবাই ওটাই ডাকবে',
      '- **যেটা যোগ করা যায় না, সেটা যোগ করা**: দুই দিনের unique customer যোগ করলে যে দুদিনই এসেছে সে দুইবার গোনা হয়',
      '- **Rollup পিছিয়ে আছে**: কিছু একটা বাদ পড়েছে',
      'ব্যবস্থা: রাতে একটা job মূল ডেটা আর rollup মেলায়, না মিললে জানান দেয়। Take-home এ এটা ২০ লাইনের script, কিন্তু আলোচনায় এর দাম অনেক।'],
    code: `const raw = { '2027-01-01': 120_500, '2027-01-02': 98_000 };
const roll = { '2027-01-01': 120_500, '2027-01-02': 97_200 };
const off = Object.keys(raw).filter((d) => raw[d] !== roll[d]).map((d) => d + ': ' + (roll[d] - raw[d]));
console.log(off); // [ '2027-01-02: -800' ]

// unique customer: যোগ করলে ভুল, একসাথে গুনলে ঠিক
const mon = new Set(['rafi', 'mim']), tue = new Set(['mim', 'tuli']);
console.log(mon.size + tue.size, mon.union(tue).size); // 4 3`,
    pts: ['একটা সংখ্যা, একটা সংজ্ঞা, একটা জায়গা', 'গরমিল নিজে ধরো, কাস্টমার ধরার আগে'],
    follow: 'CEO বললেন “আমার Excel এ অন্য সংখ্যা”। প্রথমে কী জিজ্ঞেস করবে?' },
]);
