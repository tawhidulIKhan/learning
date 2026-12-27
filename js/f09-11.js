/* ফ্রন্টএন্ড ৯–১১ : Async, Modern JS, TypeScript */
F('event-loop', { ch: 9, t: 'Event Loop: একজন শেফ, দুই লাইন', run: true,
  story: '👨‍🍳 `setTimeout(fn, 0)` মানে তো শূন্য সেকেন্ড পরে, তবু Promise টা আগে চললো কেন? রেস্টুরেন্টে শেফ **একজন** (call stack)। হাতের রান্না শেষ না করে সে কিছুই দেখে না। শেষ হলে আগে **VIP লাইনের সবাইকে** (Promise) খাওয়ায়, তারপর সাধারণ লাইন (setTimeout) থেকে **একজনকে**। তুমি শূন্য সেকেন্ড বলেও সাধারণ লাইনেই দাঁড়িয়েছ।',
  tip: 'ধাঁধা মেলানোর নিয়ম: আগে সব সাধারণ কোড, তারপর সব microtask, তারপর একটা macrotask, আবার সব microtask। `await` এর পরের লাইনগুলো microtask। setTimeout এ দেওয়া সময়টা গ্যারান্টি না, মানে শুধু “এর **আগে** চলবে না”।', say: 'JavaScript এ একটাই call stack। সেটা খালি হলে event loop আগে সব microtask, যেমন Promise এর callback, শেষ করে। তারপর setTimeout এর মতো একটা macrotask নেয়, আর মাঝে দরকার হলে স্ক্রিন আঁকে।',
  code: `console.log("1"); //@1
setTimeout(() => console.log("2"), 0); //@2
Promise.resolve().then(() => console.log("3")); //@3
queueMicrotask(() => console.log("4")); //@4
(async () => {
  console.log("5"); //@5
  await null; //@w
  console.log("6"); //@6
})();
console.log("7"); //@7`,
  go(T) {
    const s = loopKit(T); const r = (t, f, m) => { s.stack = [f]; s.log.push(t); T.s(t, m); s.stack = []; }; r('1', 'log 1', 'সোজা কোড, সাথে সাথে চলে: **1**'); s.web = ['timer → 2']; T.s('2', 'setTimeout: টাইমার ব্রাউজারকে দিলাম। 0ms হলেও **এখনই চলবে না**।'); s.web = []; s.macro = ['log 2']; T.s('2', 'সময় শেষ, callback সাধারণ লাইনে দাঁড়ালো।'); s.micro = ['log 3']; T.s('3', 'Promise এর then গেলো **VIP লাইনে**।'); s.micro.push('log 4'); T.s('4', 'এটাও VIP লাইনে।'); r('5', 'async ƒ', 'async ফাংশনও প্রথম `await` পর্যন্ত **সোজা চলে**: 5'); s.micro.push('log 6'); T.s('w', '`await` এ এসে থামলো। বাকিটা (6) VIP লাইনে।'); r('7', 'log 7', 'সোজা কোডের শেষ লাইন: 7'); T.ask('stack খালি। এবার কে আগে?', ['setTimeout এর 2', 'Promise এর 3'], 1); for (const k of ['3', '4', '6']) { s.micro.shift(); r(k, 'log ' + k, `VIP লাইন থেকে **${k}**। VIP শেষ না হওয়া পর্যন্ত অন্যরা অপেক্ষা।`); } s.macro = []; r('2', 'log 2', 'VIP খালি! অবশেষে সাধারণ লাইনের **2**।'); T.s('2', 'ক্রম: 1 5 7 3 4 6 2'); return s.log;
  } });

F('event-loop-2', { ch: 9, t: 'Event Loop কঠিনটা: ভেতরে ভেতরে কাজ', run: true,
  story: '🌀 আগের রেস্টুরেন্টেই, এবার একটু কঠিন। VIP অতিথি খেতে খেতে **আরেকজন VIP ডেকে আনলো**। তাকে কি পরের দফায় খাওয়াবে? না, এই দফাতেই! আর একজন সাধারণ অতিথির কাজ শেষ হলেই শেফ আবার ঘাড় ঘুরিয়ে দেখে: “নতুন VIP এলো নাকি?”',
  tip: 'প্রতিটা macrotask এর **পরেই** microtask এর লাইন পুরো খালি হয়, মাঝখানে যোগ হওয়া সবাইসহ। তাই microtask যদি নিজেকেই বারবার call করে, সাধারণ লাইন কোনোদিন সুযোগ পায় না আর পেজ জমে যায়। খাতায় দুইটা লাইন এঁকে ধাপে ধাপে লেখো, কখনো ভুল হবে না।', say: 'microtask চলার সময় নতুন microtask যোগ হলে সেটাও ওই দফাতেই চলে, পরের macrotask এর আগে। প্রতিটা macrotask শেষে microtask এর লাইন আবার পুরো খালি করা হয়।',
  code: `setTimeout(() => console.log("t1"), 0); //@a
Promise.resolve().then(() => {
  console.log("p1"); //@p1
  setTimeout(() => console.log("t2"), 0); //@t2
  Promise.resolve().then(() => console.log("p2")); //@p2
});
setTimeout(() => {
  console.log("t3"); //@t3
  Promise.resolve().then(() => console.log("p3")); //@p3
}, 0);
console.log("sync"); //@s`,
  go(T) {
    const s = loopKit(T), L = (x, tag, m) => { s.stack = [x]; s.log.push(x); T.s(tag, m); s.stack = []; }; s.macro = ['t1']; T.s('a', 't1 সাধারণ লাইনে।'); s.micro = ['p1']; T.s('p1', 'p1 VIP লাইনে।'); s.macro.push('t3'); T.s('t3', 't3 সাধারণ লাইনে।'); L('sync', 's', 'সোজা কোড আগে: sync'); s.micro = []; L('p1', 'p1', 'VIP: **p1** চলছে…'); s.macro.push('t2'); T.s('t2', 'চলতে চলতে t2 কে সাধারণ লাইনের **শেষে** রাখলো।'); s.micro = ['p2']; T.s('p2', 'আর p2 কে VIP লাইনে।'); T.ask('এবার কে?', ['t1', 'p2'], 1); s.micro = []; L('p2', 'p2', 'VIP এখনো খালি হয়নি, তাই **p2**।'); s.macro.shift(); L('t1', 'a', 'এবার একটা সাধারণ কাজ: t1'); s.macro.shift(); L('t3', 't3', 'VIP খালি, তাই পরেরটা: t3'); s.micro = ['p3']; T.s('p3', 't3 একটা VIP কাজ রেখে গেলো।'); T.ask('t2 নাকি p3?', ['t2', 'p3'], 1); s.micro = []; L('p3', 'p3', 't2 এর আগেই **p3**!'); s.macro = []; L('t2', 't2', 'সবার শেষে t2।'); return s.log;
  } });

F('promise-chain', { ch: 9, t: 'Promise chain: রিলে দৌড়', run: true, in: { fail: 'না' }, opts: { fail: ['না', 'orders'] },
  story: '🏃 রিলে দৌড়ে একজন শেষ করে পরের জনের হাতে **লাঠি** দেয়, `then` ও তার ফল পরের `then` কে দেয়। মাঝে কেউ হোঁচট খেলে? বাকি দৌড়বিদরা আর দৌড়ায় না, খবর সোজা চলে যায় **প্রাথমিক চিকিৎসার** তাঁবুতে (catch)। তাঁবু থেকে সুস্থ হয়ে ফিরলে দৌড় কিন্তু **আবার চলে**।',
  tip: 'একটা catch পুরো chain এর ভুল ধরে, আর catch এর পরের then আবার চলে, এটা অনেকে জানে না। সবচেয়ে সাধারণ বাগ: then এর ভেতরে `return` ভুলে যাওয়া। তখন লাঠি হাতবদল হয় না, পরের জন পায় undefined আর অপেক্ষাও করে না।', say: 'then এর ফল পরের then এ যায়, আর মাঝে কোথাও ভুল হলে সোজা নিচের catch এ পৌঁছায়। catch সামলে নিলে chain আবার চলতে থাকে, আর finally দুই ক্ষেত্রেই চলে।',
  code: ({ fail }) => `const step = (name, bad) =>
  bad ? Promise.reject(new Error(name)) : Promise.resolve(name);
step("user") //@a
  .then((u) => { console.log(u); return step("orders", ${fail === 'orders'}); }) //@b
  .then((o) => console.log(o)) //@c
  .catch((e) => console.log("catch " + e.message)) //@d
  .finally(() => console.log("done")); //@e`,
  go(T, { fail }) {
    const bad = fail === 'orders', log = [], st = ['user', 'then 1', 'then 2', 'catch', 'finally'], c = {}; let at = 0, pk = '⏳ pending', pc = 'on'; T.show(() => ({}), () => [Flow('f', st, at, pk, { c, pc }), Con(log)]); T.s('a', 'শুরু। Promise এখন **pending**: ফল এখনো আসেনি।'); pk = '✅ user'; pc = 'ok'; T.s('a', 'fulfilled! লাঠি পরের জনের কাছে।'); at = 1; log.push('user'); T.s('b', 'then 1 লাঠি পেলো আর নতুন Promise return করলো।');
    if (bad) { pk = '❌ Error'; pc = 'no'; T.s('b', 'orders আনতে গিয়ে **এরর**!'); c[2] = 'dim'; at = 3; log.push('catch orders'); T.s('d', 'then 2 কে **টপকে** সোজা catch এ।'); } else { at = 2; pk = '✅ orders'; log.push('orders'); T.s('c', 'orders ও এসেছে।'); c[3] = 'dim'; } at = 4; pk = '🏁'; pc = 'b'; log.push('done'); T.s('e', bad ? 'finally সব অবস্থাতেই চলে।' : 'কোনো এরর নেই, তাই catch বাদ। finally চললো।'); return log;
  } });

