// Bảng chữ cái: #abc (26 chữ), #abc-a (một chữ). Moo đọc tên chữ, rồi đọc một từ bắt đầu bằng chữ đó.
// Mỗi dòng: chữ, từ, nghĩa, hình, âm thường gặp của chữ.
const LETTERS = [
  ['a', 'apple', 'quả táo', '🍎', 'æ'], ['b', 'ball', 'quả bóng', '⚽', 'b'], ['c', 'cat', 'con mèo', '🐱', 'k'], ['d', 'dog', 'con chó', '🐶', 'd'],
  ['e', 'egg', 'quả trứng', '🥚', 'e'], ['f', 'fish', 'con cá', '🐟', 'f'], ['g', 'goat', 'con dê', '🐐', 'ɡ'], ['h', 'hat', 'cái mũ', '👒', 'h'],
  ['i', 'insect', 'côn trùng', '🐞', 'ɪ'], ['j', 'jeans', 'quần bò', '👖', 'dʒ'], ['k', 'key', 'chìa khóa', '🔑', 'k'], ['l', 'lion', 'sư tử', '🦁', 'l'],
  ['m', 'moon', 'mặt trăng', '🌙', 'm'], ['n', 'nose', 'cái mũi', '👃', 'n'], ['o', 'octopus', 'bạch tuộc', '🐙', 'ɑː'], ['p', 'pig', 'con heo', '🐷', 'p'],
  ['q', 'queen', 'nữ hoàng', '👸', 'kw'], ['r', 'rabbit', 'con thỏ', '🐰', 'r'], ['s', 'sun', 'mặt trời', '☀️', 's'], ['t', 'tiger', 'con hổ', '🐯', 't'],
  ['u', 'umbrella', 'cái ô', '☂️', 'ʌ'], ['v', 'van', 'xe tải nhỏ', '🚐', 'v'], ['w', 'watch', 'đồng hồ đeo tay', '⌚', 'w'], ['x', 'box', 'cái hộp', '📦', 'ks'],
  ['y', 'yellow', 'màu vàng', '💛', 'j'], ['z', 'zebra', 'ngựa vằn', '🦓', 'z']
];
const abcSeen = () => LETTERS.filter(x => S.abc?.[x[0]]).length;
const abcWord = (ch, w) => { const i = w.indexOf(ch); return w.slice(0, i) + '<mark>' + ch + '</mark>' + w.slice(i + 1); };

function abc(ch) {
  const k = LETTERS.findIndex(x => x[0] === ch);
  if (k < 0) {
    app.className = 'abcpage';
    app.innerHTML = topBar('Bảng chữ cái', 'learn') + '<p class="lead2">Chạm một chữ để nghe Moo đọc. Bé đã nghe ' + abcSeen() + ' trên 26 chữ.</p><div class="abcgrid">'
      + LETTERS.map(([c, w, , art]) => '<a href="#abc-' + c + '" class="' + (S.abc?.[c] ? 'seen' : '') + '" aria-label="Chữ ' + c.toUpperCase() + ', ' + w + '"><b lang="en">' + c.toUpperCase() + c + '</b>' + pic('e:' + art) + '</a>').join('') + '</div>'
      + '<nav class="foot"><a class="btn plain" href="#learn">' + icon('back') + 'Luyện từ</a><a class="btn" href="#basics">Từ nền tảng đầu tiên' + icon('next') + '</a></nav>';
    return;
  }
  const [c, w, vi, art, ipa] = LETTERS[k], up = c.toUpperCase(), to = d => LETTERS[k + d] ? 'abc-' + LETTERS[k + d][0] : 'abc';
  app.className = 'abcpage one';
  app.innerHTML = topBar('Chữ ' + up, 'abc') + '<div class="abccard"><button class="abcbig" id="abcL" lang="en" aria-label="Nghe chữ ' + up + '">' + up + '<i>' + c + '</i></button>'
    + '<button class="abcpic" id="abcW" aria-label="Nghe từ ' + w + '">' + pic('e:' + art) + '<b lang="en">' + abcWord(c, w) + '</b><span>' + vi + '</span></button></div>'
    + '<p class="abcnote">Trong từ này, chữ ' + up + ' đọc là /' + ipa + '/</p>'
    + '<div class="foot"><a class="btn plain" href="#' + to(-1) + '" aria-label="Chữ trước">' + icon('back') + '</a><button class="btn teal" id="abcR">' + icon('sound') + 'Nghe lại</button><a class="btn" href="#' + to(1) + '">' + (LETTERS[k + 1] ? 'Chữ ' + LETTERS[k + 1][0].toUpperCase() : 'Xong rồi') + icon('next') + '</a></div>';
  let turn = 0;
  const both = async () => { const me = ++turn; await heard(up); await wait(350); if (me === turn) say(w); };
  $('#abcL').onclick = () => { turn++; say(up); }; $('#abcW').onclick = () => { turn++; say(w); }; $('#abcR').onclick = both;
  S.abc = { ...S.abc, [c]: 1 }; save(); later(both, 350);
}
