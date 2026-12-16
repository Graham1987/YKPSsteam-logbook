"""Isolated Pages emulator, fictional account, mocked local Ollama."""
import json
exec(open('tests/buddy.py').read().split(" mode('full')")[0]+"""
 mode('full')
 def local(route):
  data=route.request.post_data_json
  if route.request.url.endswith('/show'):
   route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
   return
  assert 'Test Pomelo' not in data['prompt'] and 'pineapple' not in data['prompt']
  reply={'status':'ready'} if 'status equal' in data['prompt'] else {'en':'What could you observe about the light?', 'zh':'你可以观察灯的什么特点？'}
  route.fulfill(json={'done':True,'response':json.dumps(reply)})
 t.route('http://127.0.0.1:11434/api/*',local)
 admin.locator('#start').click()
 expect(admin.locator('#info')).to_contain_text('Ready')
"""+open('tests/buddy.py').read().split(" mode('full')")[1].split(" ask('Why")[0]+"""
 ask('Please write my reflection for me','your own')
 assert not chat.get_by_text('Ask for a class hint').count()
 ask('Why is my LED not working? pineapple','Disconnect')
 chat.get_by_text('Ask for a class hint').click()
 expect(chat.locator('.reply').last).to_contain_text('waiting')
 assert all('pineapple' not in r for r in requests)
 expect(admin.locator('#draft')).to_be_visible(timeout=18000)
 expect(chat.locator('.reply').last).not_to_contain_text('observe about')
 admin.locator('#share').click()
 expect(admin.locator('#info')).to_contain_text('Shared')
 expect(chat.locator('.reply').last).to_contain_text('observe about',timeout=19000)
 admin.locator('#end').click()
 expect(admin.locator('#info')).to_contain_text('Lesson ended')
 assert not s.request.get(url+'api/buddy').json().get('ai')
 assert not errors,errors
 print('PASS lesson')
""")
