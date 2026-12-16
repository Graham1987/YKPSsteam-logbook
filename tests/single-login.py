"""Fictional teacher on the disposable Wrangler emulator, separate browser context."""
import subprocess
exec(open('tests/inbox.py').read().split('with sync_playwright()')[0])
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    t=page(b)
    # Seed a real pre-migration encrypted review without modifying any live site.
    legacy=subprocess.check_output(['git','show','22ed870:teacher/local.js']).decode()
    t.evaluate("""async src=>{
      const mod=await import(URL.createObjectURL(new Blob([src],{type:'text/javascript'})));
      const db=await mod.vault();await db.unlock('old fictional key');
      const record={id:'old',title:'Fictional archive',year:'7',marks:{},scans:[],text:[],notes:'private observation'};
      await db.save([{id:'old',title:record.title}],'old',record);db.close();
    }""",legacy)
    teacher(t)
    def reviews():
        t.evaluate('openPrivateGrades.click()')
        return t.locator('#privateReview dialog')
    dlg=reviews()
    dlg.get_by_text('Bring in older encrypted reviews').click()
    dlg.get_by_label('Previous review passphrase').fill('wrong fictional phrase')
    dlg.get_by_text('Import older reviews').click()
    expect(dlg.locator('footer')).to_contain_text('Originals are unchanged')
    dlg.get_by_label('Previous review passphrase').fill('old fictional key')
    dlg.get_by_text('Import older reviews').click()
    expect(dlg.get_by_text('Fictional archive')).to_be_visible()
    dlg.get_by_text('Lock & close').click()
    t.evaluate("newPwIn.value='new fictional password';bSavePw.click()")
    t.wait_for_function("!bSavePw.disabled && !newPwIn.value")
    t.click('#bLock')
    t.reload();t.click('#guideSkip')
    t.evaluate("location.hash='teacher'");t.click('#twEnter')
    t.fill('#pwIn','fictional teacher');t.click('#pwOk')
    expect(t.locator('#pwErr')).to_be_visible()
    t.fill('#pwIn','new fictional password');t.click('#pwOk')
    t.wait_for_selector('#tchView')
    dlg=reviews()
    dlg.get_by_text('Fictional archive').click()
    expect(dlg.get_by_text('Fictional archive',exact=False).first).to_be_visible()
    assert not dlg.locator('input[type=password]').count()
    t.evaluate('mStu.click()')
    expect(t.locator('#privateReview')).to_have_count(0)
    assert not errors,errors
    print('PASS encrypted import, wrong passphrase, password change, reload and lock')
