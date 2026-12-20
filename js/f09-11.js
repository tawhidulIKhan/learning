/* ফ্রন্টএন্ড ৯–১১ : Async, Modern JS, TypeScript */
F('event-loop', { ch: 9, t: 'Event Loop: একজন শেফ, দুই লাইন', run: true,
  story: '👨‍🍳 রেস্টুরেন্টে **একজন** শেফ (call stack)। হাতের কাজ শেষ হলে আগে **VIP লাইন** (microtask: Promise) পুরোটা, তারপর সাধারণ লাইন (macrotask: setTimeout) থেকে **একজন**।',
  tip: 'সিঙ্ক কোড → সব microtask → একটা macrotask → আবার সব microtask…', say: 'Stack খালি হলে event loop আগে সব microtask চালায়, তারপর একটা macrotask, তারপর দরকার হলে render।',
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
  story: '🌀 VIP কাজ করতে করতে **আরেকটা VIP কাজ** ডেকে আনতে পারে। সেটাও এই দফাতেই শেষ হবে! আর প্রতিটা সাধারণ কাজের পর আবার VIP লাইন দেখা হয়।',
  tip: 'প্রতিটা macrotask এর **পরেই** microtask লাইন পুরো খালি হয়।', say: 'Microtask চলার সময় যোগ হওয়া microtask ও একই দফায় চলে; প্রতি macrotask এর পর queue drain হয়।',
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
  story: '🏃 রিলে দৌড়: একজন শেষ করে পরের জনকে **লাঠি** দেয়। মাঝে কেউ পড়ে গেলে বাকিরা দৌড়ায় না, সোজা **প্রাথমিক চিকিৎসা (catch)** এর কাছে যায়।',
  tip: 'একটা catch পুরো chain এর এরর ধরে। finally সবসময় চলে।', say: 'Promise একবারই settle হয়; then chain এ যেকোনো rejection নিচের catch এ পৌঁছায়।',
  code: ({ fail }) => `const step = (name, bad) =>
  bad ? Promise.reject(new Error(name)) : Promise.resolve(name);
step("user") //@a
  .then((u) => { console.log(u); return step("orders", ${fail === 'orders'}); }) //@b
  .then((o) => console.log(o)) //@c
  .catch((e) => console.log("catch " + e.message)) //@d
  .finally(() => console.log("done")); //@e`,
  go(T, { fail }) {
    const bad = fail === 'orders', log = [], st = ['user', 'then 1', 'then 2', 'catch', 'finally'], c = {}; let at = 0, pk = '⏳ pending', pc = 'on'; T.show(() => ({}), () => [Flow('f', st, at, pk, { c, pc }), Con(log)]); T.s('a', 'শুরু। Promise এখন **pending**: ফল এখনো আসেনি।'); pk = '✅ user'; pc = 'ok'; T.s('a', 'fulfilled! লাঠি পরের জনের কাছে।'); at = 1; log.push('user'); T.s('b', 'then 1 লাঠি পেলো আর নতুন Promise ফেরত দিলো।');
    if (bad) { pk = '❌ Error'; pc = 'no'; T.s('b', 'orders আনতে গিয়ে **এরর**!'); c[2] = 'dim'; at = 3; log.push('catch orders'); T.s('d', 'then 2 কে **টপকে** সোজা catch এ।'); } else { at = 2; pk = '✅ orders'; log.push('orders'); T.s('c', 'orders ও এসেছে।'); c[3] = 'dim'; } at = 4; pk = '🏁'; pc = 'b'; log.push('done'); T.s('e', bad ? 'finally সব অবস্থাতেই চলে।' : 'কোনো এরর নেই, তাই catch বাদ। finally চললো।'); return log;
  } });

