import {mountLiveHelp} from './live-help.js?v=1';
import {previews,projects,museumKeys,channel,answer,hints,questions,curriculum} from './guide.js?v=projectHints1';
// A narrow classroom-language check. Asking for help is not misconduct.
export function languageFlag(raw){
 const s=raw.normalize('NFKC').toLowerCase().replace(/[\u200b-\u200d\ufeff]/g,'');
 if(/\b(bull\w*|called|said|told|reported|report|help|harass\w*|hurt|fire|smoke|bleeding|injured|unsafe|danger|kill|abuse|suicid\w*|myself|my life|want to die|means?|meaning)\b|着火|流血|受伤|欺负|霸凌|骂我|有人|求助|举报|自杀|自残|不想活|什么意思|他说|她说/.test(s))return false;
 return /\b(f[u*]ck(ing|er|ed|ers|s)?|sh[i*]t(ty)?|bullshit|bitch(es)?|assholes?|dickhead|motherfucker|bastard|idiots?|moron|shut up|you( are|['’]re)? (so )?(stupid|dumb))\b|傻[逼比屄]|笨蛋|混蛋|他妈的|操你妈|去死|白痴/.test(s);
}
const style=`
:host{font:15px/1.45 system-ui;color:#143f32}
*{box-sizing:border-box}
button,input,textarea,select{font:inherit;color:inherit;padding:9px 12px;border:1px solid #b8d1be;border-radius:13px;background:white;max-width:100%}
button{font-weight:600;cursor:pointer}button:hover{border-color:#398455;background:#f5faef}button:disabled{opacity:.55;cursor:default}
.open{position:fixed;bottom:calc(76px + env(safe-area-inset-bottom));right:16px;z-index:180;display:flex;align-items:center;gap:9px;background:#124832;color:white;border:2px solid #fbd744;padding:5px 14px 5px 6px;border-radius:34px;box-shadow:0 4px 16px #052c2133}
.open:hover,.go,.go:hover{background:#126041;color:white}
img{width:48px;height:48px;object-fit:contain}
dialog{color:inherit;background:#f6f8ef;padding:0;border:0;border-radius:20px;width:min(430px,96vw);max-width:96vw;max-height:94dvh;box-shadow:0 18px 70px #00241442;margin:auto 2vw 2vh auto}
dialog::backdrop{background:#072e223b}
dialog[open]{display:flex;flex-direction:column}
header,.row,form{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
header{background:#104732;color:white;border-bottom:4px solid #ffda45;padding:12px;flex-wrap:nowrap}
header strong{font-size:18px;flex:1}header button{background:transparent;color:white;padding:7px 9px}header button:hover{color:#173a29}
small{display:block;font-size:13px;font-weight:400}main{padding:15px;overflow:auto}p{margin:7px 0 10px}h3{font-size:16px;margin:0 0 8px}
.card,.reply,.ask{border-radius:15px;padding:13px;background:white;border:1px solid #d2e3d6;overflow-wrap:anywhere;margin-bottom:10px}
.ask{background:#15573d;color:white;margin-left:32px}.reply{margin-right:12px}
.reply-text{white-space:pre-wrap}.snippet{margin-top:9px}.snippet pre{overflow:auto;white-space:pre;font:13px/1.45 ui-monospace,monospace;background:#eef4ed;color:#193d30;padding:10px;border-radius:8px;margin:5px 0 7px}.snippet button{font-size:13px;padding:5px 9px}.snippet small{margin-top:4px}
.chips button{padding:7px 10px;font-size:14px}.chips{margin:9px 0}
form,footer{padding:10px 14px;background:white}
form{border-top:1px solid #d5e3d7}form input{flex:1;min-width:100px}
footer{padding-top:0}footer button{border:0;padding:4px 0;color:#805016;font-size:14px}
textarea,select{display:block;width:100%;margin:7px 0}
[hidden]{display:none!important}
@media(max-width:650px){.open span{display:none}.open{right:12px;bottom:calc(72px + env(safe-area-inset-bottom));padding:3px}.open img{width:40px;height:40px}input{font-size:16px}}
`;
const mascot=new URL('./pomelo.webp',import.meta.url).href;
const icon='<img alt="" src="'+mascot+'">';
export const reasons={bullying:['Bullying or offensive language','欺凌或不当言语'],unsafe:['Unsafe question or activity','不安全的问题或活动'],privacy:['Personal information','个人信息'],incorrect:['Incorrect guidance','提示有误'],other:['Another concern','其他问题']};
export function setup({endpoint,context,auth}){
 const host=document.createElement('div');host.id='steamBuddy';document.body.append(host);
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='<style>'+style+'</style><button class="open" aria-label="STEAM Buddy · 创客小助手">'+icon+'<span>STEAM Buddy<small>创客小助手</small></span></button><dialog aria-label="STEAM Buddy"><header>'+icon+'<strong>STEAM Buddy<small>创客小助手 · Pomelo</small></strong><button id="lang"></button><button id="close" aria-label="Close / 关闭">✕</button></header><main></main><form><input autocomplete="off" maxlength="240" required><button class="go"></button></form><footer></footer></dialog>';
 const $=s=>root.querySelector(s),open=$('.open'),box=$('dialog'),main=$('main'),form=$('form'),field=$('input'),foot=$('footer');
 const add=(el,tag,value,cls)=>{const n=document.createElement(tag);n.textContent=value;if(cls)n.className=cls;el.append(n);return n;};
 const button=(el,text,fn,cls)=>{const b=add(el,'button',text,cls);b.type='button';b.onclick=fn;return b;};
 const guestKey='Preview '+Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('');
 let museumChoice=null,l=0,setting,session=0,reporting=false,topic,interval;
 const t=(en,zh)=>l?zh:en;
 const reset=()=>{museumChoice=null;session++;clearInterval(interval);field.value='';main.replaceChildren();foot.replaceChildren();setting=null;reporting=false;};
 const close=()=>{box.close();reset();};
 $('#close').onclick=close;
 box.oncancel=e=>{e.preventDefault();close();};
 function update(){
   const c=context();
   open.hidden=!c.show;
   if(box.open&&(!c.show||c.key!==topic))close();
 }
 document.addEventListener('buddy-context',update);
 window.addEventListener('pagehide',close);
 update();
 const options={credentials:'omit',cache:'no-store',redirect:'error'};
 async function check(id){
   let next;
   try{
     const r=await fetch(endpoint,{...options,signal:AbortSignal.timeout(6000)});
     if(!r.ok)throw Error();
     next=await r.json();
     if(!['full','help','off'].includes(next.mode))throw Error();
   }catch{next={mode:setting?.mode||'help',reports:0,offline:true};}
   if(session!==id||!box.open)return;
   if(setting?.museum?.lesson===next.museum?.lesson&&setting?.ai===next.ai&&setting?.liveHelp===next.liveHelp&&setting?.mode===next.mode&&setting?.reports===next.reports&&setting?.offline===next.offline&&setting?.checking===next.checking)return;
   const keepOpeningChat=setting?.checking===true&&next.mode!=='off';
   setting=next;
   // Keep initial on-device Logbook help; never submit it retroactively.
   render({keepOpeningChat});
 }
 open.onclick=()=>{
   reset();l=Number(document.body.classList.contains('lang-zh'));topic=context().key;
   box.showModal();
   setting={mode:'help',reports:0,offline:true,checking:true};
   render();
   const id=session;check(id);
   interval=setInterval(()=>{if(!document.hidden)check(id);},60000);
 };
 document.addEventListener('visibilitychange',()=>{if(box.open&&!document.hidden)check(session);});
 $('#lang').onclick=()=>{l=1-l;if(setting)render();};
 function render({keepOpeningChat=false}={}){
   const openingLog=keepOpeningChat?main.querySelector('[data-buddy-log]'):null;
   reporting=false;if(!keepOpeningChat)field.value='';main.replaceChildren();foot.replaceChildren();
   $('#lang').textContent=l?'EN':'中文';
   const {project:unlocked,stage}=context(),full=setting.mode==='full';
   const preview=!unlocked&&full;
   const selected=document.getElementById('sPrj')?.value;
   const project=unlocked||(preview&&Object.hasOwn(previews,selected)?selected:null);
   form.hidden=setting.mode==='off';
   if(unlocked&&!form.hidden&&!setting.offline&&setting.liveHelp){
     mountLiveHelp({parent:foot,auth,endpoint,context,t,add,button});
   }else if(unlocked&&!form.hidden&&!setting.offline){
     const row=add(foot,'div','','row'),state=add(row,'small','');
     state.setAttribute('role','status');
     let ticket;
     const join=button(row,'',()=>refresh(ticket?'helpCancel':'helpJoin'));
     let timer;
     const id=session;
     const valid=()=>session===id&&row.isConnected&&context().key===topic;
     async function refresh(action){
       if(!valid())return;
       clearTimeout(timer);
       join.disabled=true;
       try{
         const headers=await auth();
         if(!valid())return;
         if(!headers){
           state.textContent=t('Cloud save first to request teacher help.','请先云端保存，再向老师求助。');
           join.hidden=true;return;
         }
         const {student,group}=context();
         const r=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'Content-Type':'application/json'},
           signal:AbortSignal.timeout(8000),body:JSON.stringify(action==='helpJoin'?{action,student,group}:{action,id:ticket})});
         if(!r.ok)throw Error();
         const data=await r.json();
         if(!valid())return;
         state.textContent=data.position===1?t('You’re next','下一位就是你'):data.position?t('In line · #','排队中 · 第 ')+data.position:
           ticket?t('Request closed','求助已结束'):t('Shares name & class','发送姓名和班级');
         ticket=data.id;
         join.textContent=ticket?t('Cancel request','取消求助'):t('Request teacher help','向老师求助');
         join.disabled=false;
       }catch{
         state.textContent=t('Queue unavailable · retrying','正在重新连接队列');
         if(valid())setTimeout(()=>refresh('helpPosition'),10000);
         return;
       }
       if(ticket&&valid())timer=setTimeout(()=>refresh('helpPosition'),10000);
     }
     refresh('helpPosition');
   }
   if(setting.reports)button(foot,t('⚑ Flag a question or remark','⚑ 报告不当问题或言论'),report);
   if(form.hidden){add(main,'h3',t('Your teacher has paused Buddy.','老师已暂停小助手。'));return;}
   const museum=full&&!!setting.museum&&!!project;
   if(full&&!museum){
     if(setting.museum&&!project)add(main,'strong',t('Choose a project to use Live AI · Instant hints are ready','选择项目以使用实时 AI · 本机提示已就绪'));
     else if(!setting.ai||!unlocked)add(main,'strong',t('Live AI unavailable · Instant hints','实时 AI 暂不可用 · 本机提示'));
   }
   if(!museum)add(main,'small',t('Prewritten hints on this device. No chat history. Leave out names and PINs.','本机预设提示，不保存对话。请勿输入姓名或密码。'));
   if(full&&setting.ai&&unlocked)add(main,'small',t('DeepSeek lesson · Ask for a teacher-approved follow-up. Only the topic number is shared using your project login.','DeepSeek 课堂 · 可申请教师审核的追问。通过项目登录仅发送主题编号。'));
   const automatic=!!(setting.reports&&unlocked);
   if(automatic&&!museum)add(main,'p',t('In cloud-saved work, profanity or insults can automatically flag your portfolio name and class to your teacher. The message stays here.','云端保存的作品中，粗话或侮辱性用语可能自动向老师报告作品姓名和班级。消息原文仅留在本机。'));
   if(!full)add(main,'p',setting.checking?t('Checking lesson settings · Logbook help is ready','正在检查课堂设置 · 日志帮助已就绪'):setting.offline?t('Settings unavailable · Offline Logbook help only','无法连接 · 仅提供离线日志帮助'):t('Assessment mode · Logbook help only','评估模式 · 仅提供日志帮助'));
   const log=add(main,'div','');log.setAttribute('aria-live','polite');log.dataset.buddyLog='';
   if(openingLog)log.append(...openingLog.children);
   const tips=add(main,'div','','card');
   const [unit,stageName,...ideas]=hints(project,stage,l);
   const section=preview?t('Project preview','项目介绍'):stageName;
   add(tips,'h3',full&&project?unit+' · '+section:t('How can I help?','需要什么帮助？'));
   const chips=add(tips,'div','','row chips');
   function exchange(q,text,code,language=l){
     add(log,'div',q,'ask');const a=add(log,'div','','reply');
     add(a,'div',text,'reply-text');
     if(code){
       const en=language===0, snippet=add(a,'div','','snippet');
       const sample=add(add(snippet,'pre',''),'code',code);
       const copy=button(snippet,en?'Copy code':'复制代码',async()=>{
         try{
           await navigator.clipboard.writeText(code);
           copy.textContent=en?'Copied':'已复制';
           state.textContent=en?'Code copied.':'代码已复制。';
         }catch{
           const range=document.createRange();range.selectNodeContents(sample);
           const selection=window.getSelection();
           if(selection){selection.removeAllRanges();selection.addRange(range);}
           state.textContent=en?'Copy unavailable. Select the code and copy it manually.':'无法自动复制，请选中代码后手动复制。';
         }
       });
       const state=add(snippet,'small','');state.setAttribute('role','status');
     }
     while(log.children.length>6)log.firstChild.remove();
     a.scrollIntoView({block:'nearest'});
     return a;
   }
   if(preview&&project){
     add(tips,'p',previews[project][l]);
     button(chips,t('Explore all projects','浏览所有项目'),()=>{
       const list=Object.keys(previews).map(id=>projects[id][0].split('|')[l]+' — '+previews[id][l]).join('\n\n');
       exchange(t('All projects','所有项目'),list);
       log.lastChild.style.whiteSpace='pre-line';
       log.lastChild.scrollIntoView({block:'start'});
     });
   }
   if(full&&unlocked)ideas.forEach((hint,i)=>{
     const label=[t('Give me a hint','给我提示'),t('Ask me a question','问我一个问题'),t('What can I check?','检查什么？')][i];
     button(chips,label,()=>exchange(label,hint),i===0?'go':'');
   });
   async function notify(state){
     const c=context(),id=session;
     try{
       const headers=await auth();
       if(!headers||session!==id||!c.show||topic!==context().key||!setting?.reports)throw Error();
       const r=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),
         body:JSON.stringify({action:'language',student:c.student,group:c.group})});
       if(!r.ok||!(await r.json()).sent)throw Error();
       state.textContent=t('Language flag sent to your teacher.','已向老师发送用语提醒。');
     }catch{state.textContent=t('Flag not sent. For help, speak to your teacher.','提醒未发送。如需帮助，请告诉老师。');}
   }
   let previous='',chooseContext,supplementPending=false;
   const submit=form.querySelector('button');
   field.disabled=submit.disabled=false;
   if(museum){
     const panel=add(main,'div','','card');main.prepend(panel);
     add(panel,'strong',t('Instant hints · Optional AI follow-up','即时提示 · AI 补充'));
     const title=add(panel,'h3',unit+' · '+section);
     if(project.endsWith('_extra')){
       const choice=add(panel,'div','','row chips');
       function choose(value){
         if(museumChoice!==value)previous='';
         museumChoice=value;
         choice.replaceChildren();
         title.textContent=(value?t('Museum of Useless Inventions','无用发明博物馆'):unit)+' · '+section;
         if(value===null){
           add(choice,'strong',t('Are you working on the Museum of Useless Inventions project?','你正在做“无用发明博物馆”项目吗？'));
           button(choice,t('Yes','是'),()=>choose(true),'go');
           button(choice,t('No','否'),()=>choose(false));
         }else{
           button(choice,t('Change project context','更改项目背景'),()=>choose(null));
         }
       }
       chooseContext=choose;
       choose(museumChoice);
     }
     if(preview)add(panel,'small',t('Get a project hint now. When available, AI on your teacher’s Mac can add a reply. Your question and last exchange are encrypted. Leave out names and PINs.','立即获取项目提示。老师电脑上的 AI 可在有空时补充回复。问题和上一轮对话会加密。请勿输入姓名或密码。'));
     else add(panel,'small',t('Get a hint right away and keep working. AI on your teacher’s Mac may add advice using this section and your last exchange. Encrypted via Cloudflare. Leave out names and PINs.','先看即时提示，继续做项目。老师电脑上的 AI 可能根据当前章节和上一轮对话补充建议。通过 Cloudflare 加密传输。请勿输入姓名或密码。'));
     if(automatic)add(panel,'small',t('Inappropriate questions can flag your name and class to your teacher.','不当问题可能向老师报告姓名和班级。'));
     tips.querySelector('h3').textContent=t('Instant hints on this device','本机即时提示');
     main.append(log);
   }
   async function request(question,hint,code,language){
     const cell=exchange(question,t('Quick hint · ','即时提示 · ')+hint,code,language);
     if(supplementPending)return;
     const {lesson,key}=setting.museum;
     const selectedContext=museumChoice,started=Date.now();
     const deadline=AbortSignal.timeout(18000);
     const valid=()=>!deadline.aborted&&cell.isConnected&&box.open&&context().key===topic&&
       setting?.museum?.lesson===lesson&&museumChoice===selectedContext;
     supplementPending=true;
     const state=add(cell,'small',t('Buddy may add a follow-up. You can keep working.','小助手可能补充建议，你可以继续完成项目。'));
     try{
       const id=crypto.randomUUID();
       const headers=preview?{Authorization:guestKey}:await auth();
       if(!headers||!valid())return;
       async function post(action,data={}){
         if(!valid())throw Error();
         const r=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'Content-Type':'application/json'},
           signal:AbortSignal.any([deadline,AbortSignal.timeout(5500)]),body:JSON.stringify({action,lesson,id,...data})});
         if(!r.ok)throw Error(String(r.status));
         return r.json();
       }
       const pair=await museumKeys(),link=await channel(pair.secret,key,lesson,id);
       const msg=await link.seal(JSON.stringify({auto:true,question,previous,section,unit,extra:project.endsWith('_extra')&&selectedContext===true,year:project.slice(0,2)}),'ask');
       if(!(await post('askMuseum',{key:pair.key,msg})).ok)return;
       while(valid()&&Date.now()-started<17000){
         await new Promise(resolve=>setTimeout(resolve,2000));
         const {answer}=await post('readMuseum');
         if(!answer)continue;
         const {text,flag,fallback}=JSON.parse(await link.open(answer,'reply'));
         if(!valid()||fallback||typeof text!=='string'||!text.trim())return;
         if(!flag)previous=question+' → '+text.slice(0,900);
         const detail=add(cell,'p',t('Buddy follow-up · ','小助手补充 · ')+text);
         detail.style.whiteSpace='pre-wrap';
         if(flag&&automatic)notify(add(cell,'small',t('Sending flag…','正在发送提醒…')));
         return;
       }
     }catch{
       // The on-device hint is already visible; connection and queue failures are non-blocking.
     }finally{
       state.remove();
       supplementPending=false;
     }
   }
   const ask=(q,typed=false)=>{
     if(typed&&chooseContext&&museumChoice===null){
       if(/^(yes|是|是的)[.!。！]?$/i.test(q))return chooseContext(true);
       if(/^(no|否|不是)[.!。！]?$/i.test(q))return chooseContext(false);
       chooseContext(false);
     }
     if(languageFlag(q)){
       exchange(q,t('Please rephrase respectfully. If someone is hurting you, tell a trusted adult now.','请使用礼貌用语。如有人伤害你，请马上告诉可信任的大人。'));
       if(automatic)notify(add(log.lastChild,'div',t('Sending language flag…','正在发送用语提醒…')));
       return;
     }
     const language=/[\u3400-\u9fff]/.test(q)?1:l;
     const res=answer(q,project,stage,setting.mode,language);
     if(typed&&museum&&/\b(porn|nudes?|hate you)\b|色情|裸照/i.test(q)&&!/report|help|bullied|举报|求助|欺负/i.test(q)){
       exchange(q,t('Please keep questions appropriate for class.','请提出适合课堂的问题。'));
       if(automatic)notify(add(log.lastChild,'small',''));
       return;
     }
     if(typed&&preview&&project&&!res.blocked){
       const name=q.toLowerCase();
       const match=Object.keys(projects).find(id=>projects[id][0].split('|').some(label=>name.includes(label.toLowerCase())));
       if(match||/^(?:what is|tell me about|show me|介绍)?\s*(?:the |this )?(?:project|museum|项目|博物馆)[?？。.!]?$|这个项目做什么/i.test(q)){res.text=previews[match||project][language];delete res.code;}
     }
     if(typed&&museum&&!res.blocked)return request(q,res.text,res.code,language);
     exchange(q,res.text,res.code,language);
     if(!full||!setting.ai||!unlocked)return;
     const item=curriculum.find(x=>res.text===(language?x.tipZh:x.tip));
     if(!item)return;
     const cell=log.lastChild,id=session;
     const hint=button(cell,language?'获取课堂追问':'Ask for a class hint',async()=>{
       hint.disabled=true;
       const valid=()=>box.open&&session===id&&cell.isConnected&&context().key===topic&&setting?.mode==='full'&&setting.ai;
       try{
         for(let attempt=0;attempt<9&&valid();attempt++){
           const headers=await auth();
           if(!headers||!valid())break;
           const r=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'Content-Type':'application/json'},
             signal:AbortSignal.timeout(7000),body:JSON.stringify({action:'hint',topic:item.id})});
           if(!r.ok)break;
           const data=await r.json();
           if(!valid()||!data.active)break;
           if(data.en&&data.zh){
             hint.remove();
             add(cell,'p',language?'教师已审核 · DeepSeek':'Teacher approved · DeepSeek');
             add(cell,'div',language?data.zh:data.en);
             cell.scrollIntoView({block:'nearest'});return;
           }
           hint.textContent=language?'已申请，等待教师审核…':'Requested · waiting for teacher…';
           await new Promise(resolve=>setTimeout(resolve,8000));
         }
       }catch{}
       hint.textContent=language?'暂无追问，稍后重试':'No class hint yet · retry';hint.disabled=false;
     });

   };
   for(const q of questions(l,setting.mode,stage))button(chips,q,()=>ask(q));
   field.placeholder=museum?t('Ask about your project…','询问你的项目…'):t('Ask a STEAM question…','输入你的问题…');field.setAttribute('aria-label',field.placeholder);
   form.querySelector('button').type='submit';
   form.querySelector('button').textContent=t('Ask','提问');
   form.onsubmit=e=>{e.preventDefault();const q=field.value.trim();if(q&&!reporting&&box.open&&setting?.mode!=='off'){field.value='';ask(q,true);}};
 }
 function report(){
   reporting=true;form.hidden=true;main.replaceChildren();foot.replaceChildren();
   add(main,'h3',t('Send a concern to your teacher','向老师报告问题'));
   add(main,'p',t('For immediate help, tell an adult now. This inbox is not monitored live.','紧急情况请马上告诉大人。此收件箱不会实时查看。'));
   add(main,'small',t('Only the category and optional note below go to the school inbox on Cloudflare. No chat transcript or student name is attached. Use an open, cloud-saved project.','仅将类别和下方可选说明发送到学校的 Cloudflare 收件箱。不附对话记录或姓名。请先打开已云端保存的项目。'));
   const reason=add(main,'select','');reason.setAttribute('aria-label',t('Category','类别'));
   for(const [key,labels] of Object.entries(reasons))reason.add(new Option(labels[l],key));
   const note=add(main,'textarea','');note.maxLength=240;note.rows=4;
   note.placeholder=t('Optional summary. No names, codes or contact details.','可选简述。请勿填写姓名、密码或联系方式。');
   const state=add(main,'p','');state.setAttribute('role','status');
   const row=add(main,'div','','row');
   button(row,t('Back','返回'),render);
   const send=button(row,t('Send flag','发送报告'),async()=>{
     send.disabled=true;
     try{
       const headers=await auth();
       if(!headers||!context().show||topic!==context().key)throw Error();
       const r=await fetch(endpoint,{...options,method:'POST',headers:{...headers,'Content-Type':'application/json'},signal:AbortSignal.timeout(12000),body:JSON.stringify({action:'flag',reason:reason.value,note:note.value})});
       if(r.status===422){state.textContent=t('Remove private details, links and line breaks.','请删除个人信息、链接及换行。');send.disabled=false;return;}
       if(!r.ok||!(await r.json()).sent)throw Error();
       note.value='';state.textContent=t('Flag sent. Tell an adult if you need help now.','已发送。如需立即帮助，请告诉大人。');
     }catch{send.disabled=false;state.textContent=t('Not sent. Tell your teacher directly or retry from a cloud-saved project.','未发送。请直接告诉老师，或在已云端保存的项目中重试。');}
   },'go');
 }
}
