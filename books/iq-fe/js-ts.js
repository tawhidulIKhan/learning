/* Frontend Interview 2027: JavaScript, আধুনিক JavaScript, TypeScript */
QA.add('iq-fe', 'js', [
  { lv: 1, link: 'fe-closure', q: 'Closure কী? একটা বাস্তব উদাহরণ দাও।',
    eg: 'একটা ফাংশন বাড়ি ছাড়ার সময় দরকারি জিনিস **ব্যাগে** ভরে নেয়। বাড়ি (বাইরের function) ভেঙে গেলেও ব্যাগ তার কাঁধেই থাকে, আর যখনই ডাকো সে ব্যাগ খুলে দেখে।',
    a: ['ধরো একটা function এর ভেতরে আরেকটা function লিখলে। ভেতরেরটা বাইরেরটার variable ব্যবহার করতে পারে। মজার ব্যাপার হলো, বাইরের function শেষ হয়ে গেলেও ভেতরেরটা ওই variable গুলো ভোলে না। এটাই closure।',
      'কাজের সময় এটা দিয়ে private state বানাই, যেমন counter, debounce বা memoize। React এর hook গুলোও এভাবেই কাজ করে।'],
    code: `function counter() {
  let n = 0;              // বাইরে থেকে ধরা যায় না
  return () => ++n;       // কিন্তু এই function মনে রাখে
}
const next = counter();
next(); next();           // 2`,
    pts: ['Closure = function + তার lexical scope', 'Stale closure: পুরনো value ধরে বসে থাকা, React এ এই বাগ খুব হয়'], follow: 'Loop এর ভেতরে var দিয়ে setTimeout দিলে কী হয়?' },
  { lv: 1, link: 'fe-hoisting', q: 'var, let আর const এর পার্থক্য কী? TDZ কী?',
    eg: '`var` হলো পুরো বাড়ির বারান্দায় টাঙানো নোটিশ, সবাই দেখে। `let` আর `const` নিজের ঘরের দেয়ালে লেখা। `const` মানে কাগজটা বদলানো যাবে না, কিন্তু কাগজে আঁকা বাক্সের **ভেতরের জিনিস** নাড়ানো যায়।',
    a: ['- `var`: function scope, hoist হয়ে `undefined` থাকে, আবার declare করা যায়।',
      '- `let`: block scope, value বদলানো যায়।',
      '- `const`: block scope, নতুন করে assign করা যায় না। তবে object হলে ভেতরের জিনিস বদলানো যায়।',
      '`let`/`const` ও hoist হয়, কিন্তু declare করার লাইনের আগে ব্যবহার করলে ReferenceError হয়। ওই অংশটাকেই Temporal Dead Zone (TDZ) বলে।'],
    pts: ['ডিফল্ট `const`, বদলাতে হলে `let`, `var` আর না'],
    code: `console.log(a); // undefined
var a = 1;

try { console.log(b); } catch (e) { console.log(e.name); } // ReferenceError
let b = 2;

const user = { name: 'Rafi' };
user.name = 'Mim';        // চলে: ভেতরটা বদলালাম
console.log(user.name); // Mim
// user = {};             // চলে না: TypeError` },
  { lv: 1, link: 'fe-this-rules', q: '`this` এর মান কীভাবে ঠিক হয়?',
    eg: '“আমি” শব্দটা কাকে বোঝায় তা নির্ভর করে **কে বলছে** তার উপর। `this` ও তাই: কোথায় লেখা তা না দেখে, এই মুহূর্তে কে call করছে সেটা দেখো।',
    a: ['Function টা কোথায় লেখা, সেটা দেখার দরকার নেই। কীভাবে call হলো, সেটা দেখলেই `this` বোঝা যায়। চারটা নিয়ম, যেটা আগে সেটার জোর বেশি:',
      '- `new` দিয়ে call করলে নতুন object',
      '- `call`/`apply`/`bind` দিলে যেটা দেওয়া হয়েছে',
      '- `obj.fn()` হলে `obj`',
      '- এমনি `fn()` লিখে call করলে strict mode এ `undefined`',
      'Arrow function এর নিজের `this` নেই, বাইরের scope এর `this` নেয়।'],
    follow: 'Event handler এ method পাঠালে `this` হারায় কেন?',
    code: `'use strict';
const user = { name: 'Rafi', hi() { return this?.name; } };

console.log(user.hi()); // Rafi
const fn = user.hi;
console.log(fn()); // undefined
console.log(fn.call({ name: 'Mim' })); // Mim` },
  { lv: 2, link: 'fe-event-loop', q: 'Event loop বুঝিয়ে বলো। microtask আর macrotask এর পার্থক্য কী?',
    eg: 'শেফ একজন। হাতের রান্না শেষ হলে আগে **VIP লাইন** (Promise) পুরোটা খাওয়ায়, তারপর সাধারণ লাইন (`setTimeout`) থেকে একজন। তাই `setTimeout(fn, 0)` ও Promise এর পরে চলে।',
    a: ['JavaScript একটা thread এ চলে। Call stack খালি হলে event loop কাজ তুলে আনে।',
      '- **Microtask**: Promise এর `.then`, `queueMicrotask`, `await` এর পরের অংশ। Stack খালি হলেই এক টানে সব চলে।',
      '- **Macrotask**: `setTimeout`, I/O, UI event। প্রতি loop এ একটা করে।',
      'ক্রম: sync কোড, তারপর সব microtask, তারপর ব্রাউজার চাইলে রেন্ডার, তারপর একটা macrotask।'],
    code: `console.log(1);
setTimeout(() => console.log(2));
Promise.resolve().then(() => console.log(3));
console.log(4);
// 1 4 3 2`,
    pts: ['Microtask অনেক বেশি হলে রেন্ডার আটকে যায়'], follow: 'requestAnimationFrame কোথায় বসে?' },
  { lv: 1, link: 'fe-coercion', q: '`==` আর `===` এর পার্থক্য কী?',
    eg: '`==` এমন দারোয়ান যে দুজনকে একই পোশাক পরিয়ে তারপর চেহারা মেলায়। `===` পোশাক আলাদা দেখলেই “না” বলে দেয়। দ্বিতীয়জনের উপরেই ভরসা করা যায়।',
    a: ['`===` type আর value দুটোই মেলায়। `==` আগে type বদলায় (coercion), তারপর মেলায়, তাই `0 == \'\'` বা `null == undefined` true হয়।',
      'নিয়ম: সবসময় `===`। শুধু `x == null` দিয়ে একসাথে null আর undefined ধরা চলে, যদিও এখন `??` আছে।'],
    code: `console.log(0 == ''); // true
console.log(0 == '0'); // true
console.log('' == '0'); // false
console.log(0 === ''); // false
console.log(null == undefined); // true` },
  { lv: 2, link: 'fe-proto-chain', q: 'Prototype chain কী? class কি আসলে আলাদা কিছু?',
    eg: 'তোমার কাছে কলম নেই, তাই পাশের বন্ধুর কাছে চাইলে। তার কাছেও নেই, সে চাইলো ক্লাস ক্যাপ্টেনের কাছে। তোমার array তে `map` তুমি রাখোনি, তবু চলে, কারণ সে **`Array.prototype` এর কাছ থেকে** চেয়ে নেয়।',
    a: ['প্রতিটা object এর একটা লুকানো লিংক থাকে আরেকটা object এ (`[[Prototype]]`)। কোনো property না পেলে JavaScript ওই chain ধরে উপরে খোঁজে, `null` পর্যন্ত।',
      '`class` ভেতরে ভেতরে এই prototype ই, শুধু লিখতে আর পড়তে সুন্দর (syntactic sugar)। Method গুলো থাকে `Class.prototype` এ, সব instance মিলে ওই এক কপিই ব্যবহার করে। তবে private field (`#x`) আর `static` block এর মতো কিছু জিনিস class এর সাথেই নতুন এসেছে।'],
    code: `class Animal { speak() { return this.name + ' ডাকছে'; } }
class Dog extends Animal { constructor(name) { super(); this.name = name; } }

const d = new Dog('টমি');
console.log(d.speak()); // টমি ডাকছে
console.log(Object.hasOwn(d, 'speak')); // false
console.log(Object.getPrototypeOf(d) === Dog.prototype); // true` },
  { lv: 1, link: 'fe-shallow-deep', q: 'Shallow copy আর deep copy এর পার্থক্য কী? deep copy কীভাবে করবে?',
    eg: 'ফটোকপি করলে কাগজটা নতুন হয়, কিন্তু তাতে যদি লেখা থাকে “দলিল ৭ নম্বর ড্রয়ারে”, দুই কাগজই **একই ড্রয়ার** দেখায়। Deep copy মানে ড্রয়ারটাও নতুন বানানো।',
    a: ['Shallow copy (`{...obj}`, `Object.assign`, `arr.slice()`) শুধু উপরের তলা কপি করে, ভেতরের object গুলো একই থাকে।',
      'Deep copy এর জন্য এখন built-in `structuredClone(obj)` আছে। Date, Map, Set, circular reference সব সামলায়। তবে function বা DOM node কপি করে না।',
      '`JSON.parse(JSON.stringify(x))` পুরনো কৌশল: Date কে string বানায়, `undefined` ফেলে দেয়।'],
    code: `const a = { name: 'Rafi', address: { city: 'Dhaka' } };

const shallow = { ...a };
const deep = structuredClone(a);
a.address.city = 'Sylhet';

console.log(shallow.address.city); // Sylhet
console.log(deep.address.city); // Dhaka` },
  { lv: 1, link: 'fe-promise-chain', q: 'Promise আর async/await এর সম্পর্ক কী? error কীভাবে ধরবে?',
    eg: 'Promise হলো দোকানের **টোকেন**: জিনিসটা এখনো হাতে নেই, কিন্তু আসবে, নয়তো জানাবে কেন এলো না। `await` মানে টোকেন হাতে বেঞ্চে বসা। তুমি বসে আছ, দোকান কিন্তু বন্ধ হয়নি।',
    a: ['`async/await` আসলে Promise ই, শুধু লেখাটা সহজ। `async` function সবসময় Promise return করে, `await` ওই Promise শেষ হওয়া পর্যন্ত function টা থামিয়ে রাখে (thread না)।',
      'Error ধরতে `try/catch`, অথবা `.catch()`। কোনো Promise এর reject কেউ না ধরলে `unhandledrejection` হয়, Node এ প্রসেস বন্ধও হতে পারে।'],
    pts: ['একটার পর একটা `await` দিলে কাজগুলো একটার পর একটা হয়। একটার জন্য আরেকটার বসে থাকা না লাগলে একসাথে চালাও'],
    code: `const getUser = async (id) => {
  if (id < 0) throw new Error('এমন ইউজার নেই');
  return { id, name: 'Rafi' };
};

try {
  const u = await getUser(1);
  console.log(u.name); // Rafi
  await getUser(-1);
} catch (e) {
  console.log(e.message); // এমন ইউজার নেই
}` },
  { lv: 2, link: 'fe-combinators', q: 'Promise.all, allSettled, race আর any এর পার্থক্য কী?',
    eg: 'একই দৌড়, চার রেফারি। `all`: “একজন পড়লেই দল বাদ”। `allSettled`: “সবার খবর লিখবো”। `race`: “প্রথম যা ঘটলো সেটাই রায়”। `any`: “প্রথম যে সফল, সে-ই”।',
    a: ['- `all`: সব সফল হলে সব ফল, একটা fail হলেই পুরোটা fail।',
      '- `allSettled`: সবার শেষ পর্যন্ত অপেক্ষা, প্রতিটার status দেয়। Dashboard এর কয়েকটা widget এর জন্য ভালো।',
      '- `race`: যে আগে শেষ হয় (সফল বা fail)। Timeout বানাতে কাজে লাগে।',
      '- `any`: প্রথম সফলটা। সব fail হলে `AggregateError`।'],
    code: `const ok = (v, ms) => new Promise((r) => setTimeout(r, ms, v));
const fail = (ms) => new Promise((_, r) => setTimeout(r, ms, new Error('পড়ে গেলো')));

console.log(await Promise.all([ok('A', 20), ok('B', 10)])); // [ 'A', 'B' ]
console.log(await Promise.any([fail(5), ok('B', 10)])); // B
console.log(await Promise.race([fail(5), ok('B', 10)]).catch((e) => e.message)); // পড়ে গেলো
const all = await Promise.allSettled([fail(5), ok('B', 10)]);
console.log(all.map((r) => r.status)); // [ 'rejected', 'fulfilled' ]` },
  { lv: 1, link: 'fe-delegation', q: 'Event bubbling, capturing আর event delegation কী?',
    eg: 'পানির নিচ থেকে ওঠা বুদবুদের মতো click উপরে ভাসতে থাকে, পথে উপরের সব parent টের পায়। Delegation এটাকেই কাজে লাগায়: হাজার দরজায় হাজার দারোয়ান না রেখে **মূল গেটে একজন**।',
    a: ['Click হলে event তিন ধাপে যায়: উপর থেকে নিচে capturing, target, তারপর নিচ থেকে উপরে bubbling। ডিফল্ট listener bubbling এ চলে।',
      'Delegation মানে প্রতিটা child এ listener না দিয়ে parent element এ একটাই দেওয়া, তারপর `e.target.closest(\'li\')` দিয়ে কোনটা চাপা হলো বের করা। কম memory লাগে, পরে যোগ হওয়া element ও কাজ করে।'],
    code: `document.querySelector('#list').addEventListener('click', (e) => {
  const li = e.target.closest('li');   // ভেতরের ছবিতে চাপলেও li পাবে
  if (!li) return;
  console.log('খোলো:', li.dataset.id);
});
// পরে যোগ হওয়া <li> তেও কাজ করবে, নতুন listener লাগবে না` },
  { lv: 2, link: 'fe-gc', q: 'Garbage collection কীভাবে কাজ করে? Memory leak কীভাবে হয়?',
    eg: 'সব জিনিস দড়ি দিয়ে একটা খুঁটির সাথে বাঁধা। ঝাড়ুদার শুধু **দড়ি ছেঁড়া** জিনিস ফেলে। তোমার আর দরকার নেই, কিন্তু দড়ি খোলোনি? সে জানবে কীভাবে? সেটাই leak।',
    a: ['JavaScript mark-and-sweep করে: root (global, stack) থেকে যা পৌঁছানো যায় সেগুলো রাখে, বাকিগুলো মুছে দেয়।',
      'Leak মানে জিনিসটা আর দরকার নেই, তবু কোথাও না কোথাও তার reference রয়ে গেছে, তাই মোছা যাচ্ছে না। যেসব কারণে বেশি হয়:',
      '- মুছে না ফেলা event listener বা `setInterval`',
      '- DOM node পেজ থেকে সরিয়েছ, কিন্তু কোনো variable এখনো সেটা ধরে আছে',
      '- কখনো খালি না হওয়া cache বা global array',
      'খুঁজতে DevTools এর Memory ট্যাবে দুইটা heap snapshot নিয়ে তুলনা করো।'],
    code: `function openChat(room) {
  const big = new Array(1_000_000).fill(room);
  const id = setInterval(() => console.log(big.length), 1000);
  // return না করলে big চিরকাল মেমোরিতে, chat বন্ধ করলেও

  return () => clearInterval(id);   // দড়ি খোলা
}
const close = openChat('dev');
close();` },
  { lv: 2, q: 'WeakMap আর WeakRef কখন ব্যবহার করবে?',
    eg: '`Map` হলো আলমারি: জিনিস রাখলে তুমি না ফেলা পর্যন্ত থাকে। `WeakMap` হলো মানুষের গায়ে লাগানো **স্টিকার**: মানুষটা চলে গেলে স্টিকারও সাথে যায়, আলাদা করে মুছতে হয় না।',
    a: ['`WeakMap` এর key একটা object, কিন্তু সে object টাকে শক্ত করে ধরে রাখে না (weak reference)। Object টা আর কোথাও ব্যবহার না হলে entry নিজে থেকেই মুছে যায়। DOM node বা object এর সাথে বাড়তি কিছু ডেটা রাখতে চাইলে এটা দারুণ, leak হয় না।',
      '`WeakRef` আর `FinalizationRegistry` খুব কম দরকার হয়, যেমন বড় cache। GC কখন চলবে কেউ জানে না, তাই এর উপর ভরসা করে logic লেখা ঠিক না।'],
    code: `const clicks = new WeakMap();
const track = (el) => clicks.set(el, (clicks.get(el) ?? 0) + 1);

let button = { id: 'save' };   // বাস্তবে একটা DOM node
track(button); track(button);
console.log(clicks.get(button)); // 2

button = null;   // আর কেউ ধরে নেই, তাই হিসাবটাও মুছে যাবে` },
  { lv: 1, q: 'ES Modules আর CommonJS এর পার্থক্য কী?',
    eg: 'ESM হলো রান্নার আগে লেখা **বাজারের তালিকা**: তালিকা দেখেই বোঝা যায় কোনটা লাগবে না, তাই কেনাই হয় না (tree shaking)। CommonJS হলো রাঁধতে রাঁধতে দোকানে দৌড়: আগে থেকে জানার উপায় নেই।',
    a: ['- ESM (`import`/`export`): static, তাই bundler tree shaking করতে পারে। ব্রাউজারে সরাসরি চলে, top-level `await` চলে।',
      '- CommonJS (`require`): runtime এ লোড হয়, শুধু Node এ।',
      '২০২৭ এ নতুন সব কোড ESM এ। Node এখন CommonJS ফাইল থেকেও ESM ফাইল `require` করতে পারে, তাই মেশানোর ঝামেলা অনেক কমেছে।'],
    code: `// math.js (ESM)
export const add = (a, b) => a + b;
export const mul = (a, b) => a * b;   // কেউ না নিলে bundle থেকে বাদ

// app.js
import { add } from './math.js';

// CommonJS এ একই কাজ:
// const { add } = require('./math');  চলার সময় ঠিক হয়, আগে না` },
  { lv: 2, link: 'fe-nullish', q: '`??` আর `||` এর পার্থক্য কী? `?.` কী করে?',
    eg: '“কয়টা বিস্কুট নেবে?” বললে **শূন্যটা**। `||` ভাবে উত্তরই দাওনি, ১০টা ধরিয়ে দেয়। `??` বোঝে শূন্যও একটা উত্তর। আর `?.` হলো ঘরে ঢোকার আগে দেখে নেওয়া দরজাটা আদৌ আছে কি না।',
    a: ['`||` যেকোনো falsy value (0, \'\', false) ডিফল্ট নেয়। `??` শুধু `null` বা `undefined` হলে নেয়। তাই `count ?? 10` এ 0 থাকলে 0-ই থাকে।',
      '`a?.b?.c` মাঝের কিছু null হলে error না দিয়ে `undefined` দেয়। `??=` দিয়ে শুধু খালি থাকলে তবেই value বসানো যায়।'],
    code: `const settings = { volume: 0 };

console.log(settings.volume || 50); // 50
console.log(settings.volume ?? 50); // 0
console.log(settings.theme?.color); // undefined

settings.lang ??= 'bn';
console.log(settings.lang); // bn` },
  { lv: 2, link: 'fe-generator', q: 'Generator আর async iterator কী কাজে লাগে?',
    eg: 'সাধারণ function পুরো বই একবারে ছাপিয়ে দেয়। Generator হলো গল্প বলা দাদু: এক পাতা বলে থামে, “তারপর?” বললে **যেখানে থেমেছিল** সেখান থেকেই বলে।',
    a: ['Generator (`function*`) একবারে সব না দিয়ে একটা একটা করে value দেয়, `yield` এ এসে থামে। যে list এর শেষ নেই, বা যে কাজ ধাপে ধাপে করতে হয়, সেখানে এটা ভালো।',
      'Async iterator (`for await...of`) দিয়ে stream পড়া যায়, যেমন page by page API, বা LLM এর উত্তর টুকরো টুকরো করে পড়া।'],
    code: `async function* pages() {
  let page = 1;
  while (page <= 3) {
    const res = await Promise.resolve({ items: ['p' + page] });  // আসলে fetch
    yield res.items;
    page++;
  }
}
for await (const items of pages()) console.log(items[0]);   // p1, তারপর p2, তারপর p3` },
  { lv: 3, link: 'fe-long-task', q: 'একটা ভারী loop UI আটকে দিচ্ছে। কী কী সমাধান আছে?',
    eg: 'এক লেনের রাস্তায় লম্বা ট্রাক ঢুকলে পেছনে অ্যাম্বুলেন্সও (ইউজারের click) আটকে যায়। হয় ট্রাকটাকে **ছোট গাড়িতে ভাগ করো**, নয় আলাদা রাস্তায় (Worker) পাঠাও।',
    a: ['- কাজটা ছোট টুকরো করো, মাঝে মাঝে main thread ছেড়ে দাও: `await scheduler.yield()` (যেখানে নেই সেখানে `setTimeout`)।',
      '- একদম CPU এর কাজ হলে Web Worker এ পাঠাও।',
      '- ডেটা অনেক হলে virtualization বা pagination।',
      '- আসলেই এত হিসাব লাগে কিনা দেখো: memoize বা সার্ভারে সরানো।',
      '৫০ms এর বেশি একটানা কাজকে long task বলে, এটাই INP খারাপ করে।'],
    code: `async function processAll(rows, work) {
  let last = performance.now();
  for (const row of rows) {
    work(row);
    if (performance.now() - last > 40) {          // ৪০ms হলো? রাস্তা ছাড়ো
      await (globalThis.scheduler?.yield?.() ?? new Promise((r) => setTimeout(r)));
      last = performance.now();
    }
  }
}` },
]);

