// 문제를 고르는 곳. 문제은행(js/bank)과 그림 문제(pics.js)에서 난이도에 맞게 꺼냅니다.
// 문제 모양: { id, s: 과목, t: 'mc'|'ox'|'num'|'ord', q: 문제, a: 정답, o: 보기, e: 풀이, tp: 주제, art?, en? }
// 문제 글 속 {3/4} 는 화면에서 세로 분수로 보입니다. MATH는 '끝없는 수학 연습'에서 쓰는 자동 생성기입니다.
const SUBJ = { kor: '국어', math: '수학', int: '통합교과', soc: '사회', sci: '과학', eng: '영어', gen: '상식' };
const subjectsOf = g => g < 2 ? ['kor', 'math', 'int', 'eng'] : g < 3 ? ['kor', 'math', 'int', 'eng', 'gen'] : ['kor', 'math', 'soc', 'sci', 'eng', 'gen'];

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
    () => { const a = R(1, 4), b = R(1, 3), c = R(1, 2); return num(`${a} + ${b} + ${c} = □`, a + b + c, `앞에서부터 차례로 더해요. ${a} + ${b} = ${a + b}, ${a + b} + ${c} = ${a + b + c}`); },
    () => { const a = R(11, 18), b = R(a - 9, 9); return num(`${a} - ${b} = □`, a - b, `${a}에서 ${a - 10}을(를) 먼저 빼서 10을 만들고, 남은 ${b - a + 10}을(를) 더 빼요.`); },
    () => { const a = R(1, 6), b = R(1, 9 - a); return num(`□ + ${a} = ${a + b}`, b, `${a + b}에서 ${a}을(를) 빼면 □를 알 수 있어요.`); },
    () => { const n = R(12, 99); return num(`${n}보다 1만큼 더 작은 수는?`, n - 1, `${n} 바로 앞의 수를 생각해요.`); },
    () => { const T = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], O = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'], a = R(1, 9), b = R(1, 9); return num(`'${T[a]}${O[b]}'을(를) 숫자로 쓰면?`, a * 10 + b, `${T[a]}은 ${a * 10}이고, ${O[b]}${josa(O[b], '은')} ${b}`); },
    () => { const a = R(10, 60), d = pick([2, 5, 10]); return num(`규칙을 찾아 □를 채워요.\n${a}, ${a + d}, ${a + 2 * d}, □`, a + 3 * d, `${d}씩 커지는 규칙이에요.`); },
    () => { const a = R(4, 9), b = R(1, a - 1); return num(`사탕이 ${a}개 있었는데 ${b}개를 먹었어요. 남은 사탕은 몇 개일까요?`, a - b, `남은 수는 뺄셈으로 구해요. ${a} - ${b}`); }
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
    () => { const a = R(3, 8), b = R(2, 6); return num(`한 봉지에 사탕이 ${a}개씩 있어요. ${b}봉지에는 모두 몇 개 있을까요?`, a * b, `${a} × ${b} = ${a * b}`); },
    () => { const m = R(5, 55); return num(`1시간 ${m}분은 몇 분일까요?`, 60 + m, `1시간 = 60분이므로 60 + ${m}`); },
    () => { const w = R(2, 6); return num(`${w}주일은 며칠일까요?`, w * 7, `1주일은 7일이므로 7 × ${w}`); },
    () => { const a = shuffle([...Array(800)].map((_, i) => i + 150)).slice(0, 4).sort((x, y) => y - x); return mc('가장 큰 수는 어느 것일까요?', a[0], a.slice(1), '백, 십, 일의 자리 순서로 비교해요.'); },
    () => { const a = R(2, 9), b = R(2, 9); return num(`${a}의 ${b}배는 얼마일까요?`, a * b, `${a}의 ${b}배는 ${a} × ${b}`); },
    () => { const a = R(15, 48), b = R(12, 45); return num(`□ + ${a} = ${a + b}`, b, `${a + b} - ${a}을(를) 계산해요.`); },
    () => { const [n, k] = pick([['삼각형', 3], ['사각형', 4], ['오각형', 5], ['육각형', 6]]); return num(`${n}의 변은 모두 몇 개일까요?`, k, `${n}의 이름에서 변의 수를 알 수 있어요. 꼭짓점의 수도 같아요.`); },
    () => { const a = R(21, 60), b = R(5, 19), c = R(3, 15); return num(`${a} + ${b} - ${c} = □`, a + b - c, `앞에서부터 차례로 계산해요. ${a} + ${b} = ${a + b}`); }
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
    () => { const r = R(3, 15); return num(`반지름이 ${r} cm인 원의 지름은 몇 cm일까요?`, r * 2, '지름은 반지름의 2배예요.'); },
    () => { const a = R(12, 39), b = R(12, 29); return num(`${a} × ${b} = □`, a * b, `${a} × ${b - b % 10}과 ${a} × ${b % 10}을 구해 더해요.`); },
    () => { const n = R(1, 9); return num(`{${n}/10}을 소수로 나타내면?`, dec(n / 10), `{1/10} = 0.1이에요. 0.1이 ${n}개인 수를 생각해요.`); },
    () => { const a = R(1, 8), b = R(1, 9) * 100; return num(`${a} kg ${b} g은 몇 g일까요?`, a * 1000 + b, '1 kg = 1000 g이에요.'); },
    () => { const a = R(1, 8), b = R(1, 9) * 100; return num(`${a} L ${b} mL는 몇 mL일까요?`, a * 1000 + b, '1 L = 1000 mL예요.'); },
    () => { const a = R(3, 9), b = R(3, 9); return num(`색종이 ${a * b}장을 ${a}명이 똑같이 나누면 한 명이 몇 장씩 가질까요?`, b, `${a * b} ÷ ${a}을(를) 계산해요.`); },
    () => { const s = R(4, 25); return num(`한 변이 ${s} cm인 정사각형의 네 변의 길이의 합은 몇 cm일까요?`, s * 4, '정사각형은 네 변의 길이가 모두 같아요. 한 변에 4를 곱해요.'); },
    () => { const m = R(2, 40), h = R(1, 9); return mc(`${h}시 ${m}분에서 15분이 지나면?`, clock(h, m + 15), [clock(h, m + 5), clock(h + 1, m), clock(h, m + 16)], `분끼리 더해요. ${m} + 15`); }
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
    () => { const a = R(21, 89) * 10 + 5; return num(`${comma(a * 100)}원은 100원짜리 동전 몇 개와 같을까요?`, a, `${comma(a * 100)} ÷ 100 = ${a}`); },
    () => { const n = R(1001, 9899), a = Math.round(n / 100) * 100; return mc(`${comma(n)}을(를) 반올림하여 백의 자리까지 나타내면?`, comma(a), [comma(a + 100), comma(a - 100), comma(a + 200)], '십의 자리 숫자가 5 이상이면 올리고, 4 이하이면 버려요.'); },
    () => { const a = R(20, 80); return num(`이등변삼각형에서 크기가 같은 두 각이 각각 ${a}°예요. 나머지 한 각은 몇 도일까요?`, 180 - 2 * a, `180에서 ${a}을(를) 두 번 빼요.`); },
    () => { const d = R(6, 12), a = R(3, d - 1), b = R(1, a - 1); return mc(`{${a}/${d}} - {${b}/${d}} 의 값은?`, frac(a - b, d), [frac(a - b + 1, d), frac(a - b + 2, d), frac(a + b, d), frac(a - b + 3, d), frac(a - b + 4, d)], `분모는 그대로 두고 분자끼리 빼요. ${a} - ${b}`); },
    () => { const a = pick([R(10, 85), 90, R(95, 175)]); return { ...mc(`크기가 ${a}°인 각은 어떤 각일까요?`, a < 90 ? '예각' : a > 90 ? '둔각' : '직각', ['예각', '직각', '둔각', '평각'], '90°보다 작으면 예각, 90°이면 직각, 90°보다 크고 180°보다 작으면 둔각이에요.') }; },
    () => { const a = R(101, 989); return num(`${dec(a / 100)}의 10배는?`, dec(a / 10), '10배를 하면 소수점이 오른쪽으로 한 칸 옮겨져요.'); },
    () => { const a = R(2, 9), d = R(2, 4); return num(`규칙을 찾아 □를 채워요.\n${a}, ${a * d}, ${a * d * d}, □`, a * d ** 3, `${d}씩 곱하는 규칙이에요.`); },
    () => { const s = R(4, 18), [n, k] = pick([['정삼각형', 3], ['정사각형', 4], ['정오각형', 5], ['정육각형', 6]]); return num(`한 변이 ${s} cm인 ${n}의 모든 변의 길이의 합은 몇 cm일까요?`, s * k, `변 ${k}개의 길이가 모두 같아요. ${s} × ${k}`); }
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
    () => { const m = R(70, 90), d = R(1, 8), k = R(1, 6); return num(`세 과목의 점수가 ${m - d}점, ${m + d + k}점, ${m - k}점이에요. 평균은 몇 점일까요?`, m, `(${m - d} + ${m + d + k} + ${m - k}) ÷ 3 = ${3 * m} ÷ 3 = ${m}`); },
    () => { const n = pick([6, 8, 10, 12, 15, 16, 18, 20, 24, 28, 30]), d = [...Array(n)].map((_, i) => i + 1).filter(i => n % i === 0); return num(`${n}의 약수는 모두 몇 개일까요?`, d.length, `${n}을(를) 나누어떨어지게 하는 수: ${d.join(', ')}`); },
    () => { const a = R(5, 18), b = R(4, 15); return num(`밑변 ${a} cm, 높이 ${b} cm인 평행사변형의 넓이는 몇 cm²일까요?`, a * b, `밑변 × 높이 = ${a} × ${b}`); },
    () => { const [q, a] = pick([['면', 6], ['모서리', 12], ['꼭짓점', 8]]); return num(`직육면체의 ${q}${josa(q, '은')} 모두 몇 개일까요?`, a, '직육면체는 면 6개, 모서리 12개, 꼭짓점 8개로 이루어져요.'); },
    () => { const a = R(3, 20), n = R(3, 9); return num(`${a} 이상 ${a + n} 이하인 자연수는 모두 몇 개일까요?`, n + 1, `이상과 이하는 ${a}과(와) ${a + n}을(를) 모두 포함해요.`); },
    () => { const a = R(2, 9); return num(`${a} m²는 몇 cm²일까요?`, a * 10000, '1 m² = 10000 cm²예요.'); },
    () => { const [a, b] = pick([[1, 2], [3, 4], [1, 4], [2, 5], [3, 5], [4, 5], [7, 20], [9, 25]]); return num(`{${a}/${b}}을(를) 소수로 나타내면?`, dec(a / b), `분모를 100으로 만들어요. {${a * 100 / b}/100}`); },
    () => { const a = R(3, 9), b = R(4, 12), h = R(2, 8) * 2; return num(`윗변 ${a} cm, 아랫변 ${b} cm, 높이 ${h} cm인 사다리꼴의 넓이는 몇 cm²일까요?`, (a + b) * h / 2, `(윗변 + 아랫변) × 높이 ÷ 2 = ${a + b} × ${h} ÷ 2`); }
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
    () => { const p = pick([10, 20, 30, 40]), n = R(2, 12) * 1000; return num(`${comma(n)}원짜리 물건을 ${p}% 할인하면 얼마일까요? (원)`, n * (100 - p) / 100, `할인 금액은 ${comma(n * p / 100)}원, 남은 금액은 ${comma(n * (100 - p) / 100)}원이에요.`); },
    () => { const [a, b] = pick([[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [7, 10], [9, 20], [11, 25], [1, 2]]); return num(`비율 {${a}/${b}}을(를) 백분율로 나타내면 몇 %일까요?`, a * 100 / b, '비율에 100을 곱해요.'); },
    () => { const x = R(1, 5), y = x + R(1, 4), k = R(2, 9); return num(`구슬 ${(x + y) * k}개를 ${x} : ${y}로 나눌 때, 더 많은 쪽은 몇 개일까요?`, y * k, `전체를 ${x + y}묶음으로 나누면 한 묶음은 ${k}개예요.`); },
    () => { const s = R(2, 12); return num(`한 모서리가 ${s} cm인 정육면체의 겉넓이는 몇 cm²일까요?`, s * s * 6, `한 면의 넓이 ${s} × ${s}에 6을 곱해요.`); },
    () => { const n = R(3, 8), N = '삼사오육칠팔'[n - 3]; const [w, k, how] = pick([['꼭짓점', 2 * n, '밑면의 변의 수 × 2'], ['모서리', 3 * n, '밑면의 변의 수 × 3'], ['면', n + 2, '밑면의 변의 수 + 2']]); return num(`${N}각기둥의 ${w}${josa(w, '은')} 모두 몇 개일까요?`, k, how); },
    () => { const n = R(3, 8), N = '삼사오육칠팔'[n - 3]; const [w, k, how] = pick([['꼭짓점', n + 1, '밑면의 변의 수 + 1'], ['모서리', 2 * n, '밑면의 변의 수 × 2']]); return num(`${N}각뿔의 ${w}${josa(w, '은')} 모두 몇 개일까요?`, k, how); },
    () => { const [x, y] = pick([[2, 3], [3, 4], [2, 5], [3, 5], [4, 5], [1, 3], [5, 7]]), k = R(2, 9); return mc(`${x * k} : ${y * k}를 가장 간단한 자연수의 비로 나타내면?`, `${x} : ${y}`, [`${y} : ${x}`, `${x} : ${y + 1}`, `${x + 1} : ${y + 2}`, `${x + 2} : ${y}`], `두 수를 최대공약수 ${k}(으)로 나누어요.`); },
    () => { const v = R(4, 9) * 10, t = R(2, 6); return num(`한 시간에 ${v} km를 가는 자동차가 ${t}시간 동안 가는 거리는 몇 km일까요?`, v * t, `${v} × ${t}을(를) 계산해요.`); }
  ]
};

