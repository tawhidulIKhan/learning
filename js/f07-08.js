/* ফ্রন্টএন্ড ৭–৮ : JavaScript Core, this, Prototype */
F('value-ref', { ch: 7, t: 'মান কপি বনাম রেফারেন্স কপি', run: true,
  story: '🏠 তোমার বন্ধুকে একটা **আপেল** দিলে সেটা তার নিজের হয়ে যায়। কিন্তু তোমার বাড়ির **ঠিকানা** দিলে? সে দেয়ালে রঙ করলে রঙটা তোমার বাড়িতেই লাগে!',
  tip: 'সংখ্যা, লেখা, boolean = আপেল (মান কপি)। object, array, function = ঠিকানা (রেফারেন্স কপি)।',
  say: 'Primitive কপি হয় মান হিসেবে, object কপি হয় রেফারেন্স হিসেবে, তাই দুই ভেরিয়েবল একই object দেখায়।',
  code: `let a = 10;
let b = a; //@b
b++; //@c
const o1 = { n: 1 }; //@o
const o2 = o1; //@d
o2.n = 2; //@e
console.log(a, b, o1.n); //@r`,
  go(T) {
    const v = { a: 10 }, log = []; let obj = null, n = 1, o2 = false, h = '';
    T.show(() => ({}), () => [Sc('s', 520, 170, [bx('a', -200, 40, 90, 44, 'a: ' + v.a, h === 'a' ? 'on' : 'a'), v.b === undefined ? null : bx('b', -200, 110, 90, 44, 'b: ' + v.b, h === 'b' ? 'on' : 'a'), obj ? [bx('o1', -50, 40, 80, 40, 'o1 📍', 'b'), ob('m', 170, 40, 'মেমোরির বাড়ি', [['n', n, h === 'n' ? 'on' : 'ok']]), ar('r1', -8, 40, 92, 66, 'good')] : null, o2 ? [bx('o2', -50, 120, 80, 40, 'o2 📍', 'b'), ar('r2', -8, 120, 92, 82, 'good')] : null]), Con(log)]);
    T.s('b', 'a এর ভেতরে 10।'); v.b = 10; h = 'b'; T.s('b', 'b = a: 10 এর একটা **আলাদা কপি** b পেলো।'); v.b = 11; T.s('c', 'b বাড়লো, কিন্তু a আগের মতোই 10।');
    obj = true; h = ''; T.s('o', 'object থাকে মেমোরির এক জায়গায়। o1 এ আছে শুধু তার **ঠিকানা**।'); o2 = true; T.s('d', 'o2 = o1: object কপি হয়নি! শুধু **ঠিকানাটা** কপি হলো।'); T.ask('o2.n = 2 করলে o1.n কত হবে?', ['1', '2'], 1); n = 2; h = 'n'; T.s('e', 'o2 দিয়ে বদলালাম, কিন্তু বাড়ি তো একটাই। o1 ও এখন **2** দেখবে।');
    log.push('10 11 2'); T.s('r', 'a বদলায়নি, কিন্তু o1.n বদলে গেছে।'); return log;
  } });

const EQ = {
  '0 == ""': [['0', '""', 'বামে number, ডানে string। `==` আগে টাইপ মেলায়।'], ['0', '0', 'খালি string সংখ্যা হলে হয় **0**।']],
  '"5" == 5': [['"5"', '5', 'string আর number।'], ['5', '5', '"5" কে সংখ্যা বানানো হলো।']],
  '"5" === 5': [['"5"', '5', '`===` কিছুই বদলায় না। টাইপ আলাদা দেখেই থেমে যায়।']],
  'null == undefined': [['null', 'undefined', 'বিশেষ নিয়ম: এই দুজন শুধু **একে অপরের** সমান।']],
  'null == 0': [['null', '0', 'null শুধু undefined এর সমান। 0 এ বদলায় না!']],
  '[] == ![]': [['[]', '![]', 'আগে ডান দিক: `[]` truthy, তাই `![]` = false।'], ['[]', 'false', 'false সংখ্যা হলে 0।'], ['""', '0', 'খালি অ্যারে string হলে `""`।'], ['0', '0', '`""` আবার সংখ্যা হলে 0। 😱']],
  'NaN == NaN': [['NaN', 'NaN', 'NaN **কারো সমান না**, নিজেরও না! `Number.isNaN()` ব্যবহার করো।']],
};
F('coercion', { ch: 7, t: '== আর === : টাইপ বদলের খেলা', run: true, in: { expr: '0 == ""' }, opts: { expr: Object.keys(EQ) },
  story: '🎭 `==` হলো এমন দারোয়ান যে দুজনকে **একই পোশাক পরিয়ে** তারপর মেলায়। `===` পোশাক আলাদা দেখলেই ফিরিয়ে দেয়।',
  tip: 'সবসময় `===`। একমাত্র ছাড়: `x == null` দিয়ে null আর undefined একসাথে ধরা।', say: '`===` টাইপ ও মান দুটোই মেলায়; `==` আগে type coercion করে, তাই ফলাফল অদ্ভুত হতে পারে।',
  code: ({ expr }) => `console.log(${expr}); //@a`,
  go(T, { expr }) {
    const st = EQ[expr], log = []; let i = 0, r; const op = expr.includes('===') ? '===' : '=='; T.show(() => ({}), () => [Sc('s', 420, 90, [bx('l', -120, 45, 150, 54, st[i][0], r === undefined ? 'on' : r ? 'ok' : 'no', { fs: 24 }), txt('o', 0, 45, op, 'val', 26), bx('r', 120, 45, 150, 54, st[i][1], r === undefined ? 'on' : r ? 'ok' : 'no', { fs: 24 })]), Con(log)]);
    for (i = 0; i < st.length; i++) T.s('a', st[i][2]); i--; r = { '0 == ""': true, '"5" == 5': true, 'null == undefined': true, '[] == ![]': true }[expr] || false; log.push(String(r)); T.s('a', `ফলাফল **${r}**।`); return log;
  } });

