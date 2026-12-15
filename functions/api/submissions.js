import {studentOrigin} from '../../cloudflare/student-origin.js';
export const onRequest = ctx => studentOrigin(ctx, ['POST'], handle);
import {onRequest as verifyTeacher} from './teacher-recovery.js';

const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const empty=status=>new Response(null,{status,headers});
const json=data=>Response.json(data,{headers});
const block=1024*1024;
const hex=bytes=>Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
const hash=async data=>hex(await crypto.subtle.digest('SHA-256',typeof data==='string'?new TextEncoder().encode(data):data));
const schema=[
  'CREATE TABLE IF NOT EXISTS inbox_devices (device TEXT PRIMARY KEY, expires INTEGER NOT NULL)',
  `CREATE TABLE IF NOT EXISTS inbox_messages (
    seq INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, fingerprint TEXT NOT NULL,
    receipt TEXT NOT NULL UNIQUE, received TEXT NOT NULL, size INTEGER NOT NULL, digest TEXT NOT NULL,
    UNIQUE(owner,fingerprint))`,
  `CREATE TABLE IF NOT EXISTS inbox_parts (
    receipt TEXT NOT NULL REFERENCES inbox_messages(receipt), part INTEGER NOT NULL, body BLOB NOT NULL,
    PRIMARY KEY(receipt,part)) WITHOUT ROWID`
];
async function initialize(db){
  const exists=await db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='inbox_parts'").first();
  if(!exists)await db.batch(schema.map(q=>db.prepare(q)));
}

// Check decompressed size before parsing, including for untrusted uploads.
async function readPortfolio(bytes){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const reader=stream.getReader(),parts=[];
  let size=0;
  for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    size+=value.byteLength;
    if(size>16*block){await reader.cancel();throw Error('size');}
    parts.push(value);
  }
  const d=await new Response(new Blob(parts)).json();
  if(!d||typeof d.stu!=='string'||!d.stu.trim()||d.stu.length>160||
    typeof d.cls!=="string"||typeof d.prj!=="string"||d.prj==="y7_otto"||!/^(7[A-H]|G8_STEAM|TRIAL_TEST)$/.test(d.cls)||!/^y(7|8)_(p[1-4]|extra|otto)$/.test(d.prj)||
    d.isConnectionTest||'pinHash' in d||!d.st||!d.rf)throw Error('invalid');
  const filled=x=>x&&(
    [...Object.values(x.st||{}),...Object.values(x.rf||{})].some(v=>typeof v==='string'&&v.trim().replace(/^[\s—–_.-]+$/u,''))||
    [...(x.photos||[]),...Object.values(x.stagePhotos||{}),...Object.values(x.stageAttachments||{}).flat().map(a=>a?.src)]
      .some(v=>typeof v==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,/i.test(v)));
  if(!filled(d)&&!(d.snapshots||[]).some(filled))throw Error('empty');
  delete d.at;delete d.submittedAt;
  return hash(JSON.stringify(d));
}
async function submit(db,request,owner){
  if(!await db.prepare('SELECT 1 FROM portfolio_versions WHERE owner=? LIMIT 1').bind(owner).first())return empty(401);
  const size=Number(request.headers.get('Content-Length'));
  if(!Number.isInteger(size)||size<20||size>8*block)return empty(413);
  const bytes=await request.arrayBuffer();
  if(bytes.byteLength!==size)return empty(400);
  let fingerprint;
  try{fingerprint=await readPortfolio(bytes);}catch(e){return empty(e.message==='size'?413:422);}
  await initialize(db);
  const previous=()=>db.prepare('SELECT receipt,received FROM inbox_messages WHERE owner=? AND fingerprint=?').bind(owner,fingerprint).first();
  const prior=await previous();
  if(prior)return json({...prior,duplicate:true});
  const receipt=crypto.randomUUID(),received=new Date().toISOString(),digest=await hash(bytes);
  // Immutable snapshots. Fail the entire batch if a duplicate races us or the storage budget is full.
  const batch=[db.prepare(`INSERT INTO inbox_messages(owner,fingerprint,receipt,received,size,digest)
    SELECT ?,?,?,?,?,? WHERE (SELECT COALESCE(SUM(size),0) FROM inbox_messages)+?<=?
    AND (SELECT count(*) FROM inbox_messages WHERE owner=?)<50`)
    .bind(owner,fingerprint,receipt,received,size,digest,size,192*block,owner)];
  for(let i=0;i<size;i+=block)
    batch.push(db.prepare('INSERT INTO inbox_parts VALUES (?,?,?)').bind(receipt,i/block,bytes.slice(i,i+block)));
  try{await db.batch(batch);}catch(e){
    const saved=await previous();
    if(saved)return json({...saved,duplicate:true});
    if(/FOREIGN KEY constraint/.test(e.message))return empty(507);
    throw e;
  }
  return json({receipt,received,duplicate:false});
}
async function handle(ctx){
  const {env,request}=ctx,db=env.DB,url=new URL(request.url);
  if(!db||env.PORTFOLIO_SYNC!=='enabled'||!env.TEACHER_RECOVERY_CODE)return empty(503);
  if(!['ykps-steam-logbook-dev.pages.dev','localhost','127.0.0.1'].includes(url.hostname))return empty(404);
  const auth=request.headers.get('Authorization')||'';
  if(request.method!=='GET'&&!request.headers.get('Origin'))return empty(403);
  try{
    if(request.method==='POST'&&url.searchParams.has('connect')){
      const check=await verifyTeacher(ctx);
      if(check.status!==204)return check;
      await initialize(db);
      const token=hex(crypto.getRandomValues(new Uint8Array(32)));
      await db.batch([db.prepare('DELETE FROM inbox_devices WHERE expires<=unixepoch()'),
        db.prepare('INSERT INTO inbox_devices VALUES (?,unixepoch()+2592000)').bind(await hash(token+':'+env.TEACHER_RECOVERY_CODE))]);
      return json({token});
    }
    if(!/^Bearer [a-f0-9]{64}$/.test(auth))return empty(401);
    if(request.method==='POST')return await submit(db,request,await hash(auth));
    if(request.method!=='GET')return empty(405);
    const device=await hash(auth.slice(7)+':'+env.TEACHER_RECOVERY_CODE);
    if(!await db.prepare('SELECT 1 FROM inbox_devices WHERE device=? AND expires>unixepoch()').bind(device).first())return empty(403);
    if(url.searchParams.has('verify'))return empty(204);
    const id=url.searchParams.get('id');
    if(id){
      const part=Number(url.searchParams.get('part'));
      if(!Number.isInteger(part)||part<0||part>7)return empty(400);
      const row=await db.prepare('SELECT body FROM inbox_parts WHERE receipt=? AND part=?').bind(id,part).first();
      if(!row)return empty(404);
      return new Response(new Uint8Array(row.body),{headers:{...headers,'Content-Type':'application/octet-stream'}});
    }
    const after=Number(url.searchParams.get('after')||0);
    if(!Number.isSafeInteger(after)||after<0)return empty(400);
    const {results}=await db.prepare('SELECT seq,receipt,received,size,digest FROM inbox_messages WHERE seq>? ORDER BY seq LIMIT 20').bind(after).all();
    return json({messages:results});
  }catch{return empty(503);}
}
