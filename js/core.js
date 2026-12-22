// Lưu tiến độ, giọng đọc, âm thanh và các hàm dùng chung.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const announce = t => { $('#live').textContent = t; };

/* ---------- Tiến độ ---------- */
const KEY = 'nghe-moo-v1';
const blank = () => ({ age: null, stars: {}, words: {}, rate: .8, speech: 'words', v: 2 });
let S = blank(), had = {};
try { had = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; S = { ...blank(), ...had }; } catch (_) {}
for (const k of ['stars', 'words']) if (!S[k] || typeof S[k] !== 'object') S[k] = {}; // dữ liệu lưu bị hỏng thì vẫn mở được app
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (_) {} };
// Bản đầu đặt tốc độ .6 cho bé 3–4 tuổi, nghe bị kéo dài: đổi sang .7 nếu ba mẹ chưa tự chỉnh.
if (S.age && !had.v) { if (S.rate === .6) S.rate = .7; if (S.rate === .95) S.rate = .9; save(); }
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
const cleanup = (finish = false) => { const b = bin; bin = []; b.forEach(f => f()); if (finish) letFinish(); else hush(); };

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
  const off = navigator.onLine === false; // mất mạng thì dùng giọng có sẵn trong máy
  const rank = x => { const i = VOICE_RANK.findIndex(r => r.test(x.name)); return (off && !x.localService ? 1000 : 0) + (/en[-_](us|gb)/i.test(x.lang) ? 0 : 100) + (i < 0 ? VOICE_RANK.length : i); };
  voice = [...en].sort((a, b) => rank(a) - rank(b))[0] || null;
  document.documentElement.classList.toggle('novoice', noVoice());
}
// Trong app Android, status() = 2 là máy chưa có giọng đọc tiếng Anh.
const noVoice = () => NATIVE ? NATIVE.status?.() === 2 : (!synth || (!voice && (voicesSeen > 0 || waited)));
window.__ttsState = () => pickVoice();
for (const ev of ['online', 'offline']) addEventListener(ev, pickVoice);
if (synth) { pickVoice(); synth.addEventListener?.('voiceschanged', pickVoice); }
setTimeout(() => { waited = true; pickVoice(); }, 2500);

