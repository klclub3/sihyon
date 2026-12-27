// 캐릭터와 그림. 모두 이 앱을 위해 직접 그린 SVG입니다.
// 친구: [이름, 몸 색, 그늘 색, 배 색, 머리 장식, 무늬, 몸 모양]
const FRIENDS = [
  ['콩이', '#7ccf4e', '#5bb032', '#dff5c8', 'sprout', 'belly', 0], ['보리', '#f5b94a', '#dd9726', '#fff0c9', 'ears', 'belly', 1],
  ['앵두', '#ff6f76', '#e04b58', '#ffd9d6', 'leaf', 'dots', 0], ['호두', '#b97a4b', '#99602f', '#f2d9bd', 'round', 'belly', 2],
  ['초롱이', '#4dbdf0', '#2a9bd2', '#d5f2ff', 'antenna', 'belly', 1], ['단추', '#ffa34d', '#e6812a', '#ffe6c9', 'horn', 'dots', 2],
  ['파도', '#3f8fe8', '#2870c4', '#cfe5ff', 'fin', 'stripes', 0], ['조약돌', '#93a3b5', '#74859a', '#e4eaf0', 'round', 'dots', 2],
  ['미역이', '#3cb88f', '#239570', '#cdf3e4', 'sprout', 'stripes', 1], ['소라', '#ff9bb0', '#e77790', '#ffe6ec', 'horn', 'stripes', 0],
  ['진주', '#cdbcf5', '#ab95e0', '#f3eeff', 'antenna', 'belly', 2], ['거품이', '#7adcd8', '#51bdb9', '#e0fbf9', 'fin', 'dots', 1],
  ['알밤', '#a85f3a', '#874623', '#efcfb5', 'leaf', 'belly', 2], ['꿀단지', '#ffc62e', '#e3a30c', '#fff1bd', 'antenna', 'stripes', 0],
  ['달래', '#a3d63f', '#82b423', '#eefacb', 'ears', 'dots', 1], ['자두', '#a566d6', '#8547b6', '#ead6fa', 'leaf', 'belly', 0],
  ['감자', '#d9b27a', '#bb9156', '#f8ead3', 'sprout', 'dots', 2], ['노을이', '#ff845c', '#e2623a', '#ffdccd', 'fin', 'belly', 1],
  ['눈송이', '#bfe3f7', '#97c8e4', '#ffffff', 'ears', 'belly', 0], ['펑펑이', '#eef3f8', '#c8d5e2', '#ffd9d6', 'round', 'belly', 2],
  ['고드름', '#69c6ea', '#43a5cc', '#e2f7ff', 'horn', 'stripes', 1], ['동백이', '#f0546a', '#cd354d', '#ffd4da', 'leaf', 'stripes', 2],
  ['솔이', '#3ea65c', '#278443', '#cfeed7', 'fin', 'dots', 1], ['모찌', '#ffc7d6', '#eba3b7', '#fff3f6', 'ears', 'belly', 2],
  ['번개', '#ffd83a', '#e5b511', '#fff6c4', 'horn', 'dots', 1], ['새벽이', '#5b6fd8', '#4254b5', '#d8defa', 'antenna', 'dots', 0],
  ['꼬마별', '#ffb52e', '#e09410', '#ffefc6', 'star', 'belly', 0], ['우주', '#7857c9', '#5c3da9', '#dfd3f9', 'antenna', 'stripes', 2],
  ['무지', '#4ecb9b', '#2ca97a', '#d3f6e8', 'star', 'stripes', 1], ['햇님이', '#ff9330', '#e07412', '#ffe2c2', 'star', 'dots', 2]
];
const BODY = [
  'M60 26c26 0 40 20 40 45 0 24-16 37-40 37S20 95 20 71c0-25 14-45 40-45z',
  'M60 24c22 0 32 14 34 34 2 12 10 18 10 30 0 14-18 20-44 20S16 102 16 88c0-12 8-18 10-30 2-20 12-34 34-34z',
  'M60 34c30 0 46 16 46 38s-16 36-46 36-46-14-46-36 16-38 46-38z'
];
const TOP = {
  sprout: () => '<path d="M60 32V16" stroke="#3f8f2b" stroke-width="5" stroke-linecap="round"/><path d="M60 18C58 6 46 3 38 6c1 10 11 15 22 12zM60 16c2-11 13-15 22-12-1 10-11 15-22 12z" fill="#63c23c"/>',
  leaf: () => '<path d="M58 32c0-8 2-12 6-18" stroke="#7a4a26" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M63 20c6-12 20-14 28-9-4 12-17 17-28 9z" fill="#58b83a"/>',
  ears: (c, d) => `<path d="M34 42C24 22 26 6 34 4c9 0 16 16 16 30zM86 42c10-20 8-36 0-38-9 0-16 16-16 30z" fill="${c}"/><path d="M36 32c-4-10-3-18 0-20 4 2 7 10 7 18zM84 32c4-10 3-18 0-20-4 2-7 10-7 18z" fill="${d}"/>`,
  round: (c, d) => `<circle cx="28" cy="38" r="14" fill="${c}"/><circle cx="92" cy="38" r="14" fill="${c}"/><circle cx="28" cy="38" r="7" fill="${d}"/><circle cx="92" cy="38" r="7" fill="${d}"/>`,
  antenna: (c, d) => `<path d="M46 34c-2-12-6-16-10-20M74 34c2-12 6-16 10-20" stroke="${d}" stroke-width="5" stroke-linecap="round" fill="none"/><circle cx="35" cy="12" r="7" fill="#ffd23f"/><circle cx="85" cy="12" r="7" fill="#ffd23f"/>`,
  horn: () => '<path d="M34 42C26 32 26 20 30 14c8 4 16 12 18 20zM86 42c8-10 8-22 4-28-8 4-16 12-18 20z" fill="#fff3d6"/><path d="M29 24l10 2M91 24l-10 2" stroke="#e8cf9c" stroke-width="3"/>',
  fin: (c, d) => `<path d="M42 34c0-14 8-24 22-28-2 8 0 12 6 14 6 2 9 8 8 16z" fill="${d}"/>`,
  star: () => '<path d="M60 2l6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z" fill="#ffe14d" stroke="#e9a90c" stroke-width="2" stroke-linejoin="round"/>'
};
let uid = 0;
const face = (y = 62, mood = 'ok') => `<g><ellipse cx="44" cy="${y}" rx="8" ry="9.5" fill="#fff"/><ellipse cx="76" cy="${y}" rx="8" ry="9.5" fill="#fff"/><circle cx="46" cy="${y + 1}" r="5.5" fill="#2c2440"/><circle cx="74" cy="${y + 1}" r="5.5" fill="#2c2440"/><circle cx="48" cy="${y - 2}" r="2" fill="#fff"/><circle cx="76" cy="${y - 2}" r="2" fill="#fff"/><ellipse cx="33" cy="${y + 13}" rx="6" ry="4" fill="#ff7f8e" opacity=".55"/><ellipse cx="87" cy="${y + 13}" rx="6" ry="4" fill="#ff7f8e" opacity=".55"/>${mood === 'sad' ? `<path d="M53 ${y + 19}q7-7 14 0" stroke="#2c2440" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : `<path d="M51 ${y + 11}h18c0 7-4 11-9 11s-9-4-9-11z" fill="#6b1f35"/><path d="M55 ${y + 19}c2-3 8-3 10 0-3 3-7 3-10 0z" fill="#ff7f8e"/>`}</g>`;

function friend(i, mood) {
  if (i < 0) return guide(mood);
  const [name, c, d, b, top, pat, shape] = FRIENDS[i % FRIENDS.length], id = 'c' + ++uid, p = BODY[shape];
  const pattern = pat === 'belly' ? '' : pat === 'dots'
    ? `<g fill="${d}"><circle cx="28" cy="54" r="5"/><circle cx="92" cy="50" r="6"/><circle cx="97" cy="70" r="4"/><circle cx="24" cy="72" r="4"/></g>`
    : `<g stroke="${d}" stroke-width="6" stroke-linecap="round"><path d="M12 62h13M12 78h15M95 62h13M93 78h15"/></g>`;
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${name}"><ellipse cx="60" cy="112" rx="38" ry="5" fill="#000" opacity=".14"/>${TOP[top](c, d)}<path d="M36 104v8M84 104v8" stroke="${d}" stroke-width="15" stroke-linecap="round"/><path d="${p}" fill="${c}"/><clipPath id="${id}"><path d="${p}"/></clipPath><g clip-path="url(#${id})"><path d="M108 20c0 50-20 78-70 90h80z" fill="${d}" opacity=".55"/><ellipse cx="60" cy="101" rx="27" ry="19" fill="${b}"/>${pattern}<ellipse cx="42" cy="38" rx="13" ry="6" fill="#fff" opacity=".45" transform="rotate(-28 42 38)"/></g>${face(62, mood)}</svg>`;
}
// 안내 친구 '노른이': 알껍데기 모자를 쓴 병아리
function guide(mood) {
  return `<svg viewBox="0 0 120 120" role="img" aria-label="노른이"><ellipse cx="60" cy="112" rx="36" ry="5" fill="#000" opacity=".14"/><path d="M46 104v7M74 104v7" stroke="#ef7d22" stroke-width="7" stroke-linecap="round"/><path d="M22 66C8 68 6 84 14 90c8-2 14-8 14-16zM98 66c14 2 16 18 8 24-8-2-14-8-14-16z" fill="#f2ab12"/><path d="${BODY[0]}" fill="#ffd035"/><path d="M96 54c10 30-8 54-46 53 26-6 42-22 46-53z" fill="#f2ab12" opacity=".7"/><ellipse cx="44" cy="62" rx="8" ry="9.5" fill="#fff"/><ellipse cx="76" cy="62" rx="8" ry="9.5" fill="#fff"/><circle cx="46" cy="63" r="5.5" fill="#2c2440"/><circle cx="74" cy="63" r="5.5" fill="#2c2440"/><circle cx="48" cy="60" r="2" fill="#fff"/><circle cx="76" cy="60" r="2" fill="#fff"/><path d="M50 74q10-7 20 0-10 ${mood === 'sad' ? 5 : 13}-20 0z" fill="#ef7d22"/><ellipse cx="34" cy="75" rx="6" ry="4" fill="#ff7f5e" opacity=".6"/><ellipse cx="86" cy="75" rx="6" ry="4" fill="#ff7f5e" opacity=".6"/><path d="M24 48C24 22 42 8 60 8s36 14 36 40l-9-7-9 8-9-8-9 8-9-8-9 8-9-8z" fill="#fff"/><path d="M78 14c12 8 18 20 18 34l-9-7-7 6c4-12 3-24-2-33z" fill="#dfe8f2"/><circle cx="46" cy="25" r="5" fill="#5cc4f5"/><circle cx="66" cy="19" r="4" fill="#ff8a8f"/></svg>`;
}

