/* বাস্তবে: চ্যাপ্টার ১–৭ */
R('two-sum-slow', { t: 'লিফটে ঠিক ১০০ কেজি', s: '🛗 মাল তোলার লিফটে একবারে **দুইটা** বাক্স যায়, আর ওজন হতে হবে **ঠিক ১০০ কেজি**। কোন দুইটা?', u: 'তালিকা ছোট (১০–২০টা) হলে এটাই যথেষ্ট, সবচেয়ে সহজে পড়া যায়। হাজার হাজার হলে Map লাগবে।',
  d: `const boxes = [35, 60, 25, 45, 40]; // কেজি
const limit = 100;`,
  c: `function pickTwoBoxes(boxes, limit) {
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const weight = boxes[i] + boxes[j]; //@ {boxes[i]} + {boxes[j]} = **{weight}** কেজি
      if (weight === limit) return [boxes[i], boxes[j]]; //@ ঠিক {limit}! এই দুইটাই লিফটে তোলো। ✅
    }
  }
  return null;
}
pickTwoBoxes(boxes, limit); //@ লিফটে উঠলো: **{R}**`,
  v: (v) => [zA('📦 বাক্স (কেজি)', v.boxes, { c: { [v.weight === v.limit ? 'ok' : 'on']: [v.i, v.j] } }), v.weight && zT(`মোট ${v.weight} / ${v.limit}`, v.weight === v.limit ? 'good' : 'say')] });
R('two-sum', { t: 'ভাউচারের পুরো টাকা খরচ', s: '🎁 তোমার কাছে ৳১০০ এর ভাউচার, ফেরত পাওয়া যায় না। দোকানের **কোন দুইটা পণ্য** কিনলে ঠিক ১০০ টাকা হবে?', u: 'ই-কমার্সে “এই দুইটা একসাথে নাও”, পেমেন্ট মেলানো, বাজেট মেলানো।',
  d: `const products = [
  { name: "কলম", price: 15 },
  { name: "চকলেট", price: 40 },
  { name: "ডায়েরি", price: 75 },
  { name: "মগ", price: 60 },
];
const voucher = 100;`,
  c: `function spendVoucher(products, voucher) {
  const seen = new Map(); // দাম → পণ্যের নাম
  for (const p of products) {
    const need = voucher - p.price; //@ {p.name} ৳{p.price}। সাথে দরকার ঠিক **৳{need}** এর কিছু।
    if (seen.has(need)) return [seen.get(need), p.name]; //@ ৳{need} আগেই দেখেছি: **{seen.get(need)}**! 🎉
    seen.set(p.price, p.name); //@ পাইনি। {p.name} কে খাতায় লিখে রাখি।
  }
  return null;
}
spendVoucher(products, voucher); //@ কার্টে গেলো: **{R}**। পুরো ভাউচার খরচ!`,
  v: (v) => [zA('🛍️ পণ্য', v.products.map((p) => p.name), { il: v.products.map((p) => '৳' + p.price), c: (i, n) => n === v.p?.name ? 'on' : v.seen?.has(v.need) && v.seen.get(v.need) === n ? 'ok' : '' }), zM('খাতা: দাম → নাম', v.seen, { ok: v.need })], w: 'need' });
R('big-race', { t: 'সার্চ কত দ্রুত হবে?', s: '🔎 তোমার অ্যাপে ইউজার বাড়ছে। সার্চ **১০০ms** এর বেশি নিলে মানুষ বিরক্ত হয়। কোন পদ্ধতি টিকবে, আগেই হিসাব করো।', u: 'কোড লেখার আগে “ডেটা ১০০ গুণ হলে কী হবে?” ভাবা। ইন্টারভিউতেও প্রথমে এটাই বলো।',
  d: `const users = 64;
const msPerStep = 1; // প্রতি ধাপে সময়
const budget = 100;  // সর্বোচ্চ ms`,
  c: `function safeMethods(users, msPerStep, budget) {
  const steps = {
    "Map.get": 1,
    "Binary Search": Math.ceil(Math.log2(users)),
    "filter()": users,
    "দুই লুপ": users * users,
  };
  const ok = [];
  for (const name in steps) {
    const ms = steps[name] * msPerStep; //@ {name}: {steps[name]} ধাপ = **{ms}ms**
    if (ms <= budget) ok.push(name); //@ {budget}ms এর মধ্যে, **চলবে**। ✅
  }
  return ok;
}
safeMethods(users, msPerStep, budget); //@ নিরাপদ: **{R}**। users বাড়িয়ে (যেমন 5000) আবার চালাও!`,
  v: (v) => { const s = v.steps || {}, k = Object.keys(s); return [zA('কত ms লাগে', k.map((n) => s[n] * v.msPerStep), { bars: 1, il: k, cw: 130, c: (i) => k[i] === v.name ? 'on' : v.ok?.includes(k[i]) ? 'ok' : k.indexOf(v.name) > i ? 'no' : '' })]; } });
R('sum-n', { t: 'কার্টের ব্যাজ আর মোট দাম', s: '🛒 কার্টের উপর ছোট সংখ্যাটা (কয়টা জিনিস) `length` দেখেই বলা যায়, **O(1)**। কিন্তু মোট দাম জানতে **প্রতিটা** জিনিস দেখতে হয়, **O(n)**।', u: 'চেকআউট পেজ, খরচের অ্যাপ, রিপোর্টের মোট।',
  d: `const cart = [
  { name: "চাল", price: 70, qty: 2 },
  { name: "ডিম", price: 12, qty: 6 },
  { name: "দুধ", price: 90, qty: 1 },
];`,
  c: `function cartSummary(cart) {
  const badge = cart.length; //@ ব্যাজ: এক পলকে **{badge}**। জিনিস ১০০০ হলেও এক ধাপ।
  let total = 0;
  for (const item of cart) {
    total += item.price * item.qty; //@ {item.name}: {item.price} × {item.qty}। মোট এখন **৳{total}**
  }
  return { badge, total };
}
cartSummary(cart); //@ 🛒 {R.badge} টা জিনিস, মোট **৳{R.total}**`,
  v: (v) => [zA('কার্ট', v.cart.map((x) => x.name), { il: v.cart.map((x) => `৳${x.price}×${x.qty}`), cw: 100, c: (i) => v.cart[i] === v.item ? 'on' : v.cart.indexOf(v.item) > i ? 'ok' : '' }), zT(`🛒 ${v.badge ?? '?'}    মোট ৳${v.total ?? 0}`, 'good', 24)] });