// 받침에 맞는 조사 고르기
function josa(w, j) {
  const c = w.replace(/\([^)]*\)/g, '').replace(/[^가-힣]/g, '').slice(-1).charCodeAt(0), b = c ? (c - 44032) % 28 > 0 : false;
  return { 은: b ? '은' : '는', 는: b ? '은' : '는', 를: b ? '을' : '를', 을: b ? '을' : '를', 라고: b ? '이라고' : '라고', 이: b ? '이' : '가', 가: b ? '이' : '가', 와: b ? '과' : '와', 라는: b ? '이라는' : '라는' }[j];
}
// 화면 글에서 숫자와 분수 뒤의 조사를 읽는 소리에 맞춘다: {9/10}을 → {9/10}를, 3로 → 3으로, 8와(과) → 8과
const JO = { 은: '은는', 는: '은는', 을: '을를', 를: '을를', 이: '이가', 가: '이가', 과: '과와', 와: '과와', 으로: '으로,로', 로: '으로,로' };
const numJosa = t => t.replace(/(\{(\d+)\/\d+\}|\d+)(은\(는\)|을\(를\)|이\(가\)|와\(과\)|과\(와\)|(?:으로|[은는을를이가과와로])(?![가-힣(]))/g, (m, n, top, j) => {
  const d = (top || n).slice(-1), k = j.includes('(') ? j[0] : j; return n + (/로/.test(k) ? '036'.includes(d) ? '으로' : '로' : JO[k]['013678'.includes(d) ? 0 : 1]);
});
// '저녁'과 '저녁 식사', '큰'과 '키가 큰'처럼 헷갈리는 뜻은 한 문제에 같이 넣지 않는다
const alike = (a, b) => a.includes(b) || b.includes(a) || a.slice(0, 2) === b.slice(0, 2);
// 문제은행 한 학년을 과목별로 정리해 둔다. 줄 모양은 tools/build-bank.js 참고
const SHELF = {}, OLDKEY = {}; // OLDKEY[새 id] = 예전 문제의 기록 키
function shelf(g) {
  if (SHELF[g] || !globalThis.BANKS?.[g]) return SHELF[g] || {};
  const out = SHELF[g] = {}, about = {}; // about: 틀린 보기가 무엇인지 알려 줄 때 쓸, 그 말이 정답인 문제의 풀이
  for (const [id, s, tp, st, tr, t, q, a, o, e, en, k] of BANKS[g]) {
    if (k) OLDKEY[id] = k;
    (out[s] ||= []).push({ id, s, tp, st, tr, t, q: s === 'math' ? numJosa(q) : q, a, ...(t === 'num' ? {} : { o: o || a.split(' ') }), e: s === 'math' ? numJosa(e) : e, ...(en ? { en } : {}) });
    if (s !== 'math' && t === 'mc' && !/^\d|개념|글자|자음$|모음|받침|순서|완성/.test(tp + a)) (about[s + tp] ||= {})[a] = e;
  }
  for (const s in out) for (const q of out[s]) if (q.t === 'mc') {
    const A = about[s + q.tp], two = q.o.length === 2;
    if (two && q.tp === '맞춤법') q.n = q.o.map(x => x === q.a ? '' : `'${x}'${josa(x, '은')} 틀리게 쓴 말이에요.`);
    else if (two && q.tp === '바른 행동') q.n = q.o.map(x => x === q.a ? '' : '위험하거나 바르지 않은 행동이에요.');
    else if (A && q.o.some(x => x !== q.a && A[x])) q.n = q.o.map(x => x === q.a ? '' : A[x] || '');
  }
  return out;
}
const bankQuestions = (s, g) => shelf(g)[s] || [];
const words = g => bankQuestions('eng', g).filter(q => q.tp === '낱말 뜻').map(q => [q.en, q.a]);

/* ───── 난이도: 1~18단계. 한 학년이 세 단계(기본, 응용, 심화)이고, 과목마다 따로 오른다 ───── */
const TIER = { // 수학 유형(MATH 순서)마다 1 기본, 2 응용, 3 심화
  1: [1, 1, 2, 2, 2, 3, 2, 1, 1, 3, 3, 3, 1, 2, 3, 2],
  2: [1, 1, 2, 3, 1, 2, 2, 1, 3, 2, 2, 1, 2, 3, 1, 3],
  3: [1, 1, 1, 2, 3, 2, 2, 3, 2, 1, 3, 2, 2, 1, 1, 3, 3],
  4: [2, 3, 2, 1, 2, 1, 3, 1, 1, 2, 3, 2, 1, 3, 3, 1],
  5: [1, 1, 2, 2, 3, 1, 2, 2, 2, 3, 3, 1, 1, 2, 2, 3, 3],
  6: [1, 3, 1, 2, 2, 2, 3, 2, 1, 3, 1, 3, 2, 2, 2, 1, 1]
};
const TOPIC = { // 수학 유형(MATH 순서)의 이름. '더 공부할 것'에 보입니다
  1: '한 자리 덧셈,한 자리 뺄셈,10개씩 묶음과 낱개,수의 크기 비교,10 만들기,받아올림 덧셈,시계 보기,수 세기,1 큰 수,세 수의 덧셈,받아내림 뺄셈,□가 있는 덧셈,1 작은 수,수 읽기,수의 규칙,뺄셈 이야기 문제',
  2: '두 자리 덧셈,두 자리 뺄셈,곱셈구구,□가 있는 곱셈,세 자리 수,시계 보기,m와 cm,뛰어 세기,곱셈 이야기 문제,시간과 분,일주일과 날수,세 자리 수 비교,몇의 몇 배,□가 있는 덧셈,도형의 변,세 수의 계산',
  3: '세 자리 덧셈,세 자리 뺄셈,나눗셈,두 자리 × 한 자리,분수만큼 구하기,km와 m,분과 초,나눗셈의 나머지,분수 비교,원의 지름,두 자리 × 두 자리,소수,kg과 g,L와 mL,나눗셈 이야기 문제,정사각형의 둘레,시간의 덧셈',
  4: '세 자리 × 두 자리,두 자리 수로 나누기,분수의 덧셈,소수의 덧셈,소수의 뺄셈,삼각형의 각,사각형의 각,큰 수,100으로 나누기,반올림,이등변삼각형,분수의 뺄셈,각의 종류,소수의 10배,곱하는 규칙,정다각형의 둘레',
  5: '섞어 계산하기,괄호가 있는 계산,최대공약수,최소공배수,통분과 분수 덧셈,직사각형의 넓이,삼각형의 넓이,분수의 곱셈,소수의 곱셈,평균,약수,평행사변형의 넓이,직육면체,이상과 이하,넓이의 단위,분수와 소수,사다리꼴의 넓이',
  6: '분수 ÷ 자연수,분수 ÷ 분수,소수 ÷ 자연수,소수 ÷ 소수,백분율만큼 구하기,비례식,원의 넓이,원주,직육면체의 부피,할인 계산,비율과 백분율,비례배분,정육면체의 겉넓이,각기둥,각뿔,간단한 비,시간과 거리'
};
const topicsOf = g => TOPIC[g].split(',');
const LOW = { soc: 7, sci: 7, gen: 4 }, HIGH = { int: 6 };
const clampLv = (s, l) => Math.min(HIGH[s] || 18, Math.max(LOW[s] || 1, l));
const baseLv = (s, g) => clampLv(s, g * 3 - 2);
const lvName = l => `${Math.ceil(l / 3)}학년 ${['기본', '응용', '심화'][(l - 1) % 3]}`;
const mathQ = (g, i) => { const q = MATH[g][i](); q.id = `math${g}:${q.q}${q.art ? JSON.stringify(q.art) : ''}${q.t === 'mc' && !/\d/.test(q.q) ? [...q.o].sort() : ''}`; /* '가장 큰 수는?'은 보기까지 같아야 같은 문제 */ q.tp = topicsOf(g)[i]; q.q = numJosa(q.q); q.e = numJosa(q.e); return q; };
const PICRATE = .3; // 그림 문제가 있는 단계에서 그림 문제가 나올 비율
function picQ(s, g, t, tp) { // 과목·학년·단계(또는 주제)에 맞는 그림 문제 하나
  const L = (PICS[s]?.[g] || []).filter(x => tp ? x[0] === tp : x[1] === t); if (!L.length) return null;
  const [name, tr, make] = pick(L), q = make(); return { ...q, s, tp: name, tr, id: `pic-${g}-${s}:${q.q}${JSON.stringify(q.art)}` };
}
function atLevel(s, l, n, seen, used) {
  const g = Math.ceil(l / 3), t = (l - 1) % 3 + 1, out = [], add = q => { if (!q || used.has(q.id) || !q.art && used.has(q.q)) return; used.add(q.id); if (!q.art) used.add(q.q); out.push(q); };
  const pics = [...Array(n)].filter(() => Math.random() < PICRATE).length; for (let i = 0; i < 30 && out.length < pics; i++) add(picQ(s, g, t));
  for (const q of shuffle(bankQuestions(s, g).filter(q => q.tr === t)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0))) if (out.length < n) add(q);
  return shuffle(out).map(q => ({ ...q, lv: l }));
}
// 끝없는 수학 연습: 자동 생성기로 만든 n문제
function endless(l, n) {
  const out = [], used = new Set(), at = k => { const l2 = clampLv('math', k), g = Math.ceil(l2 / 3), fs = MATH[g].map((_, i) => i).filter(i => TIER[g][i] === (l2 - 1) % 3 + 1); let q; do q = mathQ(g, pick(fs)); while (used.has(q.id)); used.add(q.id); out.push({ ...q, lv: l2 }); };
  for (let i = 0; i < n; i++) at(l + (i < 3 ? -1 : i < n - 2 ? 0 : 1)); return out;
}
// 그림 문제만 n문제: 우리 학년의 모든 과목에서
function picSet(g, n) {
  const all = Object.keys(PICS).flatMap(s => (PICS[s][g] || []).map(x => [s, x])), out = [], used = new Set();
  for (let i = 0, L = []; out.length < n && i < 200; i++) { if (!L.length) L = shuffle(all); const [s, x] = L.pop(), q = picQ(s, g, 0, x[0]); if (!used.has(q.id)) { used.add(q.id); out.push({ ...q, lv: g * 3 - 3 + q.tr }); } }
  return out.sort((a, b) => a.lv - b.lv);
}

