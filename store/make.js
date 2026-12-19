// Tạo hình cho trang Google Play bằng Edge (hoặc Chrome) chạy ẩn, điều khiển qua giao thức DevTools
// để giả lập đúng cỡ màn hình điện thoại, máy tính bảng:
//   icon-512.png, feature-1024x500.png, ảnh chụp màn hình điện thoại và máy tính bảng.
// Chạy từ thư mục gốc dự án:  node store/make.js [thư mục kết quả]   (mặc định store/out). Cần Node 22 trở lên.
const fs = require('fs'), path = require('path'), os = require('os');
const { spawn } = require('child_process');

const ROOT = path.resolve(__dirname, '..'), OUT = path.resolve(process.argv[2] || path.join(__dirname, 'out'));
const BROWSER = [process.env.BROWSER, 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'].find(f => f && fs.existsSync(f));
if (!BROWSER) { console.error('Không thấy Edge hay Chrome'); process.exit(1); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const url = (f, rest = '') => 'file:///' + path.join(ROOT, f).split(path.sep).join('/') + rest;

// Trang chụp: chính index.html, thêm sẵn tiến độ mẫu (bé 5–6 tuổi, vài chặng đã có sao, vài hình dán)
// và giọng đọc giả để không hiện cảnh báo "máy chưa có giọng đọc".
const SHOT = path.join(ROOT, '_shot.html');
const pre = `<script>window.NativeTTS={speak(){},stop(){}};
localStorage.setItem('nghe-moo-v1',JSON.stringify({age:'a5',stars:{},words:{},rate:.8,theme:'light'}));</script>`;
const post = `<script>(function(){
  for (const id of ['animals','fruits','colors','body','food','wildlife']) { const t = TOPICS.find(x => x.id === id);
    t.units.slice(0, id === 'animals' ? 4 : 2).forEach((_, u) => unitPlan(t, u).forEach((x, i) => { if (u < 1 || i < 12) S.stars[id + '-' + (u + 1) + '-' + x.act.id] = 3; })); }
  for (const r of rowsOf(TOPICS[0]).slice(0, 24)) S.words[r[0]] = { ok: 3, no: 0 };
  const play = new URLSearchParams(location.search).get('play');
  if (play) { const [id, act] = play.split('.'); location.hash = id + '-1-' + act; }
  save(); route();
  if (play) setTimeout(() => document.getElementById('start')?.click(), 200);
})();</script>`;

const PAGES = [['1-trang-chu', ''], ['2-luyen-tu', '#learn'], ['3-hoc-tu', '#animals-1-learn'],
  ['4-tro-choi', '?play=animals.pop'], ['5-luyen-cau', '#talk'], ['6-so-tu', '#words']];
const DEVICES = [['dien-thoai', 360, 640, 3, 6], ['may-tinh-bang-7', 600, 960, 2, 4], ['may-tinh-bang-10', 1280, 800, 2, 4]];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(SHOT, fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8')
    .replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">' + pre)
    .replace('</body>', post + '</body>'));
  const PROFILE = fs.mkdtempSync(path.join(os.tmpdir(), 'moo-shot-'));
  const edge = spawn(BROWSER, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--mute-audio',
    '--remote-debugging-port=0', `--user-data-dir=${PROFILE}`, 'about:blank'], { stdio: 'ignore' });
  try {
    // Edge ghi cổng gỡ lỗi vào DevToolsActivePort.
    const portFile = path.join(PROFILE, 'DevToolsActivePort');
    for (let i = 0; i < 100 && !fs.existsSync(portFile); i++) await sleep(100);
    const port = fs.readFileSync(portFile, 'utf8').split('\n')[0];
    const page = (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page');
    const ws = new WebSocket(page.webSocketDebuggerUrl);
    await new Promise((ok, no) => { ws.onopen = ok; ws.onerror = no; });
    let seq = 0; const wait = new Map(), events = [];
    ws.onmessage = m => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } else if (d.method) events.push(d.method); };
    const cdp = (method, params = {}) => new Promise((ok, no) => { const id = ++seq; wait.set(id, d => d.error ? no(new Error(method + ': ' + d.error.message)) : ok(d.result)); ws.send(JSON.stringify({ id, method, params })); });
    await cdp('Page.enable');

    async function shot(target, file, w, h, scale = 1, mobile = false, ms = 1500) {
      await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile });
      await cdp('Page.navigate', { url: 'about:blank' });
      events.length = 0;
      await cdp('Page.navigate', { url: target });
      for (let i = 0; i < 100 && !events.includes('Page.loadEventFired'); i++) await sleep(50);
      await cdp('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
      await sleep(ms);
      const { data } = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false });
      const buf = Buffer.from(data, 'base64'), W = buf.readUInt32BE(16), H = buf.readUInt32BE(20);
      fs.writeFileSync(path.join(OUT, file), buf);
      const { result } = await cdp('Runtime.evaluate', { expression: 'document.documentElement.scrollWidth > innerWidth' });
      console.log(`${file}  ${W}×${H}${result.value ? '  ! trang rộng hơn màn hình' : ''}`);
    }

    await shot(url('store/icon.svg'), 'icon-512.png', 512, 512);
    await shot(url('store/feature.html'), 'feature-1024x500.png', 1024, 500);
    for (const [dev, w, h, s, n] of DEVICES)
      for (const [name, rest] of PAGES.slice(0, n)) await shot(url('_shot.html', rest), `${dev}-${name}.png`, w, h, s, true, 2500);
    ws.close();
  } finally {
    edge.kill();
    await sleep(500);
    fs.rmSync(SHOT, { force: true });
    try { fs.rmSync(PROFILE, { recursive: true, force: true }); } catch (_) { }
  }
  console.log('Xong:', OUT);
})().catch(e => { console.error(e); process.exit(1); });
