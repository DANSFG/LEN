// Đóng gói Nghé Moo cho điện thoại, máy tính bảng Android (7.0 trở lên), chạy không cần mạng:
//   android/build/HocAnhVan.apk  cài thẳng vào máy (gửi qua Drive, Zalo...)
//   android/build/HocAnhVan.aab  tải lên Google Play Console
// Không cần Android Studio hay Gradle: chỉ dùng Android SDK (platform 36, build-tools 36.1.0), bundletool và JDK 17+.
//
// Chạy từ thư mục gốc của dự án:  node android/build.js
//
// Có thể đặt trước:
//   ANDROID_HOME   thư mục Android SDK (mặc định ~/android-sdk)
//   JAVA_HOME      thư mục JDK 17 trở lên
//   BUNDLETOOL     tệp bundletool-all-*.jar (mặc định <ANDROID_HOME>/bundletool.jar)
//   MOO_KEYSTORE   tệp khóa ký app (mặc định ~/nghe-moo-key/nghe-moo.jks, mật khẩu trong pass.txt cạnh đó).
//                  Chưa có thì script tự tạo. Giữ khóa này: APK cài đè và AAB tải lên Play (khóa tải lên)
//                  đều phải ký cùng một khóa.
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const { spawnSync } = require('child_process');

const API = '36', TOOLS = '36.1.0', MIN = '24';
const ROOT = path.resolve(__dirname, '..'), A = __dirname, B = path.join(A, 'build');
const SDK = process.env.ANDROID_HOME || process.env.ANDROID_SDK_ROOT || path.join(os.homedir(), 'android-sdk');
const JDK = process.env.JAVA_HOME || 'C:\\Program Files\\Java\\jdk-21.0.11';
const BT = path.join(SDK, 'build-tools', TOOLS), JAR = path.join(SDK, 'platforms', `android-${API}`, 'android.jar');
const BUNDLETOOL = process.env.BUNDLETOOL || path.join(SDK, 'bundletool.jar');
const KEY = process.env.MOO_KEYSTORE || path.join(os.homedir(), 'nghe-moo-key', 'nghe-moo.jks');
const PASS = path.join(path.dirname(KEY), 'pass.txt');
const win = process.platform === 'win32', exe = n => n + (win ? '.exe' : ''), bat = n => n + (win ? '.bat' : '');
const jdk = n => path.join(JDK, 'bin', exe(n));
const ZIP = win ? path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'tar.exe') : 'bsdtar'; // tar.exe của Windows làm được zip

const env = { ...process.env, JAVA_HOME: JDK, PATH: path.join(JDK, 'bin') + path.delimiter + process.env.PATH };
function run(cmd, args, opt = {}) {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env, shell: /\.bat"?$/.test(cmd), ...opt });
  if (r.status !== 0) { console.error(`\nLỗi khi chạy: ${path.basename(cmd)} (mã ${r.status})`); process.exit(1); }
}
const q = s => s.includes(' ') ? `"${s}"` : s; // .bat chạy qua cmd: đường dẫn có dấu cách cần ngoặc kép
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const size = f => (fs.statSync(f).size / 1048576).toFixed(1) + ' MB';

for (const [f, what] of [[BT, `build-tools ${TOOLS}`], [JAR, `platform android-${API}`], [jdk('javac'), 'JDK'], [BUNDLETOOL, 'bundletool.jar']])
  if (!fs.existsSync(f)) { console.error(`Thiếu ${what}: ${f}`); process.exit(1); }

// Số phiên bản: tăng theo số commit để bản mới luôn cài đè được bản cũ (Play cũng đòi mã sau lớn hơn mã trước).
const git = spawnSync('git', ['rev-list', '--count', 'HEAD'], { cwd: ROOT, encoding: 'utf8' });
const code = parseInt(git.stdout, 10) || 1, name = `1.0.${code}`;
console.log(`Học Anh Văn ${name} (mã ${code})`);

// 1. Chép trang web vào app; phông chữ lấy từ android/fonts thay cho Google Fonts để chạy không cần mạng.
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

// 2. Mã Java → classes.dex.
const CLS = path.join(B, 'classes'), DEX = path.join(B, 'dex');
fs.mkdirSync(DEX, { recursive: true });
run(jdk('javac'), ['--release', '11', '-encoding', 'UTF-8', '-nowarn', '-classpath', JAR, '-d', CLS,
  ...walk(path.join(A, 'src')).filter(f => f.endsWith('.java'))]);
run(q(path.join(BT, bat('d8'))), ['--release', '--min-api', MIN, '--lib', q(JAR), '--output', q(DEX),
  ...walk(CLS).filter(f => f.endsWith('.class')).map(q)]);

