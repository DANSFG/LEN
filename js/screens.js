// Các màn hình và điều hướng. Địa chỉ: #animals (chủ đề), #animals-3 (chặng 3), #animals-3-pop (một bài), #words (sổ từ), #words-body (sổ từ một chủ đề), #games (góc trò chơi), #games-body-pop (chơi tự do).
const LESSONS = 10 * PER_UNIT;
const stickers = list => list.filter(w => hasSticker(w[0])).length;

// Bài chưa làm đầu tiên, ưu tiên chủ đề bé học gần nhất.
function nextUp() {
  const first = TOPICS.find(t => t.id === S.last);
  for (const t of first ? [first, ...TOPICS.filter(x => x !== first)] : TOPICS)
    for (let u = 0; u < t.units.length; u++) { const x = unitPlan(t, u).find(q => !starsAt(t, u, q.act.id)); if (x) return { t, u, ...x, href: `#${t.id}-${u + 1}-${x.act.id}` }; }
  return null;
}
const title = (t, u, act) => act.id === 'story' ? `Truyện: ${t.units[u].story.vi}` : act.vi;
const bar = (done, all) => `<span class="meter" role="img" aria-label="${done} trên ${all} bài"><i style="width:${done / all * 100}%"></i></span>`;
const cast = (x, n) => { const p = x.words.filter(hasPic); return `<span class="view">${still(x.bg)}<span class="cast">${(p.length ? p : x.words).slice(0, n).map(picOf).join('')}</span></span>`; };
const tone = t => t.group ? 'c' + TOPICS.indexOf(t) % 8 : 't-' + t.id;
const picker = (id, on, extra = '') => `<label class="pick"><span class="sr">Chọn chủ đề</span><select id="${id}">${extra}${GROUPS.map(g => `<optgroup label="${g.vi}">${TOPICS.filter(t => t.group === g.id).map(t => `<option value="${t.id}" ${t.id === on ? 'selected' : ''}>${t.vi} (${t.en})</option>`).join('')}</optgroup>`).join('')}</select></label>`;
const topBar = (text, back) => `<header class="top"><a class="round" href="#${back}" aria-label="Quay lại">${icon('back')}</a><h1>${text}</h1><span class="total" aria-label="${total()} sao">${starIcon(true)}${total()}</span></header>`;

function home() {
  const n = nextUp(), fresh = !total() && !talkDone();
  const wd = TOPICS.reduce((a, t) => a + topicDone(t), 0), wAll = TOPICS.length * LESSONS, td = talkDone(), tAll = talkAll();
  app.className = 'home';
  app.innerHTML = `<section class="hero">${homeScene()}
      <header class="brand"><h1>Nghé Moo</h1><nav><a href="#album">${pic('e:⭐')}Hình dán <b>${stickers(ALL)}</b></a><a href="#parents">${pic('e:👪')}Góc ba mẹ</a></nav></header>
      <div class="greet"><button class="bigmoo" id="moo" aria-label="Chào Moo">${pic('moo')}</button>
        <div class="bubble"><p><b lang="en">Hello! I am Moo.</b> ${fresh ? 'Hôm nay bé muốn học gì nào? Chọn một phần bên dưới nhé!' : `Bé đã có ${total()} sao. Hôm nay mình học gì nào?`}</p>
        ${n && !fresh ? `<a class="btn" href="${n.href}">Học tiếp từ: Bài ${n.no}${icon('next')}</a>` : ''}</div></div>
    </section>
    <section class="ways big" aria-label="Chọn phần học">
      <a class="way w1" href="#learn"><span class="wart">${['e:🐶', 'e:🍎', 'e:🚗'].map(x => pic(x)).join('')}</span><b>Luyện từ</b><small>${TOPICS.length} chủ đề, hơn ${(Math.floor(ALL.length / 100) * 100).toLocaleString('vi-VN')} từ. Nghe, nhìn hình và chơi để nhớ từ.</small>${bar(wd, wAll)}<span class="wnum">${wd}/${wAll.toLocaleString('vi-VN')} bài</span></a>
      <a class="way w2" href="#talk"><span class="wart">${['e:💬', 'e:🗣️', 'e:👪'].map(x => pic(x)).join('')}</span><b>Luyện câu</b><small>${talkTopics().length} chủ đề mẫu câu và hội thoại. Nói thành câu hoàn chỉnh.</small>${bar(td, tAll)}<span class="wnum">${td}/${tAll} trò</span></a>
      <p class="warn">Máy này chưa có giọng đọc tiếng Anh nên app sẽ hiện chữ thay cho tiếng. Ba mẹ có thể thêm giọng đọc trong phần cài đặt ngôn ngữ của máy.</p>
    </section>`;
  $('#moo').onclick = () => { $('#moo').innerHTML = pic('moo:happy'); say('Hello! I am Moo.'); later(() => { $('#moo').innerHTML = pic('moo'); }, 1800); };
}

