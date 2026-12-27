{
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rich = s => esc(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>');
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───────── 저장: 이 기기(localStorage)가 먼저, 가족 코드가 있으면 서버(Neon)에도 ───────── */
const KEY = 'todayegg:v1';
const fresh = () => ({ v: 1, at: 0, name: '', grade: 0, sound: true, hatched: 0, shard: 0, buddy: -1, right: 0, seen: {}, stat: {}, log: {}, wrong: [], best: 0, daily: null, pts: 0, own: {}, items: [], wear: {}, pity: 0, boss: 0, today: null, quest: 0, att: 0, skill: {}, need: {}, done: [], tickets: [], stage: 0, free: 0, mon: { m: '', n: 0, got: 0 }, dun: { d: '', n: 0 }, tower: { d: '', f: 0, over: 0, help: 0, best: 0, q: null }, abc: { g: 0, s: 1, n: 0 } });
let S = fresh();
try { const j = localStorage.getItem(KEY); if (j) { if (!localStorage.getItem(KEY + ':before-v2')) localStorage.setItem(KEY + ':before-v2', j); /* 문제은행을 바꾸기 전 기록을 한 번 남겨 둔다 */ S = cleanSave(JSON.parse(j)); } } catch { }
let cloud = null, busy = false, dirty = false;
function save() {
  S.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { }
  push(); later();
}

// 가족 코드 연결: { code, kid }. 기록과 따로 이 기기에만 둡니다.
const FKEY = 'todayegg:family', online = !window.claude?.use;
let fam = null, state = 'wait', timer = 0, sending = false;
try { fam = JSON.parse(localStorage.getItem(FKEY)); } catch { }
const setFam = f => { fam = f; try { f ? localStorage.setItem(FKEY, JSON.stringify(f)) : localStorage.removeItem(FKEY); } catch { } };
const newKid = () => [...crypto.getRandomValues(new Uint8Array(8))].map(b => b.toString(16).padStart(2, '0')).join('');
const playing = () => ses && !ses.over || !!game;
async function api(op, data) {
  let r;
  try { r = await fetch('api/family', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ op, ...data }), signal: AbortSignal.timeout(15000) }); } catch { throw Error('offline'); }
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.ok) throw Error(j.error || 'server');
  return j;
}
const WHY = { offline: '인터넷 연결을 확인해 주세요.', 'no-family': '맞는 가족 코드를 찾지 못했어요. 글자를 다시 확인해 주세요.', busy: '너무 여러 번 시도했어요. 한 시간 뒤에 다시 해 주세요.', 'too-many-kids': '한 가족 코드에는 10명까지 넣을 수 있어요.', 'no-database': '아직 저장 서버가 연결되지 않았어요.' };
const why = e => WHY[e.message] || '저장 서버에 문제가 있어요. 잠시 뒤에 다시 해 주세요.';
const later = (ms = 1500) => { if (fam && online) { state = state === 'ok' ? 'wait' : state; clearTimeout(timer); timer = setTimeout(sync, ms); } };
async function sync() {
  if (!fam || !online || !S.grade) return;
  if (sending) return later();
  sending = true; const at = S.at, f = fam;
  try {
    const { newer } = await api('save', { code: f.code, kid: f.kid, save: S });
    if (fam !== f) return;
    // 다른 휴대폰에서 더 많이 했으면 그 기록을 가져옵니다. 문제를 푸는 중이면 다음번에.
    if (newer && !playing() && !setup && S.at === at) { adopt(newer); show(); }
    state = S.at === at ? 'ok' : 'wait'; if (state === 'wait') later();
  } catch (e) { state = e.message; }
  finally { sending = false; const el = $('#sync'); if (el) el.textContent = syncText(); }
}
const adopt = save => { S = cleanSave(save); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const syncText = () => state === 'ok' ? '모두 저장했어요.' : state === 'wait' ? '저장하고 있어요…' : why(Error(state)) + ' 기록은 이 휴대폰에 안전하게 있어요.';
const dash = c => c.slice(0, 4) + '-' + c.slice(4);
async function push() {
  dirty = true;
  if (!cloud || busy) return;
  busy = true;
  try { while (dirty) { dirty = false; await cloud.set({ at: S.at, json: JSON.stringify(S) }); await new Promise(r => setTimeout(r, 1500)); } } catch { }
  busy = false;
}
async function connect() {
  if (!window.claude?.use) return;
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    const id = user && await user.id();
    if (!db || !id) return;
    const doc = db.doc(`data/users/${id}/main`), snap = await doc.get();
    if (snap.metadata?.fromCache) return;
    while (ses && !ses.over || game) await new Promise(r => setTimeout(r, 1000)); // 푸는 중에는 기다린다
    if (snap.exists) {
      const far = JSON.parse(snap.data().json);
      // 다른 기기의 기록이 더 많거나 더 최근이면 그것을 씁니다.
      if (far.hatched > S.hatched || far.hatched === S.hatched && (far.right > S.right || far.right === S.right && far.at > S.at)) {
        S = cleanSave(far);
        try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { }
        if (!ses && !game) show();
      }
    }
    cloud = doc;
    if (S.grade) push();
  } catch { }
}
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
// 문제를 본 횟수는 짧은 번호로 저장합니다.
const seenOf = () => new Proxy(S.seen, { get: (t, id) => t[seenKey(String(id))] });
const seenKey = id => OLDKEY[id] || hash(id); // 예전 문제은행에서 푼 기록도 이어진다

/* ───────── 날짜 ───────── */
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ago = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return day(d); };
const DAILY = 5, STAGES = 20, PASS = 7; // 하루에 모을 수 있는 알 조각, 한 여행의 단계 수, 다음 단계로 가는 데 필요한 '한 번에 정답' 수
const eggs = () => S.log[day()]?.done || 0; // 오늘 모은 알 조각
const SHARDS = 5; // 알 하나를 깨는 데 필요한 조각 수. S.shard = 지금 모은 조각
const doneToday = () => !!S.log[day()]?.done;
function streak() { let n = 0, i = doneToday() ? 0 : 1; while (S.log[ago(i)]?.done) { n++; i++; } return n; }
// 오늘 한 일을 세고 미션을 정한다
function today() {
  if (S.today?.d !== day()) S.today = { d: day(), c: {}, list: pickMissions(S.grade, S.wrong.length, Object.keys(S.need).length), got: [], box: 0, att: 0 };
  return S.today;
}
const bump = (k, n = 1) => { const c = today().c; c[k] = (c[k] || 0) + n; }, best = (k, n) => { const c = today().c; c[k] = Math.max(c[k] || 0, n); };
const ready = m => !today().got.includes(m) && (today().c[MISSIONS[m][1]] || 0) >= MISSIONS[m][2];
// 한 달 출석, 요일 던전, 도전탑의 오늘 상태
const month = () => S.mon.m === day().slice(0, 7) ? S.mon : S.mon = { m: day().slice(0, 7), n: 0, got: 0 };
const monthReady = () => month().got < MONTHLY.length && month().n >= MONTHLY[month().got][0];
const rooms = () => S.dun.d === day() ? S.dun.n : 0;
const tower = () => S.tower.d === day() ? S.tower : S.tower = { d: day(), f: 0, over: 0, help: helpOf(S.buddy), best: S.tower.best, q: null };
const gift = () => !today().att || monthReady() || today().list.some(ready) || !today().box && today().got.length >= today().list.length;

// 더 공부할 것: S.need['과목|학년|주제'] = 앞으로 맞혀야 할 횟수. 틀리면 생기고, 힌트 없이 맞히면 줄고, 0이 되면 완료
const needKey = q => q.tp && q.lv ? `${q.s}|${Math.ceil(q.lv / 3)}|${q.tp}` : null;
function studyMark(q, ok, helped) {
  const k = needKey(q); if (!k) return '';
  if (!ok) { const n = S.need[k]; delete S.need[k]; S.need[k] = n ? Math.min(5, n + 1) : 3; const all = Object.keys(S.need); if (all.length > 30) delete S.need[all[0]]; return ''; }
  if (!S.need[k] || helped) return '';
  if (--S.need[k]) return '';
  delete S.need[k]; S.done = [[k, day()], ...S.done.filter(d => d[0] !== k)].slice(0, 30); return q.tp;
}

// 과목별 난이도: S.skill[과목] = [단계, 점수]. 점수가 40이면 한 단계 위로, -8이면 한 단계 아래로
const UP = 40;
const skill = s => S.skill[s] ||= [baseLv(s, S.grade), 0], lvOf = s => skill(s)[0];
// 오늘의 알 난이도: 세 단계마다 한 칸씩 어려워지고, 연습으로 더 오른 과목은 그 실력에 맞춘다
const stageLv = s => { const b = baseLv(s, S.grade), k = lvOf(s), up = Math.floor(S.stage / 3); return clampLv(s, k < b ? k + up : Math.max(k, b + up)); };
function train(q, ok, helped) {
  const k = skill(q.s), was = k[0];
  if (ok) k[1] += helped ? 1 : 2; else if (!q.up) k[1] -= 2; // 도전 문제는 틀려도 괜찮다
  if (k[1] >= UP) { k[0] = clampLv(q.s, was + 1); k[1] = k[0] > was ? 0 : UP; } else if (k[1] <= -8) { k[0] = clampLv(q.s, was - 1); k[1] = k[0] < was ? 20 : 0; }
  return k[0] > was;
}
const lv = i => i < 0 ? 1 : S.own[i] || 1, pal = mood => friend(S.buddy, mood, S.wear), nameOf = i => i < 0 ? '노른이' : FRIENDS[i][0], nOwn = () => Object.keys(S.own).length;
const stars = n => `<span class="st">${icon('star')}${comma(n)}</span>`, badge = i => { const [n, c, b] = GRADES[gradeOf(i)]; return `<span class="gr" style="color:${c};background:${b}">${n}</span>`; };
const count = right => { const l = S.log[day()] ||= { n: 0, ok: 0 }; l.n++; bump('n'); if (right) { l.ok++; S.right++; } };

/* ───────── 소리 ───────── */
loadSound(S.sound !== false);
// 지금 화면에 어울리는 배경음악 (sound.js가 물어본다)
scene = () => game ? 'cloud' : ses && !ses.over ? ses.mon !== undefined || ses.kind === 'tower' ? 'battle' : 'quiz' : 'home';
const canSpeak = 'speechSynthesis' in window;
let talking = null;
function speak(q) {
  try {
    speechSynthesis.cancel();
    const t = q.s === 'eng' && q.en || sayText(q.q);
    const u = new SpeechSynthesisUtterance(t); u.lang = q.s === 'eng' && q.en ? 'en-US' : 'ko-KR'; u.rate = q.en && S.grade < 3 ? .76 : .9; hush(12000); u.onend = u.onerror = () => { if (talking === u) hush(0); }; talking = u; speechSynthesis.speak(u);
  } catch { }
}

