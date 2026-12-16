"""Run with the local Pages emulator and a fictional TEACHER_RECOVERY_CODE binding."""
import os
from playwright.sync_api import sync_playwright,expect
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    p=b.new_page()
    p.set_default_timeout(5000)
    p.goto(os.getenv('LOCAL_RECOVERY_URL','http://localhost:8797/'))
    p.click('#guideSkip')
    p.evaluate("location.hash='teacher'")
    p.click('#twEnter')
    p.fill('#teacherNew','Fictional password')
    p.fill('#teacherRepeat','Fictional password')
    p.fill('#teacherCode','z'*40)
    p.click('#teacherApply')
    expect(p.locator('#teacherNotice')).to_contain_text('rejected')
    assert not p.evaluate("localStorage.getItem('ykps_teacher_hash')")
    p.fill('#teacherCode',os.getenv('TEST_RECOVERY_CODE','local-test-only-'+'x'*28))
    p.click('#teacherApply')
    expect(p.locator('#teacherNew')).to_be_hidden()
    p.fill('#pwIn','Fictional password')
    p.click('#pwOk')
    p.wait_for_selector('#tchView')
    print('Fictional recovery verified on local Pages')
