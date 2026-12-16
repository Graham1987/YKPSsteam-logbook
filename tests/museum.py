"""Isolated Pages emulator, fictional account, mocked local Ollama."""
import json
exec(open('tests/buddy.py').read().split(" mode('full')")[0]+"""
 mode('full')
 def local(route):
  data=route.request.post_data_json
  if route.request.url.endswith('/show'):
   route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
   return
  assert 'Test Pomelo' not in data['prompt']
  reply={'status':'ready'} if 'status equal' in data['prompt'] else {'answer':'Test the input separately.'}
  route.fulfill(json={'done':True,'response':json.dumps(reply)})
 t.route('http://127.0.0.1:11434/api/*',local)
 admin.locator('#museum').click()
 expect(admin.locator('#info')).to_contain_text('Ready')
"""+open('tests/buddy.py').read().split(" mode('full')")[1].split(" ask('Why")[0].replace(" s.fill('#sStu'", " s.select_option('#sPrj','y8_extra');s.fill('#sStu'")+"""
 chat.get_by_text('Start Museum chat').click()
 ask('Can my pineapple dial light up?', 'Waiting')
 expect(admin.locator('#question')).to_contain_text('pineapple',timeout=17000)
 expect(admin.locator('#response')).to_have_value('Test the input separately.')
 assert all('pineapple' not in r for r in requests)
 expect(chat.locator('.reply').last).not_to_contain_text('Test the input')
 admin.locator('#response').fill('Try reading the dial first.')
 admin.locator('#approve').click()
 expect(chat.locator('.reply').last).to_contain_text('reading the dial',timeout=15000)
 ask('怎么测试？','Waiting')
 expect(admin.locator('#question')).to_contain_text('怎么测试',timeout=16000)
 expect(admin.locator('#previous')).to_contain_text('reading the dial')
 admin.locator('#redirect').click()
 expect(chat.locator('.reply').last).to_contain_text('in person',timeout=16000)
 admin.locator('#end').click()
 expect(admin.locator('#info')).to_contain_text('Lesson ended')
 assert not errors,errors
 print('PASS Museum')
""")
