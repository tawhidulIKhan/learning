/* System Architecture: প্রশ্ন আর উত্তর */
QA.add('sysdesign', 'approach', [
  { lv: 1, q: 'System design ইন্টারভিউতে কোন ধাপে এগোবে?',
    eg: 'ডাক্তার রোগী ঢোকামাত্র অপারেশন শুরু করেন না। আগে **প্রশ্ন**, তারপর পরীক্ষা, তারপর পরিকল্পনা, শেষে কাটাছেঁড়া। যে ৫ মিনিট প্রশ্নে যায়, সেটাই বাকি ৪০ মিনিট বাঁচায়।',
    a: ['৪৫ মিনিটের রাউন্ডে মোটামুটি এভাবে ভাগ করো:',
      '- **Requirement (৫ মিনিট)**: কী কী feature (functional), আর কত ইউজার, কত দ্রুত, কতটা নির্ভরযোগ্য (non-functional)। প্রশ্ন করো।',
      '- **হিসাব (৩ মিনিট)**: প্রতি সেকেন্ডে কত request, কত storage',
      '- **API আর data model (৭ মিনিট)**',
      '- **High-level নকশা (১০ মিনিট)**: বাক্স আর তীর, একটা request এর পুরো পথ',
      '- **Deep dive (১৫ মিনিট)**: ইন্টারভিউয়ার যেটা চায়, বা সবচেয়ে কঠিন অংশ',
      '- **শেষ (৫ মিনিট)**: দুর্বল জায়গা, কী বাড়ালে কী করবে'],
    pts: ['সরাসরি সমাধানে লাফ দিও না, আগে প্রশ্ন', 'চুপ থেকো না, মুখে ভাবো'],
    ex: ['**নমুনা (URL shortener):** “দিনে কতগুলো নতুন লিংক, আর কতবার খোলা হয়? লিংক কি মুছে যাবে? Click গোনা লাগবে?”',
      '“ধরি দিনে ১০ লাখ নতুন লিংক, ১০ কোটি click। মানে সেকেন্ডে প্রায় ১২টা লেখা আর ১,২০০টা পড়া। তাহলে **পড়াটাই আসল সমস্যা**, আমি cache দিয়ে শুরু করবো।” দেখো, হিসাবটাই নকশার দিক ঠিক করে দিলো।'] },
  { lv: 2, q: 'Back-of-the-envelope হিসাব কীভাবে করবে? কোন সংখ্যাগুলো মনে রাখা দরকার?',
    eg: 'বিয়েতে ৫০০ জন আসবে, বাবুর্চি ক্যালকুলেটর ছাড়াই বলেন “৫০ কেজি চাল”। ৪৮ না ৫২, তাতে কিছু আসে যায় না। কিন্তু **৫ কেজি না ৫০০ কেজি**, সেটা জানা চাই।',
    a: ['উদাহরণ: দিনে ১ কোটি active ইউজার, প্রত্যেকে দিনে ১০টা request। মানে দিনে ১০ কোটি request। একদিনে প্রায় ১ লাখ সেকেন্ড (৮৬,৪০০), তাই গড়ে প্রায় ১,২০০ request/সেকেন্ড, ভিড়ের সময় তার ২–৩ গুণ।',
      'মনে রাখার সংখ্যা:',
      '- Memory থেকে পড়া: ~১০০ ns, SSD: ~১০০ µs, একই data center এ আসা-যাওয়া: ~০.৫ ms, মহাদেশ পার: ~১৫০ ms',
      '- একটা সাধারণ সার্ভার: কয়েক হাজার সহজ request/সেকেন্ড',
      '- Redis: এক node এ ~১ লাখ operation/সেকেন্ড',
      'একদম ঠিক সংখ্যা বের করা লাগবে না, কোন জায়গায় চাপ পড়বে সেটা বুঝলেই হলো।'],
    code: `const DAY = 86_400;
const users = 10_000_000, perUser = 10, photoKB = 200, uploadShare = 0.02;

const rps = Math.round((users * perUser) / DAY);
const tbPerDay = (users * uploadShare * photoKB) / 1e9;

console.log(rps); // 1157
console.log(rps * 3); // 3471
console.log(tbPerDay); // 0.04
// গড়ে ১,২০০/সেকেন্ড, ভিড়ে ৩,৫০০: কয়েকটা সার্ভারেই চলে। ছবি দিনে ৪০ GB, বছরে ১৫ TB` },
  { lv: 1, q: 'Functional আর non-functional requirement এর পার্থক্য কী?',
    eg: '“একটা গাড়ি চাই” হলো functional। “৫ জন বসবে, ১০০ কিমিতে ৫ লিটার, পাহাড়ে উঠবে” হলো non-functional। **দ্বিতীয় তালিকাটাই** ঠিক করে এটা ভ্যান হবে না রেসের গাড়ি।',
    a: ['- **Functional**: সিস্টেম কী করবে। “ইউজার ছবি upload করতে পারবে, বন্ধুদের feed দেখবে।”',
      '- **Non-functional**: কতটা ভালোভাবে করবে। Latency (feed ২০০ms এ), availability (৯৯.৯৯%), consistency (like এর সংখ্যা একটু পরে মিললেও চলবে), খরচ, সিকিউরিটি।',
      'Design এর বড় সিদ্ধান্তগুলো আসে non-functional থেকে। তাই এগুলো আগে পরিষ্কার করো।'],
    ex: ['**একই feature, দুই শর্ত, দুই নকশা:** “পোস্টে like দেওয়া যাবে।”',
      'শর্ত “সংখ্যা ৫ সেকেন্ড পরে মিললেও চলবে” হলে: Redis counter, পরে একসাথে DB তে। সস্তা আর দ্রুত।',
      'শর্ত “প্রতিটা ভোট হুবহু গুনতে হবে, এটা নির্বাচন” হলে: DB transaction, unique constraint, audit log। ধীর, কিন্তু নিখুঁত।'] },
]);

