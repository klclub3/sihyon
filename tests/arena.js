// 실행: node tests/arena.js [스크린샷 폴더]  — 한 달 출석, 요일 던전, 도전탑, 무료 뽑기를 눌러 봅니다. (playwright 필요)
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
  const now = () => p.evaluate(() => window.__q()), leave = async () => { await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]'); };
  await p.clock.install({ time: new Date('2026-12-28T10:00:00+09:00') }); // 월요일
  await p.goto(url); await p.click('[data-g="4"]'); await p.click('.starters button:nth-child(2)'); await p.click('[data-act=begin]');
  // 한 달 출석: 5일째에 뽑기권
  await put(p, { mon: { m: '2026-12', n: 4, got: 0 } }); await p.click('[data-tab=mission]'); assert.equal(await p.locator('[data-act=monthly]').count(), 0); await p.click('[data-act=stamp]'); await wide('month'); await shot('a1-month'); await p.click('[data-act=monthly]'); await p.click('dialog [data-act=stay]'); let s = await store(); assert.equal(s.free, 1); assert.equal(s.mon.got, 1); assert.equal(await p.locator('[data-act=monthly]').count(), 0);
  assert(s.today.list.includes('dun') && s.today.list.length === 5);
  // 월요일은 국어 던전. 세 번 틀리면 지고, 방 세 개를 차례로 깬다
  await p.click('.seg [data-tab=dungeon]'); await wide('dungeon'); await shot('a2-dungeon'); assert((await p.textContent('.dun h1')).includes('국어')); assert.equal(await p.locator('[data-act=dun]').count(), 1);
  const room = async right => { let i = 0; while (await p.locator('.q').count()) { const q = await now(); assert.equal(q.s, 'kor'); await solve(q, right); if (!i++) { await wide('room'); await shot('a3-room' + right); } await p.click('[data-act=next]'); } return i; };
  await p.click('[data-act=dun]'); assert.equal(await room(false), 3); assert.equal((await store()).dun.n, 0);
  for (let i = 0; i < 3; i++) { await p.click('[data-act=dun]'); assert.equal(await room(true), 8); assert.equal((await store()).dun.n, i + 1); }
  await p.locator('.hatch .f').evaluate(async e => { await Promise.all(e.getAnimations().map(a => a.finished)); if (getComputedStyle(e).opacity !== '1') throw Error('짝꿍이 안 보임'); }); await shot('a4-clear'); s = await store(); assert.equal(s.free, 2); assert.equal(s.today.c.dun, 3); assert.equal(await p.locator('[data-act=dun]').count(), 0); await p.click('[data-act=home]'); await p.waitForSelector('.week'); assert.equal(await p.locator('[data-act=dun]').count(), 0); await shot('a5-alldone');
  // 도전탑: 층마다 한 단계씩 어려워지고, 나갔다 와도 같은 문제, 5층마다 선물, 틀리면 내일
  await p.click('.seg [data-tab=tower]'); await wide('tower'); await shot('a6-tower'); await p.click('[data-act=climb]'); const lvs = [];
  for (let f = 1; f <= 12; f++) {
    const q = await now(); lvs.push(q.lv); if (f === 3) { await leave(); await p.reload(); await p.waitForSelector('.tw'); await p.click('[data-act=climb]'); assert.equal((await now()).q, q.q); }
    assert.equal(await p.locator('.lim').count(), 0); await wide('floor'); await solve(q, true); if (f === 5) await shot('a7-floor5'); await p.click('[data-act=next]');
  }
  assert.deepEqual(lvs, [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18]); s = await store(); assert.equal(s.tower.f, 12); assert.equal(s.tower.best, 12); assert.equal(s.free, 4); assert.equal(s.today.c.tow, 12);
  assert.equal(await p.locator('.lim').count(), 1, '13층부터 시간 제한'); await p.clock.runFor(20000); await shot('a8-limit'); const wrongs = s.wrong.length; await p.clock.runFor(45000); assert((await p.textContent('.fb')).includes('시간이 다')); await p.click('[data-act=next]'); await p.clock.runFor(1500); await shot('a9-end'); s = await store(); assert.equal(s.tower.over, 1); assert.equal(s.wrong.length, wrongs, '윗학년 문제는 오답 노트에 안 넣음');
  await p.click('[data-act=home]'); assert(await p.isDisabled('[data-act=climb]')); await p.reload(); await p.waitForSelector('.tw'); assert(await p.isDisabled('[data-act=climb]'));
  // 무료 뽑기는 별을 쓰지 않는다
  await p.click('[data-tab=friends]'); await p.click('.seg [data-tab=shop]'); await shot('a10-free'); await wide('free'); const pts = (await store()).pts; await p.click('[data-act=freepull]'); s = await store(); assert.equal(s.free, 3); assert.equal(s.pts, pts);
  // 다음 날(화요일): 수학 던전이 열리고 탑은 1층부터
  await p.clock.setSystemTime(new Date('2026-12-29T10:00:00+09:00')); await p.goto(url + '#dungeon'); await p.reload(); await p.waitForSelector('.week'); assert((await p.textContent('.dun h1')).includes('수학')); assert.equal(await p.locator('[data-act=dun]').count(), 1); await p.click('.seg [data-tab=tower]'); assert((await p.textContent('[data-act=climb]')).includes('1층부터')); assert((await store()).tower.best === 12);
  // 학년을 바꿔도 오늘의 출석, 미션, 던전, 탑은 그대로. 새 학년에 없는 과목 미션만 바뀐다
  const change = async g => { await p.click('[data-act=setup]'); await p.click(`[data-g="${g}"]`); await p.click('[data-act=begin]'); await p.waitForSelector('.tabs'); return store(); }, td = '2026-12-29';
  await put(p, { grade: 4, att: 3, dun: { d: td, n: 2 }, tower: { d: td, f: 4, over: 1, help: 0, best: 12, q: null }, today: { d: td, c: { egg: 1, soc: 3, n: 7 }, list: ['egg', 'dun', 'soc', 'sci', 'many'], got: ['egg', 'soc'], box: 0, att: 1 } }); await p.goto(url + '#mission'); const old = await store();
  for (const g of [1, 5, 2, 4]) {
    s = await change(g); assert.equal(s.grade, g); assert.deepEqual([s.today.att, s.today.got, s.today.c, s.att, s.mon, s.dun, s.tower.f, s.tower.over, s.pts], [1, ['egg', 'soc'], old.today.c, 3, old.mon, old.dun, old.tower.f, old.tower.over, old.pts]);
    assert.equal(new Set(s.today.list).size, 5); assert(!s.today.list.includes('sci') && s.today.list.includes('soc')); await p.goto(url + '#mission'); await p.waitForSelector('.quests'); assert(await p.isDisabled('[data-act=stamp]')); assert.equal(await p.locator('[data-act=claim]').count(), 0);
  }
  await shot('a11-grade');
  // 모든 학년, 주말
  await p.clock.setSystemTime(new Date('2027-01-02T10:00:00+09:00')); for (const g of [1, 3, 6]) { await put(p, { grade: g, dun: { d: '', n: 0 }, tower: { d: '', f: 0, over: 0, help: 0, best: 0, q: null } }); await p.goto(url + '#dungeon'); await p.waitForSelector('.week'); assert((await p.textContent('.dun h1')).includes('모든')); await p.click('[data-act=dun]'); await p.waitForSelector('.say'); await leave(); await p.click('.seg [data-tab=tower]'); await p.click('[data-act=climb]'); await solve(await now(), true); await p.click('[data-act=next]'); await leave(); }
  assert.deepEqual(errs, []); console.log('던전과 탑 통과'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