// 알. k: 0~1 깨진 정도, i: 안에 든 친구 번호(점무늬 색)
function egg(k, i, locked) {
  const id = 'e' + ++uid, f = FRIENDS[i % FRIENDS.length], c = locked ? '#dfe5ec' : '#fffaf0', d = locked ? '#c3ccd8' : '#f0dcbc', s = locked ? '#cbd3de' : f[1];
  const P = 'M60 8c24 0 42 34 42 60 0 26-18 42-42 42S18 94 18 68C18 42 36 8 60 8z';
  const cracks = ['M60 44l-7 9 9 7-6 9', 'M56 69l10 8-5 10', 'M62 60l14-4 5 9 12-3', 'M53 53l-13-3-5 9-12-1', 'M60 44l5-10-7-8 4-9'];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".16"/><path d="${P}" fill="${c}"/><clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})"><g fill="${s}"><circle cx="36" cy="52" r="11"/><circle cx="82" cy="42" r="8"/><circle cx="66" cy="96" r="13"/><circle cx="94" cy="80" r="10"/><circle cx="28" cy="88" r="7"/><circle cx="58" cy="20" r="6"/></g><path d="M92 22c10 44-10 80-62 86h80V20z" fill="${d}" opacity=".6"/><ellipse cx="42" cy="32" rx="6" ry="13" fill="#fff" opacity=".8" transform="rotate(24 42 32)"/><g fill="none" stroke="#5a3a28" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${cracks.slice(0, Math.ceil(k * cracks.length - 1e-9)).map(p => `<path d="${p}"/>`).join('')}</g></g></svg>`;
}
const shell = `<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M20 12l16 14 14-14 15 14 15-14 15 14 15-14 14 14 16-14c2 34-22 54-60 54S18 46 20 12z" fill="#fffaf0"/><path d="M140 12c2 34-22 54-60 54 30-8 44-24 47-42z" fill="#f0dcbc"/></svg>`;

