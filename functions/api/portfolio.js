import {studentOrigin} from '../../cloudflare/student-origin.js';
export const onRequest = ctx => studentOrigin(ctx, ['GET', 'HEAD', 'PUT'], handle);
const headers = {'Cache-Control':'private, no-store', 'X-Content-Type-Options':'nosniff'};
const reply = status => new Response(null, {status, headers});
const block = 1024 * 1024;
async function hash(bytes) {
  const result = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(result), n => n.toString(16).padStart(2,'0')).join('');
}

async function handle({request, env}) {
  if (env.PORTFOLIO_SYNC !== 'enabled' || !env.DB) return reply(503);
  const auth = request.headers.get('Authorization') || '';
  if (!/^Bearer [a-f0-9]{64}$/.test(auth)) return reply(401);
  // The bearer capability is the sole namespace selector. Never accept a student ID.
  const owner = await hash(new TextEncoder().encode(auth));
  const sql = (query,...args) => env.DB.prepare(query).bind(owner,...args);
  try {
    const head = await sql('SELECT rev,digest FROM portfolio_versions WHERE owner=? ORDER BY rev DESC LIMIT 1').first();
    const current = head?.rev || 0;
    if (request.method === 'HEAD') {
      return new Response(null,{status:current ? 200 : 404,headers:{...headers,'X-Head':String(current)}});
    }
    if (request.method === 'GET') {
      const rev = Number(request.headers.get('X-Version') ?? current);
      if (!Number.isSafeInteger(rev) || rev < 1 || rev > current || rev <= current-3) return reply(404);
      const {results} = await sql('SELECT body FROM portfolio_blocks WHERE owner=? AND rev=? ORDER BY part',rev).all();
      if (!results.length) return reply(409);
      return new Response(new Blob(results.map(row => new Uint8Array(row.body))), {
        headers:{...headers,'Content-Type':'application/octet-stream','X-Version':String(rev),'X-Head':String(current)}
      });
    }
    if (request.method !== 'PUT') return reply(405);
    const base = request.headers.get('If-Match');
    if (!/^(0|[1-9]\d{0,9})$/.test(base || '')) return reply(428);
    const size = Number(request.headers.get('Content-Length'));
    if (size < 29 || size > 8*block || !Number.isInteger(size)) return reply(413);
    const data = await request.arrayBuffer();
    if (data.byteLength !== size) return reply(400);
    const digest = await hash(data);
    const rev = Number(base)+1;
    if (rev === current && head.digest === digest) return reply(204);
    if (rev !== current+1) return reply(409);
    // D1 batches roll back together. A racing writer hits the unique version key.
    const batch = [sql('INSERT INTO portfolio_versions VALUES (?,?,?)',rev,digest)];
    for (let i=0; i<size; i+=block)
      batch.push(sql('INSERT INTO portfolio_blocks VALUES (?,?,?,?)',rev,i/block,data.slice(i,i+block)));
    await env.DB.batch(batch);
    return reply(204);
  } catch (err) {
    return reply(/UNIQUE constraint/.test(err.message) ? 409 : 503);
  }
}
