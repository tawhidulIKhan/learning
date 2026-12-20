/* ফ্রন্টএন্ড ১২–১৫ : React, Hooks, Performance, Redux */
const APP = { App: ['Header', 'Main'], Header: ['Logo', 'Search'], Main: ['List', 'Footer'] };
const paintT = (r, f) => { r.all().forEach((n) => { const [c, t] = f(n) || []; n.c = c || ''; n.n = t || ''; }); return NTree('tree', r, { bw: 78, gap: 14 }); };

F('render-commit', { ch: 12, t: 'Render আর Commit আলাদা কাজ', concept: true,
  story: '🎨 শিল্পী আগে খাতায় **নতুন খসড়া** আঁকে (render), পুরনোটার সাথে মেলায়, তারপর দেয়ালের ছবিতে **শুধু বদলানো জায়গাটুকু** রঙ করে (commit)।',
  tip: 'render = হিসাব, commit = DOM এ হাত। render pure রাখো, কারণ React এটা বাতিলও করতে পারে।', say: 'Render phase এ component চলে ও diff হয়; commit phase এ DOM বদলায়, তারপর layout effect, paint, effect।',
  code: `function Counter() {
  const [n, setN] = useState(0);
  return (
    <div> //@r
      <h1>গণনা</h1>
      <p>{n}</p> //@d
      <button onClick={() => setN(n + 1)}>+</button> //@c
    </div>
  );
} //@m
// paint → useEffect //@e`,
  go(T) { let at = 0, nw = false, dom = 0, h = ''; const st = ['trigger', 'render', 'diff', 'commit', 'paint']; T.show(() => ({}), () => [Flow('f', st, at, null, { sp: 116 }), Sc('s', 640, 170, [['পুরনো খসড়া', 0, -210], ['নতুন খসড়া', 1, 0], ['আসল DOM', dom, 210]].map(([t, v, x], i) => i === 1 && !nw ? null : ob('b' + i, x, 0, t, [['h1', 'গণনা', i === 1 && h === 'diff' ? 'dimb' : ''], ['p', v, i === 1 && h === 'diff' ? 'on' : i === 2 && h === 'commit' ? 'ok' : ''], ['button', '+', i === 1 && h === 'diff' ? 'dimb' : '']], { w: 170 })))]); T.s('c', 'বাটনে ক্লিক → `setN(1)`। এটা শুধু **অনুরোধ**।'); at = 1; nw = true; T.s('r', 'React Counter() আবার **ডাকলো**, নতুন খসড়া পেলো। DOM এখনো আগের মতো!'); at = 2; h = 'diff'; T.s('d', 'দুই খসড়া মিলিয়ে দেখলো: শুধু `<p>` বদলেছে।'); at = 3; h = 'commit'; dom = 1; T.s('m', 'DOM এ **শুধু ওই p** বদলালো। h1, button ছোঁয়নি।'); at = 4; h = ''; T.s('e', 'ব্রাউজার আঁকলো, তারপর `useEffect` চললো।'); } });

F('rerender', { ch: 12, t: 'কে কে আবার রেন্ডার হয়?', concept: true, in: { state: 'Header', memo: 'না' }, opts: { state: ['App', 'Header', 'Search', 'List'], memo: ['না', 'Main এ React.memo'] },
  story: '🌧️ উপরের তলায় পানি পড়লে **নিচের সব তলা** ভেজে। কিন্তু পাশের বাড়ি ভেজে না, উপরের তলাও না। `memo` হলো মাঝখানের **ছাতা**।',
  tip: '“props বদলালে রেন্ডার” ভুল ধারণা। **বাবা রেন্ডার হলেই** বাচ্চারা হয়, props একই থাকলেও।', say: 'State বদলালে ওই component ও তার সব child রেন্ডার হয়; React.memo props shallow-equal হলে থামায়।',
  code: ({ state, memo }) => `function ${state}() {
  const [x, setX] = useState(0); //@s
  // setX(1) হলো → এই component আর তার সব বাচ্চা //@c
}${memo === 'না' ? '' : '\nconst Main = React.memo(MainInner); // ছাতা ☂️'} //@m`,
  go(T, { state, memo }) { const r = compTree(APP, 'App'), M = memo !== 'না', hit = new Set(); let cur; T.show(() => ({ 'রেন্ডার হলো': hit.size }), () => [paintT(r, (n) => n.t === cur ? ['on', '🔄'] : hit.has(n.t) ? ['no', '🔄'] : M && n.t === 'Main' ? ['b', '☂️'] : [])]); T.s('s', `**${state}** এ state বদলালো।`); const go = (n, first) => { if (!first && M && n.t === 'Main') { cur = null; T.s('m', 'Main এ ছাতা! props একই, তাই Main আর তার বাচ্চারা **ভিজলো না**।'); return; } cur = n.t; hit.add(n.t); T.s('c', first ? `${n.t} নিজে রেন্ডার হলো।` : `${n.t}: বাবা হয়েছে, তাই **সেও**। props বদলায়নি, তবু!`); n.ch.forEach((c) => go(c)); }; go(r.get(state), true); cur = null; T.s('c', `মোট ${bn(hit.size)}টা রেন্ডার। state কে **যত নিচে** রাখবে, তত কম।`); } });