QA.add('sysdesign', 'basics', [
  { lv: 1, q: 'Vertical আর horizontal scaling এর পার্থক্য কী?',
    eg: 'দোকানে ভিড়। হয় এক কর্মচারীকে **আরও শক্তিশালী** বানাও (vertical), নয় **আরও কর্মচারী** নাও (horizontal)। দ্বিতীয়টায় শর্ত আছে: কাস্টমারের অর্ডার কর্মচারীর মাথায় থাকলে চলবে না, খাতায় থাকতে হবে, যাতে যে কেউ সেবা দিতে পারে।',
    a: ['- **Vertical (scale up)**: একই মেশিন বড় করা, বেশি CPU আর RAM। সহজ, কোড বদলাতে হয় না, কিন্তু একটা সীমা আছে আর মেশিন পড়লে সব পড়ে।',
      '- **Horizontal (scale out)**: আরও মেশিন যোগ করা। প্রায় অসীম বাড়ানো যায়, একটা পড়লেও চলে, কিন্তু সার্ভারগুলো stateless হতে হয় আর load balancer লাগে।',
      'বাস্তবে: শুরুতে vertical, তারপর app সার্ভার horizontal, ডাটাবেস যতদিন পারা যায় vertical + replica।'],
    flow: 'Users > Load Balancer > App 1 | App 2 | App 3 > Database',
    code: `// stateful: সার্ভার ২ এ গেলে কার্ট উধাও
const carts = {};
app.post('/cart', (req, res) => { (carts[req.userId] ??= []).push(req.body); res.sendStatus(204); });

// stateless: কার্ট বাইরে, তাই যত খুশি সার্ভার বাড়াও
app.post('/v2/cart', async (req, res) => {
  await redis.rPush('cart:' + req.userId, JSON.stringify(req.body));
  res.sendStatus(204);
});` },
  { lv: 1, q: 'Latency আর throughput এর পার্থক্য কী?',
    eg: 'লন্ড্রিতে একটা কাপড় ধুতে ১ ঘণ্টা (latency)। মেশিন ১০টা হলে ঘণ্টায় ১০ জনের কাপড় (throughput), কিন্তু **তোমার কাপড়ে তখনও ১ ঘণ্টাই** লাগবে।',
    a: ['- **Latency**: একটা request শেষ হতে কত সময় (ms)।',
      '- **Throughput**: প্রতি সেকেন্ডে কতগুলো request সামলানো যায়।',
      'হাইওয়ের উদাহরণ: latency হলো এক গাড়ির পৌঁছাতে কত সময়, throughput হলো প্রতি মিনিটে কত গাড়ি পার হয়। গড় না দেখে p95/p99 দেখো, কারণ ধীরতম ১% ইউজারই সবচেয়ে বেশি অভিযোগ করে।'],
    code: `const ms = [20, 22, 21, 25, 23, 24, 22, 21, 900, 26];   // দশটা request
const pct = (a, p) => a.toSorted((x, y) => x - y)[Math.ceil((p / 100) * a.length) - 1];

console.log(ms.reduce((a, b) => a + b) / ms.length); // 110.4
console.log(pct(ms, 50)); // 22
console.log(pct(ms, 99)); // 900
// গড় ১১০ বলছে "মোটামুটি", অথচ কেউ ১১০ পায়নি: বেশিরভাগ ২২, একজন ৯০০` },
  { lv: 2, q: 'Availability এর “nines” কী? SLA, SLO, SLI এর পার্থক্য?',
    eg: '“দোকান প্রায় সবসময় খোলা” কথাটা কাস্টমার আর মালিকের কাছে আলাদা। nines মানে ওই **“প্রায়” এর মাপ**। SLI হলো থার্মোমিটার, SLO হলো নিজের ঠিক করা সীমা, SLA হলো লিখিত ওয়াদা, ভাঙলে জরিমানা।',
    a: ['- ৯৯.৯% = বছরে প্রায় ৮.৭ ঘণ্টা বন্ধ',
      '- ৯৯.৯৯% = বছরে প্রায় ৫২ মিনিট',
      '- ৯৯.৯৯৯% = বছরে প্রায় ৫ মিনিট',
      'প্রতিটা বাড়তি ৯ এর খরচ অনেক বেশি। একটা service আরেকটার উপর ভর করে চললে availability গুণ হয়ে কমে যায় (৯৯.৯% × ৯৯.৯% ≈ ৯৯.৮%)।',
      '**SLI** = যা মাপি (সফল request এর %), **SLO** = নিজেদের লক্ষ্য (৯৯.৯%), **SLA** = কাস্টমারের সাথে চুক্তি, ভাঙলে জরিমানা। SLO থেকে আসে error budget: কতটা ভুলের সুযোগ আছে।'],
    code: `const downMin = (pct) => +((1 - pct / 100) * 365 * 24 * 60).toFixed(1);
console.log(downMin(99.9)); // 525.6
console.log(downMin(99.99)); // 52.6

// একটা request পাঁচটা service ঘোরে, প্রতিটা ৯৯.৯%
console.log((0.999 ** 5 * 100).toFixed(2)); // 99.50
// প্রত্যেকে ভালো, তবু সব মিলিয়ে বছরে প্রায় ৪৪ ঘণ্টা বন্ধ` },
  { lv: 2, link: 'sql-cap', q: 'CAP theorem কী? PACELC কী যোগ করে?',
    eg: 'দুই শাখার এক ব্যাংক, মাঝের ফোন লাইন কাটা। কেউ টাকা তুলতে এলো। হয় বলো “**লাইন ঠিক হোক, পরে আসুন**” (consistency), নয় পুরনো হিসাব দেখে দিয়ে দাও (availability)। দুটো একসাথে সম্ভব না।',
    a: ['সার্ভারগুলোর মাঝের network কেটে গেলে (Partition) একটা বেছে নিতে হয়: Consistency (সবাই একদম নতুন ডেটা দেখবে) নাকি Availability (সবাই উত্তর পাবে, পুরনো হলেও)। Partition বাস্তবে হবেই, তাই আসল পছন্দ C আর A এর মধ্যে।',
      'PACELC বলে: Partition না থাকলেও (Else) একটা পছন্দ আছে, Latency নাকি Consistency। সব replica তে লেখা হলো কি না দেখে নিতে সময় লাগে।',
      'উদাহরণ: ব্যাংকের ব্যালান্স consistency, social media এর like সংখ্যা availability।'],
    code: `async function getBalance(id) {          // CP: ভুল বলার চেয়ে চুপ থাকা ভালো
  if (!(await canReachMajority())) throw new Error('এখন দেখানো যাচ্ছে না, পরে চেষ্টা করো');
  return primary.read('balance:' + id);
}

async function getLikes(id) {            // AP: একটু পুরনো হলেও কিছু দেখাও
  try { return await primary.read('likes:' + id); }
  catch { return localReplica.read('likes:' + id); }
}` },
  { lv: 2, q: 'Strong, eventual আর read-your-writes consistency কী?',
    eg: '**Strong**: ক্লাসের বোর্ড, বদলালে সবাই একসাথে দেখে। **Eventual**: মুখে মুখে খবর, সন্ধ্যার মধ্যে সবাই জানবে। **Read-your-writes**: খবরটা যে ছড়িয়েছে অন্তত **সে নিজে** তো জানে!',
    a: ['- **Strong**: লেখার পর যে কেউ পড়লে নতুন ডেটাই পাবে। ধীর, কিন্তু সহজে বোঝা যায়।',
      '- **Eventual**: কিছু সময় পরে সবাই একই ডেটা দেখবে, মাঝে পুরনো দেখতে পারে। দ্রুত আর বেশি available।',
      '- **Read-your-writes**: অন্তত যে লিখেছে সে নিজের লেখা সাথে সাথে দেখবে। নিজের post দিয়ে refresh করে না দেখলে ইউজার ভয় পায়। সমাধান: লেখার পর কিছুক্ষণ ওই ইউজারের read primary থেকে।'],
    code: `const wroteAt = new Map();                       // কে শেষ কখন লিখেছে

async function savePost(user, post) {
  await primary.insert(post);
  wroteAt.set(user, Date.now());
}
function dbFor(user) {                           // নিজের লেখা নিজে সাথে সাথে দেখবে
  const justWrote = Date.now() - (wroteAt.get(user) ?? 0) < 5000;
  return justWrote ? primary : replica;
}
// একাধিক app সার্ভার হলে wroteAt টা cookie বা Redis এ রাখতে হবে` },
]);

