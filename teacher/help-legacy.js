export function mount(session){
  const panel=document.createElement('details');
  panel.id='helpQueue';
  panel.className='card';
  panel.innerHTML='<summary style="cursor:pointer;font-weight:700">Help queue · 求助队列</summary><small>Oldest first · Updates every 10 seconds · Requests expire after one hour</small><ol></ol>';
  document.getElementById('buddyAdmin').parentElement.after(panel);
  const title=panel.querySelector('summary'),list=panel.querySelector('ol');
  const {signal}=session.abort;
  let busy=false,last;
  async function update(id){
    if(busy||signal.aborted)return;
    busy=true;
    try{
      const r=await fetch('/api/buddy?admin',{method:'POST',credentials:'omit',redirect:'error',
        headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
        signal:AbortSignal.any([signal,AbortSignal.timeout(8000)]),
        body:JSON.stringify({action:id?'helpDone':'helpList',id})});
      if(!r.ok)throw Error();
      const {rows}=await r.json();
      if(signal.aborted)return;
      title.textContent='Help queue · 求助队列 ('+rows.length+')'+(rows.length?' · Next / 下一位 — '+rows[0].student+' · '+rows[0].class:'');
      const ids=rows.map(x=>x.id).join(',');
      if(ids===last)return;
      last=ids;
      list.replaceChildren();
      for(const row of rows){
        const item=document.createElement('li'),done=document.createElement('button');
        done.className='btn btn-n';
        done.textContent='Done / 完成';
        done.onclick=()=>update(row.id);
        item.append(row.student+' · '+row.class+' · '+new Date(row.created*1000).toLocaleTimeString('en-GB',{timeZone:'Asia/Shanghai'})+' ',done);
        list.append(item);
      }
    }catch{title.textContent='Help queue · Offline, retrying / 正在重试';}
    finally{busy=false;}
  }
  const timer=setInterval(()=>{if(!document.hidden)update();},10000);
  signal.addEventListener('abort',()=>{clearInterval(timer);panel.remove();},{once:true});
  update();
}
