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
  ['무지', '#4ecb9b', '#2ca97a', '#d3f6e8', 'star', 'stripes', 1], ['햇님이', '#ff9330', '#e07412', '#ffe2c2', 'star', 'dots', 2],
  // 여기부터는 뽑기에서만 만나는 친구
  ['달토리', '#e9ddff', '#c3aeea', '#ffffff', 'ears', 'dots', 0], ['바삭이', '#e8a04c', '#c67d2a', '#ffeccc', 'round', 'stripes', 1], ['민트', '#7fe3c4', '#4fc3a0', '#eafff7', 'leaf', 'dots', 2],
  ['불꽃이', '#ff5a36', '#d63a1b', '#ffd9a8', 'flame', 'belly', 0], ['꿀비', '#ffd640', '#dfa911', '#fff5c9', 'antenna', 'stripes', 1, '#d9f3ff'], ['바람개비', '#5cc9e8', '#319fc0', '#e3f9ff', 'star', 'stripes', 2, '#ffffff'],
  ['깜냥이', '#4a4563', '#322e47', '#d9d3ee', 'ears', 'belly', 2], ['장미', '#ff5c93', '#d73a71', '#ffe0ec', 'crown', 'dots', 0], ['숲지기', '#2f9e6b', '#1c7b4f', '#d7f5e3', 'horn', 'stripes', 1, '#c9f29b'],
  ['유니', '#ffffff', '#d5d9f2', '#ffe3f1', 'unicorn', 'belly', 0, '#ffc4e1'], ['용용이', '#28b487', '#128a63', '#fff0a8', 'horn', 'belly', 1, '#ffb52e'], ['은하', '#4d3fb8', '#352a8c', '#cfe4ff', 'crown', 'dots', 0, '#8fd3ff']
];
// 등급: 0 일반, 1 희귀, 2 영웅, 3 전설
const GRADES = [['일반', '#5b6b80', '#e8edf4'], ['희귀', '#1479d6', '#d8edff'], ['영웅', '#8a3fc7', '#f0dfff'], ['전설', '#b86a00', '#ffe9a6']];
const gradeOf = i => i < 0 ? 0 : i > 38 ? 3 : i > 32 || i === 17 || i === 29 ? 2 : i > 29 || [5, 9, 13, 16, 20, 22, 26].includes(i) ? 1 : 0;
const STARTERS = [0, 1, 2];
// 힌트 능력
const ABILITY = [
  { id: 'erase', name: '오답 지우개', say: '틀린 보기를 지워 줘요.', act: '오답 지우기' },
  { id: 'peek', name: '살짝 보기', say: '정답의 첫 글자나 숫자를 알려 줘요.', act: '살짝 보기' },
  { id: 'teach', name: '꼬마 선생님', say: '푸는 방법을 알려 줘요.', act: '방법 듣기' },
  { id: 'shield', name: '두 번 기회', say: '틀려도 한 번 더 고를 수 있게 막아 줘요.', act: '두 번 기회' }
];
const abilityOf = i => ABILITY[i < 0 ? 2 : i % 4];
const helpOf = i => gradeOf(i) + 1; // 한 판에 쓸 수 있는 횟수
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
  flame: () => '<path d="M60 38C40 36 40 20 48 12c2 4 4 5 6 5 0-8 4-13 10-17 0 8 4 11 8 15 6 8 4 22-12 23z" fill="#ffb52e"/><path d="M60 38c-10-2-9-12-2-18 2 4 8 6 8 12 0 4-3 6-6 6z" fill="#fff0a0"/>',
  crown: () => '<path d="M36 36l-4-24 15 11L60 5l13 18 15-11-4 24z" fill="#ffd23f" stroke="#e0a30c" stroke-width="2.500" stroke-linejoin="round"/><circle cx="60" cy="27" r="4" fill="#ff5d8f"/><circle cx="46" cy="29" r="3" fill="#4db8f2"/><circle cx="74" cy="29" r="3" fill="#4db8f2"/>',
  unicorn: () => '<path d="M52 34L61 0l9 34z" fill="#ffd23f"/><path d="M55 24l12-4M57 14l8-3" stroke="#e0a30c" stroke-width="3"/><path d="M36 40C28 30 30 18 34 14c8 4 12 10 14 18zM84 40c8-10 6-22 2-26-8 4-12 10-14 18z" fill="#fff"/><path d="M50 32c-14-8-26 2-26 18 8-4 10-6 18-8z" fill="#ff9ccb"/><path d="M46 34c-8 0-14 6-15 12 6-1 10-4 16-6z" fill="#8fd3ff"/>',
  star: () => '<path d="M60 2l6 12 13 2-10 9 3 13-12-6-12 6 3-13-10-9 13-2z" fill="#ffe14d" stroke="#e9a90c" stroke-width="2" stroke-linejoin="round"/>'
};
let uid = 0;
const face = (y = 62, mood = 'ok') => `<g><ellipse cx="44" cy="${y}" rx="8" ry="9.5" fill="#fff"/><ellipse cx="76" cy="${y}" rx="8" ry="9.5" fill="#fff"/><circle cx="46" cy="${y + 1}" r="5.5" fill="#2c2440"/><circle cx="74" cy="${y + 1}" r="5.5" fill="#2c2440"/><circle cx="48" cy="${y - 2}" r="2" fill="#fff"/><circle cx="76" cy="${y - 2}" r="2" fill="#fff"/><ellipse cx="33" cy="${y + 13}" rx="6" ry="4" fill="#ff7f8e" opacity=".55"/><ellipse cx="87" cy="${y + 13}" rx="6" ry="4" fill="#ff7f8e" opacity=".55"/>${mood === 'sad' ? `<path d="M53 ${y + 19}q7-7 14 0" stroke="#2c2440" stroke-width="3.5" fill="none" stroke-linecap="round"/>` : `<path d="M51 ${y + 11}h18c0 7-4 11-9 11s-9-4-9-11z" fill="#6b1f35"/><path d="M55 ${y + 19}c2-3 8-3 10 0-3 3-7 3-10 0z" fill="#ff7f8e"/>`}</g>`;