F('await-parallel', { ch: 9, t: 'await: একে একে না একসাথে?', run: true, in: { how: 'একে একে' }, opts: { how: ['একে একে', 'Promise.all'] },
  story: '🍳 ভাত হতে ২০ মিনিট, ডিম হতে ২০ মিনিট। ভাত নামিয়ে তবে ডিম বসাবে? ৪০ মিনিট, সবাই ক্ষুধায় কাতর! চুলা তো দুইটা, **একসাথে** বসাও, ২০ মিনিটেই টেবিলে। পরপর দুইটা `await` লিখলে তুমি ঠিক ওই ৪০ মিনিটের রান্নাই করছ, অথচ কোড দেখে মনে হয় সব ঠিক।',
  tip: 'নিজেকে জিজ্ঞেস করো: দ্বিতীয় কাজটার কি প্রথমটার **ফল দরকার**? না হলে `await Promise.all([a(), b()])`। সময় লাগে সবচেয়ে ধীরটার সমান। লুপের ভেতরে await দেখলে থামো, ধীর পেজের খুব সাধারণ কারণ ওটা।', say: 'দুইটা কাজ একে অন্যের উপর নির্ভর না করলে পরপর await করা মানে অকারণে সময় যোগ করা। Promise.all দিয়ে একসাথে শুরু করলে মোট সময় হয় শুধু সবচেয়ে ধীর কাজটার সমান।',
  code: ({ how }) => `const get = (x) => new Promise((r) => setTimeout(() => r(x), 100));
(async () => {
${how === 'Promise.all' ? `  const [a, b] = await Promise.all([get("ভাত"), get("ডিম")]); //@a
  // দুটোই একসাথে চলছে //@b` : `  const a = await get("ভাত"); //@a
  const b = await get("ডিম"); //@b`}
  console.log(a, b); //@r
})();`,
  go(T, { how }) {
    const P = how === 'Promise.all', log = []; let now = 0, e = []; T.show(() => ({ 'সময়': now + 'ms' }), () => [Time('t', [{ n: '🍚 ভাত', ev: e.filter((x) => x.n === 0) }, { n: '🥚 ডিম', ev: e.filter((x) => x.n === 1) }], { max: 240, now, tick: 50 }), Con(log)]); e.push({ n: 0, t: 0, to: 100, s: '…', c: 'on' }); if (P) e.push({ n: 1, t: 0, to: 100, s: '…', c: 'on' }); T.s('a', P ? 'দুই চুলায় **একসাথে** বসালাম।' : 'ভাত বসালাম। await মানে এখানে দাঁড়িয়ে অপেক্ষা।'); now = 100; e.forEach((x) => { x.c = 'ok'; x.s = '✔'; }); e = e.map((x) => ({ ...x })); if (!P) { T.s('a', 'ভাত হলো। এতক্ষণ ডিম **শুরুই হয়নি**!'); e.push({ n: 1, t: 100, to: 200, s: '…', c: 'on' }); T.s('b', 'এখন ডিম বসালাম।'); now = 200; e[1] = { n: 1, t: 100, to: 200, s: '✔', c: 'ok' }; } log.push('ভাত ডিম'); T.s('r', P ? 'মাত্র **১০০ms**! ⚡' : 'মোট **২০০ms** লাগলো। অর্ধেক সময় নষ্ট।'); return log;
  } });

const CMB = { all: ['ok 100', 'সবাই সফল হলে তবেই। একজন fail করলেই সব শেষ।'], allSettled: ['', 'সবার শেষ হওয়া পর্যন্ত অপেক্ষা, fail হলেও ঠিক আছে।'], race: ['', 'যে **আগে শেষ** করে (সফল বা ব্যর্থ), তার ফলই ফল।'], any: ['', 'যে **আগে সফল** হয়। fail গুলোকে পাত্তা দেয় না।'] };
F('combinators', { ch: 9, t: 'all, allSettled, race, any', run: true, in: { method: 'all' }, opts: { method: Object.keys(CMB) },
  story: '🏁 তিন দৌড়বিদ: A ১০০ms এ **হোঁচট খেয়ে পড়ে**, B ২০০ms এ পৌঁছায়, C ৩০০ms এ। দৌড় একটাই, কিন্তু চার রেফারির রায় চার রকম। all বলে “একজন পড়েছে, দল বাদ!” allSettled বলে “সবার খবর লিখে দিচ্ছি”। race বলে “প্রথম ঘটনা A এর পড়ে যাওয়া”। any বলে “B জিতেছে, পড়া জনকে গুনি না”।',
  tip: 'কী চাও তা থেকে বাছো। পেজের সব তথ্যই লাগবে: all। ড্যাশবোর্ডের এক অংশ ফেল করলেও বাকিটা দেখাবে: allSettled। টাইমআউট বসাবে: race। কয়েকটা সার্ভারের যেকোনো একটা সাড়া দিলেই চলে: any।', say: 'all একটা ব্যর্থ হলেই ব্যর্থ। allSettled কখনো ব্যর্থ হয় না, সবার অবস্থা জানায়। race প্রথম যে শেষ হয় তার ফল নেয়, সফল হোক বা ব্যর্থ। any প্রথম সফলটা নেয়।',
  code: ({ method }) => `const run = (n, ms, bad) => new Promise((ok, no) =>
  setTimeout(() => (bad ? no(new Error(n)) : ok(n)), ms));
Promise.${method}([run("A", 100, true), run("B", 200), run("C", 300)]) //@s
  .then((v) => console.log(${method === 'allSettled' ? 'v.map((x) => x.status).join(" ")' : '"সফল " + v'})) //@y
  .catch((e) => console.log("ব্যর্থ " + e.message)); //@n`,
  go(T, { method: m }) {
    const log = []; let now = 0; const ev = (t, bad) => [{ t: 0, to: Math.max(14, Math.min(t, now)), s: now >= t ? (bad ? '✗' : '✔') : '', c: now >= t ? (bad ? 'no' : 'ok') : 'on' }]; T.show(() => ({ 'সময়': now + 'ms' }), () => [Time('t', [{ n: 'A', ev: ev(100, 1) }, { n: 'B', ev: ev(200) }, { n: 'C', ev: ev(300) }], { max: 320, now, tick: 100 }), Con(log)]); T.s('s', 'তিনজন একসাথে দৌড় শুরু। রেফারি: **' + m + '**।'); now = 100; T.ask(`A হোঁচট খেলো। ${m} কি এখনই রায় দেবে?`, ['হ্যাঁ', 'না'], m === 'all' || m === 'race' ? 0 : 1);
    if (m === 'all' || m === 'race') { log.push('ব্যর্থ A'); T.s('n', `A ব্যর্থ! **${m}** সাথে সাথে reject করলো। ${CMB[m][1]}`); return log; } T.s('s', `A ব্যর্থ, কিন্তু ${m} অপেক্ষা করছে।`); now = 200; if (m === 'any') { log.push('সফল B'); T.s('y', `B সফল, সে-ই প্রথম সফল জন! ${CMB.any[1]}`); return log; } T.s('s', 'B সফল। আরও অপেক্ষা…'); now = 300; log.push('rejected fulfilled fulfilled'); T.s('y', `সবার খবর পাওয়া গেছে। ${CMB.allSettled[1]}`); return log;
  } });

