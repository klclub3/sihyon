// 소리: 녹음 파일 없이 휴대폰이 그 자리에서 연주합니다 (Web Audio). 배경음악 네 곡과 효과음.
// 소리 설정은 아이 기록이 아니라 이 기기에만 저장합니다.
const SOUND_KEY = 'todayegg:sound', VOL = { low: .4, mid: .8, high: 1.4 };
let sset = { bgm: true, fx: true, vol: 'mid' };
function loadSound(oldOn) { // oldOn: 예전 버전에서 소리를 꺼 두었으면 그대로 꺼 둔다
  let x; try { x = JSON.parse(localStorage[SOUND_KEY]); } catch { }
  sset = x ? { bgm: x.bgm !== false, fx: x.fx !== false, vol: VOL[x.vol] ? x.vol : 'mid' } : { bgm: oldOn, fx: oldOn, vol: 'mid' };
}
function setSound(o) { Object.assign(sset, o); try { localStorage[SOUND_KEY] = JSON.stringify(sset); } catch { } if (music) music.gain.setTargetAtTime(VOL[sset.vol], ac.currentTime, .1); wake(); }

/* 음 하나: 음높이 f, 시작 t, 길이 l, 크기 v, 악기 type, 미끄러질 음높이 to */
const pitch = n => { const m = /^([a-g])(#?)(\d)$/.exec(n); return 440 * 2 ** (({ c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }[m[1]] + (m[2] ? 1 : 0) + m[3] * 12 - 57) / 12); };
function tone(c, dest, t, { f, l = .15, v = .2, type = 'triangle', to }) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + l);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + l);
  o.connect(g).connect(dest); o.start(t); o.stop(t + l + .02);
}
function noise(c, dest, t, { l = .1, v = .2, hz = 2000, kind = 'bandpass' }) {
  const n = Math.ceil(c.sampleRate * l), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = kind; q.frequency.value = hz; g.gain.value = v; s.connect(q).connect(g).connect(dest); s.start(t);
}

/* ───── 효과음: 'n'이 있으면 음(한 칸에 하나, 간격 gap초), 'z'는 바스락·쿵 소리 ───── */
const run = (ns, gap, o = {}) => ns.split(' ').map((n, i, a) => [i * gap, { f: pitch(n), l: i === a.length - 1 ? gap + .32 : gap + .08, ...o }]);
const z = (t, o) => [t, { z: 1, ...o }];
const SND = {
  tap: [[0, { f: 620, to: 420, l: .06, v: .12, type: 'sine' }]],
  ok: [...run('e5 g5 c6', .075), ...run('e6 g6', .075, { v: .06, type: 'sine' }).map(([t, o]) => [t + .16, o])],
  no: [[0, { f: 330, to: 262, l: .18, v: .16, type: 'sine' }], [.17, { f: 247, to: 196, l: .28, v: .16, type: 'sine' }]],
  win: [...run('g4 c5 e5 g5', .11), ...['c5', 'e5', 'g5', 'c6'].map(n => [.46, { f: pitch(n), l: .7, v: .11 }]), z(.46, { l: .5, v: .06, hz: 7000 })],
  lose: run('g4 f4 e4 c4', .17, { type: 'sine', v: .17 }),
  coin: run('b5 e6', .07, { v: .13, type: 'square' }).map(([t, o]) => [t, { ...o, v: .1 }]),
  up: [...run('c5 d5 e5 g5 a5 c6', .06), ...run('e6 g6 c7', .07, { v: .07, type: 'sine' }).map(([t, o]) => [t + .36, o])],
  hatch: [z(0, { l: .06, v: .5, hz: 2600 }), z(.22, { l: .06, v: .5, hz: 3000 }), z(.4, { l: .05, v: .5, hz: 2400 }), z(.75, { l: .2, v: .5, hz: 1800 }), ...run('c5 e5 g5 c6 e6', .09).map(([t, o]) => [t + .85, o])],
  pull: [z(0, { l: .05, v: .4, hz: 900 }), z(.12, { l: .05, v: .4, hz: 1100 }), z(.24, { l: .05, v: .4, hz: 1300 }), [.36, { f: 300, to: 900, l: .16, v: .14, type: 'sine' }], ...run('g5 c6', .09).map(([t, o]) => [t + .52, o])],
  rare: [z(0, { l: .05, v: .4, hz: 900 }), z(.12, { l: .05, v: .4, hz: 1300 }), [.2, { f: 220, to: 1100, l: .4, v: .12, type: 'sine' }], ...run('c5 e5 g5 c6 e6 g6', .08).map(([t, o]) => [t + .6, o]), z(1, { l: .7, v: .08, hz: 8000 })],
  hit: [[0, { f: 190, to: 60, l: .2, v: .32, type: 'sine' }], z(0, { l: .12, v: .4, hz: 1200 }), ...run('g5 c6', .07, { v: .13 }).map(([t, o]) => [t + .13, o])],
  ouch: [z(0, { l: .1, v: .3, hz: 500 }), [0, { f: 300, to: 130, l: .32, v: .18, type: 'sine' }]],
  hop: [[0, { f: 330, to: 880, l: .15, v: .17, type: 'sine' }]],
  help: run('a5 e6 a6', .08, { type: 'sine', v: .12 }),
  wear: [z(0, { l: .14, v: .2, hz: 4000 }), ...run('c6 e6', .07, { v: .1 }).map(([t, o]) => [t + .06, o])],
  stamp: [[0, { f: 160, to: 70, l: .13, v: .35, type: 'sine' }], z(0, { l: .06, v: .4, hz: 700 }), ...run('e5 g5 c6', .07).map(([t, o]) => [t + .16, o])]
};
const playFx = (c, dest, t, name) => SND[name].forEach(([d, o]) => (o.z ? noise : tone)(c, dest, t + d, o));

