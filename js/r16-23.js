/* বাস্তবে: চ্যাপ্টার ১৬–২৩ */
/* অ্যারে-heap কে tree হিসেবে আঁকা */
const zH = (label, a, f, c) => { const t = (i) => i < (a || []).length ? { v: f(a[i]), id: f(a[i]), i, l: t(2 * i + 1), r: t(2 * i + 2) } : null; return zB(label, t(0), { bw: 78, c: (n) => (c && c(n.i)) || '' }); };
R('heap-push', { t: 'ইমার্জেন্সিতে নতুন রোগী', s: '🚑 হাসপাতালে আগে এলে আগে না, **যার অবস্থা বেশি খারাপ সে আগে**। নতুন রোগী নিচে ঢুকে উপরের জনের সাথে তুলনা করতে করতে ওঠে। (১ = সবচেয়ে জরুরি)', u: 'কাজের priority queue, ফোনের নোটিফিকেশনের গুরুত্ব, গেমের event।',
  d: `const queue = [
  { name: "সাদ", level: 2 },
  { name: "মিলা", level: 4 },
  { name: "তপু", level: 3 },
  { name: "নীলা", level: 5 },
];
const patient = { name: "রাফি", level: 1 };`,
  c: `function admit(queue, patient) {
  queue.push(patient); //@ {patient.name} (জরুরি মাত্রা {patient.level}) সবার **নিচে** ঢুকলো।
  let i = queue.length - 1;
  while (i > 0) {
    const boss = (i - 1) >> 1; //@ উপরে আছে {queue[boss].name} (মাত্রা {queue[boss].level})। কে বেশি জরুরি?
    if (queue[boss].level <= queue[i].level) break; //@ উপরের জনই বেশি জরুরি, **এখানেই থামি**।
    [queue[boss], queue[i]] = [queue[i], queue[boss]];
    i = boss; //@ {patient.name} বেশি জরুরি, **উপরে উঠলো**!
  }
  return queue[0].name;
}
admit(queue, patient); //@ ডাক্তার এখন দেখবেন **{R}** কে। 🩺`,
  v: (v) => [zH('রোগীদের heap', v.queue, (p) => p.name + ' ' + p.level, (i) => v.queue[i] === v.patient ? 'on' : i === v.boss && v.i > 0 ? 'a' : '')] });
R('heap-pop', { t: 'পরের রোগী, আসুন!', s: '🩺 ডাক্তার “নেক্সট” চাপলেন। সবচেয়ে জরুরি রোগী বের হলো, ফাঁকা চেয়ারে **শেষের জন** বসে, তারপর ঠিক জায়গায় **নেমে যায়**।', u: 'সবচেয়ে জরুরি কাজ তোলা, Dijkstra, সার্ভারের কাজ ভাগ।',
  d: `const queue = [
  { name: "রাফি", level: 1 }, { name: "সাদ", level: 2 },
  { name: "তপু", level: 3 }, { name: "নীলা", level: 5 },
  { name: "মিলা", level: 4 },
];`,
  c: `function callNext(queue) {
  const next = queue[0]; //@ 📢 **{next.name}**, ভেতরে আসুন! (মাত্রা {next.level})
  const last = queue.pop();
  if (!queue.length) return next.name;
  queue[0] = last; //@ ফাঁকা জায়গায় শেষের জন **{last.name}** বসলো।
  let i = 0;
  while (true) {
    const kids = [2 * i + 1, 2 * i + 2].filter((k) => k < queue.length);
    const best = kids.sort((a, b) => queue[a].level - queue[b].level)[0];
    if (best === undefined || queue[best].level >= queue[i].level) break; //@ {last.name} এর নিচে আর বেশি জরুরি কেউ নেই। **থামলো**।
    [queue[best], queue[i]] = [queue[i], queue[best]];
    i = best; //@ {queue[(best - 1) >> 1].name} বেশি জরুরি, সে উপরে গেলো, {last.name} **নামলো**।
  }
  return next.name;
}
callNext(queue); //@ **{R}** ডাক্তারের ঘরে। এরপর তৈরি থাকবে {queue[0].name}।`,
  v: (v) => [zH('অপেক্ষায়', v.queue, (p) => p.name + ' ' + p.level, (i) => v.queue[i] === v.last ? 'on' : i === 0 ? 'ok' : ''), v.next ? zT('📢 ' + v.next.name, 'good') : null] });
R('kth-largest', { t: 'ট্রেন্ডিং: সেরা ৩টা পোস্ট', s: '🔥 লাখ লাখ পোস্টের মধ্যে **সবচেয়ে বেশি লাইকের ৩টা** দেখাবো। সব না সাজিয়ে ৩ জনের ছোট ঘর রাখি, নতুন কেউ ভালো হলে **সবচেয়ে দুর্বলজন** বের হয়।', u: 'YouTube ট্রেন্ডিং, সবচেয়ে বিক্রিত পণ্য, সার্চের সেরা ফল।',
  d: `const posts = [
  { t: "🐱", likes: 40 }, { t: "⚽", likes: 90 }, { t: "🍕", likes: 25 },
  { t: "🎸", likes: 70 }, { t: "🚀", likes: 85 }, { t: "🌧️", likes: 30 },
];
const k = 3;`,
  c: `function trending(posts, k) {
  const room = new Heap((a, b) => a.likes - b.likes); // সবচেয়ে কম লাইক উপরে
  for (const post of posts) {
    room.push(post); //@ {post.t} ({post.likes} লাইক) ঘরে ঢুকলো।
    if (room.size > k) {
      const out = room.pop(); //@ ঘরে {k} জনের বেশি! সবচেয়ে কম লাইক **{out.t} ({out.likes})** বের হলো।
    }
  }
  return room.a.map((p) => p.t).reverse();
}
trending(posts, k); //@ 🔥 ট্রেন্ডিং: **{R}**`,
  v: (v) => [zA('সব পোস্ট', v.posts.map((p) => p.t), { il: v.posts.map((p) => p.likes), c: (i) => v.posts[i] === v.post && !v.R ? 'on' : '' }), zA(`ভিআইপি ঘর (${bn(v.k)} জন)`, (v.room?.a || []).map((p) => p.t), { il: (v.room?.a || []).map((p) => p.likes), slots: v.k + 1, c: (i) => i === 0 && !v.R ? 'no' : 'ok' })] });
R('merge-k', { t: 'নিউজ ফিড বানানো', s: '📰 তুমি ৩ জনকে follow করো। প্রত্যেকের পোস্ট সময় অনুযায়ী সাজানো। সবার **নতুন পোস্টটা** দেখে দেখে এক ফিড বানাও।', u: 'Facebook/X এর ফিড, কয়েকটা লগ ফাইল এক করা, বিশাল ফাইল সাজানো।',
  d: `const friends = {
  "রিমি": [9, 6, 1],
  "সাদ": [8, 7],
  "নীলা": [5, 3],
}; // কয়টায় পোস্ট, নতুন আগে
const limit = 5;`,
  c: `function buildFeed(friends, limit) {
  const heap = new Heap((a, b) => b.time - a.time), feed = [];
  for (const who in friends) {
    heap.push({ who, i: 0, time: friends[who][0] }); //@ {who} এর সবচেয়ে নতুন পোস্ট **{friends[who][0]}টার**
  }
  while (heap.size && feed.length < limit) {
    const { who, i, time } = heap.pop();
    feed.push(who + " " + time); //@ সবচেয়ে নতুন **{who} এর {time}টার** পোস্ট, ফিডে গেলো।
    const nextTime = friends[who][i + 1];
    if (nextTime) heap.push({ who, i: i + 1, time: nextTime }); //@ {who} এর পরের পোস্ট ({nextTime}টা) লাইনে দাঁড়ালো।
  }
  return feed;
}
buildFeed(friends, limit); //@ তোমার ফিড তৈরি! 📱`,
  v: (v) => [Row(...Object.entries(v.friends).map(([w, a]) => zA(w, a, { cw: 44, c: (i, x) => v.feed?.includes(w + ' ' + x) ? 'dim' : v.heap?.a.some((h) => h.who === w && h.time === x) ? 'a' : '' }))), zR('📱 ফিড', (v.feed || []).map((x, i) => ({ k: x, s: x + 'টা', c: i === v.feed.length - 1 && !v.R ? 'on' : 'ok' })), { w: 200, min: v.limit })] });
