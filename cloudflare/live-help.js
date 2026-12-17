export const helpActions = new Set(['chatJoin','chatRead','chatSend','chatCancel','chatList','chatOpen','chatReply','chatClose','chatTriage']);
const staffActions = new Set(['chatList','chatOpen','chatReply','chatClose','chatTriage']);
const reply = (data,status=200) => Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const ttl = 3600;
const clean = (v,max,multiline=false) => typeof v==='string' && v.trim().length>0 && v.length<=max &&
  !(multiline ? /[\x00-\x09\x0b-\x1f\u202a-\u202e\u2066-\u2069]/u : /[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u).test(v) ? v.trim() : '';
const text = v => clean(typeof v==='string'?v.replace(/\r\n/g,'\n'):v,600,true);
const colours = new Set(['red','yellow','green']);
const rules = message => /\b(smok(?:e|es|ing)|sparks?|smells? (?:burnt|like burning)|on fire|electric shock|bleeding|injur\w*|bullied|bullying|self.harm)\b|冒烟|起火|火花|烧焦|触电|流血|受伤|霸凌|欺凌|自残/i.test(message)
  ? 'red' : /\b(check my|feedback|can keep|not urgent|extra challenge)\b|帮我看看|不着急|继续做/.test(message.toLowerCase()) ? 'green' : 'yellow';

export async function liveHelp(db,admin,owner,body,{allowJoin=true}={}){
  const {action,id} = body;
  if(!helpActions.has(action)||staffActions.has(action)!==admin)return reply({},403);
  const q=(s,...args)=>db.prepare(s).bind(...args);
  if(!await q("SELECT 1 FROM sqlite_master WHERE type='table' AND name='live_help_messages'").first())await db.batch([
    db.prepare(`CREATE TABLE IF NOT EXISTS live_help_tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, student TEXT NOT NULL,
      class TEXT NOT NULL, issue TEXT NOT NULL, colour TEXT NOT NULL, source TEXT NOT NULL DEFAULT 'rules',
      state TEXT NOT NULL DEFAULT 'waiting', created INTEGER NOT NULL, opened INTEGER, closed INTEGER
    )`),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS live_help_one_student ON live_help_tickets(owner) WHERE closed IS NULL"),
    db.prepare("CREATE UNIQUE INDEX IF NOT EXISTS live_help_one_active ON live_help_tickets(state) WHERE state='active'"),
    db.prepare(`CREATE TABLE IF NOT EXISTS live_help_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT, ticket INTEGER NOT NULL REFERENCES live_help_tickets(id) ON DELETE CASCADE,
      sender TEXT NOT NULL, body TEXT NOT NULL, created INTEGER NOT NULL
    )`),
    db.prepare('CREATE INDEX IF NOT EXISTS live_help_thread ON live_help_messages(ticket,id)')
  ]);
  // Keep recent finished timestamps for estimates. Removed tickets and messages expire together.
  if(action!=='chatRead')await q('DELETE FROM live_help_tickets WHERE created<=unixepoch()-?',ttl).run();

  if(action==='chatJoin'){
    if(!allowJoin)return reply({},403);
    const student=clean(body.student,80),group=clean(body.group,80),issue=text(body.text);
    if(!student||!/^(7[A-H]|G8_STEAM|TRIAL_TEST)$/.test(group)||!issue)return reply({},400);
    const added=await q(`INSERT OR IGNORE INTO live_help_tickets(owner,student,class,issue,colour,created)
      SELECT ?,?,?,?,?,unixepoch() WHERE (SELECT count(*) FROM live_help_tickets WHERE closed IS NULL)<80
      AND (SELECT count(*) FROM live_help_tickets WHERE owner=?)<6`,owner,student,group,issue,rules(issue),owner).run();
    if(!added.meta.changes&&!await q('SELECT 1 FROM live_help_tickets WHERE owner=? AND closed IS NULL',owner).first())return reply({},429);
  }
  if(action==='chatList'){
    const {results}=await q(`SELECT id,student,class,issue,colour,source,state,created,opened FROM live_help_tickets
      WHERE closed IS NULL ORDER BY id LIMIT 80`).all();
    const active=results.find(row=>row.state==='active');
    return reply({rows:results, active:active?await thread(db,active):null});
  }
  if(!['chatJoin','chatRead'].includes(action)&&(!Number.isSafeInteger(id)||id<1))return reply({},400);
  if(!['chatJoin','chatRead'].includes(action)){
    const row=await (admin?q('SELECT * FROM live_help_tickets WHERE id=?',id):q('SELECT * FROM live_help_tickets WHERE id=? AND owner=?',id,owner)).first();
    if(!row)return reply({},404);
    if(action==='chatOpen'){
      const result=await q(`UPDATE live_help_tickets SET state='active',opened=unixepoch()
        WHERE id=? AND state='waiting' AND NOT EXISTS (SELECT 1 FROM live_help_tickets WHERE state='active')`,id).run();
      if(!result.meta.changes&&row.state!=='active')return reply({},409);
    }
    if(action==='chatClose'||action==='chatCancel'){
      await q('UPDATE live_help_tickets SET state=?,closed=unixepoch() WHERE id=? AND closed IS NULL',action==='chatClose'?'resolved':'cancelled',id).run();
    }
    if(action==='chatTriage'){
      if(!colours.has(body.colour)||!['ai','teacher'].includes(body.source))return reply({},400);
      await q(`UPDATE live_help_tickets SET colour=?,source=? WHERE id=? AND closed IS NULL
        AND (?='teacher' OR (source='rules' AND (colour!='red' OR ?='red')))`,
        body.colour,body.source,id,body.source,body.colour).run();
    }
    if(action==='chatReply'||action==='chatSend'){
      const message=text(body.text),sender=admin?'teacher':'student';
      if(!message)return reply({},400);
      const result=await q(`INSERT INTO live_help_messages(ticket,sender,body,created)
        SELECT id,?,?,unixepoch() FROM live_help_tickets WHERE id=? AND state='active'
        AND (SELECT count(*) FROM live_help_messages WHERE ticket=?)<120`,sender,message,id,id).run();
      if(!result.meta.changes)return reply({},409);
    }
    if(admin)return reply({ok:true});
  }
  const row=await q(`SELECT id,issue,state,created,opened,closed,colour FROM live_help_tickets
    WHERE owner=? AND created>unixepoch()-? ORDER BY id DESC LIMIT 1`,owner,ttl).first();
  if(!row)return reply({ticket:null});
  if(row.state!=='waiting')return reply({ticket:await thread(db,row)});
  const ahead=(await q("SELECT count(*) AS n FROM live_help_tickets WHERE state='waiting' AND id<?",row.id).first()).n;
  const active=await q("SELECT unixepoch()-opened AS elapsed FROM live_help_tickets WHERE state='active'").first();
  const {results}=await q(`SELECT min(600,max(30,closed-opened)) AS seconds FROM live_help_tickets
    WHERE state='resolved' AND opened IS NOT NULL ORDER BY closed DESC LIMIT 8`).all();
  return reply({ticket:{...row,position:ahead+1,wait:waitEstimate(ahead,active?.elapsed,results.map(x=>x.seconds))}});
}
export function waitEstimate(ahead,activeSeconds,samples){
  if(samples.length<3)return null;
  const sorted=[...samples].sort((a,b)=>a-b);
  const median=sorted[Math.floor(sorted.length/2)];
  const high=sorted[Math.floor(sorted.length*.75)];
  const hasActive=Number.isFinite(activeSeconds);
  const remaining=hasActive?Math.max(30,median-activeSeconds):0;
  const typical=ahead*median+remaining;
  if(!typical)return null;
  const low=Math.max(1,Math.floor(.75*typical/60));
  const upper=(ahead+(hasActive?1:0))*high-(hasActive?Math.min(activeSeconds,high-30):0);
  return [low,Math.max(low+1,Math.ceil(1.25*upper/60))];
}
async function thread(db,row){
  const {results:messages}=await db.prepare('SELECT id,sender,body,created FROM live_help_messages WHERE ticket=? ORDER BY id LIMIT 120').bind(row.id).all();
  return {...row,messages};
}
