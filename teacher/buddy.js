import {lessonPanel} from './lesson.js';
import {reasons} from '../buddy/ui.js';
const panels=new WeakMap();
export async function manage(session,background=false){
  if(!session?.verified||session.abort.signal.aborted)return;
  if(panels.has(session))return background?undefined:panels.get(session)();
  if(document.getElementById('buddySettings'))return;
  const host=document.createElement('div');host.id='buddySettings';document.body.append(host);
  const root=host.attachShadow({mode:'open'});
  root.innerHTML=`<style>
  :host{font:15px/1.5 system-ui}
  dialog{padding:0;border:none;border-radius:18px;color:#163f30;background:#f4f7f0;width:min(780px,95vw);max-height:92dvh}
  dialog::backdrop{background:#08271fcc}header,article,section{padding:16px 22px;background:white}
  header,.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
  header{position:sticky;top:0;border-bottom:3px solid #f7ca32}
  h2,h3,p{margin:4px 0 10px}strong,header div{flex:1}section,article{margin:12px;border-radius:12px}
  button,select,textarea{font:inherit;padding:9px 12px;border:1px solid #b7ceb7;border-radius:10px;color:inherit;background:white;max-width:100%}
  button{font-weight:600;cursor:pointer}button:disabled{opacity:.45}.go{background:#135339;color:white}small{display:block;color:#546a5d}
  textarea{box-sizing:border-box;width:100%;margin:6px 0}article p{overflow-wrap:anywhere}label{display:block;margin:12px 0}
  [role=status]{color:#784300;font-weight:600}
  </style><dialog aria-label="Buddy safety"><header><img src="/buddy/pomelo.webp" width="52" alt=""><div><strong>STEAM Buddy · Safety & flags</strong><div role="status">Loading…</div></div><button id="close">Close</button></header>
  <section><h3>Student access · All classes</h3>
  <label>Lesson mode <select id="mode"><option value="full">Project hints & Logbook help</option><option value="help">Assessment · Logbook help only</option><option value="off">Paused</option></select></label>
  <label><input id="reports" type="checkbox"> Allow manual reports and automatic inappropriate question flags from cloud-saved projects</label>
  <button id="save" class="go">Save settings</button>
  <p>Open chats check settings every minute. Offline students get Logbook help only unless already paused. Lesson settings guide use and cannot enforce exam security.</p>
  <details><summary>Always-on safeguards</summary><p>Buddy uses prewritten replies and optional teacher-approved DeepSeek follow-ups. Only a fixed topic ID is sent for a requested hint, using existing portfolio authentication. It checks for sensitive details, harmful language, unsafe activities and requests for completed work. Matching can miss or misinterpret messages. Urgent concerns need direct adult support.</p><p>While automatic project help is running, typed Extra Project questions, year, section and the last exchange are encrypted and relayed through Cloudflare to DeepSeek on this Mac. Replies are automatic and can be wrong. When automatic help is off, typed questions stay on the device. Automatic flags include the portfolio name and class only. Manual reports include a category and optional note without an attached name. Verify context privately before acting. Portfolio labels are self-entered and automated reports exclude message text. Reports expire after 30 days and are removed on the next inbox or report request. Follow school safeguarding procedures.</p></details></section>
  <section><div class="row"><strong id="count">Flagged questions & remarks</strong><button id="refresh">Refresh</button></div>
  <details><summary>Flag a concern yourself</summary><select id="reason" aria-label="Category"></select><textarea id="note" maxlength="240" placeholder="Brief summary without names or private details"></textarea><button id="flag">Add flag</button></details></section>
  <div id="flags"></div></dialog>`;
  const $=id=>root.getElementById(id),dlg=root.querySelector('dialog'),status=root.querySelector('[role=status]');
  if(!background)dlg.showModal();
  const launcher=document.getElementById('buddyAdmin'),label=launcher.textContent;
  let installed=false;
  function activity(mode){
    launcher.textContent=mode?label+' · '+mode:label;
    $('close').textContent=mode?'Minimise':'Close';
  }
  function dispose(){
    session.abort.signal.removeEventListener('abort',dispose);
    panels.delete(session);
    dlg.dispatchEvent(new Event('dispose'));
    dlg.close();
    launcher.textContent=label;
    host.remove();
  }
  session.abort.signal.addEventListener('abort',dispose,{once:true});
  panels.set(session,()=>{
    if(!dlg.open){dlg.showModal();request();}
  });
  function minimise(){
    if(!installed)return dispose();
    dlg.close();
    launcher.focus();
  }
  dlg.oncancel=e=>{e.preventDefault();minimise();};
  $('close').onclick=minimise;
  for(const [id,[label]] of Object.entries(reasons))$('reason').add(new Option(label,id));
  let revision,busy=false;
  const field=(parent,tag,text)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
  function render(data){
    revision=data.revision;
    $('mode').value=data.mode;$('reports').checked=!!data.reports;
    $('count').textContent='Flags · '+data.flags.filter(f=>!f.reviewed).length+' open';
    const list=$('flags');list.replaceChildren();
    if(!data.flags.length)field(list,'article','No flags received.');
    const auto=data.flags.filter(f=>f.reason==='language');
    const group=field(list,'details','');
    field(group,'summary','Profanity & inappropriate questions · 不当用语 · '+auto.filter(f=>!f.reviewed).length+' open');
    if(!auto.length)field(group,'p','No automatic flags.');
    for(const flag of data.flags){
      const automatic=flag.reason==='language';
      const card=field(automatic?group:list,'article','');
      field(card,'small',new Date(flag.created*1000).toLocaleString()+' · '+flag.kind+' · '+(flag.reviewed?'Reviewed':'Open'));
      if(automatic){
        field(card,'strong',flag.note);
        field(card,'p','Possible inappropriate question or language · Message private. Check the context with the student.');
      }else{field(card,'strong',reasons[flag.reason][0]);field(card,'p',flag.note||'No note supplied.');}
      if(!flag.reviewed)field(card,'button','Mark reviewed').onclick=()=>request({action:'review',id:flag.id});
      field(card,'button','Delete').onclick=()=>{if(confirm('Permanently delete this flag?'))request({action:'delete',id:flag.id});};
    }
  }
  async function request(body){
    if(busy)return;
    busy=true;status.textContent='Checking…';
    const lock=on=>root.querySelectorAll('button:not(#close),select,textarea,input').forEach(el=>el.disabled=on);
    lock(true);
    try{
      const r=await fetch('/api/buddy?admin',{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
        headers:{Authorization:'Bearer '+session.token,'Content-Type':'application/json'},
        cache:'no-store',redirect:'error',credentials:'omit',signal:AbortSignal.any([session.abort.signal,AbortSignal.timeout(15000)])});
      if(r.status===409)throw Error('Settings changed. Refresh first.');
      if(r.status===422)throw Error('Remove private details, links and line breaks.');
      if(!r.ok)throw Error('Could not update. Refresh or sign in again.');
      const data=await r.json();
      if(!host.isConnected||session.abort.signal.aborted)return;
      render(data);
      if(!installed){installed=true;lessonPanel(dlg,session,activity);}
      if(body?.action==='save')dlg.dispatchEvent(new Event('policy'));
      if(body?.action==='flag')$('note').value='';
      status.textContent=body?'Saved':'Teacher only';
    }catch(e){status.textContent=e.message;}
    finally{busy=false;lock(false);if(revision===undefined)$('save').disabled=true;}
  }
  $('refresh').onclick=()=>request();
  $('save').onclick=()=>request({action:'save',revision,mode:$('mode').value,reports:$('reports').checked});
  $('flag').onclick=()=>request({action:'flag',reason:$('reason').value,note:$('note').value});
  await request();
}
