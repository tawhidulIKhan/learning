/* ফ্রন্টএন্ড ১২–১৫ : React, Hooks, Performance, Redux */
const APP = { App: ['Header', 'Main'], Header: ['Logo', 'Search'], Main: ['List', 'Footer'] };
const paintT = (r, f) => { r.all().forEach((n) => { const [c, t] = f(n) || []; n.c = c || ''; n.n = t || ''; }); return NTree('tree', r, { bw: 78, gap: 14 }); };

F('render-commit', { ch: 12, t: 'Render আর Commit আলাদা কাজ', concept: true,
  story: '🎨 অনেকে ভাবে component রেন্ডার হলেই স্ক্রিন আবার আঁকা হয়। না! শিল্পী আগে খাতায় **নতুন খসড়া** আঁকে (render), পুরনো খসড়ার পাশে রেখে মেলায়, তারপর দেয়ালে গিয়ে **শুধু যেটুকু আলাদা** সেটুকু রঙ করে (commit)। খসড়া সস্তা, দেয়ালে হাত দেওয়া দামি।',
  tip: 'render মানে হিসাব, commit মানে DOM এ হাত। render এর ভেতরে API call করা বা বাইরের কিছু বদলানো নিষেধ, কারণ React একই খসড়া দুইবার আঁকতে বা মাঝপথে ফেলে দিতে পারে। এমন কাজ রাখো event handler বা useEffect এ।', say: 'Render ধাপে React component চালিয়ে নতুন ছবি বানায় আর পুরনোর সাথে মেলায়, এতে DOM বদলায় না। Commit ধাপে শুধু পার্থক্যটুকু DOM এ লেখে, তারপর effect চলে।',
  code: `function Counter() {
  const [n, setN] = useState(0);
  return (
    <div> //@r
      <h1>কাউন্ট</h1>
      <p>{n}</p> //@d
      <button onClick={() => setN(n + 1)}>+</button> //@c
    </div>
  );
} //@m
// paint → useEffect //@e`,
  go(T) { let at = 0, nw = false, dom = 0, h = ''; const st = ['trigger', 'render', 'diff', 'commit', 'paint']; T.show(() => ({}), () => [Flow('f', st, at, null, { sp: 116 }), Sc('s', 640, 170, [['পুরনো খসড়া', 0, -210], ['নতুন খসড়া', 1, 0], ['আসল DOM', dom, 210]].map(([t, v, x], i) => i === 1 && !nw ? null : ob('b' + i, x, 0, t, [['h1', 'গণনা', i === 1 && h === 'diff' ? 'dimb' : ''], ['p', v, i === 1 && h === 'diff' ? 'on' : i === 2 && h === 'commit' ? 'ok' : ''], ['button', '+', i === 1 && h === 'diff' ? 'dimb' : '']], { w: 170 })))]); T.s('c', 'বাটনে ক্লিক → `setN(1)`। এটা React কে শুধু **বলে রাখা**, সাথে সাথে কিছু বদলায় না।'); at = 1; nw = true; T.s('r', 'React Counter() আবার **call করলো**, নতুন খসড়া পেলো। DOM এখনো আগের মতো!'); at = 2; h = 'diff'; T.s('d', 'দুই খসড়া মিলিয়ে দেখলো: শুধু `<p>` বদলেছে।'); at = 3; h = 'commit'; dom = 1; T.s('m', 'DOM এ **শুধু ওই p** বদলালো। h1, button ছোঁয়নি।'); at = 4; h = ''; T.s('e', 'ব্রাউজার আঁকলো, তারপর `useEffect` চললো।'); } });

F('rerender', { ch: 12, t: 'কে কে আবার রেন্ডার হয়?', concept: true, in: { state: 'Header', memo: 'না' }, opts: { state: ['App', 'Header', 'Search', 'List'], memo: ['না', 'Main এ React.memo'] },
  story: '🌧️ একটা input এ টাইপ করছ, অথচ পাশের বড় চার্টটাও বারবার রেন্ডার হচ্ছে, তার props তো বদলায়নি! কারণ উপরের তলায় পানি পড়লে **নিচের সব তলা** ভেজে, কে শুকনো থাকতে চেয়েছিল তা কেউ জিজ্ঞেস করে না। পাশের বাড়ি বা উপরের তলা কিন্তু ভেজে না। `memo` হলো মাঝখানে ধরা **ছাতা**।',
  tip: '“props বদলালে তবেই রেন্ডার” কথাটা ভুল। **Parent render হলেই** child গুলোও render হয়। memo দিলে props মিলিয়ে দেখে, কিন্তু প্রতিবার নতুন `{}` বা নতুন ফাংশন পাঠালে ছাতায় ফুটো থেকে যায়। আর রেন্ডার মানেই ক্ষতি না, ধীর হলে তবেই ভাবো।', say: 'কোনো component এর state বদলালে সে আর তার নিচের সবাই রেন্ডার হয়, props একই থাকলেও। React.memo props একই দেখলে থামিয়ে দেয়, তবে object বা function prop এর reference স্থির থাকতে হবে।',
  code: ({ state, memo }) => `function ${state}() {
  const [x, setX] = useState(0); //@s
  // setX(1) হলো → এই component আর তার সব child //@c
}${memo === 'না' ? '' : '\nconst Main = React.memo(MainInner); // ছাতা ☂️'} //@m`,
  go(T, { state, memo }) { const r = compTree(APP, 'App'), M = memo !== 'না', hit = new Set(); let cur; T.show(() => ({ 'রেন্ডার হলো': hit.size }), () => [paintT(r, (n) => n.t === cur ? ['on', '🔄'] : hit.has(n.t) ? ['no', '🔄'] : M && n.t === 'Main' ? ['b', '☂️'] : [])]); T.s('s', `**${state}** এ state বদলালো।`); const go = (n, first) => { if (!first && M && n.t === 'Main') { cur = null; T.s('m', 'Main এ ছাতা! props একই, তাই Main আর তার child গুলো **ভিজলো না**, মানে render হলো না।'); return; } cur = n.t; hit.add(n.t); T.s('c', first ? `${n.t} নিজে রেন্ডার হলো।` : `${n.t}: parent render হয়েছে, তাই **এটাও** হলো। props বদলায়নি, তবু!`); n.ch.forEach((c) => go(c)); }; go(r.get(state), true); cur = null; T.s('c', `মোট ${bn(hit.size)}টা রেন্ডার। state কে **যত নিচে** রাখবে, তত কম।`); } });

F('reconcile', { ch: 12, t: 'Reconciliation: রাখবো না ভাঙবো?', concept: true, in: { change: 'props বদল' }, opts: { change: ['props বদল', 'type বদল'] },
  story: '🏠 ঘরের রঙ বদলাতে চাইলে মিস্ত্রি শুধু রঙ করে, ভেতরের খাট-আলমারি যেমন ছিল তেমন। কিন্তু নকশায় যদি “ঘর” এর জায়গায় “গ্যারেজ” লেখা থাকে? সে পুরোটা **ভেঙে** নতুন করে বানায়, ভেতরের জিনিসপত্র (state) সব শেষ। React ও এক জায়গায় আলাদা ধরনের component দেখলে ঠিক এটাই করে।',
  tip: 'টাইপ করার সময় প্রতি অক্ষরে input এর focus হারাচ্ছে? দেখো component এর **ভেতরে** আরেকটা component বানিয়েছ কি না। প্রতি রেন্ডারে সেটা নতুন ধরনের জিনিস, তাই ভাঙা আর গড়া চলতেই থাকে। উল্টো দিকে, ইচ্ছা করে state মুছতে চাইলে `key` বদলে দাও।', say: 'React একই জায়গায় একই ধরনের element পেলে DOM আর state রেখে শুধু পার্থক্য বদলায়। ধরন আলাদা হলে পুরো অংশ ফেলে নতুন করে বানায়, ভেতরের state ও হারিয়ে যায়।',
  code: ({ change }) => change === 'props বদল' ? `// আগে
<div className="light"><Input /></div> //@a
// পরে
<div className="dark"><Input /></div> //@b` : `// আগে
<div><Input /></div> //@a
// পরে
<section><Input /></section> //@b`,
  go(T, { change }) { const P = change === 'props বদল'; let t = 'div', cls = P ? 'light' : '', v = '"হ্যালো"', c = '', gone = false; T.show(() => ({}), () => [Sc('s', 300, 130, gone ? [bx('x', 0, 60, 200, 50, '💥 ভেঙে ফেলা হলো', 'no')] : [bx('p' + t, 0, 26, 220, 42, `<${t}>${cls ? ' ' + cls : ''}`, c), line('l', 0, 48, 0, 82, 'edge'), bx('i' + t, 0, 102, 220, 42, 'Input: ' + v, c === 'on' ? 'ok' : v === '""' ? 'no' : '')])]); T.s('a', 'ইউজার Input এ “হ্যালো” লিখেছে।'); if (P) { cls = 'dark'; c = 'on'; T.s('b', 'type একই (div)। শুধু class **বদলালো**। Input আর তার লেখা **অক্ষত**। ✅'); } else { T.ask('div থেকে section। Input এর লেখার কী হবে?', ['থাকবে', 'উড়ে যাবে'], 1); gone = true; T.s('b', 'type আলাদা! React ওই পুরো অংশটা **ফেলে দিলো**।'); gone = false; t = 'section'; v = '""'; T.s('b', 'নতুন করে বানালো। Input এর লেখা **উধাও**।'); } } });

