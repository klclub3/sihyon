{
const $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const rich = s => esc(s).replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>');
const reduced = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ───────── 저장: 이 기기(localStorage)가 먼저, 가족 코드가 있으면 서버(Neon)에도 ───────── */
const KEY = 'todayegg:v1';
const fresh = () => ({ v: 1, at: 0, name: '', grade: 0, sound: true, hatched: 0, buddy: -1, right: 0, seen: {}, stat: {}, log: {}, wrong: [], best: 0, daily: null });
let S = fresh();
try { const j = localStorage.getItem(KEY); if (j) S = cleanSave(JSON.parse(j)); } catch { }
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
const seenOf = () => new Proxy(S.seen, { get: (t, id) => t[hash(String(id))] });

/* ───────── 날짜 ───────── */
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const ago = n => { const d = new Date(); d.setHours(12); d.setDate(d.getDate() - n); return day(d); };
const doneToday = () => !!S.log[day()]?.done;
function streak() { let n = 0, i = doneToday() ? 0 : 1; while (S.log[ago(i)]?.done) { n++; i++; } return n; }
const count = right => { const l = S.log[day()] ||= { n: 0, ok: 0 }; l.n++; if (right) { l.ok++; S.right++; } };

/* ───────── 소리 ───────── */
let ac;
function beep(notes) {
  if (!S.sound) return;
  try {
    ac ||= new (window.AudioContext || webkitAudioContext)(); ac.resume();
    notes.forEach(([f, t, l = .14]) => { const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.18, s); g.gain.exponentialRampToValueAtTime(.001, s + l); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + l); });
  } catch { }
}
const SND = { ok: [[660, 0], [990, .1, .25]], no: [[260, 0], [200, .13, .25]], tap: [[520, 0, .06]], win: [[523, 0], [659, .13], [784, .26], [1047, .4, .5]] };
const canSpeak = 'speechSynthesis' in window;
function speak(q) {
  try {
    speechSynthesis.cancel();
    const t = q.en || q.q.replace(/\{(\d+)\/(\d+)\}/g, '$2분의 $1').replace(/□/g, ' 네모 ').replace(/ - /g, ' 빼기 ').replace(/\+/g, ' 더하기 ').replace(/×/g, ' 곱하기 ').replace(/÷/g, ' 나누기 ').replace(/=/g, ' 은 ');
    const u = new SpeechSynthesisUtterance(t); u.lang = q.en ? 'en-US' : 'ko-KR'; u.rate = .9; speechSynthesis.speak(u);
  } catch { }
}

/* ───────── 화면 틀 ───────── */
const TABS = { home: '학습 길', play: '놀이터', friends: '친구들', log: '기록' };
let ses = null, game = null, setup = false;
const tab = () => { const h = location.hash.slice(1); return TABS[h] ? h : 'home'; };
const btn = (act, text, cls = '', more = '') => `<button class="btn ${cls}" data-act="${act}" ${more}>${text}</button>`;

