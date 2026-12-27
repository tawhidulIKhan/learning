/* Frontend Architecture: প্রশ্ন আর উত্তর (scale) */
QA.add('fe-arch', 'teams', [
  { lv: 2, q: 'Monorepo কী? কখন লাভ, কখন ঝামেলা?',
    eg: 'এক পরিবারের সবাই এক বাড়িতে, রান্নাঘর একটা। নুন ফুরালে **সবাই একসাথে জানে**। কিন্তু একজন রাতে গান বাজালে সবার ঘুম নষ্ট, তাই নিয়ম লাগে।',
    a: ['Monorepo মানে কয়েকটা app আর package এক git repo তে (Turborepo, Nx, pnpm workspace)।',
      '**লাভ**: design system এর বদল আর সেটা ব্যবহার করা তিনটা app একই PR এ বদলায়, version মেলানোর ঝামেলা নেই, কোড শেয়ার করা সহজ।',
      '**ঝামেলা**: ঠিক টুল ছাড়া CI প্রতিবার সবকিছু build করে, কার কোড কে দেখবে সেটা পরিষ্কার করতে হয় (`CODEOWNERS`), আর সীমানা না দিলে সবাই সবার কোড ধরে টানে।'],
    code: `// Nx বা Turborepo এর মূল বুদ্ধি: শুধু যা প্রভাবিত, তা-ই build করো
const deps = {
  'app-shop': ['ui', 'api'], 'app-admin': ['ui'], 'app-docs': [],
  ui: ['tokens'], api: [], tokens: [],
};
const affected = (changed) => {
  const hit = new Set([changed]);
  for (let grew = true; grew;) {
    grew = false;
    for (const [p, ds] of Object.entries(deps)) if (!hit.has(p) && ds.some((d) => hit.has(d))) { hit.add(p); grew = true; }
  }
  return [...hit].sort();
};
console.log(affected('tokens')); // [ 'app-admin', 'app-shop', 'tokens', 'ui' ]
console.log(affected('api')); // [ 'api', 'app-shop' ]`,
    pts: ['Monorepo মানে এক repo, এক app না। আলাদা আলাদা deploy হতে পারে'],
    follow: 'Monorepo আর monolith কি এক জিনিস?' },
  { lv: 3, q: 'Micro-frontend এ আলাদা টিমের অংশগুলো এক পাতায় কীভাবে জোড়া লাগে?',
    eg: 'মেলায় আলাদা আলাদা দোকান, কিন্তু **গেট আর রাস্তা একটাই**। কে কীভাবে দোকান সাজাবে তার ব্যাপার, তবে গেট, বিদ্যুৎ আর বর্জ্যের নিয়ম সবার এক।',
    a: ['জোড়া দেওয়ার উপায়:',
      '- **Route ধরে**: `/shop` এক app, `/account` আরেক app, সামনে একটা proxy। সবচেয়ে সহজ, আগে এটাই ভাবো',
      '- **Runtime এ** (Module Federation): এক পাতার ভেতরেই অন্য টিমের আলাদা deploy করা component লোড হয়',
      '- **Build এ** (npm package): সহজ, কিন্তু একসাথে deploy হয়, তাই আসলে স্বাধীন না',
      '- **iframe**: পুরো আলাদা, তবে মাপ, focus আর URL সামলানো কষ্টের',
      'Runtime এ জুড়লে React এর একটাই কপি ভাগ করা, একটা ভাঙলে বাকিটা টেকা, আর একই design token, এই তিনটা আগে ঠিক করো।'],
    flow: 'Browser > Proxy / Shell > Shop টিম | Account টিম | Search টিম',
    code: `// shell: অন্য টিমের অংশ আনে, না এলেও পাতা বাঁচে
const Recommendations = lazy(() =>
  import('reco/Widget').catch(() => ({ default: () => null }))     // reco টিমের সার্ভার বন্ধ? ওটুকু বাদ
);

export function ProductPage({ id }) {
  return (
    <>
      <ProductDetails id={id} />                                   {/* আমাদের */}
      <ErrorBoundary fallback={null}>
        <Suspense fallback={<Skeleton height={240} />}>            {/* জায়গা ধরা, লাফাবে না */}
          <Recommendations productId={id} />                       {/* চুক্তি: শুধু একটা id */}
        </Suspense>
      </ErrorBoundary>
    </>
  );
}`,
    pts: ['আগে route ধরে ভাগ, runtime জোড়া সত্যিই লাগলে তবে',
      'টিমের সমস্যা না থাকলে micro-frontend নতুন সমস্যা আনে, সমাধান না'] },
  { lv: 3, q: 'কয়েকটা টিম একই design system ব্যবহার করে। কারো কিছু না ভেঙে কীভাবে বদলাবে?',
    eg: 'শহরের সব সকেট একদিনে বদলে দিলে **সব বাড়ির টিভি বন্ধ**। আগে দুই ধরনের প্লাগ চলে এমন সকেট দাও, সবাই বদলালে তবে পুরনোটা তোলো।',
    a: ['- **Semver**: ভাঙলে major, নতুন কিছু minor, ঠিক করা patch',
      '- **আগে নতুনটা যোগ, পরে পুরনোটা বাদ**: পুরনো prop চলবে, তবে dev এ warning দেবে',
      '- **Codemod**: নাম বদলানোর কাজটা script করে দাও, ২০ টিমকে হাতে করতে বলো না',
      '- **চেহারার টেস্ট** (visual regression): ৪ পিক্সেল সরে যাওয়াও যেন চোখে পড়ে',
      '- কে এখনো পুরনোটা ব্যবহার করে তা গুনে দেখো, তারপর মোছো'],
    code: `const warned = new Set();
const normalizeButtonProps = ({ type, variant, ...rest }) => {
  if (type === undefined) return { variant: variant ?? 'primary', ...rest };
  if (!warned.has('type')) { warned.add('type'); console.log('সতর্কতা: type এর বদলে variant লেখো, v5 এ বাদ যাবে'); }
  return { variant: { main: 'primary', red: 'danger' }[type] ?? 'primary', ...rest };
};
console.log(normalizeButtonProps({ type: 'red' }).variant);
console.log(normalizeButtonProps({ type: 'main' }).variant);
console.log(normalizeButtonProps({ variant: 'danger' }).variant);
/* সতর্কতা: type এর বদলে variant লেখো, v5 এ বাদ যাবে     (একবারই)
   danger
   primary
   danger */`,
    pts: ['যোগ করো, সরাও, তারপর মোছো। কখনো এক ধাপে না'] },
  { lv: 2, q: 'দশ-পনেরো জনের টিমে সবাই একই নিয়মে কোড লিখবে, এটা কীভাবে নিশ্চিত করবে?',
    eg: 'রাস্তায় “দয়া করে আস্তে চালান” লেখা বোর্ড, আর একটা **স্পিড ব্রেকার**। কোনটায় গাড়ি আস্তে হয়, সবাই জানে।',
    a: ['নিয়ম তিন জায়গায় থাকে, উপর থেকে নিচে জোর কমে:',
      '- **মেশিন ধরে**: TypeScript strict, ESLint, formatter, bundle মাপার সীমা। PR এ লাল হয়, তর্ক শেষ',
      '- **সহজ পথটাই ঠিক পথ**: `npm run new:feature cart` দিলে ঠিক নিয়মে সাজানো ফোল্ডার তৈরি, টেস্ট সহ',
      '- **লেখা**: ছোট ADR আর উদাহরণ feature, “cart এর মতো করে লেখো”',
      'Review তে একই কথা তৃতীয়বার বলতে হলে ওটা lint rule বানানোর সময়।'],
    code: `// scripts/new-feature.mjs : ঠিক গঠনটাই সবচেয়ে সহজ
import { mkdir, writeFile } from 'node:fs/promises';

const name = process.argv[2];
if (!/^[a-z][a-z-]*$/.test(name ?? '')) throw new Error('নাম দাও, যেমন: npm run new:feature order-history');
const Name = name.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const dir = \`src/features/\${name}\`;

await mkdir(dir);                                    // আগে থেকেই থাকলে ভুল দেবে, মুছবে না
await writeFile(\`\${dir}/index.js\`, \`export { \${Name}Page } from './\${Name}Page.jsx';\\n\`);
await writeFile(\`\${dir}/\${Name}Page.jsx\`, \`export function \${Name}Page() {\\n  return <h1>\${Name}</h1>;\\n}\\n\`);
await writeFile(\`\${dir}/\${Name}Page.test.jsx\`, \`test.todo('\${Name}Page এর মূল কাজ');\\n\`);`,
    pts: ['ঠিক কাজটা যেন সবচেয়ে সহজ কাজ হয়'] },
]);
QA.add('fe-arch', 'quality', [
  { lv: 2, link: 'fe-error-boundary', q: 'একটা অংশ ভেঙে গেলে পুরো পাতা যেন সাদা না হয়, সেটা কীভাবে সাজাবে?',
    eg: 'জাহাজের তলায় অনেকগুলো **আলাদা খোপ**। একটায় পানি ঢুকলে দরজা বন্ধ, বাকি জাহাজ চলে। এক খোপের জাহাজ এক ফুটোতেই ডোবে।',
    a: ['React এ render এর সময়ের ভুল কোনো error boundary না ধরলে React পুরো app টাই সরিয়ে ফেলে, মানে সাদা স্ক্রিন। তাই খোপ বানাও:',
      '- একদম উপরে একটা, শেষ ভরসা',
      '- প্রতি route এ একটা',
      '- ঝুঁকির widget এ আলাদা (বিজ্ঞাপন, recommendation, third-party)',
      'কোনটা ছাড়া পাতা অর্থহীন আর কোনটা বাদ গেলে চলে, সেটা আগে ঠিক করো। মনে রেখো, error boundary event handler বা `setTimeout` এর ভুল ধরে না, সেগুলো নিজে ধরতে হয়। আর ভুল ধরা পড়লে Sentry তে পাঠাও, না হলে চুপচাপ ভাঙবে।'],
    code: `<ErrorBoundary FallbackComponent={FullPageError}>              {/* শেষ ভরসা */}
  <Header />
  <ErrorBoundary FallbackComponent={RouteError} resetKeys={[pathname]}>
    <ProductDetails />                                          {/* না থাকলে পাতা অর্থহীন */}
    <BuyButton />
    <ErrorBoundary fallback={null} onError={report}>            {/* বাদ গেলেও কেনা যায় */}
      <Recommendations />
    </ErrorBoundary>
  </ErrorBoundary>
</ErrorBoundary>`,
    pts: ['জিজ্ঞেস করো: “এটা ভাঙলেও কি মানুষ কিনতে পারবে?”'] },
  { lv: 3, link: 'fe-lazy', q: 'Performance কে architecture এর অংশ বানাবে কীভাবে, যাতে ধীরে ধীরে খারাপ না হয়?',
    eg: 'মাসের শেষে “এত খরচ হলো কীভাবে?” না ভেবে মাসের শুরুতেই **খামে খামে বাজেট**। প্রতিটা নতুন জিনিস কোন খাম থেকে আসবে, তখনই ঠিক হয়।',
    a: ['App একদিনে ধীর হয় না, প্রতি PR এ ১০ KB করে হয়। তাই একবার ঠিক করলে হবে না, **বাঁধ** লাগে:',
      '- **Budget**: যেমন প্রথম পাতার JavaScript ১৭০ KB (gzip), CI তে মাপা, বেশি হলে লাল',
      '- **ভাগ করা**: route ধরে, আর ভারী জিনিস (chart, editor) দরকার হলে তবে',
      '- **Third-party এর দরজা**: marketing এর নতুন script ও একই budget এ',
      '- **আসল মানুষের মাপ** (RUM): ল্যাবের Lighthouse না, ৭৫তম শতাংশ ইউজারের LCP, INP, CLS'],
    code: `import { gzipSync } from 'node:zlib';
const budget = { 'home.js': 1.0, 'chart.js': 60 };          // KB, gzip এর পর

const build = {                                              // আসলে dist/ থেকে পড়া
  'home.js': 'export const a = 1;'.repeat(200),
  'chart.js': 'x',
};
const report = Object.entries(build).map(([file, code]) => {
  const kb = gzipSync(code).length / 1024;
  return { file, ok: kb <= budget[file] };
});
console.log(report.every((r) => r.ok) ? 'budget ঠিক আছে' : 'বেশি হয়ে গেছে'); // budget ঠিক আছে
// কেউ home এ ভারী লাইব্রেরি আনলে: process.exit(1), PR লাল`,
    pts: ['যেটা CI তে মাপা হয় না, সেটা আস্তে আস্তে খারাপ হয়'],
    follow: 'Budget পার হয়ে গেছে কিন্তু feature টা জরুরি। কী করবে?' },
  { lv: 2, link: 'fe-test-trophy', q: 'বড় frontend app এর testing কৌশল কীভাবে সাজাবে?',
    eg: 'গাড়ি বানানোর সময় প্রতিটা বল্টু আলাদা দেখা হয়, ইঞ্জিন চালিয়ে দেখা হয়, আর **শেষে রাস্তায় চালিয়ে**। শুধু রাস্তায় চালালে কোন বল্টু ঢিলা জানা যায় না, শুধু বল্টু দেখলে গাড়ি চলে কি না জানা যায় না।',
    a: ['Architecture ভালো হলে টেস্টও সহজ, কারণ প্রতিটা অংশের টেস্ট আলাদা:',
      '- **নিয়ম** (সাধারণ function): unit, অনেকগুলো, মিলিসেকেন্ডে',
      '- **Feature** (component + hook + নকল network): সবচেয়ে বেশি ভরসা এখানে, Testing Library আর MSW',
      '- **টাকার পথ** (login, checkout): ৫-১০টা Playwright E2E',
      '- **চেহারা**: design system এর visual test',
      'টেস্ট করতে গিয়ে ১০টা জিনিস mock করতে হলে, সমস্যাটা টেস্টে না, **কোড সাজানোতে**।'],
    code: `// feature টেস্ট: ইউজার যা করে তাই, শুধু network নকল
test('কুপন দিলে মোট কমে', async () => {
  server.use(http.get('/api/cart', () => HttpResponse.json({ items: [{ id: 1, name: 'বই', price: 500, qty: 2 }] })));
  render(<CartPage />, { wrapper: AppProviders });

  await userEvent.type(await screen.findByLabelText('কুপন'), 'EID10');
  await userEvent.click(screen.getByRole('button', { name: 'লাগাও' }));

  expect(await screen.findByText('মোট: ৯০০ টাকা')).toBeVisible();
});
// CartPage এর ভেতরে Redux না Zustand, এই টেস্ট জানে না। বদলালেও টেস্ট টেকে`,
    pts: ['ভেতরে কীভাবে লেখা সেটা না, ইউজার যা দেখে তা টেস্ট করো'] },
  { lv: 3, q: 'Production এ frontend কেমন চলছে, সেটা কীভাবে জানবে?',
    eg: 'রেস্টুরেন্টের মালিক রান্নাঘরে বসে ভাবছে সব ভালো। অথচ **টেবিলে বসা মানুষ** চুপচাপ উঠে চলে যাচ্ছে। দেখতে হলে টেবিলের পাশে দাঁড়াতে হবে।',
    a: ['Server এর log এ দেখা যাবে সব 200 OK, অথচ ব্রাউজারে পাতা সাদা। তাই ব্রাউজার থেকেই তিন জিনিস পাঠাও:',
      '- **ভুল**: error, কোন version, কোন route, source map সহ (Sentry)',
      '- **গতি**: আসল ইউজারের LCP, INP, CLS (web-vitals)',
      '- **কাজ হচ্ছে কি না**: “checkout শুরু” আর “checkout শেষ” এর অনুপাত',
      'Alert দাও তৃতীয়টায়। আর পাঠানোর আগে ব্যক্তিগত তথ্য মুছে ফেলো, URL এ থাকা token সহ।'],
    code: `const clean = (url) => { const u = new URL(url); for (const k of ['token', 'email']) if (u.searchParams.has(k)) u.searchParams.set(k, 'x'); return u.pathname + u.search; };
const makeReporter = (send, version) => {
  const queue = [];
  return {
    add: (type, data) => queue.push({ type, version, ...data }),
    flush: () => { if (queue.length) send(queue.splice(0)); },        // পাতা লুকালে একসাথে
  };
};
const sent = [];
const r = makeReporter((batch) => sent.push(batch), '1.8.2');
r.add('error', { msg: 'x is undefined', page: clean('https://a.com/pay?token=abc&id=7') });
r.add('vital', { name: 'INP', value: 240 });
r.flush(); r.flush();
console.log(sent.length, sent[0].length); // 1 2
console.log(sent[0][0].page); // /pay?token=x&id=7
/* ব্রাউজারে: addEventListener('visibilitychange', () => document.hidden && r.flush());
   আর send = (b) => navigator.sendBeacon('/rum', JSON.stringify(b)) */`,
    pts: ['“আমার কম্পিউটারে চলে” না, “৭৫% মানুষের ফোনে চলে” সেটা মাপো'] },
  { lv: 3, link: 'fe-xss', q: 'Security কোন কোন সিদ্ধান্তে architecture এর স্তরেই ঠিক করে ফেলা যায়?',
    eg: 'প্রতিটা ঘরে তালা দিতে মনে রাখার চেয়ে **বাড়ির একটাই গেট, গেটে তালা**। একজন ভুলে গেলেও বাড়ি নিরাপদ।',
    a: ['৫০ জন ডেভেলপার প্রতিদিন মনে রাখবে, এমন ভরসা না করে এমনভাবে সাজাও যাতে ভুল করার সুযোগই না থাকে:',
      '- Session `HttpOnly` cookie তে, JavaScript token টা পড়তেই পারে না',
      '- HTML দেখানোর **একটাই** component, যার ভেতরে sanitize। `dangerouslySetInnerHTML` lint এ বন্ধ',
      '- কড়া CSP, নতুন third-party script আনতে হলে তালিকায় নাম তুলতে হয়',
      '- Server এর গোপন key client এ import হলে build ই ভাঙবে (`server-only`)',
      '- বাটন লুকানো অনুমতি না, আসল check সবসময় সার্ভারে'],
    code: `// shared/ui/SafeHtml.jsx : পুরো app এ HTML ঢোকার একমাত্র দরজা
import DOMPurify from 'dompurify';
export function SafeHtml({ html }) {
  // eslint-disable-next-line react/no-danger -- একমাত্র অনুমোদিত জায়গা
  return <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html) }} />;
}

// lib/payment-server.js
import 'server-only';                                  // ভুলে client এ import? build থামবে
export const secret = process.env.PAYMENT_SECRET;

// eslint: 'react/no-danger': 'error'   বাকি সব জায়গায় নিষেধ`,
    pts: ['নিরাপদ পথটাই যেন ডিফল্ট হয়'] },
]);
QA.add('fe-arch', 'evolve', [
  { lv: 3, q: 'দশ বছরের পুরনো jQuery app কে React এ নেবে কীভাবে, সব বন্ধ না করে?',
    eg: 'পুরনো সেতুতে গাড়ি চলছে। বন্ধ না করে **পাশে নতুন সেতু এক লেন করে**। এক লেন তৈরি, গাড়ি ওদিকে, তারপর পরেরটা। সবশেষে পুরনোটা ভাঙো।',
    a: ['পুরোটা আবার নতুন করে লেখা (big rewrite) প্রায়ই ডোবে: এক বছর ধরে নতুন feature বন্ধ, আর পুরনোটার ছোট ছোট নিয়ম কেউ মনে রাখেনি। তার বদলে **strangler** পদ্ধতি:',
      '- সামনে proxy, নতুন route নতুন app এ, বাকি সব পুরনোটায়',
      '- ছোট কিন্তু চোখে পড়ে এমন পাতা দিয়ে শুরু, অভিজ্ঞতা হয়',
      '- দুই app এর login, header আর token এক রাখো, ইউজার যেন টের না পায়',
      '- এক পাতার ভেতরে মেশাতে হলে পুরনো পাতায় React এর দ্বীপ',
      '- প্রতিটা পাতা সরানোর পর পুরনো কোড **মোছো**, নইলে দুইটাই চিরকাল থাকবে'],
    code: `// proxy এর সিদ্ধান্ত: তালিকা বড় হয়, পুরনো app ছোট হয়
const moved = [{ path: '/search', percent: 100 }, { path: '/cart', percent: 20 }];
const bucket = (id) => [...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 100, 7);

const target = (path, userId) => {
  const m = moved.find((r) => path === r.path || path.startsWith(r.path + '/'));
  return m && bucket(userId) < m.percent ? 'new' : 'old';
};
console.log(target('/search', 'u1')); // new
console.log(target('/profile', 'u1')); // old
const share = Array.from({ length: 1000 }, (_, i) => target('/cart', 'user' + i)).filter((x) => x === 'new').length;
console.log(share > 100 && share < 300); // true
// cart এ সমস্যা? percent: 0, এক মিনিটে সবাই পুরনোটায়`,
    pts: ['প্রতি ধাপের শেষে app পুরো চালু থাকবে, আর যেকোনো দিন থামা যাবে'],
    follow: 'কোন পাতা দিয়ে শুরু করবে, আর কেন?' },
  { lv: 3, q: 'একটা লাইব্রেরি বা framework বদলানোর সিদ্ধান্ত কীভাবে নেবে?',
    eg: 'নতুন বাড়িতে ওঠার আগে শুধু বারান্দার ছবি দেখো না। **বাসা বদলের ট্রাক, নতুন স্কুল, পুরনো বাড়ির বাকি ভাড়া** সব মিলিয়ে হিসাব করো।',
    a: ['“নতুনটা ভালো” যথেষ্ট না। আমি চারটা জিনিস দেখি:',
      '- **এখনকার কষ্টটা কী**, সংখ্যায়? (build ৮ মিনিট, মাসে ৫টা একই ধরনের বাগ)',
      '- **বদলের আসল খরচ**: কত ফাইল, শেখা, মাঝের সময়ে দুইটা একসাথে চালানো',
      '- **ফেরার পথ** আছে?',
      '- **লাইব্রেরিটা টিকবে?** কারা দেখে, শেষ release কবে, কত বড়',
      'তারপর একটা আসল কিন্তু ছোট feature এ দুই-তিন দিনের spike, আর সিদ্ধান্তটা ADR এ, “কেন নিইনি” সহ।'],
    code: `const criteria = { fixesPain: 5, migrationCost: 4, teamKnows: 3, bundle: 2, maintained: 4 };   // গুরুত্ব
const options = {                                                                               // ১-৫, টিম মিলে দেওয়া
  'Redux এ থাকা': { fixesPain: 2, migrationCost: 5, teamKnows: 5, bundle: 3, maintained: 5 },
  'TanStack Query + Zustand': { fixesPain: 5, migrationCost: 3, teamKnows: 3, bundle: 4, maintained: 5 },
};
const score = (o) => Object.entries(criteria).reduce((s, [k, w]) => s + w * o[k], 0);
for (const [name, o] of Object.entries(options)) console.log(name, score(o));
/* Redux এ থাকা 71
   TanStack Query + Zustand 74
   এত কাছাকাছি? মানে বদলানোর জোরালো কারণ নেই, অথবা একটা spike করে আরও জানতে হবে */`,
    pts: ['“কিছু না বদলানো” ও একটা বিকল্প, সেটাকেও নম্বর দাও'] },
  { lv: 3, q: 'একটা e-commerce সাইটের frontend architecture শুরু থেকে সাজাও।',
    eg: 'বড় দোকান: বাইরে **কাচের জানালা** যা রাস্তা থেকে দেখা যায় (দ্রুত, SEO), ভেতরে তাক, আর পেছনে **ক্যাশ কাউন্টার** যেখানে ভুলের জায়গা নেই। তিন জায়গার নিয়ম তিন রকম।',
    a: ['**আগে জিজ্ঞেস করি**: কত পণ্য, কোন দেশ আর ফোন, কত টিম, মূল আয় কোন পাতা থেকে।',
      '**পাতা ধরে rendering**: পণ্য আর category ISR (দ্রুত আর Google দেখে), স্টক আর দাম আলাদা করে তাজা, search SSR, cart আর account client, checkout এ সবচেয়ে কম third-party script।',
      '**গঠন**: `features/catalog, search, cart, checkout, account`, প্রতিটার একটা দরজা। Filter URL এ, server ডেটা query cache এ, cart এর আসল মালিক সার্ভার।',
      '**না ভাঙা**: checkout state machine, প্রতি পেমেন্টে idempotency key, recommendation এর আলাদা error boundary।',
      '**পাহারা**: LCP, INP আর “checkout শেষ করার হার” এ alert, home এর JavaScript budget।'],
    flow: 'Browser > CDN (ISR পাতা) > Next.js / BFF > Catalog | Cart | Payment',
    code: `// দ্রুত পাতা, কিন্তু দাম কখনো পুরনো না: দুই অংশ, দুই গতি
export const revalidate = 300;                                  // বিবরণ: ৫ মিনিট পুরনো চলবে

export default async function ProductPage({ params }) {
  const { slug } = await params;
  const p = await getProduct(slug);
  return <Product p={p}><LivePrice id={p.id} initial={p.price} /></Product>;   // দাম: client এসে মিলিয়ে নেয়
}

// checkout: একই চাপ দুইবার গেলেও একবার টাকা
async function placeOrder(cart, key) {                          // key: checkout খোলার সময় crypto.randomUUID()
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ cartId: cart.id, seenTotal: cart.total }),
  });
  if (res.status === 409) return { changed: await res.json() };  // দাম বদলেছে, আগে জানাও
  if (!res.ok) throw new Error('order-failed');
  return res.json();
}`,
    pts: ['উত্তরের ক্রম: প্রশ্ন, পাতা ধরে rendering, গঠন, state, ভুল হলে কী, মাপা'] },
  { lv: 3, link: 'fe-virtual', q: 'অনেক চার্ট আর live ডেটার একটা admin dashboard এর frontend কীভাবে সাজাবে?',
    eg: 'বিমানের ককপিট: শত যন্ত্র, কিন্তু পাইলট জানে **কোনটা আগে দেখতে হবে**। আর একটা মিটার নষ্ট হলে বাকিগুলো বন্ধ হয় না।',
    a: ['- **Rendering**: লগইনের পেছনে, SEO নেই, তাই SPA। ভারী chart লাইব্রেরি lazy',
      '- **Widget এর নিয়ম**: প্রতিটা widget একইভাবে লেখা হবে: `id`, কোন ডেটা, কত ঘন ঘন, কে দেখতে পারে, কোন component। নতুন widget মানে registry তে একটা লাইন যোগ',
      '- **ডেটা**: প্রতিটা widget নিজের query, নিজের loading আর error। একই ডেটা দুই widget চাইলে cache একবারই আনে',
      '- **Live**: একটাই SSE/WebSocket connection, সেটা cache এ লেখে। সেকেন্ডে ১০০ বদল এলে জমিয়ে সেকেন্ডে ২-৪ বার আঁকো',
      '- **Filter** URL এ, যাতে “এই দৃশ্যটা দেখো” বলে লিংক পাঠানো যায়',
      '- **বড় টেবিল** virtual, আর হিসাব সার্ভারে, ব্রাউজারে ১ লাখ row এনে না'],
    code: `// সেকেন্ডে শত বদল, কিন্তু আঁকা মাত্র কয়েকবার
const createBatcher = (paint, ms) => {
  let box = new Map(), timer = null;
  return (id, value) => {
    box.set(id, value);                                   // একই widget এর পুরনো মান চাপা পড়ে
    timer ??= setTimeout(() => { const b = box; box = new Map(); timer = null; paint(b); }, ms);
  };
};
let paints = 0, last;
const push = createBatcher((b) => { paints++; last = b; }, 50);
for (let i = 1; i <= 100; i++) { push('sales', i); push('users', i * 2); }

await new Promise((r) => setTimeout(r, 80));
console.log(paints); // 1
console.log(last.get('sales'), last.get('users')); // 100 200`,
    pts: ['Widget registry থাকলে নতুন widget যোগ করতে পুরনো কোডে হাত পড়ে না'],
    follow: 'একই dashboard কাস্টমার নিজে সাজাতে চাইলে কী বদলাবে?' },
]);