F('reconcile', { ch: 12, t: 'Reconciliation: রাখবো না ভাঙবো?', concept: true, in: { change: 'props বদল' }, opts: { change: ['props বদল', 'type বদল'] },
  story: '🏠 ঘরের রঙ বদলাতে চাও? **রঙ করলেই** হয়। কিন্তু “ঘর” কে “গ্যারেজ” বানাতে হলে React পুরোটা **ভেঙে** নতুন বানায়, ভেতরের জিনিসপত্র (state) সব যায়!',
  tip: 'component এর ভেতরে component বানিও না! প্রতি রেন্ডারে নতুন type হয়, input এর লেখা উড়ে যায়।', say: 'একই type হলে DOM ও state থাকে; type আলাদা হলে পুরো subtree unmount হয়ে নতুন mount।',
  code: ({ change }) => change === 'props বদল' ? `// আগে
<div className="light"><Input /></div> //@a
// পরে
<div className="dark"><Input /></div> //@b` : `// আগে
<div><Input /></div> //@a
// পরে
<section><Input /></section> //@b`,
  go(T, { change }) { const P = change === 'props বদল'; let t = 'div', cls = P ? 'light' : '', v = '"হ্যালো"', c = '', gone = false; T.show(() => ({}), () => [Sc('s', 300, 130, gone ? [bx('x', 0, 60, 200, 50, '💥 ভেঙে ফেলা হলো', 'no')] : [bx('p' + t, 0, 26, 220, 42, `<${t}>${cls ? ' ' + cls : ''}`, c), line('l', 0, 48, 0, 82, 'edge'), bx('i' + t, 0, 102, 220, 42, 'Input: ' + v, c === 'on' ? 'ok' : v === '""' ? 'no' : '')])]); T.s('a', 'ইউজার Input এ “হ্যালো” লিখেছে।'); if (P) { cls = 'dark'; c = 'on'; T.s('b', 'type একই (div)। শুধু class **বদলালো**। Input আর তার লেখা **অক্ষত**। ✅'); } else { T.ask('div থেকে section। Input এর লেখার কী হবে?', ['থাকবে', 'উড়ে যাবে'], 1); gone = true; T.s('b', 'type আলাদা! React পুরো ডালটা **ফেলে দিলো**।'); gone = false; t = 'section'; v = '""'; T.s('b', 'নতুন করে বানালো। Input এর লেখা **উধাও**।'); } } });

F('keys', { ch: 12, t: 'key: index দিলে কেন বিপদ', concept: true, in: { key: 'index' }, opts: { key: ['index', 'id'] },
  story: '🪑 বাচ্চাদের চেনো **চেয়ারের নম্বর** দিয়ে, নাকি **নাম** দিয়ে? সামনে নতুন একজন বসলে সবাই এক চেয়ার সরে যায়, আর রিমির টিফিন বক্স চলে যায় অন্যের কাছে!',
  tip: 'স্থির, আলাদা id দাও। তালিকা কখনো না বদলালে তবেই index।', say: 'key দিয়ে React item চেনে; index key তে insert/reorder হলে state ভুল item এ লেগে যায়।',
  code: ({ key }) => `{todos.map((t${key === 'index' ? ', i' : ''}) => (
  <Row key={${key === 'index' ? 'i' : 't.id'}} text={t.text} /> //@k
))}
// Row এর ভেতরে নিজের checkbox state আছে //@s
// "দুধ" এ টিক দিলাম, তারপর উপরে "ডিম" যোগ //@a`,
  go(T, { key }) { const I = key === 'index'; let it = [['m', 'দুধ'], ['r', 'রুটি']], tick = null, hi; T.show(() => ({}), () => [Sc('s', 400, 150, it.map(([id, n], i) => { const k = I ? i : id, on = tick === k; return [bx('k' + i, -150, 26 + i * 46, 80, 34, 'key ' + k, 'b'), bx('n' + id, 20, 26 + i * 46, 170, 36, n, id === hi ? 'on' : ''), bx('c' + (I ? i : id), 140, 26 + i * 46, 38, 36, on ? '✅' : '⬜', '', { fs: 18 })]; }))]); T.s('k', 'দুইটা row, প্রতিটার নিজের checkbox।'); tick = I ? 0 : 'm'; T.s('s', `“দুধ” এ টিক দিলাম। React মনে রাখলো: **key ${tick}** এর টিক আছে।`); T.ask('উপরে “ডিম” যোগ করলে টিকটা কার কাছে থাকবে?', ['দুধ', 'ডিম'], I ? 1 : 0); it = [['e', 'ডিম'], ...it]; hi = 'e'; T.s('a', I ? 'ডিম পেলো key 0। React ভাবলো “key 0 তো আগেরটাই”। টিক এখন **ডিমের গায়ে**! 🐛' : 'ডিমের key নতুন (e)। দুধ এখনো key m, টিকও **তার সাথেই** নামলো। ✅'); } });

F('batching', { ch: 12, t: 'setState দুইবার, বাড়ে একবার?', fn: 'finalCount', in: { how: 'count + 1', times: 2 }, opts: { how: ['count + 1', 'c => c + 1'] }, fix: (i) => (i.times < 1 || i.times > 4) && 'times ১ থেকে ৪।',
  story: '📷 প্রতিটা রেন্ডার একটা **ছবি**। ছবিতে count = 0। ছবির দিকে তাকিয়ে যতবারই বলো “০ এর পরেরটা”, উত্তর ১! `c => c + 1` বলে: “**এখন যা আছে** তার পরেরটা”।',
  tip: 'আগের মানের উপর ভর করলে সবসময় `setX(prev => …)`।', say: 'State প্রতি render এর snapshot; updater function সর্বশেষ queued মান পায়; React 18 এ auto batching।',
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
  go(T, { how, times }) { const D0 = how === 'count + 1', q = []; let st = 0, i = -1; T.show(() => ({ count: 0, state: st }), () => [Row(Sc('p', 140, 60, [bx('c', 0, 30, 124, 46, 'count = 0', 'b')], '📷 ছবি'), Arr('q', q, { label: 'queue', idx: false, slots: times, c: (z) => z === i ? 'on' : z < i ? 'dim' : '', cw: 96 }), Sc('r', 120, 60, [bx('s', 0, 30, 100, 46, st, 'ok', { fs: 22 })], 'state'))]); T.s('p', 'ক্লিকের সময় ছবিতে count = 0।'); for (let z = 0; z < times; z++) { q.push(D0 ? '“1 করো”' : '“+1 করো”'); T.s('q', D0 ? 'count + 1 মানে 0 + 1: লিখলো “**1 করো**”।' : 'লিখলো “যা আছে তার সাথে **+1 করো**”।'); } T.ask('শেষে state কত?', [String(D0 ? 1 : times), String(D0 ? times + (times === 1 ? 1 : 0) : times + 1)], 0); for (i = 0; i < times; i++) { st = D0 ? 1 : st + 1; T.s('r', `${q[i]} → state = **${st}**`); } T.s('e', D0 && times > 1 ? `${bn(times)} বার ডেকেও মাত্র **1**। আর রেন্ডার হলো একবারই।` : `ফল **${st}**, রেন্ডার একবার।`); return st; } });