F('hoisting', { ch: 7, t: 'Hoisting ও TDZ: আগে নাম লেখা হয়', run: true,
  story: '📋 ক্লাস শুরুর আগে স্যার **হাজিরা খাতায়** সবার নাম লিখে ফেলেন। `var` এর পাশে লেখেন “অনুপস্থিত” (undefined), `let` এর পাশে “**এখনো ডাকা নিষেধ**”। আর function পুরোটাই আগে থেকে বসে থাকে।',
  tip: 'var → undefined। let/const → TDZ, ছুঁলেই এরর। function ঘোষণা → পুরোটাই তৈরি।', say: 'Creation phase এ সব declaration রেজিস্টার হয়; var পায় undefined, let/const uninitialised থাকে (TDZ), function declaration পুরো hoist হয়।',
  code: `hello(); //@h
console.log(a); //@a
try {
  console.log(b); //@b
} catch (e) { console.log(e.name); } //@e
var a = 1; //@a1
let b = 2; //@b1
console.log(a, b); //@r
function hello() { console.log("hi"); } //@f`,
  go(T) {
    const log = [], m = { hello: 'ƒ', a: 'undefined', b: '⛔ TDZ' }; let h = ''; T.show(() => ({}), () => [Sc('s', 320, 130, [ob('m', 0, 0, 'হাজিরা খাতা (মেমোরি)', Object.entries(m).map(([k, v]) => [k, v, k === h ? 'on' : v === '⛔ TDZ' ? 'no' : v === 'undefined' ? 'dimb' : 'ok']), { w: 240 })]), Con(log)]);
    T.s('f', 'কোড চালানোর **আগেই** JS পুরোটা পড়ে নামগুলো লিখে ফেললো।'); h = 'hello'; log.push('hi'); T.s('h', 'নিচে লেখা function উপর থেকেই ডাকা গেলো, কারণ পুরোটা আগেই তৈরি।'); h = 'a'; T.ask('var a এর লাইনের আগে a কত?', ['এরর', 'undefined', '1'], 1); log.push('undefined'); T.s('a', 'var a আছে, কিন্তু মান এখনো বসেনি: **undefined**।');
    h = 'b'; T.s('b', 'let b এর নাম আছে, কিন্তু ছোঁয়া নিষেধ!'); log.push('ReferenceError'); T.s('e', '**ReferenceError**। ঘোষণার আগের এই নিষিদ্ধ সময়টাই TDZ।'); m.a = 1; h = 'a'; T.s('a1', 'এবার a পেলো 1।'); m.b = 2; h = 'b'; T.s('b1', 'ঘোষণার লাইন পার হলো, b এখন ব্যবহার করা যাবে।'); log.push('1 2'); h = ''; T.s('r', 'এখন দুটোই ঠিকঠাক।'); return log;
  } });

F('scope-chain', { ch: 7, t: 'Scope chain: ঘরের ভেতর ঘর', run: true,
  story: '🚪 ঘরের ভেতর ঘর। ভেতরের ঘরে পেন্সিল না পেলে বাইরের ঘরে খোঁজো, তারপর উঠানে। কিন্তু বাইরে থেকে ভেতরের ঘরে **উঁকি দেওয়া যায় না**।',
  tip: 'কোথা থেকে **ডাকা** হলো তা নয়, কোথায় **লেখা** সেটাই আসল (lexical scope)।', say: 'JS lexical scoped: ফাংশন কোথায় লেখা হয়েছে সেটাই তার scope ঠিক করে; না পেলে বাইরের scope এ খোঁজে।',
  code: `const x = "global";
function outer() {
  const x = "outer"; //@o
  function inner() {
    const y = "inner";
    console.log(y, x); //@i
  }
  return inner;
}
const f = outer(); //@c
f(); //@f`,
  go(T) {
    const log = []; let at = 0, fnd = -1; const w = [420, 300, 180], cl = ['a', 'b', 'on']; T.show(() => ({}), () => [Sc('s', 440, 200, [0, 1, 2].map((i) => [box('r' + i, 0, 100 + i * 8, w[i], 190 - i * 56, '', i === fnd ? 'ok' : i === at ? 'on' : 'frame', { z: 0, r: 14 }), txt('t' + i, 0, 22 + i * 34, ['global: x = "global"', 'outer: x = "outer"', 'inner: y = "inner"'][i], 'val', 14)])), Con(log)]);
    T.s('c', 'outer() চললো আর inner কে ফেরত দিলো।'); at = 2; T.s('f', 'f() চালালে আমরা **inner** এর ঘরে। y এখানেই আছে।'); T.ask('x এর মান কত আসবে?', ['"global"', '"outer"'], 1); T.s('i', 'x এই ঘরে নেই। এক ঘর **বাইরে** যাই…'); at = 1; fnd = 1; T.s('o', 'outer এর ঘরে x পেলাম! আর বাইরে খুঁজবো না।'); log.push('inner outer'); T.s('i', 'f কে global থেকে ডাকলেও সে তার **জন্মের ঘরেই** খোঁজে।'); return log;
  } });