/* ───────── 화면 틀 ───────── */
const TABS = { home: '학습 길', mission: '미션', play: '놀이터', friends: '친구들', log: '기록' };
const VIEWS = { home, quest, mission, dungeon, tower: towerView, abc, play, friends, shop, log, note, set: settings }, PARENT = { quest: 'home', shop: 'friends', note: 'log', dungeon: 'mission', tower: 'mission', abc: 'play' };
const SEG = { home: [['home', '오늘의 알'], ['quest', '모험']], mission: [['mission', '미션'], ['dungeon', '요일 던전'], ['tower', '도전탑']], friends: [['friends', '내 친구'], ['shop', '상점']], log: [['log', '나의 기록'], ['note', '오답 노트']] };
let ses = null, game = null, setup = false;
const tab = () => { const h = location.hash.slice(1); return VIEWS[h] ? h : 'home'; };
const btn = (act, text, cls = '', more = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${text}</button>`;

function show() {
  stopGame(); ses = null;
  if (!S.grade || setup || !nOwn()) return hello();
  const t = tab(), top = PARENT[t] || t;
  app.innerHTML = `<header class="top"><div class="wrap"><button class="chip" data-act="setup" aria-label="학년 바꾸기">${S.grade}학년</button><span class="chip" aria-label="연속 ${streak()}일">${icon('flame')}${streak()}</span><span class="chip" aria-label="별 ${S.pts}개">${icon('star')}<span id="pts">${comma(S.pts)}</span></span><button class="gear" data-tab="set" aria-label="설정" ${t === 'set' ? 'aria-current="page"' : ''}>${icon('gear')}</button></div></header>
  ${SEG[top] ? `<div class="seg"><div class="wrap">${SEG[top].map(([k, v]) => `<button data-tab="${k}" ${k === t ? 'aria-current="page"' : ''}>${v}</button>`).join('')}</div></div>` : ''}
  <main class="view">${VIEWS[t]()}</main>
  <nav class="tabs"><div class="wrap">${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" ${k === top ? 'aria-current="page"' : ''}>${icon(k)}${v}${k === 'mission' && gift() ? '<i class="dot"></i>' : ''}</button>`).join('')}</div></nav>`;
  if (t === 'home') { const v = $('.view'), n = $('.now') || $('.next'); if (n) v.scrollTop += n.getBoundingClientRect().top - v.getBoundingClientRect().top - v.clientHeight * .42; }
}

function hello() {
  const g = S.grade, first = !nOwn();
  app.innerHTML = `<main class="hello"><header><div class="wrap">${guide()}<div><h1>오늘의 알</h1><p><b>매일 10문제,<br>알에서 새 친구가 태어나요!</b></p></div></div></header>
  <section class="wrap stack"><h2>몇 학년인가요?</h2><div class="grades">${[1, 2, 3, 4, 5, 6].map(n => btn('grade', n + '학년', 'line', `data-g="${n}" aria-pressed="${n === g}"`)).join('')}</div>
  <div><label for="name">별명 (안 써도 돼요)</label><input type="text" id="name" maxlength="10" autocomplete="off" value="${esc(S.name)}"></div>
  ${first ? `<div><h2>첫 짝꿍을 골라요</h2><p class="small">짝꿍마다 문제를 풀 때 도와주는 방법이 달라요.</p></div><div class="starters">${STARTERS.map(i => `<button data-act="starter" data-i="${i}" aria-pressed="false">${friend(i)}<b>${FRIENDS[i][0]}</b><span>${abilityOf(i).name}</span></button>`).join('')}</div>` : ''}
  ${btn('begin', g && setup ? '저장하기' : '시작하기', '', g && !first ? '' : 'disabled')}${online && !g ? btn('code', '다른 휴대폰에서 이어하기', 'line') : ''}</section></main>`;
}

/* ───────── 학습 길 ───────── */
function home() {
  const trip = Math.floor(S.stage / STAGES), at = S.stage % STAGES, full = eggs() >= DAILY, N = STAGES / LANDS.length;
  const X = [0, 84, 0, -84], Y = i => 142 + i * 132, H = Y(N - 1) + 112;
  const d = S.daily?.date === day() ? S.daily : null, solved = d ? d.solved : 0;
  const bar = `<div class="today"><div class="wrap"><b>알 조각 ${S.shard}/${SHARDS}</b><span aria-label="오늘 ${DAILY}개 중 ${eggs()}개 모음"><small>오늘 ${eggs()}/${DAILY}</small>${[...Array(SHARDS)].map((_, i) => `<i class="${i < S.shard ? 'on' : ''}">${shard(i < S.shard)}</i>`).join('')}</span></div></div>`;
  return bar + LANDS.map(([name, l, , dk, deco], c) => {
    const nodes = X.map((x, i) => {
      const k = c * N + i, pos = `margin-left:calc(var(--h) + ${x}px);top:${Y(i)}px`;
      if (k < at) return `<div class="node done" style="--h:-44px;${pos}" aria-label="${k + 1}단계 통과"><b>${k + 1}</b></div>`;
      if (k === at && !full) return `<button class="node now" style="--h:-61px;--p:${solved * 10};${pos}" data-act="daily" aria-label="${k + 1}단계, 10문제 중 ${solved}문제 풀었어요"><span class="call">${solved ? `이어서 하기 ${solved}/10` : S.shard === SHARDS - 1 ? '알 깨기!' : `${k + 1}단계 조각 찾기!`}</span>${egg((S.shard + solved / 10) / SHARDS, S.hatched % 30)}</button>`;
      return `<div class="node lock ${k === at ? 'next' : ''}" style="--h:-37px;${pos}">${k === at ? '<span class="call">내일 만나요!</span>' : ''}<b>${k + 1}</b></div>`;
    }).join('');
    let road = `M190 ${c ? -90 : Y(0)}`; if (c) road += `C110 -60 190 0 190 ${Y(0)}`;
    for (let i = 0; i < N - 1; i++) { const m = (Y(i) + Y(i + 1)) / 2; road += `C${190 + X[i]} ${m} ${190 + X[i + 1]} ${m} ${190 + X[i + 1]} ${Y(i + 1)}`; }
    if (c < LANDS.length - 1) road += `C106 ${Y(N - 1) + 60} 110 ${H - 20} 150 ${H + 80}`;
    const spots = [[44, 76], [334, 96], [70, 290], [62, 400], [322, 470], [336, 590]], i = at % N;
    return `<section class="land" style="--l:${l};--d:${dk}"><div class="sign"><p>${c * N + 1}~${c * N + N}단계</p><h2>${name}</h2></div><svg width="380" height="${H}" viewBox="0 0 380 ${H}" style="overflow:visible" aria-hidden="true"><path d="${road}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="30" stroke-linecap="round"/><path d="${road}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 20" stroke-linecap="round"/>${spots.map(([x, y], k) => deco(x, y, k)).join('')}</svg><div class="path" style="height:${H}px">${nodes}${c === Math.floor(at / N) ? `<div class="buddy" style="margin-left:${-42 + [-112, -90, 100, 98][i]}px;top:${Y(i)}px">${pal()}</div>` : ''}</div></section>`;
  }).join('') + (trip ? `<p class="wrap pad small">${trip}번 여행을 마치고 더 어려운 길을 걷고 있어요.</p>` : '');
}

/* ───────── 놀이터 ───────── */
const hills = '<svg class="back" viewBox="0 0 400 196" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="352" cy="38" r="24" fill="#ffe14d"/><g fill="#fff"><path d="M180 88h84a16 16 0 0 0-4-32 24 24 0 0 0-46-6 20 20 0 0 0-34 38z"/><path d="M288 160h104a19 19 0 0 0-6-37 28 28 0 0 0-54-6 24 24 0 0 0-44 43z"/></g><path d="M0 170q90-46 190-8t210 6v40H0z" fill="#7cc744"/><path d="M0 186q120-26 400 0v20H0z" fill="#5cab2b"/></svg>';
function play() {
  const subs = subjectsOf(S.grade), n = S.wrong.length;
  return `<div class="wrap pad stack"><button class="tile game" data-act="game">${hills}<div><h2>구름 계단</h2><p>높이 오를수록 어려워져요<br>최고 기록 ${S.best}층</p></div><div class="pal">${pal()}</div></button>
  <button class="tile boss" data-act="boss"><div><h2>몬스터 대결</h2><p>${S.boss + 1}번째 상대<br>${MONSTERS[S.boss % MONSTERS.length][0]}</p></div>${monster(S.boss)}</button>
  ${n ? `<button class="tile wrongs" data-act="wrong">${guide()}<div><h2>다시 풀기 ${n}문제</h2><p>틀렸던 문제를 맞히면 여기서 사라져요</p></div></button>` : ''}
  <button class="tile picq" data-act="pics"><div><h2>그림 문제</h2><p>그림을 보고 푸는 문제 10개</p></div>${picArt({ k: 'pie', v: [3, 4] })}</button>
  ${S.grade < 3 ? `<button class="tile abc" data-tab="abc"><div><h2>영어 첫걸음</h2><p>카드로 배우고 다섯 문제씩 풀어요</p></div><b>Aa</b></button>` : ''}
  <div><h2>과목 골라 풀기</h2><p class="small">많이 맞힐수록 단계가 오르고 문제가 어려워져요.</p></div><div class="subs">${subs.map((s, i) => `<button class="tile ${i === subs.length - 1 && subs.length % 2 ? 'wide' : ''}" style="--b:var(--${s});--s:var(--${s}2)" data-act="practice" data-s="${s}">${subArt(s)}<b>${SUBJ[s]}<small>${lvOf(s)}단계</small><span class="mini"><i style="width:${Math.max(4, skill(s)[1] / UP * 100)}%"></i></span></b></button>`).join('')}</div><button class="tile endless" data-act="endless"><div><h2>끝없는 수학 연습</h2><p>숫자가 매번 바뀌는 계산 문제</p></div>${subArt('math')}</button></div>`;
}
// 영어 첫걸음: 1학년 6단계, 2학년 4단계. 다섯 문제 중 네 개 이상을 두 번 이어서 맞히면 다음 단계를 추천
const abcNow = () => S.abc.g === S.grade ? S.abc : S.abc = { g: S.grade, s: 1, n: 0 };
function abc() {
  if (S.grade > 2) return play();
  const a = abcNow();
  return `<div class="wrap pad stack"><h1>영어 첫걸음</h1><p>다섯 문제 중 4개 이상을 두 번 이어서 맞히면 다음 단계로 가요. 다른 단계를 골라도 괜찮아요.</p>${ABC[S.grade].map((name, i) => `<div class="box abcs ${i + 1 === a.s ? 'cur' : ''}"><p><b>${i + 1}. ${name}</b>${i + 1 < a.s ? `<span class="ok2">${icon('check')} 통과</span>` : i + 1 === a.s ? `<span>추천 단계${a.n ? ' · 한 번 더 성공하면 통과!' : ''}</span>` : ''}</p><div class="row">${btn('cards', '카드로 배우기', 'line', `data-i="${i + 1}"`)}${btn('abcgo', '문제 풀기', i + 1 === a.s ? 'gold' : '', `data-i="${i + 1}"`)}</div></div>`).join('')}</div>`;
}
let deck = null;
function drawCard() {
  const { L, i, st } = deck, [big, sub, say] = L[i], w = WORD.find(x => x[1] === big), last = i === L.length - 1;
  modal(`<div class="abccard"><p class="small">${i + 1} / ${L.length}</p>${w ? picArt({ k: 'emo', v: [w[0]] }) : ''}<h2>${esc(big)}</h2><p>${esc(sub)}</p>${canSpeak ? `<button class="spk" data-act="saycard" aria-label="듣기">${icon('sound')}</button>` : ''}</div>${last ? btn('abcgo', '이제 문제 풀기', 'gold', `data-i="${st}"`) : btn('nextcard', '다음 카드')}${btn('stay', '그만 보기', 'line')}`);
}

/* ───────── 미션: 출석, 오늘의 미션, 보물 상자 ───────── */
function mission() {
  const t = today(), at = (S.att - (t.att ? 1 : 0)) % 7, left = t.list.length - t.got.length;
  return `<div class="wrap pad stack"><section class="stamps"><h2>출석 도장</h2><div>${STAMPS.map((n, i) => { const on = i < at || i === at && t.att; return `<span class="${on ? 'on' : i === at ? 'cur' : ''}">${on ? icon('check') : i === 6 ? chest(false) : icon('star')}<b>${n}</b></span>`; }).join('')}</div>${btn('stamp', t.att ? '내일 또 만나요!' : `오늘 도장 찍기 ${stars('+' + STAMPS[at])}`, 'gold', t.att ? 'disabled' : '')}<p>며칠 쉬어도 도장은 사라지지 않아요.</p></section>
  <div class="box month"><h2>${+month().m.slice(5)}월 출석 ${month().n}일</h2><div>${MONTHLY.map(([n, k], i) => `<span class="${i < month().got ? 'on' : ''}">${i < month().got ? icon('check') : icon('pass')}<b>${n}일</b>뽑기권 ${k}장</span>`).join('')}</div>${monthReady() ? btn('monthly', `${MONTHLY[month().got][0]}일 출석 선물 받기`, 'gold') : ''}</div>
  <h1>오늘의 미션</h1><div class="box quests">${t.list.map(m => { const [name, k, goal, pts, to] = MISSIONS[m], n = Math.min(goal, t.c[k] || 0), got = t.got.includes(m); return `<div><p><b>${name}</b><span class="mini"><i style="width:${n / goal * 100}%"></i></span><span class="small">${n} / ${goal}</span></p>${got ? `<span class="ok">${icon('check')}</span>` : ready(m) ? btn('claim', stars(pts), 'gold', `data-m="${m}" aria-label="별 ${pts}개 받기"`) : `<button class="btn line" data-tab="${to}">하러 가기</button>`}</div>`; }).join('')}</div>
  <section class="treasure"><div>${chest(!!t.box)}</div><div><h2>오늘의 보물 상자</h2><p>${t.box ? '오늘의 미션을 모두 마쳤어요. 최고예요!' : left ? `미션 ${left}개를 더 마치면 열려요.` : '열 수 있어요!'}</p>${t.box ? '' : btn('box', `열기 ${stars('+100')}`, 'gold', left ? 'disabled' : '')}</div></section>
  <p class="small">미션은 날마다 새로 바뀌어요.</p></div>`;
}

/* ───────── 모험 ───────── */
// 요일 던전: 하루에 방 세 개, 깨면 다음 방이 열린다
const subName = s => s === 'mix' ? '모든 과목' : SUBJ[s];
function dungeon() {
  const w = new Date().getDay(), s = dungeonOf(S.grade, w), n = rooms(), x = s === 'mix' ? 2 : 1;
  return `<div class="wrap pad stack"><div class="week">${[1, 2, 3, 4, 5, 6, 0].map(i => { const k = dungeonOf(S.grade, i); return `<span ${i === w ? 'class="cur" aria-current="date"' : ''}><b>${DAYS[i]}</b>${k === 'mix' ? '섞기' : k === 'int' ? '통합' : SUBJ[k]}</span>`; }).join('')}</div>
  <section class="dun"><div class="top2"><div><p>${DAYS[w]}요일 던전</p><h1>${subName(s)}</h1><p>${n > 2 ? '오늘 던전을 모두 깼어요! 내일은 다른 던전이 열려요.' : `하트 3개로 8문제를 맞히면 방을 깨요.${x > 1 ? ' 주말에는 뽑기권이 두 배!' : ''}`}</p></div>${monster(w, n > 2)}</div>
  ${ROOMS.map(([name, say, , pts, k], i) => `<div class="room ${i > n ? 'shut' : ''}"><p><b>${name}</b>${say}<span>${stars('+' + pts)}${k ? ` ${icon('pass')} 뽑기권 ${k * x}장` : ''}</span></p>${i < n ? `<span class="ok">${icon('check')}</span>` : i === n ? btn('dun', '들어가기', 'gold') : `<span class="ok">${icon('lock')}</span>`}</div>`).join('')}</section>
  <p class="small">지더라도 오늘 안에 몇 번이든 다시 들어갈 수 있어요. 문제는 들어갈 때마다 바뀌어요.</p></div>`;
}
// 도전탑: 하루 한 번, 틀릴 때까지
function towerView() {
  const t = tower(), at = t.f + 1;
  return `<div class="wrap pad stack"><section class="tw"><h1>도전탑</h1><p>${t.over ? `오늘은 <b>${t.f}층</b>까지 올랐어요. 내일 새로운 문제로 다시 도전해요!` : '한 층에 한 문제! 오를 때마다 확확 어려워져요. 한 번 틀리면 오늘 도전은 끝나요.'}</p>
  <div class="floors" aria-hidden="true">${[4, 3, 2, 1, 0].map(k => { const f = Math.max(1, t.over ? t.f : at) + k; return `<div class="${f % 5 ? '' : 'gift'} ${k ? '' : 'me'}"><b>${f}층</b>${k ? f % 5 ? '<i></i><i></i>' : chest(false) : pal(t.over ? 'sad' : '')}</div>`; }).join('')}</div>
  ${btn('climb', t.over ? '내일 다시 도전해요' : t.f || t.q ? `${at}층부터 이어서 도전` : '1층부터 도전!', 'gold', t.over ? 'disabled' : '')}</section>
  <div class="box big two2"><span><b>${t.f}층</b>오늘 기록</span><span><b>${t.best}층</b>최고 기록</span></div>
  <p class="small">5층마다 별 30개를 받고, 최고 기록을 넘어 5층, 10층, 15층…에 처음 닿으면 뽑기권을 받아요. 높은 층에는 시간 제한이 있고, 우리 학년보다 어려운 문제도 나와요.</p></div>`;
}
const setTowerQ = prev => { const t = S.tower; t.q = towerQ(S.grade, t.f + 1, prev, seenOf()); return t.q; };
let clock = null;
function towerTick() {
  const now = performance.now(), dt = Math.min(.5, (now - ses.t) / 1000 || 0); ses.t = now;
  if (ses.over || !ses.max || cur.shown || document.hidden || $('dialog')) return;
  ses.left -= dt; const el = $('.lim i'); if (el) el.style.width = Math.max(0, ses.left / ses.max * 100) + '%';
  if (ses.left <= 0) check(true);
}

const where = () => ({ loop: Math.floor(S.quest / 30), reg: Math.floor(S.quest % 30 / 5), step: S.quest % 5 });
function quest() {
  const { loop, reg, step } = where(), [name, bg, dk, story, steps, , mon, item] = REGIONS[reg], X = [16, 50, 83, 60, 27], Y = [26, 20, 29, 58, 81];
  return `<div class="wrap pad stack"><section class="region" style="--l:${bg};--d:${dk}"><div class="tale"><p>${loop ? `${loop + 1}번째 여행 · ` : ''}${reg + 1}번째 이야기</p><h1>${name}</h1><p>${story}</p></div>
  <div class="trail"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M16 26C28 18 40 19 50 20S76 20 83 29s-9 24-23 29-24 12-33 23" fill="none" stroke="#fff" stroke-width="9" vector-effect="non-scaling-stroke" stroke-dasharray="1 17" stroke-linecap="round"/></svg>
  ${steps.map((t, i) => `<button class="stop ${i < step ? 'was' : i === step ? 'here' : ''} ${i === 4 ? 'last' : ''}" style="left:${X[i]}%;top:${Y[i]}%" data-act="tale" ${i === step ? '' : 'disabled'} aria-label="${t}${i < step ? ' 완료' : ''}">${i < step ? icon('check') : i === 4 ? monster(mon) : i === 3 ? icon('heart') : i === 0 ? icon('lock') : i === 1 ? icon('bulb') : icon('sign')}<span>${t}</span></button>`).join('')}
  <div class="buddy2" style="left:${X[step] + (step === 4 ? 28 : 0)}%;top:calc(${Y[step]}% - ${step === 4 ? 0 : 62}px)">${pal()}</div></div>
  ${btn('tale', `${steps[step]} 시작!`, 'gold')}<div class="prize">${itemArt(item)}<p>대장을 이기면 <b>${S.items.includes(item) ? '별 200개' : ITEMS[item][1]}</b>${S.items.includes(item) ? '' : josa(ITEMS[item][1], '를').replace(ITEMS[item][1], '')}${S.items.includes(item) ? '를' : ''} 받아요</p></div></section>
  <h2>여행 지도</h2><div class="regions">${REGIONS.map((x, i) => `<div style="--l:${x[1]};--d:${x[2]}" class="${i > reg ? 'far' : ''}"><b>${x[0]}</b><span>${i < reg ? '구해 냈어요!' : i === reg ? `${step} / 5` : '아직 멀어요'}</span></div>`).join('')}</div></div>`;
}
function startQuest() {
  const { loop, reg, step } = where(), plus = loop + (reg > 2 ? 1 : 0), seen = seenOf(), g = S.grade, others = subjectsOf(g).filter(x => x !== 'math' && x !== 'kor');
  const set = [() => draw('math', lvOf('math') + plus, 5, seen), () => draw('kor', lvOf('kor') + plus, 5, seen), () => mixSet(g, 5, seen, lvOf, plus, others), () => mixSet(g, 8, seen, lvOf, plus), () => mixSet(g, 9, seen, lvOf, plus)][step]();
  start({ ...newSes('quest', set), at: S.quest, ...(step === 3 ? { hearts: 3, goal: 6 } : step === 4 ? { hearts: 3, goal: 7, mon: REGIONS[reg][6] } : {}) });
}

/* ───────── 상점: 뽑기와 꾸미기 ───────── */
const PRICE = { 1: 200, 5: 900 }, RATE = [54, 25, 9, 2], MISS = 10, CHEER = 20, MAXLV = 5, BACK = 50; // RATE와 꽝(MISS)을 더하면 100
function shop() {
  return `<div class="wrap pad stack"><section class="gacha"><div>${machine}</div><div><h1>친구 뽑기</h1><p>10번 안에 영웅이나 전설 친구가 꼭 나와요. <b>앞으로 ${10 - S.pity}번!</b></p><div class="row">${btn('pull', `1번 ${stars(PRICE[1])}`, 'gold', `data-n="1" ${S.pts < PRICE[1] ? 'disabled' : ''}`)}${btn('pull', `5번 ${stars(PRICE[5])}`, 'gold', `data-n="5" ${S.pts < PRICE[5] ? 'disabled' : ''}`)}</div>${S.free ? btn('freepull', `${icon('pass')} 무료 뽑기 (${S.free}장)`, 'free') : ''}</div></section>
  <p class="small">나올 확률: ${GRADES.map((g, i) => `${g[0]} ${RATE[i]}%`).join(', ')}, 꽝 ${MISS}%. 꽝이 나오면 위로 별 ${CHEER}개를 받아요. 이미 있는 친구가 나오면 레벨이 오르고, 레벨 ${MAXLV}가 넘으면 별 ${BACK}개를 돌려받아요. 별은 문제를 풀어서만 모을 수 있어요.</p>
  ${ticketShop()}
  <h1>짝꿍 꾸미기</h1><div class="closet">${pal()}</div>
  ${Object.entries(SLOTS).map(([slot, name]) => `<h2>${name}</h2><div class="goods">${ITEMS.map((it, i) => it[0] !== slot ? '' : `<button data-act="item" data-i="${i}" aria-pressed="${S.wear[slot] === i}" ${!S.items.includes(i) && S.pts < it[2] ? 'class="poor"' : ''}>${itemArt(i)}<b>${it[1]}</b>${S.items.includes(i) ? `<span>${S.wear[slot] === i ? '입는 중' : '입기'}</span>` : it[2] ? stars(it[2]) : '<span>모험 보상</span>'}</button>`).join('')}</div>`).join('')}</div>`;
}
// 별로 바꾸는 진짜 선물권. S.tickets = [종류, 산 날, 쓴 날(아직이면 '')]
const md = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`;
function ticketShop() {
  const mine = S.tickets.map((t, i) => [...t, i]), left = mine.filter(t => !t[2]), used = mine.filter(t => t[2]);
  return `<h1>아빠 선물 가게</h1><div class="box tix">${Object.entries(TICKETS).map(([k, [name, price, say]]) => `<div>${ticketArt(k)}<div><b>${name}</b><p>${say}</p><span class="mini"><i style="width:${Math.min(100, S.pts / price * 100)}%"></i></span><p class="small">${S.pts >= price ? '바꿀 수 있어요!' : `별 ${comma(price - S.pts)}개 더 모으기`}</p></div>${btn('ticket', stars(price), 'gold', `data-k="${k}" ${S.pts < price ? 'disabled' : ''} aria-label="${name}, 별 ${comma(price)}개"`)}</div>`).join('')}</div>
  ${mine.length ? `<h2>내 선물권</h2>${left.map(([k, d, , i]) => `<div class="box have">${ticketArt(k)}<div><b>${TICKETS[k][0]}</b><p class="small">${md(d)}에 바꿨어요</p></div>${btn('useticket', '쓰기', '', `data-i="${i}"`)}</div>`).join('')}${used.length ? `<div class="box">${used.map(([k, , u]) => `<p class="fin">${icon('check')}<span><b>${TICKETS[k][0]}</b></span><span class="small">${md(u)}에 썼어요</span></p>`).join('')}</div>` : ''}` : ''}`;
}
function pullOne() {
  let g = 0, x = Math.random() * 100;
  if (S.pity >= 9) g = Math.random() * (RATE[2] + RATE[3]) < RATE[3] ? 3 : 2; else while (g < 3 && (x -= RATE[g]) >= 0) g++;
  if (S.pity < 9 && x >= RATE[3] && g === 3) { S.pity++; S.pts += CHEER; return { i: -1, g: -1, text: `위로 별 ${CHEER}개` }; } // 꽝
  S.pity = g > 1 ? 0 : S.pity + 1;
  return { ...gain(pick(FRIENDS.map((_, i) => i).filter(i => gradeOf(i) === g))), g };
}
// 친구 얻기: 처음이면 새 친구, 있으면 레벨 업, 최고 레벨이면 별로 돌려받기
function gain(i) {
  const had = S.own[i] || 0;
  if (had >= MAXLV) { S.pts += BACK; return { i, text: `별 ${BACK}개` }; }
  S.own[i] = had + 1; return { i, text: had ? `레벨 ${had + 1}!` : '새 친구!' };
}
function reveal(got) {
  const top = Math.max(...got.map(x => x.g)), one = got.length === 1;
  app.innerHTML = `<main class="end g${top}"><div class="wrap"><h1>${one ? top < 0 ? '아이코, 꽝이에요!' : `${nameOf(got[0].i)}, 안녕!` : top < 0 ? '아이코, 모두 꽝이에요!' : `친구 ${got.filter(x => x.g >= 0).length}명을 만났어요!`}</h1>${one && top < 0 ? `<p>${got[0].text}를 받았어요. 다음에는 꼭 만나요!</p><div class="hatch"><div class="f">${blank}</div></div>` : one ? `<p>${badge(got[0].i)} ${got[0].text}</p><div class="hatch"><div class="f">${friend(got[0].i)}</div></div><p>${abilityOf(got[0].i).name}: ${abilityOf(got[0].i).say}</p>` : `<div class="five">${got.map((x, k) => x.g < 0 ? `<div style="--k:${k}">${blank}<b>꽝</b><span>${x.text}</span></div>` : `<div style="--k:${k}">${friend(x.i)}<b>${nameOf(x.i)}</b>${badge(x.i)}<span>${x.text}</span></div>`).join('')}</div>`}
  ${one && top >= 0 ? btn('pal', '짝꿍 하기', '', `data-i="${got[0].i}"`) : ''}${S.free ? btn('freepull', `${icon('pass')} 무료 뽑기 (${S.free}장)`, 'gold') : ''}${S.pts >= PRICE[got.length] ? btn('pull', `또 뽑기 ${stars(PRICE[got.length])}`, 'gold', `data-n="${got.length}"`) : ''}${btn('home', '상점으로', 'line')}</div></main>`;
  beep(top < 0 ? 'no' : top > 1 ? 'rare' : 'pull'); ses = { over: true, kind: 'shop' };
}

/* ───────── 친구들 ───────── */
function friends() {
  const card = i => `<button data-act="meet" data-i="${i}" aria-pressed="${S.buddy === i}">${i === S.buddy ? pal() : friend(i)}${nameOf(i)}${badge(i)}</button>`;
  const order = FRIENDS.map((_, i) => i).sort((a, b) => !!S.own[b] - !!S.own[a] || gradeOf(b) - gradeOf(a) || a - b);
  return `<div class="wrap pad"><div class="pair">${pal()}<div><h2>${nameOf(S.buddy)} ${badge(S.buddy)}</h2><p><b>레벨 ${lv(S.buddy)} · ${abilityOf(S.buddy).name}</b><br>${abilityOf(S.buddy).say} 한 판에 ${helpOf(S.buddy)}번 쓸 수 있어요.</p></div></div>
  <h2 style="margin-top:22px">만난 친구 ${nOwn()} / ${FRIENDS.length}</h2><div class="dex">${S.buddy < 0 ? card(-1) : ''}${order.map(i => S.own[i] ? card(i) : `<button disabled>${egg(0, i, true)}?${badge(i)}</button>`).join('')}</div></div>`;
}

/* ───────── 기록 ───────── */
function log() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
  const days = Object.values(S.log).reduce((n, l) => n + (l.done || 0), 0);
  const cells = [...Array(first)].map(() => '<i></i>').join('') + [...Array(last)].map((_, i) => { const k = day(new Date(y, m, i + 1)), l = S.log[k]; return `<div class="${l?.done ? 'hit' : ''} ${k === day() ? 'now' : ''}" ${l?.done ? `aria-label="${i + 1}일 완료"` : ''}>${l?.done ? l.f === undefined ? shard(true) : friend(l.f) : i + 1}</div>`; }).join('');
  const st = Object.keys(SUBJ).filter(s => S.stat[s]), weak = st.filter(s => S.stat[s][1] >= 10).sort((a, b) => S.stat[a][0] / S.stat[a][1] - S.stat[b][0] / S.stat[b][1])[0];
  return `<div class="wrap pad stack"><h1>${S.name ? esc(S.name) + '의 기록' : '나의 기록'}</h1>
  <div class="box big"><div><b>${streak()}일</b><span>연속으로 했어요</span></div><div><b>${S.hatched}개</b><span>알을 깼어요</span></div><div><b>${S.right}개</b><span>한 번에 맞혔어요</span></div></div>
  <div class="box"><h3>${m + 1}월</h3><div class="cal">${[...'일월화수목금토'].map(d => `<i>${d}</i>`).join('')}${cells}</div></div>
  <div class="box"><h3>과목별 정답률</h3>${st.length ? st.map(s => { const [r, t] = S.stat[s], p = Math.round(r / t * 100); return `<div class="bar"><span>${SUBJ[s]}</span><div><i style="width:${p}%;background:var(--${s})"></i></div><span>${p}% (${t}문제)</span></div><p class="small lvl">지금 ${lvOf(s)}단계 · ${lvName(lvOf(s))} 수준</p>`; }).join('') + (weak ? `<p style="margin-top:14px"><b>${SUBJ[weak]}</b> 연습을 조금 더 하면 좋아요.</p>` : '') : '<p class="small" style="margin-top:8px">문제를 풀면 여기에 나타나요.</p>'}</div>
  <div class="box"><h3>공부 점검</h3><p style="margin:8px 0 12px">더 공부할 주제 <b>${Object.keys(S.need).length}개</b>, 공부를 마친 주제 <b>${S.done.length}개</b>, 오답 노트 <b>${S.wrong.length}문제</b></p><button class="btn line" data-tab="note">오답 노트 보기</button></div>
  </div>`;
}

/* ───────── 설정 ───────── */
function settings() {
  const sw = (k, ic, name, say) => `<button class="sw" role="switch" aria-checked="${sset[k]}" data-act="sw" data-k="${k}">${icon(ic)}<span><b>${name}</b>${say}</span><i></i></button>`;
  return `<div class="wrap pad stack"><h1>설정</h1>
  <div class="box"><h2>소리</h2>${sw('bgm', 'music', '배경음악', '화면마다 다른 음악이 나와요')}${sw('fx', 'speaker', '효과음', '정답, 뽑기, 몬스터 소리')}
  <div class="vol ${sset.bgm ? '' : 'off'}"><b>음악 크기</b><div>${[['low', '작게'], ['mid', '보통'], ['high', '크게']].map(([k, n]) => `<button data-act="vol" data-k="${k}" aria-pressed="${sset.vol === k}" ${sset.bgm ? '' : 'disabled'}>${n}</button>`).join('')}</div></div></div>
  ${online ? `<div class="box stack"><h2>가족 코드</h2>${fam ? `<div class="code">${dash(fam.code)}</div><p class="small" id="sync" role="status">${syncText()}</p><p>다른 휴대폰에서 이 코드를 넣으면 기록이 이어져요. 가족에게만 알려 주세요.</p>${btn('copy', '코드 복사하기')}${btn('code', '다른 아이로 바꾸기', 'line')}` : `<p>버튼을 누르면 앱이 8글자 코드를 만들어 줘요. 다른 휴대폰에서도 이어 할 수 있고, 휴대폰을 잃어버려도 기록을 되찾을 수 있어요.</p>${btn('makecode', '가족 코드 만들기')}${btn('code', '이미 만든 코드 넣기', 'line')}`}</div>` : ''}
  <div class="box stack"><h2>아이 정보</h2><p>${S.name ? esc(S.name) + ', ' : ''}${S.grade}학년</p>${btn('setup', '학년·별명 바꾸기', 'line')}<button class="link" data-act="reset">기록 모두 지우기</button>
  <p class="small">기록은 이 휴대폰에 자동으로 저장돼요. ${online && !fam ? '브라우저의 사이트 데이터를 지우면 함께 지워지니 가족 코드를 만들어 두세요.' : ''}</p><claude-share></claude-share></div></div>`;
}

/* ───────── 오답 노트와 더 공부할 것 ───────── */
function note() {
  const need = Object.entries(S.need).reverse(), chip = (s, t) => `<span class="tag" style="--b:var(--${s})">${t}</span>`, part = k => k.split('|');
  return `<div class="wrap pad stack"><div><h1>더 공부할 것</h1><p class="small">틀린 문제의 주제가 저절로 모여요. 힌트 없이 맞힐 때마다 동그라미가 채워지고, 다 채우면 완료!</p></div>
  ${need.length ? need.map(([k, n]) => { const [s, g, tp] = part(k), all = Math.max(3, n); return `<div class="box need"><div>${chip(s, `${g}학년 ${SUBJ[s]}`)}<h3>${esc(tp)}</h3><p class="rings" aria-label="${n}번 더 맞히면 완료">${[...Array(all)].map((_, i) => `<i class="${i < all - n ? 'on' : ''}"></i>`).join('')}<span class="small">${n}번 더!</span></p></div><button class="btn" data-act="study" data-k="${esc(k)}">공부하기</button></div>`; }).join('') : `<div class="box empty">${pal()}<p><b>지금은 더 공부할 것이 없어요.</b><br>문제를 풀다가 틀리면 여기에 모아 둘게요.</p></div>`}
  ${S.done.length ? `<h2>공부를 마친 주제 ${S.done.length}개</h2><div class="box">${S.done.slice(0, 12).map(([k, d]) => { const [s, g, tp] = part(k); return `<p class="fin">${icon('check')}<span><b>${esc(tp)}</b> ${g}학년 ${SUBJ[s]}</span><span class="small">${+d.slice(5, 7)}월 ${+d.slice(8)}일</span></p>`; }).join('')}</div>` : ''}
  <h1 style="margin-top:12px">오답 노트</h1>${S.wrong.length ? `${btn('wrong', `다시 풀기 (${Math.min(10, S.wrong.length)}문제)`)}<p class="small">다시 풀어서 맞히면 노트에서 사라져요. 눌러서 풀이를 읽고, 이해했으면 체크해요.</p>
  ${S.wrong.map((q, i) => `<details class="box wq"><summary>${chip(q.s, SUBJ[q.s])}${q.ok ? `<span class="okd">${icon('check')}이해했어요</span>` : ''}<b>${rich(q.q)}</b></summary>${artOf(q)}${why2(q, q.my)}<button class="btn line" data-act="got" data-i="${i}" aria-pressed="${!!q.ok}">${q.ok ? '체크 지우기' : '이해했어요'}</button></details>`).join('')}` : '<div class="box"><p>틀린 문제가 없어요. 멋져요!</p></div>'}</div>`;
}
// 틀린 까닭 설명: 내 답과 정답, 풀이, 내가 고른 답에 대한 설명
function why2(q, my) {
  const i = my ? q.o?.indexOf(my) ?? -1 : -1, about = i > 0 && q.n?.[i] || tip(q, my);
  return `<dl class="cmp">${my ? `<div class="mine"><dt>내 답</dt><dd>${rich(my)}</dd></div>` : ''}<div class="right"><dt>정답</dt><dd>${rich(q.a)}</dd></div></dl><p><b>풀이</b> ${rich(q.e)}</p>${about ? `<p><b>${i > 0 ? '내가 고른 답은' : '확인해 봐요'}</b> ${rich(about)}</p>` : ''}`;
}
// 숫자 답이 어떻게 빗나갔는지 보고 도움말 고르기
function tip(q, my) {
  if (q.t === 'ord') return my ? '문장의 첫 낱말은 대문자로 시작하고, 마지막 낱말에는 문장 부호가 붙어 있어요.' : '';
  if (q.t !== 'num' || !my) return '';
  const a = +q.a, b = +my, d = Math.abs(a - b);
  if (!a || !b) return '';
  if ([10, .1, 100, .01].some(k => Math.abs(b / a - k) < 1e-6)) return '숫자는 맞았어요! 소수점의 자리나 0의 개수를 다시 살펴봐요.';
  if (my.length > 1 && [...my].reverse().join('') === q.a) return '숫자의 순서가 바뀌었어요. 자리를 확인해 봐요.';
  if (d === 1) return '1만큼 차이 나요. 거의 다 왔어요! 천천히 다시 계산해 봐요.';
  if ((d === 10 || d === 100) && /[+\-×]/.test(q.q)) return `${d}만큼 차이 나요. 받아올림이나 받아내림을 빠뜨리지 않았는지 살펴봐요.`;
  return '';
}
// 공부 카드: 문제를 풀기 전에 먼저 읽어 보기
let plan = null;
function studyCard(k) {
  const [s, g, tp] = k.split('|'), set = topicSet(s, +g, tp, s === 'math' || tp.includes('그림') ? 7 : 5, seenOf());
  if (!set.length) { delete S.need[k]; save(); return show(); }
  const ex = s === 'math' || set.some(q => q.art) ? set.splice(0, Math.min(2, Math.max(0, set.length - 1))) : set; plan = set;
  const lines = [...new Set(ex.map(q => s === 'math' ? '' : q.tp !== '교과서 개념' && !q.art ? q.e : `${q.q.replace(/\?$/, '')} → ${q.a === 'O' ? '맞아요' : q.a === 'X' ? '아니에요' : q.a}. ${q.e}`))];
  modal(`<div class="card"><span class="tag" style="--b:var(--${s})">${g}학년 ${SUBJ[s]}</span><h2>${esc(tp)}</h2><p>먼저 천천히 읽어 봐요.</p>${s === 'math' || ex.some(q => q.art) ? ex.map(q => `<div class="ex"><b>${rich(q.q)}</b>${artOf(q)}<p>${rich(q.e)}</p><p class="a">답: ${rich(q.a)}</p></div>`).join('') : `<ul>${lines.map(l => `<li>${rich(l)}</li>`).join('')}</ul>`}</div>${btn('gostudy', `읽었어요! ${set.length}문제 풀기`)}${btn('stay', '나중에', 'line')}`);
}

/* ───────── 문제 풀기 ───────── */
// ses = { kind, queue, solved, total, miss: {id:1}, first: 한 번에 맞힌 수, combo }
const newSes = (kind, queue) => ({ kind, date: day(), grade: S.grade, queue, solved: 0, total: queue.length, miss: {}, first: 0, combo: 0, help: helpOf(S.buddy), pts: 0 });
let cur = null; // 지금 화면의 답 상태
function start(s) {
  stopGame(); ses = s; if (s.kind === 'tower') clock = setInterval(towerTick, 200);
  if (location.hash !== '#quiz') location.hash = 'quiz';
  next();
}
function next() {
  if (!ses.queue.length) return finish();
  const q = ses.queue[0];
  cur = { q, o: q.t === 'mc' ? shuffle(q.o) : q.t === 'ord' ? mix(q) : q.o, sel: null, txt: '', put: [], shown: false, out: [], hint: '', helped: false };
  if (ses.kind === 'tower') { cur.floor = S.tower.f + 1; ses.left = ses.max = towerTime(S.grade, cur.floor); }
  drawQ();
}
const mix = q => { let o; do o = shuffle(q.o); while (o.join(' ') === q.a); return o; };
const artOf = q => !q.art ? '' : q.art.clock ? clockArt(...q.art.clock) : q.art.dots ? dotsArt(q.art.dots) : picArt(q.art);
const plain = s => s.replace(/[{}]/g, '');
const sayFirst = q => !!q.en && q.q.toLowerCase().includes(q.en.toLowerCase()) && q.en.length > 1; // 문제에 영어가 이미 보이면 먼저 들려줘도 된다
function drawQ() {
  const { q, o, sel, txt, put, shown, out, hint } = cur, life = ses.hearts !== undefined, boss = ses.mon !== undefined, ab = abilityOf(S.buddy), high = ses.kind === 'tower', right = shown && !cur.late && ans() === q.a, can = q.t === 'num' ? txt : q.t === 'ord' ? put.length === o.length : sel != null;
  const old = $('.q'), y = old?.scrollTop || 0;
  let body = '';
  if (q.t === 'mc' || q.t === 'ox') body = `<div class="opts ${q.t === 'ox' ? 'two ox' : o.every(x => plain(x).length < 7) ? 'two' : ''}">${o.map((x, i) => `<button class="opt ${q.t === 'ox' ? x : ''} ${shown ? x === q.a ? 'good' : i === sel ? 'bad' : '' : i === sel ? 'on' : ''}" data-act="opt" data-i="${i}" ${out.includes(i) ? 'disabled' : ''} aria-pressed="${i === sel}">${rich(x)}</button>`).join('')}</div>`;
  if (q.t === 'num') body = `<div class="num" aria-live="polite">${txt}</div>${shown ? '' : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, '지움'].map(k => `<button data-act="key" data-k="${k}">${k}</button>`).join('')}</div>`}`;
  if (q.t === 'ord') body = `<div class="slots">${put.map((k, i) => `<button class="word" data-act="unput" data-i="${i}">${esc(o[k])}</button>`).join('')}</div><div class="words">${o.map((w, i) => `<button class="word" data-act="put" data-i="${i}" ${put.includes(i) ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>`;
  const again = ses.miss[q.id];
  app.innerHTML = `<header class="qtop"><div class="wrap"><button class="x" data-act="quit" aria-label="그만하기">${icon('close')}</button>${life && !high ? `<div class="hearts" aria-label="남은 하트 ${ses.hearts}개">${icon('heart').repeat(ses.hearts)}</div>` : ''}${high ? `<div class="prog ${ses.max ? 'lim' : ''}" ${ses.max ? 'role="timer" aria-label="남은 시간"' : 'aria-hidden="true"'}><i style="width:${ses.max ? Math.max(0, ses.left / ses.max * 100) : ((cur.floor - 1) % 5 + (right ? 1 : 0)) * 20}%"></i></div><b>${cur.floor}층</b>` : `<div class="prog ${boss ? 'hp' : ''}" role="progressbar" aria-label="${boss ? '몬스터 체력' : '진행'}" aria-valuemin="0" aria-valuemax="${ses.total}" aria-valuenow="${ses.solved}"><i style="width:${boss ? (ses.goal - ses.solved) / ses.goal * 100 : ses.solved / (ses.goal || ses.total) * 100}%"></i></div>${ses.kind === 'daily' ? `<div class="e">${ses.queue.length ? egg((S.shard + ses.solved / ses.total) / SHARDS, S.hatched % 30) : ses.f === undefined ? egg(S.shard / SHARDS, S.hatched % 30) : egg(1, ses.f)}</div>` : life ? '' : `<b>${ses.solved}/${ses.total}</b>`}`}</div></header>
  <main class="q"><div class="wrap"><div class="tags"><span class="tag" style="--b:var(--${q.s})">${SUBJ[q.s]}${q.lv ? ` ${q.lv}단계` : ''}${again && !shown ? ' · 한 번 더!' : ''}</span>${q.up ? '<span class="tag hard">도전 문제! 별 +5</span>' : ''}</div>
  ${boss ? `<div class="arena ${shown ? right ? 'hit' : 'ouch' : ''}">${pal(shown && !right ? 'sad' : '')}<b>${MONSTERS[ses.mon % MONSTERS.length][0]}</b>${monster(ses.mon, shown && right)}</div>` : ''}<div class="ask">${boss ? '' : pal(shown && !right ? 'sad' : '')}<div class="say">${canSpeak && (shown || q.s !== 'eng' || sayFirst(q)) ? `<button class="spk" data-act="speak" aria-label="문제 듣기">${icon('sound')}</button>` : ''}${rich(q.q)}</div></div>
  ${artOf(q)}${hint && !shown ? `<p class="hint" role="status">${icon('bulb')}<span>${rich(hint)}</span></p>` : ''}${body}</div></main>
  <footer class="foot ${shown ? right ? 'good' : 'bad' : ''}"><div class="wrap">${shown ? `<div class="fb" role="status"><h2>${right ? ses.combo > 2 ? `${ses.combo}번 연속 정답!` : pick(['정답이에요!', '잘했어요!', '훌륭해요!']) : cur.late ? '시간이 다 됐어요!' : '괜찮아요, 같이 살펴봐요!'}</h2>${right ? `<p>${rich(q.e)}</p>` : why2(q, cur.late ? '' : ans())}${cur.done ? `<p class="grew">'${esc(cur.done)}' 공부를 마쳤어요! 별 +20</p>` : ''}${cur.grew ? `<p class="grew">${SUBJ[q.s]} 난이도가 ${lvOf(q.s)}단계로 올랐어요!</p>` : ''}${cur.plus ? `<p class="plus">${stars('+' + cur.plus)}</p>` : ''}</div>${btn('next', '계속하기', right ? 'green' : 'red')}` : `<div class="row"><button class="btn line help" data-act="help" ${ab.id === 'shield' || !ses.help || cur.helped ? 'disabled' : ''} aria-label="${ab.name}, ${ses.help}번 남았어요">${icon('bulb')}<span>${ab.act}<small>${ab.id === 'shield' && ses.help ? '자동 · ' : ''}${ses.help}번 남음</small></span></button>${btn('check', '확인', '', can ? '' : 'disabled')}</div>`}</div></footer>`;
  $('.q').scrollTop = y;
}
const ans = () => { const { q, o, sel, txt, put } = cur; return q.t === 'num' ? String(Number(txt)) === String(Number(q.a)) ? q.a : txt : q.t === 'ord' ? put.map(i => o[i]).join(' ') : o[sel]; };
// 짝꿍의 힌트
function help() {
  const { q, o } = cur, p = gradeOf(S.buddy) > 1 ? 2 : 1, id = abilityOf(S.buddy).id;
  if (!ses.help || cur.shown || cur.helped || id === 'shield') return;
  const erase = () => { const bad = shuffle(o.map((x, i) => i).filter(i => o[i] !== q.a)).slice(0, o.length > 2 ? p : 1); cur.out = bad; if (bad.includes(cur.sel)) cur.sel = null; return '틀린 보기를 지웠어요!'; };
  const range = () => { const lo = Math.max(0, +q.a - R(1, 3)); return `답은 ${lo}부터 ${lo + 4} 사이에 있어요.`; };
  const teach = () => { let e = q.e; if (q.t === 'mc') e = e.split(q.a).join('○○'); if (q.t === 'num') e = e.replace(new RegExp(`(?<![\\d.])${comma(q.a).replace('.', '\\.')}(?![\\d]|\\.\\d)|(?<![\\d.])${q.a.replace('.', '\\.')}(?![\\d]|\\.\\d)`, 'g'), '□'); return e; };
  const first = () => `첫 낱말은 '${q.a.split(' ').slice(0, p).join(' ')}'예요.`;
  let t;
  if (q.t === 'ox') t = teach();
  else if (q.t === 'ord') t = first();
  else if (q.t === 'num') t = id === 'teach' ? teach() : q.a.length < 2 ? range() : id === 'erase' ? `답의 마지막 숫자는 ${q.a.slice(-1)}이에요.`.replace(/([2459])이에요/, '$1예요') : `답의 첫 숫자는 ${q.a[0]}이에요.`.replace(/([2459])이에요/, '$1예요');
  else {
    const same = o.every(x => x[0] === q.a[0]) || /[{\d]/.test(q.a[0]) || o.length === 2;
    if (id === 'teach' && q.s !== 'eng' && q.tp === '교과서 개념' && teach().replace(/[○\s.,=]/g, '').length > 6) t = teach();
    else if (id === 'erase' || same) t = erase();
    else t = `정답의 첫 글자는 '${q.a[0]}'예요.`;
  }
  ses.help--; cur.helped = true; cur.hint = t; if (ses.kind === 'tower') S.tower.help = ses.help; save(); drawQ(); beep('help');
}
function check(late) {
  late = late === true; cur.late = late;
  const high = ses.kind === 'tower', fixed = high || ses.kind === 'dungeon', mine = !high || cur.q.lv <= S.grade * 3; // 탑의 윗학년 문제는 오답 노트에 넣지 않는다
  const q = cur.q, ok = !late && ans() === q.a, first = !ses.miss[q.id], life = ses.hearts !== undefined, g = gradeOf(S.buddy);
  // '두 번 기회' 짝꿍은 틀린 답을 한 번 막아 준다
  if (!ok && !late && first && !cur.helped && ses.help && abilityOf(S.buddy).id === 'shield') {
    ses.help--; if (high) S.tower.help = ses.help; cur.helped = true; cur.hint = `${nameOf(S.buddy)}${josa(nameOf(S.buddy), '가')} 막아 줬어요! 다시 한 번 생각해 봐요.`;
    if (cur.sel != null) { if (q.t !== 'ox') cur.out = [cur.sel]; cur.sel = null; } cur.txt = ''; cur.put = [];
    save(); drawQ(); return beep('help');
  }
  cur.shown = true; cur.plus = 0;
  if (first) {
    count(ok); cur.grew = !high && ses.kind !== 'abc' && (ok || !ses.room) && train(q, ok, cur.helped); cur.done = mine ? studyMark(q, ok, cur.helped) : '';
    if (ok) { bump(q.s); if (!cur.helped) bump('solo'); if (q.up) bump('hard'); if (ses.kind === 'wrong') bump('again'); }
    const st = S.stat[q.s] ||= [0, 0]; st[1]++; if (ok) { st[0]++; ses.first++; }
    if (q.s !== 'math') S.seen[seenKey(q.id)] = (S.seen[seenKey(q.id)] || 0) + 1;
  }
  ses.queue.shift();
  if (ok) {
    ses.solved++; ses.combo++; best('combo', ses.combo);
    // 별: 한 번에 10개, 힌트를 쓰면 5개, 다시 풀어 맞히면 3개 + 등급·레벨·연속 보너스
    cur.plus = fixed ? 5 + (cur.grew ? 30 : 0) + (cur.done ? 20 : 0) : first ? (cur.helped ? 5 : 10) + g + lv(S.buddy) - 1 + (ses.combo > 2 ? 2 : 0) + (q.up ? 5 : 0) + (cur.grew ? 30 : 0) + (cur.done ? 20 : 0) : 3;
    S.pts += cur.plus; ses.pts += cur.plus;
    if ((ses.kind === 'wrong' || ses.kind === 'abc') && first) S.wrong = S.wrong.filter(w => w.id !== q.id);
  } else {
    ses.combo = 0; ses.miss[q.id] = 1;
    if (life) ses.hearts--; else ses.queue.push(q); // 틀린 문제는 끝에서 다시 나온다
    if (mine) S.wrong = [{ ...q, my: late ? '' : ans(), ok: 0 }, ...S.wrong.filter(w => w.id !== q.id)].slice(0, 40);
  }
  if (high) {
    const t = S.tower;
    if (ok) {
      t.f++; best('tow', t.f); if (t.f % 5 === 0) { S.pts += 30; ses.pts += 30; cur.plus += 30; if (t.f > t.best) { S.free++; ses.won = (ses.won || 0) + 1; } }
      if (t.f > t.best) { t.best = t.f; ses.rec = true; } ses.queue.push(setTowerQ(q.s));
    } else { t.over = 1; t.q = null; }
  }
  if (life && (ses.solved >= ses.goal || !ses.hearts)) { ses.queue = []; ses.lost = ses.solved < ses.goal; }
  if (!ses.queue.length && !ses.lost) {
    if (ses.kind === 'study') bump('study');
    if (ses.kind === 'abc') { const a = abcNow(); if (ses.st === a.s) { a.n = ses.first >= 4 ? a.n + 1 : 0; ses.good = ses.first >= 4; if (a.n > 1) { a.n = 0; if (a.s < ABC[S.grade].length) { a.s++; ses.up = a.s; } else ses.up = -1; } } }
    let won = 0;
    if (ses.kind === 'boss') { S.boss++; won = 80; }
    if (ses.mon !== undefined) bump('boss');
    if (ses.kind === 'dungeon') { const [, , , pts, k] = ROOMS[ses.room]; won = pts; ses.won = k * ses.twice; S.free += ses.won; bump('dun'); if (ses.date === day()) S.dun = { d: day(), n: ses.room + 1 }; }
    if (ses.kind === 'quest' && ses.at === S.quest) {
      const reg = Math.floor(S.quest % 30 / 5), item = REGIONS[reg][7], last = S.quest % 5 === 4;
      won = last ? 100 : 30 + reg * 5; S.quest++; bump('quest');
      if (last) { if (S.items.includes(item)) won += 100; else { S.items.push(item); ses.item = item; } }
    }
    S.pts += won; ses.pts += won;
  }
  if (ses.kind === 'daily' && !ses.queue.length) {
    const f = S.hatched % 30, n = eggs() + 1, open = ++S.shard >= SHARDS; S.log[day()] = { ...S.log[day()], done: n, ...(open ? { f } : {}) }; S.daily = null; bump('egg');
    if (open) { S.shard = 0; S.hatched++; ses.f = f; ses.text = gain(f).text; } ses.stage = S.stage; ses.pass = ses.first >= PASS;
    const bonus = (n > 1 ? 50 : 100 + Math.min(7, streak()) * 10) + (ses.pass ? 30 : 0); if (ses.pass) S.stage++;
    S.pts += bonus; ses.pts += bonus;
  }
  save(); drawQ(); beep(cur.grew || cur.done ? 'up' : ses.mon !== undefined ? ok ? 'hit' : 'ouch' : ok ? 'ok' : 'no');
  $('.foot .btn').focus({ preventScroll: true });
}
function finish() {
  if (ses.kind === 'tower') {
    const { f, best } = S.tower, { pts, rec, won } = ses;
    app.innerHTML = `<main class="end"><div class="wrap"><h1>${rec ? '새로운 최고 기록!' : f ? `${f}층까지 올랐어요!` : '아깝다!'}</h1><p>내일은 새로운 문제로 1층부터 다시 도전해요.${won ? `<br><b>뽑기권 ${won}장을 받았어요!</b>` : ''}</p><div class="hatch"><div class="f">${pal(rec ? '' : 'sad')}</div></div><div class="score"><span><b>+${pts}</b>모은 별</span><span><b>${f}층</b>오늘 기록</span><span><b>${best}층</b>최고 기록</span></div>${btn('home', '계속하기')}</div></main>`;
    beep(rec ? 'win' : 'lose'); clearInterval(clock); ses = { over: true, kind: 'tower' }; return;
  }
  const { kind, first, total, pts, lost, mon, text, at, item, f } = ses, born = f !== undefined, daily = kind === 'daily', isQuest = kind === 'quest', foe = mon === undefined ? '' : MONSTERS[mon % MONSTERS.length][0];
  const reg = isQuest ? REGIONS[Math.floor(at % 30 / 5)] : null, last = isQuest && at % 5 === 4;
  const title = lost ? '아깝다! 다시 도전해요' : daily ? born ? `${FRIENDS[f][0]}, 안녕!` : '알 조각을 찾았어요!' : foe ? `${foe}${josa(foe, '를')} 이겼어요!` : isQuest ? `${reg[4][at % 5]} 통과!` : first === total ? '모두 한 번에 맞혔어요!' : '끝까지 해냈어요!';
  const line = lost ? '틀린 문제는 놀이터의 다시 풀기에 모아 두었어요.' : daily && !born ? `조각 ${SHARDS - S.shard}개를 더 모으면 알이 깨져요.` : daily ? `${badge(f)} ${text === '새 친구!' ? '새 친구가 알에서 태어났어요.' : `이미 친구라서 ${text}`}` : kind === 'abc' ? ses.up > 0 ? `이제 ${ses.up}단계 '${ABC[S.grade][ses.up - 1]}'에 도전해 봐요!` : ses.up ? '영어 첫걸음을 모두 마쳤어요. 정말 대단해요!' : ses.good ? '한 번 더 성공하면 다음 단계로 가요.' : '' : kind === 'dungeon' ? `${ROOMS[ses.room][0]}을 깼어요!` + (ses.won ? ` 뽑기권 ${ses.won}장을 받았어요.` : ' 다음 방이 열렸어요.') : last ? reg[8] : isQuest ? `다음은 ${reg[4][at % 5 + 1]}!` : '';
  const st = ses.stage % STAGES + 1, up = !daily ? '' : `<p class="passed">${ses.pass ? st === STAGES ? '<b>20단계를 모두 통과했어요!</b> 더 어려운 새 여행이 시작돼요.' : `<b>${st}단계 통과!</b> ${st + 1}단계로 올라갔어요.` : `10문제 중 ${PASS}문제를 한 번에 맞히면 ${st + 1}단계로 올라가요.`}</p>`;
  const pic = daily && !born ? `<div class="f">${egg(S.shard / SHARDS, S.hatched % 30)}</div>` : daily ? `<div class="f">${friend(f)}</div><div class="s">${shell}</div><div class="g">${egg(1, f)}</div>` : `<div class="f">${lost && foe ? monster(mon) : item !== undefined ? friend(S.buddy, '', { ...S.wear, [ITEMS[item][0]]: item }) : pal(lost ? 'sad' : '')}</div>`;
  app.innerHTML = `<main class="end"><div class="wrap"><h1>${title}</h1>${line ? `<p>${line}</p>` : ''}${up}
  <div class="hatch">${pic}</div>${daily && !born ? `<div class="bits" aria-label="알 조각 ${SHARDS}개 중 ${S.shard}개">${[...Array(SHARDS)].map((_, i) => `<i class="${i === S.shard - 1 ? 'new' : ''}">${shard(i < S.shard)}</i>`).join('')}</div>` : ''}
  <div class="score"><span><b>+${pts}</b>모은 별</span>${mon === undefined && !lost ? `<span><b>${first}/${total}</b>한 번에 정답</span>` : ''}${daily ? `<span><b>${streak()}일</b>연속 도전</span>` : ''}</div>
  ${daily ? (eggs() < DAILY ? btn('daily', `다음 조각 찾기 (오늘 ${eggs()}/${DAILY})`) : '') + (born ? btn('pal', `${FRIENDS[f][0]}${hasFinal(FRIENDS[f][0]) ? '과' : '와'} 짝꿍 하기`, 'line', `data-i="${f}"`) : '') + btn('home', '학습 길로', 'line') : kind === 'boss' ? btn('boss', lost ? '다시 도전' : '다음 몬스터') + btn('home', '계속하기', 'line') : kind === 'dungeon' ? (ses.room < 2 || lost ? btn('dun', lost ? '다시 도전' : '다음 방 들어가기') : '') + btn('home', '던전 밖으로', 'line') : isQuest && lost ? btn('request', '다시 도전') + btn('home', '모험 지도로', 'line') : btn('home', isQuest ? '모험 지도로' : kind === 'study' || kind === 'wrong' ? '노트로 가기' : '계속하기')}</div></main>`;
  beep(lost ? 'lose' : daily && born ? 'hatch' : 'win'); ses = { over: true, kind };
}
const hasFinal = w => (w.charCodeAt(w.length - 1) - 44032) % 28 > 0;

/* ───────── 구름 계단 ───────── */
const cloudSvg = '<svg viewBox="0 0 200 100" aria-hidden="true"><path d="M36 94a30 30 0 0 1-4-59 34 34 0 0 1 52-20 38 38 0 0 1 66 14 33 33 0 0 1 14 65z" fill="#fff"/><path d="M36 94a30 30 0 0 1-28-22c40 14 130 14 184-10a33 33 0 0 1-28 32z" fill="#d3e9f7"/></svg>';
function startGame() {
  ses = null; if (location.hash !== '#game') location.hash = 'game';
  game = { up: 0, left: 60, q: null, lock: false, t: performance.now() };
  app.innerHTML = `<main class="sky"><svg class="back" viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="340" cy="150" r="34" fill="#ffe14d"/><g fill="#fff" opacity=".55"><path d="M10 470h90a18 18 0 0 0-4-36 26 26 0 0 0-50-6 22 22 0 0 0-36 42zM300 600h90a18 18 0 0 0-4-36 26 26 0 0 0-50-6 22 22 0 0 0-36 42z"/></g></svg>
  <div class="hud"><div class="wrap"><button class="x" data-act="quit" aria-label="그만하기">${icon('close')}</button><div class="time" role="timer" aria-label="남은 시간"><i></i></div><b id="up">0층</b></div></div>
  <div class="gq"><span id="gq"></span></div><button class="cl a" data-act="hop" data-i="0">${cloudSvg}<span></span></button><button class="cl b" data-act="hop" data-i="1">${cloudSvg}<span></span></button>
  <div class="base">${cloudSvg}</div><div class="hop">${pal()}</div></main>`;
  ask(); game.timer = setInterval(tick, 100);
}
function tick() {
  const now = performance.now(), dt = (now - game.t) / 1000; game.t = now;
  if (document.hidden) return;
  game.left -= Math.min(dt, .5);
  $('.time i').style.width = Math.max(0, game.left / 60 * 100) + '%';
  if (game.left <= 0) endGame();
}
function ask() {
  const g = Math.min(6, Math.ceil(lvOf('math') / 3) + Math.floor(game.up / 12)); let q; do q = quick(g); while (q.q === game.q?.q); game.q = q; game.o = shuffle([q.a, q.w]); game.lock = false;
  $('#gq').textContent = q.q;
  document.querySelectorAll('.cl').forEach((c, i) => { c.className = 'cl ' + 'ab'[i]; $('span', c).textContent = game.o[i]; });
  const h = $('.hop'); h.style.transition = 'none'; h.style.transform = ''; h.offsetWidth; h.style.transition = '';
}
function hop(i) {
  if (!game || game.lock) return; game.lock = true;
  const ok = game.o[i] === game.q.a, c = document.querySelectorAll('.cl')[i], h = $('.hop'), a = c.getBoundingClientRect(), b = h.getBoundingClientRect(), g = game;
  h.style.transform = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.bottom + 26}px)`;
  if (ok) game.up++; else { game.left -= 3; setTimeout(() => { if (game === g) { c.classList.add('fall'); h.style.transform = ''; } }, 230); }
  beep(ok ? 'hop' : 'no'); $('#up').textContent = game.up + '층';
  setTimeout(() => { if (game === g) ask(); }, ok ? 380 : 750);
}
function stopGame() { clearInterval(clock); if (game) clearInterval(game.timer); game = null; }
function endGame() {
  const up = game.up, rec = up > S.best, won = up * 2; stopGame(); if (rec) S.best = up; best('up', up); S.pts += won; save();
  app.innerHTML = `<main class="end"><div class="wrap"><h1>${rec ? '새로운 최고 기록!' : '높이 올라갔어요!'}</h1><div class="hatch"><div class="f">${pal()}</div></div><div class="score"><span><b>+${won}</b>모은 별</span><span><b>${up}층</b>이번 기록</span><span><b>${S.best}층</b>최고 기록</span></div>${btn('game', '한 번 더')}${btn('leave', '놀이터로', 'line')}</div></main>`;
  beep('win'); ses = { over: true, kind: 'game' };
}

