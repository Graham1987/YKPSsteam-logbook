"""Fictional practice only, local emulator. Simulate a slow Ollama and a successful retry."""
from pathlib import Path
exec(Path(__file__).with_name('inbox.py').read_text().split('def edit(')[0])
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=page(b)
    teacher(t)
    t.evaluate("localStorage.setItem('ykps.teacher.localDeepSeek.v1','deepseek-r1:8b')")
    paused=[]
    def local(route):
        if route.request.url.endswith('/show'):
            return route.fulfill(json={'model_info':{'local':True},'details':{'parameter_size':'8B'}})
        prompt=route.request.post_data_json['prompt']
        assert 'Fictional River' not in prompt and 'blue spiral' in prompt
        if not paused:
            paused.append(route)
            return
        route.fulfill(json={'done':True,'response':'{"grade":"4","quote":"chose a blue spiral","reason":"The student connects a deliberate pattern choice to recognition.","gap":"Test both patterns and document a change."}'})
    t.route('http://127.0.0.1:11434/api/*',local)
    t.click('#practiceTest')
    dlg=t.locator('#privateReview dialog')
    def click(name):dlg.get_by_role('button',name=name,exact=True).click()
    expect(dlg).to_contain_text('DeepSeek')
    click('Test live AI')
    expect(dlg).to_contain_text('generating feedback locally')
    t.wait_for_timeout(250)
    click('Show worked example')
    expect(dlg).to_contain_text('PREWRITTEN EXAMPLE')
    expect(dlg).to_contain_text('blue spiral')
    expect(dlg).to_contain_text('Creative Ideas · 3 / 5')
    expect(dlg).to_contain_text('For level 4')
    click('Return to practice')
    click('Test live AI')
    expect(dlg.locator('.quick')).to_contain_text('Creative Ideas · 3 / 5')
    expect(dlg.locator('.quick')).to_contain_text('For level 4')
    click('Approve in practice')
    expect(dlg).to_contain_text('Practice decisions')
    click('Lock & close')
    assert not errors,errors
    print('PASS rehearsal, interruption, fallback, retry and approval')
