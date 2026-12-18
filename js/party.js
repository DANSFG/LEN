// Các trò chơi thêm cho những chủ đề từ vựng mới: đọc câu, lô tô, về đúng nhà, xây tháp, khinh khí cầu và điền từ.
const bareWord = w => w.replace(/[!?.]$/, '');
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Tách câu mẫu quanh từ cần tìm: [phần trước, từ, phần sau].
function around(s, w) {
  const q = escapeRe(bareWord(w)), m = new RegExp(`(^|[^A-Za-z])(${q})(?![A-Za-z])`, 'i').exec(s) || new RegExp(`()(${q})`, 'i').exec(s);
  if (!m) return [s, '', ''];
  const a = m.index + m[1].length; return [s.slice(0, a), m[2], s.slice(a + m[2].length)];
}

Object.assign(PLAY, {
  /* Đọc câu cùng Moo: câu mẫu của từng từ, rồi ba câu hỏi nghe hiểu */
  read(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.small ? 4 : 6), quiz = shuffle(list).slice(0, 3); let i = 0, slips = 0, mean = L.small;
    hud.steps(list.length + quiz.length);
    const go = d => { if (i + d < 0) return; i += d; i < list.length ? page() : ask(); };
    const page = () => {
      const [w, , s, sv] = list[i]; hud.at(i); const [a, mid] = around(s, w), from = a.split(' ').length - 1, span = mid ? mid.split(' ').length : 0;
      stage.innerHTML = `<div class="story">${still(L.bg, [['b:' + w, 125, 48, 150]])}
        <div class="caption"><p class="line" lang="en">${s.split(' ').map((x, k) => `<span ${k >= from && k < from + span ? 'class="key"' : ''}>${x}</span>`).join(' ')}</p><p class="vi" id="mean" ${mean ? '' : 'hidden'}>${sv}</p></div></div>
        <div class="foot"><button class="btn plain" id="prev" ${i ? '' : 'disabled'}>${icon('back')}Trước</button><button class="btn teal" id="read">${icon('sound')}Đọc lại</button>
        <button class="btn plain" id="vi" aria-pressed="${mean}">${mean ? 'Ẩn nghĩa' : 'Xem nghĩa'}</button><button class="btn" id="nextp">Câu sau${icon('next')}</button></div>`;
      const spans = $$('.line span', stage), hot = k => spans.forEach((x, j) => x.classList.toggle('hot', j === k)), read = () => say(s, { onWord: hot, onEnd: () => hot(-1) });
      spans.forEach((x, k) => x.onclick = () => { hot(k); say(x.textContent.replace(/[^\w']/g, ''), { onEnd: () => hot(-1) }); });
      $('#read').onclick = read; $('#prev').onclick = () => go(-1); $('#nextp').onclick = () => go(1);
      $('#vi').onclick = ev => { mean = !mean; $('#mean').hidden = !mean; ev.currentTarget.textContent = mean ? 'Ẩn nghĩa' : 'Xem nghĩa'; ev.currentTarget.setAttribute('aria-pressed', mean); };
      later(read, 350);
    };
    const ask = () => {
      const q = quiz[i - list.length]; hud.at(i); const pics = L.small || list.filter(hasPic).length === list.length && L.lv.id !== 'a7';
      const opts = shuffle([q, ...shuffle(list.filter(x => x !== q)).slice(0, 2)]);
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="ask"><h2 class="heard">${noVoice() ? `<span lang="en">${q[2]}</span>` : 'Nghe câu rồi chọn'}</h2><button class="btn teal" id="read">${icon('sound')}Nghe câu</button><div class="opts ${pics ? '' : 'long'}">${opts.map((x, k) => `<button data-k="${k}" aria-label="${pics ? x[0] : x[3]}">${pics ? pic('b:' + x[0]) : `<b>${x[3]}</b>`}</button>`).join('')}</div></div>`;
      $('#read').onclick = () => say(q[2]); later(() => say(q[2]), 300); let lock = false, bad = false;
      $$('.opts button', stage).forEach(b => b.onclick = () => {
        if (lock) return;
        if (opts[b.dataset.k] !== q) { slips++; bad = true; buzz(); shake(b); b.disabled = true; return; }
        lock = true; ding(); mark(q[0], !bad); b.classList.add('right'); $('.heard', stage).innerHTML = `<span lang="en">${q[2]}</span>`;
        later(() => { if (++i < list.length + quiz.length) ask(); else hud.finish(3 - Math.min(2, slips), `Bé đã đọc ${list.length} câu tiếng Anh.`); }, 1500);
      });
    };
    listen(window, 'keydown', ev => { if (hud.over || i >= list.length) return; if (ev.key === 'ArrowRight') go(1); if (ev.key === 'ArrowLeft') go(-1); });
    page();
  },

  /* Lô tô: nghe từ, đánh dấu, đủ một hàng thì được điểm */
  bingo(L, stage, hud) {
    const N = L.lv.id === 'a7' ? 4 : 3, need = L.lv.id === 'a7' ? 3 : 2, set = shuffle(L.names).slice(0, N * N), cells = [...Array(N).keys()]; let got = 0, slips = 0, bad = false, lock = false;
    const board = set.slice(); while (board.length < N * N) board.splice((board.length + 1) / 2 | 0, 0, null);
    const rows = [...cells.map(y => cells.map(x => y * N + x)), ...cells.map(x => cells.map(y => y * N + x)), cells.map(k => k * N + k), cells.map(k => k * N + N - 1 - k)], won = new Set();
    hud.steps(need); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="loto" style="--k:${N}">${board.map((w, i) => w ? `<button data-i="${i}" aria-label="${w}">${face(w, L)}</button>` : `<span class="hit">${pic('a:star')}</span>`).join('')}</div>`;
    const els = [...$('.loto', stage).children], cue = cueBar(stage, L), open = () => shuffle(set.filter(w => !els[board.indexOf(w)].classList.contains('hit')));
    // Ưu tiên gọi từ giúp bé sắp đủ hàng để trò chơi không kéo dài.
    const call = () => { const left = open(); left.sort((a, b) => near(a) - near(b)); return Math.random() < .55 ? left[0] : any(left); };
    const near = w => { const i = board.indexOf(w); return Math.min(...rows.filter((r, k) => r.includes(i) && !won.has(k)).map(r => r.filter(j => !els[j].classList.contains('hit')).length), 9); };
    let now = call(); cue(now);
    els.forEach((el, i) => el.onclick = () => {
      if (lock || !board[i] || el.classList.contains('hit')) return;
      if (board[i] !== now) { if (!bad) mark(now, false); bad = true; slips++; buzz(); shake(el.firstElementChild); return; }
      if (!bad) mark(now, true); bad = false; el.classList.add('hit'); ding(); say(now);
      const fresh = rows.map((r, k) => k).filter(k => !won.has(k) && rows[k].every(j => els[j].classList.contains('hit')));
      fresh.forEach(k => { won.add(k); rows[k].forEach(j => els[j].classList.add('lined')); }); got += fresh.length;
      if (fresh.length) { hud.at(Math.min(need, got)); fanfare(); }
      lock = true;
      later(() => { if (got >= need || !open().length) return hud.finish(slips < 2 ? 3 : slips < 5 ? 2 : 1, `Lô tô! Bé được ${got} hàng.`); lock = false; now = call(); cue(now); }, fresh.length ? 1400 : 800);
    });
  },

  /* Về đúng nhà: đưa từ về chủ đề của nó */
  sort(L, stage, hud) {
    const mine = shuffle(L.words.filter(hasPic).length >= 4 ? L.words.filter(hasPic) : L.words), other = shuffle(L.other.rows), half = L.small ? 4 : 6, words = [...mine.slice(0, half), ...other.slice(0, half)], home = new Map(words.map(r => [r[0], L.other.rows.includes(r) ? 1 : 0]));
    const T = track({ ...L, words }, hud, Math.min(words.length, L.n)); let y = 0, lock = false, start = null;
    const flip = Math.random() < .5, sides = [[L.t.vi, L.t.cover[0]], [L.other.t.vi, L.other.t.cover[0]]], at = flip ? [1, 0] : [0, 1];
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"><span class="board">Từ này thuộc nhà nào?</span></div><div class="field homes"><div class="parcel"></div>${at.map((s, k) => `<button class="hut" data-s="${s}" style="${k ? 'right' : 'left'}:3%"><svg viewBox="0 0 100 92" aria-hidden="true">${houseOf(k ? '#f6cba5' : '#fffaf0', k ? '#e9b48c' : '#ead9b4', k ? '#12858c' : '#d63a1f', k ? '#0a5358' : '#a82812', '#8a5a34')}</svg><b>${sides[s][0]}</b></button>`).join('')}</div>`;
    const card = $('.parcel', stage), field = $('.field', stage), homes = $$('.hut', stage), row = w => words.find(r => r[0] === w);
    const round = () => { lock = false; y = 0; card.className = 'parcel'; card.innerHTML = `${L.lv.id === 'a7' ? '' : picOf(row(T.w))}${L.small ? '' : word(T.w)}`; const w = T.w; later(() => say(w), 250); };
    const send = k => {
      if (lock) return; const el = homes[k];
      if (+el.dataset.s !== home.get(T.w)) return T.no(card.firstElementChild);
      lock = true; card.classList.add(k ? 'goR' : 'goL'); el.classList.add('glad'); const more = T.yes();
      later(() => { el.classList.remove('glad'); more ? round() : T.end(); }, 700);
    };
    homes.forEach((el, k) => el.onclick = () => send(k));
    listen(window, 'keydown', ev => { if (ev.key === 'ArrowLeft') send(0); if (ev.key === 'ArrowRight') send(1); });
    listen(card, 'pointerdown', ev => { start = ev.clientX; }); listen(window, 'pointerup', ev => { if (start === null) return; const d = ev.clientX - start; start = null; if (Math.abs(d) > 30) send(d > 0 ? 1 : 0); });
    round();
    loop(dt => { if (!lock) { y += dt * .11 * L.speed; if (y > 1) y = 0; } card.style.top = `${calm ? 8 : 2 + y * (field.clientHeight - card.offsetHeight - 10) / field.clientHeight * 100}%`; });
  },

  /* Xây tháp: trả lời đúng để có gạch, rồi canh lúc thả */
  tower(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 7 : 9), BH = 44; let built = [], cur = null, time = 0, fails = 0, over = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field site"><div class="world"><i class="ground"></i></div><div class="crane"></div></div><div class="pickbrick"></div>`;
    const field = $('.field', stage), world = $('.world', stage), dock = $('.pickbrick', stage), crane = $('.crane', stage), cue = cueBar(stage, L), HUES = ['#ffcb3d', '#ff9a5c', '#8cc544', '#7fd3dd', '#c9b0f5'];
    const width = () => Math.min(150, field.clientWidth * .36), lift = () => Math.max(0, (built.length + 3) * BH + 26 - field.clientHeight);
    const round = () => {
      cue(T.w); crane.classList.remove('on');
      dock.innerHTML = `<div class="opts four" id="ans">${choices(T.w, L.names, L.small ? 3 : 4).map(w => `<button data-w="${w}" aria-label="${w}">${face(w, L)}</button>`).join('')}</div>`;
      $$('#ans button').forEach(b => b.onclick = () => { if (cur) return; if (b.dataset.w !== T.w) { b.disabled = true; return T.no(b); } say(T.w); hang(); });
    };
    const hang = () => {
      const el = document.createElement('div'); el.className = 'brick'; el.style.setProperty('--h', HUES[built.length % 5]); el.innerHTML = word(T.w); el.style.width = width() + 'px'; world.append(el); cur = { el, x: 0, y: 0, fall: 0, v: 0 }; crane.classList.add('on');
      dock.innerHTML = `<button class="btn drop-it">Thả gạch!</button>`; $('.drop-it', dock).onclick = release;
    };
    const release = () => { if (cur && !cur.fall) { cur.fall = 1; beep([[300, 0, .08]]); } };
    listen(field, 'pointerdown', release); listen(window, 'keydown', ev => { if (cur && (ev.key === ' ' || ev.key === 'ArrowDown')) { ev.preventDefault(); release(); } });
    round();
    loop(dt => {
      time += dt; const W = field.clientWidth, H = field.clientHeight, up = lift(); world.style.transform = `translateY(${up}px)`;
      built.forEach((b, i) => { b.el.style.transform = `translate(${b.f * W - b.el.offsetWidth / 2}px,${-(i + 1) * BH - 14}px)`; });
      if (!cur || over) return; const w = width(), hi = H - 46 - 14 - up * 0;
      if (!cur.fall) { cur.x = W / 2 + Math.sin(time * (1.15 + T.i * .06) * L.speed) * (W - w) * .46; cur.y = -(hi + up) ; crane.style.transform = `translateX(${cur.x}px)`; }
      else { cur.v += 1700 * dt; cur.y += cur.v * dt; }
      const top = -(built.length + 1) * BH - 14, last = built[built.length - 1];
      if (cur.fall === 1 && cur.y >= top) {
        const off = last ? cur.x - last.f * W : 0;
        if (last && Math.abs(off) > w * .62) { cur.fall = 2; cur.spin = Math.sign(off); buzz(); }
        else {
          cur.el.classList.add('sat'); built.push({ el: cur.el, f: Math.max(.24, Math.min(.76, cur.x / W)) }); cur = null; crane.classList.remove('on'); beep([[180, 0, .12]]);
          if (last && Math.abs(off) < w * .1) announce('Thẳng tắp!');
          if (T.yes()) later(round, 450); else { over = true; later(() => T.end(`Tháp cao ${T.n} tầng${fails ? `, rơi ${fails} viên gạch` : ', không rơi viên nào'}.`), 900); }
          return;
        }
      }
      if (cur.fall === 2) { cur.x += cur.spin * 190 * dt; if (cur.y > 60) { fails++; cur.fall = 0; cur.v = 0; cur.el.style.rotate = ''; } else cur.el.style.rotate = `${cur.spin * (cur.y - top) * .25}deg`; }
      cur.el.style.transform = `translate(${cur.x - w / 2}px,${cur.y}px)`;
    });
  },

  /* Khinh khí cầu: đoán từng chữ cái */
  hang(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.lv.id === 'a7' ? 5 : 4), LIVES = 6; let i = 0, wrong = 0, keyer = () => {};
    hud.steps(list.length);
    const round = () => {
      const [w] = list[i], low = w.toLowerCase(); let miss = 0, done = false; hud.at(i);
      const abc = [...'abcdefghijklmnopqrstuvwxyz'], keys = L.lv.id === 'a7' ? abc : [...new Set([...low, ...shuffle(abc.filter(x => !low.includes(x))).slice(0, 6)])].sort();
      stage.innerHTML = `${scene('day', [], 'bg')}<div class="prompt">${ask({ w })}</div><div class="sky"><div class="basketup"><div class="balloons">${Array.from({ length: LIVES }, () => `<span>${pic('e:🎈')}</span>`).join('')}</div>${pic('moo')}</div></div><p class="letters" lang="en">${[...w].map(() => '<span></span>').join('')}</p><div class="tiles keys">${keys.map(x => `<button class="tile" lang="en" data-l="${x}">${x}</button>`).join('')}</div>`;
      const slots = $$('.letters span', stage), fly = $('.basketup', stage), show = () => [...w].forEach((ch, k) => { slots[k].textContent = ch; slots[k].classList.add('on'); });
      const over = ok => { done = true; show(); say(w); mark(w, ok); later(() => { if (++i < list.length) round(); else hud.finish(wrong <= list.length * 1.5 ? 3 : wrong <= list.length * 3.5 ? 2 : 1, `Bé đoán ${list.length} từ, sai ${wrong} chữ.`); }, 1900); };
      const guess = b => {
        if (done || !b || b.disabled) return; const ch = b.dataset.l; b.disabled = true;
        if (low.includes(ch)) { [...low].forEach((x, k) => { if (x === ch) { slots[k].textContent = w[k]; slots[k].classList.add('on'); } }); beep([[560, 0, .12]]); if (slots.every(s => s.textContent)) { ding(); fly.classList.add('away'); over(miss < 4); } return; }
        wrong++; $$('.balloons span', stage)[miss].classList.add('gone'); miss++; buzz(); fly.style.translate = `0 ${miss * 7}%`;
        if (miss === LIVES) over(false);
      };
      $$('.keys .tile', stage).forEach(b => b.onclick = () => guess(b)); $('#clue').onclick = () => say(w);
      // Tiếng đọc sẽ lộ đáp án nên chỉ phát khi bé bấm vào thẻ gợi ý.
      keyer = k => guess($(`.keys [data-l="${k}"]`, stage));
    };
    listen(window, 'keydown', ev => { if (!hud.over && /^[a-z]$/i.test(ev.key) && !ev.ctrlKey && !ev.metaKey) keyer(ev.key.toLowerCase()); });
    round();
  },

  /* Điền từ vào câu */
  gap(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 8 : 6), rows = new Map(L.words.map(r => [r[0], r]));
    const round = () => {
      const [w, , s, sv] = rows.get(T.w), [a, mid, z] = around(s, w); let lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="order gapgame"><p class="clue">${sv}</p><p class="slots blank" lang="en">${a}<span style="--w:${Math.max(4, mid.length)}"></span>${z}</p><div class="tiles">${choices(w, L.names, L.lv.id === 'a7' ? 4 : 3).map(x => `<button class="tile word" lang="en" data-w="${x}">${bareWord(x)}</button>`).join('')}</div></div>`;
      const slot = $('.blank span', stage);
      $$('.tile', stage).forEach(b => b.onclick = () => {
        if (lock) return; if (b.dataset.w !== w) { b.disabled = true; say(b.dataset.w); return T.no(slot); }
        lock = true; b.disabled = true; slot.textContent = mid; slot.classList.add('on'); const more = T.yes(); later(() => say(s), 200);
        later(() => more ? round() : T.end(), 2600);
      });
    };
    round();
  }
});
