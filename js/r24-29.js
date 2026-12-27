/* বাস্তবে: চ্যাপ্টার ২৪–২৯ */
R('merge-intervals', { t: 'ক্যালেন্ডারে কখন ব্যস্ত?', s: '📅 অফিসের আর ব্যক্তিগত মিটিং মিলে অনেকগুলো, কিছু একটার উপর আরেকটা। সহকর্মীরা শুধু দেখবে তুমি **কখন থেকে কখন ব্যস্ত**, টানা একটা করে ব্লক।', u: 'Google Calendar এর “Busy”, মেরামতের সময়সূচি, ভিডিওর কোন অংশ দেখা হয়েছে।',
  d: `const meetings = [[9, 10], [13, 15], [9, 11], [14, 16], [17, 18]];`,
  c: `function busyBlocks(meetings) {
  const sorted = [...meetings].sort((a, b) => a[0] - b[0]); //@ শুরুর সময় ধরে সাজালাম।
  const busy = [];
  for (const [start, end] of sorted) {
    const last = busy.at(-1);
    if (last && start <= last[1]) {
      last[1] = Math.max(last[1], end); //@ {start}–{end} আগেরটার সাথে **লেগে আছে**, ব্লক বড় হয়ে {last[0]}–{last[1]}
    } else {
      busy.push([start, end]); //@ {start}–{end} আলাদা, **নতুন ব্লক**।
    }
  }
  return busy;
}
busyBlocks(meetings); //@ সবাই দেখবে {R.length}টা ব্যস্ত ব্লক: **{R}**`,
  v: (v) => { const a = v.sorted || v.meetings, lo = Math.min(...a.flat()), hi = Math.max(...a.flat()); return [Iv('মিটিং', a, { label: 'আমার মিটিং', lo, hi, keys: a.map((q) => v.meetings.indexOf(q)), c: (i, q) => v.R ? 'dim' : q[0] === v.start && q[1] === v.end ? 'on' : 'a' }), v.busy?.length ? Iv('ব্যস্ত', v.busy, { label: 'অন্যরা যা দেখে: ব্যস্ত', lo, hi, c: () => 'ok' }) : null]; } });
R('insert-interval', { t: 'ছুটি বাড়ানোর আবেদন', s: '🏖️ ছুটির তালিকা তারিখ ধরে সাজানো। নতুন একটা ছুটি যোগ হবে, আগের সাথে **লেগে গেলে** মিলে এক লম্বা ছুটি হবে।', u: 'হোটেলের বুকিং বাড়ানো, ক্যালেন্ডারে টেনে মিটিং লম্বা করা।',
  d: `const leaves = [[2, 4], [8, 10], [12, 15], [20, 22]]; // মাসের তারিখ
const extra = [9, 13];`,
  c: `function addLeave(leaves, extra) {
  const out = [];
  let [from, to] = extra; //@ নতুন ছুটি **{from}–{to}** তারিখ।
  let placed = false;
  for (const [a, b] of leaves) {
    if (b < from) {
      out.push([a, b]); //@ {a}–{b} অনেক **আগের**, যেমন আছে থাকুক।
    } else if (a > to) {
      if (!placed) { out.push([from, to]); placed = true; }
      out.push([a, b]); //@ {a}–{b} অনেক **পরের**, যেমন আছে থাকুক।
    } else {
      from = Math.min(from, a);
      to = Math.max(to, b); //@ {a}–{b} এর সাথে লেগে গেলো! ছুটি এখন **{from}–{to}**
    }
  }
  if (!placed) out.push([from, to]);
  return out;
}
addLeave(leaves, extra); //@ নতুন তালিকা: **{R}** 🌴`,
  v: (v) => { const lo = Math.min(...v.leaves.flat(), v.extra[0]), hi = Math.max(...v.leaves.flat(), v.extra[1]); return [Iv('ছুটি', v.leaves, { label: 'আগের ছুটি', lo, hi, c: (i, q) => v.out?.some((o) => o[0] === q[0] && o[1] === q[1]) ? 'ok' : q[0] <= v.to && q[1] >= v.from ? 'no' : q[0] === v.a ? 'on' : 'a' }), v.R ? Iv('নতুন', v.R, { label: 'নতুন তালিকা', lo, hi, c: () => 'ok' }) : Iv('নতুন', [[v.from ?? v.extra[0], v.to ?? v.extra[1]]], { label: 'নতুন ছুটি', lo, hi, c: () => 'on' })]; } });
R('meeting-rooms', { t: 'হোটেলে কয়টা রুম লাগবে?', s: '🏨 অতিথিদের আসা আর যাওয়ার তারিখ জানা। একসাথে **সবচেয়ে বেশি কতজন** থাকবে? ঠিক ততগুলো রুমই পরিষ্কার রাখবো।', u: 'Zoom এর কয়টা লাইসেন্স, পার্কিংয়ে কয়টা জায়গা, একসাথে কত ইউজার।',
  d: `const guests = [["রিমি", 1, 4], ["সাদ", 2, 5], ["নীলা", 4, 7], ["তপু", 3, 6], ["মিলা", 6, 8]]; // নাম, আসা, যাওয়া`,
  c: `function roomsNeeded(guests) {
  const arrive = guests.map((g) => g[1]).sort((a, b) => a - b);
  const leave = guests.map((g) => g[2]).sort((a, b) => a - b); //@ আসা আর যাওয়ার তারিখ **আলাদা আলাদা** সাজালাম।
  let inside = 0, most = 0, out = 0;
  for (const day of arrive) {
    while (leave[out] <= day) {
      out++;
      inside--; //@ {leave[out - 1]} তারিখে একজন চলে গেছে, রুম খালি। ভেতরে {inside} জন।
    }
    inside++;
    most = Math.max(most, inside); //@ {day} তারিখে একজন এলো। এখন **{inside}** জন, সর্বোচ্চ {most}
  }
  return most;
}
roomsNeeded(guests); //@ **{R}**টা রুম তৈরি রাখলেই চলবে। 🛏️`,
  v: (v) => [Iv('অতিথি', v.guests.map((g) => [g[1], g[2]]), { label: v.guests.map((g) => g[0]).join(', '), at: v.R ? undefined : v.day, c: (i, q) => v.day === undefined || v.R ? 'a' : q[0] <= v.day && q[1] > v.day ? 'on' : q[1] <= v.day ? 'dim' : 'a' }), zT(`এখন ${v.inside ?? 0} জন, সর্বোচ্চ ${v.most ?? 0}`, 'good')] });
R('interval-intersection', { t: 'দুই বন্ধু কখন একসাথে খেলবে?', s: '🎮 তোমার আর বন্ধুর ফাঁকা সময় আলাদা। অনলাইনে একসাথে খেলতে **দুজনেরই ফাঁকা** এমন সময় চাই।', u: 'Calendly, ডাক্তার-রোগীর কমন সময়, দুই দেশের অফিস টাইম।',
  d: `const me = [[10, 12], [15, 18], [20, 22]];
const friend = [[11, 13], [16, 21]];`,
  c: `function playTime(me, friend) {
  const both = [];
  let i = 0, j = 0;
  while (i < me.length && j < friend.length) {
    const from = Math.max(me[i][0], friend[j][0]);
    const to = Math.min(me[i][1], friend[j][1]);
    const ok = from < to; //@ আমি {me[i].join("–")}, বন্ধু {friend[j].join("–")}: কমন {ok ? "**" + from + "–" + to + "** ✅" : "কিছু নেই"}
    if (ok) both.push([from, to]);
    if (me[i][1] < friend[j][1]) i++; // যার সময় আগে শেষ, সে পরেরটায় যায়
    else j++;
  }
  return both;
}
playTime(me, friend); //@ খেলার সময়: **{R.map((x) => x.join("–")).join(", ")}** 🎮`,
  v: (v) => { const all = [...v.me, ...v.friend].flat(), lo = Math.min(...all), hi = Math.max(...all), q = (id, l, a, i) => Iv(id, a, { label: l, lo, hi, c: (x) => v.R ? 'dim' : x === i ? 'on' : x < i ? 'dim' : 'a' }); return [q('m', 'আমি', v.me, v.i), q('f', 'বন্ধু', v.friend, v.j), v.both?.length ? Iv('b', v.both, { label: 'একসাথে', lo, hi, c: () => 'ok' }) : null]; } });
