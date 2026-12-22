// Hai mươi bốn trò luyện câu nữa cho phần Mẫu câu. Dùng chung dữ liệu TALK của từng chủ đề.

/* ---------- Dữ liệu dùng chung ---------- */
const plain = s => talkText(s).replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim();
const toks = s => plain(s).split(' ');
const core = w => w.replace(/^[^\w']+|[^\w']+$/g, '');
const same = (a, b) => core(a).toLowerCase() === core(b).toLowerCase();
const uniq = a => [...new Set(a)];
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const maxLen = lv => lv.id === 'a3' ? 4 : lv.id === 'a5' ? 6 : 8;

// Câu đơn (không phải cặp hỏi – đáp), mỗi câu một lần.
const lines1 = T => { const seen = new Set(); return T.rows.filter(r => !r.en.includes(' – ') && !seen.has(plain(r.en)) && seen.add(plain(r.en))); };
// Câu vừa sức theo độ tuổi; chủ đề ít câu ngắn thì nới thêm hai từ.
const shortRows = (T, lv, min = 3) => {
  const fit = extra => lines1(T).filter(r => { const n = toks(r.en).length; return n >= min && n <= maxLen(lv) + extra; });
  const a = fit(0); return a.length >= 4 ? a : fit(2);
};
// Bỏ câu trùng chữ hoặc trùng nghĩa để bé nối không bị hai đáp án giống nhau.
const distinct = (list, k) => { const en = new Set(), vi = new Set(), out = []; for (const r of shuffle(list)) { const a = plain(r.en), b = r.vi; if (en.has(a) || vi.has(b)) continue; en.add(a); vi.add(b); out.push(r); if (out.length === k) break; } return out; };
// Câu có đúng một từ vựng in đậm, tách thành phần trước và sau từ đó.
const gapOf = T => lines1(T).map(r => {
  const k = talkWords(r.en); if (k.length !== 1) return null;
  const t = plain(r.en), w = k[0].show, m = t.match(new RegExp(`(^|[^\\w])(${escRe(w)})(?![\\w])`)); if (!m) return null;
  const at = m.index + m[1].length; return { r, w, key: k[0].w, before: t.slice(0, at), after: t.slice(at + w.length) };
}).filter(Boolean);
const picRows = T => { const { pics } = mooOf(T), items = gapOf(T).filter(x => pics.has(x.key)); return { pics, items, keys: uniq(items.map(x => x.key)) }; };
const huntOf = T => lines1(T).map(r => {
  const t = toks(r.en), ks = talkWords(r.en).map(k => k.show.toLowerCase()); if (!ks.length || ks.some(k => k.includes(' '))) return null;
  const hit = t.map((w, j) => ks.includes(core(w).toLowerCase()) ? j : -1).filter(j => j >= 0); return hit.length ? { r, t, hit: new Set(hit), ks: talkWords(r.en) } : null;
}).filter(Boolean);
const nextOf = T => T.talks.flatMap(d => d.lines.slice(0, -1).map((l, j) => ({ d, a: l, b: d.lines[j + 1] })));
const fillOf = T => T.talks.flatMap(d => d.lines.slice(1, -1).map((l, j) => ({ d, a: d.lines[j], m: l, c: d.lines[j + 2] })));
const spellOf = T => gapOf(T).filter(x => /^[a-z]{3,8}$/i.test(x.w));
const punctOf = T => lines1(T).filter(r => /[.?!]$/.test(plain(r.en)) && toks(r.en).length >= 2);
const SHORTS = {
  Yes: ['Yes, it is.', 'Yes, I do.', 'Yes, I can.', 'Yes, they are.', 'Yes, I am.', 'Yes, there is.', 'Yes, she does.', 'Yes, he can.', 'Yes, I did.'],
  No: ["No, it isn't.", "No, I don't.", "No, I can't.", "No, they aren't.", "No, I'm not.", "No, there isn't.", "No, she doesn't.", "No, he can't.", "No, I didn't."]
};
const ynOf = T => qaOf(T).map(x => { const m = talkText(x.a).match(/^(Yes|No),\s*[^.!?]+[.!?]/); return m ? { ...x, short: m[0].replace(/[!?]$/, '.'), yes: m[1] } : null; }).filter(Boolean);
const SMALL = [['is', 'are', 'am'], ['a', 'an'], ['in', 'on', 'under'], ['do', 'does'], ['has', 'have'], ['was', 'were']];
const smallOf = T => lines1(T).map(r => { const t = toks(r.en), js = t.map((w, j) => SMALL.some(f => f.includes(core(w).toLowerCase())) && core(w) === core(w).toLowerCase() ? j : -1).filter(j => j >= 0); return js.length ? { r, t, js } : null; }).filter(Boolean);
const askOf = T => { const q = uniq(qaOf(T).map(x => plain(x.q)).concat(lines1(T).map(r => plain(r.en)).filter(s => s.endsWith('?')))), s = lines1(T).map(r => plain(r.en)).filter(x => /[.!]$/.test(x)); return { q, s }; };

