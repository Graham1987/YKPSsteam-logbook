from playwright.sync_api import sync_playwright,expect
import sys
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    for width,height,dpr in [(1190,850,2),(375,700,3),(320,560,2)]:
        p=browser.new_page(ignore_https_errors=True,device_scale_factor=dpr,viewport=dict(width=width,height=height))
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(7500)
        p.goto(sys.argv[1])
        p.wait_for_selector('#guideIntro img')
        p.locator('#guideIntro img').evaluate('img=>img.decode()')
        p.wait_for_timeout(3200)
        expect(p.locator('#guideStart')).to_be_visible()
        expect(p.locator('#guideNext')).to_be_hidden()
        assert p.evaluate('guideIntro.scrollWidth<=guideIntro.clientWidth')
        p.click('#guideStart')
        p.wait_for_selector('#guideNext')
        expect(p.locator('#guideIntro')).to_be_hidden()
        p.keyboard.press('Escape')
        expect(p.locator('#guideCount')).to_have_text('1 / 4')
        assert p.evaluate('guidedSplash.open && [...guidedSplash.querySelectorAll("article img")].filter(i=>i.naturalWidth>=i.clientWidth*devicePixelRatio).length===4 && guidedSplash.scrollWidth<=guidedSplash.clientWidth')
        p.click('#guideNext')
        expect(p.locator('#guideCount')).to_have_text('2 / 4')
        p.click('#guideBack')
        p.locator('#guidedSplash section').press('PageDown')
        expect(p.locator('#guideCount')).to_have_text('2 / 4')
        for step in [3,4]:
            p.click('#guideNext')
            expect(p.locator('#guideCount')).to_have_text(f'{step} / 4')
        p.click('#guideBegin')
        p.wait_for_selector('#guidedNew')
        p.reload()
        expect(p.locator('#guideStart')).to_be_visible()
        p.click('#guideSkip')
        p.wait_for_selector('#guidedNew')
        assert not errors,errors
        print('PASS',width)