F('await-parallel', { ch: 9, t: 'await: একে একে না একসাথে?', run: true, in: { how: 'একে একে' }, opts: { how: ['একে একে', 'Promise.all'] },
  story: '🍳 ভাত হতে ২০ মিনিট, ডিম হতে ২০ মিনিট। ভাত শেষ হলে তবে ডিম বসাবে? ৪০ মিনিট! দুই চুলায় **একসাথে** বসালে ২০।',
  tip: 'একজনের ফল আরেকজনের দরকার না হলে `Promise.all`।', say: 'স্বাধীন কাজ পরপর await করলে সময় যোগ হয়; Promise.all এ লাগে সবচেয়ে ধীরটার সময়।',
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
  story: '🏁 তিন দৌড়বিদ: A ১০০ms এ **হোঁচট খায়**, B ২০০ms, C ৩০০ms এ পৌঁছায়। চার রকম রেফারি চার রকম রায় দেয়।',
  tip: 'all = সবাই চাই। allSettled = সবার খবর চাই। race = প্রথম যে-ই শেষ করুক। any = প্রথম **সফল** জন।', say: 'all প্রথম rejection এ reject; allSettled কখনো reject করে না; race প্রথম settle; any প্রথম fulfil।',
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
  story: '📞 ফোন ব্যস্ত? সাথে সাথে বারবার না করে ১ মিনিট পর করো, তারপর ২, তারপর ৪। সবাই এমন করলে লাইন **হাঁফ ছাড়ার** সময় পায়।',
  tip: 'প্রতিবার অপেক্ষা **দ্বিগুণ** (exponential backoff)। চিরকাল না, একটা সীমা রাখো। (fails = প্রথম কয়বার ব্যর্থ হবে)', say: 'Exponential backoff সার্ভারকে সময় দেয়; শুধু idempotent বা নিরাপদ কাজ retry করা উচিত।',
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
  story: '👷👷 ৫টা বাক্স, ২ জন কর্মী। যার হাত খালি হয় সে **পরের বাক্সটা** তুলে নেয়। কেউ বসে থাকে না, আবার একসাথে ২টার বেশিও চলে না।',
  tip: '`next++` হলো “পরের টিকিট”। JS একটাই থ্রেড, তাই দুজন একই টিকিট পায় না।', say: 'limit সংখ্যক worker একটা shared index থেকে কাজ তোলে; ফল results[i] তে রাখায় ক্রম ঠিক থাকে।',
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
  story: '📮 “re” লিখে খোঁজ পাঠালে, তারপর “react”। কিন্তু **পুরনো চিঠির উত্তর দেরিতে** এসে নতুনটার উপর বসে গেলো! পর্দায় ভুল ফল।',
  tip: 'নতুন খোঁজ পাঠানোর আগে পুরনোটা `abort()`। React Query এটা নিজে সামলায়।', say: 'Response এর ক্রম নিশ্চিত না; পুরনো request abort করো বা stale response উপেক্ষা করো।',
  code: ({ fix }) => `let ctrl;
async function search(q) {
${fix === 'নেই' ? '' : '  ctrl?.abort(); // আগেরটা বাতিল //@x\n'}  ctrl = new AbortController();
  const res = await fetch("/api?q=" + q, { signal: ctrl.signal }); //@f
  show(await res.json()); //@s
}
search("re"); //@a
search("react"); //@b`,
  go(T, { fix }) {
    const ok = fix !== 'নেই'; let now = 0, e1 = { t: 0, to: 300, s: 're', c: 'on' }, e2 = null, scr = '…', sc = ''; T.show(() => ({}), () => [Time('t', [{ n: '“re”', ev: [e1] }, { n: '“react”', ev: e2 ? [e2] : [] }], { max: 340, now, tick: 50 }), Win('w', 260, 60, [{ k: 'r', x: 20, y: 12, w: 220, h: 36, s: scr, c: sc }], 'পর্দা')]); T.s('a', '“re” এর খোঁজ গেলো। সার্ভার ব্যস্ত, **দেরি হবে**।'); now = 100; if (ok) { e1 = { t: 0, to: 100, s: '✗ বাতিল', c: 'no' }; T.s('x', 'নতুন খোঁজের আগে পুরনোটা **বাতিল**।'); } e2 = { t: 100, to: 200, s: 'react', c: 'on' }; T.s('b', '“react” এর খোঁজ গেলো।'); now = 200; e2 = { ...e2, c: 'ok' }; scr = 'react এর ফল ✔'; sc = 'ok'; T.s('s', '“react” এর উত্তর আগে এলো। পর্দা ঠিক আছে।'); now = 300; if (ok) T.s('s', 'পুরনো উত্তর আর আসেই না। পর্দা **ঠিকই থাকলো**। ✅'); else { T.ask('এবার “re” এর উত্তর এলো। পর্দায় কী হবে?', ['react এর ফল থাকবে', 're এর ফল বসে যাবে'], 1); e1 = { ...e1, c: 'no' }; scr = 're এর ফল ✗'; sc = 'no'; T.s('s', 'পুরনো উত্তর এসে **নতুনটা মুছে দিলো**! বক্সে “react”, ফল “re” এর। 🐛'); }
  } });

