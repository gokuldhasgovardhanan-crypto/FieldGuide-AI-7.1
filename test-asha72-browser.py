from playwright.sync_api import sync_playwright
import http.server,threading,os
os.chdir('prod')
class H(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),H)
threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--disable-gpu'])
 p=b.new_page(viewport={'width':360,'height':780})
 p.set_default_timeout(30000)
 p.on('pageerror',lambda e:print(str(e)[:100]))
 p.goto('http://127.0.0.1:'+str(s.server_port))
 def click(t):p.get_by_text(t,exact=True).first.click()
 p.get_by_text('Workspace & field tools').first.click();click('India directory')
 p.get_by_label('Search all India by PIN').fill('641402')
 p.locator('#found3 button').first.click()
 roster=p.locator('.roster72').first
 assert '4,866' in roster.inner_text()
 assert 'September 2024' in roster.inner_text()
 assert 'Actual local ASHA workers, contacts, household and patient records are unavailable' in roster.inner_text()
 assert 'FICT-' not in roster.inner_text()
 assert 'Official Rajya Sabha annexure' in roster.inner_text()
 before=roster.inner_text()
 p.context.set_offline(True)
 assert roster.inner_text()==before
 p.context.set_offline(False)
 # Drive the app renderer under fictional eligible practice setup, never real data.
 result=p.evaluate('''()=>{const o={x:[0,'Mock',123],k:'555',region:{id:33,n:'Tamil Nadu'}};const r=fictionalRoster72(o,true,null,null,'ANM');return r.records.map(x=>x.id)}''')
 assert result==['FICT-123-A01','FICT-123-A02','FICT-123-P01','FICT-123-P02','FICT-123-P03']
 print('PASS public aggregate and fictional-detail separation, offline view')
 click('Enter figures')
 p.fill('#src65','Exercise A')
 i=p.locator('.v65 input[type=number]')
 for j,v in [(0,100),(5,0),(6,20),(7,21)]:i.nth(j).fill(str(v))
 click('Save in this tab')
 assert 'cannot exceed' in p.locator('.v65 [role=alert]').inner_text()
 i.nth(7).fill('16');click('Save in this tab')
 assert '80.0%' in p.locator('.v65').inner_text()
 print(p.locator('.v65').evaluate('e=>[e.clientWidth,e.scrollWidth,e.getBoundingClientRect().right]'))
 with p.expect_download() as d:click('Download report')
 assert '80.0%' in d.value.path().read_text()
 p.locator('#found3 button.row9').nth(1).click()
 assert 'No local report' in p.locator('.v65').last.inner_text()
 print('PASS')
