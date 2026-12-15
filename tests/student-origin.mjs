import assert from 'node:assert/strict';
import {studentOrigin} from '../cloudflare/student-origin.js';
const student='https://ykps-steam.netlify.app';
const base='https://ykps-steam-logbook-dev.pages.dev';
async function test(origin,path,method,expected,preflight=false){
  const headers={Origin:origin,'Access-Control-Request-Method':method};
  const request=new Request(base+'/api/'+path,{headers,method:preflight?'OPTIONS':method});
  const res=await studentOrigin({request},path==='portfolio'?['GET','PUT','HEAD']:['POST'],()=>new Response('ok'));
  assert.equal(res.status,expected);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),expected===403||origin===base?null:student);
}
for(const method of ['HEAD','GET','PUT']){
  await test(student,'portfolio',method,204,true);
  await test(student,'portfolio',method,200);
  await test('https://unrelated.netlify.app','portfolio',method,403);
}
await test(student,'submissions','POST',200);
await test(student,'submissions','POST',204,true);
await test(student,'submissions','GET',403);
await test(student,'submissions?connect','POST',403);
await test(student,'submissions?verify','GET',403);
await test(base,'submissions?verify','GET',200);
console.log('Student origin restrictions passed');
