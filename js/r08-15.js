/* বাস্তবে: চ্যাপ্টার ৮–১৫ */
const KID = (k) => (n) => n[k] || [];
R('factorial', { t: 'কমেন্ট আর রিপ্লাই গোনা', s: '💬 পোস্টের নিচে “৫টা কমেন্ট” লেখা থাকে। কিন্তু রিপ্লাইয়ের ভেতরে আবার রিপ্লাই! প্রতিটা কমেন্ট তার **নিজের রিপ্লাইদের একই প্রশ্ন** করে: “তোমার নিচে কয়জন?”', u: 'Facebook/Reddit এর কমেন্ট, মেনুর ভেতর মেনু, ফোল্ডারের ভেতর ফোল্ডার।',
  d: `const post = { user: "পোস্ট", replies: [
  { user: "রিমি", replies: [
    { user: "সাদ", replies: [{ user: "নীলা", replies: [] }] },
    { user: "তপু", replies: [] },
  ] },
  { user: "মিলা", replies: [] },
] };`,
  c: `const counted = new Map();
function countReplies(node) {
  let total = node.replies.length; //@ **{node.user}** এর সরাসরি রিপ্লাই {total}টা
  for (const reply of node.replies) {
    total += countReplies(reply); // নিজেকেই call করা
  }
  counted.set(node.user, total); //@ {node.user} এর হিসাব শেষ: নিচে মোট **{total}**টা। উপরে জানিয়ে দিলো।
  return total;
}
countReplies(post); //@ 💬 দেখাবে: **“{R}টা কমেন্ট”**`,
  v: (v) => [zN('comment tree', v.post, { name: (n) => n.user, kids: KID('replies'), bw: 76, c: (n) => n === v.node ? 'on' : v.counted?.has(n.user) ? 'ok' : '', note: (n) => v.counted?.has(n.user) ? '↑ ' + v.counted.get(n.user) : '' })] });
R('pow', { t: 'ব্যাংকে ১০ বছরে কত টাকা?', s: '🏦 ৳১০০০ রাখলে বছরে ১০% বাড়ে, মানে প্রতি বছর **× ১.১**। ১০ বছরের হিসাব ১০ বার গুণ না করে **অর্ধেক অর্ধেক** করে বের করো।', u: 'চক্রবৃদ্ধি সুদ, জনসংখ্যার হিসাব, গেমে লেভেলের দাম বাড়া।',
  d: `const deposit = 1000;
const years = 10;`,
  c: `const notes = [];
function grow(years) {
  if (years === 0) return 1; //@ ০ বছরে কিছুই বাড়ে না: **× 1**
  const half = grow(Math.floor(years / 2));
  const result = years % 2 ? half * half * 1.1 : half * half;
  notes.push({ years, times: result }); //@ {years} বছর: অর্ধেকের উত্তর {half.toFixed(2)} কে নিজের সাথে গুণ → **×{result.toFixed(2)}**
  return result;
}
Math.round(deposit * grow(years)); //@ ৳{deposit} হয়ে গেলো **৳{R}**! গুণের ধাপ মাত্র {notes.length}টা। 💰`,
  v: (v) => [zM('খাতা', (v.notes || []).map((n) => [n.years + ' বছর', '×' + n.times.toFixed(2)]), { ok: () => true }), zA('টাকা (৳)', [v.deposit, ...(v.notes || []).map((n) => Math.round(v.deposit * n.times))], { bars: 1, il: ['এখন', ...(v.notes || []).map((n) => n.years + ' বছর')], cw: 96, c: (i) => i === v.notes?.length ? 'on' : '' })] });
R('fib', { t: 'বার্গারের খরচ হিসাব', s: '🍔 বার্গার বানাতে সস লাগে, চিকেনেও সস লাগে। সসের খরচ **একবার** হিসাব করে লিখে রাখলে দ্বিতীয়বার আর করতে হয় না।', u: 'স্প্রেডশিটের সূত্র, npm package এর সাইজ, গেমে জিনিস বানানোর (crafting) খরচ।',
  d: `const recipe = {
  "বার্গার": { own: 10, needs: ["চিকেন", "সস", "রুটি"] },
  "চিকেন": { own: 60, needs: ["সস", "তেল"] },
  "সস": { own: 5, needs: ["তেল"] },
  "রুটি": { own: 15, needs: [] },
  "তেল": { own: 8, needs: [] },
};`,
  c: `const memo = new Map();
let saved = 0;
function costOf(item) {
  if (memo.has(item)) {
    saved++; //@ **{item}** এর খরচ আগেই জানি: ৳{memo.get(item)}। আবার হিসাব লাগলো না! ⚡
    return memo.get(item);
  }
  let cost = recipe[item].own; //@ {item}: নিজের খরচ ৳{cost}, সাথে লাগে {recipe[item].needs.length ? recipe[item].needs : "কিছু না"}
  for (const part of recipe[item].needs) cost += costOf(part);
  memo.set(item, cost); //@ {item} এর পুরো খরচ **৳{cost}**, খাতায় লিখলাম।
  return cost;
}
costOf("বার্গার"); //@ বার্গার বানাতে **৳{R}**। {saved} বার হিসাব বেঁচে গেলো।`,
  v: (v) => { const N = Object.keys(v.recipe), E = N.flatMap((a) => v.recipe[a].needs.map((b) => [a, b])); return [zG('কে কার ভেতরে লাগে', N, E, { dir: 1, pos: N.length === 5 ? [[-230, 70], [-70, 0], [80, 70], [-70, 150], [230, 70]] : null, c: (n) => n === v.item ? 'on' : v.memo?.has(n) ? 'ok' : '', note: (n) => v.memo?.has(n) ? '৳' + v.memo.get(n) : '' })]; }, w: 'cost saved' });
R('hanoi', { t: 'বন্দরে কন্টেইনার সরানো', s: '🚢 ট্রাকের কন্টেইনার জাহাজে তুলতে হবে। ক্রেন একবারে **একটাই** তোলে, আর **ভারীটা হালকার উপরে** রাখা যাবে না, ভেঙে যাবে! মাঝখানে একটা খালি জায়গা আছে।', u: 'ব্যাকআপ ডিস্ক বদলানোর নিয়ম, গুদামে সাজানো, ধাঁধার রোবট।',
  d: `const yard = { "ট্রাক": ["৩০টন", "২০টন", "১০টন"], "মাঠ": [], "জাহাজ": [] };`,
  c: `let moves = 0;
function moveStack(n, from, to, spare) {
  if (n === 0) return;
  moveStack(n - 1, from, spare, to); // উপরেরগুলো আগে সরাও
  const box = yard[from].pop();
  yard[to].push(box);
  moves++; //@ {moves}: **{box}** {from} → {to}
  moveStack(n - 1, spare, to, from); // এবার ওগুলো ফিরিয়ে আনো
}
moveStack(yard["ট্রাক"].length, "ট্রাক", "জাহাজ", "মাঠ");
yard["জাহাজ"]; //@ জাহাজ ছাড়ার জন্য তৈরি! মোট **{moves}** বার ক্রেন চললো। ⚓`,
  v: (v) => [Row(...Object.entries(v.yard).map(([k, a]) => zS(k, a, { w: 110, cap: 4, keys: a, c: (i, x) => x === v.box && k === v.to && !v.R ? 'on' : k === 'জাহাজ' ? 'ok' : 'b' })))] });
R('sum-iter', { t: 'ফোল্ডারে হারানো ফাইল খোঁজা', s: '📁 “বেতন.pdf” কোন ফোল্ডারে রেখেছি মনে নেই। কোন ফোল্ডার **এখনো খোলা বাকি** সেটা একটা stack এ রেখে একটা একটা করে খুলি।', u: 'VS Code এর ফাইল সার্চ, ওয়েব crawler, খুব গভীর tree তে stack overflow এড়ানো।',
  d: `const home = { n: "Home", kids: [
  { n: "ছবি", kids: [{ n: "cat.jpg" }, { n: "sea.jpg" }] },
  { n: "অফিস", kids: [{ n: "নোট.txt" }, { n: "বেতন.pdf" }] },
  { n: "গান", kids: [{ n: "a.mp3" }] },
] };
const want = "বেতন.pdf";`,
  c: `function findFile(home, want) {
  const todo = [{ node: home, path: home.n }];
  while (todo.length) {
    const { node, path } = todo.pop(); //@ stack এর উপর থেকে নিলাম: **{node.n}**
    if (node.n === want) return path; //@ পেয়ে গেছি! 🎉
    for (const kid of node.kids || []) {
      todo.push({ node: kid, path: path + " / " + kid.n }); //@ {kid.n} দেখা বাকি, stack এ রাখলাম।
    }
  }
  return "নেই";
}
findFile(home, want); //@ ফাইলটা এখানে: **{R}**`,
  v: (v) => [zN('ফোল্ডার', v.home, { bw: 74, c: (n) => n === v.node ? (n.n === v.want ? 'ok' : 'on') : v.todo?.some((t) => t.node === n) ? 'a' : '' }), zA('এখনো দেখা বাকি (stack)', (v.todo || []).map((t) => t.node.n), { c: (i) => i === v.todo.length - 1 ? 'a' : '' })] });