F('retry', { ch: 9, t: 'Retry: আবার চেষ্টা, একটু বেশি অপেক্ষা', run: true, in: { fails: 2 }, fix: (i) => (i.fails < 0 || i.fails > 4) && 'fails ০ থেকে ৪ দাও।',
  story: '📞 ফোন ব্যস্ত। সাথে সাথে আবার, আবার, আবার? লাইন আরও জ্যাম হবে। বুদ্ধিমান মানুষ ১ মিনিট পর করে, তারপর ২ মিনিট, তারপর ৪। সার্ভার হাঁপিয়ে গেলেও একই কথা: হাজারটা অ্যাপ একসাথে বারবার ধাক্কা দিলে সে আর **দাঁড়াতেই পারবে না**, একটু ফাঁক দিলে সামলে ওঠে।',
  tip: 'প্রতিবার অপেক্ষা **দ্বিগুণ** করো (exponential backoff), একটা সীমা রাখো, আর একটু এলোমেলো সময় (jitter) মেশাও যাতে সবাই একই মুহূর্তে ফিরে না আসে। 404 বা 400 এ আবার চেষ্টা বৃথা। পেমেন্টে সাবধান, দুইবার টাকা কেটে যেতে পারে। (fails = প্রথম কয়বার ব্যর্থ হবে)', say: 'ব্যর্থ হলে সাথে সাথে না করে প্রতিবার দ্বিগুণ সময় অপেক্ষা করে চেষ্টা করি, সাথে একটু jitter, আর সর্বোচ্চ কয়বার তার সীমা রাখি। শুধু সেই কাজই retry করি যেটা দুইবার হলেও ক্ষতি নেই।',
  code: ({ fails }) => `const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function retry(fn, retries = 3, delay = 10) {
  try { return await fn(); } //@t
  catch (e) {
    if (retries === 0) throw e; //@x
    console.log("wait " + delay); //@w
    await sleep(delay);
    return retry(fn, retries - 1, delay * 2); //@r
  }
}
let n = 0;
const call = async () => { if (n++ < ${fails}) throw new Error("busy"); return "ok"; };
retry(call).then(console.log, (e) => console.log("fail " + e.message)); //@y`,
  go(T, { fails }) {
    const log = [], ev = []; let now = 0, d = 10, left = 3; T.show(() => ({ retries: left, delay: d }), () => [Time('t', [{ n: '📞 চেষ্টা', ev: ev.filter((e) => !e.to) }, { n: '😴 অপেক্ষা', ev: ev.filter((e) => e.to) }], { max: 90, now, tick: 10 }), Con(log)]); for (let k = 0; ; k++) { const bad = k < fails; ev.push({ t: now, s: bad ? '✗' : '✔', c: bad ? 'no' : 'ok' }); T.s('t', `${bn(k + 1)} নম্বর চেষ্টা: ${bad ? 'ব্যস্ত 😣' : '**সফল!**'}`); if (!bad) { log.push('ok'); T.s('y', 'ফল পেয়ে গেছি।'); return log; } if (!left) { log.push('fail busy'); T.s('x', 'আর সুযোগ নেই, হাল ছাড়লাম।'); return log; } log.push('wait ' + d); ev.push({ t: now, to: now + d, s: String(d), c: 'on' }); now += d; T.s('w', `**${d}ms** অপেক্ষা।`); d *= 2; left--; T.s('r', `আবার চেষ্টা, পরের বার অপেক্ষা হবে ${d}ms।`); }
  } });

F('run-limit', { ch: 9, t: 'Concurrency limit: দুজন কর্মী', run: true,
  story: '👷👷 ৫০০টা ছবি আপলোড করবে। একসাথে সব? ব্রাউজার আর সার্ভার দুজনেই কাহিল। একটা একটা করে? সন্ধ্যা হয়ে যাবে। মাঝামাঝি: ২ জন কর্মী রাখো, যার হাত খালি হয় সে **নিজেই পরের বাক্সটা** তুলে নেয়। কেউ বসে থাকে না, আবার একসাথে ২টার বেশিও চলে না।',
  tip: '`next++` হলো টিকিট মেশিন, প্রতিবার নতুন নম্বর দেয়। দুই কর্মী একই নম্বর পাবে না, কারণ JavaScript এক মুহূর্তে একটাই লাইন চালায়। ২টা করে ভাগ করে Promise.all দিলে কিন্তু এক জিনিস না: সেখানে দ্রুতজনকে ধীরজনের জন্য বসে থাকতে হয়।', say: 'নির্দিষ্ট সংখ্যক worker চালাই, সবাই একটা shared index থেকে পরের কাজটা তোলে। ফল results[i] তে রাখি, তাই কে আগে শেষ করলো তাতে ক্রম বদলায় না।',
  code: `const job = (n, ms) => () => new Promise((r) =>
  setTimeout(() => { console.log(n); r(n); }, ms));
async function runWithLimit(tasks, limit) {
  const results = [];
  let next = 0;
  async function worker() {
    while (next < tasks.length) {
      const i = next++; //@n
      results[i] = await tasks[i](); //@d
    }
  }
  await Promise.all(Array.from({ length: limit }, worker)); //@s
  return results;
}
runWithLimit([job("A", 60), job("B", 150), job("C", 40), job("D", 80), job("E", 50)], 2)
  .then((r) => console.log(r.join(""))); //@r`,
  go(T) {
    const log = [], J = [['A', 60], ['B', 150], ['C', 40], ['D', 80], ['E', 50]], ev = [[], []], end = [0, 0], cur = [null, null]; let next = 0, now = 0; T.show(() => ({ next }), () => [Arr('q', J.map((j) => j[0]), { idx: false, label: 'বাক্সগুলো', c: (i) => log.includes(J[i][0]) ? 'ok' : i < next ? 'on' : '' }), Time('t', ev.map((e, i) => ({ n: 'কর্মী ' + bn(i + 1), ev: e.map((x) => ({ ...x, c: x.to <= now ? 'ok' : 'on' })) })), { max: 240, now, tick: 40 }), Con(log)]); const take = (w) => { const i = next++; cur[w] = i; end[w] = now + J[i][1]; ev[w].push({ t: now, to: end[w], s: J[i][0] }); T.s('n', `কর্মী ${bn(w + 1)} নিলো **${J[i][0]}** (${J[i][1]}ms)।`); }; T.s('s', 'দুজন কর্মী কাজ শুরু করবে।'); take(0); take(1); while (cur.some((c) => c !== null)) { const w = cur[0] !== null && (cur[1] === null || end[0] <= end[1]) ? 0 : 1; now = end[w]; log.push(J[cur[w]][0]); T.s('d', `${J[cur[w]][0]} শেষ। কর্মী ${bn(w + 1)} এর হাত **খালি**।`); cur[w] = null; if (next < J.length) take(w); } log.push('ABCDE'); T.s('r', 'শেষ হয়েছে এলোমেলো ক্রমে, কিন্তু ফল **যার যার জায়গায়**: ABCDE।'); return log;
  } });

F('abort-race', { ch: 9, t: 'Race condition: দেরিতে আসা পুরনো উত্তর', concept: true, in: { fix: 'নেই' }, opts: { fix: ['নেই', 'AbortController'] },
  story: '📮 সার্চে “re” লিখলে, একটা চিঠি গেলো। তারপর “react” লিখলে, আরেকটা চিঠি। দ্বিতীয়টার উত্তর আগে এলো, স্ক্রিনে ঠিক ফল। এক সেকেন্ড পর হেলেদুলে এলো **প্রথম চিঠির উত্তর**, আর নতুনটার উপরে বসে গেলো! বক্সে লেখা “react”, নিচে “re” এর ফল।',
  tip: 'যে আগে যায় সে আগে ফেরে, এমন কোনো কথা নেই। নতুন খোঁজ পাঠানোর আগে পুরনোটা `controller.abort()` করো, useEffect এর cleanup এ রাখলে সবচেয়ে পরিষ্কার। এই বাগ নিজের দ্রুত নেটে ধরা পড়ে না, ধীর নেটের ইউজার পায়।', say: 'Request যে ক্রমে যায়, উত্তর সেই ক্রমে নাও ফিরতে পারে। তাই নতুন request এর আগে AbortController দিয়ে পুরনোটা বাতিল করি, অথবা পুরনো উত্তর এলে ফেলে দিই। React Query এটা নিজেই সামলায়।',
  code: ({ fix }) => `let ctrl;
async function search(q) {
${fix === 'নেই' ? '' : '  ctrl?.abort(); // আগেরটা বাতিল //@x\n'}  ctrl = new AbortController();
  const res = await fetch("/api?q=" + q, { signal: ctrl.signal }); //@f
  show(await res.json()); //@s
}
search("re"); //@a
search("react"); //@b`,
  go(T, { fix }) {
    const ok = fix !== 'নেই'; let now = 0, e1 = { t: 0, to: 300, s: 're', c: 'on' }, e2 = null, scr = '…', sc = ''; T.show(() => ({}), () => [Time('t', [{ n: '“re”', ev: [e1] }, { n: '“react”', ev: e2 ? [e2] : [] }], { max: 340, now, tick: 50 }), Win('w', 260, 60, [{ k: 'r', x: 20, y: 12, w: 220, h: 36, s: scr, c: sc }], 'স্ক্রিন')]); T.s('a', '“re” এর খোঁজ গেলো। সার্ভার ব্যস্ত, **দেরি হবে**।'); now = 100; if (ok) { e1 = { t: 0, to: 100, s: '✗ বাতিল', c: 'no' }; T.s('x', 'নতুন খোঁজের আগে পুরনোটা **বাতিল**।'); } e2 = { t: 100, to: 200, s: 'react', c: 'on' }; T.s('b', '“react” এর খোঁজ গেলো।'); now = 200; e2 = { ...e2, c: 'ok' }; scr = 'react এর ফল ✔'; sc = 'ok'; T.s('s', '“react” এর উত্তর আগে এলো। স্ক্রিন ঠিক আছে।'); now = 300; if (ok) T.s('s', 'পুরনো উত্তর আর আসেই না। স্ক্রিন **ঠিকই থাকলো**। ✅'); else { T.ask('এবার “re” এর উত্তর এলো। স্ক্রিনে কী হবে?', ['react এর ফল থাকবে', 're এর ফল বসে যাবে'], 1); e1 = { ...e1, c: 'no' }; scr = 're এর ফল ✗'; sc = 'no'; T.s('s', 'পুরনো উত্তর এসে **নতুনটা মুছে দিলো**! বক্সে “react”, ফল “re” এর। 🐛'); }
  } });