F('keys', { ch: 12, t: 'key: index দিলে কেন বিপদ', concept: true, in: { key: 'index' }, opts: { key: ['index', 'id'] },
  story: '🪑 টিচার বাচ্চাদের চেনেন **চেয়ারের নম্বর** দিয়ে: “১ নম্বরের টিফিন বক্স নীল”। আজ সামনে নতুন একজন বসলো, সবাই এক চেয়ার করে সরলো। এখন নীল বক্সটা গেলো নতুন জনের কাছে, রিমির কাছে অন্যের বক্স! **নাম** ধরে চিনলে এমন হতো না। `key={index}` মানে চেয়ারের নম্বরে চেনা।',
  tip: 'তার চেয়ে ডেটার নিজের id টা দাও, যেটা কখনো বদলায় না। `Math.random()` আরও খারাপ: প্রতি রেন্ডারে সবাই “নতুন মানুষ”, তাই সব ভেঙে আবার গড়া। তালিকা কখনো বদলায় না, সাজানো বা ফিল্টারও হয় না, তবেই index চলে। এই বাগ চোখে পড়ে input বা checkbox থাকলে।', say: 'key দিয়ে React বোঝে আগের কোন item এখন কোনটা। index দিলে মাঝে কিছু ঢুকলে বা সরলে নম্বর পাল্টে যায়, আর এক item এর state আরেকটায় লেগে যায়। তাই ডেটার নিজের id ব্যবহার করি।',
  code: ({ key }) => `{todos.map((t${key === 'index' ? ', i' : ''}) => (
  <Row key={${key === 'index' ? 'i' : 't.id'}} text={t.text} /> //@k
))}
// Row এর ভেতরে নিজের checkbox state আছে //@s
// "দুধ" এ টিক দিলাম, তারপর উপরে "ডিম" যোগ //@a`,
  go(T, { key }) { const I = key === 'index'; let it = [['m', 'দুধ'], ['r', 'রুটি']], tick = null, hi; T.show(() => ({}), () => [Sc('s', 400, 150, it.map(([id, n], i) => { const k = I ? i : id, on = tick === k; return [bx('k' + i, -150, 26 + i * 46, 80, 34, 'key ' + k, 'b'), bx('n' + id, 20, 26 + i * 46, 170, 36, n, id === hi ? 'on' : ''), bx('c' + (I ? i : id), 140, 26 + i * 46, 38, 36, on ? '✅' : '⬜', '', { fs: 18 })]; }))]); T.s('k', 'দুইটা row, প্রতিটার নিজের checkbox।'); tick = I ? 0 : 'm'; T.s('s', `“দুধ” এ টিক দিলাম। React মনে রাখলো: **key ${tick}** এর টিক আছে।`); T.ask('উপরে “ডিম” যোগ করলে টিকটা কার কাছে থাকবে?', ['দুধ', 'ডিম'], I ? 1 : 0); it = [['e', 'ডিম'], ...it]; hi = 'e'; T.s('a', I ? 'ডিম পেলো key 0। React ভাবলো “key 0 তো আগেরটাই”। টিক এখন **ডিমের গায়ে**! 🐛' : 'ডিমের key নতুন (e)। দুধ এখনো key m, টিকও **তার সাথেই** নামলো। ✅'); } });

F('batching', { ch: 12, t: 'setState দুইবার, বাড়ে একবার?', fn: 'finalCount', in: { how: 'count + 1', times: 2 }, opts: { how: ['count + 1', 'c => c + 1'] }, fix: (i) => (i.times < 1 || i.times > 4) && 'times ১ থেকে ৪।',
  story: '📷 বাটনে পরপর দুইবার `setCount(count + 1)` লিখলে, বাড়লো মাত্র এক! React কি একটা ভুলে গেলো? না। প্রতিটা রেন্ডার একটা **ছবি**, আর এই ছবিতে count = 0। ছবির দিকে তাকিয়ে দুইবার বললে “শূন্যের পরেরটা”, দুইবারই উত্তর ১। `c => c + 1` বলে: “ছবি না, **এখন যা আছে** তার পরেরটা”।',
  tip: 'নতুন মান আগের মানের উপর নির্ভর করলে সবসময় `setX(prev => …)`। setX call করার ঠিক পরের লাইনে x পড়লে পুরনোটাই পাবে, এটাও ওই ছবির কারণেই। React 18 থেকে setTimeout বা promise এর ভেতরেও কয়েকটা setState মিলে **একবারই** রেন্ডার হয়।', say: 'এক রেন্ডারে state এর মান স্থির, একটা ছবির মতো। তাই count + 1 দুইবার দিলেও একই মান যায়। updater function আগের বদলটা হাতে পায়, আর React কয়েকটা বদল একসাথে করে একবার রেন্ডার করে।',
  code: `function finalCount(how, times) {
  const count = 0; // এই রেন্ডারের ছবি //@p
  const queue = [];
  for (let i = 0; i < times; i++)
    queue.push(how === "count + 1" ? count + 1 : (c) => c + 1); //@q
  let state = count;
  for (const u of queue) // একবারই রেন্ডার (batching)
    state = typeof u === "function" ? u(state) : u; //@r
  return state; //@e
}`,
  go(T, { how, times }) { const D0 = how === 'count + 1', q = []; let st = 0, i = -1; T.show(() => ({ count: 0, state: st }), () => [Row(Sc('p', 140, 60, [bx('c', 0, 30, 124, 46, 'count = 0', 'b')], '📷 ছবি'), Arr('q', q, { label: 'queue', idx: false, slots: times, c: (z) => z === i ? 'on' : z < i ? 'dim' : '', cw: 96 }), Sc('r', 120, 60, [bx('s', 0, 30, 100, 46, st, 'ok', { fs: 22 })], 'state'))]); T.s('p', 'ক্লিকের সময় ছবিতে count = 0।'); for (let z = 0; z < times; z++) { q.push(D0 ? '“1 করো”' : '“+1 করো”'); T.s('q', D0 ? 'count + 1 মানে 0 + 1: লিখলো “**1 করো**”।' : 'লিখলো “যা আছে তার সাথে **+1 করো**”।'); } T.ask('শেষে state কত?', [String(D0 ? 1 : times), String(D0 ? times + (times === 1 ? 1 : 0) : times + 1)], 0); for (i = 0; i < times; i++) { st = D0 ? 1 : st + 1; T.s('r', `${q[i]} → state = **${st}**`); } T.s('e', D0 && times > 1 ? `${bn(times)} বার call করেও মাত্র **1**। আর রেন্ডার হলো একবারই।` : `ফল **${st}**, রেন্ডার একবার।`); return st; } });

F('fiber', { ch: 12, t: 'Concurrent: জরুরি কাজ আগে', concept: true, in: { mode: 'সাধারণ' }, opts: { mode: ['সাধারণ', 'startTransition'] },
  story: '🚑 সার্চ বক্সে টাইপ করছ, নিচে ১০ হাজার জিনিসের তালিকা। অক্ষরগুলো আটকে আটকে আসছে। তুমি বড় একটা ছবি আঁকছ, মা ডাকলেন। পুরো ছবি শেষ করে তবে সাড়া দেবে? নাকি তুলি রেখে **আগে মায়ের কথা**, তারপর আবার আঁকা? Fiber React কে এই তুলি রাখার ক্ষমতা দিয়েছে।',
  tip: 'নিজেকে জিজ্ঞেস করো কোনটা দেরি হলে মানুষ বিরক্ত হয়। টাইপ আর ক্লিক জরুরি, বড় তালিকা বদলানো `startTransition` এ দাও। নতুন অক্ষর এলে React আধা আঁকা পুরনো ছবি **ফেলে** দেয়। এতে কাজ কমে না, শুধু জরুরিটা আগে হয়।', say: 'Fiber রেন্ডারের কাজকে ছোট ছোট অংশে ভাগ করে, তাই মাঝে থামা যায়। startTransition দিয়ে কম জরুরি বদল চিহ্নিত করি, তখন টাইপ করার মতো জরুরি কাজ আগে জায়গা পায়।',
  code: ({ mode }) => `const onChange = (e) => {
  setQuery(e.target.value); // জরুরি //@u
  ${mode === 'সাধারণ' ? 'setFilter(e.target.value); // ভারী তালিকা' : 'startTransition(() => setFilter(e.target.value));'} //@h
};
// ইউজার টাইপ করলো "r", তারপর "re" //@t`,
  go(T, { mode }) { const N = mode === 'সাধারণ', wk = []; let now = 0, key = [], inp = ''; T.show(() => ({}), () => [Time('t', [{ n: '⌨️ টাইপ', ev: key }, { n: 'React', ev: wk }], { max: 320, now, tick: 50 }), Win('w', 240, 46, [{ k: 'i', x: 12, y: 5, w: 216, h: 36, s: inp || '…', c: 'on' }], 'ইনপুট বক্স')]); key = [{ t: 0, s: 'r', c: 'a' }]; if (N) { wk.push({ t: 10, to: 160, s: 'ভারী "r"', c: 'no' }); now = 40; T.s('h', '"r" চাপলে, তালিকা আঁকা শুরু। সব কাজ **একসাথে**, মাঝে থামে না।'); now = 80; key = [...key, { t: 80, s: 'e', c: 'a' }]; T.s('t', '"e" চাপলে, কিন্তু বক্সে **কিছুই দেখা যাচ্ছে না**! 😤'); now = 160; inp = 'r'; T.s('h', 'এতক্ষণে "r" এলো।'); wk.push({ t: 165, to: 310, s: 'ভারী "re"', c: 'no' }); now = 310; inp = 're'; T.s('h', 'আরও পরে "re"। টাইপ **আটকে আটকে** যাচ্ছে।'); } else { wk.push({ t: 5, to: 25, s: '⚡', c: 'ok' }); inp = 'r'; now = 25; T.s('u', '"r" **সাথে সাথে** বক্সে এলো।'); wk.push({ t: 28, to: 78, s: '"r"…', c: 'a' }); now = 78; T.s('h', 'ফাঁকে ফাঁকে তালিকা আঁকছে…'); key = [...key, { t: 80, s: 'e', c: 'a' }]; wk[1] = { ...wk[1], s: '✗', c: 'dim' }; wk.push({ t: 82, to: 102, s: '⚡', c: 'ok' }); inp = 're'; now = 102; T.s('t', '"e" এলো! আঁকা **থামিয়ে** আগে বক্স আপডেট। পুরনো "r" এর আঁকা ফেলে দিলো।'); wk.push({ t: 105, to: 250, s: 'তালিকা "re"', c: 'a' }); now = 250; T.s('h', 'এবার শান্তিতে "re" এর তালিকা। টাইপ একবারও আটকায়নি। 🎉'); } } });