R('binary', { t: 'অ্যাপের অনুমতি এক সংখ্যায়', s: '🔐 কে পড়তে, লিখতে, মুছতে পারবে? তিনটা সুইচ আলাদা না রেখে **এক সংখ্যায়** রাখা যায়: পড়া ৪, লেখা ২, মোছা ১। `6` মানে পড়া + লেখা। Linux এর `chmod 644` এটাই!', u: 'Linux ফাইল permission, feature flag, গেমের সেটিংস।',
  d: `const number = 6;
const names = ["পড়া", "লেখা", "মোছা"]; // ৪, ২, ১`,
  c: `function readPermission(number, names) {
  const allowed = [];
  for (let i = 0; i < names.length; i++) {
    const bit = 1 << (names.length - 1 - i);
    const on = (number & bit) !== 0; //@ {names[i]} ({bit}) এর বাতি কি জ্বলছে? **{on ? "হ্যাঁ 💡" : "না"}**
    if (on) allowed.push(names[i]);
  }
  return allowed;
}
readPermission(number, names); //@ {number} মানে পারবে: **{R}**`,
  v: (v) => { const n = v.names.length; return [zT(`permission = ${v.number}`, 'say', 24), zA('সুইচ', v.names.map((_, i) => (v.number >> (n - 1 - i)) & 1), { il: v.names.map((x, i) => `${x} (${1 << (n - 1 - i)})`), cw: 96, c: (i, x) => !v.R && i === v.i ? (x ? 'on' : 'no') : (v.R || i < v.i) && x ? 'ok' : 'dim' })]; } });
R('single-number', { t: 'কে এখনো অফিসে?', s: '🏢 গেটে কার্ড ঢোকার সময় একবার, বের হওয়ার সময় একবার স্ক্যান হয়। রাতে গার্ড জানতে চায় **কে এখনো বের হয়নি**। জোড়ারা XOR এ কাটাকাটি হয়ে যায়!', u: 'হারানো জোড়া খোঁজা, RAID ডিস্ক নষ্ট হলে ডেটা ফেরানো, ভুল ধরার parity।',
  d: `const scans = [5, 3, 9, 5, 9]; // কার্ড নম্বর`,
  c: `function stillInside(scans) {
  let x = 0;
  for (const card of scans) {
    const before = x;
    x ^= card; //@ কার্ড {card}: {before} ^ {card} = **{x}**
  }
  return x;
}
stillInside(scans); //@ সবার জোড়া কাটা গেলো, বাকি শুধু কার্ড **{R}**। তাকে ফোন করো! 📞`,
  v: (v) => { const b = (n) => [8, 4, 2, 1].map((k) => n & k ? 1 : 0), big = Math.max(...v.scans) > 15; return [zA('গেটের স্ক্যান', v.scans, { keys: v.scans.map((_, i) => i), c: (i, x) => v.R === x ? 'ok' : x === v.card && !v.R ? 'on' : v.R ? 'dim' : '' }), big ? zT('x = ' + (v.x ?? 0)) : zA('x এর বাতি: ' + (v.x ?? 0), b(v.x ?? 0), { il: [8, 4, 2, 1], c: (i, q) => q ? 'ok' : 'dim' })]; } });
R('hamming', { t: 'এ সপ্তাহে কয়দিন হাজির?', s: '🗓️ লাখ ছাত্রের হাজিরা রাখতে হবে। প্রতি সপ্তাহ **একটা সংখ্যা**: এসেছে = বাতি জ্বলা, আসেনি = নেভা। `n & (n−1)` এক ধাপে **একটা বাতি** নেভায়, তাই যতদিন এসেছে ততবারই লুপ।', u: 'অল্প জায়গায় হ্যাঁ/না রাখা, ছবির মিল মাপা, DAU হিসাব (Redis BITCOUNT)।',
  d: `const days = ["শনি", "রবি", "সোম", "মঙ্গল", "বুধ", "বৃহঃ"];
const week = 0b101101; // বাম থেকে শনি`,
  c: `function daysPresent(week) {
  let count = 0;
  while (week) {
    week &= week - 1;
    count++; //@ একটা বাতি নেভালাম, মানে একদিন হাজির। গোনা হলো **{count}**
  }
  return count;
}
daysPresent(week); //@ এ সপ্তাহে **{R}** দিন এসেছে। ✋`,
  v: (v) => { const n = v.days.length, k = v.count ?? 0, w = v.week; return [zA('হাজিরা', v.days.map((_, i) => (w >> (n - 1 - i)) & 1), { il: v.days, cw: 62, c: (i, x) => x ? 'on' : 'dim' }), zT(`হাজির: ${k} দিন`, 'good')]; } });
R('missing-number', { t: 'কোন রসিদ হারিয়েছে?', s: '🧾 রসিদ বইয়ে নম্বর ১ থেকে পরপর ছাপা। দিন শেষে একটা কম! **মোট কত হওয়ার কথা** আর **আসলে কত হলো**, তফাতটাই হারানো নম্বর।', u: 'হারানো ইনভয়েস, ভিডিওর হারানো packet, সিরিয়াল নম্বর মেলানো।',
  d: `const receipts = [3, 1, 6, 2, 5]; // ১ থেকে ৬ হওয়ার কথা`,
  c: `function lostReceipt(receipts) {
  const n = receipts.length + 1;
  let left = (n * (n + 1)) / 2; //@ ১ থেকে {n} পর্যন্ত যোগফল হওয়ার কথা **{left}**
  for (const r of receipts) {
    left -= r; //@ রসিদ {r} আছে, বাদ দিলাম। বাকি **{left}**
  }
  return left;
}
lostReceipt(receipts); //@ হারিয়েছে রসিদ নম্বর **{R}**! 🔍`,
  v: (v) => [zA('হাতে আছে', v.receipts, { c: (i, x) => x === v.r && !v.R ? 'on' : '' }), zA('রসিদ বই', Array.from({ length: v.receipts.length + 1 }, (_, i) => i + 1), { c: (i, x) => x === v.R ? 'no' : v.r !== undefined && v.receipts.slice(0, v.R ? 99 : v.receipts.indexOf(v.r) + 1).includes(x) ? 'ok' : '' }), zT(`বাকি: ${v.left ?? '?'}`)] });
