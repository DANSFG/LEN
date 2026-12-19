// Lưu tiến độ, giọng đọc, âm thanh và các hàm dùng chung.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const announce = t => { $('#live').textContent = t; };

/* ---------- Tiến độ ---------- */
const KEY = 'nghe-moo-v1';
const blank = () => ({ age: null, stars: {}, words: {}, rate: .8 });
let S = blank();
try { S = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (_) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
const stat = w => S.words[w] || { ok: 0, no: 0 };
const mark = (w, ok) => { const s = { ...stat(w) }; ok ? s.ok++ : s.no++; S.words[w] = s; save(); };
const STICKER_AT = 3;
const hasSticker = w => stat(w).ok >= STICKER_AT;
// Kết quả của bản cũ (6 bài mỗi chủ đề) chuyển thành bài của chặng 1.
for (const key of Object.keys(S.stars)) { const m = key.match(/^([a-z]+)-([a-z]+)$/); if (m) { S.stars[`${m[1]}-1-${m[2]}`] = S.stars[key]; delete S.stars[key]; } }
const level = () => AGES.find(x => x.id === S.age) || AGES[1];
const setAge = id => { S.age = id; S.rate = level().rate; save(); };

/* ---------- Dọn dẹp khi đổi màn hình ---------- */
let bin = [];
const onLeave = f => bin.push(f);
const later = (f, ms) => { const id = setTimeout(f, ms); onLeave(() => clearTimeout(id)); return id; };
const listen = (el, ev, f, o) => { el.addEventListener(ev, f, o); onLeave(() => el.removeEventListener(ev, f, o)); };
const loop = f => {
  let last = performance.now(), id, on = true;
  const tick = now => { if (!on) return; f(Math.min(.05, (now - last) / 1000)); last = now; if (on) id = requestAnimationFrame(tick); };
  id = requestAnimationFrame(tick);
  const stop = () => { on = false; cancelAnimationFrame(id); };
  onLeave(stop); return stop;
};
const cleanup = () => { const b = bin; bin = []; b.forEach(f => f()); hush(); };

/* ---------- Giọng đọc tiếng Anh ---------- */
const synth = window.speechSynthesis;
// Trong app Android (APK), khung web không có giọng đọc: app gắn sẵn NativeTTS dùng giọng đọc của máy.
const NATIVE = window.NativeTTS || null;
let voice = null, voicesSeen = 0, waited = false;
const VOICE_RANK = [/natural/i, /google us english/i, /(samantha|ava|allison|susan|karen).*(premium|enhanced)/i, /google uk english female/i, /samantha|ava|allison|karen|moira/i, /aria|jenny|libby|sonia/i, /google/i, /zira/i, /mark/i, /david/i];
function pickVoice() {
  const v = synth ? synth.getVoices() : [];
  voicesSeen = v.length;
  const en = v.filter(x => /^en/i.test(x.lang));
  // Ưu tiên giọng nghe rõ, tự nhiên nhất có trên máy: giọng "Natural" của Microsoft, giọng Google, giọng chất lượng cao của Apple; giọng máy cũ (Zira, David) để sau cùng.
  const rank = x => { const i = VOICE_RANK.findIndex(r => r.test(x.name)); return (/en[-_](us|gb)/i.test(x.lang) ? 0 : 100) + (i < 0 ? VOICE_RANK.length : i); };
  voice = [...en].sort((a, b) => rank(a) - rank(b))[0] || null;
  document.documentElement.classList.toggle('novoice', noVoice());
}
const noVoice = () => !NATIVE && (!synth || (!voice && (voicesSeen > 0 || waited)));
if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
setTimeout(() => { waited = true; pickVoice(); }, 2500);

let sayToken = 0, sayTimers = [], utter = null;
function hush() { sayToken++; sayTimers.forEach(clearTimeout); sayTimers = []; if (NATIVE) NATIVE.stop(); else if (synth) synth.cancel(); }
// onWord(i) báo đang đọc tới chữ thứ i (để tô sáng trong truyện).
function say(text, { rate = S.rate, onWord, onEnd } = {}) {
  hush();
  const me = sayToken, words = text.split(' ');
  const done = () => { if (me === sayToken) { sayTimers.forEach(clearTimeout); sayTimers = []; onEnd?.(); } };
  const guess = () => {
    let t = 0;
    words.forEach((w, i) => { sayTimers.push(setTimeout(() => me === sayToken && onWord?.(i), t)); t += (170 + w.length * 55) / rate; });
    return t;
  };
  if (noVoice()) { sayTimers.push(setTimeout(done, guess() + 200)); return; }
  if (NATIVE) {
    // App gọi lại window.__ttsEnd(id) khi đọc xong; máy không đọc được thì vẫn kết thúc sau một lúc.
    const id = 'u' + me, t = onWord ? guess() : words.reduce((s, w) => s + (170 + w.length * 55) / rate, 0);
    window.__ttsEnd = k => { if (k === id) done(); };
    sayTimers.push(setTimeout(done, t * 2 + 3000));
    NATIVE.speak(text, rate, id);
    return;
  }
  const u = utter = new SpeechSynthesisUtterance(text);
  u.lang = voice?.lang || 'en-US'; if (voice) u.voice = voice; u.rate = rate; u.pitch = 1.1;
  let real = false, begun = false;
  if (onWord) {
    const begin = () => { if (!begun && me === sayToken) { begun = true; return guess(); } };
    u.onstart = begin; sayTimers.push(setTimeout(begin, 1500)); // trình duyệt chặn tiếng thì vẫn tô chữ
    u.onboundary = ev => {
      if (me !== sayToken || (ev.name && ev.name !== 'word')) return;
      if (!real) { real = true; sayTimers.forEach(clearTimeout); sayTimers = []; }
      onWord(text.slice(0, ev.charIndex + 1).split(' ').length - 1);
    };
  }
  // Máy không phát được tiếng: vẫn tô chữ theo nhịp đọc rồi mới kết thúc.
  u.onend = u.onerror = () => {
    if (onWord && !begun && me === sayToken) { sayTimers.forEach(clearTimeout); begun = true; sayTimers = []; const t = guess(); sayTimers.push(setTimeout(done, t + 200)); }
    else done();
  };
  synth.speak(u);
}

/* ---------- Tiếng động ---------- */
let ac;
function beep(notes) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    notes.forEach(([f, at, len]) => {
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
      o.type = 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.16, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + len);
      o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
    });
  } catch (_) {}
}
const ding = () => { beep([[660, 0, .16], [880, .09, .22]]); cheer(); };
const buzz = () => beep([[240, 0, .16], [200, .1, .2]]);
const fanfare = () => beep([[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .45]]);