R('dup-slow', { t: 'একই নম্বরে দুই অ্যাকাউন্ট?', s: '📱 নতুন তালিকায় কেউ একই ফোন নম্বর **দুইবার** দিয়েছে কি না, প্রতিটা নম্বর বাকি সবার সাথে মিলিয়ে দেখছি।', u: 'ছোট ফর্মের validation (৫–১০টা ঘর)। বড় তালিকায় `Set` দিয়ে O(n) করো।',
  d: `const signups = [
  { name: "রিমি", phone: "019-11" },
  { name: "সাদ", phone: "014-22" },
  { name: "নীলা", phone: "019-33" },
  { name: "তুহিন", phone: "014-22" },
];`,
  c: `function findSamePhone(signups) {
  for (let i = 0; i < signups.length; i++) {
    for (let j = i + 1; j < signups.length; j++) {
      const same = signups[i].phone === signups[j].phone; //@ {signups[i].name} আর {signups[j].name}: নম্বর কি এক?
      if (same) return signups[i].name + " ও " + signups[j].name; //@ এক! দুজনের নম্বর **{signups[i].phone}**। ⚠️
    }
  }
  return "সব আলাদা";
}
findSamePhone(signups); //@ Alert গেলো: **{R}**`,
  v: (v) => [zA('নতুন সাইনআপ', v.signups.map((x) => x.name), { il: v.signups.map((x) => x.phone), cw: 110, c: { [v.same ? 'no' : 'on']: [v.i, v.j] } })] });
R('halving', { t: 'টুর্নামেন্টে কয় রাউন্ড?', s: '🏸 ১৬ জন খেলোয়াড়, হারলেই বিদায়। প্রতি রাউন্ডে **অর্ধেক** বাদ। কয়দিনের মাঠ ভাড়া নিতে হবে?', u: 'নকআউট টুর্নামেন্ট, binary search কতবার চলবে, tree এর height।',
  d: `const players = 16;`,
  c: `function roundsNeeded(players) {
  let rounds = 0; //@ শুরুতে **{players}** জন।
  while (players > 1) {
    players = Math.ceil(players / 2); // জিতলে পরের রাউন্ড
    rounds++; //@ রাউন্ড {rounds} শেষ, টিকে আছে **{players}** জন।
  }
  return rounds;
}
roundsNeeded(players); //@ 🏆 চ্যাম্পিয়ন! মাঠ লাগবে **{R}** দিন।`,
  v: (v) => [zA('মাঠে আছে', Array(Math.min(32, v.players)).fill('🏸'), { c: () => v.players === 1 ? 'ok' : 'a' }), zT(`রাউন্ড: ${v.rounds ?? 0}`)] });
R('array-insert', { t: 'Playlist এ “এর পরে চালাও”', s: '🎵 গান চলছে, তুমি একটা গানে **Play next** চাপলে। সেটা বসবে এখনকার গানের ঠিক পরে, বাকিরা **এক ঘর করে সরে** যাবে।', u: 'Kanban বোর্ডে কার্ড ঢোকানো, টেক্সট এডিটরে অক্ষর বসানো।',
  d: `const playlist = ["গান ১", "গান ২", "গান ৩", "গান ৪"];
const playing = 1; // এখন চলছে index 1
const song = "নতুন";`,
  c: `function playNext(playlist, playing, song) {
  const list = [...playlist, null]; //@ শেষে একটা **খালি ঘর** বানালাম।
  for (let i = list.length - 1; i > playing + 1; i--) {
    list[i] = list[i - 1]; list[i - 1] = null; //@ **{list[i]}** এক ঘর ডানে সরলো।
  }
  list[playing + 1] = song; //@ ফাঁকা জায়গায় **{song}** বসলো।
  return list;
}
playNext(playlist, playing, song); //@ এখনকার গান শেষ হলেই বাজবে **{song}**। 🎶`,
  v: (v) => { let z = 0; const l = v.list || v.playlist; return [zA('▶ Playlist', l.map((x) => x ?? ''), { keys: l.map((x) => x ?? 'e' + z++), p: { চলছে: v.playing }, c: (i, x) => x === v.song ? 'ok' : x === '' ? 'ghost' : i === v.playing ? 'on' : '' })]; } });
R('move-zeroes', { t: 'স্টক শেষ হলে নিচে পাঠাও', s: '🏪 দোকানের পেজে যেগুলোর **স্টক নেই** সেগুলো সবার শেষে যাবে, কিন্তু বাকিদের ক্রম **একই** থাকবে।', u: 'অফলাইন বন্ধুদের নিচে দেখানো, শেষ করা todo নিচে পাঠানো।',
  d: `const items = [
  { name: "জুতা", stock: 3 },
  { name: "ব্যাগ", stock: 0 },
  { name: "ঘড়ি", stock: 5 },
  { name: "টুপি", stock: 0 },
  { name: "শার্ট", stock: 2 },
];`,
  c: `function soldOutLast(items) {
  let write = 0; // পরের ভালো পণ্য কোথায় বসবে
  for (let read = 0; read < items.length; read++) {
    if (items[read].stock === 0) continue; //@ {items[read].name}: স্টক নেই, আপাতত **টপকে যাই**।
    [items[write], items[read]] = [items[read], items[write]];
    write++; //@ {items[write - 1].name} এর স্টক আছে, সামনে বসলো।
  }
  return items.map((x) => x.name);
}
soldOutLast(items); //@ স্টক শেষ হওয়াগুলো এখন **একদম শেষে**।`,
  v: (v) => [zA('দোকানের পেজ', v.items.map((x) => x.name), { keys: v.items.map((x) => x.name), il: v.items.map((x) => x.stock ? x.stock + 'টা' : 'শেষ'), p: { read: v.read < v.items.length ? v.read : null, write: v.write < v.items.length ? v.write : null }, c: (i) => !v.items[i].stock ? 'no' : i < v.write ? 'ok' : '' })] });
R('anagram', { t: 'অর্ডার আর প্যাকেট কি এক?', s: '📦 প্যাকেট পাঠানোর আগে মেলাতে হবে: অর্ডারে যা আছে, বাক্সে **ঠিক তাই** আছে তো? সাজানোর ক্রম আলাদা হলে সমস্যা নেই।', u: 'গুদামের প্যাকিং check, দুই কার্ট এক কি না, পরীক্ষার উত্তর মেলানো।',
  d: `const order = ["🍎", "🥛", "🍎", "🍞"];
const packed = ["🍞", "🍎", "🥛", "🍎"];`,
  c: `function sameItems(order, packed) {
  if (order.length !== packed.length) return false;
  const count = {};
  for (const x of order) {
    count[x] = (count[x] || 0) + 1; //@ অর্ডারে {x}: দরকার **{count[x]}**টা
  }
  for (const x of packed) {
    if (!count[x]) return false; //@ {x} অর্ডারে নেই বা বেশি আছে! প্যাকেট ভুল। ❌
    count[x]--; //@ বাক্সে {x} পেলাম, আর দরকার **{count[x]}**টা
  }
  return true;
}
sameItems(order, packed); //@ প্যাকেট ঠিক আছে? **{R}**`,
  v: (v) => [Row(zA('🧾 অর্ডার', v.order, {}), zA('📦 বাক্স', v.packed, {})), zM('আর কয়টা দরকার', v.count, { on: v.x, ok: (k, n) => n === 0 })] });