F('long-task', { ch: 9, t: 'Long task: জ্যাম লাগা রাস্তা', concept: true, in: { how: 'এক টানে' }, opts: { how: ['এক টানে', 'ভেঙে ভেঙে'] },
  story: '🚛 বাটনে ক্লিক করলে, কিছুই হলো না। আধা সেকেন্ড পর হঠাৎ সব একসাথে নড়ে উঠলো। কী হয়েছিল? ব্রাউজারের রাস্তা **এক লেনের**। একটা লম্বা ট্রাক (ভারী হিসাব) ঢুকেছে, পেছনে তোমার ক্লিক অ্যাম্বুলেন্সের মতো আটকে। ট্রাকটাকে **ছোট ছোট গাড়িতে** ভাগ করলে ফাঁক দিয়ে অ্যাম্বুলেন্স বেরিয়ে যেতো।',
  tip: '৫০ms এর বেশি একটানা কাজকে বলে long task। কাজ টুকরা করে মাঝে মাঝে রাস্তা ছেড়ে দাও (setTimeout বা `scheduler.yield()`), আর সত্যিই ভারী হিসাব পাঠাও Web Worker এ, মানে আলাদা রাস্তায়। শুধু async লিখলে হয় না, হিসাবটা তখনও একই লেনে।', say: 'Main thread একটাই, তাই ৫০ms এর বেশি একটানা কাজ করলে ক্লিকের সাড়া আটকে যায় আর INP খারাপ হয়। কাজ ছোট টুকরায় ভাগ করে মাঝে জায়গা ছাড়ি, বা Web Worker এ পাঠাই।',
  code: ({ how }) => how === 'এক টানে' ? `for (const item of bigList) { //@w
  process(item);
} // ২০০ms ধরে কেউ ঢুকতে পারে না //@e` : `for (const chunk of chunks(bigList)) { //@w
  chunk.forEach(process);
  await scheduler.yield(); // রাস্তা ছেড়ে দিলাম //@y
} //@e`,
  go(T, { how }) {
    const L = how === 'এক টানে', ev = []; let now = 0, ck = [], done = null; T.show(() => ({ 'সময়': now + 'ms' }), () => [Time('t', [{ n: '👆 ক্লিক', ev: ck }, { n: 'main thread', ev }], { max: 260, now, tick: 50 }), Txt('r', done === null ? ' ' : `ক্লিকের সাড়া: ${done}ms পরে`, done > 100 ? 'badt' : 'good')]);
    if (L) { ev.push({ t: 0, to: 200, s: 'ভারী কাজ', c: 'no' }); T.s('w', '২০০ms এর একটা কাজ শুরু হলো।'); now = 60; ck = [{ t: 60, s: '👆', c: 'on' }]; T.s('w', '৬০ms এ তুমি ক্লিক করলে। কিন্তু রাস্তা **বন্ধ**!'); now = 200; T.s('e', 'কাজ শেষ হলো এতক্ষণে।'); ev.push({ t: 200, to: 220, s: '✔', c: 'ok' }); now = 220; done = 160; T.s('e', '১৬০ms পর ক্লিকের সাড়া। ইউজার ভাবছে পেজ হ্যাং! 😤'); } else { for (let i = 0; i < 2; i++) { ev.push({ t: i * 40, to: i * 40 + 40, s: '', c: 'a' }); now = i * 40 + 40; if (i) ck = [{ t: 60, s: '👆', c: 'on' }]; T.s('w', i ? 'দ্বিতীয় টুকরার মাঝে ক্লিক এলো।' : 'প্রথম ছোট টুকরা (৪০ms)।'); T.s('y', 'রাস্তা ছেড়ে দিলাম: “জরুরি কেউ আছ?”'); } ev.push({ t: 80, to: 100, s: '✔', c: 'ok' }); now = 100; done = 40; T.s('y', 'ক্লিক ঢুকে পড়লো! মাত্র **৪০ms** পরে সাড়া। 🎉'); for (let i = 0; i < 3; i++) ev.push({ t: 100 + i * 40, to: 140 + i * 40, s: '', c: 'a' }); now = 220; T.s('e', 'বাকি টুকরাগুলোও শেষ। মোট কাজ একই, কিন্তু কেউ আটকায়নি।'); }
  } });

/* ---------- ১০ ---------- */
F('nullish', { ch: 10, t: '?? আর || : শূন্য কি “কিছু না”?', run: true, in: { value: '0' }, opts: { value: ['0', '""', 'null', 'undefined', '5'] },
  story: '🍪 “কয়টা বিস্কুট নেবে?” তুমি স্পষ্ট বললে **শূন্যটা**। `||` ভাবলো তুমি উত্তরই দাওনি, তাই নিজের মতো ১০টা ধরিয়ে দিলো! `??` ভদ্র: সে জানে শূন্যও একটা উত্তর। শুধু যখন **সত্যিই কেউ উত্তর দেয়নি** (null বা undefined), তখনই সে ডিফল্ট দেয়।',
  tip: '`||` শূন্য, খালি লেখা আর false কেও “নেই” ধরে। তাই ভলিউম ০, ছাড় ০% বা বন্ধ করা সেটিং চুপচাপ বদলে যায়, কোনো এরর ছাড়াই। ডিফল্ট মান বসাতে `??` ই অভ্যাস করো। একই লাইনে দুটো মেশাতে গেলে ব্র্যাকেট লাগে।', say: '?? শুধু null বা undefined হলে ডিফল্ট দেয়। || যেকোনো falsy মানেই দেয়, তাই 0, খালি string বা false এর মতো আসল মান হারিয়ে যায়।',
  code: ({ value }) => `const input = ${value}; //@i
console.log(JSON.stringify(input || 10)); //@o
console.log(JSON.stringify(input ?? 10)); //@n`,
  go(T, { value: v }) {
    const x = { '0': 0, '""': '', null: null, undefined, 5: 5 }[v], a = x || 10, b = x ?? 10, log = []; let s = 0; T.show(() => ({ input: v }), () => [Sc('s', 480, 110, [bx('i', 0, 22, 130, 38, v, 'on', { fs: 20 }), ['||', '??'].map((o, i) => [bx('g' + i, (i ? 1 : -1) * 120, 84, 170, 42, s > i ? `${o}  →  ${JSON.stringify(i ? b : a)}` : o, s > i ? (x === undefined || x === null || (i ? b : a) === x ? 'ok' : 'no') : 'b', { fs: 18 }), ar('r' + i, 0, 42, (i ? 1 : -1) * 110, 62)])]), Con(log, { rows: 1 })]); T.s('i', `ইনপুট এলো **${v}**।`); s = 1; log.push(JSON.stringify(a)); T.s('o', a === x ? '`||`: মানটা truthy, তাই সেটাই রাখলো।' : `\`||\`: ${v} falsy, তাই ডিফল্ট 10 বসালো।${x === 0 || x === '' ? ' **ভুল!**' : ''}`); s = 2; log.push(JSON.stringify(b)); T.s('n', b === x ? '`??`: null/undefined না, তাই **আসল মানটাই** রাখলো। ✅' : '`??`: সত্যিই কিছু নেই, তাই 10।'); return log;
  } });