R('median', { t: 'ডেলিভারিতে সাধারণত কত মিনিট?', s: '🛵 অ্যাপে লেখা “সাধারণত ৩০ মিনিট”। **গড়** নিলে একটা ৯০ মিনিটের ডেলিভারি সব নষ্ট করে। তাই অ্যাপ নেয় **মাঝের সংখ্যাটা** (median), আর প্রতিটা ডেলিভারির পর সাথে সাথে বদলায়।', u: 'রাইডের সময়, বাড়ি ভাড়ার মাঝামাঝি দাম, সার্ভারের response time।',
  d: `const deliveries = [30, 25, 90, 28, 35]; // মিনিট`,
  c: `function typicalTime(deliveries) {
  const fast = new Heap((a, b) => b - a); // দ্রুত অর্ধেক, বড়টা উপরে
  const slow = new Heap((a, b) => a - b); // ধীর অর্ধেক, ছোটটা উপরে
  let typical;
  for (const min of deliveries) {
    fast.push(min);
    slow.push(fast.pop()); //@ {min} মিনিট এলো। **দ্রুত** দলের সবচেয়ে ধীর জন গেলো ধীর দলে।
    if (slow.size > fast.size) fast.push(slow.pop()); //@ ধীর দল বড় হয়ে গেছে, তাই একজন ওদিকে ফিরে গেলো। দুই দল **সমান সমান**।
    typical = fast.size > slow.size ? fast.peek() : (fast.peek() + slow.peek()) / 2; //@ মাঝের সংখ্যা এখন **{typical}** মিনিট
  }
  return typical;
}
typicalTime(deliveries); //@ দেখাও: “সাধারণত **{R}** মিনিট”। গড় হতো {deliveries.reduce((a, b) => a + b, 0) / deliveries.length}!`,
  v: (v) => [zA('ডেলিভারি', v.deliveries, { c: (i, x) => x === v.min && !v.R ? 'on' : '' }), Row(zA('⚡ দ্রুত অর্ধেক', [...(v.fast?.a || [])].reverse(), { c: (i) => i === v.fast.size - 1 ? 'ok' : 'a' }), zA('🐢 ধীর অর্ধেক', v.slow?.a, { c: (i) => i === 0 ? 'ok' : 'b' })), zT(`median:  ${v.typical ?? '–'}`, 'good')] });
R('trie', { t: 'নম্বর দেখে কোন অপারেটর', s: '📞 “০১৯…” লিখতেই অ্যাপ দেখায় কোন অপারেটরের নম্বর। শুরুর অঙ্কগুলো (**prefix**) একটা tree তে রাখা, একটা একটা অঙ্ক ধরে নিচে নামো।', u: 'রিচার্জ অ্যাপ, নেটওয়ার্কের রাউটিং, খারাপ শব্দ ফিল্টার।',
  d: `const prefixes = { "017": "GP", "019": "Banglalink", "014": "Banglalink", "018": "Robi" };
const phone = "01912";`,
  c: `function findOperator(prefixes, phone) {
  const root = { ch: "•", next: {} };
  for (const code in prefixes) {
    let node = root;
    for (const d of code) node = node.next[d] ??= { ch: d, next: {} };
    node.name = prefixes[code]; //@ {code} এর রাস্তার শেষে লিখলাম **{node.name}**
  }
  let at = root;
  for (const d of phone) {
    at = at.next[d]; //@ অঙ্ক **{d}** ধরে {at ? "নিচে নামলাম" : "কোনো রাস্তা নেই"}।
    if (!at) return "অচেনা নম্বর";
    if (at.name) return at.name; //@ এখানে নাম লেখা আছে! **{at.name}** 🎉
  }
  return "আরও অঙ্ক লেখো";
}
findOperator(prefixes, phone); //@ {phone}… → **{R}**`,
  v: (v) => [zA('লিখছো', [...v.phone], { c: () => '' }), v.root ? zN('prefix tree', v.root, { name: (n) => n.ch, kids: (n) => Object.values(n.next), bw: 44, gap: 34, c: (n) => n === v.at ? (n.name ? 'ok' : 'on') : n.name ? 'a' : '', note: (n) => n.name || '' }) : null] });
R('autocomplete', { t: 'সার্চ বক্সের সাজেশন', s: '🔎 “মো” লিখতেই আসে মোবাইল, মোজা। যতটুকু লেখা হয়েছে সেই অক্ষর ধরে tree তে **নামো**, তারপর সেখান থেকে **নিচের সব শব্দ** তুলে আনো।', u: 'Google সার্চ, VS Code এর IntelliSense, ফোনের কিবোর্ড।',
  d: `const products = ["shoe", "shirt", "ship", "sofa", "cap"];
const typed = "sh";`,
  c: `function suggest(products, typed) {
  const root = { ch: "•", next: {} };
  for (const word of products) {
    let node = root;
    for (const ch of word) node = node.next[ch] ??= { ch, next: {} };
    node.word = word;
  }
  let at = root;
  for (const ch of typed) {
    at = at.next[ch]; //@ “{ch}” লিখলে, tree তে এক ধাপ নামলাম।
    if (!at) return [];
  }
  const found = [];
  const collect = (node) => {
    if (node.word) found.push(node.word); //@ পুরো শব্দ পেলাম: **{node.word}**
    Object.values(node.next).forEach(collect);
  };
  collect(at);
  return found;
}
suggest(products, typed); //@ ড্রপডাউনে দেখাও: **{R}**`,
  v: (v) => [v.root ? zN('পণ্যের tree', v.root, { name: (n) => n.ch, kids: (n) => Object.values(n.next), bw: 38, gap: 16, rowH: 52, c: (n) => n === v.at ? 'on' : v.found?.includes(n.word) ? 'ok' : '', note: (n) => n.word && v.found?.includes(n.word) ? '★' : '' }) : null, zM(`🔎 ${v.typed}`, (v.found || []).map((x) => [x]), { ok: () => true })] });
R('wildcard', { t: 'শব্দছক মেলাতে সাহায্য', s: '🧩 পত্রিকার শব্দছকে পেয়েছ `c ? t`, মাঝের অক্ষর জানা নেই। কোন শব্দগুলো **বসতে পারে**? জানা অক্ষরে এক রাস্তা, অজানায় **সব রাস্তা**।', u: 'ফাইল খোঁজা `*.js`, Wordle এর সাহায্যকারী, ঝাপসা নম্বর প্লেট খোঁজা।',
  d: `const words = ["cat", "cut", "car", "bat"];
const puzzle = "c?t";`,
  c: `function solve(words, puzzle) {
  const root = { ch: "•", next: {} };
  for (const w of words) {
    let node = root;
    for (const ch of w) node = node.next[ch] ??= { ch, next: {} };
    node.word = w;
  }
  const fits = [];
  const go = (node, i) => {
    if (i === puzzle.length) {
      if (node.word) fits.push(node.word); //@ পুরোটা মিলে গেলো: **{node.word}** ✅
      return;
    }
    const ch = puzzle[i]; //@ “{node.ch}” এ আছি, খুঁজছি **{ch === "?" ? "যেকোনো অক্ষর, সব রাস্তায় যাবো" : ch}**
    const roads = ch === "?" ? Object.values(node.next) : [node.next[ch]];
    for (const r of roads) if (r) go(r, i + 1);
  };
  go(root, 0);
  return fits;
}
solve(words, puzzle); //@ বসতে পারে: **{R}**`,
  v: (v) => [zA('ধাঁধা', [...v.puzzle], { c: (i, x) => i === v.i ? 'on' : x === '?' ? 'b' : '' }), v.root ? zN('শব্দের tree', v.root, { name: (n) => n.ch, kids: (n) => Object.values(n.next), bw: 42, gap: 22, c: (n) => n === v.node ? 'on' : v.fits?.includes(n.word) ? 'ok' : '' }) : null] });
R('build-graph', { t: '“হয়তো তুমি চেনো”', s: '👥 ফেসবুক বন্ধুর **বন্ধুদের** দেখে পরামর্শ দেয়। আগে বন্ধুত্বের তালিকা থেকে “কে কার বন্ধু” খাতা বানাতে হবে।', u: 'LinkedIn connection, “এটা যারা কিনেছে তারা এটাও”, গেমের বন্ধু।',
  d: `const friendships = [["আমি", "রিমি"], ["আমি", "সাদ"], ["রিমি", "নীলা"], ["সাদ", "নীলা"], ["সাদ", "তপু"]];
const me = "আমি";`,
  c: `function peopleYouMayKnow(friendships, me) {
  const friends = {};
  for (const [a, b] of friendships) {
    (friends[a] ??= []).push(b);
    (friends[b] ??= []).push(a); //@ **{a} ↔ {b}**: দুজনের খাতাতেই লিখলাম।
  }
  const mutual = {};
  for (const f of friends[me]) {
    for (const p of friends[f]) {
      if (p === me || friends[me].includes(p)) continue;
      mutual[p] = (mutual[p] || 0) + 1; //@ {f} এর বন্ধু **{p}**, আমার বন্ধু না। কমন বন্ধু এখন {mutual[p]} জন।
    }
  }
  return Object.entries(mutual).sort((x, y) => y[1] - x[1]).map(([p, n]) => p + " (" + n + ")");
}
peopleYouMayKnow(friendships, me); //@ হয়তো তুমি চেনো: **{R}**`,
  v: (v) => { const N = [...new Set(v.friendships.flat())]; return [zG('বন্ধুত্ব', N, v.friendships, { bw: 60, c: (n) => n === v.me ? 'b' : n === v.p && !v.R ? 'on' : v.mutual?.[n] ? 'ok' : n === v.f ? 'a' : '', note: (n) => v.mutual?.[n] ? v.mutual[n] + ' কমন' : '', ec: ([a, b]) => v.friends?.[a]?.includes(b) ? '' : 'weak' }), zM('খাতা', Object.entries(v.friends || {}).map(([k, a]) => [k, a.join(' ')]))]; } });
