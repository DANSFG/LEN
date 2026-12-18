// Mười một kiểu chơi nữa: nối dây, nhịp trống, hang tối, sút bóng, cho quái vật ăn, bức tranh bí ẩn,
// vòng chữ, ô chữ, chữ còn thiếu, toa tàu chữ và bay qua cổng.
const pictureOr = r => hasPic(r) ? picOf(r) : `<b class="mean">${clean(r[1])}</b>`;
const starsBy = (slips, a, b) => slips <= a ? 3 : slips <= b ? 2 : 1;
// Chạm hoặc kéo: gọi tap(el) khi chạm nhẹ, drop(el, x, y) khi thả sau lúc kéo.
function draggable(el, { tap, drop, start, lock }) {
  let s = null, moved = false, viaPointer = false;
  el.onpointerdown = ev => { if (lock()) return; s = [ev.clientX, ev.clientY]; moved = false; try { el.setPointerCapture(ev.pointerId); } catch (_) {} el.classList.add('held'); start?.(); };
  el.onpointermove = ev => { if (!s) return; const x = ev.clientX - s[0], y = ev.clientY - s[1]; if (Math.hypot(x, y) > 8) moved = true; if (moved) el.style.translate = `${x}px ${y}px`; };
  el.onpointerup = ev => { if (!s) return; s = null; viaPointer = true; el.classList.remove('held'); moved ? drop(el, ev.clientX, ev.clientY) : tap(el); };
  el.onpointercancel = () => { s = null; el.classList.remove('held'); el.style.translate = ''; };
  el.onclick = () => { if (viaPointer) { viaPointer = false; return; } if (!lock()) tap(el); };
}
const inside = (el, x, y) => { const r = el.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; };