const clockArt = (h, m) => {
  const t = (a, r) => [60 + r * Math.sin(a * Math.PI / 180), 60 - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1));
  const hand = (a, r, w, c) => { const [x, y] = t(a, r); return `<path d="M60 60L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  return `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="바늘이 있는 시계"><circle cx="60" cy="60" r="57" fill="#ff9a3d"/><circle cx="60" cy="60" r="50" fill="#fff"/>${[...Array(12)].map((_, i) => { const [x, y] = t((i + 1) * 30, 40); return `<text x="${x}" y="${+y + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#33304a">${i + 1}</text>`; }).join('')}${hand((h % 12) * 30 + m / 2, 21, 6, '#e0413c')}${hand(m * 6, 32, 4, '#2468c9')}<circle cx="60" cy="60" r="4" fill="#33304a"/></svg>`;
};
const dotsArt = n => `<svg class="dots" viewBox="0 0 210 86" role="img" aria-label="동그라미 그림">${[...Array(n)].map((_, i) => `<circle cx="${15 + i % 10 * 20}" cy="${22 + Math.floor(i / 10) * 40}" r="8.5" fill="${i < 10 ? '#ff7a59' : '#2f9df0'}"/>`).join('')}</svg>`;

const ICON = {
  home: '<path d="M4 15C4 8 10 3 16 3s12 5 12 12v11a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3z" fill="#ffc531"/><path d="M12 29v-8a4 4 0 0 1 8 0v8z" fill="#8a4b1f"/>',
  play: '<rect x="2" y="8" width="28" height="18" rx="9" fill="#2f9df0"/><path d="M10 13v8M6 17h8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="21" cy="19" r="2.2" fill="#ffe14d"/><circle cx="25" cy="15" r="2.2" fill="#ff7f8e"/>',
  friends: '<circle cx="8" cy="8" r="5" fill="#5bb032"/><circle cx="24" cy="8" r="5" fill="#5bb032"/><circle cx="16" cy="17" r="13" fill="#7ccf4e"/><circle cx="11.5" cy="16" r="2.2" fill="#2c2440"/><circle cx="20.5" cy="16" r="2.2" fill="#2c2440"/><path d="M12 21q4 4 8 0" stroke="#2c2440" stroke-width="2" fill="none" stroke-linecap="round"/>',
  log: '<rect x="3" y="5" width="26" height="24" rx="5" fill="#fff" stroke="#c9d1dc" stroke-width="1.5"/><path d="M3 12V10a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v2z" fill="#ff5d5d"/><path d="M10 20l4 4 8-8" stroke="#45a62b" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
  flame: '<path d="M17 2c1 6 9 9 9 18a10 10 0 0 1-20 0c0-5 3-7 4-11 2 1 3 3 3 5 3-3 4-7 4-12z" fill="#ff7a1f"/><path d="M16 16c1 3 5 4 5 8a5 5 0 0 1-10 0c0-3 3-4 5-8z" fill="#ffd23f"/>',
  star: '<path d="M16 2l4.300 9 9.700 1.300-7 6.900 1.700 9.800-8.700-4.700L7.300 29 9 19.200l-7-6.900L11.700 11z" fill="#ffc531" stroke="#e39b07" stroke-width="1.500" stroke-linejoin="round"/>',
  close: '<path d="M8 8l16 16M24 8L8 24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  sound: '<path d="M4 12v8h6l8 7V5l-8 7z" fill="currentColor"/><path d="M22 11q4 5 0 10M26 7q7 9 0 18" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round"/>',
  check: '<path d="M6 17l7 7L26 9" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
};
const icon = n => `<svg class="i" viewBox="0 0 32 32" aria-hidden="true">${ICON[n]}</svg>`;

const SUBART = {
  kor: '<rect x="14" y="16" width="72" height="68" rx="8" fill="#fff"/><path d="M50 16v68" stroke="#ffd0cd" stroke-width="3"/><text x="32" y="60" text-anchor="middle" font-size="30" fill="#d93a3a">가</text><text x="68" y="60" text-anchor="middle" font-size="30" fill="#d93a3a">나</text>',
  math: '<rect x="14" y="14" width="33" height="33" rx="8" fill="#fff"/><rect x="53" y="14" width="33" height="33" rx="8" fill="#ffe14d"/><rect x="14" y="53" width="33" height="33" rx="8" fill="#ffe14d"/><rect x="53" y="53" width="33" height="33" rx="8" fill="#fff"/><path d="M30.500 22v17M22 30.500h17M61 30.500h17M24 63l13 13M37 63L24 76M61 69.500h17M69.500 61v.1M69.500 78v.1" stroke="#14609f" stroke-width="5" stroke-linecap="round"/>',
  int: '<circle cx="76" cy="24" r="13" fill="#ffe14d"/><path d="M10 88c8-26 72-26 80 0z" fill="#8a5a2b"/><path d="M50 74V40" stroke="#2f8a34" stroke-width="7" stroke-linecap="round"/><path d="M50 46C46 26 28 20 14 24c2 17 18 27 36 22zM50 56c4-15 19-20 31-16-2 14-16 22-31 16z" fill="#54c04a"/>',
  soc: '<circle cx="50" cy="48" r="36" fill="#bdeafe"/><path d="M26 22c14-4 24 2 22 12-2 8-14 6-16 14s6 12 0 18c-14-6-22-28-6-44zM58 44c10-8 24-4 27 2 0 14-8 26-20 32-8-8-14-24-7-34z" fill="#58b84a"/><path d="M50 84v8M34 93h32" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  sci: '<path d="M40 12h20v26l24 38c4 8-1 14-9 14H25c-8 0-13-6-9-14l24-38z" fill="#fff"/><path d="M31 56h38l12 20c3 6 0 9-6 9H25c-6 0-9-3-6-9z" fill="#ff8f3d"/><circle cx="42" cy="70" r="5" fill="#ffe14d"/><circle cx="58" cy="64" r="4" fill="#ffe14d"/><circle cx="62" cy="77" r="4" fill="#ffe14d"/><rect x="35" y="8" width="30" height="8" rx="4" fill="#d8e6ee"/>',
  eng: '<path d="M12 20h76a6 6 0 0 1 6 6v40a6 6 0 0 1-6 6H48L30 90V72H12a6 6 0 0 1-6-6V26a6 6 0 0 1 6-6z" fill="#fff"/><text x="50" y="58" text-anchor="middle" font-size="34" fill="#6b3fc4">Abc</text>'
};
const subArt = s => `<svg viewBox="0 0 100 100" aria-hidden="true">${SUBART[s]}</svg>`;

// 학습 길의 다섯 마을 풍경
const LANDS = [
  ['새싹 들판', '#a5e071', '#7cc744', '#43891f', (x, y, k) => k % 2 ? `<g transform="translate(${x} ${y})"><path d="M0 26V4" stroke="#8a5a2b" stroke-width="9" stroke-linecap="round"/><circle cy="-14" r="25" fill="#53ae35"/><circle cx="-9" cy="-20" r="10" fill="#78cb55"/></g>` : `<g transform="translate(${x} ${y})"><path d="M0 20V2" stroke="#3f8f2b" stroke-width="4"/><g fill="#fff"><circle cx="0" cy="-10" r="7"/><circle cx="9" cy="-3" r="7"/><circle cx="6" cy="7" r="7"/><circle cx="-6" cy="7" r="7"/><circle cx="-9" cy="-3" r="7"/></g><circle r="6" fill="#ffc531"/></g>`],
  ['출렁 바다', '#6fd0f7', '#3cb1e6', '#0f6fa8', (x, y, k) => k % 2 ? `<g transform="translate(${x} ${y})"><path d="M-26 8h52l-9 16h-34z" fill="#e8583f"/><path d="M0 6v-40l24 32z" fill="#fff"/><path d="M-4 4v-28l-16 24z" fill="#ffe08a"/></g>` : `<g transform="translate(${x} ${y})"><ellipse rx="18" ry="11" fill="#ff9d42"/><path d="M14 0l15-10v20z" fill="#ff9d42"/><circle cx="-8" cy="-2" r="3" fill="#2c2440"/><path d="M0-9q5 9 0 18" stroke="#fff" stroke-width="4" fill="none"/></g>`],
  ['꿀빛 가을 숲', '#ffd36b', '#f0b030', '#9a5a06', (x, y, k) => k % 2 ? `<g transform="translate(${x} ${y})"><path d="M0 28V4" stroke="#7a4a26" stroke-width="9" stroke-linecap="round"/><circle cy="-14" r="25" fill="#ee7430"/><circle cx="-9" cy="-20" r="10" fill="#ff9a50"/></g>` : `<g transform="translate(${x} ${y})"><path d="M-7 18h14l-3-20h-8z" fill="#fff3dc"/><path d="M-24 0C-22-28 22-28 24 0z" fill="#d94436"/><circle cx="-9" cy="-10" r="4" fill="#fff"/><circle cx="8" cy="-13" r="4" fill="#fff"/></g>`],
  ['포근 눈마을', '#dcf0fb', '#b2d8ee', '#23628c', (x, y, k) => k % 2 ? `<g transform="translate(${x} ${y})"><path d="M0-42l26 34H14l16 26h-60l16-26h-12z" fill="#3c9a78"/><path d="M0-42l13 17q-13 8-26 0z" fill="#fff"/></g>` : `<g transform="translate(${x} ${y})"><circle cy="10" r="18" fill="#fff"/><circle cy="-14" r="13" fill="#fff"/><circle cx="-4" cy="-16" r="2" fill="#2c2440"/><circle cx="5" cy="-16" r="2" fill="#2c2440"/><path d="M0-12l12 3-12 2z" fill="#ff8a2b"/><path d="M-12-4h24" stroke="#ff5d5d" stroke-width="6" stroke-linecap="round"/></g>`],
  ['별빛 우주', '#5a55c4', '#403ba3', '#2e2a86', (x, y, k) => k % 2 ? `<g transform="translate(${x} ${y})"><circle r="19" fill="#ffb14d"/><path d="M12-15a19 19 0 0 1-20 32c14-3 22-16 20-32z" fill="#e58d28"/><ellipse rx="34" ry="8" fill="none" stroke="#ffe5b0" stroke-width="5" transform="rotate(-18)"/></g>` : `<g transform="translate(${x} ${y})"><path d="M0-20l6 13 14 2-10 10 2 14L0 12l-12 7 2-14-10-10 14-2z" fill="#ffe14d"/></g>`]
];
