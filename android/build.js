// Đóng gói Nghé Moo thành tệp APK cho điện thoại, máy tính bảng Android (7.0 trở lên).
// Không cần Android Studio hay Gradle: chỉ dùng bộ công cụ Android SDK (build-tools 35, platform 35) và JDK.
//
// Chạy từ thư mục gốc của dự án:  node android/build.js
// Kết quả: android/build/NgheMoo.apk
//
// Có thể đặt trước:
//   ANDROID_HOME   thư mục Android SDK (mặc định ~/android-sdk)
//   JAVA_HOME      thư mục JDK 17 trở lên
//   MOO_KEYSTORE   tệp khóa ký app (mặc định ~/nghe-moo-key/nghe-moo.jks, mật khẩu trong pass.txt cạnh đó).
//                  Chưa có thì script tự tạo. Giữ khóa này: cài bản mới đè bản cũ phải cùng một khóa.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..'), A = __dirname, B = path.join(A, 'build');
const SDK = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(), 'android-sdk');
const JDK = process.env.JAVA_HOME || 'C:\\Program Files\\Java\\jdk-21.0.11';
const BT = path.join(SDK, 'build-tools', '35.0.0'), JAR = path.join(SDK, 'platforms', 'android-35', 'android.jar');
const KEY = process.env.MOO_KEYSTORE || path.join(os.homedir(), 'nghe-moo-key', 'nghe-moo.jks');
const PASS = path.join(path.dirname(KEY), 'pass.txt');
const win = process.platform === 'win32', exe = n => n + (win ? '.exe' : ''), bat = n => n + (win ? '.bat' : '');

const env = { ...process.env, JAVA_HOME: JDK, PATH: path.join(JDK, 'bin') + path.delimiter + process.env.PATH };
function run(cmd, args, opt = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env, shell: /\.bat"?$/.test(cmd), ...opt });
  if (r.status !== 0) { console.error(`\nLỗi khi chạy: ${path.basename(cmd)} (mã ${r.status})`); process.exit(1); }
}
const q = s => s.includes(' ') ? `"${s}"` : s; // .bat chạy qua cmd: đường dẫn có dấu cách cần ngoặc kép
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);

for (const [f, what] of [[BT, 'build-tools 35.0.0'], [JAR, 'platform android-35'], [path.join(JDK, 'bin', exe('javac')), 'JDK']])
  if (!fs.existsSync(f)) { console.error(`Thiếu ${what}: ${f}`); process.exit(1); }

// Số phiên bản: tăng theo số commit để bản mới luôn cài đè được bản cũ.
const git = spawnSync('git', ['rev-list', '--count', 'HEAD'], { cwd: ROOT, encoding: 'utf8' });
const code = parseInt(git.stdout, 10) || 1, name = `1.0.${code}`;
console.log(`Nghé Moo ${name} (mã ${code})`);

// 1. Chép trang web vào APK; phông chữ lấy từ android/fonts thay cho Google Fonts để chạy không cần mạng.
fs.rmSync(B, { recursive: true, force: true });
const WWW = path.join(B, 'assets', 'www');
fs.mkdirSync(WWW, { recursive: true });
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const fontLink = /<link rel="stylesheet" href="https:\/\/fonts\.googleapis\.com[^>]*>/;
if (!fontLink.test(html)) { console.error('Không thấy dòng Google Fonts trong index.html'); process.exit(1); }
html = html.replace(fontLink, '<link rel="stylesheet" href="fonts/fonts.css">');
fs.writeFileSync(path.join(WWW, 'index.html'), html);
fs.copyFileSync(path.join(ROOT, 'style.css'), path.join(WWW, 'style.css'));
fs.cpSync(path.join(ROOT, 'js'), path.join(WWW, 'js'), { recursive: true });
fs.cpSync(path.join(A, 'fonts'), path.join(WWW, 'fonts'), { recursive: true });

// 2. Tài nguyên (biểu tượng, giao diện) và tệp khai báo.
run(path.join(BT, exe('aapt2')), ['compile', '--dir', path.join(A, 'res'), '-o', path.join(B, 'res.zip')]);
run(path.join(BT, exe('aapt2')), ['link', '-o', path.join(B, 'base.apk'), '-I', JAR, '--manifest', path.join(A, 'AndroidManifest.xml'),
  '--min-sdk-version', '24', '--target-sdk-version', '35',
  '--version-code', String(code), '--version-name', name, path.join(B, 'res.zip')]);

// 3. Mã Java → classes.dex.
const CLS = path.join(B, 'classes'), DEX = path.join(B, 'dex');
fs.mkdirSync(DEX, { recursive: true });
run(path.join(JDK, 'bin', exe('javac')), ['--release', '11', '-encoding', 'UTF-8', '-nowarn', '-classpath', JAR, '-d', CLS,
  ...walk(path.join(A, 'src')).filter(f => f.endsWith('.java'))]);
run(q(path.join(BT, bat('d8'))), ['--release', '--min-api', '24', '--lib', q(JAR), '--output', q(DEX),
  ...walk(CLS).filter(f => f.endsWith('.class')).map(q)]);

// 4. Gộp, căn chỉnh, ký.
const RAW = path.join(B, 'unsigned.apk'), ALIGNED = path.join(B, 'aligned.apk'), OUT = path.join(B, 'NgheMoo.apk');
fs.copyFileSync(path.join(B, 'base.apk'), RAW);
run(path.join(BT, exe('aapt')), ['add', RAW, 'classes.dex'], { cwd: DEX, stdio: ['ignore', 'ignore', 'inherit'] });
// Trang web: thêm bằng đường dẫn tương đối viết dấu "/" (aapt2 -A trên Windows ghi "\", Android không đọc được).
const assets = walk(WWW).map(f => path.relative(B, f).split(path.sep).join('/'));
run(path.join(BT, exe('aapt')), ['add', RAW, ...assets], { cwd: B, stdio: ['ignore', 'ignore', 'inherit'] });
const bad = spawnSync(path.join(BT, exe('aapt')), ['list', RAW], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(n => n.includes('\\'));
if (bad.length) { console.error('Đường dẫn sai trong APK:', bad.slice(0, 3)); process.exit(1); }
run(path.join(BT, exe('zipalign')), ['-p', '-f', '4', RAW, ALIGNED]);

if (!fs.existsSync(KEY)) {
  console.log(`Tạo khóa ký app mới: ${KEY}`);
  fs.mkdirSync(path.dirname(KEY), { recursive: true });
  fs.writeFileSync(PASS, crypto.randomBytes(18).toString('base64url'));
  run(path.join(JDK, 'bin', exe('keytool')), ['-genkeypair', '-keystore', KEY, '-storetype', 'PKCS12', '-alias', 'moo',
    '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Nghe Moo, O=DANSFG',
    '-storepass:file', PASS, '-keypass:file', PASS], { stdio: ['ignore', 'ignore', 'inherit'] });
}
run(q(path.join(BT, bat('apksigner'))), ['sign', '--ks', q(KEY), '--ks-key-alias', 'moo', '--ks-pass', q('file:' + PASS),
  '--out', q(OUT), q(ALIGNED)]);
run(q(path.join(BT, bat('apksigner'))), ['verify', q(OUT)]);
console.log(`\nXong: ${OUT} (${(fs.statSync(OUT).size / 1048576).toFixed(1)} MB)`);
