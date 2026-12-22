// Các trò chơi phản xạ, trí nhớ và chữ cái. Mỗi trò nhận (L, stage, hud); L là bài học do lessons.js tạo.

/* ---------- Phần dùng chung ---------- */
const word = (w, cls = 'wd') => `<b class="${cls}" lang="en" style="--n:${nlen(w).toFixed(2)}">${w}</b>`;
const face = (w, L) => L.opt === 'txt' ? word(w) : pic(w);
const any = a => a[Math.random() * a.length | 0];
const choices = (w, names, k) => shuffle([w, ...shuffle(names.filter(x => x !== w)).slice(0, k - 1)]);

// Danh sách câu hỏi: đủ mọi từ trước, không lặp liền nhau.
function goals(words, n) {
  const out = [];
  while (out.length < n) { const a = shuffle(words.map(w => w[0])); if (a.length > 1 && a[0] === out[out.length - 1]) a.push(a.shift()); out.push(...a); }
  return out.slice(0, n);
}

// Đếm lượt đúng, sai và chấm sao.
function track(L, hud, n = L.n) {
  const list = goals(L.words, n); let i = 0, slips = 0, missed = false;
  hud.steps(n); hud.at(0);
  return {
    n, list, get i() { return i; }, get w() { return list[i]; }, get slips() { return slips; },
    no(el) { if (!missed && list[i]) mark(list[i], false); missed = true; slips++; buzz(); if (el) shake(el); },
    yes() { if (!missed) mark(list[i], true); missed = false; ding(); i++; hud.at(i); return i < n; },
    end(msg, cap = 3) { hud.finish(Math.min(cap, slips <= n * .15 ? 3 : slips <= n * .5 ? 2 : 1), msg || (slips ? `Bé làm đúng ${n} câu, có ${slips} lần chọn lại.` : `Bé làm đúng cả ${n} câu, không nhầm lần nào!`)); }
  };
}

// Bảng đề bài: nghe, nhìn hình, đọc chữ hoặc đọc nghĩa.
function cueBar(stage, L) {
  const heard = L.cue === 'snd' || L.cue === 'both';
  $('.prompt', stage).innerHTML = `<span class="board"></span><button class="btn teal" id="say">${icon('sound')}${heard ? 'Nghe lại' : 'Gợi ý'}</button>${L.cue === 'snd' ? `<button class="btn plain" id="hint">${L.small || L.opt === 'txt' ? 'Xem hình' : 'Xem chữ'}</button>` : ''}`;
  const board = $('.board', stage); let w, before = '';
  const put = kind => { board.hidden = false; board.innerHTML = before + { both: () => `<i>${pic(w)}</i>${word(w, '')}`, txt: () => word(w, ''), pic: () => `<i>${pic(w)}</i>`, vi: () => `<b>${WORD[w][1]}</b>` }[kind](); };
  const reveal = () => put(L.small || L.opt === 'txt' ? 'pic' : 'txt');
  $('#say').onclick = () => say(w);
  if ($('#hint')) $('#hint').onclick = () => { reveal(); say(w); };
  return (x, pre = '') => {
    w = x; before = pre;
    if (L.cue !== 'snd') put(L.cue); else if (noVoice()) reveal(); else { board.hidden = !pre; board.innerHTML = pre; }
    if (heard) later(() => w === x && say(x), 350);
  };
}

// Điều khiển bốn hướng: phím mũi tên, vuốt, hoặc nút bấm. Trả về hàm tắt điều khiển.
function steer(stage, cb) {
  const el = document.createElement('div'), off = new AbortController(), on = (z, ev, f) => z.addEventListener(ev, f, { signal: off.signal }); el.className = 'dpad'; onLeave(() => off.abort());
  el.innerHTML = [['u', 'Lên'], ['l', 'Trái'], ['r', 'Phải'], ['d', 'Xuống']].map(([k, t]) => `<button class="k${k}" data-k="${k}" aria-label="${t}">${icon('next')}</button>`).join('');
  stage.append(el);
  el.onpointerdown = ev => { const b = ev.target.closest('button'); if (b) { ev.preventDefault(); cb(b.dataset.k); } };
  el.onclick = ev => { const b = ev.target.closest('button'); if (b && ev.detail === 0) cb(b.dataset.k); };
  on(window, 'keydown', ev => { const k = { ArrowUp: 'u', ArrowDown: 'd', ArrowLeft: 'l', ArrowRight: 'r' }[ev.key]; if (k) { ev.preventDefault(); cb(k); } });
  let s = null; const zone = $('.swipe', stage);
  on(zone, 'pointerdown', ev => { s = [ev.clientX, ev.clientY]; });
  on(zone, 'pointermove', ev => {
    if (!s) return; const x = ev.clientX - s[0], y = ev.clientY - s[1];
    if (Math.max(Math.abs(x), Math.abs(y)) < 26) return;
    cb(Math.abs(x) > Math.abs(y) ? (x > 0 ? 'r' : 'l') : (y > 0 ? 'd' : 'u')); s = null;
  });
  on(window, 'pointerup', () => { s = null; });
  return () => off.abort();
}
const DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const PROMPT = '<div class="prompt"></div>';
const ask = L => `<button class="clue" id="clue">${pic('b:' + L.w)}<span>${WORD[L.w][1]}</span>${icon('sound')}</button>`;

