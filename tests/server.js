// 검사용 서버: 앱 파일 + 가족 코드 서버(진짜 PostgreSQL 엔진인 PGlite를 메모리에서 사용)
const http = require('http'), fs = require('fs'), path = require('path');
const family = require('../lib/family.js'), root = path.join(__dirname, '..');
const type = { html: 'text/html', css: 'text/css', js: 'text/javascript', png: 'image/png', webmanifest: 'application/json' };
module.exports = async () => {
  const { PGlite } = await import('@electric-sql/pglite'), db = new PGlite();
  const query = async (t, v) => (await db.query(t, v)).rows, handle = family(query, 'test');
  const srv = http.createServer((q, r) => {
    if (q.url === '/api/family') { let b = ''; q.on('data', d => b += d); q.on('end', async () => { const [s, a] = await handle(JSON.parse(b), '1.1.1.1'); r.writeHead(s, { 'content-type': 'application/json' }); r.end(JSON.stringify(a)); }); return; }
    let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
    fs.readFile(root + p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': type[p.split('.').pop()] || 'text/plain' }); r.end(d); });
  });
  await new Promise(r => srv.listen(0, r));
  return { url: `http://localhost:${srv.address().port}/`, handle, query, close: () => { srv.close(); return db.close(); } };
};
