// Tải phông Baloo 2 và Lexend (chữ Latin + tiếng Việt) về android/fonts để APK dùng khi không có mạng.
// Chạy: node android/get-fonts.js
const fs = require('fs'), path = require('path');
const OUT = path.join(__dirname, 'fonts');
const CSS = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Lexend:wght@400;500;600&display=swap';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36';
const KEEP = ['vietnamese', 'latin-ext', 'latin'];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const css = await (await fetch(CSS, { headers: { 'User-Agent': UA } })).text();
  const blocks = [...css.matchAll(/\/\*\s*([\w-]+)\s*\*\/\s*(@font-face\s*{[^}]*})/g)].filter(m => KEEP.includes(m[1]));
  const files = new Map();
  let out = '/* Phông chữ lưu sẵn trong app (Baloo 2, Lexend: SIL Open Font License). */\n';
  for (const [, subset, face] of blocks) {
    const family = face.match(/font-family:\s*'([^']+)'/)[1], url = face.match(/url\((https:[^)]+)\)/)[1];
    if (!files.has(url)) files.set(url, `${family.replace(/\W/g, '')}-${subset}-${files.size}.woff2`);
    out += `/* ${subset} */\n` + face.replace(url, files.get(url)) + '\n';
  }
  for (const [url, name] of files) fs.writeFileSync(path.join(OUT, name), Buffer.from(await (await fetch(url)).arrayBuffer()));
  fs.writeFileSync(path.join(OUT, 'fonts.css'), out);
  console.log(blocks.length, 'khối @font-face,', files.size, 'tệp phông');
})();
