// 실행: node tests/check.js  — 모든 문제의 형식과 수학 정답을 검사합니다.
const { mathQ, picSet, picQ, endless, abcSet, abcCards, ABC, PICS, MATH, TIER, bankQuestions, subjectsOf, dailySet, mixSet, draw, topicsOf, topicSet, baseLv, clampLv, quick } = require('../js/questions.js');
let bad = 0, count = 0;
const fail = (m, q) => { bad++; if (bad < 20) console.log('문제 있음:', m, JSON.stringify(q)); };
const val = s => { // '1{2/3}' → 숫자
  const m = String(s).match(/^(\d*)\{(\d+)\/(\d+)\}$/); return m ? +(m[1] || 0) + m[2] / m[3] : +String(s).replace(/,/g, '');
};
function check(q) {
  if (!q.q || !q.a || !q.e) fail('빈 칸', q);
  if (/undefined|NaN/.test(JSON.stringify(q))) fail('잘못된 값', q);
  if (q.t === 'mc') {
    if (new Set(q.o).size !== (q.s === 'math' && !q.st ? 4 : q.o.length)) fail('보기가 4개가 아님', q);
    if (!q.o.includes(q.a)) fail('정답이 보기에 없음', q);
    if (q.s === 'math' && q.o.every(x => !isNaN(val(x))) && new Set(q.o.map(x => val(x).toFixed(9))).size !== 4) fail('값이 같은 보기', q);
  }
  if (q.t === 'ox' && !'OX'.includes(q.a)) fail('O/X 아님', q);
  if (q.t === 'num' && !/^\d+(\.\d+)?$/.test(q.a)) fail('숫자 답 아님', q);
}
// 식으로 된 문제는 따로 계산해서 정답과 비교
function solve(q) {
  let x = q.q.replace(/ 의 값은\?$/, ' = □').split('\n').pop();
  if (!/^[\d\s.+\-×÷(){}\/=□]+$/.test(x)) return false;
  const js = s => s.replace(/\{(\d+)\/(\d+)\}/g, '($1/$2)').replace(/×/g, '*').replace(/÷/g, '/');
  const [l, r] = js(x).split('=').map(s => s.replace('□', `(${val(q.a)})`));
  if (Math.abs(eval(l) - eval(r)) > 1e-9) fail('계산이 틀림', q);
  return true;
}
let solved = 0; const table = {};
for (let g = 1; g <= 6; g++) {
  for (const f of MATH[g]) for (let i = 0; i < 1500; i++) { const q = f(); check(q); solved += solve(q); }
  for (const s of subjectsOf(g)) if (s !== 'math') { const b = bankQuestions(s, g); count += b.length; (table[g] ||= []).push(`${s} ${b.length}`); b.forEach(check); if (new Set(b.map(q => q.id)).size !== b.length) fail('중복', { s, g }); }
  for (let i = 0; i < 300; i++) { const d = dailySet(g, {}); if (d.length !== 10 || new Set(d.map(q => q.id)).size !== 10) fail('하루 문제 수', d); const m = mixSet(g, 9, {}); if (m.length !== 9 || new Set(m.map(q => q.id)).size !== 9) fail('대결 문제 수', m); const k = quick(g); if (k.a === k.w || /undefined/.test(k.w)) fail('빠른 문제', k); }
}
// 문제은행 v2: 원본(bank/*.json)과 보기·정답이 같은지, 수학 답을 따로 계산해서 맞는지
const fs = require('fs'), SUB = { 국어: 'kor', 수학: 'math', 통합교과: 'int', 사회: 'soc', 과학: 'sci', 영어: 'eng' }, un = x => String(x).replace(/(\d+)\{(\d+\/\d+)\}/g, '$1과 $2').replace(/[{}]/g, ''); let same = 0, calc = 0;
const g2 = (a, b) => b ? g2(b, a % b) : a, N = q => q.q.replace(/\{|\}/g, '').match(/\d+(?:\.\d+)?/g)?.map(Number) || [];
const CALC = { '10 이상 덧셈': n => n[0] + n[1], '두 자리 수': n => n[0] - n[1], '묶어 세기': n => n[0] * 10 + n[1], '수 배열': n => n[2] * 2 - n[1], '빈칸 덧셈': n => n[1] - n[0], '세 수 더하기': n => n[0] + n[1] + n[2], '개수 세기': n => n[0] + n[1], 덧셈: n => n[0] + n[1], 뺄셈: n => n[0] - n[1], 곱셈: n => n[0] * n[1], 길이: n => n[0] * 100 + n[1], 시간: n => n[0] * 60 + n[1], 자릿값: n => Math.floor(n[0] / 10) % 10, 규칙: n => n[2] * 2 - n[1], '세 자리 더하기': n => n[0] + n[1], '세 자리 빼기': n => n[0] - n[1], 나눗셈: n => n[0] / n[1], 나머지: n => n[0] % n[1], 들이: n => n[0] * 1000 + n[1], 삼각형: (n, g) => g === 4 ? 180 - n[0] - n[1] : n[0] * n[1] / 2, '큰 수': n => n[0] * 10000, '소수 더하기': n => n[0] + n[1], '소수 빼기': n => n[0] - n[1], 분수: n => n[0] + n[2], 최대공약수: n => g2(n[0], n[1]), 평균: n => (n[0] + n[1] + n[2]) / 3, 직사각형: n => n[0] * n[1], '혼합 계산': n => n[0] + n[1] * n[2], '소수 곱셈': n => n[0] * n[1], 범위: n => n[1] - n[0], 백분율: n => n[0] * n[1] / 100, 비례식: n => n[2] / n[0] * n[1], 부피: n => n[0] * n[1] * n[2], 원주: n => n[0] * n[1], '원 넓이': n => n[0] * n[0] * n[1], 비례배분: n => n[0] / (n[1] + n[2]) * n[1], '소수 나눗셈': n => n[0] / n[1] };
for (let g = 1; g <= 6; g++) {
  const raw = JSON.parse(fs.readFileSync(`${__dirname}/../bank/g${g}.json`)), mine = new Map(['kor', 'math', 'int', 'soc', 'sci', 'eng'].flatMap(s => bankQuestions(s, g)).filter(q => !q.id.startsWith('add-')).map(q => [q.id, q])), asks = new Map();
  if (raw.length !== mine.size) fail('문제 수가 원본과 다름', [g, raw.length, mine.size]);
  for (const r of raw) {
    const q = mine.get(r.id); if (!q || q.s !== SUB[r.subject] || un(q.a) !== r.answer || r.type === 'choice' && q.o.map(un).join('|') !== r.options.join('|')) { fail('원본과 다름', r.id); continue; } same++; check(q);
    if (r.id.startsWith('new-') && q.s === 'math') { const f = CALC[q.tp]; if (!f) fail('검산식 없음', q.tp); else { calc++; if (Math.abs(f(N(q), g) - Number(q.a)) > 1e-6) fail('답이 계산과 다름', [q.id, q.q, q.a, f(N(q), g)]); } }
    if (q.t === 'mc') for (const p of asks.get(q.s + q.q) || []) if (p.a !== q.a && (p.o.includes(q.a) || q.o.includes(p.a))) fail('정답이 둘일 수 있음', [q.id, p.id]); asks.set(q.s + q.q, [...asks.get(q.s + q.q) || [], q]);
  }
}
// 나중에 더한 문제: 수학은 문제 글만 보고 다시 계산하고, 같은 물음에 정답이 둘이 되지 않는지 본다
const hm = t => { const m = t.match(/(\d+)시(?: (\d+)분)?/); return +m[1] * 60 + +(m[2] || 0); }, HM = x => { x = (x + 720 - 60) % 720 + 60; const h = Math.floor(x / 60), m = x % 60; return m ? `${h}시 ${m}분` : `${h}시`; }, ev = q => eval(q.q.split('=')[0].replace(/×/g, '*').replace(/÷/g, '/')), PV = { 천: 1000, 백: 100, 십: 10 };
const ADD = {
  '두 수의 합': (n, q) => ev(q), '두 수의 차': (n, q) => ev(q), '곱셈구구 거꾸로': n => n[1] / n[0], '곱과 더하기': n => n[0] * n[1] + n[2], '뛰어 세기 거꾸로': n => n[3] - n[0], '네 자리 수': n => 1000 * n[1] + 100 * n[3] + 10 * n[5] + n[7], '숫자가 나타내는 값': (n, q) => { const k = PV[q.q.match(/([천백십])의/)[1]]; return Math.floor(n[0] / k) % 10 * k; },
  '길이의 합': n => (n[0] + n[2]) * 100 + n[1] + n[3], '길이의 차': n => n[0] * 100 + n[1] - n[2] * 100 - n[3], '몇 시간 뒤': (n, q) => HM(hm(q.q) + 60 * +q.q.match(/(\d+)시간/)[1]), '몇 분 전': n => HM(n[0] * 60 - n[1] + 720), '날수와 요일': (n, q) => { const D = '일월화수목금토'; return D[(D.indexOf(q.q.match(/(.)요일/)[1]) + n[0]) % 7] + '요일'; }, '이야기 덧셈과 뺄셈': n => n[0] + n[1] - n[2], '이야기 곱셈': n => n[0] * n[1],
  '세 자리 수의 합': (n, q) => ev(q), '세 자리 수의 차': (n, q) => ev(q), '똑같이 나누기': (n, q) => ev(q), '두 자리 수 나누기': n => n[0] / n[1], '두 자리 곱하기 한 자리': (n, q) => ev(q), '두 자리끼리 곱하기': (n, q) => ev(q), '나누는 수 찾기': n => n[0] / n[1], '나머지가 있는 이야기': n => n[0] % n[1], '길이 바꾸기': n => n[0] * 10 + n[1], '시간의 합': n => HM(n[0] * 60 + n[1] + n[2] * 60 + n[3]), 분수만큼: n => n[0] * n[1] / n[2], '소수 알기': n => (n[1] / 10).toFixed(1), '들이의 합': n => (n[0] + n[2]) * 1000 + n[1] + n[3], '무게의 차': n => n[0] * 1000 + n[1] - n[2] * 1000 - n[3], '원의 반지름': n => n[0] / 2
};
let plus = 0, plusMath = 0; for (let g = 1; g <= 6; g++) { const asks = new Map(); for (const q of subjectsOf(g).flatMap(s => bankQuestions(s, g))) {
  if (q.id.startsWith('add-')) { plus++; check(q); if (q.t === 'mc' && q.tp !== '맞춤법' && q.o.length !== 4) fail('보기 수', q); if (/\(으로|을\(를|이\(가|은\(는|[개자루]을 |장를/.test(q.q + q.e)) fail('조사', q); if (q.s === 'math') { plusMath++; const f = ADD[q.tp]; if (!f) fail('검산식 없음', q.tp); else if (String(f(N(q), q)) !== q.a) fail('답이 계산과 다름', [q.q, q.a, f(N(q), q)]); } }
  if (q.t === 'mc') { for (const p of asks.get(q.s + q.q) || []) if (p.a !== q.a && (p.o.includes(q.a) || q.o.includes(p.a))) fail('정답이 둘일 수 있음', [q.id, q.q, q.o, p.o]); asks.set(q.s + q.q, [...asks.get(q.s + q.q) || [], q]); }
} }
for (const g of [2, 3]) { const all = subjectsOf(g).flatMap(s => bankQuestions(s, g)), was = all.filter(q => !q.id.startsWith('add-')).length; if (all.length < was * 2) fail('두 배가 안 됨', [g, was, all.length]); }
console.log(`더한 문제 ${plus}개 (수학 검산 ${plusMath}개)`);
// 뽑기 확률: 화면에 적은 값(꽝 포함)대로 나오는지
{ const src = fs.readFileSync(`${__dirname}/../js/app.js`, 'utf8'), art = fs.readFileSync(`${__dirname}/../js/art.js`, 'utf8').split('\nconst STARTERS')[0], cut = (a, b) => src.slice(src.indexOf(a), src.indexOf(b, src.indexOf(a)));
  const pull = new Function('pick', `${art}\n${cut('const PRICE', '\nfunction shop')}\nconst S = { pity: 0, pts: 0 }, gain = i => ({ i });\n${cut('function pullOne', '\n// 친구 얻기')}\nreturn p => { S.pity = p; const x = pullOne(); return [x.g, S.pity]; };`)(a => a[Math.floor(Math.random() * a.length)]), c = {}, n = 200000;
  for (let i = 0; i < n; i++) { const [g] = pull(0); c[g] = (c[g] || 0) + 1; } [10, 54, 25, 9, 2].forEach((x, i) => { if (Math.abs(c[i - 1] / n * 100 - x) > .5) fail('뽑기 확률', c); }); for (let i = 0; i < 2000; i++) if (pull(9)[0] < 2) fail('10번째 뽑기', i); }
// 그림 문제: 형식, 그림이 깨지지 않는지, 저장했다 불러와도 같은지
const { picArt } = require('../js/pics.js'), { cleanSave } = require('../js/clean.js'); let pics = 0;
for (const s in PICS) for (const g in PICS[s]) for (const [name, tr] of PICS[s][g]) { pics++; for (let i = 0; i < 300; i++) { const q = picQ(s, +g, 0, name); check(q); if (![1, 2, 3].includes(tr) || q.t === 'mc' && q.o.length !== 4) fail('그림 문제 모양', q); const svg = picArt(q.art); if (/NaN|undefined|Infinity/.test(svg) || svg.length < 150) fail('그림이 깨짐', q); if (i < 3) { const w = cleanSave({ wrong: [{ ...q, my: 'x' }] }).wrong[0]; if (!w || picArt(w.art) !== svg) fail('저장하면 그림이 달라짐', q); } } }
for (let g = 1; g <= 6; g++) for (let i = 0; i < 40; i++) { const p = picSet(g, 10), e = endless(g * 3 - 2, 10); if (p.length !== 10 || p.some(q => !q.art)) fail('그림 모음', p.length); if (e.length !== 10) fail('끝없는 수학', e.length); }
for (const g of [1, 2]) ABC[g].forEach((_, i) => { for (let k = 0; k < 30; k++) { const q = abcSet(g, i + 1, [], {}); if (q.length !== 5 || new Set(q.map(x => x.q)).size !== 5) fail('첫걸음 문제 수', [g, i + 1]); } const c = abcCards(g, i + 1); if (c.length < 5 || c.some(x => !x[0] || !x[2] || x[1] === undefined)) fail('첫걸음 카드', [g, i + 1, c[0]]); if (process.argv[2]) console.log('카드', g, i + 1, c.length, JSON.stringify(c.slice(0, 2))); });
console.log(`원본과 같은 문제 ${same}개, 새 수학 검산 ${calc}개, 그림 문제 ${pics}가지`);
// 음성: 기호나 숫자 조사를 잘못 읽지 않는지 모든 문제로 확인
const { sayText } = require('../js/say.js'); let said = 0;
for (const [a, b] of [['4 − 2 = □', '사 빼기 이는 얼마일까요?'], ['4 - 2 = □', '사 빼기 이는 얼마일까요?'], ['4-2 = □', '사 빼기 이는 얼마일까요?'], ['2 + □ = 10', '이 더하기 네모는 십'], ['(9 + 2) × 3 = □', '괄호 열고 구 더하기 이 괄호 닫고 곱하기 삼은 얼마일까요?'], ['{9/10}을 소수로 나타내면?', '십분의 구를 소수로 나타내면?'], ['5.14 - 3.42 = □', '오 점 일사 빼기 삼 점 사이는 얼마일까요?'], ['5 : 6로 나눌 때', '오 대 육으로 나눌 때'], ['11 cm²는 몇 mm²일까요?', '십일 제곱센티미터는 몇 제곱밀리미터일까요?'], ['71,500원은', '71500원은'], ['3·1 운동은', '삼일 운동은']]) if (sayText(a) !== b) fail('음성', [a, sayText(a), b]);
const say = q => { said++; const t = sayText(q.q); if (!t || /[^가-힣ㄱ-ㅣ0-9a-zA-Z\s.,?!]|undefined|NaN/.test(t)) fail('음성에 기호가 남음', [q.q, t]); if (/(^|[^가-힣])-|−|\d\s?-\s?\d/.test(q.q) && q.s === 'math' && !t.includes('빼기')) fail('빼기를 안 읽음', [q.q, t]); };
for (let g = 1; g <= 6; g++) { for (const s of ['kor', 'math', 'int', 'soc', 'sci', 'gen']) bankQuestions(s, g).forEach(say); for (let i = 0; i < 30; i++) MATH[g].forEach((_, k) => say({ ...mathQ(g, k), s: 'math' })); for (const s in PICS) for (const x of PICS[s][g] || []) for (let i = 0; i < 20; i++) if (s !== 'eng') say(picQ(s, g, 0, x[0])); }
console.log(`음성으로 읽어 본 문제 ${said}개`);
// 주제: 모든 문제에 이름이 있고, 주제마다 공부할 문제가 나오는지. 틀린 보기마다 설명이 있는지
let topics = 0;
for (let g = 1; g <= 6; g++) {
  if (topicsOf(g).length !== MATH[g].length || new Set(topicsOf(g)).size !== MATH[g].length) fail('수학 주제 이름 수', g);
  for (const s of subjectsOf(g)) {
    const names = s === 'math' ? [...new Set([...topicsOf(g), ...bankQuestions(s, g).map(q => q.tp), ...PICS.math[g].map(x => x[0])])] : [...new Set(bankQuestions(s, g).map(q => { if (q.n && (q.n.length !== q.o.length || q.n.some(x => /\{|undefined/.test(x)))) fail('보기 설명', q); return q.tp; }))];
    for (const tp of names) { topics++; const k = `${s}|${g}|${tp}`; if (!tp || !cleanSave({ grade: g, need: { [k]: 3 } }).need[k]) fail('주제 이름', k); if (topicSet(s, g, tp, 5).length < 3) fail('주제 문제 부족', k); }
    if (process.argv[2] === 't') console.log(g, s, names.join(', '));
  }
}
console.log(`공부 주제 ${topics}개`);
// 18단계 모두: 문제 수가 맞고, 뒤로 갈수록 어려워지는지
for (let g = 1; g <= 6; g++) if (TIER[g].length !== MATH[g].length || [1, 2, 3].some(t => TIER[g].filter(x => x === t).length < 4)) fail('수학 단계표', { g, 표: TIER[g].length, 유형: MATH[g].length });
for (const s of ['kor', 'math', 'int', 'soc', 'sci', 'eng', 'gen']) for (let l = clampLv(s, 1); l <= clampLv(s, 18); l++) for (let i = 0; i < 15; i++) { const d = draw(s, l, 10, {}); if (d.length !== 10 || new Set(d.map(q => q.id)).size !== 10) fail(`${s} ${l}단계 문제 수 ${d.length}`, d.map(q => q.id)); if (d.some((q, j) => j && q.lv < d[j - 1].lv)) fail('순서', d); d.forEach(check); }
console.log(Object.entries(table).map(([g, t]) => `${g}학년: ${t.join(', ')}`).join('\n'));
if (process.argv[2]) for (let g = 1; g <= 6; g++) { for (const f of MATH[g].slice(-7)) { const q = f(); console.log(g, q.q, '→', q.a, q.o || '', '|', q.e); } for (const s of subjectsOf(g)) if (s !== 'math') for (const q of bankQuestions(s, g).filter(q => q.id).filter((_, i) => i % 9 === 0)) console.log(g, q.q, '→', q.a, q.o, '|', q.e); }
console.log(`저장된 문제 ${count}개, 수학 유형 ${Object.values(MATH).flat().length}개, 계산 검산 ${solved}회, 오류 ${bad}개`);
process.exit(bad ? 1 : 0);
