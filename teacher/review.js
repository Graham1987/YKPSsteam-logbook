import {enabled,choose,testLocal,inspectPhoto} from './ollama.js';
import {quickMark} from './quick.js';
import {guides} from './guides.js';
import {nextLevel,readyToApprove,availability,transcribe,suggest,criteria,scores,standardsFor,vault,pages,scanLimit,cited,supported} from './local.js';

const style=`
:host{font:15px/1.5 system-ui;color:#17352e}
dialog{box-sizing:border-box;width:min(1190px,97vw);max-width:97vw;height:94dvh;max-height:94dvh;padding:0;border:0;border-radius:18px;color:inherit;background:#f3f6f3}
dialog::backdrop{background:#08271fc9}
*{box-sizing:border-box}header,footer,.row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
header,footer{padding:14px 22px;background:white;border-bottom:1px solid #d4dfd8;position:sticky;top:0;z-index:1}
footer{top:auto;bottom:0;border-top:1px solid #d4dfd8;margin-top:auto}
header div,footer span,.grow{flex:1}h1,h2,h3,p{margin:0 0 9px}h1{font-size:21px;margin:0}h2{font-size:18px}h3{font-size:16px}
small,.sub{color:#48635b;font-size:13px}main{padding:18px;flex:1}article,.panel{background:white;border:1px solid #d6e1db;border-radius:12px;padding:18px;margin-bottom:14px;overflow-wrap:anywhere}
.layout{display:grid;grid-template-columns:minmax(0, 2fr) minmax(0,3fr);gap:16px}
button,.pick,select,input,textarea{font:inherit;border:1px solid #a9bdb5;padding:9px 12px;background:white;border-radius:8px;color:#164d3c;max-width:100%}
button,.pick{font-weight:600;cursor:pointer;font-size:14px}button:hover,.pick:hover{background:#e8f3ed}button:disabled{opacity:.5;cursor:default}
.primary{background:#075b40;color:white}.primary:hover{background:#074631}.danger,.error{color:#a02720}
label{display:block;font-size:14px;font-weight:600;margin:9px 0}input:not([type=checkbox]),select,textarea{display:block;width:100%;margin-top:4px;font-weight:400}
textarea{min-height:85px;resize:vertical}input[type=checkbox]{accent-color:#075b40;margin-right:8px}
details{margin:10px 0}summary{cursor:pointer;font-weight:600}.text,blockquote{white-space:pre-wrap;overflow-wrap:anywhere}
blockquote,.hint{padding:12px;border-left:4px solid #b78525;margin:10px 0;background:#fffaed}
.good{color:#075b40;background:#e5f4ec;padding:9px;border-radius:8px;margin:8px 0}
img{max-width:100%;display:block;cursor:zoom-in}.zoom{overflow:auto;max-height:68vh}.zoom img{max-width:none;cursor:zoom-out}
.score{display:flex;align-items:center;gap:10px;padding:5px 0;font-variant-numeric:tabular-nums}
.score span{flex:1}.score strong{white-space:nowrap}
.lock{max-width:480px;margin:5vh auto}.shell{display:flex;flex-direction:column;min-height:100%}
.quickGrid{display:grid;grid-template-columns:minmax(240px,33%) minmax(0,1fr);gap:18px}
.choices{display:grid;gap:5px;margin-top:10px;max-height:48vh;overflow:auto}
.choices button{text-align:left;padding:12px}
.answer{background:#f6faf7;padding:17px;border-radius:12px;scroll-margin-top:105px;min-width:0}
.answer blockquote{font-size:17px}
.original{position:relative;max-height:220px;overflow:auto;padding:12px;background:white;border:1px solid #dae4dd}
mark{background:#ffe591}
.quick button[aria-pressed=true]{background:#d8f1df;border-color:#166242;color:#0c4836}
.quick .answer .row button{flex:1;font-size:18px}
.quick .answer .primary{width:100%}
@media(max-width:760px){.quickGrid{display:block}.choices{max-height:200px;margin-bottom:10px}.layout{display:block}main{padding:9px}article,.panel{padding:12px}header,footer{padding:10px}}
`;
function node(parent,tag,text,cls){
  const el=document.createElement(tag);
  if(text!==undefined)el.textContent=text;
  if(cls)el.className=cls;
  parent.append(el);return el;
}
function button(parent,label,fn,cls){
  const b=node(parent,'button',label,cls);b.type='button';b.onclick=fn;return b;
}
function input(parent,label,value='',type='text'){
  const box=node(parent,'label',label);
  const el=node(box,type==='area'?'textarea':'input');
  if(type!=='area')el.type=type;
  el.autocomplete='off';el.spellcheck=false;el.value=value;return el;
}
function select(parent,label,items,value){
  const el=node(node(parent,'label',label),'select');
  for(const [id,name] of items)el.add(new Option(name,id));
  el.value=value;return el;
}
function tick(parent,label,value,fn){
  const l=node(parent,'label',label),el=document.createElement('input');
  el.type='checkbox';el.checked=!!value;el.onchange=()=>fn(el.checked);l.prepend(el);return el;
}
function details(parent,title,open=false){
  const d=node(parent,'details');d.open=open;node(d,'summary',title);return d;
}
const photoLabel=i=>'Photo '+(i+1)+' · teacher-verified visual evidence';
function sources(d){
  return [...d.text,...d.scans.flatMap((s,i)=>[
    ...(s.confirmed&&s.text.trim()?[{label:'Page '+(i+1),text:s.text}]:[]),
    ...(s.visualConfirmed&&s.visual?.trim()?[{label:photoLabel(i),text:s.visual}]:[])
  ])];
}
function checked(m,src){return m?.confirmed && supported(m,src);}
function validate(d){
  const src=sources(d);
  for(const m of Object.values(d.marks)){
    if(/^(A[*]?|[B-E])$/.test(m.grade||'')||/^(A[*]?|[B-E])$/.test(m.ai?.grade||'')){
      m.previous={grade:m.grade,confirmed:m.confirmed,source:m.source,quote:m.quote,reason:m.reason,ai:m.ai};
    }
    if(!supported(m,src)){m.grade='';m.confirmed=false;}
    if(!supported(m.ai,src))delete m.ai;
  }
}
function fromRecord(rec,sections){
  const d=rec.data,text=[],images=[];
  const add=(label,content)=>{if(content?.trim())text.push({label,text:content});};
  add('Project brief',d.extra?.brief);
  for(const [k,label] of sections){
    add(label,d.st?.[k]||d.rf?.[k]);
    add(label+' · caption',d.stageCaptions?.[k]);
    if(d.stagePhotos?.[k])images.push(d.stagePhotos[k]);
    for(const [i,a] of (d.stageAttachments?.[k]||[]).entries()){
      images.push(a.src);add(label+' · attachment '+(i+1),a.caption);
    }
  }
  images.push(...(d.photos||[]));
  return {id:crypto.randomUUID(),title:d.cls+' · '+d.stu+' · '+d.prjT+' · '+(d.at||'Undated'),
    submission:rec.id,year:d.prj.startsWith('y8')?'8':'7',text,marks:{},notes:'',
    scans:images.filter(Boolean).map(src=>({src,text:'',confirmed:false}))};
}
export async function openReview({sessionKey,initial,practice=false,records,submissions,refresh,status:syncStatus,dateLabel,direct=false,active,years,sections,teacher}){
  if(!teacher()||document.querySelector('#privateReview'))return;
  const host=node(document.body,'div');host.id='privateReview';
  const root=host.attachShadow({mode:'closed'});node(root,'style',style);
  const dialog=node(root,'dialog'),shell=node(dialog,'div',undefined,'shell');
  const head=node(shell,'header'),title=node(head,'div');
  node(title,'small','ASSESSMENT CENTRE   /   TEACHER ONLY');node(title,'h1','Preliminary grades · 初评');
  const main=node(shell,'main'),footer=node(shell,'footer'),status=node(footer,'span');
  status.setAttribute('role','status');
  const abort=new AbortController();
  let deepSeek=enabled(),rehearse=false;
  if(practice)node(root,'style','dialog::backdrop{background:#103e30}');
  let watcher,matching,db,index=[],d=null,dirty=false,busy=false,timer,language=false;
  function message(s,bad=false){status.textContent=s;status.className=bad?'error':'';}
  function changed(){if(practice)return;dirty=true;message('Unsaved changes · Save privately before closing.');}
  function close(){
    matching?.abort();clearTimeout(timer);observer.disconnect();watcher?.disconnect();abort.abort();db?.close();d=null;index=[];
    main.replaceChildren();dialog.close();host.remove();
  }
  function leave(){if(!dirty||confirm('Discard unsaved review changes?'))close();}
  button(head,'Marking guide',async()=>{const {tutorial}=await import('./tutorial.js');if(teacher()&&!abort.signal.aborted)tutorial(shell);});
  button(head,'Lock & close',leave);
  dialog.oncancel=e=>{e.preventDefault();leave();};
  const observer=new MutationObserver(()=>{if(!teacher())close();});
  observer.observe(document.getElementById('tchView'),{attributes:true,attributeFilter:['class']});
  dialog.showModal();
  function resetTimer(){
    clearTimeout(timer);timer=setTimeout(async()=>{
      if(dirty&&d&&!busy&&!practice){
        try{await save();}catch{/* Always lock even if persistence fails. */}
      }
      close();
    },15*60*1000);
  }
  for(const name of ['keydown','pointerdown','input','scroll'])dialog.addEventListener(name,resetTimer,true);
  resetTimer();
  window.addEventListener('pagehide',close,{once:true,signal:abort.signal});
  async function run(label,fn){
    if(busy||abort.signal.aborted)return;
    busy=true;main.inert=true;footer.inert=true;message(label);
    try{await fn();}
    catch(e){if(!abort.signal.aborted)message(e.message||'Could not complete this action. Review manually.',true);}
    finally{main.inert=false;footer.inert=false;busy=false;}
  }
  async function save(){
    validate(d);
    const next=[{id:d.id,title:d.title,submission:d.submission},...index.filter(x=>x.id!==d.id)];
    await db.save(next,d.id,d);index=next;dirty=false;message('Saved privately on this device.');
  }
  const saveBtn=button(footer,'Save privately',()=>run('Saving…',save),'primary');saveBtn.hidden=true;
  async function enter(){
      index=db.index;
      language=deepSeek||['available','downloadable','downloading'].includes(await availability(false));
      if(!teacher()||abort.signal.aborted)return;
      if(direct&&records[0]){
        const saved=index.find(x=>x.submission===records[0].id);
        if(saved){d=await db.load(saved.id);validate(d);message('Saved privately on this device.');}
        else{d=fromRecord(records[0],sections);changed();}
        if(teacher()&&!abort.signal.aborted)editor();
      }else library();
  }
  function load(id){run('Opening review…',async()=>{d=await db.load(id);validate(d);dirty=false;editor();message('Saved privately on this device.');});}
  function library(){
    watcher?.disconnect();
    matching?.abort();
    d=null;dirty=false;saveBtn.hidden=true;main.replaceChildren();dialog.scrollTop=0;
    message('Private to this browser · No JumpRope connection');
    const settings=details(main,deepSeek?'Marking AI · DeepSeek on this Mac':'Marking AI · Chrome · Set up DeepSeek');
    node(settings,'p','Use local DeepSeek for new marking suggestions. Existing drafts and approved grades stay intact. Scans use the existing reader.');
    const link=node(settings,'a','1. Install Ollama for Mac');
    link.href='https://ollama.com/download/mac';link.target='_blank';link.rel='noopener noreferrer';
    node(settings,'p','2. Quit Ollama completely. Paste these lines into Terminal to allow this teacher site and download the model once.');
    const commands=node(settings,'pre','launchctl setenv OLLAMA_ORIGINS https://ykps-steam-logbook-dev.pages.dev\nopen -a Ollama\nsleep 5\nollama pull deepseek-r1:8b');
    commands.style.whiteSpace='pre-wrap';commands.style.overflowWrap='anywhere';
    button(settings,'Copy commands',async()=>{try{await navigator.clipboard.writeText(commands.textContent);message('Copied');}catch{message('Select and copy the commands above.');}});
    node(settings,'p','3. After the download, test below. Allow local network access if Chrome asks. After a restart you may need to repeat the first command and reopen Ollama.');
    button(settings,'Test & use DeepSeek',()=>run('Testing local DeepSeek without student work…',async()=>{
      try{await testLocal(AbortSignal.any([abort.signal,AbortSignal.timeout(120000)]));}
      catch(e){throw Error('DeepSeek test failed. '+e.message+' Check Ollama, the model download and Chrome local network permission.');}
      if(abort.signal.aborted||!teacher())return;
      choose(true);deepSeek=language=true;library();message('Local DeepSeek is ready.');
    }),'primary');
    if(deepSeek)button(settings,'Use Chrome AI',()=>run('Checking Chrome…',async()=>{
      const available=await availability(false);
      if(abort.signal.aborted||!teacher())return;
      choose(false);deepSeek=false;language=['available','downloadable','downloading'].includes(available);library();
    }));
    const inbox=node(main,'article');
    const head=node(inbox,'div',undefined,'row');
    const heading=node(head,'h2','','grow');
    button(head,'Refresh',()=>run('Checking submissions…',async()=>{
      await refresh();
      if(!abort.signal.aborted&&teacher()){draw();message(syncStatus());}
    }));
    const search=input(inbox,'Find a student, class or project','','search');
    const body=node(inbox,'div');
    function draw(){
      body.replaceChildren();
      const groups=submissions(),q=search.value.trim().toLowerCase();
      const label=r=>[r.data.stu,r.data.cls,r.data.prjT||r.data.prj].join(' · ');
      const shown=groups.filter(g=>label(g.current||g.empty[0]).toLowerCase().includes(q));
      const count=groups.reduce((n,g)=>n+Number(!!g.current)+Number(!!g.previous)+g.history.length+g.empty.length,0);
      heading.textContent='Submitted work · '+count+' received';
      node(body,'p',syncStatus(),'hint');
      if(!shown.length)node(body,'p',groups.length?'No matching work.':'No work loaded yet. Refresh after sync or import OneDrive files in Received work.');
      function entry(host,r,empty=false){
        const row=node(host,'div',undefined,'row');
        const info=node(row,'div',undefined,'grow');
        node(info,'strong',label(r));
        node(info,'p',dateLabel(r)+(r.direct?' · Direct':' · Imported'),'hint');
        if(empty){node(row,'span','No recognised evidence · Check original in Assessment Centre');return;}
        const existing=index.find(x=>x.submission===r.id);
        button(row,existing?'Resume review':'Review with AI',()=>{
          if(existing)return load(existing.id);
          d=fromRecord(r,sections);changed();editor();
        },'primary');
      }
      for(const g of shown){
        const block=node(body,'section');
        block.style.cssText='padding:12px 0;border-top:1px solid #ceded6';
        if(g.current)entry(block,g.current);
        const older=[g.previous,...g.history].filter(Boolean);
        if(older.length){
          const versions=details(block,'Earlier versions · '+older.length);
          for(const r of older)entry(versions,r);
        }
        for(const r of g.empty)entry(block,r,true);
      }
    }
    search.oninput=draw;draw();
    watcher=new MutationObserver(()=>{if(body.isConnected&&teacher())draw();});
    watcher.observe(document.getElementById("inboxStatus"),{childList:true});
    const current=submissions().map(g=>g.current).filter(Boolean);
    if(current.length){
      const another=details(inbox,'New assessment of the same work');
      const list=select(another,'Current submissions',current.map(r=>[r.id,r.data.cls+' · '+r.data.stu+' · '+r.data.prjT]),current[0].id);
      const task=input(another,'Assessment name');task.maxLength=120;
      button(another,'Start separate assessment',()=>{
        if(!task.value.trim())return message('Enter an assessment name.',true);
        d=fromRecord(current.find(x=>x.id===list.value),sections);
        d.title+=' · '+task.value.trim();changed();editor();
      });
    }
    if(db.legacy){
      const link=details(main,'Bring in older encrypted reviews');
      node(link,'p','Only older reviews need their original passphrase once. You can keep marking without it. Originals stay encrypted on this browser.');
      const previous=input(link,'Previous review passphrase','','password');
      button(link,'Import older reviews',()=>run('Checking older reviews…',async()=>{
        try{index=await db.importLegacy(previous.value);}
        catch(e){throw Error(e.name==='OperationError'?'Unable to unlock older reviews. Originals are unchanged.':'Import failed. Check storage or reopen reviews. Originals are unchanged.');}
        if(abort.signal.aborted)return;
        previous.value='';library();message('Older reviews copied. Use your teacher login from now on.');
      }));
    }
    const grid=node(main,'div',undefined,'layout');
    const card=node(grid,'article');
    node(card,'h2','Start with paper');
    const title=input(card,'Student reference and task');title.maxLength=160;
    const year=select(card,'Standards',[['7','Year 7'],['8','Year 8']],'7');
    button(card,'New scan review',()=>{
      if(!title.value.trim())return message('Enter a student reference and task.',true);
      d={title:title.value.trim(),year:year.value,id:crypto.randomUUID(),marks:{},scans:[],text:[],notes:''};
      changed();editor();
    },'primary');
    const saved=node(grid,'article');node(saved,'h2','Private reviews · '+index.length);
    if(!index.length)node(saved,'p','Saved reviews will appear here.');
    for(const r of index){
      const row=node(saved,'p',undefined,'row');
      button(row,r.title,()=>load(r.id),'grow');
      button(row,'Delete',()=>run('Deleting…',async()=>{
        if(!confirm('Permanently remove this private review and its scans?'))return message('Kept review.');
        const next=index.filter(x=>x.id!==r.id);await db.save(next,r.id);index=next;library();
      }),'danger');
    }
  }
  function editor(focus){
    watcher?.disconnect();
    const expanded=main.querySelector('.manual')?.open;
    saveBtn.hidden=practice;main.replaceChildren();dialog.scrollTop=0;
    const top=node(main,'div',undefined,'row');
    if(!practice)button(top,'‹ Reviews',()=>{if(!dirty||confirm('Discard unsaved changes?'))library();});
    node(top,'h2',d.title,'grow');

    const rows=standardsFor(d.year,years[d.year]),src=sources(d);
    matching?.abort();matching=new AbortController();
    const signal=matching.signal;
    if(practice){
      const practiceBox=node(main,'article');
      const controls=node(practiceBox,'div',undefined,'row');
      const engine=deepSeek?'DeepSeek':'Chrome AI';
      node(controls,'strong','Fictional work · '+engine+(language?'':' unavailable'),'grow');
      const test=button(controls,rehearse?'Return to sections':'Test live AI',()=>{
        rehearse=!rehearse;editor();
      },'primary');
      test.disabled=!language;
      button(controls,'Show worked example',()=>{
        matching.abort();
        main.replaceChildren();
        const card=node(main,'article');
        node(card,'small','FICTIONAL WORK · PREWRITTEN EXAMPLE · NO LIVE AI');
        node(card,'h2','7.ST.CD.1 · Creative Ideas · 3 / 5');
        const sketch=src.find(s=>s.label.startsWith('4. '));
        node(card,'strong',sketch.label);
        node(card,'blockquote',sketch.text);
        node(card,'h3','Why this score');
        node(card,'p','The blue spiral is a specific idea linked to the user’s need for recognition. The response names two sketches but does not show what makes this solution original or how the spiral improves recognition.');
        node(card,'h3','For level 4');
        node(card,'p','Show both sketches and explain which original feature makes the spiral easier to recognise than the alternative. Point to the shape, contrast or spacing that makes the difference.');
        button(card,'Return to practice',()=>{rehearse=false;editor();},'primary');
        message('Worked example only · No grade saved.');
      });
      node(practiceBox,'p',rehearse?'Checking the design standard using fictional work. The worked example is available at any time.':'Try a live design assessment or show a prepared example without waiting for AI.','sub');
      if(rehearse)node(practiceBox,'blockquote',src.find(s=>s.label.startsWith('4. ')).text);
      message('Practice only · Disconnect the projector before closing.');
    }
    if(src.length){
      quickMark({host:main,rows:rehearse?rows.filter(r=>r.key==='S.3A'):rows,src,d,signal,language,deepSeek,message,initial,practice,automatic:(!practice||rehearse)&&!initial&&!expanded&&!focus,changed,
        commit:async(row,record)=>run('Saving checked grade…',async()=>{
          d.marks[row.code]=record;delete d.drafts?.[row.code];changed();
          editor();
          if(practice){dirty=false;message('Practice only · Nothing was saved.');}
          else await save();
        })});
      initial=null;
    }
    if(practice)return;
    const advanced=details(main,'Original work, photos, scans & manual marking',!src.length||!!focus||expanded);advanced.className='manual';
    const grid=node(advanced,'div',undefined,'layout'),left=node(grid,'div'),right=node(grid,'div');
    const evidence=node(left,'article');node(evidence,'h2','1 · Student evidence');
    node(evidence,'p','Check the original work here. Cite a section, a verified page transcript or a verified photo observation in the grade form.','sub');
    for(const s of d.text)node(details(evidence,s.label),'p',s.text,'text');
    if(d.scans.length){
      const jump=button(top,'Review photos ('+d.scans.length+')',()=>{
        advanced.open=true;left.querySelector('.photo-evidence')?.scrollIntoView({block:'start'});
      });
      jump.setAttribute('aria-label','Review uploaded images for marking');
    }
    const uploads=node(evidence,'div',undefined,'row');
    function upload(label,camera){
      const l=node(uploads,'label',label,'pick'),f=node(l,'input');f.type='file';f.hidden=true;
      f.accept=camera?'image/*':'image/jpeg,image/png,image/webp,application/pdf';
      if(camera)f.setAttribute('capture','environment');else f.multiple=true;
      f.onchange=()=>run('Reading pages locally…',async()=>{
        const added=[];
        const files=Array.from(f.files);f.value='';
        for(const file of files){
          message('Reading '+file.name+' on this device…');
          added.push(...await pages(file,Math.max(0,scanLimit-d.scans.length-added.length),abort.signal,message));
          abort.signal.throwIfAborted();
        }
        d.scans.push(...added.map(src=>({src,text:'',confirmed:false})));changed();editor();
      });
    }
    upload('Add photos / PDF',false);upload('Camera',true);
    node(evidence,'small','Up to 30 pages · 75 MB per file · Click a page to zoom. Use clear, upright scans. Check every word and number before confirming.');
    async function readScan(scan){
      const blob=await (await fetch(scan.src,{signal:abort.signal})).blob();
      const value=await transcribe(blob,abort.signal,message);
      abort.signal.throwIfAborted();
      if(!value?.trim())throw Error('Empty transcript. Use a clearer photo or enter the text.');
      scan.text=value;changed();
    }
    if(d.scans.some(scan=>!scan.confirmed&&!scan.text)){
      button(evidence,'Read all blank pages on device',()=>run('Reading scans…',async()=>{
        let failed=0,read=0;
        for(const scan of d.scans){
          if(scan.confirmed||scan.text)continue;
          try{await readScan(scan);read++;}catch{abort.signal.throwIfAborted();failed++;}
        }
        editor();message('Read '+read+' pages. Check transcripts before confirming.'+(failed?' Review '+failed+' unreadable pages manually.':''),failed>0);
      }),'primary');
    }
    function resetGrades(){
      matching?.abort();delete d.drafts;
      for(const m of Object.values(d.marks)){delete m.ai;delete m.check;m.confirmed=false;m.grade='';}
      changed();
    }
    for(const [i,s] of d.scans.entries()){
      const card=node(left,'article',undefined,'photo-evidence');node(card,'h3','Page '+(i+1));
      const frame=node(card,'div'),img=node(frame,'img');img.loading='lazy';img.src=s.src;img.alt='Scanned work '+(i+1);img.onclick=()=>frame.classList.toggle('zoom');
      const photo=details(card,'Photo '+(i+1)+' · visual evidence / 图片证据',!!s.visual||!!s.visualUnclear);
      node(photo,'p','Optional: inspect just this photo with Gemma 3 on this Mac. Only what you verify below enters the marking draft. The photo is not sent to an online AI service.','sub');
      const setup=details(photo,'Local vision setup / 本机视觉模型设置');
      node(setup,'p','Keep Ollama running with this teacher site allowed. Install the free local vision model once:');
      node(setup,'pre','ollama pull gemma3:4b');
      const visual=input(photo,'Visible evidence you can verify / 可核实的图片证据',s.visual||'','area');
      visual.maxLength=700;visual.readOnly=!!s.visualConfirmed;
      visual.oninput=()=>{s.visual=visual.value;changed();};
      const uncertain=node(photo,'p',s.visualUnclear?'AI could not verify · '+s.visualUnclear:'','sub');
      if(!s.visualConfirmed){
        button(photo,'Inspect photo locally / 本机识别图片',()=>run('Checking photo '+(i+1)+' on this Mac…',async()=>{
          if(s.visual&&!confirm('Replace this unverified observation?'))return message('Observation kept.');
          const pictureSignal=AbortSignal.any([abort.signal,AbortSignal.timeout(120000)]);
          const {visible,unclear}=await inspectPhoto(s.src,pictureSignal);
          pictureSignal.throwIfAborted();
          if(!teacher())return;
          s.visual=visual.value=visible;s.visualUnclear=unclear;
          uncertain.textContent=unclear?'AI could not verify · '+unclear:'';
          changed();
          message(visible?'Compare the draft with Photo '+(i+1)+' before verifying it.':'Nothing clear enough to cite. Check the photo yourself.');
        }));
      }
      tick(photo,'I verified this visual evidence against the original photo',s.visualConfirmed,on=>{
        if(on&&!s.visual?.trim()){editor();return message('Describe a visible detail before verifying.',true);}
        // Replacing the evidence must not change unrelated checked grades.
        s.visualConfirmed=on;matching?.abort();delete d.drafts;
        const label=photoLabel(i);
        for(const m of Object.values(d.marks)){
          if(m.ai?.source===label)delete m.ai;
          if(m.source===label&&!on){m.source='';m.quote='';m.grade='';m.confirmed=false;}
        }
        changed();editor();const section=main.querySelector('.manual');section.open=true;
        section.querySelectorAll('.photo-evidence')[i]?.scrollIntoView({block:'start'});
      });
      const area=input(card,'Exact transcription',s.text,'area');
      area.readOnly=s.confirmed;
      area.oninput=()=>{s.text=area.value;changed();};
      if(!s.confirmed){
        button(card,'Read handwriting on device',()=>run('Transcribing…',async()=>{
          if(s.text&&!confirm('Replace the unverified transcription?'))return message('Transcription kept.');
          await readScan(s);area.value=s.text;
          message('Compare every word and number with the scan before verifying.');
        }));
      }
      tick(card,'I checked this text against the original page',s.confirmed,on=>{
        if(on&&(!s.text.trim()||/\[unclear\]/i.test(s.text))){editor();return message('Correct unclear text or enter only legible passages.',true);}
        if(Object.values(d.marks).some(m=>m.grade||m.ai)&&!confirm('Changing verified evidence resets preliminary grades. Continue?'))return editor();
        s.confirmed=on;resetGrades();editor();
      });
      button(card,'Remove page',()=>{
        if(!confirm('Remove this page and reset preliminary grades?'))return;
        d.scans.splice(i,1);resetGrades();for(const m of Object.values(d.marks)){m.quote='';m.source='';}editor();
      },'danger');
    }

    const standards=node(right,'article');node(standards,'h2','2 · Choose standards');
    button(standards,'Select all academic standards',()=>{
      for(const r of rows)d.marks[r.code]??={};
      changed();editor();
    });
    const picker=details(standards,'Selected standards · '+Object.keys(d.marks).length,!Object.keys(d.marks).length);
    for(const r of rows)tick(picker,(r.display||r.code)+' · '+r.name,d.marks[r.code],on=>{
      if(on)d.marks[r.code]={};
      else if(!Object.keys(d.marks[r.code]).length||confirm('Remove this standard and its review?'))delete d.marks[r.code];
      changed();editor();main.querySelector('.layout > div:last-child details').open=true;
    });
    const guidance=input(standards,'Additional marking guidance (optional)',d.notes,'area');
    guidance.oninput=()=>{
      if(Object.values(d.marks).some(m=>m.grade||m.ai)&&!confirm('Changing guidance resets preliminary grades. Continue?')){
        guidance.value=d.notes;return;
      }
      d.notes=guidance.value;resetGrades();renderMarks();
    };
    const selected=rows.filter(r=>d.marks[r.code]);
    const ai=button(standards,'Draft evidence-based grades',()=>run('Checking standards…',async()=>{
      for(const row of selected){
        const m=d.marks[row.code];if(m.confirmed||m.grade||m.ai)continue;
        message('Checking '+(row.display||row.code)+' against student work…');
        const result=await suggest(row,src,d.notes,AbortSignal.any([abort.signal,AbortSignal.timeout(120000)]),null,deepSeek);
        if(supported(result,src))m.ai=result;
        else m.check=true;
        changed();renderMarks();
      }
      message('Check the cited work before recording a grade. Save privately when ready.');
    }),'primary');
    ai.hidden=!language;ai.disabled=!language||!src.length||!selected.length;
    node(standards,'p','No evidence means no grade. AI uses submitted text, verified transcripts and visual observations you confirm against the original photo.','hint');
    const marks=node(right,'div');
    function renderMarks(){
      marks.replaceChildren();
      const summary=node(marks,'article');
      function updateSummary(){
        summary.replaceChildren();
        node(summary,'h2','3 · Mastery');
        node(summary,'p','Select a checked score to see the evidence and reason.','sub');
        for(const r of selected){
          const m=d.marks[r.code],code=r.display||r.code;
          if(!checked(m,src)){
            const line=node(summary,'div',undefined,'score sub');
            node(line,'span',code+' · '+r.name.split(' · ')[0]);
            node(line,'strong','—');continue;
          }
          const entry=details(summary,'');
          entry.className='good';
          const line=node(entry.firstChild,'span',undefined,'score');
          node(line,'span',code+' · '+r.name.split(' · ')[0]);
          node(line,'strong',m.grade+' / 5');
          node(entry,'p',m.source,'sub');
          node(entry,'p','“'+m.quote.trim()+'”','text');
          if(m.note)node(entry,'p','My notes · '+m.note,'text');
          if(supported(m.ai,src))node(entry,'p','AI suggestion · '+m.ai.grade+' / 5 · '+m.ai.reason,'text');
          node(entry,'p',m.reason,'text');if(m.gap)node(entry,'p','Next level · '+m.gap,'text');
        }
      }
      updateSummary();
      for(const r of selected){
        const m=d.marks[r.code],card=node(marks,'article');
        if(focus===r.code){focus=null;requestAnimationFrame(()=>card.scrollIntoView({block:'start'}));}
        node(card,'h3',(r.display||r.code)+' · '+r.name);
        const guide=details(card,'Standard and learning scale · '+r.code);
        node(guide,'p',r.desc);
        node(guide,'p',criteria(r),'text');
        const tips=guides[r.code];
        if(tips){
          node(guide,'strong','Evidence examples · not student evidence');
          node(guide,'p',tips.item+' · '+tips.project);
          node(guide,'p',tips.alternative);
          node(guide,'p',tips.examples.join(' · '),'sub');
        }
        if(m.previous){
          const old=details(card,'Previous letter review · not converted');
          for(const item of [m.previous,m.previous.ai])if(item?.grade)
            node(old,'p',[item.grade,item.source,item.quote,item.reason].filter(Boolean).join(' · '),'text');
        }
        if(m.ai&&supported(m.ai,src)){
          node(card,'strong','AI draft · '+m.ai.grade+' / 5');
          node(card,'blockquote',m.ai.source+'\n“'+m.ai.quote+'”');
          node(card,'p',m.ai.reason);
          if(m.ai.gap)node(card,'p','Next level · '+m.ai.gap);
          if(!m.confirmed)button(card,'Dismiss AI draft',()=>{delete m.ai;changed();renderMarks();});
          if(!m.confirmed)button(card,'Use this evidence and reason',()=>{
            Object.assign(m,{gap:'',source:m.ai.source,quote:m.ai.quote,reason:m.ai.reason,grade:'',confirmed:false});changed();renderMarks();
          });
        }else if(m.check)node(card,'p','Review manually · No verified AI citation.','hint');
        if(!src.length){node(card,'p','Awaiting student evidence.');continue;}
        const source=select(card,'Evidence source',[['','Select a section or page'],...src.map(s=>[s.label,s.label])],m.source||'');
        const original=input(card,'Student work · select text here',src.find(s=>s.label===m.source)?.text||'','area');
        original.readOnly=true;original.rows=5;
        const quote=input(card,'Exact quotation from this source',m.quote||'','area');
        button(card,'Cite selected text above',()=>{
          const value=original.value.slice(original.selectionStart,original.selectionEnd).trim();
          if(!value||!original.value.includes(value))return message('Select text from the chosen source.',true);
          quote.value=value;quote.oninput();
        });
        const reason=input(card,'Why does this evidence meet the descriptor?',m.reason||'','area');
        const note=input(card,'My private notes · optional',m.note||'','area');
        note.oninput=()=>{m.note=note.value;changed();updateSummary();};
        const band=select(card,'Mastery out of 5',[['','Ungraded'],...scores.map(b=>[b,b+' / 5'])],m.grade||'');
        const target=node(card,'p','','sub');
        const gap=input(card,'What is missing for the next level? (8+ characters)',m.gap||'','area');
        const proof=node(card,'p',undefined,'sub');
        const check=tick(card,'I verified the source and the grade against the standard',m.confirmed,on=>{
          m.confirmed=on&&readyToApprove(m)&&supported(m,src);changed();updateSummary();
        });
        function refresh(){
          band.disabled=!cited(m,src);check.disabled=!supported(m,src)||(!m.confirmed&&!readyToApprove(m));
          target.textContent=nextLevel(r,m.grade);
          gap.parentElement.hidden=!target.textContent;
          proof.textContent=band.disabled?'Use the whole response for quotes under 4 characters. Add an exact quote and explain the link to the descriptor (12+ characters).':'Exact quotation matched. Check its relevance before confirming.';
        }
        function revise(){
          m.source=source.value;m.quote=quote.value;m.reason=reason.value;
          m.gap=gap.value='';m.grade=band.value='';m.confirmed=check.checked=false;
          changed();refresh();
          updateSummary();
        }
        source.onchange=()=>{original.value=src.find(s=>s.label===source.value)?.text||'';quote.value='';revise();};
        quote.oninput=reason.oninput=revise;
        gap.oninput=()=>{m.gap=gap.value.trim();m.confirmed=check.checked=false;changed();refresh();updateSummary();};
        band.onchange=()=>{
          if(m.grade&&m.grade!==band.value){
            m.reason=reason.value='';m.grade=band.value='';m.gap=gap.value='';
            m.confirmed=check.checked=false;changed();refresh();updateSummary();reason.focus();
            return message('Explain the revised decision, then choose its score.');
          }
          m.gap=gap.value=(m.ai?.grade===band.value&&m.ai.quote===m.quote&&m.ai.reason===m.reason?m.ai.gap:'')||'';
          m.grade=cited(m,src)?band.value:'';m.confirmed=check.checked=false;changed();refresh();updateSummary();};
        refresh();
      }
    }
    renderMarks();
  }
  if(practice){
    if(!records[0]||records[0].id!=='practice-test'){close();return;}
    d=fromRecord(records[0],sections);
    language=deepSeek||(await availability(false))==='available';
    if(!abort.signal.aborted)editor();
    return;
  }
  try{
    db=await vault(sessionKey);
    if(abort.signal.aborted||!teacher()){db.close();return;}
    await enter();
  }catch(e){
    message(e.name==='OperationError'?'Reviews are protected by an earlier teacher password. Use teacher recovery to restore that password on this browser.':'Private storage unavailable. Reopen reviews and check browser permissions.',true);
  }
}