R('insertion-sort', { t: 'লাইভ লিডারবোর্ড', s: '🎮 গেম শেষ, রাফি পেলো ৭৫। **আগে থেকে সাজানো** লিডারবোর্ডে নিচ থেকে উঠতে উঠতে ঠিক জায়গায় বসবে।', u: 'অল্প বদলানো তালিকা সাজানো, তাস সাজানো, ছোট অ্যারেতে ব্রাউজারের sort নিজেই এটা করে।',
  d: `const board = [
  { name: "মিলা", score: 95 },
  { name: "সাদ", score: 80 },
  { name: "তপু", score: 60 },
  { name: "নীলা", score: 45 },
];
const player = { name: "রাফি", score: 75 };`,
  c: `function addScore(board, player) {
  const list = [...board, player]; //@ {player.name} সবার শেষে ঢুকলো, স্কোর **{player.score}**
  let i = list.length - 1;
  while (i > 0 && list[i - 1].score < player.score) {
    [list[i - 1], list[i]] = [list[i], list[i - 1]];
    i--; //@ {list[i + 1].name} এর {list[i + 1].score} কম, তাই {player.name} **এক ধাপ উপরে**!
  }
  return list.map((p) => p.name);
}
addScore(board, player); //@ 🏆 {player.name} এখন **{R.indexOf(player.name) + 1}** নম্বরে!`,
  v: (v) => { const l = v.list || v.board; return [zR('লিডারবোর্ড', l.map((p, i) => ({ k: p.name, s: `${bn(i + 1)}. ${p.name}   ${p.score}`, c: p.name === v.player.name ? 'on' : '' })), { w: 240 })]; } });
R('merge-sort', { t: 'অর্ডার দাম ধরে সাজানো', s: '🧾 অ্যাডমিন প্যানেলে “দাম: কম থেকে বেশি” চাপলে। একই দামের অর্ডারে **আগেরটা আগেই** থাকা চাই (stable)। Merge sort সেটা নিশ্চিত করে।', u: 'টেবিলের কলাম সাজানো, `Array.sort` এর ভেতরে, বিশাল ফাইল টুকরো করে সাজানো।',
  d: `const orders = [
  { id: "A", tk: 50 }, { id: "B", tk: 20 }, { id: "C", tk: 80 },
  { id: "D", tk: 20 }, { id: "E", tk: 60 }, { id: "F", tk: 10 },
];`,
  c: `const done = [];
function sortByPrice(list) {
  if (list.length < 2) return list;
  const mid = list.length >> 1; //@ {list.map((o) => o.id + o.tk)} কে দুই ভাগ করলাম
  const a = sortByPrice(list.slice(0, mid)), b = sortByPrice(list.slice(mid));
  const out = [];
  let i = 0, j = 0;
  while (i < a.length || j < b.length) {
    const left = j === b.length || (i < a.length && a[i].tk <= b[j].tk); // <= তাই stable
    out.push(left ? a[i++] : b[j++]);
  }
  done.push(out); //@ দুই সাজানো ভাগ জুড়লাম: **{out.map((o) => o.id + o.tk)}**
  return out;
}
sortByPrice(orders).map((o) => o.id); //@ সাজানো: **{R}**।[[ B আর D দুজনেই ২০, তবু B আগেই আছে! ✅]]`,
  v: (v) => { const cur = v.done?.at(-1) || [], L = v.list || [], rk = new Map(); let a = v.orders.slice(); (v.done || []).forEach((o) => { const ix = o.map((x) => a.indexOf(x)).sort((p, q) => p - q); o.forEach((x, q) => rk.set(ix[q], x)); ix.forEach((p) => { a[p] = rk.get(p); }); }); return [zA('অর্ডার (৳)', a.map((o) => o.tk), { bars: 1, keys: a.map((o) => o.id), il: a.map((o) => o.id), c: (i) => v.R ? 'ok' : cur.includes(a[i]) && v.out === cur ? 'ok' : L.includes(a[i]) ? 'on' : '' })]; } });
R('quick-sort', { t: 'উচ্চতা অনুযায়ী লাইনে দাঁড়ানো', s: '🧍 পিটি স্যার একজনকে সামনে ডাকলেন: “ওর চেয়ে **খাটোরা বামে**, লম্বারা ডানে!” তারপর দুই দলেই একই কাজ।', u: 'বড় তালিকা মেমোরি না বাড়িয়ে সাজানো, “সেরা ১০” বের করা (quickselect)।',
  d: `const kids = [
  { name: "রাফি", cm: 150 }, { name: "মিলা", cm: 135 },
  { name: "সাদ", cm: 160 }, { name: "নীলা", cm: 128 },
  { name: "তপু", cm: 142 },
];`,
  c: `const fixed = new Set();
function lineUp(kids, lo = 0, hi = kids.length - 1) {
  if (lo > hi) return kids;
  const leader = kids[hi]; //@ নেতা **{leader.name}** ({leader.cm} সেমি)। বাকিরা তার সাথে মাপো!
  let spot = lo;
  for (let i = lo; i < hi; i++) {
    if (kids[i].cm < leader.cm) {
      [kids[spot], kids[i]] = [kids[i], kids[spot]];
      spot++; //@ {kids[spot - 1].name} খাটো, **বাম দলে**।
    }
  }
  [kids[spot], kids[hi]] = [kids[hi], kids[spot]];
  fixed.add(leader.name); //@ {leader.name} মাঝে দাঁড়ালো। তার জায়গা **চূড়ান্ত**! ✅
  lineUp(kids, lo, spot - 1);
  lineUp(kids, spot + 1, hi);
  return kids;
}
lineUp(kids).map((k) => k.name); //@ লাইন তৈরি: **{R}** 📏`,
  v: (v) => [zA('লাইন (সেমি)', v.kids.map((k) => k.cm), { bars: 1, keys: v.kids.map((k) => k.name), il: v.kids.map((k) => k.name), win: !v.R && v.lo <= v.hi ? [v.lo, v.hi] : null, cw: 72, c: (i) => v.fixed?.has(v.kids[i].name) ? 'ok' : v.kids[i] === v.leader ? 'on' : i >= v.lo && i < v.spot ? 'a' : '' })] });
R('counting-sort', { t: 'রেটিং গুনে ফেলা ⭐', s: '⭐ অ্যাপের রিভিউ মাত্র ১ থেকে ৫। হাজারটা রিভিউ সাজাতে তুলনা লাগে না, শুধু **কোন তারা কয়টা** গুনলেই হলো।', u: 'রেটিং এর বার চার্ট, পরীক্ষার নম্বর সাজানো, বয়স অনুযায়ী ভাগ।',
  d: `const reviews = [5, 3, 5, 1, 4, 5, 3];`,
  c: `function ratingChart(reviews) {
  const count = [0, 0, 0, 0, 0];
  for (const stars of reviews) {
    count[stars - 1]++; //@ {stars}⭐ এর ঘরে আরেকটা, এখন **{count[stars - 1]}**টা
  }
  const sorted = [];
  for (let s = 5; s >= 1; s--) {
    for (let k = 0; k < count[s - 1]; k++) sorted.push(s);
    const bar = count[s - 1]; //@ {s}⭐ আছে {bar}টা, পরপর বসালাম।
  }
  return sorted;
}
ratingChart(reviews); //@ সেরা থেকে খারাপ: **{R}**। একটা তুলনাও লাগেনি!`,
  v: (v) => [zA('কোন তারা কয়টা', v.count || [0, 0, 0, 0, 0], { bars: 1, il: ['১⭐', '২⭐', '৩⭐', '৪⭐', '৫⭐'], cw: 70, c: (i) => v.s ? (i === v.s - 1 ? 'on' : '') : i === v.stars - 1 ? 'on' : '' }), zA('সাজানো রিভিউ', v.sorted, { slots: v.reviews.length, c: () => 'ok' })] });
R('binary-search', { t: 'ফোনবুকে নাম খোঁজা', s: '📒 ফোনবুকে নাম **অক্ষর অনুযায়ী সাজানো**। ঠিক মাঝখান খোলো: নামটা আগে হলে পরের অর্ধেক বাদ, পরে হলে আগের অর্ধেক বাদ।', u: 'অভিধান, সাজানো ID তে অর্ডার খোঁজা, ডেটাবেসের index।',
  d: `const contacts = ["Amit", "Bela", "Dipu", "Hasan", "Karim", "Mila", "Rimi", "Saad", "Tapu"];
const want = "Rimi";`,
  c: `function findContact(contacts, want) {
  let lo = 0, hi = contacts.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; //@ মাঝখান খুললাম: **{contacts[mid]}**
    if (contacts[mid] === want) return mid; //@ পেয়েছি! কল দাও। 📞
    if (contacts[mid] < want) {
      lo = mid + 1; //@ {want} আরও **পরে**। আগের অর্ধেক বাদ!
    } else {
      hi = mid - 1; //@ {want} আরও **আগে**। পরের অর্ধেক বাদ!
    }
  }
  return -1;
}
findContact(contacts, want); //@ {R < 0 ? "এই নামে কেউ নেই" : want + " আছে " + R + " নম্বর জায়গায়"}`,
  v: (v) => [zA('📒 ফোনবুক', v.contacts, { p: { lo: v.lo, mid: v.mid, hi: v.hi }, c: (i) => i === v.R ? 'ok' : i < v.lo || i > v.hi ? 'dim' : i === v.mid ? 'on' : '' })] });
