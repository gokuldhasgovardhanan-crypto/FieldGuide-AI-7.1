from playwright.sync_api import sync_playwright,expect
import http.server,threading,os
os.chdir('prod')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':360,'height':780})
 p.set_default_timeout(3500)
 p.on('pageerror',lambda e:print(str(e)[:100]))
 p.goto('http://127.0.0.1:'+str(s.server_port))
 def click(t):p.get_by_text(t,exact=True).first.click()
 p.get_by_text('Workspace & field tools').first.click();click('India directory')
 p.get_by_label('Search all India by PIN').fill('641402')
 p.locator('#found3 button').first.click()
 def village():
  p.reload()
  p.get_by_text('Workspace & field tools').first.click();click('India directory')
  p.get_by_label('Search all India by PIN').fill('641402')
  p.locator('#found3 button').first.click()
 def workspace(mode):
  click('Open encrypted workspace')
  p.select_option('#method9',mode)
  p.fill('#wid9','exercise7')
  p.fill('#pwd9','Test-only-phrase-2026')
  p.click('#acct9 button')
  p.wait_for_selector('#acct9',state='detached')
  p.wait_for_selector('#acct9',state='detached')
  p.keyboard.press('Escape')
  p.get_by_role('button',name='Today',exact=True).first.click()
  if not p.get_by_text('India directory',exact=True).first.is_visible():p.get_by_text('Workspace & field tools').first.click()
  click('India directory')
  p.get_by_label('Search all India by PIN').fill('641402')
  p.locator('#found3 button').first.click()
 p.context.grant_permissions(['geolocation'])
 p.context.set_geolocation({'latitude':11.01234,'longitude':77.12345,'accuracy':15})
 req=[]
 def mock(r):
  req.append(r.request.url);assert r.request.method=='GET' and '11.01' in r.request.url and '11.012' not in r.request.url and 'Exercise' not in r.request.url
  r.fulfill(json={'elements':[{'lat':11.03,'lon':77.123,'tags':{'name':'Test hospital','amenity':'hospital'}},{'center':{'lat':11.013,'lon':77.123},'tags':{'name':'Test clinic','amenity':'clinic'}}]},headers={'Access-Control-Allow-Origin':'*'})
 p.route('https://overpass-api.de/**',mock)
 click('Preview GPS location')
 expect(p.locator('.near66 input').first).to_have_value('11.012')
 assert not req
 click('Check live map')
 p.wait_for_selector('[data-list] a')
 assert 'Test clinic' in p.locator('[data-list] article').first.inner_text() and '11.01234' not in req[0]
 click('Clear point')
 assert not p.locator('[data-list] a').count()
 p.unroute('https://overpass-api.de/**')
 p.route('https://overpass-api.de/**',lambda r:r.abort())
 click('Preview GPS location');expect(p.locator('.near66 input').first).to_have_value('11.012')
 click('Check live map');p.get_by_text('Live lookup unavailable.',exact=False).wait_for()
 assert p.locator('.maps67 a').count()==3
 assert p.locator('.directory67 article').count()==5
 p.locator('.directory67 input').fill('641018')
 assert p.locator('.directory67 article').count()==1
 for j,num in enumerate([5,4,4,3]):
  p.locator('.directory67 select').select_option(str(j));assert p.locator('.directory67 article').count()==num
 click('By district')
 expect(p.locator('[data-count]')).to_contain_text('284 of 284')
 assert p.locator('[data-state]').input_value()=='Tamil Nadu'
 print('PASS village opens exact district from PIN 641402')
 print('PASS simulated GPS, rounded request, sorting, clear and offline fallback')
 workspace('create')
 click('Enter figures');p.fill('#src65','PublicExerciseXYZ')
 p.locator('.v65 input[type=number]').first.fill('734')
 click('Save encrypted report')
 p.get_by_text('User-entered',exact=False).first.wait_for()
 assert 'PublicExerciseXYZ' not in p.evaluate("JSON.stringify([localStorage,sessionStorage])")
 village()
 assert 'PublicExerciseXYZ' not in p.locator('.v65').inner_text()
 workspace('open')
 assert 'PublicExerciseXYZ' in p.locator('.v65').inner_text()
 print('PASS encrypted report reload and tab isolation')
