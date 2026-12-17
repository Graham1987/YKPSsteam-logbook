// One active ticket per authenticated portfolio. SQLite serialises simultaneous joins.
export async function help(db,admin,owner,{action,id,student,group}){
  const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  if(admin!==['helpList','helpDone'].includes(action))return reply({},403);
  const sql=(text,...args)=>db.prepare(text).bind(...args);
  await db.prepare('CREATE TABLE IF NOT EXISTS help_queue (id INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT UNIQUE, student TEXT, class TEXT, created INTEGER)').run();
  if(action==='helpDone'||action==='helpCancel'){
    if(!Number.isSafeInteger(id))return reply({},400);
    if(admin)await sql('DELETE FROM help_queue WHERE id=?',id).run();
    else await sql('DELETE FROM help_queue WHERE id=? AND owner=?',id,owner).run();
  }
  if(admin||action==='helpJoin')await db.prepare('DELETE FROM help_queue WHERE created<=unixepoch()-3600').run();
  if(admin)return reply({rows:(await db.prepare('SELECT id,student,class,created FROM help_queue ORDER BY id').all()).results});
  if(action==='helpJoin'){
    if(![student,group].every(v=>typeof v==='string'&&v.trim()&&v.length<=80&&!/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/u.test(v)))return reply({},400);
    await sql('INSERT OR IGNORE INTO help_queue(owner,student,class,created) VALUES(?,?,?,unixepoch())',owner,student.trim(),group.trim()).run();
  }
  const row=await sql('SELECT h.id,(SELECT count(*) FROM help_queue WHERE id<=h.id AND created>unixepoch()-3600) AS position FROM help_queue h WHERE h.owner=? AND h.created>unixepoch()-3600',owner).first();
  return reply(row||{position:0});
}