// 3. Tài nguyên (biểu tượng, giao diện) và tệp khai báo.
const aapt2 = path.join(BT, exe('aapt2')), aapt = path.join(BT, exe('aapt'));
run(aapt2, ['compile', '--dir', path.join(A, 'res'), '-o', path.join(B, 'res.zip')]);
const link = (out, extra) => run(aapt2, ['link', '-o', out, '-I', JAR, '--manifest', path.join(A, 'AndroidManifest.xml'),
  '--min-sdk-version', MIN, '--target-sdk-version', API, '--version-code', String(code), '--version-name', name,
  ...extra, path.join(B, 'res.zip')]);

// Khóa ký: chưa có thì tạo.
if (!fs.existsSync(KEY)) {
  console.log(`Tạo khóa ký app mới: ${KEY}`);
  fs.mkdirSync(path.dirname(KEY), { recursive: true });
  fs.writeFileSync(PASS, crypto.randomBytes(18).toString('base64url'));
  run(jdk('keytool'), ['-genkeypair', '-keystore', KEY, '-storetype', 'PKCS12', '-alias', 'moo',
    '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-dname', 'CN=Nghe Moo, O=DANSFG',
    '-storepass:file', PASS, '-keypass:file', PASS], { stdio: ['ignore', 'ignore', 'inherit'] });
}

// 4. APK: gộp, căn chỉnh, ký.
const RAW = path.join(B, 'unsigned.apk'), ALIGNED = path.join(B, 'aligned.apk'), APK = path.join(B, 'HocAnhVan.apk');
link(RAW, []);
run(aapt, ['add', RAW, 'classes.dex'], { cwd: DEX, stdio: ['ignore', 'ignore', 'inherit'] });
// Trang web: thêm bằng đường dẫn tương đối viết dấu "/" (aapt2 -A trên Windows ghi "\", Android không đọc được).
const assets = walk(WWW).map(f => path.relative(B, f).split(path.sep).join('/'));
run(aapt, ['add', RAW, ...assets], { cwd: B, stdio: ['ignore', 'ignore', 'inherit'] });
const listOf = f => spawnSync(aapt, ['list', f], { encoding: 'utf8' }).stdout.split(/\r?\n/).filter(Boolean);
const bad = listOf(RAW).filter(n => n.includes('\\'));
if (bad.length) { console.error('Đường dẫn sai trong APK:', bad.slice(0, 3)); process.exit(1); }
run(path.join(BT, exe('zipalign')), ['-p', '-f', '4', RAW, ALIGNED]);
run(q(path.join(BT, bat('apksigner'))), ['sign', '--ks', q(KEY), '--ks-key-alias', 'moo', '--ks-pass', q('file:' + PASS), '--out', q(APK), q(ALIGNED)]);
run(q(path.join(BT, bat('apksigner'))), ['verify', q(APK)]);

// 5. AAB cho Google Play: tài nguyên dạng protobuf, xếp theo cấu trúc mô-đun "base" rồi để bundletool đóng gói.
const MOD = path.join(B, 'module'), PROTO = path.join(B, 'proto.zip'), BASE = path.join(B, 'base.zip'), AAB = path.join(B, 'HocAnhVan.aab');
link(PROTO, ['--proto-format']);
fs.mkdirSync(MOD, { recursive: true });
run(ZIP, ['-xf', PROTO, '-C', MOD]);
fs.mkdirSync(path.join(MOD, 'manifest'));
fs.renameSync(path.join(MOD, 'AndroidManifest.xml'), path.join(MOD, 'manifest', 'AndroidManifest.xml'));
fs.mkdirSync(path.join(MOD, 'dex'));
fs.copyFileSync(path.join(DEX, 'classes.dex'), path.join(MOD, 'dex', 'classes.dex'));
fs.cpSync(path.join(B, 'assets'), path.join(MOD, 'assets'), { recursive: true });
run(ZIP, ['-a', '-c', '-f', BASE, '-C', MOD, ...fs.readdirSync(MOD)]);
run(jdk('java'), ['-jar', BUNDLETOOL, 'build-bundle', `--modules=${BASE}`, `--output=${AAB}`]);
run(jdk('jarsigner'), ['-keystore', KEY, '-storepass:file', PASS, '-sigalg', 'SHA256withRSA', '-digestalg', 'SHA-256', AAB, 'moo'],
  { stdio: ['ignore', 'ignore', 'inherit'] });
run(jdk('java'), ['-jar', BUNDLETOOL, 'validate', `--bundle=${AAB}`], { stdio: ['ignore', 'ignore', 'inherit'] });

console.log(`\nXong:\n  ${APK} (${size(APK)})\n  ${AAB} (${size(AAB)})`);