F('long-task', { ch: 9, t: 'Long task: জ্যাম লাগা রাস্তা', concept: true, in: { how: 'এক টানে' }, opts: { how: ['এক টানে', 'ভেঙে ভেঙে'] },
  story: '🚛 এক লেনের রাস্তায় লম্বা ট্রাক (ভারী কাজ) ঢুকলে পেছনের অ্যাম্বুলেন্স (ক্লিক) আটকে যায়। ট্রাককে **ছোট ছোট গাড়িতে** ভাগ করলে মাঝে অ্যাম্বুলেন্স ঢুকে যেতে পারে।',
  tip: '৫০ms এর বেশি = long task। মাঝে মাঝে main thread ছেড়ে দাও, অথবা Web Worker এ পাঠাও।', say: 'Long task ক্লিকের সাড়া আটকায় (INP খারাপ হয়); কাজ chunk করে yield করো বা worker এ নাও।',
  code: ({ how }) => how === 'এক টানে' ? `for (const item of bigList) { //@w
  process(item);
} // ২০০ms ধরে কেউ ঢুকতে পারে না //@e` : `for (const chunk of chunks(bigList)) { //@w
  chunk.forEach(process);
  await scheduler.yield(); // রাস্তা ছেড়ে দিলাম //@y
} //@e`,
  go(T, { how }) {
    const L = how === 'এক টানে', ev = []; let now = 0, ck = [], done = null; T.show(() => ({ 'সময়': now + 'ms' }), () => [Time('t', [{ n: '👆 ক্লিক', ev: ck }, { n: 'main thread', ev }], { max: 260, now, tick: 50 }), Txt('r', done === null ? ' ' : `ক্লিকের সাড়া: ${done}ms পরে`, done > 100 ? 'badt' : 'good')]);
    if (L) { ev.push({ t: 0, to: 200, s: 'ভারী কাজ', c: 'no' }); T.s('w', '২০০ms এর একটা কাজ শুরু হলো।'); now = 60; ck = [{ t: 60, s: '👆', c: 'on' }]; T.s('w', '৬০ms এ তুমি ক্লিক করলে। কিন্তু রাস্তা **বন্ধ**!'); now = 200; T.s('e', 'কাজ শেষ হলো এতক্ষণে।'); ev.push({ t: 200, to: 220, s: '✔', c: 'ok' }); now = 220; done = 160; T.s('e', '১৬০ms পর ক্লিকের সাড়া। ব্যবহারকারী ভাবছে পেজ হ্যাং! 😤'); } else { for (let i = 0; i < 2; i++) { ev.push({ t: i * 40, to: i * 40 + 40, s: '', c: 'a' }); now = i * 40 + 40; if (i) ck = [{ t: 60, s: '👆', c: 'on' }]; T.s('w', i ? 'দ্বিতীয় টুকরার মাঝে ক্লিক এলো।' : 'প্রথম ছোট টুকরা (৪০ms)।'); T.s('y', 'রাস্তা ছেড়ে দিলাম: “জরুরি কেউ আছ?”'); } ev.push({ t: 80, to: 100, s: '✔', c: 'ok' }); now = 100; done = 40; T.s('y', 'ক্লিক ঢুকে পড়লো! মাত্র **৪০ms** পরে সাড়া। 🎉'); for (let i = 0; i < 3; i++) ev.push({ t: 100 + i * 40, to: 140 + i * 40, s: '', c: 'a' }); now = 220; T.s('e', 'বাকি টুকরাগুলোও শেষ। মোট কাজ একই, কিন্তু কেউ আটকায়নি।'); }
  } });