const KEEPER = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${e(50, 96, 26, 3, '#00000033')}${p('M38 70H48V95H38ZM52 70H62V95H52Z', '#24303a')}${p('M33 38Q50 32 67 38L64 74H36Z', '#d63a1f')}${p('M44 46H56V56H44Z', '#ffcb3d')}${l('M35 42L16 24M65 42L84 24', '#d63a1f', 9)}${c(14, 21, 8, '#ffcb3d')}${c(86, 21, 8, '#ffcb3d')}${c(50, 24, 12, '#f2c9a0')}${p('M38 20Q50 6 62 20Q56 14 50 15Q44 14 38 20Z', '#3b2a20')}${eye(45, 25, 2)}${eye(55, 25, 2)}</svg>`;
const BEAST = `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${e(50, 95, 34, 4, '#00000026')}${p('M30 22L26 6L38 18ZM70 22L74 6L62 18Z', '#ffcb3d')}${e(50, 56, 40, 38, '#8a6cd1')}${e(50, 70, 24, 20, '#b9a3ee')}${c(36, 36, 11, '#fff')}${c(64, 36, 11, '#fff')}${eye(37, 38, 5)}${eye(63, 38, 5)}<g class="mouth">${e(50, 60, 17, 9, '#3a1d4a')}${p('M38 56L41 62L44 56ZM56 56L59 62L62 56Z', '#fff')}${e(50, 66, 8, 3, '#e86a8a')}</g>${e(14, 62, 6, 10, '#8a6cd1')}${e(86, 62, 6, 10, '#8a6cd1')}</svg>`;

Object.assign(PLAY, {
  /* Nối dây: nối từ (hoặc tiếng) với hình hay nghĩa của nó */
  link(L, stage, hud) {
    const k = Math.min(L.words.length, L.small ? 3 : L.lv.id === 'a5' ? 4 : 5), rounds = 2, pool = shuffle(L.words); let r = 0, slips = 0, pick = null, lock = false, cords = [];
    hud.steps(rounds); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"><span class="board">${L.small ? 'Chạm loa để nghe, rồi chạm hình đúng' : 'Nối mỗi từ với hình hoặc nghĩa của nó'}</span></div><div class="wires"><svg class="cords" aria-hidden="true"></svg><div class="side left"></div><div class="side right"></div></div>`;
    const box = $('.wires', stage), svg = $('.cords', stage), A = $('.left', stage), B = $('.right', stage);
    const draw = () => {
      const o = box.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
      svg.innerHTML = cords.map(([a, b, cls]) => { const p1 = a.getBoundingClientRect(), q = b.getBoundingClientRect(), x1 = p1.right - o.left, y1 = p1.top + p1.height / 2 - o.top, x2 = q.left - o.left, y2 = q.top + q.height / 2 - o.top, m = (x1 + x2) / 2; return `<path class="${cls}" d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}"/>`; }).join('');
    };
    listen(window, 'resize', draw);
    const round = () => {
      const set = r === 0 || pool.length < k * 2 ? (r === 0 ? pool : shuffle(pool)).slice(0, k) : pool.slice(k, k * 2), mean = L.lv.id === 'a7' && r === 1;
      cords = []; pick = null; draw();
      A.innerHTML = set.map(x => `<button class="end" data-w="${x[0]}" aria-label="${L.small ? 'Nghe một từ' : x[0]}">${L.small ? pic('e:🔊') : word(x[0])}</button>`).join('');
      B.innerHTML = shuffle(set).map(x => `<button class="end" data-w="${x[0]}" aria-label="${mean ? x[1] : 'Hình ' + x[1]}">${mean ? `<b class="mean">${clean(x[1])}</b>` : pictureOr(x)}</button>`).join('');
      $$('.end', box).forEach(b => b.onclick = () => {
        if (lock || b.classList.contains('done')) return;
        const left = A.contains(b);
        if (left) say(b.dataset.w);
        if (!pick || A.contains(pick) === left) { pick?.classList.remove('sel'); pick = b; b.classList.add('sel'); return; }
        const [a, z] = left ? [b, pick] : [pick, b]; pick.classList.remove('sel'); pick = null;
        if (a.dataset.w !== z.dataset.w) { slips++; mark(a.dataset.w, false); buzz(); shake(z); const bad = [a, z, 'bad']; cords.push(bad); draw(); later(() => { cords = cords.filter(x => x !== bad); draw(); }, 600); return; }
        a.classList.add('done'); z.classList.add('done'); cords.push([a, z, 'ok']); draw(); ding(); mark(a.dataset.w, true); say(a.dataset.w);
        if ($$('.done', A).length === set.length) { lock = true; hud.at(++r); later(() => { lock = false; r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé nối đúng ${k * rounds} cặp, có ${slips} lần nối nhầm.` : `Bé nối đúng cả ${k * rounds} cặp!`); }, 900); }
      });
      if (L.small) later(() => say(set[0][0]), 300);
    };
    round();
  },

  /* Nhịp trống: đánh trống đúng lúc từ cần tìm chạy vào vòng tròn */
  drum(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 7 : 8), Z = .2, HALF = .09; let items = [], wait = 0, since = 2, lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field lane"><div class="track"><i class="zone"></i></div><button class="drumhit" aria-label="Đánh trống">${pic('e:🥁')}<span>Đánh trống!</span></button></div>`;
    const lane = $('.track', stage), btn = $('.drumhit', stage), cue = cueBar(stage, L), others = () => L.names.filter(w => w !== T.w);
    const add = () => {
      const want = since >= 2 + (Math.random() * 2 | 0) && !items.some(x => x.w === T.w), w = want ? T.w : any(others()); since = want ? 0 : since + 1;
      const el = document.createElement('div'); el.className = 'note'; el.innerHTML = face(w, L); lane.append(el); items.push({ w, el, x: 1.06 });
    };
    const hit = () => {
      if (lock || hud.over) return; beep([[150, 0, .12], [110, .05, .2]]); btn.classList.remove('bang'); void btn.offsetWidth; btn.classList.add('bang');
      const near = items.filter(x => !x.gone && Math.abs(x.x - Z) < HALF); if (!near.length) return;
      const good = near.find(x => x.w === T.w); if (!good) return T.no(near[0].el);
      good.gone = true; good.el.classList.add('hit'); later(() => good.el.remove(), 450); items = items.filter(x => x !== good); say(T.w);
      if (T.yes()) { cue(T.w); since = 1; } else { lock = true; later(() => T.end(), 800); }
    };
    btn.onclick = hit; listen(lane, 'pointerdown', hit);
    listen(window, 'keydown', ev => { if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault(); hit(); } });
    cue(T.w);
    loop(dt => {
      if (lock) return;
      if ((wait -= dt) <= 0) { add(); wait = (L.small ? 1.6 : 1.2) / L.speed; }
      for (const x of items) { x.x -= dt * .23 * L.speed; x.el.style.left = x.x * 100 + '%'; if (x.w === T.w && !x.late && x.x < Z - HALF) { x.late = true; T.no(); } }
      items = items.filter(x => { if (x.x > -.2) return true; x.el.remove(); return false; });
    });
  },

  /* Hang tối: rọi đèn tìm đồ vật */
  torch(L, stage, hud) {
    const things = shuffle(L.words.filter(hasPic)).slice(0, L.small ? 6 : 9), T = track({ ...L, words: things }, hud, Math.min(things.length, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8)); let lock = false;
    const spots = shuffle([...Array(9).keys()]);
    stage.innerHTML = `${PROMPT}<div class="field cave">${things.map((r, i) => { const s = spots[i], x = (s % 3 + .5) / 3 * 100 + (Math.random() - .5) * 10, y = ((s / 3 | 0) + .5) / 3 * 100 + (Math.random() - .5) * 8; return `<button class="lurk" data-w="${r[0]}" aria-label="${r[0]}" style="left:${x}%;top:${y}%">${picOf(r)}</button>`; }).join('')}<div class="dark" style="--r:${L.small ? 120 : 92}px"></div></div>`;
    const cave = $('.cave', stage), dark = $('.dark', stage), cue = cueBar(stage, L);
    const light = (x, y) => { dark.style.setProperty('--x', x + 'px'); dark.style.setProperty('--y', y + 'px'); };
    const aim = ev => { const o = cave.getBoundingClientRect(); light(ev.clientX - o.left, ev.clientY - o.top); };
    light(cave.clientWidth / 2, cave.clientHeight / 2); listen(cave, 'pointermove', aim); listen(cave, 'pointerdown', aim);
    $$('.lurk', cave).forEach(b => { b.onfocus = () => light(b.offsetLeft, b.offsetTop); b.onclick = () => {
      if (lock || b.classList.contains('got')) return; if (b.dataset.w !== T.w) return T.no(b.firstElementChild);
      lock = true; b.classList.add('got'); say(T.w); const more = T.yes(); later(() => { lock = false; more ? cue(T.w) : T.end(); }, 700);
    }; });
    cue(T.w);
  },

  /* Sút bóng: sút vào khung có từ đúng, tránh thủ môn */
  goal(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), K = 3; let kx = .5, dir = 1, lock = false;
    stage.innerHTML = `${scene('day', [], 'bg')}${PROMPT}<div class="field pitch"><div class="net">${'<button class="spot"></button>'.repeat(K)}<div class="keeper">${KEEPER}</div></div><p class="saved" aria-hidden="true"></p><div class="kick">${pic('e:⚽')}</div></div>`;
    const spots = $$('.spot', stage), keeper = $('.keeper', stage), ball = $('.kick', stage), note = $('.saved', stage), cue = cueBar(stage, L);
    const reset = () => { lock = false; ball.className = 'kick'; ball.style.transform = ''; note.textContent = ''; keeper.classList.remove('dive'); };
    const round = () => { reset(); cue(T.w); const o = choices(T.w, L.names, K); spots.forEach((s, i) => { s.dataset.w = o[i]; s.setAttribute('aria-label', o[i]); s.innerHTML = face(o[i], L); s.className = 'spot'; s.disabled = false; }); };
    spots.forEach((s, i) => s.onclick = () => {
      if (lock) return; lock = true;
      const a = ball.getBoundingClientRect(), b = s.getBoundingClientRect(); ball.classList.add('fly'); ball.style.transform = `translate(${b.left + b.width / 2 - a.left - a.width / 2}px,${b.top + b.height / 2 - a.top - a.height / 2}px) scale(.5)`;
      const saved = Math.abs(kx - (i + .5) / K) < .16; beep([[260, 0, .1]]);
      later(() => {
        if (s.dataset.w !== T.w) { T.no(s); s.disabled = true; note.textContent = 'Sút nhầm khung rồi!'; return later(reset, 800); }
        if (saved) { keeper.classList.add('dive'); note.textContent = 'Thủ môn bắt được! Sút lại nhé.'; beep([[200, 0, .2]]); return later(reset, 1000); }
        s.classList.add('scored'); note.textContent = 'Vào!'; say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 1100);
      }, 420);
    });
    loop(dt => { if (!lock) { kx += dir * dt * (L.small ? .22 : .3 + .2 * L.hard) * L.speed; if (kx > .84) { kx = .84; dir = -1; } if (kx < .16) { kx = .16; dir = 1; } } keeper.style.left = kx * 100 + '%'; });
    round();
  },

  /* Cho quái vật ăn: kéo đúng món vào miệng */
  feed(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8); let lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field munch"><div class="beast">${BEAST}</div><div class="plate"></div></div>`;
    const beast = $('.beast', stage), plate = $('.plate', stage), cue = cueBar(stage, L);
    const give = b => {
      if (lock) return; beast.classList.remove('open');
      if (b.dataset.w !== T.w) { b.style.translate = ''; beast.classList.add('yuck'); later(() => beast.classList.remove('yuck'), 650); return T.no(b); }
      lock = true; const a = b.getBoundingClientRect(), m = $('.mouth', beast).getBoundingClientRect();
      b.classList.add('eaten'); b.style.translate = `${m.left + m.width / 2 - a.left - a.width / 2}px ${m.top + m.height / 2 - a.top - a.height / 2}px`;
      beast.classList.add('chomp'); say(T.w); const more = T.yes(); later(() => { beast.classList.remove('chomp'); more ? round() : T.end(); }, 950);
    };
    const round = () => {
      lock = false; cue(T.w);
      plate.innerHTML = choices(T.w, L.names, L.small ? 3 : 4).map(o => `<button class="food" data-w="${o}" aria-label="${o}">${face(o, L)}</button>`).join('');
      $$('.food', plate).forEach(b => draggable(b, { lock: () => lock, start: () => beast.classList.add('open'), tap: give, drop: (el, x, y) => inside(beast, x, y) ? give(el) : (el.style.translate = '', beast.classList.remove('open')) }));
    };
    round();
  },

  /* Bức tranh bí ẩn: trả lời đúng để mở từng ô, đoán xem tranh vẽ gì */
  mystery(L, stage, hud) {
    const pics = L.words.filter(hasPic), secret = any(pics.length ? pics : L.words), rest = L.words.filter(r => r !== secret), [C, R] = L.small ? [2, 2] : L.lv.id === 'a5' ? [3, 2] : [3, 3], tiles = C * R;
    const T = track({ ...L, words: rest }, hud, tiles), names = rest.map(r => r[0]); let lock = false, open = 0, guessSlips = 0;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="secret"><div class="frame" style="--c:${C}">${picOf(secret)}<div class="covers">${Array.from({ length: tiles }, (_, i) => `<i style="--h:${(i * 47) % 360}"></i>`).join('')}</div></div><button class="btn teal" id="guess">Đoán ngay!</button></div>${PROMPT}<div class="opts four" id="ans"></div>`;
    const covers = shuffle($$('.covers i', stage)), ans = $('#ans', stage), cue = cueBar(stage, L), prompt = $('.prompt', stage);
    const quiz = () => {
      lock = false; prompt.hidden = false; cue(T.w);
      ans.innerHTML = choices(T.w, names, L.small ? 3 : 4).map(o => `<button data-w="${o}" aria-label="${o}">${face(o, L)}</button>`).join('');
      $$('button', ans).forEach(b => b.onclick = () => {
        if (lock) return; if (b.dataset.w !== T.w) { b.disabled = true; return T.no(b); }
        lock = true; covers[open++].classList.add('off'); say(T.w); T.yes(); later(() => open < tiles ? quiz() : guess(), 750);
      });
    };
    const guess = () => {
      lock = false; prompt.hidden = true; const o = choices(secret[0], L.words.map(r => r[0]), 4), last = open >= tiles;
      ans.innerHTML = `<p class="ask2">${last ? 'Bức tranh vẽ gì nhỉ?' : `Mới mở ${open} ô. Bé đoán xem tranh vẽ gì?`}</p>` + o.map(w => `<button data-w="${w}" aria-label="${w}">${L.small ? pic('b:' + w) : word(w)}</button>`).join('') + (last ? '' : `<button class="back2">Chưa, hỏi tiếp</button>`);
      $('.back2', ans)?.addEventListener('click', quiz);
      $$('button[data-w]', ans).forEach(b => b.onclick = () => {
        if (lock) return;
        if (b.dataset.w !== secret[0]) { guessSlips++; mark(secret[0], false); buzz(); b.disabled = true; if (!last) later(quiz, 600); return; }
        lock = true; covers.forEach(x => x.classList.add('off')); ding(); fanfare(); mark(secret[0], true); say(secret[0]);
        const early = tiles - open, slips = T.slips + guessSlips - (early > 1 ? 1 : 0);
        later(() => hud.finish(starsBy(slips, 1, 3), early ? `Bé đoán ra "${secret[0]}" khi còn ${early} ô chưa mở!` : `Bức tranh là "${secret[0]}".`), 1300);
      });
    };
    $('#guess', stage).onclick = () => { if (!lock && open) guess(); };
    quiz();
  },

  /* Vòng chữ: vuốt qua các chữ cái theo đúng thứ tự */
  wheel(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.lv.id === 'a7' ? 5 : 4); let i = 0, slips = 0, w = '', letters = [], path = [], drag = false, miss = false, busy = false, ring, btns = [], slots = [], svg;
    hud.steps(list.length);
    const show = () => {
      btns.forEach((b, k) => b.classList.toggle('on', path.includes(k))); slots.forEach((s, k) => { s.textContent = path[k] != null ? letters[path[k]] : ''; });
      const o = ring.getBoundingClientRect(); svg.setAttribute('viewBox', `0 0 ${o.width} ${o.height}`);
      svg.innerHTML = path.length > 1 ? `<polyline points="${path.map(k => { const r = btns[k].getBoundingClientRect(); return `${r.left + r.width / 2 - o.left},${r.top + r.height / 2 - o.top}`; }).join(' ')}"/>` : '';
    };
    const check = () => {
      drag = false; busy = true;
      if (path.map(k => letters[k]).join('').toLowerCase() === w.toLowerCase()) {
        ding(); mark(w, !miss); say(w); slots.forEach(s => s.classList.add('on')); ring.classList.add('won');
        return later(() => { busy = false; if (++i < list.length) round(); else hud.finish(starsBy(slips, 1, 4), slips ? `Bé ghép đúng ${list.length} từ, có ${slips} lần ghép nhầm.` : `Bé ghép đúng cả ${list.length} từ!`); }, 1300);
      }
      if (!miss) mark(w, false); miss = true; slips++; buzz(); shake(ring); later(() => { path = []; busy = false; show(); }, 450);
    };
    const add = k => {
      if (busy || k == null) return;
      if (path.includes(k)) { if (path.length > 1 && path[path.length - 2] === k) { path.pop(); show(); } return; }
      path.push(k); beep([[380 + path.length * 60, 0, .08]]); show(); if (path.length === w.length) check();
    };
    const at = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.rl'); return el && ring.contains(el) ? +el.dataset.k : null; };
    const round = () => {
      [w] = list[i]; hud.at(i); path = []; miss = false; letters = shuffle([...w]); if (letters.join('') === w) letters.push(letters.shift());
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><p class="letters" lang="en">${[...w].map(() => '<span></span>').join('')}</p><div class="ring" lang="en"><svg class="cords" aria-hidden="true"></svg>${letters.map((ch, k) => { const a = k / letters.length * 2 * Math.PI - Math.PI / 2; return `<button class="rl" data-k="${k}" style="left:${50 + 36 * Math.cos(a)}%;top:${50 + 36 * Math.sin(a)}%">${ch}</button>`; }).join('')}</div><div class="row two"><button class="btn plain" id="wipe">Xóa</button></div>`;
      ring = $('.ring', stage); svg = $('.cords', ring); btns = $$('.rl', ring); slots = $$('.letters span', stage);
      $('#clue').onclick = () => say(w); $('#wipe').onclick = () => { if (!busy) { path = []; show(); } };
      ring.onpointerdown = ev => { const k = at(ev); if (k == null) return; ev.preventDefault(); drag = true; add(k); };
      btns.forEach(b => b.onclick = ev => { if (ev.detail === 0) add(+b.dataset.k); });
      show();
    };
    listen(window, 'pointermove', ev => { if (drag) add(at(ev)); });
    listen(window, 'pointerup', () => { drag = false; });
    listen(window, 'keydown', ev => { if (hud.over || ev.ctrlKey || ev.metaKey) return; if (ev.key === 'Backspace') { if (!busy) { path.pop(); show(); } return; } if (/^[a-z]$/i.test(ev.key)) add(btns.findIndex((b, k) => !path.includes(k) && b.textContent.toLowerCase() === ev.key.toLowerCase())); });
    round();
  },

  /* Ô chữ: điền các từ vào ô chữ theo gợi ý hình và nghĩa */
  cross(L, stage, hud) {
    const put = crossword(L.words.map(r => r[0]), L.lv.id === 'a7' ? 6 : 4), rows = new Map(L.words.map(r => [r[0], r])), given = L.lv.id !== 'a7';
    const minX = Math.min(...put.map(q => q.x)), minY = Math.min(...put.map(q => q.y));
    put.forEach((q, n) => { q.x -= minX; q.y -= minY; q.n = n + 1; q.cells = [...q.w].map((_, j) => `${q.x + (q.d ? 0 : j)},${q.y + (q.d ? j : 0)}`); });
    const cols = Math.max(...put.map(q => q.x + (q.d ? 1 : q.w.length))), lines = Math.max(...put.map(q => q.y + (q.d ? q.w.length : 1)));
    const want = new Map(), val = new Map(), fixed = new Set(); put.forEach(q => q.cells.forEach((k, j) => want.set(k, q.w[j])));
    if (given) put.forEach(q => { val.set(q.cells[0], q.w[0]); fixed.add(q.cells[0]); });
    let cur = null, slips = 0, solved = 0; const missed = new Set();
    hud.steps(put.length); hud.at(0);
    const abc = [...new Set([...put.map(q => q.w).join(''), ...shuffle([...'aeiourstnlm']).slice(0, 3)])].sort();
    const size = Math.floor(Math.min(42, (stage.clientWidth - 24) / cols, stage.clientHeight * .44 / lines));
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="hints">${put.map(q => `<button class="hint2" data-n="${q.n}" data-w="${q.w}" data-x="${q.x}" data-y="${q.y}" data-d="${q.d}"><i>${q.n}${q.d ? '↓' : '→'}</i>${hasPic(rows.get(q.w)) ? picOf(rows.get(q.w)) : ''}<span>${clean(rows.get(q.w)[1])}</span></button>`).join('')}</div>
      <div class="xw" lang="en" style="--c:${cols};--s:${size}px">${Array.from({ length: cols * lines }, (_, i) => { const k = `${i % cols},${i / cols | 0}`, q = put.find(z => z.cells[0] === k); return want.has(k) ? `<span class="cell2" data-at="${k}">${q ? `<i>${q.n}</i>` : ''}<b></b></span>` : '<span></span>'; }).join('')}</div>
      <div class="tiles keys" lang="en">${abc.map(x => `<button class="tile" data-l="${x}">${x}</button>`).join('')}<button class="tile wide" data-l="del" aria-label="Xóa chữ">⌫</button></div>`;
    const cell = k => $(`[data-at="${k}"]`, stage), paint = () => {
      want.forEach((_, k) => { const el = cell(k); $('b', el).textContent = val.get(k) || ''; el.classList.toggle('act', !!cur && cur.cells.includes(k)); el.classList.toggle('lock', fixed.has(k)); });
      $$('.hint2', stage).forEach(b => b.classList.toggle('act', !!cur && +b.dataset.n === cur.n));
    };
    const choose = q => { cur = q; paint(); if (q) say(q.w); };
    const check = () => {
      const q = cur, got = q.cells.map(k => val.get(k)).join('');
      if (got === q.w) {
        q.cells.forEach(k => fixed.add(k)); q.done = true; $(`.hint2[data-n="${q.n}"]`, stage).classList.add('done'); mark(q.w, !missed.has(q.w)); ding(); hud.at(++solved);
        if (solved === put.length) { cur = null; paint(); say(q.w); return later(() => hud.finish(starsBy(slips, 1, 3), slips ? `Bé giải xong ô chữ ${put.length} từ, có ${slips} lần điền sai.` : `Bé giải xong ô chữ ${put.length} từ mà không sai chữ nào!`), 1200); }
        return choose(put.find(z => !z.done));
      }
      slips++; buzz(); if (!missed.has(q.w)) { missed.add(q.w); mark(q.w, false); } q.cells.forEach(k => { if (!fixed.has(k)) { val.delete(k); shake(cell(k)); } }); paint();
    };
    const type = ch => {
      if (!cur) return;
      if (ch === 'del') { const k = [...cur.cells].reverse().find(z => val.has(z) && !fixed.has(z)); if (k) { val.delete(k); paint(); } return; }
      const k = cur.cells.find(z => !val.has(z)); if (!k) return; val.set(k, ch); beep([[500, 0, .06]]); paint();
      if (cur.cells.every(z => val.has(z))) later(check, 250);
    };
    $$('.hint2', stage).forEach(b => b.onclick = () => choose(put[b.dataset.n - 1]));
    want.forEach((_, k) => cell(k).onclick = () => { const q = put.filter(z => !z.done && z.cells.includes(k)); if (q.length) choose(q.includes(cur) && q.length > 1 ? q.find(z => z !== cur) : q[0]); });
    $$('.keys .tile', stage).forEach(b => b.onclick = () => type(b.dataset.l));
    listen(window, 'keydown', ev => { if (hud.over || ev.ctrlKey || ev.metaKey) return; if (ev.key === 'Backspace') type('del'); else if (/^[a-z]$/i.test(ev.key)) type(ev.key.toLowerCase()); });
    choose(put[0]);
  },

  /* Chữ còn thiếu: chọn chữ cái còn trống trong từ */
  letter(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 8 : 6); let lock = false;
    const round = () => {
      const w = T.w, at = L.lv.id === 'a5' && L.hard < .5 ? 0 : Math.random() * w.length | 0, ch = w[at], pool = [...'abcdefghijklmnoprstuvwy'].filter(x => x !== ch.toLowerCase());
      const opts = shuffle([ch, ...shuffle(pool).slice(0, 3).map(x => ch === ch.toUpperCase() ? x.toUpperCase() : x)]); lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><p class="spelt" lang="en">${[...w].map((x, k) => k === at ? `<span class="hole2" data-i="${k}">?</span>` : `<span>${x}</span>`).join('')}</p><div class="tiles" lang="en">${opts.map(x => `<button class="tile ltile" data-l="${x}">${x}</button>`).join('')}</div>`;
      $('#clue').onclick = () => say(w);
      $$('.ltile', stage).forEach(b => b.onclick = () => {
        if (lock) return; if (b.dataset.l !== ch) { b.disabled = true; return T.no(b); }
        lock = true; const h = $('.hole2', stage); h.textContent = ch; h.classList.add('on'); say(w); const more = T.yes(); later(() => more ? round() : T.end(), 1200);
      });
    };
    listen(window, 'keydown', ev => { if (!lock && /^[a-z]$/i.test(ev.key)) $$('.ltile', stage).find(b => !b.disabled && b.dataset.l.toLowerCase() === ev.key.toLowerCase())?.click(); });
    round();
  },

  /* Toa tàu chữ: đổi chỗ hai toa để xếp đúng từ */
  train(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.lv.id === 'a7' ? 5 : 4), help = L.lv.id !== 'a7'; let i = 0, extra = 0;
    hud.steps(list.length);
    const least = (a, w) => { let n = 0; a = [...a]; for (let k = 0; k < a.length; k++) if (a[k] !== w[k]) { const j = a.findIndex((x, z) => z > k && x === w[k] && a[z] !== w[z]); [a[k], a[j]] = [a[j], a[k]]; n++; } return n; };
    const round = () => {
      const [w] = list[i]; let cars = shuffle([...w]), pick = null, moves = 0, lock = false; while (cars.join('') === w) cars = shuffle(cars);
      const need = least(cars, w); hud.at(i);
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><div class="rails"><div class="choo"><span class="loco">${pic('e:🚂')}</span>${cars.map((x, k) => `<button class="car" data-k="${k}" style="--h:${(k * 53) % 360}">${x}</button>`).join('')}</div></div><p class="tip">Chạm hai toa để đổi chỗ.</p>`;
      const btns = $$('.car', stage), paint = () => btns.forEach((b, k) => { b.textContent = cars[k]; b.classList.toggle('ok', help && cars[k] === w[k]); });
      $('#clue').onclick = () => say(w); paint();
      btns.forEach((b, k) => b.onclick = () => {
        if (lock) return; if (pick === null) { pick = k; b.classList.add('sel'); beep([[420, 0, .06]]); return; }
        btns[pick].classList.remove('sel'); if (pick === k) { pick = null; return; }
        [cars[pick], cars[k]] = [cars[k], cars[pick]]; pick = null; moves++; beep([[300, 0, .08], [360, .06, .08]]); paint();
        if (cars.join('') === w) {
          lock = true; const over = moves - need; extra += over; mark(w, over <= 1); ding(); say(w); $('.choo', stage).classList.add('go');
          later(() => { if (++i < list.length) round(); else hud.finish(starsBy(extra, 2, 6), extra ? `Bé xếp đúng ${list.length} đoàn tàu, đổi thừa ${extra} lần.` : `Bé xếp đúng ${list.length} đoàn tàu, không đổi thừa lần nào!`); }, 1600);
        }
      });
    };
    round();
  },

  /* Bay qua cổng: chạm để Moo bay lên, chui qua cổng có từ đúng */
  fly(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), K = L.lv.id === 'a7' ? 3 : 2, X = .22; let y = .5, vy = 0, px = 1.15, opts = [], judged = false, over = false;
    stage.innerHTML = `${scene('day', [], 'bg')}${PROMPT}<div class="field sky2"><div class="pillar"></div><div class="flyer">${pic('moo')}<span class="bal">${pic('e:🎈')}</span></div><button class="btn flap">Bay lên!</button></div>`;
    const field = $('.sky2', stage), pillar = $('.pillar', stage), flyer = $('.flyer', stage), cue = cueBar(stage, L);
    const gate = () => { px = 1.08; judged = false; opts = choices(T.w, L.names, K); pillar.innerHTML = opts.map((o, k) => `${k ? '<i class="beam"></i>' : ''}<div class="gate2" data-w="${o}"><span class="sign">${face(o, L)}</span></div>`).join(''); };
    const flap = ev => { ev?.preventDefault?.(); if (!over) { vy = -(L.small ? .5 : .58); beep([[520, 0, .05]]); } };
    listen(field, 'pointerdown', flap); listen(window, 'keydown', ev => { if (ev.key === ' ' || ev.key === 'ArrowUp') flap(ev); });
    cue(T.w); gate();
    loop(dt => {
      if (over) return;
      vy += (L.small ? .85 : 1.15) * L.speed * dt; y += vy * dt; if (y > .92) { y = .92; vy = 0; } if (y < .08) { y = .08; vy = 0; }
      px -= dt * .21 * L.speed; flyer.style.top = y * 100 + '%'; pillar.style.left = px * 100 + '%';
      if (!judged && px <= X) {
        judged = true; const k = Math.min(K - 1, y * K | 0), g = pillar.children[k * 2];
        if (opts[k] === T.w) { g.classList.add('good'); say(T.w); if (!T.yes()) { over = true; return later(() => T.end(), 700); } later(() => cue(T.w), 500); }
        else { g.classList.add('bad'); shake(flyer); T.no(); }
      }
      if (judged && px < X - .3) gate();
    });
  }
});

// Xếp ô chữ: từ đầu nằm ngang, các từ sau cắt qua từ đã có. Thử nhiều lần, giữ cách xếp được nhiều từ nhất.
function crossword(words, most) {
  const list = [...new Set(words.filter(w => /^[a-z]{3,8}$/.test(w)))]; let best = [];
  for (let t = 0; t < 60 && best.length < Math.min(most, list.length); t++) {
    const ws = shuffle(list), grid = new Map(), put = [], key = (x, y) => `${x},${y}`;
    const at = (q, j) => [q.x + (q.d ? 0 : j), q.y + (q.d ? j : 0)];
    const fits = q => {
      let cross = 0; const [bx, by] = at(q, -1), [ax, ay] = at(q, q.w.length);
      if (grid.has(key(bx, by)) || grid.has(key(ax, ay))) return false;
      for (let j = 0; j < q.w.length; j++) {
        const [x, y] = at(q, j), g = grid.get(key(x, y));
        if (g) { if (g.ch !== q.w[j] || g[q.d]) return false; cross++; continue; }
        const side = q.d ? [[x - 1, y], [x + 1, y]] : [[x, y - 1], [x, y + 1]];
        if (side.some(([sx, sy]) => grid.has(key(sx, sy)))) return false;
      }
      return cross > 0;
    };
    const place = q => { put.push(q); for (let j = 0; j < q.w.length; j++) { const [x, y] = at(q, j), k = key(x, y), g = grid.get(k) || { ch: q.w[j] }; g[q.d] = true; grid.set(k, g); } };
    place({ w: ws[0], x: 0, y: 0, d: 0 });
    for (const w of ws.slice(1)) {
      if (put.length >= most) break;
      const opts = [];
      for (const q of put) for (let i = 0; i < q.w.length; i++) for (let j = 0; j < w.length; j++) if (q.w[i] === w[j]) { const [cx, cy] = at(q, i), d = 1 - q.d, z = { w, d, x: d ? cx : cx - j, y: d ? cy - j : cy }; if (fits(z)) opts.push(z); }
      if (!opts.length) continue;
      const z = any(opts), xs = [...put, z].flatMap(q => [q.x, q.x + (q.d ? 0 : q.w.length - 1)]), ys = [...put, z].flatMap(q => [q.y, q.y + (q.d ? q.w.length - 1 : 0)]);
      if (Math.max(...xs) - Math.min(...xs) < 9 && Math.max(...ys) - Math.min(...ys) < 9) place(z);
    }
    if (put.length > best.length) best = put;
  }
  return best;
}