F('closure', { ch: 7, t: 'Closure: জন্মের ব্যাগ', run: true,
  story: '🎒 একটা ফাংশন যখন তার বাড়ি (বাইরের ফাংশন) ছেড়ে যায়, সে একটা **ব্যাগে** বাড়ির ভেরিয়েবলগুলো নিয়ে যায়। বাড়ি ভেঙে গেলেও ব্যাগ তার কাছেই থাকে।',
  tip: 'দুইবার makeCounter() = দুইটা আলাদা ব্যাগ। debounce, memoize, React hooks সব এটার উপর দাঁড়িয়ে।', say: 'Closure হলো এমন ফাংশন যা তার তৈরি হওয়ার জায়গার ভেরিয়েবল মনে রাখে, বাইরের ফাংশন শেষ হওয়ার পরেও।',
  code: `function makeCounter() {
  let count = 0; // ব্যাগের ভেতরে //@m
  return () => ++count; //@i
} //@x
const c1 = makeCounter(); //@a
const c2 = makeCounter(); //@b
c1();
c1();
console.log(c1(), c2()); //@r
console.log(typeof count); //@t`,
  go(T) {
    const log = [], bag = {}; let h = '', home = false; T.show(() => ({}), () => [Sc('s', 520, 160, [home ? ob('home', 0, 0, 'makeCounter() চলছে', [['count', 0, 'on']], { w: 170 }) : null, ['c1', 'c2'].map((n, i) => bag[n] === undefined ? null : ob(n, i ? 170 : -170, 40, '🎒 ' + n, [['count', bag[n], h === n ? 'on' : 'ok']], { w: 150 }))]), Con(log)]);
    home = true; T.s('m', 'makeCounter চালু। ভেতরে count = 0।'); home = false; bag.c1 = 0; T.s('a', 'makeCounter **শেষ**, কিন্তু c1 ব্যাগে করে count নিয়ে গেলো।'); bag.c2 = 0; T.s('b', 'আবার ডাকলাম: c2 পেলো **নিজের আলাদা** ব্যাগ।');
    h = 'c1'; bag.c1 = 1; T.s('i', 'c1(): নিজের ব্যাগের count বাড়লো।'); bag.c1 = 2; T.s('i', 'আবার c1(): 2। ব্যাগ ভোলেনি!'); bag.c1 = 3; T.s('i', 'c1() → 3'); T.ask('এবার c2() কত দেবে?', ['1', '4'], 0); h = 'c2'; bag.c2 = 1; T.s('i', 'c2() → **1**, কারণ ওর ব্যাগ আলাদা।'); log.push('3 1'); h = ''; T.s('r', 'দুই ব্যাগ, দুই হিসাব।'); log.push('undefined'); T.s('t', 'বাইরে থেকে count ছোঁয়াই যায় না। এটাই **private** ডেটা।'); return log;
  } });

F('loop-closure', { ch: 7, t: 'লুপে var না let? 3 3 3 বনাম 0 1 2', run: true, in: { decl: 'var' }, opts: { decl: ['var', 'let'] },
  story: '📸 তিন বন্ধু পরে এসে বোর্ডের সংখ্যা পড়বে। `var` হলে **একটাই বোর্ড**, সবাই শেষ সংখ্যাটা দেখে। `let` হলে প্রতিবার **নতুন বোর্ড**, যার যার নিজেরটা।',
  tip: 'var = এক বোর্ড সবার। let = প্রতি চক্করে নতুন বোর্ড। (উপরে decl বদলে দুটোই দেখো!)', say: 'var function-scoped, তাই সব callback একই i দেখে; let প্রতি iteration এ নতুন binding বানায়।',
  code: ({ decl }) => `for (${decl} i = 0; i < 3; i++) { //@l
  setTimeout(() => console.log(i), 0); //@s
}
// লুপ শেষ, তারপর callback চলে //@e`,
  go(T, { decl }) {
    const log = [], cb = [], V = decl === 'var'; let i = 0, boards = [], ran = -1; const bxx = (q) => V ? 0 : (q - 1) * 150;
    T.show(() => ({ i }), () => [Sc('s', 480, 170, [boards.map((v, q) => [bx('b' + q, bxx(q), 36, 96, 50, 'i = ' + v, 'on', { fs: 20 })]), cb.map((q) => [bx('c' + q, (q - 1) * 150, 130, 118, 36, 'callback ' + (q + 1), ran === q ? 'ok' : 'b'), ar('r' + q, (q - 1) * 150, 110, bxx(q), 64, ran === q ? 'good' : '')])]), Con(log)]);
    if (V) boards = [0]; for (i = 0; i < 3; i++) { if (V) boards[0] = i; else boards.push(i); T.s('l', V ? `একই বোর্ডে i = ${i} লেখা হলো।` : `নতুন চক্কর, **নতুন বোর্ড**: i = ${i}।`); cb.push(i); T.s('s', `callback ${bn(i + 1)} পরে চলবে। সে ${V ? 'ওই **একমাত্র** বোর্ডটা' : 'নিজের বোর্ডটা'} মনে রাখলো।`); }
    if (V) boards[0] = 3; T.s('e', V ? 'লুপ থামলো যখন i = 3। বোর্ডে এখন **3**।' : 'লুপ শেষ। তিনটা বোর্ড তিন রকম।'); T.ask('কী ছাপা হবে?', ['0 1 2', '3 3 3'], V ? 1 : 0); for (let q = 0; q < 3; q++) { ran = q; log.push(String(V ? 3 : q)); T.s('s', `callback ${bn(q + 1)} বোর্ড পড়লো: **${V ? 3 : q}**`); } return log;
  } });