/* ---------- ১০ ---------- */
F('nullish', { ch: 10, t: '?? বনাম || : শূন্য কি “কিছু না”?', run: true, in: { value: '0' }, opts: { value: ['0', '""', 'null', 'undefined', '5'] },
  story: '🍪 “কয়টা বিস্কুট নেবে?” তুমি বললে **০টা**। `||` ভাবে তুমি উত্তরই দাওনি, তাই ১০টা ধরিয়ে দেয়! `??` বোঝে: ০ ও একটা উত্তর।',
  tip: '`||` সব falsy (0, "", false…) এ ডিফল্ট দেয়। `??` শুধু null/undefined এ।', say: '?? শুধু null/undefined এ fallback করে, || যেকোনো falsy মানে, তাই 0 বা "" হারিয়ে যায়।',
  code: ({ value }) => `const input = ${value}; //@i
console.log(JSON.stringify(input || 10)); //@o
console.log(JSON.stringify(input ?? 10)); //@n`,
  go(T, { value: v }) {
    const x = { '0': 0, '""': '', null: null, undefined, 5: 5 }[v], a = x || 10, b = x ?? 10, log = []; let s = 0; T.show(() => ({ input: v }), () => [Sc('s', 480, 110, [bx('i', 0, 22, 130, 38, v, 'on', { fs: 20 }), ['||', '??'].map((o, i) => [bx('g' + i, (i ? 1 : -1) * 120, 84, 170, 42, s > i ? `${o}  →  ${JSON.stringify(i ? b : a)}` : o, s > i ? (x === undefined || x === null || (i ? b : a) === x ? 'ok' : 'no') : 'b', { fs: 18 }), ar('r' + i, 0, 42, (i ? 1 : -1) * 110, 62)])]), Con(log, { rows: 1 })]); T.s('i', `ইনপুট এলো **${v}**।`); s = 1; log.push(JSON.stringify(a)); T.s('o', a === x ? '`||`: মানটা truthy, তাই সেটাই রাখলো।' : `\`||\`: ${v} falsy, তাই ডিফল্ট 10 বসালো।${x === 0 || x === '' ? ' **ভুল!**' : ''}`); s = 2; log.push(JSON.stringify(b)); T.s('n', b === x ? '`??`: null/undefined না, তাই **আসল মানটাই** রাখলো। ✅' : '`??`: সত্যিই কিছু নেই, তাই 10।'); return log;
  } });