F('fiber', { ch: 12, t: 'Concurrent: জরুরি কাজ আগে', concept: true, in: { mode: 'সাধারণ' }, opts: { mode: ['সাধারণ', 'startTransition'] },
  story: '🚑 তুমি বড় একটা ছবি আঁকছ (ভারী তালিকা)। মা ডাকলেন (টাইপ)। পুরো ছবি শেষ করে যাবে, নাকি তুলি রেখে **আগে মায়ের কথা** শুনে আবার আঁকবে? Fiber থামতে পারে।',
  tip: 'টাইপ/ক্লিক = জরুরি। বড় তালিকা ফিল্টার = `startTransition`। নতুন টাইপ এলে পুরনো আঁকা **ফেলে** দেয়।', say: 'Fiber কাজ ছোট unit এ ভাগ করে; transition update interruptible, urgent input আগে যায়।',
  code: ({ mode }) => `const onChange = (e) => {
  setQuery(e.target.value); // জরুরি //@u
  ${mode === 'সাধারণ' ? 'setFilter(e.target.value); // ভারী তালিকা' : 'startTransition(() => setFilter(e.target.value));'} //@h
};
// ইউজার টাইপ করলো "r", তারপর "re" //@t`,
  go(T, { mode }) { const N = mode === 'সাধারণ', wk = []; let now = 0, key = [], inp = ''; T.show(() => ({}), () => [Time('t', [{ n: '⌨️ টাইপ', ev: key }, { n: 'React', ev: wk }], { max: 320, now, tick: 50 }), Win('w', 240, 46, [{ k: 'i', x: 12, y: 5, w: 216, h: 36, s: inp || '…', c: 'on' }], 'ইনপুট বক্স')]); key = [{ t: 0, s: 'r', c: 'a' }]; if (N) { wk.push({ t: 10, to: 160, s: 'ভারী "r"', c: 'no' }); now = 40; T.s('h', '"r" চাপলে, তালিকা আঁকা শুরু। সব কাজ **একসাথে**, মাঝে থামে না।'); now = 80; key = [...key, { t: 80, s: 'e', c: 'a' }]; T.s('t', '"e" চাপলে, কিন্তু বক্সে **কিছুই দেখা যাচ্ছে না**! 😤'); now = 160; inp = 'r'; T.s('h', 'এতক্ষণে "r" এলো।'); wk.push({ t: 165, to: 310, s: 'ভারী "re"', c: 'no' }); now = 310; inp = 're'; T.s('h', 'আরও পরে "re"। টাইপ **আটকে আটকে** যাচ্ছে।'); } else { wk.push({ t: 5, to: 25, s: '⚡', c: 'ok' }); inp = 'r'; now = 25; T.s('u', '"r" **সাথে সাথে** বক্সে এলো।'); wk.push({ t: 28, to: 78, s: '"r"…', c: 'a' }); now = 78; T.s('h', 'ফাঁকে ফাঁকে তালিকা আঁকছে…'); key = [...key, { t: 80, s: 'e', c: 'a' }]; wk[1] = { ...wk[1], s: '✗', c: 'dim' }; wk.push({ t: 82, to: 102, s: '⚡', c: 'ok' }); inp = 're'; now = 102; T.s('t', '"e" এলো! আঁকা **থামিয়ে** আগে বক্স আপডেট। পুরনো "r" এর আঁকা ফেলে দিলো।'); wk.push({ t: 105, to: 250, s: 'তালিকা "re"', c: 'a' }); now = 250; T.s('h', 'এবার শান্তিতে "re" এর তালিকা। টাইপ একবারও আটকায়নি। 🎉'); } } });

F('error-boundary', { ch: 12, t: 'Error boundary: আগুন নেভানোর দরজা', concept: true, in: { where: 'রেন্ডারে' }, opts: { where: ['রেন্ডারে', 'ক্লিক হ্যান্ডলারে'] },
  story: '🚪🔥 এক ঘরে আগুন লাগলে **ফায়ার ডোর** বাকি বাড়ি বাঁচায়। ওটা না থাকলে React পুরো পেজ **সাদা** করে দেয়।',
  tip: 'ধরে: render ও lifecycle এর এরর। ধরে না: event handler, setTimeout, promise (ওখানে try/catch)।', say: 'Boundary child এর render error ধরে fallback দেখায়; event handler ও async error ধরে না।',
  code: ({ where }) => `<App>
  <Header />
  <ErrorBoundary fallback={<p>উফ!</p>}> //@b
    <Chart /> ${where === 'রেন্ডারে' ? '// রেন্ডারে throw' : '// onClick এ throw'} //@x
  </ErrorBoundary>
</App> //@a`,
  go(T, { where }) { const R = where === 'রেন্ডারে', r = compTree({ App: ['Header', 'Boundary'], Boundary: ['Chart'] }, 'App'); let s = 0; T.show(() => ({}), () => [paintT(r, (n) => n.t === 'Chart' ? (s === 1 ? ['no', '💥'] : s === 2 && R ? ['b', 'উফ!'] : []) : n.t === 'Boundary' ? ['a', s === 2 && R ? '🧯' : ''] : s === 2 ? ['ok', ''] : []), Txt('t', s === 2 && !R ? 'boundary টেরই পায়নি' : ' ', 'badt', 16)]); T.s('a', 'সব ঠিকঠাক চলছে।'); s = 1; T.s('x', R ? 'Chart রেন্ডার হতে গিয়ে **throw** করলো।' : 'Chart এর বাটনে ক্লিক, handler এ **throw**।'); s = 2; T.s('b', R ? 'এরর উপরে উঠলো, boundary **ধরে ফেললো**। Chart এর জায়গায় fallback, বাকি অ্যাপ সচল। ✅' : 'এটা রেন্ডারের সময় না, তাই boundary **ধরে না**। UI থাকে, কিন্তু handler এ নিজে try/catch দিতে হবে।'); } });