/* ───── 배경음악: 한 마디가 여덟 칸. lead는 가락, chords는 마디마다 화음, '.'은 쉼 ───── */
const CHORD = { C: 'c3 e4 g4', G: 'g2 d4 g4', Am: 'a2 c4 e4', F: 'f2 c4 f4', Em: 'e3 b3 e4', Dm: 'd3 d4 f4', D: 'd3 d4 f#4', Bm: 'b2 b3 d4', E: 'e2 b3 g#4' };
const TRACKS = {
  home: { bpm: 104, chords: 'C Am F G C Am F G', lead: 'e5 . g5 . c5 . e5 . | a4 . c5 . e5 . c5 . | f5 . e5 . c5 . a4 . | d5 . b4 . g4 . . . | e5 . g5 . a5 g5 e5 . | c5 . e5 . a4 . . . | f5 . a5 . g5 . f5 . | e5 . d5 . c5 . . .', arp: [1, 2], drum: 0 },
  quiz: { bpm: 84, chords: 'G Em C D G Em Am D', lead: 'b4 . . . d5 . . . | g4 . . . b4 . . . | e5 . . . d5 . c5 . | a4 . . . . . . . | b4 . . . g5 . . . | e5 . . . b4 . . . | c5 . . . e5 . c5 . | d5 . . . . . . .', arp: [1, 2], drum: 0, v: .65 },
  battle: { bpm: 136, chords: 'Am Am F G Am C Dm E', lead: 'a4 . a4 c5 e5 . c5 . | a4 . a4 c5 e5 . g5 . | f5 . f5 e5 c5 . a4 . | b4 . d5 . g5 . d5 . | a4 . a4 c5 e5 . a5 . | g5 . e5 . c5 . e5 . | f5 . d5 . a5 . f5 . | e5 . g#5 . b5 . . .', arp: [1, 2, 1, 2], drum: 1 },
  cloud: { bpm: 126, chords: 'F C Dm C F C G C', lead: 'c5 . f5 . a5 . f5 . | g5 . e5 . c5 . e5 . | f5 . a5 . d5 . f5 . | e5 . g5 . c5 . . . | c5 . f5 . a5 . c6 . | g5 . e5 . c5 . g5 . | f5 . d5 . b4 . d5 . | c5 . e5 . c5 . . .', arp: [1, 2], drum: 1 }
};
for (const t of Object.values(TRACKS)) { t.notes = t.lead.split('|').flatMap(b => b.trim().split(/\s+/)); t.bars = t.chords.split(' ').map(c => CHORD[c].split(' ')); }
// n번째 칸(8분음표)을 t초에 연주
function playStep(c, dest, t, tr, n) {
  const len = tr.notes.length, i = n % len, k = i % 8, dur = 30 / tr.bpm, bar = tr.bars[i >> 3], v = tr.v || 1, second = Math.floor(n / len) % 2;
  if (tr.notes[i] !== '.') { let l = 1; while (l < 4 && tr.notes[i + l] === '.') l++; const f = pitch(tr.notes[i]); tone(c, dest, t, { f, l: dur * l * 1.25, v: .1 * v }); if (second) tone(c, dest, t, { f: f * 2, l: dur * l, v: .025 * v, type: 'sine' }); } // 두 번째 돌 때는 반짝이는 소리를 얹는다
  if (k % 4 === 0) tone(c, dest, t, { f: pitch(bar[0]), l: dur * 3.4, v: .15 * v, type: 'sine' });
  if (k % 2) tone(c, dest, t, { f: pitch(bar[tr.arp[(k >> 1) % tr.arp.length]]), l: dur * 1.6, v: .045 * v });
  if (tr.drum) { if (k % 4 === 0) tone(c, dest, t, { f: 120, to: 45, l: .12, v: .16, type: 'sine' }); else if (k % 2 === 0) noise(c, dest, t, { l: .06, v: .09, hz: 5000 }); }
}