QA.add('sysdesign', 'blocks', [
  { lv: 1, q: 'Load balancer কী করে? L4 আর L7 এর পার্থক্য কী?',
    eg: 'ব্যাংকের গেটের লোক: “আপনি ৩ নম্বর কাউন্টারে যান।” L4 লোকটা শুধু **মানুষ গোনে**, L7 লোকটা জিজ্ঞেস করে “**কী কাজে এসেছেন?**” তারপর ঠিক কাউন্টারে পাঠায়।',
    a: ['অনেক সার্ভারের মধ্যে request ভাগ করে দেয়, আর অসুস্থ সার্ভারকে (health check fail) বাদ দেয়।',
      '- **L4**: শুধু IP আর port দেখে, খুব দ্রুত',
      '- **L7**: HTTP দেখে, তাই URL বা header ধরে পাঠাতে পারে (`/api` এক জায়গায়, `/images` আরেক জায়গায়), TLS শেষ করতে পারে',
      'ভাগ করার নিয়ম: round robin, least connections, বা consistent hashing (একই ইউজার একই সার্ভারে)।'],
    flow: 'Client > DNS > L7 Load Balancer > App A | App B | App C',
    code: `const servers = [
  { name: 'A', ok: true, busy: 5 },
  { name: 'B', ok: false, busy: 0 },     // health check এ ফেল
  { name: 'C', ok: true, busy: 2 },
];
const leastBusy = () => servers.filter((s) => s.ok).reduce((a, b) => (b.busy < a.busy ? b : a));

let i = 0;
const roundRobin = () => { const up = servers.filter((s) => s.ok); return up[i++ % up.length]; };

console.log(leastBusy().name); // C
console.log([1, 2, 3].map(() => roundRobin().name).join(' ')); // A C A` },
  { lv: 1, q: 'CDN কী? কোন কোন জিনিস CDN এ রাখবে?',
    eg: 'সব বই একটাই লাইব্রেরিতে থাকলে খুলনার মানুষকেও ঢাকায় আসতে হয়। CDN হলো **প্রতিটা জেলায় ছোট শাখা**, যেখানে সবাই যে বইগুলো চায় তার কপি থাকে। তোমার ডায়েরি কিন্তু শাখায় রাখা যাবে না।',
    a: ['সারা পৃথিবীতে ছড়ানো cache সার্ভার। ইউজার কাছের সার্ভার থেকে ফাইল পায়, তাই দ্রুত, আর মূল সার্ভারে চাপ কমে।',
      'রাখো: ছবি, ভিডিও, JS, CSS, font, আর সবার জন্য একই এমন HTML বা API উত্তর। এখন CDN এর edge এ কোড ও চালানো যায় (redirect, auth check, A/B test)। ব্যক্তিগত ডেটা রাখবে না, বা `private` cache দেবে।'],
    flow: 'User (ঢাকা) > CDN edge (সিঙ্গাপুর) > Origin server (আমেরিকা)',
    code: `// সবার জন্য একই: CDN রাখুক ১০ মিনিট, পুরনো হলেও পেছনে নতুন আনতে আনতে দিক
app.get('/api/products', (req, res) => {
  res.set('Cache-Control', 'public, s-maxage=600, stale-while-revalidate=60');
  res.json(products);
});
// একজনের জিনিস: CDN এ একদম না
app.get('/api/orders', (req, res) => {
  res.set('Cache-Control', 'private, no-store');
  res.json(ordersOf(req.user));
});` },
  { lv: 2, link: 'sql-cache-aside', q: 'Caching এর কৌশলগুলো কী কী?',
    eg: 'রান্নার সময় লবণ বারবার বাজার থেকে আনো না, **হাতের কাছে কৌটায়** রাখো। কৌশলগুলোর পার্থক্য শুধু এই প্রশ্নে: নতুন লবণ কিনলে কৌটা কখন ভরবে, সাথে সাথে নাকি ফুরালে?',
    a: ['- **Cache-aside**: app আগে cache দেখে, না পেলে DB থেকে এনে cache এ রাখে। সবচেয়ে প্রচলিত।',
      '- **Write-through**: লেখার সময় cache আর DB দুটোতেই। Cache সবসময় তাজা, লেখা একটু ধীর।',
      '- **Write-back**: আগে cache এ লেখো, পরে DB তে। খুব দ্রুত, কিন্তু cache পড়লে ডেটা হারাতে পারে।',
      '- **Read-through**: cache নিজেই DB থেকে আনে।',
      'কোথায় cache: ব্রাউজার, CDN, app এর memory, Redis, DB এর নিজের cache।'],
    flow: 'App > Redis (hit?) > Database (miss হলে) > Redis এ রাখো',
    code: `// cache-aside: ৯০% সময় এটাই যথেষ্ট
async function getProduct(id) {
  const key = 'product:' + id;
  const hit = await redis.get(key);
  if (hit) return JSON.parse(hit);                          // কৌটায় আছে

  const row = await db.product.find(id);                     // বাজারে গেলাম
  await redis.set(key, JSON.stringify(row), { EX: 300 });    // কৌটায় ভরলাম, ৫ মিনিট
  return row;
}
async function updateProduct(id, data) {
  await db.product.update(id, data);
  await redis.del('product:' + id);                          // পুরনোটা ফেলে দাও
}` },
  { lv: 3, q: 'Cache invalidation কেন কঠিন? Cache stampede কী?',
    eg: 'ফ্রিজের দুধ বাসি হলো কি না কে খেয়াল রাখবে? আর stampede হলো: দোকানের দুধ শেষ, **পুরো পাড়া একসাথে** গোয়ালার বাড়ি ছুটলো। একজন গিয়ে সবার জন্য আনলেই হতো।',
    a: ['DB বদলালে cache এর পুরনো ডেটা কখন মুছবে, সেটা ঠিক রাখা কঠিন। উপায়: TTL (নির্দিষ্ট সময় পর মুছে যায়), লেখার সময় key মুছে দেওয়া, বা event শুনে মোছা।',
      '**Stampede**: জনপ্রিয় একটা key মেয়াদ শেষ হলে হাজার request একসাথে DB তে ছুটে যায়। সমাধান: একজন আনবে বাকিরা অপেক্ষা করবে (lock বা request coalescing), মেয়াদের আগেই পেছনে নতুন আনা, আর TTL এ একটু এলোমেলো যোগ (jitter)।',
      'Eviction নিয়ম: LRU (অনেকক্ষণ কেউ ব্যবহার করেনি, এমনটা বাদ) সবচেয়ে সাধারণ।'], follow: 'LRU cache নিজে লিখতে পারবে?',
    code: `let dbCalls = 0;
const loadFromDb = async (id) => { dbCalls++; await new Promise((r) => setTimeout(r, 20)); return { id }; };

const inFlight = new Map();
function getOnce(id) {                              // একজন আনে, বাকিরা তার অপেক্ষায়
  if (!inFlight.has(id)) {
    inFlight.set(id, loadFromDb(id).finally(() => inFlight.delete(id)));
  }
  return inFlight.get(id);
}
await Promise.all(Array.from({ length: 1000 }, () => getOnce('hot')));
console.log(dbCalls); // 1

const ttl = () => 300 + Math.floor(Math.random() * 60);   // jitter: সবাই একসাথে মেয়াদ হারাবে না` },
  { lv: 2, q: 'Message queue কেন লাগে? Queue আর pub/sub (Kafka) এর পার্থক্য কী?',
    eg: 'হোটেলে ওয়েটার অর্ডারের চিরকুট গেঁথে রেখে পরের টেবিলে যায়, রান্না শেষ হওয়া পর্যন্ত **দাঁড়িয়ে থাকে না**। Queue তে চিরকুট একজন রাঁধুনি নেয়। Kafka হলো খবরের কাগজ: একই কাগজ অনেকে পড়ে, পুরনোটাও থেকে যায়।',
    a: ['Queue দিয়ে ধীর কাজ পেছনে পাঠানো যায় (ইমেইল, ছবি ছোট করা), হঠাৎ ভিড় সামলানো যায় (buffer), আর service গুলো একে অন্যের জন্য আটকে থাকে না।',
      '- **Queue (SQS, RabbitMQ)**: একটা message একজন worker নেয়, কাজ শেষে মুছে যায়।',
      '- **Log/pub-sub (Kafka)**: message জমা থাকে, অনেক আলাদা consumer group নিজের গতিতে পড়ে, আবার পেছন থেকে পড়াও যায়। Event streaming আর analytics এ ভালো।',
      'মনে রেখো: বেশিরভাগ queue “অন্তত একবার” পৌঁছায়, তাই consumer কে idempotent হতে হয়।'],
    flow: 'Order API > Queue > Email worker | Invoice worker | Analytics',
    code: `// API: সাথে সাথে উত্তর
app.post('/signup', async (req, res) => {
  const user = await db.user.create(req.body);
  await queue.add('welcome-email', { userId: user.id });
  res.status(201).json(user);                     // ইমেইলের জন্য অপেক্ষা নেই
});

// worker: একই message দুবার আসতে পারে, তাই আগে দেখে নাও
queue.process('welcome-email', async ({ userId }) => {
  if (await db.sent.exists(userId, 'welcome')) return;
  await mailer.send(userId, 'welcome');
  await db.sent.add(userId, 'welcome');
});` },
  { lv: 2, q: 'Rate limiting কীভাবে কাজ করে? কোন algorithm?',
    eg: 'বাসার নিয়ম: প্রতি ঘণ্টায় বয়ামে **একটা চকলেট** পড়ে, বয়ামে ধরে ৫টা। জমিয়ে রাখলে একসাথে ৫টা খেতে পারো, কিন্তু বয়াম খালি হলে অপেক্ষা। এটাই token bucket।',
    a: ['একজন ইউজার বা IP নির্দিষ্ট সময়ে কতবার request পাঠাতে পারবে তার সীমা। Abuse, bot আর খরচ থেকে বাঁচায়।',
      '- **Token bucket**: বালতিতে নির্দিষ্ট হারে token জমে, প্রতি request এ একটা খরচ। হঠাৎ অল্প ভিড় চলে। সবচেয়ে প্রচলিত।',
      '- **Leaky bucket**: সমান গতিতে বের হয়',
      '- **Fixed window**: প্রতি মিনিটে গোনা, সহজ কিন্তু সীমানায় দ্বিগুণ ঢুকতে পারে',
      '- **Sliding window**: আরও নিখুঁত',
      'অনেক সার্ভারে একসাথে গুনতে Redis। সীমা পার হলে `429 Too Many Requests` আর `Retry-After` header।'],
    code: `class Bucket {
  constructor(size, perSec) { this.size = size; this.perSec = perSec; this.tokens = size; this.last = 0; }
  take(now) {                                         // now সেকেন্ডে
    this.tokens = Math.min(this.size, this.tokens + (now - this.last) * this.perSec);
    this.last = now;
    if (this.tokens < 1) return false;                // 429
    this.tokens--;
    return true;
  }
}
const b = new Bucket(3, 1);
console.log([0, 0, 0, 0].map((t) => b.take(t))); // [ true, true, true, false ]
console.log(b.take(1)); // true` },
  { lv: 2, q: 'API Gateway কী কাজ করে?',
    eg: 'বড় অফিসের **রিসেপশন**: পরিচয়পত্র দেখা, খাতায় নাম লেখা, “আপনি ৩ তলায় যান”। প্রতি তলায় আলাদা দারোয়ান লাগে না। তবে রিসেপশনিস্ট যেন তোমার চিকিৎসা করতে না বসে (business logic)।',
    a: ['সব client এর জন্য একটা দরজা, পেছনে অনেক service। একই কাজ প্রতিটা service এ না লিখে এখানে একবার: auth check, rate limit, routing, TLS, log, request টা একটু সাজিয়ে দেওয়া।',
      'সাবধান: এখানে business logic ঢুকিয়ো না, আর এটা যেন একটা single point of failure না হয় (কয়েকটা কপি চালাও)। BFF হলো এর একটা রূপ: প্রতিটা client (web, mobile) এর জন্য আলাদা gateway।'],
    flow: 'Web | Mobile > API Gateway > User svc | Order svc | Payment svc',
    code: `const routes = { '/orders': 'http://orders:3000', '/users': 'http://users:3000' };

app.use(async (req, res) => {
  const user = await verifyToken(req.get('Authorization'));
  if (!user) return res.sendStatus(401);                       // ১. কে তুমি
  if (!(await limiter.take(user.id))) return res.sendStatus(429); // ২. বেশি বেশি না

  const base = Object.keys(routes).find((p) => req.path.startsWith(p));
  if (!base) return res.sendStatus(404);
  proxy(req, res, routes[base], { 'X-User-Id': user.id });       // ৩. ঠিক তলায় পাঠাও
});` },
  { lv: 1, q: 'বড় ফাইল (ছবি, ভিডিও) কোথায় রাখবে? Upload কীভাবে করাবে?',
    eg: 'আলমারি (DB) বইয়ের তালিকা রাখার জন্য, **খাট রাখার জন্য না**। খাট গুদামে রাখো, তালিকায় লেখো “গুদাম ৩, সারি ৭”। আর খাট আনার সময় তোমার বসার ঘর দিয়ে না এনে সোজা গুদামে নামাও।',
    a: ['ফাইল ডাটাবেসে না, object storage এ (S3, GCS, R2)। DB তে শুধু ফাইলের ঠিকানা আর তথ্য।',
      'Upload এর ভালো উপায়: সার্ভার একটা pre-signed URL দেয়, ব্রাউজার সরাসরি storage এ upload করে। App সার্ভারের ভেতর দিয়ে বড় ফাইল যায় না। বড় ফাইলে multipart upload, যাতে মাঝপথে কাটলে আবার শুরু থেকে না। দেখানোর সময় CDN দিয়ে।'],
    flow: 'Browser > App: URL চাও > Browser > S3 এ সরাসরি upload > Queue > Thumbnail worker',
    code: `// সার্ভার: শুধু অনুমতির কাগজ দেয়, ফাইল ছোঁয় না
app.post('/upload-url', async (req, res) => {
  const key = \`photos/\${req.user.id}/\${crypto.randomUUID()}.jpg\`;
  const url = await getSignedUrl(s3, new PutObjectCommand({
    Bucket: 'my-app', Key: key, ContentType: 'image/jpeg',
  }), { expiresIn: 300 });
  res.json({ url, key });
});

// ব্রাউজার: সোজা গুদামে
const { url, key } = await (await fetch('/upload-url', { method: 'POST' })).json();
await fetch(url, { method: 'PUT', body: file, headers: { 'Content-Type': 'image/jpeg' } });
await fetch('/photos', { method: 'POST', body: JSON.stringify({ key }) });   // DB তে শুধু ঠিকানা` },
]);