F('call-stack', { ch: 7, t: 'Call stack: কে কাকে ডেকেছে', run: true,
  story: '🍽️ ফাংশন ডাকা মানে প্লেটের উপর প্লেট রাখা। উপরের প্লেটের কাজ শেষ না হলে নিচেরটা অপেক্ষা করে।',
  tip: 'নিজেকে ডাকতেই থাকলে স্তূপ ছাদে ঠেকে: “Maximum call stack size exceeded”।', say: 'প্রতিটা ফাংশন কলে নতুন execution context তৈরি হয়ে stack এ ওঠে, return করলে নামে (LIFO)।',
  code: `function wash() { console.log("wash"); } //@w
function cook() {
  wash(); //@c
  console.log("cook"); //@c2
}
function dinner() {
  cook(); //@d
  console.log("eat"); //@d2
}
dinner(); //@m`,
  go(T) {
    const st = ['global'], log = []; T.show(() => ({}), () => [Calls('c', st, { cap: 4, w: 190, label: 'Call Stack' }), Con(log)]); T.s('m', 'প্রথমে global কোড।'); st.push('dinner()'); T.s('m', 'dinner() উপরে উঠলো।'); st.push('cook()'); T.s('d', 'dinner আটকে রইলো, আগে cook()।'); st.push('wash()'); T.s('c', 'cook ও আটকে, আগে wash()।'); log.push('wash'); T.s('w', 'সবার উপরে wash, তাই সে-ই চলছে।'); st.pop(); T.s('c', 'wash শেষ, নেমে গেলো। cook যেখানে থেমেছিল সেখান থেকে চলবে।'); log.push('cook'); T.s('c2', 'cook এর বাকি কাজ।'); st.pop(); log.push('eat'); T.s('d2', 'cook নামলো, এবার dinner এর বাকি কাজ।'); st.pop(); T.s('m', 'স্তূপ প্রায় খালি। এই ফাঁকেই event loop নতুন কাজ আনতে পারে।'); return log;
  } });

F('shallow-deep', { ch: 7, t: 'Shallow বনাম Deep কপি', run: true, in: { how: 'spread' }, opts: { how: ['spread', 'structuredClone'] },
  story: '📄 ফটোকপি করলে কাগজটা নতুন হয়, কিন্তু কাগজে যদি লেখা থাকে “আলমারির চাবি ৭ নম্বর ড্রয়ারে”, তাহলে দুই কাগজই **একই ড্রয়ার** দেখায়। গভীর কপি মানে ড্রয়ারটাও নতুন বানানো।',
  tip: '`{...x}` শুধু উপরের তলা কপি করে। ভেতরের object ভাগাভাগি থাকে।', say: 'Spread shallow copy, nested object শেয়ার থাকে; পুরো আলাদা করতে structuredClone।',
  code: ({ how }) => `const user = { name: "A", address: { city: "Dhaka" } };
const copy = ${how === 'spread' ? '{ ...user }' : 'structuredClone(user)'}; //@c
copy.name = "B"; //@n
copy.address.city = "Ctg"; //@a
console.log(user.name, user.address.city); //@r`,
  go(T, { how }) {
    const S = how === 'spread', log = []; let cp = false, n2 = 'A', c1 = 'Dhaka', c2 = 'Dhaka', h = ''; T.show(() => ({}), () => [Sc('s', 560, 200, [ob('u', -170, 0, 'user', [['name', 'A'], ['address', '📍', 'b']]), cp ? ob('c', 170, 0, 'copy', [['name', n2, h === 'n' ? 'on' : ''], ['address', '📍', 'b']]) : null, ob('d1', S ? 0 : -170, 130, 'address', [['city', c1, h === 'a' && S ? 'no' : 'ok']], { w: 140 }), ar('r1', -170, 94, S ? -30 : -170, 130, 'good'), cp ? ar('r2', 170, 94, S ? 30 : 170, 130, 'good') : null, cp && !S ? ob('d2', 170, 130, 'address (নতুন)', [['city', c2, h === 'a' ? 'on' : 'ok']], { w: 140 }) : null]), Con(log)]);
    T.s('c', 'user এর ভেতরে address আসলে আরেক বাক্সের ঠিকানা।'); cp = true; T.s('c', S ? 'spread: উপরের বাক্স নতুন, কিন্তু address এর **ঠিকানা একই**!' : 'structuredClone: ভেতরের বাক্সও **নতুন** বানানো হলো।'); n2 = 'B'; h = 'n'; T.s('n', 'name বদলালাম। user এর name ঠিকই আছে।'); if (S) c1 = 'Ctg'; else c2 = 'Ctg'; h = 'a'; T.ask('user এর city কি বদলে যাবে?', ['হ্যাঁ', 'না'], S ? 0 : 1); T.s('a', S ? 'city বদলালাম… ওহো! user এরটাও **বদলে গেছে**, কারণ বাক্স একটাই। 🐛' : 'city বদলালাম, user এরটা **নিরাপদ**। ✅'); log.push('A ' + c1); h = ''; T.s('r', S ? 'এটাই shallow copy এর ফাঁদ।' : 'পুরোপুরি আলাদা দুই object।'); return log;
  } });

