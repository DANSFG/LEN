// Nạp các chủ đề từ vựng trong thư mục words/. Mỗi chủ đề có 10 nhóm từ, mỗi nhóm thành một chặng.
// Một từ là một hàng: [từ, nghĩa, câu mẫu, nghĩa câu mẫu, phiên âm, từ loại, hình]
// Hình: emoji; "=11" là thẻ số; "#e6d3b3" là vệt màu; "@face,50,84,9" là chỗ được khoanh trên cơ thể; bỏ trống thì hiện thẻ nghĩa.
const GROUPS = [
  { id: 0, vi: 'Khởi đầu cùng Moo', note: 'Từ ngắn, có truyện tranh' },
  { id: 1, vi: 'Đồ vật, con vật và nơi chốn', note: 'Nhóm Cụ thể' },
  { id: 2, vi: 'Cảm xúc, thời gian và cuộc sống', note: 'Nhóm Trừu tượng' },
  { id: 3, vi: 'Chủ đề bổ sung', note: 'Số đếm, trường học, câu giao tiếp và nhiều nữa' }
];
const POS = { n: 'danh từ', v: 'động từ', adj: 'tính từ', adv: 'trạng từ', prep: 'giới từ', pron: 'đại từ', conj: 'liên từ', num: 'số từ', phr: 'cụm từ' };
const cut = s => window.Intl?.Segmenter ? [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(s)].map(x => x.segment) : [...s];

TOPICS.forEach(t => { t.group = 0; });

function addTopic(id, en, vi, group, cover, text) {
  const units = [];
  for (const line of text.split('\n')) {
    const s = line.trim(); if (!s) continue;
    if (s[0] === '#') { const [name, bg] = s.slice(1).trim().split('|'); units.push({ vi: name, bg, words: [] }); continue; }
    const [w, pos, ipa, mean, ex, exVi, art] = s.split('|');
    const row = [w, mean, ex, exVi, ipa, pos, art && canShow(art) ? art : '']; row.group = group;
    units[units.length - 1].words.push(row);
  }
  TOPICS.push({ id, en, vi, group, cover: cut(cover).map(x => 'e:' + x), units });
}

// Cùng một chữ có thể khác nghĩa ở hai chủ đề (orange: quả cam, màu cam), nên vào chủ đề nào thì nạp nghĩa và hình của chủ đề đó.
let NOW = {};
function use(rows) {
  NOW = {};
  for (const r of rows) { WORD[r[0]] = r; if (r.group) NOW[r[0]] = r; }
}
const rowsOf = t => t.units.flatMap(u => u.words);
const hasPic = r => !r.group || !!r[6];
// Độ rộng của từ tính theo số chữ, chữ m và w rộng gấp rưỡi.
// Độ rộng thật của từng chữ trong phông chữ của app (phần trăm cỡ chữ), đổi ra số "chữ thường" cỡ trung bình.
const GLYPH = { a: 65, b: 65, c: 54, d: 65, e: 59, f: 39, g: 66, h: 62, i: 31, j: 30, k: 60, l: 29, m: 95, n: 62, o: 63, p: 65, q: 65, r: 44, s: 49, t: 39, u: 63, v: 64, w: 82, x: 59, y: 61, z: 53, "'": 24, '.': 25, '?': 53, '!': 29, ',': 28, ' ': 28, '-': 38 };
const wide = w => [...w].reduce((n, ch) => n + (GLYPH[ch] || (/[A-Z]/.test(ch) ? 72 : 62)), 0) / 56;
const nlen = w => /[ -]/.test(w) ? Math.max(4, ...w.split(/[ -]/).map(wide), Math.ceil(w.length / 2) + 1) : Math.max(4, wide(w));
