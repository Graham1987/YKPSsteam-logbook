// Museum questions use a separate, encrypted, per-lesson queue.
export async function lesson(db,config,admin,body,owner){
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const reply=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
  const {action,topic,lesson}=body;
  if(admin===['hint','askMuseum','readMuseum'].includes(action))return reply({},403);
  if(config.mode!=='full')return reply({},409);
  if(action==='begin'){
    if(body.key&&!publicKey(body.key))return reply({},400);
    await db.batch([
      db.prepare('CREATE TABLE IF NOT EXISTS buddy_museum (id TEXT PRIMARY KEY, lesson TEXT, owner TEXT, pub TEXT, msg TEXT, answer TEXT, until INTEGER)'),
      db.prepare('DELETE FROM buddy_museum'),
      db.prepare('CREATE TABLE IF NOT EXISTS buddy_lesson (topic INTEGER PRIMARY KEY, lesson TEXT, expires INTEGER, revision INTEGER, en TEXT, zh TEXT)'),
      db.prepare('DELETE FROM buddy_lesson'),
      q('INSERT INTO buddy_lesson VALUES(-1,?,unixepoch()+?,?,?,NULL)',crypto.randomUUID(),body.key?180:3600,config.revision,body.key||null)
    ]);
  }else if(!await db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='buddy_lesson'").first())return reply({active:false});
  const active='revision=(SELECT revision FROM buddy_policy WHERE id=1 AND mode=\'full\') AND expires>unixepoch()';
  const room=await q('SELECT lesson,expires,en AS pub FROM buddy_lesson WHERE topic=-1 AND '+active).first();
  if(!room)return reply({active:false});
  if(action==='status'||action==='begin'){
    if(room.pub){
      if(action==='status'&&lesson===room.lesson&&body.key===room.pub&&room.expires<Date.now()/1000+120){
        await q('UPDATE buddy_lesson SET expires=unixepoch()+180 WHERE topic=-1 AND lesson=? AND '+active,lesson).run();
      }
      const pending=(await q(`SELECT id,pub,msg,CASE WHEN owner LIKE 'preview:%' THEN 1 ELSE 0 END AS preview FROM buddy_museum WHERE lesson=? AND until>unixepoch() AND answer IS NULL ORDER BY rowid LIMIT 32`,room.lesson).all()).results;
      return reply({...room,active:true,pending});
    }
    const rows=(await q('SELECT topic,en,zh FROM buddy_lesson WHERE lesson=? AND topic>=0 ORDER BY topic',room.lesson).all()).results;
    return reply({...room,active:true,rows});
  }
  if(lesson!==room.lesson&&admin)return reply({},409);
  if(action==='end'){
    if(room.pub)await q('DELETE FROM buddy_museum WHERE lesson=?',lesson).run();
    await q('DELETE FROM buddy_lesson WHERE lesson=?',lesson).run();
    return reply({active:false});
  }
  if(room.pub){
    const {id,key,msg}=body;
    if(lesson!==room.lesson||typeof id!=='string'||!/^[a-f0-9-]{36}$/.test(id))return reply({},409);
    if(action==='readMuseum'){
      const row=await q('SELECT answer FROM buddy_museum WHERE lesson=? AND id=? AND owner=? AND until>unixepoch()',lesson,id,owner).first();
      return row?reply(row):reply({},404);
    }
    if(typeof msg!=='string'||!/^[A-Za-z0-9+/]{38,6800}={0,2}$/.test(msg))return reply({},400);
    if(action==='askMuseum'&&publicKey(key)){
      await db.prepare('DELETE FROM buddy_museum WHERE until<unixepoch()-3600').run();
      const preview=owner.startsWith('preview:');
      const limit=preview?" AND (SELECT count(*) FROM buddy_museum WHERE owner LIKE 'preview:%' AND until>unixepoch()+30)<16 AND (SELECT count(*) FROM buddy_museum WHERE owner LIKE 'preview:%' AND answer IS NULL AND until>unixepoch())<6":'';
      const r=await q(`INSERT OR IGNORE INTO buddy_museum
        SELECT ?,lesson,?,?,?,NULL,unixepoch()+90 FROM buddy_lesson
        WHERE lesson=? AND topic=-1 AND `+active+`
        AND NOT EXISTS (SELECT 1 FROM buddy_museum WHERE owner=? AND answer IS NULL AND until>unixepoch())
        AND (SELECT count(*) FROM buddy_museum WHERE owner=? AND until>unixepoch()-3600)<?
        AND (SELECT count(*) FROM buddy_museum WHERE answer IS NULL AND until>unixepoch())<32`+limit,id,owner,key,msg,lesson,owner,owner,preview?10:60).run();
      return reply({ok:!!r.meta.changes},r.meta.changes?200:429);
    }
    if(action==='replyMuseum'){
      const r=await q('UPDATE buddy_museum SET answer=?,msg=NULL WHERE lesson=? AND id=? AND until>unixepoch() AND answer IS NULL AND EXISTS(SELECT 1 FROM buddy_lesson WHERE topic=-1 AND lesson=? AND '+active+')',msg,lesson,id,lesson).run();
      return reply({ok:!!r.meta.changes},r.meta.changes?200:409);
    }
    return reply({},400);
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

function publicKey(key){
  return typeof key==='string'&&/^B[A-Za-z0-9+/]{86}=$/.test(key);
}