R('bitmask-subsets', { t: 'সব সেটিংসে অ্যাপ পরীক্ষা', s: '🧪 অ্যাপে ৩টা সুইচ: ডার্ক মোড, বাংলা, অফলাইন। রিলিজের আগে **সব রকম মিলিয়ে** পরীক্ষা চাই। ০ থেকে ৭ গুনলেই বাইনারি বাতিগুলো নিজে নিজে সব combination বানায়!', u: 'Feature flag টেস্ট, অল্প জিনিসের সব সেট, গেমের সেভ ফাইল।',
  d: `const flags = ["🌙", "বাংলা", "📴"];`,
  c: `function testPlans(flags) {
  const plans = [];
  for (let mask = 0; mask < 1 << flags.length; mask++) {
    const on = flags.filter((_, i) => mask & (1 << i));
    plans.push(on.join("+") || "সব বন্ধ"); //@ {mask} = {mask.toString(2).padStart(flags.length, "0")} → পরীক্ষা {mask + 1}: **{plans.at(-1)}**
  }
  return plans;
}
testPlans(flags).length; //@ মোট **{R}**টা পরীক্ষা, একটাও বাদ পড়েনি। ✅`,
  v: (v) => { const n = v.flags.length; return [zA('সুইচ', v.flags.map((_, i) => (v.mask >> (n - 1 - i)) & 1), { il: [...v.flags].reverse(), cw: 76, c: (i, x) => x ? 'on' : 'dim' }), zM('পরীক্ষার তালিকা', (v.plans || []).map((p) => [p]), (k) => k === v.plans.at(-1) && !v.R ? 'on' : 'ok')]; } });
R('modulo', { t: 'ছবির স্লাইডার', s: '🖼️ ওয়েবসাইটের ব্যানারে ৪টা ছবি। শেষ ছবিতে **Next** চাপলে আবার প্রথমটা, প্রথমটায় **Prev** চাপলে শেষটা। কোনো `if` ছাড়াই `%` দিয়ে!', u: 'Carousel, ঘড়ি, পালা করে কাজ ভাগ, গেমে স্ক্রিনের এপাশ দিয়ে বের হয়ে ওপাশ দিয়ে ঢোকা।',
  d: `const photos = ["🏔️", "🌊", "🌇", "🌲"];
const clicks = ["next", "prev", "prev", "next", "next"];`,
  c: `function slider(photos, clicks) {
  const n = photos.length;
  let i = 0; //@ শুরুতে দেখাচ্ছে {photos[i]}
  for (const c of clicks) {
    const step = c === "next" ? 1 : -1;
    const old = i;
    i = (i + step + n) % n; //@ {c}: ({old} {step > 0 ? "+" : "−"} 1 + {n}) % {n} = **{i}** → {photos[i]}
  }
  return photos[i];
}
slider(photos, clicks); //@ শেষে স্ক্রিনে **{R}**`,
  v: (v) => [Win('ব্যানার', 240, 90, [{ k: 'b' + (v.i ?? 0), x: 60, y: 8, w: 120, h: 74, s: v.photos[v.i ?? 0], c: 'a', fs: 40 }, { k: 'p', x: 8, y: 28, w: 40, h: 34, s: '◀', c: v.c === 'prev' && !v.R ? 'on' : '' }, { k: 'n', x: 192, y: 28, w: 40, h: 34, s: '▶', c: v.c === 'next' && !v.R ? 'on' : '' }]), zA('ছবি', v.photos, { idx: true, c: (i) => i === v.i ? 'on' : '' })] });
R('gcd', { t: 'স্ক্রিন 16:9 কোথা থেকে আসে?', s: '📺 ভিডিও ১৯২০ × ১০৮০। কিন্তু প্লেয়ারে লেখে **16:9**। দুই সংখ্যাকে তাদের **সবচেয়ে বড় কমন ভাজক** দিয়ে ভাগ করলেই ছোট অনুপাত পাওয়া যায়।', u: 'ছবি কাটার অ্যাপ, ভগ্নাংশ ছোট করা, গিয়ারের দাঁত, রেসিপির অনুপাত।',
  d: `const width = 1920, height = 1080;`,
  c: `function aspectRatio(width, height) {
  let a = width, b = height;
  while (b) {
    [a, b] = [b, a % b]; //@ ভাগশেষ নিই: এখন **{a}** আর **{b}**
  }
  const unit = a; //@ ভাগশেষ ০! সবচেয়ে বড় কমন ভাজক **{unit}**
  return width / unit + ":" + height / unit;
}
aspectRatio(width, height); //@ {width} ÷ {unit} আর {height} ÷ {unit} → **{R}** 🎬`,
  v: (v) => { const k = 260 / Math.max(v.width, v.height), w = v.width * k, h = v.height * k, u = v.unit && v.unit * k, p = [box('s', 0, h / 2 + 4, w, h, '', 'a', { r: 4, z: 0 }), bx('n', 0, h / 2 + 4, 130, 36, v.R || `${v.width}×${v.height}`, v.R ? 'ok' : '', { fs: 19 })]; if (u > 6) for (let x = u; x < w - 1; x += u) p.push(line('x' + Math.round(x), x - w / 2, 4, x - w / 2, h + 4, 'edge', { z: 0 })); if (u > 6) for (let y = u; y < h - 1; y += u) p.push(line('y' + Math.round(y), -w / 2, y + 4, w / 2, y + 4, 'edge', { z: 0 })); return [Sc('scr', 300, h + 10, p), zT(v.a ? `a = ${v.a}, b = ${v.b}` : ' ')]; } });
R('sieve', { t: 'হ্যাশ টেবিলের মাপ বাছা', s: '🔐 হ্যাশ টেবিলে ঘরের সংখ্যা **prime** হলে জিনিস বেশি সমানভাবে ছড়ায়। ২০ জনের জন্য কমপক্ষে ২০ ঘর চাই। ছেঁকে বের করো **তার পরের প্রথম prime** সংখ্যা।', u: 'পাসওয়ার্ড ও এনক্রিপশন, হ্যাশ টেবিল, গিয়ারে দাঁতের সংখ্যা।',
  d: `const people = 20;
const limit = 30;`,
  c: `function tableSize(people, limit) {
  const prime = Array(limit + 1).fill(true);
  prime[0] = prime[1] = false;
  for (let p = 2; p * p <= limit; p++) {
    if (!prime[p]) continue;
    for (let m = p * p; m <= limit; m += p) prime[m] = false;
    const gone = p; //@ **{gone}** prime, তার সব গুণিতক কেটে দিলাম।
  }
  for (let size = people; size <= limit; size++) {
    if (prime[size]) return size; //@ {people} থেকে এগিয়ে প্রথম prime পেলাম **{size}**
  }
  return -1;
}
tableSize(people, limit); //@ টেবিল বানাও **{R}** ঘরের। 🗄️`,
  v: (v) => { const m = [], L = v.limit; for (let r = 0; r * 10 < L; r++) m.push(Array.from({ length: Math.min(10, L - r * 10) }, (_, c) => r * 10 + c + 1)); return [Grid('চালনি', m, { label: 'চালনি', c: (r, c, x) => x === v.size ? 'ok' : v.prime && !v.prime[x] ? 'dim' : x === v.gone && !v.size ? 'on' : v.prime ? 'a' : '' })]; } });