F('my-map', { ch: 10, t: 'নিজে লিখি: map, filter', run: true, in: { kind: 'map' }, opts: { kind: ['map', 'filter'] },
  story: '🏭 `map` একটা রঙের মেশিন: ৪টা ঢুকলে ৪টাই বের হয়, শুধু **বদলে**। `filter` একটা ছাঁকনি: কেউ পার হয়, কেউ আটকায়, কিন্তু কেউ **বদলায় না**।',
  tip: 'map = একই সংখ্যা, নতুন মান। filter = কম বা সমান সংখ্যা, একই মান। দুটোই নতুন অ্যারে দেয়।', say: 'দুটোই original বদলায় না; map প্রতি element কে রূপান্তর করে, filter predicate সত্য হলে রাখে।',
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
  story: '⛄ বরফের বল গড়িয়ে নাও: প্রতি ধাপে একটু বরফ লেগে বল **বড় হয়**। শেষে একটাই বল থাকে। সেই বলটাই accumulator (acc)।',
  tip: 'acc = এ পর্যন্ত জমা ফল। শুরুর মান না দিলে প্রথম element টাই acc হয়।', say: 'reduce পুরো অ্যারেকে একটা মানে নামায়; initial না দিলে প্রথম element accumulator হয়, খালি অ্যারেতে TypeError।',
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
  story: '🍔 বার্গার বানাতে লাগে রুটি, মাংস, সস। সব একসাথে না দিয়ে **একটা একটা** করে দাও। তিনটা পূর্ণ হলেই বার্গার তৈরি!',
  tip: '`fn.length` = কয়টা উপকরণ দরকার। কম পড়লে “আরও দাও” বলে নতুন ফাংশন ফেরত দেয়।', say: 'Currying f(a,b,c) কে f(a)(b)(c) বানায়; closure তে argument জমে, সংখ্যা পূর্ণ হলে চলে।',
  code: `const curry = (fn) => function curried(...args) {
  return args.length >= fn.length //@q
    ? fn(...args) //@y
    : (...more) => curried(...args, ...more); //@n
};
const add = curry((a, b, c) => a + b + c);
console.log(add(1)(2)(3)); //@a
console.log(add(1, 2)(3)); //@b`,
  go(T) { const log = []; let g = [], full = false; T.show(() => ({ 'fn.length': 3, 'পেয়েছি': g.length }), () => [Sc('s', 360, 70, [0, 1, 2].map((i) => bx('s' + i, (i - 1) * 100, 35, 84, 52, g[i] ?? '?', g[i] === undefined ? 'ghost' : full ? 'ok' : 'on', { fs: 22 }))), Con(log)]); T.s('a', 'তিনটা ঘর ভরতে হবে।'); for (const v of [1, 2]) { g.push(v); T.s('n', `${v} পেলাম। এখনো ${bn(3 - g.length)}টা বাকি, তাই **নতুন ফাংশন** ফেরত।`); } g.push(3); full = true; log.push('6'); T.s('y', 'তিনটাই পূর্ণ! এবার আসল ফাংশন চললো: 1+2+3 = **6**'); g = []; full = false; T.s('b', 'আবার শুরু, এবার একসাথে দুটো দিই।'); g = [1, 2]; T.s('n', '1 আর 2 একসাথে। আর একটা বাকি।'); g.push(3); full = true; log.push('6'); T.s('y', '3 দিলাম, পূর্ণ: **6**। যেভাবেই দাও, ফল এক।'); return log; } });

F('slugify', { ch: 10, t: 'pipe দিয়ে slugify', run: true,
  story: '🧼 ময়লা কাপড় → ধোয়া → শুকানো → ইস্ত্রি। প্রতিটা মেশিনের ফল পরের মেশিনে। `pipe` হলো সেই **কনভেয়র বেল্ট**।',
  tip: 'pipe = বাম থেকে ডানে। compose = ডান থেকে বামে।', say: 'ছোট pure function জুড়ে বড় কাজ করা যায়; pipe left-to-right, compose right-to-left।',
  code: `const pipe = (...fns) => (x) => fns.reduce((acc, f) => f(acc), x); //@p
const slugify = pipe(
  (s) => s.trim(), //@1
  (s) => s.toLowerCase(), //@2
  (s) => s.replace(/\\s+/g, "-"), //@3
);
console.log(slugify("  Hello World ")); //@r`,
  go(T) { const log = [], v = ['"  Hello World "', '"Hello World"', '"hello world"', '"hello-world"']; let i = 0; T.show(() => ({ acc: v[i] }), () => [Flow('f', ['শুরু', 'trim', 'toLowerCase', 'ফাঁকা → -'], i, v[i]), Con(log)]); T.s('p', 'এই লেখাটা URL এ বসাতে হবে।'); i = 1; T.s('1', 'দুই পাশের ফাঁকা **ছাঁটা** হলো।'); i = 2; T.s('2', 'সব **ছোট হাতের**।'); i = 3; T.s('3', 'মাঝের ফাঁকা হয়ে গেলো **-**।'); log.push('hello-world'); T.s('r', 'URL এর জন্য তৈরি!'); return log; } });

