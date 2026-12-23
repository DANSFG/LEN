// Hình vẽ SVG. Mỗi hình nằm trong khung 100 x 100, ánh sáng từ góc trên bên trái.
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const c = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const e = (x, y, rx, ry, f, t = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${t}/>`;
const l = (d, s, w = 2.5, x = '') => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const eye = (x, y, r = 3.4) => c(x, y, r, '#2a2233') + c(x - r * .3, y - r * .35, r * .34, '#fff');

const splat = (a, b, hi) => () =>
  p('M50 12C62 10 64 22 74 22C86 22 92 34 86 44C82 52 92 58 88 69C84 80 72 76 66 80V90A5 5 0 0 1 56 90V84C48 90 40 80 32 82C20 84 8 74 13 62C16 54 8 48 12 37C16 26 28 30 34 22C38 16 42 13 50 12Z', a) +
  p('M86 44C82 52 92 58 88 69C84 80 72 76 66 80V90A5 5 0 0 1 56 90V84C48 90 40 80 32 82C26 83 20 81 16 77C34 78 52 74 64 64C74 56 80 46 80 24C88 28 90 37 86 44Z', b) +
  l('M26 42C28 34 36 32 42 25', hi, 5);

const houseOf = (wall, shade, roof, roofS, door) =>
  p('M18 46H82V90H18Z', wall) + p('M66 46H82V90H66Z', shade) +
  p('M50 12L94 50H6Z', roof) + p('M50 12L94 50H70Z', roofS) +
  p('M40 90V66A10 10 0 0 1 60 66V90Z', door) + c(56, 76, 1.8, '#ffe08a') +
  ['M24 58H35V70H24Z', 'M65 58H76V70H65Z'].map(d => p(d, '#bfeaf2', 'stroke="#fff" stroke-width="2"')).join('') +
  e(50, 91, 40, 2.4, '#00000022');

const ART = {
  moo(m) {
    const eyes = m === 'happy' ? l('M37 37Q41 31 45 37M55 37Q59 31 63 37', '#2a2233', 3)
      : m === 'sleep' ? l('M37 35Q41 40 45 35M55 35Q59 40 63 35', '#2a2233', 3)
      : eye(41, 35.5, 4) + eye(59, 35.5, 4);
    return e(50, 96, 30, 3, '#00000026') +
      l('M73 70Q86 68 84 82', '#5a4f6b', 4) + c(84, 84, 4, '#3c3348') +
      '<g>' + [33, 56].map(x => `<rect x="${x}" y="76" width="12" height="19" rx="5" fill="#6a5e7d"/><path d="M${x} 90h12v2a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4z" fill="#3c3348"/>`).join('') + '</g>' +
      e(50, 71, 25, 18, '#7d7092') + p('M74 66C78 82 64 90 50 89C40 89 32 86 28 80C46 86 66 82 74 66Z', '#6a5e7d') +
      e(24, 35, 11, 6.5, '#6a5e7d', 'transform="rotate(16 24 35)"') + e(76, 35, 11, 6.5, '#6a5e7d', 'transform="rotate(-16 76 35)"') +
      e(23, 35, 7, 3.5, '#f0a99c', 'transform="rotate(16 23 35)"') + e(77, 35, 7, 3.5, '#f0a99c', 'transform="rotate(-16 77 35)"') +
      p('M37 23C28 21 22 14 24 5C30 12 37 13 43 17Z', '#fbe9c3') + p('M63 23C72 21 78 14 76 5C70 12 63 13 57 17Z', '#e6cd9b') +
      p('M50 14C66 14 73 26 72 39C71 52 62 59 50 59C38 59 29 52 28 39C27 26 34 14 50 14Z', '#8a7ca0') +
      p('M66 19C73 25 73 33 72 39C71 52 62 59 50 59C45 59 41 58 37 55C56 56 68 44 66 19Z', '#766a8b') +
      p('M41 16Q46 8 50 13Q55 7 59 16Q54 23 50 20Q45 24 41 16Z', '#4a4058') +
      p('M28 57Q50 70 72 57Q75 64 70 67Q50 76 30 67Q25 64 28 57Z', '#e5432a') + p('M58 68L70 66L72 82L63 84Z', '#c23219') +
      e(50, 48, 17, 11, '#f7c4b4') + e(44, 45, 2.2, 2.8, '#b56a63') + e(56, 45, 2.2, 2.8, '#b56a63') +
      (m === 'happy' ? p('M43 51Q50 60 57 51Z', '#a33a35') : l('M44 52Q50 56 56 52', '#a3554f', 2.4)) +
      c(33, 43, 3.6, '#ee9a94') + c(67, 43, 3.6, '#ee9a94') + eyes;
  },
  cat: () => e(50, 94, 28, 3, '#00000022') + l('M70 86Q92 84 84 62', '#e88a2c', 8) +
    p('M30 92C28 70 36 58 50 58C64 58 72 70 70 92Z', '#f8a13c') + p('M60 60C70 66 71 80 70 92H56C64 84 64 70 60 60Z', '#e2842a') + e(50, 82, 10, 11, '#ffe6c4') +
    p('M26 36L24 10L44 22Z', '#f8a13c') + p('M74 36L76 10L56 22Z', '#e2842a') + p('M29 28L28 17L37 23Z', '#f7b7a3') + p('M71 28L72 17L63 23Z', '#f7b7a3') +
    e(50, 40, 27, 23, '#f8a13c') + p('M70 25C80 38 76 62 50 63C42 63 36 61 32 57C54 60 72 48 70 25Z', '#e2842a') +
    l('M50 18V26M42 19L43 26M58 19L57 26', '#b9601a', 3) + e(50, 50, 11, 8, '#ffe6c4') +
    eye(39, 39, 4) + eye(61, 39, 4) + p('M46 46H54L50 50Z', '#d4574e') + l('M50 50Q47 55 43 53M50 50Q53 55 57 53', '#7c4117', 2) +
    l('M30 48L17 46M30 52L18 55M70 48L83 46M70 52L82 55', '#7c4117', 1.6),
  dog: () => e(50, 94, 28, 3, '#00000022') + l('M70 78Q86 72 86 58', '#c98a4e', 7) +
    p('M30 92C28 72 36 58 50 58C64 58 72 72 70 92Z', '#e3ab6e') + p('M60 60C70 66 71 80 70 92H56C64 84 64 70 60 60Z', '#c98a4e') + e(50, 84, 10, 10, '#fff1dc') +
    e(50, 38, 25, 24, '#e3ab6e') + p('M68 22C78 38 72 62 50 62C43 62 37 59 33 55C54 58 70 46 68 22Z', '#c98a4e') +
    p('M31 18C16 14 10 34 17 50C20 57 28 54 29 46Z', '#7a4a2a') + p('M69 18C84 14 90 34 83 50C80 57 72 54 71 46Z', '#643a20') +
    e(50, 50, 13, 10, '#fff1dc') + e(50, 44, 5.5, 4, '#2a2233') + p('M46 54H54V60A4 4 0 0 1 46 60Z', '#ef6b72') + l('M50 48V53M50 53Q45 57 41 53M50 53Q55 57 59 53', '#5b3620', 2.2) + eye(40, 35, 4) + eye(60, 35, 4),
  fish: () => p('M70 50L95 28Q88 50 95 72Z', '#e24a63') + p('M38 30Q50 10 64 28Z', '#e24a63') + p('M44 72Q52 86 62 70Z', '#c93650') +
    e(43, 50, 35, 24, '#ff7d86') + p('M76 44C80 62 62 74 43 74C30 74 19 69 12 60C36 68 62 64 76 44Z', '#ee5a6c') +
    l('M38 34Q48 50 38 66', '#ffd0cf', 3) + l('M54 42Q59 48 54 54M64 42Q69 48 64 54', '#ffb3b5', 3) +
    c(24, 44, 7, '#fff') + eye(23, 44, 4) + l('M11 56Q16 60 21 57', '#8f2239', 2.5) + e(48, 54, 8, 5, '#e24a63', 'transform="rotate(20 48 54)"'),
  bird: () => p('M24 62L4 74L12 56Z', '#2468b8') + p('M20 56C20 34 38 22 58 24C78 26 84 44 78 60C72 78 50 84 36 78C26 74 20 68 20 56Z', '#3f97e6') +
    p('M80 50C80 72 56 84 36 78C29 75 24 71 22 65C46 74 70 66 80 50Z', '#2d7bcc') + e(62, 62, 14, 13, '#fff0cf') +
    p('M28 50C40 42 52 48 54 60C44 70 30 66 28 50Z', '#1f5ea8') + p('M80 38L97 45L79 51Z', '#ffab2e') + p('M79 45H96L79 51Z', '#e88c12') +
    c(67, 39, 7, '#fff') + eye(68, 39, 4.2) + l('M46 80V92M58 78V92M40 93H50M52 93H62', '#e88c12', 3) + p('M54 24Q50 12 42 12Q48 18 48 25Z', '#2468b8'),
  duck: () => p('M14 62C10 50 14 44 18 46C28 56 40 54 50 52C70 50 80 62 74 74C68 88 34 90 22 78C17 73 15 68 14 62Z', '#ffd23f') +
    p('M76 66C78 84 34 92 22 78C18 74 16 70 15 66C34 80 62 80 76 66Z', '#f2b21c') + c(62, 34, 20, '#ffd23f') + p('M78 22C88 40 76 54 62 54C54 54 48 50 45 45C62 50 78 42 78 22Z', '#f2b21c') +
    p('M79 32Q96 32 95 39Q88 46 77 43Z', '#ff8a2b') + p('M78 38L95 39Q88 46 77 43Z', '#e56d10') + eye(67, 30, 4.2) + p('M30 62C40 56 54 58 58 66C50 78 34 76 30 62Z', '#e8a30f') +
    l('M6 88Q16 82 26 88T46 88T66 88T94 86', '#8fdde4', 4),
  pig: () => e(50, 94, 28, 3, '#00000022') + ['32', '56'].map(x => `<rect x="${x}" y="78" width="12" height="16" rx="5" fill="#e6809a"/>`).join('') +
    e(50, 70, 27, 18, '#ffabbd') + p('M76 64C82 82 66 89 50 88C38 88 30 85 25 78C46 84 68 82 76 64Z', '#f08ba4') +
    p('M27 30L20 8L44 18Z', '#f08ba4') + p('M73 30L80 8L56 18Z', '#e6809a') + e(50, 40, 28, 25, '#ffabbd') + p('M70 23C84 40 74 65 50 65C42 65 35 62 31 58C54 62 74 48 70 23Z', '#f595ac') +
    e(50, 48, 13, 9.5, '#f27897') + e(45, 48, 2.6, 3.8, '#a83a5a') + e(55, 48, 2.6, 3.8, '#a83a5a') + eye(37, 36, 4) + eye(63, 36, 4) + l('M43 60Q50 64 57 60', '#a83a5a', 2.4),

  apple: () => e(50, 93, 24, 3, '#00000022') + p('M50 30C62 20 88 24 88 52C88 76 70 94 58 91C53 89 47 89 42 91C30 94 12 76 12 52C12 24 38 20 50 30Z', '#e8382e') +
    p('M80 32C86 38 88 44 88 52C88 76 70 94 58 91C53 89 47 89 42 91C37 92 31 90 26 85C60 86 82 64 80 32Z', '#bf2320') + l('M24 46Q26 36 36 34', '#ffa99c', 5) + l('M50 32Q50 18 56 10', '#6b3f22', 4.5) + p('M56 18C64 6 78 8 84 12C80 24 66 28 56 18Z', '#5fb236'),
  banana: () => p('M20 18C18 54 40 84 84 78C90 76 91 70 86 67C58 66 42 46 34 16Z', '#ffd633') + p('M20 18C18 54 40 84 84 78C88 77 90 74 89 70C54 76 32 52 27 17Z', '#efb71a') +
    p('M19 8H30L35 18Q27 22 19 19Z', '#7a5a22') + p('M84 66L92 68Q94 76 87 79L82 78Z', '#5f4318') + l('M36 34Q46 58 70 66', '#fff0a0', 3.5),
  orange: () => e(50, 93, 24, 3, '#00000022') + c(50, 54, 37, '#ff9a24') + p('M78 30C96 54 82 91 50 91C36 91 24 84 18 73C52 84 82 64 78 30Z', '#e97a0c') + l('M24 46Q28 34 38 29', '#ffd49a', 5) + p('M50 22C56 8 74 6 82 12C78 24 62 28 50 22Z', '#5fb236') + c(50, 21, 4, '#4a7a22') + [[40, 60], [52, 50], [44, 74], [60, 66]].map(([x, y]) => c(x, y, 1.6, '#e97a0c')).join(''),
  mango: () => e(52, 92, 26, 3, '#00000022') + p('M56 14C82 14 94 42 86 64C78 88 46 96 26 84C8 72 10 48 24 38C36 30 36 14 56 14Z', '#ffb52b') +
    p('M78 24C92 38 90 54 86 64C78 88 46 96 26 84C22 81 18 77 16 73C50 84 82 62 78 24Z', '#f28a1e') + p('M56 14C70 14 80 22 85 34C74 34 60 28 50 15Z', '#e8563a') + l('M26 52Q32 42 42 38', '#ffe7a6', 5) + l('M56 15Q56 8 61 4', '#6b3f22', 4) + p('M60 8C70 0 84 4 90 12C80 18 68 18 60 8Z', '#4f9f33'),
  grapes: () => l('M50 26V8', '#6b3f22', 4.5) + p('M50 18C58 4 78 6 86 16C78 28 60 30 50 18Z', '#5fb236') +
    [[30, 36], [50, 34], [70, 36], [40, 50], [60, 50], [30, 60], [70, 60], [50, 66], [40, 76], [60, 76], [50, 89]].map(([x, y]) => c(x, y, 11.5, '#8a45c9') + p(`M${x + 8} ${y - 8}a11.5 11.5 0 0 1-16 16a13 13 0 0 0 16-16z`, '#6a2ea6') + c(x - 4, y - 4, 2.8, '#d3aaf2')).join(''),
  coconut: () => c(60, 42, 32, '#7a4a2a') + p('M86 24C100 48 84 74 60 74C52 74 46 72 41 68C68 70 88 50 86 24Z', '#5b341b') + l('M48 22Q60 16 72 22M50 30Q62 24 78 32', '#a8703f', 2.5) +
    c(38, 62, 32, '#6b3f22') + c(38, 62, 27, '#fffdf4') + c(38, 62, 18, '#dfeef0') + p('M54 54A18 18 0 0 1 22 70A20 20 0 0 0 54 54Z', '#c2dde2'),

  red: splat('#e8382e', '#bf2320', '#ffa99c'), blue: splat('#2f86e0', '#1f64b4', '#a9d4ff'), yellow: splat('#ffd427', '#eab010', '#fff6bd'),
  green: splat('#4fae3a', '#358527', '#bdebab'), pink: splat('#ff8fb4', '#ec6a96', '#ffe0ea'), purple: splat('#8a45c9', '#6a2ea6', '#dcb9f6'),
  black: splat('#3a3742', '#1f1d26', '#8d889c'), white: splat('#ffffff', '#d5dde2', '#eef3f5'), brown: splat('#9a5f35', '#6e4020', '#dcae86'), gray: splat('#9aa1a8', '#737b84', '#dfe4e8'),

  circle: () => c(50, 50, 40, '#ff8a3d') + p('M82 26C98 58 78 90 50 90C34 90 22 82 15 70C52 84 86 62 82 26Z', '#e56d10') + l('M22 44Q26 28 40 21', '#ffd0a8', 6),
  square: () => '<rect x="12" y="12" width="76" height="76" rx="8" fill="#2f86e0"/>' + p('M88 24V80a8 8 0 0 1-8 8H20a8 8 0 0 1-7-5C56 82 84 60 88 24Z', '#1f64b4') + l('M22 40V24H40', '#a9d4ff', 6),
  triangle: () => p('M50 12L92 86H8Z', '#4fae3a', 'stroke="#4fae3a" stroke-width="8" stroke-linejoin="round"') + p('M50 12L92 86H30Q70 70 50 12Z', '#358527') + l('M28 66L42 41', '#bdebab', 6),
  heart: () => p('M50 88C20 66 8 50 10 34C12 14 38 10 50 30C62 10 88 14 90 34C92 50 80 66 50 88Z', '#e8382e') + p('M84 22C100 46 72 74 50 88C40 81 32 74 26 68C58 70 82 50 84 22Z', '#bf2320') + l('M22 38Q22 26 32 24', '#ffa99c', 6),
  diamond: () => p('M50 6L86 50L50 94L14 50Z', '#8a45c9', 'stroke="#8a45c9" stroke-width="6" stroke-linejoin="round"') + p('M50 6L86 50L50 94Z', '#6a2ea6') + l('M28 46L42 29', '#dcb9f6', 6),
  ...Object.fromEntries(['one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'].map((w, i) => [w, () => {
    const f = ['#e8382e', '#2f86e0', '#4fae3a', '#ff8a3d', '#8a45c9'][i % 5], s = ['#bf2320', '#1f64b4', '#358527', '#e56d10', '#6a2ea6'][i % 5];
    return c(50, 53, 43, s) + c(50, 48, 43, f) + `<text x="50" y="68" text-anchor="middle" font-size="${i === 9 ? 50 : 60}" font-weight="800" fill="#fff" font-family="'Baloo 2',sans-serif">${i + 1}</text>`;
  }])),

  sun: () => Array.from({ length: 10 }, (_, i) => `<path d="M44 20L50 2L56 20Z" fill="${i % 2 ? '#ffb02e' : '#ff9416'}" transform="rotate(${i * 36} 50 50)"/>`).join('') + c(50, 50, 29, '#ffd427') + p('M72 31C86 52 72 79 50 79C40 79 32 75 27 68C54 74 74 58 72 31Z', '#ffbe1a') + eye(41, 47) + eye(59, 47) + l('M41 57Q50 66 59 57', '#8a4b00', 3) + c(34, 56, 4, '#ff9a4d') + c(66, 56, 4, '#ff9a4d'),
  moon: () => p('M62 8C32 10 14 32 18 58C22 84 50 98 76 86C52 82 40 64 42 44C43 28 50 16 62 8Z', '#ffe17a') + p('M18 58C22 84 50 98 76 86C50 88 30 74 26 50C24 36 30 24 38 16C22 26 15 42 18 58Z', '#f3bf45') + l('M28 52Q32 56 36 52', '#8a5a00', 3) + l('M32 66Q38 70 44 65', '#8a5a00', 3) + p('M78 22l3 7 7 3-7 3-3 7-3-7-7-3 7-3z', '#fff0b0'),
  star: () => p('M50 6L63 35L94 38L71 59L78 91L50 74L22 91L29 59L6 38L37 35Z', '#ffd427', 'stroke="#ffd427" stroke-width="7" stroke-linejoin="round"') + p('M94 38L71 59L78 91L50 74L22 91L25 78L50 64L66 70L62 52L78 38Z', '#f7b51a') + eye(42, 48, 3.6) + eye(58, 48, 3.6) + l('M43 57Q50 63 57 57', '#8a4b00', 3),
  tree: () => e(50, 95, 26, 3, '#00000022') + p('M42 95C46 78 45 66 43 54H57C55 68 55 80 60 95Z', '#8a5a34') + p('M52 54H57C55 68 55 80 60 95H53Z', '#6b4226') + c(28, 46, 19, '#5fb236') + c(72, 46, 19, '#3f8f2a') + c(50, 28, 23, '#6fc042') + c(50, 48, 20, '#56a832') + p('M88 36C96 54 80 68 66 64C58 70 44 70 38 63C60 64 80 56 88 36Z', '#37802a') + [[30, 40], [48, 24], [62, 42]].map(([x, y]) => c(x, y, 3.6, '#ff6a4d')).join(''),
  house: m => m === 'white' ? houseOf('#fffdf6', '#e4ded0', '#d9d2c4', '#c2b9a8', '#b9ae9b')
    : m === 'door' ? houseOf('#fffdf6', '#e4ded0', '#d9d2c4', '#c2b9a8', '#e5432a')
    : m === 'roof' ? houseOf('#fffdf6', '#e4ded0', '#2f86e0', '#1f64b4', '#e5432a')
    : m === 'all' ? houseOf('#ffd84a', '#efb71a', '#2f86e0', '#1f64b4', '#e5432a')
    : houseOf('#fff1d0', '#efd49c', '#e5432a', '#bf2f1a', '#1b8f95'),
  // boat:row là thuyền không buồm, để thấy rõ Moo ngồi trong thuyền.
  boat: m => (m === 'row' ? l('M84 64V30', '#6b3f22', 4) + p('M86 28L102 36L86 45Z', '#e5432a') : p('M50 8L50 58H16Q40 38 50 8Z', '#fff6e0') + p('M55 16Q80 36 82 58H55Z', '#e5432a') + `<rect x="50" y="6" width="5" height="60" rx="2" fill="#6b3f22"/>`) + p('M4 62Q50 74 96 62Q90 86 74 88H26Q10 86 4 62Z', '#b06a35') + p('M96 62Q90 86 74 88H26Q16 87 11 78Q60 86 96 62Z', '#864c22') + l('M2 92Q14 86 26 92T50 92T74 92T98 92', '#8fdde4', 4),

  // Hình cho các trò chơi
  cards: () => `<rect x="14" y="20" width="46" height="62" rx="7" fill="#1b8f95" transform="rotate(-12 37 51)"/><rect x="36" y="16" width="50" height="68" rx="7" fill="#fffdf6" transform="rotate(6 61 50)"/><svg x="40" y="20" width="42" height="42" viewBox="0 0 100 100">${ART.apple()}</svg>` + l('M47 70L72 73', '#24343c', 5),
  bookIcon: () => p('M6 26Q28 16 50 28V86Q28 74 6 84Z', '#e5432a') + p('M94 26Q72 16 50 28V86Q72 74 94 84Z', '#bf2f1a') + p('M12 22Q32 14 50 26V80Q32 68 12 77Z', '#fffdf6') + p('M88 22Q68 14 50 26V80Q68 68 88 77Z', '#f0e6d2') + l('M20 36Q32 32 42 38M20 48Q32 44 42 50M20 60Q32 56 42 62', '#b9ae9b', 3.5) + `<svg x="54" y="30" width="32" height="32" viewBox="0 0 100 100">${ART.sun()}</svg>`,
  bubble: () => c(50, 50, 42, '#cdf3f5') + p('M86 30C96 58 80 92 50 92C36 92 24 86 16 75C52 86 88 66 86 30Z', '#9fe0e6') + `<svg x="24" y="24" width="52" height="52" viewBox="0 0 100 100">${ART.fish()}</svg>` + l('M20 42Q24 26 38 19', '#fff', 6),
  pair: () => `<rect x="6" y="18" width="42" height="62" rx="8" fill="#fffdf6" stroke="#1b8f95" stroke-width="4"/><rect x="52" y="18" width="42" height="62" rx="8" fill="#1b8f95"/><svg x="11" y="32" width="32" height="32" viewBox="0 0 100 100">${ART.duck()}</svg>` + p('M73 36l4 9 9 4-9 4-4 9-4-9-9-4 9-4z', '#ffd427'),
  bridgeIcon: () => p('M0 66H100V94H0Z', '#1b9aa2') + l('M8 80Q18 74 28 80T48 80T68 80T92 80', '#8fdde4', 3) + p('M0 56H18V94H0Z', '#6fae3a') + p('M82 56H100V94H82Z', '#4f8f2a') + ['A', 'B', 'C'].map((t, i) => `<rect x="${20 + i * 21}" y="50" width="19" height="20" rx="4" fill="#ffcb3d"/><text x="${29.5 + i * 21}" y="65" text-anchor="middle" font-size="15" font-weight="700" fill="#3a2a10" font-family="sans-serif">${t}</text>`).join('') + `<svg x="14" y="8" width="46" height="46" viewBox="0 0 100 100">${ART.moo()}</svg>`,
  chips: () => [['The', 4, 14, 42, '#fffaf0'], ['cat', 50, 14, 44, '#ffcb3d'], ['is', 4, 46, 30, '#ffcb3d'], ['big.', 38, 46, 48, '#fffaf0']].map(([t, x, y, w, f]) => `<rect x="${x}" y="${y + 4}" width="${w}" height="26" rx="8" fill="#0a5358"/><rect x="${x}" y="${y}" width="${w}" height="26" rx="8" fill="${f}" stroke="#0f7379" stroke-width="2.5"/><text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-size="17" font-weight="700" fill="#24303a" font-family="Lexend,sans-serif">${t}</text>`).join('') + l('M8 90H70', '#d63a1f', 5) + p('M76 80L94 90L76 100Z', '#d63a1f'),
  basket: () => p('M10 46H90L80 90Q50 98 20 90Z', '#d99a4a') + p('M90 46L80 90Q50 98 30 92Q66 90 74 46Z', '#b87a30') + l('M16 60Q50 68 84 60M19 75Q50 83 81 75M36 48L40 92M64 48L60 92', '#8f5a1e', 2.6) + `<rect x="5" y="40" width="90" height="10" rx="5" fill="#efb868"/>` + `<svg x="20" y="2" width="38" height="38" viewBox="0 0 100 100">${ART.apple()}</svg><svg x="50" y="4" width="36" height="36" viewBox="0 0 100 100">${ART.orange()}</svg>`,
  rim: () => p('M4 30H96L84 92Q50 100 16 92Z', '#d99a4a') + p('M96 30L84 92Q50 100 30 94Q70 90 78 30Z', '#b87a30') + l('M9 50Q50 60 91 50M13 70Q50 80 87 70', '#8f5a1e', 3) + '<rect x="0" y="22" width="100" height="13" rx="6" fill="#efb868"/>'
};

// Hình vẽ tay nằm trong ART; các từ còn lại dùng hình emoji khai báo trong units.js. 'e:🐸' là emoji bất kỳ.
const glyph = c0 => { const ch = canShow(c0) ? c0 : ALT_EMOJI[c0] || '⭐'; return `<text class="emo" x="50" y="52" text-anchor="middle" dominant-baseline="central" font-size="80">${ch}</text>`; };
const clean = s => s.split(/[,(]/)[0].trim();
// Chia chữ thành các dòng ngắn để nằm gọn trong khung hình.
function lines(s, max) {
  const out = ['']; for (const w of s.split(' ')) { const t = out[out.length - 1]; if (t && (t + ' ' + w).length > max) out.push(w); else out[out.length - 1] = t ? t + ' ' + w : w; }
  return out;
}
const textAt = (rows, size, top, fill = '#24303a') => rows.map((r, i) => `<text class="lbl" x="50" y="${top + i * size * 1.12}" text-anchor="middle" dominant-baseline="central" font-size="${size}" fill="${fill}">${r}</text>`).join('');
// Thẻ nghĩa: dùng cho từ không có hình nào thật rõ.
const meaning = vi => { const r = lines(clean(vi), 8), size = Math.min(24, 88 / (Math.max(...r.map(x => x.length)) * .58), 74 / r.length / 1.12); return `<rect x="3" y="10" width="94" height="80" rx="16" fill="#fff3cf" stroke="#e0a91f" stroke-width="3"/>` + textAt(r, size, 50 - (r.length - 1) * size * .56); };
const figure = { // Hình người để chỉ các bộ phận cơ thể.
  face: () => p('M38 80H62V100H38Z', '#e9b48c') + p('M18 100Q22 90 50 90T82 100Z', '#12858c') + c(15, 54, 8, '#e9b48c') + c(85, 54, 8, '#e9b48c') + e(50, 51, 35, 37, '#f6cba5') + p('M14 46Q12 8 50 8T86 46Q78 28 62 25Q40 30 24 27Q17 34 14 46Z', '#3a2a20') + l('M29 39Q36 35 42 39M58 39Q64 35 71 39', '#3a2a20', 3) + e(36, 49, 6, 5, '#fff') + e(64, 49, 6, 5, '#fff') + c(36, 49, 3.4, '#2a2233') + c(64, 49, 3.4, '#2a2233') + l('M50 50Q45 61 51 62', '#c98a62', 2.6) + l('M39 71Q50 79 61 71', '#b8391f', 3.4),
  body: () => e(50, 14, 10, 11, '#f6cba5') + p('M39 13Q39 2 50 2T61 13Q54 7 39 13Z', '#3a2a20') + p('M46 23H54V31H46Z', '#e9b48c') + l('M35 35L25 50L19 64M65 35L75 50L81 64', '#f6cba5', 7) + p('M33 30Q50 26 67 30L64 60H36Z', '#f6cba5') + p('M36 56H64L63 68H52L50 63L48 68H37Z', '#12858c') + l('M43 66V92M57 66V92', '#f6cba5', 9) + l('M43 95H38M57 95H62', '#e9b48c', 6) + c(50, 52, 1.1, '#c98a62'),
  back: () => e(50, 14, 10, 12, '#3a2a20') + p('M46 24H54V31H46Z', '#e9b48c') + l('M35 35L25 50L19 64M65 35L75 50L81 64', '#f6cba5', 7) + p('M33 30Q50 26 67 30L64 60H36Z', '#f6cba5') + l('M50 32V54', '#e0a67c', 2) + p('M36 55H64L64 70H36Z', '#12858c') + l('M50 57V69', '#0a5358', 2) + l('M43 70V93M57 70V93', '#f6cba5', 9) + e(43, 96, 5, 3, '#e9b48c') + e(57, 96, 5, 3, '#e9b48c'),
  hand: () => p('M34 96V70Q24 56 14 48Q12 40 20 41L34 51V22A5.4 5.4 0 0 1 44.600 22V14A5.4 5.4 0 0 1 55.500 14V20A5.400 5.400 0 0 1 66 22V34A5 5 0 0 1 76 34V66Q76 78 66 84V96Z', '#f6cba5') + l('M44.600 22V46M55.500 20V46M66 24V48M36 60Q50 54 68 60', '#dba27a', 2.2),
  foot: () => p('M36 96Q26 70 26 46Q26 30 36 30Q60 32 70 46Q76 60 66 80Q62 90 60 98Z', '#f6cba5') + e(33, 22, 9, 11, '#f6cba5') + c(48, 24, 6, '#f6cba5') + c(58, 28, 5.4, '#f6cba5') + c(67, 34, 5, '#f6cba5') + c(74, 42, 4.6, '#f6cba5') + e(32, 17, 5, 4, '#ffe6d2')
};
const spot = (x, y, r) => c(x, y, r, '#d63a1f33', 'stroke="#d63a1f" stroke-width="3.4"');
function rowArt(r, bare) {
  const a = r[6];
  if (!a) return meaning(r[1]);
  if (a[0] === '=') return `<rect x="3" y="10" width="94" height="80" rx="18" fill="#0f7379"/>` + textAt([a.slice(1)], a.length > 4 ? 34 : a.length > 3 ? 42 : 56, 52, '#fffaf0');
  if (/^#[0-9a-f]{6}$/.test(a)) return splat(a, a, '#ffffff88')();
  if (a[0] === '@') { const [base, x, y, q] = a.slice(1).split(','); return figure[base]() + spot(x, y, q); }
  // Từ chỉ cảm xúc, hành động, tính chất: hình đi kèm nghĩa cho khỏi nhầm. Bé 3–4 tuổi chưa đọc được thì chỉ xem hình.
  if (bare || S.age === 'a3' || (r.group < 2 && r[5] === 'n')) return glyph(a);
  const t = lines(clean(r[1]), 13).slice(0, 2), size = Math.min(15, 96 / (Math.max(...t.map(x => x.length)) * .58)), h = t.length * size * 1.12 + 5;
  return `<text class="emo" x="50" y="${(100 - h) / 2 - 1}" text-anchor="middle" dominant-baseline="central" font-size="${Math.min(66, 98 - h)}">${a}</text><rect x="0" y="${100 - h}" width="100" height="${h}" rx="7" fill="#fffaf0"/>` + textAt(t, size, 100 - h + 3 + size * .56);
}
// Khóa hình: một từ; 'e:🐸' emoji bất kỳ; 'a:basket' hình vẽ tay; 'b:happy' hình của từ, không kèm nghĩa.
const wordGlyph = w => canShow(EMOJI[w] || '') || !WORD[w] ? glyph(EMOJI[w]) : meaning(WORD[w][1]);
const inner = key => {
  const [n, m] = key.split(':');
  if (n === 'e') return glyph(m);
  if (n === 'a') return ART[m]();
  const w = n === 'b' ? m : key, r = NOW[w];
  if (r) return rowArt(r, n === 'b');
  return ART[n === 'b' ? m : n] ? (n === 'b' ? ART[m]() : ART[n](m)) : wordGlyph(n === 'b' ? m : n);
};
const picOf = r => r.group ? `<svg class="pic" viewBox="0 0 100 100" aria-hidden="true">${rowArt(r, true)}</svg>` : pic(r[0]);
const pic = (key, cls = '') => `<svg class="pic ${cls}" viewBox="0 0 100 100" aria-hidden="true">${inner(key)}</svg>`;

const UI = {
  back: 'M15 5L8 12L15 19', next: 'M9 5L16 12L9 19', sound: 'M4 9.5V14.5H8L13 19V5L8 9.5ZM16.5 9Q18.5 12 16.5 15M19 6.5Q22.5 12 19 17.5', again: 'M19 12A7 7 0 1 1 16.5 6.6M17 3V7H13', close: 'M6 6L18 18M18 6L6 18', tick: 'M4 13L10 19L20 6'
};
const icon = n => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${UI[n]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const starIcon = on => `<svg class="st ${on ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8L14.8 8.9L21.5 9.6L16.5 14L18 20.6L12 17.2L6 20.6L7.5 14L2.5 9.6L9.2 8.9Z"/></svg>`;
const starRow = n => `<span class="stars" role="img" aria-label="${n} trên 3 sao">${[1, 2, 3].map(i => starIcon(i <= n)).join('')}</span>`;

// Phong cảnh cho truyện và trò chơi (400 x 240): trời trên, trời dưới, núi xa, núi gần, đất, đất gần, nước, gợn nước.
const LAND = {
  day: ['#8fe0e6', '#fff0b8', '#a9d8c4', '#6dbb9d', '#9ccb45', '#7fb236', '#1b9aa2', '#8fdde4'],
  night: ['#16305a', '#3a5f8f', '#28507a', '#1e4668', '#2c6350', '#235141', '#12627a', '#3d93a8'],
  sunset: ['#ff9e6e', '#ffe3a3', '#ee9a78', '#cf6f76', '#c9b04a', '#a08f38', '#b5627a', '#ffc3a0'],
  forest: ['#bfe8c0', '#f3f8c4', '#7fbb84', '#469465', '#63aa3d', '#43852e', '#2d8a78', '#9fe0c8'],
  beach: ['#78d3ee', '#eafbf0', '#93d8dc', '#45b7c2', '#ffe3a4', '#f4c873', '#1b9ab5', '#a5ebf2'],
  sea: ['#2aa0cc', '#0f6a9f', '#1f86b4', '#176a98', '#ecd9a0', '#d7bc7c', '#0f5d94', '#7fd0e6'],
  snow: ['#a4d4f0', '#f5fbff', '#cbe0f1', '#9dc2e0', '#ffffff', '#dfebf6', '#6fb4d6', '#e8f8ff'],
  room: ['#ffd7b0', '#ffeeda', '#f9d0a6', '#f2bd8b', '#d8915c', '#b97346', '#b97346', '#d8915c'],
  space: ['#1a1446', '#57459c', '#3a2f7a', '#4d3f93', '#8a7bc8', '#6c5cb3', '#4d3f93', '#b9aef0']
};
let sceneId = 0;
function scene(kind, sprites = [], cls = '') {
  const river = kind.endsWith('river'), base = kind === 'river' ? 'day' : kind.replace('river', ''), night = base === 'night' || base === 'space', grassy = /day|night|sunset|forest/.test(base), id = 'sky' + ++sceneId;
  const k = LAND[base];
  return `<svg class="scene ${cls}" viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${k[0]}"/><stop offset="1" stop-color="${k[1]}"/></linearGradient></defs>
  <rect width="400" height="240" fill="url(#${id})"/>` +
    (night ? [[30, 70], [110, 18], [155, 60], [240, 44], [372, 22], [350, 100], [210, 90]].map(([x, y]) => c(x, y, 1.6, '#fff3c4')).join('') : base === 'sea' || base === 'room' ? '' : p('M40 52q4-14 18-10q8-12 20-2q14-2 12 12z', '#ffffffcc') + p('M168 34q3-10 13-7q6-9 15-2q11-1 9 9z', '#ffffffaa')) +
    p('M0 170V128Q14 92 34 96Q50 100 58 130Q72 104 92 108Q110 114 118 150L150 170Z', k[2]) + p('M230 170Q244 100 268 92Q290 90 300 126Q316 84 344 82Q372 86 380 130Q392 120 400 122V170Z', k[2]) +
    p('M60 176Q84 128 104 130Q124 134 134 176ZM290 176Q304 120 326 122Q346 126 356 176Z', k[3]) +
    p('M0 168Q100 152 200 164T400 158V240H0Z', k[4]) + p('M0 196Q120 180 230 194T400 186V240H0Z', k[5]) +
    (base === 'sea' ? [[60, 60, 6], [72, 40, 4], [330, 90, 7], [342, 66, 4], [210, 40, 5]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffffff55"/>`).join('') : '') +
    (river ? p('M0 186Q100 176 200 184T400 180V240H0Z', k[6]) + l('M20 204Q32 198 44 204T68 204M150 222Q162 216 174 222T198 222M300 206Q312 200 324 206T348 206', k[7], 3)
      : !grassy ? '' : l('M24 214l-4-12M24 214l0-14M24 214l4-12M370 208l-4-12M370 208l0-14M370 208l4-12M196 226l-4-10M196 226v-12M196 226l4-10', night ? '#3f8466' : '#c9e07a', 2.4)) +
    sprites.map(([n, x, y, s]) => `<g class="sprite" data-say="${n.split(':')[0]}" tabindex="0" role="button" aria-label="${n.split(':')[0]}" transform="translate(${x} ${y}) scale(${s / 100})"><rect width="100" height="100" fill="transparent"/>${inner(n)}</g>`).join('') + '</svg>';
}