// l단계에서 n문제: 복습(한 단계 아래) → 지금 단계 → 도전 문제(한 단계 위) 순서로 점점 어려워진다
function draw(s, l, n, seen = {}) {
  l = clampLv(s, l);
  const used = new Set(), low = clampLv(s, l - 1), high = clampLv(s, l + 1), hard = high === l ? 0 : n > 7 ? 2 : n > 2 ? 1 : 0, easy = low === l ? 0 : Math.round(n / 4);
  return [...atLevel(s, low, easy, seen, used), ...atLevel(s, l, n - easy - hard, seen, used), ...atLevel(s, high, hard, seen, used).map(q => ({ ...q, up: 1 }))];
}
// 한 주제에서 n문제 (더 공부할 것)
function topicSet(s, g, tp, n, seen = {}) {
  const out = [], used = new Set();
  const i = s === 'math' ? topicsOf(g).indexOf(tp) : -1, pic = PICS[s]?.[g]?.some(x => x[0] === tp);
  if (i >= 0 || pic) { for (let k = 0; out.length < n && k < 100; k++) { const q = pic ? picQ(s, g, 0, tp) : mathQ(g, i); if (!used.has(q.id)) { used.add(q.id); out.push({ ...q, lv: g * 3 - 3 + (q.tr || TIER[g][i]) }); } } return out; }
  return shuffle(bankQuestions(s, g).filter(q => q.tp === tp)).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0)).slice(0, n).map(q => ({ ...q, lv: g * 3 - 3 + q.tr }));
}
const ramp = qs => qs.map((q, i) => [q.up ? 1 : 0, i, q]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]); // 도전 문제를 뒤로
// 몬스터 대결: 여러 과목을 골고루 섞은 n문제. plus만큼 더 어렵다
function mixSet(g, n, seen, lvOf = s => baseLv(s, g), plus = 0, subs = subjectsOf(g)) {
  return ramp(shuffle(subs.flatMap(s => draw(s, lvOf(s) + plus, Math.ceil(n / subs.length), seen))).slice(0, n));
}
function dailySet(g, seen, lvOf = s => baseLv(s, g)) {
  const plan = g < 2 ? { kor: 3, math: 3, int: 2, eng: 2 } : g < 3 ? { kor: 2, math: 3, int: 2, eng: 2, gen: 1 } : { kor: 2, math: 3, soc: 1, sci: 1, eng: 2, gen: 1 };
  return ramp(shuffle(Object.entries(plan).flatMap(([s, n]) => draw(s, lvOf(s), n, seen))));
}

