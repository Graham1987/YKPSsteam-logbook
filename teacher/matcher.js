// Private semantic retrieval. Text never leaves this module's browser.
import * as ort from './model/ort.wasm.min.mjs';
import {guides} from './guides.js';
ort.env.wasm.numThreads=1;
ort.env.wasm.wasmPaths=new URL('./model/',import.meta.url).href;
let ready;
const referenceCache=new Map();
async function open(){
  const [session,text]=await Promise.all([
    ort.InferenceSession.create(new URL('./model/mini.onnx',import.meta.url).href,{executionProviders:['wasm']}),
    fetch(new URL('./model/vocab.txt',import.meta.url)).then(r=>r.text())
  ]);
  const vocab=new Map(text.split(/\r?\n/).map((v,i)=>[v,i]));
  function encode(sentence){
    const words=sentence.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().match(/[a-z0-9]+|[^\s]/gu)||[];
    const tokens=[101];
    for(const word of words){
      const ids=[];
      for(let start=0;start<word.length;){
        let end=Math.min(word.length,start+100),id;
        while(end>start){
          id=vocab.get((start?'##':'')+word.slice(start,end));
          if(id!==undefined)break;
          end--;
        }
        if(id===undefined){ids.splice(0,ids.length,100);break;}
        ids.push(id);start=end;
      }
      tokens.push(...ids);
      if(tokens.length>=95)break;
    }
    return [...tokens.slice(0,95),102];
  }
  return async sentences=>{
    const rows=sentences.map(encode),width=Math.max(...rows.map(r=>r.length));
    const dims=[rows.length,width],feed={};
    for(const name of session.inputNames){
      const values=new BigInt64Array(width*rows.length);
      rows.forEach((row,i)=>row.forEach((id,j)=>values[i*width+j]=BigInt(name==='input_ids'?id:name==='attention_mask'?1:0)));
      feed[name]=new ort.Tensor('int64',values,dims);
    }
    const outputs=await session.run(feed),out=outputs.last_hidden_state;
    const n=out.dims[2],data=out.data;
    const vectors=rows.map((row,i)=>{
      const vector=new Float32Array(n);
      for(let j=0;j<row.length;j++)for(let k=0;k<n;k++)vector[k]+=data[(i*width+j)*n+k];
      const norm=Math.hypot(...vector)||1;
      return vector.map(x=>x/norm);
    });
    for(const result of Object.values(outputs))result.dispose();
    return vectors;
  };
}
const prompts={
  'S.1A':'Which safety rule did the student apply, and what shows that they followed it independently?',
  'S.1B':'Look for a specific contribution and how the student responded to a teammate.',
  'S.1C':'Check for evidence of independent organisation and cleanup after work.',
  'S.2A':'Does the student explain why the scientific principle changes the result, or only name it?',
  'S.2B':'Check the units, calculation and how the measurement informed the design.',
  'S.3A':'Which design decision meets a user need? Look for the reason behind the choice.',
  'S.3B':'Look for an earlier design, feedback and a specific change between versions.',
  'S.3C':'Does the student identify a difficulty and explain how a proposed change would help?',
  'S.4A':'Check the finish and precision against a photograph or test result.',
  'S.4B':'Find the first failed attempt, a changed strategy and the outcome of the next test.'
};
const examples={
  'S.4B':'My first prototype failed. I tested it again and changed the design to solve the problem.',
  'S.2B':'I measured length and width and calculated area using units.',
  'S.3B':'I sketched the first design and documented prototype changes after user feedback.'
};
const coding='Arduino program code loop function button digitalRead pinMode input output logic variable condition if else debugging code upload test';
function chunks(sources){
  const lists=sources.map(s=>{
    const pieces=[];
    for(const match of s.text.matchAll(/[^.!?。！？\n]+[.!?。！？]?/gu)){
      const quote=match[0].trim();
      if(!quote||/\[unclear\]/i.test(quote))continue;
      for(let i=0;i<quote.length;i+=300){
        const part=quote.slice(i,i+300).trim();
        if(/[\p{L}\p{N}]/u.test(part))pieces.push({quote:part,source:s.label});
      }
    }
    return pieces;
  });
  const sample=[];
  for(let j=0;sample.length<72 && lists.some(list=>j<list.length);j++)
    for(const list of lists)if(list[j]&&sample.length<72)sample.push(list[j]);
  return {sample,limited:lists.reduce((sum,list)=>sum+list.length,0)>sample.length};
}
export async function matchWork(rows,sources,signal){
  const {sample,limited}=chunks(sources),matches={};
  if(!sample.length)return {matches,limited};
  const embed=await (ready??=open().catch(e=>{ready=null;throw e;}));
  async function vectors(texts){
    const result=[];
    for(let i=0;i<texts.length;i+=6){
      signal.throwIfAborted();
      result.push(...await embed(texts.slice(i,i+6)));
      await new Promise(resolve=>setTimeout(resolve,0));
    }
    return result;
  }
  const missing=rows.filter(r=>!referenceCache.has(r.code));
  const refs=await vectors(missing.map(r=>[r.name.split(' · ')[0],examples[r.key]||r.desc,guides[r.code]?.item,r.code==='8.S.2C'?coding:''].join(' ')));
  missing.forEach((r,i)=>referenceCache.set(r.code,refs[i]));
  const evidence=await vectors(sample.map(s=>s.quote));
  for(const r of rows){
    const ref=referenceCache.get(r.code);
    let best=.31;
    for(const [i,v] of evidence.entries()){
      const score=v.reduce((sum,x,k)=>sum+x*ref[k],0);
      if(score>best){
        best=score;
        matches[r.code]={...sample[i],score,question:prompts[r.key]||(r.code==='8.S.2C'?
          'Trace what the code does. Check which parts the student wrote or modified and how they tested them.':
          'Check the order of the steps and how the student explains the pattern or algorithm.')};
      }
    }
  }
  return {matches,limited};
}
