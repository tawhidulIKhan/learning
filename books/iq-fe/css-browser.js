/* Frontend Interview 2027: আধুনিক CSS আর ব্রাউজার/পারফরম্যান্স */
QA.add('iq-fe', 'css', [
  { lv: 1, link: 'fe-specificity', q: 'CSS specificity কীভাবে হিসাব হয়? Cascade layer (`@layer`) কী বদলেছে?',
    eg: 'অলিম্পিকের পদক তালিকা: ১০০টা রুপা (class) নিয়েও একটা সোনার (id) কাছে হার। `@layer` হলো **আলাদা টুর্নামেন্ট**: পরের টুর্নামেন্টের যে কেউ আগেরটার চ্যাম্পিয়নকেও হারায়।',
    a: ['Specificity তিন ঘরের সংখ্যা: (id, class/attribute/pseudo-class, element)। বড়টা জেতে, সমান হলে পরে লেখাটা। `!important` সবার উপরে।',
      '`@layer` এখন specificity এর আগেও আরেকটা ধাপ এনেছে: যে layer পরে লেখা সে-ই জেতে, আগেরটার selector যত জোরালোই হোক। তাই reset, library, component আর utility আলাদা layer এ রাখলে specificity এর যুদ্ধ আর হয় না।'],
    code: '@layer reset, base, components, utilities;\n@layer utilities { .mt-0 { margin-top: 0; } }' },
  { lv: 1, link: 'fe-grid-fill', q: 'Flexbox আর Grid এর পার্থক্য কী? কখন কোনটা?',
    eg: 'Flexbox হলো মালার পুঁতি: এক সুতায় সাজানো। Grid হলো দাবার ছক: **আগে ঘর**, তারপর গুটি। দুটো মিলিয়েও চলে: পাতাটা Grid, ভেতরের menu Flex।',
    a: ['Flexbox এক দিকে সাজায় (সারি বা কলাম), ভেতরের জিনিসের মাপ দেখে জায়গা ভাগ করে। Navbar, বাটনের সারি, এক লাইনের জিনিসে ভালো।',
      'Grid দুই দিকে একসাথে সাজায়, আগে ঘরগুলো ঠিক করে, তারপর জিনিস বসায়। পুরো পাতার layout, card এর গ্রিড, dashboard এ ভালো।',
      'সহজ নিয়ম: content থেকে layout হলে Flex, layout থেকে content হলে Grid।'],
    code: `.navbar {              /* এক সারি: Flex */
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.page {                /* পুরো পাতা: Grid */
  display: grid;
  grid-template: "head head" auto
                 "side main" 1fr / 240px 1fr;
}` },
  { lv: 2, q: 'Container query কী? Media query থেকে কোথায় ভালো?',
    eg: 'পানি যে গ্লাসে ঢালো সেই গ্লাসের আকার নেয়, টেবিল কত বড় তা দেখে না। Card ও তাই করুক: **নিজের বাক্সটা** দেখে সাজুক, পুরো স্ক্রিন না।',
    a: ['Media query দেখে পুরো স্ক্রিনের মাপ। Container query দেখে component যে বাক্সে বসেছে তার মাপ।',
      'একই card sidebar এ সরু আর main এ চওড়া হতে পারে। Container query দিয়ে card নিজেই ঠিক করে কীভাবে দেখাবে, পাতা কী তা না জেনেই। Design system এর জন্য এটা বড় পরিবর্তন।'],
    code: `.card-wrap { container-type: inline-size; }
@container (min-width: 400px) {
  .card { display: grid; grid-template-columns: 120px 1fr; }
}` },
  { lv: 2, q: '`:has()` selector কেন এত গুরুত্বপূর্ণ?',
    eg: 'এতদিন CSS এ parent এর উপর ভরসা করে child কে সাজানো যেত, উল্টোটা যেত না। `:has()` এ প্রথমবার parent বলতে পারে: “আমার **ভেতরে কে আছে** দেখে আমি সাজবো”।',
    a: ['এটা “parent selector”: ভেতরে কী আছে দেখে বাইরের element কে style দেওয়া যায়। আগে এর জন্য JavaScript লাগতো।'],
    code: `/* ছবি থাকলে card অন্যরকম */
.card:has(img) { padding: 0; }
/* ভুল ইনপুট থাকলে পুরো form লাল */
form:has(:user-invalid) { border-color: red; }` },
  { lv: 2, q: 'CSS এ এখন আর কী কী নতুন জিনিস আছে যা আগে JS লাগতো?',
    eg: 'একসময় tooltip, মেনু আর animation এর জন্য একেকটা লাইব্রেরি নামাতে হতো। এখন ব্রাউজারেই **তৈরি** আছে। যে কোড লেখোনি, তাতে bug ও নেই।',
    a: ['- **Nesting**: SCSS এর মতো ভেতরে ভেতরে লেখা, এখন সরাসরি CSS এ',
      '- **View Transitions**: পাতা বা state বদলানোর সময় সুন্দর animation, অন্য পাতায় গেলেও (`@view-transition`)',
      '- **Anchor positioning**: tooltip বা dropdown কে একটা element এর পাশে আটকে রাখা',
      '- **Popover API**: `popover` attribute দিলেই উপরে ভাসা মেনু, বাইরে click এ বন্ধ, Esc এ বন্ধ',
      '- **Scroll-driven animation**: scroll এর সাথে animation',
      '- `@starting-style`: `display: none` থেকে আসার animation',
      'ব্যবহারের আগে সাপোর্ট দেখে progressive enhancement হিসেবে দাও।'],
    code: `<button popovertarget="menu">মেনু</button>
<div id="menu" popover>
  <a href="/profile">প্রোফাইল</a>
</div>
<!-- খোলা, বাইরে click এ বন্ধ, Esc এ বন্ধ: এক লাইন JS ও লাগেনি -->` },
  { lv: 1, link: 'fe-box-model', q: 'Box model কী? `box-sizing: border-box` কেন দেয়?',
    eg: 'উপহারের বাক্স: ভেতরে জিনিস, চারপাশে তুলা (padding), তারপর বাক্সের গা (border)। `width: 200px` বললে ব্রাউজার ধরে নেয় শুধু **জিনিসটার** মাপ বলেছ। `border-box` মানে পুরো বাক্সের মাপ।',
    a: ['প্রতিটা element একটা বাক্স: content, তার চারপাশে padding, তারপর border, তারপর margin।',
      'ডিফল্ট `content-box` এ `width` শুধু content এর মাপ, padding আর border যোগ হয়ে বাক্স বড় হয়ে যায়। `border-box` এ width মানে পুরো বাক্স, হিসাব সহজ। তাই প্রায় সবাই শুরুতেই `*{box-sizing:border-box}` দেয়।'],
    code: `.a { width: 200px; padding: 20px; border: 5px solid; }
/* চওড়া হলো 200 + 40 + 10 = 250px */

*, *::before, *::after { box-sizing: border-box; }
/* এখন একই .a ঠিক 200px, ভেতরের জায়গা 150px */` },
  { lv: 2, link: 'fe-stacking', q: 'z-index কাজ করছে না কেন? Stacking context কী?',
    eg: 'টিলার নিচের বাড়ির ছাদে উঠেও তুমি টিলার উপরের বাড়ির নিচেই। ৯৯৯৯ তলা উঠলেও হিসাবটা **নিজের বাড়ির ভেতরের**।',
    a: ['z-index শুধু একই stacking context এর ভেতরে তুলনা হয়। Parent element যদি নতুন context বানায়, ভেতরে z-index: 9999 দিলেও সে parent এর বাইরের জিনিসের উপরে উঠতে পারবে না।',
      'নতুন context বানায়: `position` সহ z-index, `opacity < 1`, `transform`, `filter`, `isolation: isolate`, `will-change` ইত্যাদি।',
      'Modal আর tooltip এর জন্য এখন `<dialog>` আর popover ভালো, ওরা top layer এ যায়, z-index এর ঝামেলাই নেই।'],
    code: `.card { transform: translateY(-2px); }     /* চুপচাপ নতুন বাড়ি (context) বানালো */
.card .tooltip { z-index: 9999; }          /* .card এর ভেতরেই ৯৯৯৯ */
.header { position: relative; z-index: 2; }/* তাই header তবু উপরে */

/* সমাধান: tooltip কে popover বানাও, সে সবার উপরের তলায় (top layer) যায় */` },
  { lv: 1, q: 'Responsive design এর আধুনিক কৌশলগুলো কী?',
    eg: 'পানির মতো ভাবো, ইটের মতো না। তিনটা মাপের জন্য তিনটা নকশা না বানিয়ে এমন নিয়ম দাও যাতে layout **যেকোনো মাপে নিজেই মানিয়ে নেয়**।',
    a: ['- Mobile first: ছোট স্ক্রিনের style আগে, বড় স্ক্রিনে যোগ করো',
      '- `clamp()` দিয়ে fluid মাপ: `font-size: clamp(1rem, 2.5vw, 1.5rem)`',
      '- Grid এর `repeat(auto-fill, minmax(240px, 1fr))`: media query ছাড়াই কলাম বদলায়',
      '- Container query component এর জন্য',
      '- `dvh` ইউনিট মোবাইলের বদলানো address bar এর জন্য',
      '- Logical property (`margin-inline`) যাতে RTL ভাষায়ও ঠিক থাকে'],
    code: `h1 { font-size: clamp(1.5rem, 4vw, 3rem); }      /* ছোটও না, বিশালও না */

.cards {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}
.hero { min-height: 100dvh; }                     /* মোবাইলের address bar সহ ঠিক */` },
  { lv: 2, link: 'fe-tw-dynamic', q: 'Tailwind এর সুবিধা-অসুবিধা কী? v4 এ কী বদলেছে?',
    eg: 'সেলাই করা জামা না কিনে **লেগো** দিয়ে জামা বানানো: ছোট ছোট তৈরি টুকরা জুড়ে দাও। দ্রুত, আর সবার জামা একই মাপে মেলে। তবে টুকরার গাদাটা দেখতে একটু ভিড় লাগে।',
    a: ['সুবিধা: নাম ভাবতে হয় না, style আর markup একসাথে, ব্যবহার না হওয়া CSS বাদ যায়, design token মেনে চলা সহজ। অসুবিধা: HTML ভারী দেখায়, আর ক্লাসের নাম জোড়া লাগিয়ে বানালে (`bg-${color}-500`) কাজ করে না।',
      'v4 এ config এখন CSS এ (`@theme`), JS ফাইল লাগে না। Engine নতুন করে লেখা, অনেক দ্রুত। আধুনিক CSS (cascade layer, container query) দিয়েই বানানো।'],
    code: `// ভুল: Tailwind কোড চালায় না, শুধু পড়ে। এই নাম সে খুঁজে পায় না
<p className={\`bg-\${color}-500\`} />

// ঠিক: পুরো নাম লেখা থাকুক
const tone = { ok: 'bg-green-500', bad: 'bg-red-500' };
<p className={tone[status]} />

// v4 এ config এখন CSS এ:  @theme { --color-brand: #0f766e; }` },
  { lv: 2, q: 'CSS-in-JS (runtime) নিয়ে এখন সবাই সতর্ক কেন?',
    eg: 'রেস্টুরেন্টে বসে প্রতি অতিথির জন্য **তখনই থালা বানানো**, আর আগে থেকে ধোয়া থালা সাজিয়ে রাখা। খাবার একই, কিন্তু প্রথমটায় সবাই অপেক্ষা করে।',
    a: ['styled-components বা emotion এর মতো runtime লাইব্রেরি রেন্ডারের সময় style বানায় আর পাতায় ঢোকায়। এতে বাড়তি JS, ধীর রেন্ডার হয়, আর Server Component এ ঠিকমতো চলে না।',
      'এখনকার পছন্দ: CSS Modules, Tailwind, বা zero-runtime লাইব্রেরি (vanilla-extract, Panda, StyleX), যারা build এর সময় আসল CSS ফাইল বানায়।'],
    code: `// runtime: প্রতি রেন্ডারে JS চলে style বানায়
const Button = styled.button\`color: \${(p) => p.color};\`;

// zero-runtime (vanilla-extract): build এর সময়ই আসল .css ফাইল
import { style } from '@vanilla-extract/css';
export const button = style({ color: 'var(--brand)', padding: 8 });` },
  { lv: 1, link: 'fe-position', q: '`position` এর মানগুলোর পার্থক্য কী?',
    eg: '**relative**: বেঞ্চে বসেই একটু কাত হওয়া। **absolute**: বেঞ্চ ছেড়ে দেয়ালে টাঙানো। **fixed**: চশমার কাচের স্টিকার, যেদিকে তাকাও সাথে যায়। **sticky**: বসাই আছে, ছাদে ঠেকলে আটকে যায়।',
    a: ['- `static`: এমনিতে যেখানে বসে সেখানেই (normal flow)',
      '- `relative`: নিজের জায়গা থেকে সরে, কিন্তু জায়গাটা রেখে দেয়। ভেতরের absolute element এটাকে ধরেই বসে।',
      '- `absolute`: normal flow থেকে বের হয়ে যায়, কাছের positioned parent ধরে বসে',
      '- `fixed`: স্ক্রিন ধরে বসে (তবে parent এ `transform` থাকলে সেটা ধরে!)',
      '- `sticky`: scroll করতে করতে একটা জায়গায় আটকে যায়, তবে parent এর ভেতরেই থাকে'],
    code: `.card { position: relative; }                       /* ভেতরের badge এর ঠিকানা */
.badge { position: absolute; top: 8px; right: 8px; }/* card এর কোণায় */
.chat { position: fixed; bottom: 16px; right: 16px; }
th { position: sticky; top: 0; }                    /* scroll করলেও table এর মাথা থাকে */` },
  { lv: 2, q: 'Animation মসৃণ রাখতে কোন property animate করবে?',
    eg: 'ছবির ফ্রেমটা হাতে ধরে সরানো সহজ (`transform`)। কিন্তু দেয়াল সরিয়ে ছবি সরাতে গেলে (`left`, `width`) **পুরো ঘর আবার মাপতে** হয়, প্রতি সেকেন্ডে ৬০ বার।',
    a: ['`transform` আর `opacity`। এগুলো শুধু composite ধাপে কাজ করে, GPU তে চলে, layout বা paint আবার করতে হয় না।',
      '`width`, `top`, `margin` animate করলে প্রতি frame এ layout হয়, ঝাঁকুনি আসে। আর `prefers-reduced-motion` মেনে চলো, কারো কারো animation এ শারীরিক অসুবিধা হয়।'],
    code: `.drawer { transform: translateX(-100%); transition: transform .25s; }
.drawer.open { transform: none; }          /* left: 0 দিয়ে করলে ঝাঁকুনি খেতো */

@media (prefers-reduced-motion: reduce) {
  .drawer { transition: none; }
}` },
]);

