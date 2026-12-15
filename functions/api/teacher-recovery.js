// Validates the administrator's recovery secret. No passcodes or student records leave the device.
export async function onRequest({request,env}){
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST')return reply(405);
  if(request.headers.get('Origin')!==new URL(request.url).origin)return reply(403);
  const secret=env.TEACHER_RECOVERY_CODE;
  if(typeof secret!=='string'||secret.trim().length<32)return reply(503);
  const supplied=request.headers.get('Authorization')||'';
  if(!supplied.startsWith('Bearer ')||supplied.length>519)return reply(403);
  const digest=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
  const [a,b]=await Promise.all([digest(secret.trim()),digest(supplied.slice(7))]);
  return reply(crypto.subtle.timingSafeEqual(a,b)?204:403);
}
