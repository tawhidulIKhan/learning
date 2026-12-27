/* Software Engineering: প্রশ্ন আর উত্তর */
QA.add('se', 'principles', [
  { lv: 1, q: 'SOLID কী? প্রতিটা অক্ষর এক লাইনে বলো।',
    eg: 'ভালো রান্নাঘরের নিয়ম: ছুরি শুধু কাটে (S), নতুন চুলা আনতে **দেয়াল ভাঙতে হয় না** (O), এক কোম্পানির বদলে আরেকটার গ্যাস সিলিন্ডার লাগলেও চুলা জ্বলে (L), চা বানাতে ৫০ বোতামের যন্ত্র লাগে না (I), আর চুলা জানে না গ্যাস কোথা থেকে আসে (D)।',
    a: ['- **S**ingle Responsibility: একটা module এর বদলানোর কারণ একটাই হবে',
      '- **O**pen/Closed: নতুন কিছু যোগ করা যাবে পুরনো কোড না বদলে (যেমন নতুন payment method মানে নতুন class, পুরনো `if` এ হাত না দিয়ে)',
      '- **L**iskov Substitution: subclass কে মূল class এর জায়গায় বসালে কিছু ভাঙবে না',
      '- **I**nterface Segregation: বড় একটা interface না দিয়ে ছোট ছোট, যাতে কাউকে অদরকারি method বানাতে না হয়',
      '- **D**ependency Inversion: মূল কোড কোনো একটা নির্দিষ্ট জিনিস (যেমন MySQL) চিনবে না, চিনবে একটা interface। এতে টেস্টে নকল জিনিস বসানো সহজ।'],
    pts: ['React এ: ছোট component (S), children/composition (O), props এর interface (I)'],
    code: `// O আর D: নতুন উপায় যোগ হয়, checkout এ হাত পড়ে না
const bkash = { pay: (n) => \`bKash এ \${n} টাকা\` };
const card = { pay: (n) => \`কার্ডে \${n} টাকা\` };
const nagad = { pay: (n) => \`Nagad এ \${n} টাকা\` };      // পরে যোগ হলো

const checkout = (total, gateway) => gateway.pay(total);  // কে, সেটা জানে না

console.log(checkout(500, bkash)); // bKash এ 500 টাকা
console.log(checkout(500, nagad)); // Nagad এ 500 টাকা` },
  { lv: 1, q: 'DRY, KISS আর YAGNI কী? এদের মধ্যে টানাপোড়েন কোথায়?',
    eg: 'দুই বোনের জামার মাপ আজ একই, তাই একটাই জামা বানালে (DRY)। কাল একজন লম্বা হলো। এবার জামায় জিপার, বোতাম, ভাঁজ… **আজ দেখতে এক মানেই একই জিনিস না**।',
    a: ['- **DRY** (Don’t Repeat Yourself): একই নিয়ম দুই জায়গায় লিখো না',
      '- **KISS** (Keep It Simple): সবচেয়ে সহজ যেটা কাজ করে',
      '- **YAGNI** (You Aren’t Gonna Need It): ভবিষ্যতে লাগতে পারে বলে এখনই বানিও না',
      'ঝামেলা কোথায়? জোর করে DRY করতে গিয়ে দুইটা আলাদা জিনিসকে এক abstraction এ বাঁধলে পরে সেটা জটিল হয়ে যায়। নিয়ম: তিনবার একই জিনিস দেখার পর abstraction বানাও (Rule of Three)। ভুল abstraction এর চেয়ে কিছুটা ডুপ্লিকেশন ভালো।'],
    code: `// জোর করে DRY: প্রতিটা নতুন চাহিদায় আরেকটা flag
function card(x, { isUser, showPrice, compact, noImage } = {}) { /* if এর জঙ্গল */ }

// দুইটা সহজ function, একটু মিল আছে, থাকুক
const userCard = (u) => \`<h3>\${u.name}</h3><p>\${u.email}</p>\`;
const productCard = (p) => \`<h3>\${p.name}</h3><p>\${p.price} টাকা</p>\`;

// কিন্তু একই নিয়ম দুই জায়গায়? সেটা অবশ্যই এক জায়গায়
const withVat = (price) => price * 1.15;` },
  { lv: 2, q: 'Coupling আর cohesion কী? কোনটা কম আর কোনটা বেশি চাই?',
    eg: 'ভালো ড্রয়ার: চামচের ড্রয়ারে শুধু চামচ (**cohesion** বেশি)। আর একটা ড্রয়ার খুললে যেন অন্য তিনটা টানে না আসে (**coupling** কম)।',
    a: ['- **Cohesion**: একটা module এর ভেতরের জিনিসগুলো কতটা একই কাজের। বেশি চাই।',
      '- **Coupling**: একটা module বদলালে অন্যগুলোতে কতটা টান পড়ে। কম চাই।',
      'কম coupling মানে একটা বদলালে বাকিগুলো ভাঙে না, আলাদা টেস্ট করা যায়। ফোল্ডার সাজাও feature ধরে (`cart/`, `checkout/`), type ধরে না (`components/`, `utils/`), এতে cohesion বাড়ে।'],
    code: `// খারাপ: cart জানে user এর পেটের ভেতরের গঠন
const discountBad = (cart, user) => user.profile.membership.tier.percent * cart.total;

// ভালো: যেটুকু লাগে শুধু সেটুকু চায়
const discount = (total, percent) => (total * percent) / 100;
discount(1000, 10);     // 100, user এর গঠন বদলালেও এটা ভাঙবে না

/* ফোল্ডার:   cart/  { Cart.jsx, useCart.js, cart.test.js }     একসাথে বদলায়, একসাথে থাকে */` },
  { lv: 2, q: 'Composition over inheritance কেন বলা হয়?',
    eg: 'হাঁস ওড়ে আর সাঁতার কাটে, পেঙ্গুইন পাখি কিন্তু ওড়ে না। Inheritance দিয়ে সাজাতে গেলে প্যাঁচ লাগবেই। **লেগোর মতো ক্ষমতা** জুড়ে দাও: যার যেটা লাগে।',
    a: ['Inheritance এ class এর নিচে class, তার নিচে আরও class জমে যায়। উপরের একটা বদলালে নিচের কোনটা কোথায় ভাঙবে বোঝা যায় না (fragile base class)। আবার একটা class একসাথে দুইটা parent class থেকেও নিতে পারে না।',
      'Composition এ ছোট ছোট অংশ জুড়ে যা দরকার বানিয়ে নাও: “এটা একটা X” না, “এর কাছে একটা X আছে”। React পুরোটাই composition দিয়ে চলে: hook আর children।'], link: 'fe-composition',
    code: `const canFly = (s) => ({ fly: () => \`\${s.name} উড়ছে\` });
const canSwim = (s) => ({ swim: () => \`\${s.name} সাঁতার কাটছে\` });

const make = (name, ...skills) => { const s = { name }; return Object.assign(s, ...skills.map((k) => k(s))); };

const duck = make('হাঁস', canFly, canSwim);
const penguin = make('পেঙ্গুইন', canSwim);

console.log(duck.fly()); // হাঁস উড়ছে
console.log(penguin.swim()); // পেঙ্গুইন সাঁতার কাটছে
console.log('fly' in penguin); // false` },
  { lv: 2, q: 'Separation of concerns আর layered architecture কী?',
    eg: 'হোটেলে ওয়েটার রাঁধে না, রাঁধুনি টাকা নেয় না, আর **রেসিপি জানে না** চুলাটা গ্যাসের না বিদ্যুতের। চুলা বদলালে রেসিপি নতুন করে লিখতে হয় না।',
    a: ['যার কাজ তার জায়গায়। সাধারণত layer গুলো এমন: UI (দেখানো), application/service (কাজের ধাপ), domain (ব্যবসার নিয়ম), infrastructure (DB, বাইরের API)।',
      'Dependency শুধু ভেতরের দিকে যায়: ব্যবসার নিয়ম জানেই না কোন DB বা framework চলছে। Clean/Hexagonal architecture ও এই একই কথা বলে। লাভ: framework বা DB বদলানো আর টেস্ট সহজ। সাবধান: ছোট app এ বেশি layer মানে শুধু শুধু ঝামেলা।'],
    code: `// domain: ব্যবসার নিয়ম, কাউকে চেনে না
export const canCancel = (order, now) => order.status === 'paid' && now - order.paidAt < 60 * 60 * 1000;

// service: ধাপগুলো সাজায়
export const makeCancelOrder = ({ orders, clock }) => async (id) => {
  const order = await orders.find(id);
  if (!canCancel(order, clock())) throw new Error('এক ঘণ্টা পার হয়ে গেছে');
  await orders.save({ ...order, status: 'cancelled' });
};

// বাইরের স্তর: আসল DB আর ঘড়ি জুড়ে দেয়
const cancelOrder = makeCancelOrder({ orders: postgresOrders, clock: Date.now });
app.post('/orders/:id/cancel', (req, res) => cancelOrder(req.params.id).then(() => res.sendStatus(204)));` },
  { lv: 3, q: 'Domain-Driven Design (DDD) এর মূল ধারণাগুলো কী?',
    eg: 'ব্যাংকে “অ্যাকাউন্ট” মানে টাকার হিসাব, IT তে “অ্যাকাউন্ট” মানে লগইন। এক মিটিংয়ে দুজন আধা ঘণ্টা কথা বলে বুঝলো **দুই জিনিস** নিয়ে কথা হচ্ছে। DDD এই গোলমালটা কোডে ঢুকতে দেয় না।',
    a: ['- **Ubiquitous language**: ব্যবসার লোক আর কোড একই শব্দ ব্যবহার করবে',
      '- **Bounded context**: একই শব্দের মানে আলাদা জায়গায় আলাদা হতে পারে (Sales এর “Customer” আর Support এর “Customer”)। প্রতিটা context এর নিজের model। Microservice এর সীমানা ঠিক করতে খুব কাজে লাগে।',
      '- **Entity** (পরিচয় আছে) আর **Value object** (আলাদা পরিচয় নেই, শুধু value, যেমন Money)',
      '- **Aggregate**: একসাথে বদলায় এমন জিনিসের দল, একটা root দিয়ে ঢোকা যায়'],
    code: `// Value object: পরিচয় নেই, মানটাই সব
const money = (amount, currency) => Object.freeze({
  amount, currency,
  add: (o) => { if (o.currency !== currency) throw new Error('আলাদা মুদ্রা যোগ হয় না'); return money(amount + o.amount, currency); },
});
console.log(money(100, 'BDT').add(money(50, 'BDT')).amount); // 150
try { money(100, 'BDT').add(money(5, 'USD')); } catch (e) { console.log(e.message); } // আলাদা মুদ্রা যোগ হয় না

// একই মানুষ, দুই context, দুই আকার
const salesCustomer = { id: 7, leadScore: 82, stage: 'negotiation' };
const supportCustomer = { id: 7, openTickets: 2, plan: 'pro' };` },
]);

