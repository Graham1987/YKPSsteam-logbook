const steps=[
  ['Find the work','In Received work, choose AI marking beside a student. Your teacher sign-in also opens private reviews. Class overview shows resubmissions and missing work against your roster. To practise without saving, choose Try marking Test.','inbox'],
  ['Choose one section','Click any section to check it against Year 7 or Year 8 standards. Switch to Standards to search across the whole submission. From the feedback editor, AI mark this section takes you straight to the answer.','sections'],
  ['Check the quote','Open View original to see the exact words highlighted in context. For verified scans you can also check the original page. If the evidence is weak, leave it ungraded.','evidence'],
  ['Approve a score','Check the evidence against the 1–5 scale. A 4 (A) shows solid understanding and application of the standard. A 5 (A*) shows exceptional mastery. Verify & approve saves a private score. Enter the checked scores in JumpRope yourself. The illustration uses fictional work.','approve'],
  ['Mark paper work','Open Assessment centre → Preliminary grades. Enter a student reference, choose the year and select New scan review. Add photos or a PDF, then choose Read all blank pages on device. Correct and confirm each page before marking. Use Save privately to keep the scan.','scan']
];
export function tutorial(parent){
  const popup=document.createElement('dialog');
  parent.append(popup);
  popup.setAttribute('aria-label','Teacher marking guide');
  popup.style.cssText='width:min(760px,94vw);height:auto;max-height:90dvh;padding:0;border:none;border-radius:16px;background:#fff;color:#164634;font:16px/1.5 system-ui';
  popup.innerHTML=`<div style="display:flex;flex-direction:column;max-height:89dvh">
    <div style="display:flex;align-items:center;justify-content:space-between;padding:12px 20px;background:#eaf4ec"><strong></strong><button>Skip</button></div>
    <section style="padding:0 20px 20px;overflow:auto" aria-live="polite"><h2></h2><p></p><img style="display:block;max-width:100%;margin:auto;border:1px solid #ceded1;border-radius:8px"></section>
    <div style="display:flex;justify-content:space-between;padding:12px 20px;border-top:1px solid #dae6de"><button>Back</button><button>Next</button></div></div>`;
  const find=selector=>popup.querySelector(selector);
  const [skip,back,next]=popup.querySelectorAll('button');
  for(const b of [skip,back,next])b.style.cssText='padding:9px 18px;border-radius:9px;border:1px solid #c1d8c9;background:white;color:#164634;font:600 15px system-ui;cursor:pointer';
  next.style.background='#075b40';next.style.color='white';
  let page=0;
  function show(){
    const [title,description,picture]=steps[page];
    find('strong').textContent='Marking guide · '+(page+1)+' / '+steps.length;
    find('h2').textContent=title;find('p').textContent=description;
    find('img').src=new URL('./tour/'+picture+'.jpg',import.meta.url).href;
    find('img').alt=title;
    find('section').scrollTop=0;
    back.disabled=!page;back.style.opacity=page?'1':'.4';
    next.textContent=page===steps.length-1?'Done':'Next';
  }
  const observer=new MutationObserver(()=>{if(!parent.isConnected||document.querySelector('#tchView').classList.contains('hidden'))popup.close();});
  observer.observe(document.getElementById('tchView'),{attributes:true,attributeFilter:['class']});
  observer.observe(document.body,{childList:true});
  popup.onclose=()=>{observer.disconnect();popup.remove();};
  skip.onclick=()=>popup.close();
  back.onclick=()=>{page--;show();};
  next.onclick=()=>{if(++page===steps.length)popup.close();else show();};
  show();popup.showModal();
}
