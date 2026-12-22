// Đợt trò chơi mới: úp ly, cờ thang, thi tài hai bạn, nghe viết, ổ khóa chữ, cào thẻ, phóng to thu nhỏ và chớp mắt.
// Mỗi trò nhận (L, stage, hud) như các trò khác; phần dùng chung nằm ở arcade.js và fun.js.
const wait = ms => new Promise(ok => later(ok, ms));
// Đọc một từ và đợi đọc xong.
const heard = w => new Promise(ok => { say(w, { onEnd: ok }); later(ok, 6000); });
// Nút đáp án: chữ ('txt'), hình ('pic') hoặc theo kiểu của bài (để trống).
const optFace = (w, L, kind) => kind === 'txt' ? word(w) : kind === 'pic' ? pic(w) : face(w, L);
const optRow = (list, L, kind) => `<div class="opts${list.length === 4 ? ' four' : ''}">${list.map(w => `<button data-w="${w}" aria-label="${w}">${optFace(w, L, kind)}</button>`).join('')}</div>`;
const DOTS = { 1: [[50, 50]], 2: [[30, 30], [70, 70]], 3: [[28, 28], [50, 50], [72, 72]] };
const die = n => `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="8" width="84" height="84" rx="20" fill="#fffaf0" stroke="#24303a" stroke-width="5"/>${DOTS[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10" fill="#d63a1f"/>`).join('')}</svg>`;
const ABC = [...'abcdefghijklmnopqrstuvwxyz'];

Object.assign(PLAY, {
  /* Úp ly: nhớ ly nào giấu từ cần tìm khi các ly đổi chỗ */
  cups(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), k = L.lv.id === 'a7' ? 4 : 3; let lock = true, pos = [];
    stage.innerHTML = `${scene(L.bg, [], 'bg')}${PROMPT}<div class="mugs"><div class="table" style="--k:${k}"></div></div>`;
    const table = $('.table', stage), cue = cueBar(stage, L), all = () => $$('.mug', table);
    const place = () => all().forEach((b, i) => b.style.setProperty('--x', pos[i]));
    const round = async () => {
      const set = choices(T.w, L.names, k), me = T.i; lock = true; pos = set.map((_, i) => i);
      table.innerHTML = set.map(w => `<button class="mug up" data-w="${w}" aria-label="Cái ly"><span class="under">${face(w, L)}</span><span class="lid"></span></button>`).join('');
      place(); cue(T.w);
      await wait(L.small ? 2400 : 1800);
      all().forEach(c => c.classList.remove('up'));
      await wait(600);
      const swaps = (L.small ? 2 : L.lv.id === 'a5' ? 4 : 6) + Math.min(2, me / 3 | 0), ms = calm ? 700 : Math.max(280, 560 / L.speed);
      table.style.setProperty('--t', ms + 'ms');
      for (let s = 0; s < swaps; s++) {
        const a = Math.random() * k | 0, b = (a + 1 + (Math.random() * (k - 1) | 0)) % k, ia = pos.indexOf(a), ib = pos.indexOf(b), cs = all();
        pos[ia] = b; pos[ib] = a; place(); cs[ia].classList.add('lift'); beep([[330 + s * 40, 0, .08]]);
        await wait(ms + 80); cs[ia].classList.remove('lift');
      }
      announce('Ly nào giấu từ cần tìm?'); lock = false;
    };
    table.onclick = ev => {
      const c = ev.target.closest('.mug'); if (!c || lock || c.classList.contains('up')) return;
      c.classList.add('up');
      if (c.dataset.w !== T.w) { T.no(c.firstElementChild); return later(() => c.classList.remove('up'), 1000); }
      lock = true; say(T.w); const more = T.yes(); all().forEach(x => x.classList.add('up'));
      later(() => more ? round() : T.end(), 1600);
    };
    round();
  },

  /* Cờ thang: trả lời đúng thì được đổ xúc xắc, Moo đi trên bàn cờ, gặp thang thì leo lên */
  dice(L, stage, hud) {
    const R = L.small ? 3 : 4, N = R * 4, LADDER = L.small ? { 2: 6 } : { 2: 6, 9: 13 }, k = L.lv.id === 'a7' ? 4 : 3, list = goals(L.words, 60);
    let at = 0, q = 0, slips = 0, missed = false, lock = true;
    const spot = i => { const up = i / 4 | 0; return [R - 1 - up, up % 2 ? 3 - i % 4 : i % 4]; };
    hud.steps(N - 1); hud.at(0);
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="ludo"><div class="board16" style="--rows:${R}">${Array.from({ length: N }, (_, i) => { const [r, c] = spot(i); return `<span class="sq${LADDER[i] ? ' ladder' : ''}${i === N - 1 ? ' goal' : ''}" style="grid-area:${r + 1}/${c + 1}"><em>${i + 1}</em>${LADDER[i] ? `${pic('e:🪜')}<b>+${LADDER[i] - i}</b>` : i === N - 1 ? pic('e:🏆') : ''}</span>`; }).join('')}<span class="token">${pic('moo')}</span></div>
      <div class="ask4">${PROMPT}<div class="answers"></div><button class="btn roll" hidden>${die(3)}<span>Đổ xúc xắc</span></button></div></div>`;
    const token = $('.token', stage), box = $('.answers', stage), btn = $('.roll', stage), cue = cueBar(stage, L), board = $('.board', stage);
    const put = (i, ms = 240) => { const [r, c] = spot(i); token.style.transitionDuration = ms + 'ms'; token.style.setProperty('--r', r); token.style.setProperty('--c', c); };
    const ask = () => { const w = list[q]; missed = false; lock = false; btn.hidden = true; box.hidden = false; box.innerHTML = optRow(choices(w, L.names, k), L); cue(w); };
    box.onclick = ev => {
      const b = ev.target.closest('button'), w = list[q]; if (!b || lock || b.disabled) return;
      if (b.dataset.w !== w) { if (!missed) mark(w, false); missed = true; slips++; buzz(); shake(b); b.disabled = true; return; }
      lock = true; if (!missed) mark(w, true); ding(); say(w); b.classList.add('right'); q++;
      later(() => { box.hidden = true; btn.hidden = false; board.hidden = false; board.textContent = 'Giỏi lắm! Bấm đổ xúc xắc nào.'; btn.focus({ preventScroll: true }); }, 700);
    };
    btn.onclick = async () => {
      if (btn.disabled) return; btn.disabled = true; let n = 1;
      for (let s = 0; s < 7; s++) { n = 1 + (Math.random() * 3 | 0); btn.firstElementChild.outerHTML = die(n); beep([[420 + s * 30, 0, .05]]); await wait(80); }
      board.textContent = `Được ${n} bước!`; await wait(350);
      for (let s = 0; s < n && at < N - 1; s++) { at++; put(at); hud.at(at); beep([[520 + at * 12, 0, .09]]); await wait(300); }
      if (LADDER[at]) { await wait(200); at = LADDER[at]; put(at, 700); hud.at(at); fanfare(); board.textContent = 'Leo thang lên cao!'; await wait(900); }
      btn.disabled = false;
      if (at >= N - 1) return hud.finish(starsBy(slips, 1, 4), `Moo về đích sau ${q} câu hỏi${slips ? `, có ${slips} lần chọn lại` : ', không nhầm lần nào'}.`);
      ask();
    };
    put(0); ask();
  },

  /* Thi tài hai bạn: hai người chơi chung một màn hình, ai chạm đúng trước được điểm */
  duel(L, stage, hud) {
    const n = L.small ? 5 : 7, k = L.small ? 3 : 4, list = goals(L.words, n), score = [0, 0], name = ['Bạn Xanh', 'Bạn Cam']; let i = 0, lock = true, out = [false, false];
    hud.steps(n); hud.at(0);
    const side = p => `<div class="duelside p${p}" data-p="${p}"><p class="score"><b>${name[p]}</b><span>0</span></p><div class="answers"></div></div>`;
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="duel">${side(1)}${PROMPT}${side(0)}</div>`;
    const sides = [0, 1].map(p => $(`.p${p}`, stage)), cue = cueBar(stage, L);
    const round = () => {
      const w = list[i], set = choices(w, L.names, k); out = [false, false]; lock = true;
      sides.forEach((s, p) => { s.classList.remove('out', 'won'); $('.answers', s).innerHTML = optRow(p ? shuffle(set) : set, L); });
      cue(w); later(() => { lock = false; }, 500);
    };
    const next = () => { hud.at(++i); later(() => i < n ? round() : end(), 1300); };
    const end = () => {
      const [a, b] = score, msg = a === b ? `Hai bạn hòa nhau ${a}–${b}. Cả hai đều giỏi!` : `${name[a > b ? 0 : 1]} thắng ${Math.max(a, b)}–${Math.min(a, b)}. Chơi lại để phục thù nhé!`;
      hud.finish(3, msg);
    };
    stage.querySelector('.duel').onclick = ev => {
      const b = ev.target.closest('.answers button'); if (!b || lock) return;
      const s = b.closest('.duelside'), p = +s.dataset.p, w = list[i]; if (out[p]) return;
      if (b.dataset.w !== w) {
        out[p] = true; s.classList.add('out'); buzz(); shake(b); mark(w, false);
        if (out[0] && out[1]) { lock = true; sides.forEach(x => $(`[data-w="${CSS.escape(w)}"]`, x).classList.add('right')); say(w); next(); }
        return;
      }
      lock = true; score[p]++; $('.score span', s).textContent = score[p]; s.classList.add('won'); b.classList.add('right'); ding(); say(w); mark(w, true);
      announce(`${name[p]} được điểm`); next();
    };
    round();
  },

  /* Nghe viết: nghe từ rồi gõ lại cho đúng */
  write(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 6 : 5), full = L.lv.id === 'a7'; let keyer = () => {};
    const round = () => {
      const w = T.w, low = w.toLowerCase(), r = WORD[w], got = Array(w.length).fill(null), keep = Array(w.length).fill(false); let lock = false;
      const keys = full ? ABC : [...new Set([...low, ...shuffle(ABC.filter(x => !low.includes(x))).slice(0, 4)])].sort();
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt"><button class="btn teal" id="hearit">${icon('sound')}Nghe</button><button class="btn plain" id="slowit">Nghe chậm</button><span class="board peek" ${full && !noVoice() ? 'hidden' : ''}><i>${pic('b:' + w)}</i><b>${clean(r[1])}</b></span></div>
        <p class="letters write" lang="en">${[...w].map(() => '<span></span>').join('')}</p><div class="tiles keys">${keys.map(x => `<button class="tile" lang="en" data-l="${x}">${x}</button>`).join('')}<button class="tile wide" data-l="back" aria-label="Xóa chữ">${icon('back')}</button></div>`;
      const slots = $$('.letters span', stage), paint = () => slots.forEach((s, j) => { s.textContent = got[j] ? w[j] === got[j] && keep[j] ? w[j] : got[j] : ''; s.classList.toggle('on', keep[j]); });
      const check = () => {
        if (got.every((ch, j) => ch === low[j])) { lock = true; got.forEach((_, j) => { keep[j] = true; got[j] = w[j]; }); paint(); say(w); const more = T.yes(); return later(() => more ? round() : T.end(), 1500); }
        T.no($('.letters', stage)); $('.peek', stage).hidden = false;
        got.forEach((ch, j) => { if (ch === low[j]) keep[j] = true; else slots[j].classList.add('bad'); });
        lock = true; later(() => { got.forEach((ch, j) => { if (!keep[j]) got[j] = null; }); slots.forEach(s => s.classList.remove('bad')); paint(); lock = false; say(w); }, 900);
      };
      const press = ch => {
        if (lock || !ch) return;
        if (ch === 'back') { for (let j = got.length - 1; j >= 0; j--) if (got[j] && !keep[j]) { got[j] = null; break; } return paint(); }
        const j = got.indexOf(null); if (j < 0) return; got[j] = ch; beep([[500, 0, .06]]); paint();
        if (!got.includes(null)) check();
      };
      $$('.keys .tile', stage).forEach(b => b.onclick = () => press(b.dataset.l));
      $('#hearit').onclick = () => say(w); $('#slowit').onclick = () => say(w, { rate: .55 });
      keyer = press; later(() => say(w), 350);
    };
    listen(window, 'keydown', ev => { if (hud.over || ev.ctrlKey || ev.metaKey || ev.altKey) return; if (ev.key === 'Backspace') { ev.preventDefault(); keyer('back'); } else if (/^[a-z]$/i.test(ev.key)) keyer(ev.key.toLowerCase()); });
    round();
  },

  /* Ổ khóa chữ: xoay từng bánh chữ cho đúng từ rồi mở khóa */
  lock(L, stage, hud) {
    const T = track(L, hud, L.lv.id === 'a7' ? 5 : 4), extra = L.lv.id === 'a7' ? 4 : 2;
    const round = () => {
      const w = T.w, low = w.toLowerCase(); let busy = false;
      const wheels = [...low].map(ch => { const set = shuffle([ch, ...shuffle(ABC.filter(x => x !== ch)).slice(0, extra)]); return { ch, set, at: (set.indexOf(ch) + 1 + (Math.random() * extra | 0)) % set.length }; });
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="prompt">${ask({ w })}</div><div class="padlock"><span class="shackle"></span><div class="lockbody">${wheels.map((x, i) => `<div class="wheel" data-i="${i}"><button class="spin" data-d="-1" aria-label="Chữ trước">${icon('back')}</button><b lang="en">${x.set[x.at]}</b><button class="spin" data-d="1" aria-label="Chữ sau">${icon('next')}</button></div>`).join('')}</div></div><button class="btn openit">${pic('e:🔑')}Mở khóa</button>`;
      const lockEl = $('.padlock', stage), turn = (i, d) => { const x = wheels[i], b = $$('.wheel b', stage)[i]; x.at = (x.at + d + x.set.length) % x.set.length; b.textContent = x.set[x.at]; b.classList.remove('spun', 'ok'); void b.offsetWidth; b.classList.add('spun'); beep([[380 + i * 50, 0, .05]]); };
      $$('.wheel', stage).forEach(el => el.onclick = ev => { if (busy) return; const s = ev.target.closest('.spin'); turn(+el.dataset.i, s ? +s.dataset.d : 1); });
      $('#clue').onclick = () => say(w);
      $('.openit', stage).onclick = () => {
        if (busy) return;
        if (wheels.every(x => x.set[x.at] === x.ch)) { busy = true; lockEl.classList.add('open'); say(w); const more = T.yes(); return later(() => more ? round() : T.end(), 1600); }
        T.no(lockEl); $$('.wheel b', stage).forEach((b, i) => b.classList.toggle('ok', wheels[i].set[wheels[i].at] === wheels[i].ch));
      };
    };
    round();
  },

  /* Cào thẻ: cào lớp bạc để lộ hình, đoán càng sớm càng hay */
  scratch(L, stage, hud) {
    const T = track(L, hud, L.small ? 4 : L.lv.id === 'a5' ? 5 : 6), kind = L.small ? 'pic' : 'txt', k = L.small ? 3 : 4; let early = 0;
    const round = () => {
      const w = T.w; let lock = false, open = 0, down = false, moves = 0;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="scratch"><div class="scard">${pic('b:' + w)}<canvas aria-label="Lớp bạc, cào để xem hình" role="img"></canvas></div><p class="board hintline">${L.small ? 'Cào lớp bạc rồi chọn hình giống vậy' : 'Cào lớp bạc rồi chọn từ đúng'}</p>${optRow(choices(w, L.names, k), L, kind)}</div>`;
      const card = $('.scard', stage), cv = $('canvas', stage), g = cv.getContext('2d'), ratio = Math.min(2, devicePixelRatio || 1);
      const W = cv.width = card.clientWidth * ratio, H = cv.height = card.clientHeight * ratio, grad = g.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#d9dde3'); grad.addColorStop(.5, '#a7afba'); grad.addColorStop(1, '#cdd2d9'); g.fillStyle = grad; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffffff88'; g.font = `${W * .11}px sans-serif`; g.textAlign = 'center';
      for (let s = 0; s < 9; s++) g.fillText('★', (s % 3 + .5) * W / 3, ((s / 3 | 0) + .62) * H / 3);
      g.globalCompositeOperation = 'destination-out'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = W * .16;
      let last = null;
      const at = ev => { const b = cv.getBoundingClientRect(); return [(ev.clientX - b.left) / b.width * W, (ev.clientY - b.top) / b.height * H]; };
      const rub = ev => {
        if (!down) return; const p = at(ev); g.beginPath(); g.moveTo(...(last || p)); g.lineTo(...p); g.stroke(); last = p;
        if (++moves % 8 === 0) { const d = g.getImageData(0, 0, W, H).data; let clear = 0, all = 0; for (let y = 4; y < H; y += H / 18 | 0) for (let x = 4; x < W; x += W / 18 | 0) { all++; if (d[(y * W + x | 0) * 4 + 3] < 40) clear++; } open = clear / all; if (open > .6) cv.classList.add('gone'); }
      };
      cv.onpointerdown = ev => { down = true; last = null; try { cv.setPointerCapture(ev.pointerId); } catch (_) {} rub(ev); };
      cv.onpointermove = rub; cv.onpointerup = cv.onpointercancel = () => { down = false; last = null; };
      $('.opts', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
        if (b.dataset.w !== w) { b.disabled = true; return T.no(b); }
        lock = true; if (open < .3) early++; cv.classList.add('gone'); b.classList.add('right'); say(w); const more = T.yes();
        later(() => more ? round() : T.end(early ? `Bé đoán đúng ${early} hình khi mới cào một chút xíu!` : ''), 1500);
      };
    };
    round();
  },

  /* Phóng to thu nhỏ: hình phóng rất to rồi nhỏ dần, đoán sớm là giỏi */
  zoom(L, stage, hud) {
    const T = track(L, hud, L.small ? 5 : L.lv.id === 'a5' ? 6 : 8), kind = L.small ? 'pic' : 'txt', k = L.small ? 3 : 4, secs = L.small ? 6 : L.lv.id === 'a5' ? 7 : 9, big = L.small ? 4 : L.lv.id === 'a5' ? 5.5 : 7; let early = 0;
    const round = () => {
      const w = T.w, ox = 25 + Math.random() * 50, oy = 25 + Math.random() * 50, t0 = performance.now(); let lock = false;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="scratch"><div class="lens"><div class="glass" style="transform-origin:${ox}% ${oy}%;scale:${calm ? big / 2 : big}">${pic('b:' + w)}</div></div><p class="board hintline">${L.small ? 'Hình gì đây? Chọn hình giống vậy' : 'Hình gì đây? Đoán sớm càng giỏi'}</p>${optRow(choices(w, L.names, k), L, kind)}</div>`;
      const gl = $('.glass', stage);
      later(() => { gl.style.transition = `scale ${secs}s cubic-bezier(.3,0,.7,1)`; gl.style.scale = 1; }, 80);
      $('.opts', stage).onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return;
        if (b.dataset.w !== w) { b.disabled = true; return T.no(b); }
        lock = true; if (performance.now() - t0 < secs * 500) early++; gl.style.transition = 'scale .4s'; gl.style.scale = 1; b.classList.add('right'); say(w); const more = T.yes();
        later(() => more ? round() : T.end(early ? `Có ${early} hình bé đoán ra khi còn phóng rất to. Tinh mắt quá!` : ''), 1400);
      };
    };
    round();
  },

  /* Chớp mắt: vài hình lóe lên rồi tắt, bé chọn lại đủ các hình vừa thấy */
  flash(L, stage, hud) {
    const rounds = L.small ? 4 : 5, m = Math.max(1, Math.min(L.small ? 2 : L.lv.id === 'a5' ? 3 : 4, L.names.length - 2)), show = L.small ? 1400 : L.lv.id === 'a5' ? 1000 : 750; let r = 0, slips = 0;
    hud.steps(rounds); hud.at(0);
    const round = async () => {
      const seen = shuffle(L.names).slice(0, m), rest = shuffle(L.names.filter(x => !seen.includes(x))).slice(0, Math.max(2, m)), kind = L.small ? 'pic' : L.lv.id === 'a7' ? 'txt' : r % 2 ? 'txt' : 'pic'; let found = 0, lock = true, again = true;
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="scratch"><div class="screen"><span class="shot"></span></div><p class="board hintline">Nhìn thật kỹ nhé!</p><div class="pickbox" hidden>${optRow(shuffle([...seen, ...rest]), L, kind)}<button class="btn plain replay">${icon('again')}Xem lại</button></div></div>`;
      const shot = $('.shot', stage), line = $('.hintline', stage), box = $('.pickbox', stage), opts = $('.opts', stage);
      if (seen.length + rest.length > 4) opts.classList.add('lots');
      const play = async () => {
        lock = true; box.hidden = true; line.textContent = 'Nhìn thật kỹ nhé!'; await wait(500);
        for (const w of seen) { shot.innerHTML = pic('b:' + w); shot.classList.add('on'); beep([[880, 0, .05]]); await wait(show); shot.classList.remove('on'); shot.innerHTML = ''; await wait(260); }
        shot.innerHTML = pic('e:❓'); line.textContent = `Bé vừa thấy ${m} hình nào? Chọn đủ ${m} hình nhé.`; box.hidden = false; lock = false;
      };
      $('.replay', stage).onclick = () => { if (lock || !again) return; again = false; $('.replay', stage).disabled = true; play(); };
      opts.onclick = ev => {
        const b = ev.target.closest('button'); if (!b || lock || b.disabled) return; const w = b.dataset.w;
        if (!seen.includes(w)) { slips++; buzz(); shake(b); b.disabled = true; return; }
        b.disabled = true; b.classList.add('right'); ding(); say(w); mark(w, true);
        if (++found === m) { lock = true; hud.at(++r); later(() => r < rounds ? round() : hud.finish(starsBy(slips, 1, 4), slips ? `Bé nhớ được ${rounds * m} hình, có ${slips} lần chọn nhầm.` : `Bé nhớ đúng cả ${rounds * m} hình. Trí nhớ siêu quá!`), 1200); }
      };
      play();
    };
    round();
  }
});