R('pow-mod', { t: 'গোপন key বানানো (HTTPS)', s: '🔑 তুমি আর ওয়েবসাইট সবার সামনে কথা বলেও **একই গোপন key** বানাতে পারো! প্রত্যেকে নিজের গোপন সংখ্যাটা power হিসেবে বসায়, শুধু ভাগশেষটা পাঠায়।', u: 'HTTPS, WhatsApp এর এনক্রিপশন (Diffie–Hellman), ডিজিটাল সই।',
  d: `const g = 5, p = 23; // সবাই জানে
const mySecret = 6, siteSecret = 15; // কেউ জানে না`,
  c: `function powMod(base, exp, mod) {
  let result = 1;
  while (exp) {
    if (exp & 1) result = (result * base) % mod;
    base = (base * base) % mod;
    exp >>= 1;
  }
  return result;
}
function sharedKey() {
  const iSend = powMod(g, mySecret, p); //@ আমি পাঠালাম {g}^{mySecret} % {p} = **{iSend}**
  const siteSends = powMod(g, siteSecret, p); //@ ওয়েবসাইট পাঠালো {g}^{siteSecret} % {p} = **{siteSends}**
  const myKey = powMod(siteSends, mySecret, p); //@ আমি হিসাব করি {siteSends}^{mySecret} % {p} = **{myKey}**
  const siteKey = powMod(iSend, siteSecret, p); //@ ওয়েবসাইট করে {iSend}^{siteSecret} % {p} = **{siteKey}**। একই!
  return myKey === siteKey && myKey;
}
sharedKey(); //@ দুজনের key **{R}**, অথচ এটা কেউ পাঠায়নি! হ্যাকার শুধু {iSend} আর {siteSends} দেখেছে। 🕵️`,
  v: (v) => { const K = v.myKey, S = v.siteKey; return [Sc('dh', 600, 150, [ob('me', -200, 0, '🧑 আমি', [['গোপন', v.mySecret, 'b'], ['key', K ?? '?', K !== undefined ? 'ok' : 'dimb']], { w: 150 }), ob('si', 200, 0, '🌐 ওয়েবসাইট', [['গোপন', v.siteSecret, 'b'], ['key', S ?? '?', S !== undefined ? 'ok' : 'dimb']], { w: 150 }), v.iSend !== undefined ? ar('1', -120, 40, 120, 40, 'good', { s: String(v.iSend) }) : null, v.siteSends !== undefined ? ar('2', 120, 80, -120, 80, 'good', { s: String(v.siteSends) }) : null, bx('h', 0, 128, 170, 32, '🕵️ শুধু এগুলো দেখে', 'no')])]; } });
R('comb', { t: 'কয়টা ম্যাচ আয়োজন করতে হবে?', s: '🏏 ৬টা দল, প্রত্যেকে প্রত্যেকের সাথে **একবার** খেলবে। কয়টা ম্যাচের মাঠ বুকিং দেবো? মানে ৬ দল থেকে ২ দল কতভাবে বাছা যায়।', u: 'লটারি জেতার সম্ভাবনা, টিম বাছাই, কয়টা handshake।',
  d: `const teams = ["ঢাকা", "খুলনা", "সিলেট", "বরিশাল", "রংপুর", "কুমিল্লা"];`,
  c: `function matchCount(teams) {
  const n = teams.length, k = 2;
  let ways = 1;
  for (let i = 1; i <= k; i++) {
    ways = (ways * (n - k + i)) / i; //@ ধাপ {i}: × {n - k + i} ÷ {i} → **{ways}**
  }
  return ways;
}
function fixtures(teams) {
  const list = [];
  for (let i = 0; i < teams.length; i++)
    for (let j = i + 1; j < teams.length; j++) list.push(teams[i] + "-" + teams[j]);
  return list; //@ হাতে গুনেও মিলিয়ে দেখি: **{list.length}**টা ✅
}
matchCount(teams);
fixtures(teams).length; //@ মাঠ বুকিং দাও **{R}** ম্যাচের। 🏟️`,
  v: (v) => { const N = v.teams, E = N.flatMap((a, i) => N.slice(i + 1).map((b) => [a, b])); return [zG('প্রতিটা দাগ = একটা ম্যাচ', N, E, { bw: 70, c: () => 'a', ec: () => v.list ? 'good' : 'weak' }), zT(`ways = ${v.ways ?? 1}`)]; } });
R('shuffle', { t: 'গানের Shuffle বোতাম', s: '🔀 Shuffle চাপলে প্রতিটা ক্রম আসার সুযোগ **সমান** হওয়া চাই। শেষ থেকে শুরু করে প্রতিটা গান তার আগের **যেকোনো একটার** সাথে জায়গা বদল করে।', u: 'Spotify shuffle, অনলাইন তাস, পরীক্ষার প্রশ্ন এলোমেলো করা।',
  d: `const songs = ["🎸", "🥁", "🎹", "🎺", "🎻"];
let seed = 7; // বদলালে অন্য ক্রম আসবে`,
  c: `const random = (n) => { seed = (seed * 16807) % 2147483647; return seed % n; };
function shufflePlay(songs) {
  const list = [...songs];
  for (let i = list.length - 1; i > 0; i--) {
    const j = random(i + 1); //@ 🎲 ০ থেকে {i} এর মধ্যে পেলাম **{j}**
    [list[i], list[j]] = [list[j], list[i]]; //@ {list[i]} এখন জায়গা {i} এ **পাকা**।
  }
  return list;
}
shufflePlay(songs); //@ বাজবে এই ক্রমে: **{R}** 🎶`,
  v: (v) => { const l = v.list || v.songs; return [zA('Playlist', l, { keys: l, p: { i: v.R ? null : v.i, j: v.R ? null : v.j }, c: (q) => v.R || q > v.i ? 'ok' : q === v.i || q === v.j ? 'on' : '' })]; } });
R('lru', { t: 'গ্যালারির ছবির ক্যাশ', s: '🖼️ ফোনের মেমোরিতে মাত্র **৩টা বড় ছবি** রাখা যায়। নতুন ছবি খুললে **সবচেয়ে অনেকদিন না দেখা** ছবিটা মেমোরি থেকে বের হবে।', u: 'ব্রাউজারের cache, Redis, React Query র পুরোনো ডেটা ফেলা।',
  d: `const opens = ["🐱", "🌊", "🍕", "🐱", "🚀", "🐱"];
const capacity = 3;`,
  c: `function galleryCache(opens, capacity) {
  const cache = new Map(); // Map ক্রম মনে রাখে: প্রথমটা সবচেয়ে পুরোনো
  let fast = 0;
  for (const photo of opens) {
    if (cache.has(photo)) {
      cache.delete(photo);
      cache.set(photo, "ছবি");
      fast++; //@ **{photo}** মেমোরিতেই ছিল, সাথে সাথে খুললো ⚡ আর **নতুনদের দলে** গেলো।
    } else {
      if (cache.size === capacity) {
        const old = cache.keys().next().value;
        cache.delete(old); //@ জায়গা নেই! সবচেয়ে পুরোনো **{old}** বের হলো।
      }
      cache.set(photo, "ছবি"); //@ {photo} ডাউনলোড করে মেমোরিতে রাখলাম। 🐢
    }
  }
  return fast;
}
galleryCache(opens, capacity); //@ {opens.length} বারের মধ্যে **{R}** বার সাথে সাথে খুলেছে।`,
  v: (v) => [zA('যা খুলছো', v.opens, { keys: v.opens.map((_, i) => i), c: (i, x) => x === v.photo && !v.R ? 'on' : '' }), zA('মেমোরি: বামে পুরোনো, ডানে নতুন', [...(v.cache?.keys() || [])], { slots: v.capacity, cw: 70, keys: [...(v.cache?.keys() || [])], c: (i, x) => x === v.photo && !v.R ? 'on' : 'ok' })] });