R('max-profit', { t: 'পুরোনো ফোন কখন কিনবে, কখন বেচবে', s: '📱 তুমি পুরোনো ফোন কিনে পরে বেচো। গত সপ্তাহের দাম দেখে বের করো: **একবার কিনে একবার বেচলে** সবচেয়ে বেশি কত লাভ হতো?', u: 'শেয়ার বা সোনার দামের বিশ্লেষণ, গেমের বাজার।',
  d: `const prices = [
  { day: "শনি", tk: 70 }, { day: "রবি", tk: 40 },
  { day: "সোম", tk: 55 }, { day: "মঙ্গল", tk: 35 },
  { day: "বুধ", tk: 80 }, { day: "বৃহঃ", tk: 60 },
];`,
  c: `function bestDeal(prices) {
  let low = prices[0], best = { profit: 0 };
  for (const p of prices) {
    if (p.tk < low.tk) low = p; //@ {p.day} তে মাত্র {p.tk}! কেনার জন্য **সবচেয়ে সস্তা দিন**।
    const profit = p.tk - low.tk; //@ {p.day} তে বেচলে লাভ {p.tk} − {low.tk} = **{profit}**
    if (profit > best.profit) best = { buy: low.day, sell: p.day, profit }; //@ নতুন রেকর্ড! {low.day} তে কিনে {p.day} তে বেচা।
  }
  return best;
}
bestDeal(prices); //@ {R.buy} তে কেনো, {R.sell} তে বেচো, লাভ **{R.profit}**`,
  v: (v) => [zA('দাম', v.prices.map((p) => p.tk), { bars: 1, il: v.prices.map((p) => p.day), c: (i) => v.prices[i] === v.low ? 'ok' : v.prices[i] === v.p ? 'on' : v.prices[i].day === v.best?.sell ? 'a' : '' }), zT(`সেরা লাভ: ${v.best?.profit ?? 0}`, 'good')] });
R('kadane', { t: 'দোকানের সেরা সময়টা কবে ছিল?', s: '🏬 প্রতিদিনের লাভ-লোকসান লেখা আছে। **টানা কোন কয়দিন** মিলে সবচেয়ে বেশি লাভ হয়েছিল? ওই সময়ের অফারটাই আবার দিতে চাই।', u: 'বিজ্ঞাপনের সেরা সময়কাল, খেলোয়াড়ের ফর্ম, ওয়েবসাইটের ট্রাফিক।',
  d: `const daily = [-3, 5, -2, 6, -8, 4]; // হাজার টাকা`,
  c: `function bestPeriod(daily) {
  let sum = 0, start = 0, best = { total: -Infinity };
  for (let day = 0; day < daily.length; day++) {
    if (sum < 0) { sum = 0; start = day; } // লোকসানের বোঝা ফেলে দাও
    sum += daily[day]; //@ দিন {start + 1} থেকে {day + 1}: মোট **{sum}** হাজার
    if (sum > best.total) best = { from: start, to: day, total: sum }; //@ এ পর্যন্ত **সেরা সময়**!
  }
  return best;
}
bestPeriod(daily); //@ দিন {R.from + 1} থেকে {R.to + 1}, মোট লাভ **{R.total}** হাজার`,
  v: (v) => [zA('লাভ-লোকসান', v.daily, { il: v.daily.map((_, i) => 'দিন ' + bn(i + 1)), win: v.R ? [v.R.from, v.R.to] : v.day !== undefined ? [v.start, v.day] : null, c: (i, x) => v.best && i >= v.best.from && i <= v.best.to ? 'ok' : x < 0 ? 'no' : '' }), zT(`চলমান ${v.sum ?? 0}   সেরা ${v.best && isFinite(v.best.total) ? v.best.total : '–'}`)] });
R('spiral', { t: 'রোবট ঝাড়ুদারের পথ', s: '🤖 রোবট ঝাড়ু দেয়াল ঘেঁষে ঘুরতে ঘুরতে **ভেতরের দিকে** আসে, যাতে কোনো ঘর বাদ না যায়, আবার দুইবারও না যায়।', u: 'রোবট ভ্যাকুয়াম, ঘাস কাটার মেশিন, LED বোর্ডের ঘূর্ণি এফেক্ট।',
  d: `const room = [
  ["দরজা", "খাট", "টেবিল"],
  ["সোফা", "টিভি", "চেয়ার"],
  ["আলনা", "গাছ", "জানালা"],
];`,
  c: `function cleanPath(room) {
  const path = [];
  let top = 0, bottom = room.length - 1, left = 0, right = room[0].length - 1;
  const go = (r, c) => {
    path.push(room[r][c]); //@ **{room[r][c]}** এর জায়গা পরিষ্কার
  };
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) go(top, c); // ডানে
    top++;
    for (let r = top; r <= bottom; r++) go(r, right); // নিচে
    right--;
    if (top <= bottom) for (let c = right; c >= left; c--) go(bottom, c); // বামে
    bottom--;
    if (left <= right) for (let r = bottom; r >= top; r--) go(r, left); // উপরে
    left++;
  }
  return path;
}
cleanPath(room); //@ পুরো ঘর পরিষ্কার! মোট **{R.length}** জায়গা। ✨`,
  v: (v) => { const p = v.path || []; return [Grid('ঘর', v.room, { label: '🏠 ঘর', cell: 92, c: (r, c, x) => x === p.at(-1) ? 'on' : p.includes(x) ? 'ok' : '' })]; } });
R('hash-buckets', { t: 'পার্সেলের লকার', s: '🗄️ অফিসে ৫টা লকার। কার পার্সেল কোন লকারে, সেটা **নাম থেকেই হিসাব** করে বের হয়। তাই খুঁজতে সব লকার খুলতে হয় না।', u: 'JavaScript এর `Map` আর object, ডেটাবেসের index, ক্যাশ সার্ভার ভাগ করা।',
  d: `const parcels = [["Rimi", "বই"], ["Saad", "জুতা"], ["Nila", "ঘড়ি"], ["Tuhin", "ব্যাগ"]];
const who = "Nila";`,
  c: `function lockerService(parcels, who) {
  const lockers = [[], [], [], [], []];
  const hash = (name) => {
    let sum = 0;
    for (const ch of name) sum += ch.charCodeAt(0);
    return sum % lockers.length;
  };
  for (const [name, item] of parcels) {
    const no = hash(name); //@ {name} → হিসাব করে পেলাম লকার **{no}**
    lockers[no].push({ name, item }); //@ {item} রাখলাম লকার {no} তে।
  }
  const at = hash(who); //@ {who} এসেছে। আবার একই হিসাব: লকার **{at}**
  return lockers[at].find((x) => x.name === who)?.item;
}
lockerService(parcels, who); //@ সোজা ওই লকার খুলে দিলাম: **{R}**। বাকিগুলো দেখতেই হলো না!`,
  v: (v) => [Row(...(v.lockers || [[], [], [], [], []]).map((l, i) => zS('লকার ' + i, l.map((x) => x.name), { cap: 3, w: 82, c: () => i === v.at ? 'ok' : i === v.no ? 'on' : '' })))], w: 'no at' });
