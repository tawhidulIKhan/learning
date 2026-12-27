/* Frontend Interview 2027: React আর Next.js */
QA.add('iq-fe', 'react', [
  { lv: 1, link: 'fe-reconcile', q: 'React রেন্ডার কীভাবে করে? Virtual DOM আর reconciliation কী?',
    eg: 'শিল্পী আগে খাতায় **নতুন খসড়া** আঁকে, পুরনোটার সাথে মেলায়, তারপর দেয়ালে গিয়ে শুধু আলাদা জায়গাটুকু রঙ করে। খাতায় আঁকা সস্তা, দেয়ালে হাত দেওয়া দামি।',
    a: ['State বদলালে React component টা আবার চালায়, আর জেনে নেয় নতুন UI দেখতে কেমন হবে (render phase)। তারপর আগেরটার সাথে মিলিয়ে দেখে কী বদলেছে (reconciliation), আর শুধু সেটুকু আসল DOM এ বসায় (commit phase)।',
      'মেলানোর নিয়ম দুইটা: element এর type বদলালে ওখান থেকে নিচের পুরো tree নতুন করে বানায়, আর তালিকায় `key` দিয়ে চেনে কোনটা কোনটা।'],
    pts: ['Render মানে function চালানো, DOM বদলানো না'],
    code: `function Clock({ time }) {
  return (
    <section>
      <h1>এখন সময়</h1>       {/* বদলায় না, DOM এ হাত পড়ে না */}
      <p>{time}</p>           {/* শুধু এই লেখাটুকু বদলায় */}
      <input />               {/* এতে লেখা থাকলে তাও থেকে যায় */}
    </section>
  );
}` },
  { lv: 1, link: 'fe-keys', q: 'তালিকায় `key` কেন লাগে? index দিলে সমস্যা কী?',
    eg: 'বাচ্চাদের **চেয়ারের নম্বর** দিয়ে চিনলে, সামনে নতুন একজন বসলেই রিমির টিফিন বক্স চলে যায় অন্যের কাছে। নাম ধরে চিনলে যে যেখানেই বসুক, বক্স ঠিক জায়গায়।',
    a: ['`key` দিয়ে React বোঝে কোন item আগেরটাই, তাই তার state আর DOM রেখে দেয়।',
      'Index দিলে মাঝখানে কিছু যোগ বা মুছলে সবার key সরে যায়। তখন ভুল item এ পুরনো state (যেমন input এর লেখা) বসে যায়, আর অদরকারি রেন্ডার হয়। তার চেয়ে ডেটার নিজের id টা দাও, যেটা কখনো বদলায় না।',
      'কৌশল: কোনো component কে পুরো reset করতে চাইলে তার `key` বদলে দাও।'],
    code: `// খারাপ: উপরে নতুন todo এলে সব input এর লেখা এক ঘর সরে যাবে
{todos.map((t, i) => <TodoRow key={i} todo={t} />)}

// ভালো: ডেটার নিজের id
{todos.map((t) => <TodoRow key={t.id} todo={t} />)}

// কৌশল: অন্য ইউজারে গেলে ফর্ম পুরো নতুন
<ProfileForm key={userId} userId={userId} />` },
  { lv: 1, link: 'fe-rerender', q: 'Component কখন আবার রেন্ডার হয়?',
    eg: 'উপরের তলায় পানি পড়লে **নিচের সব তলা** ভেজে, কে ভিজতে চায় না তা কেউ জিজ্ঞেস করে না। `memo` হলো মাঝখানে ধরা ছাতা।',
    a: ['- নিজের state বদলালে',
      '- parent component রেন্ডার হলে (props না বদলালেও!)',
      '- যে context ব্যবহার করছে তার value বদলালে',
      'অনেকে ভাবে props বদলেছে বলে render হলো। আসলে parent render হয়েছে, তাই child ও হয়েছে। `React.memo` দিলে তখন React আগে props মিলিয়ে দেখে।'],
    code: `function App() {
  const [n, setN] = useState(0);
  return (
    <>
      <button onClick={() => setN(n + 1)}>{n}</button>
      <Chart />        {/* props নেই, তবু প্রতি click এ রেন্ডার */}
      <SafeChart />    {/* memo: রেন্ডার হয় না */}
    </>
  );
}
const SafeChart = memo(Chart);` },
  { lv: 2, link: 'fe-use-effect', q: 'useEffect কখন ব্যবহার করা উচিত না?',
    eg: 'খাতায় জন্মসাল লেখা আছে, বয়সটা **হিসাব করলেই** হয়। কেউ যদি প্রতি বছর একজন লোক পাঠায় বয়সের ঘর ঠিক করতে, সেটাই অদরকারি effect।',
    a: ['Effect লাগে যখন React এর বাইরের কিছুর সাথে মিল রাখতে হয়: network, subscription, timer, DOM API। এগুলোতে effect লাগে না:',
      '- Props বা state থেকে যা হিসাব করেই পাওয়া যায়: রেন্ডারের সময়ই হিসাব করো (দরকার হলে `useMemo`)',
      '- Click এর পরের কাজ: event handler এ করো',
      '- Prop বদলালে state reset: `key` দাও',
      '- ডেটা আনা: TanStack Query, framework loader বা Server Component ব্যবহার করো',
      'অদরকারি effect মানে বাড়তি রেন্ডার আর race condition এর বাগ।'],
    code: `// খারাপ: বাড়তি state, বাড়তি রেন্ডার, মাঝে একবার পুরনো মান দেখায়
const [full, setFull] = useState('');
useEffect(() => { setFull(first + ' ' + last); }, [first, last]);

// ভালো: হিসাব করে নাও
const fullName = first + ' ' + last;` },
  { lv: 2, link: 'fe-stale-closure', q: 'Stale closure কী? React এ কীভাবে ঠিক করবে?',
    eg: 'টাইমারের হাতে প্রথম render এর একটা **ছবি** ধরিয়ে দিয়েছ, সেখানে count = 0। সে রোজ ছবিটা দেখে বলে “০ + ১ = ১”। কাজ ঠিকই করছে, ছবিটা পুরনো।',
    a: ['Effect বা callback একটা পুরনো রেন্ডারের state ধরে রাখে, তাই সবসময় পুরনো value দেখে। যেমন `setInterval` এর ভেতরে `count` সবসময় 0।',
      'সমাধান: dependency ঠিকমতো দাও, `setCount(c => c + 1)` এর মতো updater function ব্যবহার করো, অথবা একদম নতুন value টা ref এ রাখো। React 19.2 তে এর জন্য `useEffectEvent` এসেছে: effect এর ভেতরে সবসময় সর্বশেষ props পড়া যায়, effect আবার না চালিয়েই।'],
    code: `useEffect(() => {
  const id = setInterval(() => {
    // setCount(count + 1);     সবসময় 0 + 1, আটকে যায় ১ এ
    setCount((c) => c + 1);     // এখন যা আছে তার পরেরটা
  }, 1000);
  return () => clearInterval(id);
}, []);` },
  { lv: 2, link: 'fe-memo-callback', q: 'useMemo আর useCallback কখন লাগে? React Compiler এলে কি আর লাগবে?',
    eg: 'লম্বা বাজারের তালিকা একবার যোগ করে ফলটা **চিরকুটে** লিখে রাখা। তালিকা না বদলালে আবার যোগ করার মানে নেই। তবে ২ + ২ এর জন্য চিরকুট লেখা উল্টো ঝামেলা।',
    a: ['`useMemo` হিসাবের ফল মনে রাখে, `useCallback` function টা মনে রাখে। লাভ দুই জায়গায়: খুব ভারী হিসাব, আর `memo` করা child কে একই রেফারেন্স দেওয়া।',
      'React Compiler (১.০ বের হয়েছে ২০২৫ এ) build এর সময় নিজেই এই memoization বসিয়ে দেয়। Compiler চালু থাকলে হাতে লেখা প্রায় লাগে না। তবে এর জন্য কোডকে React এর নিয়ম মানতে হয়: রেন্ডারের সময় কিছু বদলানো যাবে না, আর একই props দিলে প্রতিবার একই ফল আসতে হবে।'],
    pts: ['আগে মাপো (Profiler), তারপর memo করো'],
    code: `const Row = memo(function Row({ item, onPick }) { /* … */ });

function List({ items, query }) {
  const shown = useMemo(() => items.filter((x) => x.name.includes(query)), [items, query]);
  const onPick = useCallback((id) => console.log(id), []);   // একই function, তাই memo কাজ করে
  return shown.map((x) => <Row key={x.id} item={x} onPick={onPick} />);
}
// React Compiler চালু থাকলে useMemo/useCallback ছাড়াই একই ফল` },
  { lv: 3, q: 'React Server Components (RSC) কী? Client Component থেকে কোথায় আলাদা?',
    eg: 'রেস্টুরেন্টের রান্নাঘরে তৈরি খাবার শুধু **প্লেটে** আসে, রেসিপি বা চুলা টেবিলে আসে না। Server Component হলো রান্নাঘর। টেবিলে যেটা নাড়াচাড়া করতে হবে (লবণদানি), সেটা Client Component।',
    a: ['Server Component শুধু সার্ভারে চলে। এর JavaScript ব্রাউজারে যায় না, সরাসরি DB বা secret ব্যবহার করতে পারে, `async` হতে পারে। কিন্তু state, effect বা onClick রাখতে পারে না।',
      'যেখানে ইন্টারঅ্যাকশন লাগে সেখানে ফাইলের উপরে `\'use client\'` দিয়ে Client Component। Server Component থেকে Client Component এ props যায়, সেগুলো serialize করা যায় এমন হতে হবে।',
      'লাভ: ছোট bundle, ডেটা ডেটার কাছেই আনা, waterfall কম। নিয়ম: যতটা পারো সার্ভারে, client boundary যতটা নিচে সম্ভব।'],
    follow: 'Server Component আর SSR কি একই জিনিস?',
    code: `// app/product/[id]/page.tsx: সার্ভারে চলে, JS ব্রাউজারে যায় না
export default async function Page({ params }) {
  const { id } = await params;
  const p = await db.product.find(id);        // সরাসরি DB
  return <><h1>{p.name}</h1><LikeButton id={p.id} /></>;
}

// LikeButton.tsx
'use client';
export function LikeButton({ id }) {
  const [on, setOn] = useState(false);
  return <button onClick={() => setOn(!on)}>{on ? '❤️' : '🤍'}</button>;
}` },
  { lv: 3, q: 'Server Component আর SSR কি একই? পার্থক্য বলো।',
    eg: 'SSR হলো আসবাব জোড়া দিয়ে বাসায় পাঠানো, **সাথে পুরো যন্ত্রপাতিও**, যাতে তুমি আবার খুলে জোড়া দিতে পারো। RSC হলো কিছু আসবাব শুধু তৈরি অবস্থায় আসা, যন্ত্রপাতি ছাড়াই।',
    a: ['না। SSR মানে প্রথমবার পুরো পাতার HTML সার্ভারে বানানো, তারপর ব্রাউজারে সব component আবার চালিয়ে hydrate করা। সব কোডই ব্রাউজারে যায়।',
      'RSC মানে কিছু component কখনোই ব্রাউজারে যায় না, শুধু তাদের ফল যায়। দুটো একসাথে চলে: RSC দিয়ে component tree বানানো হয়, আর SSR সেটা থেকে প্রথম HTML বানায়।'],
    code: `import { marked } from 'marked';     // ধরো ৪০ KB

// SSR এর সাধারণ component: HTML আগে আসে, তবু marked এর ৪০ KB ও ব্রাউজারে নামে
// Server Component: marked শুধু সার্ভারে, ব্রাউজার পায় শুধু ফলটা
export default async function Post({ slug }) {
  const text = await readPost(slug);
  return <article dangerouslySetInnerHTML={{ __html: marked(text) }} />;  // নিজের লেখা, তাই নিরাপদ
}` },
  { lv: 2, q: 'React 19 এর Actions, useActionState আর useOptimistic কী?',
    eg: 'ফর্ম জমা দিলে তিনটা কাজ সবসময় লাগে: “পাঠাচ্ছি…” দেখানো, ভুল হলে জানানো, দুইবার চাপা ঠেকানো। আগে প্রতিবার হাতে লিখতে, এখন React এর **তৈরি কাউন্টার** আছে।',
    a: ['Action হলো async function যা form বা transition এর ভেতর চলে। React নিজেই pending, error আর ক্রম সামলায়।',
      '- `<form action={fn}>`: submit এ fn চলে, JS লোড না হলেও (Server Action হলে) কাজ করে',
      '- `useActionState`: action এর ফল আর pending অবস্থা দেয়',
      '- `useFormStatus`: form এর ভেতরের বাটন জানে submit চলছে কিনা',
      '- `useOptimistic`: উত্তর আসার আগেই UI এ ফল দেখাও, fail হলে নিজে ফিরে যায়'],
    link: 'fe-optimistic',
    code: `async function save(prev, formData) {
  const name = formData.get('name');
  if (!name) return { error: 'নাম দাও' };
  await api.save(name);
  return { ok: true };
}

function Form() {
  const [state, action, pending] = useActionState(save, {});
  return (
    <form action={action}>
      <input name="name" />
      <button disabled={pending}>{pending ? 'পাঠাচ্ছি…' : 'সেভ'}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}` },
  { lv: 2, q: '`use` hook কী? অন্য hook থেকে কোথায় আলাদা?',
    eg: '`await` এর মতোই, শুধু component এর ভেতরে। “ডেটা আসেনি? আচ্ছা, আমি **একপাশে দাঁড়ালাম**, ততক্ষণ Suspense এর fallback দেখাও।”',
    a: ['`use(promise)` Promise শেষ হওয়া পর্যন্ত component কে suspend করে (কাছের `<Suspense>` এর fallback দেখায়), তারপর value টা দেয়। `use(Context)` দিয়ে context পড়া যায়।',
      'বিশেষ ব্যাপার: এটা `if` বা loop এর ভেতরেও call করা যায়। তবে রেন্ডারের ভেতরে নতুন Promise বানিয়ে দিলে চলবে না, Promise টা বাইরে থেকে (সার্ভার বা cache থেকে) আসতে হবে।'],
    code: `// Server Component Promise টা বানিয়ে দেয়, অপেক্ষা করে না
<Suspense fallback={<p>কমেন্ট আসছে…</p>}>
  <Comments promise={getComments(postId)} />
</Suspense>

// Comments.tsx ('use client')
function Comments({ promise }) {
  const list = use(promise);           // তৈরি না হলে এখানে থেমে যায়
  return list.map((c) => <p key={c.id}>{c.text}</p>);
}` },
  { lv: 2, q: 'Suspense কী? Streaming এর সাথে সম্পর্ক কী?',
    eg: 'হোটেলে সব পদ একসাথে না এনে আগে পানি আর সালাদ দেয়, বিরিয়ানি **হলে তখন** আনে। তুমি খালি টেবিলের দিকে তাকিয়ে থাকো না।',
    a: ['`<Suspense fallback={...}>` এর ভেতরের কিছু এখনো না এলে (ডেটা, lazy component) fallback দেখায়।',
      'সার্ভারে streaming এর সাথে মিলে এটা দারুণ কাজ করে: পাতার দ্রুত অংশ আগে চলে যায়, ধীর অংশ তৈরি হলে একই response এ পরে আসে। ধীর একটা query পুরো পাতা আটকায় না।'],
    code: `export default function Page() {
  return (
    <>
      <Header />                                   {/* সাথে সাথে */}
      <Suspense fallback={<Skeleton />}>
        <Recommendations />                        {/* ২ সেকেন্ডের query, পরে আসবে */}
      </Suspense>
    </>
  );
}` },
  { lv: 2, q: 'Hydration কী? Hydration mismatch কেন হয়?',
    eg: 'সার্ভার পাঠিয়েছে শোরুমের **পুতুল**: দেখতে পুরো মানুষ, কিন্তু নড়ে না। Hydration তাকে জীবন্ত করে। কিন্তু পুতুল আর আসল মানুষের জামা আলাদা হলে React থমকে যায়।',
    a: ['সার্ভারের পাঠানো HTML এ ব্রাউজারে React event listener আর state জুড়ে দেওয়াকে hydration বলে।',
      'সার্ভার আর ব্রাউজারের প্রথম রেন্ডার আলাদা হলে mismatch হয়। সাধারণ কারণ: `Date.now()` বা `Math.random()`, রেন্ডারে `window`/`localStorage` পড়া, locale ভেদে তারিখ, ভুল HTML (`<p>` এর ভেতরে `<div>`), browser extension।',
      'সমাধান: যেটা শুধু ব্রাউজারেই জানা যায় সেটা effect এর পরে দেখাও, বা ওই অংশ শুধু client এ রেন্ডার করো।'],
    code: `// খারাপ: সার্ভারে এক সময়, ব্রাউজারে আরেক সময়
function Now() { return <p>{new Date().toLocaleTimeString()}</p>; }

// ভালো: প্রথম রেন্ডার দুই জায়গায় একই, আসল সময় পরে
function NowSafe() {
  const [t, setT] = useState(null);
  useEffect(() => setT(new Date().toLocaleTimeString()), []);
  return <p>{t ?? '…'}</p>;
}` },
  { lv: 3, q: 'useTransition আর useDeferredValue কী সমস্যা সমাধান করে?',
    eg: 'তুমি বড় ছবি আঁকছ, মা ডাকলেন। তুলি রেখে **আগে মায়ের কথা** শোনো, তারপর আঁকো। টাইপ করা হলো মায়ের ডাক, বড় তালিকা হলো ছবি।',
    a: ['দুটোই concurrent rendering এর অংশ: জরুরি আপডেট (টাইপ করা) আগে, ধীর আপডেট (বড় তালিকা ফিল্টার) পরে, আর মাঝপথে থামানো যায়।',
      '- `startTransition(() => setFilter(x))`: এই আপডেট কম জরুরি, `isPending` দিয়ে লোডিং দেখাও',
      '- `useDeferredValue(query)`: value টার একটা কপি, যেটা একটু পরে আপডেট হয়, ভারী অংশ ওটা দিয়ে রেন্ডার করো',
      'ফলে টাইপ করার সময় ইনপুট আটকায় না, INP ভালো থাকে।'],
    code: `function Search({ items }) {
  const [text, setText] = useState('');
  const slow = useDeferredValue(text);              // একটু পিছিয়ে থাকা কপি
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <BigList items={items} query={slow} dim={slow !== text} />   {/* BigList memo করা */}
    </>
  );
}` },
  { lv: 2, link: 'fe-context', q: 'State management কীভাবে বেছে নেবে? Context, Redux, Zustand, TanStack Query?',
    eg: 'ঘরের জিনিস সব এক আলমারিতে রাখো না: দুধ ফ্রিজে, বই তাকে, চাবি পকেটে। State ও তাই। আগে জিজ্ঞেস করো **এটা কী ধরনের জিনিস**, তারপর কোন লাইব্রেরি।',
    a: ['আগে state এর ধরন চেনো:',
      '- **Server state** (API এর ডেটা): TanStack Query, RTK Query, বা framework এর loader। Cache, refetch, retry এরাই সামলায়।',
      '- **URL state** (filter, page): URL এর search param এ রাখো, শেয়ার করা যায়।',
      '- **Local UI state**: `useState` বা `useReducer`।',
      '- **শেয়ার করা client state**: অল্প হলে Context, বেশি আর ঘন ঘন বদলালে Zustand বা Redux Toolkit।',
      'বেশিরভাগ app এ global store এর দরকার আসলে খুব কম, কারণ বেশিরভাগই server state।'],
    code: `// সার্ভারের জিনিস: cache, retry, refetch নিজে থেকেই
const { data } = useQuery({ queryKey: ['orders'], queryFn: getOrders });

// URL এর জিনিস: লিংক পাঠালে বন্ধুও একই filter দেখবে
const [params, setParams] = useSearchParams();
const status = params.get('status') ?? 'all';

// শুধু এই component এর জিনিস
const [open, setOpen] = useState(false);` },
  { lv: 2, link: 'fe-context', q: 'Context দিয়ে পারফরম্যান্সের সমস্যা কেন হয়?',
    eg: 'মাইকে ঘোষণা দিলে যার দরকার নেই সেও ঘাড় ঘোরায়। আর প্রতি রেন্ডারে নতুন `{}` মানে একই কথা **বারবার মাইকে** বলা।',
    a: ['Provider এর `value` বদলালে যারা ওই context পড়ে তারা সবাই রেন্ডার হয়, যদিও তারা শুধু একটা অংশ ব্যবহার করে। আর `value={{ a, b }}` লিখলে প্রতি রেন্ডারে নতুন object, তাই সবাই রেন্ডার হয়।',
      'সমাধান: value কে memo করো, যেটা ঘন ঘন বদলায় আর যেটা প্রায় বদলায় না, দুটোকে আলাদা context এ রাখো, বা selector সহ store (Zustand) ব্যবহার করো।'],
    code: `// খারাপ: প্রতিবার নতুন object, সবাই রেন্ডার
<UserCtx value={{ user, logout }}>

// ভালো: না বদলালে একই object
const value = useMemo(() => ({ user, logout }), [user, logout]);
<UserCtx value={value}>

// আরও ভালো: কম আর বেশি বদলানো জিনিস আলাদা
<ThemeCtx value={theme}><CartCtx value={cart}>{children}</CartCtx></ThemeCtx>` },
  { lv: 1, link: 'fe-ref-state', q: 'useRef কখন useState এর বদলে ব্যবহার করবে? React 19 এ ref এ কী বদলেছে?',
    eg: 'state হলো দেয়ালের ঘোষণা বোর্ড, বদলালে সবাই তাকায়। ref হলো **পকেটের চিরকুট**, বদলালে কেউ টের পায় না, কিন্তু হারায়ও না।',
    a: ['যেটা বদলালে স্ক্রিন বদলানোর দরকার নেই সেটা ref এ রাখো: DOM node, timer id, আগের value। Ref বদলালে রেন্ডার হয় না।',
      'React 19 এ `ref` সাধারণ prop এর মতো পাঠানো যায়, `forwardRef` আর লাগে না। আর ref callback থেকে cleanup function return করা যায়।'],
    code: `function Timer() {
  const [sec, setSec] = useState(0);     // স্ক্রিনে দেখাই: state
  const id = useRef(null);               // শুধু মনে রাখি: ref

  const start = () => { id.current ??= setInterval(() => setSec((s) => s + 1), 1000); };
  const stop = () => { clearInterval(id.current); id.current = null; };
  return <><p>{sec}</p><button onClick={start}>শুরু</button><button onClick={stop}>থামো</button></>;
}` },
  { lv: 1, link: 'fe-error-boundary', q: 'Error Boundary কী? কোন error সে ধরে না?',
    eg: 'বড় বিল্ডিংয়ের **ফায়ার ডোর**: রান্নাঘরে আগুন লাগলে রান্নাঘরেই আটকায়। দরজা না থাকলে একটা ছোট উইজেটের error এ পুরো app সাদা।',
    a: ['ভেতরের কোনো component রেন্ডারের সময় ভাঙলে পুরো app সাদা না হয়ে একটা fallback দেখায়। এখনও এটা class component দিয়ে লিখতে হয় (বা `react-error-boundary`)।',
      'যা ধরে না: event handler এর error, async কোড (setTimeout, promise), আর নিজের ভেতরের error। এগুলো try/catch দিয়ে ধরতে হয়।'],
    code: `import { ErrorBoundary } from 'react-error-boundary';

<Header />
<ErrorBoundary fallback={<p>চার্টটা দেখানো গেলো না।</p>} onError={reportToSentry}>
  <SalesChart />        {/* এটা ভাঙলেও Header আর টেবিল থাকবে */}
</ErrorBoundary>
<OrdersTable />` },
  { lv: 2, link: 'fe-hooks-order', q: 'Hook এর নিয়ম কী? কেন if এর ভেতরে hook ডাকা যায় না?',
    eg: 'React hook এর নাম জানে না, শুধু জানে **কত নম্বর ড্রয়ার**। মাঝের একজন না এলে সবাই এক ড্রয়ার এগিয়ে যায়, আর নামের ড্রয়ার খুলে পাও বয়স।',
    a: ['Hook সবসময় component বা custom hook এর একদম উপরে, প্রতিবার একই order এ call করতে হবে। React hook গুলোকে নাম দিয়ে না, order দিয়ে চেনে (একটা list এর মতো)। if এর ভেতরে call করলে কোনো রেন্ডারে order সরে যায়, তখন ভুল state ভুল hook এ যায়।',
      'ব্যতিক্রম শুধু `use`। Custom hook দিয়ে logic শেয়ার হয়, state না। যতবার ব্যবহার করবে, প্রতিবার নিজের আলাদা state পাবে।'],
    code: `// খারাপ
if (isLoggedIn) { const [name, setName] = useState(''); }

// ভালো: hook উপরে, শর্ত পরে
const [name, setName] = useState('');
if (!isLoggedIn) return <Login />;

// logic ভাগ করতে custom hook
function useToggle(start = false) {
  const [on, setOn] = useState(start);
  return [on, () => setOn((o) => !o)];
}` },
  { lv: 3, q: 'React 19.2 এর `<Activity>` কী কাজে লাগে?',
    eg: 'ঘর থেকে বেরোনোর সময় ঘরটা ভেঙে ফেলো না, শুধু **বাতি নিভিয়ে দরজা ভেজিয়ে** রাখো। ফিরে এসে দেখো বইটা যে পাতায় খোলা ছিল সেখানেই আছে।',
    a: ['`<Activity mode="hidden">` দিয়ে UI এর একটা অংশ লুকিয়ে রাখা যায়, কিন্তু তার state মুছে যায় না। Effect গুলো বন্ধ থাকে, আর ফাঁকা সময়ে আগে থেকে রেন্ডার করে রাখা যায়।',
      'Tab বদলানো, পেছনে যাওয়া, বা পরের পাতা আগে থেকে তৈরি রাখতে কাজে লাগে। আগে এর জন্য CSS দিয়ে লুকাতে হতো (effect চলতেই থাকতো), নয়তো unmount করতে হতো (state হারাতো)।'],
    code: `<Activity mode={tab === 'home' ? 'visible' : 'hidden'}>
  <Home />
</Activity>
<Activity mode={tab === 'settings' ? 'visible' : 'hidden'}>
  <SettingsForm />      {/* অন্য ট্যাবে গেলেও আধা লেখা ফর্ম হারায় না */}
</Activity>` },
]);

