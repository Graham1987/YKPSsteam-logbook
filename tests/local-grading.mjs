import assert from 'node:assert/strict';
import {suggest,cited,supported,transcribe} from '../teacher/local.js';
const row={code:'7.ST.TSE.1',name:'Science',desc:'Explain',a:'Explains the concept'};
const evidence=[{label:'Page 1',text:'I used two coils and measured 15 volts.'}];
let returned,closed=0;
globalThis.LanguageModel={create:async()=>({
  prompt:async()=>returned,destroy(){closed++;}
})};
const signal=new AbortController().signal;
const response={gap:'No explanation connecting the measurement to theory.',quote:'two coils',reason:'The recorded measurement describes the coil test.',grade:'4'};
const valid=async obj=>{
  returned=JSON.stringify(obj);
  return suggest(row,evidence,'',signal);
};
const good=await valid(response);
assert(supported(good,evidence));
for(const bad of [{gap:''},{gap:response.reason},{quote:'three coils'},{quote:''},{reason:''},{reason:'two coils'},{grade:'Z'},{grade:'CHECK'},{reason:' '},{quote:'[unclear]'}]){
  assert(!supported(await valid({...response,...bad}),evidence));
}
assert(!cited({...good,source:'Page 2'},evidence));
assert(!supported(good,[]));
assert(!supported(good,[{label:'Page 1',text:'Revised transcript'}]));
assert.equal(closed,12);
for(const grade of ['A','0.0','5.1','3.85','3.8','0','6','',null])assert(!supported({...good,grade},evidence));
for(const grade of ['1','2','3','4','5'])assert(supported({...good,grade},evidence));
console.log('Simulated model responses passed citation, grade and missing-reason checks');
const {nextLevel,readyToApprove}=await import('../teacher/local.js');
for(const grade of ['1','2','3','4']){
  assert(!readyToApprove({...response,grade,gap:''}));
  assert(readyToApprove({...response,grade}));
  const scale={d:'one',c:'two',b:'three',a:'four',as:'five'};
  assert(nextLevel(scale,grade).endsWith(['two','three','four','five'][+grade-1]));
}
assert.equal(nextLevel(row,'5'),'');
for(const quote of ['V=IR','限流','6Ω','电阻限制电流']){
 const src=[{label:'Evidence',text:quote}];
 returned=JSON.stringify({...response,quote});
 assert(supported(await suggest(row,src,'',signal),src));
}
returned=JSON.stringify({...response,grade:'CHECK',quote:'I used an LED.'});
assert.equal((await suggest(row,[{label:'Brief',text:'I used an LED.'}],'',signal)).grade,'');
assert(!supported({...good,quote:'I'},evidence));
console.log('Short citations, no-score response and next-level checks passed');

// Script separate responses to exercise the decision rule without a live model.
for(const year of [7,8]){
 const design={code:year+'.S.3A',key:'S.3A',name:'Design',desc:'Design for user needs',a:'Original design',as:'Iterates on feedback'};
 const proof=[{label:'Design',text:'用户说小字难读，我改用凸起的大字，复测时全班都能读出。'}];
 for(const [first,second,expected] of [['3',null,'3'],['4','3','3'],['4','4','4'],['5','4','4'],['5','5','5'],['5','CHECK',''],['4','fake','']]){
   let calls=0;
   const batch={run:async(s,task)=>task({prompt:async prompt=>{
     assert.equal(prompt.includes('SECOND EVIDENCE CHECK'),calls===1);
     assert(prompt.includes('Level 4 (A) means solid understanding and application'));
     assert(prompt.includes('level 5 (A*) for exceptional mastery'));
     const grade=calls++?second:first;
     return JSON.stringify({grade:grade==='fake'?'4':grade,quote:grade==='fake'?'invented':proof[0].text,
       reason:'The designer enlarged and raised the lettering after a readability complaint.',gap:grade==='5'?'':'Compare the two lettering designs under low light.'});
   }})};
   const answer=await suggest(design,proof,'',signal,batch);
   assert.equal(answer.grade,expected);
   assert.equal(calls,second?2:1);
 }
}
console.log('Both years passed simulated exceptional mastery checks');
for(const year of [7,8]){
 const design={code:year+'.S.3A',key:'S.3A',name:'Creative Ideas'};
 for(const [text,expected] of [
  ['I sketched two designs and chose a blue spiral because my user wanted a pattern that was easy to recognise.','3'],
  ['I picked a stripe because my client liked simple patterns.','3'],
  ['我选择了绿色圆形，因为用户喜欢简单的图案。','3'],
  ['I chose a spiral because my user wanted a visible grip. Unlike stripes, its raised centre guides fingers to the switch.','4'],
  ['我选用了凸起的圆形，因为用户需要触摸定位，方便盲人找到按钮。','4']]){
   const batch={run:(signal,fn)=>fn({prompt:async()=>JSON.stringify({...response,quote:text})})};
   const item=await suggest(design,[{label:'Design',text}],'',signal,batch);
   assert.equal(item.grade,expected);
   assert.equal(item.quote,text);
 }
}
console.log('Design preference and application cases passed')