/* ---------- Khung chơi dùng chung ---------- */
// Chạy n lượt: draw(st, step) vẽ một lượt; bé làm xong lượt thì gọi step(). Hết lượt thì chấm sao theo số lần nhầm.
function rounds(n, hud, what, draw, a = 1, b = 3) {
  const st = { i: 0, slips: 0 }; let busy = false;
  hud.steps(n); hud.at(0);
  const step = (ms = 1600) => { if (busy) return; busy = true; hud.at(++st.i); afterSay(() => { busy = false; st.i < n ? draw(st, step) : hud.finish(starsBy(st.slips, a, b), doneMsg(st.slips, what)); }, ms); };
  draw(st, step);
}
const arena = (C, html) => `${scene(C.bg, [], 'bg')}<div class="arena">${html}</div>`;
const sayBtn = (id, label = 'Nghe') => `<button class="btn teal" id="${id}">${icon('sound')}${label}</button>`;
const sayOn = (stage, id, text, auto = true) => { $('#' + id, stage).onclick = () => talkSay(text); if (auto) later(() => talkSay(text), 400); };
const optBtns = (opts, ok, html, cls = '') => `<div class="topts ${cls}">${opts.map(x => `<button data-ok="${x === ok ? 1 : 0}" lang="en">${html(x)}</button>`).join('')}</div>`;
const others = (pool, not, k, key = x => x) => shuffle(uniq(pool.map(key)).filter(x => !not(x))).slice(0, k);

// Bảng nối hai cột: trái là tiếng Anh hoặc câu hỏi, phải là nghĩa hoặc câu đáp.
function matchBoard(stage, C, st, step, pairs, hint) {
  const order = shuffle(pairs.map((_, j) => j)); let pick = null, left = pairs.length;
  stage.innerHTML = arena(C, `<p class="board hintline">${hint}</p><div class="tk-pair"><div class="tk-col l">${pairs.map((p, j) => `<button data-j="${j}" lang="en">${p.l}</button>`).join('')}</div><div class="tk-col r">${order.map(j => `<button data-j="${j}">${pairs[j].r}</button>`).join('')}</div></div>`);
  tapIn($('.tk-pair', stage), b => {
    if (b.parentElement.classList.contains('l')) { $$('.tk-col.l button', stage).forEach(x => x.classList.toggle('sel', x === b)); pick = b; talkSay(pairs[+b.dataset.j].say); return; }
    if (!pick) { shake(b); announce('Bé chạm một câu ở cột bên trái trước nhé.'); return; }
    if (pick.dataset.j !== b.dataset.j) { st.slips++; buzz(); shake(b); return; }
    const m = 'm' + (pairs.length - left); [pick, b].forEach(x => { x.disabled = true; x.classList.remove('sel'); x.classList.add('done', m); }); pick = null; beep([[600 + left * 40, 0, .1]]);
    if (--left === 0) { ding(); step(1200); }
  });
}

/* ---------- Danh sách trò ---------- */
TGAMES.push(
  { id: 'order', vi: 'Xếp từ thành câu', art: 'e:🧩', how: 'Các từ bị xáo trộn. Đọc nghĩa tiếng Việt rồi chạm từng từ theo đúng thứ tự để xếp thành câu.' },
  { id: 'gap', vi: 'Điền từ còn thiếu', art: 'e:✏️', how: 'Câu bị mất một từ vựng. Chọn từ đúng để điền vào chỗ trống.' },
  { id: 'hear', vi: 'Nghe và chọn câu', art: 'e:👂', how: 'Moo nói một câu. Bé nghe thật kỹ rồi chọn câu Moo vừa nói.' },
  { id: 'meaning', vi: 'Câu này nghĩa là gì?', art: 'e:💡', how: 'Đọc và nghe câu tiếng Anh, rồi chọn nghĩa tiếng Việt đúng.' },
  { id: 'pairs', vi: 'Nối câu với nghĩa', art: 'e:🔗', how: 'Chạm một câu tiếng Anh ở cột trái, rồi chạm nghĩa của nó ở cột phải.' },
  { id: 'qmatch', vi: 'Nối hỏi với đáp', art: 'e:❓', how: 'Chạm một câu hỏi ở cột trái, rồi chạm câu trả lời hợp với nó ở cột phải.' },
  { id: 'truefalse', vi: 'Đúng hay sai?', art: 'e:✅', how: 'Nhìn hình và đọc câu. Câu nói đúng với hình thì chọn Đúng, không đúng thì chọn Sai.' },
  { id: 'picsay', vi: 'Câu nào hợp với hình?', art: 'e:🖼️', how: 'Nhìn hình rồi chọn câu tiếng Anh nói về hình đó.' },
  { id: 'wordhunt', vi: 'Săn từ vựng', art: 'e:🔎', how: 'Trong câu có từ vựng của chủ đề đang trốn. Đọc gợi ý rồi chạm vào từ đó.' },
  { id: 'nextline', vi: 'Câu nói tiếp theo', art: 'e:💭', how: 'Đọc câu vừa nói trong cuộc trò chuyện, rồi chọn câu người kia sẽ nói tiếp.' },
  { id: 'spellin', vi: 'Ráp chữ vào câu', art: 'e:🔤', how: 'Câu còn thiếu một từ. Chạm từng chữ cái theo đúng thứ tự để ghép thành từ đó.', age: 'Hợp với bé từ 6 tuổi' },
  { id: 'balloon', vi: 'Bóng bay chữ', art: 'e:🎈', how: 'Các quả bóng bay chở từ đang bay lên. Chạm vào quả bóng có từ còn thiếu trong câu.' },
  { id: 'train', vi: 'Toa tàu bị thiếu', art: 'e:🚂', how: 'Đoàn tàu câu bị rơi mất một toa. Chọn toa đúng để tàu chạy tiếp.' },
  { id: 'punct', vi: 'Chấm, hỏi hay than?', art: 'e:❗', how: 'Nghe giọng đọc và đọc câu, rồi chọn dấu đặt cuối câu: dấu chấm, dấu hỏi hay dấu chấm than.', age: 'Hợp với bé từ 6 tuổi' },
  { id: 'yesno', vi: 'Trả lời Yes hay No', art: 'e:👍', how: 'Đọc câu hỏi và nhìn ngón tay cái: giơ lên là đồng ý, chúc xuống là không. Chọn câu trả lời ngắn đúng mẫu.', age: 'Hợp với bé từ 6 tuổi' },
  { id: 'fixit', vi: 'Sửa câu sai', art: 'e:🛠️', how: 'Có một từ bị nhầm trong câu. Đọc nghĩa tiếng Việt rồi chạm vào từ sai để sửa lại.' },
  { id: 'memory', vi: 'Lật thẻ câu', art: 'e:🃏', how: 'Lật hai thẻ một lần. Tìm cặp thẻ gồm câu tiếng Anh và nghĩa tiếng Việt của nó.' },
  { id: 'rush', vi: 'Nhanh tay 60 giây', art: 'e:⏱️', how: 'Đọc nghĩa tiếng Việt và chọn câu tiếng Anh thật nhanh. Bé trả lời đúng được bao nhiêu câu trước khi hết giờ?' },
  { id: 'askortell', vi: 'Hỏi hay kể?', art: 'e:🧺', how: 'Câu đã mất dấu cuối. Nghe giọng đọc rồi bỏ câu vào giỏ Câu hỏi hoặc giỏ Câu kể.' },
  { id: 'smallword', vi: 'Từ nhỏ mà có võ', art: 'e:🔡', how: 'Điền từ nhỏ còn thiếu: is hay are, a hay an, in hay on… Từ nhỏ nhưng rất quan trọng!', age: 'Hợp với bé từ 6 tuổi' },
  { id: 'bingo', vi: 'Bingo hình', art: 'e:🎱', how: 'Moo đọc một câu. Bé chạm vào hình được nhắc tới. Đủ một hàng ngang, dọc hoặc chéo là Bingo!' },
  { id: 'fishing', vi: 'Câu cá xếp câu', art: 'e:🎣', how: 'Mỗi chú cá mang một từ. Câu từng chú cá theo đúng thứ tự để ghép thành câu.' },
  { id: 'rightone', vi: 'Câu nào đúng?', art: 'e:🕵️', how: 'Có ba câu trông gần giống nhau, nhưng chỉ một câu viết đúng. Bé làm thám tử tìm câu đúng nhé.' },
  { id: 'dialogfill', vi: 'Điền lời thoại', art: 'e:🗨️', how: 'Cuộc trò chuyện bị mất câu ở giữa. Đọc câu trước và câu sau, rồi chọn câu còn thiếu.' }
);

