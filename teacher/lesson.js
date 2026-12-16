import {curriculum} from '../buddy/guide.js';
import {buddyDraft,testLocal} from './ollama.js';
import {languageFlag} from '../buddy/ui.js';

export function lessonPanel(dlg,session){
  const el=document.createElement('section');
  dlg.querySelector('section').after(el);
  el.innerHTML=`<h3>Pomelo Buddy · DeepSeek on this Mac</h3>
  <p>One hour · All classes in project mode. Buddy sends a topic number when students request a follow-up. DeepSeek drafts a bilingual question automatically. Only approved hints are shared. Saving lesson settings ends the session.</p>
  <button id="start" class="go">Start 60-minute lesson</button>
  <div id="live" hidden><button id="end">End lesson</button>
  <p id="queue"></p><label>Prepare a topic <select id="topic"></select></label>
  <button id="make">Generate with DeepSeek</button>
  <div id="draft" hidden><strong id="title"></strong>
  <label>English<textarea id="en" maxlength="260"></textarea></label>
  <label>中文<textarea id="zh" maxlength="260"></textarea></label>
  <p>Check accuracy and safety. Leave out names, solutions and private information.</p>
  <button class="go" id="share">Approve & share with all classes</button> <button id="skip">Discard</button></div></div>
  <p aria-live="polite" id="info"></p><small>Keep this window open to see new requests. Approved hints remain available until the lesson ends. Regular Buddy replies work without DeepSeek.</small>`;
  const $=id=>el.querySelector('#'+id);
  for(const t of curriculum)$('topic').add(new Option(t.title,t.id));
  const life=new AbortController(),signal=AbortSignal.any([session.abort.signal,life.signal]);
  let room,working=false,selected;
  const attempted=new Set();
  const info=s=>$('info').textContent=s;
  async function api(action,data={}){
    const r=await fetch('/api/buddy?admin',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+session.token},
      body:JSON.stringify({action,lesson:room,...data}),signal:AbortSignal.any([signal,AbortSignal.timeout(10000)]),cache:'no-store',credentials:'omit',redirect:'error'});
    if(!r.ok)throw Error(r.status===409?'Check project mode and reopen Buddy safety.':r.status===422?'Remove links or private details.':'Refresh and check your connection.');
    return r.json();
  }
  function show(data){
    if(room!==data.lesson){attempted.clear();$('draft').hidden=true;selected=null;}
    room=data.lesson;$('start').hidden=!!room;$('live').hidden=!room;
    if(!room)return;
    const pending=data.rows.filter(x=>!x.en);
    $('queue').textContent='Ends '+new Date(data.expires*1000).toLocaleTimeString()+' · '+(data.rows.length-pending.length)+' shared · '+pending.length+' requested';
    for(const opt of $('topic').options){
      const id=Number(opt.value),row=data.rows.find(x=>x.topic===id);
      opt.textContent=(row?(row.en?'✓ Shared · ':'Requested · '):'')+curriculum.find(t=>t.id===id).title;
    }
    const next=pending.find(item=>!attempted.has(item.topic));
    if(next&&$('draft').hidden&&!document.hidden){
      setTimeout(()=>{
        if(!working&&!signal.aborted&&room===data.lesson&&$('draft').hidden){
          $('topic').value=next.topic;$('make').click();
        }
      },0);
    }
    for(const item of pending){
      const t=curriculum.find(x=>x.id===item.topic);
      const b=document.createElement('button');b.textContent='Draft · '+t.title;
      b.onclick=()=>{$('topic').value=t.id;$('make').click();};$('queue').append(b);
    }
  }
  async function run(fn){
    if(working||signal.aborted)return;
    working=true;el.inert=true;
    try{await fn();}catch(e){info(e.message+' Regular hints remain available.');}
    finally{working=false;el.inert=false;}
  }
  let polling=false;
  async function poll(){
    if(polling||working||signal.aborted)return;
    polling=true;
    const before=room;
    try{
      const data=await api('status');
      if(!signal.aborted&&!working&&before===room)show(data);
    }catch{if(!signal.aborted)info('Connection unavailable. Open Buddy safety again to retry.');}
    finally{polling=false;}
  }
  $('start').onclick=()=>run(async()=>{
    info('Testing DeepSeek on this Mac…');
    await testLocal(AbortSignal.any([signal,AbortSignal.timeout(90000)]));
    show(await api('begin'));info('Ready. Choose a topic or wait for a request.');
  });
  $('end').onclick=()=>run(async()=>{show(await api('end'));info('Lesson ended.');});
  $('make').onclick=()=>run(async()=>{
    const t=curriculum.find(x=>x.id===Number($('topic').value));
    if(!$('draft').hidden&&!confirm('Replace the current private draft?'))return;
    attempted.add(t.id);
    info('Generating a question on this Mac…');
    const d=await buddyDraft(t,AbortSignal.any([signal,AbortSignal.timeout(90000)]));
    selected=t;$('title').textContent=t.title;$('en').value=d.en;$('zh').value=d.zh;
    $('draft').hidden=false;info('Private draft. Review both languages.');
  });
  $('share').onclick=()=>run(async()=>{
    const en=$('en').value.trim(),zh=$('zh').value.trim();
    if([en,zh].some(languageFlag))throw Error('Please revise the wording.');
    await api('publish',{topic:selected.id,en,zh});
    $('draft').hidden=true;info('Shared. Students can ask for this topic again.');
    show(await api('status'));
  });
  $('skip').onclick=()=>{$('draft').hidden=true;info('Discarded.');};
  const timer=setInterval(()=>{if(room&&!document.hidden)poll();},7000);
  dlg.addEventListener('close',()=>{clearInterval(timer);life.abort();},{once:true});
  poll();
}