R('fenwick', { t: 'লাইভ বিক্রির হিসাব', s: '📊 সারাদিন বিক্রি বাড়ছে, আর বস বারবার জিজ্ঞেস করেন “শনি থেকে **বুধ পর্যন্ত** মোট কত?” প্রতিবার পুরোটা যোগ না করে কয়েকটা **ভাগ করা খাতা** দেখলেই হয়।', u: 'লাইভ লিডারবোর্ডে rank, শেয়ার বাজারের অর্ডার বই, বদলাতে থাকা রিপোর্ট।',
  d: `const events = [["বিক্রি", 2, 10], ["বিক্রি", 5, 4], ["মোট", 5], ["বিক্রি", 3, 6], ["মোট", 5]];
const days = 7; // ১ = শনি … ৭ = শুক্র`,
  c: `function liveSales(events, days) {
  const book = Array(days + 1).fill(0), answers = [];
  for (const [type, day, tk] of events) {
    if (type === "বিক্রি") {
      for (let i = day; i <= days; i += i & -i) {
        book[i] += tk; //@ দিন {day} এ +{tk}: খাতা **{i}** এ যোগ করলাম।
      }
    } else {
      let sum = 0;
      for (let i = day; i > 0; i -= i & -i) {
        sum += book[i]; //@ মোট (১–{day}): খাতা **{i}** থেকে {book[i]} নিলাম, যোগফল {sum}
      }
      answers.push(sum); //@ বসকে বললাম **{sum}** হাজার।
    }
  }
  return answers;
}
liveSales(events, days);`,
  v: (v) => [zA('কাজ', v.events.map((e) => e[0] === 'মোট' ? `১–${bn(e[1])}?` : `+${e[2]}`), { keys: v.events.map((_, i) => i), il: v.events.map((e) => 'দিন ' + bn(e[1])), cw: 72, c: (i) => !v.R && v.events[i][1] === v.day && v.events[i][0] === v.type && v.events[i][2] === v.tk ? 'on' : '' }), zA('ভাগ করা খাতা', (v.book || []).slice(1), { il: Array.from({ length: v.days }, (_, i) => i + 1), c: (i, x) => !v.R && i + 1 === v.i ? (v.type === 'মোট' ? 'ok' : 'on') : x ? 'a' : '' }), zM('বসের উত্তর', (v.answers || []).map((x, i) => ['উত্তর ' + bn(i + 1), x]), { ok: () => true })] });
R('segment-tree', { t: 'এই সময়ে সবচেয়ে ঠান্ডা কত?', s: '🌡️ আবহাওয়া অ্যাপে তুমি গ্রাফের **যেকোনো অংশ** বাছলে সেই অংশের সর্বনিম্ন তাপমাত্রা দেখায়। প্রতি জোড়ার একজন বস তার **দলের উত্তর** আগেই জানে।', u: 'শেয়ার গ্রাফে zoom, গেমে এলাকার সবচেয়ে দুর্বল শত্রু, লাইভ সেন্সর।',
  d: `const temps = [24, 21, 19, 23, 26, 20, 22, 25]; // ৮টা (২, ৪, ৮, ১৬… হতে হবে)
const from = 1, to = 5;`,
  c: `function coldest(temps, from, to) {
  const n = temps.length;
  const tree = [...Array(n).fill(null), ...temps];
  for (let i = n - 1; i > 0; i--) tree[i] = Math.min(tree[2 * i], tree[2 * i + 1]);
  let l = from + n, r = to + n + 1, best = Infinity;
  const asked = []; //@ প্রতিটা বস তার দলের সর্বনিম্ন জানে। পুরো দিনের সর্বনিম্ন **{tree[1]}°**
  while (l < r) {
    if (l & 1) { asked.push(l); best = Math.min(best, tree[l++]); }
    if (r & 1) { asked.push(--r); best = Math.min(best, tree[r]); }
    l >>= 1;
    r >>= 1; //@ এ পর্যন্ত জিজ্ঞেস করেছি **{asked.length}** জনকে, সর্বনিম্ন {isFinite(best) ? best + "°" : "এখনো জানি না"}
  }
  return best;
}
coldest(temps, from, to); //@ {from} থেকে {to} এর মধ্যে সবচেয়ে ঠান্ডা **{R}°**। মাত্র {asked.length} জনকে জিজ্ঞেস করে! ❄️`,
  v: (v) => { const n = v.temps.length, t = v.tree, f = (i) => ({ k: 's' + i, t: t[i], c: v.asked?.includes(i) ? 'ok' : i >= n && i - n >= v.from && i - n <= v.to ? 'on' : '', n: i >= n ? i - n : '', ch: i < n ? [f(2 * i), f(2 * i + 1)] : [] }); return [t && Math.log2(n) % 1 === 0 ? NTree('বস', f(1), { label: 'হলুদ = বাছা সময়, সবুজ = যাকে জিজ্ঞেস করলাম', bw: 48, gap: 22 }) : zA('তাপমাত্রা', v.temps)]; } });
R('longest-palindrome', { t: 'DNA তে আয়না খোঁজা', s: '🧬 DNA র কিছু জায়গা সামনে-পেছনে **একই রকম** হয়, ওখানে বিশেষ এনজাইম কাজ করে। সবচেয়ে লম্বা আয়না-অংশটা কোথায়? প্রতিটা অক্ষরকে **মাঝখান** ধরে দুই পাশে ছড়াও।', u: 'জিন গবেষণা, লেখার খেলা, পুনরাবৃত্তি খোঁজা।',
  d: `const dna = "GATTACAT";`,
  c: `function mirrorZone(dna) {
  let best = "";
  const spread = (l, r) => {
    while (l >= 0 && r < dna.length && dna[l] === dna[r]) { l--; r++; }
    return dna.slice(l + 1, r);
  };
  for (let mid = 0; mid < dna.length; mid++) {
    for (const zone of [spread(mid, mid), spread(mid, mid + 1)]) {
      if (zone.length > best.length) best = zone; //@ {mid} কে মাঝে রেখে পেলাম **{zone}**, এ পর্যন্ত সবচেয়ে লম্বা!
    }
    const at0 = mid; //@ মাঝখান {at0} ({dna[at0]}) দেখা শেষ। সেরা এখনো {best}
  }
  return best;
}
mirrorZone(dna); //@ আয়না-অংশ: **{R}** ({R.length} অক্ষর) 🪞`,
  v: (v) => { const b = v.best || '', s = v.dna.indexOf(b); return [zA('DNA', [...v.dna], { keys: [...v.dna].map((_, i) => i), p: { 'মাঝ': v.R ? null : v.mid }, idx: true, win: b ? [s, s + b.length - 1] : null, c: (i) => v.R && i >= s && i < s + b.length ? 'ok' : i === v.mid && !v.R ? 'on' : '' })]; } });
R('kmp-lps', { t: 'ঢোলের তালে কোন অংশ ঘুরে আসে?', s: '🥁 মিউজিক অ্যাপ পুরো রেকর্ড না রেখে **বারবার আসা ছোট তালটা** রাখে, বাকিটা লুপ। শুরুর অংশ আবার কোথায় এলো সেটা `lps` খাতায় লেখা থাকে।', u: 'অডিও/ছবি compress করা, লগে একই ঘটনা ঘোরা, নকশার পুনরাবৃত্তি।',
  d: `const beat = ["ধা", "ধিন", "না", "ধা", "ধিন", "না", "ধা", "ধিন", "না"];`,
  c: `function findLoop(beat) {
  const lps = [0];
  let len = 0;
  for (let i = 1; i < beat.length; i++) {
    while (len && beat[i] !== beat[len]) len = lps[len - 1];
    if (beat[i] === beat[len]) len++;
    lps[i] = len; //@ {i} নম্বর “{beat[i]}”: শুরুর সাথে টানা **{len}**টা মিলছে
  }
  const size = beat.length - lps.at(-1); //@ {beat.length} − {lps.at(-1)} = **{size}**। তালটা কি {size} টা করে ঘোরে?
  return beat.length % size === 0 ? beat.slice(0, size) : beat;
}
findLoop(beat); //@ শুধু **{R}** রাখলেই চলবে, {beat.length / R.length} বার বাজাও। 🔁`,
  v: (v) => [zA('তাল', v.beat, { keys: v.beat.map((_, i) => i), c: (i) => v.R ? (i < v.R.length ? 'ok' : 'dim') : i === v.i ? 'on' : i < v.len ? 'ok' : '' }), zA('lps খাতা', v.lps, { slots: v.beat.length, cw: Math.min(86, 660 / v.beat.length), c: (i, x) => i === v.i && !v.R ? 'on' : x ? 'a' : '' })] });
