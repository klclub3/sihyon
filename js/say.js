// 문제 글을 소리 내어 읽기 좋은 우리말로 바꾼다. 예: "4 − 2 = □" → "사 빼기 이는 얼마일까요?"
const D = '영일이삼사오육칠팔구';
function sino(n) { // 숫자 글자를 한자어 수로: 1205 → 천이백오, 3.14 → 삼 점 일사
  const [a, b] = String(n).replace(/,/g, '').split('.'), four = s => [...s.padStart(4, '0')].map((c, i) => c === '0' ? '' : (c === '1' && i < 3 ? '' : D[c]) + ['천', '백', '십', ''][i]).join('');
  let r = '', s = a.replace(/^0+/, ''); for (let i = 0; s && i < 5; i++, s = s.slice(0, -4)) { const x = four(s.slice(-4)); if (x) r = (x === '일' && i === 1 ? '' : x) + ['', '만 ', '억 ', '조 ', '경 '][i] + r; }
  return (r.trim() || '영') + (b ? ' 점 ' + [...b].map(c => D[c]).join('') : '');
}
const UNIT = { mm: '밀리미터', cm: '센티미터', m: '미터', km: '킬로미터', g: '그램', kg: '킬로그램', t: '톤', mL: '밀리리터', L: '리터', '%': '퍼센트', '°C': '도', '°': '도', '℃': '도' };
const JOSA = '은|는|이|가|을|를|와|과|의|에|에서|에는|으로|로|보다|만큼|부터|까지|예요|이에요';
// 받침에 맞는 조사. '로'는 받침이 없거나 ㄹ이면 '로', 나머지는 '으로'
const tail = (w, j) => { const k = (w.slice(-1).charCodeAt(0) - 44032) % 28; return /^으?로$/.test(j) ? k > 0 && k !== 8 ? '으로' : '로' : /예요$|이에요$/.test(j) ? k > 0 ? '이에요' : '예요' : /^[은는이가을를와과]$/.test(j) ? josa(w, j === '과' ? '와' : j) : j; };
function sayText(q) {
  let t = q.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/●+/g, '').replace(/\s*\|\s*/g, '. ').replace(/\s*\(원\)/g, '')
    .replace(/(자음자|모음자) [ㄱ-ㅣ]의 이름/g, '이 $1의 이름') // 이름을 읽어 주면 답이 되어 버린다
    .replace(/([가-힣]+)\([A-Z]\)/g, '$1').replace(/N극/g, '엔극').replace(/S극/g, '에스극').replace(/([가-힣])-(?=['’])/g, '$1').replace(/(\d+)·(\d+)/g, (m, a, b) => [...a + b].map(c => D[c]).join(''))
    .replace(/\(([^()]*[+×÷−-][^()]*)\)/g, ' 괄호 열고 $1 괄호 닫고 ').replace(/ 의 값/g, '의 값').replace(/(은|을|이|와|과)\((는|를|가|과|와)\)/g, '$1');
  if (/^[\d\s.{}/□+×÷−=:-]+$/.test(t.replace(/괄호 (열|닫)고/g, ''))) { t = t.trim(); if (/=\s*□$/.test(t) || !/=/.test(t)) t = t.replace(/=\s*□$/, '').trim() + '@'; } // @: '은/는 얼마일까요?' 자리
  // 숫자를 우리말로. '#'은 바로 뒤의 조사를 소리에 맞게 다시 고르라는 표시
  t = t.replace(/□\/(\d+)/g, (m, b) => sino(b) + '분의 네모#').replace(/(\d*)\{(\d+)\/(\d+)\}/g, (m, w, a, b) => `${w ? sino(w) + tail(sino(w), '와') + ' ' : ''}${sino(b)}분의 ${sino(a)}#`)
    .replace(/(\d+(?:\.\d+)?|몇|□)\s?(km|cm|mm|kg|mL|°C|℃|°|%|m|g|t|L)([²³]?)(?![A-Za-z])/g, (m, n, u, p) => (/\d/.test(n) ? sino(n) : n === '□' ? '네모' : n) + ' ' + ({ '²': '제곱', '³': '세제곱' }[p] || '') + UNIT[u] + '#')
    .replace(new RegExp(`(\\d+\\.\\d+|\\d+(?=\\s*(?:$|[^\\s\\d가-힣])|(?:${JOSA})(?![가-힣])|\\s(?:큰|작은|이상|이하|초과|미만|괄호)))`, 'g'), m => sino(m) + '#').replace(/□/g, ' 네모# ')
    .replace(new RegExp(`([가-힣])#\\s?(${JOSA})(?![가-힣])`, 'g'), (m, c, j) => c + tail(c, j)).replace(/#/g, '')
    .replace(/^\s*× 표시/, '엑스 표시').replace(/\s*\+\s*/g, ' 더하기 ').replace(/\s*(?:−| - |(?<=[가-힣])-(?=[가-힣]))\s*/g, ' 빼기 ').replace(/\s*×\s*/g, ' 곱하기 ').replace(/\s*÷\s*/g, ' 나누기 ').replace(/\s*:\s+/g, ' 대 ')
    .replace(/([가-힣])\s*=\s*/g, (m, c) => c + tail(c, '은') + ' ').replace(/닫고\s*@/, '닫으면 얼마일까요?').replace(/([가-힣])\s*@/, (m, c) => c + tail(c, '은') + ' ' + '얼마일까요?')
    .replace(/[\[\]「」{}()'"‘’“”]/g, ' $& ').replace(/ ?[\[\]「」{}()'"‘’“”] ?/g, '').replace(/~/g, '에서 ').replace(/[ \t]+/g, ' ').replace(/ ([.,?!])/g, '$1');
  return t.trim();
}
if (typeof module !== 'undefined') { const Q = require('./questions.js'); globalThis.josa ||= Q.josa; module.exports = { sayText, sino }; }
