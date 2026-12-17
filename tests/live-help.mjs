import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {makeDB} from './sqlite-fixture.mjs';
import {onRequest} from '../functions/api/buddy.js';
import {waitEstimate} from '../cloudflare/live-help.js';

const hash=s=>createHash('sha256').update(s).digest('hex');
const {raw,db}=makeDB(),base='https://ykps-steam-logbook-dev.pages.dev',student='https://ykps-steam.netlify.app';
const env={DB:db,PORTFOLIO_SYNC:'enabled',LIVE_HELP_CHAT:'enabled',TEACHER_RECOVERY_CODE:'fictional-local-test-recovery-code'};
raw.exec(readFileSync(new URL('../cloudflare/migrations/0002_portfolios.sql',import.meta.url),'utf8'));
raw.exec('CREATE TABLE inbox_devices(device TEXT PRIMARY KEY, expires INTEGER NOT NULL)');
const teachers='f'.repeat(64),authed=i=>'Bearer '+i.toString(16).repeat(64);
raw.prepare('INSERT INTO inbox_devices VALUES (?,unixepoch()+3600)').run(hash(teachers+':'+env.TEACHER_RECOVERY_CODE));
for(let i=1;i<=6;i++)raw.prepare("INSERT INTO portfolio_versions VALUES (?,1,'mock')").run(hash(authed(i)));
async function request(i,action,extra={},opts={}){
  const admin=i===0,body=JSON.stringify({action,...extra});
  const res=await onRequest({env,request:new Request(base+'/api/buddy'+(admin?'?admin':''),{
    method:'POST',body,headers:{
      'Origin':opts.origin||(admin?base:student),
      'Authorization':opts.auth||(admin?'Bearer '+teachers:authed(i)),
      'Content-Type':'application/json','Content-Length':String(Buffer.byteLength(body))
    }
  })});
  return [res.status,await res.json().catch(()=>null),res.headers.get('Access-Control-Allow-Origin')];
}
const join=(i,text)=>request(i,'chatJoin',{student:'Fictional '+i,group:'TRIAL_TEST',text});
const ok=async req=>{const [code,data]=await req;assert.equal(code,200,JSON.stringify(data));return data;};
assert.equal((await request(1,'chatList'))[0],403);
assert.equal((await request(1,'chatJoin',{},{auth:'Preview '+'a'.repeat(64)}))[0],403);
assert.equal((await request(0,'chatList',{},{origin:student}))[0],403);
assert.equal((await request(8,'chatRead'))[0],401);
const [status,{ticket:a},cors]=await join(1,'I cannot get my code to compile.');
assert.equal(status,200);assert.equal(cors,student);
const {ticket:b}=await ok(join(2,'The board is smoking!'));
assert.equal(a.position,1);assert.equal(b.position,2);assert.equal(b.colour,'red');
const {ticket:red}=await ok(join(3,'There is smoke from the board.'));
assert.equal(red.colour,'red');assert.equal(red.position,3);
assert.equal((await ok(join(1,'Duplicate request'))).ticket.id,a.id);
assert.equal((await request(2,'chatCancel',{id:a.id}))[0],404);
assert.equal((await request(2,'chatSend',{id:a.id,text:'wrong ticket'}))[0],404);
assert.equal((await request(2,'chatSend',{id:b.id,text:'not chatting yet'}))[0],409);
let queue=await ok(request(0,'chatList'));assert.deepEqual(queue.rows.map(x=>x.id),[a.id,b.id,red.id]);
await ok(request(0,'chatTriage',{id:red.id,colour:'green',source:'ai'}));
queue=await ok(request(0,'chatList'));assert.equal(queue.rows[2].colour,'red');
await ok(request(0,'chatTriage',{id:b.id,colour:'red',source:'ai'}));
await ok(request(0,'chatTriage',{id:b.id,colour:'green',source:'teacher'}));
await ok(request(0,'chatTriage',{id:b.id,colour:'red',source:'ai'}));
queue=await ok(request(0,'chatList'));assert.equal(queue.rows[1].colour,'green');
await ok(request(0,'chatOpen',{id:a.id}));
assert.equal((await request(0,'chatOpen',{id:b.id}))[0],409);
await ok(request(0,'chatReply',{id:a.id,text:'Show me the first error, please.'}));
await ok(request(1,'chatSend',{id:a.id,text:'The variable name does not match.'}));
assert.equal((await ok(request(1,'chatRead'))).ticket.messages.length,2);
assert.equal((await ok(request(2,'chatRead'))).ticket.messages,undefined);
assert.equal((await ok(request(0,'chatList'))).active.messages.length,2);
await ok(request(0,'chatClose',{id:a.id}));
assert.equal((await ok(request(1,'chatRead'))).ticket.state,'resolved');
assert.equal((await ok(request(2,'chatRead'))).ticket.position,1);
await ok(request(2,'chatCancel',{id:b.id}));
assert.equal((await ok(request(3,'chatRead'))).ticket.position,1);
assert.equal(waitEstimate(2,0,[30,40]),null);
assert.deepEqual(waitEstimate(2,30,[60,90,120]),[3,7]);
for(let i=4;i<=6;i++){
  const {ticket}=await ok(join(i,'Can you check my idea?'));
  await ok(request(0,'chatOpen',{id:ticket.id}));
  raw.prepare('UPDATE live_help_tickets SET opened=unixepoch()-90 WHERE id=?').run(ticket.id);
  await ok(request(0,'chatClose',{id:ticket.id}));
}
const {ticket:last}=await ok(join(6,'Can you check my second idea?'));
assert.equal(last.position,2);assert.ok(last.wait?.[0]>=1);
raw.prepare('UPDATE live_help_tickets SET created=unixepoch()-3601 WHERE id=?').run(a.id);
assert.equal((await ok(request(1,'chatRead'))).ticket,null);
await ok(request(0,'chatList'));
assert.equal(raw.prepare('SELECT count(*) n FROM live_help_messages WHERE ticket=?').get(a.id).n,0);
console.log('PASS live-help API: authentication, FIFO, estimates, triage overrides, private chat, cancel, resolve, expiry');