F('error-boundary', { ch: 12, t: 'Error boundary: আগুন নেভানোর দরজা', concept: true, in: { where: 'রেন্ডারে' }, opts: { where: ['রেন্ডারে', 'ক্লিক হ্যান্ডলারে'] },
  story: '🚪🔥 পেজের কোণার একটা ছোট উইজেটে এরর, আর **পুরো অ্যাপ সাদা**! রান্নাঘরে আগুন লাগলে সারা বাড়ি পুড়বে কেন? বড় বিল্ডিংয়ে তাই **ফায়ার ডোর** থাকে, আগুন ওই ঘরেই আটকায়। Error boundary হলো সেই দরজা: ভাঙা অংশের জায়গায় “কিছু একটা সমস্যা হয়েছে” দেখাও, বাকি অ্যাপ চলুক।',
  tip: 'সে ধরে শুধু **রেন্ডারের সময়ের** এরর। বাটনের handler, setTimeout বা promise এর ভেতরের এরর ধরে না, সেখানে try/catch। একটা দরজা পুরো অ্যাপে না দিয়ে আলাদা আলাদা অংশে দাও, আর ধরা পড়লে Sentry এর মতো জায়গায় খবর পাঠাও।', say: 'Error boundary তার ভেতরের component এর render এরর ধরে, পুরো অ্যাপ ভাঙার বদলে একটা fallback দেখায়। event handler আর async কোডের এরর ধরে না, ওগুলোতে try catch লাগে।',
  code: ({ where }) => `<App>
  <Header />
  <ErrorBoundary fallback={<p>উফ!</p>}> //@b
    <Chart /> ${where === 'রেন্ডারে' ? '// রেন্ডারে throw' : '// onClick এ throw'} //@x
  </ErrorBoundary>
</App> //@a`,
  go(T, { where }) { const R = where === 'রেন্ডারে', r = compTree({ App: ['Header', 'Boundary'], Boundary: ['Chart'] }, 'App'); let s = 0; T.show(() => ({}), () => [paintT(r, (n) => n.t === 'Chart' ? (s === 1 ? ['no', '💥'] : s === 2 && R ? ['b', 'উফ!'] : []) : n.t === 'Boundary' ? ['a', s === 2 && R ? '🧯' : ''] : s === 2 ? ['ok', ''] : []), Txt('t', s === 2 && !R ? 'boundary টেরই পায়নি' : ' ', 'badt', 16)]); T.s('a', 'সব ঠিকঠাক চলছে।'); s = 1; T.s('x', R ? 'Chart রেন্ডার হতে গিয়ে **throw** করলো।' : 'Chart এর বাটনে ক্লিক, handler এ **throw**।'); s = 2; T.s('b', R ? 'এরর উপরে উঠলো, boundary **ধরে ফেললো**। Chart এর জায়গায় fallback, বাকি অ্যাপ সচল। ✅' : 'এটা রেন্ডারের সময় না, তাই boundary **ধরে না**। UI থাকে, কিন্তু handler এ নিজে try/catch দিতে হবে।'); } });

F('controlled', { ch: 12, t: 'Controlled আর Uncontrolled input', concept: true, in: { kind: 'controlled' }, opts: { kind: ['controlled', 'uncontrolled'] },
  story: '🖊️ **Controlled**: তুমি একটা করে অক্ষর বলো, মা খাতায় লেখেন, তারপর খাতাটা দেখান। প্রতিটা অক্ষর মায়ের হাত হয়ে আসে, তাই ভুল হলে মা **তখনই** ধরেন। **Uncontrolled**: তুমি নিজের মতো লিখে যাও, শেষে মা এসে **একবার** পড়ে নেন। কোনটা ভালো? নির্ভর করে মাকে প্রতি অক্ষরে দরকার কি না।',
  tip: 'লিখতে লিখতেই validation, ফরম্যাট বা বাটন চালু-বন্ধ লাগলে controlled। বড় ফর্ম, value লাগবে শুধু submit এর সময়, তাহলে uncontrolled (React Hook Form ভেতরে তাই করে)। “changing an uncontrolled input to be controlled” warning মানে শুরুর value টা undefined ছিল, `""` দাও।', say: 'Controlled input এর value থাকে React state এ, প্রতি অক্ষরে render হয়, তাই সাথে সাথে check করা যায়। Uncontrolled এ value থাকে DOM এ, দরকার হলে ref দিয়ে পড়ে নিই, বড় ফর্মে এটা হালকা।',
  code: ({ kind }) => kind === 'controlled' ? `const [v, setV] = useState("");
<input value={v} //@v
  onChange={(e) => setV(e.target.value)} /> //@c
<button onClick={() => save(v)}>Save</button> //@s` : `const ref = useRef(null);
<input defaultValue="" ref={ref} /> //@v
// টাইপ করলে React কিছু জানে না //@c
<button onClick={() => save(ref.current.value)}>Save</button> //@s`,
  go(T, { kind }) { const C = kind === 'controlled'; let d = '', st = '', rn = 1, h = ''; T.show(() => ({ 'রেন্ডার': rn }), () => [Sc('s', 440, 90, [ob('d', -120, 0, 'DOM input', [['value', `"${d}"`, h === 'd' ? 'on' : 'a']], { w: 180 }), ob('r', 120, 0, 'React state', [C ? ['v', `"${st}"`, h === 's' ? 'on' : 'ok'] : ['(জানে না)', undefined, 'dimb']], { w: 180 }), C ? ar('a', -28, 38, 28, 38, 'good') : null])]); T.s('v', C ? 'input এর মান আসে **state থেকে**।' : 'মান থাকে **DOM এর কাছে**।'); for (const ch of ['h', 'hi']) { d = ch; h = 'd'; if (C) { T.s('c', `“${ch}” টাইপ → onChange`); st = ch; h = 's'; rn++; T.s('c', `setV("${ch}") → আবার **রেন্ডার** → input এ বসলো।`); } else T.s('c', `“${ch}” টাইপ। React **ঘুমাচ্ছে**, রেন্ডার হয়নি।`); } h = ''; T.s('s', C ? 'Save: v তো হাতেই আছে। মোট ৩ বার রেন্ডার।' : 'Save: এখন ref দিয়ে গিয়ে **পড়ে আনলো** "hi"। রেন্ডার মাত্র ১ বার।'); } });

/* ---------- ১৩ ---------- */
F('hooks-order', { ch: 13, t: 'Hook কেন if এর ভেতরে না?', concept: true, in: { code: 'if এর ভেতরে' }, opts: { code: ['if এর ভেতরে', 'ঠিকঠাক'] },
  story: '🗄️ `useState` এ তো কোনো নাম দাও না, তাহলে React জানে কীভাবে কোনটা বয়স আর কোনটা নাম? সে শুধু গোনে: **১ নম্বর ড্রয়ার, ২ নম্বর ড্রয়ার**। একদিন if এর কারণে মাঝের একটা hook call করা হলো না। এবার পরের সবাই এক ড্রয়ার এগিয়ে গেলো, আর নামের ড্রয়ার খুলে পেলে বয়স!',
  tip: 'তাই সব hook component এর একদম উপরে, প্রতিবার একই ক্রমে। আগেই `return` করে দেওয়াও একই ভুল, পরের hook গুলো তখন call ই হয় না। if দরকার হলে hook এর **ভেতরে** দাও: `useEffect(() => { if (!open) return; … })`। ESLint এর নিয়মটা চালু রাখো।', say: 'React কোন hook কোনটা, সেটা চেনে শুধু call এর order দিয়ে, নাম দিয়ে না। if এর ভেতরে hook রাখলে কোনো render এ order টা সরে যায়, তখন একজনের state আরেকজন পায়। তাই hook সবসময় component এর উপরে, if ছাড়া।',
  code: ({ code }) => `function Profile({ show }) {
  const [name] = useState("Rimi"); //@1
  ${code === 'ঠিকঠাক' ? 'const [age] = useState(13);' : 'if (show) { const [age] = useState(13); }'} //@2
  const [city] = useState("Dhaka"); //@3
} //@e`,
  go(T, { code }) { const bad = code !== 'ঠিকঠাক', D0 = ['"Rimi"', '13', '"Dhaka"']; let rd = [], n = 0, cur = -1, rnd = 1; T.show(() => ({ 'রেন্ডার': rnd }), () => [Sc('s', 480, 150, [D0.map((v, i) => i < n ? [bx('d' + i, (i - 1) * 150, 30, 130, 40, `${i + 1}: ${v}`, i === cur ? 'on' : 'a'), rd[i] ? [ar('a' + i, (i - 1) * 150, 98, (i - 1) * 150, 52, rd[i][1] ? 'good' : 'bad'), bx('r' + i, (i - 1) * 150, 120, 130, 40, rd[i][0], rd[i][1] ? 'ok' : 'no')] : null] : null)], '🗄️ React এর ড্রয়ার')]); for (let i = 0; i < 3; i++) { n = i + 1; cur = i; T.s(String(i + 1), `১ম রেন্ডার: ${bn(i + 1)} নম্বর hook, ${bn(i + 1)} নম্বর ড্রয়ারে ${D0[i]}।`); } rnd = 2; cur = 0; rd[0] = ['name চায়', true]; T.s('1', '২য় রেন্ডার, এবার show = false। name → ড্রয়ার ১ ✔'); if (bad) { T.s('2', 'show মিথ্যা, তাই এই hook **call ই হলো না**!'); cur = 1; rd[1] = ['city চায়', false]; T.s('3', 'city এখন ২য় hook, তাই ড্রয়ার ২ খুললো: পেলো **13**! 😱'); cur = -1; T.s('e', 'React এরর দেয়: “Rendered fewer hooks than expected”।'); } else { cur = 1; rd[1] = ['age চায়', true]; T.s('2', 'age → ড্রয়ার ২ ✔'); cur = 2; rd[2] = ['city চায়', true]; T.s('3', 'city → ড্রয়ার ৩ ✔'); cur = -1; T.s('e', 'ক্রম একই, তাই সবাই নিজের জিনিস পেলো।'); } } });

F('use-effect', { ch: 13, t: 'useEffect: চালু করো, শেষে গুছিয়ে যাও', concept: true,
  story: '📻 চ্যাট অ্যাপে রুম ১ থেকে রুম ২ এ গেলে, তবু রুম ১ এর মেসেজও আসছে! রেডিওতে নতুন চ্যানেল ধরেছ, কিন্তু **পুরনোটা ছাড়োনি**। নিয়ম: নতুনটা ধরার আগে পুরনোটা ছাড়ো, আর ঘর থেকে বেরোলে রেডিও **বন্ধ** করো। useEffect এর return করা ফাংশনটাই এই ছেড়ে দেওয়া, নাম cleanup।',
  tip: 'deps বদলালে ক্রমটা: আগে পুরনো cleanup, তারপর নতুন effect। effect এর কাজ React এর বাইরের জিনিসের সাথে মিল রাখা: socket, timer, listener। শুধু হিসাব বা অন্য state থেকে মান বের করতে effect লাগে না, রেন্ডারেই করো। dev এ StrictMode এটা দুইবার চালায় cleanup ঠিক আছে কি না দেখতে।', say: 'useEffect দিয়ে component কে বাইরের কিছুর সাথে মেলাই, যেমন socket বা timer। dependency বদলালে আগে পুরনো cleanup চলে, তারপর নতুন effect, আর component সরে গেলে শেষবার cleanup।',
  code: `useEffect(() => {
  const socket = connect(roomId); //@c
  return () => socket.disconnect(); //@d
}, [roomId]); //@p`,
  go(T) { let room = 'A', con = [], st = 'mount', at = 0; T.show(() => ({ roomId: room }), () => [Flow('f', ['mount', 'roomId বদল', 'একই roomId', 'unmount'], at, st, { sp: 150 }), Sc('s', 360, 60, con.length ? con.map((c, i) => bx('c' + c[0], (i - (con.length - 1) / 2) * 170, 30, 150, 42, (c[1] ? '🟢 রুম ' : '🔴 রুম ') + c[0], c[1] ? 'ok' : 'no')) : [txt('e', 0, 30, 'কোনো connection নেই', 'idx', 15)], 'সংযোগ')]); T.s('p', 'component এলো, স্ক্রিনে দেখা গেলো।'); con = [['A', 1]]; T.s('c', 'তার **পরে** effect চললো: রুম A তে connect হলো।'); at = 1; room = 'B'; st = 'A → B'; con = [['A', 0]]; T.s('d', 'roomId বদলালো। আগে **পুরনোর cleanup**: A ছাড়লো।'); con = [['B', 1]]; T.s('c', 'তারপর নতুন effect: B তে connect হলো।'); at = 2; st = 'B → B'; T.s('p', 'আবার রেন্ডার, কিন্তু roomId একই। effect **চললোই না**।'); at = 3; st = 'বিদায়'; con = [['B', 0]]; T.s('d', 'component চলে যাচ্ছে: শেষ **cleanup**।'); con = []; T.s('d', 'পরিষ্কার! cleanup না দিলে connection টা রয়ে যেত: memory leak।'); } });