F('deep-equal', { ch: 10, t: 'Deep Equal: ভেতর পর্যন্ত মেলানো', fn: 'deepEqual',
  story: '🪞 দুই বাক্স দেখতে এক। সত্যিই এক কি না জানতে **প্রতিটা খোপ খুলে** মেলাতে হবে, খোপের ভেতরের খোপও।',
  tip: 'আগে সহজ পরীক্ষা (একই? টাইপ? key এর সংখ্যা?), তারপর ভেতরে ঢোকো।', say: '=== object এ reference মেলায়; deep equal recursion দিয়ে key ধরে ধরে মান মেলায়।',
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
  story: '🫧 পুকুরে ঢিল **নামে** (capture), তলায় **লাগে** (target), তারপর বুদবুদ **ওঠে** (bubble)। বাটনে ক্লিক করলে তার বাবা-দাদা সবাই টের পায়।',
  tip: '`e.target` = যেখানে ক্লিক হলো। `e.currentTarget` = যার listener এখন চলছে।', say: 'Event তিন ধাপে চলে: capture, target, bubble; stopPropagation মাঝপথে থামায়।',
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
  story: '💂 ১০০০টা দরজায় ১০০০ দারোয়ান, নাকি **মূল গেটে একজন**? কে এলো জিজ্ঞেস করে নিলেই হয়। নতুন দরজা হলেও নতুন দারোয়ান লাগে না!',
  tip: '`e.target.closest("li")` দিয়ে জানো কোনটায় ক্লিক। React ও root এ এভাবেই শোনে।', say: 'Parent এ একটা listener দিয়ে bubbling কাজে লাগাও; memory কম, নতুন element এও কাজ করে।',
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
  story: '🎟️ টিকিট মেশিন: বোতাম চাপলে **একটা** টিকিট দেয়, তারপর ঘুমিয়ে পড়ে। আবার চাপলে যেখানে থেমেছিল সেখান থেকে জাগে।',
  tip: '`yield` = এটা দিলাম, এখন ঘুমাই। `next()` = ওঠো।', say: 'Generator lazy: yield এ থামে, next() এ চলে; অসীম সিরিজও বানানো যায়।',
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
  go(T) { const log = []; let st = '😴 ঘুম', c = 'dimb', id = '–'; T.show(() => ({}), () => [Sc('s', 320, 100, [bx('m', 0, 50, 260, 80, `${st}   id: ${id}`, c, { fs: 20 })], '🎟️ মেশিন'), Con(log)]); T.s('g', 'ids() ডাকলেও ভেতরের কোড **এখনো চলেনি**! শুধু মেশিন পেলাম।'); st = '🏃 চলছে'; c = 'on'; id = 1; T.s('i', 'next(): মেশিন জাগলো, id = 1।'); st = '😴 ঘুম'; c = 'dimb'; log.push('1'); T.s('y', '`yield` 1 দিয়ে **ওখানেই ঘুমিয়ে গেলো**। while(true) হলেও হ্যাং হয় না!'); st = '🏃 চলছে'; c = 'on'; id = 2; T.s('p', 'আবার next(): ঠিক yield এর পরের লাইন থেকে জাগলো।'); st = '😴 ঘুম'; c = 'dimb'; log.push('2'); T.s('y', '2 দিয়ে আবার ঘুম।'); return log; } });

/* ---------- ১১ TypeScript ---------- */
F('ts-erase', { ch: 11, t: 'TypeScript: পরীক্ষার পর খাতা ফেলা', concept: true,
  story: '🛂 বিমানবন্দরে উড়ার **আগে** ব্যাগ পরীক্ষা হয়। প্লেনে উঠে গেলে পরীক্ষক আর নেই। TypeScript ও তাই: কোড চলার আগে ধরে, ব্রাউজারে টাইপ বলে কিছু থাকে না।',
  tip: 'টাইপ API এর ডেটা যাচাই করে না! সীমানায় Zod এর মতো runtime যাচাই লাগে।', say: 'Type compile time এ check হয়ে মুছে যায়; runtime data এর জন্য Zod/Valibot দরকার।',
  code: `function price(p: number): string { //@t
  return "৳" + p.toFixed(2);
}
price("50"); // ❌ TS এখানেই ধরে ফেলে //@e
price(50); //@o
const data = (await res.json()) as { p: number }; //@j
price(data.p); // API "50" পাঠালে? 💥 //@x`,
  go(T) { let at = 0, pk = 'price("50")', pc = 'on', c = {}; T.show(() => ({}), () => [Flow('f', ['তোমার .ts', 'TS পরীক্ষক', 'টাইপ মোছা', 'ব্রাউজার .js'], at, pk, { pc, c })]); T.s('t', 'p অবশ্যই number, এটা লিখে দিলাম।'); at = 1; pc = 'no'; c = { 1: 'no' }; T.s('e', 'string দিয়ে ডাকলে পরীক্ষক **থামিয়ে দিলো**। ইউজার দেখার আগেই বাগ ধরা।'); at = 0; pk = 'price(50)'; pc = 'ok'; c = {}; T.s('o', 'ঠিক করে আবার।'); at = 1; T.s('o', 'পরীক্ষা পাস ✔'); at = 2; T.s('o', '`: number`, `: string` সব **মুছে গেলো**।'); at = 3; T.s('o', 'ব্রাউজার পায় সাধারণ JS।'); at = 3; pk = 'API: "50"'; pc = 'no'; c = { 3: 'no' }; T.s('j', 'API এর ডেটা আসে **পরীক্ষার পরে**। `as` মানে “বিশ্বাস করো”, যাচাই না।'); T.s('x', 'তাই `"50".toFixed` → runtime এ **এরর**! সীমানায় Zod দিয়ে যাচাই করো।'); } });