// wear = { back, neck, face, hat } : 입은 아이템 번호
const worn = (wear, slot) => wear?.[slot] != null && ITEMS[wear[slot]] ? ITEMS[wear[slot]][3] : '';
const wings = c => `<g fill="${c}" stroke="#0002" stroke-width="2"><path d="M30 74C12 40-6 40 0 60c-6 6-2 16 6 18-4 10 12 18 26 8z"/><path d="M90 74c18-34 36-34 30-14 6 6 2 16-6 18 4 10-12 18-26 8z"/></g>`;
function friend(i, mood, wear) {
  if (i < 0) return guide(mood, wear);
  const [name, c, d, b, top, pat, shape, wing] = FRIENDS[i % FRIENDS.length], id = 'c' + ++uid, p = BODY[shape];
  const pattern = pat === 'belly' ? '' : pat === 'dots'
    ? `<g fill="${d}"><circle cx="28" cy="54" r="5"/><circle cx="92" cy="50" r="6"/><circle cx="97" cy="70" r="4"/><circle cx="24" cy="72" r="4"/></g>`
    : `<g stroke="${d}" stroke-width="6" stroke-linecap="round"><path d="M12 62h13M12 78h15M95 62h13M93 78h15"/></g>`;
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${name}"><ellipse cx="60" cy="112" rx="38" ry="5" fill="#000" opacity=".14"/>${worn(wear, 'back') || (wing ? wings(wing) : '')}${worn(wear, 'hat') && !/ears|round/.test(top) ? '' : TOP[top](c, d)}<path d="M36 104v8M84 104v8" stroke="${d}" stroke-width="15" stroke-linecap="round"/><path d="${p}" fill="${c}"/><clipPath id="${id}"><path d="${p}"/></clipPath><g clip-path="url(#${id})"><path d="M108 20c0 50-20 78-70 90h80z" fill="${d}" opacity=".55"/><ellipse cx="60" cy="101" rx="27" ry="19" fill="${b}"/>${pattern}<ellipse cx="42" cy="38" rx="13" ry="6" fill="#fff" opacity=".45" transform="rotate(-28 42 38)"/></g>${face(62, mood)}${worn(wear, 'neck')}${worn(wear, 'face')}${worn(wear, 'hat')}${worn(wear, 'hand')}</svg>`;
}
// 안내 친구 '노른이': 알껍데기 모자를 쓴 병아리
function guide(mood, wear) {
  return `<svg viewBox="0 0 120 120" role="img" aria-label="노른이"><ellipse cx="60" cy="112" rx="36" ry="5" fill="#000" opacity=".14"/>${worn(wear, 'back')}<path d="M46 104v7M74 104v7" stroke="#ef7d22" stroke-width="7" stroke-linecap="round"/><path d="M22 66C8 68 6 84 14 90c8-2 14-8 14-16zM98 66c14 2 16 18 8 24-8-2-14-8-14-16z" fill="#f2ab12"/><path d="${BODY[0]}" fill="#ffd035"/><path d="M96 54c10 30-8 54-46 53 26-6 42-22 46-53z" fill="#f2ab12" opacity=".7"/><ellipse cx="44" cy="62" rx="8" ry="9.5" fill="#fff"/><ellipse cx="76" cy="62" rx="8" ry="9.5" fill="#fff"/><circle cx="46" cy="63" r="5.5" fill="#2c2440"/><circle cx="74" cy="63" r="5.5" fill="#2c2440"/><circle cx="48" cy="60" r="2" fill="#fff"/><circle cx="76" cy="60" r="2" fill="#fff"/><path d="M50 74q10-7 20 0-10 ${mood === 'sad' ? 5 : 13}-20 0z" fill="#ef7d22"/><ellipse cx="34" cy="75" rx="6" ry="4" fill="#ff7f5e" opacity=".6"/><ellipse cx="86" cy="75" rx="6" ry="4" fill="#ff7f5e" opacity=".6"/>${worn(wear, 'neck')}${worn(wear, 'face')}${worn(wear, 'hat') || '<path d="M24 48C24 22 42 8 60 8s36 14 36 40l-9-7-9 8-9-8-9 8-9-8-9 8-9-8z" fill="#fff"/><path d="M78 14c12 8 18 20 18 34l-9-7-7 6c4-12 3-24-2-33z" fill="#dfe8f2"/><circle cx="46" cy="25" r="5" fill="#5cc4f5"/><circle cx="66" cy="19" r="4" fill="#ff8a8f"/>'}${worn(wear, 'hand')}</svg>`;
}