R('kmp-search', { t: 'ব্রাউজারের Ctrl + F', s: '🔍 লম্বা লেখায় একটা শব্দ খুঁজছ। আধা মিলে গিয়ে ভুল হলে **আবার শুরু থেকে না**। যতটুকু মিলেছে সেটা কাজে লাগিয়ে এগোও, লেখার আঙুল কখনো পেছনে যায় না।', u: 'Ctrl+F, ভাইরাস স্ক্যানার, লাইভ লগে শব্দ খোঁজা।',
  d: `const page = "ababcabab";
const find = "abab";`,
  c: `function ctrlF(page, find) {
  const lps = [0];
  for (let i = 1, k = 0; i < find.length; i++) {
    while (k && find[i] !== find[k]) k = lps[k - 1];
    if (find[i] === find[k]) k++;
    lps[i] = k;
  }
  const hits = [];
  let m = 0; // এ পর্যন্ত কয়টা অক্ষর মিলেছে
  for (let i = 0; i < page.length; i++) {
    while (m && page[i] !== find[m]) m = lps[m - 1]; //@ “{page[i]}” মিললো না। তবু **{m}** টা অক্ষর মেলা অবস্থাতেই আছি।
    if (page[i] === find[m]) m++;
    const matched = m; //@ {i} নম্বর “{page[i]}”: টানা মিলেছে **{matched} / {find.length}**
    if (m === find.length) {
      hits.push(i - m + 1); //@ পেয়েছি! জায়গা **{hits.at(-1)}** থেকে হলুদ করে দাও। 🟡
      m = lps[m - 1];
    }
  }
  return hits;
}
ctrlF(page, find); //@ {R.length} বার পাওয়া গেছে, শুরু: **{R}**`,
  v: (v) => { const L = v.find.length, h = v.hits || []; return [zA('লেখা', [...v.page], { keys: [...v.page].map((_, i) => i), idx: true, win: !v.R && v.m ? [v.i - v.m + 1, v.i] : null, c: (i) => h.some((s) => i >= s && i < s + L) ? 'ok' : i === v.i && !v.R ? 'on' : '' }), zA('খুঁজছি', [...v.find], { keys: [...v.find].map((_, i) => i), c: (i) => i < v.m || v.R ? 'ok' : '' })]; } });
R('rabin-karp', { t: 'অ্যাসাইনমেন্ট নকল ধরা', s: '📝 দুই ছাত্রের লেখায় **পরপর ৩টা শব্দ** হুবহু একই? প্রতি ৩ শব্দের জানালাকে **একটা সংখ্যা** (hash) বানিয়ে মেলাও। জানালা সরলে এক শব্দ বাদ, এক শব্দ যোগ।', u: 'Plagiarism checker, একই ফাইল দুইবার আপলোড ধরা, GitHub এ নকল কোড।',
  d: `const rimi = ["আমি", "রোজ", "ভাত", "খাই", "মাছ"];
const saad = ["সে", "রোজ", "ভাত", "খাই", "না"];
const k = 3;`,
  c: `function findCopied(rimi, saad, k) {
  const ids = new Map(), P = 97, MOD = 10007;
  const id = (w) => { if (!ids.has(w)) ids.set(w, ids.size + 1); return ids.get(w); };
  const windows = (words) => {
    let top = 1, h = 0;
    for (let i = 1; i < k; i++) top = (top * P) % MOD;
    const out = [];
    words.forEach((w, i) => {
      if (i >= k) h = (h - ((id(words[i - k]) * top) % MOD) + MOD) % MOD; // পুরোনো শব্দ বাদ
      h = (h * P + id(w)) % MOD; // নতুন শব্দ যোগ
      if (i >= k - 1) out.push({ at: i - k + 1, h });
    });
    return out;
  };
  const known = new Map(windows(rimi).map((x) => [x.h, x.at])); //@ রিমির প্রতিটা জানালার hash লিখে রাখলাম: **{[...known.keys()]}**
  const copied = [];
  for (const { at: j, h } of windows(saad)) {
    const i = known.get(h); //@ সাদের জানালা “{saad.slice(j, j + k).join(" ")}” = {h}। {i === undefined ? "নতুন লেখা" : "**এই hash তো আছে!**"}
    const same = i !== undefined && saad.slice(j, j + k).every((w, q) => w === rimi[i + q]);
    if (same) copied.push(saad.slice(j, j + k).join(" ")); //@ শব্দ ধরে মিলিয়েও দেখলাম, সত্যিই এক: **“{copied.at(-1)}”** 🚩
  }
  return copied;
}
findCopied(rimi, saad, k); //@ স্যারকে দেখাও: **{R.length}**টা অংশ হুবহু এক।`,
  v: (v) => { const c = v.copied?.length && v.same, K = v.k; return [zA('রিমির লেখা', v.rimi, { win: v.i !== undefined && v.i < v.rimi.length && !v.R && v.h === [...(v.known || [])].find((x) => x[1] === v.i)?.[0] ? [v.i, v.i + K - 1] : null }), zA('সাদের লেখা', v.saad, { win: !v.R && v.j !== undefined ? [v.j, v.j + K - 1] : null, c: (i) => v.copied?.some((t) => { const s = v.saad.findIndex((_, q) => v.saad.slice(q, q + K).join(' ') === t); return i >= s && i < s + K; }) ? 'no' : '' }), zM('রিমির hash → কোথায়', v.known, (q) => q === v.h && !v.R ? 'on' : '')]; } });
const KEYS = (v, sent, max) => { const L = v.keys; return Time('tl', [{ n: '⌨️ টাইপ', ev: L.filter(([t]) => t <= v.now).map(([t, s], i) => ({ t, s: s.at(-1), c: 'a' })) }, { n: '🌐 API', ev: (sent || []).map((x) => ({ t: x.t, s: '✔', c: 'ok' })) }], { max, now: Math.min(v.now, max), tick: 200 }); };
R('debounce', { t: 'সার্চ বক্সে কম API কল', s: '🔎 “mango” লিখতে ৫টা অক্ষর, মানে ৫ বার সার্ভারে কল! তার বদলে **টাইপ থামার ৩০০ms পর** একবারই কল।', u: 'সার্চ, খসড়া নিজে নিজে save, জানালার মাপ বদলানো (resize)।',
  d: `const keys = [[0, "m"], [100, "ma"], [220, "man"], [700, "mang"], [800, "mango"]]; // [ms, লেখা]
const wait = 300;`,
  c: `function debounce(fn, wait) {
  let timer;
  return (text) => {
    clearTimeout(timer); // আগের অপেক্ষা বাতিল
    timer = setTimeout(() => fn(text), wait); //@ {now()}ms: “{text}” লিখলে। ⏳ আবার **নতুন করে** {wait}ms গোনা শুরু।
  };
}
const calls = [];
const search = debounce((text) => {
  calls.push({ t: now(), text }); //@ {now()}ms: টাইপ থেমেছে! সার্ভারে গেলো **“{text}”** 🌐
}, wait);
for (const [ms, text] of keys) at(ms, () => search(text)); // ইউজার টাইপ করছে
calls; //@ {keys.length} বার টাইপ, কিন্তু API কল মাত্র **{R.length}** বার! 🎉`,
  v: (v) => [KEYS(v, v.calls, Math.max(...v.keys.map((k) => k[0])) + v.wait + 100), Win('b', 260, 46, [{ k: 'i', x: 12, y: 6, w: 236, h: 34, s: '🔎 ' + (v.keys.filter(([t]) => t <= v.now).at(-1)?.[1] || ''), c: 'on' }])] });
