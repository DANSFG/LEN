// Mẫu câu giao tiếp: phần riêng, tách khỏi phần học từ. Mỗi chủ đề có 6 nhóm: 5 bảng mẫu câu và các đoạn hội thoại, kèm 8 trò chơi luyện câu.
// Địa chỉ: #talk (danh sách chủ đề), #talk-body (một chủ đề), #talk-body-chat (một trò luyện câu). Sao của phần này lưu riêng trong S.talk.
const TALK = {};
const PARTS = [
  ['Nhận diện & Gọi tên', 'Identification'], ['Miêu tả đặc điểm & Trạng thái', 'Description'], ['Hành động & Tương tác trực tiếp', 'Actions & Imperatives'],
  ['Sở hữu, Số lượng & Vị trí', 'Possession, Quantity & Location'], ['Hỏi – Đáp & Bày tỏ cảm xúc', 'Q&A, Preferences & Feelings'], ['Hội thoại tình huống thực tế', 'Mini-Dialogues']
];
const TENSE = { s: 'Hiện tại đơn', c: 'Hiện tại tiếp diễn', p: 'Quá khứ đơn', f: 'Tương lai gần' };
const WHO = { 'Mẹ': '👩', 'Ba': '👨', 'Bé': '🧒', 'Cô giáo': '👩‍🏫', 'Bác sĩ': '🧑‍⚕️', 'Bạn': '👦', 'Ông': '👴', 'Bà': '👵', 'Anh': '🧑', 'Chị': '👧', 'Chú': '🧔', 'Cô': '👩‍🦰', 'Cô bán hàng': '👩‍💼', 'Bác bán hàng': '🧑‍🍳', 'Thầy': '👨‍🏫', 'Em bé': '👶' };
const talkTopics = () => TOPICS.filter(t => t.group === 1 || t.group === 2);

// Ghi chú trong câu: **từ** là từ vựng (**hands=hand** khi chữ hiện khác từ gốc), _cụm_ là cấu trúc ngữ pháp.
const MARK = /(\*\*[^*]+\*\*|_[^_]+_)/;
const talkHTML = s => s.split(MARK).map(p => p.startsWith('**') ? `<b>${esc(p.slice(2, -2).split('=')[0])}</b>` : p.length > 2 && p[0] === '_' && p.at(-1) === '_' ? `<i>${esc(p.slice(1, -1))}</i>` : esc(p)).join('');
const talkText = s => s.replace(/\*\*([^*=]+)(=[^*]+)?\*\*/g, '$1').replace(/_([^_]+)_/g, '$1');
const talkWords = s => [...s.matchAll(/\*\*([^*=]+)(?:=([^*]+))?\*\*/g)].map(m => ({ show: m[1], w: m[2] || m[1] }));
const qaHTML = s => s.split(' – ').map(talkHTML).join('<br>– ');
const sayable = s => talkText(s);
// Giọng đọc của phần Mẫu câu: chậm vừa phải cho rõ chữ (không quá chậm để khỏi kéo dài, méo tiếng), câu hỏi và câu đáp nghỉ một nhịp.
const talkRate = () => clamp(S.rate * .9, .65, .8);
let talkTok = 0;
function talkSay(text, { onEnd } = {}) {
  const me = ++talkTok, parts = String(text).split(' – ').filter(Boolean);
  const go = k => say(parts[k], { rate: talkRate(), onEnd: () => { if (me !== talkTok) return; if (k + 1 < parts.length) setTimeout(() => me === talkTok && go(k + 1), 650); else onEnd?.(); } });
  go(0);
}
const sayOf = s => esc(sayable(s));

function addTalk(id, text) {
  const t = { id, rows: [], talks: [] }; let part = 0, talk = null;
  for (const line of text.split('\n')) {
    const s = line.trim(); if (!s) continue;
    if (s.startsWith('## ')) { part = +s.slice(3); continue; }
    if (part === 6) {
      if (s[0] === '#') { const [title, place] = s.slice(1).split('|').map(x => x.trim()); t.talks.push(talk = { title, place, lines: [] }); continue; }
      const m = s.match(/^([^:]+):\s*(.*)$/), [en, vi] = m[2].split('|').map(x => x.trim()); talk.lines.push({ who: m[1].trim(), en, vi });
      continue;
    }
    const [en, pat, vi, ctx, tense = ''] = s.split('|').map(x => x.trim());
    t.rows.push({ part, en, pat, vi, ctx, tense });
  }
  TALK[id] = t;
}