const still = (...x) => scene(...x).replace(/ tabindex="0" role="button" aria-label="[^"]*"/g, '').replace('<svg ', '<svg aria-hidden="true" ');

// Tranh lớn ở trang chủ; màu lấy từ CSS nên tự đổi ngày/đêm.
const homeScene = () => `<svg class="land" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle cx="770" cy="150" r="78" fill="var(--orb)"/><circle cx="770" cy="150" r="112" fill="var(--orb)" opacity=".28"/>
  ${p('M60 84q10-34 44-24q20-30 50-6q34-4 30 30zM980 96q8-28 38-20q16-26 42-4q28-4 26 24z', 'var(--cloud)')}
  ${p('M0 330V210Q40 120 92 132Q134 146 150 214Q184 146 232 154Q282 168 300 260L360 330ZM560 330Q590 190 640 184Q690 186 706 258Q730 200 780 206Q820 216 840 330ZM930 330Q960 130 1022 116Q1080 120 1096 220Q1120 160 1164 158Q1190 160 1200 180V330Z', 'var(--far)')}
  ${p('M190 350Q230 224 282 226Q334 234 352 350ZM420 350Q444 250 486 250Q530 256 544 350ZM820 350Q850 210 906 208Q960 216 980 350ZM1070 350Q1100 250 1146 248Q1184 254 1200 290V350Z', 'var(--mid)')}
  ${p('M906 208Q960 216 980 350H930Q940 260 906 208ZM282 226Q334 234 352 350H308Q312 270 282 226ZM1146 248Q1184 254 1200 290V350H1168Q1170 290 1146 248Z', 'var(--midS)')}
  ${p('M0 326Q300 292 600 320T1200 308V460H0Z', 'var(--rice)')}${p('M0 366Q320 336 640 362T1200 350V460H0Z', 'var(--rice2)')}${p('M0 412Q300 388 620 408T1200 398V460H0Z', 'var(--rice3)')}
  ${l(Array.from({ length: 46 }, (_, i) => { const x = 14 + i * 26, y = [350, 392, 440][i % 3]; return `M${x} ${y}l-6-17M${x} ${y}v-21M${x} ${y}l6-17`; }).join(''), 'var(--blade)', 3.4)}
</svg>`;
