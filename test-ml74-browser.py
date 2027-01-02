"""Actual Chromium entrypoint checks using local static origin and offline standalone."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
import http.server,threading,os
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
root=Path('prod').resolve()
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
 for width,url in [(390,origin),(1280,Path('FieldGuide-7.1.html').resolve().as_uri())]:
  p=b.new_page(viewport={'width':width,'height':850});p.set_default_timeout(30000)
  errors=[];network=[];p.on('pageerror',lambda e:errors.append(str(e)));p.on('request',lambda r:network.append(r.url) if r.url.startswith('https://') else None)
  if url.startswith('file:'):p.context.set_offline(True)
  p.goto(url)
  if width==1280:p.screenshot(path='../FieldGuide_ML74_Workspace.png',full_page=False)
  p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
  def ask(text):
   p.locator('#query').fill(text);p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
   return p.locator('#response').inner_text()
  for q in ['gout common symptoms explain','gout நோயுடன் தொடர்புடைய அறிகுறிகள் யாவை','gout ariguri edhellam','glaucoma prevention general measures']:
   r=ask(q);assert 'ML-selected educational section' in r,(q,r)
   assert p.locator('#response a[href^="https://medlineplus.gov/"]').count()>0
  if width==390:
   p.screenshot(path='../FieldGuide_ML74_Mobile_Answer.png',full_page=False)
   p.get_by_text('Offline copy ready',exact=False).first.wait_for(state='attached',timeout=30000)
   p.context.set_offline(True);p.reload();p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
   assert 'ML-selected' in ask('gout common symptoms explain')
  else:
   p.screenshot(path='../FieldGuide_ML74_Desktop_Answer.png',full_page=False)
  for q in ['gout diagnosis tests','My gout symptoms what tablet dose','gout prevent epadi','gout causes and prevention']:
   assert 'ML-selected' not in ask(q)
  r=ask('I am having trouble breathing with gout');assert ('112' in r or 'urgent' in r.lower()) and 'ML-selected' not in r
  r=ask('patient id: 1234567, gout symptoms');assert 'remove personal identifiers' in r.lower() and not p.locator('#query').input_value()
  assert not errors,errors
  assert not network,network
  assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  print('PASS',width,'actual Chromium source-linked English/Tamil/Tanglish ML, offline, privacy/dose/urgent, fallback, no HTTPS traffic')
  p.close()
 b.close()
srv.shutdown()
