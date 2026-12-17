import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../teacher/ollama.js',import.meta.url),'utf8')
  .replace(/import .*? from .*?;\n/,'');
const {inspectPhoto}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAK+a/1sAAAAASUVORK5CYII=';
let requests=[];
const local={capabilities:['vision'],details:{parameter_size:'4.3B'},model_info:{local:true}};
let show=local;
let generated={done:true,response:JSON.stringify({visible:'A board and red wire are visible.',unclear:'The destination pin cannot be read.'})};
globalThis.fetch=async (url,opts)=>{
  assert.match(url,/^http:\/\/127\.0\.0\.1:11434\/api\/(show|generate)$/);
  assert.equal(opts.credentials,'omit');assert.equal(opts.redirect,'error');
  requests.push(JSON.parse(opts.body));
  return {ok:true,json:async()=>url.endsWith('/show')?show:generated};
};
const signal=new AbortController().signal;
for(const bad of ['https://example.org/photo.png','data:image/svg+xml;base64,AA==','data:image/png;base64,AAAA!']){
  await assert.rejects(inspectPhoto(bad,signal),/local JPG/);
}
assert.equal(requests.length,0);
for(const disallowed of [{...local,remote_host:'https://somewhere.invalid'},{...local,capabilities:['completion']}]) {
  show=disallowed;requests=[];await assert.rejects(inspectPhoto(png,signal),/local vision/);
  assert.deepEqual(requests,[{model:'gemma3:4b'}]);
}
show=local;requests=[];
assert.equal((await inspectPhoto(png,signal)).visible,'A board and red wire are visible.');
assert.deepEqual(requests[0],{model:'gemma3:4b'});
assert.deepEqual(requests[1].images,[png.split(',')[1]]);
assert.equal(requests[1].model,'gemma3:4b');
generated={done:true,done_reason:'length',response:'{}'};
await assert.rejects(inspectPhoto(png,signal),/Incomplete/);
console.log('Passed opt-in request boundary, local vision model check, selected attachment only, unsupported inputs and incomplete response.');