R('lower-bound', { t: 'পরের বাস কয়টায়?', s: '🚌 বাসের সময়সূচি সাজানো। এখন ১০টা ১৫। **প্রথম যে বাসটা এখনো ছাড়েনি** সেটা বের করতে হবে।', u: 'কোন version থেকে বাগ শুরু (git bisect), ক্যালেন্ডারের পরের মিটিং, লগে একটা সময়ের পর থেকে।',
  d: `const buses = ["08:00", "09:10", "09:45", "10:20", "11:00", "12:30"];
const time = "10:15";`,
  c: `function nextBus(buses, time) {
  let lo = 0, hi = buses.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1; //@ {buses[mid]} এর বাস কি এখনো ধরা যাবে?
    if (buses[mid] >= time) {
      hi = mid; //@ যাবে! কিন্তু **আরও আগের** কোনোটাও কি ধরা যায়?
    } else {
      lo = mid + 1; //@ চলে গেছে। এর আগের সবগুলোও গেছে।
    }
  }
  return buses[lo] ?? "আজ আর বাস নেই";
}
nextBus(buses, time); //@ এখন {time}। পরের বাস **{R}** 🚌`,
  v: (v) => [zA('সময়সূচি', v.buses, { p: { lo: v.lo, mid: v.lo < v.hi ? v.mid : null, hi: v.hi < v.buses.length ? v.hi : null }, c: (i, x) => x === v.R ? 'ok' : i < v.lo ? 'no' : i >= v.hi ? 'ok' : i === v.mid ? 'on' : '' })] });
R('koko', { t: 'কত বড় ট্রাক ভাড়া করবো?', s: '🚚 ক্রম ঠিক রেখে সব পার্সেল **৩ দিনে** পাঠাতে হবে, দিনে এক ট্রিপ। ছোট ট্রাক সস্তা, কিন্তু খুব ছোট হলে সময়ে শেষ হবে না। **সবচেয়ে ছোট** কত কেজির ট্রাকে কাজ হয়?', u: 'কয়টা সার্ভার লাগবে, প্রিন্টারের গতি, ডেডলাইনে কয়জন লোক।',
  d: `const parcels = [30, 20, 40, 10, 50, 30]; // কেজি
const days = 3;`,
  c: `function smallestTruck(parcels, days) {
  const daysNeeded = (truck) => {
    let d = 1, load = 0;
    for (const kg of parcels) {
      if (load + kg > truck) { d++; load = 0; }
      load += kg;
    }
    return d;
  };
  let lo = Math.max(...parcels), hi = parcels.reduce((a, b) => a + b, 0); //@ উত্তর **{lo}** থেকে **{hi}** কেজির মধ্যে।
  while (lo < hi) {
    const truck = (lo + hi) >> 1;
    const need = daysNeeded(truck); //@ {truck} কেজির ট্রাকে লাগে **{need}** দিন
    if (need <= days) hi = truck; //@ সময়ে হয়! **আরও ছোট** ট্রাকে চেষ্টা করি।
    else lo = truck + 1; //@ দেরি হয়ে যায়। **আরও বড়** ট্রাক চাই।
  }
  return lo;
}
smallestTruck(parcels, days); //@ ভাড়া করো **{R} কেজির** ট্রাক। 🚚`,
  v: (v) => { const t = v.R || v.truck || v.hi, tr = [[]]; let l = 0; if (t) v.parcels.forEach((k) => { if (l + k > t) { tr.push([]); l = 0; } l += k; tr.at(-1).push(k); }); return [t ? zT(`ট্রাক: ${t} কেজি`) : zA('পার্সেল (কেজি)', v.parcels), Row(...tr.map((x, i) => zS('দিন ' + bn(i + 1), x.map((k) => k + ' কেজি'), { cap: 4, w: 96, c: () => i >= v.days ? 'no' : v.R ? 'ok' : 'a' })))]; }, w: 'lo hi truck need' });
R('rotated', { t: 'রাতের শিফটের খাতা', s: '🌙 নাইট গার্ডের খাতা শুরু রাত ৮টায়, শেষ সকাল ৬টায়। ২৩ এর পর ০, মানে তালিকাটা সাজানো কিন্তু **মাঝখান থেকে ঘোরানো**। রাত ২টার নোট কোনটা?', u: 'গোল করে লেখা লগ ফাইল (ring log), বছরের মাঝে শুরু হওয়া আর্থিক বছর।',
  d: `const hours = [20, 21, 23, 0, 2, 4, 6];
const want = 2;`,
  c: `function findNote(hours, want) {
  let lo = 0, hi = hours.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1; //@ মাঝের নোট **{hours[mid]}টার**
    if (hours[mid] === want) return mid; //@ পেয়ে গেছি! 🔦
    const leftSorted = hours[lo] <= hours[mid];
    const inLeft = leftSorted ? hours[lo] <= want && want < hours[mid] : !(hours[mid] < want && want <= hours[hi]);
    if (inLeft) hi = mid - 1; //@ {want}টা আছে **বাম** অর্ধেকে।
    else lo = mid + 1; //@ {want}টা আছে **ডান** অর্ধেকে।
  }
  return -1;
}
findNote(hours, want); //@ {want}টার নোট খাতার **{R}** নম্বর লাইনে।`,
  v: (v) => [zA('গার্ডের খাতা', v.hours.map((h) => h + 'টা'), { p: { lo: v.lo, mid: v.mid, hi: v.hi }, c: (i) => i === v.R ? 'ok' : i < v.lo || i > v.hi ? 'dim' : i === v.mid ? 'on' : '' })] });
R('reverse-list', { t: 'যাওয়ার পথ উল্টে ফেরার পথ', s: '🗺️ ঢাকা থেকে কক্সবাজার যাওয়ার স্টপগুলো একে অন্যের সাথে **তীর দিয়ে** জোড়া। ফেরার পথ বানাতে শুধু **তীরগুলো উল্টে** দাও।', u: 'ম্যাপে “Return trip”, undo এর ইতিহাস উল্টো দেখানো, চ্যাট নতুন থেকে পুরোনো।',
  d: `const stops = ["ঢাকা", "কুমিল্লা", "ফেনী", "চট্টগ্রাম", "কক্সবাজার"];`,
  c: `const route = toList(stops);
function returnTrip(route) {
  let prev = null, cur = route;
  while (cur) {
    const next = cur.next; // পরের স্টপ মনে রাখো
    cur.next = prev; //@ **{cur.v}** এর তীর ঘুরিয়ে দিলাম {prev ? prev.v + " এর দিকে" : "কোথাও না, এটাই শেষ স্টপ"}
    prev = cur;
    cur = next;
  }
  return prev;
}
returnTrip(route).v; //@ ফেরার পথ শুরু **{R}** থেকে। 🏠`,
  v: (v) => [zL('রাস্তা', v.route.all, { c: (q) => q === v.cur ? 'on' : q.v === v.R ? 'ok' : v.prev && q.k <= v.prev.k ? 'ok' : '' })] });
R('merge-lists', { t: 'দুই কাউন্টারের লাইন এক করা', s: '🏥 ক্লিনিকে এক কাউন্টার বন্ধ হয়ে গেলো। দুই লাইনের সবাইকে **টোকেন নম্বর** অনুযায়ী এক লাইনে আনতে হবে, কেউ যেন অন্যায়ভাবে আগে না যায়।', u: 'দুই নিউজ ফিড মেলানো, অফলাইন ডেটা sync, কাজের দুই সারি এক করা।',
  d: `const counterA = [3, 8, 12];
const counterB = [5, 7, 15];`,
  c: `const a0 = toList(counterA), b0 = toList(counterB);
function oneLine(a, b) {
  const dummy = { v: "শুরু", next: null };
  let tail = dummy;
  while (a && b) {
    if (a.v < b.v) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next; //@ টোকেন **{tail.v}** ছোট, তাই সে আগে দাঁড়ালো।
  }
  tail.next = a || b; //@ এক লাইন শেষ, বাকি সবাই **একসাথে** পেছনে জুড়লো।
  const order = [];
  for (let p = dummy.next; p; p = p.next) order.push(p.v);
  return order;
}
oneLine(a0, b0); //@ নতুন লাইন: **{R}**`,
  v: (v) => [zL('টোকেন', [], { rows: [v.a0.all, v.b0.all], c: (q) => v.R ? 'ok' : q === v.tail ? 'on' : q === v.a || q === v.b ? 'a' : v.tail && q.v < v.tail.v ? 'ok' : '' })] });
