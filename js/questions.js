// 문제를 만드는 곳. 수학은 규칙으로 매번 새로 만들고, 나머지는 data.js에서 꺼냅니다.
// 문제 모양: { id, s: 과목, t: 'mc'|'ox'|'num'|'ord', q: 문제, a: 정답, o: 보기, e: 풀이, art?, en? }
// 문제 글 속 {3/4} 는 화면에서 세로 분수로 보입니다.
if (typeof module !== 'undefined') Object.assign(globalThis, require('./data.js'));

const SUBJ = { kor: '국어', math: '수학', int: '통합교과', soc: '사회', sci: '과학', eng: '영어' };
const subjectsOf = g => g < 3 ? ['kor', 'math', 'int'] : ['kor', 'math', 'soc', 'sci', 'eng'];

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
// 소수 계산 오차를 없앤 표시
const dec = (n, p = 2) => String(+n.toFixed(p));
// 분수를 약분하고 대분수로 표시
const frac = (n, d) => {
  const g = gcd(n, d); n /= g; d /= g;
  if (d === 1) return String(n);
  const w = Math.floor(n / d);
  return (w || '') + `{${n % d}/${d}}`;
};

// '1{2/3}' → 1.6667 (글자 보기는 그대로)
const value = s => { const m = s.match(/^(\d*)\{(\d+)\/(\d+)\}$/); return m ? (+m[1] + m[2] / m[3]).toFixed(6) : /^[\d,.]+$/.test(s) ? Number(s.replace(/,/g, '')).toFixed(6) : s; };
const num = (q, a, e, art) => ({ s: 'math', t: 'num', q, a: String(a), e, art });
const mc = (q, a, wrong, e, art) => {
  a = String(a);
  const o = [], used = [a, value(a)]; // 글자나 값이 정답과 같은 보기는 뺀다
  for (const w of wrong.map(String)) if (o.length < 3 && !used.includes(w) && !used.includes(value(w))) { o.push(w); used.push(w, value(w)); }
  return { s: 'math', t: 'mc', q, a, o: [a, ...o], e, art };
};
const near = (a, step = 1) => shuffle([a + step, a - step, a + 2 * step, a - 2 * step, a + 3 * step]).filter(x => x >= 0);
const clock = (h, m) => m ? `${h}시 ${m}분` : `${h}시`;
const nextH = h => h % 12 + 1;

