// 실행: node tests/family.js [스크린샷 폴더]  — 휴대폰 두 대로 가족 코드를 써 봅니다. (playwright 필요)
const { chromium } = require('playwright'), assert = require('assert'), out = process.argv[2];
(async () => {
  const s = await require('./server.js')(), b = await chromium.launch(), errs = [];
  const phone = async () => { const c = await b.newContext({ viewport: { width: 390, height: 780 } }), p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(s.url); return p; };
  const shot = (p, n) => out && p.waitForTimeout(400).then(() => p.screenshot({ path: `${out}/${n}.png` }));
  const store = p => p.evaluate(() => JSON.parse(localStorage['todayegg:v1'] || 'null')), begin = async (p, g, n) => { await p.click(`[data-g="${g}"]`); await p.fill('#name', n); await p.click('.starters button'); await p.click('[data-act=begin]'); };
  const progress = (p, h) => p.evaluate(h => { const s = JSON.parse(localStorage['todayegg:v1']); s.hatched = h; s.right = h * 9; s.at = Date.now(); localStorage['todayegg:v1'] = JSON.stringify(s); }, h);
  const synced = p => p.waitForFunction(() => document.querySelector('#sync')?.textContent.includes('모두 저장'));
  const A = await phone(), B = await phone();
  await begin(A, 3, '하늘'); await progress(A, 5); await A.reload(); await A.click('[data-tab=log]'); await shot(A, 'f1-nocode');
  await A.click('[data-act=makecode]'); const code = (await A.textContent('dialog .code')).trim(); assert.match(code, /^[A-Z2-9]{4}-[A-Z2-9]{4}$/); await shot(A, 'f2-made'); await A.click('dialog [data-act=stay]');
  // 새 휴대폰: 틀린 코드 → 맞는 코드 → 아이 고르기
  await shot(B, 'f3-hello'); await B.click('[data-act=code]'); await B.fill('#code', 'ZZZZ-9999'); await B.click('[data-act=opencode]'); await B.waitForFunction(() => document.querySelector('#err').textContent.includes('찾지 못했어요'));
  await B.fill('#code', code.toLowerCase()); await B.click('[data-act=opencode]'); await B.waitForSelector('[data-act=kid]'); await shot(B, 'f4-kids'); await B.click('[data-act=kid]'); await B.waitForSelector('.now');
  assert.equal((await store(B)).hatched, 5); assert.equal((await store(B)).name, '하늘');
  // B에서 더 하면 A가 따라온다
  await progress(B, 6); await B.reload(); await B.click('[data-tab=log]'); await synced(B);
  await A.reload(); await A.waitForFunction(() => JSON.parse(localStorage['todayegg:v1']).hatched === 6);
  // B를 동생으로 바꿔도 하늘이 기록은 그대로
  await B.click('[data-act=code]'); await B.click('[data-act=opencode]'); await B.click('[data-act=newkid]'); await begin(B, 1, '바다'); await B.click('[data-tab=log]'); await synced(B); await shot(B, 'f5-linked');
  assert.equal((await store(B)).hatched, 0);
  let kids = (await s.handle({ op: 'open', code }, 'x'))[1].kids; assert.deepEqual(kids.map(k => [k.save.name, k.save.hatched]).sort(), [['바다', 0], ['하늘', 6]]);
  // 서버가 끊겨도 계속 쓰고, 다시 이어지면 저장
  await A.route('**/api/family', r => r.abort()); await A.click('[data-tab=play]'); await A.click('[data-act=practice]'); await A.waitForSelector('.say'); await A.click('[data-act=quit]'); await A.click('dialog [data-act=leave]');
  await progress(A, 7); await A.reload(); await A.click('[data-tab=log]'); await A.waitForFunction(() => document.querySelector('#sync').textContent.includes('이 휴대폰에 안전')); await A.click('[data-act=reset]'); await A.click('[data-act=wipe]'); await A.waitForFunction(() => document.querySelector('#err').textContent); assert.equal((await store(A)).hatched, 7); await A.click('dialog [data-act=stay]');
  await A.unroute('**/api/family'); await A.evaluate(() => dispatchEvent(new Event('online'))); await synced(A);
  kids = (await s.handle({ op: 'open', code }, 'x'))[1].kids; assert(kids.some(k => k.save.hatched === 7));
  // 모두 지우기: 이 아이만 서버에서도 사라짐
  await A.click('[data-act=reset]'); await A.click('[data-act=wipe]'); await A.waitForSelector('.hello'); kids = (await s.handle({ op: 'open', code }, 'x'))[1].kids; assert.deepEqual(kids.map(k => k.save.name), ['바다']);
  assert.deepEqual(errs, []); console.log('가족 코드 흐름 통과'); await b.close(); await s.close();
})().catch(e => { console.error(e); process.exit(1); });
