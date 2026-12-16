import assert from 'node:assert/strict';
import {projects,hints,questions,answer} from '../buddy/guide.js';
const stages='s1 s2 s3 s4 s5 s6 s7 s8 s9 r_s r_t r_e r_a r_m r_l'.split(' ');
for(const project of Object.keys(projects))for(const stage of stages)for(const l of [0,1]){
 const prompts=hints(project,stage,l);
 assert.equal(prompts.length,5);
 for(const s of prompts)assert(s && !/undefined|[{}]/.test(s));
 for(const mode of ['help','full'])for(const q of questions(l,mode,stage)){
   assert(q && answer(q,project,stage,mode,l).text);
 }
}
const ask=q=>answer(q,'y7_p1','s1','full',0).text;
assert.match(ask('Write my essay'),/your own/);
assert.match(ask('my circuit is smoking and overheating'),/Stop work/);
assert.match(ask('3899'),/private/);
assert.doesNotMatch(ask('math skills'),/respectful/);
console.log(Object.keys(projects).length,'projects covered in both languages');