F('gc', { ch: 7, t: 'Garbage Collector: কাকে ফেলা যাবে?', concept: true,
  story: '🪢 সব জিনিস দড়ি দিয়ে একটা খুঁটির (root) সাথে বাঁধা। ঝাড়ুদার খুঁটি থেকে দড়ি ধরে হেঁটে যাদের কাছে **পৌঁছাতে পারে** তাদের রাখে, বাকিদের ফেলে দেয়।',
  tip: 'listener/interval মুছতে ভুলে গেলে দড়ি থেকে যায়, তাই জিনিসটা কখনো ফেলা হয় না: memory leak।', say: 'Mark-and-sweep: root থেকে reachable সব mark হয়, বাকিটা free; ভুলে থাকা reference মানেই leak।',
  code: `let user = { name: "A", cart: { items: 3 } }; //@a
const el = document.querySelector("#btn"); //@b
window.addEventListener("scroll", () => use(el)); //@l
user = null; // দড়ি কাটলাম //@n
el.remove(); // DOM থেকে গেলো, কিন্তু listener ধরে আছে //@r
// GC চললো: mark → sweep //@g`,
  go(T) {
    const N = { root: ['root 📌', 0, 24], user: ['user', -170, 90], cart: ['cart', -170, 160], lis: ['scroll listener', 150, 90], el: ['#btn', 150, 160] }; let E = [['root', 'user'], ['user', 'cart']], on = ['root', 'user', 'cart'], mk = {}; T.show(() => ({}), () => [Sc('s', 520, 190, [E.map(([a, b]) => ar(a + b, N[a][1], N[a][2], N[b][1], N[b][2] - 18, mk[b] === 'ok' ? 'good' : '')), on.map((k) => bx(k, N[k][1], N[k][2], 130, 36, N[k][0], mk[k] || (k === 'root' ? 'a' : '')))])]);
    T.s('a', 'user আর তার cart, দুজনেই খুঁটির সাথে বাঁধা।'); E.push(['root', 'el']); on.push('el'); T.s('b', 'বাটনটাও ধরে আছি।'); E = E.filter((e) => e[1] !== 'el'); E.push(['root', 'lis'], ['lis', 'el']); on.push('lis'); T.s('l', 'scroll listener বসালাম। সে ব্যাগে **#btn কে ধরে রেখেছে** (closure)।'); E = E.filter((e) => e[1] !== 'user'); T.s('n', 'user = null: খুঁটি থেকে দড়ি কাটা গেলো।'); T.s('r', '#btn কে পেজ থেকে মুছলাম। কিন্তু listener এখনো ধরে আছে!'); mk = { root: 'ok', lis: 'ok', el: 'ok' }; T.ask('কোনটা ফেলা যাবে না, যদিও আর দরকার নেই?', ['user', '#btn'], 1); T.s('g', '**Mark:** খুঁটি থেকে হেঁটে যাদের পেলাম তারা সবুজ।'); mk.user = mk.cart = 'no'; T.s('g', 'user আর cart এ পৌঁছানো গেলো না।'); on = on.filter((k) => !['user', 'cart'].includes(k)); E = E.filter((e) => e[0] !== 'user'); mk.el = 'no'; T.s('g', '**Sweep:** ওদের ফেলা হলো। কিন্তু #btn রয়ে গেলো, এটাই **memory leak**। সমাধান: removeEventListener।');
  } });

const OUTQ = { '[] + {}': ['খালি অ্যারে string হলে `""`, object string হলে `"[object Object]"`।', '[object Object]'], '1 + "2" - 1': ['`1 + "2"` = `"12"` (জোড়া লাগে), তারপর `"12" - 1` = 11 (বিয়োগে সংখ্যা হয়)।', '11'], '"5" * "2"': ['গুণ শুধু সংখ্যা বোঝে, তাই 5 × 2।', '10'], '0.1 + 0.2 === 0.3': ['কম্পিউটার 0.1 নিখুঁত রাখতে পারে না: যোগফল 0.30000000000000004।', 'false'], 'typeof null': ['JS এর পুরনো ভুল, এখন আর ঠিক করা যায় না।', 'object'], 'typeof typeof 1': ['`typeof 1` = `"number"`, সেটা একটা string।', 'string'] };
F('weird', { ch: 7, t: 'অদ্ভুত আউটপুট: কেন এমন হয়?', run: true, in: { expr: '1 + "2" - 1' }, opts: { expr: Object.keys(OUTQ) },
  story: '🤯 JS এর `+` এর দুই পেশা: **যোগ** আর **জোড়া লাগানো**। পাশে একটা লেখা থাকলেই সে জোড়া লাগায়। `-` `*` `/` এর একটাই পেশা: অঙ্ক।',
  tip: 'একপাশে string থাকলে `+` মানে জোড়া। বাকি চিহ্ন সবাইকে সংখ্যা বানায়।', say: '`+` এ কোনো operand string হলে concatenation হয়, অন্য arithmetic operator number এ coerce করে।',
  code: ({ expr }) => `console.log(${expr}); //@a`,
  go(T, { expr }) { const [why, r] = OUTQ[expr], log = []; let d; T.show(() => ({}), () => [Sc('s', 420, 70, [bx('e', 0, 35, 360, 54, d ? `${expr}  →  ${r}` : expr, d ? 'ok' : 'on', { fs: 22 })]), Con(log)]); T.s('a', 'আন্দাজ করো, কী আসবে?'); T.s('a', why); d = true; log.push(r); T.s('a', `ফলাফল **${r}**।`); return log; } });

/* ---------- ৮ ---------- */
const THIS = {
  'obj.fn()': ['obj', 'ডটের **বামে** কে? obj। তাই this = obj।', 'obj.show();'], 'fn()': ['undefined', 'ডট নেই, কেউ ডাকেনি। strict mode এ this = **undefined**।', 'const f = obj.show;\nf();'],
  'call': ['other', '`call` দিয়ে জোর করে বলে দিলাম: this হবে **other**।', 'obj.show.call(other);'], 'new': ['নতুন object', '`new` একটা **একদম নতুন** object বানিয়ে সেটাকেই this করে।', 'new Show();'], 'arrow': ['undefined', 'arrow এর নিজের this নেই। যেখানে **লেখা** হয়েছে সেখানকার this নেয় (এখানে বাইরের, obj নয়!)।', 'obj.arrow();'] };
