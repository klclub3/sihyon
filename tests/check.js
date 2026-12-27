// 실행: node tests/check.js  — 모든 문제의 형식과 수학 정답을 검사합니다.
const { MATH, bankQuestions, subjectsOf, dailySet, quick } = require('../js/questions.js');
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
  for (let i = 0; i < 300; i++) { const d = dailySet(g, {}); if (d.length !== 10 || new Set(d.map(q => q.id)).size !== 10) fail('하루 문제 수', d); const k = quick(g); if (k.a === k.w || /undefined/.test(k.w)) fail('빠른 문제', k); }
}
console.log(Object.entries(table).map(([g, t]) => `${g}학년: ${t.join(', ')}`).join('\n'));
if (process.argv[2]) for (let g = 1; g <= 6; g++) { for (const f of MATH[g].slice(-7)) { const q = f(); console.log(g, q.q, '→', q.a, q.o || '', '|', q.e); } for (const s of subjectsOf(g)) if (s !== 'math') for (const q of bankQuestions(s, g).filter(q => q.id.includes('~')).filter((_, i) => i % 9 === 0)) console.log(g, q.q, '→', q.a, q.o, '|', q.e); }
console.log(`저장된 문제 ${count}개, 수학 유형 ${Object.values(MATH).flat().length}개, 계산 검산 ${solved}회, 오류 ${bad}개`);
process.exit(bad ? 1 : 0);
