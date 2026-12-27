// 저장 기록을 믿을 수 있는 모양으로 다시 만듭니다. 앱과 서버가 함께 씁니다.
// 모르는 칸은 버리고, 숫자·글자·목록의 크기를 제한합니다.
function cleanSave(x) {
  x = x && typeof x === 'object' ? x : {};
  const int = (v, max = 1e6, min = 0) => Number.isFinite(+v) ? Math.min(max, Math.max(min, Math.trunc(+v))) : min;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const list = v => Array.isArray(v) ? v : [];
  const ent = (v, ok, n) => Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => ok.test(k)).slice(-n);
  const SUB = /^(kor|math|int|soc|sci|eng)$/, DATE = /^\d{4}-\d\d-\d\d$/;
  const quiz = q => {
    if (!q || !SUB.test(q.s) || !/^(mc|ox|num|ord)$/.test(q.t) || !str(q.q, 400) || !str(q.a, 200)) return null;
    const r = { id: str(q.id, 500), s: q.s, t: q.t, q: str(q.q, 400), a: str(q.a, 200), e: str(q.e, 400) };
    if (q.t !== 'num') { r.o = list(q.o).slice(0, 12).map(o => str(o, 200)); if (q.t !== 'ord' ? !r.o.includes(r.a) : r.o.join(' ') !== r.a) return null; }
    if (q.en) r.en = str(q.en, 100);
    if (Array.isArray(q.art?.clock)) r.art = { clock: [int(q.art.clock[0], 12, 1), int(q.art.clock[1], 59)] };
    else if (q.art?.dots) r.art = { dots: int(q.art.dots, 20, 1) };
    return r;
  };
  let daily = null;
  if (x.daily && DATE.test(x.daily.date)) {
    const d = x.daily, queue = list(d.queue).slice(0, 10).map(quiz).filter(Boolean), solved = int(d.solved, 10);
    if (queue.length && queue.length + solved === 10) daily = { kind: 'daily', date: d.date, grade: int(d.grade, 6, 1), queue, solved, total: 10, miss: Object.fromEntries(Object.keys(d.miss || {}).slice(0, 10).map(k => [k.slice(0, 500), 1])), first: int(d.first, 10), combo: int(d.combo, 100) };
  }
  return {
    v: 1, at: int(x.at, 1e14), name: str(x.name, 10), grade: int(x.grade, 6), sound: x.sound !== false,
    hatched: int(x.hatched, 1e5), buddy: int(x.buddy ?? -1, 29, -1), right: int(x.right), best: int(x.best, 1000),
    seen: Object.fromEntries(ent(x.seen, /^[0-9a-z]{1,8}$/, 5000).map(([k, v]) => [k, int(v)])),
    stat: Object.fromEntries(ent(x.stat, SUB, 6).map(([k, v]) => [k, [int(v?.[0]), int(v?.[1], 1e6, 1)]])),
    log: Object.fromEntries(ent(x.log, DATE, 1500).map(([k, l]) => [k, { n: int(l?.n), ok: int(l?.ok), ...(l?.done ? { done: 1, f: int(l.f, 29) } : {}) }])),
    wrong: list(x.wrong).slice(0, 40).map(quiz).filter(Boolean), daily
  };
}
if (typeof module !== 'undefined') module.exports = { cleanSave };