/* ───────── 확인 창 ───────── */
function modal(html) { $('dialog')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog>${html}</dialog>`); const d = $('dialog'); d.addEventListener('close', () => d.remove()); d.showModal(); }

/* ───────── 누르기 ───────── */
const again = () => { const v = $('.view')?.scrollTop || 0; show(); if ($('.view')) $('.view').scrollTop = v; }; // 보던 자리 그대로 다시 그리기
const go = t => { ses = null; if (location.hash === '#' + t) show(); else location.hash = t; };
const prize = (n, snd = 'coin') => { S.pts += n; save(); again(); beep(snd); };
const canBegin = () => { $('[data-act=begin]').disabled = !$('.grades [aria-pressed=true]') || !!$('.starters') && !$('.starters [aria-pressed=true]'); };
const BACKTO = { abc: 'abc', dungeon: 'dungeon', tower: 'tower', daily: 'home', shop: 'shop', quest: 'quest', study: 'note', wrong: 'note' };
const ACT = {
  grade(b) { const v = $('#name').value; document.querySelectorAll('.grades .btn').forEach(x => x.setAttribute('aria-pressed', x === b)); canBegin(); $('#name').value = v; },
  starter(b) { document.querySelectorAll('.starters button').forEach(x => x.setAttribute('aria-pressed', x === b)); canBegin(); beep('tap'); },
  begin() { const g = +$('.grades [aria-pressed=true]').dataset.g; if (g !== S.grade) { S.daily = null; S.skill = {}; if (S.grade) refitMissions(today(), g); S.stage = 0; S.tower.q = null; } S.grade = g; S.name = $('#name').value.trim(); const st = $('.starters [aria-pressed=true]'); if (st) { S.own[st.dataset.i] = 1; S.buddy = +st.dataset.i; } setup = false; save(); navigator.storage?.persist?.().catch(() => { }); go(tab()); },
  setup() { setup = true; hello(); },
  daily() {
    if (eggs() >= DAILY) return show();
    if (S.daily?.date !== day() || S.daily.grade !== S.grade) { S.daily = newSes('daily', dailySet(S.grade, seenOf(), stageLv)); save(); }
    start(S.daily);
  },
  practice(b) { start(newSes('practice', draw(b.dataset.s, lvOf(b.dataset.s), 10, seenOf()))); },
  study(b) { studyCard(b.dataset.k); },
  endless() { start(newSes('practice', endless(lvOf('math'), 10))); },
  pics() { start(newSes('practice', picSet(S.grade, 10))); },
  cards(b) { const st = +b.dataset.i, all = abcCards(S.grade, st); deck = { L: st < 3 && S.grade === 1 ? all : shuffle(all).slice(0, 10), i: 0, st }; drawCard(); if (deck.L[0]) ACT.saycard(); },
  nextcard() { deck.i++; drawCard(); ACT.saycard(); },
  saycard() { if (canSpeak) speak({ s: 'eng', en: deck.L[deck.i][2] }); },
  abcgo(b) { $('dialog')?.close(); const st = +b.dataset.i; start({ ...newSes('abc', abcSet(S.grade, st, S.wrong, seenOf())), st }); },
  gostudy() { $('dialog').close(); start(newSes('study', plan)); },
  got(b) { const q = S.wrong[+b.dataset.i]; q.ok = q.ok ? 0 : 1; save(); const v = $('.view').scrollTop, open = [...document.querySelectorAll('.wq')].map(d => d.open); show(); document.querySelectorAll('.wq').forEach((d, i) => { d.open = open[i]; }); $('.view').scrollTop = v; beep('tap'); },
  wrong() { start(newSes('wrong', S.wrong.slice(0, 10))); },
  opt(b) { if (!cur.shown) { cur.sel = +b.dataset.i; drawQ(); beep('tap'); } },
  key(b) { if (cur.shown) return; const k = b.dataset.k; cur.txt = k === '지움' ? cur.txt.slice(0, -1) : k === '.' && (cur.txt.includes('.') || !cur.txt) || cur.txt.length > 8 ? cur.txt : cur.txt + k; drawQ(); },
  put(b) { if (!cur.shown) { cur.put.push(+b.dataset.i); drawQ(); beep('tap'); } },
  unput(b) { if (!cur.shown) { cur.put.splice(+b.dataset.i, 1); drawQ(); } },
  check() { check(); }, next, speak() { speak(cur.q); },
  quit() {
    if (game) return go('play');
    modal(`${pal('sad')}<h2>그만할까요?</h2><p>${ses.kind === 'daily' || ses.kind === 'tower' ? '여기까지 한 것은 저장돼요. 오늘 안에 이어서 할 수 있어요.' : '지금 멈추면 처음부터 다시 해야 해요.'}</p>${btn('stay', '계속 풀기')}${btn('leave', '그만하기', 'line')}`);
  },
  stay() { $('dialog').close(); },
  leave() { const k = ses?.kind; $('dialog')?.close(); go(BACKTO[k] || 'play'); },
  
  home() { go(BACKTO[ses?.kind] || 'play'); },
  boss() { start({ ...newSes('boss', mixSet(S.grade, 9, seenOf(), lvOf)), hearts: 3, goal: 7, mon: S.boss % MONSTERS.length }); },
  help,
claim(b) { const m = b.dataset.m; if (!ready(m)) return; today().got.push(m); prize(MISSIONS[m][3]); },
  stamp() { const t = today(); if (t.att) return; const n = STAMPS[S.att % 7]; t.att = 1; S.att++; month().n++; prize(n, 'stamp'); },
  monthly() { if (!monthReady()) return; const k = MONTHLY[S.mon.got][1]; S.mon.got++; S.free += k; prize(0, 'rare'); modal(`${icon('pass')}<h2>뽑기권 ${k}장을 받았어요!</h2><p>친구들 → 상점에서 무료로 뽑을 수 있어요.</p>${btn('stay', '좋아요!')}`); },
  dun() {
    const i = rooms(), w = new Date().getDay(), s = dungeonOf(S.grade, w); if (i > 2) return go('dungeon');
    start({ ...newSes('dungeon', s === 'mix' ? mixSet(S.grade, 10, seenOf(), lvOf, ROOMS[i][2]) : draw(s, lvOf(s) + ROOMS[i][2], 10, seenOf())), hearts: 3, goal: 8, mon: w, room: i, twice: s === 'mix' ? 2 : 1 });
  },
  climb() { const t = tower(); if (t.over) return go('tower'); if (!t.q) { setTowerQ(); save(); } start({ ...newSes('tower', [t.q]), hearts: 1, goal: 1e9, help: t.help }); },
  box() { const t = today(); if (t.box || t.got.length < t.list.length) return; t.box = 1; prize(100, 'win'); },
  tale() { const { reg, step } = where(), x = REGIONS[reg]; modal(`${step === 4 ? monster(x[6]) : guide()}<h2>${x[4][step]}</h2><p>${x[5][step]}</p>${btn('goquest', '도전!', 'gold')}${btn('stay', '나중에', 'line')}`); },
  goquest() { $('dialog').close(); startQuest(); },
  request: startQuest,
  pull(b) { const n = +b.dataset.n; if (S.pts < PRICE[n]) return; S.pts -= PRICE[n]; const got = [...Array(n)].map(pullOne); save(); reveal(got); },
  freepull() { if (!S.free) return; S.free--; const got = [pullOne()]; save(); reveal(got); },
  item(b) {
    const i = +b.dataset.i, [slot, name, price] = ITEMS[i];
    if (S.items.includes(i)) { if (S.wear[slot] === i) delete S.wear[slot]; else S.wear[slot] = i; save(); again(); return beep('wear'); }
    if (!price) return modal(`${itemArt(i)}<h2>${name}</h2><p>모험에서 ${REGIONS.find(x => x[7] === i)[0]}의 대장을 이기면 받을 수 있어요.</p>${btn('stay', '알겠어요')}`);
    if (S.pts < price) return modal(`${itemArt(i)}<h2>별이 ${comma(price - S.pts)}개 더 필요해요</h2><p>문제를 풀거나 미션을 하면 별을 모을 수 있어요.</p>${btn('stay', '알겠어요')}`);
    modal(`${friend(S.buddy, '', { ...S.wear, [slot]: i })}<h2>${name}</h2><p>별 ${comma(price)}개로 살까요? 지금 별이 ${comma(S.pts)}개 있어요.</p>${btn('buy', `사기 ${stars(price)}`, 'gold', `data-i="${i}"`)}${btn('stay', '다음에', 'line')}`);
  },
  buy(b) { const i = +b.dataset.i, [slot, , price] = ITEMS[i]; $('dialog').close(); if (S.items.includes(i) || !price || S.pts < price) return; S.pts -= price; S.items.push(i); S.wear[slot] = i; save(); again(); beep('wear'); },
  ticket(b) { const k = b.dataset.k, [name, price] = TICKETS[k]; modal(`${ticketArt(k)}<h2>${name}</h2><p>별 ${comma(price)}개로 바꿀까요?<br>바꾸면 별이 ${comma(S.pts - price)}개 남아요.</p>${btn('buyticket', `바꾸기 ${stars(price)}`, 'gold', `data-k="${k}"`)}${btn('stay', '더 모을래요', 'line')}`); },
  buyticket(b) {
    const k = b.dataset.k, [name, price] = TICKETS[k]; $('dialog').close(); if (S.pts < price) return;
    if (S.tickets.length >= 100) { const i = S.tickets.findLastIndex(t => t[2]); if (i < 0) return; S.tickets.splice(i, 1); } // 오래전에 쓴 것부터 정리
    S.pts -= price; S.tickets.unshift([k, day(), '']); save(); again(); beep('rare');
    modal(`${ticketArt(k)}<h2>${name}을 얻었어요!</h2><p>쓰고 싶을 때 '내 선물권'에서 쓰기를 눌러요.</p>${btn('stay', '좋아요!')}`);
  },
  useticket(b) { const i = +b.dataset.i, [k] = S.tickets[i]; modal(`${ticketArt(k)}<h2>${TICKETS[k][0]}</h2><p>아빠에게 이 화면을 보여 주세요.<br><b>약속한 선물을 받은 뒤에</b> 아빠가 눌러요. 한 번 쓰면 되돌릴 수 없어요.</p>${btn('doneticket', '아빠 확인 완료', 'gold', `data-i="${i}"`)}${btn('stay', '아직 안 쓸래요', 'line')}`); },
  doneticket(b) { const t = S.tickets[+b.dataset.i]; $('dialog').close(); if (!t || t[2]) return; t[2] = day(); save(); again(); beep('win'); },
  pal(b) { const t = ses?.kind === 'shop' ? 'friends' : 'home'; S.buddy = +b.dataset.i; save(); go(t); },
  meet(b) { const i = +b.dataset.i, a = abilityOf(i); modal(`${friend(i, '', i === S.buddy ? S.wear : null)}<h2>${nameOf(i)} ${badge(i)}</h2><p>레벨 ${lv(i)}${lv(i) < MAXLV ? '' : ' (최고)'}<br><b>${a.name}</b>: ${a.say}<br>한 판에 ${helpOf(i)}번 · 정답마다 보너스 별 +${gradeOf(i) + lv(i) - 1}</p>${i === S.buddy ? '' : btn('pal2', '짝꿍 하기', '', `data-i="${i}"`)}${btn('stay', '닫기', 'line')}`); },
  pal2(b) { $('dialog').close(); S.buddy = +b.dataset.i; save(); show(); },
  game: startGame, hop(b) { hop(+b.dataset.i); },
  sw(b) { const k = b.dataset.k; setSound({ [k]: !sset[k] }); again(); $(`[data-k=${k}]`).focus({ preventScroll: true }); beep('tap'); },
  vol(b) { setSound({ vol: b.dataset.k }); again(); $(`[data-k=${b.dataset.k}]`).focus({ preventScroll: true }); },
  reset() { modal(`<h2>기록을 모두 지울까요?</h2><p>${fam ? '이 휴대폰과 가족 코드에 저장된 ' + (S.name ? esc(S.name) + '의 ' : '이 아이의 ') : '친구들과 학습 '}기록이 사라지고 되돌릴 수 없어요. 어른과 함께 정해 주세요.${S.tickets.some(t => !t[2]) ? '<br><b>아직 쓰지 않은 선물권도 사라져요!</b>' : ''}</p><p id="err" role="alert"></p>${btn('stay', '지우지 않기')}${btn('wipe', '모두 지우기', 'line')}`); },
  async wipe(b) {
    if (fam && online) { b.disabled = true; try { await api('remove', fam); } catch (e) { if (e.message !== 'no-family') { b.disabled = false; $('#err').textContent = why(e); return; } } setFam(null); }
    $('dialog')?.close(); S = fresh(); save(); go('home');
  },
  async makecode(b) {
    b.disabled = true; b.textContent = '만드는 중…';
    try { const kid = newKid(), { code } = await api('create', { kid, save: S }); setFam({ code, kid }); state = 'ok'; if (!playing()) show(); modal(`<h2>가족 코드를 만들었어요</h2><div class="code">${dash(code)}</div><p>휴대폰을 바꿀 때 꼭 필요해요. 지금 화면을 찍어 두거나 적어 두세요.</p>${btn('stay', '적어 두었어요')}`); }
    catch (e) { if (b.isConnected) { b.disabled = false; b.textContent = '가족 코드 만들기'; } modal(`<h2>만들지 못했어요</h2><p>${why(e)}</p>${btn('stay', '닫기')}`); }
  },
  async copy(b) { try { await navigator.clipboard.writeText(dash(fam.code)); b.textContent = '복사했어요'; } catch { b.textContent = '위의 코드를 직접 적어 주세요'; } },
  code() { modal(`<h2>가족 코드 넣기</h2><p>다른 휴대폰에서 만든 8글자 코드를 넣어 주세요.${fam ? '' : '<br><b>처음이라면 넣지 않아도 돼요.</b> 닫고 시작한 뒤, 오른쪽 위 톱니바퀴(설정)에서 만들 수 있어요.'}</p><label for="code" hidden>가족 코드</label><input type="text" id="code" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345" value="${fam ? dash(fam.code) : ''}"><p id="err" role="alert"></p>${btn('opencode', '찾기')}${btn('stay', '닫기', 'line')}`); },
  async opencode(b) {
    b.disabled = true; $('#err').textContent = '';
    try {
      const { code, kids } = await api('open', { code: $('#code').value });
      if (!$('#code')) return; // 기다리는 동안 창을 닫았다
      found = { code, kids };
      const others = kids.filter(k => k.kid !== fam?.kid), lose = S.hatched + S.right > 0 && !fam;
      modal(`<h2>누구인가요?</h2><p>${lose ? '저장된 아이를 고르면 이 휴대폰에 있던 기록은 그 아이의 기록으로 바뀌어요.' : '이 휴대폰에서 이어서 할 아이를 골라 주세요.'}</p>${others.map(k => btn('kid', `${k.save.name ? esc(k.save.name) : '이름 없음'} · ${k.save.grade}학년 · 친구 ${Object.keys(k.save.own).length}명`, 'line', `data-i="${kids.indexOf(k)}"`)).join('')}${btn('newkid', lose ? '이 휴대폰 기록을 새로 추가' : '새 아이로 시작')}${btn('stay', '닫기', 'line')}`);
    } catch (e) { if ($('#err')) { $('#err').textContent = why(e); b.disabled = false; } }
  },
  async kid(b) {
    const k = found.kids[+b.dataset.i]; if (!await flush()) return;
    $('dialog')?.close(); setFam({ code: found.code, kid: k.kid }); adopt(k.save); state = 'ok'; setup = false; go('home');
  },
  async newkid() {
    if (!await flush()) return;
    const had = fam; $('dialog')?.close(); setFam({ code: found.code, kid: newKid() }); state = 'wait';
    if (had) { S = fresh(); try { localStorage.removeItem(KEY); } catch { } }
    if (S.grade) { save(); show(); } else go('home');
  }
};
let found = null;
// 아이를 바꾸기 전에 지금 아이의 기록을 먼저 서버에 올립니다
async function flush() {
  if (!fam || !S.grade) return true;
  try { await api('save', { ...fam, save: S }); return true; } catch (e) { modal(`<h2>아직 바꿀 수 없어요</h2><p>지금 아이의 기록을 먼저 저장해야 해요. ${why(e)}</p>${btn('stay', '닫기')}`); return false; }
}
// 문제은행: 우리 학년부터 먼저, 나머지 학년(난이도가 오르면 필요하다)은 그다음에 조용히 받는다
const loading = {};
const loadBank = g => loading[g] ||= globalThis.BANKS?.[g] ? Promise.resolve() : new Promise((ok, no) => { const el = document.createElement('script'); el.src = `js/bank/g${g}.js`; el.onload = ok; el.onerror = () => { el.remove(); delete loading[g]; no(Error('bank')); }; document.head.append(el); });
const loadAll = () => (S.grade ? loadBank(S.grade) : Promise.resolve()).then(() => Promise.all([1, 2, 3, 4, 5, 6].map(loadBank)));
const NEEDS = new Set(['daily', 'practice', 'study', 'boss', 'dun', 'climb', 'goquest', 'request', 'game', 'pics', 'cards', 'abcgo']);
const loaded = () => [1, 2, 3, 4, 5, 6].every(g => globalThis.BANKS?.[g]);
document.addEventListener('click', async e => {
  const b = e.target.closest('[data-act],[data-tab]'); if (!b || b.disabled) return;
  if (b.dataset.tab) return go(b.dataset.tab);
  if (NEEDS.has(b.dataset.act) && !loaded()) {
    b.disabled = true;
    try { await loadAll(); } catch { b.disabled = false; return modal(`${pal('sad')}<h2>문제를 받지 못했어요</h2><p>인터넷이 연결되어 있는지 확인하고 다시 눌러 주세요.</p>${btn('stay', '알겠어요')}`); }
    b.disabled = false; if (!b.isConnected) return;
  }
  ACT[b.dataset.act](b);
});
document.addEventListener('keydown', e => {
  if (!cur || !ses || ses.over || game || cur.shown || cur.q.t !== 'num') return;
  if (/^[\d.]$/.test(e.key)) ACT.key({ dataset: { k: e.key } }); else if (e.key === 'Backspace') ACT.key({ dataset: { k: '지움' } }); else if (e.key === 'Enter' && cur.txt) { e.preventDefault(); check(); }
});
// 휴대폰의 뒤로 가기 버튼
addEventListener('hashchange', () => {
  const h = location.hash;
  if (h === '#quiz' && ses || h === '#game' && (game || ses?.over)) return;
  show();
});
let opened = day();
addEventListener('online', () => later(0));
document.addEventListener('visibilitychange', () => { if (!document.hidden) later(0); if (!document.hidden && opened !== day()) { opened = day(); if (!ses && !game && !setup) show(); } });

const boot = d => {
  if (d?.ses && !d.ses.over && S.grade) { ses = d.ses; if (ses.kind === 'tower') return show(); if (ses.kind === 'daily') { if (S.daily?.date !== day()) { ses = null; return show(); } ses = S.daily; } next(); }
  else show();
};
window.claude?.hot?.snapshot?.(() => ({ ses }));
if (window.claude?.hot?.ready) claude.hot.ready(boot); else boot(window.claude?.hot?.data);
loadAll().catch(() => { });
connect(); later(0);
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
}