R('middle', { t: 'ট্রেনে মাঝপথের বিরতি', s: '🚆 ট্রেনের স্টেশনগুলো একটার পর একটা, মোট কয়টা জানা নেই। খাবারের বিরতি হবে **ঠিক মাঝখানে**। একজন এক স্টেশন করে, আরেকজন দুই স্টেশন করে এগোয়।', u: 'বড় ফাইলের মাঝখান খোঁজা, লিস্ট দুই ভাগ করা, একবার পড়েই মাঝের জন বের করা।',
  d: `const stations = ["ঢাকা", "টঙ্গী", "ঈশ্বরদী", "নাটোর", "বগুড়া"];`,
  c: `const line = toList(stations);
function lunchStop(line) {
  let slow = line, fast = line; //@ দুজনেই **{line.v}** থেকে রওনা।
  while (fast && fast.next) {
    slow = slow.next;
    fast = fast.next.next; //@ 🐢 {slow.v} তে, 🐇 {fast ? fast.v + " তে" : "শেষ পার"}
  }
  return slow.v;
}
lunchStop(line); //@ 🐇 শেষে পৌঁছালো, তাই 🐢 ঠিক মাঝে। খাবারের বিরতি **{R}** তে! 🍛`,
  v: (v) => [zL('স্টেশন', v.line.all, { p: { slow: v.slow, fast: v.fast }, c: (q) => q.v === v.R ? 'ok' : q === v.slow ? 'a' : q === v.fast ? 'on' : '' })] });
R('has-cycle', { t: 'লিংকের গোলকধাঁধা', s: '🌀 `/old` পাঠায় `/new` এ, সে পাঠায় `/shop` এ, সে আবার `/new` এ! ব্রাউজার বলে **“Too many redirects”**। আগেই ধরতে হবে।', u: 'Redirect loop ধরা, একজন আরেকজনের বস হয়ে যাওয়া ঠেকানো, শেষ না হওয়া playlist।',
  d: `const redirect = { "/old": "/new", "/new": "/shop", "/shop": "/sale", "/sale": "/new" };
const start = "/old";`,
  c: `function hasRedirectLoop(redirect, start) {
  let slow = start, fast = start; //@ দুজনেই **{start}** থেকে শুরু।
  while (redirect[fast] && redirect[redirect[fast]]) {
    slow = redirect[slow];
    fast = redirect[redirect[fast]]; //@ 🐢 এক লাফে {slow}, 🐇 দুই লাফে {fast}
    if (slow === fast) return true; //@ আবার দেখা! তার মানে রাস্তাটা **গোল**। 🌀
  }
  return false;
}
hasRedirectLoop(redirect, start); //@ লুপ আছে? **{R}** {R ? "ডিপ্লয় করার আগে ঠিক করো!" : ""}`,
  v: (v) => { const E = Object.entries(v.redirect), N = [...new Set(E.flat())]; return [zG('redirect', N, E, { dir: 1, bw: 66, c: (n) => n === v.slow && n === v.fast ? 'no' : n === v.slow ? 'a' : n === v.fast ? 'on' : '', note: (n) => (n === v.slow ? '🐢' : '') + (n === v.fast ? '🐇' : '') })]; } });
R('remove-nth', { t: 'শেষ থেকে ২ নম্বর মেসেজ মোছা', s: '💬 ভুল মেসেজ গেছে, সেটা **শেষ থেকে দ্বিতীয়**। মোট কয়টা মেসেজ জানা নেই। দুই আঙুলের মাঝে ২ ঘর ফাঁক রেখে একসাথে এগোও।', u: 'শেষ কয়েকটা কাজ undo, লগের শেষ থেকে n নম্বর লাইন।',
  d: `const messages = ["হাই", "কেমন আছো", "ভুল!", "ভালো"];
const n = 2;`,
  c: `const chat = toList(messages);
function unsend(chat, n) {
  const dummy = { v: "", next: chat };
  let front = dummy, back = dummy;
  for (let i = 0; i <= n; i++) front = front.next; //@ সামনের আঙুল {i + 1} ঘর এগোলো।
  while (front) {
    front = front.next;
    back = back.next; //@ দুজনেই এক ঘর এগোলো। ফাঁক একই আছে।
  }
  const bad = back.next;
  back.next = bad.next; //@ **“{bad.v}”** কে টপকে তীর দিলাম। চ্যাট থেকে গায়েব!
  const left = [];
  for (let m = dummy.next; m; m = m.next) left.push(m.v);
  return left;
}
unsend(chat, n); //@ এখন চ্যাট: **{R}**`,
  v: (v) => [zL('চ্যাট', v.chat.all, { p: { front: v.front, back: v.back }, c: (q) => q === v.bad ? 'no' : v.R ? 'ok' : q === v.front ? 'on' : q === v.back ? 'a' : '' })] });
R('valid-paren', { t: 'এডিটরে ট্যাগ বন্ধ করেছ তো?', s: '📝 HTML লিখতে গিয়ে কোন ট্যাগ বন্ধ করতে ভুলেছ, এডিটর লাল দাগ দেয়। নিয়ম: **যে শেষে খুলেছে, সে আগে বন্ধ হবে**।', u: 'VS Code এর ব্র্যাকেট রঙ, JSON ঠিক আছে কি না দেখা, সূত্রের বন্ধনী।',
  d: `const tags = ["<div>", "<p>", "<b>", "</b>", "</div>", "</p>"];`,
  c: `function checkTags(tags) {
  const open = [];
  for (const tag of tags) {
    if (!tag.startsWith("</")) {
      open.push(tag); //@ **{tag}** খুললো, stack এ রাখলাম।
    } else {
      const last = open.pop();
      const ok = last === tag.replace("/", ""); //@ {tag} এলো। শেষ খোলাটা ছিল {last}। মিলেছে? **{ok}**
      if (!ok) return "ভুল: " + last + " এর আগে " + tag; //@ এখানে লাল দাগ! 🔴
    }
  }
  return open.length ? "বন্ধ হয়নি: " + open : "সব ঠিক ✅";
}
checkTags(tags);`,
  v: (v) => [Row(zA('কোড', v.tags, { keys: v.tags.map((_, i) => i), c: (i, x) => x === v.tag ? v.ok === false && x[1] === '/' ? 'no' : 'on' : '' }), zS('খোলা ট্যাগ', v.open, { w: 84 }))] });
R('rpn', { t: 'ক্যালকুলেটর অ্যাপের ভেতরে', s: '🧮 “৩টা বার্গার ৳১২০ করে, ৳৬০ ছাড়।” ক্যালকুলেটর একে লেখে `120 3 * 60 −`। সংখ্যা এলে **stack এ রাখো**, চিহ্ন এলে **উপরের দুইটা** নিয়ে হিসাব।', u: 'ক্যালকুলেটর, স্প্রেডশিটের সূত্র, প্রোগ্রামিং ভাষার ভেতরের হিসাব।',
  d: `const steps = ["120", "3", "*", "60", "-"];`,
  c: `function calculate(steps) {
  const math = {
    "+": (a, b) => a + b, "-": (a, b) => a - b,
    "*": (a, b) => a * b, "/": (a, b) => a / b,
  };
  const stack = [];
  for (const s of steps) {
    if (math[s]) {
      const b = stack.pop(), a = stack.pop();
      stack.push(math[s](a, b)); //@ {a} {s} {b} = **{stack.at(-1)}**, ফলটা আবার stack এ।
    } else {
      stack.push(Number(s)); //@ সংখ্যা **{s}** stack এ রাখলাম।
    }
  }
  return stack[0];
}
calculate(steps); //@ স্ক্রিনে দেখাবে **৳{R}**`,
  v: (v) => [Row(zA('চাপা বোতাম', v.steps, { keys: v.steps.map((_, i) => i), c: (i, x) => x === v.s ? 'on' : v.steps.indexOf(v.s) > i ? 'dim' : '' }), zS('stack', v.stack, {}))] });
R('min-stack', { t: 'নিলামে সবচেয়ে কম দর', s: '🔨 রাস্তা বানানোর কাজে **সবচেয়ে কম দর** যে দেবে সে পাবে। কেউ শেষ দরটা **ফিরিয়ে নিতে** পারে। প্রতি মুহূর্তে সেরা দর সাথে সাথে দেখাতে হবে।', u: 'Undo আছে এমন এডিটরে সর্বনিম্ন মান, ট্রেডিং অ্যাপ, গেমের রেকর্ড।',
  d: `const events = [90, 75, 80, 60, "ফেরত", "ফেরত"]; // হাজার টাকা`,
  c: `function liveBids(events) {
  const bids = [], lowest = [], screen = [];
  for (const e of events) {
    if (e === "ফেরত") {
      bids.pop(); lowest.pop(); //@ শেষ দর **ফিরিয়ে নিলো**। দুই stack থেকেই একটা করে উঠলো।
    } else {
      bids.push(e);
      lowest.push(Math.min(e, lowest.at(-1) ?? Infinity)); //@ নতুন দর {e}। এ পর্যন্ত সবচেয়ে কম **{lowest.at(-1)}**
    }
    screen.push(lowest.at(-1));
  }
  return screen;
}
liveBids(events); //@ স্ক্রিনে পরপর দেখা গেছে: **{R}**`,
  v: (v) => [Row(zS('সব দর', v.bids, { cap: 5 }), zS('তখনকার সেরা', v.lowest, { cap: 5, w: 100, c: () => 'ok' }), zT(`📺 সেরা: ${v.lowest?.at(-1) ?? '–'}`, 'good', 24))] });
