// 실행: node tests/check.js  — 모든 문제의 형식과 수학 정답을 검사합니다.
const { MATH, TIER, bankQuestions, subjectsOf, dailySet, mixSet, draw, topicsOf, topicSet, baseLv, clampLv, quick } = require('../js/questions.js');
let bad = 0, count = 0;
const fail = (m, q) => { bad++; if (bad < 20) console.log('문제 있음:', m, JSON.stringify(q)); };
const val = s => { // '1{2/3}' → 숫자
  const m = String(s).match(/^(\d*)\{(\d+)\/(\d+)\}$/); return m ? +(m[1] || 0) + m[2] / m[3] : +String(s).replace(/,/g, '');
};
function check(q) {
  if (!q.q || !q.a || !q.e) fail('빈 칸', q);
  if (/undefined|NaN/.test(JSON.stringify(q))) fail('잘못된 값', q);
  if (q.t === 'mc') {
    if (new Set(q.o).size !== (q.o.length === 2 && q.id?.includes('~') ? 2 : 4)) fail('보기가 4개가 아님', q);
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
// 저장된 문제: 겹치는 문제, 한 묶음에 답이 될 수 있는 것이 둘인 경우
for (let g = 1; g <= 6; g++) for (const s of subjectsOf(g)) if (s !== 'math') {
  const B = bankQuestions(s, g), ids = new Map(), asks = new Map();
  for (const q of B) { if (ids.has(q.id)) fail('같은 문제', q.id); ids.set(q.id, 1); if (q.t !== 'mc' || /바르게 쓴 말|바른 행동은/.test(q.q)) continue; if (asks.has(q.q) && asks.get(q.q) !== q.a) fail('질문은 같고 답이 다름', [q.q, q.a, asks.get(q.q)]); asks.set(q.q, q.a); }
}
// 주제: 모든 문제에 이름이 있고, 주제마다 공부할 문제가 나오는지. 틀린 보기마다 설명이 있는지
const { cleanSave } = require('../js/clean.js'); let topics = 0;
for (let g = 1; g <= 6; g++) {
  if (topicsOf(g).length !== MATH[g].length || new Set(topicsOf(g)).size !== MATH[g].length) fail('수학 주제 이름 수', g);
  for (const s of subjectsOf(g)) {
    const names = s === 'math' ? topicsOf(g) : [...new Set(bankQuestions(s, g).map(q => { if (q.n && (q.n.length !== q.o.length || q.n.slice(1).some(x => !x || /\{|undefined/.test(x)))) fail('보기 설명', q); return q.tp; }))];
    for (const tp of names) { topics++; const k = `${s}|${g}|${tp}`; if (!tp || !cleanSave({ grade: g, need: { [k]: 3 } }).need[k]) fail('주제 이름', k); if (topicSet(s, g, tp, 5).length < 3) fail('주제 문제 부족', k); }
    if (process.argv[2] === 't') console.log(g, s, names.join(', '));
  }
}
console.log(`공부 주제 ${topics}개`);
// 18단계 모두: 문제 수가 맞고, 뒤로 갈수록 어려워지는지
for (let g = 1; g <= 6; g++) if (TIER[g].length !== MATH[g].length || [1, 2, 3].some(t => TIER[g].filter(x => x === t).length < 4)) fail('수학 단계표', { g, 표: TIER[g].length, 유형: MATH[g].length });
for (const s of ['kor', 'math', 'int', 'soc', 'sci', 'eng']) for (let l = clampLv(s, 1); l <= clampLv(s, 18); l++) for (let i = 0; i < 15; i++) { const d = draw(s, l, 10, {}); if (d.length !== 10 || new Set(d.map(q => q.id)).size !== 10) fail(`${s} ${l}단계 문제 수 ${d.length}`, d.map(q => q.id)); if (d.some((q, j) => j && q.lv < d[j - 1].lv)) fail('순서', d); d.forEach(check); }
console.log(Object.entries(table).map(([g, t]) => `${g}학년: ${t.join(', ')}`).join('\n'));
if (process.argv[2]) for (let g = 1; g <= 6; g++) { for (const f of MATH[g].slice(-7)) { const q = f(); console.log(g, q.q, '→', q.a, q.o || '', '|', q.e); } for (const s of subjectsOf(g)) if (s !== 'math') for (const q of bankQuestions(s, g).filter(q => q.id.includes('~')).filter((_, i) => i % 9 === 0)) console.log(g, q.q, '→', q.a, q.o, '|', q.e); }
console.log(`저장된 문제 ${count}개, 수학 유형 ${Object.values(MATH).flat().length}개, 계산 검산 ${solved}회, 오류 ${bad}개`);
process.exit(bad ? 1 : 0);
