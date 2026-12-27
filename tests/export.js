// 실행: node tests/export.js 폴더  — 사람이 읽고 검토할 수 있게 문제 전체를 학년별 글 파일로 만듭니다.
const fs = require('fs'), { MATH, SUBJ, topicsOf, bankQuestions, subjectsOf } = require('../js/questions.js'), out = process.argv[2] || '.';
const show = x => String(x).replace(/(\d*)\{(\d+)\/(\d+)\}/g, (m, w, a, b) => `${w ? w + '과 ' : ''}${a}/${b}`);
for (let g = 1; g <= 6; g++) {
  let txt = `오늘의 알 ${g}학년 문제\n\n이상한 문제는 번호(예: ${g}학년 국어 12)와 고칠 내용을 알려 주세요.\n★ 표시가 정답입니다. 틀린 보기는 앱에서 문제를 낼 때마다 바뀝니다.\n`;
  for (const s of subjectsOf(g)) {
    const Q = s === 'math' ? MATH[g].flatMap((f, i) => [1, 2, 3].map(() => ({ ...f(), tp: topicsOf(g)[i] }))) : bankQuestions(s, g);
    txt += `\n\n━━━━━━ ${g}학년 ${SUBJ[s]} ${s === 'math' ? `${MATH[g].length}가지 유형 (숫자는 매번 바뀌며, 유형마다 예시 3개)` : Q.length + '문제'} ━━━━━━\n`;
    Q.forEach((q, i) => { txt += `\n${g}학년 ${SUBJ[s]} ${i + 1}. [${q.tp}] ${show(q.q).replace(/\n/g, ' ')}${q.art ? ' (그림 있음)' : ''}\n${q.t === 'mc' ? '   ' + q.o.map(o => (o === q.a ? '★' : '') + show(o)).join(' / ') : `   ★${show(q.a)}`}\n   풀이: ${show(q.e)}\n`; });
  }
  fs.writeFileSync(`${out}/문제_${g}학년.txt`, '\ufeff' + txt); console.log(g + '학년', (txt.match(/★/g).length - 1) + '문제');
}