// 1·2학년 영어 첫걸음: 차례대로 배우는 단계
const ABC = { 1: ['대문자와 소문자', '알파벳 순서', '영어 낱말 읽기', '뜻에서 영어 찾기', '첫 글자', '생활 표현'], 2: ['낱말 읽기', '영어 찾기', '빠진 글자 채우기', '짧은 생활 문장'] };
// 다섯 문제: 지난번에 틀린 문제(두 개까지) 먼저, 그다음 덜 푼 문제
function abcSet(g, st, wrongs, seen) {
  const all = bankQuestions('eng', g).filter(q => q.st === st), ids = new Set(wrongs.map(w => w.id)), old = all.filter(q => ids.has(q.id)).slice(0, 2), out = [...old], asked = new Set(old.map(q => q.q));
  for (const q of shuffle(all).sort((a, b) => (seen[a.id] || 0) - (seen[b.id] || 0))) if (out.length < 5 && !asked.has(q.q)) { asked.add(q.q); out.push(q); }
  return out.map(q => ({ ...q, lv: g * 3 - 2 }));
}
// 배우는 카드: [크게 보일 글자, 뜻, 읽을 말]
function abcCards(g, st) {
  const m = new Map(); for (const q of bankQuestions('eng', g).filter(q => q.st === st)) { const [a, b] = q.e.includes(' → ') ? q.e.split(' → ') : [q.en, q.e.replace(q.en, '').trim()], up = q.e.includes('↔') || /^[A-Z] → [A-Z]$/.test(q.e); m.set(q.en.toLowerCase(), up ? [q.e, '', q.en] : [a, b, q.en]); }
  return [...m.values()];
}