/* ───── 틀기 ───── */
let ac, music, fx, bus, now = null, step = 0, at = 0, talk = 0;
let scene = () => 'home'; // app.js가 지금 화면을 알려 주는 함수로 바꿔 넣는다
function wake() { // 브라우저는 화면을 한 번 누른 뒤에만 소리를 허락한다
  if (!sset.bgm && !sset.fx || document.hidden) return;
  try {
    if (!ac) {
      ac = new (window.AudioContext || webkitAudioContext)();
      const lim = ac.createDynamicsCompressor(); lim.connect(ac.destination);
      music = ac.createGain(); music.gain.value = VOL[sset.vol]; music.connect(lim); fx = ac.createGain(); fx.connect(lim);
      setInterval(feed, 100);
    }
    if (ac.state !== 'running') ac.resume().catch(() => { });
  } catch { }
}
function beep(name) { if (!sset.fx) return; wake(); try { playFx(ac, fx, ac.currentTime + .01, name); } catch { } }
// 화면에 맞는 곡을 조금씩 앞서 예약한다. (scene)
function feed() {
  if (ac.state !== 'running') return;
  const want = sset.bgm ? scene() : null, t = ac.currentTime;
  if (want !== now) {
    if (bus) { const old = bus; old.gain.setTargetAtTime(0, t, .12); setTimeout(() => old.disconnect(), 1200); }
    now = want; bus = null; step = 0; at = t + .25;
    if (now) { bus = ac.createGain(); bus.connect(music); }
  }
  if (!now) return;
  bus.gain.setTargetAtTime(performance.now() < talk ? .15 : 1, t, .15); // 문제를 읽어 줄 때는 음악을 줄인다
  if (at < t) at = t + .05;
  while (at < t + .35) { playStep(ac, bus, at, TRACKS[now], step++); at += 30 / TRACKS[now].bpm; }
}
const hush = ms => { talk = ms ? performance.now() + ms : 0; };
document.addEventListener('pointerdown', wake); document.addEventListener('keydown', wake);
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => { }); else wake(); });
