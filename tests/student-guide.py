from playwright.sync_api import sync_playwright
import sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,h in [(1190,850),(375,700)]:
  p=b.new_page(ignore_https_errors=True,viewport=dict(width=w,height=h))
  p.on('pageerror',lambda e:print(str(e)))
  p.set_default_timeout(7000)
  p.goto(sys.argv[1])
  p.wait_for_selector('#guideBegin')
  p.keyboard.press('Escape');p.wait_for_timeout(1550)
  assert p.locator('#guidedSplash').is_visible()
  assert p.evaluate('guidedSplash.open && [...guidedSplash.querySelectorAll("img")].filter(i=>i.naturalWidth>0).length===4 && guidedSplash.scrollWidth<=guidedSplash.clientWidth')
  p.click('#guideBegin')
  p.wait_for_selector('#guidedNew')
  p.reload();p.wait_for_selector('#guideBegin')
  print('PASS',w)