QA.add('se', 'patterns', [
  { lv: 1, q: 'Design pattern কী? কোন তিন ধরনের হয়?',
    eg: 'রান্নায় “বাগার দাও” বললেই সবাই বোঝে: তেল গরম, পেঁয়াজ, রসুন, তারপর ঢালো। Design pattern হলো কোডের এমন **ডাকনাম**। দশ লাইন না বুঝিয়ে এক শব্দে বলা যায়।',
    a: ['কিছু সমস্যা সব প্রজেক্টেই ঘুরে ফিরে আসে। সেগুলোর চেনা সমাধানের একেকটা নাম আছে, ওটাই design pattern। নামটা জানলে টিমে কথা বলা সহজ হয়।',
      '- **Creational**: object কীভাবে বানাবে (Factory, Builder, Singleton)',
      '- **Structural**: কীভাবে জুড়বে (Adapter, Decorator, Facade, Proxy)',
      '- **Behavioral**: কীভাবে কথা বলবে (Observer, Strategy, Command, State)',
      'সাবধান: pattern এর জন্য pattern না। সমস্যা থাকলে তবেই।'],
    code: `// তিন ধরন, একেকটা এক লাইনের উদাহরণে
const createButton = (os) => (os === 'ios' ? new IosButton() : new AndroidButton()); // Creational: Factory

const pay = (amount) => oldSdk.makePayment({ amt: amount * 100, cur: 'BDT' });        // Structural: Adapter

button.addEventListener('click', save);                                                // Behavioral: Observer` },
  { lv: 1, q: 'Observer pattern কী? কোথায় দেখেছ?',
    eg: 'ইউটিউবে **subscribe** করলে নতুন ভিডিও এলেই খবর পাও। চ্যানেল তোমাকে চেনে না, শুধু তালিকায় নাম আছে। আর unsubscribe না করলে খবর আসতেই থাকবে।',
    a: ['একজন (subject) বদলালে যারা তাকে শুনছে (observer) সবাই খবর পায়। কে শুনছে subject জানে না, শুধু তালিকা রাখে।',
      'সব জায়গায় আছে: DOM এর `addEventListener`, Redux এর `subscribe`, RxJS, Node এর EventEmitter, WebSocket এর message। সাবধান: unsubscribe না করলে memory leak।'],
    code: `function createStore(state) {
  const subs = new Set();
  return {
    get: () => state,
    set(next) { state = next; subs.forEach((f) => f(state)); },
    subscribe(f) { subs.add(f); return () => subs.delete(f); },
  };
}`, link: 'fe-create-store' },
  { lv: 2, q: 'Strategy pattern কী? লম্বা if-else কীভাবে সরায়?',
    eg: 'অফিস যাবে: হেঁটে, রিকশায়, না বাসে? **গন্তব্য একই, উপায় আলাদা**। আজ কোনটা, সেটা সকালে ঠিক করলেই হয়। নতুন উপায় (মেট্রো) এলে পুরনোগুলো বদলাতে হয় না।',
    a: ['একই কাজের কয়েকটা উপায়কে আলাদা আলাদা অংশে রাখো, আর runtime এ একটা বেছে নাও। নতুন উপায় যোগ করতে পুরনো কোড বদলাতে হয় না (Open/Closed)।'],
    code: `const shipping = {
  standard: (w) => 60,
  express:  (w) => 120 + w * 10,
  pickup:   () => 0,
};
const cost = shipping[method](weight);` },
  { lv: 2, q: 'Singleton কেন অনেকে “anti-pattern” বলে?',
    eg: 'পুরো বাড়িতে **একটাই টিভির রিমোট**। সুবিধা, খুঁজতে হয় না। সমস্যা, কে কখন চ্যানেল বদলালো কেউ জানে না, আর একজন ব্যাটারি খুললে সবার টিভি বন্ধ।',
    a: ['Singleton মানে পুরো app এ একটাই instance। সমস্যা: এটা আসলে লুকানো global state। কোথা থেকে বদলাচ্ছে বোঝা কঠিন, একটা টেস্টের জন্য আরেকটা ভেঙে যায়, আর টেস্টে নকল কিছু বসানোও কঠিন।',
      'যেখানে আসলেই একটা লাগে (DB pool, logger), সেখানে একবার বানিয়ে dependency injection দিয়ে পাঠাও। JavaScript এ একটা module নিজেই একবার লোড হয়, তাই আলাদা Singleton class প্রায় লাগে না।'],
    code: `// লুকানো global: এই function যে DB ছোঁয়, নাম দেখে বোঝার উপায় নেই
function saveUserBad(u) { return Database.getInstance().insert(u); }

// খোলাখুলি: একবার বানাও, হাতে হাতে দাও
export const pool = new Pool({ max: 10 });          // module একবারই লোড হয়, তাই এটা একটাই
const makeUserRepo = (db) => ({ save: (u) => db.insert('users', u) });

const repo = makeUserRepo(pool);                    // app এ আসলটা
const testRepo = makeUserRepo({ insert: () => 1 }); // টেস্টে নকলটা` },
  { lv: 2, q: 'Adapter, Facade আর Decorator এর পার্থক্য কী?',
    eg: '**Adapter**: বিদেশি প্লাগে লাগানো কনভার্টার। **Facade**: হোটেলের রিসেপশন, একটা ফোনেই সব। **Decorator**: উপহারের র‍্যাপিং, ভেতরের জিনিস একই, উপরে বাড়তি কিছু।',
    a: ['- **Adapter**: এক interface কে আরেক interface এর মতো করা। যেমন পুরনো payment SDK কে নিজের `PaymentGateway` interface এ মোড়ানো, পরে provider বদলানো সহজ।',
      '- **Facade**: জটিল একটা subsystem এর সামনে একটা সহজ দরজা। যেমন `checkout()` ভেতরে ৫টা service কে call করে।',
      '- **Decorator**: মূল জিনিস না বদলে উপরে বাড়তি কিছু যোগ করা। যেমন একটা function কে retry বা log দিয়ে মোড়ানো, React এর Higher-Order Component।'],
    code: `// Adapter: পুরনো SDK কে আমাদের আকারে আনা
const oldSdk = { makePayment: ({ amt }) => 'OK:' + amt };
const gateway = { pay: (taka) => oldSdk.makePayment({ amt: taka * 100 }) };

// Decorator: function না বদলে log যোগ
const withLog = (fn, name) => (...a) => { const r = fn(...a); console.log(name, a, r); return r; };

// Facade: ভেতরে তিনটা কাজ, বাইরে একটা দরজা
const checkout = (cart) => {
  const total = cart.reduce((s, x) => s + x.price, 0);
  return withLog(gateway.pay, 'pay')(total);
};
console.log(checkout([{ price: 100 }, { price: 50 }]));
/* pay [ 150 ] OK:15000
   OK:15000 */` },
  { lv: 2, q: 'Dependency Injection কী? কেন টেস্টে সাহায্য করে?',
    eg: 'রাঁধুনি নিজে বাজারে গেলে তাকে পরীক্ষা করতে পুরো বাজার খোলা লাগে। বাজারটা কেউ **হাতে এনে দিলে** তুমি প্লাস্টিকের সবজি দিয়েও দেখতে পারো সে ঠিকমতো কাটে কি না।',
    a: ['একটা class এর যা যা দরকার, সে নিজে বানায় না, বাইরে থেকে তাকে দিয়ে দেওয়া হয়। `new Database()` ভেতরে না লিখে constructor বা parameter এ নাও।',
      'টেস্টে আসল DB বা API এর বদলে নকল (fake) দেওয়া যায়, তাই টেস্ট দ্রুত আর নির্ভরযোগ্য। React এ Context একরকম DI।'],
    code: `const makeGreeter = ({ clock, users }) => async (id) => {
  const u = await users.find(id);
  return (clock().getHours() < 12 ? 'সুপ্রভাত ' : 'শুভ বিকেল ') + u.name;
};

// টেস্ট: DB নেই, আর সকাল হওয়ার অপেক্ষাও নেই
const greet = makeGreeter({
  clock: () => new Date(2027, 0, 1, 9),
  users: { find: async () => ({ name: 'রাফি' }) },
});
console.log(await greet(1)); // সুপ্রভাত রাফি` },
]);