F('stale-closure', { ch: 13, t: 'Stale closure: পুরনো ছবিতে আটকে', concept: true, in: { code: 'count + 1' }, opts: { code: ['count + 1', 'c => c + 1'] },
  story: '🖼️ টাইমার প্রতি সেকেন্ডে count বাড়াবে, অথচ সংখ্যা **১ এ গিয়ে আটকে গেলো**! কারণ টাইমারকে তুমি প্রথম render এর একটা **ছবি** ধরিয়ে দিয়েছিলে, সেখানে count = 0। সে প্রতি সেকেন্ডে ছবিটা দেখে আর বলে “০ + ১ = ১”। কাজ সে ঠিকই করছে, ছবিটাই পুরনো।',
  tip: '`setCount(c => c + 1)` দিলে ছবি দেখার দরকারই থাকে না। আর নতুন মানটা সত্যিই পড়তে হলে তাকে dependency তে দাও। eslint এর “missing dependency” সতর্কতা চুপ করানোর আগে থামো, সে প্রায়ই ঠিক এই বাগটার কথাই বলছে।', say: 'Effect বা callback যে render এ তৈরি হয়েছে, সেই সময়ের value গুলোই ধরে রাখে। dependency খালি থাকলে সে সবসময় প্রথম value টাই দেখে। functional update দিয়ে, বা ঠিক dependency দিয়ে এটা ঠিক করি।',
  code: ({ code }) => `useEffect(() => {
  const id = setInterval(() => {
    setCount(${code}); //@t
  }, 1000);
  return () => clearInterval(id);
}, []); // শুধু প্রথমবার //@e`,
  go(T, { code }) { const B = code === 'count + 1'; let n = 0, s = 0; T.show(() => ({}), () => [Sc('s', 460, 100, [bx('p', -140, 50, 150, 70, B ? '📷 count = 0' : '“যা আছে +1”', B ? 'b' : 'a', { fs: 17 }), ar('a', -60, 50, 58, 50, 'good', { s: s ? s + ' সেকেন্ড' : '' }), bx('c', 130, 50, 130, 70, n, B && s > 1 ? 'no' : 'ok', { fs: 32 })])]); T.s('e', B ? 'effect একবারই চললো, টাইমার পেলো **প্রথম রেন্ডারের** count।' : 'টাইমার পেলো একটা **নিয়ম**, কোনো পুরনো মান না।'); for (s = 1; s <= 4; s++) { n = B ? 1 : s; T.s('t', B ? `০ + ১ = **1**${s > 1 ? '। আবারও 1! আটকে গেছে। 🐛' : ''}` : `এখন যা আছে তার +1 = **${n}**`); } s = 4; } });

F('ref-state', { ch: 13, t: 'useRef নাকি useState?', concept: true, in: { hook: 'useState' }, opts: { hook: ['useState', 'useRef', 'let'] },
  story: '📋 কোনো কিছু মনে রাখার তিন উপায়। **state**: দেয়ালের ঘোষণা বোর্ড, বদলালে সবাই আবার তাকায় (রেন্ডার)। **ref**: পকেটের চিরকুট, বদলালে কেউ টের পায় না, কিন্তু হারায়ও না। সাধারণ **let**: হাতের তালুতে লেখা, প্রতি রেন্ডারে হাত ধুয়ে যায়।',
  tip: 'প্রশ্ন একটাই: এটা বদলালে **স্ক্রিনে কিছু বদলাবে?** হ্যাঁ হলে state, না হলে (টাইমারের id, আগের মান, DOM element) ref। স্ক্রিনে দেখানো জিনিস ref এ রাখলে মান বদলাবে কিন্তু স্ক্রিন পুরনোই থাকবে। রেন্ডার চলার সময় `ref.current` পড়া বা লেখা এড়াও।', say: 'state বদলালে component আবার রেন্ডার হয়, ref বদলালে হয় না, কিন্তু দুটোই রেন্ডারের পরেও টেকে। তাই স্ক্রিনে যা দেখাই সেটা state এ, আর timer id বা DOM element এর মতো জিনিস ref এ রাখি।',
  code: ({ hook }) => ({ useState: 'const [n, setN] = useState(0); //@a\nconst click = () => setN(n + 1); //@c', useRef: 'const n = useRef(0); //@a\nconst click = () => { n.current++; }; //@c', let: 'let n = 0; //@a\nconst click = () => { n++; }; //@c' }[hook] + '\nreturn <button onClick={click}>{' + (hook === 'useRef' ? 'n.current' : 'n') + '}</button>; //@r'),
  go(T, { hook: h }) { let v = 0, sc = 0, rn = 1, c = ''; T.show(() => ({ 'রেন্ডার': rn }), () => [Sc('s', 440, 80, [ob('v', -110, 0, 'আসল মান', [['n', v, c]], { w: 170 }), ob('p', 110, 0, '🖥️ স্ক্রিনে', [['n', sc, sc === v ? 'ok' : 'no']], { w: 170 })])]); T.s('a', 'শুরুতে 0।'); for (let i = 1; i <= 2; i++) { c = 'on'; v = i; if (h === 'useState') { rn++; sc = v; T.s('c', `ক্লিক → ${v}, React **আবার রেন্ডার** করলো, স্ক্রিনও ${v}।`); } else T.s('c', `ক্লিক → ভেতরে ${v}, কিন্তু রেন্ডার নেই। স্ক্রিনে এখনো **${sc}**।`); } c = ''; if (h === 'useState') return; rn++; if (h === 'let') v = 0; sc = v; T.s('r', h === 'useRef' ? 'অন্য কারণে রেন্ডার হলো: ref এর 2 **টিকে ছিল**, এখন দেখা গেলো।' : 'অন্য কারণে রেন্ডার হলো: `let n = 0` আবার চললো। মান **হারিয়ে গেলো**!'); } });

F('memo-callback', { ch: 13, t: 'useMemo: আগের উত্তর মনে রাখা', concept: true, in: { memo: 'না' }, opts: { memo: ['না', 'useMemo'] },
  story: '🧠 লম্বা একটা বাজারের তালিকা যোগ করতে ৫ মিনিট লাগলো, ফলটা **চিরকুটে** লিখে রাখলে। একটু পর আবার কেউ জিজ্ঞেস করলো। তালিকা না বদলালে আবার যোগ করবে কেন, চিরকুটটা দেখাও। useMemo এই চিরকুট, আর deps হলো “তালিকা কি বদলেছে?” প্রশ্নটা।',
  tip: 'চিরকুট রাখারও খরচ আছে, ২ + ২ এর জন্য কেউ চিরকুট লেখে না। দুই জায়গায় কাজে লাগে: হিসাবটা সত্যিই ভারী, অথবা মানটা যাচ্ছে memo করা child component এ, যেখানে **একই reference** দরকার। React Compiler থাকলে সে-ই বেশিরভাগটা করে দেয়।', say: 'useMemo একটা value মনে রাখে, useCallback একটা function, যতক্ষণ dependency না বদলায়। ভারী হিসাব বাঁচাতে, বা memo করা child কে একই reference দিতে ব্যবহার করি, সবখানে না।',
  code: ({ memo }) => memo === 'না' ? `const visible = filterTodos(todos, tab); //@f
// রেন্ডার ১: শুরু //@1
// রেন্ডার ২: থিম বদল //@2
// রেন্ডার ৩: tab বদল //@3` : `const visible = useMemo(
  () => filterTodos(todos, tab), [todos, tab]); //@f
// রেন্ডার ১: শুরু //@1
// রেন্ডার ২: থিম বদল //@2
// রেন্ডার ৩: tab বদল //@3`,
  go(T, { memo }) { const M = memo !== 'না'; let w = 0, tab = 'all', th = '🌞', st = '', c = ''; T.show(() => ({ tab, 'থিম': th }), () => [Sc('s', 460, 80, [bx('m', -110, 40, 200, 56, st || '…', c, { fs: 17 }), ob('n', 130, 0, 'ভারী হিসাব', [['কয়বার', w, w > 2 ? 'no' : 'ok']], { w: 160 })])]); w = 1; st = '🔨 হিসাব'; c = 'on'; T.s('1', 'প্রথমবার হিসাব করতেই হবে।'); th = '🌙'; if (M) { st = '📝 চিরকুট থেকে'; c = 'ok'; T.s('2', 'থিম বদলালো। todos, tab **একই**, তাই হিসাব **বাদ**!'); } else { w = 2; T.s('2', 'শুধু থিম বদলালো, তবুও পুরো হিসাব **আবার**! 😮‍💨'); } tab = 'done'; w++; st = '🔨 হিসাব'; c = 'on'; T.s('3', `tab বদলেছে, এবার হিসাব দরকার। মোট ${bn(w)} বার।`); T.s('f', M ? 'deps বদলালে তবেই কাজ।' : 'হিসাব হালকা হলে এটাই ঠিক আছে। ভারী হলে useMemo।'); } });

