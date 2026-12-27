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
// 나중에 더한 문제: bank/more/g*.txt(글)와 tools/more-math.js(계산). id는 'add-'로 시작하고, 내용이 같으면 늘 같은 id가 된다
const math2 = require('./more-math.js'), { numJosa } = require('../js/questions.js');
const SKEY = { kor: '국어', int: '통합교과', soc: '사회', sci: '과학', eng: '영어', gen: '상식' };
function more(g, rows) {
  const out = [], bare = x => x.replace(/\([^)]*\)/g, ''), had = new Set(rows.map(r => `${r[1]}|${flat(r[6])}|${r[7]}`)), known = new Set(rows.map(r => `${r[1]}|${r[7]}`)), ens = new Set(rows.filter(r => r[1] === 'eng').map(r => r[10].toLowerCase())), ids = new Set();
  let seed = g * 7919; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648, R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const add = (s, tp, st, tier, t, q, a, o, e, en = '') => { a = String(a); if (had.has(`${s}|${q}|${a}`)) return; had.add(`${s}|${q}|${a}`); const id = `add-${g}-${hash(s + tp + q + a)}`; if (ids.has(id)) throw Error('id가 겹침: ' + q); ids.add(id); if (o && (new Set(o).size !== o.length || !o.includes(a))) throw Error('보기가 잘못됨: ' + q); out.push([id, s, tp, st, tier, t, q, a, o || [], e, en, '']); };
  const near = (a, all) => mix(all.filter(x => x !== a && !alike(x, a))).slice(0, 3);
  const alike = (a, b) => a === b || bare(a) === bare(b);
  let head = null, list = []; const flush = () => { if (head) section(...head, list); list = []; };
  function section(s, tp, kind, L) {
    if (!SKEY[s] || !tp || !L.length) throw Error(`제목 줄이 이상함: ${s} ${tp}`);
    if (kind === 'D') return L.forEach((l, i) => { const c = l.split(' | '); if (c.length !== 6) throw Error('칸 수가 다름: ' + l); add(s, tp, 1, s === 'gen' ? i % 3 + 1 : 2, 'mc', c[0], c[1], mix(c.slice(1, 5)), c[5]); });
    const P = L.map(l => { const i = l.indexOf(' = '); if (i < 1) throw Error('= 가 없음: ' + l); return [l.slice(0, i), l.slice(i + 3)]; }), W = P.map(p => p[0]), M = P.map(p => p[1]);
    if (new Set(W).size !== W.length || new Set(M).size !== M.length) throw Error(`같은 말이 두 번: ${g} ${tp}`);
    for (const [i, [w, m]] of P.entries()) {
      const e = `${w}: ${m}`;
      if (kind === 'M') { add(s, tp, 1, 3, 'mc', '바르게 쓴 말은 어느 것일까요?', w, mix([w, m]), `'${w}'${josa(w.slice(-1)) ? '이' : '가'} 바른 말이에요.`); continue; }
      if (kind === 'O') { for (const [a, b] of [[w, m], [m, w]]) if (!known.has(`${s}|${b}`)) add(s, tp, 1, 1, 'mc', `'${a}'의 반대말은?`, b, mix([b, ...near(b, [...W, ...M].filter(x => x !== a))]), `${w} ↔ ${m}`); continue; }
      if (kind === 'N' || kind === 'V') {
        if (known.has(`${s}|${w}`)) continue; if (w.length > 1 && m.includes(w)) throw Error('설명에 답이 있음: ' + e);
        add(s, tp, 1, 1, 'mc', kind === 'V' ? `'${m}'${josa(m.slice(-1)) ? '이라는' : '라는'} 뜻을 가진 말은?` : `다음 설명에 알맞은 것은? “${m}”`, w, mix([w, ...near(w, W)]), e);
        add(s, tp, 1, s === 'gen' && i % 2 ? 3 : 2, 'mc', kind === 'V' ? `'${w}'의 뜻으로 알맞은 것은?` : `'${w}'에 대한 설명으로 알맞은 것은?`, m, mix([m, ...near(m, M)]), e); continue;
      }
      if (ens.has(w.toLowerCase())) continue;
      if (kind === 'W') {
        const on = mix([m, ...near(m, M)]), en = mix([w, ...near(w, W.filter((x, i) => !alike(M[i], m)))]);
        if (g < 3) {
          add(s, '낱말 읽기', 1, 1, 'mc', `${w}의 뜻을 골라요.`, m, on, `${w} → ${m}`, w); add(s, '낱말 찾기', 2, 2, 'mc', fix(`‘${m}’를 영어로 말해 볼까요?`), w, en, `${w} → ${m}`, w);
          const v = [...w].map((c, i) => 'aeiou'.includes(c) ? i : -1).filter(i => i >= 0), i = v[R(0, v.length - 1)]; add(s, '철자 완성', 3, 2, 'mc', `${m}  |  ${w.slice(0, i)}□${w.slice(i + 1)}`, w[i], mix([w[i], ...mix([...'bcdghjkvxz']).slice(0, 3)]), `${w} → ${m}`, w);
        } else { add(s, '낱말 뜻', 1, 1, 'mc', `'${w}'의 뜻은 무엇일까요?`, m, on, `${w} = ${m}`, w); add(s, '낱말 고르기', 1, 2, 'mc', `'${m}'의 뜻을 가진 영어 낱말은?`, w, en, `${w} = ${m}`, w); }
      } else if (kind === 'S') {
        const st = g < 3 ? 4 : 1; add(s, '생활 표현', st, g < 3 ? 3 : 2, 'mc', `${w}  무슨 뜻일까요?`, m, mix([m, ...near(m, M)]), `${w} ${m}`, w);
        if (g > 2) add(s, '생활 표현', st, 3, 'mc', `‘${m}’를 영어로 하면?`.replace('’를', '’'), w, mix([w, ...near(w, W)]), `${w} ${m}`, w);
      } else throw Error('종류를 모름: ' + kind);
    }
  }
  const f = `${root}/bank/more/g${g}.txt`;
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n').map(x => x.trim())) { if (!l || l.startsWith('//')) continue; if (l.startsWith('# ')) { flush(); head = l.slice(2).split(' | '); } else list.push(l); }
  flush();
  for (const [tp, tier, n, make] of math2[g] || []) for (let k = 0, tries = 0; k < n && tries < 2000; tries++) { const [q, a, e, wrong] = make(R), was = out.length, o = wrong && [...new Set([a, ...wrong])]; if (o && o.length !== 4) continue; add('math', tp, 1, tier, wrong ? 'mc' : 'num', numJosa(q), a, wrong && mix(o), numJosa(e)); k += out.length - was; }
  return out;
}
const miss = []; let added = 0, linked = 0, src = 0, total = 0;
for (let g = 1; g <= 6; g++) {
  const was = new Map(); for (const s of old.subjectsOf(g)) if (s !== 'math') for (const q of old.bankQuestions(s, g)) was.set(`${s}|${flat(q.q)}|${q.a}`, q);
  const topics = old.topicsOf(g), rows = JSON.parse(fs.readFileSync(`${root}/bank/g${g}.json`, 'utf8')).map(q => {
    const s = SUB[q.subject], o = was.get(`${s}|${flat(q.prompt)}|${q.answer}`), ti = topics.indexOf(q.unit), f = s === 'math' ? x => fr(fix(x)) : fix, w = s === 'math' ? fr : x => x;
    if (q.id.startsWith('src-') && s !== 'math') { src++; if (o) linked++; }
    const tier = s === 'math' ? TIERS[g][q.unit] || (ti >= 0 && old.TIER[g][ti]) : s === 'eng' && g < 3 ? (g < 2 ? [1, 1, 2, 2, 2, 3] : [1, 2, 2, 3])[q.stage - 1] : ETC[q.unit] || (o ? oldTier(o) : /개념/.test(q.unit) ? 2 : /맞춤법|바른 행동/.test(q.unit) || /^'|^[^'?]{0,14}'/.test(q.prompt) ? 3 : 1); if (q.id.startsWith('src-') && s !== 'math' && !o) miss.push(`${q.id} ${q.prompt} = ${q.answer}`);
    if (!tier) throw Error('난이도를 정하지 못함: ' + q.id);
    const t = q.type === 'number' ? 'num' : q.type === 'order' ? 'ord' : q.options.length === 2 && q.options.includes('O') && q.options.includes('X') ? 'ox' : 'mc';
    const en = q.speech || (s !== 'eng' ? '' : q.unit === '낱말 뜻' ? q.prompt.match(/'(.+?)'/)[1] : q.answer); total++;
    return [q.id, s, q.unit, q.stage, tier, t, f(q.prompt), w(q.answer), t === 'ord' ? 0 : q.options.map(w), f(q.explanation), en, o ? hash(o.id) : ''];
  });
  const plus = more(g, rows), sum = {}; for (const r of [...rows, ...plus]) sum[r[1]] = (sum[r[1]] || 0) + 1; console.log(`${g}학년: 원본 ${rows.length} + 더한 문제 ${plus.length} = ${rows.length + plus.length}`, JSON.stringify(sum)); added += plus.length; rows.push(...plus);
  fs.writeFileSync(`${root}/js/bank/g${g}.js`, `// tools/build-bank.js가 만든 파일. 고칠 때는 bank/g${g}.json과 bank/more를 고치고 다시 만드세요.\n(globalThis.BANKS ||= {})[${g}] = [\n${rows.map(r => JSON.stringify(r)).join(',\n')}\n];\n`);
}
console.log(`원본 문제 ${total}개, 더한 문제 ${added}개, 예전 기록과 연결 ${linked}/${src}개`);
if (process.argv[2]) console.log(miss.join('\n'));
