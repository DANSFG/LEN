// Đợt ba: hai mươi sáu kiểu chơi cuối, đủ 64 trò mới. Mỗi trò nhận (L, stage, hud) như các trò khác.
// Dùng chung: track, cueBar, choices, face, word, goals, steer, DIR (arcade.js); draggable, inside, starsBy (fun.js); wait, optRow, ABC (more.js); clamp, NUMS, at1, typing (more2.js).
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const tapIn = (box, f) => { box.onclick = ev => { const b = ev.target.closest('button'); if (b && !b.disabled) f(b); }; };
const numBtn = x => `<button data-w="${x}" aria-label="${x}"><b class="num2">${x}</b><small lang="en">${NUMS[x]}</small></button>`;
// Chỗ của từ trong câu (không phân biệt hoa thường), để tô sáng hay che đi.
const findIn = (s, w) => s.toLowerCase().indexOf(w.toLowerCase());

// Hỏi đáp chung cho các trò chọn một trong vài thứ.
// draw(w, list) vẽ lựa chọn; win(el, w, more) chạy hiệu ứng lúc đúng, trả về số mili giây chờ; key(w) là đáp án nếu khác chính từ đó.
function quiz(L, hud, { n, k = L.lv.id === 'a7' ? 4 : 3, cue, draw, win, miss, end, key = w => w }) {
  const T = track(L, hud, n); let lock = true;
  const round = () => { lock = false; draw(T.w, choices(T.w, L.names, k)); cue?.(T.w); };
  const pick = (el, x) => {
    if (lock || !el || el.disabled) return false;
    if (String(x) !== String(key(T.w))) { el.disabled = true; miss?.(el, x); T.no(el); return false; }
    lock = true; const w = T.w; say(w); const more = T.yes(), ms = win?.(el, w, more) ?? 900;
    later(() => more ? round() : end ? end(T) : T.end(), ms); return true;
  };
  return { T, round, pick, get lock() { return lock; } };
}
const SONG = [262, 262, 392, 392, 440, 440, 392, 349, 349, 330, 330, 294, 294, 262];
const SNOW = [
  '<circle cx="50" cy="150" r="34" fill="#fff" stroke="#cfe0ee" stroke-width="3"/>',
  '<circle cx="50" cy="99" r="25" fill="#fff" stroke="#cfe0ee" stroke-width="3"/>',
  '<circle cx="50" cy="60" r="18" fill="#fff" stroke="#cfe0ee" stroke-width="3"/>',
  '<circle cx="44" cy="56" r="2.6" fill="#24303a"/><circle cx="56" cy="56" r="2.6" fill="#24303a"/>',
  '<path d="M50 60L67 63L50 65Z" fill="#ff8a1e"/>',
  '<circle cx="50" cy="90" r="3" fill="#24303a"/><circle cx="50" cy="102" r="3" fill="#24303a"/><circle cx="50" cy="114" r="3" fill="#24303a"/>',
  '<path d="M27 96L8 80M73 96L92 78M12 83L6 86M88 81L94 84" stroke="#8a5a33" stroke-width="4" stroke-linecap="round"/>',
  '<path d="M33 73Q50 81 67 73L67 80Q50 88 33 80Z" fill="#d63a1f"/><path d="M58 79L63 97L55 97Z" fill="#d63a1f"/>',
  '<rect x="36" y="22" width="28" height="22" rx="3" fill="#24303a"/><rect x="29" y="41" width="42" height="5" rx="2" fill="#24303a"/><rect x="36" y="36" width="28" height="4" fill="#d63a1f"/>',
  '<path d="M43 66Q50 71 57 66" stroke="#24303a" stroke-width="2" fill="none" stroke-linecap="round"/>'
];
const APPLES = [[22, 30], [50, 14], [78, 30], [34, 56], [66, 56]];