F('context', { ch: 13, t: 'Context: মাইকে ঘোষণা', concept: true, in: { way: 'props' }, opts: { way: ['props', 'context'] },
  story: '🎤 স্যার শেষ বেঞ্চের রাফিকে একটা চকলেট দেবেন। প্রথম বেঞ্চ দিলো দ্বিতীয় বেঞ্চকে, সে দিলো তার পেছনে, শেষে রাফি! মাঝের কেউ চকলেট খায় না, শুধু **বয়ে বেড়ায়**, এটাই prop drilling। তার চেয়ে **মাইকে** ডেকে সোজা দাও। তবে মাইকের একটা সমস্যা: ঘোষণা বদলালে যারা শুনছে **সবাই** একসাথে ঘুরে তাকায়।',
  tip: 'থিম, ভাষা, লগইন করা ইউজার: যা কম বদলায় আর অনেকের লাগে, সেটা context এ। প্রতি অক্ষরে বদলায় এমন জিনিস রাখলে পুরো অ্যাপ কাঁপবে, সেটা store এ দাও। মাত্র দুই ধাপ নিচে পাঠাতে হলে props ই ভালো, অথবা `children` দিয়ে সাজাও।', say: 'Context দিয়ে মাঝের component গুলোকে না ছুঁয়ে গভীরে ডেটা পৌঁছানো যায়। কিন্তু value বদলালে যারা ব্যবহার করছে সবাই রেন্ডার হয়, তাই থিম বা ভাষার মতো কম বদলানো জিনিসে মানায়।',
  code: ({ way }) => way === 'props' ? `<App theme={theme}> //@a
  <Main theme={theme}> //@m
    <List theme={theme} /> //@l
// Main এর theme লাগে না, শুধু হাত বদল করছে //@e` : `<ThemeCtx value={theme}> //@a
  <Main /> //@m
  // List এর ভেতরে:
  const theme = useContext(ThemeCtx); //@l
// theme বদলালে সব consumer রেন্ডার //@e`,
  go(T, { way }) { const P = way === 'props', r = compTree(APP, 'App'), has = {}; T.show(() => ({}), () => [paintT(r, (n) => has[n.t] || [])]); has.App = ['ok', '🎨 theme']; T.s('a', 'App এর কাছে theme আছে, List এর দরকার।'); if (P) { has.Main = ['no', '🎨 বোঝা']; T.s('m', 'Main এর theme **লাগে না**, তবু হাতে নিয়ে দাঁড়িয়ে।'); has.List = ['ok', '🎨']; T.s('l', 'অবশেষে List পেলো। ২-৩ স্তর হলে এটাই ঠিক আছে।'); T.s('e', '১০ স্তর হলে মাঝের সবাইকে বদলাতে হতো। 😓'); } else { T.s('m', 'Main কিছুই জানে না, শান্তিতে আছে।'); has.List = ['ok', '🎤 শুনলো']; T.s('l', 'List সোজা **মাইক থেকে** শুনলো।'); has.Logo = ['ok', '🎤 শুনলো']; T.s('l', 'Logo ও শুনছে।'); has.List = has.Logo = ['on', '🔄']; T.s('e', 'theme বদলালো: যারা এটা ব্যবহার করে **সবাই** আবার render।'); } } });

F('reducer', { ch: 13, t: 'useReducer: ভেন্ডিং মেশিন', fn: 'run', in: { actions: ['fetch', 'success', 'fetch', 'error'] }, max: 8, fix: (i) => i.actions.some((a) => !['fetch', 'success', 'error'].includes(a)) && 'শুধু fetch, success, error।',
  story: '🥤 ভেন্ডিং মেশিনের ভেতরে হাত ঢুকিয়ে কেউ বোতল নিতে পারে না, শুধু **বোতাম চাপতে** পারে। টাকা না দিয়ে চাপলে কী হবে, শেষ হয়ে গেলে কী হবে, সব নিয়ম মেশিনের ভেতরে এক জায়গায় লেখা। ৫টা useState নানা handler থেকে বদলালে নিয়মগুলো ছড়িয়ে যায়, reducer সব **এক জায়গায়** আনে।',
  tip: 'কয়েকটা state সবসময় একসাথে বদলালে বা নিয়ম প্যাঁচানো হলে reducer নাও। action এর নাম দাও **কী ঘটলো** তা দিয়ে (`added_to_cart`), কী বসাতে হবে তা দিয়ে না। ভেতরে API call করা বা state সরাসরি বদলানো চলবে না, pure বলেই React ছাড়াও test করা যায়।', say: 'Reducer এখনকার state আর একটা action নেয়, তারপর নতুন state return করে, কোনো side effect ছাড়া। অনেকগুলো state একসাথে বদলালে বা নিয়ম প্যাঁচানো হলে useState এর চেয়ে এটা পরিষ্কার, test করাও সহজ।',
  code: `function reducer(state, action) {
  switch (action) {
    case "fetch": return "loading"; //@f
    case "success": return state === "loading" ? "idle ✔" : state; //@s
    case "error": return state === "loading" ? "error ✗" : state; //@e
  }
}
const run = (actions) => actions.reduce(reducer, "idle"); //@r`,
  go(T, { actions }) { let st = 'idle', i = -1; const red = (s, a) => a === 'fetch' ? 'loading' : a === 'success' ? (s === 'loading' ? 'idle ✔' : s) : s === 'loading' ? 'error ✗' : s; T.show(() => ({ state: st }), () => [Arr('a', actions, { idx: false, cw: 80, label: 'চাপা বোতাম (action)', c: (q) => q === i ? 'on' : q < i ? 'dim' : '' }), Sc('m', 260, 80, [bx('s', 0, 40, 220, 60, st, st.includes('✔') ? 'ok' : st.includes('✗') ? 'no' : st === 'loading' ? 'on' : 'a', { fs: 22 })], '🥤 state')]); T.s('r', 'শুরুতে idle।'); for (i = 0; i < actions.length; i++) { const o = st; st = red(st, actions[i]); T.s(actions[i][0], o === st ? `“${actions[i]}” চাপলেও ${o} অবস্থায় এর কোনো মানে নেই, **কিছু হলো না**।` : `“${actions[i]}”: ${o} → **${st}**`); } return st; } });

/* ---------- ১৪ ---------- */
F('state-down', { ch: 14, t: 'State নিচে নামাও', concept: true, in: { where: 'Page' }, opts: { where: ['Page', 'SearchBox'] },
  story: '🔊 পেজের এক কোণায় সার্চ বক্স, প্রতি অক্ষরে পুরো পেজ কাঁপছে। কারণ তোমার ঘরের কথা তুমি বলছ **পুরো বাড়ির মাইকে**, তাই সবাই প্রতিবার জেগে উঠছে। মাইকটা নামিয়ে নিজের **ঘরের ভেতরে** কথা বলো। state যে component এ থাকে, রেন্ডার সেখান থেকেই নিচে ছড়ায়।',
  tip: 'memo লাগানোর আগে এটা চেষ্টা করো, এতে বাড়তি কোনো খরচ নেই। নিয়ম: state রাখো যাদের দরকার তাদের **সবচেয়ে কাছের** জায়গায়। উপরে state রাখতেই হলে ভারী অংশটা `children` হিসেবে পাঠাও, তাহলে সেটা রেন্ডার হয় না।', say: 'State যেখানে দরকার তার যত কাছে রাখা যায় তত ভালো, একে colocation বলে। রেন্ডার state এর জায়গা থেকে নিচে ছড়ায়, তাই state নামালে memo ছাড়াই অকারণ রেন্ডার কমে।',
  code: ({ where }) => where === 'Page' ? `function Page() {
  const [q, setQ] = useState(""); //@s
  return <><SearchBox q={q} set={setQ} /><HeavyChart /></>; //@r
}` : `function SearchBox() {
  const [q, setQ] = useState(""); //@s
  return <input value={q} onChange={(e) => setQ(e.target.value)} />;
}
const Page = () => <><SearchBox /><HeavyChart /></>; //@r`,
  go(T, { where }) { const P = where === 'Page', r = compTree({ Page: ['SearchBox', 'HeavyChart'] }, 'Page'), cnt = { Page: 0, SearchBox: 0, HeavyChart: 0 }; let hot = false; T.show(() => ({ 'নষ্ট সময়': cnt.HeavyChart * 80 + 'ms' }), () => { r.all().forEach((n) => { n.c = hot && (P || n.t === 'SearchBox') ? (n.t === 'HeavyChart' ? 'no' : 'on') : n.t === where ? 'b' : ''; n.n = cnt[n.t] + ' বার'; }); return [NTree('t', r, { bw: 110, gap: 30 })]; }); T.s('s', `state আছে **${where}** এ।`); for (const k of ['r', 're', 'rea']) { hot = true; cnt.SearchBox++; if (P) { cnt.Page++; cnt.HeavyChart++; } T.s(P ? 'r' : 's', P ? `“${k}”: Page → **সবাই** রেন্ডার, ভারী Chart ও!` : `“${k}”: শুধু SearchBox। Chart **ঘুমাচ্ছে**। 😴`); } hot = false; T.s('r', P ? 'প্রতি অক্ষরে Chart আঁকা হচ্ছে। where = SearchBox দিয়ে দেখো।' : 'Chart একবারও রেন্ডার হয়নি। memo ও লাগলো না! 🎉'); } });

