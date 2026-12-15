"""Run against a disposable, empty local Pages instance with sync enabled."""
from playwright.sync_api import sync_playwright
import re
import base64

url = 'http://localhost:8788/'
errors = []
def page(browser):
    p = browser.new_page()
    p.set_default_timeout(10000)
    p.on("pageerror", lambda e: errors.append(str(e)))
    p.on('response',lambda r:print(r.status,r.url) if 'portfolio' in r.url else None)
    p.goto(url)
    p.wait_for_selector('#guidedContinue',state='attached')
    p.evaluate("guidedSplash.hidden=true")
    return p

def click(p,id):
    p.evaluate("id=>document.getElementById(id).click()",id)

def edit(p,text):
    p.evaluate("text=>{s1.value=text;s1.dispatchEvent(new Event('input'))}",text)
    p.wait_for_function("saveStatus.textContent.startsWith('Saved')")

def login(p,name='林小星',pin='567890'):
    click(p,'guidedContinue')
    p.fill('#sStu',name)
    p.fill('#sPin',pin)
    click(p,'bSetPin')
    p.wait_for_selector('#cloudCode')

def sync(p):
    p.wait_for_function("cloudNote.textContent.includes('Cloud saved')",timeout=16000)

with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=page(b)
    login(p)
    edit(p,'Fictional solar tower')
    p.set_input_files('#phIn',dict(name='pixel.png',mimeType='image/png',buffer=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=')))
    p.wait_for_selector('#phGrid img',state='attached')
    for i in range(1,3):
        with p.expect_download() as download:click(p,'bBackup')
        name=download.value.suggested_filename
        print(name)
        assert re.fullmatch(r'7A_Natural-Dyeing_林小星_\d{4}-\d\d-\d\d_\d\d-\d\d-\d\d_v00'+str(i)+'.html',name)
        assert 'Fictional solar tower' in download.value.path().read_text()
    sync(p)
    codes=[]
    def dialog(d):
        if d.default_value:codes.append(d.default_value)
        d.accept('567890')
    p.on('dialog',dialog)
    click(p,'cloudCode')
    p.fill('#stuPinPromptIn','567890')
    click(p,'stuPinConfirm')
    p.wait_for_timeout(300)
    code=codes[0]
    q=page(b)
    q.on('dialog',lambda d:d.accept(code if 'code' in d.message else ''))
    click(q,'guidedRecover')
    click(q,'cloudRecover')
    q.fill('#stuPinPromptIn','567890')
    click(q,'stuPinConfirm')
    q.wait_for_selector('#cloudCode')
    assert q.input_value('#s1')=='Fictional solar tower'
    assert q.locator('#phGrid img').count()==1
    edit(q,'Second device')
    q.wait_for_function("cloudNote.textContent.includes('pending')")
    sync(q)
    edit(p,'First device offline notes')
    p.wait_for_function("cloudNote.textContent.includes('Newer cloud')")
    p.reload()
    p.wait_for_selector('#guidedContinue',state='attached')
    p.evaluate("guidedSplash.hidden=true")
    login(p)
    assert p.input_value('#s1')=='First device offline notes'
    assert not errors,errors
    print('Browser recovery, evidence, conflict and reload passed')
    # Existing, pre-encryption draft and a matching legacy HTML export.
    t=page(b)
    t.evaluate("""async()=>{
      const pinHash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('567890'))),v=>v.toString(16).padStart(2,'0')).join('');
      const old={cls:'7A',stu:'Test Robin',prj:'y7_p1',st:{s1:'Old windmill'},rf:{},pinHash};
      localStorage.setItem('ykps_subs','{}');
      await new Promise(resolve=>{
        const req=indexedDB.open('ykps_logbook_v2');
        req.onsuccess=()=>{const tx=req.result.transaction('portfolios','readwrite');tx.objectStore('portfolios').put(old,'7A::test robin::y7_p1');tx.oncomplete=resolve;}
      });
    }""")
    t.reload()
    t.wait_for_selector('#guidedContinue',state='attached')
    t.evaluate("guidedSplash.hidden=true")
    login(t,'Test Robin')
    assert t.input_value('#s1')=='Old windmill'
    t.wait_for_function("saveStatus.textContent.startsWith('Saved')")
    t.evaluate("window.open=()=>null")
    with t.expect_download() as dl:click(t,'bSub1')
    print(dl.value.suggested_filename)
    assert 'Test-Robin' in dl.value.suggested_filename
    assert 'Old windmill' in dl.value.path().read_text()
    assert t.evaluate("localStorage.ykps_subs")=='{}'
    t.evaluate("navigator.serviceWorker.ready.then(()=>true)")
    t.context.set_offline(True)
    edit(t,'Offline turbine')
    t.reload()
    t.wait_for_selector('#guidedContinue',state='attached')
    t.evaluate("guidedSplash.hidden=true")
    login(t,'Test Robin')
    assert t.input_value('#s1')=='Offline turbine'
    t.context.set_offline(False)
    sync(t)
    u=page(b)
    click(u,'guidedRecover')
    u.set_input_files('#resumeHtmlIn',dict(name='old.html',mimeType='text/html',buffer=b'<script id="ykps-portfolio-data" type="application/json">{"cls":"7B","prj":"y7_p1","stu":"Test Owl","st":{"s1":"Legacy journal"}}</script>'))
    u.wait_for_function("s1.value==='Legacy journal'")
    assert not errors,errors
    print('Legacy draft, submission, offline reload, reconnect and legacy HTML passed')
