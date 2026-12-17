import {localTriage} from './live-help-triage.js?v=1';
const colours={
  red:['Urgent · check now / 紧急 · 立即查看','#ffe2e1','#8c1212'],
  yellow:['Blocked / 需要帮助','#fff1bd','#704800'],
  green:['Can keep working / 可以继续','#dcf7e1','#135529']
};
const noteLabels={rules:'Initial label / 初步标签',ai:'DeepSeek suggestion / AI 建议',teacher:'Teacher set / 老师设定'};
export function mount(session){
  const panel=document.createElement('details');
  panel.id='helpQueue';panel.className='card';
  const title=document.createElement('summary');
  title.style.cssText='cursor:pointer;font-weight:700';
  title.textContent='Help queue · 求助队列';
  const caption=document.createElement('small');
  caption.textContent='Oldest first. Urgent requests are highlighted, not moved. Chats expire one hour after joining. / 按到达顺序排队，紧急请求仅高亮。对话一小时后过期。';
  const status=document.createElement('p');status.setAttribute('role','status');
  const aiStatus=document.createElement('small');
  const list=document.createElement('ol');
  const chat=document.createElement('section');
  const heading=document.createElement('h3');
  const messages=document.createElement('div');messages.setAttribute('role','log');
  messages.style.cssText='max-height:16rem;overflow:auto;padding:8px;background:#f3f6ed';
  const input=document.createElement('textarea');input.maxLength=600;input.rows=2;input.className='inp';
  input.setAttribute('aria-label','Reply to student / 回复学生');
  input.style.width='100%';
  const send=control('Send reply / 发送回复',()=>operate('chatReply',current,input.value.trim()));
  const close=control('Resolve chat / 结束对话',()=>operate('chatClose',current));
  chat.append(heading,messages,input,send,close);chat.hidden=true;
  panel.append(title,caption,status,aiStatus,list,chat);
  document.getElementById('buddyAdmin').parentElement.after(panel);
  const {signal}=session.abort;
  let busy=false,current,rendered='',listKey='',triaging=false,unsupported=0,lastAIError=0;
  const tried=new Map();
  function control(label,fn){
    const b=document.createElement('button');b.type='button';b.className='btn btn-n';b.textContent=label;b.onclick=fn;return b;
  }
  async function api(action,params={}){
    const r=await fetch('/api/buddy?admin',{method:'POST',credentials:'omit',redirect:'error',
      headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
      signal:AbortSignal.any([signal,AbortSignal.timeout(8000)]),body:JSON.stringify({action,...params})});
    if(!r.ok)throw Error(String(r.status));
    return r.json();
  }
  async function operate(action,id,value,source){
    if(busy||signal.aborted||!id||(action==='chatReply'&&!value))return;
    busy=true;
    try{
      const params={id};
      if(action==='chatReply')params.text=value;
      if(action==='chatTriage')Object.assign(params,{colour:value,source});
      await api(action,params);
      if(action==='chatReply'&&input.value.trim()===value)input.value='';
      status.textContent='';listKey='';
    }catch(e){
      status.textContent=e.message==='409'?'One chat is already open, or this request just ended. / 已有对话打开，或求助刚刚结束。':'Couldn’t update. Try again. / 更新失败，请重试。';
    }finally{busy=false;await update();}
  }
  async function tryAI(rows){
    if(triaging||document.hidden||signal.aborted||Date.now()-lastAIError<60000)return;
    const row=rows.find(x=>x.source==='rules'&&!tried.has(x.id));
    if(!row)return;
    triaging=true;
    aiStatus.textContent='DeepSeek is checking a new request locally. / DeepSeek 正在本机分析求助。';
    try{
      const colour=await localTriage(row.issue,AbortSignal.any([signal,AbortSignal.timeout(15000)]));
      await api('chatTriage',{id:row.id,colour,source:'ai'});
      tried.set(row.id,true);
      aiStatus.textContent='DeepSeek suggests labels. You can change them. / AI 建议标签，老师可以修改。';
    }catch{
      if(!signal.aborted)aiStatus.textContent='Live help is on. Local DeepSeek unavailable; initial labels still work. / 实时求助可用。本机 AI 暂不可用，仍显示初步标签。';
      lastAIError=Date.now();
    }finally{triaging=false;}
  }
  async function update(){
    if(busy||signal.aborted)return;
    busy=true;
    try{
      const {rows,active}=await api('chatList');
      if(signal.aborted)return;
      unsupported=0;
      const waiting=rows.filter(r=>r.state==='waiting');
      const reds=rows.filter(r=>r.colour==='red').length;
      title.textContent='Help queue · 求助队列 ('+waiting.length+')'+(waiting.length?' · Next / 下一位: '+waiting[0].student:'')+
        (reds?' · '+reds+' urgent / 紧急':'')+(active?' · Chat open / 对话中':'');
      title.style.color=reds?'#8c1212':'';
      const signature=JSON.stringify(rows.map(({id,colour,source,state})=>[id,colour,source,state]));
      if(signature!==listKey){
        listKey=signature;list.replaceChildren();
        for(const row of rows){
          const li=document.createElement('li');
          li.style.cssText='border-bottom:1px solid #dae6d3;padding:8px;overflow-wrap:anywhere';
          const head=document.createElement('strong');
          head.textContent=row.student+' · '+row.class;
          const time=document.createElement('small');
          time.textContent=' · '+new Date(row.created*1000).toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai'});
          const label=document.createElement('span');
          const colour=colours[row.colour]||colours.yellow;
          label.textContent=colour[0];label.style.cssText='margin-inline:8px;border-radius:8px;padding:4px 8px;background:'+colour[1]+';color:'+colour[2];
          label.title=noteLabels[row.source]||'';
          const issue=document.createElement('p');issue.textContent=row.issue;issue.style.whiteSpace='pre-wrap';
          const select=document.createElement('select');
          select.setAttribute('aria-label','Priority for '+row.student+' / 求助优先级');
          for(const [k,[name]] of Object.entries(colours)){
            const option=document.createElement('option');option.value=k;option.textContent=name;option.selected=k===row.colour;select.append(option);
          }
          select.onchange=()=>operate('chatTriage',row.id,select.value,'teacher');
          const open=control('Open chat / 打开对话',()=>operate('chatOpen',row.id));
          open.disabled=!!active;
          li.append(head,time,label,issue,select);
          if(row.state!=='active')li.append(open,control('Resolve / 完成',()=>operate('chatClose',row.id)));
          list.append(li);
        }
      }
      if(current!==active?.id){current=active?.id;input.value='';rendered='';}
      chat.hidden=!active;
      if(active){
        heading.textContent='Live chat / 实时对话 · '+active.student;
        const key=JSON.stringify([active.id,active.messages.at(-1)?.id]);
        if(rendered!==key){
          rendered=key;messages.replaceChildren();
          for(const m of [{sender:'student',body:active.issue},...active.messages]){
            const p=document.createElement('p');p.style.cssText='margin:4px;white-space:pre-wrap;overflow-wrap:anywhere';
            const n=document.createElement('strong');n.textContent=m.sender==='teacher'?'You / 你: ':'Student / 学生: ';
            p.append(n,m.body);messages.append(p);
          }
          messages.scrollTop=messages.scrollHeight;
        }
      }
      void tryAI(rows);
    }catch(e){
      if(signal.aborted)return;
      if(['400','404'].includes(e.message)&&++unsupported>=2){
        clearInterval(timer);panel.remove();
        import('./help-legacy.js').then(({mount:legacy})=>{if(!signal.aborted)legacy(session);});
        return;
      }
      title.textContent='Help queue · Offline, retrying / 正在重试';title.style.color='';
    }finally{busy=false;}
  }
  const timer=setInterval(()=>{if(!document.hidden)update();},4500);
  panel.ontoggle=()=>{if(panel.open)update();};
  input.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();send.click();}};
  signal.addEventListener('abort',()=>{clearInterval(timer);panel.remove();},{once:true});
  update();
}