F('controlled', { ch: 12, t: 'Controlled বনাম Uncontrolled input', concept: true, in: { kind: 'controlled' }, opts: { kind: ['controlled', 'uncontrolled'] },
  story: '🖊️ **Controlled**: তুমি বলো, মা খাতায় লেখেন, তারপর দেখান। প্রতিটা অক্ষর মায়ের হাত হয়ে আসে। **Uncontrolled**: তুমি নিজেই লেখো, দরকার হলে মা এসে **একবার** পড়ে নেন।',
  tip: 'সাথে সাথে যাচাই/ফরম্যাট চাই → controlled। বড় ফর্ম, শুধু submit এ লাগবে → uncontrolled (React Hook Form)।', say: 'Controlled এ React state ই source of truth, প্রতি keystroke এ render; uncontrolled এ DOM মান রাখে।',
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
  story: '🗄️ React hook এর **নাম** জানে না, শুধু **কত নম্বর ড্রয়ার** জানে। মাঝের একজন না এলে সবাই এক ড্রয়ার এগিয়ে যায়, আর বয়সের ড্রয়ার থেকে নাম বের হয়!',
  tip: 'সব hook একদম উপরে, প্রতিবার একই ক্রমে। শর্তটা hook এর **ভেতরে** দাও।', say: 'React hook state call order অনুযায়ী লিস্টে রাখে; শর্তে বাদ পড়লে পরেরগুলো ভুল slot পড়ে।',
  code: ({ code }) => `function Profile({ show }) {
  const [name] = useState("Rimi"); //@1
  ${code === 'ঠিকঠাক' ? 'const [age] = useState(13);' : 'if (show) { const [age] = useState(13); }'} //@2
  const [city] = useState("Dhaka"); //@3
} //@e`,
  go(T, { code }) { const bad = code !== 'ঠিকঠাক', D0 = ['"Rimi"', '13', '"Dhaka"']; let rd = [], n = 0, cur = -1, rnd = 1; T.show(() => ({ 'রেন্ডার': rnd }), () => [Sc('s', 480, 150, [D0.map((v, i) => i < n ? [bx('d' + i, (i - 1) * 150, 30, 130, 40, `${i + 1}: ${v}`, i === cur ? 'on' : 'a'), rd[i] ? [ar('a' + i, (i - 1) * 150, 98, (i - 1) * 150, 52, rd[i][1] ? 'good' : 'bad'), bx('r' + i, (i - 1) * 150, 120, 130, 40, rd[i][0], rd[i][1] ? 'ok' : 'no')] : null] : null)], '🗄️ React এর ড্রয়ার')]); for (let i = 0; i < 3; i++) { n = i + 1; cur = i; T.s(String(i + 1), `১ম রেন্ডার: ${bn(i + 1)} নম্বর hook, ${bn(i + 1)} নম্বর ড্রয়ারে ${D0[i]}।`); } rnd = 2; cur = 0; rd[0] = ['name চায়', true]; T.s('1', '২য় রেন্ডার, এবার show = false। name → ড্রয়ার ১ ✔'); if (bad) { T.s('2', 'show মিথ্যা, তাই এই hook **ডাকাই হলো না**!'); cur = 1; rd[1] = ['city চায়', false]; T.s('3', 'city এখন ২য় hook, তাই ড্রয়ার ২ খুললো: পেলো **13**! 😱'); cur = -1; T.s('e', 'React এরর দেয়: “Rendered fewer hooks than expected”।'); } else { cur = 1; rd[1] = ['age চায়', true]; T.s('2', 'age → ড্রয়ার ২ ✔'); cur = 2; rd[2] = ['city চায়', true]; T.s('3', 'city → ড্রয়ার ৩ ✔'); cur = -1; T.s('e', 'ক্রম একই, তাই সবাই নিজের জিনিস পেলো।'); } } });

F('use-effect', { ch: 13, t: 'useEffect এর জীবন: লাগাও, খোলো', concept: true,
  story: '📻 রেডিওতে চ্যানেল ধরা। নতুন চ্যানেলে যাওয়ার আগে **পুরনোটা ছাড়ো**। ঘর থেকে বের হলে রেডিও **বন্ধ** করো। এই বন্ধ করাটাই cleanup।',
  tip: 'deps বদলালে: আগে পুরনো cleanup, তারপর নতুন effect। unmount এ শেষ cleanup।', say: 'useEffect external system এর সাথে sync করে; cleanup পরের effect এর আগে ও unmount এ চলে।',
  code: `useEffect(() => {
  const socket = connect(roomId); //@c
  return () => socket.disconnect(); //@d
}, [roomId]); //@p`,
  go(T) { let room = 'A', con = [], st = 'mount', at = 0; T.show(() => ({ roomId: room }), () => [Flow('f', ['mount', 'roomId বদল', 'একই roomId', 'unmount'], at, st, { sp: 150 }), Sc('s', 360, 60, con.length ? con.map((c, i) => bx('c' + c[0], (i - (con.length - 1) / 2) * 170, 30, 150, 42, (c[1] ? '🟢 রুম ' : '🔴 রুম ') + c[0], c[1] ? 'ok' : 'no')) : [txt('e', 0, 30, 'কোনো সংযোগ নেই', 'idx', 15)], 'সংযোগ')]); T.s('p', 'component এলো, পর্দায় আঁকা হলো।'); con = [['A', 1]]; T.s('c', 'আঁকার **পরে** effect চললো: রুম A তে যুক্ত।'); at = 1; room = 'B'; st = 'A → B'; con = [['A', 0]]; T.s('d', 'roomId বদলালো। আগে **পুরনোর cleanup**: A ছাড়লো।'); con = [['B', 1]]; T.s('c', 'তারপর নতুন effect: B তে যুক্ত।'); at = 2; st = 'B → B'; T.s('p', 'আবার রেন্ডার, কিন্তু roomId একই। effect **চললোই না**।'); at = 3; st = 'বিদায়'; con = [['B', 0]]; T.s('d', 'component চলে যাচ্ছে: শেষ **cleanup**।'); con = []; T.s('d', 'পরিষ্কার! cleanup না দিলে সংযোগ রয়ে যেত: memory leak।'); } });

