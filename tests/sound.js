// 실행: node tests/sound.js [wav 폴더]  — 귀 대신 숫자로: 곡과 효과음이 나는지, 찢어지지 않는지, 화면마다 곡이 바뀌는지
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), out = process.argv[2];
(async () => {
  const s = await require('./server.js')(), b = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] }), p = await b.newPage({ viewport: { width: 390, height: 780 } }), errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto(s.url);
  const names = await p.evaluate(() => [Object.keys(TRACKS), Object.keys(SND), Object.values(TRACKS).map(t => [t.notes.length, t.bars.length])]);
  for (const [n, bars] of names[2]) assert.equal(n, bars * 8, '악보 칸 수');
  for (const [kind, list] of [['곡', names[0]], ['효과음', names[1]]]) for (const n of list) {
    const r = await p.evaluate(async ([kind, n]) => {
      const tr = TRACKS[n], len = kind === '곡' ? tr.notes.length * 60 / tr.bpm : 2.2, c = new OfflineAudioContext(1, Math.ceil(len * 22050), 22050), g = c.createGain(); g.gain.value = kind === '곡' ? VOL.high : 1; g.connect(c.destination);
      if (kind === '곡') for (let i = 0; i < tr.notes.length * 2; i++) playStep(c, g, i * 30 / tr.bpm, tr, i); else playFx(c, g, 0, n);
      const d = (await c.startRendering()).getChannelData(0); let peak = 0, sum = 0, end = 0; d.forEach((x, i) => { peak = Math.max(peak, Math.abs(x)); sum += x * x; if (Math.abs(x) > .01) end = i; });
      return { peak, rms: Math.sqrt(sum / d.length), end: end / 22050, len, pcm: Array.from(d, x => Math.round(Math.max(-1, Math.min(1, x)) * 32767)) };
    }, [kind, n]);
    console.log(`${kind} ${n}: 가장 큰 소리 ${r.peak.toFixed(2)}, 평균 ${r.rms.toFixed(3)}, ${r.end.toFixed(1)}초`);
    assert(r.peak > .05 && r.peak < .95, `${n} 크기 ${r.peak}`); if (kind === '효과음') assert(r.end < 2.1, n + ' 너무 김'); else assert(r.end > r.len - 1.5, n + ' 중간에 끊김');
    if (out) { const h = Buffer.alloc(44), d = Buffer.from(Int16Array.from(r.pcm).buffer); h.write('RIFF'); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(22050, 24); h.writeUInt32LE(44100, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40); fs.writeFileSync(`${out}/${kind === '곡' ? 'music' : 'fx'}-${n}.wav`, Buffer.concat([h, d])); }
  }
  // 누르기 전에는 조용하고, 누르면 시작하고, 화면마다 곡이 바뀐다
  assert.equal(await p.evaluate(() => ac), undefined); const song = n => p.waitForFunction(n => ac?.state === 'running' && now === n, n, { timeout: 4000 });
  await p.click('[data-g="3"]'); await song('home'); await p.click('.starters button'); await p.click('[data-act=begin]');
  await p.click('[data-act=daily]'); await song('quiz'); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]'); await song('home');
  await p.click('[data-tab=play]'); await p.click('[data-act=boss]'); await song('battle'); await p.click('[data-act=quit]'); await p.click('dialog [data-act=leave]');
  await p.click('[data-act=game]'); await song('cloud'); await p.click('[data-act=quit]');
  await p.waitForSelector('.gear'); await p.click('.gear'); await p.click('[data-k=bgm]'); await song(null); await p.click('[data-k=bgm]'); await song('home');
  // 예전 버전에서 소리를 꺼 둔 아이는 그대로 조용하게
  await p.evaluate(() => { localStorage.removeItem('todayegg:sound'); const x = JSON.parse(localStorage['todayegg:v1']); x.sound = false; localStorage['todayegg:v1'] = JSON.stringify(x); }); await p.reload(); assert.deepEqual(await p.evaluate(() => [sset.bgm, sset.fx]), [false, false]);
  assert.deepEqual(errs, []); console.log('소리 검사 통과'); await b.close(); s.close?.(); process.exit();
})().catch(e => { console.error(e); process.exit(1); });