R('dfs', { t: 'এই ফাইল বদলালে কী কী ভাঙতে পারে?', s: '🧨 `utils.js` বদলালে। তাকে যারা import করে, তাদেরকে আবার যারা import করে… **সবাই** ঝুঁকিতে। কোন কোন পেজ টেস্ট করতে হবে?', u: 'CI তে শুধু দরকারি টেস্ট চালানো, ভাইরাস কাকে ছুঁয়েছে, ওয়েব crawler।',
  d: `const usedBy = {
  "utils": ["cart", "price"],
  "price": ["cart", "shop"],
  "cart": ["checkout"],
  "shop": [], "checkout": [], "about": [],
};
const changed = "utils";`,
  c: `function affected(usedBy, changed) {
  const risky = new Set();
  const visit = (file) => {
    if (risky.has(file)) return; //@ **{file}** আগেই তালিকায় আছে, আবার না।
    risky.add(file); //@ ⚠️ **{file}** ঝুঁকিতে। এবার তাকে কে ব্যবহার করে?
    for (const next of usedBy[file]) visit(next);
  };
  visit(changed);
  return [...risky];
}
affected(usedBy, changed); //@ শুধু এগুলো টেস্ট করো: **{R}**।[[ about এ হাত পড়েনি, বাদ!]]`,
  v: (v) => { const N = Object.keys(v.usedBy), E = N.flatMap((a) => v.usedBy[a].map((b) => [a, b])); return [zG('কে কাকে ব্যবহার করে', N, E, { dir: 1, bw: 74, pos: N.length === 6 ? [[-240, 60], [-80, 0], [0, 80], [90, 130], [170, 10], [-200, 140]].map((p, i) => [[-240, 70], [-90, 130], [60, 70], [60, 190], [220, 70], [-220, 190]][i]) : null, c: (n) => n === v.file && !v.R ? 'on' : v.risky?.has(n) ? 'no' : '' })]; } });
R('bfs', { t: 'মেট্রোতে সবচেয়ে কম স্টেশন', s: '🚇 উত্তরা থেকে মতিঝিল, **সবচেয়ে কম কয়টা স্টেশন** পার হয়ে? এক স্টেশন দূরের সবাইকে আগে দেখো, তারপর দুই স্টেশন দূরের, এভাবে ঢেউয়ের মতো।', u: 'LinkedIn এর “২য় ডিগ্রি”, গেমে শত্রুর ছোট পথ, ধাঁধার সবচেয়ে কম চাল।',
  d: `const metro = {
  "উত্তরা": ["মিরপুর", "বনানী"],
  "মিরপুর": ["উত্তরা", "ফার্মগেট"],
  "বনানী": ["উত্তরা", "গুলশান"],
  "গুলশান": ["বনানী", "রামপুরা"],
  "রামপুরা": ["গুলশান", "মতিঝিল"],
  "ফার্মগেট": ["মিরপুর", "মতিঝিল"],
  "মতিঝিল": ["ফার্মগেট", "রামপুরা"],
};
const from = "উত্তরা", to = "মতিঝিল";`,
  c: `function shortestRide(metro, from, to) {
  const cameFrom = { [from]: null }, queue = [from];
  for (const here of queue) {
    if (here === to) break; //@ **{to}** পৌঁছে গেছি! BFS বলে, এটাই সবচেয়ে ছোট পথ।
    for (const next of metro[here]) {
      if (next in cameFrom) continue;
      cameFrom[next] = here;
      queue.push(next); //@ {here} থেকে **{next}** যাওয়া যায়, লাইনে রাখলাম।
    }
  }
  const path = [];
  for (let s = to; s; s = cameFrom[s]) path.unshift(s); //@ পেছন দিকে হাঁটি: **{path}**
  return path;
}
shortestRide(metro, from, to); //@ পথ: **{R}**, মাত্র {R.length - 1} স্টেশন। 🚇`,
  v: (v) => { const N = Object.keys(v.metro), E = N.flatMap((a) => v.metro[a].filter((b) => N.indexOf(a) < N.indexOf(b)).map((b) => [a, b])); return [zG('মেট্রো', N, E, { bw: 74, c: (n) => v.path?.includes(n) ? 'ok' : n === v.here ? 'on' : v.cameFrom && n in v.cameFrom ? 'a' : n === v.to ? 'b' : '', ec: ([a, b]) => v.path?.includes(a) && v.path.includes(b) ? 'good' : '' })]; } });
R('islands', { t: 'ছবিতে কয়টা মুদ্রা আছে?', s: '📸 মুদ্রার ছবি তুলে গোনার অ্যাপ। ছবিকে ছোট ছোট ঘরে ভাগ করলে মুদ্রার ঘর `1`, খালি টেবিল `0`। **পাশাপাশি লাগানো** সব 1 মিলে একটা মুদ্রা।', u: 'এক্সরেতে দাগ গোনা, Paint এর রঙ ভরা, স্যাটেলাইট ছবিতে পুকুর গোনা।',
  d: `const photo = [
  [1, 1, 0, 0, 1],
  [1, 0, 0, 0, 1],
  [0, 0, 1, 0, 0],
  [0, 1, 1, 0, 1],
];`,
  c: `function countCoins(photo) {
  let coins = 0;
  const label = photo.map((row) => row.map(() => 0));
  const fill = (r, c) => {
    if (!photo[r]?.[c] || label[r][c]) return;
    label[r][c] = coins; //@ এই ঘরটাও মুদ্রা **{coins}** এর অংশ।
    fill(r + 1, c); fill(r - 1, c); fill(r, c + 1); fill(r, c - 1);
  };
  for (let r = 0; r < photo.length; r++) {
    for (let c = 0; c < photo[0].length; c++) {
      if (photo[r][c] && !label[r][c]) {
        coins++; //@ নতুন মুদ্রা! নম্বর **{coins}** 🪙
        fill(r, c);
      }
    }
  }
  return coins;
}
countCoins(photo); //@ ছবিতে মোট **{R}**টা মুদ্রা। 🪙`,
  v: (v) => [Grid('ছবি', v.photo, { label: '📸 ছবি', c: (r, c, x) => !x ? 'dim' : v.label?.[r][c] ? ['ok', 'a', 'b', 'on'][(v.label[r][c] - 1) % 4] : r === v.r && c === v.c ? 'no' : '' }), zT(`🪙 ${v.coins ?? 0}`, 'good', 26)] });
R('cycle-directed', { t: 'Circular import ধরা', s: '🔁 `a.js` লাগে `b.js` এর, তার লাগে `c.js` এর, আর তার আবার `a.js`! কে আগে লোড হবে? ESLint এই **cycle** ধরে warning দেয়।', u: 'Excel এর circular reference, কোর্সের prerequisite ভুল, ডাটাবেস deadlock।',
  d: `const imports = {
  "app": ["cart", "user"],
  "cart": ["price"],
  "price": ["tax"],
  "tax": ["cart"],
  "user": [],
};`,
  c: `function findCircular(imports) {
  const state = {}; // খোলা = এখন পথে আছি, শেষ = নিরাপদ
  const path = [];
  const visit = (file) => {
    if (state[file] === "শেষ") return null;
    if (state[file] === "খোলা") return [...path.slice(path.indexOf(file)), file]; //@ **{file}** তো এই পথেই খোলা আছে! Cycle ধরা পড়লো 🔁
    state[file] = "খোলা";
    path.push(file); //@ {file} খুললাম। পথ: **{path}**
    for (const dep of imports[file]) {
      const loop = visit(dep);
      if (loop) return loop;
    }
    path.pop();
    state[file] = "শেষ"; //@ {file} এর নিচে কোনো cycle নেই। ✅
    return null;
  };
  for (const file in imports) {
    const loop = visit(file);
    if (loop) return loop;
  }
  return null;
}
findCircular(imports); //@ {R ? "⚠️ Circular import: " + R.join(" → ") : "সব ঠিক আছে ✅"}`,
  v: (v) => { const N = Object.keys(v.imports), E = N.flatMap((a) => v.imports[a].map((b) => [a, b])); return [zG('import', N, E, { dir: 1, bw: 64, c: (n) => v.R?.includes(n) ? 'no' : v.state?.[n] === 'শেষ' ? 'ok' : v.state?.[n] === 'খোলা' ? 'on' : '', ec: ([a, b]) => v.R && v.R.some((x, i) => x === a && v.R[i + 1] === b) ? 'bad' : '' })]; } });
R('topo', { t: 'সকালে তৈরি হওয়ার ক্রম', s: '👟 মোজার আগে জুতা পরা যায় না! কোন কাজ **কার পরে**, সেটা জানা থাকলে একটা ঠিক ক্রম বের করা যায়। যার আগে কিছু বাকি নেই, সে-ই পরের জন।', u: 'npm কোন package আগে বসাবে, কোর্সের ক্রম, রান্নার ধাপ, CI pipeline।',
  d: `const after = [["মোজা", "জুতা"], ["প্যান্ট", "জুতা"], ["প্যান্ট", "বেল্ট"],
  ["শার্ট", "বেল্ট"], ["জুতা", "বের হও"], ["বেল্ট", "বের হও"]];
// [আগে, পরে]`,
  c: `function dressOrder(after) {
  const waiting = {}, unlocks = {};
  for (const [first, then] of after) {
    waiting[first] ??= 0;
    waiting[then] = (waiting[then] || 0) + 1;
    (unlocks[first] ??= []).push(then);
  }
  const ready = Object.keys(waiting).filter((x) => waiting[x] === 0); //@ এখনই করা যায়: **{ready}**
  const order = [];
  while (ready.length) {
    const now = ready.shift();
    order.push(now); //@ **{now}** হয়ে গেলো।
    for (const x of unlocks[now] || []) {
      waiting[x]--; //@ {x} এর আগে বাকি আছে **{waiting[x]}**টা কাজ {waiting[x] ? "" : "→ এবার করা যাবে!"}
      if (waiting[x] === 0) ready.push(x);
    }
  }
  return order;
}
dressOrder(after); //@ ক্রম: **{R}** 🚪`,
  v: (v) => { const N = [...new Set(v.after.flat())], P = { 'মোজা': [-200, 0], 'প্যান্ট': [-200, 80], 'শার্ট': [-200, 160], 'জুতা': [0, 30], 'বেল্ট': [0, 130], 'বের হও': [200, 80] }; return [zG('কার পরে কে', N, v.after, { dir: 1, bw: 74, pos: N.every((n) => P[n]) ? N.map((n) => P[n]) : null, c: (n) => v.order?.includes(n) ? 'ok' : v.ready?.includes(n) ? 'on' : '', note: (n) => v.waiting && !v.order?.includes(n) ? 'বাকি ' + bn(v.waiting[n]) : '' }), zM('ক্রম', (v.order || []).map((x, i) => [bn(i + 1) + '. ' + x]), { ok: () => true })]; } });