QA.add('iq-fe', 'browser', [
  { lv: 1, link: 'fe-url-journey', q: 'ব্রাউজারে URL লিখে Enter চাপলে কী কী হয়?',
    eg: 'অচেনা কাউকে চিঠি লেখা: ফোনবুকে **ঠিকানা** (DNS), ফোন করে “আছেন?” (TCP), দুজনের **গোপন ভাষা** ঠিক করা (TLS), তারপর চিঠি (HTTP)। উত্তর আসে নকশা হয়ে, সেটা দেখে ব্রাউজার ছবি আঁকে।',
    a: ['- DNS দিয়ে domain থেকে IP',
      '- TCP + TLS handshake (HTTP/3 হলে QUIC, এক ধাপে)',
      '- HTTP request, সার্ভার (বা CDN) উত্তর দেয়',
      '- HTML parse করে DOM, CSS parse করে CSSOM',
      '- দুটো মিলে render tree, তারপর layout (কোথায় কত বড়), paint, composite',
      '- পথে `<script>` পেলে parse থামে, যদি না `defer`/`async`/module হয়',
      'প্রতিটা ধাপে কী optimize করা যায় বলতে পারলে উত্তর Senior লেভেলের হয়।'],
    code: `// নিজের পাতায় প্রতিটা ধাপে কত ms গেলো? Console এ চালাও:
const n = performance.getEntriesByType('navigation')[0];
console.table({
  DNS: n.domainLookupEnd - n.domainLookupStart,
  'TCP + TLS': n.connectEnd - n.connectStart,
  'সার্ভারের ভাবা': n.responseStart - n.requestStart,
  'HTML নামা': n.responseEnd - n.responseStart,
  'DOM তৈরি': n.domInteractive - n.responseEnd,
});` },
  { lv: 2, link: 'fe-layout-thrash', q: 'Reflow, repaint আর composite এর পার্থক্য কী? Layout thrashing কী?',
    eg: 'দেয়াল সরালে পুরো ঘর **আবার মাপতে** হয় (reflow)। দেয়ালে রঙ করলে শুধু রঙ (repaint)। ছবির ফ্রেম সরালে কিছুই না (composite)। আর প্রতিটা চেয়ারের জন্য আলাদা করে ফিতা আনতে যাওয়াই thrashing।',
    a: ['- **Reflow (layout)**: মাপ বা জায়গা বদলালে, সবচেয়ে খরচের',
      '- **Repaint**: রঙ বদলালে, layout না',
      '- **Composite**: শুধু transform/opacity, সবচেয়ে সস্তা',
      'Layout thrashing মানে loop এ পড়া (`offsetHeight`) আর লেখা (`style.height`) মিশিয়ে ফেলা। প্রতিবার পড়ার আগে ব্রাউজারকে layout করতে হয়। সমাধান: আগে সব পড়ো, তারপর সব লেখো, বা `requestAnimationFrame` এ লেখো।'],
    code: `// খারাপ: পড়া-লেখা-পড়া-লেখা, প্রতি পাকে নতুন layout
boxes.forEach((b) => { b.style.height = b.offsetWidth + 'px'; });

// ভালো: আগে সব মাপো, পরে সব বদলাও
const widths = boxes.map((b) => b.offsetWidth);
boxes.forEach((b, i) => { b.style.height = widths[i] + 'px'; });` },
  { lv: 1, link: 'fe-cls', q: 'Core Web Vitals কী কী? ভালো মান কত?',
    eg: 'রেস্টুরেন্টকে তিন প্রশ্নে বিচার করো: খাবার কত দ্রুত এলো (**LCP**), ডাকলে ওয়েটার কত দ্রুত সাড়া দিলো (**INP**), আর খেতে খেতে টেবিলটা নড়লো কি না (**CLS**)।',
    a: ['Google এর তিনটা মাপ, আসল ইউজারের ডেটা থেকে (৭৫তম percentile):',
      '- **LCP** (Largest Contentful Paint): মূল জিনিস কত দ্রুত দেখা গেলো। ভালো ≤ 2.5s',
      '- **INP** (Interaction to Next Paint): click বা টাইপের পর স্ক্রিন বদলাতে কত সময়। ভালো ≤ 200ms। ২০২৪ এ এটা FID এর জায়গা নিয়েছে।',
      '- **CLS** (Cumulative Layout Shift): জিনিস হঠাৎ সরে যায় কতটা। ভালো ≤ 0.1'],
    code: `import { onLCP, onINP, onCLS } from 'web-vitals';

const send = (m) => navigator.sendBeacon('/vitals', JSON.stringify({
  name: m.name, value: m.value, rating: m.rating,   // 'good' | 'needs-improvement' | 'poor'
}));
onLCP(send); onINP(send); onCLS(send);              // আসল ইউজারের সংখ্যা` },
  { lv: 2, q: 'LCP খারাপ হলে কীভাবে ঠিক করবে?',
    eg: 'অতিথি বসে আছে মূল পদের জন্য। দেরি কোথায়? রান্নাঘর ধীর, ওয়েটার অর্ডারই **দেরিতে নিয়েছে**, নাকি থালাটা এত ভারী যে আনতে সময় লাগছে? না জেনে চুলার আঁচ বাড়িয়ে লাভ নেই।',
    a: ['আগে দেখো LCP element কোনটা (সাধারণত hero ছবি বা বড় heading), তারপর সময়টা ভাঙো:',
      '- সার্ভার ধীর (TTFB): CDN, cache, SSG',
      '- ছবি দেরিতে খোঁজা শুরু: HTML এ সরাসরি `<img>` রাখো (CSS background না), `fetchpriority="high"`, কখনো lazy না',
      '- ছবি ভারী: AVIF/WebP, ঠিক মাপ',
      '- Render আটকানো CSS/JS: critical CSS, বাকি JS `defer`',
      '- Font দেরি: `font-display: swap`, preload'],
    code: `<!-- খারাপ: CSS না নামা পর্যন্ত ব্রাউজার ছবিটার কথা জানেই না -->
<div class="hero" style="background-image: url(hero.jpg)"></div>

<!-- ভালো: HTML পড়ামাত্র জানে, আর আগে আনে -->
<img src="hero.avif" fetchpriority="high" width="1200" height="600" alt="ঈদ অফার">` },
  { lv: 2, q: 'INP খারাপ হলে কী করবে?',
    eg: 'ওয়েটারকে ডাকলে, সে বললো “দাঁড়ান, আগে সব থালা মুছে নিই”। তুমি চাও সে আগে **ঘাড় ঘুরিয়ে “আসছি” বলুক**, থালা পরে মুছুক।',
    a: ['INP খারাপ মানে ইউজার কিছু করলে main thread ব্যস্ত। তিন ভাগ: ইনপুটের আগে অপেক্ষা, handler চলার সময়, তারপর রেন্ডার।',
      '- লম্বা কাজ ভাঙো, `scheduler.yield()` দিয়ে মাঝে মাঝে ছেড়ে দাও',
      '- Handler এ শুধু জরুরি UI আপডেট, বাকিটা পরে (`startTransition`, বা `setTimeout`)',
      '- অদরকারি React রেন্ডার কমাও, বড় তালিকা virtualize করো',
      '- Third-party script কমাও বা পরে লোড করো',
      'খুঁজতে DevTools Performance প্যানেল, আর আসল ডেটার জন্য `web-vitals` লাইব্রেরির attribution।'],
    code: `button.addEventListener('click', async () => {
  showSpinner();                          // আগে চোখে দেখা যায় এমন সাড়া
  await new Promise((r) => setTimeout(r)); // ব্রাউজারকে আঁকতে দাও
  const result = heavyFilter(rows);       // তারপর ভারী কাজ
  render(result);
  setTimeout(() => sendAnalytics('filter')); // এটার কোনো তাড়া নেই
});` },
  { lv: 1, link: 'fe-lazy', q: 'Code splitting আর lazy loading কী?',
    eg: 'একদিনের বেড়াতে সারা বাড়ি কাঁধে নিও না। ছাতা লাগলে **তখন** কিনবে। settings পাতার কোড হোম পাতায় নামানোর দরকার নেই।',
    a: ['পুরো app এর JS একবারে না পাঠিয়ে ভাগ ভাগ করে পাঠানো। Route ধরে ভাগ সবচেয়ে সাধারণ, আর ভারী component (chart, editor, modal) `import()` দিয়ে দরকার হলে লোড।',
      'React এ `lazy(() => import(\'./Chart\'))` আর `<Suspense>`। সাবধান: খুব ছোট ছোট ভাগ করলে request এর waterfall হয়।'],
    code: `const Chart = lazy(() => import('./Chart'));   // আলাদা ফাইল, এখনো নামেনি

function Report() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onMouseEnter={() => import('./Chart')}      /* আঙুল কাছে এলেই নামানো শুরু */
              onClick={() => setOpen(true)}>চার্ট দেখো</button>
      {open && <Suspense fallback="আসছে…"><Chart /></Suspense>}
    </>
  );
}` },
  { lv: 2, link: 'fe-tree-shaking', q: 'Bundle ছোট রাখতে কী কী করবে?',
    eg: 'স্যুটকেস ভারী? আগে খুলে **ওজন করো** কোনটা ভারী। প্রায়ই দেখা যায় একটা জিনিসের জন্য পুরো টুলবক্স ঢুকে বসে আছে।',
    a: ['- Bundle analyzer দিয়ে দেখো কী কত বড়',
      '- ESM লাইব্রেরি নাও যাতে tree shaking কাজ করে, পুরো `lodash` না নিয়ে একটা function',
      '- ভারী লাইব্রেরির হালকা বিকল্প (moment এর বদলে Intl বা date-fns)',
      '- Polyfill শুধু যাদের দরকার',
      '- CI তে size budget বসাও, বেশি হলে PR আটকে যাবে'],
    code: `import _ from 'lodash';                 // পুরো লাইব্রেরি ঢুকলো
import debounce from 'lodash/debounce'; // শুধু একটা

// তারিখের জন্য লাইব্রেরিই লাগে না
new Intl.DateTimeFormat('bn-BD', { dateStyle: 'long' }).format(new Date());

// কে কত বড় দেখতে:  npx vite-bundle-visualizer` },
  { lv: 2, link: 'fe-http-cache', q: 'HTTP caching কীভাবে কাজ করে? `Cache-Control` এর মানগুলো কী?',
    eg: 'দুধের প্যাকেটে লেখা “এক বছর ভালো”: দোকানে যেতেই হয় না। “প্রতিবার **জিজ্ঞেস করে** খাবে”: ফোন করো, “ঠিক আছে” (304) শুনলে সেটাই খাও। নাম শুনে ঠকো না: `no-cache` মানে “রেখো না” নয়, ওটা `no-store`।',
    a: ['- `max-age=31536000, immutable`: hash ওয়ালা ফাইলের জন্য (`app.3f9a.js`), এক বছর',
      '- `no-cache`: রাখো, কিন্তু প্রতিবার সার্ভারে জিজ্ঞেস করো (ETag দিয়ে, না বদলালে 304)। HTML এর জন্য।',
      '- `no-store`: একদম রেখো না। ব্যক্তিগত বা গোপন ডেটা।',
      '- `stale-while-revalidate=60`: পুরনোটা এখনই দাও, পেছনে নতুন আনো',
      '- `private` নাকি `public`: CDN রাখতে পারবে কিনা'],
    code: `// Express: দুই ধরনের ফাইলে দুই নিয়ম
app.use('/assets', express.static('dist/assets', {
  immutable: true, maxAge: '1y',              // app.3f9a.js: বদলালে নামই বদলাবে
}));
app.get('/', (req, res) => {
  res.set('Cache-Control', 'no-cache');       // প্রতিবার জিজ্ঞেস, না বদলালে 304
  res.sendFile('index.html', { root: 'dist' });
});
app.get('/api/me', (req, res) => res.set('Cache-Control', 'no-store').json(req.user));` },
  { lv: 2, q: 'preload, prefetch, preconnect আর Speculation Rules এর পার্থক্য কী?',
    eg: 'দাওয়াতের দিন: রাস্তা আগে চিনে রাখা (**preconnect**), ভাত আগে বসানো (**preload**), কাল লাগতে পারে এমন বাজার আজ করা (**prefetch**), আর কালকের খাবার আজই **রেঁধে রাখা** (Speculation Rules)।',
    a: ['- `preconnect`: অন্য domain এর সাথে আগেই connection খুলে রাখো',
      '- `preload`: এই পাতায় এখনই লাগবে, তাড়াতাড়ি আনো (font, LCP ছবি)',
      '- `prefetch`: পরের পাতায় লাগতে পারে, ফাঁকা সময়ে আনো',
      '- **Speculation Rules API**: পরের পাতা আগে থেকে পুরো prerender করে রাখে, click করলে সাথে সাথে খোলে। JSON দিয়ে নিয়ম দেওয়া যায়, যেমন hover করলে prerender।'],
    code: `<link rel="preconnect" href="https://cdn.example.com">
<link rel="preload" href="/hind.woff2" as="font" type="font/woff2" crossorigin>
<link rel="prefetch" href="/checkout.js">

<script type="speculationrules">
{ "prerender": [{ "where": { "href_matches": "/product/*" }, "eagerness": "moderate" }] }
</script>` },
  { lv: 2, q: 'HTTP/2 আর HTTP/3 কী সুবিধা দিয়েছে?',
    eg: 'HTTP/1.1 এ এক লেনে একটা গাড়ি। HTTP/2 এ এক রাস্তায় অনেক গাড়ি, কিন্তু একটা উল্টালে **সবাই আটকে**। HTTP/3 এ প্রতিটা গাড়ির নিজের লেন, একজন আটকালে বাকিরা চলে।',
    a: ['- **HTTP/2**: এক connection এ অনেক request একসাথে (multiplexing), header compress। তাই আগের মতো ফাইল জোড়া লাগানো বা domain sharding এর দরকার কমেছে।',
      '- **HTTP/3**: TCP এর বদলে QUIC (UDP এর উপর)। একটা packet হারালে বাকি সব আটকে থাকে না, connection দ্রুত হয়, আর নেটওয়ার্ক বদলালেও (WiFi থেকে মোবাইল) connection টিকে থাকে। দুর্বল মোবাইল নেটওয়ার্কে বড় লাভ।'],
    code: `// কোন ফাইল কোন নিয়মে এলো? Console এ:
performance.getEntriesByType('resource')
  .map((r) => ({ file: r.name.split('/').pop(), proto: r.nextHopProtocol }));
// 'http/1.1' | 'h2' | 'h3'
// (অন্য domain এর ফাইলে Timing-Allow-Origin না থাকলে খালি দেখায়)` },
  { lv: 2, q: 'Service Worker কী? কী কাজে লাগে?',
    eg: 'বাড়ির গেটে বসা কেয়ারটেকার। চিঠি চাইলে আগে নিজের ড্রয়ার দেখে, না থাকলে ডাকঘরে যায়। ডাকঘর বন্ধ (offline)? **ড্রয়ারেরটাই** দিয়ে দেয়।',
    a: ['ব্রাউজার আর নেটওয়ার্কের মাঝে বসা একটা script, পাতা বন্ধ থাকলেও চলতে পারে। Request ধরে নিজের মতো উত্তর দিতে পারে।',
      'কাজ: offline চালানো (PWA), নিজের cache কৌশল, push notification, background sync। সাবধান: ভুল cache নিয়মে ইউজার পুরনো version এ আটকে থাকতে পারে, তাই version আর update এর পরিকল্পনা লাগে। শুধু HTTPS এ চলে।'],
    code: `// sw.js: আগে নেট, না পেলে cache
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open('v2');            // নতুন version এ নাম বদলাও
    try {
      const res = await fetch(e.request);
      cache.put(e.request, res.clone());
      return res;
    } catch {
      return (await cache.match(e.request)) ?? new Response('নেট নেই', { status: 503 });
    }
  })());
});` },
  { lv: 2, q: 'Web Worker কখন ব্যবহার করবে?',
    eg: 'দোকানের একমাত্র লোক যদি পেছনের ঘরে হিসাব মেলাতে বসে, সামনে কাস্টমার দাঁড়িয়ে থাকে। Worker হলো পেছনের ঘরে **আলাদা একজন হিসাবরক্ষক**। কথা হয় চিরকুটে (`postMessage`)।',
    a: ['Main thread এর বাইরে আলাদা thread এ JS চালাতে। ভারী হিসাব (ছবি প্রসেস, বড় JSON parse, encryption, search index) সেখানে পাঠালে UI আটকায় না।',
      'Worker DOM ছুঁতে পারে না, `postMessage` দিয়ে কথা বলে। বড় ডেটা কপি না করে `transfer` করা যায়। Comlink এর মতো লাইব্রেরি কাজটা সহজ করে।'],
    code: `// main.js
const w = new Worker(new URL('./sum.js', import.meta.url), { type: 'module' });
w.postMessage(bigArray);
w.onmessage = (e) => console.log('মোট', e.data);   // এর মধ্যে UI একবারও আটকায়নি

// sum.js
self.onmessage = (e) => {
  self.postMessage(e.data.reduce((a, b) => a + b, 0));
};` },
  { lv: 2, link: 'fe-virtual', q: 'হাজার হাজার row এর তালিকা ধীর। কী করবে?',
    eg: 'ট্রেনের জানালা দিয়ে একবারে ৪টা গাছ দেখা যায়। বাকি হাজার গাছ **সাজিয়ে রাখার** কী দরকার?',
    a: ['Virtualization: শুধু স্ক্রিনে যতগুলো দেখা যায় (আর কয়েকটা বাড়তি) ততগুলোই DOM এ রাখো। Scroll করলে একই node গুলোতে নতুন ডেটা বসাও। TanStack Virtual বা react-window।',
      'সহজ বিকল্প: pagination বা infinite scroll। আর CSS এ `content-visibility: auto` দিলে স্ক্রিনের বাইরের অংশ আঁকা বাদ যায়।'],
    code: `// ১০,০০০ row, কিন্তু DOM এ কয়টা লাগবে?
const visible = ({ scrollTop, rowH, boxH, total, extra = 3 }) => {
  const from = Math.max(0, Math.floor(scrollTop / rowH) - extra);
  const to = Math.min(total, Math.ceil((scrollTop + boxH) / rowH) + extra);
  return { from, to, inDom: to - from };
};
console.log(visible({ scrollTop: 4000, rowH: 40, boxH: 400, total: 10000 })); // { from: 97, to: 113, inDom: 16 }` },
  { lv: 3, q: 'bfcache কী? কেন পাতা bfcache এ যায় না?',
    eg: 'ঘর থেকে বেরোলে, ফিরে এসে দেখো চা এখনো গরম, বই খোলা। ব্রাউজার পুরো পাতাটা **জমিয়ে রাখে**। কিন্তু দরজায় “বেরোলেই সব ভাঙো” (`unload`) লেখা থাকলে আর রাখতে পারে না।',
    a: ['Back/forward cache: পেছনে গেলে ব্রাউজার পুরো পাতাটা memory থেকে সাথে সাথে ফিরিয়ে আনে, JS এর state সহ। এর চেয়ে দ্রুত হয় না।',
      'যেসব কারণে বাদ পড়ে: `unload` event listener, `Cache-Control: no-store`, খোলা WebSocket বা IndexedDB লেনদেন। DevTools এর Application > Back/forward cache এ কারণ দেখায়। `unload` এর বদলে `pagehide` ব্যবহার করো।'],
    code: `// addEventListener('unload', save);      এই এক লাইনে bfcache নষ্ট
addEventListener('pagehide', save);       // এটা নিরাপদ

addEventListener('pageshow', (e) => {
  if (e.persisted) refreshCartCount();    // জমানো পাতা ফিরলো, পুরনো সংখ্যা ঠিক করো
});` },
]);
