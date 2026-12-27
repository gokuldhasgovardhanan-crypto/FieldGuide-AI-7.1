"""Local, synthetic or public points only. No outbound requests or patient information."""
import base64,os,threading,hashlib,json,http.server,gzip,re
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
root=Path('prod').resolve();meta=json.loads(Path('facilities71.json').read_bytes())
html=Path('FieldGuide-7.1.html').read_text()
for k,spec in meta.items():
 raw=(root/(k+'.json')).read_bytes()
 assert hashlib.sha256(raw).hexdigest()==spec['sha'] and len(raw)==spec['size']
 assert raw==base64.b64decode(html.split('id="pack-'+k+'">')[1].split('<')[0])
d=json.loads((root/'centres71.json').read_bytes());used=set();total=0
for i,(_,district,n,tiles) in enumerate(d['groups']):
 rows=json.loads(gzip.decompress(base64.b64decode(d['blocks'][i])))
 assert n==len(rows)
 total+=n
 for name,place,kind,x,y in rows:
  assert name and kind in range(5)
  if x:
   assert (x//10000*100+y//10000) in tiles and (x,y) not in used
   used.add((x,y))
  else:assert y==0
assert total==141507 and len(used)==115088
assert len(json.loads((root/'mapped71.json').read_bytes())['rows'])==6125
print('PASS source digests, web and standalone byte parity, all 532 district groups, no shared NIC coordinates in radius search')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(H,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 for width in [320,360,1280]:
  p=b.new_page(viewport={'width':width,'height':790},reduced_motion='reduce')
  p.set_default_timeout(6500)
  errors=[];requests=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('request',lambda r:requests.append(r.url))
  if width!=360:p.context.set_offline(True);p.goto(Path('FieldGuide-7.1.html').resolve().as_uri())
  else:
   p.goto(url)
   p.get_by_text('Offline copy ready',exact=False).first.wait_for(state='attached',timeout=15000)
   p.context.set_offline(True);p.reload()
  assert '7.1' in p.title()
  def click(t):p.get_by_role('button',name=t,exact=True).first.click()
  def point(x,y):
   p.get_by_label('Latitude',exact=True).first.fill(x);p.get_by_label('Longitude',exact=True).first.fill(y);click('Search nearby')
   expect(p.locator('[data-message]')).to_contain_text('Saved listings')
  click('Find healthcare')
  click('Search nearby');expect(p.locator('[data-message]')).to_contain_text('valid')
  point('11.017','76.956')
  expect(p.locator('[data-mapcount]')).to_have_text('25 within 5 km')
  expect(p.locator('[data-niccount]')).to_have_text('0 within 5 km')
  assert p.locator('[data-local] article').count()==4
  p.locator('[data-local] button').click()
  distances=p.locator('[data-local] .dist71').all_text_contents()
  assert len(distances)==8 and distances==sorted(distances,key=lambda d:float(d.split()[0]))
  assert p.locator('[data-local] a').first.get_attribute('href').startswith('https://www.openstreetmap.org/?mlat=')
  assert p.locator('.near66').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.get_by_label('Search radius').select_option('10');expect(p.locator('[data-results]')).to_be_hidden()
  click('Search nearby');expect(p.locator('[data-niccount]')).to_contain_text('within 10 km')
  assert 'SOMIYAMPALAYAM' in p.locator('[data-public]').inner_text().upper()
  click('Check live map');expect(p.locator('[data-online]')).to_contain_text('Offline')
  click('Clear point');assert not p.locator('.near66 article').count()
  point('10.866','76.973')
  assert 'ARISIPALAYAM' in p.locator('[data-public]').inner_text()
  click('By district');p.locator('[data-state]').select_option('Tamil Nadu')
  p.locator('[data-district]').select_option(label='Coimbatore (284)')
  p.locator('[data-type]').select_option('3')
  expect(p.locator('[data-count]')).to_contain_text('33 of 284')
  p.locator('[data-name]').fill('somiyam')
  expect(p.locator('[data-dir]')).to_contain_text('SOMIYAMPALAYAM')
  assert p.locator('[data-dir] .dist71').count()==0
  assert p.locator('.near66').evaluate('e=>e.scrollWidth<=e.clientWidth+1')
  p.locator('dialog [aria-label=Close]').click();click('Ask FieldGuide')
  def ask(t):
   p.locator('#query').fill(t);p.locator('#question').get_by_role('button',name='Ask',exact=True).click()
  ask('Hospitals near me');click('Open facility search');expect(p.locator('[data-by-place]')).to_be_visible()
  p.keyboard.press('Escape');ask('I have chest pain, find a hospital near me');assert 'Urgent referral' in p.locator('#response').inner_text()
  assert not p.locator('#response [data-find]').count()
  ask('My baby is turning blue find hospitals near me');assert '112' in p.locator('#response').inner_text()
  assert not [x for x in requests if x.startswith('https://')],requests
  assert not errors,errors
  print('PASS',width,'px offline search, distance, filters, reset, Ask and emergency priority with no outbound requests')
  p.close()
 # A failed or malformed optional service must not erase either offline source.
 c=b.new_context(service_workers='block')
 p=c.new_page();p.set_default_timeout(6500);p.goto(url);click('Find healthcare')
 p.get_by_label('Latitude',exact=True).first.fill('11.017')
 p.get_by_label('Longitude',exact=True).first.fill('76.956')
 def intercept(route):
  assert '11.017' not in route.request.url and '76.956' not in route.request.url
  assert '11.02' in route.request.url and '76.96' in route.request.url
  route.fulfill(headers={'Access-Control-Allow-Origin':'*'},**payload)
 p.route('https://overpass-api.de/**',intercept)
 for payload,needle in [
  ({'status':429,'body':''},'busy'),
  ({'json':{'elements':[]}},'No matches returned'),
  ({'json':{'remark':'timed out','elements':[]}},'unavailable'),
  ({'body':'invalid JSON'},'unavailable'),
  ({'json':{'elements':[{'lat':11.017,'lon':76.956,'tags':{'name':'<b>Sample</b>','amenity':'hospital'}}]*2}},'Showing 1 of 1')]:
  click('Check live map');expect(p.locator('[data-online]')).to_contain_text(needle)
  expect(p.locator('[data-mapcount]')).to_have_text('25 within 5 km')
 assert '<b>Sample</b>' in p.locator('[data-list]').inner_text()
 assert not p.locator('[data-list] b').count()
 print('PASS coarse area only, 429, empty, provider error, invalid JSON, duplicate and inert text handling')
 p.unroute('https://overpass-api.de/**')
 stalled=[]
 p.route('https://overpass-api.de/**',lambda r:stalled.append(r))
 click('Check live map')
 expect(p.locator('[data-online]')).to_contain_text('timed out',timeout=15000)
 expect(p.locator('[data-mapcount]')).to_have_text('25 within 5 km')
 click('Check live map');click('Clear point')
 for r in stalled:
  try:r.fulfill(json={'elements':[]},headers={'Access-Control-Allow-Origin':'*'})
  except Exception:pass
 expect(p.locator('[data-online]')).to_be_empty()
 expect(p.locator('[data-results]')).to_be_hidden()
 assert not p.locator('.maps67 a').count()
 print('PASS live timeout preserves saved results and reset discards delayed responses')
 p.close()
 p=c.new_page();p.set_default_timeout(6500)
 p.route('**/mapped71.json',lambda r:r.fulfill(body='{"rows":[]}',content_type='application/json'))
 p.goto(url);click('Find healthcare')
 p.get_by_label('Latitude',exact=True).first.fill('10.866');p.get_by_label('Longitude',exact=True).first.fill('76.973');click('Search nearby')
 expect(p.locator('[data-message]')).to_contain_text('Partial results')
 assert 'ARISIPALAYAM' in p.locator('[data-public]').inner_text()
 p.unroute('**/mapped71.json');point('11.017','76.956')
 print('PASS damaged index rejected independently and retry restored both sources')
 b.close()
srv.shutdown()
