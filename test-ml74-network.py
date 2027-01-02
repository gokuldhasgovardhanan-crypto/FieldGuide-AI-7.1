"""Warm installed app only; simulated connection profiles, not physical-device benchmark."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
import http.server,threading,os,time,statistics,json
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=Path('prod').resolve()))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
 p=b.new_page(viewport={'width':390,'height':850});p.set_default_timeout(30000);p.goto(url)
 p.get_by_text('Offline copy ready',exact=False).first.wait_for(state='attached',timeout=30000)
 dev=p.context.new_cdp_session(p);dev.send('Network.enable')
 output={};net=[]
 p.on('request',lambda r:net.append(r.url) if r.url.startswith('https://') else None)
 for name,offline,lat,down,up in [('strong',False,20,2_500_000,1_000_000),('simulated_2g',False,1200,20_000,5_000),('offline',True,0,0,0)]:
  dev.send('Network.emulateNetworkConditions',{'offline':offline,'latency':lat,'downloadThroughput':down,'uploadThroughput':up})
  p.reload()
  p.get_by_role('button',name='Ask FieldGuide',exact=True).first.click()
  # Warm one model route, then run 5 repeated local questions.
  def ask(q):
   p.locator('#query').fill(q);start=time.perf_counter()
   p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
   p.locator('#response').filter(has_text='ML-selected educational section').wait_for()
   return (time.perf_counter()-start)*1000
  ask('gout common symptoms explain');times=[ask(q) for q in ['gout ariguri edhellam','gout நோயுடன் தொடர்புடைய அறிகுறிகள் யாவை','gout common symptoms explain','glaucoma prevention general measures','gout ariguri edhellam']]
  output[name]={'median_ms':round(statistics.median(times),1),'max_ms':round(max(times),1),'samples_ms':[round(t,1) for t in times],'latency_ms':lat,'download_bytes_sec':down,'upload_bytes_sec':up}
  p.get_by_role('button',name='Find healthcare',exact=True).first.click()
  p.get_by_label('Latitude',exact=True).first.fill('11.017');p.get_by_label('Longitude',exact=True).first.fill('76.956')
  start=time.perf_counter();p.get_by_role('button',name='Search nearby',exact=True).click();p.locator('[data-mapcount]').filter(has_text='within').wait_for()
  output[name]['cached_local_directory_search_ms']=round((time.perf_counter()-start)*1000,1)
  assert p.get_by_text('Operational status unverified',exact=False).first.is_visible()
  if offline:
   p.get_by_role('button',name='Check live map',exact=True).click();assert 'Offline' in p.locator('[data-online]').inner_text()
  # Close modal by its existing control and return to local ask for next profile.
  print(name,output[name],flush=True)
 assert not net,net
 Path('ml74-warm-network.json').write_text(json.dumps(output,indent=2))
 print(json.dumps(output,indent=2))
 b.close()
srv.shutdown()
