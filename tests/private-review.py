"""Fictional submissions only. Run with local static server on localhost:8797."""
from playwright.sync_api import sync_playwright,expect
import hashlib,json,io
from reportlab.pdfgen import canvas
import os

url=os.getenv('REVIEW_TEST_URL','http://localhost:8797/')
line='I tested two coils and measured 15 volts.'
work=dict(cls='7B',stu='Test River',prj='y7_p1',st=dict(s1=line),rf={})
html='<script id="ykps-portfolio-data" type="application/json">'+json.dumps(work)+'</script>'
pdf=io.BytesIO()
c=canvas.Canvas(pdf)
for i in range(2):
    c.drawString(50,400,line)
    c.showPage()
c.save()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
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
    if os.getenv('OLLAMA_CHECK'):
        def local(route):
            req=route.request
            data=req.post_data_json
            assert data['model']=='deepseek-r1:8b'
            if req.url.endswith('/show'):
                return route.fulfill(json={'details':{'parameter_size':'8B'},'model_info':{'local':True}})
            assert req.url.endswith('/generate')
            prompt=data['prompt']
            if 'status equal' in prompt:
                assert line not in prompt
                reply={'status':'ready'}
            else:
                assert line in prompt
                reply=dict(grade='4',quote='two coils' if '7.ST.TSE.1' in prompt else 'invented',reason='This compares the coils through a recorded test.',gap='Explain the underlying physical principle.')
            route.fulfill(json={'done':True,'response':json.dumps(reply)})
        p.route('http://127.0.0.1:11434/api/*',local)
        dlg.get_by_text('Marking AI · Chrome',exact=False).click()
        btn('Test & use DeepSeek').click()
        expect(dlg.locator('footer')).to_contain_text('DeepSeek is ready')
    dlg.get_by_role('searchbox').fill('Test River')
    btn('Review with AI').click()
    if os.getenv('AUTO_CHECK'):
        expect(btn('Approve & save')).to_have_count(1)
        expect(dlg.locator('.quick')).to_contain_text('For level 5')
        field('My observations').fill('Fictional teacher observation')
        btn('Approve & save').click()
        expect(dlg.locator('footer')).to_contain_text('Saved privately')
        btn('Lock & close').click()
        p.click('#openPrivateGrades')
        btn('Resume review').click()
        expect(dlg.locator('.quick .good')).to_contain_text('Fictional teacher observation')
        expect(dlg.locator('.quick .good')).to_contain_text('4 / 5')
        assert not errors,errors
        print('Automatic marking passed')
        browser.close()
        raise SystemExit
    dlg.locator('.manual > summary').click()
    field('7.ST.TSE.1').first.check()
    field('Evidence source').select_option(index=1)
    field('Exact quotation').fill('invented quotation')
    field('Why does').fill('The student connects test results with the coil design.')
    assert field('Mastery out of 5').is_disabled()
    field('Exact quotation').fill('measured 15 volts')
    field('Mastery out of 5').select_option('4')
    assert field('I verified the source').is_disabled()
    field('What is missing').fill('The student has not explained the physical mechanism.')
    field('I verified the source').check()
    expect(dlg.locator('.good:visible')).to_contain_text('7.ST.TSE.1')
    expect(dlg.locator('.good:visible')).to_contain_text('4 / 5')
    btn('Save privately').click()
    expect(dlg.locator('footer')).to_contain_text('Saved privately')
    btn('Lock & close').click()
    assert not p.locator('#privateReview').count()
    p.click('#openPrivateGrades')
    btn('Resume review').click()
    expect(dlg.locator('.good:visible')).to_contain_text('7.ST.TSE.1')
    expect(dlg.locator('.good:visible')).to_contain_text('4 / 5')
    btn('‹ Reviews').click()
    field('Student reference').fill('Paper review')
    btn('New scan review').click()
    dlg.locator('input[type=file]').first.set_input_files(dict(name='scan.pdf',mimeType='application/pdf',buffer=pdf.getvalue()))
    expect(dlg.locator('img')).to_have_count(2,timeout=10000)
    field('7.ST.TSE.1').first.check()
    if os.getenv('MOCK_AI'):
        btn('Read handwriting on device').first.click()
        expect(field('Exact transcription').first).to_have_value(line)
    else:
        field('Exact transcription').first.fill(line)
    assert not field('Evidence source').count()
    field('I checked this text').first.check()
    if os.getenv('MOCK_AI'):
        btn('Draft evidence-based grades').click()
        expect(dlg.locator('blockquote')).to_contain_text('two coils')
        assert not dlg.locator('.good:visible').count()
        btn('Use this evidence and reason').click()
        assert field('Mastery out of 5').input_value()==''
    field('Evidence source').select_option(index=1)
    field('Exact quotation').fill('two coils')
    field('Why does').fill('The two coil trials support the investigation.')
    field('Mastery out of 5').select_option('4')
    assert field('I verified the source').is_disabled()
    field('What is missing').fill('The student has not explained the physical mechanism.')
    field('I verified the source').check()
    expect(dlg.locator('.good:visible')).to_contain_text('Page 1')
    p.on('dialog',lambda d:d.accept())
    field('I checked this text').first.uncheck()
    assert not dlg.locator('.good:visible').count()
    btn('Lock & close').click()
    p.click('#openPrivateGrades')
    expect(btn('Resume review')).to_be_visible()
    p.evaluate('document.getElementById("mStu").click()')
    expect(p.locator('#privateReview')).to_have_count(0)
    assert not errors,errors
    print('Teacher grades, evidence checks, private storage and PDF pages passed')