R('dijkstra', { t: 'সবচেয়ে দ্রুত ডেলিভারির রাস্তা', s: '🛵 দোকান থেকে বাসা। রাস্তার পাশে লেখা **কত মিনিট** লাগে। জ্যামের জন্য ছোট রাস্তা সবসময় দ্রুত না। Google Maps এভাবেই পথ খোঁজে।', u: 'Google Maps, ইন্টারনেটে প্যাকেটের পথ, সবচেয়ে সস্তা ফ্লাইট।',
  d: `const roads = [["দোকান", "বাজার", 4], ["দোকান", "পার্ক", 2], ["পার্ক", "বাজার", 1],
  ["বাজার", "বাসা", 5], ["পার্ক", "বাসা", 9]];
const from = "দোকান", to = "বাসা";`,
  c: `function fastestRoute(roads, from, to) {
  const map = {};
  for (const [a, b, min] of roads) {
    (map[a] ??= []).push([b, min]);
    (map[b] ??= []).push([a, min]);
  }
  const time = { [from]: 0 }, via = {}, done = new Set();
  const heap = new Heap((x, y) => x[1] - y[1]);
  heap.push([from, 0]);
  while (heap.size) {
    const [here, t] = heap.pop();
    if (done.has(here)) continue;
    done.add(here); //@ সবচেয়ে কাছে **{here}**, {t} মিনিট। এটা চূড়ান্ত। ✅
    if (here === to) break;
    for (const [next, min] of map[here]) {
      if (done.has(next) || t + min >= (time[next] ?? Infinity)) continue;
      time[next] = t + min;
      via[next] = here;
      heap.push([next, t + min]); //@ {here} হয়ে {next} গেলে {t} + {min} = **{time[next]}** মিনিট। লিখে রাখলাম।
    }
  }
  const path = [];
  for (let p = to; p; p = via[p]) path.unshift(p);
  return path;
}
fastestRoute(roads, from, to); //@ রাইডারের পথ: **{R}** 🏠`,
  v: (v) => { const N = [...new Set(v.roads.flatMap((r) => r.slice(0, 2)))]; return [zG('রাস্তা (মিনিট)', N, v.roads, { bw: 70, pos: N.length === 4 ? [[-210, 70], [0, 0], [0, 150], [210, 70]] : null, c: (n) => v.R?.includes(n) ? 'ok' : n === v.here ? 'on' : v.done?.has(n) ? 'a' : '', note: (n) => v.time?.[n] !== undefined ? v.time[n] + ' মি' : '', ec: ([a, b]) => v.R && Math.abs(v.R.indexOf(a) - v.R.indexOf(b)) === 1 && v.R.includes(a) && v.R.includes(b) ? 'good' : '' })]; } });
R('union-find', { t: 'এরা কি একই মানুষ?', s: '🪪 একজন মানুষের অনেক পরিচয়: ইমেইল, ফোন, ফেসবুক। লগ দেখে জানলে “এই ইমেইল আর এই ফোন একজনের”। সব জোড়া মিলিয়ে **আসলে কয়জন মানুষ**?', u: 'অ্যাকাউন্ট merge, জালিয়াতি ধরা, নেটওয়ার্কে কে কার সাথে যুক্ত।',
  d: `const links = [["rimi@", "0191"], ["saad@", "0144"], ["0191", "fb/rimi"],
  ["fb/nila", "nila@"], ["0144", "fb/saad"]];`,
  c: `function realPeople(links) {
  const boss = {};
  const find = (x) => {
    boss[x] ??= x;
    while (boss[x] !== x) x = boss[x];
    return x;
  };
  for (const [a, b] of links) {
    const ra = find(a), rb = find(b); //@ **{a}** আর **{b}** এক মানুষের। এখনকার leader: {ra}, {rb}
    if (ra !== rb) boss[rb] = ra; //@ দুই দল **এক হলো**, leader {ra}
  }
  return new Set(Object.keys(boss).map(find)).size;
}
realPeople(links); //@ পরিচয় {new Set(links.flat()).size}টা, কিন্তু মানুষ আসলে **{R}** জন!`,
  v: (v) => { const b = v.boss || {}, N = [...new Set(v.links.flat())], rt = (x) => { while (b[x] && b[x] !== x) x = b[x]; return x; }, G = {}; N.forEach((n) => (G[rt(n)] ??= []).push(n)); const cs = ['ok', 'a', 'b', 'mapc'], gi = Object.values(G).filter((g) => g.length > 1); return [zG('পরিচয় (একই রঙ = একই মানুষ)', N, v.links, { bw: 78, pos: N.length === 8 ? [[-210, 0], [-210, 85], [0, 0], [0, 85], [-210, 170], [210, 0], [210, 85], [0, 170]] : null, c: (n) => !v.R && (n === v.a || n === v.b) ? 'on' : cs[gi.findIndex((g) => g.includes(n))] || '', ec: ([x, y]) => b[x] && b[y] && rt(x) === rt(y) ? 'good' : 'weak' }), zT(v.R ? `${v.R} জন মানুষ` : ' ', 'good')]; } });
R('kruskal', { t: 'গ্রামে গ্রামে ইন্টারনেট', s: '🌾 ৫টা গ্রামে ফাইবার টানতে হবে। প্রতি রাস্তার খরচ আলাদা। **সবচেয়ে কম টাকায়** সবাইকে যুক্ত করো। আগে সস্তা রাস্তা, কিন্তু **যারা আগেই যুক্ত** তাদের মাঝে আবার তার না।', u: 'বিদ্যুতের লাইন, পানির পাইপ, অফিসের LAN, ছবিকে অংশে ভাগ করা।',
  d: `const cables = [["A", "B", 4], ["B", "C", 2], ["A", "C", 3], ["C", "D", 6], ["D", "E", 1], ["B", "E", 7]];
// খরচ: লাখ টাকা`,
  c: `function cheapestNetwork(cables) {
  const group = {};
  const find = (x) => (group[x] ?? x) === x ? x : find(group[x]);
  const used = [];
  let cost = 0;
  for (const [a, b, price] of [...cables].sort((x, y) => x[2] - y[2])) {
    const already = find(a) === find(b); //@ সবচেয়ে সস্তা বাকি: **{a}–{b}** ({price} লাখ)। আগেই যুক্ত? {already ? "হ্যাঁ" : "না"}
    if (already) continue; //@ ঘুরপথে আগেই যুক্ত, টাকা নষ্ট করবো না। ❌
    group[find(b)] = find(a);
    used.push(a + b);
    cost += price; //@ তার টানলাম! মোট খরচ **{cost}** লাখ
  }
  return cost;
}
cheapestNetwork(cables); //@ সব গ্রামে ইন্টারনেট, খরচ মাত্র **{R}** লাখ। 📡`,
  v: (v) => { const N = [...new Set(v.cables.flatMap((r) => r.slice(0, 2)))]; return [zG('গ্রাম', N, v.cables, { c: (n) => !v.R && (n === v.a || n === v.b) ? 'on' : v.used?.some((u) => u.includes(n)) ? 'ok' : '', ec: ([a, b]) => v.used?.includes(a + b) ? 'good' : !v.R && a === v.a && b === v.b ? (v.already ? 'bad' : '') : 'weak' }), zT(`খরচ: ${v.cost ?? 0} লাখ`, 'good')]; } });
R('subsets', { t: 'পিজ্জার টপিং কতভাবে?', s: '🍕 ৩টা টপিং। প্রতিটা **নেবে** অথবা **নেবে না**। মেনুতে সম্ভব সব পিজ্জা দামসহ দেখাতে হবে।', u: 'পণ্যের অপশন (RAM, রঙ), ফিল্টারের সব combination টেস্ট, টিম বাছাই।',
  d: `const toppings = [["🧀", 50], ["🍄", 40], ["🌶️", 20]];
const base = 200;`,
  c: `const menu = [];
function makeMenu(i, pizza, price) {
  if (i === toppings.length) {
    menu.push([pizza.join("") || "সাদামাটা", price]); //@ একটা পিজ্জা তৈরি: **{pizza.join("") || "সাদামাটা"}** ৳{price}
    return;
  }
  const [name, tk] = toppings[i];
  makeMenu(i + 1, [...pizza, name], price + tk); // নেবো
  makeMenu(i + 1, pizza, price); // নেবো না
}
makeMenu(0, [], base);
menu.length; //@ মেনুতে মোট **{R}** রকম পিজ্জা[[ (2 × 2 × 2)]]। 🍕`,
  v: (v) => [zA('টপিং', v.toppings.map((x) => x[0]), { il: v.toppings.map((x) => '৳' + x[1]), c: (i, x) => !v.R && v.pizza?.includes(x) ? 'on' : '' }), zM('মেনু', (v.menu || []).map(([a, b]) => [a, '৳' + b]), (k) => k === v.menu.at(-1)[0] && !v.R ? 'on' : 'ok')] });
