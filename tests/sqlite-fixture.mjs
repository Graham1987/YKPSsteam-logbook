// In-memory Cloudflare D1-shaped adapter for tests only; never opens production data.
import {DatabaseSync} from 'node:sqlite';
export function makeDB(){
  const raw=new DatabaseSync(':memory:');
  raw.exec('PRAGMA foreign_keys=ON');
  const db={
    prepare(sql){
      const stmt=()=>raw.prepare(sql);
      const bind=(...args)=>({
        bind,
        async first(){return stmt().get(...args)??null;},
        async all(){return {results:stmt().all(...args)};},
        run(){return {meta:stmt().run(...args)};}
      });
      return bind();
    },
    async batch(list){
      raw.exec('BEGIN');
      try{
        const data=[];
        // Run statements synchronously in this fixture to model atomic D1 batches.
        for(const s of list)data.push(s.run());
        raw.exec('COMMIT');return data;
      }catch(e){raw.exec('ROLLBACK');throw e;}
    }
  };
  return {db,raw};
}
