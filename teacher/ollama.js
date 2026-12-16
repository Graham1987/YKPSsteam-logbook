// Fixed local endpoint and model. Never accept a URL or model from a portfolio.
const model='deepseek-r1:8b';
const key='ykps.teacher.localDeepSeek.v1';
export function enabled(){
  try{return localStorage.getItem(key)===model;}catch{return false;}
}
export function choose(on){
  if(on)localStorage.setItem(key,model);
  else localStorage.removeItem(key);
}
async function post(path,data,signal){
  const res=await fetch('http://127.0.0.1:11434/api/'+path,{
    method:'POST',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',
    headers:{'Content-Type':'application/json'},body:JSON.stringify({model,...data}),signal
  });
  if(!res.ok)throw Error(res.status===404?'Install deepseek-r1:8b in Ollama.':'Check Ollama and the allowed teacher site.');
  return res.json();
}
async function verify(signal){
  const info=await post('show',{},signal);
  if(info.remote_model||info.remote_host||!info.details?.parameter_size||!info.model_info)
    throw Error('A local DeepSeek R1 8B installation is required.');
}
async function generate(prompt,format,signal){
  if(new TextEncoder().encode(prompt).length>15300)throw new DOMException('Review by section','QuotaExceededError');
  const result=await post('generate',{prompt,format,stream:false,think:false,
    options:{temperature:0,num_ctx:16384,num_predict:640}},signal);
  if(result.done!==true||result.done_reason==='length'||typeof result.response!=='string')
    throw Error('Incomplete local response');
  return result.response;
}
export async function testLocal(signal){
  await verify(signal);
  const text=await generate('Return JSON with status equal to ready.',{type:'object',properties:{status:{type:'string',enum:['ready']}},required:['status']},signal);
  if(JSON.parse(text).status!=='ready')throw Error('Local model did not pass the test.');
}
export function localSession(report=()=>{}){
  let verified=false;
  return {close(){},async run(signal,task){
    if(!verified){
      report('Connecting to local DeepSeek');
      await verify(signal);verified=true;
    }
    return task({prompt:(text,{responseConstraint})=>generate(text,responseConstraint,signal)},false,
      stage=>report(stage==='Checking the rubric evidence'?'DeepSeek · checking the rubric evidence':'DeepSeek · generating feedback locally'));
  }};
}

export async function buddyDraft(topic,signal){
  await verify(signal);
  const format={type:'object',properties:{en:{type:'string'},zh:{type:'string'}},required:['en','zh']};
  const prompt=['You are Pomelo Buddy, a bilingual STEAM tutor for ages 11–14.',
    'Ask one short follow-up question that helps a student think further after reading this hint. Focus on prediction, reasoning or observation.',
    'No solutions, code, instructions for handling equipment, personal details, links or grades. Return JSON en and zh with the same question in English and simplified Chinese. Maximum 180 characters each.',
    topic.title,topic.tip].join('\n');
  const result=JSON.parse(await generate(prompt,format,signal));
  if(![result.en,result.zh].every(t=>typeof t==='string'&&t.trim()&&t.length<=260)||!/[一-龥]/.test(result.zh))throw Error('Try generating again.');
  return result;
}