/* ---------- Màn hình ---------- */
// Số trò luyện câu đã có sao, và tổng số trò luyện câu.
const talkDone = () => Object.values(S.talk || {}).filter(Boolean).length;
const talkAll = () => talkTopics().reduce((n, t) => n + (TALK[t.id] ? TGAMES.filter(g => canTalk(TALK[t.id], g)).length : 0), 0);
function talkHome(f) {
  app.className = 'talkpage';
  const gs = GROUPS.filter(g => g.id === 1 || g.id === 2), on = gs.find(g => 'g' + g.id === f);
  app.innerHTML = `${topBar('Luyện câu', '')}<p class="lead2">Phần này tách riêng với phần học từ. Mỗi chủ đề có 6 nhóm mẫu câu, từ gọi tên, miêu tả, ra lệnh, hỏi đáp tới hội thoại thật giữa ba mẹ và bé, kèm 8 trò chơi luyện câu.</p>
    <nav class="chips" aria-label="Nhóm chủ đề">${[{ id: '', vi: 'Tất cả' }, ...gs].map(g => `<a href="#talk${g.id === '' ? '' : '-g' + g.id}" ${(on ? on.id === g.id : g.id === '') ? 'aria-current="page"' : ''}>${g.vi}</a>`).join('')}</nav>
    ${(on ? [on] : gs).map(g => `<h2>${g.vi}<small>${g.note}</small></h2><div class="tlist">${TOPICS.filter(t => t.group === g.id).map(t => {
      const T = TALK[t.id], no = talkTopics().indexOf(t) + 1, inner = `<span class="tno">${no}</span><span class="leaf3">${t.cover.map(x => pic(x)).join('')}</span><b>${t.vi}</b><small lang="en">${t.en}</small>`;
      return T ? `<a class="tpad" href="#talk-${t.id}">${inner}<span class="tcount">${T.rows.length + T.talks.reduce((a, d) => a + d.lines.length, 0)} câu</span></a>` : `<div class="tpad off">${inner}<span class="tcount">Sắp có</span></div>`;
    }).join('')}</div>`).join('')}`;
}

const talkRow = r => `<tr><td data-l="Mẫu câu"><button class="say2" data-say="${sayOf(r.en)}" lang="en">${icon('sound')}<span>${qaHTML(r.en)}</span></button></td><td data-l="Khung câu" class="pat" lang="en">${esc(r.pat).split(' – ').join('<br>– ').replace(/\[([^\]]+)\]/g, '<mark>[$1]</mark>')}</td><td data-l="Nghĩa">${esc(r.vi).split(' – ').join('<br>– ')}</td><td data-l="Ngữ cảnh">${esc(r.ctx)}${r.tense ? `<em class="tense t-${r.tense}">${TENSE[r.tense]}</em>` : ''}</td></tr>`;
const talkDialog = (d, i) => `<article class="dlg"><h3>${esc(d.title)}<small>${esc(d.place)}</small></h3><button class="btn teal" data-all="${i}">${icon('sound')}Nghe cả đoạn</button>
  ${d.lines.map(l => `<p class="ln${l.who === 'Bé' ? ' me' : ''}"><span class="who">${pic('e:' + (WHO[l.who] || '🙂'))}<b>${esc(l.who)}</b></span><span class="said"><button class="say2" data-say="${sayOf(l.en)}" lang="en"><span>${talkHTML(l.en)}</span></button><span class="vi3">${esc(l.vi)}</span></span></p>`).join('')}</article>`;

let reading = 0;
async function readAll(lines) {
  const me = ++reading;
  for (const l of lines) { if (me !== reading) return; await new Promise(ok => { talkSay(sayable(l.en), { onEnd: ok }); later(ok, 40000); }); await wait(700); }
}