Object.assign(TALK_OK, {
  order: T => shortRows(T, level()).length >= 3,
  gap: T => { const g = gapOf(T); return g.length >= 4 && uniq(g.map(x => x.w)).length >= 3; },
  hear: T => shortRows(T, level(), 2).length >= 4,
  meaning: T => uniq(T.rows.map(r => r.vi)).length >= 4,
  pairs: T => distinct(shortRows(T, level(), 2), 4).length >= 3,
  qmatch: T => uniq(qaOf(T).map(x => x.a)).length >= 4,
  truefalse: T => { const p = picRows(T); return p.items.length >= 3 && p.pics.size >= 4; },
  picsay: T => picRows(T).keys.length >= 3,
  wordhunt: T => huntOf(T).length >= 3,
  nextline: T => nextOf(T).length >= 3 && T.talks.flatMap(d => d.lines).length >= 6,
  spellin: T => spellOf(T).length >= 3,
  balloon: T => { const g = gapOf(T); return g.length >= 3 && uniq(g.map(x => x.w)).length >= 4; },
  train: T => shortRows(T, level()).length >= 3,
  punct: T => { const p = punctOf(T); return p.length >= 4 && uniq(p.map(r => plain(r.en).at(-1))).length >= 2; },
  yesno: T => ynOf(T).length >= 3,
  fixit: T => { const g = gapOf(T).filter(x => !x.w.includes(' ')); return g.length >= 3 && uniq(g.map(x => x.w)).length >= 3; },
  memory: T => distinct(shortRows(T, level(), 2), 4).length >= 3,
  rush: T => uniq(lines1(T).map(r => r.vi)).length >= 6,
  askortell: T => { const a = askOf(T); return a.q.length >= 2 && a.s.length >= 2; },
  smallword: T => smallOf(T).length >= 3,
  bingo: T => picRows(T).keys.length >= 4,
  fishing: T => shortRows(T, level()).length >= 3,
  rightone: T => lines1(T).filter(r => toks(r.en).length >= 3).length >= 3,
  dialogfill: T => fillOf(T).length >= 3
});

