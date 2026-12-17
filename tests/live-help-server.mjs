// Local-only browser fixture with isolated in-memory Cloudflare APIs and Netlify student build.
import {createServer} from 'node:http';
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,extname,sep} from 'node:path';
import {createHash} from 'node:crypto';
import {makeDB} from './sqlite-fixture.mjs';
import {onRequest as buddy} from '../functions/api/buddy.js';
import {onRequest as portfolio} from '../functions/api/portfolio.js';
import {onRequest as submissions} from '../functions/api/submissions.js';
const teacher='http://localhost:8797',student='http://localhost:8798';
const root=fileURLToPath(new URL('../',import.meta.url)),studentRoot=resolve(process.argv[2]||'/tmp/logbook-help-student');
const {raw,db}=makeDB();
const env={DB:db,PORTFOLIO_SYNC:'enabled',LIVE_HELP_CHAT:'enabled',TEACHER_RECOVERY_CODE:'local-test-only-xxxxxxxxxxxxxxxxxxxxxxxxxxxx'};
raw.exec(readFileSync(resolve(root,'cloudflare/migrations/0002_portfolios.sql'),'utf8'));
raw.exec('CREATE TABLE inbox_devices(device TEXT PRIMARY KEY,expires INTEGER NOT NULL);CREATE TABLE inbox_messages(seq INTEGER PRIMARY KEY,receipt TEXT,received TEXT,size INTEGER,digest TEXT);');
const teacherToken='a'.repeat(64);
raw.prepare('INSERT INTO inbox_devices VALUES (?,unixepoch()+86400)').run(createHash('sha256').update(teacherToken+':'+env.TEACHER_RECOVERY_CODE).digest('hex'));
const mime={'.html':'text/html','.js':'text/javascript','.png':'image/png','.webp':'image/webp','.mjs':'text/javascript','.json':'application/json','.onnx':'application/octet-stream'};
const apis={'/api/buddy':buddy,'/api/portfolio':portfolio,'/api/submissions':submissions};
for(const address of [teacher,student]){
  createServer(async (req,res)=>{
    try{
      const url=new URL(req.url,address);
      if(address===teacher&&apis[url.pathname]){
        const chunks=[];for await(const b of req)chunks.push(b);
        // CORS fixture maps the test student's loopback port to the single configured origin.
        const headers={...req.headers},mapped=headers.origin===student;
        if(mapped)headers.origin='https://ykps-steam.netlify.app';
        const request=new Request(url,{method:req.method,headers,body:['GET','HEAD','OPTIONS'].includes(req.method)?undefined:Buffer.concat(chunks)});
        let response;
        if(url.pathname==='/api/submissions'&&url.search==='?connect'&&headers.authorization==='Bearer '+env.TEACHER_RECOVERY_CODE){
          response=Response.json({token:teacherToken});
        }else response=await apis[url.pathname]({env,request});
        const rh=Object.fromEntries(response.headers.entries());
        if(mapped&&rh['access-control-allow-origin'])rh['access-control-allow-origin']=student;
        res.writeHead(response.status,rh);
        return res.end(Buffer.from(await response.arrayBuffer()));
      }
      const dir=address===teacher?resolve(root):studentRoot;
      const location=resolve(dir,'.'+(url.pathname==='/'?'/index.html':url.pathname));
      if(!location.startsWith(dir+sep)){res.writeHead(403);return res.end();}
      const content=readFileSync(location);
      res.writeHead(200,{'Content-Type':mime[extname(location)]||'text/plain','Cache-Control':'no-store'});
      return res.end(content);
    }catch(e){if(!res.headersSent)res.writeHead(404);res.end();}
  }).listen(Number(new URL(address).port));
}
