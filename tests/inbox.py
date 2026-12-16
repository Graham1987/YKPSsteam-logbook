"""Disposable local Pages instance only. Fictional submissions."""
import hashlib,os
student_name='Fictional River '+os.urandom(4).hex()
from playwright.sync_api import sync_playwright,expect
url='http://localhost:8797/'
errors=[]
def page(b):
    p=b.new_page()
    p.set_default_timeout(9000)
    p.on('pageerror',lambda e:(errors.append(str(e)),print('JS',e)))
    p.on('response',lambda r:print(r.status,r.url.split('?')[0]) if '/api/' in r.url else None)
    p.add_init_script('''const attach=Element.prototype.attachShadow;
    Element.prototype.attachShadow=function(){return attach.call(this,{mode:"open"})}''')
    p.goto(url)
    assert not p.locator('#guidedTeacher').count()
    p.click('#guideSkip')
    return p
def teacher(t):
    t.evaluate('h=>localStorage.setItem("ykps_teacher_hash",h)',hashlib.sha256(b'fictional teacher').hexdigest())
    t.evaluate("location.hash='teacher'")
    t.click('#twEnter')
    t.fill('#pwIn','fictional teacher')
    if t.locator('#deviceCode').is_visible(): t.fill('#deviceCode','local-test-only-xxxxxxxxxxxxxxxxxxxxxxxxxxxx')
    t.click('#pwOk')
    t.wait_for_selector('#tchView')
def edit(p,value):
    p.evaluate("v=>{s1.value=v;s1.dispatchEvent(new Event('input'))}",value)
    p.wait_for_function("saveStatus.textContent.startsWith('Saved')")
