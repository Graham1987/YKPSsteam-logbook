"""Disposable local Pages instance only. Fictional submissions."""
import hashlib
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
    p.evaluate('guidedSplash.hidden=true')
    return p
def teacher(t):
    t.evaluate('h=>localStorage.setItem("ykps_teacher_hash",h)',hashlib.sha256(b'fictional teacher').hexdigest())
    t.evaluate("location.hash='teacher'")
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
    t.select_option('#inboxProject','y7_p1')
    expect(t.locator('#inboxStatus')).to_contain_text('Connected')
    p.click('#guidedContinue')
    p.fill('#sStu','Fictional River')
    p.fill('#sPin','462815')
    p.click('#bSetPin')
    p.wait_for_selector('#cloudCode')
    edit(p,'I measured the length and width of the cardboard and calculated the area in square centimetres.')
    p.click('#guidedSubmit')
    send(p)
    send(p)
    assert 'Already submitted' in p.locator('#safetyUploadStatus').text_content()
    t.click('#inboxRefresh')
    expect(t.locator('#tGrid')).to_contain_text('Fictional River')
    edit(p,'I tested the cardboard prototype twice and changed the sides after the first test failed.')
    send(p)
    t.evaluate("dispatchEvent(new Event('online'))")
    expect(t.locator('#tGrid')).to_contain_text('Resubmitted')
    expect(t.locator('#tGrid')).to_contain_text('Fictional River')
    t.click('#bLock')
    assert not t.locator('#tGrid').text_content()
    t.reload()
    assert not t.locator('#guidedTeacher').count()
    t.evaluate('guidedSplash.hidden=true')
    teacher(t)
    expect(t.locator('#tGrid')).to_contain_text('Resubmitted')
    t.locator('#tGrid .tile').filter(has_text='Fictional River').first.click()
    t.click('#dtAssess')
    t.wait_for_selector('#aiForStudent')
    t.click('#aiForStudent')
    t.get_by_label('Review passphrase').fill('fictional review pass')
    t.get_by_label('Confirm passphrase').fill('fictional review pass')
    t.get_by_text('Create & open').click()
    expect(t.locator('dialog')).to_contain_text('Possible matches',timeout=40000)
    t.get_by_text('Use evidence',exact=True).first.click()
    assert t.get_by_label('Exact quotation').input_value() in 'I tested the cardboard prototype twice and changed the sides after the first test failed.'
    assert not t.get_by_label('Mastery out of 5').input_value()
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
