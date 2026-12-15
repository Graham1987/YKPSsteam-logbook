// The shared counter contains no identifiers, credentials or student data.
const valid = value => /^(?:[0-9]{8}|[!-~]{32,512})$/.test(value);
export async function onRequest({request,env}){
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return reply(405);
  if(request.headers.get('Origin')!==new URL(request.url).origin)return reply(403);
  const secret=env.TEACHER_RECOVERY_CODE?.trim()||'';
  if(!valid(secret))return reply(424);
  const supplied=request.headers.get('Authorization')||'';
  if(!supplied.startsWith('Bearer ')||!valid(supplied.slice(7)))return reply(403);
  if(secret.length===8){
    if(!env.DB)return reply(503);
    try{
      await env.DB.prepare(`CREATE TABLE IF NOT EXISTS teacher_recovery_limit (
        id INTEGER PRIMARY KEY CHECK(id=1), start_time INTEGER NOT NULL, attempts INTEGER NOT NULL
      )`).run();
      // Reserve each attempt atomically, including simultaneous requests across regions.
      const attempt=await env.DB.prepare(`INSERT INTO teacher_recovery_limit VALUES(1,unixepoch(),1)
        ON CONFLICT(id) DO UPDATE SET
          attempts=CASE WHEN start_time<=unixepoch()-900 THEN 1 ELSE attempts+1 END,
          start_time=CASE WHEN start_time<=unixepoch()-900 THEN unixepoch() ELSE start_time END
        WHERE attempts<5 OR start_time<=unixepoch()-900
        RETURNING attempts`).first();
      if(!attempt)return reply(429);
    }catch{return reply(503);}
  }
  const digest=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  const [a,b]=await Promise.all([digest(secret),digest(supplied.slice(7))]);
  return reply(crypto.subtle.timingSafeEqual(a,b)?204:403);
}