R('contains-dup', { t: 'একই টিকিট দুইবার?', s: '🎫 কনসার্টের গেটে স্ক্যান হচ্ছে। কেউ যদি **ব্যবহার করা টিকিটের কপি** নিয়ে আসে, সাথে সাথে ধরতে হবে।', u: 'কুপন একবারই চলবে, পেমেন্ট দুইবার কাটা ঠেকানো, একই মেসেজ দুইবার না দেখানো।',
  d: `const scans = ["T-101", "T-205", "T-330", "T-205", "T-412"];`,
  c: `function checkGate(scans) {
  const used = new Set(), rejected = [];
  for (const ticket of scans) {
    if (used.has(ticket)) {
      rejected.push(ticket); //@ 🚨 **{ticket}** তো আগেই ঢুকেছে! আটকাও।
    } else {
      used.add(ticket); //@ {ticket} নতুন, ঢুকতে দাও। ✅
    }
  }
  return rejected;
}
checkGate(scans); //@ আটকানো টিকিট: **{R}**`,
  v: (v) => [zA('গেটে লাইন', v.scans, { keys: v.scans.map((_, i) => i), c: (i, x) => v.rejected?.includes(x) ? 'no' : x === v.ticket ? 'on' : v.used?.has(x) ? 'ok' : '' }), zM('ভেতরে ঢুকেছে (Set)', v.used, { ok: () => true }), v.rejected?.length ? zM('আটকানো', v.rejected.map((x) => [x]), { no: () => true }) : null] });
R('first-uniq', { t: 'প্রথম যে একবারই কিনেছে', s: '🛒 আজকের অর্ডারের তালিকা। যারা **একবারই** কিনেছে তাদের মধ্যে প্রথমজনকে “আবার এসো” কুপন পাঠাবো।', u: 'একবার আসা ভিজিটর খোঁজা, লগে একবারই ঘটা error খোঁজা।',
  d: `const orders = ["রিমি", "সাদ", "রিমি", "নীলা", "সাদ", "তুহিন"];`,
  c: `function firstOneTimeBuyer(orders) {
  const count = new Map();
  for (const name of orders) {
    count.set(name, (count.get(name) || 0) + 1); //@ {name} কিনেছে **{count.get(name)}** বার
  }
  for (const name of orders) {
    const times = count.get(name); //@ শুরু থেকে দেখি: {name} → {times} বার
    if (times === 1) return name; //@ মাত্র একবার! কুপন যাবে **{name}** এর কাছে। 🎟️
  }
  return null;
}
firstOneTimeBuyer(orders);`,
  v: (v) => [zA('আজকের অর্ডার', v.orders, { c: (i, x) => x === v.R ? 'ok' : x === v.name ? 'on' : '' }), zM('কে কয়বার', v.count, { ok: v.R, on: v.name })] });
R('group-anagrams', { t: 'গ্যালারিতে ছবি তারিখ ধরে', s: '🖼️ ফোনের গ্যালারি ছবিগুলোকে **একই তারিখের** নিচে জড়ো করে দেখায়। তারিখটাই হলো **key**, একই key মানে একই দল।', u: 'খরচ ক্যাটাগরি ধরে, চ্যাট দিন ধরে, contact প্রথম অক্ষর ধরে ভাগ করা।',
  d: `const photos = [
  { file: "cat", date: "১ মে" },
  { file: "sea", date: "২ মে" },
  { file: "dog", date: "১ মে" },
  { file: "cake", date: "৩ মে" },
  { file: "boat", date: "২ মে" },
];`,
  c: `function groupByDate(photos) {
  const albums = new Map();
  for (const photo of photos) {
    const key = photo.date; //@ {photo.file} তোলা হয়েছে **{key}**
    if (!albums.has(key)) albums.set(key, []); //@ {key} এর অ্যালবাম নেই, নতুন বানাই।
    albums.get(key).push(photo.file); //@ {photo.file} ঢুকলো **{key}** এর অ্যালবামে।
  }
  return albums;
}
groupByDate(photos); //@ মোট **{R.size}** টা অ্যালবাম তৈরি।`,
  v: (v) => [zA('ছবি', v.photos.map((p) => p.file), { il: v.photos.map((p) => p.date), c: (i) => v.photos[i] === v.photo ? 'on' : v.photos.indexOf(v.photo) > i ? 'dim' : '' }), v.albums?.size ? Row(...[...v.albums].map(([d, f]) => zS('📅 ' + d, f, { cap: 3, w: 92, c: () => d === v.key ? 'on' : 'ok' }))) : null] });
R('longest-consecutive', { t: 'টানা কতদিন পড়েছ? (streak)', s: '🔥 ভাষা শেখার অ্যাপে “৪ দিনের streak!” দেখায়। তারিখগুলো এলোমেলো আসে, সবচেয়ে লম্বা **টানা দিনের** সারিটা বের করতে হবে।', u: 'অভ্যাসের অ্যাপ, হাজিরা, GitHub এর টানা commit।',
  d: `const days = [12, 5, 3, 13, 4, 20, 6]; // যেসব তারিখে পড়েছ`,
  c: `function longestStreak(days) {
  const set = new Set(days);
  let best = 0;
  for (const day of set) {
    if (set.has(day - 1)) continue; //@ {day} এর আগের দিনও পড়েছ, তাই এটা **শুরু না**। বাদ।
    let len = 1; //@ {day} একটা streak এর **শুরু**!
    while (set.has(day + len)) {
      len++; //@ {day + len - 1} তারিখেও পড়েছ: টানা **{len}** দিন 🔥
    }
    best = Math.max(best, len);
  }
  return best;
}
longestStreak(days); //@ সবচেয়ে লম্বা streak: **{R}** দিন! 🏅`,
  v: (v) => { const hi = Math.max(...v.days); const m = []; for (let r = 0; r * 7 < Math.min(hi, 35); r++) m.push(Array.from({ length: 7 }, (_, c) => r * 7 + c + 1)); return [Grid('cal', m, { label: '📅 ক্যালেন্ডার', c: (r, c, d) => !v.days.includes(d) ? 'dim' : v.day !== undefined && d >= v.day && d < v.day + (v.set?.has(v.day - 1) ? 1 : v.len || 1) ? 'on' : 'ok' }), zT(`সেরা: ${v.best ?? 0} দিন`, 'good')]; } });