// Phần Luyện từ: chọn nhóm chủ đề, rồi chọn chủ đề. #learn hoặc #learn-1 (chỉ một nhóm).
function learn(gid) {
  const gs = GROUPS.filter(g => TOPICS.some(t => t.group === g.id)), on = gs.find(g => String(g.id) === gid);
  app.className = 'learnpage';
  app.innerHTML = `${topBar('Luyện từ', '')}<p class="lead2">Chọn nhóm, rồi chọn chủ đề. Mỗi chủ đề có 10 chặng, mỗi chặng 20 bài.</p>
    <nav class="starters" aria-label="Bắt đầu từ đây"><a href="#abc"><b lang="en">Aa</b><span>Bảng chữ cái<small>${abcSeen()}/26 chữ</small></span></a><a href="#basics"><b>${pic('e:👋')}</b><span>Từ nền tảng<small>hi, I, you, is, this...</small></span></a></nav>
    <nav class="chips" aria-label="Nhóm chủ đề">${[{ id: '', vi: 'Tất cả' }, ...gs].map(g => `<a href="#learn${g.id === '' ? '' : '-' + g.id}" ${(on ? on.id === g.id : g.id === '') ? 'aria-current="page"' : ''}>${g.vi}</a>`).join('')}</nav>
    <section class="river" aria-label="Chọn chủ đề">${(on ? [on] : gs).map(g => { const list = TOPICS.filter(t => t.group === g.id); return `<h2>${g.vi}<small>${g.note}, ${list.length} chủ đề</small></h2>${list.map(t => `<a class="pad" href="#${t.id}"><span class="leaf">${t.cover.map(x => pic(x)).join('')}</span><b>${t.vi}</b><span class="count">${topicDone(t)}/${LESSONS} bài</span>${bar(topicDone(t), LESSONS)}</a>`).join('')}`; }).join('')}</section>`;
}

function topic(t) {
  use(rowsOf(t)); app.className = 'topic ' + tone(t);
  const done = t.units.map((_, u) => unitDone(t, u)), now = done.findIndex(d => d < PER_UNIT);
  app.innerHTML = `${topBar(t.vi, 'learn')}<p class="sum"><span>${done.reduce((a, b) => a + b, 0)} trên ${LESSONS} bài đã xong, ${rowsOf(t).length} từ</span><a href="#words-${t.id}">Sổ từ của chủ đề</a><a href="#games-${t.id}">Chơi tự do</a></p>
    <div class="units">${t.units.map((x, u) => `<a class="unit ${u === now ? 'now' : ''}" href="#${t.id}-${u + 1}">${cast(x, 3)}
      <span class="plate"><b>${x.vi}</b><span>Chặng ${u + 1}, ${x.words.length} từ${S.age === 'a3' && x.words.filter(hasPic).length < 5 ? ', hợp với bé từ 5 tuổi' : ''}</span>${bar(done[u], PER_UNIT)}</span>${done[u] === PER_UNIT ? `<span class="cup" role="img" aria-label="Đã hoàn thành">${pic('e:🏆')}</span>` : ''}</a>`).join('')}</div>`;
}

function unit(t, u) {
  const x = t.units[u], plan = unitPlan(t, u), n = plan.find(q => !starsAt(t, u, q.act.id));
  use(rowsOf(t)); app.className = 'unitpage ' + tone(t);
  app.innerHTML = `${topBar(`Chặng ${u + 1}: ${x.vi}`, t.id)}
    <div class="banner">${cast(x, 5)}</div>
    <div class="path">${plan.map(({ act, no }) => `<a class="stop ${act === n?.act ? 'now' : ''} ${act.id === 'race' ? 'boss' : ''}" href="#${t.id}-${u + 1}-${act.id}"><span class="leafy">${pic(act.art)}<em>${no}</em></span><b>${title(t, u, act)}</b>${starRow(starsAt(t, u, act.id))}</a>`).join('')}</div>
    <nav class="foot">${u ? `<a class="btn plain" href="#${t.id}-${u}">${icon('back')}Chặng ${u}</a>` : ''}${u < t.units.length - 1 ? `<a class="btn plain" href="#${t.id}-${u + 2}">Chặng ${u + 2}${icon('next')}</a>` : ''}</nav>`;
}

