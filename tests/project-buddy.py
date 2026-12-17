"""Open the generated Netlify student entry point with synthetic policy only."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from threading import Thread
from functools import partial
from tempfile import TemporaryDirectory
import os, subprocess
from playwright.sync_api import expect, sync_playwright
root = Path(__file__).resolve().parents[1]
with TemporaryDirectory() as td:
    build = Path(td)/'netlify'
    subprocess.run(['python', str(root/'cloudflare/student-site.py'), str(build)], check=True)
    server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=build))
    Thread(target=server.serve_forever, daemon=True).start()
    url = f'http://127.0.0.1:{server.server_port}'
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'), args=['--no-sandbox'])
        p = b.new_page(viewport={'width':390,'height':780},service_workers='block',permissions=['clipboard-read','clipboard-write'])
        posted=[]
        errors=[]
        p.on('pageerror',lambda err:errors.append(str(err)))
        def mock(r):
            if r.request.method!='GET':
                posted.append(r.request.method)
                return r.abort()
            return r.fulfill(json={'mode':'full','reports':0}, headers={'Access-Control-Allow-Origin':url})
        p.route('**/api/buddy', mock)
        p.goto(url,wait_until='domcontentloaded')
        p.locator('#guideSkip').click()
        p.locator('#sPrj').evaluate("s=>s.value='y8_otto'")
        chat=p.locator('#steamBuddy')
        chat.locator('.open').click()
        expect(chat.locator('main')).to_contain_text('Live AI unavailable · Instant hints')
        field=chat.locator('form input')
        def ask(q):
            field.fill(q)
            field.press('Enter')
            return chat.locator('.reply').last
        wire=ask('I am trying to connect an RGB LED, a buzzer, and a button to an Arduino Uno board. Recommend where I am going to connect my wires to')
        expect(wire).to_contain_text('Keyestudio shield')
        expect(wire).to_contain_text('active or passive')
        expect(wire).not_to_contain_text('semicolon')
        code=ask('Can I see code for my Arduino button?')
        expect(code.locator('pre code')).to_contain_text('INPUT_PULLUP')
        code.get_by_role('button',name='Copy code').click()
        expect(code.get_by_role('status')).to_have_text('Code copied.')
        assert p.evaluate('navigator.clipboard.readText()') == code.locator('pre code').text_content()
        localized=ask('Arduino Uno 的 RGB 灯、蜂鸣器和按钮怎么接线？')
        expect(localized).to_contain_text('扩展板')
        expect(localized).to_contain_text('蜂鸣器')
        assert not errors, errors
        assert not posted, posted
        print('PASS generated Netlify student entry: exact bilingual wiring, code copy, immediate local reply without AI or any POST')
        b.close()
    server.shutdown()
