"""Disposable teacher dashboard, mocked local model only."""
import json
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
exec(open('tests/inbox.py').read().split('with sync_playwright()')[0])
server=ThreadingHTTPServer(('127.0.0.1',0),SimpleHTTPRequestHandler)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://localhost:{server.server_port}/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
 t=b.new_page(service_workers='block')
 t.set_default_timeout(9000)
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda d:(errors.append(d.message),d.dismiss()))
 t.add_init_script('const a=Element.prototype.attachShadow;Element.prototype.attachShadow=function(){return a.call(this,{mode:"open"})}')
 def api(route):
  u=route.request.url
  if u.endswith('/api/submissions?connect'): return route.fulfill(json={'token':'1'*64})
  if u.endswith('/api/submissions?verify'): return route.fulfill(status=204)
  return route.fulfill(json={'messages':[],'mode':'full','flags':[],'revision':1})
 t.route('**/api/**',api)
 t.goto(url)
 t.click('#guideSkip')
 assert not t.locator('#teacherAssistant').count()
 prompts=[]
 def local(route):
  if route.request.url.endswith('show'):
   return route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
  assert route.request.post_data_json['model']=='deepseek-r1:8b'
  prompt=route.request.post_data_json['prompt']
  prompts.append(prompt)
  if 'missing submission X' in prompt:return route.abort()
  result={'status':'ready'} if 'status equal' in prompt else {'answer':'Inspect the fictional inbox.'}
  route.fulfill(json={'done':True,'response':json.dumps(result)})
 t.route('http://127.0.0.1:11434/api/*',local)
 # Reproduce dropped external scripts. Teacher Buddy can still run its local test.
 t.route('**/teacher/assistant.js*',lambda route:route.abort())
 t.route('**/teacher/ollama.js*',lambda route:route.abort())
 teacher(t)
 t.click('#teacherAssistant')
 p=t.locator('aside[aria-label="Teacher dashboard help"]')
 p.get_by_role('button',name='Test DeepSeek',exact=True).click()
 log=p.get_by_role('log')
 expect(log).to_contain_text('DeepSeek responded')
 assert prompts and all('Fictional River' not in x for x in prompts)
 def ask(q):
  p.locator('input').fill(q)
  p.locator('input').press('Enter')
 sent=len(prompts)
 ask('so talk me through this teacher page')
 expect(log).to_contain_text('Start in Received work')
 assert len(prompts)==sent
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
 print('PASS teacher entry point, module outage, synthetic DeepSeek answer, fallback, privacy and lock')