/* ---------- Các trò chơi ---------- */
Object.assign(PLAY, {
  /* Nghe, đọc rồi chọc đúng bong bóng */
  pop(L, stage, hud) {
    const T = track(L, hud); let lock = false, balls = [], time = 0;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field"></div>`;
    const field = $('.field', stage), cue = cueBar(stage, L);
    const round = () => {
      lock = false; cue(T.w);
      field.innerHTML = choices(T.w, L.names, L.lv.pop).map(o => `<button class="ball" data-w="${o}" aria-label="${o}">${face(o, L)}</button>`).join('');
      balls = $$('.ball', field).map((el, n) => ({ el, n, y: .25 + (n * .37 + Math.random() * .12) % .7, v: (.07 + Math.random() * .035) * L.speed, ph: Math.random() * 6 }));
      balls.forEach(b => b.el.onclick = () => {
        if (lock) return;
        if (b.el.dataset.w !== T.w) return T.no(b.el.firstElementChild);
        lock = true; b.el.classList.add('pop'); say(T.w); const more = T.yes();
        later(() => more ? round() : T.end(), 900);
      });
    };
    round();
    loop(dt => {
      time += dt; const W = field.clientWidth, H = field.clientHeight;
      balls.forEach(b => {
        const s = b.el.offsetWidth;
        if (calm) b.y = .4 + (b.n % 2 ? .14 : -.14); else if (!lock) b.y -= b.v * dt;
        if (b.y * H < -s) b.y = 1.02;
        b.el.style.transform = `translate(${Math.max(2, Math.min(W - s - 2, (b.n + .5) / balls.length * W - s / 2 + (calm ? 0 : Math.sin(time * 1.3 + b.ph) * W * .015)))}px,${b.y * H}px)`;
      });
    });
  },

  /* Hứng đúng món đang rơi */
  catch(L, stage, hud) {
    const T = track(L, hud); let x = .5, aim = .5, dir = 0, wait = .3, items = [], dry = 0, over = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field drag"><div class="runner">${pic('a:rim', 'basket')}${pic('moo')}</div></div>`;
    const field = $('.field', stage), run = $('.runner', stage), cue = cueBar(stage, L);
    const move = ev => { const r = field.getBoundingClientRect(); aim = (ev.clientX - r.left) / r.width; };
    listen(field, 'pointerdown', ev => { try { field.setPointerCapture(ev.pointerId); } catch (_) {} move(ev); });
    listen(field, 'pointermove', move);
    const keys = { ArrowLeft: -1, ArrowRight: 1 };
    listen(window, 'keydown', ev => { if (keys[ev.key]) { dir = keys[ev.key]; ev.preventDefault(); } });
    listen(window, 'keyup', ev => { if (keys[ev.key] === dir) dir = 0; });
    cue(T.w);
    loop(dt => {
      if (over) return;
      const W = field.clientWidth, H = field.clientHeight, rw = run.offsetWidth, half = rw / 2 / W, rim = H - run.offsetHeight;
      if (dir) aim = x + dir * .12;
      aim = Math.max(half, Math.min(1 - half, aim)); x += (aim - x) * Math.min(1, dt * 12);
      run.style.transform = `translateX(${x * W - rw / 2}px)`;
      if ((wait -= dt) <= 0) {
        wait = 1.2 / L.speed; const good = dry >= 2 || Math.random() < .42; dry = good ? 0 : dry + 1;
        const w = good ? T.w : any(L.names.filter(q => q !== T.w)), el = document.createElement('div');
        el.className = 'drop ' + (L.opt === 'txt' ? 'chip' : ''); el.innerHTML = face(w, L); field.append(el);
        items.push({ w, el, x: .12 + Math.random() * .76, y: -80, v: (.19 + T.i * .008) * L.speed });
      }
      items = items.filter(it => {
        if (over) return true;
        it.y += it.v * H * dt;
        const s = it.el.offsetWidth, cx = it.x * W, foot = it.y + it.el.offsetHeight;
        it.el.style.transform = `translate(${cx - s / 2}px,${it.y}px)`;
        if (foot > rim + 8 && foot < rim + 46 && Math.abs(cx - x * W) < rw * .58) {
          it.el.remove();
          if (it.w !== T.w) { T.no($('.basket', run)); return false; }
          say(it.w); dry = 1;
          if (T.yes()) cue(T.w); else { over = true; later(() => T.end(), 900); }
          return false;
        }
        if (it.y > H) { it.el.remove(); return false; }
        return true;
      });
    });
  },

  /* Ghép hình với bóng đen */
  shadow(L, stage, hud) {
    const boards = [goals(L.words, 4), goals(L.words, 8).slice(4)].map(b => [...new Set(b)]);
    hud.steps(boards.flat().length); let b = 0, done = 0, slips = 0, held = null;
    const round = () => {
      const set = boards[b]; let left = set.length; held = null;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="shade"><div class="opts four">${shuffle(set).map(w => `<button class="dark" data-w="${w}" aria-label="Bóng đen">${pic('b:' + w)}</button>`).join('')}</div><p class="board">Chạm một hình, rồi chạm bóng của nó</p><div class="opts four">${shuffle(set).map(w => `<button class="lite" data-w="${w}" aria-label="${w}">${pic('b:' + w)}</button>`).join('')}</div></div>`;
      $$('.lite', stage).forEach(x => x.onclick = () => { $$('.lite', stage).forEach(y => y.classList.toggle('held', y === x)); held = x; say(x.dataset.w); });
      $$('.dark', stage).forEach(x => x.onclick = () => {
        if (!held || x.disabled) return;
        if (held.dataset.w !== x.dataset.w) { slips++; buzz(); shake(x); mark(held.dataset.w, false); return; }
        x.classList.add('lit'); x.disabled = held.disabled = true; held.classList.remove('held'); held = null; ding(); mark(x.dataset.w, true); say(x.dataset.w); hud.at(++done);
        if (!--left) later(() => ++b < boards.length ? round() : hud.finish(slips < 2 ? 3 : slips < 5 ? 2 : 1, `Bé tìm đúng ${done} cái bóng.`), 1100);
      });
    };
    round();
  },

  /* Trốn tìm trong hang */
  mole(L, stage, hud) {
    const T = track(L, hud); let time = 0, wait = .5, dry = 0, lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="holes">${'<button class="hole" aria-label="Hang trống"><span class="up"></span><i></i></button>'.repeat(6)}</div>`;
    const cue = cueBar(stage, L), els = $$('.hole', stage), st = els.map(() => ({ w: null, until: -1 }));
    const hide = k => { st[k].w = null; st[k].until = time; els[k].classList.remove('out'); els[k].setAttribute('aria-label', 'Hang trống'); };
    cue(T.w);
    els.forEach((el, k) => el.onclick = () => {
      const w = st[k].w; if (!w || lock) return;
      if (w !== T.w) return T.no($('.up', el));
      lock = true; say(w); el.classList.add('hit'); const more = T.yes();
      later(() => { el.classList.remove('hit'); st.forEach((_, j) => hide(j)); if (!more) return T.end(); cue(T.w); lock = false; wait = .5; }, 800);
    });
    loop(dt => {
      time += dt; if (lock) return;
      st.forEach((s, k) => { if (s.w && time > s.until) hide(k); });
      if ((wait -= dt) > 0) return;
      wait = .85 / L.speed;
      const free = st.map((_, k) => k).filter(k => !st[k].w && time > st[k].until + .35); if (!free.length) return;
      const good = !st.some(s => s.w === T.w) && (dry >= 2 || Math.random() < .4); dry = good ? 0 : dry + 1;
      const k = any(free), w = good ? T.w : any(L.names.filter(x => x !== T.w));
      $('.up', els[k]).innerHTML = face(w, L); st[k] = { w, until: time + 2.7 / L.speed }; els[k].classList.add('out'); els[k].setAttribute('aria-label', w);
    });
  },

  /* Chạy ba làn, chui qua đúng cổng */
  run(L, stage, hud) {
    const T = track(L, hud); let lane = 1, gate = null, over = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field road"><div class="moving"></div><div class="runner lane">${pic('moo')}</div></div>`;
    const field = $('.field', stage), run = $('.runner', stage), cue = cueBar(stage, L); cue(T.w);
    const put = () => { run.style.transform = `translateX(${lane * 100}%)`; }; put();
    const go = n => { lane = Math.max(0, Math.min(2, n)); put(); };
    listen(field, 'pointerdown', ev => { const r = field.getBoundingClientRect(); go((ev.clientX - r.left) / r.width * 3 | 0); });
    listen(window, 'keydown', ev => { if (ev.key === 'ArrowLeft') go(lane - 1); if (ev.key === 'ArrowRight') go(lane + 1); });
    loop(dt => {
      if (over) return;
      const H = field.clientHeight;
      if (!gate) {
        const o = choices(T.w, L.names, 3), el = document.createElement('div');
        el.className = 'gate'; el.innerHTML = o.map(w => `<span>${face(w, L)}</span>`).join(''); field.append(el); gate = { o, el, y: -130, done: false };
      }
      gate.y += H * .27 * L.speed * dt * (gate.done ? 1.8 : 1); gate.el.style.transform = `translateY(${gate.y}px)`;
      if (!gate.done && gate.y + gate.el.offsetHeight > H - run.offsetHeight * .75) {
        gate.done = true; const span = gate.el.children[lane];
        if (gate.o[lane] === T.w) { span.classList.add('good'); say(T.w); if (T.yes()) cue(T.w); else { over = true; later(() => T.end(), 900); } }
        else { span.classList.add('wrong'); T.no(run.firstElementChild); }
      }
      if (gate.y > H) { gate.el.remove(); gate = null; }
    });
  },

  /* Dắt Moo qua mê cung hàng rào */
  maze(L, stage, hud) {
    const T = track(L, hud, 6), C = L.small ? 5 : L.lv.id === 'a5' ? 6 : 7; let busy = false, release = null;
    const build = () => {
      for (let tries = 0; ; tries++) {
        const link = Array.from({ length: C * C }, () => new Set()), seen = new Set([0]), live = [0];
        while (live.length) {
          const at = Math.random() < .55 ? live.length - 1 : Math.random() * live.length | 0, c0 = live[at];
          const next = Object.values(DIR).map(([x, y]) => [c0 % C + x, (c0 / C | 0) + y]).filter(([x, y]) => x >= 0 && y >= 0 && x < C && y < C).map(([x, y]) => y * C + x).filter(n => !seen.has(n));
          if (!next.length) { live.splice(at, 1); continue; }
          const n = any(next); link[c0].add(n); link[n].add(c0); seen.add(n); live.push(n);
        }
        const ends = link.map((s, i) => i).filter(i => i && link[i].size === 1);
        if (ends.length >= 4 || tries > 300) return { link, ends: shuffle(ends) };
      }
    };
    const round = () => {
      const { link, ends } = build(); let pos = 0;
      const want = [...new Set(T.list.slice(T.i, T.i + 3))], set = [...want, ...shuffle(L.names.filter(x => !want.includes(x)))].slice(0, Math.min(4, ends.length));
      const item = new Map(set.map((w, i) => [ends[i], w])), P = 100 / C, stopAt = T.i + 3;
      let walls = ''; for (let i = 0; i < C * C; i++) { const x = i % C * 10, y = (i / C | 0) * 10; if (i % C < C - 1 && !link[i].has(i + 1)) walls += `M${x + 10} ${y}v10`; if (i < C * (C - 1) && !link[i].has(i + C)) walls += `M${x} ${y + 10}h10`; }
      stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="maze swipe"><svg viewBox="-1 -1 ${C * 10 + 2} ${C * 10 + 2}"><rect x="-1" y="-1" width="${C * 10 + 2}" height="${C * 10 + 2}" rx="2" fill="#ffe9b0"/><path d="M0 0H${C * 10}V${C * 10}H0Z${walls}" fill="none" stroke="#37802a" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M0 0H${C * 10}V${C * 10}H0Z${walls}" fill="none" stroke="#6fc042" stroke-width=".8" stroke-linecap="round" stroke-dasharray=".1 1.6"/></svg>
        ${[...item].map(([i, w]) => `<span class="cell" data-i="${i}" style="left:${i % C * P}%;top:${(i / C | 0) * P}%;width:${P}%">${face(w, L)}</span>`).join('')}<span class="cell me" style="width:${P}%">${pic('moo')}</span></div>`;
      const me = $('.me', stage), cue = cueBar(stage, L); cue(T.w);
      const place = () => { me.style.transform = `translate(${pos % C * 100}%,${(pos / C | 0) * 100}%)`; }; place();
      const walk = k => {
        if (busy) return; const [x, y] = DIR[k], to = pos + x + y * C;
        if (!link[pos].has(to)) return;
        busy = true; let from = pos; pos = to; place();
        const on = () => {
          const w = item.get(pos);
          if (w) {
            busy = false;
            if (w !== T.w) return T.no($(`[data-i="${pos}"]`, stage));
            say(w); $(`[data-i="${pos}"]`, stage).classList.add('good');
            const more = T.yes(); if (!more) { busy = true; later(() => T.end(), 900); } else if (T.i >= stopAt) { busy = true; later(() => { busy = false; round(); }, 900); } else cue(T.w);
            return;
          }
          const ways = [...link[pos]].filter(n => n !== from);
          if (ways.length === 1) { from = pos; pos = ways[0]; place(); later(on, 110); } else busy = false;
        };
        later(on, 110);
      };
      release?.(); release = steer(stage, walk);
    };
    round();
  },

  /* Câu cá */
  fish(L, stage, hud) {
    const T = track(L, hud); let x = .5, aim = .5, hook = null, drop = false, fish = [], over = false, wait = 0;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field drag pond"><div class="water"></div><div class="boat">${pic('moo')}${pic('boat:row')}</div><div class="cord"><i></i></div></div>`;
    const field = $('.field', stage), boat = $('.boat', stage), line = $('.cord', stage), cue = cueBar(stage, L); cue(T.w);
    const move = ev => { if (hook) return; const r = field.getBoundingClientRect(); aim = (ev.clientX - r.left) / r.width; };
    listen(field, 'pointermove', move); listen(field, 'pointerdown', move); listen(field, 'pointerup', ev => { move(ev); drop = true; });
    listen(window, 'keydown', ev => { if (ev.key === 'ArrowLeft') aim -= .09; else if (ev.key === 'ArrowRight') aim += .09; else if (ev.key === ' ' || ev.key === 'ArrowDown') drop = true; else return; ev.preventDefault(); });
    const COLORS = ['#ff7d86', '#ffb52b', '#8a7ca0', '#4fae9a'];
    loop(dt => {
      if (over) return;
      const W = field.clientWidth, H = field.clientHeight, top = H * .25;
      aim = Math.max(.1, Math.min(.9, aim)); x += (aim - x) * Math.min(1, dt * 9);
      boat.style.transform = `translateX(${x * W - boat.offsetWidth / 2}px)`;
      if ((wait -= dt) <= 0 && fish.length < (W > 600 ? 7 : 5)) {
        wait = .8 / L.speed; const row = [0, 1, 2].sort((a, b) => fish.filter(f => f.row === a).length - fish.filter(f => f.row === b).length)[0];
        const w = fish.some(f => f.w === T.w) ? any(L.names) : T.w, dir = row % 2 ? -1 : 1, el = document.createElement('div');
        el.className = 'swim'; el.innerHTML = `<svg viewBox="0 0 130 80" style="transform:scaleX(${dir})">${p('M24 40L2 12Q10 40 2 68Z', '#00000033')}${p('M26 40L4 14Q12 40 4 66Z', any(COLORS))}${e(74, 40, 54, 37, any(COLORS))}${e(72, 40, 42, 31, '#fffaf0')}${c(119, 32, 3.6, '#24303a')}</svg><span>${face(w, L)}</span>`; field.append(el);
        fish.push({ w, el, row, dir, x: dir > 0 ? -140 : W + 20, v: (55 + Math.random() * 35) * L.speed * (W > 600 ? 1.5 : 1) });
      }
      if (drop && !hook && Math.abs(aim - x) * W < 8) hook = { y: top, way: 1, got: null };
      drop = drop && !hook;
      if (hook) {
        hook.y += hook.way * (hook.way > 0 ? 1 : 1.5) * H * .95 * dt;
        if (hook.y > H - 12) hook.way = -1;
      }
      const hx = x * W; line.style.transform = `translate(${hx}px,${top - 18}px)`; line.style.height = `${hook ? hook.y - top + 18 : 18}px`;
      fish = fish.filter(f => {
        const w = f.el.offsetWidth, h = f.el.offsetHeight, y = top + 14 + f.row * (H - top - h - 20) / 2;
        if (hook && hook.got === f) { f.el.style.transform = `translate(${hx - w / 2}px,${hook.y}px)`; return true; }
        f.x += f.dir * f.v * dt; f.el.style.transform = `translate(${f.x}px,${y}px)`;
        if (hook && hook.way > 0 && Math.abs(f.x + w / 2 - hx) < w * .46 && hook.y > y + 4 && hook.y < y + h) {
          hook.way = -1;
          if (f.w === T.w) { hook.got = f; say(f.w); } else T.no(f.el.firstElementChild);
        }
        if (f.dir > 0 ? f.x > W + 10 : f.x < -w - 10) { f.el.remove(); return false; }
        return true;
      });
      if (hook && hook.way < 0 && hook.y <= top) {
        const g = hook.got; hook = null;
        if (g) { g.el.remove(); fish = fish.filter(f => f !== g); if (T.yes()) { cue(T.w); wait = 0; } else { over = true; later(() => T.end(`Bé câu đúng ${T.n} con cá, câu nhầm ${T.slips} lần.`), 500); } }
      }
    });
  },

  /* Nhớ chuỗi đèn lồng */
  simon(L, stage, hud) {
    const lens = L.small ? [2, 2, 3, 3] : L.lv.id === 'a5' ? [2, 3, 4, 5] : [3, 4, 5, 6]; let r = 0, slips = 0;
    hud.steps(lens.length);
    const set = goals(L.words, 4);
    stage.innerHTML = `${scene('night', [], 'bg')}<div class="prompt"><span class="board">Nghe và nhớ nhé</span><button class="btn teal" id="replay">${icon('again')}Nghe lại</button></div><div class="lamps">${set.map(w => `<button class="lamp" data-w="${w}" aria-label="${w}">${L.lv.id === 'a7' ? word(w) : pic(w)}</button>`).join('')}</div>`;
    const els = $$('.lamp', stage), board = $('.board', stage); let seq = [], k = 0, lock = true;
    const flash = (el, ms = 620) => { el.classList.add('glowing'); later(() => el.classList.remove('glowing'), ms); };
    const play = async () => {
      lock = true; k = 0; board.textContent = 'Nghe và nhớ nhé'; await wait(500);
      for (const n of seq) { els[n].classList.add('glowing'); await Promise.all([heard(set[n]), wait(620)]); els[n].classList.remove('glowing'); await wait(260 / L.speed); }
      lock = false; board.textContent = `Đến lượt bé: ${seq.length} chiếc đèn`;
    };
    const round = () => { hud.at(r); seq = []; while (seq.length < lens[r]) { const n = Math.random() * 4 | 0; if (n !== seq[seq.length - 1]) seq.push(n); } play(); };
    $('#replay').onclick = () => { if (!lock) play(); };
    els.forEach((el, n) => el.onclick = () => {
      if (lock) return; flash(el, 300); say(set[n]);
      if (n !== seq[k]) { slips++; lock = true; buzz(); shake(el); mark(set[seq[k]], false); later(play, 900); return; }
      if (++k < seq.length) return;
      lock = true; ding(); [...new Set(seq)].forEach(i => mark(set[i], true));
      later(() => { if (++r < lens.length) round(); else hud.finish(slips < 2 ? 3 : slips < 4 ? 2 : 1, `Bé nhớ được chuỗi ${lens[lens.length - 1]} từ.`); }, 900);
    });
    round();
  },

  /* Ná cao su */
  sling(L, stage, hud) {
    const T = track(L, hud); let cans = [], shot = null, from = null, to = null, time = 0, lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field aim"><svg class="sling" viewBox="0 0 100 100" aria-hidden="true">${l('M50 98V62M50 64Q24 54 22 22M50 64Q76 54 78 22', '#5b341b', 13)}${l('M50 98V62M50 64Q24 54 22 22M50 64Q76 54 78 22', '#8a5a34', 8)}<path class="band" fill="none" stroke="#d63a1f" stroke-width="5" stroke-linecap="round"/></svg><div class="dots">${'<i></i>'.repeat(9)}</div><div class="stone">${pic('a:mango')}</div></div>`;
    const field = $('.field', stage), stone = $('.stone', stage), dots = $$('.dots i', stage), band = $('.band', stage), cue = cueBar(stage, L), G = 900;
    const home = () => [field.clientWidth / 2, field.clientHeight - 92];
    const round = () => {
      cans.forEach(q => q.el.remove()); lock = false; cue(T.w);
      cans = choices(T.w, L.names, L.small ? 3 : 4).map((w, i, a) => { const el = document.createElement('div'); el.className = 'can'; el.innerHTML = face(w, L); field.append(el); return { w, el, i, k: a.length, ph: Math.random() * 6 }; });
    };
    const at = ev => { const r = field.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
    // Kéo rồi thả để bắn như ná thật; chạm nhanh thì bắn thẳng tới chỗ chạm.
    const speedOf = () => {
      const [hx, hy] = home(), dx = to[0] - from[0], dy = to[1] - from[1];
      if (Math.hypot(dx, dy) < 18) { const t = .5; return [(to[0] - hx) / t, (to[1] - hy) / t - G * t / 2]; }
      const f = Math.min(1, 150 / Math.hypot(dx, dy)); return [-dx * f * 8.5, -dy * f * 8.5];
    };
    listen(field, 'pointerdown', ev => { if (shot || lock) return; from = to = at(ev); try { field.setPointerCapture(ev.pointerId); } catch (_) {} });
    listen(field, 'pointermove', ev => { if (from) to = at(ev); });
    listen(field, 'pointerup', ev => { if (!from) return; to = at(ev); const [vx, vy] = speedOf(), [x, y] = home(); const tap = Math.hypot(to[0] - from[0], to[1] - from[1]) < 18; shot = { x, y, vx, vy, aim: tap && cans.find(q => Math.hypot(q.x - to[0], q.y - to[1]) < q.el.offsetWidth * .6) }; from = null; beep([[300, 0, .09], [420, .05, .08]]); });
    listen(field, 'pointercancel', () => { from = null; });
    round();
    loop(dt => {
      time += dt; const W = field.clientWidth, H = field.clientHeight, [hx, hy] = home();
      cans.forEach(q => { const s = q.el.offsetWidth; q.x = (q.i + .5) / q.k * W + (calm ? 0 : Math.sin(time * .9 * L.speed + q.ph) * (W / q.k - s) * .4); q.y = H * (q.i % 2 ? .3 : .12) + s / 2; if (!q.down) q.el.style.transform = `translate(${q.x - s / 2}px,${q.y - s / 2}px)`; });
      let sx = hx, sy = hy; const pull = from && Math.hypot(to[0] - from[0], to[1] - from[1]) >= 18;
      if (pull) { const dx = to[0] - from[0], dy = to[1] - from[1], f = Math.min(1, 60 / Math.hypot(dx, dy)); sx += dx * f; sy += dy * f; }
      dots.forEach((d, i) => { d.hidden = !pull; if (pull) { const [vx, vy] = speedOf(), t = (i + 1) * .065; d.style.transform = `translate(${hx + vx * t}px,${hy + vy * t + G * t * t / 2}px)`; } });
      if (shot) {
        shot.vy += G * dt; shot.x += shot.vx * dt; shot.y += shot.vy * dt; sx = shot.x; sy = shot.y;
        const q = !lock && cans.find(z => (!shot.aim || z === shot.aim) && Math.hypot(z.x - sx, z.y - sy) < z.el.offsetWidth * .5 + 16);
        if (q) {
          shot = null;
          if (q.w === T.w) { lock = true; q.down = true; q.el.classList.add('down'); say(q.w); const more = T.yes(); later(() => more ? round() : T.end(), 950); }
          else T.no(q.el.firstElementChild);
        } else if (sy > H + 60 || sx < -80 || sx > W + 80) shot = null;
      }
      stone.style.transform = `translate(${sx - 24}px,${sy - 24}px)`;
      const bx = 50 + (shot ? 0 : sx - hx) * 100 / 110, by = 22 + (shot ? 0 : sy - hy) * 100 / 110;
      band.setAttribute('d', `M22 22L${bx} ${by + 6}L78 22`);
    });
  },

  /* Ếch nhảy lá sen theo từng chữ cái */
  frog(L, stage, hud) {
    const T = track(L, hud, L.small ? 3 : L.lv.id === 'a5' ? 4 : 5);
    const round = () => {
      const w = T.w, ghost = L.lv.ghost; let k = 0, lock = false;
      const rows = [...w].map(ch => shuffle([ch, ...shuffle([...'abcdefghiklmnoprstuwy'].map(x => ch < 'a' ? x.toUpperCase() : x).filter(x => x !== ch)).slice(0, 2)]));
      stage.innerHTML = `${scene('river', [], 'bg')}<div class="prompt">${ask({ w })}</div><p class="letters" lang="en">${[...w].map(x => `<span>${ghost ? x : ''}</span>`).join('')}</p><div class="field lake"><div class="rows"><div class="padrow"><span class="lily shore"></span></div>${rows.map((r, i) => `<div class="padrow" data-r="${i}">${r.map(x => `<button class="lily" lang="en">${x}</button>`).join('')}</div>`).join('')}<div class="padrow"><span class="lily shore far"></span></div><div class="hop">${pic('e:🐸')}</div></div></div>`;
      const box = $('.rows', stage), hop = $('.hop', stage), slots = $$('.letters span', stage);
      const RH = $('.padrow', stage).offsetHeight;
      const seat = el => { const a = el.getBoundingClientRect(), b = box.getBoundingClientRect(); hop.style.transform = `translate(${a.left - b.left + a.width / 2 - hop.offsetWidth / 2}px,${-((b.bottom - a.bottom) + a.height * .34)}px)`; };
      seat($('.shore', stage)); $('#clue').onclick = () => say(w); later(() => say(w), 350);
      const view = () => { box.style.transform = `translateY(${k * RH}px)`; $$('.padrow', stage).forEach(r => r.classList.toggle('now', +r.dataset.r === k)); }; view();
      $$('.lily:not(.shore)', stage).forEach(b => b.onclick = () => {
        if (lock || +b.parentElement.dataset.r !== k) return;
        if (b.textContent !== w[k]) { b.classList.add('sunk'); b.disabled = true; return T.no(slots[k]); }
        seat(b); slots[k].textContent = w[k]; slots[k].classList.add('on'); beep([[440 + k * 60, 0, .15]]); k++; view();
        if (k < w.length) return;
        lock = true; say(w); later(() => seat($('.far', stage)), 450); const more = T.yes(); later(() => more ? round() : T.end(`Bé giúp ếch qua sông bằng ${T.n} từ.`), 1400);
      });
      keyer = ev => { const b = $$('.now .lily', stage).find(x => !x.disabled && x.textContent.toLowerCase() === ev.key.toLowerCase()); if (b) b.click(); };
    };
    let keyer; listen(window, 'keydown', ev => { if (/^[a-z]$/i.test(ev.key) && !ev.ctrlKey && !ev.metaKey) keyer(ev); });
    round();
  },

  /* Rồng rắn lên mây: ăn chữ cái theo thứ tự */
  snake(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 4 : 3), ghost = L.small || (L.lv.id === 'a5' && L.hard < .5); let tick = 0, go = null, dir = 'r', body = [], food = [], k = 0, lock = false;
    stage.innerHTML = `${scene('space', [], 'bg')}<div class="prompt"></div><p class="letters" lang="en"></p><div class="grid swipe"></div>`;
    const grid = $('.grid', stage), wide = stage.clientWidth > 640, C = wide ? 15 : 10, R = wide ? 8 : 10;
    grid.style.setProperty('--c', C); grid.style.setProperty('--r', R);
    const free = () => { let q; do q = [Math.random() * C | 0, Math.random() * R | 0]; while ([...body, ...food].some(z => z.x === q[0] && z.y === q[1]) || (Math.abs(q[0] - body[0].x) < 3 && Math.abs(q[1] - body[0].y) < 2)); return { x: q[0], y: q[1] }; };
    const cell = (q, cls, html = '') => `<span class="${cls}" style="left:${q.x / C * 100}%;top:${q.y / R * 100}%">${html}</span>`;
    const draw = () => { grid.innerHTML = food.map(f => cell(f, 'bite' + (f.bad ? ' bad' : ''), f.ch)).join('') + body.map((b, i) => cell(b, i ? 'seg' : 'seg head', i ? (b.ch || '') : pic('e:🐲'))).reverse().join(''); };
    const round = () => {
      const w = T.w; k = 0; go = null; dir = 'r'; lock = false; food = []; const y = R / 2 | 0; body = [2, 1, 0].map(x => ({ x, y }));
      for (const ch of [...w, ...shuffle([...'abdeghikmnoprstu'].filter(x => !w.toLowerCase().includes(x))).slice(0, L.small ? 0 : 2)]) food.push({ ...free(), ch });
      $('.prompt', stage).innerHTML = ask({ w }); $('#clue').onclick = () => say(w);
      $('.letters', stage).innerHTML = [...w].map(x => `<span>${ghost ? x : ''}</span>`).join(''); later(() => say(w), 350); draw();
    };
    const opp = { u: 'd', d: 'u', l: 'r', r: 'l' };
    steer(stage, d => { if (d !== opp[dir]) go = d; else if (!go) go = dir; });
    round();
    loop(dt => {
      if (!go || lock) return; if ((tick += dt) < (L.small ? .34 : .27 / Math.min(1.5, L.speed))) return; tick = 0;
      dir = go; const [dx, dy] = DIR[dir], h = { x: (body[0].x + dx + C) % C, y: (body[0].y + dy + R) % R }, f = food.find(z => z.x === h.x && z.y === h.y), w = T.w;
      const chs = body.slice(1).map(b => b.ch); let cells = [h, ...body.map(({ x, y }) => ({ x, y }))];
      if (f && f.ch === w[k]) {
        food = food.filter(z => z !== f); const s = $$('.letters span', stage)[k]; s.textContent = f.ch; s.classList.add('on'); beep([[440 + k * 60, 0, .15]]); k++;
        const eaten = chs.filter(Boolean); body = cells.map((q, i) => i ? { ...q, ch: [...eaten, f.ch][i - 1] } : q);
      } else {
        cells.pop(); body = cells.map((q, i) => i ? { ...q, ch: chs[i - 1] } : q);
        if (f) { T.no($$('.letters span', stage)[k]); Object.assign(f, free()); }
      }
      draw();
      if (k === w.length) { lock = true; say(w); const more = T.yes(); later(() => more ? round() : T.end(`Rồng đã ăn đủ chữ của ${T.n} từ.`), 1400); }
    });
  },

  /* Tìm từ trong bảng chữ */
  search(L, stage, hud) {
    const big = L.lv.id === 'a7', fit = shuffle(L.names.filter(w => w.length <= (big ? 10 : 7))).slice(0, big ? 6 : 4);
    const N = Math.max(big ? 8 : 6, ...fit.map(w => w.length)), dirs = big ? [[1, 0], [0, 1], [1, 1]] : [[1, 0], [0, 1]]; let cells, put;
    do {
      cells = Array(N * N).fill(''); put = [];
      for (const w of fit) for (let t = 0; t < 200; t++) {
        const [dx, dy] = any(dirs), x = Math.random() * (N - dx * (w.length - 1)) | 0, y = Math.random() * (N - dy * (w.length - 1)) | 0, at = [...w].map((_, i) => (y + dy * i) * N + x + dx * i);
        if (at.every((c0, i) => !cells[c0] || cells[c0] === w[i])) { at.forEach((c0, i) => { cells[c0] = w[i]; }); put.push(w); break; }
      }
    } while (put.length < fit.length);
    hud.steps(put.length); let found = 0, slips = 0, start = null;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="hunt"><div class="list">${put.map(w => `<button data-w="${w}" aria-label="Nghe ${w}">${NOW[w] ? `${hasPic(NOW[w]) ? pic('b:' + w) : ''}<span>${clean(NOW[w][1])}</span>` : pic(w)}${big ? '' : `<b lang="en">${w}</b>`}</button>`).join('')}</div><div class="abc" style="--k:${N}" lang="en">${cells.map((x, i) => `<span data-i="${i}">${x || any([...'abcdefghiklmnoprstuwy'])}</span>`).join('')}</div></div>`;
    const abc = $('.abc', stage), els = $$('.abc span', stage);
    $$('.list button', stage).forEach(b => b.onclick = () => say(b.dataset.w));
    const path = (a, b) => { const ax = a % N, ay = a / N | 0, dx = b % N - ax, dy = (b / N | 0) - ay, n = Math.max(Math.abs(dx), Math.abs(dy)); if (dx && dy && Math.abs(dx) !== Math.abs(dy)) return [a]; return Array.from({ length: n + 1 }, (_, i) => (ay + Math.sign(dy) * i) * N + ax + Math.sign(dx) * i); };
    const idx = ev => { const el = document.elementFromPoint(ev.clientX, ev.clientY)?.closest?.('.abc span'); return el ? +el.dataset.i : null; };
    const paint = at => els.forEach((x, i) => x.classList.toggle('sel', at.includes(i)));
    const test = at => {
      const s = at.map(i => els[i].textContent).join(''), w = [s, [...s].reverse().join('')].find(z => put.includes(z) && !$(`.list [data-w=${z}]`, stage).classList.contains('got'));
      paint([]); if (!w) { if (at.length > 1) { slips++; buzz(); } return; }
      at.forEach(i => els[i].classList.add('got')); $(`.list [data-w=${w}]`, stage).classList.add('got'); ding(); say(w); mark(w, true); hud.at(++found);
      if (found === put.length) later(() => hud.finish(slips <= 2 ? 3 : slips <= 6 ? 2 : 1, `Bé tìm đủ ${found} từ.`), 1100);
    };
    // Kéo từ chữ đầu đến chữ cuối, hoặc chạm chữ đầu rồi chạm chữ cuối.
    let drag = false, last = null;
    listen(abc, 'pointerdown', ev => { const i = idx(ev); if (i === null) return; ev.preventDefault(); if (start !== null && start !== i) { const at = path(start, i); start = null; return test(at); } start = last = i; drag = true; paint([i]); });
    listen(window, 'pointermove', ev => { if (!drag) return; const i = idx(ev); if (i !== null && i !== last) { last = i; paint(path(start, i)); } });
    listen(window, 'pointerup', () => { if (!drag) return; drag = false; if (last !== start) { const at = path(start, last); start = null; test(at); } });
  },

  /* Ai biến mất? */
  gone(L, stage, hud) {
    const T = track(L, hud, 6);
    const round = () => {
      const k = Math.min(L.names.length, (L.small ? 3 : 4) + (T.i / 2 | 0)), set = choices(T.w, L.names, k);
      stage.innerHTML = `${scene('room', [], 'bg')}<div class="prompt"><span class="board">Nhớ các hình này nhé</span></div><div class="stageshow"><div class="items">${set.map(w => `<span>${pic(w)}</span>`).join('')}</div><div class="curtain"><i></i><i></i></div></div><div class="opts" id="ans"></div>`;
      const box = $('.items', stage), cur = $('.curtain', stage), see = 1400 + k * 600 / L.speed;
      later(() => cur.classList.add('shut'), see);
      later(() => { box.innerHTML = shuffle(set.filter(w => w !== T.w)).map(w => `<span>${pic(w)}</span>`).join(''); }, see + 650);
      later(() => {
        cur.classList.remove('shut'); $('.board', stage).textContent = 'Ai biến mất rồi?';
        const out = L.names.filter(w => !set.includes(w)), o = shuffle([T.w, ...shuffle([...set.filter(w => w !== T.w).slice(0, out.length ? 1 : 2), ...out.slice(0, 1)])]);
        $('#ans').innerHTML = o.map(w => `<button data-w="${w}">${L.opt === 'txt' ? word(w) : `${pic(w)}<b lang="en">${w}</b>`}</button>`).join('');
        let lock = false;
        $$('#ans button').forEach(b => b.onclick = () => {
          if (lock) return; say(b.dataset.w);
          if (b.dataset.w !== T.w) { b.disabled = true; return T.no(b); }
          lock = true; b.classList.add('right'); const more = T.yes(); later(() => more ? round() : T.end(), 1000);
        });
      }, see + 1300);
    };
    round();
  },

  /* Đúng hay sai */
  truth(L, stage, hud) {
    const T = track(L, hud);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="judge"><div class="lantern"></div><div class="row"><button class="btn no" id="no">${icon('close')}Sai</button><button class="btn yes" id="yes">${icon('tick')}Đúng</button></div></div>`;
    const card = $('.lantern', stage); let ok = true, lock = false, shown;
    const round = () => {
      lock = false; ok = Math.random() < .5; shown = ok ? T.w : any(L.names.filter(x => x !== T.w));
      card.className = 'lantern'; void card.offsetWidth; card.classList.add('in');
      card.innerHTML = `${L.cue === 'vi' ? `<p class="mean">${WORD[T.w][1]}</p>` : pic(T.w)}<button id="word">${icon('sound')}<b lang="en">${shown}</b></button>`;
      $('#word').onclick = () => say(shown); later(() => say(shown), 350);
    };
    const pick = v => {
      if (lock) return; lock = true;
      if (v === ok) { card.classList.add('up'); const more = T.yes(); later(() => more ? round() : T.end(), 650); }
      else { T.no(card); $('#word b').textContent = T.w; say(T.w); later(() => T.yes() ? round() : T.end(), 1500); }
    };
    $('#yes').onclick = () => pick(true); $('#no').onclick = () => pick(false);
    listen(window, 'keydown', ev => { if (ev.key === 'ArrowLeft') pick(false); if (ev.key === 'ArrowRight') pick(true); });
    round();
  },

  /* Ghép tranh */
  puzzle(L, stage, hud) {
    const g = L.small ? 2 : 3, N = 3, list = goals(L.words, N); let r = 0, moves = 0; hud.steps(N);
    const round = () => {
      const w = list[r]; hud.at(r); let held = null, lock = false;
      const art = scene(L.bg, [['b:' + w, 110, 38, 180]]).replace(/tabindex="0" role="button"/g, ''), s = 240 / g;
      let order = shuffle([...Array(g * g).keys()]); while (order.every((x, i) => x === i)) order = shuffle(order);
      stage.innerHTML = `<div class="prompt"><span class="board">Chạm hai mảnh để đổi chỗ</span></div><div class="jig" style="--g:${g}"></div>`;
      const jig = $('.jig', stage), piece = i => art.replace('viewBox="0 0 400 240"', `viewBox="${80 + i % g * s} ${(i / g | 0) * s} ${s} ${s}"`);
      const bits = order.map(i => { const b = document.createElement('button'); b.dataset.i = i; b.innerHTML = piece(i); b.setAttribute('aria-label', `Mảnh ${i + 1}`); return b; });
      const show = () => jig.replaceChildren(...bits); show();
      bits.forEach(b => b.onclick = () => {
        if (lock) return; if (!held) { held = b; b.classList.add('held'); return; }
        held.classList.remove('held'); if (held === b) { held = null; return; }
        const i = bits.indexOf(held), j = bits.indexOf(b); [bits[i], bits[j]] = [bits[j], bits[i]]; held = null; moves++; show(); beep([[500, 0, .08]]);
        if (!bits.every((x, n) => +x.dataset.i === n)) return;
        lock = true; jig.classList.add('whole'); ding(); say(w); mark(w, true); $('.board', stage).innerHTML = word(w, '');
        later(() => { if (++r < N) round(); else hud.finish(moves <= N * (g * g + 1) ? 3 : moves <= N * g * g * 2 ? 2 : 1, `Bé ghép xong ${N} bức tranh.`); }, 1700);
      });
    };
    round();
  },

  /* Tìm đủ số lượng trong tranh đông vui */
  find(L, stage, hud) {
    const T = track(L, hud, L.small ? 4 : 5), C = stage.clientWidth > 640 ? 7 : 4, R = stage.clientWidth > 640 ? 3 : 5;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field crowd"></div>`;
    const field = $('.field', stage), cue = cueBar(stage, { ...L, opt: 'pic', cue: L.cue === 'pic' ? 'txt' : L.cue });
    const round = () => {
      const n = 2 + (Math.random() * (L.small ? 2 : 4) | 0), others = L.names.filter(x => x !== T.w); let left = n;
      const spots = shuffle([...Array(C * R).keys()]), set = spots.map((q, i) => [q, i < n ? T.w : any(others)]).slice(0, L.small ? 12 : C * R);
      const head = () => `<span class="cnt">${n - left}/${n}</span>`; cue(T.w, head());
      field.innerHTML = set.map(([q, w]) => `<button class="thing" data-w="${w}" aria-label="${w}" style="left:${(q % C + .08 + Math.random() * .12) / C * 100}%;top:${((q / C | 0) + .04 + Math.random() * .14) / R * 100}%;width:${84 / C}%;height:${84 / R}%;rotate:${Math.random() * 24 - 12}deg">${pic(w)}</button>`).join('');
      $$('.thing', field).forEach(b => b.onclick = () => {
        if (b.classList.contains('got') || !left) return;
        if (b.dataset.w !== T.w) return T.no(b);
        b.classList.add('got'); left--; say(NUM[n - left]); beep([[500 + (n - left) * 70, 0, .12]]); $('.cnt', stage) && ($('.cnt', stage).textContent = `${n - left}/${n}`);
        if (!left) { const more = T.yes(); later(() => more ? round() : T.end(`Bé tìm đủ hình trong ${T.n} bức tranh.`), 1100); }
      });
    };
    round();
  },

  /* Thử thách cuối chặng: đua ghe với cá sấu */
  race(L, stage, hud) {
    const T = track(L, hud, L.small ? 8 : 12), time = { a3: 95, a5: 80, a7: 60 }[L.lv.id]; let croc = 0, over = false, beat = false;
    stage.innerHTML = `${scene('river', [], 'bg')}<div class="course"><div class="rail"><span class="racer">${pic('moo')}${pic('boat:row')}</span><i>${pic('e:🏁')}</i></div><div class="rail"><span class="racer croc">${pic('e:🐊')}</span><i>${pic('e:🏁')}</i></div></div><div class="quiz"><div class="prompt"></div><div class="opts four" id="ans"></div></div>`;
    const [me, foe] = $$('.racer', stage), slide = (el, f) => { el.style.left = `calc(${f * 100}% - ${f * 74}px)`; }, modes = MODES[L.lv.id];
    const round = () => {
      const [cue, opt] = modes[T.i % modes.length], q = { ...L, cue, opt }; cueBar(stage, q)(T.w); let lock = false;
      $('#ans').innerHTML = choices(T.w, L.names, L.small ? 3 : 4).map(w => `<button data-w="${w}" aria-label="${w}">${face(w, q)}</button>`).join('');
      $$('#ans button').forEach(b => b.onclick = () => {
        if (lock) return; if (b.dataset.w !== T.w) { b.disabled = true; return T.no(b); }
        lock = true; b.classList.add('right'); say(T.w); const more = T.yes(); slide(me, T.i / T.n);
        if (more) later(round, 750); else { over = true; later(() => T.end(beat ? 'Cá sấu về trước một chút. Lần sau bé sẽ thắng!' : 'Moo về nhất! Bé đã hoàn thành thử thách cuối chặng.', beat ? 2 : 3), 900); }
      });
    };
    slide(me, 0); slide(foe, 0); round();
    loop(dt => { if (over || croc >= 1) return; croc = Math.min(1, croc + dt / time); slide(foe, croc); if (croc >= 1) beat = true; });
  }
});
const NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six'];
