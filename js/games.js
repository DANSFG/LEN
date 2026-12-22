// Học từ, đọc truyện, lật thẻ, xây cầu chữ và xếp câu. Mỗi hoạt động nhận (bài học, stage, hud) và gọi hud.finish(số sao, lời nhắn) khi xong.
const ipaOf = r => { const x = r.group ? r : ROWS.get(r[0]); return [x?.[4] && `/${x[4]}/`, r.group && `<i>${POS[r[5]]}</i>`].filter(Boolean).join(' '); };
const PLAY = {
  /* Thẻ từ */
  learn(t, stage, hud) {
    let i = 0;
    hud.steps(t.words.length);
    const show = () => {
      const [w, vi, s, sv] = t.words[i];
      hud.at(i);
      stage.innerHTML = `<div class="learn">
        <button class="bigpic" id="hear" aria-label="Nghe từ ${w}">${pic('b:' + w)}</button>
        <div class="learntext"><h2 lang="en" style="--n:${nlen(w).toFixed(2)}">${w}</h2><p class="ipa">${ipaOf(t.words[i])}</p><p class="vi">${vi}</p>
          <div class="row"><button class="btn teal" id="listen">${icon('sound')}Nghe</button><button class="btn plain" id="slow">Nghe chậm</button></div>
          <button class="sentence" id="sent"><b lang="en">${s}</b><span>${sv}</span></button>
        </div></div>
        <div class="foot"><button class="btn plain" id="prev" ${i ? '' : 'disabled'}>${icon('back')}Trước</button><button class="btn" id="nextw">${i < t.words.length - 1 ? 'Từ tiếp theo' : 'Xong rồi'}${icon('next')}</button></div>`;
      $('#hear').onclick = $('#listen').onclick = () => say(w);
      $('#slow').onclick = () => say(w, { rate: .55 });
      $('#sent').onclick = () => say(s);
      $('#prev').onclick = () => go(-1);
      $('#nextw').onclick = () => go(1);
      announce(`${w}: ${vi}`);
      later(() => say(w), 250);
    };
    const go = d => {
      if (i + d < 0) return;
      if (i + d >= t.words.length) return hud.finish(3, `Bé vừa học ${t.words.length} từ mới.`);
      i += d; show();
    };
    listen(window, 'keydown', ev => { if (hud.over) return; if (ev.key === 'ArrowRight') go(1); if (ev.key === 'ArrowLeft') go(-1); });
    show();
  },

  /* Truyện đọc, tô sáng từng chữ */
  story(t, stage, hud) {
    const st = t.story; let i = 0, vi = false, slips = 0;
    hud.steps(st.pages.length + 1);
    const go = d => { if (i + d < 0) return; i += d; i < st.pages.length ? page() : ask(); };
    const page = () => {
      const pg = st.pages[i]; hud.at(i);
      stage.innerHTML = `<div class="story">${scene(pg.bg, pg.s)}
        <div class="caption"><p class="line" lang="en">${pg.t.split(' ').map(w => `<span>${w}</span>`).join(' ')}</p><p class="vi" id="mean" ${vi ? '' : 'hidden'}>${pg.vi}</p></div></div>
        <div class="foot"><button class="btn plain" id="prev" ${i ? '' : 'disabled'}>${icon('back')}Trước</button>
        <button class="btn teal" id="read">${icon('sound')}Đọc lại</button><button class="btn plain" id="vi" aria-pressed="${vi}">${vi ? 'Ẩn nghĩa' : 'Xem nghĩa'}</button>
        <button class="btn" id="nextp">Trang sau${icon('next')}</button></div>`;
      const spans = $$('.line span', stage), hot = k => spans.forEach((x, j) => x.classList.toggle('hot', j === k));
      const read = () => say(pg.t, { onWord: hot, onEnd: () => hot(-1) });
      spans.forEach((x, k) => x.onclick = () => { hot(k); say(x.textContent.replace(/[^\w']/g, ''), { onEnd: () => hot(-1) }); });
      $('#read').onclick = read; $('#prev').onclick = () => go(-1); $('#nextp').onclick = () => go(1);
      $('#vi').onclick = ev => { vi = !vi; $('#mean').hidden = !vi; ev.currentTarget.textContent = vi ? 'Ẩn nghĩa' : 'Xem nghĩa'; ev.currentTarget.setAttribute('aria-pressed', vi); };
      $$('.sprite', stage).forEach(g => {
        const f = () => { say(g.dataset.say === 'moo' ? 'Moo' : g.dataset.say); };
        g.onclick = f; g.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); f(); } };
      });
      later(read, 350);
    };
    const ask = () => {
      const a = st.ask; hud.at(st.pages.length);
      stage.innerHTML = `<div class="ask"><h2 lang="en">${a.q}</h2><p class="vi">${a.vi}</p><div class="opts">${shuffle(a.o).map(o => `<button data-o="${o}">${pic(o)}<b lang="en">${o}</b></button>`).join('')}</div></div>
        <div class="foot"><button class="btn plain" id="prev">${icon('back')}Đọc lại truyện</button><button class="btn teal" id="read">${icon('sound')}Nghe câu hỏi</button></div>`;
      $('#read').onclick = () => say(a.q); $('#prev').onclick = () => { i = 0; page(); };
      let locked = false;
      $$('.opts button').forEach(b => b.onclick = () => {
        if (locked) return;
        if (b.dataset.o === a.a) { locked = true; ding(); b.classList.add('right'); say(a.a); afterSay(() => hud.finish(3 - Math.min(2, slips), `Bé đã đọc xong truyện “${st.en}”.`), 1100); }
        else { slips++; buzz(); shake(b); b.disabled = true; say(b.dataset.o); }
      });
      later(() => say(a.q), 250);
    };
    listen(window, 'keydown', ev => { if (hud.over || i >= st.pages.length) return; if (ev.key === 'ArrowRight') go(1); if (ev.key === 'ArrowLeft') go(-1); });
    page();
  },

  /* Lật thẻ ghép hình với chữ */
  match(t, stage, hud) {
    const n = t.words.length, twin = level().twin;
    hud.steps(n);
    const cards = shuffle(t.words.flatMap(([w]) => [{ w, k: 'pic' }, { w, k: twin ? 'pic' : 'txt' }]));
    stage.innerHTML = `${scene(t.bg, [], 'bg')}<div class="cards ${n < 6 ? 'few' : n > 6 ? 'many' : ''}">${cards.map((x, i) => `<button class="card" data-i="${i}" aria-label="Thẻ ${i + 1}, đang úp"><span class="face back">${pic('a:star')}</span><span class="face front">${x.k === 'pic' ? pic(x.w) : word(x.w)}</span></button>`).join('')}</div>`;
    let open = [], found = 0, turns = 0;
    const els = $$('.card', stage);
    const close = () => { open.forEach(o => { o.classList.remove('open'); o.setAttribute('aria-label', `Thẻ ${+o.dataset.i + 1}, đang úp`); }); open = []; };
    let timer;
    els.forEach(el => el.onclick = () => {
      if (el.classList.contains('open')) return;
      if (open.length === 2) { clearTimeout(timer); close(); }
      const x = cards[el.dataset.i];
      el.classList.add('open'); el.setAttribute('aria-label', `${x.k === 'pic' ? 'Hình' : 'Chữ'} ${x.w}`); say(x.w); open.push(el);
      if (open.length < 2) return;
      turns++;
      if (cards[open[0].dataset.i].w === x.w) {
        open.forEach(o => o.classList.add('done')); open = []; ding(); mark(x.w, true); announce(`Đúng đôi: ${x.w}`); hud.at(++found);
        if (found === n) later(() => hud.finish(turns <= n + 5 ? 3 : turns <= n + 10 ? 2 : 1, `Bé ghép đủ ${n} đôi sau ${turns} lượt lật.`), 1100);
      } else timer = later(close, 1200);
    });
  },

  /* Xây cầu bằng chữ cái */
  spell(t, stage, hud) {
    const lv = level(), list = shuffle(t.words).slice(0, lv.spell); let i = 0, slips = 0;
    hud.steps(list.length);
    const round = () => {
      const [w, vi] = list[i]; let k = 0, bad = 0, done = false; hud.at(i);
      const extra = shuffle([...'abdeghiklmnoprstuy'].filter(x => !w.toLowerCase().includes(x))).slice(0, w.length > 5 ? Math.ceil(lv.extra / 2) : lv.extra);
      const tiles = shuffle([...w, ...extra]);
      stage.innerHTML = `${scene(t.bg, [], 'bg')}<div class="spell"><button class="clue" id="clue" aria-label="Nghe từ cần xây">${pic('b:' + w)}<span>${vi}</span>${icon('sound')}</button>
        <div class="bridge" style="--n:${w.length}"><i class="bank"></i><div class="planks">${[...w].map(x => `<span class="plank" lang="en">${lv.ghost ? x : ''}</span>`).join('')}</div><i class="bank r"></i><div class="walker">${pic('moo')}</div></div>
        <div class="tiles">${tiles.map(x => `<button class="tile" lang="en" data-l="${x}">${x}</button>`).join('')}</div></div>`;
      const walker = $('.walker', stage), planks = $$('.plank', stage), bridge = $('.bridge', stage);
      const step = () => {
        const el = done ? $('.bank.r', stage) : k ? planks[k - 1] : $('.bank', stage);
        const x = el.getBoundingClientRect().left - bridge.getBoundingClientRect().left + el.offsetWidth / 2;
        walker.style.transform = `translateX(${Math.max(0, Math.min(bridge.clientWidth - walker.offsetWidth, x - walker.offsetWidth / 2))}px)`;
      };
      const put = b => {
        if (done || b.disabled) return;
        if (b.dataset.l === w[k]) {
          b.disabled = true; planks[k].textContent = w[k]; planks[k].classList.add('on'); k++; beep([[440 + k * 60, 0, .15]]);
          if (k === w.length) {
            mark(w, !bad); say(w); $('.pic', walker).outerHTML = pic('moo:happy'); step(); ding(); announce(`Đúng rồi: ${w}`);
            later(() => { done = true; step(); }, 600);
            later(() => { if (++i < list.length) round(); else hud.finish(slips <= 2 ? 3 : slips <= 6 ? 2 : 1, `Bé đã xây xong ${list.length} cây cầu.`); }, 2000);
          } else step();
        } else { bad++; slips++; buzz(); shake(b); if (bad % 3 === 0) { const g = $$('.tile', stage).find(x => !x.disabled && x.dataset.l === w[k]); g.classList.add('glow'); } }
      };
      $$('.tile', stage).forEach(b => b.onclick = () => put(b));
      stage.onkeyup = null; keyer = ev => {
        if (ev.ctrlKey || ev.metaKey || ev.altKey || !/^[a-z]$/i.test(ev.key)) return;
        const free = $$('.tile', stage).filter(x => !x.disabled), b = free.find(x => x.dataset.l.toLowerCase() === ev.key.toLowerCase());
        if (b) put(b);
      };
      $('#clue').onclick = () => say(w);
      step(); later(() => say(w), 300); resize = step;
    };
    let keyer, resize;
    listen(window, 'keydown', ev => !hud.over && keyer?.(ev));
    listen(window, 'resize', () => resize?.());
    round();
  },

  /* Xếp từ thành câu (7–9 tuổi) */
  order(t, stage, hud) {
    const list = shuffle(t.words).slice(0, 5); let i = 0, slips = 0;
    hud.steps(list.length);
    const round = () => {
      const [w, , en, vi] = list[i], ws = en.split(' '); let k = 0, bad = 0; hud.at(i);
      let mix = shuffle(ws.map((_, n) => n));
      if (mix.every((x, n) => x === n)) mix = mix.reverse();
      stage.innerHTML = `${scene(t.bg, [], 'bg')}<div class="order"><div class="clue">${pic('b:' + w)}<span>${vi}</span></div>
        <p class="slots" lang="en">${ws.map(x => `<span style="--w:${x.length}"></span>`).join('')}</p>
        <div class="row"><button class="btn teal" id="hearit">${icon('sound')}Nghe câu</button></div>
        <div class="tiles">${mix.map(n => `<button class="tile word" lang="en">${ws[n]}</button>`).join('')}</div></div>`;
      const slots = $$('.slots span', stage), tiles = $$('.tile', stage);
      $('#hearit').onclick = () => say(en);
      tiles.forEach(b => b.onclick = () => {
        if (k >= ws.length) return;
        if (b.textContent === ws[k]) {
          b.disabled = true; slots[k].textContent = ws[k]; slots[k].classList.add('on'); k++; beep([[440 + k * 60, 0, .15]]);
          if (k < ws.length) return;
          mark(w, !bad); ding(); announce('Đúng rồi: ' + en); later(() => say(en), 250);
          afterSay(() => { if (++i < list.length) round(); else hud.finish(slips <= 1 ? 3 : slips <= 4 ? 2 : 1, `Bé đã xếp đúng ${list.length} câu.`); }, 3000);
        } else { bad++; slips++; buzz(); shake(b); if (bad % 3 === 0) tiles.find(x => !x.disabled && x.textContent === ws[k]).classList.add('glow'); }
      });
    };
    round();
  }
};
