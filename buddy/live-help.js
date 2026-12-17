export function mountLiveHelp({parent,auth,endpoint,context,t,add,button}){
  const card=add(parent,'details','','card');
  const toggle=add(card,'summary',t('Live help from your teacher','向老师请求实时帮助'));
  toggle.style.cssText='font-weight:700;cursor:pointer';
  add(card,'small',t('Your teacher sees your portfolio name, class and this help chat only. No PINs or passwords. If someone could get hurt, tell your teacher now; don’t wait here.','老师只会看到你的作品名称、班级和此次求助对话。请勿输入密码。如果有人可能受伤，请立即告诉老师，不要在此等待。'));
  const state=add(card,'p','');
  state.setAttribute('role','status');
  const log=add(card,'div','');
  log.setAttribute('role','log');log.setAttribute('aria-live','polite');
  log.style.cssText='max-height:12rem;overflow:auto';
  const field=add(card,'textarea','');
  field.maxLength=600;field.rows=2;
  field.setAttribute('aria-label',t('Your message to the teacher','发给老师的消息'));
  const controls=add(card,'div','','row');
  const send=button(controls,t('Request help','请求帮助'),()=>act(ticket?.state==='active'?'chatSend':'chatJoin'),'go');
  const cancel=button(controls,t('Cancel request','取消求助'),()=>act('chatCancel'));
  const timerDelay=4500;
  const key=context().key;
  let busy=false,timer,ticket,initial=true,rendered=''; 
  const valid=()=>card.isConnected&&context().key===key;
  const active=()=>ticket&&['active','waiting'].includes(ticket.state);
  const schedule=()=>{
    clearTimeout(timer);
    if(valid())timer=setTimeout(()=>{if(card.open||active())act('chatRead');},timerDelay);
  };
  cancel.hidden=true;send.disabled=true;field.disabled=true;
  field.placeholder=t('What are you stuck on?','你遇到了什么困难？');
  toggle.textContent=t('Request teacher help · Live chat','请求老师帮助 · 实时对话');
  card.ontoggle=()=>{if(card.open){clearTimeout(timer);act('chatRead');}};
  field.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!send.disabled){e.preventDefault();send.click();}};
  async function act(action){
    if(!valid()||busy)return;
    const value=field.value.trim();
    if(['chatJoin','chatSend'].includes(action)&&!value){field.focus();return;}
    busy=true;
    if(action!=='chatRead')send.disabled=cancel.disabled=true;
    clearTimeout(timer);
    try{
      const headers=await auth();
      if(!valid())return;
      if(!headers){
        state.textContent=t('Cloud save your project first to request teacher help.','请先云端保存项目，再请求老师帮助。');
        send.disabled=true;field.disabled=true;
        return;
      }
      const {student,group}=context();
      const data={action};
      if(action==='chatJoin')Object.assign(data,{student,group,text:value});
      if(action==='chatSend')Object.assign(data,{id:ticket.id,text:value});
      if(action==='chatCancel')data.id=ticket.id;
      const response=await fetch(endpoint,{method:'POST',credentials:'omit',cache:'no-store',redirect:'error',
        signal:AbortSignal.timeout(8000),headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify(data)});
      if(!response.ok)throw Error(String(response.status));
      const {ticket:next}=await response.json();
      if(!valid())return;
      if(initial&&next?.state==='active')card.open=true;
      initial=false;ticket=next;
      if(['chatJoin','chatSend'].includes(action))field.value='';
      render();
    }catch(e){
      if(valid()){
        state.textContent=e.message==='429'?t('The queue is full or you’ve opened several requests. Ask your teacher directly if you’re stuck.','队列已满，或你已发出多次求助。如果无法继续，请直接告诉老师。'):
          t('Couldn’t reach the queue. Retrying. Your unsent message stays here.','无法连接队列。正在重试，未发送的消息会保留在这里。');
        send.disabled=true;
        cancel.disabled=false;
      }
    }finally{busy=false;schedule();}
  }
  function render(){
    const waiting=ticket?.state==='waiting',talking=ticket?.state==='active',ahead=(ticket?.position||1)-1;
    const suffix=waiting?(ticket.wait?t(' · about '+ticket.wait.join('–')+' min',' · 约 '+ticket.wait.join('–')+' 分钟'):
      t(' · no reliable estimate yet',' · 暂无可靠的时间估计')):'';
    const label=waiting?(ahead?t(ahead+' ahead of you','前面还有 '+ahead+' 位同学'):t('You’re next','下一位就是你'))+suffix:
      talking?t('Your teacher has opened your chat.','老师已打开你的对话。'):
      ticket?.state==='resolved'?t('Your teacher closed this request.','老师已结束这次求助。'):
      ticket?.state==='cancelled'?t('Request cancelled.','求助已取消。'):t('Tell your teacher what you need help with.','告诉老师你在哪一步遇到了困难。');
    if(state.textContent!==label)state.textContent=label;
    toggle.textContent=waiting?t('Live help · #'+ticket.position,'实时求助 · 第 '+ticket.position+' 位'):
      talking?t('Live help · Teacher joined','实时求助 · 老师已加入'):t('Request teacher help · Live chat','请求老师帮助 · 实时对话');
    field.disabled=waiting;send.disabled=waiting;send.hidden=waiting;cancel.hidden=!active();cancel.disabled=false;
    send.textContent=talking?t('Send','发送'):t('Request help','请求帮助');
    field.placeholder=talking?t('Reply to your teacher…','回复老师…'):t('What are you stuck on?','你遇到了什么困难？');
    const messages=ticket?[{sender:'student',body:ticket.issue},...(ticket.messages||[])]:[];
    const signature=JSON.stringify([ticket?.id,messages]);
    if(rendered!==signature){
      rendered=signature;log.replaceChildren();
      for(const message of messages){
        const mine=message.sender==='student';
        const bubble=add(log,'div','',mine?'ask':'reply');
        add(bubble,'small',mine?t('You','你'):t('Teacher','老师'));
        const body=add(bubble,'div',message.body);body.style.whiteSpace='pre-wrap';
      }
      log.scrollTop=log.scrollHeight;
    }
  }
  act('chatRead');
}