R('permute', { t: '৩ বাসায় ডেলিভারি, কোন ক্রমে?', s: '📦 রাইডারের ৩টা ডেলিভারি। কোন ক্রমে গেলে **সবচেয়ে কম কিলোমিটার**? মাত্র ৩টা, তাই সব ক্রম পরীক্ষা করা যায়।', u: 'কয়েকটা জায়গা ঘোরার প্ল্যান, সিট প্ল্যান, অল্প কাজের সেরা ক্রম।',
  d: `const kmOf = { "দোকান": 0, "রিমি": 8, "সাদ": 3, "নীলা": -2 }; // রাস্তায় কত কিমি তে
const homes = ["রিমি", "সাদ", "নীলা"];`,
  c: `let best = { km: Infinity };
function tryRoutes(route, left, km) {
  if (left.length === 0) {
    const better = km < best.km; //@ পথ **{route}** = {km} কিমি {better ? "→ নতুন সেরা! 🏆" : ""}
    if (better) best = { route, km };
    return;
  }
  for (const home of left) {
    const step = Math.abs(kmOf[home] - kmOf[route.at(-1) ?? "দোকান"]);
    tryRoutes([...route, home], left.filter((h) => h !== home), km + step);
  }
}
tryRoutes([], homes, 0);
best; //@ রাইডারকে বলো: **{R.route}**, মাত্র {R.km} কিমি`,
  v: (v) => { const a = Object.entries(v.kmOf), lo = Math.min(...a.map((x) => x[1])), hi = Math.max(...a.map((x) => x[1])), X = (n) => ((v.kmOf[n] - lo) / (hi - lo || 1) - 0.5) * 420, r = v.R ? ['দোকান', ...v.R.route] : v.route?.length ? ['দোকান', ...v.route] : ['দোকান']; return [Sc('road', 520, 130, [line('ax', -250, 95, 250, 95, 'cup'), a.map(([n, k]) => [bx('h' + n, X(n), 78, 64, 30, n, n === 'দোকান' ? 'b' : r.includes(n) ? 'on' : ''), txt('k' + n, X(n), 112, k + ' কিমি', 'idx', 11)]), r.slice(1).map((n, i) => ar('r' + i, X(r[i]), 62, X(n), 61, v.R ? 'good' : '', { cv: X(n) > X(r[i]) ? -14 - i * 5 : 14 + i * 5 }))]), zT(`সেরা: ${isFinite(v.best?.km) ? v.best.km + ' কিমি' : '–'}`, 'good')]; } });
R('combination-sum', { t: 'ATM কীভাবে নোট দিতে পারে', s: '🏧 ৳৮০০ তুলবে। মেশিনে আছে ১০০, ২০০ আর ৫০০ এর নোট। **কত রকমে** দেওয়া যায়? টাকা বেশি হয়ে গেলে সেই রাস্তা **সাথে সাথে ছেঁটে** দাও।', u: 'ভাংতি দেওয়া, গিফট প্যাক বানানো, ওজন মিলিয়ে বাক্স ভরা।',
  d: `const notes = [500, 200, 100];
const amount = 800;`,
  c: `const ways = [];
function payOut(i, left, hand) {
  if (left === 0) {
    ways.push(hand); //@ ঠিক মিলেছে! উপায় {ways.length}: **{hand}** ✅
    return;
  }
  for (let j = i; j < notes.length; j++) {
    if (notes[j] > left) continue; //@ {notes[j]} দিলে বেশি হয়ে যাবে (বাকি {left}), **ছাঁটাই** ✂️
    payOut(j, left - notes[j], [...hand, notes[j]]);
  }
}
payOut(0, amount, []);
ways.length; //@ মোট **{R}** ভাবে ৳{amount} দেওয়া যায়। বড় নোট দিয়ে: {ways[0]}`,
  v: (v) => [zA('নোট', v.notes, { c: (i) => !v.R && i === v.j && v.left > 0 ? 'on' : '' }), zA('হাতে', v.R ? v.ways[0] : v.hand, { c: () => v.left === 0 ? 'ok' : 'a' }), zM('উপায়', (v.ways || []).map((w) => [w.join('+')]), { ok: () => true })], w: 'left' });
R('word-search', { t: 'শব্দ খোঁজার গেম', s: '🔤 মোবাইল গেমে অক্ষরের ছকে আঙুল টেনে শব্দ বানাও। গেমকে দেখতে হয় শব্দটা **পাশাপাশি ঘর ধরে** সত্যিই আছে কি না, একই ঘর দুইবার না।', u: 'Boggle গেম, pattern lock মেলানো, গোলকধাঁধার পথ।',
  d: `const board = [
  ["M", "A", "N"],
  ["O", "N", "T"],
  ["S", "G", "O"],
];
const word = "MANGO";`,
  c: `const path = [];
function trace(r, c, i) {
  if (i === word.length) return true;
  const key = r + "," + c;
  if (board[r]?.[c] !== word[i] || path.includes(key)) return false;
  path.push(key); //@ **{word[i]}** মিলেছে! এ পর্যন্ত {word.slice(0, i + 1)}
  const found = trace(r, c + 1, i + 1) || trace(r + 1, c, i + 1) || trace(r, c - 1, i + 1) || trace(r - 1, c, i + 1);
  if (!found) path.pop(); //@ এদিকে রাস্তা বন্ধ, আঙুল **এক ঘর পিছিয়ে আনি**। ↩️
  return found;
}
function findWord() {
  for (let r = 0; r < board.length; r++)
    for (let c = 0; c < board[0].length; c++)
      if (trace(r, c, 0)) return true;
  return false;
}
findWord(); //@ “{word}” {R ? "পাওয়া গেছে! +৫০ পয়েন্ট 🎉" : "ছকে নেই"}`,
  v: (v) => [zA('শব্দ', [...v.word], { c: (i) => i < (v.path?.length || 0) ? 'ok' : '' }), Grid('ছক', v.board, { label: 'ছক', c: (r, c) => { const i = v.path?.indexOf(r + ',' + c) ?? -1; return i < 0 ? '' : i === v.path.length - 1 && !v.R ? 'on' : 'ok'; } })] });
R('n-queens', { t: 'চার শিফট, চার গার্ড', s: '💂 ৪টা গেট, ৪টা শিফট। প্রতি শিফটে একজন গার্ড ভিন্ন গেটে। নিয়ম: দুজন একই গেটে না, আর **কোনাকুনি পাশের** গেটেও না (মুখোমুখি হলে গল্প জুড়ে দেয়!)। আটকে গেলে **ফিরে এসে** বদলাও।', u: 'পরীক্ষার সিট, ক্লাস রুটিন, Sudoku, রেডিও টাওয়ারের ফ্রিকোয়েন্সি।',
  d: `const n = 4; // গেট আর শিফট`,
  c: `const plan = []; // plan[শিফট] = গেট
function assign(shift) {
  if (shift === n) return true;
  for (let gate = 0; gate < n; gate++) {
    const clash = plan.some((g, s) => g === gate || Math.abs(g - gate) === shift - s);
    if (clash) continue;
    plan.push(gate); //@ শিফট {shift + 1} → গেট **{gate + 1}**। কারও সাথে ঝামেলা নেই।
    if (assign(shift + 1)) return true;
    plan.pop(); //@ পরের শিফটে কাউকে বসানো গেলো না! শিফট {shift + 1} এর গার্ড **তুলে** অন্য গেট দেখি। ↩️
  }
  return false;
}
assign(0) ? plan.map((g) => g + 1) : "সম্ভব না"; //@ ডিউটি তালিকা: **{R}** ✅`,
  v: (v) => [Grid('ডিউটি', Array.from({ length: v.n }, (_, r) => Array.from({ length: v.n }, (_, c) => v.plan?.[r] === c ? '💂' : '')), { label: 'সারি = শিফট, কলাম = গেট', ch: Array.from({ length: v.n }, (_, i) => 'গেট ' + bn(i + 1)), cell: 62, c: (r, c) => v.plan?.[r] === c ? v.R ? 'ok' : 'on' : v.plan?.some((g, s) => s < r && (g === c || Math.abs(g - c) === r - s)) ? 'dim' : '' })] });
R('can-jump', { t: 'ই-বাইকে বাসা পর্যন্ত যাবে?', s: '🔋 প্রতি স্টেশনে চার্জ দিলে কত কিমি চলে তা লেখা। **শেষ স্টেশনে** পৌঁছানো যাবে কি? পথে ০ লেখা স্টেশনের চার্জার নষ্ট!', u: 'ইলেকট্রিক গাড়ির রুট, ড্রোনের উড়ান, গেমে লেভেল পার হওয়া সম্ভব কি না।',
  d: `const charge = [2, 1, 3, 0, 1, 0]; // প্রতি স্টেশন ১ কিমি দূরে`,
  c: `function canReachHome(charge) {
  let reach = 0;
  for (let km = 0; km < charge.length; km++) {
    if (km > reach) return false; //@ {km} কিমি তে পৌঁছানোর চার্জ নেই! রাস্তায় আটকে গেলে। 🪫
    reach = Math.max(reach, km + charge[km]); //@ {km} কিমি তে চার্জ নিলে **{reach}** কিমি পর্যন্ত যাওয়া যায়।
  }
  return true;
}
canReachHome(charge); //@ বাসায় পৌঁছাবে? **{R ? "হ্যাঁ 🏠" : "না 🪫"}**`,
  v: (v) => [zA('চার্জার', v.charge, { il: v.charge.map((_, i) => i + 'কিমি'), win: v.reach !== undefined ? [0, Math.min(v.reach, v.charge.length - 1)] : null, p: { '🛵': v.km < v.charge.length ? v.km : v.charge.length - 1 }, c: (i, x) => i === v.km ? 'on' : !x ? 'no' : '' })] });