QA.add('iq-fe', 'modern-js', [
  { lv: 1, q: 'Array এর নতুন non-mutating method গুলো কী কী? কেন দরকার?',
    eg: 'আগে `sort()` মানে ছিল বন্ধুর খাতা ধার নিয়ে **তার খাতাতেই** কাটাকাটি। `toSorted()` আগে একটা কপি নেয়, তারপর সাজায়। React এ “state বদলালাম, স্ক্রিন বদলালো না” বাগের একটা বড় কারণ ওই পুরনো `sort()`।',
    a: ['`toSorted()`, `toReversed()`, `toSpliced()`, `with(i, v)`। এগুলো মূল array না বদলে নতুন array দেয়।',
      'React আর Redux এ state সরাসরি বদলানো যায় না, তাই আগে `[...arr].sort()` লিখতে হতো। এখন `arr.toSorted()` পরিষ্কার। সাথে `at(-1)` দিয়ে শেষেরটা আর `findLast()` আছে।'],
    code: `const marks = [70, 95, 60];

console.log(marks.toSorted((a, b) => b - a)); // [ 95, 70, 60 ]
console.log(marks.with(0, 80)); // [ 80, 95, 60 ]
console.log(marks.at(-1)); // 60
console.log(marks); // [ 70, 95, 60 ]` },
  { lv: 1, q: '`Object.groupBy` কী করে?',
    eg: 'কাপড় ধোয়ার আগে গাদা করা: সাদা এক দিকে, রঙিন আরেক দিকে। তুমি শুধু বলো **কী দেখে ভাগ হবে**, ভাগ করার কাজটা সে নিজেই করে।',
    a: ['একটা list কে তোমার বলা নিয়মে আলাদা আলাদা group এ ভাগ করে দেয়। আগে এর জন্য `reduce` বা lodash লাগতো।'],
    code: `const byStatus = Object.groupBy(orders, (o) => o.status);
// { paid: [...], pending: [...] }
// key যদি object হয়, তাহলে Map.groupBy` },
  { lv: 2, q: 'Set এর নতুন method গুলো কী? (ES2025)',
    eg: 'দুইটা গোল দাগ এঁকে মাঝখানের মিলটুকু রঙ করতে স্কুলে, মনে আছে? Set এখন সেই **ভেন চিত্র** সরাসরি বোঝে।',
    a: ['এখন Set এ সরাসরি গণিতের কাজ করা যায়: `union`, `intersection`, `difference`, `symmetricDifference`, `isSubsetOf`, `isSupersetOf`, `isDisjointFrom`।',
      'যেমন দুই ইউজারের কমন বন্ধু: `a.intersection(b)`। আগে filter আর has দিয়ে লিখতে হতো।'],
    code: `const rafi = new Set(['Mim', 'Tuhin', 'Sara']);
const nila = new Set(['Sara', 'Mim', 'Joy']);

console.log([...rafi.intersection(nila)]); // [ 'Mim', 'Sara' ]
console.log([...rafi.difference(nila)]); // [ 'Tuhin' ]
console.log(rafi.isDisjointFrom(new Set(['Joy']))); // true` },
  { lv: 2, q: 'Iterator helpers কী? Array method থেকে কোথায় আলাদা?',
    eg: 'Array method হলো পুরো বস্তা আলু ছিলে, পুরোটা কেটে, তারপর ৩টা ভাজা। Iterator helper একটা একটা করে ছিলে, কাটে, ভাজে, আর **৩টা হলেই থামে**।',
    a: ['ES2025 এ iterator এর উপরেই `map`, `filter`, `take`, `drop`, `flatMap`, `toArray` এসেছে।',
      'পার্থক্য হলো এরা lazy: পুরো তালিকা বানায় না, যতটুকু লাগে ততটুকু হিসাব করে। ডেটা অনেক বড় হলে, বা শেষ না থাকলে, এতে memory বাঁচে।'],
    code: `function* ids() { let i = 0; while (true) yield i++; }
ids().filter((x) => x % 2).map((x) => x * 10).take(3).toArray();
// [10, 30, 50]` },
  { lv: 2, q: '`Promise.withResolvers()` কী সমস্যা সমাধান করে?',
    eg: 'সাধারণ Promise হলো এমন ঘর যার চাবি **ভেতরেই** থাকে। `withResolvers` চাবিটা তোমার হাতে দেয়, তাই পরে অন্য কেউ, যেমন একটা বাটন, দরজা খুলতে পারে।',
    a: ['একটা Promise আর তার `resolve`/`reject` একসাথে বাইরে দেয়। আগে `let resolve; new Promise(r => resolve = r)` এর মতো জোড়াতালি দিতে হতো।',
      'Event কে Promise বানাতে বা queue বানাতে খুব কাজে লাগে।'],
    code: 'const { promise, resolve } = Promise.withResolvers();\nbutton.onclick = () => resolve(\'clicked\');\nawait promise;' },
  { lv: 3, q: 'Temporal API কেন আসছে? Date এর সমস্যা কী?',
    eg: '“মিটিং ৫টায়” বললে প্রশ্ন আসে: ঢাকার ৫টা, নাকি লন্ডনের? পুরনো `Date` এর কাছে সব একই জিনিস, তাই ভুল হয়। Temporal এ **তারিখ, সময় আর অঞ্চল আলাদা জিনিস**, গুলিয়ে ফেলার সুযোগ নেই।',
    a: ['`Date` এর অনেক সমস্যা: মাস ০ থেকে শুরু, mutable, time zone ঠিকমতো সামলায় না, parse এর ফল ব্রাউজারভেদে আলাদা।',
      '`Temporal` এ আলাদা আলাদা type আছে: `PlainDate` (শুধু তারিখ), `ZonedDateTime` (time zone সহ), `Duration`, `Instant`। সব immutable, আর DST এর হিসাব ঠিক রাখে।',
      'প্রধান ব্রাউজারগুলোতে চলে আসছে। প্রোডাকশনে ব্যবহারের আগে সাপোর্ট দেখে নাও, দরকারে polyfill। ততদিন `date-fns` বা `Intl` চলবে।'],
    code: `const d = new Date(2027, 1, 31);
d.getMonth();                          // 2, মানে মার্চ! ফেব্রুয়ারি ৩১ নেই, চুপচাপ সরে গেলো

const day = Temporal.PlainDate.from('2027-01-31');
day.add({ months: 1 }).toString();     // '2027-02-28', বুঝেশুনে

const call = Temporal.ZonedDateTime.from('2027-03-01T17:00[Asia/Dhaka]');
call.withTimeZone('Europe/London').hour;   // 11` },
  { lv: 3, q: '`using` keyword (Explicit Resource Management) কী?',
    eg: 'ফ্রিজ খুললে বন্ধ করতে হয়, তবু সবাই ভোলে। `using` হলো **নিজে থেকে বন্ধ হওয়া দরজা**: তুমি ঘর থেকে যেভাবেই বেরোও, হেঁটে বা দৌড়ে (error), দরজা লেগে যাবে।',
    a: ['C# এর `using` বা Python এর `with` এর মতো। Scope শেষ হলে resource নিজে থেকে বন্ধ হয়, error হলেও।',
      'Object এ `[Symbol.dispose]()` (async হলে `Symbol.asyncDispose`) থাকলে `using x = ...` লিখলেই block শেষে সেটা নিজে থেকে call হয়। File handle, DB connection, lock ছেড়ে দেওয়া, টেস্টের cleanup এ কাজে লাগে।'],
    code: `function openFile(name) {
  console.log('খুললাম', name);
  return { name, [Symbol.dispose]() { console.log('বন্ধ করলাম', name); } };
}
{
  using f = openFile('data.csv');
  console.log('পড়ছি', f.name);
}   // এখানে এলেই "বন্ধ করলাম", মাঝে error হলেও` },
  { lv: 2, q: 'structuredClone, AbortController আর `fetch` এর timeout নিয়ে কী জানো?',
    eg: 'রেস্টুরেন্টে অর্ডার দিয়ে মন বদলালে রান্নাঘরে গিয়ে বলো “বাতিল”। `AbortController` সেই কথাটা, আর `timeout` মানে “৫ মিনিটে না এলে আমি **উঠে গেলাম**”।',
    a: ['- `structuredClone`: built-in deep copy।',
      '- `AbortController`: চলতে থাকা fetch বা অন্য কাজ মাঝপথে বাতিল করতে। React effect এর cleanup এ খুব দরকার, পুরনো request এর উত্তর নতুনটার উপর বসে না।',
      '- `AbortSignal.timeout(5000)`: সরাসরি timeout। `AbortSignal.any([a, b])` দিয়ে কয়েকটা signal মেলানো যায়।'],
    code: 'const r = await fetch(url, { signal: AbortSignal.timeout(5000) });', link: 'fe-abort-race' },
]);