R('daily-temps', { t: 'কতদিন অপেক্ষা করলে বেশি দাম?', s: '🥔 চাষি আলু বেচবে। প্রতিদিনের দাম দেখে জানতে চায়: **আজ না বেচে কতদিন রাখলে** বেশি দাম পেত?', u: 'শেয়ারের দাম কবে বাড়লো, পরের বড় বিল্ডিং কোনটা, কে আমার রেকর্ড ভাঙলো।',
  d: `const price = [30, 28, 26, 29, 35, 33]; // টাকা/কেজি`,
  c: `function daysToWait(price) {
  const wait = price.map(() => 0);
  const waiting = []; // যেসব দিন এখনো বেশি দাম পায়নি
  for (let day = 0; day < price.length; day++) {
    while (waiting.length && price[day] > price[waiting.at(-1)]) {
      const d = waiting.pop();
      wait[d] = day - d; //@ দাম {price[day]} উঠলো! দিন {d} এর অপেক্ষা শেষ: **{day - d}** দিন।
    }
    waiting.push(day); //@ দিন {day} (৳{price[day]}) এখন বেশি দামের **অপেক্ষায়**।
  }
  return wait;
}
daysToWait(price); //@ ০ মানে আর কখনো এত দাম পায়নি: **{R}**`,
  v: (v) => [Row(zA('দাম', v.price, { bars: 1, il: v.price.map((_, i) => 'দিন ' + i), c: (i) => i === v.day ? 'on' : v.waiting?.includes(i) ? 'a' : '' }), zS('অপেক্ষায়', (v.waiting || []).map((d) => 'দিন ' + d), { cap: 5 })), zA('কতদিন রাখলে লাভ', v.wait, { c: (i, x) => x ? 'ok' : '' })] });
R('undo-redo', { t: 'আঁকার অ্যাপে Ctrl+Z', s: '🎨 আঁকার অ্যাপ। **Undo** চাপলে শেষ দাগটা উঠে যায়, **Redo** চাপলে ফিরে আসে। কিন্তু নতুন কিছু আঁকলে ফেরত আনার তালিকা **মুছে যায়**।', u: 'Figma, Google Docs, ফর্ম এডিটর, গেমের চাল ফেরানো।',
  d: `const actions = ["🏠", "🌳", "☀️", "undo", "undo", "redo", "🐱"];`,
  c: `function drawingApp(actions) {
  const canvas = [];
  let undone = [];
  for (const a of actions) {
    if (a === "undo" && canvas.length) {
      undone.push(canvas.pop()); //@ Ctrl+Z! **{undone.at(-1)}** ছবি থেকে উঠে গেলো।
    } else if (a === "redo" && undone.length) {
      canvas.push(undone.pop()); //@ Redo! **{canvas.at(-1)}** ফিরে এলো।
    } else if (a !== "undo" && a !== "redo") {
      canvas.push(a);
      undone = []; //@ নতুন আঁকলাম {a}। Redo এর তালিকা **খালি** হলো।
    }
  }
  return canvas;
}
drawingApp(actions); //@ শেষ ছবি: **{R}**`,
  v: (v) => [Row(Win('cv', 260, 70, (v.canvas || []).map((x, i) => ({ k: x, x: 14 + i * 60, y: 10, w: 50, h: 50, s: x, fs: 28 })), '🎨 ক্যানভাস'), zS('undo stack', v.canvas, { w: 80 }), zS('redo stack', v.undone, { w: 80, c: () => 'b' }))], w: 'a' });
R('histogram', { t: 'দেয়ালে সবচেয়ে বড় পোস্টার', s: '🏙️ পাশাপাশি বিল্ডিং, নানা উচ্চতার। বিল্ডিংগুলোর গায়ে **একটানা সবচেয়ে বড় চারকোনা পোস্টার** কত বড় লাগানো যায়?', u: 'বিজ্ঞাপনের জায়গা, জমিতে সবচেয়ে বড় প্লট, চার্টে বড় rectangle।',
  d: `const buildings = [3, 5, 6, 4, 2, 3]; // কয় তলা`,
  c: `function biggestPoster(buildings) {
  const h = [...buildings, 0], stack = [];
  let best = { area: 0 };
  for (let i = 0; i < h.length; i++) {
    while (stack.length && h[stack.at(-1)] >= h[i]) {
      const tall = h[stack.pop()], from = stack.length ? stack.at(-1) + 1 : 0;
      const area = tall * (i - from); //@ {tall} তলা উঁচু, {i - from}টা বিল্ডিং চওড়া = **{area}**
      if (area > best.area) best = { area, from, to: i - 1, tall }; //@ এ পর্যন্ত **সবচেয়ে বড়** পোস্টার!
    }
    stack.push(i);
  }
  return best;
}
biggestPoster(buildings); //@ পোস্টার: বিল্ডিং {R.from} থেকে {R.to}, {R.tall} তলা উঁচু, মোট **{R.area}**`,
  v: (v) => { const b = v.best || {}, on = v.from !== undefined && !v.R; return [zA('বিল্ডিং (তলা)', v.buildings, { bars: 1, idx: true, c: (i) => on && i >= v.from && i < v.i ? 'on' : i >= b.from && i <= b.to ? 'ok' : '' }), zT(`সেরা পোস্টার: ${b.area ?? 0}`, 'good')]; } });
R('queue', { t: 'কাস্টমার কেয়ারের লাইন', s: '☎️ “আপনার আগে ২ জন আছেন…” কাস্টমার কেয়ারে **যে আগে কল করেছে সে আগে** কথা বলবে। একজন এজেন্ট, একজন করে।', u: 'প্রিন্টারের কাজ, মেসেজ পাঠানোর সারি, রেস্টুরেন্টের অর্ডার।',
  d: `const events = ["রিমি", "সাদ", "এজেন্ট ফ্রি", "নীলা", "এজেন্ট ফ্রি", "এজেন্ট ফ্রি"];`,
  c: `function callCenter(events) {
  const line = [], served = [];
  let head = 0; // shift() এর বদলে, তাই O(1)
  for (const e of events) {
    if (e !== "এজেন্ট ফ্রি") {
      line.push(e); //@ {e} কল করলো। “আপনার আগে **{line.length - head - 1}** জন আছেন।”
    } else if (head < line.length) {
      served.push(line[head++]); //@ এজেন্ট ফ্রি! কথা বলছে **{served.at(-1)}**।
    }
  }
  return served;
}
callCenter(events); //@ যে আগে কল করেছে, সে-ই আগে কথা বলেছে: **{R}**`,
  v: (v) => [zA('লাইন', v.line, { p: { head: v.head < (v.line?.length || 0) ? v.head : null }, slots: 3, c: (i) => i < v.head ? 'dim' : i === v.head ? 'on' : 'a' }), zA('কথা হয়েছে', v.served, { slots: 3, c: () => 'ok' })] });
R('window-max', { t: 'সার্ভার কি বেশি গরম?', s: '🖥️ প্রতি মিনিটে সার্ভারের চাপ (CPU %) আসে। ড্যাশবোর্ড দেখায় **শেষ ৩ মিনিটের সর্বোচ্চ**। ৯০ ছাড়ালে ঘণ্টা বাজে।', u: 'শেয়ারের গ্রাফ, আবহাওয়ার alert, গেমের শেষ কয়েক সেকেন্ডের সেরা।',
  d: `const cpu = [40, 70, 55, 95, 60, 50, 45];
const windowSize = 3;`,
  c: `function peakMonitor(cpu, windowSize) {
  const dq = [], peaks = []; // dq তে মিনিটের নম্বর, চাপ কমতে কমতে
  for (let m = 0; m < cpu.length; m++) {
    while (dq.length && cpu[dq.at(-1)] <= cpu[m]) dq.pop(); //@ {cpu[m]} এলো, তার চেয়ে ছোট পুরোনোটা আর কখনো সর্বোচ্চ হবে না, **বাদ**।
    dq.push(m);
    if (dq[0] <= m - windowSize) dq.shift(); //@ সামনের জন {windowSize} মিনিটের বেশি পুরোনো, **বিদায়**।
    if (m >= windowSize - 1) peaks.push(cpu[dq[0]]); //@ শেষ {windowSize} মিনিটের সর্বোচ্চ **{peaks.at(-1)}%** {peaks.at(-1) > 90 ? "🔔 Alert!" : ""}
  }
  return peaks;
}
peakMonitor(cpu, windowSize);`,
  v: (v) => [zA('CPU %', v.cpu, { bars: 1, il: v.cpu.map((_, i) => 'মি ' + i), win: v.m < v.cpu.length ? [Math.max(0, v.m - v.windowSize + 1), v.m] : null, c: (i, x) => i === v.dq?.[0] ? (x > 90 ? 'no' : 'ok') : v.dq?.includes(i) ? 'a' : '' }), zA('ড্যাশবোর্ডে দেখানো সর্বোচ্চ', v.peaks, { slots: v.cpu.length - v.windowSize + 1, c: (i, x) => x > 90 ? 'no' : 'ok' })] });
