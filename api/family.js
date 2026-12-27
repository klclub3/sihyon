// Vercel이 /api/family 주소로 실행하는 서버 함수. Neon 접속 주소는 환경 변수 DATABASE_URL에만 둡니다.
const { neon } = require('@neondatabase/serverless');
const family = require('../lib/family.js');
let handle;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'post-only' });
  if (!/^application\/json\b/.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'json-only' });
  const url = process.env.DATABASE_URL;
  if (!url) return res.status(503).json({ error: 'no-database' });
  let body; try { body = req.body; } catch { return res.status(400).json({ error: 'bad-request' }); }
  if (!handle) { const sql = neon(url); handle = family((text, values) => sql.query(text, values), url); }
  const [status, answer] = await handle(body, String(req.headers['x-real-ip'] || ''));
  res.status(status).json(answer);
};