// 알. k: 0~1 깨진 정도, i: 안에 든 친구 번호(점무늬 색)
function egg(k, i, locked) {
  const id = 'e' + ++uid, f = FRIENDS[i % FRIENDS.length], c = locked ? '#dfe5ec' : '#fffaf0', d = locked ? '#c3ccd8' : '#f0dcbc', s = locked ? '#cbd3de' : f[1];
  const P = 'M60 8c24 0 42 34 42 60 0 26-18 42-42 42S18 94 18 68C18 42 36 8 60 8z';
  const cracks = ['M60 44l-7 9 9 7-6 9', 'M56 69l10 8-5 10', 'M62 60l14-4 5 9 12-3', 'M53 53l-13-3-5 9-12-1', 'M60 44l5-10-7-8 4-9'];
  return `<svg viewBox="0 0 120 120" aria-hidden="true"><ellipse cx="60" cy="112" rx="34" ry="5" fill="#000" opacity=".16"/><path d="${P}" fill="${c}"/><clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})"><g fill="${s}"><circle cx="36" cy="52" r="11"/><circle cx="82" cy="42" r="8"/><circle cx="66" cy="96" r="13"/><circle cx="94" cy="80" r="10"/><circle cx="28" cy="88" r="7"/><circle cx="58" cy="20" r="6"/></g><path d="M92 22c10 44-10 80-62 86h80V20z" fill="${d}" opacity=".6"/><ellipse cx="42" cy="32" rx="6" ry="13" fill="#fff" opacity=".8" transform="rotate(24 42 32)"/><g fill="none" stroke="#5a3a28" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">${cracks.slice(0, Math.ceil(k * cracks.length - 1e-9)).map(p => `<path d="${p}"/>`).join('')}</g></g></svg>`;
}
// 패션 아이템: [자리, 이름, 값(별), 그림]  — 번호가 저장되니 새 아이템은 맨 뒤에 추가하세요.
const SLOTS = { hat: '모자', face: '얼굴', neck: '목', back: '등', hand: '손' };
const ITEMS = [
  ['hat', '빨간 모자', 800, '<path d="M34 40C32 14 88 14 86 40z" fill="#ef4b45"/><path d="M58 40c10-8 38-8 46 0-2 5-10 5-18 4z" fill="#c22f2d"/><circle cx="60" cy="20" r="4" fill="#fff"/>'],
  ['hat', '파티 모자', 800, '<path d="M60-4L82 38q-22 8-44 0z" fill="#2f9df0"/><path d="M50 16l18 6M45 27l30 6" stroke="#ffe14d" stroke-width="5"/><circle cx="60" cy="-2" r="7" fill="#ff7f8e"/>'],
  ['hat', '밀짚모자', 1200, '<ellipse cx="60" cy="38" rx="46" ry="10" fill="#e9b64a"/><path d="M38 37C38 8 82 8 82 37q-22 6-44 0z" fill="#ffd673"/><path d="M38 31q22 8 44 0v7q-22 6-44 0z" fill="#e5483f"/>'],
  ['hat', '꽃 머리띠', 1200, '<path d="M28 44q32-26 64 0" stroke="#5bb032" stroke-width="5" fill="none"/><g fill="#ff8fb5"><circle cx="40" cy="32" r="8"/><circle cx="80" cy="32" r="8"/></g><circle cx="60" cy="27" r="9" fill="#ffe14d"/><g fill="#fff"><circle cx="40" cy="32" r="3"/><circle cx="80" cy="32" r="3"/><circle cx="60" cy="27" r="3.500"/></g>'],
  ['hat', '요리사 모자', 2000, '<path d="M38 24C22 20 28-2 44 2c6-12 26-12 32 0 16-4 22 18 6 22z" fill="#fff" stroke="#d3dbe6" stroke-width="2"/><path d="M38 20h44v20q-22 6-44 0z" fill="#fff" stroke="#d3dbe6" stroke-width="2"/>'],
  ['hat', '마법사 모자', 3000, '<path d="M66-6c8 2 14 8 16 14l-8-2 10 32H34z" fill="#5a3fc0"/><ellipse cx="60" cy="39" rx="42" ry="8" fill="#432c9c"/><path d="M38 32q22 8 45 0" stroke="#ffd23f" stroke-width="5" fill="none"/><path d="M60 10l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#ffe14d"/>'],
  ['hat', '황금 왕관', 5000, '<path d="M34 40L28 10l18 13L60 2l14 21 18-13-6 30q-26 6-52 0z" fill="#ffd23f" stroke="#d99a06" stroke-width="2.500" stroke-linejoin="round"/><circle cx="60" cy="31" r="5" fill="#ef4b6a"/><circle cx="44" cy="32" r="3.500" fill="#2f9df0"/><circle cx="76" cy="32" r="3.500" fill="#2f9df0"/>'],
  ['face', '동그란 안경', 800, '<g fill="#ffffff40" stroke="#4a3560" stroke-width="3.500"><circle cx="44" cy="62" r="13"/><circle cx="76" cy="62" r="13"/><path d="M57 61h6" /></g>'],
  ['face', '선글라스', 1500, '<path d="M28 54h64v6c0 16-26 16-29 2h-6c-3 14-29 14-29-2z" fill="#1f2436"/><path d="M36 58l8 0-6 8zM68 58l8 0-6 8z" fill="#6d7ba0"/>'],
  ['face', '별 안경', 2000, '<g fill="#ffe14d99" stroke="#e8890c" stroke-width="3" stroke-linejoin="round"><path d="M44 45l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z"/><path d="M76 45l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2z"/></g>'],
  ['face', '멋쟁이 수염', 1200, '<path d="M60 74c-5-5-12-3-14 1-2 4-8 4-11 1 1 9 18 12 25 4 7 8 24 5 25-4-3 3-9 3-11-1-2-4-9-6-14-1z" fill="#5a3522"/>'],
  ['face', '볼 하트', 800, '<g fill="#ff4f7b"><path d="M32 84c-14-9-6-19 0-12 6-7 14 3 0 12z"/><path d="M88 84c-14-9-6-19 0-12 6-7 14 3 0 12z"/></g>'],
  ['neck', '나비넥타이', 800, '<path d="M60 92L42 83v18zM60 92l18-9v18z" fill="#ef4b45"/><circle cx="60" cy="92" r="5" fill="#b82c2b"/>'],
  ['neck', '줄무늬 목도리', 1200, '<path d="M24 84q36 20 72 0l2 10q-38 20-76 0z" fill="#2f9df0"/><path d="M76 94l10-3 6 21-13 3z" fill="#1a76be"/><path d="M40 92l-2 10M56 95v10M72 94l2 10" stroke="#fff" stroke-width="5"/>'],
  ['neck', '금메달', 2000, '<path d="M40 82l20 14 20-14" stroke="#ef4b45" stroke-width="6" fill="none"/><circle cx="60" cy="101" r="11" fill="#ffd23f" stroke="#d99a06" stroke-width="2.500"/><path d="M60 94l2 5 5 0-4 3 2 5-5-3-5 3 2-5-4-3 5 0z" fill="#fff"/>'],
  ['neck', '방울 목걸이', 1000, '<path d="M26 85q34 18 68 0" stroke="#ff6f91" stroke-width="7" fill="none"/><circle cx="60" cy="99" r="8" fill="#ffd23f" stroke="#d99a06" stroke-width="2"/><path d="M53 99h14M60 101v5" stroke="#9a6a00" stroke-width="2.500"/>'],
  ['back', '빨간 망토', 2000, '<path d="M34 62C14 72 6 96 4 110q14-2 22 4h68q8-6 22-4c-2-14-10-38-30-48z" fill="#e5383b"/><path d="M34 62C24 72 20 96 26 114h68c6-18 2-42-8-52z" fill="#b3252a"/>'],
  ['back', '책가방', 1200, '<rect x="8" y="58" width="104" height="46" rx="16" fill="#ff9a3d"/><path d="M14 80h92" stroke="#d9701a" stroke-width="5"/>'],
  ['back', '나비 날개', 3000, '<g stroke="#7b3fc4" stroke-width="2.500"><path d="M34 72C18 28-10 36 2 60c4 8 14 12 28 14z" fill="#c48bff"/><path d="M34 76C8 72 0 92 10 102c10 6 24-8 26-22z" fill="#ff9ccb"/><path d="M86 72c16-44 44-36 32-12-4 8-14 12-28 14z" fill="#c48bff"/><path d="M86 76c26-4 34 16 24 26-10 6-24-8-26-22z" fill="#ff9ccb"/></g>'],
  ['back', '천사 날개', 4000, wings('#ffffff')],
  // 값이 0이면 모험에서만 얻는 보상
  ['hat', '탐험가 모자', 0, '<ellipse cx="60" cy="38" rx="42" ry="9" fill="#a87b45"/><path d="M36 36C34 12 48 6 60 11c12-5 26 1 24 25q-24 7-48 0z" fill="#c99a5e"/><path d="M36 30q24 7 48 0v6q-24 7-48 0z" fill="#5a3a1c"/><path d="M78 30C82 14 92 8 100 8c0 10-8 20-19 24z" fill="#4fae4a"/>'],
  ['neck', '조개 목걸이', 0, '<path d="M26 85q34 18 68 0" stroke="#2fa8a0" stroke-width="5" fill="none"/><path d="M48 98c0-12 24-12 24 0l-9 10h-6z" fill="#ffb3c7" stroke="#e0708f" stroke-width="2"/><path d="M60 90v17M53 92l5 15M67 92l-5 15" stroke="#e0708f" stroke-width="2"/>'],
  ['face', '해적 안대', 0, '<path d="M22 46L96 58" stroke="#2c2440" stroke-width="4"/><path d="M62 52l28 5c2 14-4 20-13 20S61 68 62 52z" fill="#2c2440"/><path d="M71 60l10 10M81 60L71 70" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'],
  ['back', '로켓 배낭', 0, '<g><path d="M6 60c0-16 8-22 13-24 5 2 13 8 13 24v36H6z" fill="#e9eef5"/><path d="M88 60c0-16 8-22 13-24 5 2 13 8 13 24v36H88z" fill="#e9eef5"/><path d="M6 60c0-16 8-22 13-24 5 2 13 8 13 24zM88 60c0-16 8-22 13-24 5 2 13 8 13 24z" fill="#e5483f"/><path d="M9 96h20l-10 20zM91 96h20l-10 20z" fill="#ffb52e"/></g>'],
  ['hat', '눈꽃 귀마개', 0, '<path d="M22 58C18 14 102 14 98 58" stroke="#2f9df0" stroke-width="7" fill="none"/><circle cx="21" cy="60" r="13" fill="#fff" stroke="#a9d5f0" stroke-width="3"/><circle cx="99" cy="60" r="13" fill="#fff" stroke="#a9d5f0" stroke-width="3"/><path d="M21 52v16M14 56l14 8M28 56l-14 8M99 52v16M92 56l14 8M106 56l-14 8" stroke="#4db8f2" stroke-width="2.500"/>'],
  ['back', '별빛 망토', 0, '<path d="M34 62C14 72 6 96 4 110q14-2 22 4h68q8-6 22-4c-2-14-10-38-30-48z" fill="#4a3fb8"/><path d="M34 62C24 72 20 96 26 114h68c6-18 2-42-8-52z" fill="#332a8f"/><g fill="#ffe14d"><circle cx="16" cy="98" r="3.500"/><circle cx="104" cy="98" r="3.500"/><circle cx="24" cy="82" r="2.500"/><circle cx="97" cy="82" r="2.500"/></g>'],
  // 두 번째로 늘린 아이템
  ['hat', '털모자', 1000, '<path d="M32 40C30 8 90 8 88 40z" fill="#36b0a0"/><path d="M42 18l6 14M60 12v20M78 18l-6 14" stroke="#8fe3d6" stroke-width="4"/><rect x="28" y="33" width="64" height="12" rx="6" fill="#fff"/><circle cx="60" cy="8" r="9" fill="#fff"/>'],
  ['hat', '큰 리본', 800, '<path d="M60 26L34 8c-6 8-6 26 0 34zM60 26l26-18c6 8 6 26 0 34z" fill="#ff5c93"/><path d="M60 26L42 20v12zM60 26l18-6v12z" fill="#d73a71"/><circle cx="60" cy="26" r="7" fill="#ff8fb5"/>'],
  ['hat', '고양이 귀 머리띠', 1500, '<path d="M26 48Q60 14 94 48" stroke="#3a3350" stroke-width="5" fill="none"/><path d="M30 38L30 6l24 20zM90 38V6L66 26z" fill="#3a3350"/><path d="M35 30V16l11 10zM85 30V16L74 26z" fill="#ff9bb0"/>'],
  ['hat', '산타 모자', 2000, '<path d="M34 38C36 8 66-6 96 14l4 14c-8-8-14-6-16 10z" fill="#e5383b"/><rect x="28" y="32" width="64" height="13" rx="6.500" fill="#fff"/><circle cx="101" cy="31" r="8" fill="#fff"/>'],
  ['hat', '헤드폰', 2500, '<path d="M22 60C16 10 104 10 98 60" stroke="#3a3350" stroke-width="8" fill="none"/><rect x="12" y="50" width="17" height="28" rx="8" fill="#8a5cf0"/><rect x="91" y="50" width="17" height="28" rx="8" fill="#8a5cf0"/>'],
  ['hat', '해적 모자', 3000, '<path d="M14 40C22 22 34 30 38 16 46 0 74 0 82 16c4 14 16 6 24 24q-46 12-92 0z" fill="#2c2440"/><path d="M14 40q46 12 92 0" stroke="#ffd23f" stroke-width="4" fill="none"/><circle cx="60" cy="20" r="8" fill="#fff"/><path d="M55 26h10v5H55z" fill="#fff"/><circle cx="57" cy="20" r="2" fill="#2c2440"/><circle cx="63" cy="20" r="2" fill="#2c2440"/>'],
  ['hat', '졸업 모자', 3500, '<path d="M38 26h44v14q-22 7-44 0z" fill="#1f2f5c"/><path d="M60 4l46 17-46 17-46-17z" fill="#2f468a"/><path d="M60 21l34 6v14" stroke="#ffd23f" stroke-width="3" fill="none"/><path d="M90 40h8l2 12H88z" fill="#ffd23f"/>'],
  ['hat', '우주 헬멧', 7000, '<circle cx="60" cy="58" r="47" fill="#bfe6ff" opacity=".35"/><circle cx="60" cy="58" r="47" fill="none" stroke="#e3eaf3" stroke-width="7"/><path d="M28 40q8-16 22-20" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M60 11V-2" stroke="#aeb9c8" stroke-width="4"/><circle cx="60" cy="-4" r="6" fill="#ff5a5f"/>'],
  ['face', '반창고', 600, '<g transform="rotate(-24 88 78)"><rect x="75" y="72" width="26" height="12" rx="6" fill="#f0b98a"/><rect x="83" y="72" width="10" height="12" fill="#ffe0c2"/></g>'],
  ['face', '빨간 코', 1000, '<circle cx="60" cy="71" r="9" fill="#ef3b45"/><circle cx="57" cy="68" r="3" fill="#ffb3b7"/>'],
  ['face', '물안경', 1200, '<path d="M20 58h80" stroke="#1a76be" stroke-width="6"/><rect x="28" y="48" width="29" height="27" rx="12" fill="#9fe0ff80" stroke="#ff8f3d" stroke-width="4"/><rect x="63" y="48" width="29" height="27" rx="12" fill="#9fe0ff80" stroke="#ff8f3d" stroke-width="4"/>'],
  ['face', '무지개 볼', 1500, '<g fill="none" stroke-width="4"><path d="M22 84a11 11 0 0 1 22 0M76 84a11 11 0 0 1 22 0" stroke="#ef4b5f"/><path d="M26 84a7 7 0 0 1 14 0M80 84a7 7 0 0 1 14 0" stroke="#ffc531"/><path d="M30 84a3 3 0 0 1 6 0M84 84a3 3 0 0 1 6 0" stroke="#2f9df0"/></g>'],
  ['face', '하트 안경', 2000, '<g fill="#ff5c9366" stroke="#e0316b" stroke-width="3.500" stroke-linejoin="round"><path d="M44 78C22 64 30 44 44 54c14-10 22 10 0 24z"/><path d="M76 78C54 64 62 44 76 54c14-10 22 10 0 24z"/></g>'],
  ['neck', '넥타이', 1000, '<path d="M54 86h12l-3 8 6 18-9 8-9-8 6-18z" fill="#2f63d6"/><path d="M53 104l13-8M54 112l14-9" stroke="#a9c5ff" stroke-width="3"/>'],
  ['neck', '꽃 목걸이', 1500, '<path d="M26 84q34 26 68 0" stroke="#5bb032" stroke-width="4" fill="none"/><g fill="#ff8fb5"><circle cx="30" cy="88" r="6"/><circle cx="60" cy="98" r="6"/><circle cx="90" cy="88" r="6"/></g><g fill="#ffc531"><circle cx="45" cy="95" r="6"/><circle cx="75" cy="95" r="6"/></g><g fill="#fff"><circle cx="30" cy="88" r="2"/><circle cx="45" cy="95" r="2"/><circle cx="60" cy="98" r="2"/><circle cx="75" cy="95" r="2"/><circle cx="90" cy="88" r="2"/></g>'],
  ['neck', '진주 목걸이', 2500, '<g fill="#fff" stroke="#c3cbdb" stroke-width="1.500"><circle cx="28" cy="86" r="5"/><circle cx="38" cy="91" r="5"/><circle cx="49" cy="95" r="5"/><circle cx="60" cy="97" r="6"/><circle cx="71" cy="95" r="5"/><circle cx="82" cy="91" r="5"/><circle cx="92" cy="86" r="5"/></g>'],
  ['neck', '별 목걸이', 3500, '<path d="M26 85q34 16 68 0" stroke="#d99a06" stroke-width="4" fill="none"/><path d="M60 88l4.500 9 10 1.500-7 7 1.500 10-9-4.500-9 4.500 1.500-10-7-7 10-1.500z" fill="#ffe14d" stroke="#d99a06" stroke-width="2" stroke-linejoin="round"/>'],
  ['back', '거북이 등딱지', 2500, '<ellipse cx="60" cy="78" rx="56" ry="40" fill="#3f9a4a"/><ellipse cx="60" cy="78" rx="56" ry="40" fill="none" stroke="#c9a15a" stroke-width="6"/><path d="M12 62l12 14-8 18M108 62L96 76l8 18" stroke="#27702f" stroke-width="4" fill="none"/>'],
  ['back', '요정 날개', 4500, '<g fill="#b9f5e6d0" stroke="#3fb89c" stroke-width="2.500"><path d="M36 74C26 30-2 18-4 44c-1 18 18 28 40 30z"/><path d="M36 78C12 78 2 96 14 104c10 6 22-8 24-22z"/><path d="M84 74c10-44 38-56 40-30 1 18-18 28-40 30z"/><path d="M84 78c24 0 34 18 22 26-10 6-22-8-24-22z"/></g><g fill="#fff"><circle cx="10" cy="46" r="3"/><circle cx="110" cy="46" r="3"/></g>'],
  ['back', '무지개 망토', 5500, '<path d="M34 62C14 72 6 96 4 112h112c-2-16-10-40-30-50z" fill="#ef4b5f"/><path d="M34 64C20 76 15 96 14 112h92c-1-16-6-36-20-48z" fill="#ffc531"/><path d="M34 66C26 78 23 96 23 112h74c0-16-3-34-11-46z" fill="#45a62b"/>'],
  ['back', '용 날개', 8000, '<g fill="#d43a2f" stroke="#7f1d17" stroke-width="2.500" stroke-linejoin="round"><path d="M36 78C26 48 14 30-8 26c4 12 2 20-2 30 8-2 12 2 14 12 8-4 12 0 14 10 6-4 12-2 18 0z"/><path d="M84 78c10-30 22-48 44-52-4 12-2 20 2 30-8-2-12 2-14 12-8-4-12 0-14 10-6-4-12-2-18 0z"/></g>'],
  ['hand', '아이스크림', 800, '<path d="M94 82h20l-10 28z" fill="#e0a050"/><circle cx="104" cy="76" r="12" fill="#ff9ccb"/><circle cx="104" cy="62" r="9" fill="#fff3d6"/><circle cx="104" cy="52" r="4" fill="#ef3b45"/>'],
  ['hand', '빨간 풍선', 1000, '<path d="M102 94Q108 72 106 50" stroke="#8492a6" stroke-width="2.500" fill="none"/><path d="M106 50C82 34 90 6 107 6s25 28-1 44z" fill="#ef4b5f"/><ellipse cx="99" cy="20" rx="4" ry="7" fill="#fff" opacity=".6"/>'],
  ['hand', '커다란 연필', 1200, '<g transform="rotate(16 104 76)"><rect x="97" y="46" width="14" height="50" fill="#ffc531"/><path d="M97 46l7-16 7 16z" fill="#ffe3c0"/><path d="M101 37l3-7 3 7z" fill="#2c2440"/><rect x="97" y="94" width="14" height="9" rx="3" fill="#ff8fb5"/></g>'],
  ['hand', '요술봉', 4000, '<path d="M98 100l8-42" stroke="#8a5cf0" stroke-width="5" stroke-linecap="round"/><path d="M107 32l5.500 11 12 2-8.500 8.500 2 12-11-5.500-11 5.500 2-12-8.500-8.500 12-2z" fill="#ffe14d" stroke="#d99a06" stroke-width="2.500" stroke-linejoin="round"/><g fill="#ff9ccb"><circle cx="88" cy="36" r="3"/><circle cx="125" cy="34" r="3"/></g>'],
  ['hand', '황금 트로피', 10000, '<g transform="translate(5 10)"><path d="M92 56H82c0 14 6 20 14 20M116 56h10c0 14-6 20-14 20" stroke="#d99a06" stroke-width="4" fill="none"/><path d="M90 50h28c0 22-4 32-14 32S90 72 90 50z" fill="#ffd23f"/><path d="M101 80h6v12h-6z" fill="#d99a06"/><rect x="92" y="91" width="24" height="10" rx="3" fill="#8a5a2b"/><path d="M104 55l2 5 5 .5-4 3 1 5-4-3-4 3 1-5-4-3 5-.5z" fill="#fff"/></g>']
];
// 진짜 선물권 그림
const ticketArt = k => { const [c, d, pic] = { wish: ['#ffd9e4', '#e0316b', '<path d="M100 74C62 48 78 24 100 40c22-16 38 8 0 34z" fill="#ff5c93"/>'], gift1: ['#d9f2d0', '#2d8a1c', '<rect x="78" y="42" width="44" height="32" rx="4" fill="#45a62b"/><path d="M72 32h56v13H72z" fill="#5fc244"/><path d="M95 32h10v42H95z" fill="#ffe14d"/><path d="M100 32c-18-2-18-18-6-15 5 1 6 9 6 15 0-6 1-14 6-15 12-3 12 13-6 15z" fill="none" stroke="#e0a30c" stroke-width="4"/>'], gift5: ['#ffe9a6', '#a86400', '<rect x="74" y="40" width="52" height="36" rx="4" fill="#8a3fc7"/><path d="M68 29h64v14H68z" fill="#a566d6"/><path d="M94 29h12v47H94z" fill="#ffe14d"/><path d="M100 29c-20-2-20-20-7-17 6 1 7 10 7 17 0-7 1-16 7-17 13-3 13 15-7 17z" fill="none" stroke="#e0a30c" stroke-width="4.500"/><path d="M52 34l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1zM148 54l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#e0a30c"/>'] }[k]; return `<svg viewBox="0 0 200 100" aria-hidden="true"><path d="M8 6h184v32a12 12 0 0 0 0 24v32H8V62a12 12 0 0 0 0-24z" fill="${c}" stroke="${d}" stroke-width="4" stroke-linejoin="round"/><path d="M38 12v76M162 12v76" stroke="${d}" stroke-width="3" stroke-dasharray="4 6"/>${pic}</svg>`; };
const itemArt = i => `<svg viewBox="${{ hat: '10 -12 100 60', face: '20 40 80 48', neck: '14 72 92 46', back: '-6 24 132 96', hand: '76 0 54 112' }[ITEMS[i][0]]}" aria-hidden="true">${ITEMS[i][3]}</svg>`;