F('virtual', { ch: 14, t: 'Virtualization: জানালার ট্রেন', fn: 'visibleRange', in: { scrollTop: 130, rowH: 30, viewH: 120, total: 1000 }, fix: (i) => (i.rowH < 20 || i.rowH > 60 || i.viewH < 60 || i.viewH > 240 || i.total < 10 || i.total > 9999 || i.scrollTop < 0 || i.scrollTop > i.total * i.rowH) && 'rowH ২০–৬০, viewH ৬০–২৪০, total ১০–৯৯৯৯।',
  story: '🚂 ১০ হাজার সারির তালিকা, স্ক্রল করতেই পেজ কাঁপে। অথচ স্ক্রিনে একসাথে দেখা যায় বড়জোর দশটা! ট্রেনের জানালা দিয়ে একবারে ৪টা গাছ দেখা যায়, বাকি হাজার গাছ **সাজিয়ে রাখার** দরকার কী? যেগুলো জানালায় আছে শুধু সেগুলো বানাও, ট্রেন এগোলে নতুনগুলো।',
  tip: 'কোন সারি থেকে শুরু, তা বের হয় scrollTop ÷ সারির উচ্চতা থেকে। উপর-নিচে কয়েকটা বাড়তি (overscan) রাখো, নইলে দ্রুত স্ক্রলে সাদা দেখাবে। দাম: ব্রাউজারের Ctrl+F অদেখা সারি খুঁজে পায় না। কয়েকশো সারির জন্য এত ঝামেলা লাগে না।', say: 'Virtualization এ শুধু চোখে দেখা সারিগুলো DOM এ রাখি, সাথে উপর-নিচে কয়েকটা বাড়তি। scrollTop আর সারির উচ্চতা থেকে হিসাব হয় কোনগুলো। তাই তালিকা যত বড়ই হোক DOM ছোট থাকে।',
  code: `function visibleRange(scrollTop, rowH, viewH, total) {
  const first = Math.floor(scrollTop / rowH); //@f
  const last = Math.min(total - 1, Math.floor((scrollTop + viewH - 1) / rowH)); //@l
  return [first, last]; // শুধু এগুলোই DOM এ //@r
}`,
  go(T, { scrollTop: s0, rowH, viewH, total }) { let sc = 0, show0 = false; const rg = (s) => [Math.floor(s / rowH), Math.min(total - 1, Math.floor((s + viewH - 1) / rowH))]; T.show(() => ({ scrollTop: sc, 'DOM এ row': show0 ? Math.max(0, rg(sc)[1] - rg(sc)[0] + 1) : total }), () => { const a = Math.max(0, Math.floor(sc / rowH) - 2), it = []; for (let i = a; i < Math.min(total, a + Math.ceil(viewH / rowH) + 5); i++) { const y = 70 + i * rowH - sc, vis = i >= rg(sc)[0] && i <= rg(sc)[1]; if (y > 0 && y < viewH + 130) it.push(bx('r' + i, 0, y + rowH / 2, 200, rowH - 4, 'row ' + i, show0 ? vis ? 'ok' : 'ghost' : 'no')); } return [Sc('s', 260, viewH + 150, [box('v', 0, 70 + viewH / 2, 226, viewH + 6, '', 'win', { z: 0 }), it])]; }); T.s('r', `সাধারণভাবে **${bn(total)}টা** row ই DOM এ, যদিও দেখা যায় হলুদ জানালাটুকু।`); show0 = true; T.s('r', 'virtual: জানালার বাইরের গুলো **নেই**, শুধু ফাঁকা জায়গা।'); sc = s0; const [f, l] = rg(s0); T.s('f', `স্ক্রল ${s0}। প্রথম row = ${s0} ÷ ${rowH} = **${f}**`); T.s('l', `শেষ row = **${l}**`); T.s('r', `DOM এ মাত্র **${bn(l - f + 1)}টা** row। ⚡`); return [f, l]; } });

F('render-modes', { ch: 14, t: 'CSR, SSR, SSG: রান্না কোথায়?', concept: true, in: { mode: 'CSR' }, opts: { mode: ['CSR', 'SSR', 'SSG'] },
  story: '🍜 নুডলস খাবে, রান্না হবে কোথায়? **CSR**: কাঁচা উপকরণ বাসায় এলো, নিজে রাঁধো, ততক্ষণ থালা খালি। **SSR**: অর্ডার দিলে রেস্টুরেন্ট তখনই রেঁধে পাঠায়, টাটকা, কিন্তু প্রতিবার রাঁধতে হয়। **SSG**: সকালেই রেঁধে প্যাকেট করা, চাইলেই হাতে, তবে আজকের দাম লেখা থাকবে না।',
  tip: 'দুই প্রশ্নে বাছো: সবার জন্য কি একই পেজ? আর কতটা টাটকা চাই? ব্লগ, ডকুমেন্ট: SSG। সার্চে আসতে হবে আর বারবার বদলায়: SSR। লগইনের ভেতরের ড্যাশবোর্ড: CSR। এক অ্যাপেই তিনটা মেশানো যায়, পুরো অ্যাপের জন্য একটা বাছতে হয় না।', say: 'CSR এ ব্রাউজার JavaScript চালিয়ে পেজ বানায়, SSR এ প্রতি request এ সার্ভার, SSG তে build এর সময় একবারই। SSR আর SSG তে HTML আগে দেখা যায়, তারপর hydration হয়ে বাটনগুলো কাজ করে।',
  code: ({ mode }) => ({ CSR: `<div id="root"></div> <!-- খালি HTML --> //@h
<script src="app.js"></script> //@j
// JS চললো → fetch → আঁকলো //@r`, SSR: `// প্রতি request এ সার্ভারে //@s
const html = renderToString(<App data={await db()} />);
// ব্রাউজার: পুরো HTML পেলো //@h
hydrateRoot(root, <App />); // এবার ক্লিক কাজ করবে //@r`, SSG: `// build এর সময় একবারই //@s
writeFile("post.html", renderToString(<Post />));
// CDN থেকে সোজা //@h
hydrateRoot(root, <Post />); //@r` }[mode]),
  go(T, { mode }) { const P = { CSR: [['HTML', 0, 40, 'a'], ['JS ডাউনলোড', 40, 140, 'b'], ['fetch', 140, 220, 'on'], ['✔', 220, 250, 'ok']], SSR: [['সার্ভারে রান্না', 0, 90, 'on'], ['HTML ✔', 90, 130, 'ok'], ['hydrate', 130, 210, 'b']], SSG: [['HTML ✔', 0, 35, 'ok'], ['hydrate', 35, 115, 'b']] }[mode]; let n = 0, scr = 'সাদা পেজ', c = 'ghost', sn = 0; const see = { CSR: 250, SSR: 130, SSG: 35 }[mode]; T.show(() => ({}), () => [Time('t', [{ n: mode, ev: P.slice(0, n).map(([s, a, b, k]) => ({ t: a, to: b, s, c: k })) }], { max: 280, now: n ? P[n - 1][2] : 0, tick: 50 }), Win('w', 260, 60, [{ k: 'p', x: 20, y: 10, w: 220, h: 40, s: scr, c }], 'ইউজার যা দেখে')]); const st = (tag, m, s, k) => { n++; if (s) { scr = s; c = k; } T.s(tag, m); }; if (mode === 'CSR') { st('h', 'HTML এলো, কিন্তু **খালি**।'); st('j', 'JS নামছে… ইউজার সাদা পেজ দেখছে।'); st('r', 'JS চললো, ডেটা আনছে…', '⏳ লোডিং', 'on'); st('r', `${see}ms এ অবশেষে লেখা দেখা গেলো। তবে এরপর পেজ বদল **খুব দ্রুত**।`, '📄 লেখা + ক্লিক ✔', 'ok'); } else if (mode === 'SSR') { st('s', 'সার্ভার **এখনই** রান্না করছে (ডেটাসহ)।'); st('h', `${see}ms এ পুরো লেখা দেখা গেলো! Google ও পড়তে পারে।`, '📄 লেখা (ক্লিক ✗)', 'on'); st('r', 'hydrate: React এসে HTML এর গায়ে **ক্লিক জুড়ে দিলো**।', '📄 লেখা + ক্লিক ✔', 'ok'); } else { T.s('s', 'রান্না **অনেক আগেই** হয়ে গেছে, build এর সময়।'); st('h', `মাত্র ${see}ms! CDN থেকে সোজা। সবচেয়ে দ্রুত।`, '📄 লেখা (ক্লিক ✗)', 'on'); st('r', 'hydrate হলো। তবে লেখা বদলালে আবার **build** লাগবে (বা ISR)।', '📄 লেখা + ক্লিক ✔', 'ok'); } } });

F('lazy', { ch: 14, t: 'Code splitting: দরকার হলে আনো', concept: true,
  story: '🧳 একদিনের বেড়াতে কেউ সারা বাড়ি কাঁধে নেয় না। অথচ ইউজার শুধু হোম পেজ দেখতে এসে নামাচ্ছে settings, admin আর chart এর কোডও! দুর্বল ফোনে এই বোঝা টানতে কয়েক সেকেন্ড সাদা স্ক্রিন। ছাতা লাগলে **তখন** কিনবে, `import()` মানে ঠিক সেটাই।',
  tip: 'route ধরে ভাগ করা সবচেয়ে সহজ আর লাভও বেশি। তারপর ভারী জিনিস, যেমন chart বা editor। প্রথম স্ক্রিনে যা দেখা যায় সেটা lazy কোরো না, উল্টো ধীর হবে। মাউস লিংকের কাছে এলেই আগে থেকে নামিয়ে রাখলে (prefetch) অপেক্ষাটা টেরই পাওয়া যায় না।', say: 'Code splitting এ কোড আলাদা আলাদা ফাইলে ভাগ হয়, dynamic import দিয়ে দরকারের সময় নামে। React এ lazy আর Suspense ব্যবহার করি, সাধারণত route ধরে, তাই প্রথম লোড হালকা থাকে।',
  code: `import Home from "./Home"; //@h
const Settings = lazy(() => import("./Settings")); //@l
<Suspense fallback={<Spinner />}> //@s
  <Route path="/settings" element={<Settings />} /> //@r
</Suspense>`,
  go(T) { let d = ['main.js 80KB'], scr = '🏠 Home', c = 'ok', hid = true; T.show(() => ({}), () => [Row(Rows('d', [...d.map((s) => ({ s, c: 'ok' })), ...(hid ? [{ k: 'x', s: 'settings.js 200KB', c: 'ghost' }] : [])], { w: 200, label: 'ডাউনলোড হয়েছে', min: 2 }), Win('w', 220, 70, [{ k: 'p', x: 20, y: 12, w: 180, h: 46, s: scr, c }], 'পেজ'))]); T.s('h', 'প্রথমে শুধু Home এর কোড। পেজ **দ্রুত** খুললো।'); T.s('l', '`import()` দেখে bundler Settings কে **আলাদা ফাইলে** রেখেছে।'); scr = '⏳ Spinner'; c = 'on'; T.s('s', 'Settings এ ক্লিক! ফাইল আনতে গেলো, ততক্ষণ Suspense এর fallback।'); d = [...d, 'settings.js 200KB']; hid = false; scr = '⚙️ Settings'; c = 'ok'; T.s('r', 'এসে গেছে! পরেরবার আর নামাতে হবে না, cache এ আছে।'); } });