QA.add('sysdesign', 'data', [
  { lv: 1, link: 'sql-nosql', q: 'SQL নাকি NoSQL? কীভাবে বাছবে?',
    eg: 'জামা রাখো আলমারিতে, চাবি হুকে, পুরনো খবরের কাগজ গাদা করে। “কোন আসবাব সেরা?” প্রশ্নের উত্তর নেই, প্রশ্ন হলো **জিনিসটা কীভাবে খুঁজবে**।',
    a: ['- **SQL (Postgres, MySQL)**: যে ডেটা একটা আরেকটার সাথে জোড়া, JOIN, transaction, schema। বেশিরভাগ app এর জন্য এটা দিয়েই শুরু করা ভালো।',
      '- **Document (MongoDB)**: আকার বদলায় এমন ডেটা, একসাথে পড়া হয় এমন জিনিস এক document এ',
      '- **Key-value (Redis, DynamoDB)**: id দিয়ে খুব দ্রুত পড়া-লেখা, অনেক বড় স্কেল',
      '- **Wide-column (Cassandra)**: বিপুল লেখা, যেমন log বা message',
      '- **Search (Elasticsearch)**: full-text খোঁজা',
      '- **Vector DB**: AI এর embedding দিয়ে মিল খোঁজা (Postgres এর pgvector ও চলে)',
      'কীভাবে পড়বে আর লিখবে (access pattern) দেখে বাছো, ফ্যাশন দেখে না।'],
    code: `// একই দোকান, চার রকম পড়া:
await sql\`SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id
          WHERE o.status = 'pending'\`;                         // সম্পর্ক আর টাকা: Postgres

await redis.get('session:' + sid);                             // id জানা, এখনই চাই: Redis

await elastic.search({ query: { match: { title: { query: 'লাল জুতা', fuzziness: 'AUTO' } } } });
                                                               // বানান ভুলেও খোঁজা: Elasticsearch
await sql\`SELECT id FROM docs ORDER BY embedding <=> \${vec} LIMIT 5\`;   // অর্থে মিল: pgvector` },
  { lv: 2, link: 'sql-index', q: 'Index কীভাবে query দ্রুত করে? খরচ কী?',
    eg: '৮০০ পাতার বইয়ে “ফটোসিন্থেসিস” খুঁজতে পাতা উল্টাও না, পেছনের **সূচিপত্র** দেখো: পাতা ৩১২। তবে বইয়ে নতুন কিছু লিখলে সূচিপত্রও ঠিক করতে হয়, সেটাই দাম।',
    a: ['Index হলো বইয়ের সূচিপত্রের মতো, আলাদা একটা সাজানো তালিকা (সাধারণত B-tree)। পুরো টেবিল না ঘেঁটে O(log n) এ খুঁজে পায়।',
      'খরচ: প্রতিটা লেখায় index ও আপডেট হয় (লেখা ধীর), বাড়তি জায়গা লাগে। তাই যে column দিয়ে বেশি খোঁজা হয় (WHERE, JOIN, ORDER BY) শুধু সেগুলোতে। Composite index এ column এর ক্রম জরুরি।'],
    code: `-- ১০ লাখ অর্ডার, index ছাড়া: সবগুলো পড়ে দেখে
EXPLAIN ANALYZE SELECT * FROM orders WHERE customer_id = 42 ORDER BY created_at DESC LIMIT 10;
-- Seq Scan on orders …

CREATE INDEX idx_orders_customer_date ON orders (customer_id, created_at DESC);
-- Index Scan using idx_orders_customer_date …

-- ক্রম জরুরি: এই index এটায় সাহায্য করে না, কারণ প্রথম column টাই নেই
SELECT * FROM orders WHERE created_at > '2027-01-01';`, lang: 'sql' },
  { lv: 2, link: 'sql-replication', q: 'Replication কী? Leader-follower এ সমস্যা কী?',
    eg: 'স্যার (leader) বোর্ডে লেখেন, ছাত্ররা (follower) খাতায় টোকে। প্রশ্নের উত্তর যেকোনো ছাত্রের খাতা দেখেই পাও। কিন্তু স্যার **এইমাত্র** যা লিখলেন, সেটা কারো খাতায় এখনো ওঠেনি।',
    a: ['একই ডেটার কয়েকটা কপি আলাদা মেশিনে। Leader এ লেখা হয়, follower গুলো কপি নেয়, read follower থেকে। লাভ: বেশি read সামলানো, একটা পড়লে আরেকটা দিয়ে চালানো।',
      'সমস্যা: replication lag। লেখার সাথে সাথে follower থেকে পড়লে পুরনো ডেটা আসতে পারে। Leader পড়ে গেলে নতুন leader বাছা (failover) আর async হলে শেষ কিছু লেখা হারানোর ঝুঁকি।'],
    flow: 'App (লেখা) > Leader DB > Follower 1 | Follower 2 > App (পড়া)',
    code: `const db = {
  write: (q) => leader.query(q),
  read: (q) => followers[Math.floor(Math.random() * followers.length)].query(q),
};
await db.write("UPDATE users SET name = 'Mim' WHERE id = 1");
await db.read('SELECT name FROM users WHERE id = 1');      // এখনো 'Rafi' আসতে পারে!

// ফাঁক কত সেকেন্ডের? (Postgres, follower এ)
// SELECT now() - pg_last_xact_replay_timestamp();` },
  { lv: 3, link: 'sql-partition', q: 'Sharding কী? Shard key কীভাবে বাছবে?',
    eg: 'একটা খাতায় আর ধরছে না, তাই নামের প্রথম অক্ষর ধরে ৩টা খাতা করলে। দেখলে “ম” এর খাতা উপচে পড়ছে, “ঢ” এর খাতা ফাঁকা। **কী দিয়ে ভাগ করবে** সেটাই পুরো খেলা, আর ভুল হলে আবার সব টুকতে হয়।',
    a: ['ডেটা ভাগ করে আলাদা আলাদা DB তে রাখা, প্রতিটা ভাগে কিছু row। একটা DB যখন আর লেখার চাপ বা আকার সামলাতে পারে না, তখন লাগে।',
      'Shard key এমন হওয়া চাই যাতে ডেটা আর চাপ সমানভাবে ছড়ায়, আর বেশিরভাগ query একটা shard এই শেষ হয়। যেমন `user_id`।',
      'সমস্যা: hot shard (জনপ্রিয় celebrity), shard পার হয়ে JOIN আর transaction কঠিন, পরে আবার ভাগ করা (resharding) কষ্টের। তাই যতদিন পারা যায় এড়িয়ে চলো: আগে index, cache, replica, বড় মেশিন।'],
    code: `const users = Array.from({ length: 9000 }, (_, i) => ({ id: i, country: i % 10 ? 'BD' : 'US' }));
const hash = (n) => (Math.imul(n, 2654435761) >>> 0) % 3;
const count = (f) => users.reduce((a, u) => { a[f(u)]++; return a; }, [0, 0, 0]);

console.log(count((u) => (u.country === 'BD' ? 0 : 1))); // [ 8100, 900, 0 ]

const even = count((u) => hash(u.id));
console.log(Math.max(...even) - Math.min(...even) < 100); // true
// দেশ ধরে ভাগ: এক shard ডুবছে, একটা খালি। id এর hash: প্রায় সমান` },
  { lv: 3, q: 'Consistent hashing কী সমস্যা সমাধান করে?',
    eg: '৪ বন্ধু বাচ্চাদের ভাগ করে পড়ায়: রোল ÷ ৪ এর ভাগশেষ ধরে। একজন চলে গেলে ÷ ৩, আর **প্রায় সবার শিক্ষক বদলে গেলো**! তার চেয়ে গোল হয়ে বসো, যে গেলো শুধু তার বাচ্চারা পাশের জনের কাছে যাক।',
    a: ['সাধারণ `hash(key) % N` এ একটা সার্ভার যোগ বা বাদ দিলে প্রায় সব key এর জায়গা বদলে যায়, cache পুরো খালি হয়ে যায়।',
      'Consistent hashing এ সার্ভার আর key দুটোই একটা বৃত্তে বসে, key ঘড়ির দিকে প্রথম সার্ভারে যায়। সার্ভার যোগ-বাদে শুধু পাশের অল্প key সরে। প্রতিটা সার্ভারকে বৃত্তে কয়েক জায়গায় বসালে (virtual node) চাপ সমান হয়। Cassandra, DynamoDB, CDN আর distributed cache এ ব্যবহার হয়।'],
    code: `const h = (s) => { let x = 2166136261; for (const c of s) x = Math.imul(x ^ c.charCodeAt(0), 16777619); x ^= x >>> 15; x = Math.imul(x, 2246822519); return (x ^ (x >>> 13)) >>> 0; };
const keys = Array.from({ length: 10000 }, (_, i) => 'user' + i);

const mod = (k, s) => s[h(k) % s.length];
const ring = (servers) => {
  const pts = servers.flatMap((s) => Array.from({ length: 100 }, (_, v) => [h(s + '#' + v), s])).sort((a, b) => a[0] - b[0]);
  return (k) => (pts.find(([p]) => p >= h(k)) ?? pts[0])[1];
};
const S4 = ['A', 'B', 'C', 'D'], S5 = [...S4, 'E'];
const moved = (f, g) => Math.round((keys.filter((k) => f(k) !== g(k)).length / keys.length) * 100);

console.log(moved((k) => mod(k, S4), (k) => mod(k, S5)) > 70); // true
console.log(moved(ring(S4), ring(S5)) < 35); // true
// একটা সার্ভার যোগ: % N এ প্রায় ৮০% key সরে, বৃত্তে প্রায় ২০%` },
  { lv: 3, q: 'কয়েকটা সেবা জুড়ে transaction কীভাবে করবে? Saga কী?',
    eg: 'বেড়াতে যাবে: বাস, হোটেল, নৌকা আলাদা আলাদা জায়গায় বুক করতে হয়। নৌকা না পেলে “সব মুছে যাক” বোতাম নেই, **একে একে ফোন করে** হোটেল আর বাস বাতিল করতে হয়।',
    a: ['Microservices এ প্রতিটা service এর নিজের DB, তাই এক DB এর transaction চলে না। Two-phase commit আছে, কিন্তু ধীর আর একজন আটকে গেলে সবাই আটকায়।',
      'Saga: ধাপে ধাপে local transaction, আর কোনো ধাপ fail হলে আগেরগুলো উল্টানোর কাজ (compensation)। যেমন: অর্ডার তৈরি, টাকা কাটা, মাল সংরক্ষণ। মাল না থাকলে টাকা ফেরত, অর্ডার বাতিল।',
      'DB তে লেখা আর event পাঠানো একসাথে নিশ্চিত করতে Outbox pattern: event টা একই transaction এ একটা টেবিলে লেখো, আলাদা প্রসেস সেটা পাঠায়।'],
    flow: 'Order তৈরি > Payment > Inventory (fail) > Payment ফেরত > Order বাতিল',
    code: `const step = (name, fail) => ({
  do: async () => { if (fail) throw new Error(name + ' হলো না'); console.log('✓', name); },
  undo: async () => console.log('↩', name, 'বাতিল'),
});
async function saga(steps) {
  const done = [];
  try { for (const s of steps) { await s.do(); done.push(s); } }
  catch (e) { console.log(e.message); for (const s of done.reverse()) await s.undo(); }
}
await saga([step('অর্ডার তৈরি'), step('টাকা কাটা'), step('মাল সংরক্ষণ', true)]);
/* ✓ অর্ডার তৈরি
   ✓ টাকা কাটা
   মাল সংরক্ষণ হলো না
   ↩ টাকা কাটা বাতিল
   ↩ অর্ডার তৈরি বাতিল */` },
]);