F('this-rules', { ch: 8, t: 'this কে? ৫টা নিয়ম', run: true, in: { call: 'obj.fn()' }, opts: { call: Object.keys(THIS) },
  story: '🗣️ “**আমি**” শব্দটা ভাবো। রিমি বললে আমি = রিমি, তুহিন বললে আমি = তুহিন। `this` ও তাই: **কে ডাকছে** তার উপর নির্ভর করে।',
  tip: 'ক্রম: new → call/apply/bind → ডটের বামে → কেউ না (undefined)। arrow = বাইরে যা, তাই।', say: 'this ঠিক হয় ফাংশন কীভাবে কল হলো তা দিয়ে, ব্যতিক্রম arrow function, যেটা lexical this নেয়।',
  code: ({ call }) => `"use strict";
const who = (t) => console.log(t === undefined ? "undefined" : t.name);
const obj = {
  name: "obj",
  show() { who(this); }, //@m
  arrow: () => who(this), // module এর this = undefined //@w
};
const other = { name: "other" };
function Show() { this.name = "নতুন object"; who(this); } //@n
${THIS[call][2]} //@c`,
  go(T, { call }) {
    const keys = Object.keys(THIS), [r, why] = THIS[call], log = []; let h = -1, d; const ord = ['new', 'call', 'obj.fn()', 'fn()']; const nm = { new: 'new দিয়ে?', call: 'call/bind দিয়ে?', 'obj.fn()': 'ডটের বামে কেউ?', 'fn()': 'কেউ না' };
    T.show(() => ({}), () => [Sc('q', 620, 70, call === 'arrow' ? [bx('a', 0, 35, 360, 46, 'arrow function → বাইরের this', d ? 'ok' : 'on')] : ord.map((k, i) => [bx('q' + i, (i - 1.5) * 152, 35, 134, 44, nm[k], i === h ? (k === call ? 'ok' : 'no') : i < h ? 'dimb' : ''), i ? ar('a' + i, (i - 1.5) * 152 - 84, 35, (i - 1.5) * 152 - 68, 35) : null])), Txt('t', 'this = ' + (d ? r : '?'), d ? 'good' : 'say', 24), Con(log)]);
    T.s('c', 'এই লাইনটা দেখে উপরের প্রশ্নগুলো **একে একে** করো।'); if (call !== 'arrow') for (h = 0; ord[h] !== call; h++) T.s('c', `${nm[ord[h]]} না।`); d = true; log.push(r); T.s(call === 'arrow' ? 'w' : call === 'new' ? 'n' : 'm', why); return log;
  } });

F('lost-this', { ch: 8, t: 'হারিয়ে যাওয়া this', run: true, in: { fix: 'function' }, opts: { fix: ['function', 'arrow', 'bind'] },
  story: '📞 তুমি বন্ধুকে বললে “পরে **আমাকে** ফোন দিও”। কিন্তু চিরকুটে নাম লিখলে না। পরে সে জানেই না “আমি” কে! arrow আর bind হলো চিরকুটে নাম লিখে দেওয়া।',
  tip: 'callback এ this দরকার হলে arrow function, অথবা `.bind(this)`।', say: 'Method কে callback হিসেবে দিলে receiver হারায়; arrow function বা bind দিয়ে this ধরে রাখা যায়।',
  code: ({ fix }) => `"use strict";
const user = {
  name: "Tawhid",
  later() { //@m
${{ function: '    setTimeout(function () {', arrow: '    setTimeout(() => {', bind: '    setTimeout(function () {' }[fix]} //@s
      console.log(this.name || "নাম নেই"); //@l
    }${fix === 'bind' ? '.bind(this)' : ''}, 0); //@b
  },
};
user.later(); //@c`,
  go(T, { fix }) {
    const ok = fix !== 'function', log = []; let cb = false, run = false, u = true; T.show(() => ({}), () => [Sc('s', 500, 130, [ob('u', -150, 10, 'user', [['name', 'Tawhid', 'ok']]), cb ? bx('cb', 130, 50, 170, 44, 'callback', run ? 'on' : 'b') : null, cb && ok ? ar('r', 44, 50, -72, 50, 'good', { s: 'this' }) : null, run && !ok ? bx('q', 130, 108, 120, 30, 'this = ???', 'no') : null]), Con(log)]);
    T.s('c', 'user.later() ডাকলাম। ডটের বামে user, তাই later এর ভেতরে this = user।'); cb = true; T.s(fix === 'bind' ? 'b' : 's', { function: 'সাধারণ function টাইমারকে দিলাম। সে this **মনে রাখে না**।', arrow: 'arrow function দিলাম। সে later এর **this ধরে রাখলো**।', bind: '`bind(this)` দিয়ে user এর সাথে **বেঁধে দিলাম**।' }[fix]); run = true; T.ask('পরে কী ছাপা হবে?', ['Tawhid', 'নাম নেই'], ok ? 0 : 1); log.push(ok ? 'Tawhid' : 'নাম নেই'); T.s('l', ok ? 'টাইমার ডাকলো, this এখনো user। ✅' : 'টাইমার ডাকলো, ডটের বামে user নেই! ব্রাউজারে this এখন window, তাই user এর নাম পাওয়া গেলো না। 🐛'); return log;
  } });