R('ring-buffer', { t: 'গাড়ির ড্যাশক্যাম', s: '📹 ড্যাশক্যামের মেমোরিতে মাত্র **৪টা ক্লিপ** ধরে। নতুন ক্লিপ এলে **সবচেয়ে পুরোনোটার উপরে** লেখে, কিছু সরাতে হয় না। দুর্ঘটনার সময় শেষ ৪টাই যথেষ্ট।', u: 'CCTV, অডিও প্লেয়ারের buffer, সার্ভারের শেষ ১০০ লগ।',
  d: `const clips = ["৯:০১", "৯:০২", "৯:০৩", "৯:০৪", "৯:০৫", "৯:০৬"];
const size = 4;`,
  c: `function dashcam(clips, size) {
  const memory = Array(size).fill("খালি");
  let write = 0;
  for (const clip of clips) {
    const old = memory[write % size];
    memory[write % size] = clip; //@ ক্লিপ **{clip}** রাখলাম ঘর {write % size} এ {old === "খালি" ? "" : "(পুরোনো " + old + " মুছে গেলো)"}
    write++;
  }
  const first = write > size ? write % size : 0;
  return [...memory.slice(first), ...memory.slice(0, first)]; //@ পুরোনো থেকে নতুন পড়তে শুরু করি ঘর **{first}** থেকে।
}
dashcam(clips, size); //@ পুলিশকে দাও: **{R}**`,
  v: (v) => { const n = v.size, pos = Array.from({ length: n }, (_, i) => [Math.cos(-Math.PI / 2 + i * 2 * Math.PI / n) * 120, Math.sin(-Math.PI / 2 + i * 2 * Math.PI / n) * 72 + 95]); return [Sc('cam', 340, 190, [pos.map(([x, y], i) => { const [a, b] = pos[(i + 1) % n]; return line('l' + i, x, y, a, b, 'edge'); }), pos.map(([x, y], i) => bx('c' + i, x, y, 78, 38, (v.memory || [])[i] ?? 'খালি', v.first === i ? 'ok' : v.memory?.[i] === v.clip ? 'on' : v.memory?.[i] === 'খালি' ? 'dim' : 'a')), txt('m', 0, 95, '📹', '', 30)], '৪ ঘরের মেমোরি'.replace('৪', bn(n)))]; } });
R('pool', { t: 'একসাথে ২টা করে ছবি আপলোড', s: '☁️ ৫টা ছবি আপলোড করবে। একসাথে সব দিলে নেট হ্যাং, একটা একটা দিলে ধীর। তাই **একসাথে সর্বোচ্চ ২টা**, একটা শেষ হলেই পরেরটা।', u: 'Google Drive আপলোড, ডাউনলোড ম্যানেজার, API র rate limit মানা।',
  d: `const photos = [["cat", 3], ["sea", 5], ["dog", 2], ["cake", 2], ["boat", 1]]; // [নাম, সেকেন্ড]
const limit = 2;`,
  c: `function uploadAll(photos, limit, onDone) {
  let next = 0;
  const startNext = () => {
    if (next >= photos.length) return;
    const [name, sec] = photos[next++];
    running.push({ name, from: now() }); //@ {now()}s: **{name}** আপলোড শুরু। এখন চলছে {running.filter((x) => x.to === undefined).length}টা
    setTimeout(() => {
      running.find((x) => x.name === name).to = now();
      onDone(name); //@ {now()}s: **{name}** শেষ ✅, জায়গা খালি হলো।
      startNext();
    }, sec);
  };
  for (let i = 0; i < limit; i++) startNext();
}
const running = [], finished = [];
uploadAll(photos, limit, (name) => finished.push(name));
finished; //@ সব আপলোড শেষ **{now()}** সেকেন্ডে! একটা একটা করলে লাগতো {photos.reduce((a, p) => a + p[1], 0)}।`,
  v: (v) => [Time('up', v.photos.map(([n]) => { const x = v.running?.find((q) => q.name === n); return { n, ev: x ? [{ t: x.from, to: Math.max(x.to ?? v.now, x.from + 0.15), s: x.to === undefined ? '' : '✔', c: x.to === undefined ? 'on' : 'ok' }] : [] }; }), { max: Math.max(10, v.now), now: v.now, tick: 1, label: 'সময় (সেকেন্ড)' })] });
R('traversals', { t: 'ফোল্ডার মোছা: আগে ভেতরেরটা', s: '🗑️ কম্পিউটার **ভরা ফোল্ডার** মুছতে পারে না। তাই আগে ভেতরের সব মুছে, **সবার শেষে** ফোল্ডারটা। এটাই postorder।', u: 'ফোল্ডার মোছা (post), সূচিপত্র ছাপা (pre), React এ child এর effect আগে চলা (post)।',
  d: `const folder = { n: "প্রজেক্ট", kids: [
  { n: "ছবি", kids: [{ n: "a.png" }, { n: "b.png" }] },
  { n: "কোড", kids: [{ n: "app.js" }] },
] };`,
  c: `const deleted = [];
function removeFolder(item) {
  if (item.kids) {
    const inside = item.kids.length; //@ **{item.n}** এর ভেতরে {inside}টা জিনিস আছে, আগে ওগুলো।
  }
  for (const kid of item.kids || []) removeFolder(kid);
  deleted.push(item.n); //@ 🗑️ **{item.n}** এখন মোছা নিরাপদ।
}
removeFolder(folder);
deleted; //@ মোছার ক্রম: **{R}**`,
  v: (v) => [zN('ফোল্ডার', v.folder, { bw: 72, c: (n) => v.deleted?.includes(n.n) ? 'no' : n === v.item ? 'on' : '' }), zA('মোছা হয়েছে', v.deleted, { slots: 6, c: () => 'no' })] });
R('level-order', { t: 'অফিসের নোটিশ ধাপে ধাপে', s: '🏢 CEO এর খবর আগে যায় ম্যানেজারদের কাছে, তারপর তাদের টিমের কাছে। **একই ধাপের** সবাই একসাথে জানে।', u: 'Org chart আঁকা, পরিবারের বংশতালিকা, গেমে কয় ধাপ দূরে।',
  d: `const ceo = { n: "CEO", kids: [
  { n: "টেক", kids: [{ n: "রিমি" }, { n: "সাদ" }] },
  { n: "সেলস", kids: [{ n: "নীলা" }] },
] };`,
  c: `function announce(ceo) {
  const days = [];
  let today = [ceo];
  while (today.length) {
    days.push(today.map((p) => p.n)); //@ দিন {days.length}: জানলো **{days.at(-1)}**
    today = today.flatMap((p) => p.kids || []); //@ এরা কাল নিজের টিমকে জানাবে, মোট {today.length} জন।
  }
  return days;
}
announce(ceo); //@ **{R.length}** দিনে পুরো অফিস জেনে গেলো। 📣`,
  v: (v) => [zN('অফিস', v.ceo, { bw: 72, c: (n) => v.days?.flat().includes(n.n) ? (v.days.at(-1).includes(n.n) && !v.R ? 'on' : 'ok') : v.today?.includes(n) ? 'a' : '' }), zM('কোন দিনে কে', (v.days || []).map((d, i) => ['দিন ' + bn(i + 1), d.join(', ')]), { ok: () => true })] });
R('inorder-iter', { t: 'পণ্য কম দাম থেকে, পাতায় পাতায়', s: '📄 পণ্যগুলো দাম ধরে একটা tree তে সাজানো। ওয়েবসাইটে **প্রথম পাতায় ৩টা**, কম দাম থেকে। পুরো tree না ঘুরেই থেমে যাওয়া চাই।', u: 'ডেটাবেসে `ORDER BY price LIMIT 3`, infinite scroll, iterator।',
  d: `const shop = { v: 50,
  l: { v: 30, l: { v: 20 }, r: { v: 40 } },
  r: { v: 80, l: { v: 60 }, r: { v: 90 } } };
const perPage = 3;`,
  c: `function firstPage(shop, perPage) {
  const page = [], stack = [];
  let node = shop;
  while (node || stack.length) {
    while (node) {
      stack.push(node); //@ ৳{node.v} মনে রাখলাম, আগে **আরও সস্তা** (বামে) দেখি।
      node = node.l;
    }
    node = stack.pop();
    page.push(node.v); //@ এর চেয়ে সস্তা আর নেই: পাতায় **৳{node.v}**
    if (page.length === perPage) break; //@ পাতা ভরে গেছে, **এখানেই থামি**। বাকি tree ছুঁলামই না!
    node = node.r;
  }
  return page;
}
firstPage(shop, perPage); //@ পাতা ১: **{R}**`,
  v: (v) => [Row(zB('দামের tree', v.shop, { c: (n) => v.page?.includes(n.v) ? 'ok' : n === v.node ? 'on' : v.stack?.includes(n) ? 'a' : '' }), zS('stack', (v.stack || []).map((n) => '৳' + n.v), {})), zA('পাতা ১', (v.page || []).map((x) => '৳' + x), { slots: v.perPage, c: () => 'ok' })] });
R('max-depth', { t: 'রিপ্লাই কত গভীরে গেছে?', s: '↪️ রিপ্লাইয়ের রিপ্লাই যত গভীরে যায়, মোবাইলে লেখা তত ডানে সরে। **সবচেয়ে গভীর** কত ধাপ জানলে ঠিক করা যায় কতটা সরাবো।', u: 'Nested মেনু, ফোল্ডারের depth, JSON কত ভেতরে।',
  d: `const thread = { n: "প্রশ্ন", kids: [
  { n: "রিমি", kids: [{ n: "সাদ", kids: [{ n: "তপু" }] }, { n: "মিলা" }] },
  { n: "নীলা" },
] };
const screen = 360; // মোবাইলের চওড়া (px)`,
  c: `const depthOf = new Map();
function depth(node) {
  let deepest = 0; //@ {node.n}: আমার রিপ্লাইরা, **তোমরা কত গভীর?**
  for (const kid of node.kids || []) deepest = Math.max(deepest, depth(kid));
  depthOf.set(node.n, deepest + 1); //@ {node.n}: child গুলোর সেরা {deepest} + আমি ১ = **{deepest + 1}**
  return deepest + 1;
}
Math.floor(screen / 3 / depth(thread)); //@ depth **{depthOf.get(thread.n)}**, তাই প্রতি ধাপে **{R}px** করে সরাও।`,
  v: (v) => [zN('আলোচনা', v.thread, { bw: 72, c: (n) => n === v.node ? 'on' : v.depthOf?.has(n.n) ? 'ok' : '', note: (n) => v.depthOf?.has(n.n) ? '↑ ' + v.depthOf.get(n.n) : '' })] });