F('my-map', { ch: 10, t: 'নিজে লিখি: map, filter', run: true, in: { kind: 'map' }, opts: { kind: ['map', 'filter'] },
  story: '🏭 `map` একটা রঙের মেশিন: ৪টা খেলনা ঢুকলে ৪টাই বের হয়, শুধু **রঙ বদলে**। `filter` একটা ছাঁকনি: কেউ পার হয়, কেউ আটকায়, কিন্তু যে পার হয় সে **একটুও বদলায় না**। দুজনেই ভদ্র: পুরনো বাক্সে হাত দেয় না, নতুন বাক্সে সাজিয়ে দেয়।',
  tip: 'যত গুলো ছিল তত গুলোই থাকবে, শুধু value বদলাবে: map। value বদলাবে না, কিছু বাদ পড়বে: filter। কিছু return লাগবে না, শুধু কাজ করাবে: forEach। map এর ভেতরে `{}` দিয়ে `return` ভুললে সবগুলো undefined হয়ে যায়, খুব চেনা বাগ।', say: 'map প্রতিটা element কে বদলে সমান লম্বা নতুন array দেয়, filter শর্ত মেনে কিছু রাখে কিছু বাদ দেয়। দুটোই মূল array তে হাত দেয় না।',
  code: ({ kind }) => kind === 'map' ? `Array.prototype.myMap = function (cb) {
  const out = new Array(this.length); //@o
  for (let i = 0; i < this.length; i++)
    if (i in this) out[i] = cb(this[i], i, this); //@c
  return out;
};
console.log([1, 2, 3, 4].myMap((x) => x * 10)); //@r` : `Array.prototype.myFilter = function (cb) {
  const out = []; //@o
  for (let i = 0; i < this.length; i++)
    if (i in this && cb(this[i], i, this)) out.push(this[i]); //@c
  return out;
};
console.log([1, 2, 3, 4].myFilter((x) => x % 2 === 0)); //@r`,
  go(T, { kind }) {
    const M = kind === 'map', a = [1, 2, 3, 4], out = [], log = []; let i = -1, v, ok; T.show(() => ({ i: i < 0 ? undefined : i }), () => [Arr('a', a, { idx: false, c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Sc('m', 260, 60, [bx('m', 0, 30, 200, 44, M ? 'x × 10' : 'x জোড়?', ok === undefined ? 'b' : ok ? 'ok' : 'no', { fs: 18 })]), Arr('o', out, { idx: false, label: 'out', slots: 4, c: () => 'ok' }), Con(log)]); T.s('o', 'নতুন খালি অ্যারে। আসলটা **ছোঁবো না**।'); for (i = 0; i < 4; i++) { v = a[i]; ok = M || v % 2 === 0; if (ok) out.push(M ? v * 10 : v); T.s('c', M ? `${v} ঢুকলো, **${v * 10}** বের হলো।` : `${v} ${ok ? 'জোড়, **পার হলো**।' : 'বিজোড়, আটকে গেলো।'}`); } i = 9; log.push(JSON.stringify(out)); T.s('r', M ? '৪টা ঢুকেছিল, ৪টাই বের হলো।' : '৪টা ঢুকেছিল, ২টা পার হলো।'); return log;
  } });

F('my-reduce', { ch: 10, t: 'নিজে লিখি: reduce', run: true,
  story: '⛄ বরফের ছোট বল গড়াচ্ছ। প্রতি পাকে একটু বরফ লাগে, বল **বড় হয়**, শেষে একটাই বড় বল। reduce এ সেই বলটার নাম accumulator। মজা হলো বলটা শুধু সংখ্যা হতে হবে এমন না: object, array, এমনকি আরেকটা ফাংশনও হতে পারে। তাই এক reduce দিয়ে map, filter, groupBy সব বানানো যায়।',
  tip: 'প্রতি পাকে বলটা **return করতে** ভুলো না, নইলে পরের পাকে হাতে থাকে undefined। শুরুর মান সবসময় দাও: না দিলে প্রথম element ই বল হয়ে যায়, আর খালি array তে TypeError। সাধারণ যোগফলের বাইরে জটিল হয়ে গেলে for লুপই পড়তে সহজ।', say: 'reduce পুরো array ঘুরে একটা মাত্র ফল জমায়, প্রতি ধাপে আগের জমা আর এখনকার element নিয়ে নতুন জমা return করে। শুরুর মান না দিলে প্রথম element সেটা হয়, আর খালি array তে এরর আসে।',
  code: `Array.prototype.myReduce = function (cb, initial) {
  let acc = initial, i = 0; //@i
  if (arguments.length < 2) acc = this[i++];
  for (; i < this.length; i++)
    acc = cb(acc, this[i], i, this); //@c
  return acc; //@r
};
const cart = [30, 50, 20];
console.log(cart.myReduce((sum, p) => sum + p, 0)); //@p`,
  go(T) { const a = [30, 50, 20], log = []; let acc = 0, i = -1; T.show(() => ({ acc, p: a[i] }), () => [Arr('a', a, { idx: false, label: '🛒 দাম', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Sc('b', 220, 110, [box('b', 0, 55, 40 + acc * 0.6, 40 + acc * 0.6, acc, 'ok', { r: 60, fs: 18 })], 'acc'), Con(log)]); T.s('i', 'শুরুর বল: acc = 0।'); for (i = 0; i < 3; i++) { acc += a[i]; T.s('c', `${a[i]} লাগলো, বল এখন **${acc}**।`); } i = 3; T.s('r', 'অ্যারে শেষ, বলটাই উত্তর।'); log.push('100'); T.s('p', 'মোট দাম 100।'); return log; } });

F('curry', { ch: 10, t: 'Currying: একটা একটা করে দাও', run: true,
  story: '🍔 বার্গারের দোকান: রুটি দিলে, দোকানি বললো “মাংস দাও”। মাংস দিলে, “সস দাও”। সস পেতেই বার্গার তৈরি! মাঝপথে থামার লাভটা দেখো: শুধু **রুটি-মাংস দেওয়া আধা তৈরি** বার্গার রেখে দিলে, পরে শুধু সস বদলে বদলে দশ রকম বানাতে পারো।',
  tip: '`fn.length` বলে মোট কয়টা উপকরণ লাগে। কম পড়লে জমা রেখে নতুন ফাংশন দাও, পূর্ণ হলে চালাও। আসল কাজে লাগে আগে থেকে কিছু ঠিক করে রাখতে, যেমন `const logError = log("ERROR")`। Redux এর `store => next => action` ও এই চেহারার।', say: 'Currying এ অনেক argument এর একটা ফাংশনকে একটা একটা করে argument নেওয়া ফাংশনে বদলানো হয়। আগের argument গুলো closure এ জমে, সব এলে চলে। কিছু argument আগে থেকে বসিয়ে রাখতে কাজে লাগে।',
  code: `const curry = (fn) => function curried(...args) {
  return args.length >= fn.length //@q
    ? fn(...args) //@y
    : (...more) => curried(...args, ...more); //@n
};
const add = curry((a, b, c) => a + b + c);
console.log(add(1)(2)(3)); //@a
console.log(add(1, 2)(3)); //@b`,
  go(T) { const log = []; let g = [], full = false; T.show(() => ({ 'fn.length': 3, 'পেয়েছি': g.length }), () => [Sc('s', 360, 70, [0, 1, 2].map((i) => bx('s' + i, (i - 1) * 100, 35, 84, 52, g[i] ?? '?', g[i] === undefined ? 'ghost' : full ? 'ok' : 'on', { fs: 22 }))), Con(log)]); T.s('a', 'তিনটা ঘর ভরতে হবে।'); for (const v of [1, 2]) { g.push(v); T.s('n', `${v} পেলাম। এখনো ${bn(3 - g.length)}টা বাকি, তাই **নতুন ফাংশন** return করলাম।`); } g.push(3); full = true; log.push('6'); T.s('y', 'তিনটাই পূর্ণ! এবার আসল ফাংশন চললো: 1+2+3 = **6**'); g = []; full = false; T.s('b', 'আবার শুরু, এবার একসাথে দুটো দিই।'); g = [1, 2]; T.s('n', '1 আর 2 একসাথে। আর একটা বাকি।'); g.push(3); full = true; log.push('6'); T.s('y', '3 দিলাম, পূর্ণ: **6**। যেভাবেই দাও, ফল এক।'); return log; } });

F('slugify', { ch: 10, t: 'pipe দিয়ে slugify', run: true,
  story: '🧼 ব্লগের শিরোনাম “ Hello World ” থেকে সুন্দর URL চাই: `hello-world`। কাপড় ধোয়ার মতো ধাপে ধাপে: ধোয়া, শুকানো, ইস্ত্রি। একজনের কাজ শেষ হলে সেটা পরের জনের হাতে যায়। `pipe` হলো মাঝের **কনভেয়র বেল্ট**। প্রতিটা মেশিন ছোট, একটাই কাজ করে, তাই আলাদা করে পরীক্ষাও সহজ।',
  tip: 'pipe চলে বাম থেকে ডানে, যেমন আমরা পড়ি। compose ডান থেকে বামে, গণিতের f(g(x)) এর মতো। ধাপের ক্রম জরুরি: আগে trim না করলে দুই মাথায় বাড়তি `-` থেকে যাবে। নতুন নিয়ম লাগলে বেল্টে আরেকটা মেশিন বসাও, পুরনোগুলোয় হাত দিও না।', say: 'ছোট ছোট ফাংশন জুড়ে বড় কাজ করি, একটার ফল পরেরটার ইনপুট। pipe বাম থেকে ডানে চালায়, compose ডান থেকে বামে। প্রতিটা অংশ আলাদা করে test করা যায়।',
  code: `const pipe = (...fns) => (x) => fns.reduce((acc, f) => f(acc), x); //@p
const slugify = pipe(
  (s) => s.trim(), //@1
  (s) => s.toLowerCase(), //@2
  (s) => s.replace(/\\s+/g, "-"), //@3
);
console.log(slugify("  Hello World ")); //@r`,
  go(T) { const log = [], v = ['"  Hello World "', '"Hello World"', '"hello world"', '"hello-world"']; let i = 0; T.show(() => ({ acc: v[i] }), () => [Flow('f', ['শুরু', 'trim', 'toLowerCase', 'ফাঁকা → -'], i, v[i]), Con(log)]); T.s('p', 'এই লেখাটা URL এ বসাতে হবে।'); i = 1; T.s('1', 'দুই পাশের ফাঁকা **ছাঁটা** হলো।'); i = 2; T.s('2', 'সব **ছোট হাতের**।'); i = 3; T.s('3', 'মাঝের ফাঁকা হয়ে গেলো **-**।'); log.push('hello-world'); T.s('r', 'URL এর জন্য তৈরি!'); return log; } });

F('deep-equal', { ch: 10, t: 'Deep Equal: ভেতর পর্যন্ত মেলানো', fn: 'deepEqual',
  story: '🪞 দেখতে হুবহু এক দুইটা বাক্স। `===` কে জিজ্ঞেস করলে বলে “আলাদা”, কারণ সে শুধু দেখে **একই বাক্স কি না**, ভেতরে তাকায় না। কিন্তু তুমি জানতে চাও ভেতরের জিনিস এক কি না। তাহলে **প্রতিটা খোপ খুলে** মেলাতে হবে, খোপের ভেতরে খোপ থাকলে সেটাও।',
  tip: 'সস্তা পরীক্ষাগুলো আগে করো: একই বাক্স? টাইপ এক? key এর সংখ্যা এক? এগুলোতেই বেশিরভাগ “না” ধরা পড়ে, তারপর ভেতরে ঢোকো। `typeof null` যে “object”, সেটা না সামলালে কোড এখানেই ভাঙে। বড় object এ কাজটা ধীর, তাই React শুধু উপরের তলাই মেলায়।', say: '=== দুই object এর reference মেলায়, ভেতরের মান না। Deep equal টাইপ আর key এর সংখ্যা মিলিয়ে recursion দিয়ে প্রতিটা মান মেলায়। বড় ডেটায় খরচ বেশি, তাই সবখানে ব্যবহার করি না।',
  code: `function deepEqual(a, b) {
  if (Object.is(a, b)) return true; //@s
  if (typeof a !== "object" || typeof b !== "object" || !a || !b)
    return false; //@x
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  if (ka.length !== kb.length) return false; //@k
  return ka.every((k) => Object.hasOwn(b, k) && deepEqual(a[k], b[k])); //@e
}`, in: { a: { x: 1, y: [2, 3] }, b: { x: 1, y: [2, 4] } }, fix: (i) => fixJ('a')(i) || fixJ('b')(i),
  go(T, { a, b }) {
    const A = jTree(a), B = jTree(b); let r; T.show(() => ({}), () => [Row(NTree('a', A, { bw: 44, gap: 12, label: 'a' }), NTree('b', B, { bw: 44, gap: 12, label: 'b' }))]); const set = (p, q, c) => { if (p) p.c = c; if (q) q.c = c; };
    const f = (p, q) => { const x = p.v, y = q.v; set(p, q, 'on'); if (Object.is(x, y)) { set(p, q, 'ok'); T.s('s', `${show(x)} = ${show(y)} ✔`); return true; } if (typeof x !== 'object' || typeof y !== 'object' || !x || !y) { set(p, q, 'no'); T.s('x', `**${jT(x)} ≠ ${jT(y)}**। মেলেনি!`); return false; } if (Array.isArray(x) !== Array.isArray(y)) { set(p, q, 'no'); T.s('x', 'একটা অ্যারে, আরেকটা object।'); return false; } const ka = Object.keys(x); if (ka.length !== Object.keys(y).length) { set(p, q, 'no'); T.s('k', 'খোপের সংখ্যাই আলাদা।'); return false; } T.s('e', `দুটোই ${Array.isArray(x) ? 'অ্যারে' : 'object'}, খোপ ${bn(ka.length)}টা। এক এক করে খুলি।`); for (const k of ka) { const P = p.ch.find((c) => c.k === p.k + '.' + k), Q = q.ch.find((c) => c.k === q.k + '.' + k); if (!Q) { set(P, null, 'no'); T.s('e', `b তে \`${k}\` নেই।`); return false; } if (!f(P, Q)) { set(p, q, 'no'); return false; } } set(p, q, 'ok'); return true; }; r = f(A, B); T.s(r ? 'e' : 'x', r ? 'সব খোপ মিলেছে: **true** 🎉' : 'একটা অমিলই যথেষ্ট: **false**'); return r;
  } });

F('bubbling', { ch: 10, t: 'Event: নামা, লাগা, ওঠা', concept: true, in: { stop: 'না' }, opts: { stop: ['না', 'card এ stopPropagation'] },
  story: '🫧 একটা কার্ডে ক্লিক করলে পেজ খোলে, আর কার্ডের ভেতরে একটা “মুছো” বাটন। বাটন চাপতেই মোছাও হলো, **পেজও খুলে গেলো**! কারণ ক্লিক একটা জায়গায় আটকে থাকে না। পুকুরে ঢিল যেমন **নামে** (capture), তলায় **লাগে** (target), তারপর বুদবুদ **ওঠে** (bubble)। উঠতে উঠতে কার্ডও ক্লিকটা টের পেয়েছে।',
  tip: '`e.target` মানে আসলে যেখানে ক্লিক হলো, `e.currentTarget` মানে এখন যার listener চলছে। উপরের সমস্যায় বাটনে `e.stopPropagation()`। তবে সবখানে এটা দিও না, বাইরে ক্লিক করলে menu বন্ধ হওয়ার মতো জিনিস তখন নীরবে নষ্ট হয়।', say: 'Event তিন ধাপে চলে: উপর থেকে নামে, target এ লাগে, তারপর আবার উপরে ওঠে। ডিফল্টে listener ওঠার সময় চলে, তাই child এ ক্লিক করলে parent ও সেটা টের পায়। stopPropagation দিয়ে মাঝপথে থামানো যায়।',
  code: ({ stop }) => `body.addEventListener("click", log, { capture: true }); //@c
button.addEventListener("click", log); //@t
card.addEventListener("click", (e) => {
  log(e);${stop === 'না' ? '' : '\n  e.stopPropagation(); // বুদবুদ এখানেই শেষ'} //@k
});
body.addEventListener("click", log); //@b`,
  go(T, { stop }) {
    const L = ['body', 'card', 'button'], log = []; let at = 0, dn = true, c = ''; T.show(() => ({ phase: ['capture', 'target', 'bubble'][dn ? (at === 2 ? 1 : 0) : 2] }), () => [Sc('s', 460, 200, [L.map((n, i) => [box('b' + i, -50, 100, 320 - i * 100, 180 - i * 56, '', i === at ? c || 'on' : 'frame', { z: 0, r: 12 }), txt('t' + i, -50, 22 + i * 28, n, 'val', 15)]), bx('ev', 170, 40 + at * 60, 70, 36, dn ? '⬇️ click' : '⬆️ click', 'b')]), Con(log)]);
    log.push('body (নামার সময়)'); T.s('c', 'ক্লিক উপর থেকে **নামছে**। body র capture listener আগে চললো।'); at = 1; T.s('c', 'card পার হলো। ওর capture listener নেই, তাই চুপ।'); at = 2; log.push('button'); T.s('t', 'বাটনে পৌঁছালো: **target**!'); dn = false; at = 1; log.push('card'); T.s('k', 'এবার বুদবুদের মতো **উঠছে**: card এর listener।'); if (stop !== 'না') { c = 'no'; T.s('k', '`stopPropagation()`: বুদবুদ **ফেটে গেলো**। body আর জানবে না।'); return; } at = 0; log.push('body'); T.s('b', 'শেষে body। এই ওঠার কারণেই event delegation সম্ভব।');
  } });

F('delegation', { ch: 10, t: 'Event Delegation: এক দারোয়ান', concept: true,
  story: '💂 ১০০০টা ঘরের প্রতিটা দরজায় একজন করে দারোয়ান, নাকি **মূল গেটে একজন**? যে-ই আসুক গেট দিয়েই যাবে, সে শুধু জিজ্ঞেস করবে “কোন ঘর?” আরও ভালো খবর: কাল নতুন ঘর উঠলেও **নতুন দারোয়ান লাগবে না**। হাজার সারির টেবিলে ক্লিক ধরার বুদ্ধি এটাই।',
  tip: 'ক্লিক উপরে ওঠে বলেই এটা সম্ভব। `e.target.closest("li")` দিয়ে জানো কোন সারি, কারণ আঙুল পড়তে পারে সারির ভেতরের ছবিতে। “পরে যোগ করা সারিতে ক্লিক কাজ করে না” সমস্যার ওষুধও এটা। React ও root এ একজনই দারোয়ান রাখে।', say: 'প্রতিটা item এ listener না দিয়ে parent এ একটাই দিই, bubbling এর কারণে সে সব ক্লিক পায়। closest দিয়ে দেখি কোনটায় হলো। মেমোরি বাঁচে আর পরে যোগ হওয়া item এও কাজ করে।',
  code: `const list = document.querySelector("#list");
list.addEventListener("click", (e) => { //@l
  const li = e.target.closest("li[data-id]"); //@c
  if (!li) return;
  li.remove(); //@r
});
list.append(newItem("চা")); // নতুনটাতেও কাজ করবে //@n`,
  go(T) {
    let it = ['দুধ', 'ডিম', 'রুটি'], h = null, g = '', ev = null; T.show(() => ({ 'listener সংখ্যা': 1 }), () => [Sc('s', 380, 210, [box('ul', 0, 105, 320, 200, '', g || 'frame', { z: 0, r: 14 }), txt('ult', 0, 20, '#list  👂', 'ttl', 15), it.map((n, i) => bx('i' + n, 0, 56 + i * 40, 240, 33, n, n === h ? 'on' : '')), ev ? bx('e', 150, ev, 40, 30, '👆', 'b') : null])]); g = 'a'; T.s('l', 'listener শুধু **একটা**, পুরো তালিকার উপর।'); h = 'ডিম'; ev = 96; g = ''; T.s('c', '“ডিম” এ ক্লিক। ডিমের নিজের কোনো listener নেই।'); ev = 20; g = 'on'; T.s('c', 'ক্লিক **উঠে** এলো #list এ। `e.target` বলে দিলো: ডিম!'); it = it.filter((x) => x !== 'ডিম'); ev = null; g = ''; h = null; T.s('r', 'ডিম মুছে গেলো।'); it.push('চা'); T.s('n', 'নতুন “চা” যোগ হলো। ওর জন্য কিছুই করিনি।'); h = 'চা'; ev = 136; T.s('c', 'চা তে ক্লিক…'); it = it.filter((x) => x !== 'চা'); ev = null; T.s('r', 'এটাও কাজ করলো! 🎉');
  } });

F('generator', { ch: 10, t: 'Generator: থামা যায় এমন ফাংশন', run: true,
  story: '🎟️ সাধারণ ফাংশন এক দমে শেষ হয়, মাঝে থামানো যায় না। Generator হলো টিকিট মেশিন: বোতাম চাপলে **একটা** টিকিট দিয়ে ঘুমিয়ে পড়ে। আবার চাপলে **ঠিক যেখানে থেমেছিল** সেখান থেকে জাগে, সব মনে রেখে। তাই “অসীম” সংখ্যার তালিকাও বানানো যায়, কারণ সে একবারে একটার বেশি বানায় না।',
  tip: '`yield` মানে “এটা নাও, আমি ঘুমাই”, `next()` মানে “ওঠো, পরেরটা দাও”। `for...of` দিয়েও ঘোরানো যায়। বড় ডেটা একটু একটু করে আনতে বা পেজ ধরে ধরে API পড়তে (`async function*`) দারুণ কাজে লাগে।', say: 'Generator এমন ফাংশন যেটা yield এ থেমে মান দেয় আর next call করলে সেখান থেকেই আবার চলে। চাহিদা মতো একটা একটা মান বানায়, তাই অসীম বা অনেক বড় তালিকাতেও মেমোরি লাগে না।',
  code: `function* ids() {
  let id = 1; //@i
  while (true) {
    yield id; // দিয়ে ঘুম //@y
    id++; //@p
  }
}
const g = ids(); //@g
console.log(g.next().value); //@1
console.log(g.next().value); //@2`,
  go(T) { const log = []; let st = '😴 ঘুম', c = 'dimb', id = '–'; T.show(() => ({}), () => [Sc('s', 320, 100, [bx('m', 0, 50, 260, 80, `${st}   id: ${id}`, c, { fs: 20 })], '🎟️ মেশিন'), Con(log)]); T.s('g', 'ids() call করলেও ভেতরের কোড **এখনো চলেনি**! শুধু মেশিন পেলাম।'); st = '🏃 চলছে'; c = 'on'; id = 1; T.s('i', 'next(): মেশিন জাগলো, id = 1।'); st = '😴 ঘুম'; c = 'dimb'; log.push('1'); T.s('y', '`yield` 1 দিয়ে **ওখানেই ঘুমিয়ে গেলো**। while(true) হলেও হ্যাং হয় না!'); st = '🏃 চলছে'; c = 'on'; id = 2; T.s('p', 'আবার next(): ঠিক yield এর পরের লাইন থেকে জাগলো।'); st = '😴 ঘুম'; c = 'dimb'; log.push('2'); T.s('y', '2 দিয়ে আবার ঘুম।'); return log; } });

/* ---------- ১১ TypeScript ---------- */
F('ts-erase', { ch: 11, t: 'TypeScript: পরীক্ষার পর খাতা ফেলা', concept: true,
  story: '🛂 TypeScript এ `user: User` লেখা, সব সবুজ, তবু production এ ভাঙলো: “name is undefined”! কীভাবে? বিমানবন্দরে ব্যাগ পরীক্ষা হয় উড়ার **আগে**, আকাশে আর পরীক্ষক নেই। TypeScript ও কোড চলার আগে দেখে, তারপর সব টাইপ **মুছে ফেলে**। সার্ভার ভুল জিনিস পাঠালে ব্রাউজারে ধরার কেউ নেই।',
  tip: '`as User` লেখা মানে পরীক্ষা করা না, পরীক্ষককে বলা “আমাকে বিশ্বাস করো”। বাইরের ডেটা (API, localStorage, ফর্ম) যেখানে ঢোকে, সেই দরজায় Zod এর মতো সত্যিকারের validation রাখো। দরজায় একবার validate হলে ভেতরে সবখানে টাইপে ভরসা করা যায়।', say: 'TypeScript এর টাইপ শুধু compile এর সময় থাকে, চলার সময় মুছে যায়। তাই API থেকে আসা ডেটা সে check করতে পারে না, ডেটা যেখান দিয়ে ঢোকে, সেখানে Zod এর মতো runtime validation রাখি।',
  code: `function price(p: number): string { //@t
  return "৳" + p.toFixed(2);
}
price("50"); // ❌ TS এখানেই ধরে ফেলে //@e
price(50); //@o
const data = (await res.json()) as { p: number }; //@j
price(data.p); // API "50" পাঠালে? 💥 //@x`,
  go(T) { let at = 0, pk = 'price("50")', pc = 'on', c = {}; T.show(() => ({}), () => [Flow('f', ['তোমার .ts', 'TS পরীক্ষক', 'টাইপ মোছা', 'ব্রাউজার .js'], at, pk, { pc, c })]); T.s('t', 'p অবশ্যই number, এটা লিখে দিলাম।'); at = 1; pc = 'no'; c = { 1: 'no' }; T.s('e', 'string দিয়ে call করলে পরীক্ষক **থামিয়ে দিলো**। ইউজার দেখার আগেই বাগ ধরা।'); at = 0; pk = 'price(50)'; pc = 'ok'; c = {}; T.s('o', 'ঠিক করে আবার।'); at = 1; T.s('o', 'পরীক্ষা পাস ✔'); at = 2; T.s('o', '`: number`, `: string` সব **মুছে গেলো**।'); at = 3; T.s('o', 'ব্রাউজার পায় সাধারণ JS।'); at = 3; pk = 'API: "50"'; pc = 'no'; c = { 3: 'no' }; T.s('j', 'API এর ডেটা আসে **পরীক্ষার পরে**। `as` মানে “বিশ্বাস করো”, check না।'); T.s('x', 'তাই `"50".toFixed` → runtime এ **এরর**! ডেটা ঢোকার জায়গাতেই Zod দিয়ে check করো।'); } });

F('ts-narrow', { ch: 11, t: 'Narrowing: কে হতে পারে?', concept: true, in: { x: 'string' }, opts: { x: ['string', 'number', 'Date'] },
  story: '🕵️ `value` হতে পারে string, number বা Date। এখনই `value.toUpperCase()` লিখলে TypeScript আটকায়, কারণ সংখ্যা হলে তো ভেঙে যাবে। তুমি গোয়েন্দা, সামনে তিন সন্দেহভাজন। প্রতিটা প্রশ্নে **একজন বাদ** পড়ে, শেষে একজনই থাকে। তখন নিশ্চিন্তে তার method call করো।',
  tip: 'গোয়েন্দার প্রশ্ন: `typeof`, `instanceof`, `in`, আর নিজের বানানো `x is User`। TypeScript তোমার if গুলো পড়েই বোঝে কে বাকি। সবাই বাদ পড়লে টাইপ হয় `never`: switch এর শেষে এটা বসালে নতুন কেস ভুলে গেলে compile এর সময়ই ধরা পড়ে।', say: 'Narrowing মানে typeof বা in এর মতো পরীক্ষা দিয়ে union টাইপকে ধাপে ধাপে ছোট করা। TypeScript প্রতিটা if এর পর বোঝে কোন টাইপ বাকি আছে, সব শেষ হলে সেটা never।',
  code: `function format(x: string | number | Date) { //@a
  if (typeof x === "string") //@s
    return x.toUpperCase(); //@sr
  if (x instanceof Date) //@d
    return x.toISOString(); //@dr
  return x.toFixed(2); // এখানে শুধু number //@n
}`,
  go(T, { x }) { let L = ['string', 'number', 'Date'], h = {}; T.show(() => ({ 'আসলে এলো': x }), () => [Sc('s', 440, 70, ['string', 'number', 'Date'].map((n, i) => bx(n, (i - 1) * 140, 35, 120, 48, n, h[n] || (L.includes(n) ? 'on' : 'dim'), { fs: 18 }))), Txt('t', 'x: ' + L.join(' | '), 'say', 19)]); T.s('a', 'শুরুতে তিনজনই সম্ভব।'); if (x === 'string') { T.s('s', 'প্রশ্ন ১: string? **হ্যাঁ**।'); L = ['string']; h.string = 'ok'; T.s('sr', 'ভেতরে TS জানে x শুধু string। `toUpperCase` নিরাপদ।'); return; } L = ['number', 'Date']; T.s('s', 'প্রশ্ন ১: string? না। string **বাদ**।'); if (x === 'Date') { L = ['Date']; h.Date = 'ok'; T.s('d', 'প্রশ্ন ২: Date? **হ্যাঁ**।'); T.s('dr', '`toISOString` নিরাপদ।'); return; } L = ['number']; T.s('d', 'প্রশ্ন ২: Date? না। Date ও বাদ।'); h.number = 'ok'; T.s('n', 'বাকি শুধু **number**! কোনো প্রশ্ন ছাড়াই `toFixed` চলে।'); } });

F('ts-union', { ch: 11, t: 'অসম্ভব অবস্থাকে অসম্ভব করা', concept: true, in: { model: 'boolean' }, opts: { model: ['boolean', 'union'] },
  story: '🚦 পেজে একসাথে spinner ঘুরছে, আবার “এরর হয়েছে” লেখাও! কীভাবে? `isLoading`, `isError`, `data` তিনটা **আলাদা সুইচ**, কেউ একটা নেভাতে ভুলেছে। ট্রাফিক বাতির লাল-সবুজের আলাদা সুইচ থাকলে একদিন দুটোই জ্বলবে। একটা **ঘোরানো নব** থাকলে সেটা চাইলেও সম্ভব না।',
  tip: 'তিনটা boolean মানে ৮ রকম অবস্থা, যার বেশিরভাগই অর্থহীন। তার বদলে একটা `status`: "loading", "error" বা "success", আর প্রতিটার সাথে শুধু তার দরকারি ডেটা। তখন success না হলে data ছুঁতেই দেবে না। বাগ ঠিক করা না, **বাগের জায়গাটাই** মুছে ফেলা।', say: 'Discriminated union এ সব অবস্থার একটা সাধারণ field থাকে, যেমন status, আর সেটা দেখেই TypeScript বোঝে কোন ডেটা আছে। তাই একসাথে loading আর error এর মতো অসম্ভব অবস্থা লেখাই যায় না।',
  code: ({ model }) => model === 'boolean' ? `type State = {
  isLoading: boolean; //@a
  isError: boolean; //@b
  data?: User[]; //@c
};` : `type State =
  | { status: "loading" } //@a
  | { status: "error"; error: string } //@b
  | { status: "success"; data: User[] }; //@c`,
  go(T, { model }) { const B = model === 'boolean'; let s = [0, 0, 0], k = 0; const N = B ? ['isLoading', 'isError', 'data'] : ['loading', 'error', 'success'], OK = ['100', '010', '001']; const bad = () => B && s.join('') !== '000' && !OK.includes(s.join('')); T.show(() => ({}), () => [Sc('s', 480, 80, N.map((n, i) => bx('n' + i, (i - 1) * 150, 40, 130, 56, (s[i] ? '💡 ' : '⚫ ') + n, s[i] ? bad() ? 'no' : 'ok' : 'dimb', { fs: 17 }))), Txt('t', bad() ? '❌ এর মানে কী?!' : '✔ পরিষ্কার', bad() ? 'badt' : 'good')]); if (B) { s = [1, 0, 0]; T.s('a', 'লোড হচ্ছে। ঠিক আছে।'); s = [1, 1, 0]; T.s('b', 'এরর হলো, কিন্তু isLoading বন্ধ করতে **ভুলে গেছ**! লোডিংও, এররও?'); s = [1, 1, 1]; T.s('c', '৩ সুইচ মানে **৮ রকম** অবস্থা, যার বেশিরভাগ অর্থহীন। TS আটকাবে না।'); } else { s = [1, 0, 0]; T.s('a', 'নব “loading” এ।'); s = [0, 1, 0]; T.s('b', 'নব ঘুরলো “error” এ। loading **নিজেই নিভে গেলো**।'); s = [0, 0, 1]; T.s('c', '“success” এ এলে তবেই `data` পাওয়া যায়। ঠিক **৩ রকম** অবস্থা।'); } } });

F('ts-generic', { ch: 11, t: 'Generics: লেবেল লাগানো বাক্স', concept: true, in: { T: 'number' }, opts: { T: ['number', 'string', 'User'] },
  story: '📦 “array এর প্রথমটা দাও” এমন একটা ফাংশন লিখবে, সংখ্যা, লেখা, user সবকিছুর জন্য। `any` দিলে চলে, কিন্তু সেটা **লেবেল ছাড়া বাক্স**: খুলে কী পাবে কেউ জানে না। Generic মেশিন যা ভেতরে পায়, **লেবেলেও ঠিক তাই** লিখে দেয়। আপেল ঢুকলে লেবেলে আপেল।',
  tip: '`T` মানে “তুমি যা দেবে, সেটার নাম দিলাম T”। লাভটা **সম্পর্কে**: ইনপুট যা, আউটপুটও তা। `<T extends { id: string }>` মানে “যা খুশি দাও, শুধু id থাকতে হবে”। T যদি একবারই ব্যবহার হয়, তাহলে সম্ভবত generic এর দরকারই নেই।', say: 'Generic হলো টাইপের জন্য parameter। একই ফাংশন নানা টাইপে চলে, আর ইনপুট ও আউটপুটের টাইপের সম্পর্ক ঠিক থাকে। any দিলে সেই সম্পর্কটাই হারিয়ে যায়।',
  code: ({ T: t }) => `function first<T>(arr: T[]): T | undefined { //@g
  return arr[0];
}
const x = first(${{ number: '[1, 2]', string: '["a", "b"]', User: 'users' }[t]}); //@c
// x এর টাইপ: ${t} | undefined //@r`,
  go(T, { T: t }) { const v = { number: '[1, 2]', string: '["a", "b"]', User: 'User[]' }[t]; let at = 0, tt = 'T'; T.show(() => ({ T: tt }), () => [Flow('f', ['ইনপুট', `first<${tt}>`, 'আউটপুট'], at, at < 2 ? v : `${t} | undefined`, { sp: 180, pc: at === 2 ? 'ok' : 'b' })]); T.s('g', 'T এখনো ফাঁকা, যা আসবে তাই হবে।'); tt = t; at = 1; T.s('c', `${v} এলো। TS নিজেই বুঝলো **T = ${t}**।`); at = 2; T.s('r', `আউটপুটের লেবেল: **${t} | undefined** (অ্যারে খালিও হতে পারে)। any হলে এই তথ্য হারিয়ে যেত।`); } });

F('ts-shape', { ch: 11, t: 'Structural typing: নাম নয়, আকার', concept: true,
  story: '🔑 তালা চাবির গায়ে লেখা নাম পড়ে না, শুধু **খাঁজ** মেলে কি না দেখে। TypeScript ও তাই: `User` চাইলে ঠিক “User” নামের জিনিস লাগবে এমন না, দরকারি জিনিসগুলো থাকলেই চলে। বাড়তি কিছু থাকলেও আপত্তি নেই। তাহলে মাঝে মাঝে বাড়তি property তে এরর দেয় কেন?',
  tip: 'কারণ সরাসরি `{ name, colour }` লিখে দিলে বাড়তি জিনিসটা প্রায় সবসময় **বানান ভুল**, তাই সেখানে সে একটু কড়া। আগে variable এ রেখে তারপর দিলে আর আটকায় না। Java বা C# থেকে এলে এটা অদ্ভুত লাগে, ওখানে নাম মেলে, এখানে আকার।', say: 'TypeScript টাইপের নাম না, গঠন মেলায়: দরকারি property গুলো থাকলেই চলে। বাড়তি property তে এরর দেয় শুধু সরাসরি লেখা object literal এ, যাতে বানানের ভুল ধরা পড়ে।',
  code: `function logName(o: { name: string }) {} //@f
const user = { name: "A", age: 30 };
logName(user); // ✅ name আছে, ব্যস //@a
logName({ age: 30 }); // ❌ name নেই //@b
logName({ name: "A", age: 30 }); // ❌ সরাসরি লেখা, বাড়তি age //@c`,
  go(T) { let k = null, r = ''; T.show(() => ({}), () => [Sc('s', 500, 120, [ob('l', 140, 10, '🔒 দরকার', [['name', 'string', 'a']]), k ? ob('k', -140, 10, '🔑 ' + k[0], k[1].map(([a, b]) => [a, b, r ? a === 'name' ? 'ok' : r === 'no' ? 'no' : 'dimb' : 'on']), { min: 2 }) : null, k && r ? ar('x', -62, 50, 62, 50, r === 'ok' ? 'good' : 'bad') : null]), Txt('t', r === 'ok' ? '✅ খুলেছে' : r ? '❌ এরর' : ' ', r === 'ok' ? 'good' : 'badt')]); T.s('f', 'তালা চায় শুধু একটা খাঁজ: `name`।'); k = ['user', [['name', '"A"'], ['age', 30]]]; r = 'ok'; T.s('a', 'user এর name আছে। age বাড়তি, তাতে **সমস্যা নেই**।'); k = ['{…}', [['age', 30]]]; r = 'no'; T.s('b', 'name নেই, খুলবে না।'); k = ['সরাসরি {…}', [['name', '"A"'], ['age', 30]]]; T.s('c', 'একই জিনিস, কিন্তু **সরাসরি লেখা**। TS ভাবে: “age কি ভুল করে লিখলে?” তাই এরর।'); } });
