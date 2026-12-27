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
  await p.goto(url); await p.click('[data-g="4"]'); await p.fill('#name', '<b>하늘'); await shot('1-hello'); await wide('hello'); await p.click('[data-act=begin]');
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
  let s = await store(); assert.equal(s.hatched, 1); assert.equal(s.right, 9); assert.equal(s.wrong.length, 1);
  await p.click('[data-act=pal]'); await p.waitForSelector('.next'); await shot('7-home-done');
  await p.click('[data-tab=play]'); await shot('8-play'); await wide('play');
  await p.click('[data-act=wrong]'); await solve(s.wrong[0], true); await p.click('[data-act=next]'); await p.click('[data-act=home]'); assert.equal((await store()).wrong.length, 0);
  await p.click('[data-act=game]'); await shot('9-game'); for (let i = 0; i < 4; i++) { await p.click('.cl.a'); await p.waitForTimeout(900); } await p.click('[data-act=quit]');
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
