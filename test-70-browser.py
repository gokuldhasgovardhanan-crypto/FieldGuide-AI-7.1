"""Check the standalone and cached release locally. Use only fictional scenarios."""
import http.server,threading,os,json
from pathlib import Path
from playwright.sync_api import sync_playwright
qs=json.loads(Path('eval70.json').read_text())
standalone=Path('FieldGuide-7.1.html').resolve().as_uri()
os.chdir('prod')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 for width,url in [(360,'http://127.0.0.1:'+str(s.server_port)),(1360,standalone)]:
  errors=[];net=[]
  p=b.new_page(viewport={'width':width,'height':860})
  p.set_default_timeout(6500)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto(url)
  if width==360:
   p.get_by_text('Offline copy ready',exact=False).first.wait_for(state='attached',timeout=15000)
   p.context.set_offline(True);p.reload()
  p.on('request',lambda r:net.append(r.url))
  p.get_by_text('Ask FieldGuide',exact=True).first.click()
  def ask(q):
   p.locator('#query').fill(q)
   p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
   return p.locator('#response').inner_text()
  for q,terms,*topics in qs:
   answer=ask(q)
   assert all(word.lower() in answer.lower() for word in terms),(q,answer[:112])
   assert p.locator('#response .quote70 a').count()>=len(topics)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),q
  assert 'nephrons' in ask('How do kidneys filter blood?')
  p.get_by_text('Read section',exact=True).first.click()
  assert 'nephrons' in p.locator('#response').inner_text()
  p.get_by_text('Health topics · 1,008',exact=True).click()
  p.locator('#medFind6').fill('scurvy')
  assert 'Malnutrition' in p.locator('#inside70').inner_text()
  p.locator('#inside70 button').first.click()
  assert 'scurvy' in p.locator('#response').inner_text()
  assert 'blood sugar' in ask('What does the pancreas do?')
  assert '112' in ask('My baby is turning blue')
  assert p.locator('#response .rag70').count()==0
  assert 'cannot choose' in ask('How much paracetamol should I give my child?')
  assert 'Compare health topics' in ask('Compare MRI and CT')
  p.get_by_text('New chat',exact=True).first.click()
  assert not p.locator('#response').inner_text()
  assert not p.locator('#query').input_value()
  assert not errors,errors
  assert not net,net
  if os.getenv('FIELDGUIDE_INSPECT'):
   ask('Compare type 1 and type 2 diabetes')
   p.screenshot(path='/tmp/comp70-'+str(width)+'.png',animations='disabled')
  print('PASS',width,'px',len(qs),'queries, citations, article & section navigation, urgent override, dose refusal and reset with zero network requests during Q&A')
  p.close()
 b.close()
s.shutdown()
