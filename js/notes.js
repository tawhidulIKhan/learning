/* notes.js — 📝 নোট খাতা: উপরের বারের বোতামে খোলে, ডান পাশে থাকে, পড়তে পড়তেই লেখা যায়।
   প্রতিটা নোট: { id, text, at (শেষ কবে লেখা), href (কোন পাতার), label (পাতার নাম) }।
   জমা থাকে localStorage এর 'dsa-notes' এ। লেখার সাথে সাথেই সেভ হয়, আলাদা বোতাম নেই। */
const Notes = (() => {
  const KEY = 'dsa-notes';
  const read = () => { const v = store.get('notes', []); return Array.isArray(v) ? v : []; };
  /* store.set ভুল হলে চুপ থাকে। নোট হারানো চলবে না, তাই এখানে নিজে লিখি আর ফলটা জানাই। */
  const write = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; } };
  const when = (t) => new Intl.DateTimeFormat('bn-BD', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }).format(t);

  /* একই পাতা চেনার উপায়: টপিকে শুধু id, প্রশ্নের বইয়ে বই/অধ্যায় (ভেতরের প্রশ্নের নোটও ওই পাতার) */
  const keyOf = (href) => { const p = decodeURIComponent(href).replace(/^#\/?/, '').split('/'); return p.slice(0, QA.has(p[0]) ? 2 : 1).join('/'); };
  function here() {
    const key = keyOf(location.hash), [id, ch] = key.split('/'), book = libOf(id), c = QA.books[id]?.chapters.find((x) => x.id === ch);
    const label = byId[id] ? byId[id].t : c ? c.t : book ? book.name + (ch === 'drill' ? ': ঝটপট অনুশীলন' : '') : { review: 'আজকের ঝালাই', mock: 'Mock interview', backup: 'ব্যাকআপ' }[id] || 'হোম';
    return { href: '#/' + key, label };
  }

  const btn = $('#note'), box = document.createElement('aside');
  box.id = 'notes'; box.hidden = true; box.setAttribute('aria-label', 'আমার নোট');
  box.innerHTML = `<header><h2>📝 আমার নোট</h2><button class="ib" data-x aria-label="নোট বন্ধ করো">✕</button></header>
    <div class="nbar"><nav class="seg2" aria-label="কোন নোট"><button data-tab="page">এই পাতার</button><button data-tab="all">সব নোট</button></nav><button class="btn pri" data-new>＋ নতুন</button></div>
    <input type="search" placeholder="নোটে খোঁজো…" aria-label="নোটে খোঁজো" hidden>
    <div class="nlist"></div>
    <footer><span>শুধু এই ব্রাউজারে থাকে। <a href="#/backup">ব্যাকআপ নাও</a></span><button class="btn quiet" data-save>⬇ ফাইলে নামাও</button></footer>`;
  document.body.append(box);
  const list = box.querySelector('.nlist'), find = box.querySelector('input');
  let tab = 'page', lastKey = null;

  function badge() {
    const all = read(), n = all.filter((x) => keyOf(x.href) === keyOf(location.hash)).length;
    box.querySelector('[data-save]').disabled = !all.length;
    btn.dataset.n = n ? bn(n) : ''; btn.setAttribute('aria-label', n ? `নোট খাতা, এই পাতায় ${bn(n)}টা নোট` : 'নোট খাতা');
  }

  /* একটা নোটের কার্ড। খালি নোট জমা হয় না, আর পুরো লেখা মুছে দিলে নোটটাও মুছে যায়। */
  function card(note) {
    const el = document.createElement('article'); el.className = 'ncard'; el.dataset.href = note.href;
    el.innerHTML = `<textarea rows="3" placeholder="যা মনে রাখতে চাও, নিজের ভাষায় লেখো…" aria-label="নোট: ${esc(note.label)}"></textarea>
      <div class="nmeta"><a href="${esc(note.href)}" title="${esc(note.label)}">${esc(note.label)}</a><span class="nst"></span><button class="btn quiet" data-del>মুছে ফেলো</button></div>`;
    const ta = el.querySelector('textarea'), st = el.querySelector('.nst'), del = el.querySelector('[data-del]');
    ta.value = note.text; st.textContent = note.at ? when(note.at) : 'এখনো খালি';
    const put = (text) => { // অন্য ট্যাবে নোট বদলে থাকতে পারে, তাই প্রতিবার নতুন করে পড়ে শুধু এই নোটটা বদলাই
      const rest = read().filter((x) => x.id !== note.id), ok = write(text.trim() ? [{ ...note, text }, ...rest] : rest);
      badge(); return ok;
    };
    ta.oninput = () => {
      note.at = Date.now(); const ok = put(ta.value);
      st.classList.toggle('bad', !ok); st.textContent = !ok ? 'সেভ হলো না! ব্রাউজারের জায়গা শেষ, লেখাটা কপি করে রাখো।' : ta.value.trim() ? '✓ সেভ হয়েছে' : 'এখনো খালি';
    };
    del.onclick = () => {
      const text = ta.value; if (!text.trim()) { el.remove(); if (!list.children.length) render(); return; }
      put(''); const u = document.createElement('p'); u.className = 'ngone'; u.innerHTML = '<span>নোটটা মুছে গেছে।</span><button class="btn">ফিরিয়ে আনো</button>';
      u.lastChild.onclick = () => { put(text); u.replaceWith(el); ta.focus(); }; el.replaceWith(u); u.lastChild.focus();
    };
    return el;
  }

  function render() {
    const q = find.value.trim().toLowerCase(), key = keyOf(location.hash), all = read().sort((a, b) => b.at - a.at);
    const show = tab === 'page' ? all.filter((n) => keyOf(n.href) === key) : all.filter((n) => (n.text + ' ' + n.label).toLowerCase().includes(q));
    box.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab));
    find.hidden = tab !== 'all' || !all.length;
    list.replaceChildren(...show.map(card));
    if (!show.length) list.innerHTML = `<p class="nempty">${tab === 'page' ? 'এই পাতায় এখনো কোনো নোট নেই। <b>＋ নতুন</b> চেপে লিখে ফেলো, লেখার সাথে সাথেই সেভ হবে।' : q ? 'এই শব্দে কোনো নোট পাওয়া গেলো না। অন্য শব্দ দিয়ে খোঁজো।' : 'খাতা এখনো খালি। যেকোনো পাতায় গিয়ে <b>＋ নতুন</b> চাপো।'}</p>`;
    lastKey = key; badge();
  }

  function add(at = here()) {
    list.querySelector('.nempty')?.remove();
    const el = card({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), text: '', at: 0, ...at });
    list.prepend(el); list.scrollTop = 0; el.querySelector('textarea').focus();
  }
  const toggle = (on) => {
    box.hidden = !on; btn.setAttribute('aria-expanded', on); document.body.classList.toggle('notes-on', on);
    if (on) render(); else btn.focus();
  };

  btn.onclick = () => { toggle(box.hidden); if (!box.hidden) list.querySelector('.ncard') ? box.querySelector('[data-x]').focus() : add(); };
  box.querySelector('[data-x]').onclick = () => toggle(false);
  box.querySelector('[data-new]').onclick = () => { if (tab !== 'page') { tab = 'page'; render(); } add(); };
  box.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { tab = b.dataset.tab; render(); });
  find.oninput = render;
  box.addEventListener('keydown', (e) => { if (e.key === 'Escape') toggle(false); });
  list.addEventListener('click', (e) => { if (e.target.closest('.nmeta a') && innerWidth <= 860) toggle(false); }); // ফোনে খাতা পুরো পাতা ঢেকে রাখে
  box.querySelector('[data-save]').onclick = () => {
    const txt = '# আমার নোট\n\n' + read().sort((a, b) => b.at - a.at).map((n) => `## ${n.label}\n_${when(n.at)}_\n\n${n.text.trim()}\n`).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/markdown' })); a.download = 'amar-note.md'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  /* অন্য ট্যাবে নোট বদলালে এখানেও দেখাই, তবে লেখার মাঝখানে হাত দিই না */
  addEventListener('storage', (e) => { if (e.key !== KEY) return; badge(); if (!box.hidden && !list.contains(document.activeElement)) render(); });

  /* app.js এর route আগে চলে, তারপর এটা: পাতা বদলালে খাতাও সেই পাতার নোট দেখায় */
  addEventListener('hashchange', () => { if (box.hidden) badge(); else if (keyOf(location.hash) !== lastKey) render(); });
  badge();

  return {
    /* নির্দিষ্ট একটা প্রশ্নের জন্য নোট: আগেরটা থাকলে সেটাই খোলে */
    openFor(href, label) {
      tab = keyOf(href) === keyOf(location.hash) ? 'page' : 'all'; find.value = ''; toggle(true); // ঝালাই বা mock থেকে এলে প্রশ্নটা অন্য পাতার
      const el = [...list.children].find((x) => x.dataset.href === href);
      if (el) { el.scrollIntoView({ block: 'nearest' }); el.querySelector('textarea').focus(); } else add({ href, label });
    },
  };
})();