function show() {
  stopGame(); ses = null;
  if (!S.grade || setup) return hello();
  const t = tab();
  app.innerHTML = `<header class="top"><div class="wrap"><button class="chip" data-act="setup" aria-label="학년 바꾸기">${S.grade}학년</button><span class="chip" aria-label="연속 ${streak()}일">${icon('flame')}${streak()}</span><span class="chip" aria-label="맞힌 문제 ${S.right}개">${icon('star')}${S.right}</span></div></header>
  <main class="view">${{ home, play, friends, log }[t]()}</main>
  <nav class="tabs"><div class="wrap">${Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" ${k === t ? 'aria-current="page"' : ''}>${icon(k)}${v}</button>`).join('')}</div></nav>`;
  if (t === 'home') { const v = $('.view'), n = $('.now') || $('.next'); if (n) v.scrollTop += n.getBoundingClientRect().top - v.getBoundingClientRect().top - v.clientHeight * .42; }
}

function hello() {
  const g = S.grade;
  app.innerHTML = `<main class="hello"><header><div class="wrap">${guide()}<div><h1>오늘의 알</h1><p><b>매일 10문제,<br>알에서 새 친구가 태어나요!</b></p></div></div></header>
  <section class="wrap stack"><h2>몇 학년인가요?</h2><div class="grades">${[1, 2, 3, 4, 5, 6].map(n => btn('grade', n + '학년', 'line', `data-g="${n}" aria-pressed="${n === g}"`)).join('')}</div>
  <div><label for="name">별명 (안 써도 돼요)</label><input type="text" id="name" maxlength="10" autocomplete="off" value="${esc(S.name)}"></div>
  ${online && !g ? btn('code', '가족 코드가 있어요', 'line') : ''}${btn('begin', g && setup ? '저장하기' : '시작하기', '', g ? '' : 'disabled')}</section></main>`;
}

/* ───────── 학습 길 ───────── */
function home() {
  const cyc = Math.floor(S.hatched / 30) * 30, at = S.hatched % 30, today = doneToday();
  const X = [0, 78, 92, 0, -84, -80], Y = i => 142 + i * 128;
  const d = S.daily?.date === day() ? S.daily : null, solved = d ? d.solved : 0;
  return LANDS.map(([name, l, , dk, deco], c) => {
    const nodes = [0, 1, 2, 3, 4, 5].map(i => {
      const k = c * 6 + i, pos = `margin-left:calc(var(--h) + ${X[i]}px);top:${Y(i)}px`;
      if (k < at) return `<button class="node done" style="--h:-44px;${pos}" data-act="meet" data-i="${k}" aria-label="${FRIENDS[k][0]} 만나기">${friend(k)}</button>`;
      if (k === at && !today) return `<button class="node now" style="--h:-61px;--p:${solved * 10};${pos}" data-act="daily" aria-label="오늘의 알, 10문제 중 ${solved}문제 풀었어요"><span class="call">${solved ? `이어서 하기 ${solved}/10` : '오늘의 알 깨기!'}</span>${egg(solved / 10, k)}</button>`;
      return `<div class="node lock ${k === at ? 'next' : ''}" style="--h:-37px;${pos}">${k === at ? '<span class="call">내일 만나요!</span>' : ''}${egg(0, k, true)}</div>`;
    }).join('');
    let road = `M190 ${c ? -90 : Y(0)}`; if (c) road += `C110 -60 190 0 190 ${Y(0)}`;
    for (let i = 0; i < 5; i++) { const m = (Y(i) + Y(i + 1)) / 2; road += `C${190 + X[i]} ${m} ${190 + X[i + 1]} ${m} ${190 + X[i + 1]} ${Y(i + 1)}`; }
    if (c < 4) road += `C110 ${Y(5) + 50} 110 700 150 930`;
    const spots = [[44, 76], [334, 96], [70, 290], [62, 420], [322, 500], [336, 640], [300, 780], [34, 700]];
    const mine = c === Math.floor(at / 6);
    return `<section class="land" style="--l:${l};--d:${dk}"><div class="sign"><p>${c + 1}번째 마을</p><h2>${name}</h2></div><svg width="380" height="850" viewBox="0 0 380 850" style="overflow:visible" aria-hidden="true"><path d="${road}" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="30" stroke-linecap="round"/><path d="${road}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 20" stroke-linecap="round"/>${spots.map(([x, y], k) => deco(x, y, k)).join('')}</svg><div class="path">${nodes}${mine ? `<div class="buddy" style="margin-left:${-42 + (X[at % 6] > 0 ? -90 : at % 6 === 0 ? -112 : at % 6 === 3 ? 100 : 98)}px;top:${Y(at % 6)}px">${friend(S.buddy)}</div>` : ''}</div></section>`;
  }).join('') + (cyc ? `<p class="wrap pad small">${cyc / 30}번 여행을 마치고 다시 걷는 길이에요.</p>` : '');
}

/* ───────── 놀이터 ───────── */
const hills = '<svg class="back" viewBox="0 0 400 196" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><circle cx="352" cy="38" r="24" fill="#ffe14d"/><g fill="#fff"><path d="M180 88h84a16 16 0 0 0-4-32 24 24 0 0 0-46-6 20 20 0 0 0-34 38z"/><path d="M288 160h104a19 19 0 0 0-6-37 28 28 0 0 0-54-6 24 24 0 0 0-44 43z"/></g><path d="M0 170q90-46 190-8t210 6v40H0z" fill="#7cc744"/><path d="M0 186q120-26 400 0v20H0z" fill="#5cab2b"/></svg>';
function play() {
  const subs = subjectsOf(S.grade), n = S.wrong.length;
  return `<div class="wrap pad stack"><button class="tile game" data-act="game">${hills}<div><h2>구름 계단</h2><p>60초 동안 높이높이!<br>최고 기록 ${S.best}층</p></div><div class="pal">${friend(S.buddy)}</div></button>
  ${n ? `<button class="tile wrongs" data-act="wrong">${guide()}<div><h2>다시 풀기 ${n}문제</h2><p>틀렸던 문제를 맞히면 여기서 사라져요</p></div></button>` : ''}
  <h2>과목 골라 풀기</h2><div class="subs">${subs.map((s, i) => `<button class="tile ${i === subs.length - 1 && subs.length % 2 ? 'wide' : ''}" style="--b:var(--${s});--s:var(--${s}2)" data-act="practice" data-s="${s}">${subArt(s)}<b>${SUBJ[s]}</b></button>`).join('')}</div></div>`;
}

/* ───────── 친구들 ───────── */
function friends() {
  const have = Math.min(30, S.hatched);
  return `<div class="wrap pad"><div class="pair">${friend(S.buddy)}<div><h2>${S.buddy < 0 ? '노른이' : FRIENDS[S.buddy][0]}</h2><p><b>지금 함께하는 짝꿍이에요.<br>친구를 누르면 짝꿍이 바뀌어요.</b></p></div></div>
  <h2 style="margin-top:22px">만난 친구 ${have} / 30</h2><div class="dex"><button data-act="buddy" data-i="-1" aria-pressed="${S.buddy < 0}">${guide()}노른이</button>${FRIENDS.map((f, i) => i < have ? `<button data-act="buddy" data-i="${i}" aria-pressed="${S.buddy === i}">${friend(i)}${f[0]}</button>` : `<button disabled>${egg(0, i, true)}?</button>`).join('')}</div></div>`;
}

/* ───────── 기록 ───────── */
function log() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate();
  const days = Object.values(S.log).filter(l => l.done).length;
  const cells = [...Array(first)].map(() => '<i></i>').join('') + [...Array(last)].map((_, i) => { const k = day(new Date(y, m, i + 1)), l = S.log[k]; return `<div class="${l?.done ? 'hit' : ''} ${k === day() ? 'now' : ''}" ${l?.done ? `aria-label="${i + 1}일 완료"` : ''}>${l?.done ? friend(l.f) : i + 1}</div>`; }).join('');
  const st = Object.keys(SUBJ).filter(s => S.stat[s]), weak = st.filter(s => S.stat[s][1] >= 10).sort((a, b) => S.stat[a][0] / S.stat[a][1] - S.stat[b][0] / S.stat[b][1])[0];
  return `<div class="wrap pad stack"><h1>${S.name ? esc(S.name) + '의 기록' : '나의 기록'}</h1>
  <div class="box big"><div><b>${streak()}일</b><span>연속으로 했어요</span></div><div><b>${days}일</b><span>알을 깼어요</span></div><div><b>${S.right}개</b><span>한 번에 맞혔어요</span></div></div>
  <div class="box"><h3>${m + 1}월</h3><div class="cal">${[...'일월화수목금토'].map(d => `<i>${d}</i>`).join('')}${cells}</div></div>
  <div class="box"><h3>과목별 정답률</h3>${st.length ? st.map(s => { const [r, t] = S.stat[s], p = Math.round(r / t * 100); return `<div class="bar"><span>${SUBJ[s]}</span><div><i style="width:${p}%;background:var(--${s})"></i></div><span>${p}% (${t}문제)</span></div>`; }).join('') + (weak ? `<p style="margin-top:14px"><b>${SUBJ[weak]}</b> 연습을 조금 더 하면 좋아요.</p>` : '') : '<p class="small" style="margin-top:8px">문제를 풀면 여기에 나타나요.</p>'}</div>
  ${online ? `<div class="box stack"><h3>가족 코드</h3>${fam ? `<div class="code">${dash(fam.code)}</div><p class="small" id="sync" role="status">${syncText()}</p><p>새 휴대폰에서 이 코드를 넣으면 기록이 이어져요. 사진을 찍거나 적어 두고, 가족에게만 알려 주세요.</p>${btn('copy', '코드 복사하기', 'line')}` : `<p>코드를 만들면 휴대폰을 바꾸거나 잃어버려도 기록을 되찾을 수 있어요. 별명과 학습 기록만 저장해요.</p>${btn('makecode', '가족 코드 만들기')}`}${btn('code', fam ? '다른 아이로 바꾸기' : '가족 코드 넣기', 'line')}</div>` : ''}
  <div class="box stack"><h3>설정</h3>${btn('sound', S.sound ? '소리 끄기' : '소리 켜기', 'line')}${btn('setup', '학년·별명 바꾸기', 'line')}<button class="link" data-act="reset">기록 모두 지우기</button>
  <p class="small">기록은 이 휴대폰에 자동으로 저장돼요. ${online && !fam ? '브라우저의 사이트 데이터를 지우면 함께 지워지니 가족 코드를 만들어 두세요.' : ''}</p><claude-share></claude-share></div></div>`;
}

/* ───────── 문제 풀기 ───────── */
// ses = { kind, queue, solved, total, miss: {id:1}, first: 한 번에 맞힌 수, combo }
const newSes = (kind, queue) => ({ kind, date: day(), grade: S.grade, queue, solved: 0, total: queue.length, miss: {}, first: 0, combo: 0 });
let cur = null; // 지금 화면의 답 상태
function start(s) {
  stopGame(); ses = s;
  if (location.hash !== '#quiz') location.hash = 'quiz';
  next();
}
function next() {
  if (!ses.queue.length) return finish();
  const q = ses.queue[0];
  cur = { q, o: q.t === 'mc' ? shuffle(q.o) : q.t === 'ord' ? mix(q) : q.o, sel: null, txt: '', put: [], shown: false };
  drawQ();
}
const mix = q => { let o; do o = shuffle(q.o); while (o.join(' ') === q.a); return o; };
const plain = s => s.replace(/[{}]/g, '');
function drawQ() {
  const { q, o, sel, txt, put, shown } = cur, right = shown && ans() === q.a, ready = q.t === 'num' ? txt : q.t === 'ord' ? put.length === o.length : sel != null;
  const old = $('.q'), y = old?.scrollTop || 0;
  let body = '';
  if (q.t === 'mc' || q.t === 'ox') body = `<div class="opts ${q.t === 'ox' ? 'two ox' : o.every(x => plain(x).length < 7) ? 'two' : ''}">${o.map((x, i) => `<button class="opt ${q.t === 'ox' ? x : ''} ${shown ? x === q.a ? 'good' : i === sel ? 'bad' : '' : i === sel ? 'on' : ''}" data-act="opt" data-i="${i}" aria-pressed="${i === sel}">${rich(x)}</button>`).join('')}</div>`;
  if (q.t === 'num') body = `<div class="num" aria-live="polite">${txt}</div>${shown ? '' : `<div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, '지움'].map(k => `<button data-act="key" data-k="${k}">${k}</button>`).join('')}</div>`}`;
  if (q.t === 'ord') body = `<div class="slots">${put.map((k, i) => `<button class="word" data-act="unput" data-i="${i}">${esc(o[k])}</button>`).join('')}</div><div class="words">${o.map((w, i) => `<button class="word" data-act="put" data-i="${i}" ${put.includes(i) ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>`;
  const again = ses.miss[q.id];
  app.innerHTML = `<header class="qtop"><div class="wrap"><button class="x" data-act="quit" aria-label="그만하기">${icon('close')}</button><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${ses.total}" aria-valuenow="${ses.solved}"><i style="width:${(ses.solved + (right ? 1 : 0)) / ses.total * 100}%"></i></div>${ses.kind === 'daily' ? `<div class="e">${egg((ses.solved + (right ? 1 : 0)) / ses.total, S.hatched % 30)}</div>` : `<b>${ses.solved}/${ses.total}</b>`}</div></header>
  <main class="q"><div class="wrap"><span class="tag" style="--b:var(--${q.s})">${SUBJ[q.s]}${again && !shown ? ' · 한 번 더!' : ''}</span>
  <div class="ask">${friend(S.buddy, shown && !right ? 'sad' : '')}<div class="say">${canSpeak ? `<button class="spk" data-act="speak" aria-label="문제 듣기">${icon('sound')}</button>` : ''}${rich(q.q)}</div></div>
  ${q.art ? q.art.clock ? clockArt(...q.art.clock) : dotsArt(q.art.dots) : ''}${body}</div></main>
  <footer class="foot ${shown ? right ? 'good' : 'bad' : ''}"><div class="wrap">${shown ? `<div class="fb" role="status"><h2>${right ? ses.combo > 2 ? `${ses.combo}번 연속 정답!` : pick(['정답이에요!', '잘했어요!', '훌륭해요!']) : `정답은 ${rich(q.a)}`}</h2><p>${rich(q.e)}</p></div>${btn('next', '계속하기', right ? 'green' : 'red')}` : btn('check', '확인', '', ready ? '' : 'disabled')}</div></footer>`;
  $('.q').scrollTop = y;
}
const ans = () => { const { q, o, sel, txt, put } = cur; return q.t === 'num' ? String(Number(txt)) === String(Number(q.a)) ? q.a : txt : q.t === 'ord' ? put.map(i => o[i]).join(' ') : o[sel]; };
function check() {
  const q = cur.q, ok = ans() === q.a, first = !ses.miss[q.id];
  cur.shown = true;
  if (first) {
    count(ok);
    const st = S.stat[q.s] ||= [0, 0]; st[1]++; if (ok) { st[0]++; ses.first++; }
    if (q.s !== 'math') S.seen[hash(q.id)] = (S.seen[hash(q.id)] || 0) + 1;
  }
  ses.queue.shift();
  if (ok) {
    ses.solved++; ses.combo++;
    if (ses.kind === 'wrong' && first) S.wrong = S.wrong.filter(w => w.id !== q.id);
  } else {
    ses.combo = 0; ses.miss[q.id] = 1; ses.queue.push(q); // 틀린 문제는 끝에서 다시 나온다
    if (!S.wrong.some(w => w.id === q.id)) S.wrong = [q, ...S.wrong].slice(0, 40);
  }
  if (ses.kind === 'daily' && !ses.queue.length) { S.log[day()] = { ...S.log[day()], done: 1, f: S.hatched % 30 }; S.hatched++; S.daily = null; }
  save(); drawQ(); beep(ok ? SND.ok : SND.no);
  $('.foot .btn').focus({ preventScroll: true });
}
function finish() {
  const { kind, first, total } = ses, f = (S.hatched + 29) % 30, daily = kind === 'daily';
  app.innerHTML = `<main class="end"><div class="wrap">${daily ? `<h1>${FRIENDS[f][0]}, 안녕!</h1><p>새 친구가 알에서 태어났어요.</p>` : `<h1>${first === total ? '모두 한 번에 맞혔어요!' : '끝까지 해냈어요!'}</h1>`}
  <div class="hatch">${daily ? `<div class="f">${friend(f)}</div><div class="s">${shell}</div><div class="g">${egg(1, f)}</div>` : `<div class="f">${friend(S.buddy)}</div>`}</div>
  <div class="score"><span><b>${first}/${total}</b>한 번에 정답</span>${daily ? `<span><b>${streak()}일</b>연속 도전</span>` : ''}</div>
  ${daily ? btn('pal', `${FRIENDS[f][0]}와(과) 짝꿍 하기`.replace('와(과)', hasFinal(FRIENDS[f][0]) ? '과' : '와'), '', `data-i="${f}"`) + btn('home', '계속하기', 'line') : btn('home', '계속하기')}</div></main>`;
  beep(SND.win); ses = { over: true, kind };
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
  <div class="base">${cloudSvg}</div><div class="hop">${friend(S.buddy)}</div></main>`;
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
  let q; do q = quick(S.grade); while (q.q === game.q?.q); game.q = q; game.o = shuffle([q.a, q.w]); game.lock = false;
  $('#gq').textContent = q.q;
  document.querySelectorAll('.cl').forEach((c, i) => { c.className = 'cl ' + 'ab'[i]; $('span', c).textContent = game.o[i]; });
  const h = $('.hop'); h.style.transition = 'none'; h.style.transform = ''; h.offsetWidth; h.style.transition = '';
}
function hop(i) {
  if (!game || game.lock) return; game.lock = true;
  const ok = game.o[i] === game.q.a, c = document.querySelectorAll('.cl')[i], h = $('.hop'), a = c.getBoundingClientRect(), b = h.getBoundingClientRect(), g = game;
  h.style.transform = `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top - b.bottom + 26}px)`;
  if (ok) game.up++; else { game.left -= 3; setTimeout(() => { if (game === g) { c.classList.add('fall'); h.style.transform = ''; } }, 230); }
  beep(ok ? SND.ok : SND.no); $('#up').textContent = game.up + '층';
  setTimeout(() => { if (game === g) ask(); }, ok ? 380 : 750);
}
function stopGame() { if (game) clearInterval(game.timer); game = null; }
function endGame() {
  const up = game.up, rec = up > S.best; stopGame(); if (rec) { S.best = up; save(); }
  app.innerHTML = `<main class="end"><div class="wrap"><h1>${rec ? '새로운 최고 기록!' : '높이 올라갔어요!'}</h1><div class="hatch"><div class="f">${friend(S.buddy)}</div></div><div class="score"><span><b>${up}층</b>이번 기록</span><span><b>${S.best}층</b>최고 기록</span></div>${btn('game', '한 번 더')}${btn('leave', '놀이터로', 'line')}</div></main>`;
  beep(SND.win); ses = { over: true, kind: 'game' };
}

/* ───────── 확인 창 ───────── */
function modal(html) { $('dialog')?.remove(); document.body.insertAdjacentHTML('beforeend', `<dialog>${html}</dialog>`); const d = $('dialog'); d.addEventListener('close', () => d.remove()); d.showModal(); }

/* ───────── 누르기 ───────── */
const go = t => { ses = null; if (location.hash === '#' + t) show(); else location.hash = t; };
const ACT = {
  grade(b) { const v = $('#name').value; document.querySelectorAll('.grades .btn').forEach(x => x.setAttribute('aria-pressed', x === b)); $('[data-act=begin]').disabled = false; $('#name').value = v; },
  begin() { const g = +$('.grades [aria-pressed=true]').dataset.g; if (g !== S.grade) S.daily = null; S.grade = g; S.name = $('#name').value.trim(); setup = false; save(); navigator.storage?.persist?.().catch(() => { }); go(tab()); },
  setup() { setup = true; hello(); },
  daily() {
    if (doneToday()) return show();
    if (S.daily?.date !== day() || S.daily.grade !== S.grade) { S.daily = newSes('daily', dailySet(S.grade, seenOf())); save(); }
    start(S.daily);
  },
  practice(b) { start(newSes('practice', draw(b.dataset.s, S.grade, b.dataset.s === 'math' ? 9 : 10, seenOf()))); },
  wrong() { start(newSes('wrong', S.wrong.slice(0, 10))); },
  opt(b) { if (!cur.shown) { cur.sel = +b.dataset.i; drawQ(); beep(SND.tap); } },
  key(b) { if (cur.shown) return; const k = b.dataset.k; cur.txt = k === '지움' ? cur.txt.slice(0, -1) : k === '.' && (cur.txt.includes('.') || !cur.txt) || cur.txt.length > 8 ? cur.txt : cur.txt + k; drawQ(); },
  put(b) { if (!cur.shown) { cur.put.push(+b.dataset.i); drawQ(); beep(SND.tap); } },
  unput(b) { if (!cur.shown) { cur.put.splice(+b.dataset.i, 1); drawQ(); } },
  check, next, speak() { speak(cur.q); },
  quit() {
    if (game) return go('play');
    modal(`${friend(S.buddy, 'sad')}<h2>그만할까요?</h2><p>${ses.kind === 'daily' ? '여기까지 한 것은 저장돼요. 오늘 안에 이어서 할 수 있어요.' : '지금 멈추면 처음부터 다시 해야 해요.'}</p>${btn('stay', '계속 풀기')}${btn('leave', '그만하기', 'line')}`);
  },
  stay() { $('dialog').close(); },
  leave() { const k = ses?.kind; $('dialog')?.close(); go(k === 'daily' ? 'home' : 'play'); },
  home() { go(ses?.kind === 'daily' ? 'home' : 'play'); },
  pal(b) { S.buddy = +b.dataset.i; save(); go('home'); },
  buddy(b) { S.buddy = +b.dataset.i; save(); const v = $('.view').scrollTop; show(); $('.view').scrollTop = v; beep(SND.tap); },
  meet(b) { const i = +b.dataset.i; modal(`${friend(i)}<h2>안녕, 나는 ${FRIENDS[i][0]}!</h2><p>${i + 1}번째 알에서 태어났어요.</p>${btn('pal2', '짝꿍 하기', '', `data-i="${i}"`)}${btn('stay', '닫기', 'line')}`); },
  pal2(b) { $('dialog').close(); S.buddy = +b.dataset.i; save(); show(); },
  game: startGame, hop(b) { hop(+b.dataset.i); },
  sound() { S.sound = !S.sound; save(); const v = $('.view').scrollTop; show(); $('.view').scrollTop = v; },
  reset() { modal(`<h2>기록을 모두 지울까요?</h2><p>${fam ? '이 휴대폰과 가족 코드에 저장된 ' + (S.name ? esc(S.name) + '의 ' : '이 아이의 ') : '친구들과 학습 '}기록이 사라지고 되돌릴 수 없어요. 어른과 함께 정해 주세요.</p><p id="err" role="alert"></p>${btn('stay', '지우지 않기')}${btn('wipe', '모두 지우기', 'line')}`); },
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
  code() { modal(`<h2>가족 코드 넣기</h2><p>8글자 코드를 넣어 주세요.</p><label for="code" hidden>가족 코드</label><input type="text" id="code" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-2345" value="${fam ? dash(fam.code) : ''}"><p id="err" role="alert"></p>${btn('opencode', '찾기')}${btn('stay', '닫기', 'line')}`); },
  async opencode(b) {
    b.disabled = true; $('#err').textContent = '';
    try {
      const { code, kids } = await api('open', { code: $('#code').value });
      if (!$('#code')) return; // 기다리는 동안 창을 닫았다
      found = { code, kids };
      const others = kids.filter(k => k.kid !== fam?.kid), lose = S.hatched + S.right > 0 && !fam;
      modal(`<h2>누구인가요?</h2><p>${lose ? '저장된 아이를 고르면 이 휴대폰에 있던 기록은 그 아이의 기록으로 바뀌어요.' : '이 휴대폰에서 이어서 할 아이를 골라 주세요.'}</p>${others.map(k => btn('kid', `${k.save.name ? esc(k.save.name) : '이름 없음'} · ${k.save.grade}학년 · 친구 ${Math.min(30, k.save.hatched)}명`, 'line', `data-i="${kids.indexOf(k)}"`)).join('')}${btn('newkid', lose ? '이 휴대폰 기록을 새로 추가' : '새 아이로 시작')}${btn('stay', '닫기', 'line')}`);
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
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-tab]'); if (!b || b.disabled) return;
  if (b.dataset.tab) return go(b.dataset.tab);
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
  if (d?.ses && !d.ses.over && S.grade) { ses = d.ses; if (ses.kind === 'daily') { if (S.daily?.date !== day()) { ses = null; return show(); } ses = S.daily; } next(); }
  else show();
};
window.claude?.hot?.snapshot?.(() => ({ ses }));
if (window.claude?.hot?.ready) claude.hot.ready(boot); else boot(window.claude?.hot?.data);
connect(); later(0);
if ('serviceWorker' in navigator && location.protocol === 'https:' && window.top === window) navigator.serviceWorker.register('sw.js').catch(() => { });
}
