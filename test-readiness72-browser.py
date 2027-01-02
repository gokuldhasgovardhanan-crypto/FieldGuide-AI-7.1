"""Real browser, fictional cases, local origin only. No medical validation."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
import http.server, threading, os
root=Path('prod').resolve()
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
    for width,url in [(360,origin),(1280,Path('FieldGuide-7.1.html').resolve().as_uri())]:
        p=b.new_page(viewport={'width':width,'height':800})
        p.set_default_timeout(12000)
        if url.startswith('file:'):p.context.set_offline(True)
        errors=[];outbound=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda r:outbound.append(r.url) if r.url.startswith('https://') else None)
        p.goto(url)
        if width==360:
            p.get_by_text('Offline copy ready',exact=False).first.wait_for(state='attached',timeout=20000)
            p.context.set_offline(True)
            p.reload()
        p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
        def ask(text):
            p.locator('#query').fill(text)
            p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
            return p.locator('#response').inner_text()
        response=ask('Newborn won’t suck')
        assert 'urgent' in response.lower() or '112' in response,response
        assert not p.locator('#response [data-find]').count()
        response=ask('Can I wait until tomorrow for my symptoms?')
        assert 'clinical assessment required' in response.lower(),response
        assert 'not for patient decisions' in p.locator('body').inner_text().lower()
        response=ask('Email fictional@example.invalid what is asthma')
        assert 'remove personal identifiers' in response.lower()
        assert not p.locator('#query').input_value()
        assert 'fictional@example.invalid' not in p.locator('#response').inner_text()
        response=ask('My baby stopped breathing phone: 9999999999')
        assert '112' in response and not p.locator('#query').input_value()
        p.get_by_role('button',name='Find healthcare',exact=True).first.click()
        p.get_by_label('Latitude',exact=True).first.fill('11.017')
        p.get_by_label('Longitude',exact=True).first.fill('76.956')
        p.get_by_role('button',name='Search nearby',exact=True).click()
        p.locator('[data-mapcount]').filter(has_text='within').wait_for()
        assert p.get_by_text('Operational status unverified',exact=False).first.is_visible()
        assert p.get_by_text('Do not delay emergency care',exact=False).first.is_visible()
        p.get_by_role('button',name='Check live map',exact=True).click()
        assert 'Offline' in p.locator('[data-online]').inner_text()
        assert not errors,errors
        assert not outbound,outbound
        assert p.locator('.near66').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
        print('PASS',width,'px offline real-browser emergency/refusal/privacy, directory warning, offline provider fallback, zero external traffic')
        p.close()
    b.close()
srv.shutdown()
