// Đợt hai: ba mươi kiểu chơi nữa. Mỗi trò nhận (L, stage, hud) như các trò khác.
// Dùng chung: track, cueBar, choices, face, word (arcade.js); draggable, inside, starsBy, pictureOr (fun.js); wait, optRow, ABC (more.js).
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const NUMS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const COLORS = { red: '#e23b2e', blue: '#2f74d8', yellow: '#ffd23a', green: '#3fae49', orange: '#ff8a1e', purple: '#8a4fc8', pink: '#ff8fbf', brown: '#8a5a33' };
const COLOR_VI = { red: 'đỏ', blue: 'xanh dương', yellow: 'vàng', green: 'xanh lá', orange: 'cam', purple: 'tím', pink: 'hồng', brown: 'nâu' };
const PAINT = { grass: '<path d="M0 126H200V150H0Z"/>', wall: '<rect x="48" y="72" width="84" height="54"/>', roof: '<path d="M36 72L90 34L144 72Z"/>', door: '<rect x="80" y="94" width="20" height="32" rx="3"/>', window: '<rect x="56" y="82" width="18" height="16" rx="2"/>', trunk: '<rect x="167" y="100" width="10" height="26"/>', tree: '<circle cx="172" cy="84" r="20"/>', sun: '<circle cx="165" cy="26" r="16"/>' };
const PART_VI = { sun: 'mặt trời', roof: 'mái nhà', wall: 'bức tường', door: 'cánh cửa', window: 'cửa sổ', tree: 'tán cây', trunk: 'thân cây', grass: 'bãi cỏ' };
const at1 = (el, x) => el.querySelector(`[data-w="${CSS.escape(x)}"]`);
// Bấm phím chữ cái trên bàn phím thật, trừ khi đang giữ phím Ctrl hay Cmd.
const typing = (hud, f) => listen(window, 'keydown', ev => { if (hud.over || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (ev.key === 'Backspace') { ev.preventDefault(); f('back'); } else if (/^[a-z]$/i.test(ev.key)) f(ev.key.toLowerCase()); });

Object.assign(PLAY, {
  /* Bắt đom đóm: đom đóm bay lung tung trong đêm, chạm đúng con mang từ cần tìm */
  firefly(L, stage, hud) {
    const T = track(L, hud), k = L.lv.pop + 1; let bugs = [], lock = false;
    stage.innerHTML = `${scene('night', [], 'bg')}${PROMPT}<div class="field glowfield"></div>`;
    const field = $('.field', stage), cue = cueBar(stage, L);
    const round = () => {
      lock = false; cue(T.w);
      field.innerHTML = choices(T.w, L.names, k).map(w => `<button class="bug" data-w="${w}" aria-label="${w}">${face(w, L)}</button>`).join('');
      bugs = $$('.bug', field).map((el, i) => ({ el, x: (i + .5) / k, y: Math.random(), a: Math.random() * 6.3, v: (.09 + Math.random() * .06) * L.speed }));
    };
    field.onclick = ev => {
      const b = ev.target.closest('.bug'); if (!b || lock) return;
      if (b.dataset.w !== T.w) return T.no(b.firstElementChild);
      lock = true; b.classList.add('caught'); say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 900);
    };
    loop(dt => {
      const W = field.clientWidth, H = field.clientHeight;
      bugs.forEach(b => {
        if (!calm && !lock) {
          b.a += (Math.random() - .5) * dt * 4; b.x += Math.cos(b.a) * b.v * dt; b.y += Math.sin(b.a) * b.v * dt;
          if (b.x < 0 || b.x > 1) { b.a = Math.PI - b.a; b.x = clamp(b.x, 0, 1); }
          if (b.y < 0 || b.y > 1) { b.a = -b.a; b.y = clamp(b.y, 0, 1); }
        }
        const s = b.el.offsetWidth; b.el.style.transform = `translate(${b.x * (W - s)}px,${b.y * (H - s)}px)`;
      });
    });
    round();
  },

  /* Phóng tên lửa: trả lời trước khi ngòi cháy hết, đủ nhiên liệu thì tên lửa bay */
  rocket(L, stage, hud) {
    const T = track(L, hud), k = L.lv.id === 'a7' ? 4 : 3, secs = L.small ? 14 : L.lv.id === 'a5' ? 10 : 8; let left = secs, lock = true, w;
    stage.innerHTML = `${scene('space', [], 'bg')}<div class="launch"><div class="pad3"><span class="ship">${pic('e:🚀')}</span><div class="tank"><i></i></div></div><div class="quizcol">${PROMPT}<div class="fuse" role="img" aria-label="Thời gian"><i></i></div><div class="answers"></div></div></div>`;
    const box = $('.answers', stage), fuse = $('.fuse i', stage), tank = $('.tank i', stage), ship = $('.ship', stage), cue = cueBar(stage, L);
    const round = () => { w = T.w; left = secs; lock = false; box.innerHTML = optRow(choices(w, L.names, k), L); cue(w); };
    const next = () => {
      tank.style.height = `${T.i / T.n * 100}%`;
      if (T.i < T.n) return later(round, 800);
      later(() => { ship.classList.add('liftoff'); fanfare(); }, 400); later(() => T.end(), 2200);
    };
    box.onclick = ev => {
      const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
      if (b.dataset.w !== w) { b.disabled = true; return T.no(b); }
      lock = true; b.classList.add('right'); say(w); T.yes(); next();
    };
    loop(dt => {
      if (lock) return; left -= dt; fuse.style.width = `${Math.max(0, left / secs) * 100}%`;
      if (left <= 0) { lock = true; T.no(); at1(box, w)?.classList.add('right'); say(w); later(() => { T.yes(); next(); }, 1300); }
    });
    round();
  },

  /* Băng chuyền: kéo đúng món đang chạy trên băng chuyền vào thùng */
  conveyor(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 7 : 8); let items = [], gap = 0, since = 0, lock = false;
    stage.innerHTML = `${scene('room', [], 'bg')}${PROMPT}<div class="factory"><div class="belt"></div><div class="crate">${pic('e:📦')}<span>Kéo vào thùng</span></div></div>`;
    const belt = $('.belt', stage), crate = $('.crate', stage), cue = cueBar(stage, L);
    const take = el => {
      const it = items.find(x => x.el === el); if (!it || lock) return;
      if (it.w !== T.w) { el.style.translate = ''; return T.no(el); }
      it.gone = true; el.remove(); crate.classList.remove('got'); void crate.offsetWidth; crate.classList.add('got'); say(T.w);
      if (T.yes()) cue(T.w); else { lock = true; later(() => T.end(), 900); }
    };
    const add = () => {
      const want = since >= 2 || Math.random() < .35, w = want ? T.w : any(L.names.filter(x => x !== T.w)); since = want ? 0 : since + 1;
      const el = document.createElement('div'); el.className = 'pkg'; el.innerHTML = face(w, L); el.setAttribute('role', 'button'); el.setAttribute('aria-label', w); belt.append(el);
      items.push({ w, el, x: -.18 });
      draggable(el, { tap: take, drop: (e, x, y) => inside(crate, x, y) ? take(e) : (e.style.translate = ''), lock: () => lock });
    };
    cue(T.w);
    loop(dt => {
      if (lock) return;
      if ((gap -= dt) <= 0) { gap = 1.6 / L.speed; add(); }
      const W = belt.clientWidth;
      items = items.filter(it => {
        if (it.gone) return false;
        if (!it.el.classList.contains('held')) it.x += .09 * L.speed * dt;
        it.el.style.left = `${it.x * W}px`;
        if (it.x > 1.05) { it.el.remove(); return false; }
        return true;
      });
    });
  },

  /* Tìm điểm khác: hai bức tranh khác nhau đúng một ô */
  spot(L, stage, hud) {
    const rounds = L.small ? 4 : 5, m = L.small ? 4 : L.lv.id === 'a5' ? 6 : 8, list = goals(L.words, rounds); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const done = (w, ok) => { mark(w, ok); hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé tìm ra ${rounds} điểm khác, có ${slips} lần chọn nhầm.` : `Bé tìm ra cả ${rounds} điểm khác mà không nhầm lần nào!`), 1300); };
    const round = () => {
      const w = list[r], others = L.names.filter(x => x !== w), cells = Array.from({ length: m }, () => any(others)), at = Math.random() * m | 0, side = Math.random() < .5 ? 0 : 1; let lock = false, miss = false;
      const panel = p => `<div class="twin">${cells.map((x, i) => `<button data-i="${i}" aria-label="Ô ${i + 1}">${pic('b:' + (i === at && p === side ? w : x))}</button>`).join('')}</div>`;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="spotgame"><p class="board hintline">Hai bức tranh khác nhau một chỗ. Bé tìm ra không?</p><div class="twins" style="--c:${m / 2}">${panel(0)}${panel(1)}</div><div class="answers"></div></div>`;
      $('.twins', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock) return;
        if (+b.dataset.i !== at) { miss = true; slips++; buzz(); shake(b); return; }
        lock = true; $$(`[data-i="${at}"]`, stage).forEach(x => x.classList.add('found')); ding(); say(w);
        if (L.small) return done(w, !miss);
        $('.hintline', stage).textContent = 'Hình khác đó là từ nào?';
        const box = $('.answers', stage); box.innerHTML = optRow(choices(w, L.names, 3), L, 'txt');
        box.onclick = e2 => {
          const c = e2.target.closest('button'); if (!c || c.disabled) return;
          if (c.dataset.w !== w) { miss = true; slips++; c.disabled = true; buzz(); shake(c); return; }
          box.onclick = null; c.classList.add('right'); say(w); done(w, !miss);
        };
      };
    };
    round();
  },

  /* Dán nhãn: kéo nhãn tên dán vào đúng hình */
  label(L, stage, hud) {
    const k = Math.min(L.words.length, L.lv.id === 'a7' ? 4 : 3), rounds = 2, pool = shuffle(L.words); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const set = r && pool.length >= k * 2 ? pool.slice(k, k * 2) : r ? shuffle(pool).slice(0, k) : pool.slice(0, k), names = set.map(x => x[0]); let left = k, pick = null;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="labels"><p class="board hintline">Kéo nhãn vào đúng hình, hoặc chạm nhãn rồi chạm hình.</p><div class="frames">${shuffle(names).map(w => `<button class="frame2" data-w="${w}" aria-label="Hình ${clean(WORD[w][1])}">${pictureOr(WORD[w])}<span class="tag2"></span></button>`).join('')}</div><div class="chips2">${shuffle(names).map(w => `<button class="chip2" data-w="${w}" lang="en">${w}</button>`).join('')}</div></div>`;
      const frames = $$('.frame2', stage);
      const stick = (chip, fr) => {
        chip.classList.remove('sel'); pick = null;
        if (chip.dataset.w !== fr.dataset.w) { slips++; mark(chip.dataset.w, false); buzz(); shake(fr); chip.style.translate = ''; return; }
        mark(chip.dataset.w, true); ding(); say(chip.dataset.w); $('.tag2', fr).textContent = chip.dataset.w; fr.classList.add('done'); chip.remove();
        if (--left === 0) { hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé dán đúng ${k * rounds} nhãn, có ${slips} lần dán nhầm.` : `Bé dán đúng cả ${k * rounds} nhãn!`), 1000); }
      };
      $$('.chip2', stage).forEach(chip => draggable(chip, {
        lock: () => false,
        tap: () => { pick?.classList.remove('sel'); pick = chip; chip.classList.add('sel'); say(chip.dataset.w); },
        drop: (el, x, y) => { const fr = frames.find(f => !f.classList.contains('done') && inside(f, x, y)); if (fr) stick(el, fr); else el.style.translate = ''; }
      }));
      frames.forEach(fr => fr.onclick = () => { if (pick && !fr.classList.contains('done')) stick(pick, fr); });
    };
    round();
  },

  /* Mưa chữ cái: hứng các chữ cái đang rơi theo đúng thứ tự của từ */
  rain(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.lv.id === 'a7' ? 5 : 4); let i = 0, slips = 0, at = 0, x = .5, aim = .5, dir = 0, drops = [], gap = .4, over = false, w = '';
    hud.steps(list.length);
    stage.innerHTML = `${scene('day', [], 'bg')}<div class="prompt"></div><p class="letters" lang="en"></p><div class="field drag"><div class="runner">${pic('a:rim', 'basket')}${pic('moo')}</div></div>`;
    const field = $('.field', stage), run = $('.runner', stage), slots = $('.letters', stage);
    const start = () => {
      w = list[i][0]; at = 0; hud.at(i); drops.forEach(d => d.el.remove()); drops = [];
      $('.prompt', stage).innerHTML = ask({ w }); $('#clue', stage).onclick = () => say(w);
      slots.innerHTML = [...w].map(() => '<span></span>').join(''); later(() => say(w), 300);
    };
    const move = ev => { const r = field.getBoundingClientRect(); aim = (ev.clientX - r.left) / r.width; };
    listen(field, 'pointerdown', ev => { try { field.setPointerCapture(ev.pointerId); } catch (_) {} move(ev); });
    listen(field, 'pointermove', move);
    const keys = { ArrowLeft: -1, ArrowRight: 1 };
    listen(window, 'keydown', ev => { if (keys[ev.key]) { dir = keys[ev.key]; ev.preventDefault(); } });
    listen(window, 'keyup', ev => { if (keys[ev.key] === dir) dir = 0; });
    start();
    loop(dt => {
      if (over) return;
      const W = field.clientWidth, H = field.clientHeight, rw = run.offsetWidth, half = rw / 2 / W, rim = H - run.offsetHeight;
      if (dir) aim = x + dir * .12;
      aim = clamp(aim, half, 1 - half); x += (aim - x) * Math.min(1, dt * 12);
      run.style.transform = `translateX(${x * W - rw / 2}px)`;
      if ((gap -= dt) <= 0) {
        gap = 1.15 / L.speed; const need = w[at], good = Math.random() < .45 || !drops.some(d => d.ch === need);
        const ch = good ? need : any(ABC.filter(c => c !== need)), el = document.createElement('div'); el.className = 'raindrop'; el.textContent = ch; field.append(el);
        drops.push({ ch, el, x: .1 + Math.random() * .8, y: -60, v: .15 * L.speed });
      }
      drops = drops.filter(d => {
        d.y += d.v * H * dt; const s = d.el.offsetWidth, cx = d.x * W, foot = d.y + s;
        d.el.style.transform = `translate(${cx - s / 2}px,${d.y}px)`;
        if (!over && foot > rim + 8 && foot < rim + 46 && Math.abs(cx - x * W) < rw * .58) {
          d.el.remove();
          if (d.ch !== w[at]) { slips++; buzz(); shake($('.basket', run)); return false; }
          const sl = slots.children[at]; sl.textContent = d.ch; sl.classList.add('on'); beep([[520 + at * 40, 0, .1]]);
          if (++at === w.length) {
            over = true; ding(); say(w); mark(w, true);
            later(() => { if (++i < list.length) { over = false; start(); } else hud.finish(starsBy(slips, 2, 6), `Bé hứng đủ chữ cho ${list.length} từ${slips ? `, có ${slips} lần hứng nhầm` : ''}.`); }, 1400);
          }
          return false;
        }
        if (d.y > H) { d.el.remove(); return false; }
        return true;
      });
    });
  },

  /* Đập niêu: cây gậy lướt qua lại, bấm Đập khi gậy ở dưới đúng niêu */
  pot(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.small ? 3 : 4; let t = 0, sweep = 0, lock = true;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="pots"><div class="rope"></div><div class="claybox" style="--k:${k}"></div><span class="stick"></span></div><button class="btn smash">${pic('e:💥')}Đập!</button>`;
    const row = $('.claybox', stage), stick = $('.stick', stage), cue = cueBar(stage, L);
    const round = () => { row.innerHTML = choices(T.w, L.names, k).map(w => `<div class="clay" data-w="${w}"><span>${face(w, L)}</span></div>`).join(''); cue(T.w); lock = false; };
    const hit = () => {
      if (lock) return; const el = row.children[clamp(Math.floor(sweep * row.children.length), 0, row.children.length - 1)]; lock = true;
      stick.classList.remove('whack'); void stick.offsetWidth; stick.classList.add('whack'); beep([[180, 0, .12]]);
      if (el.dataset.w !== T.w) { T.no(el); return later(() => { lock = false; }, 500); }
      el.classList.add('broke'); say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 1300);
    };
    $('.smash', stage).onclick = hit; $('.pots', stage).onclick = hit;
    loop(dt => { t += dt * .5 * L.speed; sweep = (1 - Math.cos(t * 2)) / 2; stick.style.left = `${sweep * 100}%`; });
    round();
  },

  /* Bowling: kéo bóng sang trái phải rồi thả để lăn vào đúng ki */
  bowling(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.small ? 3 : 4; let x = .5, lock = true, held = false;
    stage.innerHTML = `${scene('room', [], 'bg')}${PROMPT}<div class="alley"><div class="pins" style="--k:${k}"></div><span class="bowl"></span></div>`;
    const lane = $('.alley', stage), pins = $('.pins', stage), ball = $('.bowl', stage), cue = cueBar(stage, L);
    const place = () => { ball.style.left = `${x * 100}%`; };
    const round = () => { ball.classList.remove('go'); pins.innerHTML = choices(T.w, L.names, k).map(w => `<div class="pin" data-w="${w}"><span>${face(w, L)}</span><i></i></div>`).join(''); cue(T.w); lock = false; };
    const roll = () => {
      if (lock) return; lock = true; const n = pins.children.length, pin = pins.children[clamp(Math.floor(x * n), 0, n - 1)];
      ball.classList.add('go'); beep([[140, 0, .4]]);
      later(() => {
        if (pin.dataset.w !== T.w) { pin.classList.add('wobble'); T.no(pin); return later(() => { pin.classList.remove('wobble'); ball.classList.remove('go'); lock = false; }, 800); }
        pin.classList.add('down'); say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 1200);
      }, 650);
    };
    const move = ev => { const r = lane.getBoundingClientRect(); x = clamp((ev.clientX - r.left) / r.width, .06, .94); place(); };
    listen(lane, 'pointerdown', ev => { if (lock) return; held = true; try { lane.setPointerCapture(ev.pointerId); } catch (_) {} move(ev); });
    listen(lane, 'pointermove', ev => { if (held && !lock) move(ev); });
    listen(lane, 'pointerup', () => { if (held) { held = false; roll(); } });
    listen(window, 'keydown', ev => {
      if (lock) return; const n = pins.children.length;
      if (ev.key === 'ArrowLeft') x = clamp(x - 1 / n, .06, .94); else if (ev.key === 'ArrowRight') x = clamp(x + 1 / n, .06, .94); else if (ev.key === ' ' || ev.key === 'ArrowUp') roll(); else return;
      ev.preventDefault(); place();
    });
    place(); round();
  },

  /* Đi chợ: mua đủ các món trong danh sách */
  market(L, stage, hud) {
    const rounds = 3, m = clamp(L.small ? 2 : L.lv.id === 'a5' ? 3 : 4, 1, L.names.length - 2); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const need = shuffle(L.names).slice(0, m), shelf = shuffle([...need, ...shuffle(L.names.filter(x => !need.includes(x))).slice(0, m + 2)]), how = L.small ? 'pic' : L.lv.id === 'a7' ? 'vi' : 'txt'; let got = 0, lock = false;
      stage.innerHTML = `${scene('room', [], 'bg')}<div class="shop"><div class="note2"><b>Danh sách đi chợ</b><ul>${need.map(w => `<li data-w="${w}"><button class="hear2" data-say="${w}" aria-label="Nghe">${icon('sound')}</button>${how === 'pic' ? pic(w) : how === 'vi' ? `<span>${clean(WORD[w][1])}</span>` : word(w, '')}</li>`).join('')}</ul></div><div class="shelf">${shelf.map(w => `<button data-w="${w}" aria-label="${w}">${pictureOr(WORD[w])}</button>`).join('')}</div><div class="cart">${pic('e:🛒')}<span class="incart"></span></div></div>`;
      $('.note2', stage).onclick = ev => { const b = ev.target.closest('[data-say]'); if (b) say(b.dataset.say); };
      $('.shelf', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const w = b.dataset.w;
        if (!need.includes(w)) { slips++; buzz(); shake(b); say(w); return; }
        b.disabled = true; got++; ding(); say(w); mark(w, true);
        at1(stage.querySelector('.note2'), w).classList.add('done'); $('.incart', stage).insertAdjacentHTML('beforeend', pictureOr(WORD[w]));
        if (got === m) { lock = true; hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), `Bé mua đủ ${rounds * m} món${slips ? `, có ${slips} lần lấy nhầm` : ', không nhầm món nào'}.`), 1300); }
      };
    };
    round();
  },

  /* Chữ cái đầu: thả hình vào giỏ có chữ cái đầu của từ */
  initial(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 8 : 6), k = L.lv.id === 'a7' ? 4 : 3;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"></div><div class="bins"></div>`;
    const round = () => {
      const w = T.w, ch = w[0].toLowerCase(), mine = [...new Set(L.names.map(x => x[0].toLowerCase()).filter(x => x !== ch && /[a-z]/.test(x)))];
      const opts = shuffle([ch, ...[...shuffle(mine), ...shuffle(ABC.filter(x => x !== ch && !mine.includes(x)))].slice(0, k - 1)]); let lock = false;
      $('.prompt', stage).innerHTML = ask({ w });
      $('.bins', stage).innerHTML = opts.map(x => `<button class="bin" data-l="${x}" lang="en" aria-label="Giỏ chữ ${x}">${pic('e:🧺')}<b>${x}</b></button>`).join('');
      $('#clue', stage).onclick = () => say(w); later(() => say(w), 300);
      $('.bins', stage).onclick = ev => {
        const b = ev.target.closest('.bin'); if (!b || lock) return;
        if (b.dataset.l !== ch) return T.no(b);
        lock = true; b.classList.add('right'); $('#clue', stage).classList.add('dropin'); say(w); const more = T.yes(); later(() => more ? round() : T.end(), 1300);
      };
    };
    round();
  },

  /* Đếm số: đếm hình rồi chọn số bằng tiếng Anh */
  count(L, stage, hud) {
    const rounds = L.small ? 5 : 6, top = L.small ? 5 : L.lv.id === 'a5' ? 8 : 10, k = L.small ? 3 : 4, nouns = L.words.filter(r => hasPic(r) && (!r.group || r[5] === 'n')), list = shuffle(nouns.length ? nouns : L.words.filter(hasPic)); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const row = list[r % list.length], w = row[0], n = 1 + (Math.random() * top | 0), opts = shuffle([n, ...shuffle(Array.from({ length: top }, (_, i) => i + 1).filter(x => x !== n)).slice(0, k - 1)]); let miss = false, lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="counting"><p class="board hintline">Có bao nhiêu ${clean(row[1])}? Chọn số bằng tiếng Anh.</p><div class="heap">${Array.from({ length: n }, () => `<span>${pic('b:' + w)}</span>`).join('')}</div><div class="opts${k === 4 ? ' four' : ''}">${opts.map(x => `<button data-n="${x}" aria-label="${NUMS[x]}">${L.small ? `<b class="digit">${x}</b>` : word(NUMS[x])}</button>`).join('')}</div></div>`;
      $('.opts', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const x = +b.dataset.n;
        if (x !== n) { miss = true; slips++; buzz(); shake(b); b.disabled = true; say(NUMS[x]); return; }
        lock = true; b.classList.add('right'); ding(); mark(NUMS[n], !miss); say(`${NUMS[n]}!`); $('.hintline', stage).innerHTML = `${word(NUMS[n], '')} <span>(${n})</span>`;
        hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé đếm đúng ${rounds} lần, có ${slips} lần chọn lại.` : `Bé đếm đúng cả ${rounds} lần!`), 1400);
      };
    };
    round();
  },

  /* Nhảy lò cò: nghe Moo đọc mấy từ rồi nhảy vào các ô theo đúng thứ tự */
  hop(L, stage, hud) {
    const rounds = 4, len = L.small ? 2 : L.lv.id === 'a5' ? 3 : 4, cells = Math.min(L.names.length, L.small ? 4 : 6); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const set = shuffle(L.names).slice(0, cells), seq = shuffle(set).slice(0, Math.min(len, set.length)), show = L.small || noVoice(); let at = 0, lock = true;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"><span class="board seq"></span><button class="btn teal" id="again2">${icon('sound')}Nghe lại</button></div><div class="court">${set.map(w => `<button class="square" data-w="${w}" aria-label="${w}">${face(w, L)}</button>`).join('')}</div>`;
      const board = $('.seq', stage), hopper = document.createElement('span'); hopper.className = 'hopper'; hopper.innerHTML = pic('moo');
      const clear = () => $$('.square', stage).forEach(s => s.classList.remove('done'));
      const play = async () => {
        lock = true; at = 0; clear(); board.innerHTML = seq.map(() => '<i class="dot2"></i>').join(''); const dots = $$('.dot2', board);
        for (let j = 0; j < seq.length; j++) { dots[j].classList.add('on'); if (show) dots[j].innerHTML = pic(seq[j]); say(seq[j]); await wait(1300); }
        lock = false; announce('Đến lượt bé nhảy');
      };
      $('#again2', stage).onclick = () => { if (!lock) play(); };
      $('.court', stage).onclick = ev => {
        const b = ev.target.closest('.square'); if (!b || lock) return; b.append(hopper); beep([[500, 0, .08]]);
        if (b.dataset.w !== seq[at]) { slips++; buzz(); shake(b); mark(seq[at], false); lock = true; later(play, 900); return; }
        b.classList.add('done'); say(seq[at]); $$('.dot2', board)[at].classList.add('ok');
        if (++at === seq.length) { lock = true; ding(); seq.forEach(w => mark(w, true)); hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé nhảy đúng ${rounds} lượt, có ${slips} lần nhảy nhầm.` : `Bé nhảy đúng cả ${rounds} lượt, nhớ giỏi quá!`), 1300); }
      };
      play();
    };
    round();
  },

  /* Nước dâng: trả lời đúng để Moo leo cao hơn mực nước */
  climb(L, stage, hud) {
    const T = track(L, hud), k = L.lv.id === 'a7' ? 4 : 3, rise = L.small ? .015 : L.lv.id === 'a5' ? .02 : .022; let water = -.3, lock = true, w, dunks = 0;
    stage.innerHTML = `${scene('river', [], 'bg')}<div class="flood"><div class="tower2"><div class="steps2">${Array.from({ length: T.n }, () => '<i></i>').join('')}</div><span class="climber">${pic('moo')}</span><div class="tide"></div></div><div class="quizcol">${PROMPT}<div class="answers"></div></div></div>`;
    const moo = $('.climber', stage), wat = $('.tide', stage), box = $('.answers', stage), cue = cueBar(stage, L), height = () => T.i / T.n * .82;
    const round = () => { w = T.w; lock = false; box.innerHTML = optRow(choices(w, L.names, k), L); cue(w); };
    box.onclick = ev => {
      const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
      if (b.dataset.w !== w) { b.disabled = true; return T.no(b); }
      lock = true; b.classList.add('right'); say(w); const more = T.yes(); moo.style.bottom = `${height() * 100}%`;
      if (more) later(round, 700);
      else { later(() => { fanfare(); moo.classList.add('summit'); }, 300); later(() => T.end(dunks ? `Moo lên tới đỉnh, bị nước đuổi kịp ${dunks} lần.` : 'Moo lên tới đỉnh trước khi nước dâng tới!'), 1700); }
    };
    loop(dt => {
      if (T.i >= T.n) return; water += rise * L.speed / L.lv.speed * dt;
      if (water > height() + .02) { dunks++; T.no(moo); water = height() - .14; moo.classList.add('float2'); later(() => moo.classList.remove('float2'), 1200); }
      wat.style.height = `${Math.max(0, water) * 100}%`;
    });
    round();
  },

  /* Quẹt thẻ: hình và chữ khớp nhau thì quẹt phải, không khớp thì quẹt trái */
  swipe(L, stage, hud) {
    const n = L.small ? 6 : L.lv.id === 'a5' ? 8 : 10, list = goals(L.words, n); let i = 0, slips = 0, lock = false, card, truth, shown;
    hud.steps(n); hud.at(0);
    const tip = L.small ? 'Moo đọc đúng tên hình không? Quẹt phải là Đúng, quẹt trái là Sai.' : 'Hình và chữ có khớp nhau không? Quẹt phải là Đúng, quẹt trái là Sai.';
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="swiper"><p class="board hintline">${tip}</p><div class="deck"></div><div class="row yn"><button class="btn plain" id="no2">${icon('back')}Sai</button>${L.small ? `<button class="btn teal" id="hear3">${icon('sound')}</button>` : ''}<button class="btn teal" id="yes2">Đúng${icon('next')}</button></div></div>`;
    const deck = $('.deck', stage), hint = $('.hintline', stage);
    const deal = () => {
      const w = list[i]; truth = Math.random() < .5; shown = truth ? w : any(L.names.filter(x => x !== w)); lock = false; hint.textContent = tip;
      deck.innerHTML = `<div class="flip3">${pic('b:' + w)}${L.small ? '' : word(shown, 'wd big3')}</div>`; card = deck.firstElementChild;
      let sx = null, dx = 0;
      card.onpointerdown = ev => { if (lock) return; sx = ev.clientX; dx = 0; try { card.setPointerCapture(ev.pointerId); } catch (_) {} };
      card.onpointermove = ev => { if (sx === null) return; dx = ev.clientX - sx; card.style.transform = `translateX(${dx}px) rotate(${dx / 14}deg)`; card.classList.toggle('lean-r', dx > 40); card.classList.toggle('lean-l', dx < -40); };
      card.onpointerup = card.onpointercancel = () => { if (sx === null) return; sx = null; if (Math.abs(dx) > 80) decide(dx > 0); else { card.style.transform = ''; card.classList.remove('lean-r', 'lean-l'); } };
      if (L.small) later(() => say(shown), 300);
    };
    const decide = yes => {
      if (lock) return; lock = true; const w = list[i], ok = yes === truth;
      card.style.transition = 'transform .35s'; card.style.transform = `translateX(${yes ? 150 : -150}%) rotate(${yes ? 24 : -24}deg)`;
      mark(w, ok); if (ok) ding(); else { slips++; buzz(); hint.innerHTML = `Hình này là ${word(w, '')}`; }
      say(w); hud.at(++i);
      later(() => i < n ? deal() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé quẹt ${n} thẻ, nhầm ${slips} thẻ.` : `Bé quẹt đúng cả ${n} thẻ!`), ok ? 700 : 1600);
    };
    $('#no2', stage).onclick = () => decide(false); $('#yes2', stage).onclick = () => decide(true);
    if (L.small) $('#hear3', stage).onclick = () => say(shown);
    listen(window, 'keydown', ev => { if (ev.key === 'ArrowLeft') decide(false); else if (ev.key === 'ArrowRight') decide(true); });
    deal();
  },

  /* Đô-mi-nô: nối quân có chữ đúng với hình ở cuối hàng */
  domino(L, stage, hud) {
    const steps = L.lv.id === 'a7' ? 8 : 6, hand = L.lv.id === 'a7' ? 4 : 3, chain = []; let at = 0, slips = 0, lock = false;
    for (let j = 0; j <= steps; j++) { let w; do { w = any(L.names); } while (w === chain[j - 1] && L.names.length > 1); chain.push(w); }
    hud.steps(steps); hud.at(0);
    const tile = (a, b, cls = '') => `<span class="bone ${cls}"><i>${word(a)}</i><i>${pictureOr(WORD[b])}</i></span>`;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="dominos"><p class="board hintline">Chọn quân có chữ đúng với hình ở cuối hàng.</p><div class="lineup"><span class="bone start"><i>${pic('e:⭐')}</i><i>${pictureOr(WORD[chain[0]])}</i></span></div><div class="hand"></div></div>`;
    const line = $('.lineup', stage), handEl = $('.hand', stage);
    const deal = () => {
      const bad = shuffle(L.names.filter(x => x !== chain[at])).slice(0, hand - 1).map(x => [x, any(L.names)]);
      handEl.innerHTML = shuffle([[chain[at], chain[at + 1]], ...bad]).map(([a, b]) => `<button class="pickbone" data-a="${a}" data-b="${b}" aria-label="${a}">${tile(a, b)}</button>`).join('');
      lock = false;
    };
    handEl.onclick = ev => {
      const b = ev.target.closest('.pickbone'); if (!b || lock || b.disabled) return;
      if (b.dataset.a !== chain[at]) { slips++; mark(chain[at], false); buzz(); shake(b); b.disabled = true; return; }
      lock = true; say(chain[at]); ding(); mark(chain[at], true);
      line.insertAdjacentHTML('beforeend', tile(chain[at], chain[at + 1], 'placed')); while (line.children.length > 3) line.firstElementChild.remove();
      hud.at(++at); later(() => at < steps ? deal() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé nối ${steps} quân, có ${slips} lần chọn nhầm.` : `Bé nối đúng cả ${steps} quân đô-mi-nô!`), 900);
    };
    deal();
  },

  /* Cờ ca-rô với Moo: chạm đúng ô có hình của từ để đánh dấu X */
  tictac(L, stage, hud) {
    const board = shuffle(Array.from({ length: 9 }, (_, i) => L.names[i % L.names.length])), own = Array(9).fill(''); let lock = true, slips = 0, w = null, xs = 0;
    const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]], won = p => LINES.find(l => l.every(i => own[i] === p));
    hud.steps(3); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="ttt">${board.map((x, i) => `<button data-i="${i}" aria-label="Ô ${i + 1}">${pictureOr(WORD[x])}<span class="mark2"></span></button>`).join('')}</div><p class="vs"><span class="vsme">Bé: ✕</span><span class="mo">Moo: ◯</span></p>`;
    const cue = cueBar(stage, { ...L, cue: L.small ? 'snd' : L.cue === 'pic' || L.cue === 'both' ? 'txt' : L.cue }), btns = $$('.ttt button', stage);
    const free = () => own.map((o, i) => o ? -1 : i).filter(i => i >= 0);
    const put = (i, p) => { own[i] = p; btns[i].classList.add(p === 'x' ? 'mx' : 'mo'); $('.mark2', btns[i]).textContent = p === 'x' ? '✕' : '◯'; btns[i].disabled = true; };
    const end = () => {
      lock = true; const me = won('x'), mo = won('o'); (me || mo || []).forEach(i => btns[i].classList.add('trio')); hud.at(3);
      later(() => hud.finish(me ? starsBy(slips, 0, 2) : mo ? 1 : 2, me ? `Bé thắng Moo rồi! Ba ô thẳng hàng${slips ? `, có ${slips} lần chọn nhầm` : ''}.` : mo ? 'Moo thắng ván này. Chơi lại để phục thù nhé!' : 'Hòa rồi! Bàn cờ đã kín ô.'), 1300);
    };
    const ask2 = () => { const f = free(); if (!f.length) return end(); w = board[any(f)]; cue(w); lock = false; };
    const moo = () => { const f = free(); if (!f.length) return end(); put(any(f), 'o'); beep([[300, 0, .1]]); if (won('o')) return end(); ask2(); };
    $('.ttt', stage).onclick = ev => {
      const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const i = +b.dataset.i;
      if (board[i] !== w) { slips++; mark(w, false); buzz(); shake(b); lock = true; announce('Đến lượt Moo'); return later(moo, 700); }
      lock = true; mark(w, true); ding(); say(w); put(i, 'x'); hud.at(Math.min(3, ++xs));
      if (won('x')) return end(); later(moo, 800);
    };
    ask2();
  },

  /* Nhớ vị trí: nhìn các hình rồi úp lại, chạm đúng chỗ của từ được hỏi */
  where(L, stage, hud) {
    const m = L.small ? 4 : L.lv.id === 'a5' ? 6 : 9, rounds = 2, look = L.small ? 4000 : 4500; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = async () => {
      const set = shuffle(L.names).slice(0, Math.min(m, L.names.length)), asks = shuffle(set).slice(0, Math.min(set.length, L.small ? 3 : 4)); let q = 0, lock = true;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"><span class="board">Nhớ kỹ chỗ của từng hình nhé!</span></div><div class="memo" style="--c:${set.length > 6 ? 3 : set.length > 4 ? 3 : 2}">${set.map(w => `<button class="tile3 open" data-w="${w}" aria-label="Ô úp">${pic('b:' + w)}</button>`).join('')}</div>`;
      const tiles = $('.tile3', stage);
      await wait(look); tiles.forEach(t => t.classList.remove('open'));
      const cue = cueBar(stage, L);
      const next = () => { lock = false; cue(asks[q]); };
      $('.memo', stage).onclick = ev => {
        const b = ev.target.closest('.tile3'); if (!b || lock || b.classList.contains('open')) return; const w = asks[q];
        if (b.dataset.w !== w) { slips++; mark(w, false); buzz(); b.classList.add('open', 'wrong'); lock = true; return later(() => { b.classList.remove('open', 'wrong'); lock = false; }, 1000); }
        lock = true; b.classList.add('open', 'got'); ding(); say(w); mark(w, true);
        if (++q < asks.length) later(next, 700);
        else { hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé nhớ được ${asks.length * rounds} chỗ, có ${slips} lần chạm nhầm.` : `Bé nhớ đúng cả ${asks.length * rounds} chỗ!`), 1200); }
      };
      next();
    };
    round();
  },

  /* Vòng quay: bấm Dừng để kim chỉ đúng ô có từ cần tìm */
  spinner(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.small ? 4 : L.lv.id === 'a5' ? 6 : 8, COLS = ['#ffcb3d', '#8fe0e6', '#ff9e6e', '#bfe7d4']; let a = 0, v = 0, lock = true, braking = false, set = [];
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="wheelbox"><span class="needle"></span><div class="wheel2"></div></div><button class="btn stopit">Dừng!</button>`;
    const wheel = $('.wheel2', stage), cue = cueBar(stage, L), speed = () => (90 + T.i * 6) * L.speed;
    const round = () => {
      set = choices(T.w, L.names, k); const s = 360 / set.length;
      wheel.style.background = `conic-gradient(from ${-s / 2}deg, ${set.map((_, i) => `${COLS[i % COLS.length]} ${i * s}deg ${(i + 1) * s}deg`).join(', ')})`;
      wheel.innerHTML = set.map((w, i) => `<span class="slice" style="--a:${i * s}deg">${face(w, L)}</span>`).join('');
      a = Math.random() * 360; v = speed(); braking = false; lock = false; cue(T.w);
    };
    const judge = () => {
      lock = true; const s = 360 / set.length, i = Math.round(((360 - a) % 360) / s) % set.length, el = wheel.children[i];
      if (set[i] !== T.w) { T.no(el); return later(() => { v = speed(); braking = false; lock = false; }, 800); }
      el.classList.add('win'); say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 1300);
    };
    const stop = () => { if (!lock && !braking) braking = true; };
    $('.stopit', stage).onclick = stop; $('.wheelbox', stage).onclick = stop;
    loop(dt => {
      if (v <= 0) return;
      if (braking) { v *= Math.exp(-dt * 6); if (v < 6) { v = 0; a = (a + 360) % 360; wheel.style.rotate = `${a}deg`; return judge(); } }
      a = (a + v * dt) % 360; wheel.style.rotate = `${a}deg`;
    });
    round();
  },

  /* Tô màu: nghe hoặc đọc tên màu tiếng Anh rồi tô cho đúng chỗ */
  paint(L, stage, hud) {
    const n = L.small ? 5 : L.lv.id === 'a5' ? 6 : 8, pick = ['sun', 'roof', 'wall', 'tree', 'grass', 'door', 'trunk', 'window'].slice(0, n), cols = shuffle(Object.keys(COLORS)).slice(0, n);
    const want = Object.fromEntries(pick.map((p, i) => [p, cols[i]])), queue = shuffle(pick), pal = L.small ? shuffle(cols) : Object.keys(COLORS); let q = 0, slips = 0, miss = false;
    hud.steps(n); hud.at(0);
    stage.innerHTML = `${scene('day', [], 'bg')}<div class="painter"><div class="prompt"><span class="board colorask"></span><button class="btn teal" id="sayc">${icon('sound')}Nghe</button></div><svg class="canvas2" viewBox="0 0 200 150" aria-hidden="true">${Object.keys(PAINT).map(p => `<g class="part${pick.includes(p) ? '' : ' off'}" data-p="${p}">${PAINT[p]}</g>`).join('')}</svg><div class="palette">${pal.map(c => `<button data-c="${c}" style="--c:${COLORS[c]}" aria-label="Màu ${COLOR_VI[c]}"></button>`).join('')}</div></div>`;
    const next = () => {
      const p = queue[q], c = want[p]; miss = false;
      $$('.part', stage).forEach(g => g.classList.toggle('now', g.dataset.p === p));
      $('.colorask', stage).innerHTML = L.small ? `Tô ${PART_VI[p]} màu gì? Bé nghe Moo nói nhé.` : `Tô ${PART_VI[p]} màu ${word(c, '')}`;
      later(() => say(c), 300);
    };
    $('#sayc', stage).onclick = () => say(want[queue[q]]);
    $('.palette', stage).onclick = ev => {
      const b = ev.target.closest('button'); if (!b || q >= n) return; const p = queue[q], c = want[p];
      if (b.dataset.c !== c) { if (!miss) mark(c, false); miss = true; slips++; buzz(); shake(b); say(b.dataset.c); return; }
      if (!miss) mark(c, true); ding(); say(c);
      const g = $(`.part[data-p="${p}"]`, stage); g.style.fill = COLORS[c]; g.classList.remove('now'); g.classList.add('done'); hud.at(++q);
      if (q < n) later(next, 600); else later(() => hud.finish(starsBy(slips, 1, 3), `Bức tranh đã tô xong ${n} màu${slips ? `, có ${slips} lần chọn nhầm màu` : ''}!`), 1200);
    };
    next();
  },

  /* Tô chữ: dùng ngón tay tô theo nét chữ cái */
  trace(L, stage, hud) {
    const list = shuffle(L.words).slice(0, L.small ? 2 : 3), total = list.reduce((n, r) => n + r[0].length, 0); let i = 0, j = 0, done = 0;
    hud.steps(total); hud.at(0);
    const show = () => {
      const w = list[i][0], ch = w[j];
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><p class="letters traced" lang="en">${[...w].map((x, k) => `<span class="${k < j ? 'on' : k === j ? 'cur' : ''}">${x}</span>`).join('')}</p><div class="tracebox"><canvas aria-label="Tô chữ ${ch}" role="img"></canvas></div><div class="row tracebtns"><button class="btn plain" id="wipe2">${icon('again')}Tô lại</button></div>`;
      const box = $('.tracebox', stage), cv = $('canvas', box), g = cv.getContext('2d'), ratio = Math.min(2, devicePixelRatio || 1), W = cv.width = box.clientWidth * ratio, H = cv.height = box.clientHeight * ratio;
      const font = `600 ${Math.min(H * .8, W * .9)}px Lexend, sans-serif`, cx = W / 2, cy = H * .54;
      const guide = () => { g.clearRect(0, 0, W, H); g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffffd9'; g.fillText(ch, cx, cy); g.setLineDash([8 * ratio, 8 * ratio]); g.lineWidth = 3 * ratio; g.strokeStyle = '#0f7379'; g.strokeText(ch, cx, cy); g.setLineDash([]); };
      guide();
      const off = document.createElement('canvas'); off.width = W; off.height = H; const o = off.getContext('2d'); o.font = font; o.textAlign = 'center'; o.textBaseline = 'middle'; o.fillText(ch, cx, cy);
      const px = o.getImageData(0, 0, W, H).data, step = Math.max(4, W / 40 | 0), pts = [];
      for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) if (px[(y * W + x) * 4 + 3] > 128) pts.push([x, y, false]);
      const R = Math.max(W, H) * .07; let last = null, down = false;
      const at = ev => { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * W, (ev.clientY - b.top) / b.height * H]; };
      const draw = p => { g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#d63a1f'; g.lineWidth = R * 1.1; g.beginPath(); g.moveTo(...(last || p)); g.lineTo(...p); g.stroke(); last = p; for (const q of pts) if (!q[2] && Math.hypot(q[0] - p[0], q[1] - p[1]) < R) q[2] = true; };
      const next = () => {
        cv.onpointerdown = cv.onpointermove = cv.onpointerup = null; ding(); hud.at(++done); g.fillStyle = '#4fae3a'; g.font = font; g.fillText(ch, cx, cy);
        later(() => { if (++j < w.length) return show(); mark(w, true); say(w); j = 0; if (++i < list.length) later(show, 900); else later(() => hud.finish(3, `Bé đã tô ${total} chữ cái của ${list.length} từ. Nét chữ đẹp quá!`), 900); }, 600);
      };
      cv.onpointerdown = ev => { down = true; last = null; try { cv.setPointerCapture(ev.pointerId); } catch (_) {} draw(at(ev)); };
      cv.onpointermove = ev => { if (down) draw(at(ev)); };
      cv.onpointerup = cv.onpointercancel = () => { if (!down) return; down = false; last = null; if (pts.filter(q => q[2]).length >= pts.length * .7) next(); };
      $('#wipe2', stage).onclick = () => { pts.forEach(q => { q[2] = false; }); guide(); };
      $('#clue', stage).onclick = () => say(w);
      if (j === 0) later(() => say(w), 300);
    };
    show();
  },

  /* Tưới cây: kéo giọt nước vào chậu có đúng từ, cây lớn dần rồi nở hoa */
  garden(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.lv.id === 'a7' ? 4 : 3, STAGES = ['🌱', '🌿', '🌷', '🌻'], grow = {}; let lock = true;
    stage.innerHTML = `${scene('day', [], 'bg')}${PROMPT}<div class="garden"><div class="beds" style="--k:${k}"></div><button class="wcan" aria-label="Giọt nước, kéo vào chậu">${pic('e:💧')}<span>Kéo nước vào chậu</span></button></div>`;
    const beds = $('.beds', stage), can = $('.wcan', stage), cue = cueBar(stage, L);
    const round = () => { beds.innerHTML = choices(T.w, L.names, k).map(w => `<button class="bed" data-w="${w}" aria-label="Chậu ${w}"><span class="plant">${pic('e:' + STAGES[Math.min(3, grow[w] || 0)])}</span><span class="pot2"></span><span class="tagw">${face(w, L)}</span></button>`).join(''); cue(T.w); lock = false; };
    const water = bed => {
      can.style.translate = ''; if (lock || !bed) return;
      if (bed.dataset.w !== T.w) return T.no(bed);
      lock = true; const w = T.w; grow[w] = (grow[w] || 0) + 1; $('.plant', bed).innerHTML = pic('e:' + STAGES[Math.min(3, grow[w])]); bed.classList.add('watered'); say(w);
      const more = T.yes(); later(() => more ? round() : T.end(), 1200);
    };
    draggable(can, { lock: () => lock, tap: () => say(T.w), drop: (el, x, y) => water($$('.bed', stage).find(b => inside(b, x, y))) });
    beds.onclick = ev => water(ev.target.closest('.bed'));
    round();
  },

  /* Tìm tất cả: chạm hết các ô có từ cần tìm */
  allof(L, stage, hud) {
    const rounds = 4, size = L.small ? 9 : L.lv.id === 'a5' ? 12 : 16, list = goals(L.words, rounds); let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<p class="tally"></p><div class="allgrid" style="--c:${size === 9 ? 3 : 4}"></div>`;
    const grid = $('.allgrid', stage), tally = $('.tally', stage), cue = cueBar(stage, L);
    const round = () => {
      const w = list[r], need = (L.small ? 2 : 3) + (Math.random() * 2 | 0), others = L.names.filter(x => x !== w), cells = shuffle([...Array(need).fill(w), ...Array.from({ length: size - need }, () => any(others))]); let found = 0, miss = false, lock = false;
      grid.innerHTML = cells.map(x => `<button data-w="${x}" aria-label="${x}">${face(x, L)}</button>`).join('');
      tally.textContent = `Còn ${need} ô nữa`; cue(w);
      grid.onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
        if (b.dataset.w !== w) { miss = true; slips++; buzz(); shake(b); return; }
        b.disabled = true; b.classList.add('right'); found++; beep([[600 + found * 60, 0, .1]]); tally.textContent = found < need ? `Còn ${need - found} ô nữa` : 'Đủ rồi!';
        if (found === need) { lock = true; ding(); say(w); mark(w, !miss); hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé tìm đủ ${rounds} lượt, có ${slips} lần chạm nhầm.` : `Bé tìm đủ ${rounds} lượt mà không chạm nhầm ô nào!`), 1100); }
      };
    };
    round();
  },

  /* Chụp ảnh: kéo khung máy ảnh tới đúng con vật hay đồ vật rồi bấm Chụp */
  photo(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.small ? 3 : L.lv.id === 'a5' ? 4 : 5; let things = [], fx = .5, fy = .5, lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="field safari"><div class="finder"></div></div><button class="btn snapbtn">${pic('e:📷')}Chụp!</button>`;
    const field = $('.safari', stage), finder = $('.finder', stage), cue = cueBar(stage, L);
    const round = () => {
      $$('.critter', field).forEach(x => x.remove());
      things = choices(T.w, L.names, k).map((w, i) => { const el = document.createElement('div'); el.className = 'critter'; el.innerHTML = face(w, L); field.append(el); return { el, w, x: (i + .5) / k, y: .2 + Math.random() * .6, vx: (Math.random() - .5) * .08 * L.speed, vy: (Math.random() - .5) * .06 * L.speed }; });
      cue(T.w); lock = false;
    };
    const aim = ev => { const r = field.getBoundingClientRect(); fx = clamp((ev.clientX - r.left) / r.width, 0, 1); fy = clamp((ev.clientY - r.top) / r.height, 0, 1); };
    listen(field, 'pointerdown', ev => { try { field.setPointerCapture(ev.pointerId); } catch (_) {} aim(ev); });
    listen(field, 'pointermove', aim);
    const snap = () => {
      if (lock) return; const fr = finder.getBoundingClientRect();
      const hit = things.find(t => { const b = t.el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2; return cx > fr.left && cx < fr.right && cy > fr.top && cy < fr.bottom; });
      field.classList.remove('flashy'); void field.offsetWidth; field.classList.add('flashy'); beep([[1200, 0, .05], [800, .05, .08]]);
      if (!hit) return announce('Trong khung chưa có gì');
      if (hit.w !== T.w) return T.no(hit.el);
      lock = true; hit.el.classList.add('shot2'); say(T.w); const more = T.yes(); later(() => more ? round() : T.end(), 1200);
    };
    $('.snapbtn', stage).onclick = snap;
    listen(window, 'keydown', ev => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key];
      if (d) { ev.preventDefault(); fx = clamp(fx + d[0] * .06, 0, 1); fy = clamp(fy + d[1] * .08, 0, 1); }
    });
    loop(dt => {
      const W = field.clientWidth, H = field.clientHeight, f = finder.offsetWidth;
      finder.style.transform = `translate(${fx * W - f / 2}px,${fy * H - f / 2}px)`;
      things.forEach(t => {
        if (!lock && !calm) { t.x += t.vx * dt; t.y += t.vy * dt; if (t.x < .08 || t.x > .92) t.vx *= -1; if (t.y < .12 || t.y > .88) t.vy *= -1; t.x = clamp(t.x, .08, .92); t.y = clamp(t.y, .12, .88); }
        const s = t.el.offsetWidth; t.el.style.transform = `translate(${t.x * W - s / 2}px,${t.y * H - s / 2}px)`;
      });
    });
    round();
  },

  /* Điền nguyên âm: điền a, e, i, o, u vào chỗ trống */
  vowel(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 8 : 6), V = ['a', 'e', 'i', 'o', 'u']; let keyer = () => {};
    const round = () => {
      const w = T.w, low = w.toLowerCase(), holes = [...low].map((c, i) => V.includes(c) ? i : -1).filter(i => i >= 0); let at = 0, lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><p class="spelt vow" lang="en">${[...w].map((c, i) => holes.includes(i) ? '<span class="hole2">?</span>' : `<span>${c}</span>`).join('')}</p><div class="tiles vowels">${V.map(v => `<button class="tile" lang="en" data-l="${v}">${v}</button>`).join('')}</div>`;
      const slots = $$('.hole2', stage), cur = () => slots.forEach((s, k) => s.classList.toggle('cur', k === at));
      cur(); $('#clue', stage).onclick = () => say(w);
      const press = v => {
        if (lock || !V.includes(v)) return; const i = holes[at];
        if (v !== low[i]) return T.no(slots[at]);
        slots[at].textContent = w[i]; slots[at].classList.add('on'); beep([[560, 0, .08]]);
        if (++at < holes.length) return cur();
        cur(); lock = true; say(w); const more = T.yes(); later(() => more ? round() : T.end(), 1400);
      };
      $$('.vowels .tile', stage).forEach(b => b.onclick = () => press(b.dataset.l)); keyer = press;
    };
    typing(hud, ch => keyer(ch));
    round();
  },

  /* Đếm tiếng: nghe Moo đọc một dãy từ, đếm xem từ cần tìm xuất hiện mấy lần */
  ears(L, stage, hud) {
    const rounds = 4, len = L.small ? 4 : L.lv.id === 'a5' ? 6 : 8, max = L.small ? 2 : 3; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = () => {
      const w = any(L.names), c = 1 + (Math.random() * max | 0), others = L.names.filter(x => x !== w), seq = shuffle([...Array(c).fill(w), ...Array.from({ length: len - c }, () => any(others))]); let lock = true, miss = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="earsgame"><div class="target2">${pic('b:' + w)}${L.small ? '' : word(w, '')}</div><p class="board hintline">Moo đọc một dãy từ. Bé đếm xem có mấy lần từ này nhé!</p><div class="beads">${seq.map(() => '<i></i>').join('')}</div><div class="answers" hidden><div class="opts${max === 3 ? ' four' : ''}">${Array.from({ length: max + 1 }, (_, i) => `<button data-n="${i + 1}" aria-label="${i + 1} lần"><b class="digit">${i + 1}</b></button>`).join('')}</div></div><button class="btn plain" id="re2">${icon('again')}Nghe lại</button></div>`;
      const beads = $$('.beads i', stage), box = $('.answers', stage), re = $('#re2', stage);
      const play = async () => {
        lock = true; re.disabled = true; box.hidden = true; beads.forEach(b => { b.className = ''; b.innerHTML = ''; }); say(w); await wait(1300);
        for (let j = 0; j < seq.length; j++) {
          beads[j].className = 'on'; if (noVoice()) beads[j].innerHTML = pic('b:' + seq[j]);
          await new Promise(ok => { say(seq[j], { onEnd: ok }); later(ok, 2600); }); await wait(250);
          beads[j].className = 'past'; beads[j].innerHTML = '';
        }
        box.hidden = false; re.disabled = false; lock = false;
      };
      box.onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
        if (+b.dataset.n !== c) { miss = true; slips++; buzz(); shake(b); b.disabled = true; return; }
        lock = true; b.classList.add('right'); ding(); mark(w, !miss); seq.forEach((x, j) => { if (x === w) beads[j].className = 'lit2'; }); say(w);
        hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 3), slips ? `Bé đếm đúng ${rounds} lượt, có ${slips} lần chọn lại.` : `Bé đếm đúng cả ${rounds} lượt. Tai thính quá!`), 1500);
      };
      re.onclick = () => { if (!lock) play(); };
      play();
    };
    round();
  },

  /* Nửa kia: tìm nửa còn lại của bức hình */
  halves(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.small ? 3 : 4;
    const round = () => {
      const w = T.w; let lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="scratch"><div class="join"><span class="half l">${pic('b:' + w)}</span><span class="half r gap">?</span></div><p class="board hintline">${L.small ? 'Tìm nửa còn lại của hình' : 'Tìm nửa còn lại, rồi đọc tên hình'}</p><div class="opts${k === 4 ? ' four' : ''}">${choices(w, L.names, k).map(x => `<button data-w="${x}" aria-label="Nửa hình"><span class="half r">${pic('b:' + x)}</span></button>`).join('')}</div></div>`;
      $('.opts', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
        if (b.dataset.w !== w) { b.disabled = true; return T.no(b); }
        lock = true; b.classList.add('right'); const gap = $('.gap', stage); gap.classList.remove('gap'); gap.innerHTML = pic('b:' + w); $('.join', stage).classList.add('whole');
        $('.hintline', stage).innerHTML = `${word(w, '')} <span>${clean(WORD[w][1])}</span>`; say(w);
        const more = T.yes(); later(() => more ? round() : T.end(), 1500);
      };
    };
    round();
  },

  /* Đố vui truyền hình: leo thang điểm, có quyền trợ giúp 50:50 và Hỏi Moo */
  show(L, stage, hud) {
    const n = L.small ? 5 : L.lv.id === 'a5' ? 7 : 10, list = goals(L.words, n), prize = Array.from({ length: n }, (_, i) => (i + 1) * 100); let i = 0, slips = 0, lock = true, missed = false;
    hud.steps(n); hud.at(0);
    stage.innerHTML = `${scene('night', [], 'bg')}<div class="tvshow"><ol class="ladder2">${prize.map((p, j) => `<li data-j="${j}">${p}</li>`).reverse().join('')}</ol><div class="quizcol">${PROMPT}<div class="answers"></div><div class="row lifelines"><button class="btn plain" id="half2">50:50</button><button class="btn plain" id="askmoo">${pic('moo')}Hỏi Moo</button></div></div></div>`;
    const box = $('.answers', stage), cue = cueBar(stage, L), steps = $$('.ladder2 li', stage);
    const q = () => {
      const w = list[i]; missed = false; lock = false;
      box.innerHTML = `<div class="opts four abcd">${choices(w, L.names, 4).map((x, j) => `<button data-w="${x}" aria-label="${'ABCD'[j]}: ${x}"><em>${'ABCD'[j]}</em>${face(x, L)}</button>`).join('')}</div>`;
      cue(w); steps.forEach(li => li.classList.toggle('now', +li.dataset.j === i));
    };
    box.onclick = ev => {
      const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const w = list[i];
      if (b.dataset.w !== w) { if (!missed) mark(w, false); missed = true; slips++; buzz(); shake(b); b.disabled = true; return; }
      lock = true; if (!missed) mark(w, true); b.classList.add('right'); ding(); say(w); steps.find(li => +li.dataset.j === i).classList.add('passed'); hud.at(++i);
      later(() => i < n ? q() : hud.finish(starsBy(slips, 1, 3), `Bé trả lời hết ${n} câu, giành ${prize[n - 1]} điểm${slips ? `, có ${slips} lần chọn lại` : ''}!`), 1100);
    };
    $('#half2', stage).onclick = ev => { if (lock) return; ev.currentTarget.disabled = true; shuffle($$('button:not(:disabled)', box).filter(b => b.dataset.w !== list[i])).slice(0, 2).forEach(b => { b.disabled = true; }); };
    $('#askmoo', stage).onclick = ev => { if (lock) return; ev.currentTarget.disabled = true; at1(box, list[i]).classList.add('hinted'); say(list[i]); announce('Moo nghĩ là ' + list[i]); };
    q();
  },

  /* Gõ chữ rơi: gõ nhanh các từ đang rơi trước khi chạm đất */
  typefall(L, stage, hud) {
    const goal = 8; let got = 0, slips = 0, drops = [], gap = .5, typed = '', over = false;
    hud.steps(goal); hud.at(0);
    stage.innerHTML = `${scene('night', [], 'bg')}<div class="field fallzone"></div><p class="typed" lang="en" aria-live="polite"></p><div class="tiles keys">${ABC.map(x => `<button class="tile" lang="en" data-l="${x}">${x}</button>`).join('')}<button class="tile wide" data-l="back" aria-label="Xóa chữ">${icon('back')}</button></div>`;
    const field = $('.fallzone', stage), out = $('.typed', stage);
    const paint = () => { out.textContent = typed || ' '; drops.forEach(d => d.el.classList.toggle('target3', !!typed && d.w.startsWith(typed))); };
    const add = () => {
      const live = drops.map(d => d.w), pool = L.names.filter(w => !live.includes(w) && !live.some(x => x[0] === w[0])); if (!pool.length) return;
      const w = any(pool), el = document.createElement('div'); el.className = 'fword'; el.innerHTML = `${pic('b:' + w)}<b lang="en">${w}</b>`; field.append(el);
      drops.push({ w, el, x: .05 + Math.random() * .9, y: -.1, v: .04 + got * .002 });
    };
    const press = ch => {
      if (over) return;
      if (ch === 'back') typed = typed.slice(0, -1);
      else { const t = typed + ch; if (!drops.some(d => d.w.startsWith(t))) { slips++; buzz(); shake(out); typed = ''; return paint(); } typed = t; beep([[500 + typed.length * 30, 0, .05]]); }
      const hit = drops.find(d => d.w === typed);
      if (hit) {
        hit.dead = true; hit.el.classList.add('boom'); later(() => hit.el.remove(), 400); say(hit.w); mark(hit.w, true); ding(); typed = ''; hud.at(++got);
        if (got >= goal) { over = true; later(() => hud.finish(starsBy(slips, 2, 6), `Bé gõ đúng ${goal} từ${slips ? `, có ${slips} lần gõ nhầm` : ''}!`), 800); }
      }
      paint();
    };
    $$('.keys .tile', stage).forEach(b => b.onclick = () => press(b.dataset.l));
    typing(hud, press);
    loop(dt => {
      if (over) return; if ((gap -= dt) <= 0) { gap = 3.4; add(); }
      const W = field.clientWidth, H = field.clientHeight;
      drops = drops.filter(d => {
        if (d.dead) return false; d.y += d.v * dt; const s = d.el.offsetWidth, h = d.el.offsetHeight; d.el.style.transform = `translate(${d.x * (W - s)}px,${d.y * H}px)`;
        if (d.y * H > H - h) { d.el.remove(); slips++; buzz(); mark(d.w, false); if (typed && d.w.startsWith(typed)) { typed = ''; paint(); } return false; }
        return true;
      });
    });
    paint();
  },

  /* Snap: thẻ lật liên tục, bấm Snap khi thẻ đúng với từ cần tìm */
  snap(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), gap = (L.small ? 2.2 : L.lv.id === 'a5' ? 1.7 : 1.3) * L.lv.speed / L.speed; let cur = null, timer = .8, since = 0, lock = false;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="snapzone"><div class="pile"></div><button class="btn snapit">${pic('e:👏')}Snap!</button></div>`;
    const pile = $('.pile', stage), cue = cueBar(stage, L);
    const flip = () => { const want = since >= 2 + (Math.random() * 2 | 0); cur = want ? T.w : any(L.names.filter(x => x !== T.w)); since = want ? 0 : since + 1; pile.innerHTML = `<div class="flipcard">${face(cur, L)}</div>`; beep([[700, 0, .04]]); };
    const hit = () => {
      if (lock || !cur) return; const card = pile.firstElementChild;
      if (cur !== T.w) return T.no(card);
      lock = true; card.classList.add('snapped'); say(T.w); const more = T.yes();
      later(() => { if (!more) return T.end(); lock = false; cur = null; pile.innerHTML = ''; since = 0; timer = .6; cue(T.w); }, 1000);
    };
    $('.snapit', stage).onclick = hit; pile.onclick = hit;
    listen(window, 'keydown', ev => { if (ev.key === ' ' && !ev.target.closest?.('button')) { ev.preventDefault(); hit(); } });
    loop(dt => { if (lock) return; if ((timer -= dt) <= 0) { timer = gap; flip(); } });
    cue(T.w);
  },

  /* Cặp tiếng: lật thẻ để nghe, tìm hai thẻ đọc cùng một từ */
  echo(L, stage, hud) {
    const pairs = Math.min(L.names.length, L.small ? 3 : L.lv.id === 'a5' ? 4 : 6), set = shuffle(L.names).slice(0, pairs), deck = shuffle([...set, ...set]); let open = [], got = 0, lock = false, flips = 0;
    hud.steps(pairs); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="echo"><p class="board hintline">Lật thẻ để nghe. Tìm hai thẻ đọc cùng một từ!</p><div class="cards2" style="--c:${deck.length > 6 ? 4 : 3}">${deck.map((w, i) => `<button class="sound2" data-w="${w}" aria-label="Thẻ ${i + 1}">${pic('e:🔊')}</button>`).join('')}</div></div>`;
    const back = x => { x.classList.remove('flipped'); x.innerHTML = pic('e:🔊'); };
    $('.cards2', stage).onclick = ev => {
      const b = ev.target.closest('.sound2'); if (!b || lock || b.classList.contains('flipped') || b.classList.contains('done')) return;
      b.classList.add('flipped'); say(b.dataset.w); b.innerHTML = noVoice() ? word(b.dataset.w) : pic('e:👂'); open.push(b);
      if (open.length < 2) return;
      const [a, c] = open; open = []; flips++; lock = true;
      if (a.dataset.w !== c.dataset.w) { mark(a.dataset.w, false); return later(() => { back(a); back(c); lock = false; }, 1500); }
      later(() => {
        [a, c].forEach(x => { x.classList.add('done'); x.innerHTML = `${pictureOr(WORD[x.dataset.w])}<b lang="en">${x.dataset.w}</b>`; });
        ding(); mark(a.dataset.w, true); hud.at(++got); lock = false;
        if (got === pairs) later(() => hud.finish(flips <= pairs + 2 ? 3 : flips <= pairs * 2 + 1 ? 2 : 1, `Bé tìm ra ${pairs} cặp sau ${flips} lượt lật.`), 900);
      }, 900);
    };
  }
});