// u = null: chơi tự do trong Góc trò chơi, không tính vào 200 bài.
function play(t, u, act) {
  const free = u === null, L = free ? freeLesson(t, act.id) : lesson(t, u, act.id), plan = free ? [] : unitPlan(t, u), at = plan.findIndex(x => x.act.id === act.id), no = plan[at]?.no, base = free ? `games-${t.id}` : `${t.id}-${u + 1}`;
  use([...(L.other?.rows || []), ...(t.mixed ? L.words : rowsOf(t))]);
  app.className = 'play ' + (t.mixed ? 'c0' : tone(t));
  if (!free) { S.last = t.id; S.lastAt = Date.now(); save(); }
  app.innerHTML = `<header class="top"><a class="round" href="#${base}" aria-label="${free ? 'Về góc trò chơi' : `Về chặng ${u + 1}`}">${icon('close')}</a><h1>${act.id === 'story' ? L.story.vi : act.vi}</h1><div class="pips" role="img" aria-label="Tiến độ"></div></header><div class="stage a-${act.id}"></div>`;
  const stage = $('.stage'), pips = $('.pips');
  const hud = {
    over: false,
    steps: n => { pips.innerHTML = '<i></i>'.repeat(n); },
    at: n => { [...pips.children].forEach((x, i) => x.className = i < n ? 'on' : i === n ? 'cur' : ''); pips.setAttribute('aria-label', `Đã xong ${n} trên ${pips.children.length}`); },
    finish(stars, msg) {
      if (hud.over) return;
      hud.over = true; hud.at(pips.children.length); cleanup(true); fanfare();
      if (free) return again(stars, msg);
      const was = unitDone(t, u), k = starKey(t, u, act.id); S.stars[k] = Math.max(S.stars[k] || 0, stars); save();
      const cup = was < PER_UNIT && unitDone(t, u) === PER_UNIT, nx = plan[at + 1];
      const href = nx ? `#${base}-${nx.act.id}` : u < t.units.length - 1 ? `#${t.id}-${u + 2}` : '#learn', label = nx ? `Bài ${nx.no}: ${nx.act.vi}` : u < t.units.length - 1 ? `Sang chặng ${u + 2}` : 'Chọn chủ đề khác';
      stage.className = 'stage';
      stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="result">${pic(cup ? 'e:🏆' : 'moo:happy')}<div class="won" role="img" aria-label="${stars} trên 3 sao">${[1, 2, 3].map(q => starIcon(q <= stars)).join('')}</div>
        <h2>${cup ? 'Bé nhận cúp!' : stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Cố lên nhé!'}</h2><p>${cup ? `Bé đã làm xong cả ${PER_UNIT} bài của chặng ${L.unit.vi}.` : msg}</p>
        <div class="row"><button class="btn plain" id="again">${icon('again')}Làm lại</button><a class="btn" href="${href}">${label}${icon('next')}</a></div></div>`;
      $('#again').onclick = () => { cleanup(); play(t, u, act); };
      announce(`${stars} sao. ${msg}`); if (stars === 3) later(confetti, 250);
      later(() => say(stars === 3 ? 'Excellent!' : stars === 2 ? 'Good job!' : 'Nice try!'), 600);
    }
  };
  const again = (stars, msg) => {
    stage.className = 'stage';
    stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="result">${pic('moo:happy')}<div class="won" role="img" aria-label="${stars} trên 3 sao">${[1, 2, 3].map(q => starIcon(q <= stars)).join('')}</div><h2>${stars === 3 ? 'Xuất sắc!' : stars === 2 ? 'Giỏi lắm!' : 'Cố lên nhé!'}</h2><p>${msg}</p><div class="row"><a class="btn plain" href="#${base}">Trò khác</a><button class="btn" id="again">${icon('again')}Ván mới</button></div></div>`;
    $('#again').onclick = () => { cleanup(); play(t, null, act); }; announce(`${stars} sao. ${msg}`); if (stars === 3) later(confetti, 250);
  };
  if (!L.how) return PLAY[act.id](L, stage, hud);
  stage.innerHTML = `${scene(L.bg, [], 'bg')}<div class="result intro">${pic(act.art)}<h2>${act.vi}</h2><p>${L.how}</p>${L.note ? `<p class="kind">${L.note}</p>` : ''}<button class="btn" id="start">${free ? 'Bắt đầu chơi' : `Chơi bài ${no}`}${icon('next')}</button></div>`;
  $('#start').onclick = () => { beep([[520, 0, .12]]); PLAY[act.id](L, stage, hud); };
}

function album(id) {
  const t = TOPICS.find(x => x.id === id) || TOPICS.find(x => x.id === S.last) || TOPICS[0], mine = rowsOf(t);
  use(mine); app.className = 'album';
  app.innerHTML = `${topBar('Sổ hình dán', '')}<p>Bé đã có ${stickers(ALL)} trên ${ALL.length} hình. Trả lời đúng một từ ${STICKER_AT} lần trong các trò chơi để nhận hình dán của từ đó.</p>
    <div class="row tools">${picker('albumPick', t.id)}<b>${stickers(mine)}/${mine.length} hình</b></div>
    ${t.units.map(x => `<h2>${x.vi}</h2><div class="stickers">${x.words.map(r => { const [w, vi] = r; return hasSticker(w) ? `<button data-w="${w}">${picOf(r)}<b lang="en">${w}</b><span>${vi}</span></button>` : `<div class="off">${hasPic(r) ? picOf(r) : pic('a:star')}<b>${Math.min(stat(w).ok, STICKER_AT)}/${STICKER_AT}</b></div>`; }).join('')}</div>`).join('')}`;
  $('#albumPick').onchange = ev => { location.hash = 'album-' + ev.target.value; };
  $$('.stickers button').forEach(b => b.onclick = () => { shake(b.firstElementChild); say(b.dataset.w); });
}

/* Sổ từ: tra và nghe mọi từ của app */
const fold = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
const entry = r => `<li><button class="hearw" aria-label="Nghe ${r[0]}" data-say="${r[0]}">${picOf(r)}</button><div><p><b lang="en">${r[0]}</b> <span class="ipa">${ipaOf(r)}</span></p><p class="mean2">${r[1]}</p><button class="ex" data-say="${r[2].replace(/"/g, '&quot;')}"><span lang="en">${r[2]}</span> <i>${r[3]}</i></button></div></li>`;
function words(id) {
  const t = TOPICS.find(x => x.id === id) || TOPICS.find(x => x.id === S.last) || TOPICS.find(x => x.group);
  use(rowsOf(t)); app.className = 'words';
  app.innerHTML = `${topBar('Sổ từ', '')}<div class="row tools"><input type="search" id="find" placeholder="Tìm từ tiếng Anh hoặc tiếng Việt" aria-label="Tìm từ">${picker('wordPick', t.id)}</div><div id="list"></div>`;
  const list = $('#list'), full = () => { list.innerHTML = t.units.map(x => `<h2>${x.vi}</h2><ul class="book">${x.words.map(entry).join('')}</ul>`).join('') + `<nav class="foot"><a class="btn" href="#${t.id}">Học chủ đề này${icon('next')}</a><a class="btn plain" href="#games-${t.id}">Chơi với các từ này</a></nav>`; };
  full();
  $('#wordPick').onchange = ev => { location.hash = 'words-' + ev.target.value; };
  $('#find').oninput = ev => {
    const q = fold(ev.target.value.trim()); if (!q) return full();
    const hits = []; for (const x of TOPICS) for (const r of rowsOf(x)) { const a = fold(r[0]), b = fold(r[1]), rank = a === q || b === q ? 0 : a.startsWith(q) || b.startsWith(q) ? 1 : (' ' + a + ' ' + b).includes(' ' + q) ? 2 : a.includes(q) || b.includes(q) ? 3 : 9; if (rank < 9) hits.push([rank, r, x]); }
    hits.sort((m, n) => m[0] - n[0] || m[1][0].length - n[1][0].length || !m[1].group - !n[1].group);
    const seen = new Set(), top = hits.filter(([, r]) => { const k = r[0].toLowerCase(); return !seen.has(k) && seen.add(k); }).slice(0, 40);
    list.innerHTML = top.length ? `<h2>${top.length === 40 ? '40 từ gần nhất' : `${top.length} từ`}</h2><ul class="book">${top.map(x => entry(x[1])).join('')}</ul>` : `<p class="none">Chưa có từ này trong app.</p>`;
  };
  list.onclick = ev => { const b = ev.target.closest('[data-say]'); if (b) say(b.dataset.say); };
}

/* Góc trò chơi: vào thẳng một trò với từ của chủ đề bất kỳ */
function games(id) {
  const t = id === 'mix' ? MIX : TOPICS.find(x => x.id === id) || MIX, list = FREE.filter(x => canPlay(t, x));
  app.className = 'games';
  const kinds = GAME_KINDS.filter(k => k.id === 'all' || list.some(x => kindOf(x).includes(k.id)));
  if (!kinds.some(k => k.id === gameKind)) gameKind = 'all';
  app.innerHTML = `${topBar('Góc trò chơi', '')}<p>Chọn từ của chủ đề nào, rồi chọn trò. Mỗi ván lấy từ khác nhau. Trả lời đúng vẫn được hình dán.</p>
    <div class="row tools">${picker('gamePick', t.id, `<option value="mix" ${t.mixed ? 'selected' : ''}>Trộn tất cả các chủ đề</option>`)}<input type="search" id="gameFind" placeholder="Tìm tên trò chơi" aria-label="Tìm trò chơi"></div>
    <div class="chips" role="group" aria-label="Nhóm trò chơi">${kinds.map(k => `<button data-kind="${k.id}" aria-pressed="${k.id === gameKind}">${k.vi}</button>`).join('')}</div>
    <p class="gamecount" aria-live="polite"></p>
    <div class="path">${list.map(x => { const a = actOf(x); return `<a class="stop" href="#games-${t.id}-${x}" data-kind="${kindOf(x).join(' ')}" data-name="${fold(a.vi)}"><span class="leafy">${pic(a.art)}</span><b>${a.vi}</b></a>`; }).join('')}</div>`;
  const stops = $$('.games .path .stop'), found = $('.gamecount'), find = $('#gameFind');
  const show = () => {
    const q = fold(find.value.trim()); let n = 0;
    stops.forEach(s => { const ok = (gameKind === 'all' || s.dataset.kind.split(' ').includes(gameKind)) && (!q || s.dataset.name.includes(q)); s.hidden = !ok; n += ok; });
    found.textContent = n ? `${n} trò` : 'Không có trò nào khớp. Thử chọn "Tất cả" hoặc tìm tên khác.';
  };
  $$('.chips button').forEach(b => b.onclick = () => { gameKind = b.dataset.kind; $$('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); show(); });
  find.oninput = show; show();
  $('#gamePick').onchange = ev => { location.hash = 'games-' + ev.target.value; };
}
// Nhóm trò trong Góc trò chơi. Một trò có thể thuộc nhiều nhóm.
const GAME_KINDS = [{ id: 'all', vi: 'Tất cả' }, { id: 'look', vi: 'Nhìn và nghe' }, { id: 'abc', vi: 'Chữ cái, đánh vần' }, { id: 'fast', vi: 'Phản xạ nhanh' }, { id: 'two', vi: 'Chơi hai người' }];
const SPELLING = new Set([...READING, 'spell', 'frog', 'snake', 'trace']), TWO = new Set(['duel']);
const kindOf = id => [SPELLING.has(id) ? 'abc' : 'look', ...(SMALL_TARGET.has(id) ? ['fast'] : []), ...(TWO.has(id) ? ['two'] : [])];
let gameKind = 'all';

// Cổng ba mẹ: giữ nút 2 giây mới vào được, để bé không lỡ tay đổi tuổi hay xóa kết quả.
let grown = false;
function gate() {
  app.className = 'grownup';
  app.innerHTML = `${topBar('Góc ba mẹ', '')}<div class="hold">${pic('e:👪')}<h2>Phần này dành cho ba mẹ</h2><p>Bấm và giữ nút bên dưới khoảng 2 giây để vào.</p><button class="btn holdbtn" id="hold"><i aria-hidden="true"></i><span>Giữ để vào</span></button></div>`;
  const b = $('#hold'); let gen = 0;
  const start = ev => { if (ev.type === 'keydown' && (ev.repeat || (ev.key !== ' ' && ev.key !== 'Enter'))) return; ev.preventDefault(); const g = ++gen; b.classList.add('on'); later(() => { if (g === gen) { grown = true; parents(); } }, 2000); };
  const stop = () => { gen++; b.classList.remove('on'); };
  b.addEventListener('pointerdown', start); b.addEventListener('keydown', start);
  ['pointerup', 'pointerleave', 'pointercancel', 'keyup', 'blur'].forEach(e => b.addEventListener(e, stop));
  b.oncontextmenu = ev => ev.preventDefault();
}
function parents() {
  if (!grown) return gate();
  app.className = 'parents';
  const seen = ALL.filter(w => S.words[w[0]]), hard = seen.filter(w => stat(w[0]).no).sort((a, b) => stat(b[0]).no - stat(a[0]).no).slice(0, 8);
  const done = TOPICS.map(topicDone);
  app.innerHTML = `${topBar('Góc ba mẹ', '')}
    <div class="figures"><p><b>${done.reduce((a, b) => a + b, 0)}</b>trên ${TOPICS.length * LESSONS} bài đã làm</p><p><b>${stickers(ALL)}</b>trên ${ALL.length} từ đã thuộc</p><p><b>${total()}</b>sao</p></div>
    <h2>Độ tuổi của bé</h2>
    <div class="agepick">${AGES.map(x => `<button data-age="${x.id}" aria-pressed="${x.id === S.age}"><b>${x.vi}</b><span>${x.note}</span></button>`).join('')}</div><p>Đổi tuổi không làm mất sao và hình dán đã có.</p>
    <h2>Từ bé hay nhầm</h2>
    ${hard.length ? `<ul class="hard">${hard.map(([w, vi]) => { const s = stat(w), q = Math.round(s.ok / (s.ok + s.no) * 100); return `<li>${picOf(ROWS.get(w))}<span><b lang="en">${w}</b> ${vi}</span><i><u style="width:${q}%"></u></i><span class="num">đúng ${s.ok}, sai ${s.no}</span></li>`; }).join('')}</ul>` : `<p>${seen.length ? 'Bé chưa nhầm từ nào.' : 'Chưa có dữ liệu. Danh sách sẽ hiện ra sau khi bé chơi trò chơi đầu tiên.'}</p>`}
    <h2>Giao diện</h2>
    <div class="themepick">${THEMES.map(([id, vi, art]) => `<button data-theme="${id}" aria-pressed="${(S.theme || 'light') === id}">${pic(art)}<b>${vi}</b></button>`).join('')}</div>
    <h2>Giọng đọc</h2>
    <p class="novoice2">Máy này chưa có giọng đọc tiếng Anh nên app chỉ hiện chữ. Ba mẹ mở cài đặt giọng đọc của máy, chọn bộ đọc của Google và tải giọng tiếng Anh, rồi mở lại app.</p>
    <div class="themepick voicepick">${[['words', 'Rõ từng từ', 'Nghỉ một chút sau mỗi từ'], ['flow', 'Liền mạch', 'Đọc cả câu như khi nói chuyện']].map(([id, vi, note]) => `<button data-speech="${id}" aria-pressed="${(S.speech || 'words') === id}"><b>${vi}</b><small>${note}</small></button>`).join('')}</div>
    ${NATIVE?.settings ? '<div class="row"><button class="btn plain" id="ttsset">Mở cài đặt giọng đọc của máy</button></div>' : ''}
    <h2>Tốc độ đọc</h2>
    <div class="speed"><label for="rate">Chậm</label><input type="range" id="rate" min="0.6" max="1.1" step="0.05" value="${S.rate}" aria-label="Tốc độ đọc"><span>Nhanh</span><button class="btn teal" id="try">${icon('sound')}Nghe thử</button></div>
    ${SYNC_HTML}
    <h2>Xóa kết quả</h2><p>Sao, hình dán và thống kê được lưu trong trình duyệt của máy này.</p>
    <div class="row" id="wipe"><button class="btn plain" id="ask">Xóa và học lại từ đầu</button></div>`;
  $$('.agepick button').forEach(b => b.onclick = () => { const y = scrollY; setAge(b.dataset.age); parents(); scrollTo(0, y); $(`[data-age=${S.age}]`).focus({ preventScroll: true }); });
  $$('.themepick button').forEach(b => b.onclick = () => { const y = scrollY; S.theme = b.dataset.theme; save(); applyTheme(); parents(); scrollTo(0, y); });
  $$('.voicepick button').forEach(b => b.onclick = () => { S.speech = b.dataset.speech; save(); $$('.voicepick button').forEach(x => x.setAttribute('aria-pressed', x === b)); say('The cat is in the tree.'); });
  if ($('#ttsset')) $('#ttsset').onclick = () => NATIVE.settings();
  $('#rate').oninput = ev => { S.rate = +ev.target.value; save(); };
  $('#try').onclick = () => say('The cat is in the tree.');
  syncBind(() => { const y = scrollY; parents(); scrollTo(0, y); });
  $('#ask').onclick = () => {
    $('#wipe').innerHTML = `<p>Xóa hết ${total()} sao và hình dán? Không lấy lại được.</p><button class="btn" id="wipeyes">Xóa hết</button><button class="btn plain" id="wipeno">Giữ lại</button>`;
    $('#wipeyes').onclick = () => { S = blank(); save(); location.hash = ''; };
    $('#wipeno').onclick = () => parents();
  };
}

// Màn hình đầu tiên: chọn tuổi.
function ages() {
  app.className = 'ages';
  app.innerHTML = `${homeScene()}<div class="asking"><h1>Bé mấy tuổi?</h1><p>Moo sẽ chọn bài vừa sức với bé. Ba mẹ đổi lại được trong Góc ba mẹ.</p></div>
    <div class="agelist">${AGES.map(x => `<button data-age="${x.id}"><span class="grow" style="--s:${x.size}%">${pic('moo')}</span><span class="tag"><b>${x.vi}</b><span>${x.note}</span></span></button>`).join('')}</div>`;
  $$('[data-age]').forEach(b => b.onclick = () => { setAge(b.dataset.age); beep([[520, 0, .12], [700, .1, .16]]); route(); say('Hello! I am Moo.'); app.focus({ preventScroll: true }); });
}

function route() {
  cleanup(); use([]);
  if (!AGES.some(x => x.id === S.age)) { ages(); return syncTabs(''); }
  const [a, b, d] = location.hash.slice(1).split('-'), t = TOPICS.find(x => x.id === a), u = b - 1;
  const act = t && t.units[u] && unitPlan(t, u).find(x => x.act.id === d)?.act;
  const ft = b === 'mix' ? MIX : TOPICS.find(x => x.id === b);
  if (a === 'talk') { const tt = TOPICS.find(x => x.id === b && TALK[x.id]), g = TGAMES.find(x => x.id === d); if (tt && g) talkPlay(tt, g); else if (tt) talkTopic(tt); else talkHome(b); }
  else if (a === 'learn') learn(b); else if (a === 'abc') abc(b);
  else if (a === 'games') { if (ft && FREE.includes(d) && canPlay(ft, d)) play(ft, null, actOf(d)); else games(b); }
  else if (a === 'words') words(b); else if (a === 'album') album(b);
  else if (act) play(t, u, act); else if (t && t.units[u]) unit(t, u); else if (t) topic(t); else if (a === 'parents') parents(); else home();
  syncTabs(a);
  scrollTo(0, 0);
}
// Thanh mục chính ở cuối màn hình, ẩn khi đang chơi.
const tabs = document.createElement('nav');
tabs.className = 'mainbar'; tabs.setAttribute('aria-label', 'Mục chính');
tabs.innerHTML = [['', 'Trang chủ', 'e:🏠'], ['learn', 'Luyện từ', 'e:🎒'], ['talk', 'Luyện câu', 'e:💬'], ['games', 'Trò chơi', 'e:🎮'], ['words', 'Sổ từ', 'e:📖']].map(([h, v, a]) => `<a href="#${h}" data-tab="${h || 'home'}">${pic(a)}<span>${v}</span></a>`).join('');
document.body.append(tabs);
function syncTabs(a) {
  const bare = /^(play|ages)/.test(app.className); document.body.classList.toggle('bare', bare); tabs.hidden = bare;
  const cur = ['learn', 'games', 'talk', 'words'].includes(a) ? a : a === 'abc' || TOPICS.some(x => x.id === a) ? 'learn' : a ? '' : 'home';
  tabs.querySelectorAll('a').forEach(x => x.dataset.tab === cur ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
}
addEventListener('hashchange', () => { route(); app.focus({ preventScroll: true }); });
route();
