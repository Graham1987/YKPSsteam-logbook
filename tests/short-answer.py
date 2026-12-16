"""Fictional responses, local browser without generative AI."""
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page()
    p.goto('http://localhost:8797/')
    for text in ['A lamp can alert students when they need help using a button.', '同学按按钮提醒老师有人提问。','Not sure']:
        p.evaluate("""async text=>{
          const {quickMark}=await import('/teacher/quick.js');
          document.body.replaceChildren();
          quickMark({host:document.body,rows:[{code:'8.S.3A',key:'S.3A',name:'Empathetic Creative Design',desc:'Design for users'}],
            src:[{label:'1. Empathize & User Need',text}],d:{year:8,marks:{},scans:[]},signal:new AbortController().signal,language:false});
        }""",text)
        p.locator('.choices button').first.click()
        expect(p.locator('.answer blockquote')).to_contain_text(text,timeout=25000)
        expect(p.locator('.answer')).to_contain_text('8.S.3A')
        expect(p.locator('.answer')).to_contain_text('Who faces' if text=='Not sure' else 'Compare with level 3')
        expect(p.get_by_text('Verify & approve')).to_be_disabled()
    print('PASS')
    p.evaluate("""async()=>{
      const {quickMark}=await import('/teacher/quick.js');
      document.body.replaceChildren();
      Object.defineProperty(window,'LanguageModel',{value:{create:async()=>({destroy(){},prompt:async text=>{
        if(!text.includes('Gardeners need a reminder')||!text.includes('My display flashes blue')) throw Error('Missing context');
        return JSON.stringify({grade:'3',quote:'My display flashes blue',reason:'A visual signal reminds gardeners when to water.',gap:'Explain why blue is visible in sunlight.'});
      }})}});
      quickMark({host:document.body,rows:[{code:'8.S.3A',key:'S.3A',name:'Empathetic Creative Design',desc:'Design for users'}],
        src:[{label:'1. Empathize & User Need',text:'Gardeners need a reminder'},{label:'Project brief',text:'My display flashes blue when plants need water.'}],
        d:{year:8,marks:{},scans:[]},signal:new AbortController().signal,language:true});
    }""")
    p.locator('.choices button').first.click()
    expect(p.locator('.answer')).to_contain_text('Suggested mastery · 3 / 5')
    expect(p.locator('.answer blockquote')).to_have_count(2)
    print('Paired evidence passed')