/* ---------- ১৫ ---------- */
F('redux-flow', { ch: 15, t: 'Redux: একমুখী রাস্তা', concept: true,
  story: '🏦 কার্টের সংখ্যা ভুল দেখাচ্ছে। কে বদলালো? ২০টা ফাইল থেকে যে কেউ বদলাতে পারে! ব্যাংকে এমন হয় না, ভল্টে কেউ হাত দেয় না। **ফর্ম** (action) জমা দাও, পাহারাদার (middleware) দেখে, **ক্যাশিয়ার** (reducer) নতুন হিসাব লেখে, সবার বোর্ডে নতুন ব্যালেন্স। প্রতিটা বদলের **কাগজ থাকে**।',
  tip: 'এক store, বদলের একটাই পথ action, আর reducer pure। এই কড়াকড়ির পুরস্কার DevTools: প্রতিটা বদল পেছনে গিয়ে দেখা যায়। দামও আছে, লেখা বেশি। তাই এক component এর জিনিস useState এ রাখো, আর সার্ভারের ডেটা RTK Query তে।', say: 'UI একটা action dispatch করে, middleware হয়ে reducer এ যায়, reducer নতুন state বানায়, আর যারা সেটা শুনছে তারা রেন্ডার হয়। পথ একমুখী বলে কোন বদল কোথা থেকে এলো সহজে ধরা যায়।',
  code: `<button onClick={() => dispatch(addItem("🍎"))}>কিনি</button> //@u
// { type: "cart/addItem", payload: "🍎" } //@a
// logger, thunk … //@m
addItem(state, action) { state.items.push(action.payload); } //@r
const items = useSelector((s) => s.cart.items); //@s`,
  go(T) { let at = 0, pk = '👆 ক্লিক', items = [], c = ''; T.show(() => ({}), () => [Flow('f', ['UI', 'action', 'middleware', 'reducer', 'store'], at, pk, { sp: 128 }), Row(Sc('st', 200, 70, [bx('s', 0, 35, 190, 46, 'items: [' + items.join(' ') + ']', c === 's' ? 'on' : 'a', { fs: 17 })], '🏦 store'), Win('w', 180, 50, [{ k: 'b', x: 20, y: 8, w: 140, h: 34, s: '🛒 ' + (at === 0 && items.length ? items.length : items.length && c === 'u' ? items.length : 0), c: c === 'u' ? 'ok' : '' }], 'UI'))]); T.s('u', 'ইউজার “কিনি” চাপলো।'); at = 1; pk = 'addItem 🍎'; T.s('a', 'action তৈরি: “**কী ঘটেছে**” লেখা একটা কাগজ।'); at = 2; T.s('m', 'middleware দেখলো, লিখে রাখলো, ছেড়ে দিলো।'); at = 3; T.s('r', 'reducer পুরনো state আর action নিয়ে **নতুন state** বানাচ্ছে।'); at = 4; pk = 'নতুন state'; items = ['🍎']; c = 's'; T.s('s', 'store এ নতুন state বসলো।'); at = 0; pk = '🔄'; c = 'u'; T.s('s', 'যারা items শোনে তারা রেন্ডার হলো। পুরো **চক্কর শেষ**!'); } });

F('create-store', { ch: 15, t: 'নিজে বানাই: ছোট্ট Redux', run: true,
  story: '📦 Redux নাম শুনলে মনে হয় বিশাল কিছু। ভেতরে মাত্র তিনটা কাজ, ২০ লাইনে লেখা যায়: **দেখাও** (getState), **বদলাও** (dispatch), আর **বদলালে জানিয়ে দিও** (subscribe)। নিজের হাতে একবার বানালে আর কোনোদিন জাদু মনে হবে না।',
  tip: 'state লুকানো থাকে closure এর ভেতরে, তাই বাইরে থেকে সরাসরি বদলানোর উপায় নেই, একমাত্র রাস্তা dispatch। subscribe একটা function return করে, ওটা call করলে শোনা বন্ধ, cleanup এর জন্য এটা লাগে। Zustand ও মোটামুটি এভাবেই বানানো।', say: 'createStore closure এ state রাখে। dispatch পুরনো state আর action দিয়ে reducer চালায়, ফলটা রেখে সব listener কে call করে। আর subscribe একটা function return করে, যেটা দিয়ে শোনা বন্ধ করা যায়।',
  code: `function createStore(reducer, state) {
  const listeners = new Set();
  return {
    getState: () => state,
    dispatch(action) {
      state = reducer(state, action); //@d
      listeners.forEach((l) => l()); //@l
    },
    subscribe(l) { listeners.add(l); return () => listeners.delete(l); }, //@s
  };
}
const counter = (s, a) => (a.type === "inc" ? s + 1 : s);
const store = createStore(counter, 0); //@c
const off = store.subscribe(() => console.log("UI: " + store.getState())); //@u
store.dispatch({ type: "inc" }); //@1
off(); // আর শুনবো না //@o
store.dispatch({ type: "inc" }); //@2
console.log(store.getState()); //@r`,
  go(T) { const log = []; let st = 0, ls = [], h = ''; T.show(() => ({}), () => [Sc('s', 420, 90, [ob('s', -105, 0, '🏦 store', [['state', st, h === 's' ? 'on' : 'a']], { w: 180 }), ob('l', 105, 0, '👂 listeners', ls.length ? [[ls[0], undefined, h === 'l' ? 'on' : 'ok']] : [], { w: 180, min: 1 })]), Con(log, { rows: 1 })]); T.s('c', 'store তৈরি, state = 0।'); ls = ['UI']; T.s('u', 'UI নাম লেখালো: “বদলালে **আমাকে call কোরো**”।'); st = 1; h = 's'; T.s('d', 'dispatch inc → reducer → state = **1**'); h = 'l'; log.push('UI: 1'); T.s('l', 'সব listener কে call করা হলো।'); h = ''; ls = []; T.s('o', 'off(): UI নাম কাটালো।'); st = 2; h = 's'; T.s('2', 'আবার inc: state 2 হলো, কিন্তু **কেউ শোনেনি**।'); log.push('2'); h = ''; T.s('r', 'নিজে জিজ্ঞেস করলে উত্তর 2।'); return log; } });

F('immer', { ch: 15, t: 'Immer: খসড়ায় আঁকিবুঁকি', run: true,
  story: '📝 গভীরে একটা ছোট মান বদলাতে গিয়ে `{...state, user: {...state.user, address: {…}}}` লিখে চোখে অন্ধকার? আসল দলিলে কাটাকাটি নিষেধ, তাই Immer তোমার হাতে একটা **খসড়া** দেয়, যত খুশি কাটো। শেষে যে পাতাগুলো বদলেছে শুধু **সেগুলো নতুন** ছাপে, বাকি পাতা পুরনোটাই থাকে।',
  tip: 'পুরনো পাতা রেখে দেওয়াটা শুধু মেমোরি বাঁচানো না: যে অংশ বদলায়নি তার reference একই, তাই সেই component গুলো রেন্ডারও হয় না। slice এ খসড়া বদলাও **অথবা** নতুন মান return করো, দুটো একসাথে না। `state = newValue` লিখলে কিছুই হয় না, ওটা শুধু নিজের variable বদলায়।', say: 'Immer একটা draft দেয়, সেটায় সরাসরি বদলানোর মতো লিখি, আর সে নজর রেখে নতুন immutable state বানায়। শুধু বদলানো পথটুকু নতুন হয়, বাকিটা আগেরটাই থাকে।',
  code: `// Immer যা করে, হাতে লিখলে:
const old = { user: { name: "A" }, cart: { n: 1 } }; //@o
const next = { ...old, cart: { ...old.cart, n: 2 } }; //@n
console.log(next !== old); // বদলেছে //@1
console.log(next.cart !== old.cart); // এই পাতা নতুন //@2
console.log(next.user === old.user); // এটা পুরনোটাই! //@3`,
  go(T) { const log = []; let n = false, h = ''; T.show(() => ({}), () => [Sc('s', 520, 150, [bx('o', -150, 22, 120, 38, 'old', h === 'r' ? 'on' : ''), n ? bx('n', 150, 22, 120, 38, 'next', h === 'r' ? 'on' : 'ok') : null, bx('u', 0, 120, 130, 40, 'user: A', h === 'u' ? 'on' : 'a'), bx('c1', -190, 120, 120, 40, 'cart: 1', h === 'c' ? 'on' : 'a'), n ? bx('c2', 190, 120, 120, 40, 'cart: 2', h === 'c' ? 'on' : 'ok') : null, ar('1', -150, 42, -30, 98), ar('2', -150, 42, -186, 98), n ? [ar('3', 150, 42, 30, 98, 'good'), ar('4', 150, 42, 186, 98, 'good')] : null]), Con(log)]); T.s('o', 'পুরনো state: দুইটা পাতা।'); n = true; T.s('n', '`state.cart.n = 2` লিখলে Immer এটাই বানায়: **শুধু cart** নতুন।'); h = 'r'; log.push('true'); T.s('1', 'উপরের object নতুন, তাই React বোঝে “কিছু বদলেছে”।'); h = 'c'; log.push('true'); T.s('2', 'cart এর পাতা নতুন।'); h = 'u'; log.push('true'); T.s('3', 'user এর পাতা **আগেরটাই**। যে শুধু user দেখে তার রেন্ডার হবে না!'); return log; } });

F('middleware', { ch: 15, t: 'Middleware: পেঁয়াজের খোসা', run: true,
  story: '🧅 reducer এর ভেতরে API call করা নিষেধ। তাহলে লগ রাখা, API call করা, analytics পাঠানো কোথায়? মাঝপথে। action কে reducer এ যেতে পেঁয়াজের **খোসা পেরোতে** হয়। প্রতিটা খোসা ঢোকার সময় কিছু করতে পারে, আর কেন্দ্র ছুঁয়ে **ফেরার সময়ও** পারে।',
  tip: '`next(action)` মানে পরের খোসায় পাঠাও। তার আগের লাইনে থাকে পুরনো state, পরের লাইনে নতুন state, লগার ঠিক এভাবেই দুটো ছাপায়। next ডাকতে ভুললে action ওখানেই **মরে যায়**, কোনো এরর ছাড়া। Express এর middleware ও একই idea।', say: 'Middleware বসে dispatch আর reducer এর মাঝখানে, লেখা হয় store => next => action এভাবে। next এর আগে ও পরে কাজ করা যায়, তাই logging, async কাজ বা analytics এখানে রাখি, reducer pure থাকে।',
  code: `const logger = (next) => (action) => {
  console.log("log ঢুকলো"); //@1
  next(action);
  console.log("log বেরোলো"); //@5
};
const timer = (next) => (action) => {
  console.log("timer ঢুকলো"); //@2
  next(action);
  console.log("timer বেরোলো"); //@4
};
const reducer = () => console.log("reducer"); //@3
const dispatch = logger(timer(reducer));
dispatch({ type: "inc" }); //@d`,
  go(T) { const log = []; let x = -240; T.show(() => ({}), () => [Sc('s', 560, 150, [box('l', 0, 75, 400, 140, '', x > -200 && x < 200 ? 'a' : 'frame', { z: 0, r: 70 }), txt('lt', 0, 16, 'logger', 'ttl', 13), box('t', 0, 82, 260, 96, '', 'b', { z: 0, r: 48 }), txt('tt', 0, 46, 'timer', 'ttl', 13), bx('r', 0, 88, 110, 44, 'reducer', x === 0 ? 'on' : 'ok'), bx('p', x, x === 0 ? 126 : 92, 60, 28, 'action', 'on', { z: 2 })]), Con(log, { rows: 2 })]); T.s('d', 'dispatch! action বাইরে দাঁড়িয়ে।'); const g = (nx, l, tag, m) => { x = nx; log.push(l); T.s(tag, m); }; g(-165, 'log ঢুকলো', '1', 'প্রথম খোসা: logger।'); g(-95, 'timer ঢুকলো', '2', '`next()` → ভেতরের খোসা: timer।'); g(0, 'reducer', '3', '`next()` → একদম মাঝে **reducer**।'); g(95, 'timer বেরোলো', '4', 'কাজ শেষ, এবার **উল্টো পথে** বেরোনো।'); g(165, 'log বেরোলো', '5', 'সবার শেষে logger। এখানে নতুন state ও দেখা যায়।'); return log; } });