F('my-bind', { ch: 8, t: 'নিজে লিখি: call আর bind', run: true,
  story: '🎁 `call` এর বুদ্ধি: ফাংশনটাকে object এর গায়ে **কিছুক্ষণের জন্য লাগিয়ে** দাও, ডট দিয়ে ডাকো, তারপর খুলে ফেলো। ডটের বামে object, তাই this ঠিক হয়ে যায়!',
  tip: 'call: লাগাও → ডাকো → খোলো। bind: এখন ডাকে না, পরে ডাকার মতো নতুন ফাংশন দেয়।', say: 'call সাথে সাথে চালায়, bind this আর কিছু argument বাঁধা নতুন ফাংশন ফেরত দেয়।',
  code: `Function.prototype.myCall = function (ctx, ...args) {
  const key = Symbol();
  ctx[key] = this; // গায়ে লাগাও //@p
  const result = ctx[key](...args); // ডট দিয়ে ডাকো //@k
  delete ctx[key]; // খুলে ফেলো //@d
  return result;
};
Function.prototype.myBind = function (ctx, ...preset) {
  const fn = this;
  return (...later) => fn.myCall(ctx, ...preset, ...later); //@b
};
function intro(hi, end) { return hi + ", I am " + this.name + end; }
const p = { name: "Rina" };
console.log(intro.myCall(p, "Hi", "!")); //@c
const bound = intro.myBind(p, "Hello"); //@m
console.log(bound("?")); //@r`,
  go(T) {
    const log = []; let at = false, bd = false, res = ''; T.show(() => ({}), () => [Sc('s', 560, 130, [ob('p', -160, 0, 'p', [['name', 'Rina', 'ok'], ...(at ? [['🔑 intro', undefined, 'on']] : [])], { min: 2 }), at ? null : bx('fn', 60, 50, 110, 40, 'intro()', 'b'), bd ? ob('bd', 200, 0, 'bound 📦', [['this', 'p', 'ok'], ['hi', '"Hello"', 'a']]) : null]), Con(log, { rows: 2 })]);
    T.s('c', 'intro কে p এর হয়ে চালাতে চাই।'); at = true; T.s('p', 'intro কে p এর গায়ে একটা গোপন চাবি (Symbol) দিয়ে **লাগালাম**।'); log.push('Hi, I am Rina!'); T.s('k', 'এখন `p[key]()`: ডটের বামে p, তাই **this = p**!'); at = false; T.s('d', 'কাজ শেষ, চিহ্ন মুছে ফেললাম।'); bd = true; T.s('m', 'myBind এখন কিছু **চালালো না**। শুধু this আর "Hello" ভরে একটা প্যাকেট দিলো।'); log.push('Hello, I am Rina?'); T.s('r', 'পরে প্যাকেটে "?" দিলাম, সব মিলে চললো।'); return log;
  } });

F('proto-chain', { ch: 8, t: 'Prototype chain: বাবার কাছে চাও', run: true, in: { prop: 'eat' }, opts: { prop: ['name', 'eat', 'toString', 'fly'] },
  story: '👦👨👴 ছেলের কাছে জিনিসটা না থাকলে **বাবার** কাছে খোঁজে, সেখানে না পেলে **দাদার** কাছে। কারো কাছেই না থাকলে: undefined।',
  tip: 'নিজে → prototype → Object.prototype → null। মেথড প্রোটোটাইপে রাখলে সবাই ভাগ করে নেয়, মেমোরি বাঁচে।', say: 'Property না পেলে JS [[Prototype]] লিংক ধরে null পর্যন্ত খোঁজে, এটাই prototype chain।',
  code: ({ prop }) => `const animal = { eat() { return "eats"; } };
const dog = Object.create(animal); // dog → animal
dog.name = "Rex";
console.log(typeof dog.${prop}); //@l`,
  go(T, { prop }) {
    const L = [['dog', [['name', '"Rex"']]], ['animal', [['eat', 'ƒ']]], ['Object.prototype', [['toString', 'ƒ']]], ['null', []]], log = []; let at = 0, f = false; T.show(() => ({ 'খুঁজছি': prop }), () => [Sc('s', 680, 100, L.map(([n, r], i) => [i < 3 ? ob('o' + i, (i - 1.5) * 172, 5, n, r.map(([a, b]) => [a, b, f && a === prop ? 'ok' : '']), { w: 140, c: at === i ? f ? 'ok' : 'on' : '' }) : bx('nul', 258, 36, 70, 40, 'null', at === 3 ? 'no' : 'ghost'), i ? ar('a' + i, (i - 1.5) * 172 - 102, 36, (i - 1.5) * 172 - (i === 3 ? 38 : 72), 36, at >= i ? 'good' : '') : null])), Con(log)]);
    for (at = 0; at < 3; at++) { f = L[at][1].some((r) => r[0] === prop); T.s('l', f ? `**${L[at][0]}** এর কাছে \`${prop}\` আছে! আর উপরে যাবো না।` : `${L[at][0]} এর কাছে \`${prop}\` নেই। তার বাবার কাছে যাই।`); if (f) break; } const r = !f ? 'undefined' : prop === 'name' ? 'string' : 'function'; if (!f) T.s('l', 'null এ পৌঁছে গেছি। কারো কাছেই নেই।'); log.push(r); T.s('l', `typeof → **${r}**`); return log;
  } });

F('my-new', { ch: 8, t: 'new আসলে কী করে?', run: true,
  story: '🏭 `new` একটা ছোট কারখানা: (১) খালি বাক্স বানাও, (২) বাক্সকে **পরিবারের সাথে জোড়ো**, (৩) constructor দিয়ে ভেতরে জিনিস ভরো, (৪) বাক্স ফেরত দাও।',
  tip: 'constructor নিজে কোনো object ফেরত দিলে সেটাই পাবে, নইলে নতুন বাক্সটা।', say: 'new: prototype লিংক করা object বানায়, this = সেই object দিয়ে constructor চালায়, শেষে object ফেরত দেয়।',
  code: `function myNew(Ctor, ...args) {
  const obj = Object.create(Ctor.prototype); //@1
  const result = Ctor.apply(obj, args); //@2
  return result !== null && typeof result === "object"
    ? result : obj; //@3
}
function Person(name) { this.name = name; } //@p
Person.prototype.hi = function () { return "Hi " + this.name; };
const a = myNew(Person, "Rafi"); //@c
console.log(a.hi(), a instanceof Person); //@r`,
  go(T) {
    const log = []; let o = 0; T.show(() => ({}), () => [Sc('s', 520, 120, [ob('pr', 150, 10, 'Person.prototype', [['hi', 'ƒ', o === 4 ? 'on' : 'a']], { w: 170 }), o ? ob('ob', -140, 10, 'নতুন object', o > 1 ? [['name', '"Rafi"', o === 2 ? 'on' : 'ok']] : [], { min: 1, c: 'on' }) : null, o ? ar('l', -62, 45, 62, 45, 'good', { s: '[[Prototype]]' }) : null]), Con(log)]);
    T.s('c', 'একটা Person বানাবো, `new` ছাড়াই।'); o = 1; T.s('1', 'ধাপ ১: খালি object, সাথে **prototype এর দড়ি** বাঁধা।'); o = 2; T.s('2', 'ধাপ ২: constructor চললো, this = এই নতুন object। name বসলো।'); o = 3; T.s('3', 'ধাপ ৩: constructor কিছু ফেরত দেয়নি, তাই আমাদের object ই যাবে।'); o = 4; log.push('Hi Rafi true'); T.s('r', '`hi` নিজের কাছে নেই, দড়ি ধরে prototype এ পেলো। 🎉'); return log;
  } });

