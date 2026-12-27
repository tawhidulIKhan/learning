/* Frontend Architecture: প্রশ্ন আর উত্তর (structure) */
QA.add('fe-arch', 'basics', [
  { lv: 1, q: 'Frontend architecture বলতে আসলে কী বোঝায়?',
    eg: 'শহরের নকশা। কোন বাড়ির রঙ কী, সেটা নকশাকারের মাথাব্যথা না। কিন্তু **রাস্তা, ড্রেন আর বিদ্যুতের লাইন** কোথায় যাবে, সেটা আগে না ভাবলে পরে পুরো শহর খুঁড়তে হয়।',
    a: ['Frontend architecture হলো সেই সিদ্ধান্তগুলো, যেগুলো **পরে বদলানো কঠিন** আর যেগুলোর ফল পুরো টিমকে ভোগ করতে হয়: কোড কীভাবে ভাগ হবে, state কোথায় থাকবে, পাতা কোথায় রেন্ডার হবে, API এর সাথে কথা কোন পথে, টিমগুলো কীভাবে একে অন্যকে না আটকে কাজ করবে।',
      'বাটনের নাম বা কোন icon লাইব্রেরি, এগুলো architecture না। সহজ পরীক্ষা: “ছয় মাস পর এটা বদলাতে হলে কত ফাইলে হাত দিতে হবে?” উত্তর যত বড়, সিদ্ধান্তটা তত বেশি architecture এর।'],
    ex: ['**একই app, দুই ধরনের সিদ্ধান্ত।** “তারিখ দেখাতে কোন লাইব্রেরি?” যদি সব জায়গায় সরাসরি import করা থাকে, বদলাতে ১৪০টা ফাইল। যদি `lib/date.js` এর ভেতরে থাকে, বদলাতে একটা ফাইল।',
      'লাইব্রেরি বাছাটা ছোট সিদ্ধান্ত। **সেটাকে এক দরজার পেছনে রাখাটাই** architecture।'],
    code: `// lib/date.js : পুরো app শুধু এই দরজাটা চেনে
const formatDate = (d) => new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' }).format(d);

// ১৪০টা component শুধু এটুকু জানে
console.log(formatDate(new Date(Date.UTC(2027, 0, 5)))); // 5 Jan 2027
// কাল অন্য লাইব্রেরি নিলে শুধু উপরের এক লাইন বদলাবে`,
    pts: ['বদলানো যত কঠিন, সিদ্ধান্তটা তত আগে আর তত ভেবে নাও',
      'ভালো architecture মানে কম ফাইলে হাত দিয়ে বেশি বদল'],
    follow: 'তোমার শেষ প্রজেক্টে সবচেয়ে কঠিন architecture সিদ্ধান্ত কোনটা ছিল?' },
  { lv: 2, q: 'নতুন একটা frontend প্রজেক্ট শুরু করার আগে কোন প্রশ্নগুলোর উত্তর জানতে চাইবে?',
    eg: 'বাড়ি বানানোর আগে মিস্ত্রি জিজ্ঞেস করে: **কয়জন থাকবে? পরে দোতলা হবে? বন্যা হয় এখানে?** যে মিস্ত্রি প্রথমেই টাইলসের রঙ জিজ্ঞেস করে, তাকে দিয়ে বাড়ি বানিও না।',
    a: ['Framework বাছার আগে এগুলো জেনে নাও:',
      '- **ইউজার**: কারা, কোন ফোনে, কেমন নেটে? অফিসের ল্যাপটপ আর গ্রামের সস্তা ফোন এক জিনিস না',
      '- **খুঁজে পাওয়া**: Google থেকে মানুষ আসবে (SEO), নাকি লগইনের পেছনে?',
      '- **ডেটা**: কত ঘন ঘন বদলায়? সবার জন্য এক, নাকি প্রত্যেকের আলাদা?',
      '- **টিম**: ৩ জন না ৩০ জন? কী জানে?',
      '- **আয়ু**: তিন মাসের ক্যাম্পেইন, নাকি দশ বছরের product?'],
    code: `// উত্তর থেকে সিদ্ধান্ত, উল্টোটা না
const suggest = ({ seo, perUser, team, months }) => ({
  render: seo ? (perUser ? 'SSR + streaming' : 'SSG / ISR') : 'SPA (CSR)',
  repo: team > 15 ? 'monorepo, টিম ধরে ভাগ' : 'একটা app, feature ধরে ফোল্ডার',
  effort: months <= 3 ? 'সবচেয়ে সহজটা' : 'সীমানা আর টেস্টে সময় দাও',
});

console.log(suggest({ seo: true, perUser: false, team: 4, months: 60 }).render); // SSG / ISR
console.log(suggest({ seo: false, perUser: true, team: 4, months: 60 }).render); // SPA (CSR)
// এটা শুরুর অনুমান, শেষ কথা না`,
    pts: ['“কোন framework?” হলো শেষ প্রশ্ন, প্রথম না'],
    follow: 'এই উত্তরগুলো না পেলে কী ধরে নিয়ে শুরু করবে?' },
  { lv: 3, q: 'সহজ রাখা আর ভবিষ্যতের জন্য তৈরি থাকা, এই দুইয়ের মধ্যে ভারসাম্য কীভাবে রাখো?',
    eg: 'দুজনের সংসারে **বিশজনের ডাইনিং টেবিল** কিনলে ঘরে হাঁটা যায় না। আবার এমন ঘরও নিও না যেখানে কখনো একটা চেয়ারও বাড়ানো যাবে না।',
    a: ['দুই দিকেই ভুল হয়। একদিকে তিনটা পাতার app এ micro-frontend, পাঁচ স্তরের folder, plugin system। অন্যদিকে সব কোড এক ফাইলে, যেটা কেউ ছুঁতে সাহস পায় না।',
      'আমি ভাগ করি এভাবে: যে সিদ্ধান্ত **সহজে ফেরানো যায়** সেটা দ্রুত নিই, সবচেয়ে সহজটা দিয়ে। যেটা **ফেরানো কঠিন** (URL কেমন হবে, auth, ডেটা দেখতে কেমন, কোন framework), সেটায় সময় দিই আর লিখে রাখি।',
      'ভবিষ্যতের feature আগে বানিয়ে রাখি না, শুধু **পরে যোগ করার জায়গাটা** খোলা রাখি।'],
    code: `// বেশি আগে ভাবা: একটাই পেমেন্ট উপায়, তবু plugin system
registry.register('payment', new PaymentPluginFactory().withStrategy(new CardStrategy()));

// কম ভাবা: Stripe এর নাম ৩০টা component এ ছড়ানো
import { loadStripe } from '@stripe/stripe-js';

// মাঝামাঝি: এক দরজা, ভেতরে সহজ কোড
export async function pay(order) {        // features/payment/pay.js
  const stripe = await loadStripe(KEY);   // দ্বিতীয় উপায় এলে তখন এই ফাইলে ভাগ করবো
  return stripe.confirmPayment({ clientSecret: order.secret });
}`,
    pts: ['Feature আগে বানিও না, দরজা খোলা রাখো',
      'ফেরানো কঠিন সিদ্ধান্তে সময় দাও, বাকিগুলোতে না'] },
  { lv: 3, q: 'তোমার architecture ভালো না খারাপ, সেটা কীভাবে মাপবে?',
    eg: 'জুতা ভালো কি না সেটা দোকানের আয়নায় বোঝা যায় না, বোঝা যায় **এক মাইল হাঁটার পর**। Architecture এর হাঁটা হলো প্রতিদিনের বদল।',
    a: ['Diagram সুন্দর হলেই ভালো না। কিছু প্রশ্নের উত্তর মাপো:',
      '- একটা সাধারণ feature এ গড়ে কয়টা ফোল্ডারে হাত পড়ে?',
      '- নতুন কেউ কত দিনে প্রথম কাজের PR দেয়?',
      '- এক টিমের বদলে অন্য টিমের পাতা কত ঘন ঘন ভাঙে?',
      '- একটা feature মুছতে চাইলে কি একটা ফোল্ডার মুছলেই হয়?',
      '- Build আর টেস্ট কত মিনিট?'],
    code: `// git log থেকে: একেকটা commit এ কোন কোন feature এ হাত পড়েছে
const commits = [
  ['cart/Cart.jsx', 'cart/api.js'],
  ['cart/Cart.jsx', 'user/Profile.jsx', 'search/List.jsx'],
  ['user/Profile.jsx'],
  ['cart/api.js', 'search/List.jsx'],
];
const touched = commits.map((files) => new Set(files.map((f) => f.split('/')[0])).size);
const avg = touched.reduce((a, b) => a + b) / touched.length;
console.log(touched); // [ 1, 3, 1, 2 ]
console.log(avg); // 1.75

// কারা সবসময় একসাথে বদলায়? ওদের মাঝের সীমানাটা হয়তো ভুল জায়গায়
const pairs = {};
for (const c of commits) { const f = [...new Set(c.map((x) => x.split('/')[0]))].sort(); f.forEach((a, i) => f.slice(i + 1).forEach((b) => { pairs[a + '+' + b] = (pairs[a + '+' + b] ?? 0) + 1; })); }
console.log(pairs['cart+search']); // 2`,
    pts: ['“মোছা সহজ” হলো ভালো architecture এর সবচেয়ে সৎ পরীক্ষা'] },
]);
QA.add('fe-arch', 'structure', [
  { lv: 1, q: 'File type ধরে ফোল্ডার, নাকি feature ধরে ফোল্ডার?',
    eg: 'রান্নাঘরে সব ঢাকনা এক আলমারিতে, সব হাঁড়ি আরেকটায়। চা বানাতে **পাঁচটা আলমারি** খুলতে হয়। তার চেয়ে “চায়ের তাক” বানাও: কেটলি, পাতা, চিনি, কাপ একসাথে।',
    a: ['**Type ধরে** (`components/`, `hooks/`, `utils/`): ছোট app এ ঠিক আছে। বড় হলে `components/` এ ২০০ ফাইল, আর একটা feature বদলাতে পাঁচ ফোল্ডারে ছোটাছুটি।',
      '**Feature ধরে** (`features/cart/`, `features/search/`): যেগুলো একসাথে বদলায় সেগুলো একসাথে থাকে। নতুন লোক ফোল্ডারের নাম দেখেই বোঝে app টা কী করে। একটা feature বাদ দিতে একটা ফোল্ডার মুছলেই চলে।',
      'যেগুলো সত্যিই সবাই ব্যবহার করে (Button, formatDate) সেগুলো আলাদা `shared/` এ।'],
    code: `# আগে: "ছাড়ের নিয়ম বদলাও" মানে চার জায়গায় খোঁজা
src/components/CartItem.jsx   src/hooks/useCart.js
src/utils/discount.js         src/api/cartApi.js

# পরে: সব এক তাকে
src/
  app/                  # route, provider, সব জোড়া দেওয়ার জায়গা
  features/
    cart/
      index.js          # বাইরের জন্য দরজা
      CartItem.jsx  useCart.js  discount.js  discount.test.js  api.js
    search/
  shared/
    ui/Button.jsx   lib/date.js`,
    pts: ['একসাথে বদলায় যা, একসাথে থাকবে তা',
      '`shared/` এ তোলো তখনই যখন সত্যিই দুই-তিন জায়গায় লাগছে'],
    follow: 'দুইটা feature এর একই component লাগলে কোথায় রাখবে?' },
  { lv: 2, q: 'একটা feature এর কোড আরেকটা feature থেকে সরাসরি import করলে সমস্যা কী?',
    eg: 'প্রতিবেশীর বাড়ি থেকে লবণ আনতে **দরজায় টোকা** দাও। জানালা দিয়ে ঢুকে তার রান্নাঘরের তাক চিনে ফেললে, সে তাক সরালেই তোমার রান্না বন্ধ।',
    a: ['`cart` যদি `user/internal/membershipStore.js` ধরে টান দেয়, তাহলে user টিম নিজের ভেতরের ফাইলও আর নিরাপদে বদলাতে পারে না। কিছুদিন পর সবাই সবার ভেতরে ঢুকে থাকে, আর যেকোনো বদলে সব কাঁপে।',
      'সমাধান দুইটা নিয়ম:',
      '- প্রতিটা feature এর একটা **public দরজা** (`index.js`)। বাইরে থেকে শুধু ওটাই import করা যাবে',
      '- নিয়মটা মানুষের মনে না রেখে **lint এ** লেখো, CI ভাঙবে'],
    code: `// features/user/index.js : এটুকুই বাইরের জন্য
export { UserBadge } from './UserBadge.jsx';
export { useCurrentUser } from './useCurrentUser.js';

// eslint.config.js : জানালা দিয়ে ঢোকা বন্ধ
export default [{
  rules: {
    'no-restricted-imports': ['error', {
      patterns: [{ group: ['@/features/*/*'], message: 'feature এর index থেকে import করো' }],
    }],
  },
}];

// এখন এটা চলবে, আর নিচেরটা CI তে আটকাবে
// import { useCurrentUser } from '@/features/user';
// import { store } from '@/features/user/internal/membershipStore';`,
    pts: ['দরজা দিয়ে ঢোকো, জানালা দিয়ে না',
      'যে নিয়ম মেশিন দেখে না, সেটা ছয় মাস টেকে না'],
    follow: 'index.js (barrel file) এর কোনো অসুবিধা আছে?' },
  { lv: 2, q: 'Dependency এর দিক কেন একমুখী হওয়া উচিত? Circular import হলে কী হয়?',
    eg: 'বাড়ির ভিত্তি **ছাদের উপর ভর দেয় না**। ছাদ দেয়ালের উপর, দেয়াল ভিত্তির উপর। আর “তুমি আগে বলো, না তুমি আগে বলো” চললে কেউই কথা শুরু করতে পারে না, এটাই circular import।',
    a: ['সাধারণ নিয়ম: `app` চেনে `features` কে, `features` চেনে `shared` কে, উল্টোটা কখনো না। তাহলে `shared/Button` বদলাতে গিয়ে cart এর কথা ভাবতে হয় না, আর Button অন্য প্রজেক্টেও নেওয়া যায়।',
      'Circular import এ দুই ফাইল একে অন্যের অপেক্ষায় থাকে। একটা পুরো তৈরি হওয়ার আগেই অন্যটা ওকে ব্যবহার করতে চায়, তাই কখনো কখনো `undefined` বা `Cannot access before initialization`। খুঁজে পাওয়া কঠিন, কারণ import এর ক্রম বদলালে ভুলটা উধাও হয়।'],
    flow: 'app > features > shared',
    code: `// কে কাকে import করে, আর কোনটা নিয়ম ভাঙে
const imports = {
  'app/routes': ['features/cart', 'features/user'],
  'features/cart': ['shared/ui', 'features/user'],
  'features/user': ['shared/ui', 'features/cart'],
  'shared/ui': [],
};
const findCycle = (node, path = []) => {
  if (path.includes(node)) return [...path.slice(path.indexOf(node)), node];
  for (const next of imports[node]) { const c = findCycle(next, [...path, node]); if (c) return c; }
  return null;
};
console.log(findCycle('app/routes').join(' > ')); // features/cart > features/user > features/cart
// ভাঙার উপায়: দুজনেরই লাগে যে অংশটা, সেটা নিচের স্তরে নামাও, অথবা app থেকে prop দিয়ে দাও`,
    pts: ['তীর সবসময় নিচের দিকে: app, তারপর features, তারপর shared',
      '`shared` যদি কোনো feature এর নাম জানে, সেটা আর shared না'],
    follow: 'দুইটা feature এর সত্যিই কথা বলা লাগলে কী করবে?' },
  { lv: 3, q: 'দুইটা feature এর মধ্যে যোগাযোগ দরকার, কিন্তু একে অন্যকে চিনবে না। কীভাবে?',
    eg: 'বিয়ের অনুষ্ঠানে রাঁধুনি আর ব্যান্ড পার্টি কেউ কাউকে চেনে না। **আয়োজক** দুজনকে বলে দেয় কখন কী। আর মাইকে ঘোষণা হলে (event) যার দরকার সে শোনে।',
    a: ['তিনটা উপায়, সহজ থেকে কঠিন:',
      '- **উপর থেকে জোড়া** (composition): পাতা দুজনকেই চেনে, একজনের জিনিস আরেকজনকে prop বা children দিয়ে দেয়। বেশিরভাগ সময় এটাই যথেষ্ট',
      '- **URL**: search feature `?q=` লেখে, list feature ওটা পড়ে। শেয়ারও করা যায়',
      '- **Event**: cart বলে “অর্ডার হলো”, analytics আর recommendation শোনে। আলগা, কিন্তু কে শুনছে সেটা খুঁজে পাওয়া কঠিন, তাই কম ব্যবহার করো'],
    code: `// app/ : শুধু আয়োজক দুজনকে চেনে
const createBus = () => {
  const on = {};
  return {
    listen: (name, f) => { (on[name] ??= new Set()).add(f); return () => on[name].delete(f); },
    tell: (name, data) => on[name]?.forEach((f) => f(data)),
  };
};
const bus = createBus();

const cart = (tell) => ({ order: (total) => tell('order:done', { total }) });      // কে শুনছে জানে না
const points = () => { let sum = 0; return { add: (n) => (sum += n / 100), get: () => sum }; };

const p = points();
const stop = bus.listen('order:done', ({ total }) => p.add(total));                 // জোড়াটা এখানে
cart(bus.tell).order(500);
console.log(p.get()); // 5
stop();
cart(bus.tell).order(500);
console.log(p.get()); // 5`,
    pts: ['আগে composition, তারপর URL, সবশেষে event'] },
  { lv: 3, link: 'fe-tree-shaking', q: 'Barrel file (`index.js` দিয়ে সব export) এর ভালো আর খারাপ দিক কী?',
    eg: 'রিসেপশনে একজন থাকলে সুবিধা। কিন্তু একটা কলম চাইলে সে যদি **পুরো গুদাম** গাড়িতে তুলে আনে, তাহলে মুশকিল।',
    a: ['**ভালো**: feature এর একটা পরিষ্কার দরজা, ভেতরের ফাইল সরালেও বাইরে কেউ টের পায় না।',
      '**খারাপ**: বিশাল barrel (যেমন ৫০০ icon এর এক `index.js`) থেকে একটা নিলেও dev server আর টেস্ট সব ফাইল খোলে, তাই ধীর। Production এ tree shaking বেশিরভাগটা বাদ দেয়, কিন্তু কোনো ফাইলে side effect থাকলে সেটা থেকে যায়। ভেতরের ফাইল নিজের barrel থেকেই import করলে circular import ও হয়।',
      'তাই: feature এর সীমানায় ছোট barrel রাখো, `shared/ui` বা icon এর মতো বড় তালিকায় সরাসরি ফাইল ধরে import করো।'],
    code: `// খারাপ: ভেতরের সব খুলে দেওয়া, দরজা না, খোলা মাঠ
export * from './CartItem';
export * from './internal/helpers';

// ভালো: হাতে বেছে দেওয়া নাম
export { CartPage } from './CartPage';
export { useCartCount } from './useCartCount';

// বড় তালিকায় সোজা ফাইল
import TrashIcon from '@/shared/icons/Trash';     // এক ফাইল
// import { TrashIcon } from '@/shared/icons';     // dev এ ৫০০ ফাইল খুলবে

/* package.json:  "sideEffects": ["*.css"]
   bundler কে বলা: CSS ছাড়া বাকি যা ব্যবহার হয়নি, নির্ভয়ে ফেলে দাও */`,
    pts: ['`export *` না, নাম ধরে export'] },
]);
QA.add('fe-arch', 'components', [
  { lv: 1, link: 'fe-state-down', q: 'Component কত ছোট করে ভাঙা উচিত?',
    eg: 'জামার দর্জি হাতা, কলার, পকেট আলাদা কাটে, কিন্তু **প্রতিটা সুতা আলাদা টুকরো** করে না। যেটার আলাদা নাম আর আলাদা কাজ আছে, শুধু সেটাই আলাদা।',
    a: ['লাইন গুনে ভেঙো না, কারণ দেখে ভাঙো:',
      '- একই জিনিস আরেক জায়গায় লাগছে',
      '- একটা অংশ নিজের আলাদা state নিয়ে চলে (ওটা আলাদা করলে বাকিটা re-render ও হয় না)',
      '- অংশটার একটা পরিষ্কার নাম দেওয়া যায় (`PriceTag`, `ReviewList`)',
      '- আলাদা করে টেস্ট করতে চাও',
      'যদি আলাদা করার পর ১০টা prop পাঠাতে হয়, আর দুইটা ফাইল একসাথে না খুললে কিছু বোঝা না যায়, তাহলে ওটা এক জিনিসই ছিল।'],
    code: `// আগে: input এ টাইপ করলেই পুরো পাতা, ভারী চার্ট সহ, আবার রেন্ডার
function Page() {
  const [text, setText] = useState('');
  return <><input value={text} onChange={(e) => setText(e.target.value)} /><HeavyChart /></>;
}

// পরে: state টা যার, সে নিয়ে আলাদা হলো
function SearchBox() {
  const [text, setText] = useState('');
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}
const Page2 = () => <><SearchBox /><HeavyChart /></>;   // টাইপ করলে চার্ট নড়ে না`,
    pts: ['ভালো নাম দিতে পারছ না? হয়তো ভাঙার জায়গাটা ভুল'] },
  { lv: 2, q: 'Logic আর UI আলাদা রাখবে কেন, আর এখন কীভাবে রাখে?',
    eg: 'পুতুলনাচে **সুতা যে টানে** আর পুতুল আলাদা। একই নাচ অন্য পুতুলেও হয়, আর পুতুল ছাড়াও সুতা টানার চর্চা করা যায়।',
    a: ['আগে বলতো container / presentational component। এখনও idea টা একই, তবে **custom hook** আর সাধারণ function দিয়ে:',
      '- **নিয়ম** (কত ছাড়, ফর্ম ঠিক আছে কি না): সাধারণ JavaScript function, React লাগে না',
      '- **কাজ চালানো** (fetch, state, timer): custom hook',
      '- **চেহারা**: component, শুধু prop পেয়ে আঁকে',
      'লাভ: নিয়মটা মিলিসেকেন্ডে টেস্ট হয়, আর চেহারা বদলালে নিয়মে হাত পড়ে না।'],
    code: `// discount.js : React এর নামও জানে না
const cartTotal = (items, coupon) => {
  const sum = items.reduce((s, x) => s + x.price * x.qty, 0);
  const off = coupon?.type === 'percent' ? (sum * coupon.value) / 100 : coupon?.value ?? 0;
  return Math.max(0, sum - off);
};
console.log(cartTotal([{ price: 200, qty: 2 }], { type: 'percent', value: 10 })); // 360
console.log(cartTotal([{ price: 50, qty: 1 }], { type: 'flat', value: 80 })); // 0

/* useCart.js   : const { data: items } = useQuery(...); return { items, total: cartTotal(items, coupon) };
   CartView.jsx : ({ items, total }) => <ul>…</ul>   শুধু আঁকে */`,
    pts: ['নিয়ম: function। কাজ চালানো: hook। চেহারা: component'],
    follow: 'Custom hook আর সাধারণ function এর পার্থক্য কী?' },
  { lv: 2, q: 'একটা component এ ১৫টা boolean prop জমে গেছে। কীভাবে ঠিক করবে?',
    eg: 'রিমোটে ৬০টা বোতাম, আর কেউ জানে না **তিনটা একসাথে চাপলে** কী হয়। তার চেয়ে লেগোর টুকরো দাও, যার যেমন দরকার জুড়ে নিক।',
    a: ['`isLarge`, `hasIcon`, `isLoading`, `noBorder`… ৫টা boolean মানেই ৩২ রকম চেহারা হতে পারে, যার বেশিরভাগ কেউ কখনো টেস্ট করেনি, আর কিছু একেবারে অসম্ভব (`isPrimary` আর `isDanger` একসাথে)।',
      '- যেগুলো একে অন্যের বিকল্প, সেগুলো **একটা prop** এ: `variant="danger"`',
      '- যেগুলো ভেতরের জিনিস, সেগুলো **children বা compound component** এ',
      '- যেগুলো আসলে আলাদা জিনিস, সেগুলো **আলাদা component**'],
    code: `// আগে
<Modal title="মুছবে?" showClose hasFooter footerAlign="right" isDanger noPadding confirmText="মুছো" hideCancel />

// পরে: টুকরোগুলো নিজে সাজাও, Modal শুধু খোলা-বন্ধ, focus আর Esc সামলায়
<Modal open={open} onClose={close}>
  <Modal.Title>মুছবে?</Modal.Title>
  <p>এটা আর ফেরানো যাবে না।</p>
  <Modal.Actions>
    <Button variant="quiet" onClick={close}>থাক</Button>
    <Button variant="danger" onClick={remove}>মুছো</Button>
  </Modal.Actions>
</Modal>`,
    pts: ['“আরেকটা boolean দাও” শুনলেই থামো, আগে জিজ্ঞেস করো এটা কি আসলে একটা variant?'] },
  { lv: 2, q: 'Headless component কী? কখন নেবে?',
    eg: 'গাড়ির **ইঞ্জিন আর চ্যাসিস** কিনলে, বডি বানালে নিজের মতো। চলার কঠিন অংশটা পরীক্ষিত, চেহারাটা পুরো তোমার।',
    a: ['Headless component কঠিন কাজগুলো করে দেয় (কিবোর্ডে চলা, focus, ARIA, খোলা-বন্ধ), কিন্তু **কোনো স্টাইল দেয় না**। যেমন Radix, React Aria, Headless UI, TanStack Table। shadcn/ui এমন জিনিসের উপরেই স্টাইল বসিয়ে কোডটা তোমার প্রজেক্টে কপি করে দেয়।',
      'নিজের ডিজাইন থাকলে headless ভালো, কারণ তৈরি স্টাইল ভাঙতে যুদ্ধ করতে হয় না। দ্রুত একটা admin panel চাইলে MUI বা Ant Design এর মতো তৈরি চেহারাই ভালো। Dropdown, dialog, combobox পুরো নিজে বানিও না, accessibility ঠিক করতে সপ্তাহ লেগে যায়।'],
    code: `// headless এর মূল বুদ্ধি: আচরণ আর state দেয়, HTML তোমার
const createMenu = (items) => {
  let open = false, at = -1;
  return {
    get: () => ({ open, active: items[at] ?? null }),
    key(k) {
      if (k === 'ArrowDown') { at = open ? (at + 1) % items.length : 0; open = true; }
      if (k === 'ArrowUp' && open) at = (at - 1 + items.length) % items.length;
      if (k === 'Escape') { open = false; at = -1; }
    },
    itemProps: (i) => ({ role: 'menuitem', tabIndex: i === at ? 0 : -1 }),
  };
};
const m = createMenu(['কপি', 'মুছো']);
m.key('ArrowDown'); m.key('ArrowDown');
console.log(m.get().active); // মুছো
m.key('ArrowDown');
console.log(m.get().active); // কপি
m.key('Escape');
console.log(m.get().open); // false`,
    pts: ['কঠিন কাজটা ধার করো, চেহারা নিজের রাখো'] },
  { lv: 2, q: 'Design token কী, আর architecture এ এর জায়গা কোথায়?',
    eg: 'রঙের দোকানে “আকাশি ৪২” বললে সব মিস্ত্রি একই রঙ আনে। কিন্তু নকশায় লেখো “**দরজার রঙ**”, নম্বর না। তাহলে দরজা সবুজ করতে এক লাইন বদলালেই চলে।',
    a: ['Token হলো ডিজাইনের সিদ্ধান্তের নাম: রঙ, ফাঁক, অক্ষরের মাপ। দুই ধাপে রাখো:',
      '- **আসল রঙ**: `--blue-600: #2563eb`',
      '- **কাজ ধরে নাম**: `--color-action: var(--blue-600)`',
      'Component শুধু দ্বিতীয় নামটা চেনে। তাই dark mode, নতুন ব্র্যান্ড বা আরেক কাস্টমারের theme বানাতে শুধু value বদলালেই হয়, component এ হাত পড়ে না। Figma, web আর mobile একই token ফাইল থেকে নিতে পারে।'],
    code: `/* ১. মূল মান: কেউ সরাসরি ব্যবহার করবে না */
:root { --blue-600: #2563eb; --blue-300: #93c5fd; --gray-900: #111827; --white: #ffffff; }

/* ২. মানে: component শুধু এগুলো চেনে */
:root { --color-action: var(--blue-600); --color-bg: var(--white); --color-text: var(--gray-900); }
[data-theme='dark'] { --color-action: var(--blue-300); --color-bg: var(--gray-900); --color-text: var(--white); }
[data-brand='green'] { --color-action: #15803d; }

/* ৩. component: theme এর কথা জানেই না */
.link { color: var(--color-action); }
.card { background: var(--color-bg); color: var(--color-text); }`,
    pts: ['Component এ hex রঙ দেখলে বোঝো একটা token বাদ পড়েছে'] },
]);
QA.add('fe-arch', 'state', [
  { lv: 1, q: 'State কত ধরনের? কোনটা কোথায় রাখবে?',
    eg: 'ঘরের জিনিস: চাবি **পকেটে**, দুধ **ফ্রিজে**, পাসপোর্ট **আলমারিতে**। সব এক ব্যাগে ভরলে খুঁজতেই দিন যায়। বড় global store হলো সেই ব্যাগ।',
    a: ['- **Server state** (পণ্য, ইউজার): আসল মালিক সার্ভার, তোমার কাছে শুধু একটা কপি। TanStack Query বা RTK Query, অথবা Server Component',
      '- **URL state** (filter, পাতা নম্বর, খোলা ট্যাব): URL এ, যাতে শেয়ার আর back বাটন চলে',
      '- **Form state**: ফর্মের ভেতরে',
      '- **Local UI state** (menu খোলা?): যে component এর, সেখানেই',
      '- **Global client state** (theme, লগইন করা ইউজার): Context বা Zustand/Redux',
      'ঠিকমতো ভাগ করলে দেখা যায় শেষ দলে খুব কম জিনিস থাকে।'],
    code: `const whereTo = (s) =>
  s.fromServer ? 'query cache'
  : s.shareable ? 'URL'
  : s.usedBy === 1 ? 'useState'
  : s.usedBy <= 3 ? 'কাছের parent component'
  : 'global store';

console.log(whereTo({ fromServer: true })); // query cache
console.log(whereTo({ shareable: true, usedBy: 4 })); // URL
console.log(whereTo({ usedBy: 1 })); // useState
console.log(whereTo({ usedBy: 12 })); // global store`,
    pts: ['আগে জিজ্ঞেস করো “আসল মালিক কে?”, তারপর জায়গা ঠিক করো'],
    follow: 'Server এর ডেটা Redux এ রাখলে সমস্যা কী?' },
  { lv: 2, link: 'fe-rtk-query', q: 'Server এর ডেটা global store এ কপি করে রাখলে কী সমস্যা হয়?',
    eg: 'ট্রেনের সময়সূচির **ছবি তুলে** পকেটে রাখলে। সূচি বদলে গেছে, তুমি পুরনো ছবি দেখে স্টেশনে দাঁড়িয়ে আছ।',
    a: ['কপি রাখলেই প্রশ্ন আসে: কখন পুরনো হবে? দুই component একসাথে চাইলে দুইবার fetch? loading, error, retry কে সামলাবে? অন্য ট্যাব থেকে ফিরলে? সব নিজে লিখতে হয়, আর সাধারণত ভুল হয়।',
      'Query লাইব্রেরি ঠিক এই কাজটাই করে: key ধরে cache, একই request একবার, পুরনো হলে পেছনে নতুন আনা, বদলের পর নির্দিষ্ট key বাতিল।'],
    code: `// লাইব্রেরির মূল বুদ্ধি ১৫ লাইনে
const createCache = (staleMs, now = Date.now) => {
  const box = new Map();
  return {
    get(key, fetcher) {
      const hit = box.get(key);
      if (hit && now() - hit.at < staleMs) return hit.promise;       // তাজা, অথবা এখনো আসছে
      const promise = fetcher(); box.set(key, { at: now(), promise });
      promise.catch(() => box.delete(key));                           // ভুল হলে মনে রেখো না
      return promise;
    },
    invalidate: (key) => box.delete(key),
  };
};
let calls = 0;
const load = async () => { calls++; return ['বই']; };
const c = createCache(60_000);

await Promise.all([c.get('products', load), c.get('products', load)]);  // দুই component, একসাথে
console.log(calls); // 1
c.invalidate('products');                                                 // নতুন পণ্য যোগ হলো
await c.get('products', load);
console.log(calls); // 2`,
    pts: ['Server state এর মালিক তুমি না, তোমার কাছে শুধু ধার নেওয়া কপি'] },
  { lv: 2, q: 'API layer কেন আলাদা রাখবে? Component এ সরাসরি fetch করলে ক্ষতি কী?',
    eg: 'বিদেশি অতিথির সাথে কথা বলতে একজন **দোভাষী** রাখো। অতিথি ভাষা বদলালে শুধু দোভাষী শিখবে। না হলে বাড়ির সবাইকে নতুন ভাষা শিখতে হবে।',
    a: ['Component এ `fetch(\'/api/v1/usr_dtl\')` আর `data.usr_nm` লিখলে backend এর দেওয়া নাম পুরো UI তে ছড়িয়ে যায়। একটা field বদলালে ৪০টা ফাইলে হাত দিতে হয়।',
      'API layer তিনটা কাজ করে: **কথা বলা** (base URL, token, error), **check করা** (যা আসার কথা তা-ই এসেছে?), আর **অনুবাদ** (backend এর ডেটাকে UI এর মতো করে সাজানো)।'],
    flow: 'Backend > API layer (validate + অনুবাদ) > hook > component',
    code: `const toUser = (raw) => {                       // একমাত্র জায়গা যেটা backend এর নাম চেনে
  if (typeof raw?.usr_id !== 'number') throw new Error('user এর আকার ঠিক নেই');
  return { id: raw.usr_id, name: raw.usr_nm?.trim() || 'নাম নেই', joined: new Date(raw.crt_dt * 1000), isActive: raw.sts === 'A' };
};
const makeUserApi = (http) => ({ get: async (id) => toUser(await http(\`/v1/usr_dtl/\${id}\`)) });

const fakeHttp = async () => ({ usr_id: 7, usr_nm: ' রাফি ', crt_dt: 1798761600, sts: 'A' });
const user = await makeUserApi(fakeHttp).get(7);
console.log(user.name, user.isActive); // রাফি true
console.log(user.joined.toISOString().slice(0, 10)); // 2027-01-01

try { toUser({ id: 7 }); } catch (e) { console.log(e.message); } // user এর আকার ঠিক নেই`,
    pts: ['Backend এর নাম যেন এক ফাইলের বাইরে না যায়',
      'ডেটা ঢোকার সময়ই check করলে ভুলটা ওখানেই ধরা পড়ে, তিন component পরে না'],
    follow: 'OpenAPI বা GraphQL থেকে type নিজে থেকে বানালে কি এই layer লাগবে?' },
  { lv: 3, q: 'BFF (Backend for Frontend) কী? কখন বানাবে?',
    eg: 'দাওয়াতে ভাত এক দোকানে, মাংস আরেকটায়, মিষ্টি তৃতীয়টায়। প্রতি অতিথিকে তিন দোকানে না পাঠিয়ে **একজন ওয়েটার** সব এনে এক প্লেটে সাজিয়ে দেয়।',
    a: ['BFF হলো frontend টিমের নিজের একটা পাতলা সার্ভার (Next.js route handler, Node), যেটা কয়েকটা backend service থেকে ডেটা এনে **ঠিক এই স্ক্রিনের জন্য** ডেটা সাজিয়ে দেয়।',
      '**ভালো যখন**: এক পাতায় ৫টা service, mobile আর web এর চাহিদা আলাদা, token ব্রাউজারে রাখতে চাও না, বা backend ধীরে বদলায়।',
      '**দরকার নেই যখন**: একটাই backend আর সেটা তোমাদের কথা শোনে। তখন BFF মানে শুধু আরেকটা জিনিস deploy আর পাহারা দেওয়া। আর ব্যবসার নিয়ম (ছাড় কত) BFF এ রেখো না, ওটা backend এর।'],
    flow: 'Browser > BFF > Orders | Users | Reviews',
    code: `const wait = (ms, v, fail) => new Promise((ok, no) => setTimeout(() => (fail ? no(new Error('বন্ধ')) : ok(v)), ms));
const services = {
  product: () => wait(20, { id: 1, title: 'বই', cost_price: 80, price: 100 }),
  stock: () => wait(20, { left: 3 }),
  reviews: () => wait(20, null, true),                 // এই service আজ বন্ধ
};

async function productPage() {
  const [p, s, r] = await Promise.allSettled([services.product(), services.stock(), services.reviews()]);
  if (p.status === 'rejected') throw p.reason;          // এটা ছাড়া পাতা অর্থহীন
  return {
    title: p.value.title, price: p.value.price,         // cost_price ব্রাউজারে যায় না
    inStock: s.status === 'fulfilled' ? s.value.left > 0 : null,
    reviews: r.status === 'fulfilled' ? r.value : null, // না পেলেও পাতা চলে
  };
}
console.log(await productPage()); // { title: 'বই', price: 100, inStock: true, reviews: null }`,
    pts: ['BFF এর মালিক frontend টিম, আর ওতে সাজানো থাকে, ব্যবসার নিয়ম না'] },
  { lv: 3, link: 'fe-reducer', q: 'জটিল UI flow এ (checkout, upload) অনেকগুলো boolean এর বদলে state machine কেন?',
    eg: 'ট্রাফিক বাতি একসাথে **লাল আর সবুজ** হতে পারে না, কারণ ওটা তিনটা সুইচ না, একটাই অবস্থা। তিনটা আলাদা সুইচ দিলে একদিন কেউ দুটো জ্বালাবেই।',
    a: ['`isLoading`, `isError`, `isSuccess` তিনটা boolean মানে ৮টা সম্ভাবনা, যার ৪টার কোনো মানেই হয় না (loading আর error একসাথে)। বাগগুলো ঠিক ওখান থেকেই আসে।',
      'একটা `status` রাখো, আর কোন state থেকে কোথায় যাওয়া যায় সেটা লিখে রাখো। তাহলে টাকা কাটার সময় দ্বিতীয়বার “Pay” চাপা এমনিতেই কিছু করবে না। খুব জটিল হলে XState, নইলে `useReducer` ই যথেষ্ট।'],
    code: `const flow = {
  idle: { SUBMIT: 'paying' },
  paying: { OK: 'done', FAIL: 'failed' },     // এখানে SUBMIT নেই, তাই দুইবার টাকা কাটবে না
  failed: { RETRY: 'paying', EDIT: 'idle' },
  done: {},
};
const next = (state, event) => flow[state][event] ?? state;

let s = 'idle';
s = next(s, 'SUBMIT'); console.log(s); // paying
s = next(s, 'SUBMIT'); console.log(s); // paying
s = next(s, 'FAIL'); console.log(s); // failed
s = next(s, 'RETRY'); s = next(s, 'OK'); console.log(s); // done`,
    pts: ['যে state হওয়ার কথা না, সেটা যেন লেখাই না যায়'] },
]);
QA.add('fe-arch', 'rendering', [
  { lv: 2, link: 'fe-render-modes', q: 'একই app এর আলাদা পাতায় আলাদা rendering কৌশল কীভাবে বাছবে?',
    eg: 'পত্রিকা **আগে ছাপা** (SSG), রেস্টুরেন্টের খাবার **অর্ডার দিলে রান্না** (SSR), আর নিজের রান্নাঘরে **নিজে রাঁধা** (CSR)। এক বাড়িতে তিনটাই চলে।',
    a: ['“আমাদের app SSR” বলে সিদ্ধান্ত হয় না, **পাতা ধরে** হয়। তিনটা প্রশ্ন: সবাই কি একই জিনিস দেখে? কত ঘন ঘন বদলায়? Google এর দেখা দরকার?',
      '- ব্লগ, দাম, about: আগে থেকে বানানো (SSG)',
      '- পণ্যের পাতা: বানানো, কিছুক্ষণ পর পর নতুন (ISR), আর স্টকের অংশটা আলাদা করে তাজা',
      '- নিজের feed, search এর ফল: SSR, streaming সহ',
      '- Dashboard, editor: লগইনের পেছনে, তাই CSR ঠিক আছে'],
    code: `const pick = (p) =>
  p.perUser ? (p.seo ? 'SSR' : 'CSR')
  : p.changesEvery === 'never' ? 'SSG'
  : p.changesEvery === 'minutes' ? 'ISR'
  : 'SSR';

const pages = {
  '/about': { changesEvery: 'never' },
  '/product/[id]': { changesEvery: 'minutes', seo: true },
  '/live-score': { changesEvery: 'seconds', seo: true },
  '/dashboard': { perUser: true },
};
for (const [url, p] of Object.entries(pages)) console.log(url, pick(p));
/* /about SSG
   /product/[id] ISR
   /live-score SSR
   /dashboard CSR */`,
    pts: ['Rendering এর সিদ্ধান্ত app ধরে না, পাতা ধরে, এমনকি পাতার অংশ ধরে'] },
  { lv: 3, q: 'Server Component আর Client Component এর সীমানা কোথায় টানবে?',
    eg: 'নাটকের বেশিরভাগ সাজ **আগে থেকেই মঞ্চে বসানো**। শুধু যে পুতুল নড়বে তার গায়ে সুতা লাগে। পুরো মঞ্চে সুতা বাঁধলে টানতেই হাত ব্যথা।',
    a: ['Server Component এর JavaScript ব্রাউজারে যায় না। তাই নিয়ম: সব server এ রাখো, আর **যেটুকু ছোঁয়া যায়** (click, টাইপ, state) শুধু সেটুকু client।',
      'সাধারণ ভুল: পাতার একদম উপরে `\'use client\'` দেওয়া, তাতে নিচের import করা সব ব্রাউজারে চলে যায়। এই লাইনটা component tree এর যত **নিচের দিকে** পারো নামিয়ে দাও।',
      'Client এর ভেতরে server এর জিনিস দেখাতে চাইলে import না করে `children` হিসেবে দাও। আর সীমানা পেরিয়ে যা যায় সেটা ব্রাউজারে দেখা যায়, তাই পুরো user object পাঠিও না।'],
    code: `// page.jsx : server, JavaScript পাঠায় না
export default async function ProductPage({ params }) {
  const { id } = await params;
  const p = await db.product.find(id);
  return (
    <Tabs labels={['বিবরণ', 'রিভিউ']}>              {/* client: ট্যাব বদলায় */}
      <Description html={p.html} />                   {/* server, children হয়ে ঢুকলো */}
      <Reviews productId={p.id} />                    {/* server */}
      <AddToCart id={p.id} price={p.price} />         {/* client, শুধু দুইটা মান */}
    </Tabs>
  );
}

// AddToCart.jsx
'use client';
export function AddToCart({ id, price }) { /* useState, onClick */ }`,
    pts: ['`\'use client\'` যত নিচে, ব্রাউজারে JavaScript তত কম'] },
  { lv: 2, q: 'Islands architecture কী? Astro এর মতো টুল কী আলাদা করে?',
    eg: 'শান্ত পুকুরে কয়েকটা **ছোট দ্বীপ**, শুধু দ্বীপেই আলো জ্বলে। পুরো পুকুরে বাতি লাগানোর দরকার নেই।',
    a: ['বেশিরভাগ content পাতা (ব্লগ, docs, marketing) আসলে সাধারণ HTML, মাঝে দু-একটা interactive অংশ (search, carousel)। Islands এ পুরো পাতা HTML হিসেবে যায়, আর শুধু ওই অংশগুলোর JavaScript যায়, তাও দরকার হলে (দেখা গেলে)।',
      'SPA তে উল্টো: পুরো পাতার JavaScript এসে সবকিছু আবার চালু করে (hydration)। তাই content সাইটে islands, আর যেখানে প্রায় সবই নড়ে (editor, dashboard) সেখানে SPA ভালো।'],
    code: `<!-- সাধারণ HTML, JavaScript শূন্য -->
<article><h1>চা বানানোর নিয়ম</h1><p>প্রথমে পানি…</p></article>

<!-- দ্বীপ: চোখে পড়লে তবেই জাগবে -->
<div data-island="/islands/comments.js"><p>মন্তব্য দেখা যাচ্ছে…</p></div>

<script type="module">
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      import(e.target.dataset.island).then((m) => m.mount(e.target));
    }
  });
  document.querySelectorAll('[data-island]').forEach((el) => io.observe(el));
</script>`,
    pts: ['পাতার কতটা সত্যিই নড়ে? উত্তর কম হলে islands'] },
  { lv: 2, q: 'Routing architecture এর অংশ কেন? Nested layout কী সুবিধা দেয়?',
    eg: 'বইয়ের পাতা উল্টালে **মলাট নতুন করে ছাপা হয় না**। পাতার পর পাতা বদলায়, মলাট আর সূচি থাকে।',
    a: ['URL হলো তোমার app এর সবচেয়ে পুরনো public API। মানুষ bookmark করে, Google মনে রাখে, অন্য সাইট লিংক দেয়। তাই পরে বদলানো কঠিন, আর এটাই ওকে architecture বানায়।',
      'Nested layout এ URL এর প্রতি ধাপের নিজের UI থাকে। `/settings/billing` থেকে `/settings/profile` এ গেলে শুধু ভেতরের অংশ বদলায়, sidebar এর scroll আর state থাকে। প্রতিটা ধাপের আলাদা loading আর error ও থাকে, আর route ধরে কোড নিজে থেকেই ভাগ হয়।'],
    code: `app/
  layout.jsx                 # header, footer: কখনো আবার রেন্ডার হয় না
  settings/
    layout.jsx               # sidebar: ভেতরে ঘুরলেও scroll থাকে
    loading.jsx              # শুধু ডান দিকটায় skeleton
    error.jsx                # billing ভাঙলেও sidebar চলে
    profile/page.jsx         # /settings/profile
    billing/page.jsx         # /settings/billing
  products/[id]/page.jsx     # /products/42

# URL বদলাতেই হলে পুরনোটা ফেলে দিও না
# next.config.js:  redirects: [{ source: '/item/:id', destination: '/products/:id', permanent: true }]`,
    pts: ['URL মানে মানুষকে দেওয়া কথা, বদলালে redirect দাও'] },
]);