QA.add('iq-fe', 'ts', [
  { lv: 1, q: '`type` আর `interface` এর পার্থক্য কী? কোনটা কখন?',
    eg: '`interface` হলো দেয়ালে টাঙানো ফর্ম, পরে এসে আরও ঘর যোগ করা যায়। `type` হলো **নামের লেবেল**, যেকোনো জিনিসে লাগানো যায়: “এটা অথবা ওটা” তেও।',
    a: ['দুটো দিয়েই বলা যায় object টা দেখতে কেমন হবে। পার্থক্য:',
      '- `interface` আবার declare করলে মিশে যায় (declaration merging), `extends` দিয়ে বাড়ানো যায়।',
      '- `type` দিয়ে union, tuple, mapped আর conditional type বানানো যায়।',
      'আমি যেভাবে চলি: object এর shape আর public API তে `interface`, বাকি সবে `type`। টিমে একটা নিয়ম ঠিক করে মেনে চলাই আসল।'],
    code: `interface User { id: number; name: string }
interface User { email?: string }          // মিশে গেলো, এখন email ও আছে

type Status = 'paid' | 'pending' | 'failed';   // interface এ এটা হয় না
type Pair = [number, number];

interface Admin extends User { level: 1 | 2 }` },
  { lv: 1, q: '`any`, `unknown` আর `never` এর পার্থক্য কী?',
    eg: 'একটা পার্সেল এলো। `any`: না দেখেই মুখে পুরে দিলে। `unknown`: **আগে খুলে দেখো**, তারপর খাও। `never`: এমন পার্সেল যেটা আসার কথাই না, এলে বুঝবে কোথাও ভুল হয়েছে।',
    a: ['- `any`: type check বন্ধ। এটা ছড়িয়ে পড়ে, তাই এড়িয়ে চলো।',
      '- `unknown`: ভেতরে যেকোনো কিছু থাকতে পারে, কিন্তু ব্যবহারের আগে check করতে হবে। API বা `JSON.parse` থেকে যা আসে, তার জন্য এটাই ঠিক।',
      '- `never`: এমন কিছু যা কখনো হওয়ার কথা না। Switch এর কোনো case বাদ পড়লো কি না ধরতে (exhaustive check) এটা কাজে লাগে।'],
    code: `const data: unknown = JSON.parse('{"age": 20}');
// data.age                       error: আগে check করো
if (typeof data === 'object' && data && 'age' in data) data.age;   // এখন চলে

type Shape = 'circle' | 'square';
function area(s: Shape) {
  switch (s) {
    case 'circle': return 3.14;
    case 'square': return 4;
    default: { const x: never = s; return x; }   // নতুন shape ভুললে এখানে error
  }
}` },
  { lv: 2, link: 'fe-ts-generic', q: 'Generic কী? একটা উদাহরণ দাও।',
    eg: 'একই মেশিন সব জিনিসের বাক্স বানায়, আর যা ঢোকে **লেবেলেও তাই** লেখে। `any` হলো লেবেল ছাড়া বাক্স, খুলে কী পাবে কেউ জানে না।',
    a: ['Generic হলো type এর parameter। একই function অনেক type এ কাজ করে, কিন্তু কোন type ছিল সেটা হারায় না।',
      '`extends` দিয়ে সীমা দেওয়া যায়, যেমন `K extends keyof T`।'],
    code: `function pick<T, K extends keyof T>(obj: T, key: K): T[K] {
  return obj[key];
}
pick({ id: 1, name: 'Rafi' }, 'name'); // string` },
  { lv: 2, link: 'fe-ts-narrow', q: 'Type narrowing কী? কী কী উপায়ে করা যায়?',
    eg: 'গোয়েন্দার সামনে তিন সন্দেহভাজন। প্রতিটা প্রশ্নে **একজন বাদ** পড়ে, শেষে একজনই থাকে। তখন নিশ্চিন্তে তার নাম ধরে ডাকা যায়।',
    a: ['প্রথমে TypeScript জানে জিনিসটা কয়েক রকম হতে পারে। তুমি check করে করে বুঝিয়ে দাও আসলে কোনটা, এটাই narrowing। যেভাবে করা যায়:',
      '- `typeof x === \'string\'`, `instanceof`, `\'key\' in obj`',
      '- discriminated union এর tag দেখে (`if (s.kind === \'circle\')`)',
      '- নিজের type guard: `function isUser(x): x is User`',
      '- `asserts` function, যা ভুল হলে throw করে'],
    code: `type User = { name: string };
const isUser = (x: unknown): x is User =>
  typeof x === 'object' && x !== null && 'name' in x;

function show(x: string | number | User) {
  if (typeof x === 'string') return x.toUpperCase();   // এখানে string
  if (isUser(x)) return x.name;                        // এখানে User
  return x.toFixed(2);                                 // বাকি রইলো শুধু number
}` },
  { lv: 2, link: 'fe-ts-union', q: 'Discriminated union কেন এত জনপ্রিয়?',
    eg: 'ট্রাফিক লাইটে লাল আর সবুজের আলাদা সুইচ থাকলে একদিন দুটোই জ্বলবে। একটা **ঘোরানো নব** থাকলে সেটা সম্ভবই না। Union হলো সেই নব।',
    a: ['প্রতিটা state এর একটা নিজের tag থাকে, তাই যেটা হওয়ার কথা না সেটা TypeScript লিখতেই দেয় না। যেমন loading চলার সময় `data` থাকতেই পারে না।'],
    code: `type State =
  | { status: 'loading' }
  | { status: 'error'; error: string }
  | { status: 'ok'; data: User[] };` ,
    pts: ['`isLoading`, `isError` এর মতো আলাদা boolean এর চেয়ে অনেক নিরাপদ'] },
  { lv: 2, q: 'দরকারি utility type গুলো কী কী?',
    eg: 'একটা জামার নকশা থেকে দর্জি বানায় হাতাকাটা (`Omit`), ছোট মাপের (`Pick`), বা ইচ্ছামতো বোতামের (`Partial`) জামা। **নকশা একটাই**, সেটা বদলালে সব জামাও বদলায়।',
    a: ['`Partial<T>`, `Required<T>`, `Readonly<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`, `ReturnType<F>`, `Parameters<F>`, `Awaited<T>`, `NonNullable<T>`।',
      'যেমন update ফর্মের জন্য `Partial<User>`, আর API যা return করে তার type ধরতে `Awaited<ReturnType<typeof getUser>>`।'],
    code: `type User = { id: number; name: string; email: string; password: string };

type PublicUser = Omit<User, 'password'>;        // API তে পাঠাতে
type UserUpdate = Partial<Omit<User, 'id'>>;     // ফর্মে যেকোনো একটা বদলাতে
type Stock = Record<'S' | 'M' | 'L', number>;    // { S, M, L } সবগুলো লাগবেই

const change: UserUpdate = { name: 'Mim' };` },
  { lv: 2, q: '`satisfies` আর `as const` কী করে?',
    eg: '`as` মানে দারোয়ানকে বলা “আমাকে চেনো, ছেড়ে দাও”। `satisfies` মানে “**পরীক্ষা করো**, কিন্তু আমার পরিচয় কমিয়ে দিও না”। ভুল থাকলে ধরা পড়ে, আবার খুঁটিনাটি তথ্যও থাকে।',
    a: ['`satisfies` দেখে value টা একটা type মেনে চলছে কি না। কিন্তু type টাকে ঢিলা করে দেয় না, তোমার লেখা খুঁটিনাটি ঠিকই মনে রাখে।',
      '`as const` সব কিছু readonly আর literal বানায়, যেমন `[\'a\', \'b\']` হয় `readonly [\'a\', \'b\']`।'],
    code: `const routes = {
  home: '/',
  user: '/user/:id',
} satisfies Record<string, string>;
routes.user; // type: '/user/:id', শুধু string না` },
  { lv: 3, q: 'Conditional type আর `infer` কী?',
    eg: 'বাক্সের উপরে লেখা “১২টা আপেল”। `infer` হলো বাক্স না খুলেই লেবেল পড়ে বলা: “**ভেতরের জিনিসটা আপেল**”। array থেকে তার ভেতরের type বের করা ঠিক এমন।',
    a: ['Conditional type হলো type এর if-else: `T extends U ? X : Y`। `infer` দিয়ে ভেতর থেকে একটা অংশ বের করে আনা যায়।',
      'বেশিরভাগ app কোডে লাগে না, কিন্তু library বা shared type লিখতে লাগে।'],
    code: 'type ElementOf<T> = T extends (infer E)[] ? E : never;\ntype X = ElementOf<string[]>; // string' },
  { lv: 1, link: 'fe-ts-erase', q: 'TypeScript এর type কি runtime এ থাকে? API এর ডেটা কীভাবে যাচাই করবে?',
    eg: 'বিমানবন্দরে ব্যাগ পরীক্ষা হয় **ওড়ার আগে**, আকাশে পরীক্ষক নেই। TypeScript ও তাই। বাইরে থেকে ব্যাগ এলে (API) দরজায় নতুন পরীক্ষক লাগে, সেটাই Zod।',
    a: ['না। Compile এর সময় type মুছে যায় (type erasure)। তাই API থেকে ভুল ডেটা এলে TypeScript আটকাতে পারে না।',
      'Runtime এ check করতে Zod, Valibot বা ArkType এর মতো schema library ব্যবহার করো, আর ওই schema থেকেই type বের করো (`z.infer`)। তাহলে নিয়মটা এক জায়গাতেই লেখা থাকে।'],
    code: `import { z } from 'zod';

const User = z.object({ id: z.number(), name: z.string() });
type User = z.infer<typeof User>;          // type আলাদা করে লিখতে হলো না

const res = await fetch('/api/user/1');
const user = User.parse(await res.json()); // ভুল ডেটা হলে এখানেই থামবে
user.name;                                  // এখন সত্যিই string` },
  { lv: 2, q: '`strict` mode এ কী কী চালু হয়? নতুন প্রজেক্টে আর কোন flag দেবে?',
    eg: '`strict` হলো গাড়ির **সিটবেল্টের সতর্কতা**। শুরুতে বিরক্ত লাগে, কিন্তু “Cannot read properties of undefined” ধরনের দুর্ঘটনা রাস্তায় নামার আগেই ধরে।',
    a: ['`strict: true` দিলে `strictNullChecks`, `noImplicitAny` সহ কয়েকটা check চালু হয়। নতুন প্রজেক্টে এটা ছাড়া শুরু করা উচিত না।',
      'সাথে ভালো: `noUncheckedIndexedAccess` (`arr[i]` এর type এ `undefined` যোগ হয়), `exactOptionalPropertyTypes`, আর `verbatimModuleSyntax`।'],
    code: `// tsconfig.json: "strict": true, "noUncheckedIndexedAccess": true

const users = ['Rafi', 'Mim'];
const u = users[5];            // type: string | undefined
// u.toUpperCase();            error: u হয়তো undefined
u?.toUpperCase();              // ঠিক আছে` },
  { lv: 3, q: 'TypeScript এ ২০২৫–২০২৭ এ বড় কী পরিবর্তন এসেছে?',
    eg: 'আগে TypeScript কে ব্রাউজার বা Node এ নিতে **অনুবাদক** লাগতো। এখন Node নিজেই type গুলোতে চোখ বুজে বাকিটা পড়ে। তাই যেসব জিনিস শুধু type না, আসল কোড বানায় (`enum`), সেগুলো পথে বাধা।',
    a: ['- **TypeScript 7 (native)**: compiler টা Go তে নতুন করে লেখা হচ্ছে, বড় প্রজেক্টে প্রায় ১০ গুণ দ্রুত type check আর editor।',
      '- **Node সরাসরি `.ts` চালায়**: type গুলো মুছে দিয়ে (type stripping)। তাই `enum` বা `namespace` এর মতো যেসব জিনিসে আসল JS কোড বানাতে হয়, সেগুলো এখন অনেকে এড়িয়ে চলে (`erasableSyntaxOnly` flag)।',
      '- `isolatedDeclarations`: প্রতিটা ফাইলের type আলাদাভাবে বের করা যায়, monorepo তে build দ্রুত হয়।'],
    code: `// user.ts: এখন সরাসরি চলে → node user.ts
type User = { name: string };
const greet = (u: User) => 'হ্যালো ' + u.name;
console.log(greet({ name: 'Rafi' }));

// enum এর বদলে:
const Role = { Admin: 'admin', Guest: 'guest' } as const;
type Role = (typeof Role)[keyof typeof Role];   // 'admin' | 'guest'` },
]);