def send(p):
    with p.expect_download() as dl:p.evaluate("bSub1.click()")
    assert 'pinHash":"test' not in dl.value.path().read_text()
    p.wait_for_function("safetyUploadStatus.textContent.includes('Receipt')",timeout=18000)
    print(p.locator('#safetyUploadStatus').text_content())
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=page(b)
    t=page(b)
    teacher(t)
    t.click('#teacherGuide')
    tour=t.get_by_role('dialog',name='Teacher marking guide')
    for n in range(1,6):
        expect(tour).to_contain_text(f'{n} / 5')
        tour.locator('img').evaluate('img=>img.decode()')
        tour.get_by_text('Done' if n==5 else 'Next',exact=True).click()
    t.click('#practiceTest')
    practice=t.locator('#privateReview dialog')
    practice.locator('.choices button').first.click()
    expect(practice.locator('.answer')).to_contain_text('7.ST.TSE.2',timeout=40000)
    expect(practice.locator('blockquote')).to_contain_text('240 cm²')
    practice.get_by_text('Lock & close').click()
    t.select_option('#inboxProject','y7_p1')
    expect(t.locator('#inboxStatus')).to_contain_text('Connected')
    p.click('#guidedContinue')
    p.fill('#sStu',student_name)
    p.fill('#sPin','462815')
    p.click('#bSetPin')
    p.wait_for_selector('#cloudCode')
    edit(p,'I measured the length and width of the cardboard and calculated the area in square centimetres.')
    p.click('#guidedSubmit')
    send(p)
    send(p)
    assert 'Already submitted' in p.locator('#safetyUploadStatus').text_content()
    t.click('#inboxRefresh')
    expect(t.locator('#tGrid')).to_contain_text(student_name)
    edit(p,'I tested the cardboard prototype twice and changed the sides after the first test failed.')
    send(p)
    t.evaluate("dispatchEvent(new Event('online'))")
    expect(t.locator('#tGrid')).to_contain_text('Resubmitted')
    expect(t.locator('#tGrid')).to_contain_text(student_name)
    t.evaluate("document.getElementById('aSearch').value='no-matches'")
    t.click('#reviewAll')
    review=t.locator('#privateReview dialog')
    review.get_by_role('searchbox').fill(student_name)
    expect(review.get_by_text('Earlier versions',exact=False)).to_be_visible()
    review.get_by_role('button',name='Review with AI').click()
    expect(review.locator('.quick [role=status]')).to_be_visible()
    t.once('dialog',lambda d:d.accept())
    review.get_by_role('button',name='Lock & close').click()
    t.click('#bLock')
    assert not t.locator('#tGrid').text_content()
    t.reload()
    assert not t.locator('#guidedTeacher').count()
    t.click('#guideSkip')
    teacher(t)
    expect(t.locator('#tGrid')).to_contain_text('Resubmitted')
    t.locator('#tGrid .tile').filter(has_text=student_name).first.click()
    t.click('#dtAssess')
    t.wait_for_selector('#aiForStudent')
    mock=os.getenv('MOCK_AI')
    if mock:
        t.evaluate("""Object.defineProperty(window,'LanguageModel',{value:{
          availability:async()=> 'available',create:async()=>({destroy(){},prompt:async()=>JSON.stringify({
            grade:'4',quote:'changed the sides',reason:'The student describes an adjustment after a failed test.',
            gap:'No evaluation of the final result against the original target.'
          })})
        }})""")
    t.get_by_text('AI mark this section',exact=True).first.click()
    dlg=t.locator('#privateReview dialog')
    expect(dlg.locator('.answer blockquote')).to_be_visible(timeout=45000)
    dlg.get_by_text('View original',exact=False).first.click()
    assert dlg.locator('mark').inner_text() in 'I tested the cardboard prototype twice and changed the sides after the first test failed.'
    if mock:
        expect(dlg.locator('.answer')).to_contain_text('Suggested mastery · 4 / 5')
        dlg.get_by_text('3',exact=True).click()
        assert dlg.get_by_label('Reason for this score').input_value()==''
    assert dlg.get_by_text('Verify & approve').is_disabled()
    dlg.get_by_label('Reason for this score').fill('The failed test is followed by a specific change to the sides.')
    dlg.get_by_text('3',exact=True).click()
    assert dlg.get_by_text('Verify & approve').is_disabled()
    dlg.get_by_label('What is missing').first.fill('No retest demonstrating improved performance.')
    dlg.get_by_text('5',exact=True).click()
    assert dlg.get_by_label('What is missing').first.input_value()==''
    assert dlg.get_by_text('Verify & approve').is_disabled()
    dlg.get_by_text('3',exact=True).click()
    dlg.get_by_label('Reason for this score').fill('The failed test is followed by a specific change to the sides.')
    dlg.get_by_label('What is missing').first.fill('No retest demonstrating improved performance.')
    dlg.get_by_label('My private notes').first.fill('Fictional note on the revised sides.')
    dlg.get_by_text('Verify & approve').click()
    expect(dlg.locator('.quick .good')).to_contain_text('3 / 5')
    expect(dlg.locator('footer')).to_contain_text('Saved privately')
    dlg.get_by_text('Lock & close').click()
    t.click('#aiForStudent')
    expect(dlg.locator('.quick .good')).to_contain_text('Fictional note on the revised sides.')
    expect(dlg.locator('.quick .good')).to_contain_text('3 / 5')
    if mock:
        for text in ['Teacher decision · 3 / 5','Original AI suggestion · 4 / 5','an adjustment after a failed test','specific change to the sides','No retest','No evaluation']:
            expect(dlg.locator('.quick .good')).to_contain_text(text)
    t.evaluate('mStu.click()')
    expect(t.locator('#privateReview')).to_have_count(0)
    assert p.request.get(url+'api/submissions').status==401
    assert p.request.get(url+'api/submissions?verify',headers={'Authorization':'Bearer '+'a'*64}).status==403
    p.evaluate("location.hash='teacher'")
    expect(p.locator('#tchView')).to_be_hidden()
    p.evaluate("aiForStudent.click()")
    assert not p.locator('#privateReview').count()
    assert not errors,errors
    print('PASS')
