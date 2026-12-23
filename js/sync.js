/* Chuyển tiến độ học giữa các máy (điện thoại, máy tính, web) bằng một tệp. Nhập thì gộp với kết quả đang có, không ghi đè. */
const SYNC_APP = 'hoc-anh-van';
const syncText = () => JSON.stringify({ app: SYNC_APP, v: 1, at: Date.now(), age: S.age, stars: S.stars, words: S.words, talk: S.talk || {}, abc: S.abc || {}, last: S.last || null, lastAt: S.lastAt || 0 });
const syncName = () => { const d = new Date(), z = n => String(n).padStart(2, '0'); return `tien-do-hoc-anh-van-${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}.json`; };
// Chỉ nhận đúng dạng dữ liệu của app, thứ lạ thì bỏ qua.
const syncPairs = o => o && typeof o === 'object' && !Array.isArray(o) ? Object.entries(o) : [];
const syncCount = n => Number.isFinite(n) && n > 0 ? Math.min(Math.floor(n), 1e5) : 0;
function syncMerge(text) {
  let d; try { d = JSON.parse(text); } catch (_) { return null; }
  if (!d || d.app !== SYNC_APP) return null;
  const got = { lessons: 0, words: 0 }, known = new Set(ALL.map(r => r[0]));
  const put = (mine, theirs) => { for (const [k, n] of syncPairs(theirs)) { const v = Math.min(3, syncCount(n)); if (!v || !/^[a-z0-9-]{3,60}$/.test(k)) continue; if (!mine[k]) got.lessons++; mine[k] = Math.max(mine[k] || 0, v); } };
  put(S.stars, d.stars); S.talk = S.talk || {}; put(S.talk, d.talk);
  for (const [w, x] of syncPairs(d.words)) {
    if (!known.has(w) || !x) continue; const ok = syncCount(x.ok), no = syncCount(x.no), me = stat(w); if (!ok && !no) continue;
    if (!Object.hasOwn(S.words, w)) got.words++;
    S.words[w] = { ok: Math.max(me.ok, ok), no: Math.max(me.no, no) };
  }
  S.abc = S.abc || {}; for (const [c] of syncPairs(d.abc)) if (/^[a-z]$/.test(c)) S.abc[c] = 1;
  // Chủ đề đang học (nút Học tiếp ở trang chủ): lấy theo máy học sau cùng.
  if (TOPICS.some(t => t.id === d.last) && (!S.last || syncCount(d.lastAt / 1e8) && d.lastAt > (S.lastAt || 0))) { S.last = d.last; S.lastAt = Math.min(+d.lastAt || 0, Date.now()); }
  if (!AGES.some(x => x.id === S.age) && AGES.some(x => x.id === d.age)) setAge(d.age);
  save(); return got;
}
function syncSave(tell) {
  if (NATIVE?.saveFile) { window.__saved = ok => tell(ok ? 'Đã lưu tệp. Mở app trên máy kia rồi chọn “Nhận từ tệp”.' : 'Chưa lưu được tệp. Ba mẹ thử lại nhé.', ok); NATIVE.saveFile(syncName(), syncText()); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([syncText()], { type: 'application/json' })); a.download = syncName();
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  tell(`Đã lưu tệp ${a.download} vào thư mục Tải xuống. Gửi tệp này sang máy kia rồi chọn “Nhận từ tệp”.`, true);
}
const SYNC_HTML = `<h2>Học tiếp trên máy khác</h2>
  <p>Chuyển sao, từ đã thuộc và bài đang học giữa điện thoại và máy tính. Lưu tệp ở máy này, đưa qua Google Drive hoặc Zalo, rồi mở tệp ở máy kia. Kết quả hai máy được gộp lại, không mất gì.</p>
  <div class="row syncrow"><button class="btn teal" id="syncout">Lưu tiến độ ra tệp</button><button class="btn plain" id="syncin">Nhận từ tệp</button><input type="file" id="syncfile" hidden aria-label="Chọn tệp tiến độ"></div><p class="syncmsg" role="status"></p>`;
function syncBind(refresh) {
  const box = $('.syncmsg'), tell = t => { const m = $('.syncmsg'); if (m) m.textContent = t; }, file = $('#syncfile');
  $('#syncout').onclick = () => syncSave(tell); $('#syncin').onclick = () => file.click();
  file.onchange = async () => {
    const f = file.files[0]; file.value = ''; if (!f) return;
    const got = f.size < 5e6 ? syncMerge(await f.text().catch(() => '')) : null;
    if (!got) return tell('Tệp này không phải tệp tiến độ của Học Anh Văn. Ba mẹ chọn tệp có tên bắt đầu bằng “tien-do-hoc-anh-van”.');
    refresh(); tell(got.lessons || got.words ? `Đã nhận thêm ${got.lessons} bài và ${got.words} từ. Bé học tiếp được rồi!` : 'Đã nhận. Máy này đã có đủ kết quả trong tệp.');
  };
}