/* ---------- Cách chơi ---------- */
Object.assign(TPLAY, {
  /* Xếp từ thành câu: chạm các từ theo đúng thứ tự */
  order(T, stage, hud, C) {
    const list = deal(shortRows(T, C.lv), 6);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const r = list[st.i], want = toks(r.en).map(core); let at = 0;
      stage.innerHTML = arena(C, `<div class="goalvi"><b>${esc(r.vi)}</b></div><p class="tk-line" lang="en">${want.map(() => '<span class="tk-slot"></span>').join('')}</p>
        <div class="tk-tiles">${shuffle(want).map(w => `<button lang="en">${esc(w)}</button>`).join('')}</div>${sayBtn('tkSay', 'Nghe câu')}`);
      sayOn(stage, 'tkSay', plain(r.en), C.lv.id === 'a3');
      const slots = $$('.tk-slot', stage);
      tapIn($('.tk-tiles', stage), b => {
        if (b.textContent !== want[at]) { st.slips++; buzz(); shake(b); return; }
        b.disabled = true; b.classList.add('used'); slots[at].textContent = want[at]; slots[at].classList.add('on'); beep([[520 + at * 50, 0, .08]]);
        if (++at < want.length) return;
        ding(); talkSay(plain(r.en)); step(1900);
      });
    }, 1, 4);
  },

  /* Điền từ còn thiếu */
  gap(T, stage, hud, C) {
    const items = gapOf(T), words = uniq(items.map(x => x.w)), list = deal(items, 8);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], opts = shuffle([x.w, ...others(words, w => same(w, x.w), 2)]);
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${esc(x.before)}<u class="tk-blank">?</u>${esc(x.after)}</p><small>${esc(x.r.vi)}</small></div>
        <p class="board hintline">Chọn từ còn thiếu</p>${optBtns(opts, x.w, esc, 'tk-row')}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); const u = $('.tk-blank', stage); u.textContent = x.w; u.classList.add('on'); ding(); talkSay(plain(x.r.en)); step(1800); });
    });
  },

  /* Nghe và chọn câu */
  hear(T, stage, hud, C) {
    const pool = shortRows(T, C.lv, 2), list = deal(pool, 8);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const r = list[st.i], line = plain(r.en), opts = shuffle([line, ...others(pool, s => s === line, 2, y => plain(y.en))]);
      stage.innerHTML = arena(C, `<button class="tk-ear" id="tkEar">${pic('e:👂')}<b>Nghe lại</b></button><p class="board hintline">Moo vừa nói câu nào?</p>${optBtns(opts, line, esc)}`);
      sayOn(stage, 'tkEar', line);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); b.insertAdjacentHTML('beforeend', `<small>${esc(r.vi)}</small>`); ding(); talkSay(line); step(1900); });
    });
  },

  /* Câu này nghĩa là gì? */
  meaning(T, stage, hud, C) {
    const pool = T.rows, list = deal(pool, 8);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const r = list[st.i], opts = shuffle([r.vi, ...others(pool, v => v === r.vi, 2, y => y.vi)]);
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${qaHTML(r.en)}</p>${sayBtn('tkSay')}</div><p class="board hintline">Câu này nghĩa là gì?</p>
        <div class="topts">${opts.map(v => `<button data-ok="${v === r.vi ? 1 : 0}">${esc(v)}</button>`).join('')}</div>`);
      sayOn(stage, 'tkSay', sayable(r.en));
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); ding(); step(1500); });
    });
  },

  /* Nối câu với nghĩa */
  pairs(T, stage, hud, C) {
    const pool = shortRows(T, C.lv, 2), k = C.lv.id === 'a3' ? 3 : 4, n = 2;
    rounds(n, hud, `${n} bảng nối`, (st, step) => {
      const set = distinct(pool, k);
      matchBoard(stage, C, st, step, set.map(r => ({ l: esc(plain(r.en)), r: esc(r.vi), say: plain(r.en) })), 'Chạm một câu tiếng Anh, rồi chạm nghĩa của nó');
    }, 1, 3);
  },

  /* Nối hỏi với đáp */
  qmatch(T, stage, hud, C) {
    const qa = qaOf(T), k = C.lv.id === 'a3' ? 3 : 4, n = 2;
    rounds(n, hud, `${n} bảng nối`, (st, step) => {
      const seenQ = new Set(), seenA = new Set(), set = shuffle(qa).filter(x => !seenQ.has(x.q) && !seenA.has(x.a) && seenQ.add(x.q) && seenA.add(x.a)).slice(0, k);
      matchBoard(stage, C, st, step, set.map(x => ({ l: talkHTML(x.q), r: `<span lang="en">${talkHTML(x.a)}</span>`, say: talkText(x.q) })), 'Chạm một câu hỏi, rồi chạm câu trả lời hợp với nó');
    }, 1, 3);
  },

  /* Đúng hay sai? Hình có khớp với câu không */
  truefalse(T, stage, hud, C) {
    const { pics, items } = picRows(T), keys = [...pics.keys()], list = deal(items, 8), lies = new Set(shuffle([...list.keys()]).slice(0, Math.floor(list.length / 2)));
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], lie = lies.has(st.i), shown = lie ? shuffle(keys.filter(k => k !== x.key))[0] : x.key, row = pics.get(shown);
      stage.innerHTML = arena(C, `<div class="tk-tf"><span class="tk-pic">${picOf(row)}</span><div class="tk-card"><p lang="en">${talkHTML(x.r.en)}</p><small>${esc(x.r.vi)}</small></div></div>
        <div class="tk-yn"><button data-ok="${lie ? 0 : 1}">${pic('e:👍')}Đúng</button><button data-ok="${lie ? 1 : 0}">${pic('e:👎')}Sai</button></div>`);
      later(() => talkSay(plain(x.r.en)), 400);
      choose($('.tk-yn', stage), () => st.slips++, b => { b.classList.add('right'); ding(); if (lie) announce(`Đúng rồi, hình này là ${row[1]}.`); step(1400); });
    });
  },

  /* Câu nào hợp với hình? */
  picsay(T, stage, hud, C) {
    const { pics, items, keys } = picRows(T), list = deal(keys, Math.min(8, Math.max(6, keys.length)));
    rounds(list.length, hud, `${list.length} hình`, (st, step) => {
      const key = list[st.i], ok = shuffle(items.filter(x => x.key === key))[0], wrong = shuffle(items.filter(x => x.key !== key)).filter((x, j, a) => a.findIndex(y => y.key === x.key) === j).slice(0, 2), opts = shuffle([ok, ...wrong]);
      stage.innerHTML = arena(C, `<span class="tk-pic big">${picOf(pics.get(key))}</span><p class="board hintline">Câu nào nói về hình này?</p>${optBtns(opts, ok, y => esc(plain(y.r.en)))}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); b.insertAdjacentHTML('beforeend', `<small>${esc(ok.r.vi)}</small>`); ding(); talkSay(plain(ok.r.en)); step(1900); });
    });
  },

  /* Săn từ vựng trong câu */
  wordhunt(T, stage, hud, C) {
    const list = deal(huntOf(T), 6);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], hint = uniq(x.ks.map(k => (ROWS.get(k.w) || ROWS.get(k.w.toLowerCase()) || [])[1]).filter(Boolean)); let left = x.hit.size;
      stage.innerHTML = arena(C, `<p class="board hintline">Tìm ${left > 1 ? left + ' từ' : 'từ'} có nghĩa là: <b>${esc(hint.join(', ') || 'từ vựng của chủ đề')}</b></p>
        <p class="tk-words" lang="en">${x.t.map((w, j) => `<button data-j="${j}">${esc(w)}</button>`).join('')}</p><p class="tk-vi">${esc(x.r.vi)}</p>${sayBtn('tkSay', 'Nghe câu')}`);
      sayOn(stage, 'tkSay', plain(x.r.en), false);
      tapIn($('.tk-words', stage), b => {
        if (!x.hit.has(+b.dataset.j)) { st.slips++; buzz(); shake(b); return; }
        b.disabled = true; b.classList.add('found2'); beep([[700, 0, .1]]);
        if (--left === 0) { ding(); talkSay(plain(x.r.en)); step(1800); }
      });
    });
  },

  /* Câu nói tiếp theo trong hội thoại */
  nextline(T, stage, hud, C) {
    const all = T.talks.flatMap(d => d.lines), list = deal(nextOf(T), 6);
    rounds(list.length, hud, `${list.length} lượt nói`, (st, step) => {
      const x = list[st.i], opts = shuffle([x.b, ...shuffle(all.filter(l => plain(l.en) !== plain(x.b.en) && plain(l.en) !== plain(x.a.en))).filter((l, j, a) => a.findIndex(y => plain(y.en) === plain(l.en)) === j).slice(0, 2)]);
      stage.innerHTML = arena(C, `<p class="board hintline">${esc(x.d.title)} · ${esc(x.d.place)}</p>
        <div class="tk-talk"><div class="tk-bub"><span class="av">${avatar(x.a.who)}</span><p><b>${esc(x.a.who)}</b><span lang="en">${talkHTML(x.a.en)}</span><small>${esc(x.a.vi)}</small></p></div>
        <div class="tk-bub me"><span class="av">${avatar(x.b.who)}</span><p><b>${esc(x.b.who)}</b><span class="tk-blank">?</span></p></div></div>
        ${optBtns(opts, x.b, l => talkHTML(l.en))}`);
      later(() => talkSay(sayable(x.a.en)), 400);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); const s = $('.tk-bub.me .tk-blank', stage); s.outerHTML = `<span lang="en">${talkHTML(x.b.en)}</span><small>${esc(x.b.vi)}</small>`; ding(); talkSay(sayable(x.b.en)); step(2000); });
    });
  },

  /* Ráp chữ vào câu */
  spellin(T, stage, hud, C) {
    const list = deal(spellOf(T), 5);
    rounds(list.length, hud, `${list.length} từ`, (st, step) => {
      const x = list[st.i], word = x.w.toLowerCase(), extra = C.lv.id === 'a7' ? shuffle([...'abcdefghiklmnoprstuwy'].filter(c => !word.includes(c))).slice(0, 2) : [];
      let at = 0;
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${esc(x.before)}<span class="tk-letters">${[...word].map(() => '<i></i>').join('')}</span>${esc(x.after)}</p><small>${esc(x.r.vi)}</small></div>
        <div class="tk-tiles abc">${shuffle([...word, ...extra]).map(c => `<button>${c}</button>`).join('')}</div>${sayBtn('tkSay', 'Nghe từ')}`);
      sayOn(stage, 'tkSay', x.w);
      const cells = $$('.tk-letters i', stage), box = $('.tk-tiles', stage);
      const glow = () => { if (C.lv.id !== 'a3') return; $$('button', box).forEach(b => b.classList.remove('hint')); [...$$('button', box)].find(b => !b.disabled && b.textContent === word[at])?.classList.add('hint'); };
      glow();
      tapIn(box, b => {
        if (b.textContent !== word[at]) { st.slips++; buzz(); shake(b); return; }
        b.disabled = true; b.classList.remove('hint'); cells[at].textContent = word[at]; cells[at].classList.add('on'); beep([[500 + at * 60, 0, .08]]);
        if (++at < word.length) return glow();
        ding(); talkSay(plain(x.r.en)); step(1900);
      });
    }, 1, 4);
  },

  /* Bóng bay chữ: chạm quả bóng có từ còn thiếu */
  balloon(T, stage, hud, C) {
    const items = gapOf(T), words = uniq(items.map(x => x.w)), list = deal(items, 6), hues = ['#ff6b6b', '#ffb703', '#4cc9f0', '#80ed99', '#c77dff'];
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], opts = shuffle([x.w, ...others(words, w => same(w, x.w), C.lv.id === 'a3' ? 2 : 3)]);
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${esc(x.before)}<u class="tk-blank">?</u>${esc(x.after)}</p><small>${esc(x.r.vi)}</small></div>
        <div class="tk-sky">${opts.map((w, j) => `<button class="tk-bal" data-ok="${w === x.w ? 1 : 0}" lang="en" style="--x:${8 + j * (84 / opts.length)}%;--c:${hues[(j + st.i) % hues.length]};--d:${7 + (j % 3) * 1.6}s;--dl:-${(j * 2.3) % 6}s">${esc(w)}</button>`).join('')}</div>`);
      choose($('.tk-sky', stage), () => st.slips++, b => { b.classList.add('pop'); const u = $('.tk-blank', stage); u.textContent = x.w; u.classList.add('on'); ding(); talkSay(plain(x.r.en)); step(1700); });
    });
  },

  /* Toa tàu bị thiếu: điền từ bất kỳ còn thiếu trong câu */
  train(T, stage, hud, C) {
    const pool = shortRows(T, C.lv), list = deal(pool, 6), bag = uniq(pool.flatMap(r => toks(r.en).map(core)).filter(Boolean));
    rounds(list.length, hud, `${list.length} đoàn tàu`, (st, step) => {
      const r = list[st.i], t = toks(r.en), j = Math.random() * t.length | 0, want = core(t[j]), opts = shuffle([want, ...others(bag, w => same(w, want), 2)]);
      stage.innerHTML = arena(C, `<p class="board hintline">${esc(r.vi)}</p><div class="tk-train" lang="en"><span class="loco">${pic('e:🚂')}</span>${t.map((w, k) => `<span class="car${k === j ? ' gapcar' : ''}">${k === j ? '?' : esc(w)}</span>`).join('')}</div>
        ${optBtns(opts, want, esc, 'tk-row')}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); const g = $('.gapcar', stage); g.textContent = t[j]; g.classList.add('on'); $('.tk-train', stage).classList.add('go'); ding(); talkSay(plain(r.en)); step(1900); });
    });
  },

  /* Chấm, hỏi hay than? */
  punct(T, stage, hud, C) {
    const list = deal(punctOf(T), 8), MARKS = [['.', 'Dấu chấm'], ['?', 'Dấu hỏi'], ['!', 'Dấu chấm than']];
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const r = list[st.i], s = plain(r.en), end = s.at(-1);
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${esc(s.slice(0, -1))}<u class="tk-blank">_</u></p><small>${esc(r.vi.replace(/[.?!]+$/, ''))}</small>${sayBtn('tkSay')}</div>
        <p class="board hintline">Cuối câu đặt dấu gì?</p><div class="tk-yn three">${MARKS.map(m => `<button data-ok="${m[0] === end ? 1 : 0}"><b>${m[0]}</b>${m[1]}</button>`).join('')}</div>`);
      sayOn(stage, 'tkSay', s);
      choose($('.tk-yn', stage), () => st.slips++, b => { b.classList.add('right'); const u = $('.tk-blank', stage); u.textContent = end; u.classList.add('on'); ding(); step(1400); });
    });
  },

  /* Trả lời ngắn Yes/No đúng mẫu */
  yesno(T, stage, hud, C) {
    const list = deal(ynOf(T), 6);
    rounds(list.length, hud, `${list.length} câu hỏi`, (st, step) => {
      const x = list[st.i], opts = shuffle([x.short, ...others(SHORTS[x.yes], s => same(s, x.short) || s.toLowerCase() === x.short.toLowerCase(), 2)]);
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${talkHTML(x.q)}</p><small>${esc(x.vq)}</small>${sayBtn('tkSay')}</div>
        <p class="board hintline">${pic(x.yes === 'Yes' ? 'e:👍' : 'e:👎')} Câu trả lời là <b>${x.yes === 'Yes' ? 'Có' : 'Không'}</b>. Chọn câu trả lời đúng mẫu.</p>${optBtns(opts, x.short, esc)}`);
      sayOn(stage, 'tkSay', talkText(x.q));
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); b.innerHTML = `${talkHTML(x.a)}<small>${esc(x.va)}</small>`; ding(); talkSay(talkText(x.a)); step(2100); });
    });
  },

  /* Sửa câu sai: tìm từ bị nhầm */
  fixit(T, stage, hud, C) {
    const items = gapOf(T).filter(x => !x.w.includes(' ')), words = uniq(items.map(x => x.w)), list = deal(items, 6);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], bad = others(words, w => same(w, x.w), 1)[0], t = (x.before + bad + x.after).split(' '), j = t.findIndex(w => core(w) === bad);
      stage.innerHTML = arena(C, `<p class="board hintline">Câu này muốn nói: <b>${esc(x.r.vi)}</b><br>Chạm vào từ bị nhầm.</p><p class="tk-words" lang="en">${t.map((w, k) => `<button data-ok="${k === j ? 1 : 0}">${esc(w)}</button>`).join('')}</p>`);
      choose($('.tk-words', stage), () => st.slips++, b => { b.classList.add('fixed'); b.textContent = t[j].replace(bad, x.w); ding(); talkSay(plain(x.r.en)); step(1900); });
    });
  },

  /* Lật thẻ câu */
  memory(T, stage, hud, C) {
    const pool = shortRows(T, C.lv, 2), k = C.lv.id === 'a3' ? 3 : 4, n = 2;
    rounds(n, hud, `${n} bàn thẻ`, (st, step) => {
      const set = distinct(pool, k), cards = shuffle(set.flatMap((r, j) => [{ j, en: 1, text: plain(r.en) }, { j, en: 0, text: r.vi }])); let open = [], lock = false, left = set.length;
      stage.innerHTML = arena(C, `<p class="board hintline">Lật hai thẻ: tìm câu tiếng Anh và nghĩa của nó</p><div class="tk-mem">${cards.map((c, i) => `<button data-i="${i}" aria-label="Thẻ ${i + 1}"><span class="back">${pic('moo')}</span><span class="face"${c.en ? ' lang="en"' : ''}>${esc(c.text)}</span></button>`).join('')}</div>`);
      tapIn($('.tk-mem', stage), b => {
        if (lock || b.classList.contains('up')) return;
        const c = cards[+b.dataset.i]; b.classList.add('up'); if (c.en) talkSay(c.text); open.push(b);
        if (open.length < 2) return;
        const [p, q] = open.map(x => cards[+x.dataset.i]), pair = open; open = [];
        if (p.j === q.j && p.en !== q.en) { pair.forEach(x => { x.disabled = true; x.classList.add('done'); }); beep([[660, 0, .12]]); if (--left === 0) { ding(); step(1300); } return; }
        st.slips++; lock = true; later(() => { pair.forEach(x => x.classList.remove('up')); lock = false; }, 1100);
      });
    }, 2, 5);
  },

  /* Nhanh tay 60 giây */
  rush(T, stage, hud, C) {
    const pool = lines1(T), goal = 10, time = C.lv.id === 'a3' ? 90 : 60; let got = 0, slips = 0, left = time, over = false;
    hud.steps(goal); hud.at(0);
    stage.innerHTML = arena(C, `<div class="tk-timer"><i></i><b>${time}</b></div><div class="tk-q"></div>`);
    const bar = $('.tk-timer i', stage), num = $('.tk-timer b', stage), box = $('.tk-q', stage);
    const end = () => { if (over) return; over = true; hud.finish(got >= 8 ? 3 : got >= 5 ? 2 : 1, got >= goal ? `Bé trả lời đúng cả ${goal} câu khi còn ${Math.ceil(left)} giây!` : `Bé trả lời đúng ${got} câu trong ${time} giây${slips ? `, chọn lại ${slips} lần` : ''}.`); };
    const ask = () => {
      const r = shuffle(pool)[0], line = plain(r.en), opts = shuffle([line, ...others(pool, s => s === line, 2, y => plain(y.en))]);
      box.innerHTML = `<div class="goalvi"><b>${esc(r.vi)}</b></div>${optBtns(opts, line, esc)}`;
      choose($('.topts', box), () => slips++, b => { b.classList.add('right'); beep([[700, 0, .1]]); hud.at(++got); if (got >= goal) return end(); later(ask, 450); });
    };
    loop(dt => { if (over) return; left = Math.max(0, left - dt); bar.style.width = (left / time * 100) + '%'; num.textContent = Math.ceil(left); if (left <= 0) end(); });
    ask();
  },

  /* Hỏi hay kể? */
  askortell(T, stage, hud, C) {
    const { q, s } = askOf(T), n = 8, list = shuffle([...deal(q, n / 2).map(x => ({ x, ask: 1 })), ...deal(s, n / 2).map(x => ({ x, ask: 0 }))]);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const { x, ask } = list[st.i], bare = x.replace(/[.?!]+$/, '');
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${esc(bare)}<u class="tk-blank">_</u></p>${sayBtn('tkSay')}</div><p class="board hintline">Câu này là câu hỏi hay câu kể?</p>
        <div class="tk-yn baskets"><button data-ok="${ask}">${pic('e:❓')}Câu hỏi</button><button data-ok="${1 - ask}">${pic('e:💬')}Câu kể</button></div>`);
      sayOn(stage, 'tkSay', x);
      choose($('.tk-yn', stage), () => st.slips++, b => { b.classList.add('right'); const u = $('.tk-blank', stage); u.textContent = x.at(-1); u.classList.add('on'); ding(); step(1300); });
    });
  },

  /* Từ nhỏ mà có võ: is/are, a/an, in/on… */
  smallword(T, stage, hud, C) {
    const list = deal(smallOf(T), 8);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const x = list[st.i], j = shuffle(x.js)[0], want = core(x.t[j]), fam = SMALL.find(f => f.includes(want.toLowerCase())), opts = shuffle(fam.slice());
      stage.innerHTML = arena(C, `<div class="tk-card"><p lang="en">${x.t.map((w, k) => k === j ? `<u class="tk-blank">?</u>${esc(w.slice(w.indexOf(want) + want.length))}` : esc(w)).join(' ')}</p><small>${esc(x.r.vi)}</small></div>
        <p class="board hintline">Chọn từ nhỏ còn thiếu</p>${optBtns(opts, want.toLowerCase(), esc, 'tk-row')}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); const u = $('.tk-blank', stage); u.textContent = want; u.classList.add('on'); ding(); talkSay(plain(x.r.en)); step(1700); });
    });
  },

  /* Bingo hình */
  bingo(T, stage, hud, C) {
    const { pics, items, keys } = picRows(T), size = keys.length >= 9 && C.lv.id !== 'a3' ? 3 : 2, grid = shuffle(keys).slice(0, size * size), calls = shuffle(grid.slice()), got = new Set(); let slips = 0, c = 0, over = false;
    const lines = [...[...Array(size).keys()].map(r => [...Array(size).keys()].map(k => r * size + k)), ...[...Array(size).keys()].map(k => [...Array(size).keys()].map(r => r * size + k)), [...Array(size).keys()].map(k => k * size + k), [...Array(size).keys()].map(k => k * size + size - 1 - k)];
    hud.steps(size); hud.at(0);
    stage.innerHTML = arena(C, `<div class="tk-call"><span class="moo3">${pic('moo')}</span><p class="bubble4" lang="en"></p><button class="btn teal" id="tkSay">${icon('sound')}Nghe lại</button></div>
      <div class="tk-bingo s${size}">${grid.map((k, i) => `<button data-i="${i}" aria-label="${esc(pics.get(k)[1] || k)}">${picOf(pics.get(k))}</button>`).join('')}</div>`);
    const bub = $('.bubble4', stage); let line = '';
    const call = () => { const k = calls[c], x = shuffle(items.filter(y => y.key === k))[0]; line = plain(x.r.en); bub.innerHTML = `<span>${talkHTML(x.r.en)}</span><small>${esc(x.r.vi)}</small>`; later(() => talkSay(line), 300); };
    $('#tkSay', stage).onclick = () => talkSay(line);
    tapIn($('.tk-bingo', stage), b => {
      if (over) return; const i = +b.dataset.i;
      if (grid[i] !== calls[c]) { slips++; buzz(); shake(b); return; }
      b.disabled = true; b.classList.add('stamp'); got.add(i); beep([[640, 0, .12]]);
      const best = Math.max(...lines.map(l => l.filter(i => got.has(i)).length)); hud.at(best);
      if (best === size) { over = true; ding(); announce('Bingo!'); talkSay('Bingo!'); return later(() => hud.finish(starsBy(slips, 1, 3), doneMsg(slips, 'một hàng Bingo')), 1200); }
      c++; call();
    });
    call();
  },

  /* Câu cá xếp câu */
  fishing(T, stage, hud, C) {
    const list = deal(shortRows(T, C.lv, 2), 4), fish = ['🐟', '🐠', '🐡', '🦈', '🐬', '🐙', '🦀', '🐳'];
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      const r = list[st.i], want = toks(r.en).map(core); let at = 0;
      stage.innerHTML = arena(C, `<div class="goalvi"><b>${esc(r.vi)}</b></div><p class="tk-line" lang="en">${want.map(() => '<span class="tk-slot"></span>').join('')}</p>
        <div class="tk-pond">${shuffle(want).map((w, j) => `<button class="tk-fish" lang="en" data-w="${esc(w)}" style="--y:${8 + (j % 4) * 23}%;--d:${6 + (j % 3) * 1.5}s;--dl:-${(j * 1.7) % 5}s">${pic('e:' + fish[j % fish.length])}<b>${esc(w)}</b></button>`).join('')}</div>`);
      later(() => talkSay(plain(r.en)), 400);
      const slots = $$('.tk-slot', stage);
      tapIn($('.tk-pond', stage), b => {
        if (b.dataset.w !== want[at]) { st.slips++; buzz(); shake(b); return; }
        b.disabled = true; b.classList.add('caught'); slots[at].textContent = want[at]; slots[at].classList.add('on'); beep([[480 + at * 60, 0, .1]]);
        if (++at < want.length) return;
        ding(); talkSay(plain(r.en)); step(1900);
      });
    }, 1, 4);
  },

  /* Câu nào đúng? Tìm câu không bị đảo hay thiếu từ */
  rightone(T, stage, hud, C) {
    const pool = lines1(T).filter(r => { const n = toks(r.en).length; return n >= 3 && n <= maxLen(C.lv) + 2; }), list = deal(pool.length >= 3 ? pool : lines1(T).filter(r => toks(r.en).length >= 3), 8);
    rounds(list.length, hud, `${list.length} câu`, (st, step) => {
      // Dựng lại câu từ các từ (bỏ dấu giữa câu) để ba lựa chọn viết cùng một kiểu, chỉ khác thứ tự hoặc thiếu từ.
      const r = list[st.i], end = plain(r.en).match(/[.?!]$/)?.[0] || '', w = toks(r.en).map(core).filter(Boolean), first = w[0];
      const build = v => { const u = v.map((x, k) => k > 0 && x === first && first !== 'I' ? x[0].toLowerCase() + x.slice(1) : x); u[0] = u[0][0].toUpperCase() + u[0].slice(1); return u.join(' ') + end; };
      const good = build(w), bad = new Set();
      for (let k = 0; k < 30 && bad.size < 2; k++) {
        const v = w.slice(), j = Math.random() * (w.length - 1) | 0;
        if (k % 2 === 0 || w.length < 4) [v[j], v[j + 1]] = [v[j + 1], v[j]]; else v.splice(1 + (Math.random() * (w.length - 2) | 0), 1);
        const x = build(v); if (x.toLowerCase() !== good.toLowerCase()) bad.add(x);
      }
      const opts = shuffle([good, ...bad]);
      stage.innerHTML = arena(C, `<p class="board hintline">${esc(r.vi)}<br>Câu nào viết đúng?</p>${optBtns(opts, good, esc)}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); ding(); talkSay(good); step(1700); });
    });
  },

  /* Điền lời thoại ở giữa */
  dialogfill(T, stage, hud, C) {
    const all = T.talks.flatMap(d => d.lines), list = deal(fillOf(T), 6);
    const bub = (l, cls = '') => `<div class="tk-bub${cls}"><span class="av">${avatar(l.who)}</span><p><b>${esc(l.who)}</b><span lang="en">${talkHTML(l.en)}</span><small>${esc(l.vi)}</small></p></div>`;
    rounds(list.length, hud, `${list.length} đoạn thoại`, (st, step) => {
      const x = list[st.i], skip = new Set([x.a, x.m, x.c].map(l => plain(l.en))), opts = shuffle([x.m, ...shuffle(all.filter(l => !skip.has(plain(l.en)))).filter((l, j, a) => a.findIndex(y => plain(y.en) === plain(l.en)) === j).slice(0, 2)]);
      stage.innerHTML = arena(C, `<p class="board hintline">${esc(x.d.title)} · ${esc(x.d.place)}</p><div class="tk-talk">${bub(x.a)}
        <div class="tk-bub me"><span class="av">${avatar(x.m.who)}</span><p><b>${esc(x.m.who)}</b><span class="tk-blank">?</span></p></div>${bub(x.c)}</div>${optBtns(opts, x.m, l => talkHTML(l.en))}`);
      choose($('.topts', stage), () => st.slips++, b => { b.classList.add('right'); $('.tk-bub.me .tk-blank', stage).outerHTML = `<span lang="en">${talkHTML(x.m.en)}</span><small>${esc(x.m.vi)}</small>`; ding(); talkSay(sayable(x.m.en)); step(2000); });
    });
  }
});
