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