QA.add('se', 'api', [
  { lv: 1, q: 'REST এর মূল নিয়মগুলো কী? ভালো REST API কেমন হয়?',
    eg: 'লাইব্রেরিতে বইয়ের **ঠিকানা** একটাই (তাক ৪২)। তুমি কী করবে সেটা আলাদা কথা: পড়বে, বদলাবে, নাকি সরাবে। “বই-৪২-পড়ো-তাক” নামে আলাদা তাক কেউ বানায় না।',
    a: ['- URL দিয়ে resource (বিশেষ্য): `/users/42/orders`, ক্রিয়া না (`/getOrders` না)',
      '- HTTP method দিয়ে কাজ: GET পড়া, POST তৈরি, PUT পুরো বদল, PATCH আংশিক, DELETE মোছা',
      '- সঠিক status: 200, 201 তৈরি, 204 খালি, 400 ভুল ইনপুট, 401 লগইন নেই, 403 অনুমতি নেই, 404, 409 conflict, 422 validation fail, 429, 500',
      '- Stateless: প্রতিটা request এর সাথেই সব দরকারি কথা থাকে, সার্ভারকে আগেরটা মনে রাখতে হয় না',
      '- তালিকায় pagination, filter, sort; error সবসময় একই ফরম্যাটে',
      '- GET, PUT, DELETE idempotent হওয়া উচিত'],
    code: `app.get('/users/:id/orders', async (req, res) => {            // তালিকা
  const { status, after, limit = 20 } = req.query;
  res.json(await orders.list(req.params.id, { status, after, limit: Math.min(+limit, 100) }));
});
app.post('/orders', async (req, res) => {                      // তৈরি
  const bad = validate(req.body);
  if (bad) return res.status(422).json({ error: { code: 'invalid', fields: bad } });
  const o = await orders.create(req.body);
  res.status(201).location('/orders/' + o.id).json(o);
});
app.delete('/orders/:id', async (req, res) => { await orders.remove(req.params.id); res.sendStatus(204); });` },
  { lv: 2, q: 'REST, GraphQL আর gRPC: কখন কোনটা?',
    eg: '**REST** হলো সেট মেনু: যা আছে তাই, দ্রুত আসে। **GraphQL** হলো বুফে: ঠিক যেটুকু চাও প্লেটে তোলো। **gRPC** হলো রান্নাঘরের ভেতরে রাঁধুনিদের সাংকেতিক কথা: খুব দ্রুত, বাইরের কেউ বোঝে না।',
    a: ['- **REST**: সহজ, HTTP cache চলে, সবাই বোঝে। Public API তে সেরা।',
      '- **GraphQL**: client ঠিক যা দরকার তাই চায়, এক request এ অনেক কিছু। অনেক রকম client আর জটিল UI তে ভালো। খরচ: cache কঠিন, N+1 query (DataLoader লাগে), ভারী query আটকানো।',
      '- **gRPC**: binary (Protobuf), খুব দ্রুত, type নিশ্চিত, streaming। সার্ভারের ভেতরের service গুলোর মধ্যে কথায় ভালো। ব্রাউজারে সরাসরি চলে না।',
      'এছাড়া tRPC: পুরো stack TypeScript হলে end-to-end type।'],
    code: `// একই স্ক্রিন: নাম আর শেষ ৩টা অর্ডার
// REST: দুইটা request, সাথে অনেক অদরকারি field
const user = await (await fetch('/users/42')).json();
const list = await (await fetch('/users/42/orders?limit=3')).json();

// GraphQL: একটা request, ঠিক যা লাগবে
const { data } = await (await fetch('/graphql', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ query: '{ user(id: 42) { name orders(first: 3) { id total } } }' }),
})).json();` },
  { lv: 2, q: 'API versioning কীভাবে করবে? Breaking change কীভাবে সামলাবে?',
    eg: 'রাস্তার নাম বদলালে পুরনো ঠিকানায় চিঠি আসতেই থাকে। ভদ্র উপায়: নতুন বোর্ড লাগাও, **পুরনোটাও কিছুদিন রাখো**, আর ডাকপিয়নকে জানাও কবে নামবে।',
    a: ['উপায়: URL এ (`/v2/users`), header এ, বা তারিখ দিয়ে version (Stripe এর মতো)।',
      'সবচেয়ে ভালো হলো breaking change যত কম সম্ভব: নতুন field যোগ করা চলে, মোছা বা মানে বদলানো চলে না। মুছতেই হলে: আগে বলে দাও এটা deprecated, কে কে ব্যবহার করছে দেখো, ইউজারদের জানাও, সময় দাও, তারপর সরাও।'],
    code: `app.get('/users/:id', async (req, res) => {
  const u = await users.find(req.params.id);
  res.set({
    Deprecation: '@1798761600',                          // এই তারিখ থেকে পুরনো
    Sunset: 'Wed, 30 Jun 2027 00:00:00 GMT',             // এই দিন বন্ধ হবে
  });
  metrics.count('old_name_field', { client: req.get('User-Agent') });   // কে এখনো ব্যবহার করছে?
  res.json({
    firstName: u.firstName, lastName: u.lastName,        // নতুন: যোগ করা নিরাপদ
    name: \`\${u.firstName} \${u.lastName}\`,                // পুরনো: এখনই মুছলে অনেকের app ভাঙবে
  });
});` },
  { lv: 1, link: 'sql-transaction', q: 'ACID কী?',
    eg: 'তোমার অ্যাকাউন্ট থেকে ৫০০ কাটা হলো, ঠিক তখন **বিদ্যুৎ গেলো**। বন্ধু পায়নি, তোমারও নেই। ACID থাকলে এমন হয় না: হয় দুটোই হবে, নয় কিছুই হয়নি।',
    a: ['Database transaction চারটা কথা দেয়:',
      '- **Atomicity**: পুরোটা হবে নয়তো কিছুই না। টাকা এক অ্যাকাউন্ট থেকে কাটা আর আরেকটায় যোগ, দুটোই।',
      '- **Consistency**: নিয়ম (constraint) কখনো ভাঙবে না',
      '- **Isolation**: একসাথে চলা transaction গুলো একে অপরকে অর্ধেক অবস্থায় দেখবে না (কতটা, সেটা isolation level ঠিক করে)',
      '- **Durability**: commit হলে বিদ্যুৎ গেলেও থাকবে'],
    code: `async function transfer(from, to, amount) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const { rowCount } = await c.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2 AND balance >= $1', [amount, from]);
    if (!rowCount) throw new Error('যথেষ্ট টাকা নেই');
    await c.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, to]);
    await c.query('COMMIT');                 // এখানে এলে তবেই সত্যি
  } catch (e) {
    await c.query('ROLLBACK');               // যেন কিছুই হয়নি
    throw e;
  } finally { c.release(); }
}` },
  { lv: 2, link: 'sql-normalize', q: 'Normalization কী? কখন denormalize করবে?',
    eg: '১০ জনের ডায়েরিতে রাফির ফোন নম্বর লেখা। বদলালে ৯ জায়গায় ঠিক করে **একটা ভুলে গেলে**। তাই এক ফোনবুকে রাখো। কিন্তু পুরনো বাজারের রসিদে আজকের দাম বসিও না, সেদিনেরটাই থাকবে।',
    a: ['Normalization মানে একই তথ্য এক জায়গায় রাখা, যাতে বদলালে সব জায়গায় মেলে। যেমন অর্ডারে customer এর নাম না রেখে `customer_id`।',
      'Denormalize করো যখন পড়া অনেক বেশি আর JOIN ধীর: যেমন post এর সাথে comment এর সংখ্যা রাখা, বা অর্ডারে সেই সময়ের দাম রাখা (এটা আসলে দরকারি, কারণ পরে দাম বদলাবে)। দাম: দুই জায়গা মেলানোর দায়িত্ব তোমার।'],
    code: `CREATE TABLE orders (
  id          BIGINT PRIMARY KEY,
  customer_id BIGINT NOT NULL REFERENCES customers(id)   -- নাম না, শুধু ঠিকানা
);
CREATE TABLE order_items (
  order_id   BIGINT REFERENCES orders(id),
  product_id BIGINT REFERENCES products(id),
  qty        INT NOT NULL,
  unit_price NUMERIC(10,2) NOT NULL                      -- ইচ্ছা করে কপি: সেদিনের দাম
);
-- পড়া খুব বেশি, তাই গুনে রাখা (মেলানোর দায়িত্ব এখন তোমার)
ALTER TABLE posts ADD COLUMN comment_count INT NOT NULL DEFAULT 0;`, lang: 'sql' },
  { lv: 2, q: 'Session-based আর token-based (JWT) auth এর পার্থক্য কী?',
    eg: '**Session**: জামা রাখার টোকেন, আসল জিনিস কাউন্টারে, টোকেন বাতিল করা এক মুহূর্তের কাজ। **JWT**: সই করা পাস, যে কেউ দেখেই বোঝে আসল, কিন্তু একবার দিলে **মেয়াদ পর্যন্ত ফেরত নেওয়া কঠিন**।',
    a: ['- **Session**: সার্ভার session জমা রাখে, ব্রাউজারে শুধু একটা id (cookie)। সাথে সাথে logout বা বাতিল করা যায়। কিন্তু সার্ভারে storage লাগে (Redis)।',
      '- **JWT**: সব তথ্য token এর ভেতরে, সই করা। সার্ভার কিছু জমা রাখে না, অনেক service নিজেই check করে নিতে পারে। কিন্তু মেয়াদের আগে বাতিল করা কঠিন, তাই মেয়াদ ছোট রাখো আর refresh token দাও।',
      'সাধারণ web app এ session cookie সহজ আর নিরাপদ। JWT এর জায়গা service থেকে service এ।'],
    code: `import { createHmac } from 'node:crypto';
const b64 = (x) => Buffer.from(x).toString('base64url');
const sign = (s) => createHmac('sha256', 'গোপন').update(s).digest('base64url');

const make = (data) => { const p = b64(JSON.stringify(data)); return p + '.' + sign(p); };  // JWT এর মূল বুদ্ধি
const check = (t) => { const [p, s] = t.split('.'); return s === sign(p) ? JSON.parse(Buffer.from(p, 'base64url')) : null; };

const token = make({ id: 7, role: 'user' });
console.log(check(token).role); // user

const forged = b64(JSON.stringify({ id: 7, role: 'admin' })) + '.' + token.split('.')[1];
console.log(check(forged)); // null
// নিজে লিখো না, আসল কাজে jose এর মতো লাইব্রেরি নাও` },
  { lv: 2, link: 'sql-n-plus-1', q: 'N+1 query সমস্যা কী?',
    eg: 'বাজারের তালিকায় ১০০টা জিনিস। প্রতিটার জন্য **আলাদা করে বাজারে গিয়ে** ফিরে আসছ। প্রতিটা যাওয়া ছোট, সব মিলিয়ে সারাদিন। একবার গিয়ে সব আনো।',
    a: ['একটা query তে ১০০টা post আনলে, তারপর প্রতিটার লেখক আনতে আরও ১০০টা query। মোট ১০১টা। ORM এ খুব সহজে হয়ে যায়, আর ডেটা বাড়লে app ধীর হয়ে যায়।',
      'সমাধান: JOIN, বা সব লেখক একবারে `WHERE id IN (...)` (ORM এ eager loading, GraphQL এ DataLoader)।'],
    code: `let queries = 0;
const db = {
  posts: async () => { queries++; return Array.from({ length: 100 }, (_, i) => ({ id: i, authorId: i % 10 })); },
  author: async (id) => { queries++; return { id }; },
  authors: async (ids) => { queries++; return ids.map((id) => ({ id })); },   // WHERE id IN (...)
};

for (const p of await db.posts()) p.author = await db.author(p.authorId);
console.log(queries); // 101

queries = 0;
const posts = await db.posts();
const byId = new Map((await db.authors([...new Set(posts.map((p) => p.authorId))])).map((a) => [a.id, a]));
posts.forEach((p) => { p.author = byId.get(p.authorId); });
console.log(queries); // 2` },
]);