F('selector', { ch: 15, t: 'Selector: নতুন বাক্সে পুরনো জিনিস', run: true,
  story: '🎁 বাচ্চাকে রোজ একই খেলনা **নতুন মোড়কে** দিলে সে রোজ ভাবে নতুন উপহার! `todos.filter(…)` ভেতরের জিনিস একই থাকলেও প্রতিবার নতুন array দেয়। React শুধু মোড়ক দেখে (reference), তাই ভাবে “বদলে গেছে”, আর অকারণে রেন্ডার করে।',
  tip: 'selector এর ভেতরে filter, map বা নতুন object বানালে `createSelector` নাও: ইনপুট না বদলালে **আগের মোড়কটাই** return করে, হিসাবও আবার করে না। সরাসরি `state.user.name` এর মতো মান নিলে এসব লাগে না। selector যত ছোট জিনিস নেয়, রেন্ডার তত কম।', say: 'useSelector আগের ফল আর নতুন ফলের reference মেলায়। filter প্রতিবার নতুন array দেয় বলে অকারণে রেন্ডার হয়। createSelector ইনপুট একই থাকলে আগের ফলটাই return করে।',
  code: `const todos = [{ d: true }, { d: false }]; //@t
const plain = (list) => list.filter((t) => t.d); //@p
console.log(plain(todos) === plain(todos)); //@1
const memo = (fn) => {
  let lastArg, lastRes;
  return (arg) => {
    if (arg !== lastArg) { lastArg = arg; lastRes = fn(arg); } //@m
    return lastRes; //@r
  };
};
const smart = memo(plain);
console.log(smart(todos) === smart(todos)); //@2`,
  go(T) { const log = []; let b = [], c = ''; T.show(() => ({}), () => [Sc('s', 420, 110, [bx('t', 0, 22, 150, 38, 'todos (একই)', 'b'), b.map((n, i) => [bx('b' + i, b.length < 2 ? 0 : (i * 2 - 1) * 105, 88, 160, 40, n, c), ar('a' + i, 0, 42, b.length < 2 ? 0 : (i * 2 - 1) * 90, 66)])]), Con(log)]); T.s('t', 'তালিকা একবারও বদলাবে না।'); b = ['📦 বাক্স ১']; T.s('p', 'filter → নতুন অ্যারে।'); b = ['📦 বাক্স ১', '📦 বাক্স ২']; c = 'no'; log.push('false'); T.s('1', 'আবার filter → **আরেকটা** নতুন অ্যারে। জিনিস একই, বাক্স আলাদা: false → রেন্ডার! 😩'); b = ['📦 বাক্স ১']; c = 'on'; T.s('m', 'memo: প্রথমবার হিসাব করে **মনে রাখলো**।'); c = 'ok'; log.push('true'); T.s('2', 'দ্বিতীয়বার todos একই, তাই **আগের বাক্সটাই**। true → রেন্ডার নেই। 🎉'); return log; } });

F('normalize', { ch: 15, t: 'Normalization: এক জায়গায় এক কথা', concept: true, in: { shape: 'nested' }, opts: { shape: ['nested', 'normalized'] },
  story: '📇 ১০ জনের ডায়েরিতে রাফির ফোন নম্বর লেখা। নম্বর বদলালো, ৯ জায়গায় ঠিক করলে, একটা **ভুলে গেলে**। এখন কোনটা সত্যি? অ্যাপেও তাই: এক পোস্টে নাম নতুন, আরেক পোস্টে পুরনো। তার চেয়ে নম্বরটা **এক ফোনবুকে** রাখো, বাকিরা শুধু “রাফি” লিখুক।',
  tip: 'ডেটাবেসের টেবিলের মতো সাজাও: `entities[id]` এ আসল জিনিস, `ids` এ ক্রম। খুঁজতে পুরো তালিকা ঘুরতে হয় না, বদলাতে হয় এক জায়গায়। Redux Toolkit এর `createEntityAdapter` কাজটা করে দেয়। একবার দেখিয়েই ফেলে দেওয়া তালিকায় এত আয়োজন লাগে না।', say: 'Normalize করা মানে প্রতিটা জিনিস এক জায়গায় id ধরে রাখা, অন্যরা শুধু id রাখে। তাই এক জায়গায় বদলালেই সবখানে ঠিক, আর id দিয়ে খোঁজা O(1)।',
  code: ({ shape }) => shape === 'nested' ? `posts: [
  { id: 1, author: { id: 9, name: "Rafi" } }, //@1
  { id: 2, author: { id: 9, name: "Rafi" } }, //@2
]
// নাম বদলাও → "Rafid" //@u` : `posts: { 1: { authorId: 9 }, //@1
         2: { authorId: 9 } }, //@2
users: { 9: { name: "Rafi" } } //@w
// নাম বদলাও → "Rafid" //@u`,
  go(T, { shape }) { const N = shape === 'nested'; let a = 'Rafi', b = 'Rafi', h = 0; T.show(() => ({}), () => [Sc('s', 560, 130, [[1, 2].map((i) => ob('p' + i, N ? (i * 2 - 3) * 120 : -180 + (i - 1) * 165, 10, 'post ' + i, [N ? ['author', i === 1 ? a : b, h && (i === 1 ? a : b) === 'Rafi' ? 'no' : h ? 'ok' : 'a'] : ['authorId', 9, 'b']], { w: 150 })), N ? null : [ob('u', 180, 10, 'user 9', [['name', a, h ? 'ok' : 'a']], { w: 150 }), ar('r', 62, 46, 102, 46, 'good')]])]); T.s('1', N ? 'প্রতিটা post এর ভেতরে লেখকের **পুরো তথ্য**।' : 'post এ শুধু লেখকের **নম্বর**।'); T.s(N ? '2' : 'w', N ? 'একই নাম দুই জায়গায়।' : 'নামটা আছে **একটাই** জায়গায়।'); a = 'Rafid'; h = 1; T.s('u', N ? 'একটা বদলালাম, অন্যটা **ভুলে গেলাম**! দুই পোস্টে দুই নাম। 🐛' : 'এক জায়গায় বদল, **সব পোস্টে** ঠিক। ✅'); if (N) { b = 'Rafid'; T.s('u', 'সব জায়গা খুঁজে খুঁজে বদলাতে হয়।'); } } });

F('rtk-query', { ch: 15, t: 'RTK Query: cache, dedupe, tag', concept: true,
  story: '📚 তিনটা component একই বই চাইলো। বোকা লাইব্রেরিয়ান তিনবার গুদামে যায়, চালাকজন **একবার** গিয়ে তিনজনকেই দেয়। আনা বইটা টেবিলেই রাখে, আবার কেউ চাইলে সাথে সাথে। আর কেউ বইয়ে নতুন পাতা জুড়লে সে জানে টেবিলেরটা পুরনো, তাই **নিজেই নতুনটা** আনে।',
  tip: 'tag হলো বইয়ের লেবেল: query বলে “আমি Post দিই” (`providesTags`), mutation বলে “আমি Post বদলেছি” (`invalidatesTags`)। লেবেল মিললে নিজে থেকে আবার আনে। useEffect এ fetch করে loading, error, cache নিজে সামলানোর যে কোড বারবার লেখো, এটা সেই পুরোটা মুছে দেয়।', say: 'RTK Query সার্ভারের ডেটা cache করে, একই request একবারই পাঠায়, loading আর error এর অবস্থা দেয়। tag দিয়ে জানাই কোন mutation এ কোন ডেটা পুরনো হলো, তখন সে নিজেই আবার আনে।',
  code: `useGetTodosQuery(); // component A //@a
useGetTodosQuery(); // component B //@b
useGetTodosQuery(); // component C, পরে এলো //@c
addTodo({ text: "চা" }); // invalidatesTags: ["Todo"] //@m
// Todo tag বাতিল → নিজে নিজে আবার আনা //@r`,
  go(T) { let req = 0, cache = 'খালি', cc = 'ghost', us = [], w = null; T.show(() => ({ 'সার্ভারে রিকোয়েস্ট': req }), () => [Sc('s', 600, 150, [us.map(([n, c], i) => [bx('u' + n, -220, 24 + i * 48, 110, 36, 'comp ' + n, c), ar('a' + n, -163, 24 + i * 48, -72, 74, c === 'ok' ? 'good' : '')]), box('cf', 0, 74, 150, 76, '', 'frame', { z: 0 }), txt('ct', 0, 48, 'cache', 'ttl', 13), bx('c', 0, 84, 130, 36, cache, cc), bx('sv', 220, 74, 110, 50, '🖥️ সার্ভার', 'b'), w ? ar('w', w === 'go' ? 78 : 162, 74, w === 'go' ? 162 : 78, 74, 'good') : null])]); us = [['A', 'on']]; req = 1; w = 'go'; cc = 'on'; cache = '⏳'; T.s('a', 'A চাইলো। cache খালি, তাই সার্ভারে গেলো।'); us.push(['B', 'on']); T.s('b', 'B ও একই জিনিস চাইলো। **নতুন রিকোয়েস্ট যায়নি**, আগেরটার সাথেই অপেক্ষা (dedupe)।'); cache = '[দুধ]'; cc = 'ok'; w = 'back'; us = us.map(([n]) => [n, 'ok']); T.s('b', 'উত্তর এলো, দুজনই পেলো। মাত্র **১টা** রিকোয়েস্ট!'); w = null; us.push(['C', 'ok']); T.s('c', 'C পরে এলো, cache থেকে **সাথে সাথে**। 0 অপেক্ষা।'); cc = 'no'; req = 2; w = 'go'; T.s('m', 'নতুন todo যোগ হলো। “Todo” tag **বাতিল**, cache এখন পুরনো।'); req = 3; T.s('r', 'নিজে নিজেই আবার আনতে গেলো। আমরা কিছু লিখিনি!'); cache = '[দুধ, চা]'; cc = 'ok'; w = 'back'; T.s('r', 'A, B, C তিনজনই নতুন তালিকা দেখছে। 🎉'); } });