// 구름 계단용 짧은 문제: { q, a, w }
function quick(g) {
  if (g > 2 && Math.random() < .35) { const W = shuffle(words(g)), x = W[0], y = W.find(w => w !== x && !alike(w[1], x[1])); return { q: x[0], a: x[1], w: y[1] }; }
  const n = (q, a) => ({ q, a: String(a), w: String(pick(near(a, a > 40 ? pick([1, 10]) : 1))) });
  const a = R(2, 9), b = R(2, 9);
  if (g === 1) return Math.random() < .5 ? n(`${a} + ${b}`, a + b) : n(`${a + b} - ${a}`, b);
  if (g === 2) return Math.random() < .5 ? n(`${a} × ${b}`, a * b) : n(`${a * 10 + 3} + ${b}`, a * 10 + 3 + b);
  if (g === 3) return Math.random() < .5 ? n(`${a * b} ÷ ${a}`, b) : n(`${a * 10} × ${b}`, a * b * 10);
  if (g === 4) return Math.random() < .5 ? n(`${a + 10} × ${b}`, (a + 10) * b) : n(`${a * b * 10} ÷ ${a * 10}`, b);
  if (g === 5) return Math.random() < .5 ? n(`${a * b + 20} - ${a} × ${b}`, 20) : n(`${a + 10} × ${b}`, (a + 10) * b);
  const p = pick([10, 20, 50]); return n(`${a * 100}의 ${p}%`, a * p);
}

if (typeof module !== 'undefined') { Object.assign(globalThis, { R, pick, shuffle, num, mc, near, dec, josa }); Object.assign(globalThis, require('./pics.js')); for (let g = 1; g <= 6; g++) require(`./bank/g${g}.js`); }
if (typeof module !== 'undefined') module.exports = { numJosa, mathQ, picSet, picQ, endless, abcSet, abcCards, ABC, words, OLDKEY, PICS, SUBJ, topicsOf, topicSet, subjectsOf, MATH, bankQuestions, TIER, baseLv, clampLv, draw, dailySet, mixSet, quick };
