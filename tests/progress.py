"""Local fictional portfolio and simulated Chrome Prompt API."""
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page()
    p.goto('http://localhost:8797/')
    p.evaluate("""async()=>{
      const {quickMark}=await import('/teacher/quick.js');
      document.body.replaceChildren();
      window.reads=window.calls=0;
      Object.defineProperty(window,'LanguageModel',{value:{create:async()=>({
        destroy(){},append:async()=>{reads++},
        clone:async()=>({destroy(){},prompt:async(req,{signal})=>{
          calls++;
          if(calls===2)await new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason)));
          return JSON.stringify({grade:'3',quote:'I measured 25 cm',reason:'The student quantified the length.',gap:'Calculate the full area from both dimensions.'});
        }})
      })}});
      quickMark({host:document.body,automatic:true,language:true,signal:new AbortController().signal,
        changed(){},d:{marks:{},scans:[]},src:[{label:'Test',text:'I measured 25 cm'}],
        rows:['1A','2B','3A'].map(key=>({code:key,key:'S.'+key,name:key}))});
    }""")
    bar=p.locator('progress')
    expect(bar).to_have_js_property('value',1)
    expect(p.get_by_text('1 / 3 checked',exact=False)).to_contain_text('1s')
    p.get_by_role('button',name='Stop').click()
    expect(p.locator('blockquote')).to_have_count(1)
    p.get_by_role('button',name='Resume').click()
    expect(bar).to_have_js_property('value',3)
    assert p.evaluate('[reads,calls]')==[2,4]
    expect(p.locator('blockquote')).to_have_count(3)
    print('Stop, resume, elapsed time, evidence reuse passed')
