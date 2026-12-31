/* books.js — সব বিষয়ের তালিকা (registry) আর দরকার হলে লোড করার ব্যবস্থা (lazy load).
   নতুন বিষয় যোগ করতে: এখানে একটা ভুক্তি দাও, আর books/<id>/ ফোল্ডারে ফাইলগুলো রাখো।
   kind: 'visual' = অ্যানিমেশনওয়ালা পুরনো বই (index.html এ আগে থেকেই লোড হয়)
         'qa'     = প্রশ্ন-উত্তরের বই (প্রথমবার খুললে তখন লোড হয়) */
const LIBRARY = [
  { id: 'dsa', kind: 'visual', name: 'DS & Algo' },
  { id: 'fe', kind: 'visual', name: 'Frontend & JavaScript' },
  { id: 'sql', kind: 'visual', name: 'SQL ডাটাবেস' },
  { id: 'iq-fe', kind: 'qa', name: 'Frontend Interview 2027', icon: '🎯',
    desc: '১২০+ বাছাই করা প্রশ্ন আর উত্তর: JavaScript, TypeScript, React 19, Next.js, CSS, পারফরম্যান্স, সিকিউরিটি, AI যুগের ফ্রন্টএন্ড।',
    files: ['books/iq-fe/book.js', 'books/iq-fe/js-ts.js', 'books/iq-fe/react-next.js', 'books/iq-fe/css-browser.js', 'books/iq-fe/quality.js', 'books/iq-fe/ai-design.js'] },
  { id: 'fe-arch', kind: 'qa', name: 'Frontend Architecture', icon: '🏛️',
    desc: 'বড় frontend app কীভাবে সাজায়: ফোল্ডার আর সীমানা, component, state, rendering, monorepo, micro-frontend, আর পুরনো app বদলানো।',
    files: ['books/fe-arch/book.js', 'books/fe-arch/structure.js', 'books/fe-arch/scale.js'] },
  { id: 'sysdesign', kind: 'qa', name: 'System Architecture', icon: '🏗️',
    desc: 'বড় সিস্টেম কীভাবে বানায়: স্কেলিং, cache, ডাটাবেস, queue, microservices, আর URL shortener থেকে chat পর্যন্ত কেস স্টাডি।',
    files: ['books/sysdesign/book.js', 'books/sysdesign/topics.js'] },
  { id: 'se', kind: 'qa', name: 'Software Engineering', icon: '🛠️',
    desc: 'ভালো ইঞ্জিনিয়ার হওয়ার মূল নিয়ম: SOLID, design pattern, testing, Git, CI/CD, API, টিমে কাজের অভ্যাস।',
    files: ['books/se/book.js', 'books/se/topics.js'] },
  { id: 'fde', kind: 'qa', name: 'Forward Deployed Engineer', icon: '🚀',
    desc: 'FDE কী, কীভাবে কাজ করে, আর ইন্টারভিউতে কী দেখে: সমস্যা ভাঙা, কাস্টমারের সাথে কথা, দ্রুত প্রোটোটাইপ, LLM অ্যাপ।',
    files: ['books/fde/book.js', 'books/fde/topics.js'] },
  { id: 'projects', kind: 'qa', name: 'Interview Projects 2027', icon: '🧱',
    desc: 'সিনিয়র ইঞ্জিনিয়ারকে বানাতে দিতে পারে এমন ৬টা প্রজেক্ট: টিকিট বুকিং, live task board, AI assistant, webhook service, analytics dashboard, আর পুরনো repo বাঁচানো।',
    files: ['books/projects/book.js', 'books/projects/start.js', 'books/projects/web.js', 'books/projects/service.js'] },
];
const libOf = (id) => LIBRARY.find((b) => b.id === id);

/* স্ক্রিপ্ট ট্যাগ বসিয়ে ফাইল লোড। file:// তেও চলে (fetch চলে না, তাই কনটেন্ট JS ফাইলে)। */
const Loader = {
  ready: {},
  load(id) {
    const b = libOf(id); if (!b || !b.files) return Promise.resolve();
    return this.ready[id] ??= b.files.reduce((p, src) => p.then(() => new Promise((ok, bad) => {
      const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(src); document.head.append(s);
    })), Promise.resolve()).catch((src) => { delete this.ready[id]; throw src; });
  },
};
