// 가족 코드 서버의 본체. query(sql, 값들) → 행 목록 만 있으면 어디서든 돌아갑니다.
const crypto = require('crypto');
const { cleanSave } = require('../js/clean.js');

const LETTERS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 헷갈리는 I, L, O, 0, 1은 뺐습니다
const newCode = () => Array.from({ length: 8 }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join('');
const tidy = c => String(c ?? '').toUpperCase().replace(/[\s-]/g, '');
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const KID = /^[0-9a-f]{16}$/;
const MAX_KIDS = 10, MAX_BYTES = 300_000;

const TABLES = [
  `create table if not exists families (code text primary key, created_at timestamptz not null default now())`,
  `create table if not exists kids (family text not null references families(code) on delete cascade, kid text not null, hatched int not null, score int not null, saved_at bigint not null, data jsonb not null, updated_at timestamptz not null default now(), primary key (family, kid))`,
  `create table if not exists hits (who text not null, slot bigint not null, n int not null default 1, primary key (who, slot))`
];

class Refuse extends Error { constructor(status, error) { super(error); this.status = status; } }

module.exports = function family(query, salt = '') {
  let ready;
  const setup = () => ready ||= (async () => { for (const t of TABLES) await query(t, []); })().catch(e => { ready = null; throw e; });

  // 같은 곳에서 너무 자주 시도하면 막기 (주소는 알아볼 수 없게 바꿔서 1시간만 셉니다)
  async function limit(what, ip, max) {
    const slot = Math.floor(Date.now() / 36e5), who = crypto.createHmac('sha256', salt).update(what + ip).digest('hex').slice(0, 32);
    const [r] = await query(`insert into hits (who, slot) values ($1, $2) on conflict (who, slot) do update set n = hits.n + 1 returning n`, [who, slot]);
    if (r.n === 1) await query(`delete from hits where slot < $1`, [slot - 1]);
    if (r.n > max) throw new Refuse(429, 'busy');
  }
  async function find(code, ip) {
    const id = sha(tidy(code));
    if (/^[A-Z2-9]{8}$/.test(tidy(code)) && (await query(`select 1 as ok from families where code = $1`, [id])).length) return id;
    await limit('miss', ip, 30);
    throw new Refuse(404, 'no-family');
  }
  // 저장: 서버의 기록이 더 앞서 있으면 덮어쓰지 않고 그 기록을 돌려줍니다
  async function store(fam, kid, raw) {
    if (!KID.test(kid)) throw new Refuse(400, 'bad-kid');
    const s = cleanSave(raw);
    if (!s.grade) throw new Refuse(400, 'bad-save');
    const old = await query(`select kid from kids where family = $1`, [fam]);
    if (old.length >= MAX_KIDS && !old.some(k => k.kid === kid)) throw new Refuse(409, 'too-many-kids');
    const done = await query(`insert into kids (family, kid, hatched, score, saved_at, data) values ($1, $2, $3, $4, $5, $6::jsonb)
      on conflict (family, kid) do update set hatched = excluded.hatched, score = excluded.score, saved_at = excluded.saved_at, data = excluded.data, updated_at = now()
      where (kids.hatched, kids.score, kids.saved_at) <= (excluded.hatched, excluded.score, excluded.saved_at) returning kid`,
      [fam, kid, s.hatched, s.right, s.at, JSON.stringify(s)]);
    if (done.length) return { ok: true };
    const [r] = await query(`select data from kids where family = $1 and kid = $2`, [fam, kid]);
    return { ok: true, newer: r ? cleanSave(r.data) : null };
  }

  const OPS = {
    async create(b, ip) {
      await limit('create', ip, 10);
      if (!KID.test(b.kid) || !cleanSave(b.save).grade) throw new Refuse(400, 'bad-save');
      for (; ;) {
        const code = newCode(), id = sha(code);
        if (!(await query(`insert into families (code) values ($1) on conflict do nothing returning code`, [id])).length) continue;
        await store(id, b.kid, b.save);
        return { ok: true, code };
      }
    },
    async open(b, ip) {
      const rows = await query(`select kid, data from kids where family = $1 order by updated_at desc`, [await find(b.code, ip)]);
      return { ok: true, code: tidy(b.code), kids: rows.map(r => ({ kid: r.kid, save: cleanSave(r.data) })) };
    },
    async save(b, ip) { return store(await find(b.code, ip), b.kid, b.save); },
    async remove(b, ip) { await query(`delete from kids where family = $1 and kid = $2`, [await find(b.code, ip), String(b.kid)]); return { ok: true }; }
  };

  // body(객체)와 접속 주소를 받아 [상태 번호, 답]을 돌려줍니다
  return async function handle(body, ip) {
    try {
      if (!body || typeof body !== 'object' || !Object.hasOwn(OPS, body.op)) return [400, { error: 'bad-request' }];
      if (JSON.stringify(body).length > MAX_BYTES) return [413, { error: 'too-big' }];
      await setup();
      return [200, await OPS[body.op](body, ip)];
    } catch (e) {
      if (e instanceof Refuse) return [e.status, { error: e.message }];
      console.error('family', e.message);
      return [500, { error: 'server' }];
    }
  };
};