R('two-sum-sorted', { t: 'বাজেটের সবচেয়ে কাছে দুই খাবার', s: '🍔 মেনু দাম অনুযায়ী সাজানো। ৳২০০ বাজেটে একটা খাবার আর একটা পানীয়, মানে **দুইটা জিনিস**, বাজেট না ছাড়িয়ে যত কাছে যাওয়া যায়।', u: 'ফ্লাইটের যাওয়া-আসার জোড়া, EMI প্ল্যান, ভাগাভাগি করে উপহার।',
  d: `const menu = [30, 50, 80, 120, 160, 190]; // সাজানো দাম
const budget = 200;`,
  c: `function bestPair(menu, budget) {
  let left = 0, right = menu.length - 1, best = { total: 0 };
  while (left < right) {
    const total = menu[left] + menu[right]; //@ {menu[left]} + {menu[right]} = **{total}**
    if (total > budget) {
      right--; //@ বাজেট ছাড়িয়ে গেছে! দামিটা **ছেড়ে** একটু কমটা ধরি।
    } else {
      if (total > best.total) best = { pair: [menu[left], menu[right]], total }; //@ এ পর্যন্ত সেরা জোড়া! ✅
      left++; //@ বাজেট বাকি আছে, সস্তাটার বদলে **একটু দামি** নিই।
    }
  }
  return best;
}
bestPair(menu, budget); //@ নাও **{R.pair}**, মোট ৳{R.total}`,
  v: (v) => [zA('মেনু (৳)', v.menu, { p: { left: v.left, right: v.right }, c: (i, x) => i === v.left || i === v.right ? 'on' : v.best?.pair?.includes(x) ? 'ok' : i < v.left || i > v.right ? 'dim' : '' }), zT(`সেরা ৳${v.best?.total ?? 0} / ৳${v.budget}`, 'good')] });
R('palindrome', { t: 'লাকি নম্বর প্লেট', s: '🚗 গাড়ির নম্বর সামনে-পেছনে **একই রকম** হলে সেটা “লাকি নম্বর”, দাম বেশি। হাইফেন আর ফাঁকা গোনায় ধরা হয় না।', u: 'VIP ফোন নম্বর বাছাই, লেখা পরিষ্কার করে তুলনা, DNA র কিছু অংশ খোঁজা।',
  d: `const plate = "12-3 321";`,
  c: `function isLucky(plate) {
  const digits = [...plate].filter((ch) => ch >= "0" && ch <= "9"); //@ শুধু সংখ্যা রাখলাম: {digits.join("")}
  let left = 0, right = digits.length - 1;
  while (left < right) {
    if (digits[left] !== digits[right]) return false; //@ {digits[left]} আর {digits[right]} মিললো না। সাধারণ নম্বর।
    left++; right--; //@ দুই পাশ মিলেছে, আরেকটু ভেতরে যাই।
  }
  return true;
}
isLucky(plate); //@ লাকি নম্বর? **{R}** {R ? "🍀" : ""}`,
  v: (v) => [zA('🚗 ' + v.plate, v.digits, { p: { left: v.left, right: v.right }, c: (i, x) => { const r = v.right ?? 99, l = v.left ?? -1; return v.R === true || i < l || i > r ? 'ok' : i === l || i === r ? (v.digits[l] === v.digits[r] ? 'on' : 'no') : ''; } })] });
R('three-sum', { t: 'হিসাব মেলে না কেন?', s: '🧾 ক্যাশবাক্সের খাতায় যোগ-বিয়োগ লেখা। ক্যাশিয়ার বললো, “**তিনটা এন্ট্রি** মিলে কাটাকাটি হয়ে শূন্য, ওগুলো বাদ দাও।” কোন তিনটা?', u: 'ব্যাংকের লেনদেন মেলানো, রসায়নে চার্জের সমতা, তিনজনের দল বানানো।',
  d: `const entries = [50, -20, 10, -30, -60, 20]; // + জমা, − খরচ`,
  c: `function findCancelling(entries) {
  const a = [...entries].sort((x, y) => x - y); //@ আগে ছোট থেকে বড় সাজালাম।
  const found = [];
  for (let i = 0; i < a.length - 2; i++) {
    if (i && a[i] === a[i - 1]) continue;
    let l = i + 1, r = a.length - 1;
    while (l < r) {
      const sum = a[i] + a[l] + a[r]; //@ {a[i]} ধরে রেখে: {a[i]} + {a[l]} + {a[r]} = **{sum}**
      if (sum < 0) l++;
      else if (sum > 0) r--;
      else {
        found.push([a[i], a[l], a[r]]); //@ শূন্য! এই তিনটা কাটাকাটি। ✅
        l++; r--;
        while (l < r && a[l] === a[l - 1]) l++;
      }
    }
  }
  return found;
}
findCancelling(entries); //@ পেলাম **{R.length}** টা দল`,
  v: (v) => [zA('লেনদেন', v.a || v.entries, { p: { i: v.i, l: v.l, r: v.r }, c: { [v.sum === 0 ? 'ok' : 'on']: [v.i, v.l, v.r] } }), zM('কাটাকাটি হয়', (v.found || []).map((x) => [show(x)]), { ok: () => true })] });
R('max-area', { t: 'সবচেয়ে বড় ব্যানার কোথায়?', s: '🪧 রাস্তায় নানা উচ্চতার খুঁটি। **দুই খুঁটির মাঝে** ব্যানার টাঙাবে, ব্যানারের উচ্চতা হবে **খাটো** খুঁটিটার সমান। কোন দুই খুঁটিতে সবচেয়ে বড় ব্যানার ধরে?', u: 'পর্দা টাঙানো, পানির ট্যাংক, সোলার প্যানেলের জায়গা।',
  d: `const poles = [2, 7, 4, 3, 6, 5]; // খুঁটির উচ্চতা (মিটার)`,
  c: `function biggestBanner(poles) {
  let l = 0, r = poles.length - 1, best = { area: 0 };
  while (l < r) {
    const area = (r - l) * Math.min(poles[l], poles[r]); //@ চওড়া {r - l} × উঁচু {Math.min(poles[l], poles[r])} = **{area}** বর্গমিটার
    if (area > best.area) best = { left: l, right: r, area }; //@ এ পর্যন্ত **সবচেয়ে বড়**!
    if (poles[l] < poles[r]) l++; //@ বাম খুঁটিটা খাটো ছিল, ওটাই আটকে দিচ্ছিল। পরেরটা দেখি।
    else r--; //@ ডান খুঁটিটা খাটো ছিল, ওটা ছেড়ে দিই।
  }
  return best;
}
biggestBanner(poles); //@ খুঁটি {R.left} আর {R.right} এ ব্যানার, **{R.area}** বর্গমিটার`,
  v: (v) => [zA('খুঁটি', v.poles, { bars: 1, p: { l: v.l, r: v.r }, c: (i) => i === v.l || i === v.r ? 'on' : i === v.best?.left || i === v.best?.right ? 'ok' : '' }), zT(`সেরা: ${v.best?.area ?? 0} বর্গমিটার`, 'good')] });
