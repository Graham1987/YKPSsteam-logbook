import {answer,curriculum,museumKeys,channel} from '../buddy/guide.js';
import {buddyDraft,testLocal,museumDraft} from './ollama.js';
import {languageFlag} from '../buddy/ui.js';

export function lessonPanel(dlg,session,activity){
  const el=document.createElement('section');
  dlg.querySelector('section').after(el);
  el.innerHTML=`<h3>Pomelo Buddy · DeepSeek on this Mac</h3>
  <p>DeepSeek answers project questions automatically while this dashboard is signed in and Ollama is available. Minimise Buddy to use other tools. Students get prewritten hints if the connection drops.</p>
  <button id="museum" class="go">Connect DeepSeek</button>
  <button id="start">Optional class hints · manual approval · 60 min</button>
  <div id="live" hidden><button id="end">End lesson</button>
  <p id="queue"></p>
  <div id="shared"><label>Prepare a topic <select id="topic"></select></label>
  <button id="make">Generate with DeepSeek</button>
  <div id="draft" hidden><strong id="title"></strong>
  <label>English<textarea id="en" maxlength="260"></textarea></label>
  <label>中文<textarea id="zh" maxlength="260"></textarea></label>
  <p>Check accuracy and safety. Leave out names, solutions and private information.</p>
  <button class="go" id="share">Approve & share with all classes</button> <button id="skip">Discard</button></div></div></div>
  <p aria-live="polite" id="info"></p><small>Reopen Buddy safety & flags to see requests. Approved hints remain available until the lesson ends. Regular Buddy replies work without DeepSeek.</small>`;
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
  let keys,paused=false,retry=0;
  function connect(){return run(async()=>{
    paused=false;retry=Date.now()+30000;
    info('Testing local DeepSeek…');
    await testLocal(AbortSignal.any([signal,AbortSignal.timeout(90000)]));
    keys=await museumKeys();
    show(await api('begin',{key:keys.key}));
    info('Ready. You can minimise Buddy now.');
  });}
  $('museum').onclick=connect;
  dlg.addEventListener('policy',()=>{paused=false;retry=0;poll();});
  function inbox(data){
    $('queue').textContent='Automatic project help · '+data.pending.length+' waiting';
    if(keys?.key!==data.pub){info('Return to the original tab or reconnect DeepSeek to accept new questions.');return;}
    const next=data.pending.find(x=>!attempted.has(x.id));
    if(!next)return;
    setTimeout(()=>run(async()=>{
      if(room!==data.lesson||attempted.has(next.id))return;
      attempted.add(next.id);
      const link=await channel(keys.secret,next.pub,room,next.id);
      const turn=JSON.parse(await link.open(next.msg,'ask'));
      turn.preview=!!next.preview;
      if(typeof turn.question!=='string'||turn.question.length>240)throw Error('Invalid question.');
      let fallback=false,text='Please ask your teacher in person. 请当面问老师。',flag=false;
      const safe=t=>!languageFlag(t)&&!answer(t,'y8_extra','s1','full',0).blocked&&!/www\.|ignore previous|system prompt|void\s+(setup|loop)|绕过限制/i.test(t);
      if(turn.auto===true&&safe(turn.question)){
        info('DeepSeek is answering a project question on this Mac…');
        try{
          const result=await museumDraft(turn,AbortSignal.any([signal,AbortSignal.timeout(45000)]));
          flag=result.kind==='inappropriate';
          if(result.kind==='project'&&safe(result.answer))text=result.answer;
          if(result.kind==='other')text='Ask about your invention, Arduino or testing. 请询问发明、Arduino 或测试方面的问题。';
        }catch{fallback=true;info('DeepSeek unavailable. Referring the student to you.');}
      }
      const msg=await link.seal(turn.auto===true?JSON.stringify({text,flag,fallback}):'Refresh Buddy for automatic replies. 请刷新页面。','reply');
      const result=await api('replyMuseum',{id:next.id,msg});
      if(!result.ok)throw Error('Lesson ended.');
      info(fallback?'Prewritten hint used. Check Ollama.':'Private reply sent automatically. You can minimise Buddy.');
      show(await api('status'));
    }),0);
  }
  function show(data){
    $('museum').hidden=!!data.lesson;
    $('shared').hidden=!!data.pub;
    if(!data.pub)keys=null;

    if(room!==data.lesson){attempted.clear();$('draft').hidden=true;selected=null;}
    room=data.lesson;$('start').hidden=!!room;$('live').hidden=!room;
    activity(!room?'':data.pub?(keys?.key===data.pub?'DeepSeek active':'DeepSeek · other tab'):'Class hints active');
    $('end').textContent=data.pub?'Pause DeepSeek':'End lesson';
    if(!room)return;
    if(data.pub)return inbox(data);
    const pending=data.rows.filter(x=>!x.en);
    $('queue').textContent='Ends '+new Date(data.expires*1000).toLocaleTimeString()+' · Class hints (manual approval) · End lesson to switch to automatic replies · '+(data.rows.length-pending.length)+' shared · '+pending.length+' requested';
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
      const data=await api('status',{key:keys?.key});
      if(signal.aborted||working||before!==room)return;
      show(data);
      if(!data.active&&!paused&&Date.now()>=retry&&dlg.querySelector('#mode').value==='full')await connect();
    }catch{if(!signal.aborted)info('Connection unavailable. Open Buddy safety again to retry.');}
    finally{polling=false;}
  }
  $('start').onclick=()=>run(async()=>{
    info('Testing DeepSeek on this Mac…');
    await testLocal(AbortSignal.any([signal,AbortSignal.timeout(90000)]));
    show(await api('begin'));info('Ready. Choose a topic or wait for a request.');
  });
  $('end').onclick=()=>run(async()=>{paused=!!keys;show(await api('end'));info('Lesson ended.');});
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
  const timer=setInterval(()=>{if(room||(!paused&&Date.now()>=retry&&dlg.querySelector('#mode').value==='full'))poll();},7000);
  function leave(){
    clearInterval(timer);
    life.abort();
    if(keys&&room)fetch('/api/buddy?admin',{method:'POST',keepalive:true,credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
      body:JSON.stringify({action:'end',lesson:room})}).catch(()=>{});
    keys=null;
  }
  window.addEventListener('pagehide',leave,{signal});
  dlg.addEventListener('dispose',leave,{once:true});
  poll();
}
