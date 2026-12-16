import {reviewSession,nextLevel,readyToApprove,criteria,suggest,supported,scores} from './local.js';

const nameOf=r=>(r.display||r.code)+' · '+r.name.split(' · ')[0];
function add(parent,tag,text,cls){
  const e=document.createElement(tag);if(text)e.textContent=text;
  if(cls)e.className=cls;parent.append(e);return e;
}
function action(parent,label,fn,cls){
  const b=add(parent,'button',label,cls);b.type='button';b.onclick=fn;return b;
}
function showSource(parent,item,sources,scans){
  const source=sources.find(s=>s.label===item.source&&s.text.includes(item.quote));
  if(!source)return;
  const fold=add(parent,'details');
  add(fold,'summary','View original · '+item.source);
  const text=add(fold,'div','','original text'),at=source.text.indexOf(item.quote);
  text.append(source.text.slice(0,at));
  const mark=add(text,'mark',item.quote);
  text.append(source.text.slice(at+item.quote.length));
  if(/^Page [0-9]+$/.test(item.source)){
    const scan=scans[Number(item.source.slice(5))-1];
    if(scan?.confirmed){const img=add(fold,'img');img.src=scan.src;img.alt=item.source;}
  }
  fold.ontoggle=()=>{if(fold.open)text.scrollTop=mark.offsetTop-36;};
}

