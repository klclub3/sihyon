// 실행: node tools/build-bank.js  — bank/g1~g6.json(원본 문제은행)을 앱이 읽는 js/bank/*.js로 바꿉니다.
// 원본의 id·보기·정답은 그대로 두고, 앱에 필요한 난이도와 예전 기록 연결 키만 붙입니다.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
const old = require('../backup/v1/questions.js');
const SUB = { 국어: 'kor', 수학: 'math', 통합교과: 'int', 사회: 'soc', 과학: 'sci', 영어: 'eng' };
const hash = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); }; // app.js와 같은 계산
const TIERS = { // 새 유형의 난이도: 1 기본, 2 응용, 3 심화
  1: { '10 이상 덧셈': 2, '두 자리 수': 2, '묶어 세기': 1, '수 배열': 2, '빈칸 덧셈': 3, '세 수 더하기': 3, '개수 세기': 1 },
  2: { 덧셈: 1, 뺄셈: 1, 곱셈: 2, 길이: 2, 시간: 3, 자릿값: 1, 규칙: 3 },
  3: { '세 자리 더하기': 1, '세 자리 빼기': 1, 곱셈: 2, 나머지: 3, 들이: 2, 시간: 3 },
  4: { 곱셈: 2, 나눗셈: 3, 삼각형: 2, '소수 더하기': 1, '소수 빼기': 2, 분수: 1 },
  5: { 반올림: 2, 직사각형: 1, 삼각형: 2, '혼합 계산': 1, '소수 곱셈': 3, 범위: 1 },
  6: { 백분율: 1, 부피: 1, '원 넓이': 3, '소수 나눗셈': 2 }
};
const ETC = { '글자 수': 1, '첫 자음': 1, '모음 찾기': 2, '받침 세기': 3, '문장 속 행동': 2, '문장 선택': 3 };
const oldTier = q => q.s === 'eng' ? q.t === 'ord' ? 3 : q.id.includes('<') ? 1 : 2 : q.id.includes('>') ? 1 : q.id.includes('~') ? 3 : 2;
const josa = c => (c.charCodeAt(0) - 44032) % 28 > 0;
const fix = s => s.replace(/([가-힣])’를/g, (m, c) => c + (josa(c) ? '’을' : '’를')).replace(/에 (\d*)([013678])를/g, '에 $1$2을').replace(/(\d)을\(를\)/g, (m, d) => d + ('013678'.includes(d) ? '을' : '를')).replace(/(\d+)\/(\d+)은\(는\)/g, (m, a, b) => `${a}/${b}${'013678'.includes(a.slice(-1)) ? '은' : '는'}`).replace('값를', '값을').replace('균류은', '균류는').replace('지구와 달에서 달에서', '달에서');
const fr = s => s.replace(/(\d+)과 (\d+)\/(\d+)/g, '$1{$2/$3}').replace(/(^|[^{\d])(\d+)\/(\d+)(?!\})/g, '$1{$2/$3}'); // 세로 분수로 보이게
const flat = s => s.replace(/\n/g, ' ');
const miss = []; let linked = 0, src = 0, total = 0;
for (let g = 1; g <= 6; g++) {
  const was = new Map(); for (const s of old.subjectsOf(g)) if (s !== 'math') for (const q of old.bankQuestions(s, g)) was.set(`${s}|${flat(q.q)}|${q.a}`, q);
  const topics = old.topicsOf(g), rows = JSON.parse(fs.readFileSync(`${root}/bank/g${g}.json`, 'utf8')).map(q => {
    const s = SUB[q.subject], o = was.get(`${s}|${flat(q.prompt)}|${q.answer}`), ti = topics.indexOf(q.unit), f = s === 'math' ? x => fr(fix(x)) : fix, w = s === 'math' ? fr : x => x;
    if (q.id.startsWith('src-') && s !== 'math') { src++; if (o) linked++; }
    const tier = s === 'math' ? TIERS[g][q.unit] || (ti >= 0 && old.TIER[g][ti]) : s === 'eng' && g < 3 ? 1 : ETC[q.unit] || (o ? oldTier(o) : /개념/.test(q.unit) ? 2 : /맞춤법|바른 행동/.test(q.unit) || /^'|^[^'?]{0,14}'/.test(q.prompt) ? 3 : 1); if (q.id.startsWith('src-') && s !== 'math' && !o) miss.push(`${q.id} ${q.prompt} = ${q.answer}`);
    if (!tier) throw Error('난이도를 정하지 못함: ' + q.id);
    const t = q.type === 'number' ? 'num' : q.type === 'order' ? 'ord' : q.options.length === 2 && q.options.includes('O') && q.options.includes('X') ? 'ox' : 'mc';
    const en = q.speech || (s !== 'eng' ? '' : q.unit === '낱말 뜻' ? q.prompt.match(/'(.+?)'/)[1] : q.answer); total++;
    return [q.id, s, q.unit, q.stage, tier, t, f(q.prompt), w(q.answer), t === 'ord' ? 0 : q.options.map(w), f(q.explanation), en, o ? hash(o.id) : ''];
  });
  fs.writeFileSync(`${root}/js/bank/g${g}.js`, `// tools/build-bank.js가 만든 파일. 고칠 때는 bank/g${g}.json을 고치고 다시 만드세요.\n(globalThis.BANKS ||= {})[${g}] = [\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n];\n`);
}
console.log(`문제 ${total}개, 예전 기록과 연결 ${linked}/${src}개`);
if (process.argv[2]) console.log(miss.join('\n'));
