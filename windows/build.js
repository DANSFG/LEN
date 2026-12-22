// Đóng gói thành một tệp exe cho Windows 10, 11, chạy không cần mạng:  node windows/build.js
// Chạy sau android/build.js (dùng chung bản web đã gắn sẵn phông chữ). Dùng csc.exe có sẵn trong Windows.
const fs = require('fs'), path = require('path'), { spawnSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), B = path.join(__dirname, 'build'), WWW = path.join(ROOT, 'android', 'build', 'assets', 'www');
const W = process.env.SystemRoot || 'C:\\Windows', CSC = path.join(W, 'Microsoft.NET', 'Framework64', 'v4.0.30319', 'csc.exe');
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: 'inherit', ...o }); if (r.status !== 0) { console.error('Lỗi khi chạy', path.basename(c)); process.exit(1); } };
if (!fs.existsSync(path.join(WWW, 'index.html'))) { console.error('Chạy node android/build.js trước'); process.exit(1); }
fs.rmSync(B, { recursive: true, force: true }); fs.mkdirSync(B);
const ver = '1.0.' + spawnSync('git', ['rev-list', '--count', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).stdout.trim() + '.0';
run(path.join(W, 'System32', 'tar.exe'), ['-a', '-c', '-f', path.join(B, 'www.zip'), '-C', WWW, ...fs.readdirSync(WWW)]);
const png = fs.readFileSync(path.join(__dirname, 'icon-256.png')), h = Buffer.alloc(22); // ico = phần đầu + ảnh PNG 256
h.writeUInt16LE(1, 2); h.writeUInt16LE(1, 4); h.writeUInt16LE(1, 10); h.writeUInt16LE(32, 12); h.writeUInt32LE(png.length, 14); h.writeUInt32LE(22, 18);
fs.writeFileSync(path.join(B, 'app.ico'), Buffer.concat([h, png]));
fs.writeFileSync(path.join(B, 'info.cs'), `using System.Reflection;\n[assembly: AssemblyTitle("Học Anh Văn")]\n[assembly: AssemblyProduct("Học Anh Văn")]\n[assembly: AssemblyCompany("DANSFG")]\n[assembly: AssemblyVersion("${ver}")]\n`);
run(CSC, ['/nologo', '/codepage:65001', '/target:winexe', '/optimize', '/out:HocAnhVan.exe', '/win32icon:app.ico', '/resource:www.zip,www.zip',
  '/r:System.IO.Compression.dll', '/r:System.IO.Compression.FileSystem.dll', '/r:System.Windows.Forms.dll', 'info.cs', path.join('..', 'HocAnhVan.cs')], { cwd: B });
console.log('Xong:', path.join(B, 'HocAnhVan.exe'), ver);