R('jump-min', { t: 'সবচেয়ে কমবার থামা', s: '🚗 লম্বা যাত্রা। প্রতি পাম্পে তেল নিলে কতদূর যাওয়া যায় লেখা। **সবচেয়ে কমবার থেমে** শেষে পৌঁছাও, কারণ প্রতিবার থামলে ১৫ মিনিট নষ্ট।', u: 'ফ্লাইটের কম ট্রানজিট, নেটওয়ার্কে কম hop, ভিডিও buffer করা।',
  d: `const range = [2, 3, 1, 1, 2, 1]; // এই পাম্প থেকে কয় পাম্প দূর`,
  c: `function fewestStops(range) {
  const stops = [];
  let canReach = 0, best = 0, bestAt = 0;
  for (let i = 0; i < range.length - 1; i++) {
    if (i + range[i] > best) { best = i + range[i]; bestAt = i; } //@ পাম্প {i} থেকে {i + range[i]} পর্যন্ত যায়। সবচেয়ে দূর **{best}**
    if (i === canReach) {
      stops.push(bestAt);
      canReach = best; //@ তেল শেষ হওয়ার আগে তেল নিতে হতো। সেরা ছিল **পাম্প {bestAt}** ⛽
    }
  }
  return stops;
}
fewestStops(range); //@ শুধু এখানে তেল নাও: **{R}**, মাত্র {R.length} বার।`,
  v: (v) => [zA('পাম্প', v.range, { idx: true, win: v.canReach !== undefined ? [0, v.canReach] : null, p: { '🚗': v.i < v.range.length - 1 ? v.i : v.range.length - 1 }, c: (i) => v.stops?.includes(i) ? 'ok' : i === v.i ? 'on' : '' }), zM('তেল নিলাম', (v.stops || []).map((s) => ['পাম্প ' + s]), { ok: () => true })] });
R('erase-overlap', { t: 'এক মাঠে সবচেয়ে বেশি বুকিং', s: '⚽ একটাই মাঠ, অনেকে ভাড়া চায়। **সবচেয়ে বেশি দলকে** খুশি করতে হবে। কৌশল: যে **আগে শেষ করে** তাকে আগে নাও।', u: 'মিটিং রুম, টিভির অনুষ্ঠান বাছা, এক মেশিনে সবচেয়ে বেশি কাজ।',
  d: `const requests = [[8, 12], [9, 10], [10, 11], [11, 14], [13, 15]]; // [শুরু, শেষ]`,
  c: `function bookGround(requests) {
  const byEnd = [...requests].sort((a, b) => a[1] - b[1]); //@ আগে শেষ হয় যারা, তাদের **উপরে** সাজালাম।
  const booked = [];
  let freeAt = 0;
  for (const [start, end] of byEnd) {
    const ok = start >= freeAt; //@ {start}টা–{end}টা: মাঠ কি ফাঁকা? **{ok ? "হ্যাঁ, বুকিং নিলাম ✅" : "না, " + freeAt + "টা পর্যন্ত ভরা ❌"}**
    if (!ok) continue;
    booked.push([start, end]);
    freeAt = end;
  }
  return booked;
}
bookGround(requests); //@ **{R.length}** দল খেলতে পারবে! ⚽`,
  v: (v) => { const a = v.byEnd || v.requests, has = (q) => v.booked?.some((b) => b[0] === q[0] && b[1] === q[1]), cur = a.findIndex((q) => q[0] === v.start && q[1] === v.end); return [Iv('মাঠ', a, { label: 'বুকিং চায়', keys: a.map((q) => q.join('-')), at: v.freeAt || undefined, c: (i, q) => i === cur && !v.R ? (v.ok ? 'ok' : 'no') : has(q) ? 'ok' : i < cur ? 'dim' : 'a' })]; } });
R('gas-station', { t: 'গোল রাস্তায় কোথা থেকে শুরু?', s: '🚐 মোবাইল লাইব্রেরি গোল রাস্তায় ৫ গ্রাম ঘোরে। প্রতি গ্রামে কিছু তেল পায়, পরের গ্রামে যেতে কিছু খরচ হয়। **কোন গ্রাম থেকে** শুরু করলে পুরো চক্কর শেষ হবে?', u: 'ড্রোনের টহল, মাসের কোন সময়ে খরচ শুরু করলে টাকা ফুরাবে না।',
  d: `const gives = [1, 2, 3, 4, 5]; // লিটার পায়
const needs = [3, 4, 5, 1, 2]; // পরের গ্রামে যেতে লাগে`,
  c: `function startVillage(gives, needs) {
  let tank = 0, total = 0, start = 0;
  for (let v = 0; v < gives.length; v++) {
    const left = gives[v] - needs[v];
    tank += left;
    total += left; //@ গ্রাম {v}: পেলো {gives[v]}, লাগলো {needs[v]}। ট্যাংকে **{tank}**
    if (tank < 0) {
      start = v + 1;
      tank = 0; //@ তেল শেষ! এতদূরের কোনো গ্রাম থেকেই হবে না। নতুন শুরু গ্রাম **{start}**
    }
  }
  return total < 0 ? "সম্ভব না" : start;
}
startVillage(gives, needs); //@ {R === "সম্ভব না" ? "তেল কম, কোনো গ্রাম থেকেই পুরো চক্কর হবে না।" : "শুরু করো গ্রাম **" + R + "** থেকে। পুরো চক্কর হবে! 📚"}`,
  v: (v) => [zA('তেল পায়', v.gives, { p: { 'শুরু': v.start < v.gives.length ? v.start : null }, idx: true, c: (i) => i === v.R ? 'ok' : i === v.v ? 'on' : '' }), zA('তেল লাগে', v.needs, { c: (i) => i === v.v ? 'no' : '' }), zT(`⛽ ট্যাংক: ${v.tank ?? 0}`, v.tank < 0 ? 'badt' : 'good')] });
R('climb-stairs', { t: 'বিজ্ঞাপনের ফাঁক কতভাবে ভরবে?', s: '📺 খেলার বিরতিতে ৬০ সেকেন্ড। বিজ্ঞাপন **১৫ বা ৩০ সেকেন্ডের**। কত রকম ক্রমে পুরো বিরতি ভরা যায়? প্রতিটা উত্তর **আগের দুইটার যোগফল**।', u: '১ আর ২ ধাপে কতভাবে, টাইলস বসানো, পাসকোড কতভাবে ভাগ করা যায়।',
  d: `const breakSeconds = 60;`,
  c: `function adPlans(breakSeconds) {
  const slots = breakSeconds / 15; // ১৫ সেকেন্ডের কয়টা ঘর
  const ways = [1, 1]; //@ ০ সেকেন্ড: ১ ভাবে (কিছু না)। ১৫ সেকেন্ড: **১** ভাবে।
  for (let s = 2; s <= slots; s++) {
    ways[s] = ways[s - 1] + ways[s - 2]; //@ {s * 15} সেকেন্ড: শেষে ১৫ এর অ্যাড ({ways[s - 1]} ভাবে) + শেষে ৩০ এর ({ways[s - 2]} ভাবে) = **{ways[s]}**
  }
  return ways[slots];
}
adPlans(breakSeconds); //@ {breakSeconds} সেকেন্ড ভরা যায় **{R}** ভাবে। 📺`,
  v: (v) => [zA('কত ভাবে', v.ways, { bars: 1, il: (v.ways || []).map((_, i) => i * 15 + 's'), slots: (v.slots || 4) + 1, cw: 66, c: (i) => i === (v.ways?.length || 0) - 1 ? 'on' : i >= v.ways.length - 3 ? 'a' : '' })] });
R('rob', { t: 'ফ্রিল্যান্সার কোন কাজ নেবে?', s: '💻 প্রতিদিন একটা কাজের অফার, দাম আলাদা। কিন্তু কাজ করলে **পরের দিন বিশ্রাম** লাগবেই। সবচেয়ে বেশি আয় কোন দিনগুলোতে?', u: 'বিজ্ঞাপন পরপর না দেখানো, জিমের প্ল্যান, পাশাপাশি সিট না বেচা।',
  d: `const offers = [20, 50, 30, 10, 60]; // ডলার`,
  c: `function bestIncome(offers) {
  let restYesterday = 0, upToYesterday = 0;
  const income = [];
  for (const pay of offers) {
    const work = restYesterday + pay; // কাল বিশ্রাম, আজ কাজ
    const skip = upToYesterday; // আজ বাদ
    const best = Math.max(work, skip); //@ আজ {pay} ডলার: কাজ করলে {work}, না করলে {skip} → **{work > skip ? "কাজ করি" : "বিশ্রাম নিই"}**
    income.push(best);
    restYesterday = upToYesterday;
    upToYesterday = best;
  }
  return upToYesterday;
}
bestIncome(offers); //@ সবচেয়ে বেশি আয় **{R}** ডলার। 💰`,
  v: (v) => { const n = v.income?.length ?? 0; return [zA('অফার ($)', v.offers, { il: v.offers.map((_, i) => 'দিন ' + bn(i + 1)), cw: 64, c: (i, x) => x === v.pay && !v.R ? 'on' : '' }), zA('এ পর্যন্ত সেরা আয়', v.income, { slots: v.offers.length, cw: 64, c: (i) => i === n - 1 ? 'ok' : 'a' })]; } });