// Cách đọc câu: 'words' (mặc định) đọc rời từng từ, giữa hai từ có quãng nghỉ; 'flow' đọc liền mạch cả câu.
const byWord = () => S.speech !== 'flow';
// Từ có hai cách đọc: phải đi cùng từ bên cạnh thì máy mới đoán đúng cách đọc.
const TWO_SOUNDS = /^(read|live|lives|close|wind|tear|lead|use|bow)$/i;
// Chia câu thành các tiếng đọc rời. "a", "an" đi liền từ sau (đọc riêng thì máy đọc thành tên chữ cái A).
function sayParts(text) {
  const ws = text.split(' '), out = []; let glue = false;
  ws.forEach((w, i) => {
    if (!/[a-z0-9]/i.test(w)) return;
    const bare = w.replace(/[^\w']/g, ''), last = out[out.length - 1];
    const join = last && !/[.!?,;:]$/.test(last.t) && (glue || TWO_SOUNDS.test(bare));
    if (join) { last.t += ' ' + w; last.n++; } else out.push({ t: w, i, n: 1 });
    glue = /^an?$/i.test(w);
  });
  // Quãng nghỉ sau mỗi tiếng: ngắn giữa hai từ, dài hơn ở dấu phẩy và cuối câu.
  out.forEach(p => { p.gap = /[.!?]["']?$/.test(p.t) ? 480 : /[,;:]$/.test(p.t) ? 330 : 140; });
  return out;
}
const guessMs = (text, rate) => text.split(' ').reduce((t, w) => t + (170 + w.length * 55) / rate, 0);

let sayToken = 0, sayTimers = [], utter = null, speaking = false, sayNext = null, quietAt = 0, touchAt = -1e9;
for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(ev, () => { touchAt = performance.now(); }, true);
// Bé hay ba mẹ chuyển sang cửa sổ, thẻ hay app khác: im ngay. Quay lại thì đọc lại từ chỗ đang dở.
let away = document.hidden, sayHold = null, onBack = [];
function setAway(on) {
  if (on === away) return; away = on;
  if (on) { sayHold?.(); try { ac?.suspend(); } catch (_) {} return; }
  try { ac?.resume(); } catch (_) {}
  const list = onBack; onBack = []; list.forEach(f => f());
}
document.addEventListener('visibilitychange', () => setAway(document.hidden));
if (!NATIVE) { // trong app Android thì visibilitychange là đủ
  addEventListener('blur', () => setAway(true)); addEventListener('focus', () => setAway(document.hidden));
  addEventListener('pointerdown', () => setAway(false), true);
}
function hush() { sayToken++; speaking = false; sayNext = null; sayTimers.forEach(clearTimeout); sayTimers = []; if (NATIVE) NATIVE.stop(); else if (synth) synth.cancel(); }
// Làm f sau ms, nhưng nếu Moo còn đang đọc thì đợi đọc xong đã (tối đa thêm 15 giây).
function afterSay(f, ms) { let left = 150; const go = () => speaking && left-- > 0 ? later(go, 100) : f(); later(go, ms); }
// Bỏ các lượt đọc đang chờ nhưng để từ đang đọc dở được đọc hết, dùng khi trò chơi kết thúc.
let sayLast = null;
const letFinish = () => { sayNext = null; if (sayLast) sayLast.onEnd = sayLast.onWord = null; };

// Đọc một câu hay một từ. onWord(i): đang đọc tới chữ thứ i (để tô sáng trong truyện). onEnd: đọc xong.
// Bé vừa chạm thì đọc ngay; app tự đọc thì đợi câu trước đọc xong, để hai câu không đè hay cắt nhau.
function say(text, opt = {}) {
  text = String(text);
  if (speaking && performance.now() - touchAt > 250) { sayNext = [text, opt]; return; }
  hush();
  const me = sayToken, { rate = S.rate } = opt, job = sayLast = { onWord: opt.onWord, onEnd: opt.onEnd };
  const at = (f, ms) => { sayTimers.push(setTimeout(() => me === sayToken && f(), ms)); };
  const words = text.split(' '), apart = words.length > 1 && byWord();
  // Trên trình duyệt, máy thêm quãng lặng dài sau mỗi lượt đọc: đọc cả câu một lượt, ngắt từng từ bằng dấu phẩy.
  const oneGo = apart && !NATIVE, many = apart && !oneGo;
  const parts = many ? sayParts(text) : [{ t: oneGo ? sayParts(text).map((p, k, a) => k + 1 < a.length && !/[.!?,;:]["']?$/.test(p.t) ? p.t + ',' : p.t).join(' ') : text, i: 0, n: words.length, gap: 0 }];
  speaking = true;
  const done = () => {
    if (me !== sayToken) return;
    sayTimers.forEach(clearTimeout); sayTimers = []; speaking = false;
    const nx = sayNext; sayNext = null; job.onEnd?.();
    if (nx && !speaking) setTimeout(() => { if (me === sayToken) say(...nx); }, 220);
  };
  // Tô sáng theo nhịp ước lượng, bắt đầu từ chữ thứ p.i.
  const light = p => { let t = 0; for (let k = 0; k < p.n; k++) { at(() => job.onWord?.(p.i + k), t); t += guessMs(words[p.i + k] || '', rate); } };
  const go = k => {
    if (me !== sayToken) return;
    if (k >= parts.length) return done();
    if (away) { onBack.push(() => go(k)); return; }
    const p = parts[k], est = guessMs(p.t, rate), began = performance.now(); let over = false;
    sayHold = () => {
      if (over || me !== sayToken) return; over = true;
      sayTimers.forEach(clearTimeout); sayTimers = []; onBack.push(() => go(k));
      if (NATIVE) NATIVE.stop(); else synth?.cancel();
    };
    // spoken = false: máy không phát được tiếng, vẫn chờ đúng nhịp đọc để bé kịp nhìn chữ.
    const next = spoken => {
      if (over || me !== sayToken) return; over = true;
      sayTimers.forEach(clearTimeout); sayTimers = [];
      const rest = spoken ? 0 : Math.max(0, est - (performance.now() - began));
      const gap = k + 1 < parts.length ? p.gap : 0;
      if (rest + gap) at(() => go(k + 1), rest + gap); else go(k + 1);
    };
    if (noVoice()) { light(p); at(() => next(false), est + 200); return; }
    at(() => next(true), est * 2 + 3000); // máy quên báo đọc xong
    if (NATIVE) {
      const id = 'u' + me + '.' + k;
      window.__ttsEnd = x => { if (x === id) next(true); };
      light(p); NATIVE.speak(p.t, rate, id);
      return;
    }
    const u = utter = new SpeechSynthesisUtterance(p.t);
    u.lang = voice?.lang || 'en-US'; if (voice) u.voice = voice; u.rate = rate; u.pitch = 1;
    u.onstart = () => { if (!over && me === sayToken) light(p); };
    if (!many) u.onboundary = ev => { // đọc cả câu: tô đúng chữ máy đang đọc
      if (me !== sayToken || over || (ev.name && ev.name !== 'word')) return;
      if (!u.real) { u.real = true; sayTimers.forEach(clearTimeout); sayTimers = []; at(() => next(true), est * 2 + 3000); }
      job.onWord?.(p.t.slice(0, ev.charIndex + 1).split(' ').length - 1);
    };
    u.onend = () => next(true);
    u.onerror = () => { if (!over && me === sayToken) { light(p); next(false); } };
    synth.speak(u);
  };
  // Đợi tiếng "ting" dứt hẳn rồi mới đọc, để chữ đầu không bị át.
  at(() => go(0), Math.min(900, Math.max(40, quietAt - performance.now() + 60)));
}

/* ---------- Tiếng động ---------- */
let ac;
function beep(notes) {
  if (away) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    quietAt = Math.max(quietAt, performance.now() + Math.max(...notes.map(([, at, len]) => at + len)) * 1000);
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
const fanfare = () => afterSay(() => beep([[523, 0, .2], [659, .13, .2], [784, .26, .2], [1047, .39, .45]]), 0);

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