QA.add('sysdesign', 'patterns', [
  { lv: 2, q: 'Monolith, modular monolith আর microservices: কখন কোনটা?',
    eg: 'নতুন সংসারে এক ঘরেই সব। মানুষ বাড়লে **দেয়াল তুলে ঘর ভাগ** করো (modular monolith)। আলাদা বাড়ি (microservices) তখনই, যখন সত্যিই ঝগড়া হয়; কারণ আলাদা বাড়ি মানে লবণ চাইতেও ফোন করতে হয়।',
    a: ['- **Monolith**: এক codebase, এক deploy। ছোট টিম আর নতুন product এর জন্য সবচেয়ে দ্রুত।',
      '- **Modular monolith**: এক deploy, কিন্তু ভেতরে পরিষ্কার সীমানা দেওয়া module। বেশিরভাগ কোম্পানির জন্য এটাই সেরা মাঝামাঝি।',
      '- **Microservices**: প্রতিটা service আলাদা deploy আর DB। অনেক টিম স্বাধীনভাবে কাজ করতে পারে, আলাদা স্কেল করা যায়। খরচ: network call, distributed debugging, ডেটা মেলানো, অনেক infra।',
      'নিয়ম: টিমের আকার আর সমস্যা দেখে। শুরুতেই microservices প্রায়ই ভুল সিদ্ধান্ত।'],
    code: `// modular monolith: এক deploy, কিন্তু ঘরের দরজা একটাই

// modules/orders/index.js: বাইরে শুধু এটুকু দেখা যায়
export { placeOrder, getOrder } from './service.js';

// modules/checkout/service.js
import { placeOrder } from '../orders/index.js';          // ঠিক: দরজা দিয়ে
// import { ordersTable } from '../orders/db.js';         // নিষেধ: জানালা দিয়ে (lint এ আটকাও)

// পরে orders আলাদা service হলে শুধু index.js এর ভেতরে fetch বসবে` },
  { lv: 2, q: 'Event-driven architecture কী? সুবিধা-অসুবিধা?',
    eg: 'বিয়ের খবর একজন একজন করে ফোনে না জানিয়ে **মাইকে** ঘোষণা দিলে। যার যা করার সে নিজেই করলো: বাবুর্চি রান্না, ফটোগ্রাফার ক্যামেরা। তবে কেউ শুনতে না পেলে তুমি জানবেই না।',
    a: ['service গুলো একে অন্যকে সরাসরি call না করে শুধু জানিয়ে দেয় কী ঘটেছে, মানে event পাঠায় (“OrderPlaced”), যার দরকার সে শোনে। নতুন কাজ যোগ করতে পুরনো service বদলাতে হয় না।',
      'অসুবিধা: পুরো যাত্রা দেখা কঠিন (কে কী করলো), eventual consistency, event এর ক্রম আর ডুপ্লিকেট সামলাতে হয়, event এর schema বদলানো সাবধানে করতে হয়।'],
    flow: 'Order svc > Event bus: OrderPlaced > Email | Inventory | Analytics',
    code: `const subs = {};
const on = (e, fn) => (subs[e] ??= []).push(fn);
const emit = (e, data) => subs[e]?.forEach((fn) => fn(data));

on('OrderPlaced', (o) => console.log('ইমেইল গেলো', o.id));
on('OrderPlaced', (o) => console.log('মাল কমলো', o.id));
on('OrderPlaced', (o) => console.log('পয়েন্ট যোগ', o.id));    // পরে যোগ হলো, order কোডে হাত না দিয়ে

emit('OrderPlaced', { id: 42 });
/* ইমেইল গেলো 42
   মাল কমলো 42
   পয়েন্ট যোগ 42 */` },
  { lv: 3, q: 'CQRS আর Event Sourcing কী?',
    eg: 'ব্যাংক শুধু “ব্যালান্স ৩০০” লেখে না, লেখে **প্রতিটা জমা আর তোলা**। ব্যালান্স তো হিসাব করলেই হয়, কিন্তু শুধু ৩০০ থেকে গত মাসের গল্প বের করা যায় না। আর CQRS: লেখার খাতা আর দেখানোর বোর্ড আলাদা।',
    a: ['- **CQRS**: লেখা আর পড়ার model আলাদা। লেখা হয় normalized জায়গায়, আর পড়ার জন্য আলাদা, আগে থেকে সাজানো view (যেমন dashboard এর জন্য)। পড়া আর লেখার চাপ খুব আলাদা হলে কাজে লাগে।',
      '- **Event Sourcing**: এখন কত আছে সেটা না রেখে কী কী ঘটেছে সব রাখা (জমা ৫০০, তোলা ২০০)। এখনকার হিসাব ওখান থেকেই বের হয়। পুরো ইতিহাস আর audit পাওয়া যায়, অতীতের যেকোনো মুহূর্তে ফেরা যায়।',
      'দুটোতেই কোড জটিল হয়। ব্যাংকিং বা audit জরুরি এমন জায়গা ছাড়া সাধারণত দরকার নেই।'],
    code: `const events = [                               // এটাই সত্য, কখনো বদলায় না
  { t: 'জমা', n: 500, day: 1 },
  { t: 'তোলা', n: 200, day: 3 },
  { t: 'জমা', n: 50, day: 9 },
];
const balance = (upTo = Infinity) => events
  .filter((e) => e.day <= upTo)
  .reduce((sum, e) => sum + (e.t === 'জমা' ? e.n : -e.n), 0);

console.log(balance()); // 350
console.log(balance(3)); // 300
// CQRS: ব্যালান্স বারবার লাগে, তাই আলাদা টেবিলে হিসাব করে সাজিয়ে রাখা` },
  { lv: 2, q: 'Idempotency কী? Payment API তে কেন জরুরি?',
    eg: 'লিফটের বাটন দশবার চাপলেও লিফট **একবারই** আসে। কিন্তু চা চাওয়া দশবার বললে দশ কাপ আসে। টাকা কাটা যেন লিফটের বাটনের মতো হয়।',
    a: ['একই request কয়েকবার এলেও ফল একবারের মতোই। নেটওয়ার্ক কাটলে client আবার চেষ্টা করবে, তখন দুবার টাকা কাটা যাবে না।',
      'উপায়: client প্রতি কাজের জন্য একটা `Idempotency-Key` পাঠায়। সার্ভার key আর ফল জমিয়ে রাখে, একই key আবার এলে আগের ফলটাই আবার পাঠিয়ে দেয়। আর retry এ exponential backoff + jitter দাও, যাতে সবাই একসাথে আবার না ঝাঁপায়।'],
    code: `const done = new Map();                          // বাস্তবে DB তে, unique key দিয়ে
let charged = 0;

async function pay(key, amount) {
  if (done.has(key)) return done.get(key);       // আগে এসেছিল, আগের উত্তরটাই
  const result = Promise.resolve().then(() => { charged += amount; return { ok: true, amount }; });
  done.set(key, result);                         // কাজ শেষের আগেই লিখে রাখি
  return result;
}
await Promise.all([pay('order-42', 500), pay('order-42', 500)]);   // দুইবার চাপ
await pay('order-42', 500);                                        // নেট কেটে আবার চেষ্টা
console.log(charged); // 500` },
  { lv: 2, q: 'Circuit breaker, timeout আর backpressure কী?',
    eg: 'ঘরের **সার্কিট ব্রেকার**: শর্ট সার্কিট হলে নিজেই লাইন কাটে, যাতে বাড়ি না পোড়ে। একটু পর একবার তুলে দেখো, ঠিক হয়েছে? তাহলে চালু থাক।',
    a: ['- **Timeout**: প্রতিটা বাইরের call এ সময়সীমা। না দিলে একটা ধীর service পুরো সিস্টেমের thread আটকে দেয়।',
      '- **Circuit breaker**: একটা service বারবার fail করলে কিছুক্ষণ তাকে call করাই বন্ধ, সাথে সাথে fallback দাও। মাঝে মাঝে পরীক্ষা করে দেখো সুস্থ হলো কিনা।',
      '- **Backpressure**: চাপ বেশি হলে নতুন কাজ নেওয়া কমাও বা “এখন না” বলে দাও, ডুবে যাওয়ার আগে।',
      '- **Bulkhead**: আলাদা কাজের জন্য আলাদা resource, যাতে এক জায়গার সমস্যা সব ডুবায় না।'],
    code: `function breaker(fn, { max = 3, coolMs = 50 } = {}) {
  let fails = 0, openTill = 0;
  return async (...args) => {
    if (Date.now() < openTill) return 'fallback';        // call ই হলো না
    try { const r = await fn(...args); fails = 0; return r; }
    catch { if (++fails >= max) openTill = Date.now() + coolMs; return 'fallback'; }
  };
}
let calls = 0;
const sick = breaker(async () => { calls++; throw new Error('down'); });
for (let i = 0; i < 10; i++) await sick();
console.log(calls); // 3` },
  { lv: 2, q: 'Observability বলতে কী বোঝো? Log, metric আর trace এর পার্থক্য?',
    eg: 'গাড়িতে **metric** হলো স্পিডোমিটার: কিছু একটা গোলমাল। **Trace** হলো পুরো যাত্রার মানচিত্র: কোন মোড়ে জ্যাম। **Log** হলো চালকের ডায়েরি: ওই মোড়ে ঠিক কী হয়েছিল।',
    a: ['সিস্টেমের ভেতরে কী হচ্ছে, বাইরে থেকে বোঝার ক্ষমতা।',
      '- **Metric**: সংখ্যা সময়ের সাথে (request/সেকেন্ড, error %, p99 latency)। Alert এর ভিত্তি।',
      '- **Log**: প্রতিটা ঘটনার বিস্তারিত, structured (JSON) হলে খোঁজা সহজ',
      '- **Trace**: একটা request কোন কোন service ঘুরলো আর কোথায় কত সময় নিলো',
      'মান হিসেবে OpenTelemetry। Alert দাও ইউজারের কষ্টের উপর (SLO ভাঙছে), CPU বেশি হলেই না।'],
    code: `import { trace } from '@opentelemetry/api';
const tracer = trace.getTracer('checkout');

app.post('/checkout', (req, res) => tracer.startActiveSpan('checkout', async (span) => {
  const start = performance.now();
  try {
    await charge(req.body);
    res.sendStatus(200);
  } catch (e) {
    logger.error({ traceId: span.spanContext().traceId, orderId: req.body.id, err: e.message }); // log
    res.sendStatus(500);
  } finally {
    latency.record(performance.now() - start, { route: '/checkout', status: res.statusCode });   // metric
    span.end();                                                                                  // trace
  }
}));
// p99 বাড়লো (metric), কোন ধাপে? (trace), কেন? একই traceId এর log` },
]);