QA.add('se', 'quality', [
  { lv: 1, q: 'Clean code বলতে কী বোঝো?',
    eg: 'রান্নাঘর পরিষ্কার কি না বোঝার উপায়: **একজন অতিথি** এসে চা বানাতে পারে কি না, তোমাকে না ডেকে। কোডের সেই অতিথি হলো ছয় মাস পরের তুমি।',
    a: ['এমন কোড যা অন্য কেউ (বা ৬ মাস পরের তুমি) সহজে পড়ে বুঝতে আর বদলাতে পারে।',
      '- নাম দেখেই যেন বোঝা যায় (`d` না, `daysSinceLogin`)',
      '- ছোট function, একটা কাজ',
      '- আগে বের হয়ে যাও (early return), গভীর nesting না',
      '- Comment এ “কেন” লেখো, “কী” কোড নিজেই বলবে',
      '- Magic number এর নাম দাও',
      '- টিমের formatter আর linter মানো, যাতে style নিয়ে তর্ক না হয়'],
    code: `// আগে
function chk(d, u) { if (u) { if (u.a) { if (d > 30) { return true; } else { return false; } } } return false; }

// পরে: পড়লেই গল্পটা বোঝা যায়
const INACTIVE_AFTER_DAYS = 30;

function shouldSendReminder(user, daysSinceLogin) {
  if (!user?.isActive) return false;
  return daysSinceLogin > INACTIVE_AFTER_DAYS;   // ৩০: marketing টিমের ঠিক করা, অক্টোবর ২০২৬
}` },
  { lv: 2, q: 'ভালো code review কীভাবে করো? কী দেখো?',
    eg: 'বন্ধুর জামায় দাগ। চেঁচিয়ে বললে সে আর কখনো জিজ্ঞেস করবে না। কানে কানে বললে **দাগও যায়, বন্ধুত্বও থাকে**।',
    a: ['- আগে বড় জিনিস: আসল সমস্যা সমাধান হলো তো? নকশা ঠিক? সিকিউরিটি, ডেটা হারানো, পারফরম্যান্স',
      '- তারপর: edge case, error handling, টেস্ট আছে কিনা',
      '- শেষে ছোট জিনিস, “nit:” দিয়ে চিহ্নিত করে',
      'কথা বলার ধরন: ভুল কোডের, মানুষটার না। আদেশ না দিয়ে প্রশ্ন (“এখানে null এলে কী হবে?”)। ভালো জিনিসের প্রশংসা। দ্রুত review দাও, আটকে রেখো না। আর PR ছোট রাখতে উৎসাহ দাও।'],
    ex: ['**একই সমস্যা, দুইভাবে লেখা।**',
      'দুর্বল: “এটা ভুল। ঠিক করো।”',
      'ভালো: “`items` খালি এলে এখানে `items[0].price` ভেঙে যাবে মনে হচ্ছে। নতুন ইউজারের কার্ট তো খালিই থাকে। উপরে `if (!items.length) return 0` দিলে কেমন হয়?”',
      'ছোট কথা: “nit: `data` এর বদলে `orders` নাম দিলে পড়তে সহজ লাগতো। না করলেও আটকাবো না।”',
      'আর প্রশংসা: “এই edge case টা টেস্টে রেখেছ দেখে ভালো লাগলো, আমি হলে ভুলে যেতাম।”'] },
  { lv: 2, q: 'TDD কী? সবসময় কি করা উচিত?',
    eg: 'আগে **গোলপোস্ট** বসাও, তারপর শট নাও। শট নেওয়ার পর যেখানে বল গেলো সেখানে গোলপোস্ট বসালে সবসময় গোল, কিন্তু খেলা শেখা হয় না।',
    a: ['Red, Green, Refactor: আগে fail করা টেস্ট লেখো, তারপর সবচেয়ে কম কোড দিয়ে pass করাও, তারপর পরিষ্কার করো।',
      'লাভ: পরিষ্কার interface, সবসময় টেস্ট থাকে, ভয় ছাড়া refactor। বিশেষ করে বাগ ঠিক করতে খুব ভালো: আগে বাগটা টেস্টে ধরো।',
      'সবসময় না: UI নিয়ে পরীক্ষা বা prototype এর সময় আগে টেস্ট লেখা ধীর করে। সৎ উত্তর: যেখানে logic বেশি সেখানে TDD, বাকিগুলোতে পরে টেস্ট।'],
    code: `import assert from 'node:assert';

// ১. Red: বাগটা আগে টেস্টে ধরি (কাস্টমার বলেছে: ছাড় ১০০% এর বেশি দিলে দাম মাইনাস!)
const test = (price) => { assert.equal(price(200, 50), 100); assert.equal(price(200, 150), 0); };

const before = (p, off) => p - (p * off) / 100;
try { test(before); } catch (e) { console.log('Red:', e.actual); } // Red: -100

// ২. Green: সবচেয়ে কম কোডে
const after = (p, off) => Math.max(0, p - (p * off) / 100);
test(after); console.log('Green'); // Green
// ৩. Refactor: এখন নাম আর গঠন গুছাও, ভাঙলে টেস্টই বলবে` },
  { lv: 2, q: 'Refactoring কী? কীভাবে নিরাপদে করবে?',
    eg: 'চলন্ত দোকান সাজানো: কাস্টমার যেন টের না পায়। একটা তাক সরাও, দেখো সব ঠিক আছে, তারপর পরেরটা। **দোকান বন্ধ করে** সব একসাথে উল্টে ফেললে কবে খুলবে কেউ জানে না।',
    a: ['বাইরে থেকে সব আগের মতোই চলবে, শুধু ভেতরের কোডটা গুছিয়ে নেওয়া। Feature যোগ আর refactor একই commit এ মিশিও না।',
      '- আগে টেস্ট লেখো, যাতে এখন যা চলছে সেটা ভাঙলে ধরা পড়ে',
      '- ছোট ছোট ধাপ, প্রতিটার পর টেস্ট',
      '- IDE এর automatic refactor (rename, extract) ব্যবহার করো',
      '- বড় পরিবর্তনে Strangler Fig: নতুনটা পাশে বানাও, ধীরে ধীরে পুরনো থেকে সরাও'],
    code: `import assert from 'node:assert';

const old = (o) => { let t = 0; for (let i = 0; i < o.length; i++) { t = t + o[i].p * o[i].q; } if (t > 1000) { t = t - t * 0.1; } return t; };

// ১. আগে এখনকার আচরণ আটকাও, ঠিক-ভুল যাই হোক
const cases = [[], [{ p: 100, q: 2 }], [{ p: 600, q: 2 }]];

// ২. নতুন গঠন
const subtotal = (items) => items.reduce((s, x) => s + x.p * x.q, 0);
const bulkDiscount = (sum) => (sum > 1000 ? sum * 0.1 : 0);
const total = (items) => subtotal(items) - bulkDiscount(subtotal(items));

// ৩. হুবহু মেলে?
cases.forEach((c) => assert.equal(total(c), old(c)));
console.log('আচরণ একই'); // আচরণ একই` },
  { lv: 1, q: 'Unit, integration আর E2E টেস্টের পার্থক্য কী? Mock কখন ব্যবহার করবে?',
    eg: 'ফায়ার ড্রিলে **সত্যিকারের আগুন** লাগাও না (mock), কিন্তু দরজা, সিঁড়ি আর মানুষ আসল থাকে। সবকিছুই নকল হলে ড্রিল থেকে কিছু জানা যায় না।',
    a: ['- **Unit**: একটা ছোট অংশ একা। দ্রুত, কিন্তু অংশগুলো জোড়া লাগলে কাজ করবে কিনা বলে না।',
      '- **Integration**: কয়েকটা অংশ একসাথে, যেমন API + আসল test DB',
      '- **E2E**: পুরো সিস্টেম, ইউজারের মতো',
      'Mock করো শুধু যা তোমার সিস্টেমের বাইরে: বাইরের API, সময়, এলোমেলো সংখ্যা, টাকা কাটা। নিজের ভেতরের সব কিছু mock করলে টেস্ট শুধু implementation কে আবার বলে, refactor করলেই ভাঙে।'],
    code: `test('পেমেন্ট না হলে অর্ডার paid হয় না', async () => {
  const bank = { charge: vi.fn().mockRejectedValue(new Error('declined')) };   // বাইরের জগৎ: নকল
  const app = createApp({ bank, db: testDb });                                  // DB আর নিজের কোড: আসল

  const res = await request(app).post('/orders').send({ item: 'বই', price: 300 });

  expect(res.status).toBe(402);
  expect((await testDb.orders.first()).status).toBe('failed');   // ফল দেখি, ভেতরে কে কাকে call করলো তা না
});` },
]);