R('throttle', { t: 'পড়ার জায়গা মনে রাখা', s: '📖 লম্বা গল্প স্ক্রল করছ। কতদূর পড়েছ সেটা save হবে, কিন্তু স্ক্রল সেকেন্ডে **শতবার** ঘটে! তাই **প্রতি ২০০ms এ সর্বোচ্চ একবার** save।', u: 'Scroll এ অ্যানিমেশন, গেমে গুলি ছোড়ার গতি, লাইভ অবস্থান পাঠানো।',
  d: `const scrolls = [0, 60, 120, 210, 280, 350, 430, 500]; // কত ms এ স্ক্রল
const gap = 200;`,
  c: `function throttle(fn, gap) {
  let last = -Infinity;
  return (...args) => {
    const ready = now() - last >= gap;
    if (!ready) return; //@ {now()}ms: মাত্র {now() - last}ms আগে save হয়েছে। এটা **বাদ**।
    last = now();
    fn(...args);
  };
}
const saves = [];
const save = throttle((pos) => {
  saves.push({ t: now(), pos }); //@ {now()}ms: 💾 **save** করলাম, {pos}% পড়া হয়েছে।
}, gap);
scrolls.forEach((ms, i) => at(ms, () => save((i + 1) * 10))); // ইউজার স্ক্রল করছে
saves; //@ {scrolls.length} বার স্ক্রল, save মাত্র **{R.length}** বার। 🔋`,
  v: (v) => { const mx = Math.max(...v.scrolls) + 100; return [Time('tl', [{ n: '🖱️ স্ক্রল', ev: v.scrolls.filter((t) => t <= v.now).map((t) => ({ t, s: '↓', c: v.saves?.some((s) => s.t === t) ? 'a' : 'dim' })) }, { n: '💾 save', ev: (v.saves || []).map((s) => ({ t: s.t, s: s.pos + '%', c: 'ok' })) }], { max: mx, now: Math.min(v.now, mx), tick: 100 })]; } });
R('flatten', { t: 'মেনুর ভেতর মেনু থেকে সার্চ তালিকা', s: '📂 সাইটের মেনুতে মেনুর ভেতরে মেনু। সার্চ করতে হলে সব লিংককে **এক সমান তালিকায়** আনতে হবে।', u: 'কমেন্ট গোনা, React Router এর nested route, category tree।',
  d: `const menu = [
  "হোম",
  ["পোশাক", ["শার্ট", "জুতা"]],
  ["খাবার", "ফল"],
];`,
  c: `function allLinks(menu) {
  const links = [];
  const open = (items, depth) => {
    for (const x of items) {
      if (Array.isArray(x)) {
        open(x, depth + 1); // ভেতরে বাক্স, খোলো
      } else {
        links.push(x); //@ {depth} ধাপ ভেতরে পেলাম **{x}**, তালিকায় রাখলাম।
      }
    }
  };
  open(menu, 0);
  return links;
}
allLinks(menu); //@ সার্চ করা যাবে **{R.length}**টা লিংকে।`,
  v: (v) => { let n = 0; const f = (x) => Array.isArray(x) ? { n: '📂', id: n++, kids: x.map(f) } : { n: x, id: n++ }; return [zN('মেনু', f(v.menu), { bw: 66, c: (q) => q.kids ? 'a' : q.n === v.x && !v.R ? 'on' : v.links?.includes(q.n) ? 'ok' : '' }), zA('সব লিংক', v.links, { slots: 5, cw: 80, c: () => 'ok' })]; } });
R('deep-clone', { t: 'প্রোফাইল এডিট, তারপর “বাতিল”', s: '✏️ প্রোফাইল এডিটের ফর্ম। তুমি শহর বদলালে, তারপর **Cancel** চাপলে। আসল ডেটা যেন **একটুও না বদলায়**, তাই ফর্ম কাজ করে পুরো আলাদা কপিতে।', u: 'ফর্মের খসড়া, undo এর snapshot, গেম save, Redux এ ভুল করে বদলানো ঠেকানো।',
  d: `const profile = { name: "রিমি", address: { city: "ঢাকা" }, tags: ["বই", "গান"] };`,
  c: `function deepCopy(x) {
  if (typeof x !== "object" || x === null) return x;
  const copy = Array.isArray(x) ? [] : {};
  for (const key in x) {
    copy[key] = deepCopy(x[key]); //@ **{key}** কপি হলো: {typeof copy[key] === "object" ? "পুরো নতুন বাক্স" : copy[key]}
  }
  return copy;
}
function editThenCancel(profile) {
  const draft = deepCopy(profile);
  draft.address.city = "সিলেট"; //@ ফর্মে শহর লিখলে **{draft.address.city}**। আসলটায় এখনো {profile.address.city}।
  return profile; // Cancel: খসড়া ফেলে দাও
}
editThenCancel(profile).address.city; //@ Cancel এর পর শহর **{R}**, যেমন ছিল তেমনই! ✅`,
  v: (v) => { const r = (o) => o ? [['name', o.name, ''], ['city', o.address?.city ?? '…', o.address?.city && o.address.city !== v.profile.address.city ? 'on' : ''], ['tags', (o.tags || []).join(', ') || '…', '']] : []; return [Sc('c', 560, 150, [ob('o', -140, 0, '📁 আসল profile', r(v.profile).map((q) => [q[0], q[1], 'ok']), { w: 220 }), v.draft ? ob('d', 140, 0, v.R ? '🗑️ খসড়া (ফেলে দিলাম)' : '✏️ ফর্মের খসড়া', r(v.draft).map((q) => v.R ? [q[0], q[1], 'dimb'] : q), { w: 220 }) : bx('w', 140, 60, 200, 46, 'কপি হচ্ছে: ' + (v.key ?? '…'), 'on')])]; } });
R('find-same', { t: 'ডিজাইন টুলে কোন অংশ বেছেছ?', s: '🖱️ Figma র মতো টুলে বামে পেজ, ডানে তার **হুবহু প্রিভিউ**। বামে একটা বাটন বাছলে ডানেও **ঠিক একই জায়গার** বাটনটা জ্বলে ওঠে।', u: 'DevTools এ element বাছা, আগের-পরের HTML মেলানো, ভিজ্যুয়াল এডিটর।',
  d: `const makePage = () => ({ n: "body", kids: [
  { n: "মেনু", kids: [{ n: "লোগো" }] },
  { n: "লেখা", kids: [{ n: "ছবি" }, { n: "বাটন" }] },
] });`,
  c: `const page = makePage(), preview = makePage();
const picked = page.kids[1].kids[1]; // ইউজার বাটনে ক্লিক করলো
function highlight(a, b) {
  const same = a === picked; //@ বামে **{a.n}** এ, ডানেও **{b.n}** এ। এটাই কি বাছা জিনিস? {same ? "হ্যাঁ!" : "না"}
  if (same) return b;
  for (let i = 0; i < (a.kids || []).length; i++) {
    const hit = highlight(a.kids[i], b.kids[i]);
    if (hit) return hit;
  }
  return null;
}
highlight(page, preview).n; //@ ডান পাশে **{R}** জ্বলে উঠলো। ✨`,
  v: (v) => { const g = (id, r, cur, pk) => zN(id, r, { bw: 58, gap: 10, c: (n) => n === cur ? (v.same ? 'ok' : 'on') : n === pk ? 'b' : '' }); return [v.page && v.preview ? Row(g('এডিটর', v.page, v.a, v.picked), g('প্রিভিউ', v.preview, v.b)) : null]; } });
