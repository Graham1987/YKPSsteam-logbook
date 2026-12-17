"""Disposable teacher dashboard, mocked local model only."""
import json
exec(open('tests/inbox.py').read().split('with sync_playwright()')[0])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=page(b)
 assert not t.locator('#teacherAssistant').count()
 prompts=[]
 def local(route):
  if route.request.url.endswith('show'):
   return route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
  prompt=route.request.post_data_json['prompt']
  prompts.append(prompt)
  if 'missing submission X' in prompt:return route.abort()
  result={'status':'ready'} if 'status equal' in prompt else {'answer':'Inspect the fictional inbox.'}
  route.fulfill(json={'done':True,'response':json.dumps(result)})
 t.route('http://127.0.0.1:11434/api/*',local)
 teacher(t)
 t.click('#teacherAssistant')
 p=t.locator('aside[aria-label="Teacher dashboard help"]')
 p.get_by_text('Test DeepSeek',exact=True).click()
 log=p.get_by_role('log')
 expect(log).to_contain_text('DeepSeek responded')
 def ask(q):
  p.locator('input').fill(q)
  p.locator('input').press('Enter')
 ask('What about my inbox?')
 expect(log).to_contain_text('fictional inbox')
 p.get_by_text('Minimise').click()
 expect(p).not_to_be_visible()
 t.click('#teacherAssistant')
 ask('missing submission X')
 expect(log).to_contain_text('Open Received work')
 assert 'fictional inbox' in prompts[-1]
 p.get_by_text('Clear chat').click()
 expect(log).to_be_empty()
 p.get_by_text('Help queue',exact=True).click()
 expect(log).to_contain_text('oldest first')
 p.get_by_text('Lock',exact=True).click()
 expect(t.locator('#teacherAssistant')).to_have_count(0)
 expect(p).to_have_count(0)
 assert not errors,errors
 print('PASS teacher help')