function talkTopic(t) {
  const T = TALK[t.id], no = talkTopics().indexOf(t) + 1; use(rowsOf(t)); app.className = 'talkpage';
  app.innerHTML = `${topBar(`Chủ đề ${no}: ${t.vi}`, 'talk')}
    <p class="lead2">${T.rows.length} mẫu câu và ${T.talks.length} đoạn hội thoại. Bấm vào câu tiếng Anh để nghe. Chữ <b>đậm</b> là từ vựng của chủ đề, chữ <i>nghiêng</i> là cấu trúc câu, phần <mark>[trong ngoặc]</mark> ba mẹ và bé tự thay từ khác.</p>
    <h2>Trò chơi luyện câu</h2>
    <div class="path tgames">${TGAMES.filter(g => canTalk(T, g)).map(g => `<a class="stop" href="#talk-${t.id}-${g.id}"><span class="leafy">${pic(g.art)}</span><b>${g.vi}</b>${starRow(S.talk?.[`${t.id}-${g.id}`] || 0)}</a>`).join('')}</div>
    <nav class="parts" aria-label="Các nhóm mẫu câu">${PARTS.map((p, i) => `<button data-p="${i + 1}">${i + 1}. ${p[0]}</button>`).join('')}</nav>
    <div class="talkbody">${PARTS.slice(0, 5).map((p, i) => `<section class="part" id="part${i + 1}"><h2>${i + 1}. ${p[0]} <small lang="en">${p[1]}</small></h2>
      <table class="ttable"><thead><tr><th>Mẫu câu tiếng Anh</th><th>Khung câu mở rộng</th><th>Nghĩa tiếng Việt</th><th>Ngữ cảnh áp dụng</th></tr></thead><tbody>${T.rows.filter(r => r.part === i + 1).map(talkRow).join('')}</tbody></table></section>`).join('')}
      <section class="part" id="part6"><h2>6. ${PARTS[5][0]} <small lang="en">${PARTS[5][1]}</small></h2><div class="dlgs">${T.talks.map(talkDialog).join('')}</div></section></div>
    <nav class="foot"><a class="btn plain" href="#talk">${icon('back')}Các chủ đề khác</a><a class="btn" href="#${t.id}">Học từ vựng chủ đề này${icon('next')}</a></nav>`;
  $$('.parts button').forEach(b => b.onclick = () => $('#part' + b.dataset.p).scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }));
  $('.talkbody').onclick = ev => {
    const a = ev.target.closest('[data-all]'); if (a) return readAll(T.talks[+a.dataset.all].lines);
    const b = ev.target.closest('[data-say]'); if (b) { reading++; talkSay(b.dataset.say); }
  };
}