F('stale-closure', { ch: 13, t: 'Stale closure: পুরনো ছবিতে আটকে', concept: true, in: { code: 'count + 1' }, opts: { code: ['count + 1', 'c => c + 1'] },
  story: '🖼️ টাইমারকে প্রথম দিনের **ছবি** ধরিয়ে দিয়েছ যেখানে count = 0। সে চিরকাল ওই ছবিই দেখে বলে “০ + ১ = ১”। রোজ একই কথা!',
  tip: 'interval/listener এ state বাড়াতে হলে `setCount(c => c + 1)`।', say: '[] deps এর effect প্রথম render এর closure ধরে রাখে; functional update latest state পায়।',
  code: ({ code }) => `useEffect(() => {
  const id = setInterval(() => {
    setCount(${code}); //@t
  }, 1000);
  return () => clearInterval(id);
}, []); // শুধু প্রথমবার //@e`,
  go(T, { code }) { const B = code === 'count + 1'; let n = 0, s = 0; T.show(() => ({}), () => [Sc('s', 460, 100, [bx('p', -140, 50, 150, 70, B ? '📷 count = 0' : '“যা আছে +1”', B ? 'b' : 'a', { fs: 17 }), ar('a', -60, 50, 58, 50, 'good', { s: s ? s + ' সেকেন্ড' : '' }), bx('c', 130, 50, 130, 70, n, B && s > 1 ? 'no' : 'ok', { fs: 32 })])]); T.s('e', B ? 'effect একবারই চললো, টাইমার পেলো **প্রথম রেন্ডারের** count।' : 'টাইমার পেলো একটা **নিয়ম**, কোনো পুরনো মান না।'); for (s = 1; s <= 4; s++) { n = B ? 1 : s; T.s('t', B ? `০ + ১ = **1**${s > 1 ? '। আবারও 1! আটকে গেছে। 🐛' : ''}` : `এখন যা আছে তার +1 = **${n}**`); } s = 4; } });

F('ref-state', { ch: 13, t: 'useRef বনাম useState', concept: true, in: { hook: 'useState' }, opts: { hook: ['useState', 'useRef', 'let'] },
  story: '📋 **state** = ঘোষণা বোর্ড, বদলালে সবাই আবার তাকায় (রেন্ডার)। **ref** = পকেটের চিরকুট, বদলালে কেউ জানে না কিন্তু থেকে যায়। সাধারণ **let** = হাতে লেখা, প্রতি রেন্ডারে ধুয়ে যায়।',
  tip: 'পর্দায় দেখাতে হবে → state। শুধু মনে রাখতে হবে (টাইমার id) → ref।', say: 'ref রেন্ডার জুড়ে টেকে কিন্তু বদলালে re-render হয় না; state বদলালে হয়; local variable প্রতি render এ নতুন।',
  code: ({ hook }) => ({ useState: 'const [n, setN] = useState(0); //@a\nconst click = () => setN(n + 1); //@c', useRef: 'const n = useRef(0); //@a\nconst click = () => { n.current++; }; //@c', let: 'let n = 0; //@a\nconst click = () => { n++; }; //@c' }[hook] + '\nreturn <button onClick={click}>{' + (hook === 'useRef' ? 'n.current' : 'n') + '}</button>; //@r'),
  go(T, { hook: h }) { let v = 0, sc = 0, rn = 1, c = ''; T.show(() => ({ 'রেন্ডার': rn }), () => [Sc('s', 440, 80, [ob('v', -110, 0, 'আসল মান', [['n', v, c]], { w: 170 }), ob('p', 110, 0, '🖥️ পর্দায়', [['n', sc, sc === v ? 'ok' : 'no']], { w: 170 })])]); T.s('a', 'শুরুতে 0।'); for (let i = 1; i <= 2; i++) { c = 'on'; v = i; if (h === 'useState') { rn++; sc = v; T.s('c', `ক্লিক → ${v}, React **আবার রেন্ডার** করলো, পর্দাও ${v}।`); } else T.s('c', `ক্লিক → ভেতরে ${v}, কিন্তু রেন্ডার নেই। পর্দায় এখনো **${sc}**।`); } c = ''; if (h === 'useState') return; rn++; if (h === 'let') v = 0; sc = v; T.s('r', h === 'useRef' ? 'অন্য কারণে রেন্ডার হলো: ref এর 2 **টিকে ছিল**, এখন দেখা গেলো।' : 'অন্য কারণে রেন্ডার হলো: `let n = 0` আবার চললো। মান **হারিয়ে গেলো**!'); } });

F('memo-callback', { ch: 13, t: 'useMemo: আগের উত্তর মনে রাখা', concept: true, in: { memo: 'না' }, opts: { memo: ['না', 'useMemo'] },
  story: '🧠 ১০ হাজার টাকার হিসাব একবার করে **চিরকুটে** লিখে রাখলে। কেউ আবার জিজ্ঞেস করলে, টাকার তালিকা না বদলালে চিরকুট দেখেই বলো।',
  tip: 'হিসাব সত্যিই ভারী, অথবা memo করা বাচ্চাকে দিচ্ছ, তবেই। সবকিছুতে না! (React Compiler থাকলে নিজেই করে)', say: 'useMemo মান, useCallback ফাংশন cache করে; ভারী হিসাব বা stable reference দরকার হলে।',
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
  story: '🎤 দাদু নাতিকে চকলেট দেবেন। বাবা → চাচা → ভাই হাত ঘুরে (prop drilling), নাকি **মাইকে** ডেকে সোজা দেবেন? মাইকের সমস্যা: ঘোষণা বদলালে যারা শোনে **সবাই** নড়ে ওঠে।',
  tip: 'কম বদলায় এমন জিনিস (থিম, ভাষা, লগইন) context এ। ঘন ঘন বদলায় এমন কিছু store এ।', say: 'Context dependency injection, drilling এড়ায়; value বদলালে সব consumer re-render হয়।',
  code: ({ way }) => way === 'props' ? `<App theme={theme}> //@a
  <Main theme={theme}> //@m
    <List theme={theme} /> //@l
// Main এর theme লাগে না, শুধু হাত বদল করছে //@e` : `<ThemeCtx value={theme}> //@a
  <Main /> //@m
  // List এর ভেতরে:
  const theme = useContext(ThemeCtx); //@l
// theme বদলালে সব consumer রেন্ডার //@e`,
  go(T, { way }) { const P = way === 'props', r = compTree(APP, 'App'), has = {}; T.show(() => ({}), () => [paintT(r, (n) => has[n.t] || [])]); has.App = ['ok', '🎨 theme']; T.s('a', 'App এর কাছে theme আছে, List এর দরকার।'); if (P) { has.Main = ['no', '🎨 বোঝা']; T.s('m', 'Main এর theme **লাগে না**, তবু হাতে নিয়ে দাঁড়িয়ে।'); has.List = ['ok', '🎨']; T.s('l', 'অবশেষে List পেলো। ২-৩ স্তর হলে এটাই ঠিক আছে।'); T.s('e', '১০ স্তর হলে মাঝের সবাইকে বদলাতে হতো। 😓'); } else { T.s('m', 'Main কিছুই জানে না, শান্তিতে আছে।'); has.List = ['ok', '🎤 শুনলো']; T.s('l', 'List সোজা **মাইক থেকে** শুনলো।'); has.Logo = ['ok', '🎤 শুনলো']; T.s('l', 'Logo ও শুনছে।'); has.List = has.Logo = ['on', '🔄']; T.s('e', 'theme বদলালো: যারা শোনে **সবাই** আবার রেন্ডার।'); } } });

