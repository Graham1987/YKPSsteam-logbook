import {dashboardAnswer,testLocal} from './ollama.js';

const guide=[
  ['Missing submission',/submit|submission|inbox|onedrive|missing|receiv|提交|作品/i,
   'Open Received work and check the teacher inbox. Clear any class or search filters. Ask whether the student got a submission receipt. Cloud saved means a draft was saved. For OneDrive-only files, use Load .html Files in Received work.'],
  ['AI marking',/mark|assess|grade|standard|jumprope|score|review|评估|评分/i,
   'Open Assessment centre → Preliminary grades. Find the submission and choose Review with AI or Resume review. Use View original to verify the quote against the standard before approving a 1–5 score. Add your observations and save privately. Enter grades in JumpRope manually.'],
  ['Student Buddy',/buddy|student chat|museum|flag|student ai|学生|博物馆/i,
   'Open Buddy safety & flags. Choose Project hints & Logbook help and save if changed. Keep Ollama running and the dashboard signed in. Look for DeepSeek active, then reopen student Buddy. Extra Project offers the Museum question. Automatic flags show name and class for cloud-saved projects.'],
  ['Help queue',/queue|waiting|help request|排队|求助/i,
   'Expand Help queue below Teacher workspace. Requests appear oldest first and refresh every 10 seconds. Click Done after helping a student. Students request help inside Buddy from a cloud-saved project. Requests expire after an hour.'],
  ['Paper scans',/paper|scan|photo|pdf|handwrit|扫描|手写/i,
   'In Preliminary grades, use Start with paper. Add a reference and task, select the correct year and choose New scan review. Check the transcription against the original before using it as evidence. Scans use a separate reader.'],
  ['DeepSeek setup',/deepseek|ollama|offline|connect|slow|stuck|error|连接|卡住/i,
   'Open Ollama on your Mac. Click Test DeepSeek here. If it fails, open Assessment centre → Preliminary grades → Marking AI and follow the Mac setup steps for deepseek-r1:8b. Check local network permission for the teacher site. Save any unfinished review before refreshing.']
];
const facts=guide.map(([label,,text])=>label+' — '+text).join('\n');

