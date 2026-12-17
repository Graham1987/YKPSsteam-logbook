"""Student entry point, fictional preview, encrypted mocked relay, no real data."""
import os,time,json
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright,expect

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path=='/fixture':
            body=b'''<!doctype html><select id="sPrj"><option value="y8_extra">Extra</option></select>
            <script type="module">
            import {setup} from '/buddy/ui.js?v=instant1';
            import {museumKeys,channel} from '/buddy/guide.js';
            window.keys=await museumKeys();
            window.encode=async ({key,id})=>{
              const link=await channel(window.keys.secret,key,'lesson-demo',id);
              return link.seal(JSON.stringify({text:'Try one input by itself.',flag:false,fallback:false}),'reply');
            };
            setup({endpoint:'/api/buddy',context:()=>({key:'preview',show:true,stage:'s1'}),auth:async()=>null});
            </script>'''
            self.send_response(200);self.send_header('Content-Type','text/html');self.end_headers();self.wfile.write(body)
        else: super().do_GET()
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://localhost:{server.server_port}'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),args=['--no-sandbox'])
    for outcome in ('late-reply','offline'):
        p=b.new_page()
        p.goto(url+'/fixture');p.wait_for_function('window.keys?.key')
        key=p.evaluate('keys.key')
        submitted={};calls=[]
        def route(r):
            if r.request.method=='GET':return r.fulfill(json={'mode':'full','museum':{'lesson':'lesson-demo','key':key}})
            data=r.request.post_data_json;calls.append(data['action'])
            assert 'pineapple' not in json.dumps(data)
            if data['action']=='askMuseum':
                submitted.update(data)
                if outcome=='offline':return r.abort()
                return r.fulfill(json={'ok':True})
            if calls.count('readMuseum')<2:return r.fulfill(json={'answer':None})
            return r.fulfill(json={'answer':p.evaluate('data=>window.encode(data)',submitted)})
        p.route('**/api/buddy',route)
        chat=p.locator('#steamBuddy')
        chat.locator('.open').click()
        chat.get_by_role('button',name='Yes',exact=True).click()
        box=chat.locator('form input')
        def ask(q):
            box.fill(q);box.press('Enter')
        start=time.monotonic();ask('Can my pineapple dial light up?')
        first=chat.locator('.reply').first
        expect(first).to_contain_text('Quick hint',timeout=700)
        assert time.monotonic()-start<1
        expect(box).to_be_enabled()
        if outcome=='late-reply':
            ask('Why is my LED not working?')
            expect(chat.locator('.reply').nth(1)).to_contain_text('Quick hint',timeout=700)
            expect(first).to_contain_text('Try one input by itself.',timeout=10000)
            expect(first).to_contain_text('Quick hint')
            assert calls.count('askMuseum')==1
        else:
            expect(first.locator('small')).to_have_count(0)
            expect(first).not_to_contain_text('Waiting')
            expect(first).to_contain_text('Quick hint')
        print('PASS',outcome)
        p.close()
