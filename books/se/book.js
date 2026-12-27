/* Software Engineering: বইয়ের পরিচিতি আর অধ্যায়ের তালিকা */
QA.book('se', {
  h1: 'Software Engineering',
  p: 'কোড লেখা আর সফটওয়্যার বানানো এক জিনিস না। এখানে সেই নিয়ম আর অভ্যাসগুলো যা একজন ভালো ইঞ্জিনিয়ারকে আলাদা করে, আর যা প্রায় সব ইন্টারভিউতে জিজ্ঞেস করা হয়।',
  hint: 'খোঁজো: SOLID, REST, Git, TDD…',
  how: [
    ['উদাহরণ দিয়ে বলো', 'নিয়মের সংজ্ঞা মুখস্থ করলে হবে না। প্রতিটার জন্য নিজের কাজ থেকে একটা উদাহরণ তৈরি রাখো।'],
    ['“কখন না” জানো', 'প্রতিটা নিয়মের সীমা আছে। কখন একটা pattern ব্যবহার করবে না, সেটা বলতে পারলে বোঝা যায় তুমি অভিজ্ঞ।'],
    ['দাগ দাও', 'পারলে ✓ জানি, না পারলে ↻ আবার দেখবো। ঝটপট অনুশীলনে ঘুরে ঘুরে আসবে।'],
  ],
  chapters: [
    { id: 'principles', ic: '📐', t: 'ডিজাইনের মূল নিয়ম', intro: 'SOLID, DRY, KISS, YAGNI, coupling আর cohesion। ভালো কোড লেখা এখান থেকেই শুরু।' },
    { id: 'patterns', ic: '🧩', t: 'Design Pattern', intro: 'যে সমস্যা সবার কাছেই বারবার আসে, তার চেনা সমাধান। কোনটা কখন লাগে, আর কোনটা মানুষ জোর করে লাগায়।' },
    { id: 'api', ic: '🔌', t: 'API আর ডেটা', intro: 'REST, GraphQL, gRPC, versioning, transaction, auth। সার্ভার আর client কীভাবে কথা বলে।' },
    { id: 'quality', ic: '✅', t: 'কোডের মান ও টেস্টিং', intro: 'Clean code, code review, TDD, refactoring। যে অভ্যাসে কোড অনেকদিন ভালো থাকে।' },
    { id: 'delivery', ic: '🚢', t: 'Git, CI/CD ও ডেলিভারি', intro: 'কোড কীভাবে নিরাপদে প্রোডাকশনে যায়, আর সমস্যা হলে কী করে।' },
    { id: 'process', ic: '👥', t: 'টিম, প্রসেস ও ক্যারিয়ার', intro: 'Agile, estimation, technical debt, incident, documentation। Senior হতে এগুলোই লাগে।' },
    { id: 'cs', ic: '🧠', t: 'Computer Science এর ভিত্তি', intro: 'Concurrency, process আর thread, memory, network। ইন্টারভিউতে প্রায়ই হঠাৎ জিজ্ঞেস করে।' },
  ],
});