/* ---------- Giao diện ban ngày hoặc ban đêm ---------- */
// Mặc định ban ngày cho tươi sáng. Ba mẹ đổi trong Góc ba mẹ.
const THEMES = [['light', 'Ban ngày', 'e:☀️'], ['dark', 'Ban đêm', 'e:🌙'], ['auto', 'Theo máy', 'e:📱']];
const applyTheme = () => { const t = S.theme || 'light'; if (t === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t; };
applyTheme();

/* ---------- Sao và tim bay ra khi bé trả lời đúng ---------- */
let tapAt = null;
addEventListener('pointerdown', ev => { tapAt = [ev.clientX, ev.clientY, performance.now()]; }, true);
const SPARK = ['#ffcb3d', '#ff7aa8', '#4cc3ff', '#8cc544', '#b38cff'];
function burst(x, y, n = 10, far = 90) {
  if (calm || !document.body.animate) return;
  const box = document.createElement('div'); box.className = 'yay'; box.setAttribute('aria-hidden', 'true'); document.body.append(box);
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i'), a = i / n * 2 * Math.PI + Math.random() * .5, d = far * (.55 + Math.random() * .6);
    if (i % 3 === 0) s.className = 'h';
    s.style.cssText = `left:${x}px;top:${y}px;--c:${SPARK[i % SPARK.length]}`; box.append(s);
    s.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(${.7 + Math.random() * .7}) rotate(${(Math.random() - .5) * 200}deg)`, opacity: 0 }], { duration: 650 + Math.random() * 350, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
  }
  setTimeout(() => box.remove(), 1100);
}
// Bắn sao ở chỗ bé vừa chạm; dùng bàn phím thì bắn ở nút đang chọn.
function cheer() {
  let x = innerWidth / 2, y = innerHeight / 2; const el = document.activeElement;
  if (tapAt && performance.now() - tapAt[2] < 1500) [x, y] = tapAt;
  else if (el && el !== document.body && el !== app) { const r = el.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top + r.height / 2; }
  burst(x, y);
}
const confetti = () => { for (let k = 0; k < 5; k++) setTimeout(() => burst(innerWidth * (.15 + .7 * Math.random()), innerHeight * (.15 + .35 * Math.random()), 14, 140), k * 170); };

const shake = el => { el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); };