F('reducer', { ch: 13, t: 'useReducer: ভেন্ডিং মেশিন', fn: 'run', in: { actions: ['fetch', 'success', 'fetch', 'error'] }, max: 8, fix: (i) => i.actions.some((a) => !['fetch', 'success', 'error'].includes(a)) && 'শুধু fetch, success, error।',
  story: '🥤 ভেন্ডিং মেশিনের ভেতরে হাত দেওয়া যায় না, শুধু **বোতাম চাপা** যায়। কোন অবস্থায় কোন বোতামে কী হবে, সেটা মেশিনের **নিয়মে** লেখা।',
  tip: 'কয়েকটা state একসাথে বদলালে, বা নিয়ম জটিল হলে reducer। pure বলে টেস্ট করা সহজ।', say: 'reducer (state, action) => newState, pure; সম্পর্কিত state ও জটিল transition এ useState এর চেয়ে পরিষ্কার।',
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
  story: '🔊 সার্চ বক্সে টাইপ করলে যদি **পুরো বাড়ির** মাইক বাজে, সবাই জেগে ওঠে। কথাটা শুধু ওই **ঘরের ভেতরে** রাখো।',
  tip: 'memo লাগানোর আগে এটা চেষ্টা করো: যে state যার দরকার, **তার কাছেই** রাখো।', say: 'State যতটা সম্ভব নিচে রাখলে (colocation) অপ্রয়োজনীয় re-render এমনিতেই কমে।',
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
  story: '🚂 ট্রেনের জানালা দিয়ে একসাথে ৪টা গাছ দেখা যায়। হাজার গাছ **সাজিয়ে রাখার** দরকার কী? যেগুলো দেখা যাচ্ছে শুধু সেগুলোই থাকুক।',
  tip: '১০০০ row → DOM এ মাত্র কয়েকটা। `@tanstack/react-virtual` এটাই করে।', say: 'Windowing শুধু visible row রেন্ডার করে; scrollTop / rowHeight থেকে range বের হয়, উপর-নিচে overscan।',
  code: `function visibleRange(scrollTop, rowH, viewH, total) {
  const first = Math.floor(scrollTop / rowH); //@f
  const last = Math.min(total - 1, Math.floor((scrollTop + viewH - 1) / rowH)); //@l
  return [first, last]; // শুধু এগুলোই DOM এ //@r
}`,
  go(T, { scrollTop: s0, rowH, viewH, total }) { let sc = 0, show0 = false; const rg = (s) => [Math.floor(s / rowH), Math.min(total - 1, Math.floor((s + viewH - 1) / rowH))]; T.show(() => ({ scrollTop: sc, 'DOM এ row': show0 ? Math.max(0, rg(sc)[1] - rg(sc)[0] + 1) : total }), () => { const a = Math.max(0, Math.floor(sc / rowH) - 2), it = []; for (let i = a; i < Math.min(total, a + Math.ceil(viewH / rowH) + 5); i++) { const y = 70 + i * rowH - sc, vis = i >= rg(sc)[0] && i <= rg(sc)[1]; if (y > 0 && y < viewH + 130) it.push(bx('r' + i, 0, y + rowH / 2, 200, rowH - 4, 'row ' + i, show0 ? vis ? 'ok' : 'ghost' : 'no')); } return [Sc('s', 260, viewH + 150, [box('v', 0, 70 + viewH / 2, 226, viewH + 6, '', 'win', { z: 0 }), it])]; }); T.s('r', `সাধারণভাবে **${bn(total)}টা** row ই DOM এ, যদিও দেখা যায় হলুদ জানালাটুকু।`); show0 = true; T.s('r', 'virtual: জানালার বাইরের গুলো **নেই**, শুধু ফাঁকা জায়গা।'); sc = s0; const [f, l] = rg(s0); T.s('f', `স্ক্রল ${s0}। প্রথম row = ${s0} ÷ ${rowH} = **${f}**`); T.s('l', `শেষ row = **${l}**`); T.s('r', `DOM এ মাত্র **${bn(l - f + 1)}টা** row। ⚡`); return [f, l]; } });

F('render-modes', { ch: 14, t: 'CSR, SSR, SSG: রান্না কোথায়?', concept: true, in: { mode: 'CSR' }, opts: { mode: ['CSR', 'SSR', 'SSG'] },
  story: '🍜 **CSR**: কাঁচা উপকরণ পাঠালো, তুমি বাসায় রাঁধো। **SSR**: অর্ডার দিলে রেস্টুরেন্ট রেঁধে পাঠায়। **SSG**: আগেই রেঁধে প্যাকেট করা, চাইলেই হাতে।',
  tip: 'ব্লগ/ডকুমেন্ট → SSG। ব্যক্তিগত + SEO → SSR। লগইনের ভেতরের ড্যাশবোর্ড → CSR।', say: 'CSR এ ব্রাউজার HTML বানায়; SSR এ প্রতি request এ সার্ভার; SSG তে build এর সময়; তারপর hydration।',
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
  story: '🧳 একদিনের বেড়াতে সারা বাড়ি কাঁধে নিও না! ছাতা দরকার হলে **তখন** কিনবে। settings পেজের কোড হোম পেজে নামানোর দরকার কী?',
  tip: 'route ধরে ভাগ করা সবচেয়ে সহজ। মাউস কাছে এলেই আগে থেকে নামিয়ে রাখো (prefetch)।', say: 'Dynamic import আলাদা chunk বানায়; React.lazy ও Suspense দিয়ে দরকারের সময় লোড হয়।',
  code: `import Home from "./Home"; //@h
const Settings = lazy(() => import("./Settings")); //@l
<Suspense fallback={<Spinner />}> //@s
  <Route path="/settings" element={<Settings />} /> //@r
</Suspense>`,
  go(T) { let d = ['main.js 80KB'], scr = '🏠 Home', c = 'ok', hid = true; T.show(() => ({}), () => [Row(Rows('d', [...d.map((s) => ({ s, c: 'ok' })), ...(hid ? [{ k: 'x', s: 'settings.js 200KB', c: 'ghost' }] : [])], { w: 200, label: 'ডাউনলোড হয়েছে', min: 2 }), Win('w', 220, 70, [{ k: 'p', x: 20, y: 12, w: 180, h: 46, s: scr, c }], 'পেজ'))]); T.s('h', 'প্রথমে শুধু Home এর কোড। পেজ **দ্রুত** খুললো।'); T.s('l', '`import()` দেখে bundler Settings কে **আলাদা ফাইলে** রেখেছে।'); scr = '⏳ Spinner'; c = 'on'; T.s('s', 'Settings এ ক্লিক! ফাইল আনতে গেলো, ততক্ষণ Suspense এর fallback।'); d = [...d, 'settings.js 200KB']; hid = false; scr = '⚙️ Settings'; c = 'ok'; T.s('r', 'এসে গেছে! পরেরবার আর নামাতে হবে না, cache এ আছে।'); } });