const MATH = {
  1: [
    () => { const a = R(1, 7), b = R(1, 9 - a); return num(`${a} + ${b} = □`, a + b, `${a}에서 ${b}만큼 더 세어 보세요. ${a} + ${b} = ${a + b}`); },
    () => { const a = R(3, 9), b = R(1, a - 1); return num(`${a} - ${b} = □`, a - b, `${a} - ${b} = ${a - b}`); },
    () => { const a = R(2, 9), b = R(1, 9); return num(`10개씩 묶음 ${a}개와 낱개 ${b}개는 모두 몇 개일까요?`, a * 10 + b, `10개씩 묶음 ${a}개는 ${a * 10}개, 낱개를 더하면 ${a * 10 + b}개예요.`); },
    () => { const a = shuffle([...Array(89)].map((_, i) => i + 11)).slice(0, 4).sort((x, y) => y - x); return mc('가장 큰 수는 어느 것일까요?', a[0], a.slice(1), '10개씩 묶음의 수가 클수록, 같으면 낱개의 수가 클수록 큰 수예요.'); },
    () => { const a = R(1, 9); return num(`${a} + □ = 10`, 10 - a, `10은 ${a}, ${10 - a}(으)로 가를 수 있어요.`); },
    () => { const a = R(4, 9), b = R(11 - a, 9); return num(`${a} + ${b} = □`, a + b, `10을 먼저 만들어요. ${a} + ${10 - a} = 10, 남은 ${b - 10 + a}을(를) 더하면 ${a + b}`); },
    () => { const h = R(1, 12), m = pick([0, 30]), f = m ? `${h}시 30분` : `${h}시`; return mc('시계가 나타내는 시각은?', f, [m ? `${h}시` : `${h}시 30분`, clock(nextH(h), m), clock(nextH(nextH(h)), 0)], m ? '긴바늘이 6을 가리키면 30분이에요.' : '긴바늘이 12를 가리키면 몇 시예요.', { clock: [h, m] }); },
    () => { const n = R(5, 19); return num('동그라미는 모두 몇 개일까요?', n, `10개씩 묶어 세면 쉬워요. 모두 ${n}개예요.`, { dots: n }); },
    () => { const n = R(11, 98); return num(`${n}보다 1만큼 더 큰 수는?`, n + 1, `${n} 바로 다음 수는 ${n + 1}`); },
    () => { const a = R(1, 4), b = R(1, 3), c = R(1, 2); return num(`${a} + ${b} + ${c} = □`, a + b + c, `앞에서부터 차례로 더해요. ${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${a + b + c}`); }
  ],
  2: [
    () => { const a = R(15, 69), b = R(13, 29); return num(`${a} + ${b} = □`, a + b, `일의 자리부터 더하고, 10이 되면 받아올림해요. 답은 ${a + b}`); },
    () => { const a = R(41, 95), b = R(12, 39); return num(`${a} - ${b} = □`, a - b, `일의 자리부터 빼고, 모자라면 받아내림해요. 답은 ${a - b}`); },
    () => { const a = R(2, 9), b = R(2, 9); return num(`${a} × ${b} = □`, a * b, `${a}씩 ${b}묶음이므로 ${a * b}`); },
    () => { const a = R(2, 9), b = R(2, 9); return num(`${a} × □ = ${a * b}`, b, `${a}단에서 곱이 ${a * b}인 수를 찾아요. ${a} × ${b} = ${a * b}`); },
    () => { const a = R(1, 9), b = R(0, 9), c = R(1, 9); return num(`100이 ${a}개, 10이 ${b}개, 1이 ${c}개인 수는?`, a * 100 + b * 10 + c, `${a * 100} + ${b * 10} + ${c} = ${a * 100 + b * 10 + c}`); },
    () => { const h = R(1, 12), m = 5 * pick([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]); return mc('시계가 나타내는 시각은?', clock(h, m), [clock(nextH(h), m), clock(h, 60 - m), clock(nextH(h), 60 - m)], `긴바늘이 숫자 ${m / 5}을(를) 가리키면 ${m}분이에요.`, { clock: [h, m] }); },
    () => { const a = R(1, 5), b = R(10, 95); return num(`${a} m ${b} cm는 몇 cm일까요?`, a * 100 + b, `1 m = 100 cm이므로 ${a * 100} + ${b} = ${a * 100 + b}`); },
    () => { const a = R(110, 600), d = pick([10, 100, 5]); return num(`규칙을 찾아 □를 채워요.\n${a}, ${a + d}, ${a + 2 * d}, □`, a + 3 * d, `${d}씩 커지는 규칙이에요.`); },
    () => { const a = R(3, 8), b = R(2, 6); return num(`한 봉지에 사탕이 ${a}개씩 있어요. ${b}봉지에는 모두 몇 개 있을까요?`, a * b, `${a} × ${b} = ${a * b}`); }
  ],
  3: [
    () => { const a = R(125, 589), b = R(114, 398); return num(`${a} + ${b} = □`, a + b, `일, 십, 백의 자리 순서로 더하면 ${a + b}`); },
    () => { const a = R(520, 940), b = R(125, 488); return num(`${a} - ${b} = □`, a - b, `일, 십, 백의 자리 순서로 빼면 ${a - b}`); },
    () => { const a = R(2, 9), b = R(2, 9); return num(`${a * b} ÷ ${a} = □`, b, `${a} × ${b} = ${a * b}이므로 몫은 ${b}`); },
    () => { const a = R(12, 48), b = R(3, 8); return num(`${a} × ${b} = □`, a * b, `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b}, ${a % 10} × ${b} = ${a % 10 * b}. 더하면 ${a * b}`); },
    () => { const d = R(3, 8), n = R(2, d - 1), k = R(2, 5); return num(`${d * k}의 {${n}/${d}}은(는) 얼마일까요?`, n * k, `${d * k}을(를) ${d}묶음으로 나누면 한 묶음은 ${k}, ${n}묶음은 ${n * k}`); },
    () => { const a = R(1, 9), b = R(10, 95) * 10; return num(`${a} km ${b} m는 몇 m일까요?`, a * 1000 + b, '1 km = 1000 m예요.'); },
    () => { const a = R(1, 4), b = R(5, 55); return num(`${a}분 ${b}초는 몇 초일까요?`, a * 60 + b, `1분 = 60초이므로 ${a * 60} + ${b} = ${a * 60 + b}`); },
    () => { const d = R(3, 9), q = R(3, 9), r = R(1, d - 1); return num(`${d * q + r} ÷ ${d}의 나머지는?`, r, `${d} × ${q} = ${d * q}, ${d * q + r} - ${d * q} = ${r}`); },
    () => { const d = R(5, 11), n = shuffle([...Array(d - 1)].map((_, i) => i + 1)).slice(0, 4).sort((x, y) => y - x); return mc('가장 큰 분수는?', `{${n[0]}/${d}}`, n.slice(1).map(x => `{${x}/${d}}`), '분모가 같으면 분자가 클수록 커요.'); },
    () => { const r = R(3, 15); return num(`반지름이 ${r} cm인 원의 지름은 몇 cm일까요?`, r * 2, '지름은 반지름의 2배예요.'); }
  ],
  4: [
    () => { const a = R(112, 480), b = R(12, 48); return num(`${a} × ${b} = □`, a * b, `${a} × ${b - b % 10} = ${a * (b - b % 10)}, ${a} × ${b % 10} = ${a * (b % 10)}. 더하면 ${a * b}`); },
    () => { const b = R(12, 45), q = R(4, 19); return num(`${b * q} ÷ ${b} = □`, q, `${b} × ${q} = ${b * q}이므로 몫은 ${q}`); },
    () => { const d = R(5, 11), a = R(1, d - 1), b = R(1, d - 1), s = a + b; const f = frac(s, d); return mc(`{${a}/${d}} + {${b}/${d}} 의 값은?`, f, [`{${s}/${2 * d}}`, frac(s + 1, d), frac(s - 1 || s + 2, d), frac(s + 3, d), frac(s + 4, d)], `분모는 그대로 두고 분자끼리 더해요. ${a} + ${b} = ${s}`); },
    () => { const a = R(12, 89), b = R(12, 89); return num(`${dec(a / 10)} + ${dec(b / 10)} = □`, dec((a + b) / 10), '소수점의 자리를 맞추어 더해요.'); },
    () => { const b = R(105, 399), a = b + R(50, 480); return num(`${dec(a / 100)} - ${dec(b / 100)} = □`, dec((a - b) / 100), '소수점의 자리를 맞추어 빼요.'); },
    () => { const a = R(30, 80), b = R(30, 80); return num(`삼각형의 두 각이 ${a}°, ${b}°예요. 나머지 한 각은 몇 도일까요?`, 180 - a - b, `삼각형의 세 각의 합은 180°이므로 180 - ${a} - ${b} = ${180 - a - b}`); },
    () => { const a = R(60, 110), b = R(60, 110), c = R(60, 100); return num(`사각형의 세 각이 ${a}°, ${b}°, ${c}°예요. 나머지 한 각은 몇 도일까요?`, 360 - a - b - c, '사각형의 네 각의 합은 360°예요.'); },
    () => { const n = R(12, 98), u = pick([['만', 1e4], ['억', 1e8]]); const z = u[1]; return mc(`${n}${u[0]}을 수로 바르게 쓴 것은?`, comma(n * z), [comma(n * z / 10), comma(n * z * 10), comma(n * z / 100)], `${u[0]}은 0이 ${u[0] === '만' ? 4 : 8}개인 수예요.`); },
    () => { const a = R(21, 89) * 10 + 5; return num(`${comma(a * 100)}원은 100원짜리 동전 몇 개와 같을까요?`, a, `${comma(a * 100)} ÷ 100 = ${a}`); }
  ],
  5: [
    () => { const b = R(2, 6), c = R(2, 6), a = b * c + R(3, 20); return num(`${a} - ${b} × ${c} = □`, a - b * c, `곱셈을 먼저 계산해요. ${a} - ${b * c} = ${a - b * c}`); },
    () => { const a = R(3, 9), b = R(2, 8), c = R(2, 6); return num(`(${a} + ${b}) × ${c} = □`, (a + b) * c, `괄호 안을 먼저 계산해요. ${a + b} × ${c} = ${(a + b) * c}`); },
    () => { const g = R(2, 9), [x, y] = pick([[2, 3], [3, 4], [3, 5], [4, 5], [2, 5], [5, 6]]); return num(`${g * x}와(과) ${g * y}의 최대공약수는?`, g, `${g * x} = ${g} × ${x}, ${g * y} = ${g} × ${y}`); },
    () => { const g = R(2, 6), [x, y] = pick([[2, 3], [3, 4], [1, 3], [2, 5], [3, 5]]); return num(`${g * x}와(과) ${g * y}의 최소공배수는?`, g * x * y, `두 수의 공배수 중 가장 작은 수는 ${g * x * y}`); },
    () => { const [b, d] = pick([[2, 3], [3, 4], [4, 5], [2, 5], [3, 5], [4, 6], [6, 9]]), a = R(1, b - 1), c = R(1, d - 1), l = b * d / gcd(b, d), n = a * l / b + c * l / d; return mc(`{${a}/${b}} + {${c}/${d}} 의 값은?`, frac(n, l), [frac(a + c, b + d), frac(n + 1, l), frac(n + 2, l), frac(n + 3, l), frac(n + 4, l)], `${l}(으)로 통분하면 {${a * l / b}/${l}} + {${c * l / d}/${l}}`); },
    () => { const a = R(5, 18), b = R(4, 15); return num(`가로 ${a} cm, 세로 ${b} cm인 직사각형의 넓이는 몇 cm²일까요?`, a * b, `가로 × 세로 = ${a} × ${b} = ${a * b}`); },
    () => { const a = R(3, 12) * 2, b = R(4, 15); return num(`밑변 ${a} cm, 높이 ${b} cm인 삼각형의 넓이는 몇 cm²일까요?`, a * b / 2, `밑변 × 높이 ÷ 2 = ${a} × ${b} ÷ 2 = ${a * b / 2}`); },
    () => { const b = R(3, 7), d = R(3, 7), a = R(1, b - 1), c = R(1, d - 1); return mc(`{${a}/${b}} × {${c}/${d}} 의 값은?`, frac(a * c, b * d), [frac(a * c, b + d), frac(a * c + 1, b * d), frac(a * c + 2, b * d), frac(a * c + 3, b * d), frac(a * c + 4, b * d)], '분자는 분자끼리, 분모는 분모끼리 곱하고 약분해요.'); },
    () => { const a = R(12, 95), b = R(3, 9); return num(`${dec(a / 10)} × ${b} = □`, dec(a * b / 10), `${a} × ${b} = ${a * b}, 소수점을 맞추어 찍으면 ${dec(a * b / 10)}`); },
    () => { const m = R(70, 90), d = R(1, 8), k = R(1, 6); return num(`세 과목의 점수가 ${m - d}점, ${m + d + k}점, ${m - k}점이에요. 평균은 몇 점일까요?`, m, `(${m - d} + ${m + d + k} + ${m - k}) ÷ 3 = ${3 * m} ÷ 3 = ${m}`); }
  ],
  6: [
    () => { const b = R(3, 9), a = R(1, b - 1), c = R(2, 5); return mc(`{${a}/${b}} ÷ ${c} 의 값은?`, frac(a, b * c), [frac(a * c, b), frac(a + 1, b * c), frac(a + 2, b * c), frac(a + 3, b * c), frac(a + 4, b * c)], `÷ ${c}을(를) × {1/${c}}(으)로 바꾸어 계산해요.`); },
    () => { const [b, d] = pick([[3, 4], [4, 5], [5, 6], [5, 7], [7, 8]]), a = R(1, b - 1), c = R(2, d - 1), n = a * d, m = b * c; return mc(`{${a}/${b}} ÷ {${c}/${d}} 의 값은?`, frac(n, m), [frac(a * c, b * d), frac(n + 1, m), frac(n + 2, m), frac(n + 3, m), frac(n + 4, m)], `나누는 분수를 뒤집어 곱해요. {${a}/${b}} × {${d}/${c}}`); },
    () => { const a = R(12, 65), b = R(2, 9); return num(`${dec(a * b / 10)} ÷ ${b} = □`, dec(a / 10), `${a * b} ÷ ${b} = ${a}이므로 ${dec(a / 10)}`); },
    () => { const b = R(3, 9), q = R(4, 25); return num(`${dec(b * q / 10)} ÷ ${dec(b / 10)} = □`, q, `두 수를 똑같이 10배 하면 ${b * q} ÷ ${b} = ${q}`); },
    () => { const p = pick([10, 20, 25, 30, 40, 50, 60, 75]), n = R(2, 15) * 20; return num(`${n}명의 ${p}%는 몇 명일까요?`, n * p / 100, `${n} × {${p}/100} = ${n * p / 100}`); },
    () => { const a = R(2, 7), b = a + R(1, 4), k = R(2, 8); return num(`비례식을 완성해요.\n${a} : ${b} = ${a * k} : □`, b * k, `앞의 항이 ${k}배가 되었으므로 ${b} × ${k} = ${b * k}`); },
    () => { const r = R(2, 10); return num(`반지름이 ${r} cm인 원의 넓이는 몇 cm²일까요?\n(원주율 3.14)`, dec(r * r * 3.14), `반지름 × 반지름 × 원주율 = ${r} × ${r} × 3.14 = ${dec(r * r * 3.14)}`); },
    () => { const r = R(3, 20); return num(`지름이 ${r} cm인 원의 둘레는 몇 cm일까요?\n(원주율 3.14)`, dec(r * 3.14), `원주 = 지름 × 원주율 = ${r} × 3.14 = ${dec(r * 3.14)}`); },
    () => { const a = R(3, 9), b = R(3, 9), c = R(3, 9); return num(`가로 ${a} cm, 세로 ${b} cm, 높이 ${c} cm인 직육면체의 부피는 몇 cm³일까요?`, a * b * c, `가로 × 세로 × 높이 = ${a * b * c}`); },
    () => { const p = pick([10, 20, 30, 40]), n = R(2, 12) * 1000; return num(`${comma(n)}원짜리 물건을 ${p}% 할인하면 얼마일까요? (원)`, n * (100 - p) / 100, `할인 금액은 ${comma(n * p / 100)}원, 남은 금액은 ${comma(n * (100 - p) / 100)}원이에요.`); }
  ]
};

