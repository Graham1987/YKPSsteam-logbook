// Only bounded curriculum IDs, never student messages or identifiers.
export async function lesson(db,config,admin,body){
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  const {action,topic,lesson}=body;
  if(!admin&&action!=='hint')return reply({},403);
  if(config.mode!=='full')return reply({},409);
  if(action==='begin'){
    await db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS buddy_lesson (topic INTEGER PRIMARY KEY, lesson TEXT, expires INTEGER, revision INTEGER, en TEXT, zh TEXT)'),
      db.prepare('DELETE FROM buddy_lesson'),
      q('INSERT INTO buddy_lesson VALUES(-1,?,unixepoch()+3600,?,NULL,NULL)',crypto.randomUUID(),config.revision)
    ]);
  }else if(!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='buddy_lesson'").first())return reply({active:false});
  const active='revision=(SELECT revision FROM buddy_policy WHERE id=1 AND mode=\'full\') AND expires>unixepoch()';
  const room=await q('SELECT lesson,expires FROM buddy_lesson WHERE topic=-1 AND '+active).first();
  if(!room)return reply({active:false});
  if(action==='status'||action==='begin'){
    const rows=(await q('SELECT topic,en,zh FROM buddy_lesson WHERE lesson=? AND topic>=0 ORDER BY topic',room.lesson).all()).results;
    return reply({...room,active:true,rows});
  }
  if(lesson!==room.lesson&&admin)return reply({},409);
  if(action==='end'){
    await q('DELETE FROM buddy_lesson WHERE lesson=?',lesson).run();
    return reply({active:false});
  }
  if(!Number.isInteger(topic)||topic<11||topic>38)return reply({},400);
  if(action==='hint'){
    if(!await q('SELECT 1 FROM buddy_lesson WHERE topic=? AND lesson=?',topic,room.lesson).first())
      await q('INSERT OR IGNORE INTO buddy_lesson SELECT ?,lesson,expires,revision,NULL,NULL FROM buddy_lesson WHERE topic=-1 AND lesson=? AND '+active,topic,room.lesson).run();
    const item=await q('SELECT en,zh FROM buddy_lesson WHERE topic=? AND lesson=? AND '+active,topic,room.lesson).first();
    return reply({active:true,...item});
  }
  if(action==='publish'){
    const {en,zh}=body;
    if(![en,zh].every(s=>typeof s==='string'&&s.trim().length>=4&&s.length<=260&&!/[<>@\r\n]|https?:|www\.|\d{5}/i.test(s)))return reply({},422);
    const r=await q('INSERT OR REPLACE INTO buddy_lesson SELECT ?,lesson,expires,revision,?,? FROM buddy_lesson WHERE topic=-1 AND lesson=? AND '+active,topic,en,zh,lesson).run();
    return reply({ok:!!r.meta.changes},r.meta.changes?200:409);
  }
  return reply({},400);
}