/* ---------- ১৫ ---------- */
F('redux-flow', { ch: 15, t: 'Redux: একমুখী রাস্তা', concept: true,
  story: '🏦 ব্যাংকের ভল্টে নিজে হাত দেওয়া যায় না। **ফর্ম** (action) জমা দাও → পাহারাদার (middleware) দেখে → **ক্যাশিয়ার** (reducer) নতুন হিসাব লেখে → সবার বোর্ডে নতুন ব্যালেন্স।',
  tip: 'এক দোকান (store), শুধু action দিয়ে বদল, reducer pure। রাস্তা সবসময় একদিকে।', say: 'UI → dispatch(action) → middleware → reducer → new state → subscribed UI; একমুখী ও predictable।',
  code: `<button onClick={() => dispatch(addItem("🍎"))}>কিনি</button> //@u
// { type: "cart/addItem", payload: "🍎" } //@a
// logger, thunk … //@m
addItem(state, action) { state.items.push(action.payload); } //@r
const items = useSelector((s) => s.cart.items); //@s`,
  go(T) { let at = 0, pk = '👆 ক্লিক', items = [], c = ''; T.show(() => ({}), () => [Flow('f', ['UI', 'action', 'middleware', 'reducer', 'store'], at, pk, { sp: 128 }), Row(Sc('st', 200, 70, [bx('s', 0, 35, 190, 46, 'items: [' + items.join(' ') + ']', c === 's' ? 'on' : 'a', { fs: 17 })], '🏦 store'), Win('w', 180, 50, [{ k: 'b', x: 20, y: 8, w: 140, h: 34, s: '🛒 ' + (at === 0 && items.length ? items.length : items.length && c === 'u' ? items.length : 0), c: c === 'u' ? 'ok' : '' }], 'UI'))]); T.s('u', 'ইউজার “কিনি” চাপলো।'); at = 1; pk = 'addItem 🍎'; T.s('a', 'action তৈরি: “**কী ঘটেছে**” লেখা একটা কাগজ।'); at = 2; T.s('m', 'middleware দেখলো, লিখে রাখলো, ছেড়ে দিলো।'); at = 3; T.s('r', 'reducer পুরনো state আর action নিয়ে **নতুন state** বানাচ্ছে।'); at = 4; pk = 'নতুন state'; items = ['🍎']; c = 's'; T.s('s', 'store এ নতুন state বসলো।'); at = 0; pk = '🔄'; c = 'u'; T.s('s', 'যারা items শোনে তারা রেন্ডার হলো। **চক্র পূর্ণ**!'); } });

F('create-store', { ch: 15, t: 'নিজে বানাই: ছোট্ট Redux', run: true,
  story: '📦 Redux শুনতে ভারী, ভেতরে মাত্র তিনটা কাজ: **দেখাও** (getState), **বদলাও** (dispatch), **জানিয়ে দিও** (subscribe)।',
  tip: 'state লুকানো থাকে closure এ। বদলানোর একমাত্র দরজা dispatch।', say: 'createStore closure তে state রাখে, dispatch reducer চালিয়ে listener দের ডাকে।',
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
  go(T) { const log = []; let st = 0, ls = [], h = ''; T.show(() => ({}), () => [Sc('s', 420, 90, [ob('s', -105, 0, '🏦 store', [['state', st, h === 's' ? 'on' : 'a']], { w: 180 }), ob('l', 105, 0, '👂 listeners', ls.length ? [[ls[0], undefined, h === 'l' ? 'on' : 'ok']] : [], { w: 180, min: 1 })]), Con(log, { rows: 1 })]); T.s('c', 'store তৈরি, state = 0।'); ls = ['UI']; T.s('u', 'UI নাম লেখালো: “বদলালে **আমাকে ডেকো**”।'); st = 1; h = 's'; T.s('d', 'dispatch inc → reducer → state = **1**'); h = 'l'; log.push('UI: 1'); T.s('l', 'সব listener কে ডাকা হলো।'); h = ''; ls = []; T.s('o', 'off(): UI নাম কাটালো।'); st = 2; h = 's'; T.s('2', 'আবার inc: state 2 হলো, কিন্তু **কেউ শোনেনি**।'); log.push('2'); h = ''; T.s('r', 'নিজে জিজ্ঞেস করলে উত্তর 2।'); return log; } });