const words = g => WORDS[g].split(',').map(w => w.split('='));
function bankQuestions(s, g) {
  if (s === 'eng') {
    const W = words(g);
    return [
      ...W.map(([en, ko], i) => {
        const other = shuffle(W.filter(w => w[0] !== en)).slice(0, 3);
        return i % 2
          ? { id: `eng${g}:${en}`, s, t: 'mc', q: `'${ko}'을(를) 뜻하는 영어 낱말은?`, a: en, o: [en, ...other.map(w => w[0])], e: `${en} = ${ko}` }
          : { id: `eng${g}:${en}`, s, t: 'mc', q: `'${en}'의 뜻은 무엇일까요?`, a: ko, o: [ko, ...other.map(w => w[1])], e: `${en} = ${ko}`, en };
      }),
      ...SENT[g].split('\n').map(l => {
        const [en, ko] = l.split('|');
        return { id: `eng${g}:${en}`, s, t: 'ord', q: `낱말을 차례대로 눌러 문장을 만들어요.\n"${ko}"`, a: en, o: en.split(' '), e: en };
      })
    ];
  }
  return BANK[s][g].trim().split('\n').map(l => {
    const f = l.split('|'), id = `${s}${g}:${f[0]}`;
    return f.length === 3
      ? { id, s, t: 'ox', q: f[0], a: f[1], o: ['O', 'X'], e: f[2] }
      : { id, s, t: 'mc', q: f[0], a: f[1], o: f.slice(1, 5), e: f[5] };
  });
}