R('merge-two', { t: 'ফোন আর ল্যাপটপের চ্যাট এক করা', s: '💬 অফলাইনে ফোনে কিছু মেসেজ লিখেছ, ল্যাপটপে কিছু। ইন্টারনেট এলে দুই তালিকা মিলে **সময় অনুযায়ী** এক হবে।', u: 'অফলাইন sync, দুই ক্যালেন্ডার একসাথে, merge sort এর ভেতরের কাজ।',
  d: `const phone = [{ t: 9, text: "হাই" }, { t: 12, text: "খেয়েছ?" }, { t: 15, text: "বাই" }];
const laptop = [{ t: 10, text: "হ্যালো" }, { t: 13, text: "হ্যাঁ" }];`,
  c: `function syncChats(phone, laptop) {
  const chat = [];
  let i = 0, j = 0;
  while (i < phone.length || j < laptop.length) {
    const takePhone = j === laptop.length || (i < phone.length && phone[i].t <= laptop[j].t);
    const msg = takePhone ? phone[i++] : laptop[j++];
    chat.push(msg); //@ আগে লেখা হয়েছে {takePhone ? "ফোনের" : "ল্যাপটপের"} **“{msg.text}”** ({msg.t}টা)
  }
  return chat.map((m) => m.text);
}
syncChats(phone, laptop); //@ দুই জায়গায় এখন একই চ্যাট! 🔄`,
  v: (v) => { const f = (l, a, i, c) => zA(l, a.map((m) => m.text), { il: a.map((m) => m.t + 'টা'), keys: a.map((m) => m.t), cw: 84, c: (q) => q < i ? 'dim' : q === i ? 'on' : c }); return [Row(f('📱 ফোন', v.phone, v.i ?? 0, 'a'), f('💻 ল্যাপটপ', v.laptop, v.j ?? 0, 'b')), zA('সবার চ্যাট', (v.chat || []).map((m) => m.text), { cw: 96, il: (v.chat || []).map((m) => m.t + 'টা'), c: () => 'ok' })]; } });
R('sort-colors', { t: 'সাপোর্ট টিকিট: জরুরি আগে', s: '🚨 হেল্পডেস্কে টিকিট আসে তিন রকম: **জরুরি, সাধারণ, পরে**। একবার চোখ বুলিয়েই তিন ভাগে সাজাতে হবে।', u: 'todo র priority, ডাকঘরের চিঠি তিন ঝুড়িতে, quick sort এর তিন ভাগ।',
  d: `const tickets = ["পরে", "জরুরি", "সাধারণ", "পরে", "জরুরি", "সাধারণ"];`,
  c: `function triage(tickets) {
  let low = 0, mid = 0, high = tickets.length - 1;
  const swap = (x, y) => { [tickets[x], tickets[y]] = [tickets[y], tickets[x]]; };
  while (mid <= high) {
    if (tickets[mid] === "জরুরি") {
      swap(low++, mid++); //@ জরুরি! **সামনে** পাঠালাম।
    } else if (tickets[mid] === "সাধারণ") {
      mid++; //@ সাধারণ, **মাঝেই** থাকুক।
    } else {
      swap(mid, high--); //@ পরে করলেও হবে, **পেছনে** পাঠালাম।
    }
  }
  return tickets;
}
triage(tickets); //@ টিম এখন উপর থেকে কাজ শুরু করতে পারে।`,
  v: (v) => [zA('টিকিট', v.tickets, { p: { low: v.low, mid: v.mid, high: v.high }, c: (i, x) => x === 'জরুরি' ? 'no' : x === 'সাধারণ' ? 'on' : 'a' })] });
R('trap-rain', { t: 'বৃষ্টির পর কোন রাস্তায় পানি?', s: '🌧️ রাস্তার উঁচু-নিচু মাপা আছে। ভারী বৃষ্টিতে **কোথায় কত পানি জমবে** জানলে আগেই পাম্প বসানো যায়।', u: 'শহরের ড্রেনেজ পরিকল্পনা, গেমে পানি ভরা, জমির ঢাল মাপা।',
  d: `const road = [3, 1, 2, 4, 0, 2]; // উচ্চতা (ফুট)`,
  c: `function floodMap(road) {
  const water = road.map(() => 0);
  let l = 0, r = road.length - 1, wallL = 0, wallR = 0;
  while (l < r) {
    if (road[l] < road[r]) {
      wallL = Math.max(wallL, road[l]);
      water[l] = wallL - road[l]; //@ জায়গা {l}: বামের দেয়াল {wallL}, রাস্তা {road[l]} → পানি **{water[l]}** ফুট
      l++;
    } else {
      wallR = Math.max(wallR, road[r]);
      water[r] = wallR - road[r]; //@ জায়গা {r}: ডানের দেয়াল {wallR}, রাস্তা {road[r]} → পানি **{water[r]}** ফুট
      r--;
    }
  }
  return water;
}
floodMap(road); //@ সবচেয়ে বেশি পানি যেখানে **{Math.max(...R)}** ফুট, পাম্প বসাও সেখানে।`,
  v: (v) => [zA('রাস্তা', v.road, { bars: 1, fill: v.water || [], p: { l: v.l, r: v.r }, c: { on: [v.l, v.r] } })] });
R('max-sum-k', { t: 'রেস্টুরেন্টের ব্যস্ততম ৩ ঘণ্টা', s: '🍽️ টানা কোন **৩ ঘণ্টায়** সবচেয়ে বেশি কাস্টমার আসে? ওই সময়ে বাড়তি লোক রাখবো।', u: 'শেষ ৭ দিনের গড়, সার্ভারের চাপ, বাসের ভিড়ের সময়।',
  d: `const customers = [4, 8, 15, 20, 9, 6, 12]; // প্রতি ঘণ্টায়
const openAt = 11, shift = 3;`,
  c: `function busiestHours(customers, openAt, shift) {
  let sum = 0, best = { total: 0 };
  for (let end = 0; end < customers.length; end++) {
    sum += customers[end];
    if (end >= shift) sum -= customers[end - shift]; // পুরোনো ঘণ্টা বাদ
    if (end < shift - 1) continue;
    const start = end - shift + 1; //@ {openAt + start}টা থেকে {openAt + end + 1}টা: **{sum}** জন
    if (sum > best.total) best = { from: openAt + start, total: sum }; //@ এ পর্যন্ত **সবচেয়ে ভিড়**!
  }
  return best;
}
busiestHours(customers, openAt, shift); //@ {R.from}টা থেকে {shift} ঘণ্টা বাড়তি লোক রাখো, আসে **{R.total}** জন`,
  v: (v) => [zA('কাস্টমার', v.customers, { bars: 1, il: v.customers.map((_, i) => v.openAt + i + 'টা'), win: v.end >= v.shift - 1 ? [Math.min(v.end, v.customers.length - 1) - v.shift + 1, Math.min(v.end, v.customers.length - 1)] : null, c: (i) => v.best?.from && i + v.openAt >= v.best.from && i + v.openAt < v.best.from + v.shift ? 'ok' : '' })] });