function talkPlay(t, g) {
  const T = TALK[t.id], C = { bg: t.units[0].bg, lv: level(), t }; if (!canTalk(T, g)) return talkTopic(t); use(rowsOf(t));
  app.className = 'play ' + tone(t);
  app.innerHTML = `<header class="top"><a class="round" href="#talk-${t.id}" aria-label="Về chủ đề">${icon('close')}</a><h1>${g.vi}</h1><div class="pips" role="img" aria-label="Tiến độ"></div></header><div class="stage t-${g.id}"></div>`;
  const stage = $('.stage'), pips = $('.pips');
  const hud = {
    over: false,
    steps: n => { pips.innerHTML = '<i></i>'.repeat(n); },
    at: n => { [...pips.children].forEach((x, i) => x.className = i < n ? 'on' : i === n ? 'cur' : ''); pips.setAttribute('aria-label', `Đã xong ${n} trên ${pips.children.length}`); },
    finish(stars, msg) {
      if (hud.over) return; hud.over = true; hud.at(pips.children.length); cleanup(true); fanfare();
      S.talk = S.talk || {}; const k = `${t.id}-${g.id}`; S.talk[k] = Math.max(S.talk[k] || 0, stars); save();
      stage.className = 'stage';
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="result">${pic('moo:happy')}<div class="won" role="img" aria-label="${stars} trên 3 sao">${[1, 2, 3].map(q => starIcon(q <= stars)).join('')}</div><h2>${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Cố lên nhé!'}</h2><p>${msg}</p>
        <div class="row"><button class="btn plain" id="again">${icon('again')}Chơi lại</button><a class="btn" href="#talk-${t.id}">Về chủ đề${icon('next')}</a></div></div>`;
      $('#again').onclick = () => { cleanup(); talkPlay(t, g); };
      announce(`${stars} sao. ${msg}`); later(() => talkSay(stars === 3 ? 'Excellent!' : stars === 2 ? 'Good job!' : 'Nice try!'), 600);
    }
  };
  stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="result intro">${pic(g.art)}<h2>${g.vi}</h2><p>${g.how}</p>${g.age ? `<p class="kind">${g.age}</p>` : ''}<button class="btn" id="start">Bắt đầu chơi${icon('next')}</button></div>`;
  $('#start').onclick = () => { beep([[520, 0, .12]]); TPLAY[g.id](T, stage, hud, C); };
}

/* ---------- Tám trò luyện câu ---------- */
const TGAMES = [
  { id: 'chat', vi: 'Nhắn tin cùng mẹ', art: 'e:💬', how: 'Đọc tin nhắn của ba mẹ, cô giáo, bác sĩ, rồi chọn câu trả lời của bé để cuộc trò chuyện tiếp tục.' },
  { id: 'situation', vi: 'Con sẽ nói gì?', art: 'e:🤔', how: 'Đọc tình huống trong bong bóng suy nghĩ, rồi chọn câu tiếng Anh hợp nhất để nói.' },
  { id: 'timemachine', vi: 'Cỗ máy thời gian', art: 'e:⏳', how: 'Câu này nói về việc thường ngày, đang diễn ra, đã xảy ra hay sắp xảy ra? Chọn đúng cánh cửa thời gian.', age: 'Hợp với bé từ 7 tuổi' },
  { id: 'pingpong', vi: 'Bóng bàn hỏi đáp', art: 'e:🏓', how: 'Moo đánh sang một câu hỏi. Chọn câu trả lời đúng để đánh bóng trở lại!' },
  { id: 'chop', vi: 'Cắt câu', art: 'e:✂️', how: 'Các chữ trong câu dính liền nhau! Chạm vào khe giữa hai chữ cái để cắt câu thành từng từ.', age: 'Hợp với bé từ 5 tuổi' },
  { id: 'comic', vi: 'Xếp truyện tranh', art: 'e:🗯️', how: 'Các khung truyện bị xáo trộn. Chạm theo đúng thứ tự để kể lại cuộc hội thoại.' },
  { id: 'moosays', vi: 'Moo bảo', art: 'e:🙋', how: 'Chỉ làm theo khi Moo nói "Moo says"! Khi đó bé chạm vào hình đúng. Nếu Moo không nói "Moo says", bé bấm Đứng yên.' },
  { id: 'assemble', vi: 'Lắp ráp câu', art: 'e:🧱', how: 'Đọc nghĩa tiếng Việt, chọn khung câu rồi chọn từ để lắp thành câu tiếng Anh hoàn chỉnh.' }
];
// Chia đều các câu cho n lượt, hết vòng mới lặp lại.
const deal = (list, n) => { const out = []; while (out.length < n && list.length) out.push(...shuffle(list)); return out.slice(0, n); };
const hearIt = (s, ms = 40000) => new Promise(ok => { talkSay(s, { onEnd: ok }); later(ok, ms); });
const avatar = who => pic('e:' + (WHO[who] || '🙂'));
const askOpts = (opts, ok, html) => `<div class="topts">${opts.map(x => `<button data-ok="${x === ok ? 1 : 0}" lang="en">${html(x)}</button>`).join('')}</div>`;
// Chạm lựa chọn: sai thì rung và tính một lần nhầm, đúng thì khóa cả lượt (bé chạm hai lần cũng không nhảy câu) rồi gọi win(nút).
const choose = (box, onWrong, win) => { let done = false; tapIn(box, b => { if (done) return; if (b.dataset.ok !== '1') { b.disabled = true; buzz(); shake(b); onWrong(b); return; } done = true; $$('button', box).forEach(x => x.disabled = true); win(b); }); };
// Dữ liệu cho từng trò, dùng chung cho trò chơi và cho việc kiểm tra chủ đề có đủ câu để chơi không.
const qaOf = T => T.rows.filter(r => r.en.includes(' – ')).map(r => { const [q, a] = r.en.split(' – '), [vq, va = ''] = r.vi.split(' – '); return { q, a, vq, va }; });
const chopOf = (T, lv) => {
  const pick = max => { const seen = new Set(); return T.rows.map(r => talkText(r.en.split(' – ')[0]).replace(/[.,!?"“”]/g, '').replace(/\s+/g, ' ').trim()).filter(s => { const k = s.split(' '); if (seen.has(s) || k.length < 2 || k.length > max || s.replace(/ /g, '').length > 26) return false; seen.add(s); return true; }); };
  if (lv.id !== 'a3') return pick(6);
  const short = pick(3); return short.length >= 4 ? short : pick(4); // bé 3–4 tuổi: câu 2–3 từ, thiếu thì nới lên 4 từ
};
const mooOf = T => {
  const pics = new Map(); T.rows.forEach(r => talkWords(r.en).forEach(k => { const row = ROWS.get(k.w) || ROWS.get(k.w.toLowerCase()); if (row && hasPic(row)) pics.set(k.w, row); }));
  const one = r => !/^don'?t/i.test(talkText(r.en)) && !r.en.includes(' – ') && talkWords(r.en).length === 1 && pics.has(talkWords(r.en)[0].w);
  const acts = T.rows.filter(r => r.part === 3 && one(r));
  return { pics, acts: acts.length >= 4 ? acts : T.rows.filter(one) };
};
const asmOf = T => {
  const frame = p => { const m = p.split(' – ')[0].match(/^(.*?)\[[^\]]+\](.*)$/); if (!m || m[2].includes('[')) return null; const tidy = x => x.replace(/\s*\+\s*/g, ' ').trim(); return [tidy(m[1]), tidy(m[2])]; };
  const items = T.rows.map(r => ({ r, f: frame(r.pat), k: talkWords(r.en) })).filter(x => x.f && x.k.length === 1 && !x.r.en.includes(' – '));
  return { items, frames: [...new Map(items.map(x => [x.f.join('_'), x.f])).values()], wordsAll: [...new Set(items.map(x => x.k[0].show))] };
};
const TALK_OK = {
  chat: T => T.talks.some(d => d.lines.some(l => l.who === 'Bé')) && T.talks.flatMap(d => d.lines).filter(l => l.who === 'Bé').length >= 3,
  timemachine: T => new Set(T.rows.map(r => r.tense).filter(Boolean)).size >= 2,
  pingpong: T => qaOf(T).length >= 4,
  chop: T => chopOf(T, level()).length >= 3,
  comic: T => T.talks.length > 0,
  moosays: T => { const m = mooOf(T); return m.acts.length >= 2 && m.pics.size >= 4; },
  assemble: T => { const a = asmOf(T); return a.items.length >= 3 && a.frames.length >= 3 && a.wordsAll.length >= 3; }
};
const canTalk = (T, g) => !TALK_OK[g.id] || TALK_OK[g.id](T);
const doneMsg = (slips, what) => slips ? `Bé hoàn thành ${what}, có ${slips} lần chọn lại.` : `Bé hoàn thành ${what} mà không nhầm lần nào!`;

const TPLAY = {
  /* Nhắn tin cùng mẹ: trò chuyện kiểu tin nhắn, bé chọn câu trả lời của mình */
  chat(T, stage, hud, C) {
    const pool = shuffle(T.talks.filter(d => d.lines.some(l => l.who === 'Bé'))).slice(0, 2), lines = pool.flatMap(d => d.lines.map(l => ({ ...l, d }))), mine = lines.filter(l => l.who === 'Bé').length;
    const others = T.talks.flatMap(d => d.lines).filter(l => l.who === 'Bé'); let i = 0, got = 0, slips = 0;
    hud.steps(mine); hud.at(0);
    stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="phone"><div class="msgs" aria-live="polite"></div><div class="replies"></div></div>`;
    const msgs = $('.msgs', stage), box = $('.replies', stage), shown = new Set();
    const head = d => { if (shown.has(d)) return; shown.add(d); msgs.insertAdjacentHTML('beforeend', `<p class="day2">${esc(d.title)} · ${esc(d.place)}</p>`); };
    const post = l => {
      head(l.d);
      msgs.insertAdjacentHTML('beforeend', `<div class="msg${l.who === 'Bé' ? ' me' : ''}"><span class="av">${avatar(l.who)}</span><p><b>${esc(l.who)}</b><span lang="en">${talkHTML(l.en)}</span><small>${esc(l.vi)}</small></p></div>`);
      msgs.scrollTop = msgs.scrollHeight;
    };
    const next = async () => {
      while (i < lines.length && lines[i].who !== 'Bé') {
        const l = lines[i++]; box.innerHTML = '<p class="typing" aria-label="Đang nhắn"><i></i><i></i><i></i></p>'; await wait(800); post(l); box.innerHTML = ''; await hearIt(sayable(l.en));
      }
      if (i >= lines.length) return hud.finish(starsBy(slips, 0, 2), doneMsg(slips, `${pool.length} cuộc trò chuyện`));
      const l = lines[i], opts = shuffle([l, ...shuffle(others.filter(x => talkText(x.en) !== talkText(l.en))).slice(0, 2)]);
      head(l.d);
      box.innerHTML = `<p class="ask3">Bé trả lời thế nào?</p>${askOpts(opts, l, x => esc(talkText(x.en)))}`;
      choose(box, () => { slips++; }, async () => { const me = lines[i++]; box.innerHTML = ''; post(me); ding(); hud.at(++got); await hearIt(sayable(me.en)); next(); });
    };
    next();
  },

  /* Con sẽ nói gì? Đọc tình huống, chọn câu nói hợp nhất */
  situation(T, stage, hud, C) {
    const n = 8, list = deal(T.rows, n); let i = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const round = () => {
      const r = list[i], same = T.rows.filter(x => x.part === r.part && talkText(x.en) !== talkText(r.en)), opts = shuffle([r, ...shuffle(same).slice(0, 2)]), hide = C.lv.id === 'a7';
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="arena"><div class="think"><span class="kid">${pic('e:🧒')}</span><div class="cloud2"><p>${esc(r.ctx)}</p><p class="vi3"${hide ? ' hidden' : ''}>Con muốn nói: “${esc(r.vi)}”</p></div></div>
        <p class="board hintline">Con sẽ nói câu nào?</p>${askOpts(opts, r, x => qaHTML(x.en))}${hide ? '<button class="btn plain" id="vi4">Xem nghĩa</button>' : ''}</div>`;
      $('#vi4', stage)?.addEventListener('click', ev => { $('.cloud2 .vi3', stage).hidden = false; ev.currentTarget.remove(); });
      choose($('.topts', stage), () => { slips++; }, b => { b.classList.add('right'); ding(); talkSay(sayable(r.en)); $$('.topts button', stage).forEach(x => x.disabled = true); hud.at(++i); afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 3), doneMsg(slips, `${n} tình huống`)), 2200); });
    };
    round();
  },

  /* Cỗ máy thời gian: câu nói về lúc nào? */
  timemachine(T, stage, hud, C) {
    const DOORS = { s: ['🔁', 'Thường ngày'], c: ['▶️', 'Đang diễn ra'], p: ['⏪', 'Đã xảy ra'], f: ['⏩', 'Sắp xảy ra'] }, tagged = T.rows.filter(r => DOORS[r.tense]), have = Object.keys(DOORS).filter(k => tagged.some(r => r.tense === k));
    // Lấy đều câu của từng thì để bé không chỉ gặp toàn hiện tại đơn.
    const n = Math.min(8, tagged.length), list = shuffle(have.flatMap(k => deal(tagged.filter(r => r.tense === k), Math.ceil(n / have.length)))).slice(0, n); let i = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const round = () => {
      const r = list[i];
      stage.innerHTML = `${scene('space', [], 'bg')}<div class="arena"><div class="tcard"><span class="gear">${pic('e:⚙️')}</span><p lang="en">${qaHTML(r.en)}</p><small>${esc(r.vi)}</small><button class="btn teal" id="say5">${icon('sound')}Nghe</button></div>
        <p class="board hintline">Câu này nói về việc xảy ra lúc nào?</p><div class="tdoors">${have.map(k => `<button data-ok="${k === r.tense ? 1 : 0}"><span>${pic('e:' + DOORS[k][0])}</span><b>${DOORS[k][1]}</b><small>${TENSE[k]}</small></button>`).join('')}</div></div>`;
      $('#say5', stage).onclick = () => talkSay(sayable(r.en)); later(() => talkSay(sayable(r.en)), 400);
      choose($('.tdoors', stage), () => { slips++; }, b => { b.classList.add('right'); ding(); $('.tcard', stage).classList.add('warp'); announce(TENSE[r.tense]); hud.at(++i); afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 3), doneMsg(slips, `${n} câu`)), 1600); });
    };
    round();
  },

  /* Bóng bàn hỏi đáp: Moo đánh câu hỏi sang, bé chọn câu đáp để đánh trả */
  pingpong(T, stage, hud, C) {
    const qa = qaOf(T), n = Math.min(8, qa.length), list = deal(qa, n); let i = 0, slips = 0, rally = 0;
    hud.steps(n); hud.at(0);
    stage.innerHTML = `${scene('room', [], 'bg')}<div class="arena"><div class="table2"><span class="side3 far3">${pic('moo')}</span><p class="qbub" lang="en"></p><span class="ball2"></span><span class="net2"></span><span class="side3 near3">${pic('e:🧒')}</span><b class="rally" aria-live="polite"></b></div><div class="answers"></div></div>`;
    const ball = $('.ball2', stage), qb = $('.qbub', stage), box = $('.answers', stage), score = $('.rally', stage);
    const round = async () => {
      const x = list[i], opts = shuffle([x, ...shuffle(qa.filter(y => y.a !== x.a)).slice(0, 2)]);
      box.innerHTML = ''; ball.className = 'ball2'; qb.innerHTML = `${talkHTML(x.q)}${C.lv.id === 'a7' ? '' : `<small>${esc(x.vq)}</small>`}`;
      await hearIt(talkText(x.q), 6000); ball.className = 'ball2 come';
      await wait(700);
      box.innerHTML = askOpts(opts, x, y => `${talkHTML(y.a)}${C.lv.id === 'a7' ? '' : `<small>${esc(y.va)}</small>`}`);
      choose($('.topts', box), () => { slips++; rally = 0; score.textContent = ''; }, b => {
        b.classList.add('right'); ding(); ball.className = 'ball2 back'; talkSay(talkText(x.a)); score.textContent = `${++rally} lượt liên tiếp!`; $$('.topts button', box).forEach(y => y.disabled = true);
        hud.at(++i); afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 3), doneMsg(slips, `${n} lượt hỏi đáp`)), 2000);
      });
    };
    round();
  },

  /* Cắt câu: chạm vào khe giữa hai chữ cái để tách các từ */
  chop(T, stage, hud, C) {
    const pool = chopOf(T, C.lv);
    const n = 6, list = deal(pool, n); let i = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const round = () => {
      const s = list[i], words = s.split(' '), cuts = new Set(); let at = 0; words.slice(0, -1).forEach(w => { at += w.length; cuts.add(at); });
      const letters = words.join(''); let found = 0;
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="arena"><p class="board hintline">Câu này có ${words.length} từ. Chạm vào khe giữa hai chữ cái để cắt ra từng từ.</p>
        <p class="chopline" lang="en">${[...letters].map((ch, k) => `<span>${esc(ch)}</span>${k < letters.length - 1 ? `<button class="cut2" data-k="${k + 1}" aria-label="Cắt sau chữ thứ ${k + 1}"></button>` : ''}`).join('')}</p>
        <button class="btn teal" id="say6">${icon('sound')}Nghe câu</button></div>`;
      $('#say6', stage).onclick = () => talkSay(s); later(() => talkSay(s), 400);
      tapIn($('.chopline', stage), b => {
        if (!cuts.has(+b.dataset.k)) { slips++; buzz(); shake(b.previousElementSibling); return; }
        b.disabled = true; b.classList.add('on'); beep([[600 + found * 60, 0, .08]]);
        if (++found < cuts.size) return;
        const line = $('.chopline', stage); line.onclick = null; ding(); talkSay(s); line.classList.add('done3'); hud.at(++i);
        afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 4), doneMsg(slips, `${n} câu`)), 1800);
      });
    };
    round();
  },

  /* Xếp truyện tranh: chạm các khung hội thoại theo đúng thứ tự */
  comic(T, stage, hud, C) {
    const n = Math.min(3, T.talks.length), list = shuffle(T.talks).slice(0, n); let r = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const round = () => {
      const d = list[r], lines = d.lines.slice(0, C.lv.id === 'a3' ? 3 : 4), order = shuffle(lines.map((_, k) => k)); let at = 0;
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="arena"><p class="board hintline">${esc(d.title)}: chạm các khung theo đúng thứ tự cuộc nói chuyện.</p>
        <ol class="strip">${lines.map(() => '<li></li>').join('')}</ol>
        <div class="panels">${order.map(k => `<button class="panel" data-k="${k}"><span class="av">${avatar(lines[k].who)}</span><span class="bub3" lang="en">${talkHTML(lines[k].en)}</span></button>`).join('')}</div>
        <button class="btn teal" id="all3">${icon('sound')}Nghe cả đoạn</button></div>`;
      const slots = $$('.strip li', stage);
      $('#all3', stage).onclick = () => readAll(lines);
      tapIn($('.panels', stage), b => {
        const k = +b.dataset.k;
        if (k !== at) { slips++; buzz(); shake(b); return; }
        reading++; talkSay(sayable(lines[k].en)); b.disabled = true; b.classList.add('used');
        slots[at].innerHTML = `<span class="av">${avatar(lines[k].who)}</span><span class="bub3" lang="en">${talkHTML(lines[k].en)}<small>${esc(lines[k].vi)}</small></span>`;
        if (++at < lines.length) return;
        ding(); hud.at(++r); afterSay(() => r < n ? round() : hud.finish(starsBy(slips, 1, 4), doneMsg(slips, `${n} truyện tranh`)), 2200);
      });
    };
    round();
  },

  /* Moo bảo: chỉ làm theo khi Moo nói "Moo says" */
  moosays(T, stage, hud, C) {
    const { pics, acts } = mooOf(T);
    const n = 8, list = deal(acts, n), traps = new Set(shuffle([...Array(n).keys()]).slice(0, C.lv.id === 'a3' ? 2 : 3)); let i = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const round = () => {
      const r = list[i], w = talkWords(r.en)[0].w, simon = !traps.has(i), opts = shuffle([w, ...shuffle([...pics.keys()].filter(x => x !== w)).slice(0, 3)]), line = (simon ? 'Moo says: ' : '') + talkText(r.en);
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="arena"><div class="moosay"><span class="moo3">${pic('moo')}</span><p class="bubble4" lang="en">${simon ? '<b>Moo says:</b> ' : ''}${talkHTML(r.en)}<small>${esc(r.vi)}</small></p></div>
        <div class="opts four sayopts">${opts.map(x => `<button data-ok="${simon && x === w ? 1 : 0}" aria-label="${esc(x)}">${picOf(pics.get(x))}</button>`).join('')}</div>
        <button class="btn freeze" data-ok="${simon ? 0 : 1}">${pic('e:🧊')}Đứng yên!</button><button class="btn teal" id="say7">${icon('sound')}Nghe lại</button></div>`;
      $('#say7', stage).onclick = () => talkSay(line); later(() => talkSay(line), 350);
      choose($('.arena', stage), b => { slips++; if (!simon && !b.classList.contains('freeze')) announce('Moo chưa nói "Moo says" mà!'); }, b => {
        b.classList.add('right'); ding(); $$('.arena button', stage).forEach(x => x.disabled = true);
        if (!simon) announce('Đúng rồi! Moo không nói "Moo says" nên bé đứng yên.');
        hud.at(++i); afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 3), doneMsg(slips, `${n} lượt Moo bảo`)), 1300);
      });
    };
    round();
  },

  /* Lắp ráp câu: chọn khung câu rồi chọn từ để ghép thành câu */
  assemble(T, stage, hud, C) {
    const { items, frames, wordsAll } = asmOf(T);
    const n = Math.min(6, items.length), list = deal(items, n); let i = 0, slips = 0;
    hud.steps(n); hud.at(0);
    const show = f => `${esc(f[0])} <u>___</u> ${esc(f[1])}`.trim();
    const round = () => {
      const x = list[i], fOk = x.f.join('_'), fOpts = shuffle([x.f, ...shuffle(frames.filter(f => f.join('_') !== fOk)).slice(0, 2)]), wOpts = shuffle([x.k[0].show, ...shuffle(wordsAll.filter(w => w !== x.k[0].show)).slice(0, 2)]);
      stage.innerHTML = `${scene(C.bg, [], 'bg')}<div class="arena"><div class="goalvi"><b>${esc(x.r.vi)}</b><small>${esc(x.r.ctx)}</small></div>
        <p class="build3" lang="en"><span class="fslot">?</span><span class="wslot">?</span></p><p class="board hintline">Bước 1: chọn khung câu</p>
        <div class="topts">${fOpts.map(f => `<button data-ok="${f.join('_') === fOk ? 1 : 0}" lang="en">${show(f)}</button>`).join('')}</div></div>`;
      const hint = $('.hintline', stage), fs = $('.fslot', stage), ws = $('.wslot', stage);
      choose($('.topts', stage), () => { slips++; }, () => {
        beep([[560, 0, .1]]); fs.innerHTML = show(x.f); fs.classList.add('on'); hint.textContent = 'Bước 2: chọn từ để lắp vào chỗ trống';
        $('.topts', stage).outerHTML = `<div class="topts words3">${wOpts.map(w => `<button data-ok="${w === x.k[0].show ? 1 : 0}" lang="en">${esc(w)}</button>`).join('')}</div>`;
        choose($('.words3', stage), () => { slips++; }, () => {
          ding(); ws.remove(); fs.innerHTML = qaHTML(x.r.en); talkSay(sayable(x.r.en)); $('.words3', stage).remove(); hint.textContent = 'Lắp xong rồi! Nghe và đọc lại câu nhé.';
          hud.at(++i); afterSay(() => i < n ? round() : hud.finish(starsBy(slips, 1, 4), doneMsg(slips, `${n} câu`)), 2200);
        });
      });
    };
    round();
  }
};
