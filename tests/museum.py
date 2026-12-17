"""Isolated Pages emulator, fictional account, mocked local Ollama."""
import json
exec(open('tests/buddy.py').read().split(" mode('full')")[0]+"""
 def local(route):
  data=route.request.post_data_json
  if route.request.url.endswith('/show'):
   route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
   return
  assert 'Test Pomelo' not in data['prompt']
  if 'paper bridge' in data['prompt']: assert 'Museum of Useless' not in data['prompt']
  if 'LED stop' in data['prompt']:
   route.abort()
   return
  if 'pineapple' in data['prompt']: assert 'Museum of Useless' in data['prompt']
  if 'Museum of Useless' in data['prompt']:
   if '怎么测试' in data['prompt']: assert 'pineapple' in data['prompt']
   assert 'y8' in data['prompt'] and 'User needs' in data['prompt']
  reply={'status':'ready'} if 'status equal' in data['prompt'] else {'kind':'project','answer':'Test the input separately.'}
  route.fulfill(json={'done':True,'response':json.dumps(reply)})
 t.route('http://127.0.0.1:11434/api/*',local)
 mode('full')
 expect(admin.locator('#info')).to_contain_text('Ready')
"""+open('tests/buddy.py').read().split(" mode('full')")[1].split(" ask('Why")[0].replace(" s.fill('#sStu'", " s.select_option('#sPrj','y8_extra');s.fill('#sStu'")+"""
 assert not chat.get_by_text('Start Museum chat').count()
 admin.get_by_text('Minimise',exact=True).click()
 expect(admin.locator('dialog')).not_to_be_visible()
 expect(t.locator('#buddyAdmin')).to_contain_text('DeepSeek active')
 t.locator('#teacherGuide').click(trial=True)
 chat.get_by_text('Give me a hint').click()
 expect(chat.locator('.reply')).to_have_count(1)
 ask('Please write my reflection for me','your own')
 assert not any('askMuseum' in r for r in requests)
 chat.get_by_role('button',name='Yes',exact=True).click()
 ask('Can my pineapple dial light up?', 'Quick hint')
 expect(chat.locator('.reply').last).to_contain_text('Test the input separately.',timeout=20000)
 assert all('pineapple' not in r for r in requests)
 ask('怎么测试？','Quick hint')
 expect(chat.locator('.reply').last).to_contain_text('Test the input separately.',timeout=20000)
 chat.get_by_text('Change project context').click()
 chat.get_by_role('button',name='No',exact=True).click()
 ask('How do I test my paper bridge?', 'Quick hint')
 expect(chat.locator('.reply').last).to_contain_text('Test the input separately.',timeout=20000)
 ask('Why did my LED stop?', 'Quick hint')
 expect(chat.locator('.reply').last).to_contain_text('Quick hint',timeout=20000)
 ask('you idiot','Language flag sent')
 t.click('#buddyAdmin')
 expect(admin.locator('#queue')).to_contain_text('Automatic project help')
 admin.locator('#end').click()
 expect(admin.locator('#info')).to_contain_text('Lesson ended')
 assert not errors,errors
 print('PASS Museum')
""")