export function mountAssistant(session){
  const {signal}=session.abort;
  if(!session.verified||signal.aborted||document.getElementById('teacherAssistant'))return;
  const open=document.createElement('button');
  open.type='button';open.className='btn btn-p';open.id='teacherAssistant';
  open.textContent='Teacher help · 教师助手';
  document.getElementById('buddyAdmin').before(open);
  const host=document.createElement('div');
  document.body.append(host);
  const root=host.attachShadow({mode:'closed'});
  root.innerHTML=`<style>
    *{box-sizing:border-box}aside{position:fixed;z-index:1001;bottom:16px;right:16px;width:min(420px,94vw);max-height:90dvh;display:flex;flex-direction:column;overflow:hidden;background:#f5f8f3;color:#143e32;border:1px solid #bbd3c6;border-radius:20px;box-shadow:0 12px 50px #002c2240;font:15px/1.45 system-ui}
    [hidden]{display:none}header,form,nav{display:flex;align-items:center;gap:7px;padding:12px}header{background:#104735;color:white;border-bottom:4px solid #f6ce44}strong{flex:1;font-size:17px}
    button,input{font:inherit;color:#124734;background:white;border-radius:10px;border:1px solid #bed6c7;padding:8px;min-width:0}button{cursor:pointer;font-weight:600;font-size:14px}button:hover{border-color:#cc9900}button:disabled{opacity:.55}input{flex:1}
    nav{flex-wrap:wrap;padding:10px 0}main{overflow:auto;padding:14px}small{display:block}p{white-space:pre-wrap;overflow-wrap:anywhere;background:white;padding:12px;margin:8px 0;border-radius:12px}p.mine,.go{background:#105c43;color:white}p.mine{margin-left:35px}form{background:white}footer{padding:0 12px 10px;background:white}footer button{border:0}
  </style>
  <aside hidden aria-label="Teacher dashboard help">
    <header><strong>Teacher help · 教师助手</strong><button id="hide">Minimise</button><button id="lock">Lock</button></header>
    <main><small>Dashboard questions only. Typed questions and the last exchange go to Ollama on this Mac. Leave out student details, PINs and passwords. Locking clears this chat.</small>
    <nav><button class="go" id="test">Test DeepSeek</button></nav>
    <div role="log" aria-live="polite"></div></main>
    <form><input required autocomplete="off" maxlength="450" aria-label="Dashboard question" placeholder="What’s stuck?"><button class="go">Ask</button></form>
    <footer><button id="clear">Clear chat</button><button id="stop" hidden>Stop</button></footer>
  </aside>`;
  const $=s=>root.querySelector(s),panel=$('aside'),log=$('[role=log]'),input=$('input');
  let previous='',pending;
  function line(text,mine=false){
    const p=document.createElement('p');
    p.textContent=text;
    if(mine)p.className='mine';
    log.append(p);
    while(log.children.length>16)log.firstChild.remove();
    $('main').scrollTop=$('main').scrollHeight;
    return p;
  }
  for(const [title,,answer] of guide){
    const b=document.createElement('button');b.textContent=title;
    b.onclick=()=>{line(title,true);line('Dashboard guide · '+answer);previous=title+' — '+answer;};
    $('nav').append(b);
  }
  function busy(on){
    $('form button').disabled=$('#test').disabled=on;
    $('#stop').hidden=!on;
  }
  function cancel(){
    if(!pending)return;
    pending.controller.abort();pending.node.textContent='Stopped.';
    pending=null;busy(false);
  }
  function clear(){cancel();previous='';log.replaceChildren();input.value='';}
  async function ask(question,test=false){
    if(signal.aborted||pending)return;
    line(question,true);
    if(!test&&/@|\b\d{4,}\b|(?:password|passcode|pin|recovery code)\s*[:=]/i.test(question)){
      line('Please remove identifying details, codes and long numbers before asking.');return;
    }
    const controller=new AbortController(),node=line(test?'Testing the local model…':'Asking DeepSeek on this Mac…');
    pending={controller,node};busy(true);
    const timeout=AbortSignal.timeout(45000);
    const task=AbortSignal.any([signal,timeout,controller.signal]);
    try{
      const text=test?await testLocal(task):await dashboardAnswer(question,previous,facts,task);
      if(controller.signal.aborted||signal.aborted)return;
      node.textContent=test?'DeepSeek responded on this Mac. Student connections are checked separately in Buddy safety & flags.':'DeepSeek · '+text;
      if(!test)previous=question+' — '+text;
    }catch{
      if(controller.signal.aborted||signal.aborted)return;
      const match=guide.find(([,pattern])=>pattern.test(question));
      node.textContent=(timeout.aborted?'DeepSeek timed out. ':'No usable DeepSeek reply. ')+'Dashboard guide · '+(match?.[2]||'Choose a topic above for built-in guidance or run Test DeepSeek.');
    }finally{
      if(pending?.controller===controller){pending=null;busy(false);$('main').scrollTop=$('main').scrollHeight;}
    }
  }
  open.onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)input.focus();};
  $('#lock').onclick=()=>document.getElementById('bLock').click();
  $('#hide').onclick=()=>{panel.hidden=true;open.focus();};
  panel.onkeydown=e=>{if(e.key==='Escape')$('#hide').click();};
  $('#test').onclick=()=>ask('Test DeepSeek',true);
  $('#stop').onclick=cancel;$('#clear').onclick=clear;
  $('form').onsubmit=e=>{e.preventDefault();const q=input.value.trim();if(q&&!pending){input.value='';ask(q);}};
  signal.addEventListener('abort',()=>{clear();host.remove();open.remove();},{once:true});
}