Object.assign(PLAY, {
  /* Chữ in hoa: đọc từ viết in hoa, chọn cách viết chữ thường */
  caps(L, stage, hud) {
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Từ in hoa này là từ nào? Chọn cách viết chữ thường nhé.</p><div class="bigword" lang="en"></div><div class="answers"></div></div>`;
    const big = $('.bigword', stage), box = $('.answers', stage);
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6,
      draw: (w, list) => { big.textContent = w.toUpperCase(); box.innerHTML = optRow(list, L, 'txt'); },
      win: (el, w) => { el.classList.add('right'); big.innerHTML = `<i>${pic('b:' + w)}</i>${w.toUpperCase()}`; return 1300; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Đếm chữ cái: từ này có mấy chữ cái? Chạm từng chữ để đếm */
  howlong(L, stage, hud) {
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><div class="prompt"></div><p class="board hintline">Từ này có mấy chữ cái? Chạm từng chữ để đếm nhé.</p><p class="spelt tally2" lang="en"></p><div class="answers"></div></div>`;
    const out = $('.tally2', stage), box = $('.answers', stage), pr = $('.prompt', stage);
    out.onclick = ev => { const s = ev.target.closest('span'); if (!s || q.lock) return; s.classList.toggle('on'); beep([[440 + $$('.on', out).length * 40, 0, .08]]); };
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6, key: w => w.length,
      draw: w => {
        const c = w.length, near = shuffle([c - 2, c - 1, c + 1, c + 2].filter(x => x > 1 && x <= 10)).slice(0, 2);
        pr.innerHTML = ask({ w }); $('#clue', stage).onclick = () => say(w);
        out.innerHTML = [...w].map(ch => `<span>${ch}</span>`).join('');
        box.innerHTML = `<div class="opts">${shuffle([c, ...near]).map(numBtn).join('')}</div>`;
      },
      win: (el, w) => { el.classList.add('right'); $$('span', out).forEach(s => s.classList.add('on')); later(() => say(NUMS[w.length]), 800); return 1900; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Xếp ABC: chạm các từ theo thứ tự bảng chữ cái */
  abc(L, stage, hud) {
    const rounds = 4, k = L.lv.id === 'a7' ? 4 : 3; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const set = [];
      for (const w of shuffle(L.names)) if (/^[a-z]/i.test(w) && !set.some(x => x[0].toLowerCase() === w[0].toLowerCase())) { set.push(w); if (set.length === k) break; }
      const sorted = [...set].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())); let at = 0, miss = false, lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Xếp theo thứ tự bảng chữ cái: chạm từ đứng đầu trước nhé.</p><ol class="abcslots">${sorted.map(() => '<li></li>').join('')}</ol><div class="abccards">${set.map(w => `<button data-w="${w}" aria-label="${w}">${pic('b:' + w)}<b lang="en">${w}</b></button>`).join('')}</div><p class="abcline" lang="en">${ABC.map(c => `<span data-c="${c}">${c}</span>`).join('')}</p></div>`;
      const slots = $$('.abcslots li', stage), line = $('.abcline', stage), dot = w => line.querySelector(`[data-c="${w[0].toLowerCase()}"]`);
      set.forEach(w => dot(w)?.classList.add('has'));
      $('.abccards', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const w = b.dataset.w;
        if (w !== sorted[at]) { miss = true; slips++; buzz(); shake(b); return; }
        say(w); beep([[520 + at * 80, 0, .1]]); b.disabled = true; b.classList.add('used'); slots[at].innerHTML = `<b lang="en">${w}</b>`; dot(w)?.classList.add('done');
        if (++at < k) return;
        lock = true; ding(); set.forEach(x => mark(x, !miss)); hud.at(++r);
        later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé xếp xong ${rounds} lượt, có ${slips} lần chạm nhầm.` : `Bé xếp đúng cả ${rounds} lượt. Thuộc bảng chữ cái rồi!`), 1500);
      };
    };
    round();
  },

  /* Chữ nào đúng? Tìm cách viết đúng giữa mấy chữ viết sai chính tả */
  correct(L, stage, hud) {
    const V = 'aeiou';
    const typos = w => {
      const out = new Set();
      for (let t = 0; t < 60 && out.size < 5; t++) {
        const b = [...w], i = Math.random() * b.length | 0, kind = Math.random() * 4 | 0;
        if (kind === 0 && i < b.length - 1 && b[i] !== b[i + 1]) [b[i], b[i + 1]] = [b[i + 1], b[i]];
        else if (kind === 1 && V.includes(b[i])) b[i] = any([...V].filter(v => v !== b[i]));
        else if (kind === 2 && !V.includes(b[i])) b.splice(i, 0, b[i]);
        else if (kind === 3 && b.length > 3) b.splice(i, 1);
        else continue;
        const s = b.join(''); if (s !== w && !L.names.includes(s)) out.add(s);
      }
      return [...out];
    };
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><div class="prompt"></div><p class="board hintline">Chữ nào viết đúng tên hình?</p><div class="answers"></div></div>`;
    const pr = $('.prompt', stage), box = $('.answers', stage), k = L.lv.id === 'a7' ? 4 : 3;
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6,
      draw: w => {
        pr.innerHTML = ask({ w }); $('#clue', stage).onclick = () => say(w); later(() => q.T.w === w && say(w), 350);
        const list = shuffle([w, ...shuffle(typos(w)).slice(0, k - 1)]);
        box.innerHTML = `<div class="opts${list.length === 4 ? ' four' : ''}">${list.map(x => `<button data-w="${x}" lang="en">${word(x)}</button>`).join('')}</div>`;
      },
      win: el => { el.classList.add('right'); return 1100; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Nghĩa là gì? Đọc và nghe từ tiếng Anh, chọn nghĩa tiếng Việt */
  meaning(L, stage, hud) {
    const vi = new Map(L.words.map(r => [r[0], clean(r[1] || '')])); let cur;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><div class="row"><div class="bigword" lang="en"></div><button class="btn teal" id="say3">${icon('sound')}Nghe</button></div><p class="board hintline">Từ này nghĩa là gì?</p><div class="answers"></div></div>`;
    const big = $('.bigword', stage), box = $('.answers', stage), k = L.lv.id === 'a7' ? 4 : 3;
    $('#say3', stage).onclick = () => say(cur);
    const q = quiz(L, hud, {
      draw: w => {
        cur = w; big.textContent = w; later(() => cur === w && say(w), 350);
        const seen = new Set([vi.get(w)]), list = [w];
        for (const x of shuffle(L.names)) { if (list.length >= k) break; const m = vi.get(x); if (m && !seen.has(m)) { seen.add(m); list.push(x); } }
        box.innerHTML = `<div class="opts${list.length === 4 ? ' four' : ''} vi2">${shuffle(list).map(x => `<button data-w="${x}">${esc(vi.get(x))}</button>`).join('')}</div>`;
      },
      win: (el, w) => { el.classList.add('right'); big.innerHTML = `<i>${pic('b:' + w)}</i>${w}`; return 1300; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Ghép nửa chữ: tìm nửa sau cho đúng tên hình */
  join(L, stage, hud) {
    const cut2 = w => Math.ceil(w.length / 2), head = w => w.slice(0, cut2(w)), tail = w => w.slice(cut2(w));
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><div class="prompt"></div><p class="spelt glue" lang="en"><span class="h1"></span><span class="hole2 h2">?</span></p><p class="board hintline">Chọn nửa sau để ghép thành tên hình.</p><div class="answers"></div></div>`;
    const pr = $('.prompt', stage), h1 = $('.h1', stage), h2 = $('.h2', stage), box = $('.answers', stage), k = L.lv.id === 'a7' ? 4 : 3;
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6,
      draw: w => {
        pr.innerHTML = ask({ w }); $('#clue', stage).onclick = () => say(w);
        h1.textContent = head(w); h2.textContent = '?'; h2.className = 'hole2 h2';
        const seen = new Set([tail(w)]), list = [w];
        for (const x of shuffle(L.names)) { if (list.length >= k) break; if (!seen.has(tail(x))) { seen.add(tail(x)); list.push(x); } }
        box.innerHTML = `<div class="opts${list.length === 4 ? ' four' : ''}">${shuffle(list).map(x => `<button data-w="${x}" lang="en">${word(tail(x))}</button>`).join('')}</div>`;
      },
      win: (el, w) => { el.classList.add('right'); h2.textContent = tail(w); h2.className = 'hole2 on h2'; return 1300; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Chữ cái cuối: nghe từ, chọn chữ cái đứng cuối */
  last(L, stage, hud) {
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><div class="prompt"></div><p class="spelt endword" lang="en"></p><p class="board hintline">Nghe kỹ âm cuối, rồi chọn chữ cái đứng cuối từ.</p><div class="answers"></div></div>`;
    const pr = $('.prompt', stage), out = $('.endword', stage), box = $('.answers', stage), k = L.lv.id === 'a7' ? 4 : 3;
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6, key: w => w.at(-1),
      draw: w => {
        pr.innerHTML = ask({ w }); $('#clue', stage).onclick = () => say(w); later(() => q.T.w === w && say(w), 350);
        out.innerHTML = [...w].map((c, i) => i < w.length - 1 ? `<span>${c}</span>` : '<span class="hole2">?</span>').join('');
        const c = w.at(-1), ends = [...new Set(L.names.map(x => x.at(-1)))].filter(x => x !== c && /[a-z]/.test(x)), pool = [...ends, ...shuffle(ABC.filter(x => x !== c && !ends.includes(x) && x !== 'e'))];
        box.innerHTML = `<div class="tiles letters2">${shuffle([c, ...shuffle(pool.slice(0, 6)).slice(0, k - 1)]).map(x => `<button class="tile" data-w="${x}" lang="en">${x}</button>`).join('')}</div>`;
      },
      win: (el, w) => { el.classList.add('right'); const h = $('.hole2', out); h.textContent = w.at(-1); h.classList.add('on'); return 1300; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w));
    typing(hud, ch => { const b = at1(box, ch); if (b) q.pick(b, ch); });
    q.round();
  },

  /* Ai lạc nhóm? Ba hình cùng chủ đề, một hình từ chủ đề khác */
  odd(L, stage, hud) {
    const rounds = L.small ? 5 : L.lv.id === 'a5' ? 6 : 8, own = L.words.filter(hasPic); let r = 0, slips = 0, lock = false;
    let far = partner(L.t, Math.random).rows; if (!far.length) far = ALL.filter(x => x.group && hasPic(x) && !own.includes(x));
    hud.steps(rounds); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Ba hình cùng một nhóm, một hình bị lạc. Bé tìm hình lạc nhóm nhé!</p><div class="answers"></div></div>`;
    const box = $('.answers', stage);
    const round = () => {
      lock = false; const set = shuffle([...shuffle(own).slice(0, 3).map(x => [x, 0]), [any(far), 1]]);
      box.innerHTML = `<div class="opts four stray">${set.map(([x, o]) => `<button data-o="${o}" data-say="${esc(x[0])}" aria-label="${esc(x[0])}">${picOf(x)}</button>`).join('')}</div>`;
    };
    tapIn(box, b => {
      if (lock) return;
      if (b.dataset.o !== '1') { slips++; buzz(); shake(b); b.disabled = true; return; }
      lock = true; b.classList.add('right'); ding(); say(b.dataset.say); hud.at(++r);
      later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé tìm ra ${rounds} hình lạc nhóm, có ${slips} lần chọn lại.` : `Bé tìm đúng cả ${rounds} hình lạc nhóm!`), 1300);
    });
    round();
  },

  /* Chữ hiện dần: các chữ cái hiện lên từng chữ một, đoán ra hình càng sớm càng giỏi */
  reveal(L, stage, hud) {
    let cur = null, order = [], shown = 0, clock = 0;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Chữ cái hiện dần từng chữ. Đoán ra là hình nào thì chọn ngay nhé!</p><p class="spelt slowword" lang="en"></p><div class="answers"></div></div>`;
    const out = $('.slowword', stage), box = $('.answers', stage);
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6, k: 4,
      draw: (w, list) => { cur = w; order = shuffle([...w].map((_, i) => i)); shown = 0; clock = .6; out.innerHTML = [...w].map(() => '<span class="hole2">&nbsp;</span>').join(''); box.innerHTML = optRow(list, L, 'pic'); },
      win: (el, w) => { el.classList.add('right'); [...out.children].forEach((s, i) => { s.textContent = w[i]; s.className = ''; }); return 1400; }
    });
    loop(dt => {
      if (q.lock || !cur || shown >= order.length) return; clock -= dt; if (clock > 0) return;
      clock = 1.4 / L.lv.speed; const i = order[shown++], s = out.children[i]; s.textContent = cur[i]; s.className = 'pop2'; beep([[700, 0, .05]]);
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Bếp của Moo: bạn gấu gọi món, bé mang đúng món theo đúng thứ tự */
  chef(L, stage, hud) {
    const rounds = 4, len = L.lv.id === 'a7' ? 3 : 2; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const order = shuffle(L.names).slice(0, len), shelf = shuffle([...order, ...shuffle(L.names.filter(x => !order.includes(x))).slice(0, (L.small ? 4 : 6) - len)]); let at = 0, lock = true, miss = false;
      stage.innerHTML = `${scene('room', [], 'bg')}<div class="arena"><div class="guest">${pic('e:🐻')}<p class="bubble2">${order.map(() => '<i></i>').join('')}</p></div><p class="board hintline">Bạn gấu gọi món. Nghe kỹ rồi mang đúng món, đúng thứ tự nhé!</p><div class="counter">${shelf.map(w => `<button data-w="${w}" aria-label="${w}">${face(w, L)}</button>`).join('')}</div><button class="btn teal" id="re3">${icon('sound')}Nghe lại</button></div>`;
      const dots = $$('.bubble2 i', stage), re = $('#re3', stage), counter = $('.counter', stage);
      const play = async () => {
        lock = true; re.disabled = true;
        for (let j = 0; j < order.length; j++) {
          const d = dots[j]; if (d.classList.contains('done')) continue;
          d.classList.add('now'); d.innerHTML = noVoice() ? face(order[j], L) : icon('sound');
          await new Promise(ok => { say(order[j], { onEnd: ok }); later(ok, 2600); }); await wait(300);
          d.classList.remove('now'); d.innerHTML = '';
        }
        dots[at]?.classList.add('now'); lock = false; re.disabled = false;
      };
      tapIn(counter, b => {
        if (lock) return;
        if (b.dataset.w !== order[at]) { miss = true; slips++; buzz(); shake(b); return; }
        say(order[at]); beep([[620, 0, .1]]); b.disabled = true; b.classList.add('served');
        dots[at].innerHTML = face(order[at], L); dots[at].className = 'done';
        if (++at < order.length) { dots[at].classList.add('now'); return; }
        lock = true; ding(); order.forEach(x => mark(x, !miss)); hud.at(++r);
        later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bạn gấu ăn no rồi! Bé phục vụ ${rounds} lượt, có ${slips} lần mang nhầm.` : 'Bạn gấu ăn no rồi! Bé mang đúng hết các món.'), 1500);
      });
      re.onclick = () => { if (!lock) play(); };
      later(play, 500);
    };
    round();
  },

  /* Lặn biển: điều khiển Moo bơi tới đúng vỏ sò */
  dive(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 7 : 8), C = L.small ? 4 : 5, k = L.small ? 3 : 4, P = 100 / C; let pos = 0, items = new Map(), busy = true, goal = null, tick = 0;
    stage.innerHTML = `${scene('sea', [], 'bg')}${PROMPT}<div class="reef swipe" style="--c:${C}"><span class="diver" style="width:${P}%">${pic('moo')}</span></div>`;
    const reef = $('.reef', stage), me = $('.diver', stage), cue = cueBar(stage, L);
    const place = () => { me.style.left = `${pos % C * P}%`; me.style.top = `${(pos / C | 0) * P}%`; };
    const far = (a, b) => Math.abs(a % C - b % C) + Math.abs((a / C | 0) - (b / C | 0));
    const round = () => {
      $$('.shell', reef).forEach(x => x.remove()); items = new Map(); goal = null;
      const cells = shuffle([...Array(C * C).keys()].filter(i => far(i, pos) > 1)).slice(0, k);
      choices(T.w, L.names, k).forEach((w, j) => { const i = cells[j]; items.set(i, w); reef.insertAdjacentHTML('beforeend', `<button class="shell" data-i="${i}" aria-label="${w}" style="left:${i % C * P}%;top:${(i / C | 0) * P}%;width:${P}%">${face(w, L)}</button>`); });
      busy = false; cue(T.w);
    };
    const arrive = () => {
      const w = items.get(pos); if (!w) return; const el = $(`.shell[data-i="${pos}"]`, reef); goal = null;
      if (w !== T.w) return T.no(el);
      busy = true; el.classList.add('got'); say(w); const more = T.yes(); later(() => more ? round() : T.end(), 900);
    };
    const walk = (d, quiet) => {
      if (busy) return; const [x, y] = DIR[d], cx = pos % C + x, cy = (pos / C | 0) + y;
      if (cx < 0 || cy < 0 || cx >= C || cy >= C) return; pos = cy * C + cx; place(); if (!quiet) arrive();
    };
    steer(stage, d => { goal = null; walk(d); });
    reef.onclick = ev => { if (busy) return; const b = reef.getBoundingClientRect(); goal = clamp((ev.clientY - b.top) / b.height * C | 0, 0, C - 1) * C + clamp((ev.clientX - b.left) / b.width * C | 0, 0, C - 1); };
    loop(dt => {
      if (goal == null || busy) return; tick -= dt; if (tick > 0) return; tick = .14;
      const dx = goal % C - pos % C, dy = (goal / C | 0) - (pos / C | 0); if (!dx && !dy) { goal = null; return; }
      walk(Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u'), true); if (pos === goal) arrive();
    });
    place(); round();
  },

  /* Kéo co: trả lời đúng để kéo dây về phía Moo trước khi bạn gấu kéo mất */
  tug(L, stage, hud) {
    const drift = (L.small ? .02 : L.lv.id === 'a5' ? .03 : .04) * (1 + L.hard * .35); let p = 0;
    stage.innerHTML = `${scene('day', [], 'bg')}<div class="tugwar"><span class="pull me2">${pic('moo')}</span><div class="rope2"><b></b><i class="flag2"></i></div><span class="pull foe">${pic('e:🐻')}</span></div>${PROMPT}<div class="answers"></div>`;
    const flag = $('.flag2', stage), war = $('.tugwar', stage), box = $('.answers', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      cue, draw: (w, list) => { box.innerHTML = optRow(list, L); },
      miss: () => { p = Math.min(1, p + .12); },
      win: el => { el.classList.add('right'); p = Math.max(-1, p - .3); return 700; },
      end: T => { const won = p <= 0; if (won) fanfare(); T.end(won ? 'Moo kéo thắng bạn gấu rồi!' : 'Bạn gấu khỏe quá! Chơi lại để thắng nhé.', won ? 3 : 2); }
    });
    loop(dt => { if (!q.lock) p = Math.min(1, p + drift * dt); flag.style.left = `${50 + p * 42}%`; war.style.setProperty('--p', p.toFixed(3)); });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Đếm đàn: có bao nhiêu con này trong tranh? Trả lời bằng số tiếng Anh */
  crowd(L, stage, hud) {
    const rounds = 5, max = L.small ? 3 : L.lv.id === 'a5' ? 5 : 6; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const w = any(L.names), c = 1 + (Math.random() * max | 0), others = shuffle(L.names.filter(x => x !== w)).slice(0, 2), crowd = shuffle([...Array(c).fill(w), ...Array.from({ length: L.small ? 3 : 5 }, () => any(others))]);
      const opts = shuffle([c, ...shuffle([...Array(max + 1).keys()].slice(1).filter(x => x !== c)).slice(0, 2)]); let lock = false, miss = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline"><span lang="en">How many?</span> Có bao nhiêu <i>${pic('b:' + w)}</i>${L.small ? '' : ` <b lang="en">${w}</b>`}? Chạm từng hình để đếm.</p><div class="herd">${crowd.map(x => `<span data-w="${x}" style="--r:${(Math.random() * 30 - 15) | 0}deg">${pic('b:' + x)}</span>`).join('')}</div><div class="answers"><div class="opts">${opts.map(numBtn).join('')}</div></div></div>`;
      $('.herd', stage).onclick = ev => { const s = ev.target.closest('span[data-w]'); if (!s || lock) return; s.classList.toggle('on'); beep([[480 + $$('.herd .on', stage).length * 50, 0, .08]]); };
      later(() => say('How many ' + w + '?'), 400);
      tapIn($('.answers', stage), b => {
        if (lock) return;
        if (+b.dataset.w !== c) { miss = true; slips++; buzz(); shake(b); b.disabled = true; return; }
        lock = true; b.classList.add('right'); ding(); mark(w, !miss); say(NUMS[c]); $$('.herd span', stage).forEach(s => s.classList.toggle('hit3', s.dataset.w === w)); hud.at(++r);
        later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé đếm xong ${rounds} đàn, có ${slips} lần chọn lại.` : `Bé đếm đúng cả ${rounds} đàn!`), 1600);
      });
    };
    round();
  },

  /* Đàn piano: chạm đúng phím, mỗi phím đúng chơi tiếp một đoạn bài hát */
  piano(L, stage, hud) {
    const k = L.small ? 3 : L.lv.id === 'a5' ? 4 : 5;
    stage.innerHTML = `${scene('room', [], 'bg')}${PROMPT}<div class="piano2"><div class="keys2"></div></div>`;
    const keys = $('.keys2', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { keys.innerHTML = list.map((x, i) => `<button class="key2" data-w="${x}" aria-label="${x}" style="--h:${i * 57}">${face(x, L)}</button>`).join(''); },
      miss: () => beep([[185, 0, .3], [196, 0, .3]]),
      win: el => {
        el.classList.add('right'); const per = Math.ceil(SONG.length / q.T.n), at = (q.T.i - 1) * per % SONG.length;
        beep(SONG.slice(at, at + per).map((f, j) => [f, .25 + j * .3, .32])); return 600 + per * 300;
      },
      end: T => { beep(SONG.map((f, j) => [f, j * .3, .32])); later(() => T.end('Bé chơi xong cả bài nhạc rồi!'), SONG.length * 300 + 300); }
    });
    tapIn(keys, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Người tuyết: mỗi câu đúng đắp thêm một phần cho người tuyết */
  snowman(L, stage, hud) {
    stage.innerHTML = `${scene('snow', [], 'bg')}<div class="launch"><svg class="snowman2" viewBox="0 0 100 190" aria-hidden="true">${SNOW.map(x => `<g>${x}</g>`).join('')}</svg><div class="quizcol">${PROMPT}<div class="answers"></div></div></div>`;
    const parts = $$('.snowman2 g', stage), box = $('.answers', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      cue, draw: (w, list) => { box.innerHTML = optRow(list, L); },
      win: (el, w, more) => {
        el.classList.add('right'); const upto = more ? Math.ceil(q.T.i / q.T.n * SNOW.length) : SNOW.length;
        parts.forEach((g, i) => g.classList.toggle('on', i < upto)); if (!more) $('.snowman2', stage).classList.add('wave'); return more ? 800 : 1800;
      }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Bẻ ghi: chọn đúng ga để đoàn tàu rẽ vào */
  junction(L, stage, hud) {
    const k = L.small ? 2 : 3, X = j => (j + .5) / k * 100;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="rails2"><svg class="tracks" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${Array.from({ length: k }, (_, j) => `<path d="M50 100V64L${X(j)} 26"/>`).join('')}</svg><div class="stations"></div><span class="loco2">${pic('e:🚂')}</span></div>`;
    const box = $('.stations', stage), loco = $('.loco2', stage), cue = cueBar(stage, L);
    const move = (x, y, s) => { loco.style.transition = s ? `left ${s}s ease-in-out,top ${s}s ease-in-out` : 'none'; loco.style.left = x + '%'; loco.style.top = y + '%'; };
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => {
        box.innerHTML = list.map((x, j) => `<button class="stop2" data-w="${x}" data-x="${X(j)}" aria-label="${x}" style="left:${X(j)}%">${face(x, L)}</button>`).join('');
        move(50, 90, 0); void loco.offsetWidth; move(50, 64, 2.2 / L.lv.speed);
      },
      win: el => { el.classList.add('right'); move(+el.dataset.x, 30, .9); return 1300; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Thang máy: bấm đúng tầng có thứ cần tìm */
  elevator(L, stage, hud) {
    const k = L.small ? 3 : 4;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="building"><div class="shaft2"><span class="car2" style="height:${100 / k}%">${pic('moo')}</span></div><div class="floors2"></div></div>`;
    const box = $('.floors2', stage), car = $('.car2', stage), cue = cueBar(stage, L);
    const go = el => { car.style.bottom = `${+el.dataset.f / k * 100}%`; };
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { box.innerHTML = list.map((x, i) => `<button class="floor2" data-w="${x}" data-f="${k - 1 - i}" aria-label="Tầng ${k - i}: ${x}"><em>${k - i}</em>${face(x, L)}</button>`).join(''); },
      miss: el => go(el),
      win: el => { go(el); el.classList.add('right'); car.classList.remove('ding2'); void car.offsetWidth; car.classList.add('ding2'); return 1100; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Moo đánh vần: nghe Moo đọc từng chữ cái, đoán ra từ */
  spellout(L, stage, hud) {
    let tok = 0;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Moo đánh vần từng chữ cái. Bé đoán xem là từ nào!</p><p class="spelt slowword" lang="en"></p><button class="btn teal" id="re4">${icon('sound')}Nghe lại</button><div class="answers"></div></div>`;
    const out = $('.slowword', stage), box = $('.answers', stage), re = $('#re4', stage);
    const spell = async w => {
      const me = ++tok; out.innerHTML = [...w].map(() => '<span class="hole2">&nbsp;</span>').join(''); re.disabled = true; await wait(500);
      for (let i = 0; i < w.length; i++) {
        if (me !== tok) return; const s = out.children[i]; s.textContent = w[i]; s.className = 'pop2';
        await new Promise(ok => { say(w[i].toUpperCase(), { onEnd: ok }); later(ok, 1500); }); await wait(200);
      }
      if (me === tok) re.disabled = false;
    };
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6,
      draw: (w, list) => { box.innerHTML = optRow(list, L, 'pic'); spell(w); },
      win: (el, w) => { tok++; el.classList.add('right'); [...out.children].forEach((s, i) => { s.textContent = w[i]; s.className = ''; }); return 1400; }
    });
    re.onclick = () => { if (!q.lock) spell(q.T.w); };
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Nghe câu tìm từ: Moo đọc một câu, bé chọn hình có trong câu */
  hear(L, stage, hud) {
    const reading = L.lv.id === 'a7', row = new Map(L.words.map(r => [r[0], r])); let line = '';
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="arena"><p class="board hintline">Nghe Moo đọc câu. Trong câu có hình nào?</p><p class="sent2" lang="en"></p><div class="row"><button class="btn teal" id="re5">${icon('sound')}Nghe lại</button>${reading ? '' : '<button class="btn plain" id="see5">Xem câu</button>'}</div><div class="answers"></div></div>`;
    const sent = $('.sent2', stage), box = $('.answers', stage);
    const read = () => say(line, { rate: S.rate * .95 });
    $('#re5', stage).onclick = read; if ($('#see5', stage)) $('#see5', stage).onclick = () => { sent.hidden = false; };
    const q = quiz(L, hud, {
      n: L.lv.id === 'a7' ? 8 : 6,
      draw: w => {
        line = row.get(w)[2]; const low = line.toLowerCase(), k = reading ? 4 : 3;
        const list = shuffle([w, ...shuffle(L.names.filter(x => x !== w && !low.includes(x.toLowerCase()))).slice(0, k - 1)]);
        sent.textContent = line; sent.hidden = !reading && !noVoice(); box.innerHTML = optRow(list, L, 'pic'); later(() => q.T.w === w && read(), 400);
      },
      win: (el, w) => {
        el.classList.add('right'); const i = findIn(line, w); sent.hidden = false;
        if (i >= 0) sent.innerHTML = `${esc(line.slice(0, i))}<mark>${esc(line.slice(i, i + w.length))}</mark>${esc(line.slice(i + w.length))}`;
        return 1900;
      }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Thám tử chữ: đọc từng gợi ý rồi đoán từ bí mật */
  riddle(L, stage, hud) {
    const row = new Map(L.words.map(r => [r[0], r])); let clues = [], shown = 0;
    stage.innerHTML = `${scene('night', [], 'bg')}<div class="arena"><p class="board hintline">Thám tử ơi, đọc gợi ý rồi đoán từ bí mật nhé!</p><ol class="clues"></ol><button class="btn plain" id="more6">Thêm gợi ý</button><div class="answers"></div></div>`;
    const list = $('.clues', stage), more = $('#more6', stage), box = $('.answers', stage);
    const show = () => { list.innerHTML = clues.slice(0, shown).map(c => `<li>${c}</li>`).join(''); more.disabled = shown >= clues.length; };
    more.onclick = () => { if (shown < clues.length) { shown++; show(); } };
    const q = quiz(L, hud, {
      n: 8, k: 4,
      draw: (w, opts) => {
        const r = row.get(w), s = r[2] || '', i = findIn(s, w);
        clues = [`Từ có <b>${w.length}</b> chữ cái, bắt đầu bằng chữ <b lang="en">${w[0]}</b>: <span class="dash" lang="en">${w[0]}${' _'.repeat(w.length - 1)}</span>`];
        if (i >= 0) clues.push(`Câu ví dụ: <span lang="en">${esc(s.slice(0, i))}<b>____</b>${esc(s.slice(i + w.length))}</span>`);
        clues.push(`Nghĩa tiếng Việt: <b>${esc(clean(r[1] || ''))}</b>`);
        shown = 1; show(); box.innerHTML = optRow(opts, L, 'txt');
      },
      win: (el, w) => { el.classList.add('right'); shown = clues.length; show(); list.insertAdjacentHTML('beforeend', `<li class="solved">${pic('b:' + w)}<b lang="en">${w}</b></li>`); return 1600; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Bên nào? Hai thẻ lớn, chọn bên trái hay bên phải (bấm được phím mũi tên) */
  pair(L, stage, hud) {
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="sides2"></div>`;
    const box = $('.sides2', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      k: 2, cue,
      draw: (w, list) => { box.innerHTML = list.map((x, i) => `<button class="side2" data-w="${x}" aria-label="${x}">${face(x, L)}<em>${icon(i ? 'next' : 'back')}</em></button>`).join(''); },
      win: el => { el.classList.add('right'); return 700; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w));
    listen(window, 'keydown', ev => { const i = { ArrowLeft: 0, ArrowRight: 1 }[ev.key]; if (i == null) return; ev.preventDefault(); const b = $$('.side2', box)[i]; if (b) q.pick(b, b.dataset.w); });
    q.round();
  },

  /* Pháo hoa: chạm đúng quả pháo đang bay lên để nó nổ tung */
  fireworks(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 7 : 8); let shots = [], gap = .3, since = 0, lock = false;
    stage.innerHTML = `${scene('night', [], 'bg')}${PROMPT}<div class="field sky3"></div>`;
    const field = $('.sky3', stage), cue = cueBar(stage, L);
    const add = () => {
      const live = shots.map(s => s.w), want = !live.includes(T.w) && (since >= 2 || Math.random() < .4), rest = L.names.filter(x => x !== T.w && !live.includes(x));
      const w = want || !rest.length ? (live.includes(T.w) ? null : T.w) : any(rest); if (!w) return; since = w === T.w ? 0 : since + 1;
      const el = document.createElement('button'); el.className = 'shell2'; el.dataset.w = w; el.setAttribute('aria-label', w); el.innerHTML = face(w, L); field.append(el);
      shots.push({ w, el, x: .06 + Math.random() * .88, y: 1.02, v: (.1 + Math.random() * .04) * L.speed });
    };
    field.onclick = ev => {
      const b = ev.target.closest('.shell2'); if (!b || lock) return; const s = shots.find(x => x.el === b); if (!s || s.dead) return;
      if (s.w !== T.w) return T.no(b);
      s.dead = true; b.classList.add('burst2'); b.insertAdjacentHTML('beforeend', Array.from({ length: 10 }, (_, i) => `<i class="spark" style="--a:${i * 36}deg;--c:${['#ffcb3d', '#ff6fa8', '#8fdde4', '#bfe8a4', '#ff8a1e'][i % 5]}"></i>`).join(''));
      say(T.w); if (T.yes()) cue(T.w); else { lock = true; later(() => T.end(), 1300); }
    };
    loop(dt => {
      const W = field.clientWidth, H = field.clientHeight;
      gap -= dt; if (gap <= 0 && !lock) { add(); gap = 1.5 / L.speed; }
      shots = shots.filter(s => {
        if (s.dead) { later(() => s.el.remove(), 800); return false; }
        if (!calm) s.y -= s.v * dt; else s.y -= s.v * dt * .7;
        if (s.y < -.2) { s.el.remove(); return false; }
        const z = s.el.offsetWidth; s.el.style.transform = `translate(${s.x * (W - z)}px,${s.y * H}px)`; return true;
      });
    });
    cue(T.w);
  },

  /* Ba cánh cửa: mở đúng cánh cửa có quà */
  doors(L, stage, hud) {
    const k = L.lv.id === 'a7' ? 4 : 3;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="hall"></div>`;
    const box = $('.hall', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { box.innerHTML = list.map(x => `<button class="door2" data-w="${x}" aria-label="${x}"><span class="sign2">${face(x, L)}</span><span class="room3"><i>${x === w ? pic('e:🎁') : pic('e:🕸️')}</i><span class="leaf2"></span></span></button>`).join(''); },
      miss: el => el.classList.add('opened'),
      win: el => { el.classList.add('opened', 'right'); return 1200; }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Ném vòng: chạm hoặc kéo vòng vào đúng cọc */
  ring(L, stage, hud) {
    const k = L.lv.id === 'a7' ? 4 : 3;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="ringtoss"><div class="pegs"></div><span class="hoop2" role="img" aria-label="Vòng"></span></div>`;
    const zone = $('.ringtoss', stage), pegs = $('.pegs', stage), hoop = $('.hoop2', stage), cue = cueBar(stage, L);
    const home = () => { hoop.style.transition = 'none'; hoop.style.left = '50%'; hoop.style.top = ''; hoop.style.bottom = '10px'; hoop.style.translate = ''; hoop.classList.remove('on'); };
    const toss = (el, stay) => {
      const z = zone.getBoundingClientRect(), s = el.querySelector('i').getBoundingClientRect();
      hoop.style.translate = ''; hoop.style.transition = 'left .45s ease-out,top .45s cubic-bezier(.3,-.5,.7,1)'; hoop.style.bottom = 'auto';
      hoop.style.top = `${s.top - z.top + 6}px`; hoop.style.left = `${s.left - z.left + s.width / 2}px`; hoop.classList.add('on');
      if (!stay) later(() => { hoop.style.transition = 'left .4s,top .4s'; hoop.style.top = `${z.height - 70}px`; hoop.style.left = '50%'; hoop.classList.remove('on'); }, 650);
    };
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { pegs.innerHTML = list.map(x => `<button class="peg" data-w="${x}" aria-label="${x}"><span>${face(x, L)}</span><i></i></button>`).join(''); home(); },
      miss: el => toss(el, false),
      win: el => { toss(el, true); el.classList.add('right'); return 1200; }
    });
    tapIn(pegs, b => q.pick(b, b.dataset.w));
    draggable(hoop, { lock: () => q.lock, tap: () => {}, drop: (el, x, y) => { el.style.translate = ''; const p = $$('.peg', pegs).find(b => !b.disabled && inside(b, x, y)); if (p) q.pick(p, p.dataset.w); } });
    q.round();
  },

  /* Hái táo: chạm đúng quả táo để nó rơi vào giỏ */
  orchard(L, stage, hud) {
    const k = L.small ? 3 : L.lv.id === 'a5' ? 4 : 5;
    stage.innerHTML = `${scene('forest', [], 'bg')}${PROMPT}<div class="orchard2"><div class="tree3"><span class="crown2"></span><span class="trunk3"></span><div class="apples"></div></div><span class="basket3">${pic('e:🧺')}</span></div>`;
    const box = $('.apples', stage), bask = $('.basket3', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { const spots = shuffle(APPLES).slice(0, k); box.innerHTML = list.map((x, i) => `<button class="apple" data-w="${x}" aria-label="${x}" style="left:${spots[i][0]}%;top:${spots[i][1]}%">${face(x, L)}</button>`).join(''); },
      win: el => {
        const a = el.getBoundingClientRect(), b = bask.getBoundingClientRect();
        el.classList.add('right', 'drop2'); el.style.translate = `${b.left + b.width / 2 - (a.left + a.width / 2)}px ${b.top + b.height * .3 - (a.top + a.height / 2)}px`;
        bask.classList.remove('got'); void bask.offsetWidth; later(() => bask.classList.add('got'), 600); return 1200;
      }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  },

  /* Thổi nến: thổi tắt đúng cây nến mang từ cần tìm */
  cake(L, stage, hud) {
    const k = L.small ? 3 : 4;
    stage.innerHTML = `${scene('room', [], 'bg')}${PROMPT}<div class="party3"><div class="candles"></div><div class="cake4"><i></i><i></i></div></div>`;
    const box = $('.candles', stage), cue = cueBar(stage, L);
    const q = quiz(L, hud, {
      k, cue,
      draw: (w, list) => { box.innerHTML = list.map((x, i) => `<button class="candle" data-w="${x}" aria-label="${x}" style="--h:${i * 70}"><span class="flame"></span><span class="wax"></span><span class="tag3">${face(x, L)}</span></button>`).join(''); },
      win: el => { el.classList.add('blown', 'right'); beep([[300, 0, .25]]); return 1000; },
      end: T => { fanfare(); $$('.candle', box).forEach(c => c.classList.add('blown')); later(() => T.end('Happy birthday! Bé thổi tắt hết nến rồi!'), 900); }
    });
    tapIn(box, b => q.pick(b, b.dataset.w)); q.round();
  }
});