R('invert', { t: 'আরবি ভাষার জন্য পেজ উল্টানো', s: '🪞 আরবি ডান থেকে বামে পড়ে। তাই ভাষা বদলালে পুরো পেজের সাজ **আয়নার মতো** উল্টে যায়: মেনু ডানে, ছবি বামে।', u: 'RTL layout, সেলফি ক্যামেরার আয়না, গেমের ম্যাপ উল্টানো।',
  d: `const page = { n: "পেজ", kids: [
  { n: "মেনু", kids: [{ n: "লোগো" }, { n: "লিংক" }] },
  { n: "লেখা", kids: [{ n: "ছবি" }, { n: "বাটন" }] },
] };`,
  c: `const flipped = new Set();
function mirror(node) {
  if (!node.kids) return node;
  node.kids.reverse();
  flipped.add(node.n); //@ **{node.n}** এর ভেতরে এখন আগে {node.kids[0].n}, পরে {node.kids.at(-1).n}
  node.kids.forEach(mirror);
  return node;
}
mirror(page).kids.map((k) => k.n); //@ আরবি পেজ তৈরি: বাম থেকে **{R}**। 🪞`,
  v: (v) => [zN('পেজের গঠন', v.page, { bw: 76, c: (n) => n === v.node ? 'on' : v.flipped?.has(n.n) ? 'ok' : '' })] });
R('diameter', { t: 'অফিসের সবচেয়ে দূরের দুই কম্পিউটার', s: '🌐 কম্পিউটারগুলো তার দিয়ে tree এর মতো জোড়া। ফাইল পাঠাতে **সবচেয়ে বেশি কয়টা তার** পার হতে হতে পারে? সেটাই নেটওয়ার্কের সবচেয়ে খারাপ অবস্থা।', u: 'নেটওয়ার্কের দেরি মাপা, শহরের সবচেয়ে লম্বা রাস্তা, বংশের দূরতম আত্মীয়।',
  d: `const server = { n: "সার্ভার", kids: [
  { n: "তলা ১", kids: [{ n: "পিসি A", kids: [{ n: "প্রিন্টার" }] }, { n: "পিসি B" }] },
  { n: "তলা ২", kids: [{ n: "পিসি C" }] },
] };`,
  c: `const reach = new Map();
let longest = 0;
function measure(node) {
  let a = 0, b = 0; // সবচেয়ে লম্বা দুই branch
  for (const kid of node.kids || []) {
    const d = measure(kid) + 1;
    if (d > a) { b = a; a = d; } else if (d > b) b = d;
  }
  longest = Math.max(longest, a + b);
  reach.set(node.n, a); //@ {node.n} দিয়ে গেলে দুই branch মিলে {a} + {b} = **{a + b}** তার। রেকর্ড {longest}
  return a;
}
measure(server);
longest; //@ সবচেয়ে খারাপ অবস্থায় ফাইলকে **{R}**টা তার পার হতে হবে।`,
  v: (v) => [zN('নেটওয়ার্ক', v.server, { bw: 80, c: (n) => n === v.node && !v.R ? 'on' : v.reach?.has(n.n) ? 'ok' : '', note: (n) => v.reach?.has(n.n) ? 'নিচে ' + v.reach.get(n.n) : '' }), zT(`সবচেয়ে লম্বা পথ: ${v.longest ?? 0}`, 'good')] });
R('lca', { t: 'ছুটি কে মঞ্জুর করবে?', s: '🙋 রিমি আর নীলা ডিউটি অদলবদল করতে চায়। অনুমতি দেবে এমন **সবচেয়ে কাছের বস, যিনি দুজনেরই বস**।', u: 'দুই HTML element এর কাছের কমন parent, Git এর merge base, আত্মীয়তা বের করা।',
  d: `const office = { n: "CEO", kids: [
  { n: "টেক", kids: [{ n: "রিমি" }, { n: "ডিজাইন", kids: [{ n: "নীলা" }] }] },
  { n: "সেলস", kids: [{ n: "সাদ" }] },
] };
const a = "রিমি", b = "নীলা";`,
  c: `const found = new Map();
function commonBoss(node) {
  if (node.n === a || node.n === b) {
    found.set(node.n, node.n); //@ **{node.n}** কে পেলাম! উপরে খবর দিই।
    return node.n;
  }
  const news = (node.kids || []).map(commonBoss).filter(Boolean);
  const answer = news.length === 2 ? node.n : news[0] ?? null;
  if (answer) found.set(node.n, answer); //@ {node.n}: {news.length === 2 ? "দুই দিক থেকেই খবর এসেছে, **আমিই** কমন বস!" : answer ? "শুধু " + answer + " এর খবর পেলাম, উপরে পাঠাই।" : "আমার নিচে কেউ নেই।"}
  return answer;
}
commonBoss(office); //@ অনুমতি নিতে যাও **{R}** এর কাছে। ✍️`,
  v: (v) => [zN('অফিস', v.office, { bw: 76, c: (n) => n.n === v.R ? 'ok' : n === v.node ? 'on' : n.n === v.a || n.n === v.b ? 'b' : v.found?.has(n.n) ? 'a' : '', note: (n) => v.found?.has(n.n) ? '↑ ' + v.found.get(n.n) : '' })] });
R('search-bst', { t: 'অভিধান অ্যাপে শব্দ খোঁজা', s: '📖 অভিধানের শব্দগুলো tree তে রাখা: **আগের অক্ষর বামে, পরের অক্ষর ডানে**। প্রতি ধাপে অর্ধেক শব্দ বাদ।', u: 'ডেটাবেসের index, ফাইল সিস্টেম, সাজানো তালিকায় দ্রুত খোঁজা।',
  d: `const dict = { v: "lion", bn: "সিংহ",
  l: { v: "cat", bn: "বিড়াল", l: { v: "ant", bn: "পিঁপড়া" }, r: { v: "dog", bn: "কুকুর" } },
  r: { v: "owl", bn: "পেঁচা", r: { v: "tiger", bn: "বাঘ" } } };
const word = "dog";`,
  c: `function translate(dict, word) {
  let page = dict;
  while (page) {
    if (word === page.v) return page.bn; //@ **{page.v}** পেয়ে গেছি!
    const goLeft = word < page.v; //@ “{word}” কি “{page.v}” এর আগে? **{goLeft ? "হ্যাঁ, বামে" : "না, ডানে"}**
    page = goLeft ? page.l : page.r;
  }
  return "শব্দটা নেই";
}
translate(dict, word); //@ {word} মানে **{R}**`,
  v: (v) => [zB('অভিধান', v.dict, { c: (n) => n === v.page ? (n.v === v.word ? 'ok' : 'on') : '' })] });
R('insert-bst', { t: 'ডাক্তারের অ্যাপয়েন্টমেন্ট', s: '🩺 প্রতি রোগী **৩০ মিনিট**। নতুন কেউ সময় চাইলে দেখতে হবে কারও সাথে **ঠোকাঠুকি** হয় কি না, না হলে tree তে বসিয়ে দাও।', u: 'মিটিং রুম বুকিং, সেলুনের সিরিয়াল, মাঠ ভাড়া।',
  d: `const book = { v: 600, l: { v: 540 }, r: { v: 690 } }; // মিনিটে: ৬০০ = ১০:০০
const want = 640; // ১০:৪০`,
  c: `const clock = (m) => Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
function bookSlot(book, want) {
  let node = book;
  while (true) {
    const gap = Math.abs(node.v - want); //@ {clock(want)} আর {clock(node.v)} এর মাঝে **{gap}** মিনিট
    if (gap < 30) return "ভরা, অন্য সময় দাও"; //@ ৩০ এর কম, ঠোকাঠুকি! ❌
    const side = want < node.v ? "l" : "r";
    if (!node[side]) {
      node[side] = { v: want, isNew: true }; //@ জায়গা খালি! {clock(want)} এখানে **বসালাম**।
      return "বুকিং হলো " + clock(want);
    }
    node = node[side];
  }
}
bookSlot(book, want); //@ রোগীকে মেসেজ: **“{R}”** 📩`,
  v: (v) => [zB('আজকের সিরিয়াল', v.book, { bw: 62, name: (n) => v.clock ? v.clock(n.v) : Math.floor(n.v / 60) + ':' + String(n.v % 60).padStart(2, '0'), c: (n) => n.isNew ? 'ok' : n === v.node ? (v.gap < 30 ? 'no' : 'on') : '' })] });
