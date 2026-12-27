// 저장 기록을 믿을 수 있는 모양으로 다시 만듭니다. 앱과 서버가 함께 씁니다.
// 모르는 칸은 버리고, 숫자·글자·목록의 크기를 제한합니다.
function cleanSave(x) {
  x = x && typeof x === 'object' ? x : {};
  const int = (v, max = 1e6, min = 0) => Number.isFinite(+v) ? Math.min(max, Math.max(min, Math.trunc(+v))) : min;
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  const list = v => Array.isArray(v) ? v : [];
  const ent = (v, ok, n) => Object.entries(v && typeof v === 'object' ? v : {}).filter(([k]) => ok.test(k)).slice(-n);
  const SUB = /^(kor|math|int|soc|sci|eng|gen)$/, DATE = /^\d{4}-\d\d-\d\d$/, NEED = /^(kor|math|int|soc|sci|eng|gen)\|[1-6]\|[^<>"&|]{1,40}$/;
  const quiz = q => {
    if (!q || !SUB.test(q.s) || !/^(mc|ox|num|ord)$/.test(q.t) || !str(q.q, 400) || !str(q.a, 200)) return null;
    const r = { id: str(q.id, 500), s: q.s, t: q.t, q: str(q.q, 400), a: str(q.a, 200), e: str(q.e, 400) };
    if (q.t !== 'num') { r.o = list(q.o).slice(0, 12).map(o => str(o, 200)); if (q.t !== 'ord' ? !r.o.includes(r.a) : r.o.join(' ') !== r.a) return null; }
    if (q.lv) r.lv = int(q.lv, 18, 1);
    if (q.up) r.up = 1;
    if (q.tp) r.tp = str(q.tp, 40);
    if (Array.isArray(q.n)) r.n = q.n.slice(0, 4).map(o => str(o, 250));
    if (q.my) r.my = str(q.my, 200);
    if (q.ok) r.ok = 1;
    if (q.en) r.en = str(q.en, 100);
    if (Array.isArray(q.art?.clock)) r.art = { clock: [int(q.art.clock[0], 12, 1), int(q.art.clock[1], 59)] };
    else if (q.art?.dots) r.art = { dots: int(q.art.dots, 20, 1) };
    else if (q.art && /^[a-z0-9]{2,8}$/.test(q.art.k)) r.art = { k: q.art.k, v: list(q.art.v).slice(0, 12).map(n => int(n, 2e5, -999)), ...(q.art.w ? { w: list(q.art.w).slice(0, 6).map(t => str(t, 12)) } : {}) };
    return r;
  };
  let daily = null;
  if (x.daily && DATE.test(x.daily.date)) {
    const d = x.daily, queue = list(d.queue).slice(0, 10).map(quiz).filter(Boolean), solved = int(d.solved, 10);
    if (queue.length && queue.length + solved === 10) daily = { kind: 'daily', date: d.date, grade: int(d.grade, 6, 1), queue, solved, total: 10, miss: Object.fromEntries(Object.keys(d.miss || {}).slice(0, 10).map(k => [k.slice(0, 500), 1])), first: int(d.first, 10), combo: int(d.combo, 100), help: int(d.help, 4), pts: int(d.pts, 1e4) };
  }
  // 예전 기록에는 별과 친구 목록이 없으니 그동안 한 만큼 채워 줍니다
  const old = x.pts === undefined, hatched = int(x.hatched, 1e5);
  const own = old ? Object.fromEntries([...Array(Math.min(30, hatched))].map((_, i) => [i, 1])) : Object.fromEntries(ent(x.own, /^([0-9]|[1-5][0-9])$/, 60).map(([k, v]) => [k, int(v, 5, 1)]));
  const items = [...new Set(list(x.items).map(i => int(i, 99)))].slice(0, 100), t = x.today || {};
  return {
    v: 1, pts: old ? int(x.right) * 10 + hatched * 100 : int(x.pts), own, items, wear: Object.fromEntries(ent(x.wear, /^(hat|face|neck|back|hand)$/, 5).map(([k, v]) => [k, int(v, 99)]).filter(([, v]) => items.includes(v))),
    tickets: list(x.tickets).slice(0, 100).filter(k => Array.isArray(k) && /^(wish|gift1|gift5)$/.test(k[0]) && DATE.test(k[1])).map(k => [k[0], k[1], DATE.test(k[2]) ? k[2] : '']),
    free: int(x.free, 999), mon: { m: /^\d{4}-\d\d$/.test(x.mon?.m) ? x.mon.m : '', n: int(x.mon?.n, 31), got: int(x.mon?.got, 5) },
    dun: { d: DATE.test(x.dun?.d) ? x.dun.d : '', n: int(x.dun?.n, 3) },
    tower: { d: DATE.test(x.tower?.d) ? x.tower.d : '', f: int(x.tower?.f, 999), over: int(x.tower?.over, 1), help: int(x.tower?.help, 4), best: int(x.tower?.best, 999), q: quiz(x.tower?.q) },
    abc: { g: int(x.abc?.g, 2), s: int(x.abc?.s, 6, 1), n: int(x.abc?.n, 1) },
    pity: int(x.pity, 9), boss: int(x.boss, 1e5), need: Object.fromEntries(ent(x.need, NEED, 30).map(([k, v]) => [k, int(v, 5, 1)])), done: list(x.done).slice(0, 30).filter(d => Array.isArray(d) && NEED.test(d[0]) && DATE.test(d[1])).map(d => [d[0], d[1]]),
    quest: int(x.quest, 1e5), att: int(x.att, 1e5),
    skill: Object.fromEntries(ent(x.skill, SUB, 7).map(([k, v]) => [k, [int(v?.[0], 18, 1), int(v?.[1], 40, -8)]])),
    today: DATE.test(t.d) && t.c ? { d: t.d, c: Object.fromEntries(ent(t.c, /^[a-z]{1,6}$/, 20).map(([k, v]) => [k, int(v, 1e4)])), list: list(t.list).slice(0, 5).map(m => str(m, 6)).filter(m => /^(egg|many|combo|kor|math|int|soc|sci|eng|gen|solo|hard|up|boss|quest|again|study|dun|tow)$/.test(m)), got: list(t.got).slice(0, 5).map(m => str(m, 6)), box: int(t.box, 1), att: int(t.att, 1) } : null,
    at: int(x.at, 1e14), name: str(x.name, 10), grade: int(x.grade, 6), sound: x.sound !== false,
    hatched: int(x.hatched, 1e5), shard: int(x.shard, 4), stage: int(x.stage ?? Math.min(19, hatched), 1e5), buddy: int(x.buddy ?? -1, 59, -1), right: int(x.right), best: int(x.best, 1000),
    seen: Object.fromEntries(ent(x.seen, /^[0-9a-z]{1,8}$/, 9000).map(([k, v]) => [k, int(v)])),
    stat: Object.fromEntries(ent(x.stat, SUB, 7).map(([k, v]) => [k, [int(v?.[0]), int(v?.[1], 1e6, 1)]])),
    log: Object.fromEntries(ent(x.log, DATE, 1500).map(([k, l]) => [k, { n: int(l?.n), ok: int(l?.ok), ...(l?.done ? { done: int(l.done, 5, 1), ...(l.f === undefined ? {} : { f: int(l.f, 59) }) } : {}) }])),
    wrong: list(x.wrong).slice(0, 40).map(quiz).filter(Boolean), daily
  };
}
if (typeof module !== 'undefined') module.exports = { cleanSave };