R('coin-change', { t: '৬ GB সবচেয়ে কম প্যাকে', s: '📶 ঠিক **৬ GB** লাগবে। প্যাক আছে ১, ৩ আর ৪ GB। লোভ করে আগে ৪ নিলে লাগে ৪+১+১ = **৩টা প্যাক**। আরও কমে হয়? প্রতিটা ছোট GB র সেরা উত্তর আগে লিখে রাখি।', u: 'ভাংতি কম কয়েনে দেওয়া, বাক্সে মাল ভরা, ক্রেডিট প্যাক কেনা।',
  d: `const packs = [1, 3, 4]; // GB
const need = 6;`,
  c: `function fewestPacks(packs, need) {
  const best = [0];
  for (let gb = 1; gb <= need; gb++) {
    best[gb] = Infinity;
    for (const p of packs) {
      if (p > gb) continue;
      best[gb] = Math.min(best[gb], best[gb - p] + 1); //@ {gb} GB: {p} GB প্যাক + বাকি {gb - p} GB ({best[gb - p]}টা) → সেরা **{best[gb]}**টা
    }
  }
  return best[need];
}
fewestPacks(packs, need); //@ মাত্র **{R}**টা প্যাকেই হয়![[ (৩ + ৩) লোভী কৌশল এখানে হেরে গেলো।]]`,
  v: (v) => [zA('প্যাক (GB)', v.packs, { c: (i, x) => x === v.p && !v.R ? 'on' : 'b' }), zA('কত GB তে সবচেয়ে কম কয়টা', v.best, { idx: true, slots: v.need + 1, c: (i) => v.R ? (i === v.need ? 'ok' : '') : i === v.gb ? 'on' : i === v.gb - v.p ? 'ok' : '' })] });
R('lis', { t: 'ক্লাস ফটোতে কাকে সরাবো?', s: '📸 বাচ্চারা এলোমেলো দাঁড়িয়ে। জায়গা বদলানো যাবে না, শুধু কয়েকজনকে **সরিয়ে** বাকিদের যেন **খাটো থেকে লম্বা** দেখায়। সবচেয়ে কম কয়জনকে সরাতে হবে?', u: 'React এর list diff এ কম DOM নড়ানো, শেয়ারের টানা বৃদ্ধি, বাক্সের ভেতর বাক্স।',
  d: `const heights = [130, 120, 125, 140, 128, 150]; // সেমি`,
  c: `function whoStays(heights) {
  const len = [], prev = [];
  for (let i = 0; i < heights.length; i++) {
    len[i] = 1;
    prev[i] = -1;
    for (let j = 0; j < i; j++) {
      if (heights[j] < heights[i] && len[j] + 1 > len[i]) {
        len[i] = len[j] + 1;
        prev[i] = j;
      }
    } //@ {heights[i]} সেমি: {prev[i] < 0 ? "একাই শুরু" : heights[prev[i]] + " এর পেছনে দাঁড়ায়"}, লাইন **{len[i]}** জনের
  }
  const stay = [];
  for (let i = len.indexOf(Math.max(...len)); i >= 0; i = prev[i]) stay.unshift(heights[i]); //@ শেষ থেকে পেছনে হাঁটি: **{stay}**
  return stay;
}
whoStays(heights); //@ থাকবে **{R}**, সরাতে হবে মাত্র {heights.length - R.length} জনকে। 📸`,
  v: (v) => [zA('উচ্চতা', v.heights, { bars: 1, cw: 66, c: (i) => v.stay ? (v.stay.includes(v.heights[i]) ? 'ok' : v.R ? 'no' : '') : i === v.i ? 'on' : i === v.prev?.[v.i] ? 'a' : '' }), zA('এখানে শেষ হলে লাইন কত লম্বা', v.len, { slots: v.heights.length, cw: 66, c: (i) => i === v.i && !v.stay ? 'on' : '' })] });
R('word-break', { t: 'হ্যাশট্যাগ ভেঙে পড়া', s: '#️⃣ `#ilovecats` দেখে কম্পিউটার বুঝবে কীভাবে কোথায় শব্দ শেষ? অভিধানের শব্দ দিয়ে **শুরু থেকে** কতদূর কাটা যায়, সেটা লিখে রাখি।', u: 'হ্যাশট্যাগ বিশ্লেষণ, ফাঁকা ছাড়া লেখা চাইনিজ শব্দ ভাগ, ডোমেইন নাম পড়া।',
  d: `const tag = "ilovecats";
const dictionary = ["i", "love", "cat", "cats", "over"];`,
  c: `function readHashtag(tag, dictionary) {
  const upTo = [[]]; // upTo[i] = প্রথম i অক্ষরের শব্দগুলো
  for (let end = 1; end <= tag.length; end++) {
    for (const word of dictionary) {
      const start = end - word.length;
      if (upTo[start] && tag.slice(start, end) === word) {
        upTo[end] = [...upTo[start], word]; //@ {end} অক্ষর পর্যন্ত কাটা গেলো: **{upTo[end].join(" + ")}**
      }
    }
  }
  return upTo[tag.length]?.join(" ") ?? "পড়া গেলো না";
}
readHashtag(tag, dictionary); //@ মানে হলো: **“{R}”** 🐱`,
  v: (v) => { const e = v.R ? v.tag.length : v.end, ws = v.upTo?.[e] || []; let p = 0; const own = []; ws.forEach((w, i) => { for (const _ of w) own[p++] = i; }); return [zA('#', [...v.tag], { keys: [...v.tag].map((_, i) => i), c: (i) => own[i] === undefined ? '' : ['ok', 'a', 'on', 'b'][own[i] % 4] }), zM('অভিধান', v.dictionary.map((w) => [w]), (k) => ws.includes(k) ? 'ok' : '')]; } });
R('unique-paths', { t: 'গুদামের রোবট', s: '🤖 রোবট গুদামের উপরের বাম কোণ থেকে নিচের ডান কোণে যাবে, শুধু **ডানে বা নিচে**। মাঝে কিছু বাক্স পথ আটকে আছে। **কয়টা আলাদা পথ** খোলা?', u: 'রোবটের পথ, শহরের ব্লকে হাঁটা, গেমের ম্যাপ খেলা যায় কি না।',
  d: `const floor = [
  [0, 0, 0, 0],
  [0, 1, 0, 0],
  [0, 0, 0, 1],
  [1, 0, 0, 0],
]; // 1 = বাক্স`,
  c: `function countRoutes(floor) {
  const ways = floor.map((row) => row.map(() => 0));
  for (let r = 0; r < floor.length; r++) {
    for (let c = 0; c < floor[0].length; c++) {
      if (floor[r][c]) continue; // বাক্স, যাওয়া যায় না
      const up = ways[r - 1]?.[c] ?? 0, left = ways[r][c - 1] ?? 0;
      ways[r][c] = r + c === 0 ? 1 : up + left; //@ এই ঘরে আসা যায়: উপর থেকে {up} + বাম থেকে {left} = **{ways[r][c]}** পথে
    }
  }
  return ways.at(-1).at(-1);
}
countRoutes(floor); //@ রোবটের হাতে **{R}**টা পথ। একটা আটকালেও অন্যটা আছে!`,
  v: (v) => [Grid('গুদাম', v.floor.map((row, r) => row.map((x, c) => x ? '📦' : v.ways?.[r][c] || '')), { label: '🏭 গুদাম', cell: 60, c: (r, c) => v.floor[r][c] ? 'dim' : v.R !== undefined && r === v.floor.length - 1 && c === v.floor[0].length - 1 ? 'ok' : r === v.r && c === v.c ? 'on' : v.ways && ((r === v.r - 1 && c === v.c) || (r === v.r && c === v.c - 1)) ? 'a' : '' })] });