R('promise-all', { t: 'ড্যাশবোর্ড একবারে দেখাও', s: '📊 ড্যাশবোর্ডে লাগে ৩টা API: প্রোফাইল, অর্ডার, নোটিফিকেশন। একটার পর একটা না এনে **সব একসাথে** চাও, আর **সবগুলো এলে তবেই** পেজ দেখাও।', u: 'পেজের সব ডেটা একসাথে, কয়েকটা ছবি upload, একসাথে অনেক ফাইল পড়া।',
  d: `const apis = [["প্রোফাইল", 300], ["অর্ডার", 500], ["নোটিফিকেশন", 150]]; // [নাম, কত ms]`,
  c: `const fetchApi = (name, ms, cb) => setTimeout(() => cb(name + " ✔"), ms); // নকল সার্ভার
function loadAll(apis, onReady) {
  const results = [];
  let arrived = 0;
  apis.forEach(([name, ms], i) => {
    fetchApi(name, ms, (data) => {
      results[i] = data; // যে আগেই আসুক, নিজের জায়গায় বসে
      arrived++; //@ {now()}ms: **{name}** এলো, মোট {arrived} / {apis.length}
      if (arrived === apis.length) onReady(results);
    }); //@ **{name}** চাইলাম, উত্তরের জন্য **বসে না থেকে** পরেরটায় যাই।
  });
}
let screen = "লোডিং…";
loadAll(apis, (data) => { screen = data; });
screen; //@ {now()}ms এ পেজ তৈরি! একটা একটা করে আনলে লাগতো {apis.reduce((a, x) => a + x[1], 0)}ms। 🚀`,
  v: (v) => [Time('api', v.apis.map(([n, ms]) => ({ n, ev: [{ t: 0, to: Math.max(8, Math.min(v.now, ms)), s: v.now >= ms ? '✔' : '', c: v.now >= ms ? 'ok' : 'on' }] })), { max: Math.max(...v.apis.map((a) => a[1])) + 80, now: v.now, tick: 100 }), Win('pg', 300, 46, [{ k: 's', x: 12, y: 6, w: 276, h: 34, s: v.R ? '📊 ড্যাশবোর্ড তৈরি' : '⏳ লোডিং…', c: v.R ? 'ok' : 'dim' }])] });
R('event-emitter', { t: '“কার্টে যোগ হলো!” সবাইকে জানাও', s: '🔔 “কার্টে যোগ” চাপলে একসাথে তিন জায়গা বদলায়: কার্টের ব্যাজ, ছোট বার্তা, আর হিসাবের খাতা। বাটন কাউকে **চেনে না**, শুধু ঘণ্টা বাজায়। যারা শুনছে তারা নিজের কাজ করে।', u: 'DOM এর addEventListener, চ্যাটের নতুন মেসেজ, Node.js এর EventEmitter।',
  d: `const clicks = ["🍎", "🥛"];`,
  c: `const listeners = {};
const on = (event, fn) => (listeners[event] ??= []).push(fn);
const emit = (event, data) => listeners[event]?.forEach((fn) => fn(data));
const ui = { badge: 0, toast: "", log: [] };
function setup() {
  on("cart:add", () => ui.badge++); //@ **ব্যাজ** শুনতে শুরু করলো।
  on("cart:add", (item) => { ui.toast = item + " যোগ হয়েছে!"; }); //@ **বার্তা** শুনতে শুরু করলো।
  on("cart:add", (item) => ui.log.push(item)); //@ **হিসাবের খাতা** শুনতে শুরু করলো।
}
setup();
for (const item of clicks) {
  emit("cart:add", item); //@ 🔔 ঘণ্টা বাজলো: {item}! ব্যাজ {ui.badge}, বার্তা “{ui.toast}”, খাতায় {ui.log}
}
ui.badge; //@ বাটনের কোডে হাত না দিয়েই যত খুশি listener জোড়া যায়। ব্যাজ: **{R}**`,
  v: (v) => { const n = v.listeners?.['cart:add']?.length || 0, u = v.ui || {}, hot = v.item && !v.R; return [Sc('em', 620, 190, [bx('b', -220, 90, 150, 50, '🛒 কার্টে যোগ', hot ? 'on' : 'a'), [['🔴 ব্যাজ: ' + (u.badge ?? 0)], ['💬 ' + (u.toast || 'বার্তা')], ['📒 ' + ((u.log || []).join(' ') || 'খাতা')]].map(([s], i) => i < n ? [bx('l' + i, 190, 30 + i * 62, 210, 44, s, hot ? 'ok' : ''), ar('a' + i, -142, 90, 82, 30 + i * 62, hot ? 'good' : '')] : null)])]; } });
R('get-path', { t: 'অ্যাপের ভাষা বদলানো', s: '🌐 অ্যাপের সব লেখা ভাষার ফাইলে থাকে। কোডে লেখা `t("home.title")`, আর সেটা ফাইলের ভেতরে **ঠিকানা ধরে হেঁটে** বাংলা লেখাটা আনে। না পেলে অ্যাপ ভাঙবে না, key টাই দেখাবে।', u: 'i18n লাইব্রেরি, lodash `get`, config ফাইল পড়া, ফর্মের error।',
  d: `const bangla = {
  home: { title: "স্বাগতম", button: { start: "শুরু করো" } },
  cart: { empty: "কার্ট খালি" },
};
const key = "home.button.start";`,
  c: `function t(bangla, key) {
  let here = bangla;
  for (const part of key.split(".")) {
    here = here?.[part]; //@ **{part}** দরজা খুললাম → {here === undefined ? "কিছু নেই!" : typeof here === "string" ? "“" + here + "”" : "ভেতরে আরও দরজা"}
  }
  return here ?? key;
}
t(bangla, key); //@ বাটনে লেখা উঠলো **“{R}”** 🇧🇩`,
  v: (v) => { const f = (o, n, p) => ({ n, o, p, kids: typeof o === 'object' && o ? Object.entries(o).map(([k, x]) => f(x, k, p ? p + '.' + k : k)) : [] }), root = f(v.bangla, '🌐', ''); return [zN('ভাষার ফাইল', root, { bw: 66, c: (n) => n.o === v.here && v.here !== undefined ? (v.R ? 'ok' : 'on') : n.p && (v.key + '.').startsWith(n.p + '.') ? 'a' : '', note: (n) => typeof n.o === 'string' ? n.o : '' })]; } });
R('pipe', { t: 'চেকআউটের দাম হিসাব', s: '🧾 দাম ৳১০০০ → কুপন ছাড় → ভ্যাট → ডেলিভারি → পূর্ণ টাকা। প্রতিটা ধাপ **ছোট আলাদা ফাংশন**, `pipe` দিয়ে কারখানার বেল্টের মতো জোড়া। নতুন নিয়ম এলে শুধু একটা ধাপ বসাও।', u: 'ছবির ফিল্টার পরপর, ডেটা পরিষ্কার করা, Express middleware।',
  d: `const price = 1000;
const coupon = 10, vat = 5, delivery = 60; // %, %, টাকা`,
  c: `const steps = [
  ["কুপন", (p) => p - (p * coupon) / 100],
  ["ভ্যাট", (p) => p + (p * vat) / 100],
  ["ডেলিভারি", (p) => p + delivery],
  ["পূর্ণ টাকা", Math.round],
];
const trail = [];
const pipe = (steps) => (value) => {
  for (const [name, fn] of steps) {
    const before = value;
    value = fn(value);
    trail.push(value); //@ **{name}**: ৳{before} → **৳{value}**
  }
  return value;
};
pipe(steps)(price); //@ মোট দিতে হবে **৳{R}** 💳`,
  v: (v) => { const n = v.trail?.length || 0, st = ['দাম', ...(v.steps || []).map((s) => s[0])]; return [Flow('বেল্ট', st, n, '৳' + (n ? v.trail.at(-1) : v.price), { sp: 124 })]; } });