R('longest-unique', { t: 'একই শিল্পী ছাড়া কত গান?', s: '🎧 রেডিওতে একই শিল্পী ঘনঘন এলে একঘেয়ে লাগে। Playlist এর **সবচেয়ে লম্বা টানা অংশ** খোঁজো যেখানে কোনো শিল্পী **দুইবার নেই**।', u: 'বিজ্ঞাপন বারবার না দেখানো, পাসওয়ার্ডে রিপিট দেখা, সেশন বিশ্লেষণ।',
  d: `const artists = ["আয়েশা", "রাফি", "মিলা", "রাফি", "তপু", "আয়েশা", "মিলা"];`,
  c: `function bestStretch(artists) {
  const lastAt = new Map();
  let start = 0, best = [];
  for (let end = 0; end < artists.length; end++) {
    const who = artists[end];
    if (lastAt.get(who) >= start) start = lastAt.get(who) + 1; //@ **{who}** জানালায় আগেই আছে! শুরুটা তার পরে সরালাম।
    lastAt.set(who, end); //@ {who} ঢুকলো। এখন টানা **{end - start + 1}** গান।
    if (end - start + 1 > best.length) best = artists.slice(start, end + 1);
  }
  return best;
}
bestStretch(artists); //@ সেরা অংশ: **{R}**`,
  v: (v) => [zA('Playlist', v.artists, { win: v.end < v.artists.length ? [v.start, v.end] : null, cw: 88, p: { start: v.start, end: v.end < v.artists.length ? v.end : null }, c: { on: v.end } }), zT(`সবচেয়ে লম্বা: ${v.best?.length ?? 0} গান`, 'good')] });
R('char-replace', { t: 'Streak বাঁচানোর “ফ্রিজ”', s: '🧊 শেখার অ্যাপে মাঝে মাঝে মিস হলেও **২টা ফ্রিজ** দিয়ে streak বাঁচানো যায়। ফ্রিজ কাজে লাগিয়ে সবচেয়ে লম্বা streak কত হতে পারে?', u: 'হাজিরায় ছুটি মাফ, নেটওয়ার্কে কিছু ভুল মেনে নেওয়া, সেন্সরের ভুল ডেটা।',
  d: `const days = ["✅", "✅", "❌", "✅", "❌", "✅", "✅", "❌", "✅"];
const freezes = 2;`,
  c: `function streakWithFreeze(days, freezes) {
  let start = 0, missed = 0, best = 0;
  for (let end = 0; end < days.length; end++) {
    if (days[end] === "❌") missed++; //@ দিন {end + 1} মিস! ফ্রিজ লাগলো **{missed}**টা
    while (missed > freezes) {
      if (days[start] === "❌") missed--;
      start++; //@ ফ্রিজ শেষ! পেছন থেকে দিন {start} ছেড়ে দিলাম।
    }
    best = Math.max(best, end - start + 1); //@ এখন টানা **{end - start + 1}** দিন, রেকর্ড {best}
  }
  return best;
}
streakWithFreeze(days, freezes); //@ {freezes}টা ফ্রিজ দিয়ে সবচেয়ে লম্বা streak **{R}** দিন 🔥`,
  v: (v) => [zA('দিনগুলো', v.days, { win: v.end < v.days.length ? [v.start, v.end] : null, il: v.days.map((_, i) => bn(i + 1)), c: { on: v.end } }), zT(`🧊 ব্যবহার: ${v.missed ?? 0} / ${v.freezes}`)] });
R('min-subarray', { t: 'কত কম দিনে টার্গেট পূরণ?', s: '📈 সেলস টিম ৳৫০ হাজার বিক্রি করলে বোনাস পায়। ইতিহাসে **সবচেয়ে কম কয়দিনে** টানা এত বিক্রি হয়েছিল?', u: 'ডাউনলোডের সবচেয়ে দ্রুত সময়, ক্যালরি পোড়ানোর লক্ষ্য, ভোটের ঝড়।',
  d: `const sales = [10, 15, 5, 30, 25, 8]; // হাজার টাকা
const target = 50;`,
  c: `function fastestTarget(sales, target) {
  let start = 0, sum = 0, best = Infinity;
  for (let end = 0; end < sales.length; end++) {
    sum += sales[end]; //@ দিন {end + 1} যোগ: মোট **{sum}** হাজার
    while (sum >= target) {
      best = Math.min(best, end - start + 1); //@ টার্গেট পূরণ {end - start + 1} দিনে! আরও কমে হয়?
      sum -= sales[start++]; //@ শুরুর দিনটা ছাড়লাম, এখন {sum} হাজার।
    }
  }
  return best === Infinity ? 0 : best;
}
fastestTarget(sales, target); //@ সবচেয়ে দ্রুত **{R}** দিনে!`,
  v: (v) => [zA('বিক্রি', v.sales, { bars: 1, win: v.end < v.sales.length ? [v.start, v.end] : null, il: v.sales.map((_, i) => 'দিন ' + bn(i + 1)), c: (i) => i >= v.start && i <= v.end ? 'on' : '' }), zT(`যোগফল ${v.sum ?? 0} / ${v.target}`, v.sum >= v.target ? 'good' : 'say')] });
R('num-array', { t: '“এই তারিখ থেকে ওই তারিখ” কত পা?', s: '👟 ফিটনেস অ্যাপে তারিখ বাছলে সাথে সাথে মোট পা দেখায়। প্রতিবার যোগ না করে **আগেই জমা হিসাব** রেখে দেয়।', u: 'তারিখ ধরে আয়ের রিপোর্ট, মোবাইল ডেটা ব্যবহারের হিসাব, গ্রাফে অংশ বাছা।',
  d: `const steps = [4, 6, 3, 8, 5, 7, 2]; // হাজার পা, শনি থেকে শুক্র
const queries = [[1, 3], [0, 6], [4, 5]]; // কোন দিন থেকে কোন দিন`,
  c: `function stepReports(steps, queries) {
  const total = [0];
  for (const s of steps) {
    total.push(total.at(-1) + s); //@ এ পর্যন্ত জমা: **{total.at(-1)}** হাজার
  }
  const answers = [];
  for (const [from, to] of queries) {
    answers.push(total[to + 1] - total[from]); //@ দিন {from}–{to}: {total[to + 1]} − {total[from]} = **{answers.at(-1)}** হাজার। এক বিয়োগেই!
  }
  return answers;
}
stepReports(steps, queries); //@ তিনটা রিপোর্ট: **{R}**। আর কখনো পুরোটা যোগ করতে হবে না।`,
  v: (v) => [zA('প্রতিদিনের পা', v.steps, { il: ['শনি', 'রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র'].slice(0, v.steps.length).concat(v.steps.slice(7).map(() => '')), c: (i) => i >= v.from && i <= v.to ? 'on' : '' }), zA('জমা হিসাব', v.total, { idx: true, c: { ok: v.to === undefined ? -1 : v.to + 1, no: v.from ?? -1 } }), zM('রিপোর্ট', (v.answers || []).map((x, i) => [show(v.queries[i]), x]), { ok: () => true })] });