// 과목에서 n문제 뽑기. 덜 본 문제가 먼저 나옵니다. seen = { 문제id: 본 횟수 }
function draw(s, g, n, seen = {}) {
  if (s === 'math') return shuffle(MATH[g]).slice(0, n).map(f => { const q = f(); q.id = `math${g}:${q.q}${q.art ? JSON.stringify(q.art) : ''}`; return q; });
  return shuffle(bankQuestions(s, g)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0)).slice(0, n);
}
function dailySet(g, seen) {
  const plan = g < 3 ? { kor: 3, math: 4, int: 3 } : { kor: 2, math: 3, soc: 2, sci: 2, eng: 1 };
  return shuffle(Object.entries(plan).flatMap(([s, n]) => draw(s, g, n, seen)));
}

// 구름 계단용 짧은 문제: { q, a, w }
function quick(g) {
  if (g > 2 && Math.random() < .35) { const [x, y] = shuffle(words(g)); return { q: x[0], a: x[1], w: y[1] }; }
  const n = (q, a) => ({ q, a: String(a), w: String(pick(near(a, a > 40 ? pick([1, 10]) : 1))) });
  const a = R(2, 9), b = R(2, 9);
  if (g === 1) return Math.random() < .5 ? n(`${a} + ${b}`, a + b) : n(`${a + b} - ${a}`, b);
  if (g === 2) return Math.random() < .5 ? n(`${a} × ${b}`, a * b) : n(`${a * 10 + 3} + ${b}`, a * 10 + 3 + b);
  if (g === 3) return Math.random() < .5 ? n(`${a * b} ÷ ${a}`, b) : n(`${a * 10} × ${b}`, a * b * 10);
  if (g === 4) return Math.random() < .5 ? n(`${a + 10} × ${b}`, (a + 10) * b) : n(`${a * b * 10} ÷ ${a * 10}`, b);
  if (g === 5) return Math.random() < .5 ? n(`${a * b + 20} - ${a} × ${b}`, 20) : n(`${a + 10} × ${b}`, (a + 10) * b);
  const p = pick([10, 20, 50]); return n(`${a * 100}의 ${p}%`, a * p);
}

if (typeof module !== 'undefined') module.exports = { SUBJ, subjectsOf, MATH, bankQuestions, draw, dailySet, quick };