QA.add('sysdesign', 'ai-sys', [
  { lv: 2, q: 'RAG (Retrieval-Augmented Generation) এর আর্কিটেকচার বুঝিয়ে বলো।',
    eg: 'খুব মেধাবী ছাত্র, কিন্তু তোমার কোম্পানির বই পড়েনি। তাকে মুখস্থ না করিয়ে **খোলা বইয়ের পরীক্ষা** দাও: প্রশ্নের সাথে ঠিক পাতাগুলো খুলে সামনে রাখো।',
    a: ['LLM তোমার কোম্পানির ডেটা জানে না। RAG এ প্রশ্নের সাথে মেলে এমন লেখা আগে খুঁজে আনি, তারপর prompt এ জুড়ে দিই।',
      '- **Ingest**: document টুকরো (chunk) করো, embedding বানাও, vector DB তে রাখো, সাথে metadata',
      '- **Query**: প্রশ্নের embedding দিয়ে মিল খোঁজো। শব্দ দিয়ে খোঁজা (BM25) মিলিয়ে hybrid search আরও ভালো, তারপর reranker',
      '- **Generate**: সেরা কয়েকটা টুকরো prompt এ দিয়ে উত্তর, সূত্র (citation) সহ',
      'কঠিন অংশ: ভালো chunking, অনুমতি (যে document দেখার অধিকার নেই সেটা যেন না আসে), পুরনো ডেটা আপডেট, আর eval দিয়ে মান মাপা।'],
    flow: 'প্রশ্ন > Embedding > Vector + keyword search > Rerank > LLM > উত্তর + সূত্র',
    code: `async function answer(question, user) {
  const vec = await embed(question);
  const chunks = await sql\`
    SELECT id, title, body FROM chunks
    WHERE team_id = ANY(\${user.teams})            -- অনুমতি আগে, খোঁজা পরে
    ORDER BY embedding <=> \${vec} LIMIT 5\`;

  const context = chunks.map((c, i) => \`[\${i + 1}] \${c.title}\\n\${c.body}\`).join('\\n\\n');
  return llm(\`নিচের অংশগুলো থেকেই উত্তর দাও, শেষে [নম্বর] লেখো। না থাকলে বলো "জানি না"।

\${context}

প্রশ্ন: \${question}\`);
}` },
  { lv: 3, q: 'অনেক টিম LLM ব্যবহার করছে। একটা LLM gateway কেন বানাবে?',
    eg: 'অফিসের প্রত্যেকে নিজের মতো ট্যাক্সি নিলে মাস শেষে কে কত খরচ করলো কেউ জানে না। একটা **পরিবহন ডেস্ক** রাখো: সবাই ওখানে বলবে, ডেস্ক ঠিক করবে গাড়ি না রিকশা, আর হিসাব রাখবে।',
    a: ['সব LLM call একটা জায়গা দিয়ে গেলে:',
      '- Provider বা মডেল বদলানো এক জায়গায়, একটা বন্ধ হলে আরেকটায় fallback',
      '- টিমপ্রতি খরচ হিসাব, সীমা আর rate limit',
      '- একই প্রশ্নের উত্তর cache, prompt caching',
      '- গোপন তথ্য (PII) বের হওয়ার আগে ঢেকে দেওয়া, log আর audit',
      '- কাজ অনুযায়ী routing: সহজ কাজ ছোট সস্তা মডেলে, কঠিন কাজ বড় মডেলে'],
    flow: 'App A | App B > LLM Gateway > Provider 1 | Provider 2 | নিজের মডেল',
    code: `const models = { easy: ['small-a', 'small-b'], hard: ['big-a', 'big-b'] };

async function gateway({ team, task, prompt }) {
  if ((await spent(team)) > budget[team]) throw new Error('এই মাসের বাজেট শেষ');

  const safe = maskPII(prompt);                          // ফোন, কার্ড নম্বর ঢাকো
  for (const model of models[task]) {                    // প্রথমটা না পারলে পরেরটা
    try {
      const r = await callModel(model, safe);
      await recordCost(team, model, r.usage);
      return r.text;
    } catch (e) { logger.warn({ team, model, err: e.message }); }
  }
  throw new Error('এখন কোনো মডেল পাওয়া যাচ্ছে না');
}` },
  { lv: 3, q: 'একটা AI agent সিস্টেম design করতে কী কী ভাববে?',
    eg: 'নতুন কর্মচারীকে একটা কাজ দিলে: “গিয়ে দেখো, দরকার হলে ফোন করো, আবার দেখো”। কিন্তু সাথে বলে দাও: **সর্বোচ্চ কত টাকা, কতক্ষণ, আর কোন কাজে আগে আমাকে জিজ্ঞেস** করতে হবে।',
    a: ['Agent হলো LLM যে loop এ চলে: ভাবে, একটা tool call করে, ফল দেখে, আবার ভাবে, কাজ শেষ পর্যন্ত।',
      '- **Tool**: স্পষ্ট নাম আর schema, প্রতিটার অনুমতি সীমিত (MCP দিয়ে যুক্ত করা যায়)',
      '- **নিরাপত্তা**: ঝুঁকির কাজে আগে মানুষের “হ্যাঁ” নেওয়া, sandbox এ কোড চালানো, prompt injection ধরে নিয়েই নকশা',
      '- **সীমা**: সর্বোচ্চ ধাপ, সময় আর খরচ, যাতে ঘুরতেই না থাকে',
      '- **State**: লম্বা কাজ মাঝপথে থামলে আবার শুরু করা যায় এমন (durable workflow)',
      '- **Context**: পুরো ইতিহাস না, দরকারি অংশ (সারাংশ, memory)',
      '- **Eval আর trace**: প্রতিটা ধাপ log, কোথায় ভুল করলো দেখা যায়'],
    code: `async function agent(goal, { maxSteps = 10 } = {}) {
  const messages = [{ role: 'user', content: goal }];
  for (let i = 0; i < maxSteps; i++) {                     // অনন্ত loop না
    const reply = await llm({ messages, tools });
    messages.push(reply.message);
    if (!reply.toolCalls.length) return reply.text;        // আর কিছু করার নেই: শেষ

    for (const call of reply.toolCalls) {
      const allowed = !tools[call.name].risky || (await askHuman(call));
      const result = allowed ? await tools[call.name].run(call.args) : 'মানুষ অনুমতি দেয়নি';
      messages.push({ role: 'tool', id: call.id, content: String(result) });
      trace(i, call, result);                              // পরে দেখা যাবে কোথায় ভুল করলো
    }
  }
  return 'সীমার মধ্যে শেষ হয়নি, মানুষের সাহায্য লাগবে';
}` },
]);