F('ts-narrow', { ch: 11, t: 'Narrowing: কে হতে পারে?', concept: true, in: { x: 'string' }, opts: { x: ['string', 'number', 'Date'] },
  story: '🕵️ গোয়েন্দার কাছে তিন সন্দেহভাজন: string, number, Date। প্রতিটা প্রশ্নে **একজন বাদ** পড়ে। শেষে একজনই থাকে, তখন নিশ্চিন্তে তার মেথড ডাকা যায়।',
  tip: '`typeof`, `instanceof`, `in`, আর `x is User` হলো গোয়েন্দার প্রশ্ন।', say: 'Control flow analysis union কে ধাপে ধাপে সরু করে; শেষে না থাকলে never।',
  code: `function format(x: string | number | Date) { //@a
  if (typeof x === "string") //@s
    return x.toUpperCase(); //@sr
  if (x instanceof Date) //@d
    return x.toISOString(); //@dr
  return x.toFixed(2); // এখানে শুধু number //@n
}`,
  go(T, { x }) { let L = ['string', 'number', 'Date'], h = {}; T.show(() => ({ 'আসলে এলো': x }), () => [Sc('s', 440, 70, ['string', 'number', 'Date'].map((n, i) => bx(n, (i - 1) * 140, 35, 120, 48, n, h[n] || (L.includes(n) ? 'on' : 'dim'), { fs: 18 }))), Txt('t', 'x: ' + L.join(' | '), 'say', 19)]); T.s('a', 'শুরুতে তিনজনই সম্ভব।'); if (x === 'string') { T.s('s', 'প্রশ্ন ১: string? **হ্যাঁ**।'); L = ['string']; h.string = 'ok'; T.s('sr', 'ভেতরে TS জানে x শুধু string। `toUpperCase` নিরাপদ।'); return; } L = ['number', 'Date']; T.s('s', 'প্রশ্ন ১: string? না। string **বাদ**।'); if (x === 'Date') { L = ['Date']; h.Date = 'ok'; T.s('d', 'প্রশ্ন ২: Date? **হ্যাঁ**।'); T.s('dr', '`toISOString` নিরাপদ।'); return; } L = ['number']; T.s('d', 'প্রশ্ন ২: Date? না। Date ও বাদ।'); h.number = 'ok'; T.s('n', 'বাকি শুধু **number**! কোনো প্রশ্ন ছাড়াই `toFixed` চলে।'); } });

