import {helpActions,liveHelp} from '../../cloudflare/live-help.js';
import {help} from '../../cloudflare/help.js';
import {lesson as buddyLesson} from '../../cloudflare/lesson.js';
import {studentOrigin} from '../../cloudflare/student-origin.js';
import {onRequest as inbox} from './submissions.js';
const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private,no-store'}});
const fail=status=>reply({error:true},status);
const modes=['full','help','off'];
const reasons=['bullying','unsafe','privacy','incorrect','other'];
const digest=async text=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),n=>n.toString(16).padStart(2,'0')).join('');
export const onRequest=ctx=>studentOrigin(ctx,['GET','POST'],handle);
async function handle(ctx){
  const {request:req,env}=ctx,db=env.DB,url=new URL(req.url);
  if(!db||env.PORTFOLIO_SYNC!=='enabled'||!['localhost','127.0.0.1','ykps-steam-logbook-dev.pages.dev'].includes(url.hostname))return fail(503);
  const admin=url.search==='?admin';
  const liveHelpEnabled=env.LIVE_HELP_CHAT==='enabled';
  if(url.search&&!admin)return fail(404);
  if(!['GET','POST'].includes(req.method))return fail(405);
  const origin=req.headers.get('Origin');
  if(req.method==='POST'&&(!origin||(admin&&origin!==url.origin)))return fail(403);
  const auth=req.headers.get('Authorization')||'';
  const guest=!admin&&req.method==='POST'&&/^Preview [a-f0-9]{64}$/.test(auth);
  try{
    if(admin){
      if(!/^Bearer [a-f0-9]{64}$/.test(auth))return fail(401);
      const verify=new Request(url.origin+'/api/submissions?verify',{headers:{Authorization:auth}});
      if((await inbox({...ctx,request:verify})).status!==204)return fail(403);
    }else if(req.method==='POST'&&!guest){
      if(!/^Bearer [a-f0-9]{64}$/.test(auth)||!await db.prepare('SELECT 1 FROM portfolio_versions WHERE owner=? LIMIT 1').bind(await digest(auth)).first())return fail(401);
    }
    const query=(sql,...params)=>db.prepare(sql).bind(...params);
    if(!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='buddy_policy'").first()){
      await db.batch([
        db.prepare('CREATE TABLE IF NOT EXISTS buddy_flags (id TEXT PRIMARY KEY, created INTEGER, reason TEXT, note TEXT, kind TEXT, reviewed INTEGER DEFAULT 0)'),
        db.prepare('CREATE TABLE IF NOT EXISTS buddy_policy (id INTEGER PRIMARY KEY, mode TEXT, reports INTEGER, revision INTEGER)'),
        db.prepare("INSERT OR IGNORE INTO buddy_policy VALUES (1,'full',1,0)")]);
    }
    const settings=()=>db.prepare('SELECT mode,reports,revision FROM buddy_policy WHERE id=1').first();
    const config=await settings();
    if(!admin&&req.method==='GET'){
      if(config.mode==='full'&&await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='buddy_lesson'").first())
      {
        const live=await query('SELECT lesson,en FROM buddy_lesson WHERE topic=-1 AND revision=? AND expires>unixepoch()',config.revision).first();
        config.ai=!!live&&!live.en;
        if(live?.en)config.museum={lesson:live.lesson,key:live.en};
      }
      return reply({...config,liveHelp:liveHelpEnabled});
    }
    const cutoff='unixepoch()-2592000';
    const purge=()=>db.prepare('DELETE FROM buddy_flags WHERE created<'+cutoff).run();
    if(req.method==='GET')await purge();
    if(req.method==='POST'){
      if(!req.headers.get('content-type')?.startsWith('application/json')||!req.headers.has('content-length')||!(Number(req.headers.get('content-length'))<=8192))return fail(400);
      const body=await req.json().catch(()=>null);
      if(!body)return fail(400);
      if(guest){
        if(!['askMuseum','readMuseum'].includes(body.action)||typeof body.lesson!=='string')return fail(403);
        return await buddyLesson(db,config,false,body,'preview:'+await digest(auth+body.lesson));
      }
      if(helpActions.has(body.action))return !liveHelpEnabled?fail(404):await liveHelp(db,admin,admin?'':await digest('help'+auth),body,{allowJoin:config.mode!=='off'});
      if(['helpList','helpDone','helpJoin','helpCancel','helpPosition'].includes(body.action))return help(db,admin,await digest('help'+auth),body);
      if(['begin','status','end','hint','publish','askMuseum','readMuseum','replyMuseum'].includes(body.action))return await buddyLesson(db,config,admin,body,await digest(auth+body.lesson));
      await purge();
      if(admin&&body.action==='save'){
        if(!modes.includes(body.mode)||typeof body.reports!=='boolean'||!Number.isInteger(body.revision))return fail(400);
        const updated=await query('UPDATE buddy_policy SET mode=?, reports=?, revision=revision+1 WHERE id=1 AND revision=?',body.mode,Number(body.reports),body.revision).run();
        if(!updated.meta.changes)return fail(409);
      }else if(admin&&['review','delete'].includes(body.action)){
        if(typeof body.id!=='string')return fail(400);
        await query(body.action==='review'?'UPDATE buddy_flags SET reviewed=1 WHERE id=?':'DELETE FROM buddy_flags WHERE id=?',body.id).run();
      }else{
        const automatic=!admin&&body.action==='language';
        if(automatic){
          const valid=v=>typeof v==='string'&&v.trim()&&v.length<=80&&!/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(v);
          if(!valid(body.student)||!valid(body.group))return fail(400);
        }
        if(!automatic&&(body.action!=='flag'||!reasons.includes(body.reason)||typeof body.note!=='string'||body.note.length>240))return fail(400);
        if(!admin&&!config.reports)return fail(403);
        const note=automatic?body.student.trim()+' · '+body.group.trim():body.note.trim();
        if(!automatic&&/@|https?:|\d{4}|(?:\d[ -]*){7}|[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/iu.test(note))return fail(422);
        const result=await query(`INSERT INTO buddy_flags(id,created,reason,note,kind)
          SELECT ?,unixepoch(),?,?,? WHERE (SELECT COUNT(*) FROM buddy_flags)<300
          AND (?=1 OR ((SELECT COUNT(*) FROM buddy_flags WHERE created>unixepoch()-3600 AND kind='student')<60
          AND (SELECT reports FROM buddy_policy WHERE id=1)=1))`,crypto.randomUUID(),automatic?'language':body.reason,note,admin?'teacher':'student',Number(admin)).run();
        if(!result.meta.changes)return fail(429);
        if(!admin)return reply({sent:true});
      }
    }
    const flags=(await db.prepare('SELECT * FROM buddy_flags ORDER BY reviewed,created DESC LIMIT 300').all()).results;
    return reply({...await settings(),flags});
  }catch{return fail(503);}
}
