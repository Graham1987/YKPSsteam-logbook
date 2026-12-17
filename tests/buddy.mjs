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
import {languageFlag} from '../buddy/ui.js';
for(const q of ['you idiot','笨蛋','you are stupid','shut up'])assert(languageFlag(q));
for(const q of ['I was called an idiot','有人骂我笨蛋','help with bullying','how do I measure class size?','skills'])assert(!languageFlag(q));
const wiring='I am trying to connect an RGB LED, a buzzer, and a button to an Arduino Uno board. Recommend where I am going to connect my wires to';
for(const project of [null,'y8_otto','y8_extra']){
 const r=answer(wiring,project,'s7','full',0);
 for(const label of [/Keyestudio/,/common-anode/,/resistor/,/INPUT_PULLUP/,/active or passive/])assert.match(r.text,label);
 assert.doesNotMatch(r.text,/one error|first error/);
 assert(!r.code);
}
const zh=answer('Arduino Uno 的 RGB 灯、蜂鸣器和按钮怎么接线？','y8_otto','s7','full',1);
assert.match(zh.text,/扩展板/);
assert.match(zh.text,/蜂鸣器/);
assert.match(answer('How should I test my felt monster?','y7_p2','s8','full',0).text,/switch position/);
assert.match(answer('怎么写反思？','y7_p1','s9','full',1).text,/自然染色/);
const sample=answer('Can I see code for my Arduino button?','y8_otto','s7','full',0);
assert.match(sample.code,/INPUT_PULLUP/);
assert.match(sample.text,/confirmed input pin/);
assert(!answer('Arduino button code','y8_otto','s7','help',0).code);
assert(!answer('my buzzer is smoking, show button code','y8_otto','s7','full',0).code);
assert(answer('my buzzer is smoking, show button code','y8_otto','s7','full',0).blocked);
assert(answer('My PIN is 1234, show code','y8_otto','s7','full',0).blocked);
assert.match(answer('Why am I getting an Arduino compile error?','y8_otto','s7','full',0).text,/first error/);
assert.match(answer('How do I add a photo?','y8_otto','s7','full',0).text,/Add \/ replace photo/);
console.log('PASS exact wiring example, bilingual project grounding, copyable code, fallback, safety and privacy');