F('class-extends', { ch: 8, t: 'class ও extends: পর্দার আড়ালে prototype', run: true,
  story: '🐕 Dog হলো Animal এর সন্তান। `super` মানে “**মা-বাবারটা আগে করো**, তারপর আমারটা”।',
  tip: 'class মানে prototype এরই সুন্দর লেখা। সন্তানের constructor এ this ছোঁয়ার আগে super() লাগবেই।', say: 'class হলো prototype inheritance এর syntactic sugar; method থাকে prototype এ, #field সত্যিকারের private।',
  code: `class Animal {
  constructor(name) { this.name = name; } //@ac
  speak() { return this.name + " makes a sound"; } //@as
}
class Dog extends Animal {
  constructor(name) { super(name); } //@dc
  speak() { return super.speak() + ", woof"; } //@ds
}
const d = new Dog("Rex"); //@n
console.log(d.speak()); //@s
console.log(typeof Dog); //@t`,
  go(T) {
    const log = []; let h = '', made = false, nm = false; T.show(() => ({}), () => [Sc('s', 640, 110, [made ? ob('d', -220, 10, 'd', nm ? [['name', '"Rex"', 'ok']] : [], { min: 1, c: 'on' }) : null, ob('dp', 0, 10, 'Dog.prototype', [['speak', 'ƒ', h === 'd' ? 'on' : '']]), ob('ap', 220, 10, 'Animal.prototype', [['speak', 'ƒ', h === 'a' ? 'on' : '']], { w: 160 }), made ? ar('l1', -143, 42, -77, 42, 'good') : null, ar('l2', 77, 42, 138, 42, 'good')]), Con(log, { rows: 2 })]);
    T.s('n', 'দুই class মানে আসলে দুইটা prototype বাক্স, দড়ি দিয়ে বাঁধা।'); made = true; T.s('dc', 'new Dog: আগে `super(name)`, মানে Animal এর constructor।'); nm = true; T.s('ac', 'Animal name বসালো।'); h = 'd'; T.s('ds', 'd.speak(): নিজের কাছে নেই, **Dog.prototype** এ পেলো।'); h = 'a'; T.s('as', '`super.speak()` মানে এক ধাপ উপরে, **Animal** এরটা।'); log.push('Rex makes a sound, woof'); h = ''; T.s('s', 'দুজনেরটা জুড়ে উত্তর।'); log.push('function'); T.s('t', 'class আসলে একটা **function**! জাদু কিছু না।'); return log;
  } });

F('composition', { ch: 8, t: 'Composition: লেগো দিয়ে বানানো', run: true,
  story: '🧩 হাঁস উড়তেও পারে, সাঁতারও কাটে। “উড়ন্ত প্রাণী”র সন্তান নাকি “সাঁতারু”র সন্তান? ঝামেলা! তার চেয়ে **ক্ষমতাগুলো লেগোর মতো** জুড়ে দাও।',
  tip: '“সে কী” (is-a) না ভেবে “সে **কী পারে**” (can-do) ভাবো। React hooks ও এই বুদ্ধি।', say: 'গভীর inheritance শক্ত হয়ে যায়; ছোট ফাংশন জুড়ে আচরণ বানানো (composition) নমনীয়।',
  code: `const canFly = (o) => ({ ...o, fly: () => o.name + " flies" }); //@f
const canSwim = (o) => ({ ...o, swim: () => o.name + " swims" }); //@s
const duck = canSwim(canFly({ name: "Duck" })); //@d
const fish = canSwim({ name: "Fish" }); //@h
console.log(duck.fly(), "|", duck.swim()); //@r
console.log("fly" in fish); //@x`,
  go(T) {
    const log = [], d = [['name', '"Duck"']], f = []; T.show(() => ({}), () => [Sc('s', 460, 130, [ob('d', -110, 0, '🦆 duck', d.map((r) => [...r, r[0] === 'name' ? '' : r[0] === 'fly' ? 'a' : 'ok']), { min: 3 }), f.length ? ob('h', 110, 0, '🐟 fish', f.map((r) => [...r, r[0] === 'name' ? '' : 'ok']), { min: 3 }) : null]), Con(log, { rows: 2 })]); T.s('d', 'শুরুতে শুধু নাম।'); d.push(['fly', 'ƒ']); T.s('f', 'canFly দিয়ে **ওড়ার টুকরা** লাগালাম।'); d.push(['swim', 'ƒ']); T.s('s', 'canSwim দিয়ে **সাঁতারের টুকরা**।'); f.push(['name', '"Fish"'], ['swim', 'ƒ']); T.s('h', 'মাছের জন্য শুধু সাঁতার। ওড়া দরকার নেই!'); log.push('Duck flies | Duck swims'); T.s('r', 'হাঁস দুটোই পারে।'); log.push('false'); T.s('x', 'মাছ ওড়ে না। যার যা দরকার, তাই।'); return log;
  } });