R('validate-bst', { t: 'দামের tree কি ঠিক আছে?', s: '🧰 কেউ হাতে লিখে দামের tree বদলেছে। লাইভ করার আগে দেখে নাও: প্রতিটা দাম কি তার **উপরের সবার দেওয়া সীমার** মধ্যে আছে? না হলে সার্চ ভুল ফল দেবে।', u: 'ডিপ্লয়ের আগে config check, ডেটা নষ্ট হয়েছে কি না দেখা।',
  d: `const prices = { v: 100,
  l: { v: 60, l: { v: 40 }, r: { v: 120 } },
  r: { v: 150 } };`,
  c: `const checked = new Set();
function firstMistake(node, low, high) {
  if (!node) return null;
  const ok = node.v > low && node.v < high; //@ ৳{node.v} থাকতে হবে **{low} থেকে {high}** এর মধ্যে: {ok ? "ঠিক ✅" : "ভুল ❌"}
  if (!ok) return node.v;
  checked.add(node.v);
  return firstMistake(node.l, low, node.v) ?? firstMistake(node.r, node.v, high);
}
firstMistake(prices, 0, 999); //@ {R ? "৳" + R + " ভুল জায়গায়! আগে ঠিক করো, তারপর লাইভ।" : "সব ঠিক, লাইভ করো। 🚀"}`,
  v: (v) => [zB('দামের tree', v.prices, { c: (n) => n.v === v.R ? 'no' : v.checked?.has(n.v) ? 'ok' : n === v.node ? (v.ok === false ? 'no' : 'on') : '', note: (n) => n === v.node && !v.R ? `${v.low}–${v.high}` : '' })] });
R('kth-smallest', { t: 'দামের দিক দিয়ে ৩ নম্বর ফোন', s: '📱 কাস্টমার বললো, “সবচেয়ে সস্তাটা না, **তৃতীয় সস্তাটা** দেখান।” tree এর বাম দিক থেকে গুনতে থাকো, ৩ হলেই থামো।', u: 'মাঝামাঝি বেতন বের করা, লিডারবোর্ডে k নম্বর, “পরের সস্তাটা দেখাও”।',
  d: `const phones = { v: 25, n: "Nova", l: { v: 12, n: "Lite", r: { v: 18, n: "Mini" } },
  r: { v: 40, n: "Pro", r: { v: 70, n: "Max" } } }; // হাজার টাকা
const k = 3;`,
  c: `const seen = [];
function kthCheapest(node, k) {
  if (!node) return null;
  const left = kthCheapest(node.l, k); // আগে সস্তাগুলো
  if (left) return left;
  seen.push(node.n); //@ {seen.length} নম্বর সস্তা: **{node.n}** ({node.v} হাজার)
  if (seen.length === k) return node.n; //@ এটাই {k} নম্বর! **থামো**।
  return kthCheapest(node.r, k);
}
kthCheapest(phones, k); //@ কাস্টমারকে দেখাও **{R}** 📱`,
  v: (v) => [zB('ফোনের দাম (হাজার)', v.phones, { note: (n) => n.n, c: (n) => n.n === v.R ? 'ok' : v.seen?.at(-1) === n.n ? 'on' : v.seen?.includes(n.n) ? 'dim' : '' })] });
R('lca-bst', { t: 'দুই পার্সেল কোথায় আলাদা হবে?', s: '🚛 রোড নম্বর ধরে হাব: **ছোট নম্বর বামের গাড়িতে, বড় নম্বর ডানের গাড়িতে**। দুইটা পার্সেল কতদূর **একই গাড়িতে** যাবে?', u: 'কুরিয়ারের sorting hub, নেটওয়ার্কে কমন রাউটার, IP ঠিকানা।',
  d: `const hub = { v: 50,
  l: { v: 20, l: { v: 10 }, r: { v: 30, l: { v: 25 }, r: { v: 40 } } },
  r: { v: 70 } };
const roadA = 25, roadB = 40;`,
  c: `function splitHub(hub, roadA, roadB) {
  let node = hub;
  while (true) {
    const sameWay = (roadA < node.v && roadB < node.v) || (roadA > node.v && roadB > node.v); //@ হাব {node.v}: দুজন কি একই দিকে? **{sameWay ? "হ্যাঁ, একসাথে চলো" : "না!"}**
    if (!sameWay) return node.v; //@ এখানেই পথ **ভাগ** হলো।
    node = roadA < node.v ? node.l : node.r;
  }
}
splitHub(hub, roadA, roadB); //@ হাব **{R}** পর্যন্ত একই গাড়ি, তারপর আলাদা। তেল বাঁচলো! ⛽`,
  v: (v) => [zB('হাব', v.hub, { c: (n) => n.v === v.R ? 'ok' : n === v.node ? 'on' : n.v === v.roadA || n.v === v.roadB ? 'b' : '', note: (n) => n.v === v.roadA || n.v === v.roadB ? '📦' : '' })] });
R('delete-bst', { t: 'অ্যাপয়েন্টমেন্ট বাতিল', s: '❌ ১০টার রোগী আসবে না। tree তে তার জায়গায় কাকে বসাবো? **তার পরের সময়ের** রোগীকে, তাহলে বাকি সবার ক্রম ঠিক থাকে।', u: 'বুকিং বাতিল, তালিকা থেকে পণ্য সরানো, ডেটাবেসে row মোছা।',
  d: `const book = { v: 10, l: { v: 8, r: { v: 9 } },
  r: { v: 14, l: { v: 12 }, r: { v: 16 } } }; // কয়টায়
const cancel = 10;`,
  c: `function cancelSlot(node, t) {
  if (!node) return null;
  if (t < node.v) node.l = cancelSlot(node.l, t);
  else if (t > node.v) node.r = cancelSlot(node.r, t);
  else {
    if (!node.l || !node.r) return node.l || node.r || null; //@ {node.v}টার নিচে সর্বোচ্চ একজন, তাকে **সোজা উপরে** তুললাম।
    let after = node.r;
    while (after.l) after = after.l; //@ {t}টার ঠিক পরের রোগী **{after.v}টার**
    node.v = after.v; //@ {after.v}টা উঠে এলো বাতিল হওয়া জায়গায়।
    node.r = cancelSlot(node.r, after.v); //@ পুরোনো {after.v}টার ঘরটা সরিয়ে দিলাম।
  }
  return node;
}
const times = (n) => n ? [...times(n.l), n.v, ...times(n.r)] : [];
times(cancelSlot(book, cancel)); //@ সিরিয়াল এখনো সাজানো: **{R}** ✅`,
  v: (v) => { const id = new Map(); let k = 0; const w = (n) => { if (!n) return; id.set(n, 'x' + k++); w(n.l); w(n.r); }; w(v.book); const t = (n) => n && { v: n.v, id: v.book.v === n.v && n !== v.book ? n.v + 'b' : n.v, l: t(n.l), r: t(n.r), o: n }; return [zB('সিরিয়াল', t(v.book), { name: (n) => n.v + 'টা', c: (n) => v.R ? 'ok' : n.v === v.after?.v ? 'on' : n.v === v.cancel ? 'no' : '' })]; } });
R('array-to-bst', { t: 'ক্যুইজে কম প্রশ্নে উত্তর ধরা', s: '🤔 “মনে মনে একটা বয়স ভাবো।” সবচেয়ে কম প্রশ্নে ধরতে হলে প্রতিবার **মাঝখানের** সংখ্যা দিয়ে জিজ্ঞেস করো। সেই প্রশ্নের tree টাই বানাচ্ছি।', u: 'সাজানো ডেটা থেকে দ্রুত index বানানো, ডাক্তারি প্রশ্নের decision tree, সাপোর্ট বটের মেনু।',
  d: `const ages = [5, 10, 15, 20, 25, 30, 35];`,
  c: `const asked = [];
function makeQuiz(ages, lo = 0, hi = ages.length - 1) {
  if (lo > hi) return null;
  const mid = (lo + hi) >> 1;
  const q = { v: ages[mid], l: null, r: null };
  asked.push(q.v); //@ {ages.slice(lo, hi + 1)} এর মাঝে **{q.v}**। প্রশ্ন: “{q.v} এর চেয়ে বড়?”
  q.l = makeQuiz(ages, lo, mid - 1); // না → বামে
  q.r = makeQuiz(ages, mid + 1, hi); // হ্যাঁ → ডানে
  return q;
}
const levels = (n) => n ? 1 + Math.max(levels(n.l), levels(n.r)) : 0;
levels(makeQuiz(ages)); //@ {ages.length}টা বয়স, কিন্তু সর্বোচ্চ **{R}**টা প্রশ্নেই ধরা পড়বে! 🎯`,
  v: (v) => { const A = v.ages, on = v.asked || [], mk = (l, h) => { if (l > h) return null; const m = (l + h) >> 1; return on.includes(A[m]) ? { v: A[m], l: mk(l, m - 1), r: mk(m + 1, h) } : null; }; return [zA('বয়স', A, { c: (i, x) => x === on.at(-1) && !v.R ? 'on' : on.includes(x) ? 'ok' : '', win: !v.R && v.lo <= v.hi ? [v.lo, v.hi] : null }), zB('প্রশ্নের tree', mk(0, A.length - 1), { c: (n) => n.v === on.at(-1) && !v.R ? 'on' : 'ok' })]; } });