QA.add('iq-fe', 'next', [
  { lv: 1, link: 'fe-render-modes', q: 'CSR, SSR, SSG আর ISR এর পার্থক্য কী? কোনটা কখন?',
    eg: 'নুডলস রান্না হবে কোথায়? **CSR**: কাঁচা উপকরণ এলো, বাসায় রাঁধো। **SSR**: অর্ডার দিলে তখন রেঁধে পাঠায়। **SSG**: সকালেই প্যাকেট করা। **ISR**: প্যাকেট করা, তবে ঘণ্টায় ঘণ্টায় নতুন ব্যাচ।',
    a: ['- **CSR**: খালি HTML, ব্রাউজারে JS সব বানায়। লগইনের পরের dashboard এ চলে।',
      '- **SSR**: প্রতি request এ সার্ভারে HTML। ইউজার অনুযায়ী আলাদা আর SEO দরকার, এমন পাতায়।',
      '- **SSG**: build এর সময় HTML বানানো। Blog, docs, marketing পাতা। সবচেয়ে দ্রুত আর সস্তা।',
      '- **ISR**: SSG, কিন্তু নির্দিষ্ট সময় পরে বা তুমি বললে পেছনে নতুন করে বানায়। Product পাতা।',
      'আধুনিক framework এ একই app এ পাতাভেদে আলাদা কৌশল চলে।'],
    code: `// ISR: পাতা আগে থেকে বানানো, ৬০ সেকেন্ড পর পর পেছনে নতুন হয়
export const revalidate = 60;

export async function generateStaticParams() {       // এগুলো build এর সময়ই তৈরি
  return (await getTopProducts()).map((p) => ({ id: String(p.id) }));
}

export default async function Page({ params }) {
  const { id } = await params;
  return <Product data={await getProduct(id)} />;
}` },
  { lv: 2, q: 'Next.js App Router এর মূল ধারণাগুলো কী?',
    eg: 'ফোল্ডারগুলোই বাড়ির নকশা। `layout` হলো দেয়াল আর ছাদ, ঘর বদলালেও থাকে। `page` হলো ঘর, `loading` হলো “আসছি”, `error` হলো ফায়ার ডোর।',
    a: ['- ফোল্ডারই route: `app/blog/[slug]/page.tsx`',
      '- `layout.tsx` route বদলালেও টিকে থাকে, আবার রেন্ডার হয় না',
      '- ডিফল্ট সবকিছু Server Component',
      '- `loading.tsx` (Suspense), `error.tsx` (error boundary), `not-found.tsx`',
      '- Server Action দিয়ে form থেকে সরাসরি সার্ভারের function',
      '- `generateMetadata` দিয়ে SEO'],
    code: `/*
app/
  layout.tsx            সব পাতার খোলস (Header, Footer)
  page.tsx              /
  blog/
    layout.tsx          blog এর sidebar, পাতা বদলালেও আবার রেন্ডার হয় না
    loading.tsx         ডেটা আসা পর্যন্ত এটা
    error.tsx           ভাঙলে এটা
    [slug]/page.tsx     /blog/hello-world
*/` },
  { lv: 3, q: 'Next.js এ caching এখন কীভাবে কাজ করে? (Next 15/16)',
    eg: 'আগে Next চুপচাপ খাবার ফ্রিজে রেখে বাসি খাবার দিতো, আর তুমি বুঝতে না কেন। এখন নিয়ম: **তুমি বললে তবেই** ফ্রিজে যাবে, কতদিন থাকবে তাও তুমি বলবে।',
    a: ['Next 15 থেকে নিয়ম উল্টেছে: `fetch` আর route ডিফল্টে cache হয় না, নিজে বলে দিতে হয়। আগের লুকানো caching নিয়ে প্রচুর অভিযোগ ছিল।',
      'Next 16 এ Cache Components: function বা component এর উপরে `\'use cache\'` লিখলে ফলটা cache হয়, `cacheLife` দিয়ে কতক্ষণ, আর `cacheTag` + `revalidateTag` দিয়ে কখন মুছবে।',
      'Partial Prerendering ও এর সাথেই আসে: পাতার যে অংশ সবার জন্য এক, সেটা আগে থেকে তৈরি থাকে, আর যেটা ইউজারভেদে আলাদা সেটা Suspense দিয়ে stream হয়।'],
    code: `import { cacheLife, cacheTag, revalidateTag } from 'next/cache';

async function getProducts() {
  'use cache';
  cacheLife('hours');
  cacheTag('products');
  return db.product.all();
}

// দাম বদলালে
async function updatePrice(id, price) {
  'use server';
  await db.product.update(id, { price });
  revalidateTag('products', 'max');
}` },
  { lv: 2, q: 'Next 16 এ আর কী কী বদলেছে?',
    eg: 'নাম বদল শুধু সাজগোজ না। `middleware` শুনে সবাই ভাবতো Express এর মতো সব কাজ এখানে করা যায়। `proxy` নামটা বলে দেয়: এটা **গেটের দারোয়ান**, রান্নাঘর না।',
    a: ['- Turbopack এখন dev আর build দুই জায়গাতেই ডিফল্ট, অনেক দ্রুত।',
      '- `middleware.ts` এর নাম `proxy.ts`, যাতে বোঝা যায় এটা network boundary তে চলে।',
      '- React Compiler এর সাপোর্ট stable।',
      'ইন্টারভিউতে বলার মতো কথা: কোন version এ কী এলো মুখস্থ বলার চেয়ে কেন বদলালো সেটা বোঝানো বেশি কাজের। যেমন caching এখন নিজে বলে দিতে হয়, যাতে কেউ হঠাৎ পুরনো ডেটা দেখে অবাক না হয়।'],
    code: `// proxy.ts (আগে middleware.ts)
import { NextResponse } from 'next/server';

export function proxy(request) {
  const loggedIn = request.cookies.has('session');
  if (!loggedIn) return NextResponse.redirect(new URL('/login', request.url));
}
export const config = { matcher: '/dashboard/:path*' };` },
  { lv: 2, q: 'Edge runtime আর Node runtime এর পার্থক্য কী?',
    eg: 'Edge হলো পাড়ার মোড়ের ছোট দোকান: কাছে, দ্রুত, কিন্তু সব জিনিস নেই। Node হলো দূরের বড় গুদাম। মোড়ের দোকান যদি প্রতিটা জিনিসের জন্য **গুদামে ফোন করে**, লাভ কী হলো?',
    a: ['Edge function ইউজারের কাছের সার্ভারে চলে, খুব দ্রুত শুরু হয়, কিন্তু Web API ছাড়া Node এর সব API (যেমন `fs`, অনেক DB driver) পায় না।',
      'Node runtime এ সব আছে, কিন্তু একটা অঞ্চলে চলে। মনে রেখো: ডেটাবেস যদি এক জায়গায় থাকে, edge থেকে বারবার DB তে গেলে উল্টো ধীর হয়। Redirect, A/B test, auth check এর মতো হালকা কাজ edge এ ভালো।'],
    code: `// হালকা কাজ, ইউজারের কাছে: দেশ দেখে ঠিকানা বদলানো
export const runtime = 'edge';

export function GET(request) {
  const country = request.headers.get('x-vercel-ip-country') ?? 'US';
  return Response.redirect(new URL(country === 'BD' ? '/bn' : '/en', request.url));
}
// PDF বানানো বা DB তে ৫টা query? সেটা Node runtime এ, DB এর কাছে` },
  { lv: 2, q: 'Streaming SSR এ ইউজার কী লাভ পায়?',
    eg: 'পুরো সিনেমা নামার অপেক্ষা না করে YouTube যেমন **যতটুকু এসেছে** ততটুকু দেখায়, streaming SSR পাতাকেও তাই করে।',
    a: ['সার্ভার পুরো পাতা তৈরির জন্য অপেক্ষা না করে HTML টুকরো টুকরো পাঠায়। Header আর মূল layout সাথে সাথে দেখা যায় (TTFB আর FCP ভালো), ধীর অংশ Suspense এর fallback দেখিয়ে পরে আসে।',
      'Selective hydration ও হয়: যে অংশে ইউজার আগে click করে, React সেটাকে আগে hydrate করে।'],
    code: `// সার্ভার যা পাঠায়, একই response এ:
// ০.১s  → header, menu, আর <div>কমেন্ট আসছে…</div>
// ১.৮s  → কমেন্টের HTML, সাথে ছোট script যা জায়গামতো বসিয়ে দেয়
<Article />
<Suspense fallback={<div>কমেন্ট আসছে…</div>}>
  <Comments />
</Suspense>` },
  { lv: 3, q: 'Islands architecture (Astro) আর resumability (Qwik) কী?',
    eg: '**Islands**: সমুদ্রের (স্থির HTML) মাঝে কয়েকটা দ্বীপে শুধু বিদ্যুৎ আছে। **Resumability**: পুরো বাড়িতে সুইচ লাগানো, কিন্তু তুমি না টেপা পর্যন্ত কোনো তারে বিদ্যুৎ আসে না।',
    a: ['- **Islands**: পাতার বেশিরভাগ শুধু HTML, শুধু ইন্টারঅ্যাকটিভ অংশগুলো (দ্বীপ) JS পায়। Content-heavy সাইটে JS অনেক কম।',
      '- **Resumability**: hydration ই বাদ। সার্ভার state টা HTML এর ভেতরেই লিখে দেয়, ব্রাউজার ইউজার কিছু করলে তখন ঠিক সেই কোড লোড করে।',
      'দুটোরই লক্ষ্য এক: কম JavaScript, দ্রুত ইন্টারঅ্যাকশন। React এর RSC একই দিকে অন্য পথে এগিয়েছে।'],
    code: `---
// Astro পাতা: ডিফল্টে শূন্য JavaScript
import Chart from './Chart.jsx';
import Cart from './Cart.jsx';
---
<h1>আমাদের ব্লগ</h1>
<Cart client:load />         <!-- সাথে সাথে জীবন্ত -->
<Chart client:visible />     <!-- স্ক্রিনে এলে তখন JS নামে -->` },
  { lv: 1, q: 'SPA তে SEO কীভাবে ঠিক করবে?',
    eg: 'Google হলো তাড়াহুড়ার অতিথি। দরজা খুলে খালি ঘর (`<div id="root">`) দেখলে পরে আসবে বলে চলে যেতে পারে। ঘরটা **আগে থেকে সাজানো** থাকলে সাথে সাথেই সব দেখে নেয়।',
    a: ['- গুরুত্বপূর্ণ পাতা SSR বা SSG করো, যাতে HTML এ লেখা থাকে',
      '- প্রতিটা পাতার নিজের `title`, `meta description`, canonical URL, Open Graph',
      '- আসল লিংক (`<a href>`), সুন্দর URL, `sitemap.xml`',
      '- Structured data (JSON-LD)',
      '- Core Web Vitals ভালো রাখো, এটাও র‍্যাংকিং এ গোনা হয়'],
    code: `export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  return {
    title: post.title,
    description: post.summary,
    alternates: { canonical: '/blog/' + slug },
    openGraph: { images: [post.cover] },       // শেয়ার করলে এই ছবি
  };
}` },
  { lv: 2, q: 'Image optimization কীভাবে করবে? `next/image` কী করে?',
    eg: 'ছোট খামে ভরার জন্য কেউ দেয়ালজোড়া পোস্টার পাঠায় না। ফোনে ৩৮০px জায়গার জন্য ৪০০০px এর ছবি পাঠানোও তাই। **ঠিক মাপের** ছবি পাঠাও, আর জায়গাটা আগে রেখে দাও।',
    a: ['`next/image` (বা যেকোনো ভালো image CDN) নিজেই করে: ঠিক মাপের ছবি, AVIF/WebP ফরম্যাট, `srcset`, lazy loading, আর জায়গা আগে রেখে দেয় যাতে CLS না হয়।',
      'হাতে করলে: `width`/`height` দাও, স্ক্রিনের নিচের ছবিতে `loading="lazy"`, আর LCP ছবিতে উল্টোটা: lazy না, সাথে `fetchpriority="high"`।'],
    code: `<!-- উপরের বড় ছবি: তাড়াতাড়ি চাই -->
<img src="hero-800.avif" width="800" height="450" fetchpriority="high" alt="নতুন কালেকশন"
     srcset="hero-400.avif 400w, hero-800.avif 800w, hero-1600.avif 1600w"
     sizes="(max-width: 600px) 100vw, 800px">

<!-- নিচের ছবি: কাছে এলে তখন -->
<img src="shoe.avif" width="300" height="300" loading="lazy" alt="লাল জুতা">` },
  { lv: 3, q: 'Server Action এ কী কী সিকিউরিটি খেয়াল রাখবে?',
    eg: 'বাটন লুকানো মানে দরজায় পর্দা টানানো, তালা দেওয়া না। Server Action এর একটা **আসল ঠিকানা** আছে, যে কেউ সেখানে সরাসরি চিঠি পাঠাতে পারে।',
    a: ['Server Action আসলে একটা public POST endpoint। বাটন লুকালেও যে কেউ সরাসরি call করতে পারে।',
      '- প্রতিটা action এর ভেতরে auth আর অনুমতি আবার check করো',
      '- ইনপুট Zod দিয়ে check করো, client এর পাঠানো id বিশ্বাস করো না',
      '- যে ডেটা return করছ তাতে secret বা অদরকারি field যেন না যায়',
      '- Rate limit দাও'],
    code: `'use server';
const Input = z.object({ postId: z.string().uuid() });

export async function deletePost(raw: unknown) {
  const user = await getSession();
  if (!user) throw new Error('লগইন করো');

  const { postId } = Input.parse(raw);
  const post = await db.post.find(postId);
  if (post?.authorId !== user.id) throw new Error('এটা তোমার পোস্ট না');   // সবচেয়ে বেশি ভোলে এটাই

  await db.post.delete(postId);
}` },
]);
