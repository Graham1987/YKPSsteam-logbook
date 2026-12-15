import assert from 'node:assert/strict';
import {suggest,cited,supported,transcribe} from '../teacher/local.js';
const row={code:'7.S.2A',name:'Science',desc:'Explain',a:'Explains the concept'};
const evidence=[{label:'Page 1',text:'I used two coils and measured 15 volts.'}];
let returned,closed=0;
globalThis.LanguageModel={create:async()=>({
  prompt:async()=>returned,destroy(){closed++;}
})};
const signal=new AbortController().signal;
const response={quote:'two coils',reason:'The recorded measurement describes the coil test.',grade:'B'};
const valid=async obj=>{
  returned=JSON.stringify(obj);
  return suggest(row,evidence,'',signal);
};
const good=await valid(response);
assert(supported(good,evidence));
for(const bad of [{quote:'three coils'},{quote:''},{reason:''},{reason:'two coils'},{grade:'Z'},{grade:'CHECK'},{reason:' '},{quote:'[unclear]'}]){
  assert(!supported(await valid({...response,...bad}),evidence));
}
assert(!cited({...good,source:'Page 2'},evidence));
assert(!supported(good,[]));
assert(!supported(good,[{label:'Page 1',text:'Revised transcript'}]));
assert.equal(closed,9);
console.log('Simulated model responses passed citation, grade and missing-reason checks');