// 몬스터 대결 상대: [이름, 색, 그늘, 눈 수, 뿔 색]
const MONSTERS = [['젤리 대장', '#8d6be8', '#6a48c4', 1, '#ffd23f'], ['바위 심술이', '#8b97a8', '#66738a', 2, '#5d4a3a'], ['늪지 투덜이', '#4fae7a', '#2f8757', 3, '#e4f58a'], ['번쩍 도깨비', '#ff8b3d', '#d8651a', 1, '#6b3fc4'], ['얼음 왕', '#64bfe6', '#3795bf', 2, '#ffffff'], ['그림자 장난꾼', '#5a4f86', '#3d3463', 3, '#ff7f8e']];
function monster(n, sad) {
  const [name, c, d, eyes, h] = MONSTERS[n % MONSTERS.length], X = [[60], [44, 76], [36, 60, 84]][eyes - 1], R0 = [17, 12, 10][eyes - 1];
  return `<svg viewBox="0 0 120 120" role="img" aria-label="${name}"><ellipse cx="60" cy="113" rx="44" ry="5" fill="#000" opacity=".16"/><path d="M30 34C20 26 16 14 20 4c12 4 20 12 24 22zM90 34c10-8 14-20 10-30-12 4-20 12-24 22z" fill="${h}"/><path d="M60 18c32 0 48 24 48 52v40l-12-9-12 9-12-9-12 9-12-9-12 9-12-9-12 9V70c0-28 16-52 48-52z" fill="${c}"/><path d="M92 30c12 10 16 24 16 40v40l-12-9-12 9c12-24 16-52 8-80z" fill="${d}"/>${X.map(x => `<circle cx="${x}" cy="54" r="${R0}" fill="#fff"/>${sad ? `<path d="M${x - 5} 49l10 10M${x + 5} 49l-10 10" stroke="#2c2440" stroke-width="4" stroke-linecap="round"/>` : `<circle cx="${x - 2}" cy="56" r="${R0 * .5}" fill="#2c2440"/>`}`).join('')}${sad ? '<path d="M46 88q14-12 28 0" stroke="#2c2440" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<path d="M36 78h48c0 14-10 20-24 20S36 92 36 78z" fill="#3a1733"/><path d="M44 78l6 9 6-9zM64 78l6 9 6-9z" fill="#fff"/>'}</svg>`;
}
const machine = `<svg viewBox="0 0 200 210" aria-hidden="true"><rect x="28" y="108" width="144" height="92" rx="18" fill="#e5483f"/><path d="M150 108h4a18 18 0 0 1 18 18v56a18 18 0 0 1-18 18h-14c12-24 16-58 10-92z" fill="#b8302c"/><circle cx="100" cy="70" r="66" fill="#d9f2ff"/><clipPath id="glass"><circle cx="100" cy="70" r="60"/></clipPath><g clip-path="url(#glass)">${[[58, 112, '#7ccf4e'], [92, 118, '#ffc531'], [126, 112, '#a566d6'], [150, 94, '#ff7f8e'], [48, 84, '#4dbdf0'], [78, 88, '#ff8f3d'], [110, 86, '#4ecb9b'], [134, 72, '#ffd83a'], [92, 62, '#ff9bb0']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="18" fill="#fff"/><path d="M${x - 18} ${y}a18 18 0 0 1 36 0z" fill="${c}"/>`).join('')}</g><ellipse cx="72" cy="34" rx="20" ry="10" fill="#fff" opacity=".8" transform="rotate(-35 72 34)"/><circle cx="72" cy="150" r="19" fill="#ffd23f"/><path d="M72 137v26" stroke="#b87a00" stroke-width="8" stroke-linecap="round"/><path d="M108 138h44v44h-44z" fill="#6d1a18"/><circle cx="130" cy="166" r="14" fill="#fff"/><path d="M116 166a14 14 0 0 1 28 0z" fill="#4dbdf0"/></svg>`;
const shell = `<svg viewBox="0 0 160 70" aria-hidden="true"><path d="M20 12l16 14 14-14 15 14 15-14 15 14 15-14 14 14 16-14c2 34-22 54-60 54S18 46 20 12z" fill="#fffaf0"/><path d="M140 12c2 34-22 54-60 54 30-8 44-24 47-42z" fill="#f0dcbc"/></svg>`;

const clockArt = (h, m) => {
  const t = (a, r) => [60 + r * Math.sin(a * Math.PI / 180), 60 - r * Math.cos(a * Math.PI / 180)].map(v => v.toFixed(1));
  const hand = (a, r, w, c) => { const [x, y] = t(a, r); return `<path d="M60 60L${x} ${y}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; };
  return `<svg class="clock" viewBox="0 0 120 120" role="img" aria-label="바늘이 있는 시계"><circle cx="60" cy="60" r="57" fill="#ff9a3d"/><circle cx="60" cy="60" r="50" fill="#fff"/>${[...Array(12)].map((_, i) => { const [x, y] = t((i + 1) * 30, 40); return `<text x="${x}" y="${+y + 4.5}" text-anchor="middle" font-size="13" font-weight="700" fill="#33304a">${i + 1}</text>`; }).join('')}${hand((h % 12) * 30 + m / 2, 21, 6, '#e0413c')}${hand(m * 6, 32, 4, '#2468c9')}<circle cx="60" cy="60" r="4" fill="#33304a"/></svg>`;
};
const dotsArt = n => `<svg class="dots" viewBox="0 0 210 86" role="img" aria-label="동그라미 그림">${[...Array(n)].map((_, i) => `<circle cx="${15 + i % 10 * 20}" cy="${22 + Math.floor(i / 10) * 40}" r="8.5" fill="${i < 10 ? '#ff7a59' : '#2f9df0'}"/>`).join('')}</svg>`;

