// Vẽ biểu tượng app: mặt chú nghé Moo (lấy từ ART.moo('happy') trong js/art.js) trên nền vàng.
// Ghi ra hình vector cho Android (res/drawable*) và một bản SVG để xem thử (build/icon-preview.svg).
// Chạy: node android/make-icon.js
const fs = require('fs'), path = require('path');
const R = path.join(__dirname, 'res');

// Hình elip/tròn đổi sang đường vẽ, vì hình vector Android chỉ hiểu path.
const ell = (cx, cy, rx, ry) => `M${cx - rx},${cy}a${rx},${ry} 0 1,0 ${2 * rx},0a${rx},${ry} 0 1,0 ${-2 * rx},0Z`;
const SHAPES = [
  // tai (xoay nghiêng), sừng, đầu, chỏm tóc, khăn, mõm, má, mắt cười
  { d: ell(24, 35, 11, 6.5), f: '#6a5e7d', rot: [16, 24, 35] }, { d: ell(76, 35, 11, 6.5), f: '#6a5e7d', rot: [-16, 76, 35] },
  { d: ell(23, 35, 7, 3.5), f: '#f0a99c', rot: [16, 23, 35] }, { d: ell(77, 35, 7, 3.5), f: '#f0a99c', rot: [-16, 77, 35] },
  { d: 'M37 23C28 21 22 14 24 5C30 12 37 13 43 17Z', f: '#fbe9c3' }, { d: 'M63 23C72 21 78 14 76 5C70 12 63 13 57 17Z', f: '#e6cd9b' },
  { d: 'M28 57Q50 70 72 57Q75 64 70 67Q50 76 30 67Q25 64 28 57Z', f: '#e5432a' },
  { d: 'M50 14C66 14 73 26 72 39C71 52 62 59 50 59C38 59 29 52 28 39C27 26 34 14 50 14Z', f: '#8a7ca0' },
  { d: 'M66 19C73 25 73 33 72 39C71 52 62 59 50 59C45 59 41 58 37 55C56 56 68 44 66 19Z', f: '#766a8b' },
  { d: 'M41 16Q46 8 50 13Q55 7 59 16Q54 23 50 20Q45 24 41 16Z', f: '#4a4058' },
  { d: ell(50, 48, 17, 11), f: '#f7c4b4' }, { d: ell(44, 45, 2.2, 2.8), f: '#b56a63' }, { d: ell(56, 45, 2.2, 2.8), f: '#b56a63' },
  { d: 'M43 51Q50 60 57 51Z', f: '#a33a35' },
  { d: ell(33, 43, 3.6, 3.6), f: '#ee9a94' }, { d: ell(67, 43, 3.6, 3.6), f: '#ee9a94' },
  { d: 'M37 37Q41 31 45 37M55 37Q59 31 63 37', s: '#2a2233', w: 3 },
];
const BG = '#ffcb3d', SUN = '#8fd3ee';
// Mặt Moo chiếm khoảng 4,1 → 76 theo chiều dọc: đặt vào giữa vùng an toàn của biểu tượng 108 × 108.
const SCALE = 0.7, TX = 54 - 50 * SCALE, TY = 57 - 40 * SCALE;

const vPath = x => x.s
  ? `<path android:pathData="${x.d}" android:strokeColor="${x.s}" android:strokeWidth="${x.w}" android:strokeLineCap="round" android:strokeLineJoin="round"/>`
  : `<path android:pathData="${x.d}" android:fillColor="${x.f}"/>`;
const vShape = x => x.rot
  ? `<group android:rotation="${x.rot[0]}" android:pivotX="${x.rot[1]}" android:pivotY="${x.rot[2]}">${vPath(x)}</group>`
  : vPath(x);
const face = `<group android:translateX="${TX}" android:translateY="${TY}" android:scaleX="${SCALE}" android:scaleY="${SCALE}">\n    ${SHAPES.map(vShape).join('\n    ')}\n  </group>`;
const vector = body => `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="108" android:viewportHeight="108">
  ${body}
</vector>
`;
const sun = `<path android:pathData="${ell(54, 56, 30, 30)}" android:fillColor="${SUN}"/>`;

const write = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
write(path.join(R, 'drawable', 'ic_fg.xml'), vector(face));
write(path.join(R, 'drawable', 'ic_bg.xml'), vector(`<path android:pathData="M0,0H108V108H0Z" android:fillColor="${BG}"/>\n  ${sun}`));
// Máy Android 7: biểu tượng vuông bo góc. Android 8 trở lên: biểu tượng thích ứng (máy tự cắt tròn, vuông...).
write(path.join(R, 'drawable', 'ic_launcher.xml'), vector(`<path android:pathData="M24,0H84A24,24 0 0 1 108,24V84A24,24 0 0 1 84,108H24A24,24 0 0 1 0,84V24A24,24 0 0 1 24,0Z" android:fillColor="${BG}"/>\n  ${sun}\n  ${face}`));
write(path.join(R, 'drawable-v26', 'ic_launcher.xml'), `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@drawable/ic_bg"/>
  <foreground android:drawable="@drawable/ic_fg"/>
</adaptive-icon>
`);

// Bản xem thử: khung tròn giống máy Android cắt biểu tượng thích ứng (vùng nhìn thấy 72/108).
const sPath = x => (x.s ? `<path d="${x.d}" fill="none" stroke="${x.s}" stroke-width="${x.w}" stroke-linecap="round" stroke-linejoin="round"` : `<path d="${x.d}" fill="${x.f}"`) + (x.rot ? ` transform="rotate(${x.rot.join(' ')})"` : '') + '/>';
write(path.join(__dirname, 'build', 'icon-preview.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72" width="288" height="288"><clipPath id="c"><circle cx="54" cy="54" r="36"/></clipPath><g clip-path="url(#c)"><rect width="108" height="108" fill="${BG}"/><circle cx="54" cy="56" r="30" fill="${SUN}"/><g transform="translate(${TX} ${TY}) scale(${SCALE})">${SHAPES.map(sPath).join('')}</g></g></svg>`);
// Biểu tượng cho trang Google Play: hình vuông kín nền (Play tự bo góc), dùng để chụp ra PNG 512 × 512.
write(path.join(__dirname, '..', 'store', 'icon.svg'), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="14 14 80 80" width="512" height="512"><rect x="14" y="14" width="80" height="80" fill="${BG}"/><circle cx="54" cy="56" r="30" fill="${SUN}"/><g transform="translate(${TX} ${TY}) scale(${SCALE})">${SHAPES.map(sPath).join('')}</g></svg>`);
console.log('Đã vẽ biểu tượng');
