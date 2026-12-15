import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const html=readFileSync('index.html','utf8');
const fn=runInNewContext(html.slice(html.indexOf('  function portfolioFilename'),html.indexOf('  function dl('))+'\nportfolioFilename',{
  stg:new Map(),getPortfolioKey:(...args)=>args.join('::'),isExtra:id=>id.endsWith('_extra')
});
const date=Date.parse('2026-12-15T06:48:00Z');
const student={cls:'7.11',prj:'y8_otto',stu:'John Smith'};
assert.equal(fn(student,'pdf',date),'7.11_Arduino-Fundamentals_John-Smith_2026-12-15_14-48-00_v001.pdf');
assert.equal(fn(student,'html',date),'7.11_Arduino-Fundamentals_John-Smith_2026-12-15_14-48-01_v002.html');
assert.equal(fn({cls:'7B',stu:'林小星',prj:'y8_p4'},'json',date+36000000),'7B_Smart-Home_林小星_2026-12-16_00-48-00_v001.json');
assert.equal(fn({...student,prj:'y7_extra',extra:{title:'风 / Power'}},'html',date),'7.11_风-Power_John-Smith_2026-12-15_14-48-00_v001.html');
console.log('Names, units, extensions, Shanghai rollover and repeat versions passed');
