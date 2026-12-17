"""Fictional submissions only. Run with local static server on localhost:8797."""
from playwright.sync_api import sync_playwright,expect
import hashlib,json,io
from reportlab.pdfgen import canvas
import os

url=os.getenv('REVIEW_TEST_URL','http://localhost:8797/')
line='I tested two coils and measured 15 volts.'
image='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAK+a/1sAAAAASUVORK5CYII='
work=dict(cls='7B',stu='Test River',prj='y7_p1',st=dict(s1=line),rf={},stagePhotos={'s1':'data:image/png;base64,'+image})
html='<script id="ykps-portfolio-data" type="application/json">'+json.dumps(work)+'</script>'
pdf=io.BytesIO()
c=canvas.Canvas(pdf)
for i in range(2):
    c.drawString(50,400,line)
    c.showPage()
c.save()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('TEST_CHROMIUM'),args=['--no-sandbox'])
    p=browser.new_page(ignore_https_errors=url.startswith('https://ykps-steam-logbook-dev.pages.dev/'))
    p.set_default_timeout(4500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda c:print(c.text[:140]) if c.type=='error' else None)
    p.add_init_script("""const attach=Element.prototype.attachShadow;
    Element.prototype.attachShadow=function(options){return attach.call(this,{mode:'open'})}""")
    if os.getenv('MOCK_AI'):
        p.add_init_script("""Object.defineProperty(window,'LanguageModel',{value:{
          availability:async()=> 'available',
          create:async()=>({destroy(){},prompt:async req=>Array.isArray(req)?
          'I tested two coils and measured 15 volts.':JSON.stringify({
             grade:'4',gap:'No explanation of the underlying physical principle.',quote:req.includes('7.ST.TSE.1')?'two coils':'fabricated quote',reason:'This compares the coils through a recorded test.'
          })})
        },configurable:true})""")
    p.goto(url)
    assert not p.locator('#guidedTeacher').count()
    p.click('#guideSkip')
    expect(p.locator('#focusVersion')).to_contain_text('Guided Edition 2.5')
    p.evaluate("h=>localStorage.setItem('ykps_teacher_hash',h)",hashlib.sha256(b'fictional teacher').hexdigest())
    p.evaluate("location.hash='teacher'")
    p.click('#twEnter')
    p.fill('#pwIn','fictional teacher')
    if p.locator('#deviceCode').is_visible(): p.fill('#deviceCode','local-test-only-xxxxxxxxxxxxxxxxxxxxxxxxxxxx')
    p.click('#pwOk')
    p.wait_for_selector('#tchView')
    p.set_input_files('#tchLoadHtmlIn',dict(name='sample.html',mimeType='text/html',buffer=html.encode()))
    p.wait_for_selector('[data-submission]',state='attached')
    p.evaluate("document.querySelector('[data-tnav=assessment]').click()")
    p.fill('#aSearch','Test River')
    p.locator('[data-submission]').first.click()
    p.locator('.a-rubric summary').first.click()
    assert p.locator('[data-band]').first.locator('option[value=A]').is_disabled()
    p.get_by_label('Student evidence source').first.select_option('s1')
    p.locator('[id^=aQuote_]').first.fill('two coils')
    p.locator('[id^=aReason_]').first.fill('The student documented both test coils.')
    p.locator('[data-band]').first.select_option('A')
    p.locator('[id^=aQuote_]').first.fill('nonexistent evidence')
    assert p.locator('[data-band]').first.input_value()==''
    p.click('#openPrivateGrades')
    dlg=p.locator('#privateReview dialog')
    btn=lambda x:dlg.get_by_role('button',name=x,exact=True)
    field=lambda x:dlg.get_by_label(x,exact=False)

    requested=[]
    observation='Two wires are visible beside an RGB LED.'
    def model(route):
        req=route.request
        if req.method=='OPTIONS':
            return route.fulfill(status=204,headers={'access-control-allow-origin':'*','access-control-allow-headers':'content-type','access-control-allow-methods':'POST, OPTIONS'})
        data=req.post_data_json
        requested.append((req.url, data))
        assert data['model']=='gemma3:4b'
        if req.url.endswith('/show'):
            assert 'images' not in data
            return route.fulfill(json={'details':{'parameter_size':'4B'},'model_info':{'local':True},'capabilities':['vision']})
        assert req.url.endswith('/generate') and data['images']==[image]
        assert 'Test River' not in data['prompt'] and line not in data['prompt']
        route.fulfill(json={'done':True,'response':json.dumps({'visible':observation,'unclear':'The wire ends cannot be traced.'})})
    p.route('http://127.0.0.1:11434/api/*',model)
    dlg.get_by_role('searchbox').fill('Test River')
    btn('Review with AI').click()
    assert not requested
    dlg.get_by_role('button',name='Review uploaded images for marking').click()
    dlg.get_by_text('Photo 1 · visual evidence / 图片证据',exact=True).click()
    btn('Inspect photo locally / 本机识别图片').click()
    expect(field('Visible evidence you can verify')).to_have_value(observation,timeout=15000)
    expect(dlg.get_by_text('AI could not verify · The wire ends cannot be traced.')).to_be_visible()
    field('7.ST.TSE.1').first.check()
    assert not dlg.get_by_role('option',name='Photo 1 · teacher-verified visual evidence').count()
    field('I verified this visual evidence').first.check()
    loc=field('Evidence source').first
    loc.select_option(label='Photo 1 · teacher-verified visual evidence')
    expect(field('Student work · select text here').first).to_have_value(observation)
    assert len(requested)==2
    btn('Save privately').click()
    expect(dlg.locator('footer')).to_contain_text('Saved privately')
    btn('Lock & close').click()
    p.click('#openPrivateGrades')
    btn('Resume review').click()
    dlg.get_by_role('button',name='Review uploaded images for marking').click()
    loc.select_option(label='Photo 1 · teacher-verified visual evidence')
    expect(field('Student work · select text here').first).to_have_value(observation)
    assert not errors, errors
    print('Photo review passed: selected bytes to local-only mocked Ollama; explicit teacher verification; source persisted.')
