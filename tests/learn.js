// 실행: node tests/learn.js [스크린샷 폴더]  — 영어 첫걸음, 그림 문제, 끝없는 수학, 문제은행 받기를 눌러 봅니다. (playwright 필요)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const root = path.join(__dirname, '..'), out = process.argv[2];
const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', png: 'image/png', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html'; fs.readFile(root + p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[p.split('.').pop()] || 'text/plain' }); r.end(p === '/js/app.js' ? String(d).replace('let cur = null;', 'let cur = null; window.__q = () => cur.q;') : d); }); }); // 검사 때만 지금 문제를 들여다본다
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
  const put = async (p, o) => { await p.evaluate(o => { localStorage['todayegg:v1'] = JSON.stringify({ ...JSON.parse(localStorage['todayegg:v1']), ...o }); }, o); await p.reload(); await p.waitForSelector('.tabs'); await p.waitForFunction(() => [1, 2, 3, 4, 5, 6].every(g => globalThis.BANKS?.[g])); };
  const any = async p => { if (await p.locator('.keys').count()) await p.click('[data-k="7"]'); else if (await p.locator('.words').count()) while (await p.locator('.words .word:not([disabled])').count()) await p.locator('.words .word:not([disabled])').first().click(); else await p.locator('.opt:not([disabled])').first().click(); };
  const now = () => p.evaluate(() => window.__q()), five = async (right, name) => { let i = 0; while (await p.locator('.q').count()) { const q = await now(); if (name && i < 2) await shot(name + i); if (q.s === 'eng') assert.equal(await p.locator('.spk').count(), 0, '답하기 전에는 영어 소리를 들려주지 않음'); await wide(q.id); await solve(q, right(i)); if (name && !i) { await shot(name + '-ok'); } await p.click('[data-act=next]'); i++; } return i; };
  // 문제은행을 못 받으면 알려 주고, 다시 되면 이어서 한다
  await p.route('**/js/bank/*', r => r.abort()); await p.goto(url); await p.click('[data-g="1"]'); await p.click('.starters button:nth-child(2)'); await p.click('[data-act=begin]'); await p.click('[data-act=daily]'); await p.waitForSelector('dialog'); assert((await p.textContent('dialog')).includes('문제를 받지 못했어요')); await p.click('dialog [data-act=stay]');
  await p.unroute('**/js/bank/*'); await p.click('[data-act=daily]'); await p.waitForSelector('.q'); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]');
  // 1학년 영어 첫걸음: 카드, 다섯 문제, 두 번 이어서 성공하면 다음 단계, 틀린 문제는 다음에 먼저
  await p.click('[data-tab=play]'); await shot('e1-play'); await wide('play'); await p.click('[data-tab=abc]'); await shot('e2-abc'); await wide('abc'); assert.equal(await p.locator('.abcs').count(), 6);
  await p.locator('[data-act=cards]').nth(2).click(); await shot('e3-card'); for (let i = 0; i < 9; i++) await p.click('[data-act=nextcard]'); await p.click('dialog [data-act=abcgo]'); await p.waitForSelector('.q'); assert.equal((await now()).st, 3); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]');
  await p.waitForSelector('.abcs'); await p.locator('[data-act=abcgo]').nth(0).click(); assert.equal(await five(i => i !== 1), 6); let s = await store(); assert.equal(s.abc.n, 1); const miss = s.wrong[0].id; await p.click('[data-act=home]');
  await p.locator('[data-act=abcgo]').nth(0).click(); assert.equal((await now()).id, miss, '틀린 문제를 먼저 복습'); assert.equal(await five(() => true, 'e4-abc'), 5); await p.waitForTimeout(1700); await shot('e5-up'); s = await store(); assert.equal(s.abc.s, 2); assert.equal(s.wrong.length, 0); await p.click('[data-act=home]'); await p.reload(); await p.waitForSelector('.abcs.cur'); assert((await p.textContent('.abcs.cur')).includes('2. 알파벳 순서'));
  // 학년마다 그림 문제 열 개와 끝없는 수학
  for (const g of [1, 2, 3, 4, 5, 6]) {
    await put(p, { grade: g }); await p.click('[data-tab=play]'); await p.waitForSelector('.picq'); assert.equal(await p.locator('[data-tab=abc]').count(), g < 3 ? 1 : 0);
    await p.click('[data-act=pics]'); assert(await p.locator('.q .pic').count()); assert.equal(await five(() => true, 'e6-pic' + g + '-'), 10); await p.click('[data-act=home]');
  }
  await p.click('[data-act=endless]'); assert((await now()).id.startsWith('math')); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]');
  // 오늘의 알에 그림 문제가 섞여 나오고, 껐다 켜도 그림이 그대로
  await put(p, { grade: 4, daily: null }); await p.goto(url + '#home'); await p.click('[data-act=daily]'); await p.waitForSelector('.q'); s = await store(); assert.equal(s.daily.queue.length, 10); assert(s.daily.queue.every(q => /^(src|new|pic|add)-/.test(q.id)));
  assert(await p.evaluate(() => localStorage['todayegg:v1:before-v2'].length > 10), '예전 기록 백업');
  // 듣기 버튼: 실제로 읽는 말
  await p.evaluate(() => { window.__said = []; speechSynthesis.speak = u => window.__said.push(u.text); speak({ s: 'math', q: '4 − 2 = □' }); }); assert.deepEqual(await p.evaluate(() => window.__said), ['사 빼기 이는 얼마일까요?']);
  assert.deepEqual(errs, []); console.log('새 문제은행 화면 통과'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