F('immer', { ch: 15, t: 'Immer: খসড়ায় আঁকিবুঁকি', run: true,
  story: '📝 আসল দলিলে কাটাকাটি করা নিষেধ। Immer তোমাকে একটা **খসড়া** দেয়, যত খুশি কাটো। শেষে যে পাতা বদলেছে শুধু **সেটা নতুন** ছাপে, বাকি পাতা পুরনোটাই।',
  tip: 'slice এ draft বদলাও **অথবা** নতুন মান return করো, দুটো একসাথে না।', say: 'Immer Proxy draft এ mutation রেকর্ড করে; বদলানো path নতুন, বাকিটা structurally shared।',
  code: `// Immer যা করে, হাতে লিখলে:
const old = { user: { name: "A" }, cart: { n: 1 } }; //@o
const next = { ...old, cart: { ...old.cart, n: 2 } }; //@n
console.log(next !== old); // বদলেছে //@1
console.log(next.cart !== old.cart); // এই পাতা নতুন //@2
console.log(next.user === old.user); // এটা পুরনোটাই! //@3`,
  go(T) { const log = []; let n = false, h = ''; T.show(() => ({}), () => [Sc('s', 520, 150, [bx('o', -150, 22, 120, 38, 'old', h === 'r' ? 'on' : ''), n ? bx('n', 150, 22, 120, 38, 'next', h === 'r' ? 'on' : 'ok') : null, bx('u', 0, 120, 130, 40, 'user: A', h === 'u' ? 'on' : 'a'), bx('c1', -190, 120, 120, 40, 'cart: 1', h === 'c' ? 'on' : 'a'), n ? bx('c2', 190, 120, 120, 40, 'cart: 2', h === 'c' ? 'on' : 'ok') : null, ar('1', -150, 42, -30, 98), ar('2', -150, 42, -186, 98), n ? [ar('3', 150, 42, 30, 98, 'good'), ar('4', 150, 42, 186, 98, 'good')] : null]), Con(log)]); T.s('o', 'পুরনো state: দুইটা পাতা।'); n = true; T.s('n', '`state.cart.n = 2` লিখলে Immer এটাই বানায়: **শুধু cart** নতুন।'); h = 'r'; log.push('true'); T.s('1', 'উপরের object নতুন, তাই React বোঝে “কিছু বদলেছে”।'); h = 'c'; log.push('true'); T.s('2', 'cart এর পাতা নতুন।'); h = 'u'; log.push('true'); T.s('3', 'user এর পাতা **ভাগাভাগি**। যে শুধু user দেখে তার রেন্ডার হবে না!'); return log; } });

F('middleware', { ch: 15, t: 'Middleware: পেঁয়াজের খোসা', run: true,
  story: '🧅 action কে reducer পর্যন্ত যেতে পেঁয়াজের **খোসা পেরোতে** হয়। ঢোকার সময় প্রতিটা খোসা কিছু বলতে পারে, **বেরোনোর সময়ও** পারে।',
  tip: '`next(action)` = পরের খোসায় পাঠাও। এটা না ডাকলে action ওখানেই **আটকে** যায়।', say: 'store => next => action: next এর আগে ও পরে কাজ করা যায়, তাই logging, async, analytics।',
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
  story: '🎁 প্রতিদিন একই খেলনা **নতুন মোড়কে** দিলে বাচ্চা ভাবে নতুন উপহার! `filter` প্রতিবার নতুন অ্যারে দেয়, তাই React ভাবে “বদলে গেছে” আর রেন্ডার করে।',
  tip: 'selector এ filter/map থাকলে `createSelector`। ইনপুট একই হলে **আগের বাক্সটাই** দেয়।', say: 'useSelector reference তুলনা করে; createSelector input একই থাকলে আগের reference ফেরত দেয়।',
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
  story: '📇 ১০ জনের ডায়েরিতে রাফির ফোন নম্বর লেখা। নম্বর বদলালে ১০ জায়গায় কাটতে হবে! তার চেয়ে **এক ফোনবুকে** লেখো, বাকিরা শুধু নাম মনে রাখুক।',
  tip: 'ডেটাবেসের টেবিলের মতো: `entities[id]` আর `ids`। createEntityAdapter এটা করে দেয়।', say: 'Normalized state এ প্রতিটা entity এক জায়গায়, id দিয়ে reference; update সহজ, lookup O(1)।',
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
  story: '📚 লাইব্রেরিয়ান: দুজন একই বই চাইলে **একবারই** আনে। আগে আনা বই টেবিলেই থাকে। আর কেউ বইয়ে নতুন পাতা যোগ করলে পুরনোটা সরিয়ে **নতুন করে** আনে।',
  tip: 'query দেয় `providesTags`, mutation দেয় `invalidatesTags`। tag মিললে নিজেই আবার আনে।', say: 'RTK Query cache, request dedupe, loading state ও tag-based auto refetch দেয়।',
  code: `useGetTodosQuery(); // component A //@a
useGetTodosQuery(); // component B //@b
useGetTodosQuery(); // component C, পরে এলো //@c
addTodo({ text: "চা" }); // invalidatesTags: ["Todo"] //@m
// Todo tag বাতিল → নিজে নিজে আবার আনা //@r`,
  go(T) { let req = 0, cache = 'খালি', cc = 'ghost', us = [], w = null; T.show(() => ({ 'সার্ভারে রিকোয়েস্ট': req }), () => [Sc('s', 600, 150, [us.map(([n, c], i) => [bx('u' + n, -220, 24 + i * 48, 110, 36, 'comp ' + n, c), ar('a' + n, -163, 24 + i * 48, -72, 74, c === 'ok' ? 'good' : '')]), box('cf', 0, 74, 150, 76, '', 'frame', { z: 0 }), txt('ct', 0, 48, 'cache', 'ttl', 13), bx('c', 0, 84, 130, 36, cache, cc), bx('sv', 220, 74, 110, 50, '🖥️ সার্ভার', 'b'), w ? ar('w', w === 'go' ? 78 : 162, 74, w === 'go' ? 162 : 78, 74, 'good') : null])]); us = [['A', 'on']]; req = 1; w = 'go'; cc = 'on'; cache = '⏳'; T.s('a', 'A চাইলো। cache খালি, তাই সার্ভারে গেলো।'); us.push(['B', 'on']); T.s('b', 'B ও একই জিনিস চাইলো। **নতুন রিকোয়েস্ট যায়নি**, আগেরটার সাথেই অপেক্ষা (dedupe)।'); cache = '[দুধ]'; cc = 'ok'; w = 'back'; us = us.map(([n]) => [n, 'ok']); T.s('b', 'উত্তর এলো, দুজনই পেলো। মাত্র **১টা** রিকোয়েস্ট!'); w = null; us.push(['C', 'ok']); T.s('c', 'C পরে এলো, cache থেকে **সাথে সাথে**। 0 অপেক্ষা।'); cc = 'no'; req = 2; w = 'go'; T.s('m', 'নতুন todo যোগ হলো। “Todo” tag **বাতিল**, cache এখন পুরনো।'); req = 3; T.s('r', 'নিজে নিজেই আবার আনতে গেলো। আমরা কিছু লিখিনি!'); cache = '[দুধ, চা]'; cc = 'ok'; w = 'back'; T.s('r', 'A, B, C তিনজনই নতুন তালিকা দেখছে। 🎉'); } });
