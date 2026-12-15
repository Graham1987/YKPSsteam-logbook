export async function onRequestGet({ env }) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  try {
    if (!env.DB) throw new Error('Missing binding');
    const row = await env.DB.prepare('SELECT 1 AS ok').first();
    if (row?.ok !== 1) throw new Error('Unexpected response');
    return Response.json({ ok: true, database: 'connected' }, { headers });
  } catch {
    return Response.json({ ok: false, database: 'unavailable' }, { status: 503, headers });
  }
}