R('lcs', { t: 'Git diff কীভাবে বোঝে কী বদলেছে', s: '🔀 কোডের পুরোনো আর নতুন রূপ। **দুটোতেই একই ক্রমে আছে** এমন সবচেয়ে বেশি লাইন খুঁজে পেলে, বাকিগুলোই যোগ (+) বা বাদ (−)।', u: 'GitHub এর diff, Google Docs এর version history, DNA মেলানো।',
  d: `const before = ["import", "let a", "save()"];
const after = ["import", "let b", "check()", "save()"];`,
  c: `function diff(before, after) {
  const n = before.length, m = after.length;
  const same = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      same[i][j] = before[i] === after[j] ? 1 + same[i + 1][j + 1] : Math.max(same[i + 1][j], same[i][j + 1]);
    } //@ “{before[i]}” থেকে শেষ পর্যন্ত মিলিয়ে দেখলাম।
  }
  const out = [];
  let i = 0, j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && before[i] === after[j]) {
      out.push("  " + before[i++]); j++; //@ দুটোতেই আছে: **{out.at(-1).trim()}**
    } else if (j === m || (i < n && same[i + 1][j] >= same[i][j + 1])) {
      out.push("- " + before[i++]); //@ শুধু পুরোনোতে ছিল: **{out.at(-1)}** 🔴
    } else {
      out.push("+ " + after[j++]); //@ শুধু নতুনে আছে: **{out.at(-1)}** 🟢
    }
  }
  return out;
}
diff(before, after); //@ GitHub এ ঠিক এটাই দেখো!`,
  v: (v) => [Grid('মিল', v.same || [[0]], { label: 'কত লাইন মিলবে', rh: [...v.before, '∅'], ch: [...v.after, '∅'], cell: 66, c: (r, c) => v.before[r] !== undefined && v.before[r] === v.after[c] ? 'ok' : r === v.i && c === v.j && v.out ? 'on' : '' }), v.out ? zR('diff', v.out.map((s, i) => ({ k: i, s, c: s[0] === '-' ? 'no' : s[0] === '+' ? 'ok' : '' })), { w: 200, min: 5 }) : null] });
R('edit-distance', { t: '“তুমি কি এটা বলতে চেয়েছ?”', s: '⌨️ কেউ লিখলো `teh`। কোন শব্দটা বোঝাতে চেয়েছে? যে শব্দে যেতে **সবচেয়ে কম অক্ষর বদলাতে** হয়, সেটাই সাজেশন।', u: 'Google এর “Did you mean”, কিবোর্ডের autocorrect, নামের বানান ভুলেও খোঁজা।',
  d: `const typed = "kat";
const words = ["cat", "kite", "dog"];`,
  c: `function didYouMean(typed, words) {
  const scores = {};
  for (const word of words) {
    let row = [...Array(word.length + 1).keys()];
    for (let i = 1; i <= typed.length; i++) {
      const next = [i];
      for (let j = 1; j <= word.length; j++) {
        const same = typed[i - 1] === word[j - 1];
        next[j] = same ? row[j - 1] : 1 + Math.min(row[j - 1], row[j], next[j - 1]);
      }
      row = next; //@ “{typed.slice(0, i)}” থেকে “{word}” হতে এ পর্যন্ত **{row.at(-1)}** বদল
    }
    scores[word] = row.at(-1); //@ **{typed} → {word}**: মোট {scores[word]}টা বদল লাগে।
  }
  return words.sort((a, b) => scores[a] - scores[b])[0];
}
didYouMean(typed, words); //@ তুমি কি **“{R}”** বলতে চেয়েছ? ✨`,
  v: (v) => [zA('লেখা হয়েছে', [...v.typed], { c: (i) => i < v.i && !v.R ? 'on' : '' }), v.word ? zA('মেলাচ্ছি: ' + v.word, v.row, { il: ['∅', ...v.word], c: (i) => i === v.row.length - 1 ? 'on' : '' }) : null, zM('কয়টা বদল', v.scores, (k) => k === v.R ? 'ok' : '')] });
R('knapsack', { t: 'স্প্রিন্টে কোন কাজগুলো নেবো?', s: '📋 এই সপ্তাহে টিমের হাতে **৭ দিন**। প্রতিটা ফিচারে কিছু দিন লাগে, আর ইউজারের কিছু লাভ হয়। কোনগুলো নিলে **লাভ সবচেয়ে বেশি**?', u: 'বাজেটে বিজ্ঞাপন বাছা, ব্যাগ গোছানো, সার্ভারে কোন কাজ চালাবো।',
  d: `const features = [
  { name: "সার্চ", days: 3, value: 40 },
  { name: "চ্যাট", days: 4, value: 50 },
  { name: "থিম", days: 2, value: 15 },
  { name: "লগইন", days: 5, value: 60 },
];
const capacity = 7;`,
  c: `function planSprint(features, capacity) {
  const best = Array.from({ length: capacity + 1 }, () => ({ value: 0, pick: [] }));
  for (const f of features) {
    for (let d = capacity; d >= f.days; d--) { // উল্টো দিকে, যাতে একবারই নেয়
      const before = best[d - f.days];
      if (before.value + f.value > best[d].value) {
        best[d] = { value: before.value + f.value, pick: [...before.pick, f.name] };
      }
    } //@ **{f.name}** ({f.days} দিন, লাভ {f.value}) ভেবে দেখার পর {capacity} দিনের সেরা লাভ {best[capacity].value}
  }
  return best[capacity];
}
planSprint(features, capacity); //@ স্প্রিন্টে নাও **{R.pick}**, মোট লাভ {R.value} 🚀`,
  v: (v) => [zA('ফিচার', v.features.map((f) => f.name), { il: v.features.map((f) => `${f.days} দিন, ${f.value}`), cw: 92, c: (i) => v.R?.pick.includes(v.features[i].name) ? 'ok' : !v.R && v.features[i] === v.f ? 'on' : '' }), zA('কয় দিনে সর্বোচ্চ লাভ', (v.best || []).map((b) => b.value), { idx: true, slots: v.capacity + 1, c: (i, x) => i === v.capacity ? 'ok' : x ? 'a' : '' })] });
R('lps-interval', { t: 'মালার পুঁতি দুই পাশে সমান', s: '📿 মালা বানাবে, দুই দিক থেকে **আয়নার মতো একই** দেখতে হবে। হাতের পুঁতির ক্রম বদলানো যাবে না, শুধু **কিছু খুলে ফেলা** যাবে। সবচেয়ে কম কয়টা খুলতে হবে?', u: 'DNA র ভাঁজ খোঁজা, লেখার মিল, নকশার সমতা।',
  d: `const beads = ["🔴", "🔵", "🟢", "🔴", "🔵", "🔴"];`,
  c: `function beadsToRemove(beads) {
  const n = beads.length;
  const keep = beads.map((_, i) => beads.map((_, j) => (i === j ? 1 : 0))); //@ একটা পুঁতি একাই আয়না: **১**
  for (let size = 2; size <= n; size++) {
    for (let l = 0; l + size <= n; l++) {
      const r = l + size - 1;
      const match = beads[l] === beads[r];
      keep[l][r] = match ? 2 + (size > 2 ? keep[l + 1][r - 1] : 0) : Math.max(keep[l + 1][r], keep[l][r - 1]); //@ {beads[l]} … {beads[r]} দুই মাথা {match ? "**মিলেছে** ✅" : "মেলেনি"}, রাখা যায় **{keep[l][r]}**টা
    }
  }
  return n - keep[0][n - 1];
}
beadsToRemove(beads); //@ মাত্র **{R}**টা পুঁতি খুললেই মালা সুন্দর! 📿`,
  v: (v) => [zA('পুঁতি', v.beads, { keys: v.beads.map((_, i) => i), win: v.r !== undefined && !v.R ? [v.l, v.r] : null, c: (i) => !v.R && (i === v.l || i === v.r) && v.match ? 'ok' : '' }), v.keep ? Grid('রাখা', v.keep.map((q) => q.map((x) => x || '')), { label: 'কোথা থেকে কোথায়, কয়টা রাখা যায়', cell: 40, c: (r, c, x) => r > c ? 'dim' : v.R !== undefined && r === 0 && c === v.beads.length - 1 ? 'ok' : r === v.l && c === v.r ? 'on' : '' }) : null] });
R('stock-cooldown', { t: 'ট্রেডিং বটের তিন অবস্থা', s: '🤖 বট একটা কয়েন কেনে-বেচে। নিয়ম: বেচার পর **একদিন অপেক্ষা**। বট প্রতিদিন তিন অবস্থার একটায় থাকে: **হাতে আছে, আজ বেচলাম, ফাঁকা**। প্রতিটার সেরা লাভ মনে রাখি।', u: 'গেমে আঘাতের পর cooldown, লিফটের নিয়ন্ত্রণ, traffic light।',
  d: `const prices = [10, 20, 30, 5, 25];`,
  c: `function botProfit(prices) {
  let holding = -Infinity, justSold = -Infinity, free = 0;
  for (const price of prices) {
    const h = Math.max(holding, free - price); // রেখে দাও অথবা কেনো
    const s = holding + price; // বেচো
    const f = Math.max(free, justSold); // বসে থাকো
    [holding, justSold, free] = [h, s, f]; //@ দাম {price}: হাতে {holding}, বেচলাম {justSold}, ফাঁকা {free}
  }
  return Math.max(justSold, free);
}
botProfit(prices); //@ নিয়ম মেনে সবচেয়ে বেশি লাভ **{R}** 📈`,
  v: (v) => { const S = (k, x, y, n, val, c) => [bx(k, x, y, 110, 42, n + ': ' + show(val ?? '–'), c, { fs: 15 })], mx = Math.max(v.holding ?? -1e9, v.justSold ?? -1e9, v.free ?? -1e9); return [zA('দাম', v.prices, { bars: 1, c: (i, x) => x === v.price && !v.R ? 'on' : '' }), Sc('st', 520, 160, [S('h', -170, 30, 'হাতে', v.holding, 'a'), S('s', 170, 30, 'বেচলাম', v.justSold, 'ok'), S('f', 0, 130, 'ফাঁকা', v.free, 'b'), ar('1', -112, 30, 112, 30, 'good', { s: '+ দাম' }), ar('2', 170, 54, 60, 118, '', { s: 'অপেক্ষা' }), ar('3', -60, 118, -170, 54, '', { s: '− দাম' })])]; } });