R('subarray-sum', { t: 'হারানো ৭০ টাকার খোঁজ', s: '🔍 মাসের শেষে দেখলে কোথাও **ঠিক ৳৭০** এর হিসাব নেই। খরচের তালিকায় **পরপর কোন খরচগুলো** যোগ করলে ঠিক ৭০ হয়?', u: 'ব্যাংক স্টেটমেন্ট মেলানো, বিলের ভুল ধরা, লগে ঠিক পরিমাণের অংশ।',
  d: `const spend = [30, 20, 50, 10, 10, 40];
const missing = 70;`,
  c: `function findSpends(spend, missing) {
  const seen = new Map([[0, -1]]); // এ পর্যন্ত যোগফল → কোথায়
  const found = [];
  let sum = 0;
  for (let i = 0; i < spend.length; i++) {
    sum += spend[i]; //@ এ পর্যন্ত যোগফল **{sum}**। আগে কি কখনো {sum - missing} ছিল?
    if (seen.has(sum - missing)) {
      found.push(spend.slice(seen.get(sum - missing) + 1, i + 1)); //@ ছিল! মাঝের অংশ **{found.at(-1)}** মিলে ঠিক {missing} ✅
    }
    seen.set(sum, i);
  }
  return found;
}
findSpends(spend, missing); //@ সন্দেহজনক **{R.length}** টা জায়গা`,
  v: (v) => { const f = v.found?.at(-1)?.length; const hit = v.seen?.get(v.sum - v.missing); return [zA('খরচ', v.spend, { win: hit !== undefined && f && !v.R ? [hit + 1, v.i] : null, c: { on: v.i } }), zM('যোগফল → কোথায়', v.seen, { ok: v.sum - v.missing }), zT(`পেয়েছি: ${v.found?.length ?? 0}`, 'good')]; }, w: 'sum' });
R('prefix-2d', { t: 'ওয়েবসাইটের কোথায় ক্লিক বেশি?', s: '🔥 পেজটাকে ছোট ছোট ঘরে ভাগ করে ক্লিক গোনা আছে (heatmap)। মাউস দিয়ে **যেকোনো এলাকা** বাছলেই সাথে সাথে মোট ক্লিক দেখাতে হবে।', u: 'ছবি ঝাপসা করা (blur), মানচিত্রের জনসংখ্যা, স্প্রেডশিটে বাছা ঘরের যোগফল।',
  d: `const clicks = [
  [2, 0, 5, 1],
  [3, 8, 1, 0],
  [0, 4, 6, 2],
];
const area = { top: 1, left: 1, bottom: 2, right: 2 };`,
  c: `function clicksInArea(clicks, { top, left, bottom, right }) {
  const R0 = clicks.length, C0 = clicks[0].length;
  const P = Array.from({ length: R0 + 1 }, () => Array(C0 + 1).fill(0));
  for (let r = 0; r < R0; r++) {
    for (let c = 0; c < C0; c++) {
      P[r + 1][c + 1] = clicks[r][c] + P[r][c + 1] + P[r + 1][c] - P[r][c];
    } //@ সারি {r + 1} এর জমা হিসাব তৈরি।
  }
  const all = P[bottom + 1][right + 1]; //@ উপরের বাম কোণ থেকে এলাকার শেষ পর্যন্ত: **{all}**
  const above = P[top][right + 1]; //@ উপরের বাড়তি অংশ **{above}** বাদ যাবে
  const beside = P[bottom + 1][left]; //@ বামের বাড়তি অংশ **{beside}** বাদ যাবে
  return all - above - beside + P[top][left]; //@ কোণাটা দুইবার বাদ গেছে, তাই {P[top][left]} ফেরত দিই।
}
clicksInArea(clicks, area); //@ বাছা এলাকায় মোট **{R}** ক্লিক 🖱️`,
  v: (v) => { const a = v.area, P = v.P; return [Row(Grid('ক্লিক', v.clicks, { label: 'ক্লিক (বাছা এলাকা হলুদ)', c: (r, c) => r >= a.top && r <= a.bottom && c >= a.left && c <= a.right ? 'on' : '' }), P ? Grid('জমা', P, { label: 'জমা হিসাব', c: (r, c) => v.all === undefined ? (r === 0 || c === 0 ? 'dim' : '') : r === a.bottom + 1 && c === a.right + 1 ? 'on' : (r === a.top && c === a.right + 1 && v.above !== undefined) || (r === a.bottom + 1 && c === a.left && v.beside !== undefined) ? 'no' : r === a.top && c === a.left && v.beside !== undefined ? 'ok' : '' }) : null)]; } });
R('difference', { t: 'বাসে কোন স্টপে কত ভিড়?', s: '🚌 প্রতিটা বুকিং: “৩ জন, স্টপ ১ থেকে ৪”। প্রতিটা স্টপে আলাদা করে যোগ না করে শুধু লিখে রাখো **কোথায় উঠলো, কোথায় নামলো**।', u: 'হোটেলের রুম বুকিং, কোন সময়ে কতজন অনলাইন, গেমে একসাথে অনেকের স্কোর বাড়ানো।',
  d: `const bookings = [
  { people: 3, from: 0, to: 3 },
  { people: 2, from: 1, to: 2 },
  { people: 4, from: 2, to: 4 },
];
const stops = 6, seats = 8;`,
  c: `function crowdPerStop(bookings, stops, seats) {
  const change = Array(stops).fill(0);
  for (const b of bookings) {
    change[b.from] += b.people; //@ স্টপ {b.from} এ **{b.people} জন উঠবে**
    change[b.to] -= b.people; //@ স্টপ {b.to} এ {b.people} জন **নেমে যাবে**
  }
  const crowd = [];
  let now = 0;
  for (let s = 0; s < stops; s++) {
    now += change[s];
    crowd.push(now); //@ স্টপ {s}: বাসে এখন **{now}** জন {now > seats ? "⚠️ সিট নেই!" : ""}
  }
  return crowd;
}
crowdPerStop(bookings, stops, seats); //@ ভিড় সবচেয়ে বেশি **{Math.max(...R)}** জন, সিট {seats}টা`,
  v: (v) => [zA('ওঠা (+) / নামা (−)', v.change, { idx: true, c: (i, x) => i === v.s ? 'on' : x > 0 ? 'ok' : x < 0 ? 'no' : '' }), zA('🚌 বাসে কতজন', v.crowd, { slots: v.stops, idx: true, c: (i, x) => x > v.seats ? 'no' : 'a' })] });