const chest = open => `<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M14 48h92v38a8 8 0 0 1-8 8H22a8 8 0 0 1-8-8z" fill="#b8692c"/><path d="M92 48h14v38a8 8 0 0 1-8 8H84c6-12 9-28 8-46z" fill="#8f4c1b"/>${open ? '<path d="M20 40C22 14 98 14 100 40l-8 8H28z" fill="#6b3512"/><path d="M34 46l8-14 9 9 9-16 9 16 9-9 8 14z" fill="#ffd23f"/>' : '<path d="M14 48C14 10 106 10 106 48z" fill="#d9843f"/>'}<path d="M12 45h96v10H12z" fill="#ffc531"/><rect x="49" y="42" width="22" height="24" rx="5" fill="#ffe28a" stroke="#d99a06" stroke-width="3"/><path d="M60 51v7" stroke="#7a4a00" stroke-width="5" stroke-linecap="round"/></svg>`;
const ICON = {
  pass: '<path d="M3 9h26v5a3 3 0 0 0 0 6v5H3v-5a3 3 0 0 0 0-6z" fill="#8a5cf0"/><path d="M16 11l1.800 3.800 4.200.5-3.100 2.900.8 4.100-3.700-2-3.700 2 .8-4.100-3.100-2.900 4.200-.5z" fill="#ffd23f"/>',
  gear: '<path d="M13.500 2h5l.8 4 2.600 1.100L25.300 5l3.500 3.500-2.200 3.400 1.100 2.600 4 .8v5l-4 .8-1.100 2.600 2.200 3.400-3.500 3.500-3.400-2.200-2.600 1.100-.8 2.500h-5l-.8-2.500-2.600-1.100-3.400 2.200-3.500-3.500 2.200-3.400-1.100-2.600-4-.8v-5l4-.8 1.100-2.600L3.200 8.500 6.700 5l3.400 2.100L12.700 6z" fill="#7d8ca3"/><circle cx="16" cy="17" r="5" fill="#fff"/>',
  music: '<path d="M12 24V7l14-3v17" stroke="#8a5cf0" stroke-width="3.500" fill="none" stroke-linejoin="round"/><circle cx="8.500" cy="24.500" r="4.500" fill="#8a5cf0"/><circle cx="22.500" cy="21.500" r="4.500" fill="#8a5cf0"/>',
  speaker: '<path d="M4 12h5l8-7v22l-8-7H4z" fill="#1479d6"/><path d="M21 11q4 5 0 10M25 7q7 9 0 18" stroke="#1479d6" stroke-width="3" fill="none" stroke-linecap="round"/>',
  mission: '<rect x="5" y="4" width="22" height="26" rx="4" fill="#ffc531"/><rect x="8" y="8" width="16" height="19" rx="2" fill="#fff"/><rect x="11" y="1.500" width="10" height="6" rx="2" fill="#8a5a2b"/><path d="M11 14l2 2 3-4M11 21l2 2 3-4" stroke="#45a62b" stroke-width="2.200" fill="none"/><path d="M18.500 14.500h3.500M18.500 21.500h3.500" stroke="#8492a6" stroke-width="2.200"/>',
  shop: '<circle cx="16" cy="12" r="10" fill="#d9f2ff" stroke="#4db8f2" stroke-width="2"/><circle cx="12" cy="15" r="4" fill="#ff7f8e"/><circle cx="20" cy="15" r="4" fill="#ffc531"/><rect x="6" y="19" width="20" height="11" rx="3" fill="#e5483f"/><circle cx="16" cy="24.500" r="3" fill="#ffe14d"/>',
  lock: '<path d="M9 15v-4a7 7 0 0 1 14 0v4" stroke="#66738a" stroke-width="4" fill="none"/><rect x="5" y="14" width="22" height="16" rx="4" fill="#ffc531"/><path d="M16 20v5" stroke="#7a4a00" stroke-width="4" stroke-linecap="round"/>',
  sign: '<path d="M16 4v27" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M6 6h16l6 5-6 5H6z" fill="#ff9a3d"/><path d="M26 17H11l-5 4 5 4h15z" fill="#4db8f2"/>',
  heart: '<path d="M16 28C-4 15 6 1 16 10 26 1 36 15 16 28z" fill="#ef4b5f"/>',
  bulb: '<path d="M16 2a10 10 0 0 0-6 18c1 1 2 2 2 4h8c0-2 1-3 2-4A10 10 0 0 0 16 2z" fill="#ffd23f"/><path d="M12 26h8v2a3 3 0 0 1-3 3h-2a3 3 0 0 1-3-3z" fill="#8492a6"/>',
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