export function quickMark({host,rows,src,d,signal,language,message,commit,initial,automatic=false,changed}){
  let current,sequence=0,edited=false;
  let panel=add(host,'article','','quick');
  const approved=add(panel,'div');
  function summary(){
    approved.replaceChildren();
    const done=rows.filter(r=>d.marks[r.code]?.confirmed&&supported(d.marks[r.code],src));
    if(!done.length)return;
    add(approved,'h3','Checked for JumpRope · '+done.length);
    for(const r of done){
      const m=d.marks[r.code],entry=add(approved,'details','','good');
      add(entry,'summary',nameOf(r)+' · '+m.grade+' / 5');
      add(entry,'strong','Teacher decision · '+m.grade+' / 5');
      add(entry,'blockquote',m.quote);
      add(entry,'p',m.reason);
      if(m.note)add(entry,'p','My notes · '+m.note,'text');
      if(m.gap)add(entry,'p','Next level · '+m.gap);
      showSource(entry,m,src,d.scans);
      if(supported(m.ai,src)){
        add(entry,'strong','Original AI suggestion · '+m.ai.grade+' / 5');
        add(entry,'p',m.ai.reason);
        if(m.ai.gap)add(entry,'p','Next level · '+m.ai.gap);
        if(m.ai.source!==m.source||m.ai.quote!==m.quote){
          add(entry,'blockquote',m.ai.quote);
          showSource(entry,m.ai,src,d.scans);
        }
      }
    }
  }
  summary();
  let pause=()=>{};
  if(automatic){
    const progress=add(panel,'p','Reading submitted text and verified scans…','sub');
    progress.setAttribute('role','status');
    const cards=add(panel,'div');
    const pending=add(panel,'details');
    const count=add(pending,'summary','');
    pending.hidden=true;
    let skipped=0,total=0;
    function skip(row){
      pending.hidden=false;
      count.textContent='Ungraded · '+(++skipped);
      add(pending,'p',nameOf(row));
    }
    function card(row,item){
      total++;
      const box=add(cards,'article');
      add(box,'h2',nameOf(row)+' · '+item.grade+' / 5');
      add(box,'strong','Why this score');
      add(box,'p',item.reason);
      add(box,'blockquote',item.quote);
      showSource(box,item,src,d.scans);
      if(item.grade!=='5'){
        add(box,'strong','For level '+(+item.grade+1));
        add(box,'p',item.gap);
      }else add(box,'strong','Highest level reached');
      const note=add(add(box,'label','My observations (optional)'),'textarea');
      note.value=item.note||'';
      note.oninput=()=>{item.note=note.value;changed();};
      const edit=add(box,'details');
      add(edit,'summary','Change score');
      const grade=add(edit,'select');
      for(const value of scores)grade.add(new Option(value+' / 5',value,false,value===item.grade));
      const why=add(add(edit,'label','My justification'),'textarea');
      const next=add(add(edit,'label','Next step'),'textarea');
      why.disabled=next.disabled=true;
      const approve=action(box,'Approve & save',()=>{
        const decision=grade.value===item.grade?item:{...item,grade:grade.value,reason:why.value.trim(),gap:grade.value==='5'?'':next.value.trim()};
        if(readyToApprove(decision)&&supported(decision,src))
          commit(row,{...decision,ai:{...item,note:undefined},confirmed:true});
      },'primary');
      grade.onchange=why.oninput=next.oninput=()=>{
        why.disabled=grade.value===item.grade;
        next.disabled=why.disabled||grade.value==='5';
        approve.disabled=grade.value!==item.grade&&(!supported({...item,grade:grade.value,reason:why.value},src)||
          !readyToApprove({...item,grade:grade.value,reason:why.value,gap:next.value}));
      };
    }
    async function mark(){
      const work=[];
      for(const row of rows){
        const m=d.marks[row.code],item=d.drafts?.[row.code];
        if(m?.confirmed||m?.grade||m?.reason)continue;
        if(supported(item,src))card(row,item);
        else if(item===null)skip(row);
        else work.push(row);
      }
      if(!language){
        progress.textContent='On-device AI is unavailable. Open this review in Chrome with its built-in AI enabled, or use section review below.';
        return;
      }
      if(!work.length){progress.textContent='Review complete · '+total+' suggestions';return;}
      const priority=src.map(s=>({1:'3A',2:'2A',3:'3A',4:'3A',5:'2C',6:'1A',7:'4A',8:'4B',9:'3C'})[s.label.match(/^([1-9])\. /)?.[1]]);
      const rank=r=>priority.includes(r.key.slice(2))?priority.indexOf(r.key.slice(2)):99;
      work.sort((a,b)=>rank(a)-rank(b));
      const controls=add(progress.parentNode,'div');
      progress.after(controls);
      const bar=add(controls,'progress');
      bar.setAttribute('aria-label','Standards checked');
      bar.style.cssText='width:100%;accent-color:#086146';
      bar.max=rows.length;
      const line=add(controls,'div','','row'),stats=add(line,'span','','grow');
      const toggle=action(line,'Stop',()=>controller?controller.abort():resume());
      let controller,elapsed=0;
      pause=()=>controller?.abort();
      async function resume(){
        current?.abort();
        controller=new AbortController();
        const stop=AbortSignal.any([signal,controller.signal]);
        const start=Date.now();
        let stage='Starting on-device AI',criterion;
        function tick(){
          bar.value=rows.length-work.length;
          stats.textContent=bar.value+' / '+rows.length+' checked · '+total+' suggested · '+skipped+' ungraded · '+Math.floor((elapsed+Date.now()-start)/1000)+'s';
        }
        toggle.textContent='Stop';
        const timer=setInterval(tick,1000);
        tick();
        const batch=reviewSession(src,text=>{
          if(!stop.aborted){stage=text;progress.textContent=stage+' · '+nameOf(criterion);}
        });
        try{
          while(work.length){
            criterion=work[0];
            const timeout=AbortSignal.timeout(45000);
            const request=AbortSignal.any([stop,timeout]);
            const item=await suggest(criterion,src,d.notes,request,batch);
            request.throwIfAborted();
            if(supported(item,src)&&src.some(s=>s.label===item.source&&s.text.includes(item.quote))){
              (d.drafts??={})[criterion.code]=item;
              card(criterion,item);
            }else{
              (d.drafts??={})[criterion.code]=null;
              skip(criterion);
            }
            work.shift();changed();tick();
          }
          progress.textContent='Review complete · Check the quotations before approving.';
        }catch(e){
          progress.textContent=stop.aborted?'Stopped. Completed results are still here.':
            e.name==='TimeoutError'?'Timed out during '+stage+'. Resume to retry.':
            e.name==='QuotaExceededError'?'Too much text for this device. Review one section below.':'AI interrupted during '+stage+'. Resume to retry or review one section below.';
        }finally{
          clearInterval(timer);tick();elapsed+=Date.now()-start;
          batch.close();controller=null;
          toggle.hidden=!work.length;toggle.textContent='Resume';
        }
      }
      await resume();
    }
    mark().catch(()=>{if(!signal.aborted)progress.textContent='AI review interrupted. Reopen to retry.';});
    const more=add(panel,'details');
    add(more,'summary','Review individual sections or adjust a score');
    panel=more;
  }
  add(panel,'h2','Mark a section · Year '+d.year);
  add(panel,'p','Choose a section, or use Standards to check across the portfolio. Credit demonstrated understanding in either language. Brief answers count. Leave unsupported work ungraded.','sub');
  const layout=add(panel,'div','','quickGrid'),nav=add(layout,'div'),answer=add(layout,'div','','answer');
  const tabs=add(nav,'div','','row'),list=add(nav,'div','','choices');
  const bySource=action(tabs,'Sections',()=>populate(true)),byCode=action(tabs,'Standards',()=>populate(false));
  function populate(sections){
    list.replaceChildren();
    bySource.className=sections?'primary':'';byCode.className=sections?'':'primary';
    for(const item of sections?src:rows){
      const label=sections?item.label.split(' / ')[0]:nameOf(item);
      const btn=action(list,label,()=>start(sections?item:null,sections?null:item,btn));
      btn.title=sections?item.label:item.desc;
    }
  }
  populate(true);
  add(answer,'h3','Select a section to see its evidence');
  add(answer,'p',language?'On-device AI can suggest a score when it finds a verified quotation.':'AI finds possible evidence. On this browser you choose the score and write the reason.','sub');
  function start(source,row,btn){
    if(edited&&!confirm('Discard this unapproved reason and score?'))return;
    pause();edited=false;
    current?.abort();current=new AbortController();
    const stop=AbortSignal.any([current.signal,signal]),id=++sequence;
    for(const b of list.children)b.setAttribute('aria-pressed',String(b===btn));
    answer.replaceChildren();
    add(answer,'small',source?source.label:nameOf(row));
    const state=add(answer,'p','Checking evidence on this device…');
    if(matchMedia('(max-width:760px)').matches)answer.scrollIntoView({block:'start'});
    const inputs=source?[source]:src;
    async function check(){
      let matches={},limited=false,offline=false;
      try{
        const {matchWork}=await import('./matcher.js');
        ({matches,limited}=await matchWork(row?[row]:rows,inputs,stop));
      }catch{offline=true;}
      if(stop.aborted)return;
      const ranked=(row?[row]:rows).filter(r=>matches[r.code]).sort((a,b)=>matches[b.code].score-matches[a.code].score);
      // A heading can route a response for review, but cannot prove mastery.
      const stage=source?.label.match(/^([1-9])\. /)?.[1];
      const keys={1:'3A',2:'2A',3:'3A',4:'3A',5:'2C',6:'1A',7:'4A',8:'4B',9:'3C'};
      const context=stage&&rows.find(r=>r.key==='S.'+keys[stage]);
      const chosen=row||(stage==='1'&&context)||ranked[0]||context;
      const excerpt=source?.text.trim().slice(0,600);
      const readable=excerpt&&/[\p{L}\p{N}]/u.test(excerpt)&&!/^\[unclear\]$/i.test(excerpt);
      if(!chosen){
        state.textContent='Choose the standard this passage could demonstrate. Check the wording against its learning scale.';
        if(source)add(answer,'p',source.text,'original text');
        for(const r of rows)action(answer,nameOf(r),()=>start(source,r,btn));
        return;
      }
      const hit=matches[chosen.code]||(readable?{source:source.label,quote:excerpt,
        question:'Check which words demonstrate this skill. What would the student need to show next?'}:null);
      state.textContent=limited?'Sampled longer work. Check the full source.':'';
      if(offline)add(answer,'p','Automatic matching unavailable. Review the original below.','hint');
      if(source&&!matches[chosen.code])add(answer,'small',row?'Teacher-selected standard':'Suggested from the section heading · Verify against the response');
      add(answer,'h3',nameOf(chosen));
      if(source){
        const other=add(answer,'details');add(other,'summary','Other possible standards');
        for(const r of rows.filter(r=>r!==chosen))action(other,nameOf(r),()=>start(source,r,btn));
      }
      const old=d.marks[chosen.code];
      const existing=old?.confirmed&&supported(old,src);
      if(existing){
        const kept=add(answer,'details','','good');
        add(kept,'summary','Already checked · '+old.grade+' / 5');
        add(kept,'p',old.reason);showSource(kept,old,src,d.scans);
      }
      const area=add(answer,'div');
      let draft;
      if(language){
        const started=Date.now();
        state.textContent='Checking the learning scale…';
        const timer=setInterval(()=>{state.textContent='Checking the learning scale · '+Math.floor((Date.now()-started)/1000)+'s';},1000);
        stop.addEventListener('abort',()=>clearInterval(timer),{once:true});
        try{
          const result=await suggest(chosen,inputs,d.notes,AbortSignal.any([stop,AbortSignal.timeout(45000)]));
          if(supported(result,inputs))draft=result;
        }catch{if(stop.aborted)return;}finally{clearInterval(timer);}
        if(stop.aborted)return;
        state.textContent=draft?'Preliminary AI suggestion':'The model couldn’t verify a score. Review the passage against the scale.';
      }
      const evidence=draft||hit;
      if(!evidence){add(area,'p','Insufficient evidence · No score assigned.');return;}
      add(area,'blockquote','“'+evidence.quote+'”');
      showSource(area,evidence,src,d.scans);
      if(draft){
        add(area,'strong','Suggested mastery · '+draft.grade+' / 5');
        add(area,'p',draft.reason);
        if(draft.gap)add(area,'p','Next level · '+draft.gap);

      }else if(hit){
        if(stage==='1'&&chosen.key==='S.3A'){
          const t=hit.quote;
          const who=t.match(/\b(?:teachers?|students?|users?|parents?|children|classmates?|people)\b|老师|教师|学生|同学|用户|家长/i);
          const need=t.match(/\b(?:questions?|help|alert|signal|notify|notice|remind|needs?|cannot|struggle)\b|提问|问题|帮助|提醒|通知|需要|困难/i);
          const feature=t.match(/\b(?:alarm|button|buzzer|LED|sensor|light|display|switch|app|device)\b|按键|按钮|蜂鸣器|灯|传感器|开关|装置/i);
          if(who&&need&&feature){
            const alert=/\b(?:alarm|alert|signal|notify|notice|remind)\b|提醒|通知/i.test(t);
            if(alert)add(area,'p','The response mentions “'+who[0]+'” and proposes an alert. Check who triggers it, who receives it and when. A plan can show design thinking without proving the circuit works.');
            else add(area,'p','Check how the proposed feature “'+feature[0]+'” connects “'+who[0]+'” to “'+need[0]+'”. A specific solution to a user problem can demonstrate design thinking in one sentence.');
            if(alert)add(area,'p','Ask how the user would notice the signal without disrupting others. What would make light or sound the better choice?');
            if(chosen.code==='8.S.3A')add(area,'p','Compare with level 3 if the idea is the student’s own. For level 4, look for an intentional visual and functional choice. Why would this design suit the user better than an alternative?','hint');
          }else add(area,'p','Who faces the problem? Look for a specific design choice that helps them. If only the need is described, check the sketches for the proposed solution.','hint');
        }else add(area,'p',hit.question,'hint');
        add(area,'p',chosen.desc,'sub');
      }
      const guide=add(area,'details');add(guide,'summary','Learning scale · 1–5');
      add(guide,'p',chosen.desc);add(guide,'p',criteria(chosen),'text');
      const reason=add(add(area,'label','Reason for this score'),'textarea');
      reason.value=draft?.reason||'';reason.placeholder='Explain how the quote meets this standard (12+ characters).';
      const note=add(add(area,'label','My private notes · optional'),'textarea');
      note.placeholder='Record your observations or why you agree or disagree.';
      note.value=old?.note||'';
      note.oninput=()=>{edited=true;};
      let grade=draft?.grade||'';
      const target=add(area,'p','','sub');
      const gap=add(add(area,'label','What is missing for the next level?'),'textarea');
      gap.placeholder='Identify the specific evidence still needed (8+ characters).';
      gap.value=draft?.gap||'';
      const buttons=add(area,'div','','row'),descriptor=add(area,'p','','sub');
      for(const band of scores)action(buttons,band,()=>{
        if(grade!==band){
          gap.value='';
          if(grade)reason.value='';
        }
        edited=true;grade=band;refresh();
      });
      const approve=action(area,existing?'Replace checked score':'Verify & approve',async()=>{
        const record={note:note.value.trim(),ai:draft||old?.ai,gap:grade==='5'?'':gap.value.trim(),source:evidence.source,quote:evidence.quote,reason:reason.value.trim(),grade,confirmed:true};
        if(!readyToApprove(record)||!supported(record,src)||stop.aborted||id!==sequence)return;
        if(old&&Object.keys(old).length&&!confirm('Replace the existing review for '+nameOf(chosen)+'?'))return;
        approve.disabled=true;
        await commit(chosen,{...record,...(old?.previous?{previous:old.previous}:{})});
      },'primary');
      action(area,existing?'Dismiss · Keep checked score':'Reject suggestion · Leave ungraded',()=>{
        answer.replaceChildren();
        add(answer,'p',existing?'Suggestion dismissed. Previous approval kept.':'Ungraded · No score saved.');
        edited=false;
      });
      function refresh(){
        for(const b of buttons.children)b.setAttribute('aria-pressed',String(grade===b.textContent));
        descriptor.textContent=grade?criteria(chosen).split('\n').find(x=>x.startsWith(grade+' '))||'':'Choose mastery from 1 to 5.';
        target.textContent=nextLevel(chosen,grade);
        gap.parentElement.hidden=!target.textContent;
        const candidate={...evidence,grade,reason:reason.value,gap:gap.value};
        approve.disabled=!supported(candidate,src)||!readyToApprove(candidate);
      }
      gap.oninput=reason.oninput=()=>{edited=true;refresh();};refresh();
    }
    check().catch(()=>{if(!stop.aborted){state.textContent='Unable to check this section. Use manual review below.';message('Check your connection and retry.',true);}});
  }
  const idx=src.findIndex(x=>x.label===initial);
  if(idx>=0)list.children[idx].click();
}
