// 실행: node tests/api.js  — 가족 코드 서버와 저장 규칙 검사
const assert = require('assert'), { cleanSave } = require('../js/clean.js'), { dailySet } = require('../js/questions.js');
(async () => {
  const s = await require('./server.js')(), kid = 'a'.repeat(16), kid2 = 'b'.repeat(16), ip = '9.9.9.9';
  const save = (h, r, at, o) => ({ grade: 3, name: '하늘', hatched: h, right: r, at, ...o }), call = (b, i = ip) => s.handle(b, i);
  let [st, a] = await call({ op: 'create', kid, save: save(1, 9, 100) }); assert.equal(st, 200); const code = a.code; assert.match(code, /^[A-Z2-9]{8}$/);
  assert(!JSON.stringify(await s.query('select * from families', [])).includes(code), '코드는 원래 글자로 저장하지 않음');
  assert.deepEqual((await call({ op: 'save', code, kid, save: save(2, 18, 200) }))[1], { ok: true });
  a = (await call({ op: 'save', code, kid, save: save(1, 10, 999) }))[1]; assert.equal(a.newer.hatched, 2, '덜 한 기록이 덮어쓰면 안 됨');
  await call({ op: 'save', code, kid: kid2, save: save(0, 0, 1, { name: '바다' }) });
  a = (await call({ op: 'open', code: ` ${code.slice(0, 4).toLowerCase()}-${code.slice(4)}` }))[1]; assert.equal(a.kids.length, 2);
  await call({ op: 'remove', code, kid: kid2 }); assert.equal((await call({ op: 'open', code }))[1].kids.length, 1);
  for (let i = 0; i < 9; i++) await call({ op: 'save', code, kid: String(i).repeat(16), save: save(0, 0, 1) });
  assert.equal((await call({ op: 'save', code, kid: 'c'.repeat(16), save: save(0, 0, 1) }))[0], 409);
  assert.equal((await call({ op: 'constructor' }))[0], 400); assert.equal((await call({ op: 'save', code, kid: "x' or 1=1", save: save(1, 1, 1) }))[0], 400);
  assert.equal((await call({ op: 'save', code, kid, save: { grade: 1, x: 'x'.repeat(4e5) } }))[0], 413);
  for (let i = 0; i < 30; i++) assert.equal((await call({ op: 'open', code: 'AAAAAAAA' }, '5.5.5.5'))[0], 404);
  assert.equal((await call({ op: 'open', code: 'AAAAAAAA' }, '5.5.5.5'))[0], 429, '코드 맞히기 시도 제한');
  assert.equal((await call({ op: 'open', code }, '5.5.5.5'))[0], 200, '맞는 코드는 계속 열림');
  // 나쁜 값은 걸러지고, 정상 기록은 그대로 남는지
  const bad = cleanSave({ grade: '<img>', best: '<b>', buddy: 99, stat: { '"><x': [1, 2] }, wrong: [{ s: 'x"', t: 'mc' }], log: { '2026-01-01': { done: 1, f: '<i>' } } });
  assert(!JSON.stringify(bad).includes('<')); assert.equal(bad.buddy, 41);
  const past = cleanSave({ grade: 2, hatched: 2, right: 18 }); assert.equal(past.pts, 380); assert.deepEqual(past.own, { 0: 1, 1: 1 }); // 예전 기록도 별과 친구를 받는다
  assert.deepEqual(cleanSave(past), past); const now = cleanSave({ grade: 2, pts: 1, quest: 7, att: 3, skill: { math: [5, -3] }, today: { d: '2026-12-27', c: { n: 3 }, list: ['egg', '<b>'], got: ['egg'], box: 0, att: 1 } }); assert.deepEqual(now.skill, { math: [5, -3] }); assert.deepEqual(now.today.list, ['egg']); assert.deepEqual(cleanSave(now), now); assert.deepEqual(cleanSave({ grade: 1, pts: 70000, items: [50], wear: { hand: 50 }, tickets: [['wish', '2026-12-27', ''], ['car', '2026-12-27', ''], ['gift5', '2026-12-27', '2026-12-28'], 'x'] }).tickets, [['wish', '2026-12-27', ''], ['gift5', '2026-12-27', '2026-12-28']]); assert.deepEqual(cleanSave({ grade: 1, pts: 5, wear: { hat: 3, x: 1 }, items: [] }).wear, {});
  for (let g = 1; g <= 6; g++) for (let i = 0; i < 60; i++) { const q = JSON.parse(JSON.stringify(dailySet(g, {}).map(({ tr, st, ...q }) => q))), d = { kind: 'daily', date: '2026-12-27', grade: g, queue: q, solved: 0, total: 10, miss: {}, first: 0, combo: 0, help: 1, pts: 0 }; const c = cleanSave({ grade: g, daily: d, wrong: q }); assert.deepEqual(c.daily, d); assert.deepEqual(c.wrong, q); }
  await s.close(); console.log('서버 검사 통과');
})().catch(e => { console.error(e); process.exit(1); });
