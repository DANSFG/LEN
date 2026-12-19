// Xếp 200 bài cho mỗi chủ đề: 10 chặng x 20 bài. Trong một chặng không có hai bài cùng một hoạt động.
const PER_UNIT = 20;

const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
const rng = seed => { let a = hash(seed); return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const mix = (list, r) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

// Bốn chủ đề khởi đầu: nửa đầu chặng là nhận biết từ, nửa sau là phản xạ, chữ cái và câu.
const FIRST = { a3: ['pop', 'shadow', 'match', 'mole', 'puzzle', 'find', 'catch', 'gone'], a5: ['pop', 'match', 'mole', 'puzzle', 'find', 'catch', 'gone'], a7: ['pop', 'match', 'mole', 'find', 'catch', 'gone'] };
const THEN = { a3: ['run', 'maze', 'fish', 'truth', 'simon', 'sling', 'spell', 'frog', 'snake'], a5: ['run', 'maze', 'fish', 'truth', 'simon', 'sling', 'spell', 'frog', 'snake', 'search'], a7: ['run', 'maze', 'fish', 'truth', 'simon', 'sling', 'spell', 'frog', 'snake', 'search', 'order'] };
// Chủ đề từ vựng: mỗi chặng rút 8 trò nhận biết và 9 trò vận dụng, chỉ lấy trò hợp với các từ của chặng đó.
const KNOW = ['pop', 'match', 'mole', 'find', 'catch', 'gone', 'bingo', 'sort', 'shadow', 'puzzle', 'link', 'drum', 'torch', 'goal', 'feed', 'mystery', 'cups', 'scratch', 'zoom', 'flash', 'firefly', 'conveyor', 'spot', 'pot', 'bowling', 'market', 'hop', 'swipe', 'where', 'spinner', 'garden', 'allof', 'photo', 'halves', 'show', 'snap', 'echo', 'ears', 'meaning', 'odd', 'chef', 'piano', 'snowman', 'junction', 'elevator', 'pair', 'fireworks', 'doors', 'ring', 'orchard', 'cake'];
const APPLY = ['run', 'maze', 'fish', 'truth', 'simon', 'sling', 'tower', 'spell', 'frog', 'snake', 'hang', 'search', 'gap', 'order', 'wheel', 'cross', 'letter', 'train', 'fly', 'dice', 'write', 'lock', 'rocket', 'label', 'rain', 'initial', 'climb', 'domino', 'tictac', 'trace', 'vowel', 'typefall', 'caps', 'howlong', 'abc', 'correct', 'join', 'last', 'reveal', 'dive', 'tug', 'crowd', 'spellout', 'hear', 'riddle'];

// Cùng một trò nhưng mỗi chặng hỏi một kiểu: nghe, nhìn hình, đọc chữ hoặc dịch nghĩa.
const MODES = {
  a3: [['snd', 'pic'], ['both', 'pic']],
  a5: [['snd', 'pic'], ['txt', 'pic'], ['pic', 'txt']],
  a7: [['snd', 'txt'], ['pic', 'txt'], ['txt', 'pic'], ['vi', 'txt']]
};
const MODE_NOTE = { 'snd-pic': 'Nghe rồi chọn hình', 'both-pic': 'Nhìn mẫu rồi chọn hình', 'txt-pic': 'Đọc chữ rồi chọn hình', 'pic-txt': 'Nhìn hình rồi chọn chữ', 'snd-txt': 'Nghe rồi chọn chữ', 'vi-txt': 'Dịch sang tiếng Anh' };
const FIXED = new Set(['caps', 'howlong', 'abc', 'correct', 'meaning', 'join', 'last', 'odd', 'reveal', 'chef', 'crowd', 'spellout', 'hear', 'riddle', 'learn', 'story', 'read', 'shadow', 'match', 'puzzle', 'simon', 'spell', 'frog', 'snake', 'search', 'order', 'race', 'find', 'gone', 'truth', 'sort', 'hang', 'gap', 'link', 'torch', 'wheel', 'cross', 'letter', 'train', 'write', 'lock', 'scratch', 'zoom', 'flash', 'spot', 'label', 'rain', 'market', 'initial', 'count', 'hop', 'swipe', 'domino', 'tictac', 'paint', 'trace', 'echo', 'ears', 'halves', 'vowel', 'typefall']);
const actOf = id => ACTS.find(a => a.id === id);

// Từ của một chặng, hợp tuổi: bé 3–4 tuổi học tối đa 8 từ và ưu tiên từ có hình.
function pool(t, u) {
  const all = t.units[u].words; if (!t.group || level().id !== 'a3') return all;
  const p = all.filter(hasPic), keep = p.length >= 5 ? p : [...p, ...all.filter(x => !hasPic(x)).slice(0, 5 - p.length)];
  return all.filter(x => keep.includes(x)).slice(0, 8);
}
// Những từ dùng được cho một trò; trả về null nếu chặng không đủ từ.
// extra: từ có hình ở các chặng khác, dùng để bù khi chặng này ít hình.
function fit(id, rows, age, extra = []) {
  const some = (list, n) => list.length >= n ? list : null, own = rows.filter(hasPic), pics = own.length > 3 ? own : [...own, ...extra.filter(x => !own.includes(x))].slice(0, 6), spelled = (re, n) => some(rows.filter(r => re.test(r[0])), n);
  switch (id) {
    case 'shadow': case 'puzzle': return some(pics, 4);
    case 'find': case 'gone': return some(pics, 6) || rows;
    case 'maze': return some(pics, 4) || (age === 'a3' ? null : some(rows.filter(r => nlen(r[0]) < 7), 4));
    case 'spell': return spelled(/^[A-Z]?[a-z]{1,9}$/, 3);
    case 'frog': case 'snake': return spelled(/^[A-Z]?[a-z]{2,7}$/, 3);
    case 'hang': return age === 'a3' ? null : spelled(/^[A-Z]?[a-z]{2,9}$/, 4);
    case 'search': return age === 'a3' ? null : spelled(age === 'a7' ? /^[a-z]{3,10}$/ : /^[a-z]{3,7}$/, 4);
    case 'gap': return age === 'a3' ? null : rows;
    case 'torch': return some(pics, 5);
    case 'cups': case 'scratch': case 'zoom': case 'flash': return some(pics, 4);
    case 'duel': case 'hop': case 'allof': case 'ears': case 'tictac': return some(rows, 4);
    case 'spot': case 'where': case 'halves': return some(pics, 4);
    case 'swipe': case 'echo': case 'label': return age === 'a3' && id === 'label' ? null : some(rows, 3);
    case 'market': return some(rows, 5);
    case 'count': return some(pics, 1);
    case 'rain': return age === 'a3' ? null : spelled(/^[a-z]{2,7}$/, 3);
    case 'initial': return age === 'a3' ? null : some(rows.filter(r => /^[a-z]/i.test(r[0])), 4);
    case 'domino': return age === 'a3' ? null : some(rows, 4);
    case 'trace': return spelled(age === 'a3' ? /^[a-z]{2,4}$/ : /^[a-z]{2,5}$/, 2);
    case 'vowel': return age === 'a3' ? null : spelled(/^(?=[a-z]*[aeiou])[a-z]{3,9}$/, 4);
    case 'typefall': return age === 'a7' ? spelled(/^[a-z]{2,7}$/, 4) : null;
    case 'write': return age === 'a3' ? null : spelled(/^[a-z]{3,8}$/, 4);
    case 'lock': return age === 'a3' ? null : spelled(/^[a-z]{3,5}$/, 3);
    case 'caps': case 'howlong': return age === 'a3' ? null : spelled(/^[a-z]{2,8}$/, 4);
    case 'abc': { const s = rows.filter(r => /^[a-z]/.test(r[0])); return age === 'a3' || new Set(s.map(r => r[0][0])).size < 4 ? null : s; }
    case 'correct': return age === 'a3' ? null : spelled(/^[a-z]{3,9}$/, 3);
    case 'meaning': return age === 'a3' ? null : some(rows.filter(r => r[1]), 4);
    case 'join': return age === 'a3' ? null : spelled(/^[a-z]{4,10}$/, 3);
    case 'last': return age === 'a3' ? null : spelled(/^[a-z]{1,8}[a-df-z]$/, 4);
    case 'reveal': return age === 'a3' ? null : spelled(/^[a-z]{3,10}$/, 4);
    case 'spellout': return age === 'a3' ? null : spelled(/^[a-z]{2,7}$/, 3);
    case 'hear': return age === 'a3' ? null : some(rows.filter(r => r[2] && r[2].toLowerCase().includes(r[0].toLowerCase())), 4);
    case 'riddle': return age === 'a7' ? spelled(/^[a-z]{3,10}$/, 4) : null;
    case 'odd': case 'crowd': return some(pics, 3);
    case 'chef': case 'piano': case 'elevator': case 'doors': case 'orchard': case 'ring': case 'cake': case 'dive': return some(rows, 4);
    case 'mystery': return some(rows, 5);
    case 'link': return some(rows, 4);
    case 'wheel': case 'train': return age === 'a3' ? null : spelled(/^[A-Z]?[a-z]{2,7}$/, 4);
    case 'letter': return age === 'a3' ? null : spelled(/^[A-Z]?[a-z]{2,9}$/, 4);
    case 'cross': return age === 'a3' ? null : spelled(/^[a-z]{3,8}$/, 5);
    case 'order': return age === 'a7' ? some(rows.filter(r => r[2].split(' ').length > 2), 5) : null;
    default: return rows;
  }
}

const plans = new Map();
function unitPlan(t, u) {
  const age = level().id, key = `${t.id}-${u}-${age}`; if (plans.has(key)) return plans.get(key);
  const r = rng(`${t.id}-${u}`); let ids;
  if (!t.group) ids = ['learn', ...mix(FIRST[age], r), 'story', ...mix(THEN[age], r), 'race'];
  else {
    const rows = pool(t, u), extra = rowsOf(t).filter(hasPic), ok = id => fit(id, rows, age, extra), a = mix(KNOW.filter(ok), r), b = mix(APPLY.filter(ok), r);
    ids = ['learn', ...a.slice(0, 8), 'read', ...[...b, ...a.slice(8)].slice(0, 9), 'race'];
  }
  const plan = ids.map((id, i) => ({ act: actOf(id), no: u * PER_UNIT + i + 1 })); plans.set(key, plan); return plan;
}
const starKey = (t, u, act) => `${t.id}-${u + 1}-${act}`;
const starsAt = (t, u, act) => S.stars[starKey(t, u, act)] || 0;
const unitDone = (t, u) => unitPlan(t, u).filter(x => starsAt(t, u, x.act.id)).length;
const topicDone = t => t.units.reduce((n, _, u) => n + unitDone(t, u), 0);
const total = () => Object.values(S.stars).reduce((a, b) => a + b, 0);
// Mỗi từ tính một lần dù có mặt ở nhiều chủ đề.
const ROWS = new Map();
for (const t of [...TOPICS].sort((a, b) => !a.group - !b.group)) for (const r of rowsOf(t)) if (!ROWS.has(r[0])) ROWS.set(r[0], r);
const ALL = [...ROWS.values()];

// Trò "Về đúng nhà" cần một chủ đề thứ hai khác hẳn để bé phân loại.
const FAR = ['wildlife', 'vehicles', 'clothes', 'food'];
const CLOSE = { stories: ['wildlife', 'clothes', 'vehicles'], plants: ['food'], kitchen: ['food'], senses: ['food'], shopping: ['food', 'clothes'], travel: ['vehicles'], weather: ['clothes'], festivals: ['food', 'clothes', 'wildlife'], countries: ['food', 'clothes'], materials: ['clothes'], character: ['wildlife'], opposites: ['wildlife'], jobs: ['vehicles'], personal: ['clothes'], shapes: ['wildlife', 'food'], places: ['vehicles', 'food'], geography: ['vehicles', 'wildlife'], daily: ['vehicles', 'food'], body: ['wildlife'], numbers: ['food'], positions: ['vehicles', 'clothes'], phrases: ['food'] };
function partner(t, r) {
  const ids = FAR.filter(id => id !== t.id && !(CLOSE[t.id] || []).includes(id) && !(CLOSE[id] || []).includes(t.id)), id = mix(ids, r)[0], p = TOPICS.find(x => x.id === id), own = new Set(rowsOf(t).map(x => x[0]));
  return { t: p, rows: mix(p.units.slice(0, 4).flatMap(x => x.words).filter(x => x[5] === 'n' && hasPic(x) && !own.has(x[0])), r).slice(0, 14) };
}

const SMALL_TARGET = new Set(['dive', 'piano', 'fireworks', 'orchard', 'cake', 'ring', 'junction', 'elevator', 'doors', 'cups', 'firefly', 'conveyor', 'pot', 'bowling', 'spinner', 'photo', 'snap', 'garden', 'allof', 'pop', 'mole', 'catch', 'fish', 'run', 'sling', 'simon', 'maze', 'drum', 'goal', 'fly']);
// free: chơi tự do, kể cả chủ đề khởi đầu cũng lọc từ theo trò.
function build(t, rows, actId, r, hard, bg, seed, free = false) {
  const loose = t.group || t.mixed || free;
  const lv = level(), small = lv.id === 'a3', act = actOf(actId), modes = MODES[lv.id]; let [cue, opt] = modes[seed % modes.length];
  let words = loose ? fit(actId, rows, lv.id, rowsOf(t).filter(hasPic)) || rows : rows;
  if (actId === 'match') words = mix(words, r).slice(0, small ? 4 : lv.id === 'a7' && hard > .5 ? 8 : words.length >= 6 ? 6 : 4);
  if (small && ['spell', 'frog', 'snake'].includes(actId)) words = [...words].sort((a, b) => a[0].length - b[0].length).slice(0, 4);
  // Chữ quá dài không vừa bong bóng hay ô mê cung thì chuyển sang chọn hình.
  if (loose) {
    if (actId === 'torch') opt = 'pic';
    if (actId === 'maze') { const p = words.filter(hasPic), s = words.filter(x => nlen(x[0]) < 7); if (opt === 'txt' && s.length >= 4) words = s; else if (p.length >= 4) { words = p; opt = 'pic'; } else { words = s; opt = 'txt'; } }
    else if (SMALL_TARGET.has(actId) && words.some(x => nlen(x[0]) > 11)) opt = 'pic';
    if (opt === 'pic' && cue === 'pic') cue = small ? 'both' : 'txt';
    if (opt === 'txt' && (cue === 'txt' || cue === 'both')) cue = 'snd';
  }
  return {
    t, act, words, cue, opt, small, hard, bg, names: words.map(w => w[0]), other: actId === 'sort' ? partner(t, r) : null,
    n: small ? 6 : lv.id === 'a5' ? 8 : 10, speed: lv.speed * (1 + hard * .35), lv,
    how: small && act.small || act.how, note: FIXED.has(actId) ? '' : MODE_NOTE[`${cue}-${opt}`]
  };
}

function lesson(t, u, actId) {
  const unit = t.units[u], r = rng(`${t.id}-${u}-${actId}`), small = level().id === 'a3', mine = pool(t, u);
  let old = t.units.slice(0, u).flatMap(x => x.words); if (t.group && small) old = old.filter(hasPic);
  const review = mix(old, r).slice(0, small ? 2 : 4);
  let rows = ['learn', 'read'].includes(actId) ? mine : [...mine, ...review];
  if (actId === 'bingo') { const need = level().id === 'a7' ? 16 : 9; rows = [...rows, ...mix(rowsOf(t).filter(x => !rows.includes(x) && (!small || hasPic(x))), r)].slice(0, Math.max(need, rows.length)); }
  return { ...build(t, rows, actId, r, u / 9, unit.bg, u + hash(actId)), u, unit, story: unit.story };
}

// Góc trò chơi: chọn trò nào cũng được, từ lấy ngẫu nhiên trong một chủ đề hoặc trộn mọi chủ đề.
const MIX = { id: 'mix', vi: 'Trộn tất cả', group: 0, mixed: true, cover: ['e:🎲'], units: [] };
const FREE = [...new Set(['piano', 'cake', 'fireworks', 'snowman', 'odd', 'chef', 'dive', 'tug', 'riddle', 'paint', 'count', 'tictac', 'show', 'typefall', 'cups', 'dice', 'duel', 'write', 'lock', 'scratch', 'zoom', 'flash', 'goal', 'feed', 'drum', 'torch', 'mystery', 'link', 'fly', 'wheel', 'cross', 'train', 'letter', 'pop', 'bingo', 'tower', 'sort', 'hang', 'gap', ...KNOW, ...APPLY, 'race'])];
function freeRows(t) {
  const small = level().id === 'a3', rows = t.mixed ? TOPICS.filter(x => x.group).flatMap(rowsOf) : rowsOf(t), seen = new Set();
  return shuffle(rows).filter(x => { if (small && !hasPic(x)) return false; const k = [x[0].toLowerCase(), clean(x[1]), x[6]].filter(Boolean); if (k.some(q => seen.has(q))) return false; k.forEach(q => seen.add(q)); return true; });
}
// Trò cần biết đọc chữ: bé 3–4 tuổi không chơi.
const READING = new Set(['hang', 'search', 'gap', 'order', 'wheel', 'cross', 'letter', 'train', 'write', 'lock', 'label', 'rain', 'initial', 'domino', 'vowel', 'typefall', 'caps', 'howlong', 'abc', 'correct', 'meaning', 'join', 'last', 'reveal', 'spellout', 'hear', 'riddle']);
const canPlay = (t, id) => { const n = t.mixed ? 99 : 0; return (n || fit(id, rowsOf(t), level().id)) && !(level().id === 'a3' && READING.has(id)) && !(['order', 'typefall', 'riddle'].includes(id) && level().id !== 'a7') && !(['sort', 'odd'].includes(id) && !t.group); };
function freeLesson(t, actId) {
  const all = freeRows(t), rows = (fit(actId, all, level().id) || all).slice(0, actId === 'bingo' ? 16 : 12), r = Math.random;
  const bg = any(t.mixed ? ['day', 'sunset', 'forest', 'beach', 'space', 'river'] : t.units.map(x => x.bg));
  return { ...build(t, rows, actId, r, .4, bg, Math.random() * 12 | 0, true), free: true };
}