QA.add('se', 'delivery', [
  { lv: 1, link: 'fe-merge-rebase', q: 'Git merge আর rebase এর পার্থক্য কী?',
    eg: '**Merge**: দুই নদী এক জায়গায় মিললো, মানচিত্রে দুটোই দেখা যায়। **Rebase**: তোমার নদীটা তুলে মূল নদীর **মাথায় বসিয়ে দিলে**, যেন শুরু থেকেই ওখানে ছিল।',
    a: ['- **Merge**: দুই branch জুড়ে একটা merge commit বানায়। ইতিহাস যেমন ঘটেছিল তেমন থাকে।',
      '- **Rebase**: তোমার commit গুলো অন্য branch এর মাথায় নতুন করে বসায়। ইতিহাস সোজা লাইন হয়।',
      'নিয়ম: নিজের local branch পরিষ্কার করতে rebase চলে। যে branch অন্যরা ব্যবহার করছে (push করা shared branch) সেটা rebase করো না, কারণ commit এর পরিচয় বদলে যায়।'],
    code: `# আমার শাখা পুরনো main থেকে শুরু, এখন তাজা করবো
git switch my-feature
git fetch origin
git rebase origin/main          # আমার commit গুলো নতুন main এর উপর আবার বসলো
git push --force-with-lease     # নিজের শাখা, তাই চলে। অন্য কেউ push করে থাকলে আটকে দেবে

# main এ নেওয়ার সময়
git switch main
git merge --no-ff my-feature    # কোন feature কবে ঢুকলো, ইতিহাসে থাকলো` },
  { lv: 2, q: 'Trunk-based development আর Git Flow এর পার্থক্য কী?',
    eg: 'দুজন মিলে উপন্যাস লিখছ। প্রতিদিন সন্ধ্যায় পাতা মেলাও (**trunk-based**), নাকি তিন মাস আলাদা লিখে **শেষে জোড়া** দাও? তিন মাস পর দেখবে একজন নায়ককে মেরে ফেলেছে, আরেকজন তার বিয়ে দিয়েছে।',
    a: ['- **Git Flow**: develop, release, hotfix সহ অনেকদিন চলা কয়েকটা branch। নির্দিষ্ট release তারিখের সফটওয়্যারে চলে, কিন্তু merge এর ঝামেলা বেশি।',
      '- **Trunk-based**: সবাই ছোট branch থেকে দিনে অন্তত একবার main এ merge করে। অসম্পূর্ণ feature feature flag এর পেছনে লুকানো। দ্রুত আর ঘন ঘন deploy এর জন্য এখন বেশিরভাগ টিম এটাই নেয়।'],
    code: `// আধা তৈরি feature ও রোজ main এ যায়, শুধু পর্দার আড়ালে
function Checkout({ user }) {
  return flags.isOn('new-checkout', user) ? <NewCheckout /> : <OldCheckout />;
}
// সোমবার: flag বন্ধ, নকশার অংশ merge
// মঙ্গলবার: flag বন্ধ, API জোড়া merge
// বৃহস্পতিবার: শুধু আমাদের টিমের জন্য চালু
// পরের সপ্তাহ: সবার জন্য, তারপর OldCheckout আর flag দুটোই মোছো` },
  { lv: 1, link: 'fe-cicd', q: 'CI আর CD এর পার্থক্য কী?',
    eg: '**CI**: রান্নার প্রতি ধাপে চেখে দেখা। **Delivery**: খাবার প্লেটে সাজানো, শুধু তোমার “দাও” বলার অপেক্ষা। **Deployment**: চেখে ঠিক লাগলেই **সোজা টেবিলে**, কেউ বলার দরকার নেই।',
    a: ['- **Continuous Integration**: প্রতিটা push এ নিজে থেকে build আর টেস্ট। সমস্যা তাড়াতাড়ি ধরা পড়ে।',
      '- **Continuous Delivery**: main সবসময় release যোগ্য, এক click এ প্রোডাকশন',
      '- **Continuous Deployment**: টেস্ট pass করলে মানুষ ছাড়াই প্রোডাকশন'],
    code: `on: { push: { branches: [main] } }
jobs:
  ci:                                  # Continuous Integration
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm ci && npm test && npm run build
  deploy:
    needs: ci
    runs-on: ubuntu-latest
    environment: production            # এতে "অনুমোদন লাগবে" দিলে Delivery, না দিলে Deployment
    steps:
      - uses: actions/checkout@v5
      - run: ./deploy.sh` },
  { lv: 2, q: 'Blue-green, canary আর feature flag deploy এর পার্থক্য কী?',
    eg: 'নতুন মসলা: পুরো হাঁড়ি বদলে দিয়ে ঝোল পুরনোটা পাশে রাখো (**blue-green**), আগে **এক চামচ** চাখাও (canary), নাকি মিশিয়ে রেখে ঢাকনা বন্ধ রাখো, পরে খুলবে (feature flag)।',
    a: ['- **Blue-green**: দুইটা পুরো environment। নতুনটা (green) তৈরি করে traffic একবারে সরাও, সমস্যা হলে সাথে সাথে পুরনোটায় ফেরো।',
      '- **Canary**: প্রথমে ১–৫% ইউজারকে নতুন version, metric ঠিক থাকলে ধীরে ধীরে বাড়াও',
      '- **Feature flag**: কোড deploy হয়ে গেছে কিন্তু বন্ধ, চাইলে নির্দিষ্ট ইউজারের জন্য চালু। Deploy আর release আলাদা হয়ে যায়।',
      'সাবধান: পুরনো flag গুলো মুছে ফেলো, নইলে কোড জটিল হয়।'],
    code: `const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) % 100; };

// একই ইউজার সবসময় একই দলে, আর শতাংশ বাড়ালে পুরনোরা বাদ পড়ে না
const isOn = (flag, userId, percent) => hash(flag + ':' + userId) < percent;

const users = Array.from({ length: 10000 }, (_, i) => 'u' + i);
const at5 = users.filter((u) => isOn('new-pay', u, 5));
const at25 = users.filter((u) => isOn('new-pay', u, 25));

console.log(at5.length > 300 && at5.length < 700); // true
console.log(at5.every((u) => at25.includes(u))); // true
// সমস্যা দেখলে percent = 0, নতুন deploy ছাড়াই বন্ধ` },
  { lv: 2, q: 'DORA metrics কী?',
    eg: 'রেস্টুরেন্ট ভালো চলছে কি না: কত ঘন ঘন খাবার বেরোয়, অর্ডার থেকে টেবিল কতক্ষণ, কয়টা **ফেরত আসে**, আর ফেরত এলে কত দ্রুত ঠিক করে দাও। প্রথম দুইটা গতি, শেষ দুইটা মান।',
    a: ['একটা টিম কত ভালোভাবে সফটওয়্যার দেয়, তার চারটা মাপ:',
      '- **Deployment frequency**: কত ঘন ঘন deploy',
      '- **Lead time for changes**: commit থেকে প্রোডাকশন পর্যন্ত সময়',
      '- **Change failure rate**: কত % deploy এ সমস্যা হয়',
      '- **Time to restore**: সমস্যা হলে ঠিক করতে কত সময়',
      'গবেষণায় দেখা গেছে দ্রুত আর স্থির, দুটো একসাথে সম্ভব। ছোট আর ঘন ঘন deploy ই নিরাপদ।'],
    code: `const deploys = [                     // এক সপ্তাহ, সময় ঘণ্টায়
  { commitAt: 0, liveAt: 4 },
  { commitAt: 20, liveAt: 26 },
  { commitAt: 50, liveAt: 52, brokeFor: 1 },
  { commitAt: 90, liveAt: 98 },
];
const median = (a) => { const s = a.toSorted((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const bad = deploys.filter((d) => d.brokeFor);

console.log('deploy/সপ্তাহ', deploys.length); // deploy/সপ্তাহ 4
console.log('lead time', median(deploys.map((d) => d.liveAt - d.commitAt)), 'ঘণ্টা'); // lead time 5 ঘণ্টা
console.log('fail', (bad.length / deploys.length) * 100 + '%'); // fail 25%
console.log('ঠিক হতে', median(bad.map((d) => d.brokeFor)), 'ঘণ্টা'); // ঠিক হতে 1 ঘণ্টা` },
  { lv: 2, link: 'fe-git-undo', q: 'প্রোডাকশনে ভুল কোড চলে গেছে। কী করবে?',
    eg: 'ঘরে পানি ঢুকছে। আগে **কল বন্ধ করো**, তারপর ভাবো পাইপ কেন ফাটলো। ভেজা মেঝেতে দাঁড়িয়ে মিস্ত্রির সাথে তর্ক কোরো না।',
    a: ['- প্রথম কাজ ক্ষতি থামানো, কারণ খোঁজা পরে: rollback বা feature flag বন্ধ',
      '- টিম আর দরকার হলে ইউজারদের জানাও',
      '- Shared branch এ `git revert` (ইতিহাস মোছে না), `reset --hard` না',
      '- ঠিক হলে blameless postmortem: কী হলো, কেন ধরা পড়লো না, কী বদলাবো (টেস্ট, alert, প্রসেস)'],
    code: `# ১. কল বন্ধ: আগের version, অথবা feature flag বন্ধ
kubectl rollout undo deployment/web

# ২. কোডেও উল্টাও, ইতিহাস না মুছে
git revert <খারাপ-commit> --no-edit
git push origin main

# যা করবে না: git reset --hard && git push --force   (অন্যদের কাজ মুছে যাবে)

# ৩. টিমকে: "১৪:০৫ থেকে checkout ভাঙা ছিল, ১৪:১২ তে আগের version এ ফিরেছি।
#    কারণ খুঁজছি, ১৫:০০ তে আবার জানাবো।"` },
]);