QA.add('sysdesign', 'cases', [
  { lv: 2, link: 'sql-p-short', q: 'একটা URL shortener (bit.ly এর মতো) design করো।',
    eg: 'কোট জমা রাখলে **টোকেন** দেয়: ছোট একটা নম্বর, দেখালেই আসল কোট। পুরো নকশা এই টোকেন বানানো, আর টোকেন দেখে দ্রুত কোট খুঁজে দেওয়া।',
    a: ['- **Requirement**: লম্বা URL দিলে ছোট code, code এ গেলে redirect। Read অনেক বেশি (১০০:১)।',
      '- **Code বানানো**: একটা counter থেকে id নিয়ে base62 (a-z, A-Z, 0-9)। ৭ অক্ষরে ৬২⁷ ≈ ৩.৫ লক্ষ কোটি। আগে থেকে id এর ব্লক ভাগ করে দিলে সার্ভারগুলো ঝগড়া করে না। Hash নিলে collision সামলাতে হয়।',
      '- **Storage**: `code → url` key-value, সহজেই shard করা যায় code ধরে',
      '- **Read path**: CDN বা Redis cache, তারপর DB। `301` দিলে ব্রাউজার মনে রাখে (কম চাপ, কিন্তু click গোনা যায় না), `302` দিলে প্রতিবার আসে।',
      '- **বাড়তি**: click গোনা queue দিয়ে পেছনে, মেয়াদ, ক্ষতিকর লিংক আটকানো'],
    flow: 'Client > Load Balancer > Redirect svc > Redis | DB > 302 Location',
    code: `const ABC = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const encode = (n) => { let s = ''; do { s = ABC[n % 62] + s; n = Math.floor(n / 62); } while (n); return s; };
const decode = (s) => [...s].reduce((n, c) => n * 62 + ABC.indexOf(c), 0);

console.log(encode(125)); // 21
console.log(encode(1_000_000_000)); // 15FTGg
console.log(decode('15FTGg')); // 1000000000
// ১০০ কোটিতম লিংকও মাত্র ৬ অক্ষর` },
  { lv: 2, q: 'একটা distributed rate limiter design করো।',
    eg: 'সিনেমা হলের দশটা গেট, কিন্তু সিট ১০০টা। প্রতিটা গেট নিজে গুনলে ১০০০ জন ঢুকে যাবে। তাই **একটাই গোনার যন্ত্র**, আর “দেখা আর কমানো” একসাথে, মাঝখানে কেউ ঢুকতে পারবে না।',
    a: ['- কোথায় বসবে: API gateway তে, সব service এর আগে',
      '- Algorithm: token bucket, ইউজার বা API key ধরে',
      '- State: Redis এ, আর পড়া-বদলানো একসাথে করতে Lua script (নইলে দুই সার্ভার একসাথে পড়ে দুজনেই ঢুকতে দেয়)',
      '- খুব বেশি চাপে: প্রতিটা সার্ভারে local bucket, মাঝে মাঝে Redis এর সাথে মেলানো (একটু কম নিখুঁত, অনেক দ্রুত)',
      '- Redis পড়ে গেলে: খোলা রাখবে (fail open) নাকি বন্ধ (fail closed), এটা ব্যবসার সিদ্ধান্ত',
      '- উত্তর: `429` আর `Retry-After`, আর `RateLimit-*` header এ কতটা বাকি'],
    code: `// Lua পুরোটা Redis এ এক টানে চলে, মাঝে অন্য সার্ভার ঢুকতে পারে না
const script = \`
  local t = redis.call('HMGET', KEYS[1], 'tokens', 'at')
  local size, rate, now = tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3])
  local tokens = math.min(size, (tonumber(t[1]) or size) + (now - (tonumber(t[2]) or now)) * rate)
  local ok = tokens >= 1
  if ok then tokens = tokens - 1 end
  redis.call('HSET', KEYS[1], 'tokens', tokens, 'at', now)
  redis.call('EXPIRE', KEYS[1], math.ceil(size / rate) + 1)
  return ok and 1 or 0\`;

async function allow(userId) {
  try {
    return (await redis.eval(script, { keys: ['rl:' + userId], arguments: ['20', '5', String(Date.now() / 1000)] })) === 1;
  } catch { return true; }        // Redis নেই: fail open, এটা ব্যবসার সিদ্ধান্ত
}` },
  { lv: 3, q: 'WhatsApp এর মতো chat system design করো।',
    eg: 'পাড়ার ডাকপিয়ন: চিঠি আগে **নিজের খাতায় তোলে**, তারপর বাড়ি পৌঁছায়। বাড়িতে কেউ নেই? চিঠি হারায় না, দরজায় চিরকুট (push) দিয়ে রাখে, ফিরলে সব একসাথে পায়।',
    a: ['- **Connection**: প্রতিটা অনলাইন ইউজারের সাথে WebSocket, অনেক chat সার্ভারে ছড়ানো। কে কোন সার্ভারে আছে তার তালিকা Redis এ।',
      '- **পাঠানো**: সার্ভার message টা DB তে লেখে (Cassandra এর মতো লেখা-ভারী DB, `chat_id` ধরে ভাগ, সময় ধরে সাজানো), তারপর যে পাবে তার সার্ভারে পাঠায়।',
      '- **যে পাবে সে অফলাইন**: push notification, পরে অনলাইনে এলে শেষ দেখা message এর পর থেকে সব আনা',
      '- **ক্রম আর ডুপ্লিকেট**: প্রতিটা chat এ ক্রমিক id, client এর নিজের message id দিয়ে ডুপ্লিকেট বাদ',
      '- **Group**: ছোট group এ প্রত্যেককে পাঠাও, বড় group এ আলাদা কৌশল',
      '- **বাড়তি**: delivered/read টিক, online অবস্থা (হালকা heartbeat), end-to-end encryption'],
    flow: 'Sender > WS server A > Message svc > DB > WS server B > Receiver',
    code: `ws.on('message', async (raw) => {
  const { chatId, clientId, text } = JSON.parse(raw);

  // একই clientId আবার এলে (নেট কেটে retry) নতুন message হবে না
  const msg = await db.insertOnce({ chatId, clientId, text, from: ws.userId, seq: await nextSeq(chatId) });
  ws.send(JSON.stringify({ type: 'sent', clientId, seq: msg.seq }));          // এক টিক ✓

  for (const userId of await members(chatId, { except: ws.userId })) {
    const server = await redis.get('online:' + userId);                        // সে কোন সার্ভারে?
    if (server) await redis.publish(server, JSON.stringify({ userId, msg }));
    else await push.notify(userId, 'নতুন message');
  }
});
// ফিরে এলে: SELECT * FROM messages WHERE chat_id = ? AND seq > <শেষ দেখা seq>` },
  { lv: 3, q: 'Twitter/Facebook এর মতো news feed design করো।',
    eg: 'পত্রিকা **ছাপিয়ে সবার দরজায়** দেবে (push), নাকি সবাই সকালে এসে **নিজে তুলে নেবে** (pull)? ২০০ গ্রাহকে প্রথমটা সহজ, ১ কোটিতে অসম্ভব। তাই তারকাদেরটা দোকানে থাকে, বাকিদেরটা দরজায়।',
    a: ['মূল প্রশ্ন: feed কখন বানাবে?',
      '- **Fan-out on write (push)**: কেউ post করলে তার সব follower এর feed তালিকায় (Redis) সাথে সাথে বসিয়ে দাও। পড়া খুব দ্রুত, কিন্তু ১ কোটি follower এর celebrity post করলে ১ কোটি লেখা।',
      '- **Fan-out on read (pull)**: পড়ার সময় যাদের follow করো তাদের post এনে মেলাও। লেখা সস্তা, পড়া ধীর।',
      '- **Hybrid**: সাধারণ মানুষের post push, celebrity দের post পড়ার সময় pull করে মেশাও। বাস্তবে এটাই ব্যবহার হয়।',
      'বাকি: ranking (সময় না, আগ্রহ ধরে), cursor দিয়ে pagination, ছবি CDN এ, like এর সংখ্যা আলাদা counter এ।'],
    flow: 'Post > Fan-out worker > follower দের feed cache > Feed API > App',
    code: `const feeds = {}, starPosts = [];
const followers = { rafi: ['mim', 'joy'], star: ['mim' /* …আরও ১ কোটি */] };
const isStar = (u) => u === 'star';

function post(user, text, at) {
  const p = { user, text, at };
  if (isStar(user)) starPosts.push(p);                              // ১ বার লেখা
  else followers[user].forEach((f) => (feeds[f] ??= []).push(p));   // প্রতি follower এ
}
const read = (me) => [...(feeds[me] ?? []), ...starPosts.filter((p) => followers[p.user].includes(me))]
  .sort((a, b) => b.at - a.at).map((p) => p.text);

post('rafi', 'ভাত খেলাম', 1);
post('star', 'নতুন গান!', 2);
console.log(read('mim')); // [ 'নতুন গান!', 'ভাত খেলাম' ]` },
  { lv: 2, q: 'একটা notification system (push, email, SMS) design করো।',
    eg: 'স্কুলের নোটিশ অফিস: কাকে চিঠি, কাকে ফোন, রাত ১০টার পর কাউকে না। ফোনের লাইন ব্যস্ত থাকলে **চিঠি যেন আটকে না থাকে**, তাই আলাদা আলাদা লাইন।',
    a: ['- সব service একটা Notification API call করে, যেটা ইউজারের পছন্দ (কোন চ্যানেল, চুপ থাকার সময়) দেখে',
      '- প্রতিটা চ্যানেলের আলাদা queue আর worker, যাতে ধীর SMS provider ইমেইল আটকায় না',
      '- Template আর ভাষা',
      '- Retry backoff সহ, বারবার fail হলে dead-letter queue',
      '- Idempotency key, যাতে একই notification দুবার না যায়',
      '- Rate limit, যাতে ইউজার বিরক্ত না হয়, আর delivery/open এর হিসাব'],
    flow: 'Services > Notification API > Push queue | Email queue | SMS queue > Providers',
    code: `async function notify(userId, type, data) {
  const key = \`\${type}:\${userId}:\${data.id}\`;
  if (!(await redis.set('notif:' + key, 1, { NX: true, EX: 86400 }))) return;   // আগেই গেছে

  const pref = await getPrefs(userId);                  // { channels: ['push', 'email'], quiet: [22, 8] }
  const delay = inQuietHours(pref) ? msUntilMorning(pref) : 0;

  for (const ch of pref.channels) {
    await queues[ch].add({ userId, text: template(type, pref.lang, data) },
      { delay, attempts: 5, backoff: { type: 'exponential', delay: 2000 } });
  }
}
// ৫ বারেও না গেলে dead-letter queue তে, মানুষ দেখবে` },
  { lv: 3, q: 'YouTube এর মতো video upload আর streaming design করো।',
    eg: 'মিষ্টির দোকান একটা বিশাল চমচম না পাঠিয়ে **ছোট ছোট টুকরা** করে, নানা মাপে। যার মুখ ছোট (ধীর নেট) সে ছোট টুকরা পায়, আর মাঝপথে মাপ বদলাতেও বাধা নেই।',
    a: ['- **Upload**: pre-signed URL দিয়ে সরাসরি object storage এ, multipart আর resumable',
      '- **Processing**: queue থেকে worker ভিডিও কে কয়েকটা মানে (240p থেকে 4K) আর ছোট ছোট টুকরো (segment) করে encode করে, thumbnail বানায়। এটা ভারী কাজ, তাই অনেক worker একসাথে করে।',
      '- **Streaming**: HLS বা DASH। Player নেটওয়ার্কের গতি দেখে প্রতিটা টুকরোর মান বদলায় (adaptive bitrate)।',
      '- **বিতরণ**: CDN, জনপ্রিয় ভিডিও edge এ আগে থেকে',
      '- **Metadata**: SQL এ, দেখার সংখ্যা আলাদা counter বা stream processing এ'],
    flow: 'Upload > Object storage > Queue > Transcode workers > Segments > CDN > Player',
    code: `// player প্রতি টুকরার আগে ঠিক করে কোন মান নেবে
const levels = [{ q: '1080p', kbps: 5000 }, { q: '720p', kbps: 2500 }, { q: '360p', kbps: 700 }];
const pick = (netKbps, bufferSec) => {
  if (bufferSec < 5) return '360p';                      // জমা কম, আগে আটকানো ঠেকাও
  return (levels.find((l) => l.kbps < netKbps * 0.8) ?? levels.at(-1)).q;
};
console.log(pick(8000, 20)); // 1080p
console.log(pick(3500, 20)); // 720p
console.log(pick(8000, 2)); // 360p` },
]);
