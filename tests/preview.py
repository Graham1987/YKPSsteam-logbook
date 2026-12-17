"""Fictional guest, local emulator and simulated Ollama."""
import json
exec(open('tests/inbox.py').read().split('with sync_playwright()')[0])
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 t=page(b)
 def model(route):
  if route.request.url.endswith('show'):
   route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
   return
  prompt=route.request.post_data_json['prompt']
  if 'status equal' in prompt: data={'status':'ready'}
  else:
   assert 'Before sign-in' in prompt and 'Smart home' in prompt and 'Fictional' not in prompt
   data={'kind':'project','answer':'You can compare sensor readings in the model home.'}
  route.fulfill(json={'done':True,'response':json.dumps(data)})
 t.route('http://127.0.0.1:11434/api/*',model)
 teacher(t)
 expect(t.locator('#buddyAdmin')).to_contain_text('DeepSeek active',timeout=15000)
 s=page(b)
 s.click('#guidedNew')
 s.select_option('#sPrj','y8_extra')
 chat=s.locator('#steamBuddy')
 chat.locator('.open').click()
 chat.get_by_role('button',name='No',exact=True).click()
 chat.locator('form input').fill('What does Smart Home include?')
 chat.locator('form input').press('Enter')
 expect(chat.locator('.reply').last).to_contain_text('compare sensor readings',timeout=20000)
 for action in ['helpList','helpJoin','status','replyMuseum','flag']:
  assert s.request.post(url+'api/buddy',headers={'Origin':url[:-1],'Authorization':'Preview '+'a'*64},data={'action':action,'lesson':'x'}).status==403
 t.click('#bLock')
 t.wait_for_timeout(1000)
 print('PASS guest AI and access restrictions')
