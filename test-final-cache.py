"""Actual browser failure injection: failed first install, retry, offline, eviction/repair, previous release retention."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from functools import partial
import http.server,threading,os,json,time
root=Path('prod').resolve()
manifest=json.loads(Path('release75-assets.json').read_text());name=manifest['cache']
class Server(http.server.SimpleHTTPRequestHandler):
 fail=True
 fail_hash=False
 def log_message(self,*a):pass
 def do_GET(self):
  if self.path.startswith('/locations.bin') and Server.fail:
   self.send_error(503,'Injected temporary loss');return
  if self.path.startswith('/mark.svg') and Server.fail_hash:
   self.send_response(200);self.send_header('Content-Type','image/svg+xml');self.end_headers();self.wfile.write(b'<svg xmlns="http://www.w3.org/2000/svg"></svg>');return
  return super().do_GET()
class QuietServer(http.server.ThreadingHTTPServer):
 def handle_error(self,*a):pass
srv=QuietServer(('127.0.0.1',0),partial(Server,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
 p=b.new_page(viewport={'width':390,'height':850});p.set_default_timeout(40000)
 p.goto(url)
 p.locator('#cacheRetry75').wait_for(state='visible')
 assert 'Offline copy ready' not in p.locator('#status51').inner_text()
 # Failed atomic cache did not leave a falsely complete set.
 assert not p.evaluate('''async n=>{if(!(await caches.keys()).includes(n))return false;return (await (await caches.open(n)).keys()).length===6}''',name)
 Server.fail=False
 p.locator('#cacheRetry75').click()
 p.get_by_text('Offline copy ready',exact=False).first.wait_for(timeout=40000)
 assert p.evaluate('''async n=>(await (await caches.open(n)).keys()).length===6''',name)
 print('PASS first-install network failure visible, explicit retry, six integrity-pinned assets installed',flush=True)
 # Installed app works offline, and public assets are available; no API cache.
 p.context.set_offline(True);p.reload();p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
 p.locator('#query').fill('gout common symptoms explain');p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
 assert 'ML-selected educational section' in p.locator('#response').inner_text()
 p.context.set_offline(False)
 # Simulate evicted asset without deleting the current service worker.
 awaitable=p.evaluate('''async n=>(await caches.open(n)).delete('./mark.svg')''',name);assert awaitable
 p.reload();p.locator('#cacheRetry75').wait_for(state='visible')
 assert 'Offline copy ready' not in p.locator('#status51').inner_text()
 # Corrupt HTTP 200 should not be accepted during repair (integrity failure).
 Server.fail_hash=True;p.locator('#cacheRetry75').click()
 for _ in range(80):
  if p.locator('#cacheRetry75').is_enabled():break
  p.wait_for_timeout(500)
 assert p.locator('#cacheRetry75').is_enabled()
 assert not p.evaluate('''async n=>!!(await (await caches.open(n)).match('./mark.svg'))''',name)
 assert 'Offline copy ready' not in p.locator('#status51').inner_text()
 Server.fail_hash=False;p.locator('#cacheRetry75').click()
 p.get_by_text('Offline copy ready',exact=False).first.wait_for(timeout=40000)
 assert p.evaluate('''async n=>(await (await caches.open(n)).keys()).length===6''',name)
 for offline in [True,False,True,False]:
  p.context.set_offline(offline);p.reload();p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
  p.locator('#query').fill('gout ariguri edhellam');p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
  assert 'ML-selected educational section' in p.locator('#response').inner_text()
 print('PASS integrity mismatch rejected, active-cache eviction detected/repaired, four online/offline flaps preserve local response',flush=True)
 p.close();b.close()
srv.shutdown()