QA.add('se', 'process', [
  { lv: 1, q: 'Agile আর Scrum কী? Scrum এর অনুষ্ঠানগুলো কী কী?',
    eg: 'ঢাকা থেকে কক্সবাজার চোখ বন্ধ করে টানা চালানো, আর **প্রতি ঘণ্টায় থেমে মানচিত্র দেখা**। দ্বিতীয়টায় ভুল পথে গেলে এক ঘণ্টা নষ্ট, প্রথমটায় পুরো দিন।',
    a: ['Agile হলো ছোট ছোট ধাপে কাজ দেওয়া, তাড়াতাড়ি feedback নেওয়া আর দরকার হলে পথ বদলানো। Scrum হলো সেটা করার একটা চেনা নিয়ম:',
      '- **Sprint**: ১–২ সপ্তাহের একেকটা রাউন্ড',
      '- **Planning**: এই sprint এ কী করবো',
      '- **Daily standup**: ১৫ মিনিট, কী করলাম, কী করবো, কোথায় আটকে আছি',
      '- **Review**: যা বানালাম তা দেখানো',
      '- **Retrospective**: প্রসেস কীভাবে ভালো করবো',
      'Kanban আরেকটা পথ: sprint নেই, একসাথে কতগুলো কাজ চলবে তার সীমা।'],
    ex: ['**ভালো standup, ৩০ সেকেন্ড:** “কাল কার্টের API জুড়েছি। আজ ছাড়ের হিসাব করবো। আটকে আছি: test কার্ডের নম্বর লাগবে, সুমনা, সভার পরে দুই মিনিট?”',
      '**খারাপ standup:** “কাল কাজ করেছি, আজও করবো।” অথবা দশ মিনিট ধরে একটা বাগের পুরো ইতিহাস।',
      '**কাজের retro:** “Review এ গড়ে দুই দিন যাচ্ছে।” সিদ্ধান্ত একটাই: “আগামী sprint এ PR ৩০০ লাইনের বেশি না।” পরের retro তে দেখা হবে কাজ হলো কি না।'] },
  { lv: 2, q: 'কোনো কাজে কত সময় লাগবে, কীভাবে estimate করো?',
    eg: '“এয়ারপোর্ট কতক্ষণ?” কেউ বলে না “৪৭ মিনিট”। বলে “**৪০ মিনিট থেকে দেড় ঘণ্টা**, জ্যাম দেখে”। কাজের সময়ও তাই বলো, জ্যামটা কোথায় হতে পারে সেটা সহ।',
    a: ['- কাজটা ছোট ছোট টুকরো করো, প্রতিটা এক দিনের মতো',
      '- অজানা জিনিস আগে খুঁজে বের করো, দরকার হলে ছোট একটা spike (পরীক্ষা)',
      '- টেস্ট, review, deploy আর অপ্রত্যাশিত সমস্যার সময় যোগ করো',
      '- একটা সংখ্যা না, কত থেকে কত লাগতে পারে আর কতটা নিশ্চিত, সেটা বলো: “৩–৫ দিন, API তৈরি থাকলে”',
      '- দেরি হবে বুঝলে সাথে সাথে জানাও, শেষ দিনে না'],
    code: `// তিনটা সংখ্যা: সব ভালো গেলে, সাধারণত, সব খারাপ গেলে (দিনে)
const parts = [
  { name: 'UI', best: 1, usual: 2, worst: 3 },
  { name: 'পেমেন্ট API', best: 1, usual: 3, worst: 11 },   // অজানা, আগে spike করো
  { name: 'টেস্ট ও review', best: 1, usual: 1, worst: 3 },
];
const mean = (p) => (p.best + 4 * p.usual + p.worst) / 6;
const sd = (p) => (p.worst - p.best) / 6;

const m = parts.reduce((s, p) => s + mean(p), 0);
const s = Math.sqrt(parts.reduce((a, p) => a + sd(p) ** 2, 0));
console.log(\`\${m.toFixed(1)} দিন, নিরাপদে বললে \${Math.ceil(m + 2 * s)}\`); // 7.3 দিন, নিরাপদে বললে 11` },
  { lv: 2, q: 'Blameless postmortem কী? কেন দোষ খোঁজা হয় না?',
    eg: 'প্লেন দুর্ঘটনার পর তদন্তকারীরা জিজ্ঞেস করেন না “কোন পাইলট বোকা?” জিজ্ঞেস করেন “**ভুল বোতামটা চাপা এত সহজ ছিল কেন?**” এজন্যই আকাশপথ এত নিরাপদ।',
    a: ['বড় সমস্যার পর লেখা একটা বিশ্লেষণ: কখন কী হলো, কত ক্ষতি হলো, আসল কারণ কী, কী ভালো গেলো, আর কী বদলাবো (কে করবে, কবের মধ্যে)।',
      'দোষ খুঁজলে মানুষ সত্য লুকায়। আর প্রায় সব সময় সমস্যাটা প্রসেস বা সিস্টেমের ফাঁক: “একজন মানুষ ভুল করতে পারলো কেন, আর কেন ধরা পড়লো না?”'],
    ex: ['**ছোট্ট নমুনা।** **কী হলো:** মঙ্গলবার ১৪:০৫ থেকে ১৪:৫০ পর্যন্ত checkout বন্ধ, প্রায় ৩০০ অর্ডার হারিয়েছি।',
      '**কেন?** Migration এ একটা column মুছে গেছে। **কেন কোড ভাঙলো?** পুরনো version তখনও column টা পড়ছিল। **কেন ধরা পড়েনি?** Staging এ দুই version একসাথে চালিয়ে দেখা হয় না। **কেন ৪৫ মিনিট লাগলো?** Alert ছিল CPU তে, অর্ডারের সংখ্যায় না।',
      '**কী বদলাবো:** column মোছা এখন থেকে দুই ধাপে (রাশেদ, শুক্রবার)। “৫ মিনিটে শূন্য অর্ডার” alert (মিতু, বুধবার)। লেখায় কোথাও “অমুকের ভুলে” নেই।'] },
  { lv: 2, q: 'ADR (Architecture Decision Record) কী?',
    eg: 'পুরনো বাড়ির এক দেয়াল অদ্ভুত জায়গায়। ভাঙার আগে জানা দরকার ওটা **ছাদ ধরে রেখেছে** কি না। যিনি বানিয়েছেন তিনি নেই। একটা চিরকুট রেখে গেলে কত ভালো হতো।',
    a: ['একটা বড় কোনো technical সিদ্ধান্ত নিলে এক পাতায় লিখে রাখা: তখন অবস্থা কী ছিল, কী কী উপায় ভেবেছিলে, কোনটা নিলে আর কেন, আর তাতে কী হবে।',
      'এক বছর পর নতুন কেউ “এটা এভাবে কেন?” জিজ্ঞেস করলে উত্তর লেখা থাকে। codebase এর ভেতরেই markdown এ রাখো।'],
    code: `# ADR 007: সার্চে Elasticsearch না, Postgres

অবস্থা: গৃহীত, ১২ জানুয়ারি ২০২৭

## প্রেক্ষাপট
৮০ হাজার পণ্যে খোঁজা লাগবে। টিমে ৩ জন, আলাদা infra দেখার কেউ নেই।

## সিদ্ধান্ত
Postgres এর full-text search আর pg_trgm।

## যা ভেবেছিলাম
- Elasticsearch: খোঁজা আরও ভালো, কিন্তু আরেকটা সার্ভার আর ডেটা মেলানোর কাজ
- Algolia: দ্রুত শুরু, কিন্তু খরচ বাড়বে

## ফল
বানান ভুলে মিল একটু দুর্বল। ১০ লাখ পণ্য পার হলে আবার ভাববো।` },
  { lv: 2, q: 'Senior ইঞ্জিনিয়ার আর Mid লেভেলের পার্থক্য কী?',
    eg: 'Mid রাঁধুনি রেসিপি দিলে চমৎকার রাঁধে। Senior কে বলো “**২০ জন আসবে, দুইজনের অ্যালার্জি**, বাজেট কম”। সে মেনু বানায়, বাজার করায়, আর রান্নাঘরে কে কী করবে ঠিক করে দেয়।',
    a: ['- **কত বড় করে দেখে**: শুধু নিজের task না, পুরো feature বা সিস্টেম, আর অন্য টিমের কী হবে সেটাও',
      '- **ঘোলাটে কাজ**: কী করতে হবে পরিষ্কার না থাকলেও সেটাকে গুছিয়ে plan বানিয়ে ফেলে',
      '- **Tradeoff**: “সেরা” না, “এই অবস্থায় ঠিক” সমাধান বাছে, আর কারণ বলতে পারে',
      '- **অন্যদের বড় করা**: mentoring, review, ডকুমেন্টেশন',
      '- **দায়িত্ব**: প্রোডাকশনে কী হচ্ছে তার খোঁজ রাখে, শুধু merge করে চলে যায় না'],
    ex: ['**একই ticket, “Export বাটন যোগ করো”।**',
      'Mid: দুই দিনে সুন্দর একটা বাটন বানালো, টেস্ট সহ।',
      'Senior: আগে জিজ্ঞেস করলো “কারা export করবে, কেন?” জানা গেলো হিসাব বিভাগ প্রতি সোমবার একই report নামায়। প্রস্তাব দিলো: সোমবার সকালে report টা নিজে থেকেই ইমেইলে যাক। একদিনের কাজ, বাটনই লাগলো না। আর ১ লাখ row এ export করলে সার্ভার আটকাতো, সেটাও আগেই জানালো।'] },
]);