F('ts-union', { ch: 11, t: 'অসম্ভব অবস্থাকে অসম্ভব করা', concept: true, in: { model: 'boolean' }, opts: { model: ['boolean', 'union'] },
  story: '🚦 ট্রাফিক লাইটে লাল, হলুদ, সবুজের **আলাদা সুইচ** থাকলে একসাথে লাল-সবুজ জ্বলতে পারে! একটাই ঘোরানো নব থাকলে সেটা **সম্ভবই না**।',
  tip: '`isLoading` + `isError` + `data` নয়, একটা `status` দিয়ে union।', say: 'Discriminated union একটা common field দিয়ে state আলাদা করে, contradictory state টাইপেই ধরা পড়ে।',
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
  story: '📦 একই মেশিন সব জিনিসের বাক্স বানায়। যা ঢোকাবে, **লেবেলেও তাই** লেখা হয়। `any` হলো লেবেল ছাড়া বাক্স: খুললে কী বেরোবে কেউ জানে না।',
  tip: 'T হলো “যা দেবে তাই” এর নাম। ইনপুট আর আউটপুটের **সম্পর্ক** ধরে রাখে।', say: 'Generic হলো type parameter; input ও output এর সম্পর্ক রেখে যেকোনো type এ কাজ করে।',
  code: ({ T: t }) => `function first<T>(arr: T[]): T | undefined { //@g
  return arr[0];
}
const x = first(${{ number: '[1, 2]', string: '["a", "b"]', User: 'users' }[t]}); //@c
// x এর টাইপ: ${t} | undefined //@r`,
  go(T, { T: t }) { const v = { number: '[1, 2]', string: '["a", "b"]', User: 'User[]' }[t]; let at = 0, tt = 'T'; T.show(() => ({ T: tt }), () => [Flow('f', ['ইনপুট', `first<${tt}>`, 'আউটপুট'], at, at < 2 ? v : `${t} | undefined`, { sp: 180, pc: at === 2 ? 'ok' : 'b' })]); T.s('g', 'T এখনো ফাঁকা, যা আসবে তাই হবে।'); tt = t; at = 1; T.s('c', `${v} এলো। TS নিজেই বুঝলো **T = ${t}**।`); at = 2; T.s('r', `আউটপুটের লেবেল: **${t} | undefined** (অ্যারে খালিও হতে পারে)। any হলে এই তথ্য হারিয়ে যেত।`); } });

F('ts-shape', { ch: 11, t: 'Structural typing: নাম নয়, আকার', concept: true,
  story: '🔑 তালা চাবির **নাম** দেখে না, **খাঁজ** দেখে। দরকারি খাঁজ থাকলেই খোলে, বাড়তি নকশা থাকলেও সমস্যা নেই।',
  tip: 'বাড়তি property তে এরর আসে শুধু সরাসরি লেখা `{…}` এ, কারণ তখন সেটা বানান ভুল হওয়ার সম্ভাবনা বেশি।', say: 'TS structural: shape মিললেই assignable; excess property check শুধু fresh object literal এ।',
  code: `function logName(o: { name: string }) {} //@f
const user = { name: "A", age: 30 };
logName(user); // ✅ name আছে, ব্যস //@a
logName({ age: 30 }); // ❌ name নেই //@b
logName({ name: "A", age: 30 }); // ❌ সরাসরি লেখা, বাড়তি age //@c`,
  go(T) { let k = null, r = ''; T.show(() => ({}), () => [Sc('s', 500, 120, [ob('l', 140, 10, '🔒 দরকার', [['name', 'string', 'a']]), k ? ob('k', -140, 10, '🔑 ' + k[0], k[1].map(([a, b]) => [a, b, r ? a === 'name' ? 'ok' : r === 'no' ? 'no' : 'dimb' : 'on']), { min: 2 }) : null, k && r ? ar('x', -62, 50, 62, 50, r === 'ok' ? 'good' : 'bad') : null]), Txt('t', r === 'ok' ? '✅ খুলেছে' : r ? '❌ এরর' : ' ', r === 'ok' ? 'good' : 'badt')]); T.s('f', 'তালা চায় শুধু একটা খাঁজ: `name`।'); k = ['user', [['name', '"A"'], ['age', 30]]]; r = 'ok'; T.s('a', 'user এর name আছে। age বাড়তি, তাতে **সমস্যা নেই**।'); k = ['{…}', [['age', 30]]]; r = 'no'; T.s('b', 'name নেই, খুলবে না।'); k = ['সরাসরি {…}', [['name', '"A"'], ['age', 30]]]; T.s('c', 'একই জিনিস, কিন্তু **সরাসরি লেখা**। TS ভাবে: “age কি ভুল করে লিখলে?” তাই এরর।'); } });
