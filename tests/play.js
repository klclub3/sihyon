// 실행: node tests/play.js [스크린샷 폴더]  — 휴대폰 크기 화면에서 처음부터 끝까지 눌러 봅니다. (playwright 필요)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2];
const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', png: 'image/png', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(root + p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[p.split('.').pop()] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`, b = await chromium.launch(), ctx = await b.newContext({ viewport: { width: 390, height: 780 }, locale: 'ko-KR', timezoneId: 'Asia/Seoul' });
  const p = await ctx.newPage(), errs = []; p.on('pageerror', e => errs.push(e.message));
  const shot = async n => { if (out) { await p.waitForTimeout(500); await p.screenshot({ path: `${out}/${n}.png` }); } };
  const wide = async n => assert(await p.evaluate(() => [...document.querySelectorAll('.view,.q,.end,.hello')].every(e => e.scrollWidth <= e.clientWidth + 1)), '가로로 넘침: ' + n);
  const store = () => p.evaluate(() => JSON.parse(localStorage.getItem('todayegg:v1')));
  // 저장된 정답을 보고 한 문제 풀기
  const solve = async (q, right) => {
    if (q.t === 'num') for (const c of right ? q.a : '0') await p.click(`[data-k="${c}"]`);
    else if (q.t === 'ord') { const ws = right ? q.a.split(' ') : [...q.o].reverse(); for (const w of ws) await p.locator('.words .word:not([disabled])').getByText(w, { exact: true }).first().click(); }
    else await p.evaluate(({ a, right, h }) => { const o = [...document.querySelectorAll('.opt')]; const d = document.createElement('div'); (right ? o.find(x => x.innerHTML === h) : o.find(x => x.innerHTML !== h)).click(); }, { right, h: await p.evaluate(a => { const d = document.createElement('div'); d.innerHTML = a.replace(/&/g, '&amp;').replace(/\{(\d+)\/(\d+)\}/g, '<span class="fr"><i>$1</i><i>$2</i></span>'); return d.innerHTML; }, q.a) });
    await p.click('[data-act=check]');
  };
  const put = async (p, o) => { await p.evaluate(o => { localStorage['todayegg:v1'] = JSON.stringify({ ...JSON.parse(localStorage['todayegg:v1']), ...o }); }, o); await p.reload(); await p.waitForSelector('.tabs'); };
  const any = async p => { if (await p.locator('.keys').count()) await p.click('[data-k="7"]'); else if (await p.locator('.words').count()) while (await p.locator('.words .word:not([disabled])').count()) await p.locator('.words .word:not([disabled])').first().click(); else await p.locator('.opt:not([disabled])').first().click(); };
  await p.goto(url); await p.click('[data-g="4"]'); assert(await p.isDisabled('[data-act=begin]')); await p.fill('#name', '<b>하늘'); await p.click('.starters button:nth-child(2)'); await shot('1-hello'); await wide('hello'); await p.click('[data-act=begin]');
  await shot('2-home'); await wide('home');
  await p.click('[data-act=daily]');
  let n = 0;
  for (; ;) {
    const d = (await store()).daily; if (!d || !d.queue.length) break;
    const q = d.queue[0]; await wide('quiz ' + q.id); if (n < 3) await shot('3-quiz' + n);
    await solve(q, n !== 1); if (n < 2) await shot('4-feedback' + n); n++;
    if (n === 4) { await p.reload(); await p.evaluate(() => { location.hash = 'home'; }); await p.waitForSelector('.now'); await shot('5-resume'); await p.click('[data-act=daily]'); continue; } // 껐다 켜기
    await p.click('[data-act=next]');
  }
  assert.equal(n, 11, '틀린 문제는 한 번 더 나와야 함'); await p.waitForTimeout(1800); await shot('6-hatch'); await wide('end');
  let s = await store(); assert.equal(s.hatched, 1); assert(s.pts > 180, '별이 쌓여야 함'); assert.deepEqual(Object.keys(s.own), ['0', '1']); assert.equal(s.right, 9); assert.equal(s.wrong.length, 1);
  await p.click('[data-act=pal]'); await p.waitForSelector('.next'); await shot('7-home-done');
  await p.click('[data-tab=play]'); await shot('8-play'); await wide('play');
  await p.click('[data-act=wrong]'); await solve(s.wrong[0], true); await p.click('[data-act=next]'); await p.click('[data-act=home]'); assert.equal((await store()).wrong.length, 0);
  await p.click('[data-act=game]'); await shot('9-game'); for (let i = 0; i < 4; i++) { await p.click('.cl.a'); await p.waitForTimeout(900); } await p.click('[data-act=quit]');
  // 힌트 네 가지: 정답을 그대로 말하지 않고, 두 번 기회는 틀린 답을 막아 준다
  for (const [buddy, id] of [[33, 'peek'], [36, 'erase'], [34, 'teach'], [35, 'shield']]) {
    await put(p, { buddy, own: { 0: 1, 1: 1, [buddy]: 1 }, wear: {}, items: [] }); await p.click('[data-tab=play]'); await p.locator('.subs .tile').nth(id === 'teach' ? 1 : 0).click();
    if (id === 'shield') { await p.evaluate(() => 0); let blocked = 0; for (let i = 0; i < 6 && !blocked; i++) { await any(p); await p.click('[data-act=check]'); blocked = await p.locator('.hint').count(); if (!blocked) await p.click('[data-act=next]'); } assert(blocked, '한 번은 막아 줘야 함'); }
    else { await p.click('[data-act=help]'); assert((await p.textContent('.hint')).length > 5); assert(await p.isDisabled('[data-act=help]')); if (id === 'erase') assert((await p.locator('.opt:disabled').count()) >= 1); }
    await wide(id); await shot('h-' + id); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]');
  }
  // 몬스터: 이길 때까지, 그리고 질 때
  await p.click('[data-act=boss]'); await shot('b1-boss'); await wide('boss'); for (let i = 0; i < 9 && await p.locator('.q').count(); i++) { await any(p); await p.click('[data-act=check]'); while (await p.locator('[data-act=check]').count()) { await any(p); await p.click('[data-act=check]'); } if (!i) await shot('b2-hit'); await p.click('[data-act=next]'); } assert.equal(await p.locator('.end').count(), 1, '대결은 9문제 안에 끝나야 함'); await p.waitForTimeout(900); await shot('b3-end'); await p.click('[data-act=home]');
  // 미션 받기, 뽑기, 옷 사기
  await put(p, { pts: 2000, pity: 9, today: { d: await p.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; }), n: 20, combo: 1, up: 0, boss: 0, got: [] } });
  await p.click('[data-tab=play]'); await p.click('[data-act=claim]:not([disabled])'); assert.equal((await store()).pts, 2050); assert.equal(await p.locator('[data-act=claim]:not([disabled])').count(), 0);
  await p.click('[data-tab=shop]'); await shot('s1-shop'); await wide('shop'); await p.click('[data-act=pull][data-n="1"]'); s = await store(); assert.equal(s.pts, 1950); assert.equal(s.pity, 0, '10번째는 영웅 이상'); await p.waitForTimeout(1700); await shot('s2-one'); await p.click('[data-act=home]');
  await p.click('[data-act=pull][data-n="5"]'); await p.waitForTimeout(1500); await shot('s3-five'); await wide('five'); await p.click('[data-act=home]');
  for (const i of [6, 8, 13, 16]) { await p.click(`[data-act=item][data-i="${i}"]`); await p.click('[data-act=buy]'); } s = await store(); assert.deepEqual(s.wear, { hat: 6, face: 8, neck: 13, back: 16 }); await p.evaluate(() => { document.querySelector('.closet').scrollIntoView(); }); await shot('s4-dress');
  await p.click('[data-act=item][data-i="8"]'); assert.equal((await store()).wear.face, undefined); await p.click('[data-act=item][data-i="9"]'); await p.click('dialog [data-act=stay]'); assert(!(await store()).items.includes(9));
  await p.click('[data-tab=log]'); await shot('10-log'); await wide('log'); assert((await p.textContent('h1')).includes('<b>하늘'));
  await p.click('[data-tab=friends]'); await shot('11-friends'); await wide('friends');
  // 다음 날이 되면 새 알, 연속 기록 유지
  await p.evaluate(() => { const s = JSON.parse(localStorage['todayegg:v1']), k = Object.keys(s.log)[0], d = new Date(); d.setDate(d.getDate() - 1); s.log = { [`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`]: s.log[k] }; s.hatched = 14; localStorage['todayegg:v1'] = JSON.stringify(s); });
  await p.goto(url + '#home'); await p.reload(); await p.waitForSelector('.now'); assert.equal((await p.textContent('.chip:nth-child(2)')).trim(), '1'); await shot('12-day15');
  // 모든 학년·과목 화면이 열리는지
  for (let g = 1; g <= 6; g++) {
    await p.evaluate(g => { const s = JSON.parse(localStorage['todayegg:v1']); s.grade = g; localStorage['todayegg:v1'] = JSON.stringify(s); }, g); await p.goto(url + '#play'); await p.reload();
    for (let i = 0; i < (g < 3 ? 3 : 5); i++) { await p.locator('.subs .tile').nth(i).click(); await p.waitForSelector('.say'); await wide('subject'); if (g === 1 && i === 1) await shot('13-g1math'); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]'); await p.waitForSelector('.subs'); }
  }
  await p.setViewportSize({ width: 360, height: 600 }); await p.goto(url + '#play'); await p.locator('.subs .tile').nth(1).click(); await wide('small'); await shot('14-small');
  await p.emulateMedia({ colorScheme: 'dark' }); await shot('15-dark');
  assert.deepEqual(errs, []); console.log('모든 흐름 통과'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