QA.add('se', 'cs', [
  { lv: 1, q: 'Process আর thread এর পার্থক্য কী?',
    eg: '**Process** হলো আলাদা আলাদা বাড়ি: এক বাড়িতে আগুন লাগলে পাশেরটা টেকে। **Thread** হলো এক বাড়ির মানুষ: একই ফ্রিজ, তাই ভাগাভাগি সহজ, আবার শেষ মিষ্টিটা নিয়ে ঝগড়াও।',
    a: ['- **Process**: চালু থাকা একটা প্রোগ্রাম, নিজের আলাদা memory। একটা ভাঙলে অন্যটা টিকে থাকে।',
      '- **Thread**: process এর ভেতরে আলাদা করে চলা একটা কাজ। একই process এর thread গুলো একই memory ব্যবহার করে, তাই দ্রুত কথা বলে, কিন্তু একসাথে একই ডেটা বদলালে race condition হয়।',
      'ব্রাউজারে প্রতিটা tab সাধারণত আলাদা process, আর JavaScript একটা thread এ চলে (Worker ছাড়া)।'],
    code: `import { Worker } from 'node:worker_threads';

const box = new Int32Array(new SharedArrayBuffer(4));       // এক বাড়ির ফ্রিজ
const code = \`
  const { workerData } = require('worker_threads');
  for (let i = 0; i < 1000; i++) Atomics.add(workerData, 0, 1);\`;

const run = () => new Promise((r) => new Worker(code, { eval: true, workerData: box }).on('exit', r));
await Promise.all([run(), run()]);
console.log(box[0]); // 2000
// Atomics ছাড়া box[0]++ লিখলে মাঝে মাঝে কম আসতো। আলাদা process হলে box দেখতেই পেতো না` },
  { lv: 2, q: 'Race condition আর deadlock কী?',
    eg: 'ফ্রিজে একটা মিষ্টি। দুজনেই উঁকি দিয়ে দেখলো “আছে”, দুজনেই প্লেট আনতে গেলো (**race**)। আর deadlock: সরু গলিতে মুখোমুখি দুজন, দুজনেই বলছে “**আপনি আগে সরুন**”।',
    a: ['- **Race condition**: ফল নির্ভর করে কে আগে চলবে তার উপর। যেমন দুজন একসাথে ব্যালান্স ১০০ পড়লো, দুজনেই ৫০ তুললো, শেষে ৫০ লেখা হলো, কিন্তু হওয়ার কথা ০। সমাধান: lock, atomic operation, DB transaction।',
      '- **Deadlock**: A অপেক্ষা করছে B এর জন্য, B অপেক্ষা করছে A এর জন্য, কেউ আর এগোয় না। সমাধান: সবাই একই ক্রমে lock নেবে, আর timeout।',
      'JavaScript একটা thread এ চললেও `await` এর মাঝে race হয়, যেমন দুইটা fetch এর উত্তর উল্টো ক্রমে আসা।'], link: 'fe-abort-race',
    code: `let balance = 100;
const sleep = () => new Promise((r) => setTimeout(r, 5));

const withdraw = async (n) => { const b = balance; await sleep(); balance = b - n; };   // পড়া আর লেখার মাঝে ফাঁক
await Promise.all([withdraw(50), withdraw(50)]);
console.log(balance); // 50

balance = 100;
let last = Promise.resolve();
const safe = (n) => (last = last.then(() => withdraw(n)));     // লাইনে দাঁড়াও, একজন করে
await Promise.all([safe(50), safe(50)]);
console.log(balance); // 0` },
  { lv: 2, q: 'Concurrency আর parallelism এর পার্থক্য কী?',
    eg: 'এক রাঁধুনি ভাত বসিয়ে, ফুটতে ফুটতে সবজি কাটছে: **concurrency**। তিন রাঁধুনি একসাথে তিনটা সবজি কাটছে: **parallelism**। ভাত ফোটার অপেক্ষায় দ্বিতীয় রাঁধুনি লাগে না, সবজি কাটায় লাগে।',
    a: ['- **Concurrency**: অনেকগুলো কাজ একই সময়ে এগোচ্ছে, কিন্তু পালা করে। এক রাঁধুনি তিনটা চুলা সামলাচ্ছে। JavaScript এর event loop এটাই।',
      '- **Parallelism**: আসলেই একই মুহূর্তে একাধিক কাজ, আলাদা CPU core এ। তিনজন রাঁধুনি।',
      'I/O ভারী কাজে (network, DB) concurrency যথেষ্ট। CPU ভারী কাজে parallelism লাগে (Worker, আলাদা process)।'],
    code: `const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const burn = (ms) => { const end = performance.now() + ms; while (performance.now() < end); };
const time = async (f) => { const t = performance.now(); await f(); return performance.now() - t; };

// অপেক্ষার কাজ: এক thread এই একসাথে হয়
const io = await time(() => Promise.all([wait(100), wait(100), wait(100)]));
console.log(io < 200); // true

// হিসাবের কাজ: Promise.all দিলেও একটার পর একটা, এখানে Worker লাগবে
const cpu = await time(() => Promise.all([1, 2, 3].map(async () => burn(100))));
console.log(cpu >= 300); // true` },
  { lv: 1, q: 'Stack আর heap memory এর পার্থক্য কী?',
    eg: '**Stack** হলো টেবিলে প্লেটের উপর প্লেট: উপরেরটা উঠলেই জায়গা পরিষ্কার। **Heap** হলো গুদাম: বড়, কিন্তু কোন জিনিস আর লাগবে না তা দেখতে মাঝে মাঝে ঝাড়ুদার আসে।',
    a: ['- **Stack**: function call আর ছোট local variable। দ্রুত, নিজে থেকে পরিষ্কার হয় function শেষ হলে। সীমিত, বেশি গভীর recursion এ stack overflow।',
      '- **Heap**: object আর যেগুলো function শেষেও টিকে থাকে। বড়, garbage collector পরিষ্কার করে।'], link: 'fe-call-stack',
    code: `const depth = (n) => (n === 0 ? 0 : 1 + depth(n - 1));
console.log(depth(1000)); // 1000
try { depth(1e6); } catch (e) { console.log(e.name); } // RangeError

// নিজের stack টা heap এ রাখলে গভীরতার ভয় নেই
const depthSafe = (n) => { const todo = [n]; let d = 0; while (todo.length) { const x = todo.pop(); if (x > 0) { d++; todo.push(x - 1); } } return d; };
console.log(depthSafe(1e6)); // 1000000` },
  { lv: 2, q: 'TCP আর UDP এর পার্থক্য কী?',
    eg: '**TCP**: রেজিস্ট্রি চিঠি, সই নেয়, হারালে আবার পাঠায়। **UDP**: রেডিওর ধারাভাষ্য, একটা শব্দ কেটে গেলে ভাষ্যকার **থেমে আবার বলেন না**, কারণ খেলা এগিয়ে গেছে।',
    a: ['- **TCP**: connection করে, সব packet ক্রমে আর নিশ্চিতভাবে পৌঁছায় (হারালে আবার পাঠায়)। Web, ইমেইল, ফাইল।',
      '- **UDP**: connection নেই, পৌঁছালো কি না তার গ্যারান্টি নেই, কিন্তু দ্রুত। ভিডিও কল, গেম, DNS, যেখানে দেরিতে আসা পুরনো ডেটার চেয়ে হারানোই ভালো।',
      'HTTP/3 এর QUIC চলে UDP দিয়ে, কিন্তু হারানো packet আবার পাঠানোর কাজটা নিজেই করে। তাতে TCP এর কিছু ঝামেলা থাকে না।'],
    code: `import net from 'node:net';
import dgram from 'node:dgram';

// UDP: কেউ শুনছে না, তবু পাঠানো "সফল"
const u = dgram.createSocket('udp4');
const err = await new Promise((r) => u.send('হ্যালো?', 45999, '127.0.0.1', r));
console.log('UDP', err ?? 'পাঠিয়ে দিলাম, পৌঁছালো কি না জানি না'); // UDP পাঠিয়ে দিলাম, পৌঁছালো কি না জানি না
u.close();

// TCP: আগে "আছেন?" জিজ্ঞেস করে
const msg = await new Promise((r) => net.connect(45999, '127.0.0.1').on('error', (e) => r(e.code)));
console.log('TCP', msg); // TCP ECONNREFUSED` },
  { lv: 1, q: 'Big-O বাস্তব কাজে কোথায় লাগে?',
    eg: '১০ জনের দাওয়াতে যেভাবে খুশি রাঁধো। ১০ হাজার জনের বিয়েতে **পদ্ধতিটাই** আসল। Big-O বলে দেয় কোন পদ্ধতি বিয়েবাড়িতে ভেঙে পড়বে।',
    a: ['ডেটা বাড়লে কোড কতটা ধীর হবে তা আগেই বোঝা। ১০০ item এ সব কোডই দ্রুত, ১০ লাখে পার্থক্য বোঝা যায়।',
      '- loop এর ভেতরে `array.includes` বা `find` মানে O(n²)। Set বা Map দিলে O(n)।',
      '- তালিকা sort করে খোঁজা, বা DB তে index',
      '- কিন্তু ছোট ডেটায় পড়তে সহজ কোডই ভালো। আগে মাপো, তারপর optimize।'], link: 'two-sum',
    code: `const n = 20000;
const all = Array.from({ length: n }, (_, i) => i), banned = all.filter((x) => x % 2);
const time = (f) => { const t = performance.now(); f(); return performance.now() - t; };

const slow = time(() => all.filter((x) => !banned.includes(x)));      // প্রতি x এ পুরো তালিকা ঘাঁটা: O(n²)
const set = new Set(banned);
const fast = time(() => all.filter((x) => !set.has(x)));               // সোজা দেখা: O(n)

console.log(slow > fast * 5); // true
// এক শব্দের বদল (includes থেকে Set.has), ডেটা যত বাড়ে তফাত তত বড়` },
]);
