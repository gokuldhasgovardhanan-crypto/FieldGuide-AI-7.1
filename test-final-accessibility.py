"""Focused keyboard/mobile accessibility regression on the real app.
Checks are limited engineering evidence, not WCAG certification or assistive-tech validation.
Requires Chromium; no test calls or real patient data."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from functools import partial
import http.server, threading, os, re
class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=Path('prod').resolve()))
threading.Thread(target=srv.serve_forever,daemon=True).start()
url='http://127.0.0.1:'+str(srv.server_port)
def contrast(page, selector):
    return page.locator(selector).first.evaluate(r"""el=>{
      const rgb=s=>s.match(/[\d.]+/g).slice(0,3).map(Number)
      const lum=rgb=>rgb.map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4}).reduce((n,x,i)=>n+x*[.2126,.7152,.0722][i],0)
      const fg=rgb(getComputedStyle(el).color)
      let x=el,bg
      while(x){const c=getComputedStyle(x).backgroundColor;if(c!=='rgba(0, 0, 0, 0)'&&c!=='transparent'){bg=rgb(c);break}x=x.parentElement}
      const f=lum(fg), b=lum(bg||[255,255,255]);return (Math.max(f,b)+.05)/(Math.min(f,b)+.05)
    }""")
def no_overflow(page,step):
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"),step
def button_size(page,loc):
    b=loc.bounding_box()
    assert b and b['width']>=24 and b['height']>=24, b
def require_label(page,locator,role,name):
    assert locator.count()==1, name
    assert locator.is_visible(),name
    assert locator.get_attribute('aria-label')==name or page.get_by_role(role,name=name,exact=True).count()>=1,name
def focus_inside(page,dlg):
    assert page.evaluate("document.querySelector('dialog').contains(document.activeElement)"),"modal focus escaped"
with sync_playwright() as w:
    browser=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
    results=[]
    for width,height in [(320,800),(390,850),(1280,900)]:
        context=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
        p=context.new_page();p.set_default_timeout(20000)
        errors=[];external=[]
        p.on('pageerror',lambda error:errors.append(str(error)))
        p.on('request',lambda request:external.append(request.url) if request.url.startswith('https://') else None)
        p.goto(url); p.locator('#today').wait_for()
        no_overflow(p,'Today')
        assert p.locator('html').get_attribute('lang')=='en'
        assert p.get_by_role('navigation',name='Main').count()==1
        p.keyboard.press('Tab')
        assert p.evaluate("document.activeElement.matches('a.skip61')"),'skip navigation not first'
        assert p.locator('a.skip61').evaluate("el=>{const r=el.getBoundingClientRect();return r.top>=0 && r.bottom<=innerHeight}"),'focused skip link remains off-screen'
        p.keyboard.press('Enter')
        assert p.evaluate("document.activeElement.id==='main61'"),'skip did not move keyboard focus to main'
        p.locator('nav button[data-page="ask"]').focus()
        p.keyboard.press('Enter')
        p.locator('#ask').wait_for()
        assert p.locator('nav button[data-page="ask"]').get_attribute('aria-current')=='page'
        assert p.evaluate("document.activeElement!==document.body && document.activeElement!==document.documentElement"),'navigation lost keyboard focus'
        no_overflow(p,'Ask')
        require_label(p,p.locator('#query'),'textbox','Your question')
        require_label(p,p.locator('#scope6'),'combobox','Question mode')
        require_label(p,p.locator('#language'),'combobox','Answer language')
        assert p.locator('#query').get_attribute('aria-describedby')=='hint61'
        assert p.locator('#response').get_attribute('aria-live')=='polite'
        assert p.locator('#info').get_attribute('role')=='status'
        # Submit an educational question without pointer interaction.
        p.locator('#query').focus();p.keyboard.type('gout common symptoms explain')
        p.keyboard.press('Control+Enter')
        assert 'ML-selected educational section' in p.locator('#response').inner_text()
        no_overflow(p,'Answer')
        ask=p.locator('#question').get_by_role('button',name='Ask',exact=True)
        button_size(p,ask);button_size(p,p.locator('#scope6'))
        c=contrast(p,'#question label[for=query]')
        assert c>=4.5,('query label contrast',c)
        c2=contrast(p,'#question button.primary')
        assert c2>=4.5,('Ask button contrast',c2)
        # Native modal must have a programmatic name with keyboard focus trapped and restored.
        danger=p.get_by_role('button',name='Danger signs',exact=True).first
        danger.focus();p.keyboard.press('Enter')
        dlg=p.get_by_role('dialog',name='Danger signs');dlg.wait_for()
        focus_inside(p,dlg)
        for _ in range(12):
            p.keyboard.press('Tab')
            if p.evaluate("document.activeElement===document.body"):
                # Native dialog may hand focus to browser chrome at the tab boundary.
                # Verify it returns on the next Tab rather than activating underlying page controls.
                p.keyboard.press('Tab')
            focus_inside(p,dlg)
        p.keyboard.press('Escape');assert not p.locator('dialog').is_visible()
        assert p.evaluate("document.activeElement.textContent.includes('Danger signs')"),'focus did not restore to invoking control'
        p.get_by_role('button',name='Find healthcare',exact=True).first.focus();p.keyboard.press('Enter')
        dlg=p.get_by_role('dialog',name='Find healthcare');dlg.wait_for();focus_inside(p,dlg)
        assert p.get_by_role('spinbutton',name='Latitude').count()==1 and p.get_by_role('spinbutton',name='Longitude').count()==1
        p.keyboard.press('Escape')
        assert not p.locator('dialog').is_visible()
        p.locator('nav button[data-page="visits"]').focus();p.keyboard.press('Enter')
        p.locator('#visits').wait_for();no_overflow(p,'Visits')
        require_label(p,p.locator('#search'),'searchbox','Search visits')
        require_label(p,p.locator('#area'),'combobox','Village')
        require_label(p,p.locator('#tier'),'combobox','Priority')
        p.locator('nav button[data-page="book"]').focus();p.keyboard.press('Enter')
        p.locator('#book').wait_for();no_overflow(p,'Manual')
        p.locator('#tabIndia').focus();p.keyboard.press('Enter')
        assert p.locator('#tabIndia').get_attribute('aria-pressed')=='true'
        assert p.get_by_label('State or union territory').count()==1
        no_overflow(p,'India directory')
        # Respects explicit OS motion preference, independent of particular animation behavior.
        assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches")
        assert p.locator('#tabIndia').evaluate("e=>parseFloat(getComputedStyle(e).animationDuration)===0 && parseFloat(getComputedStyle(e).transitionDuration)===0")
        context.close()
        assert not errors,errors
        assert not external,external
        print(f'PASS {width}px keyboard navigation, skip link, modal focus/name, field labels, primary touch targets, contrast {c:.2f}/{c2:.2f}, reduced motion, no horizontal overflow or external HTTPS')
    # Actual forced-colors render: text/background and outlines must remain distinguishable.
    context=browser.new_context(viewport={'width':390,'height':850},forced_colors='active',reduced_motion='reduce')
    p=context.new_page();p.goto(url);p.locator('#today').wait_for()
    assert p.evaluate("matchMedia('(forced-colors: active)').matches")
    p.locator('nav button[data-page="ask"]').focus()
    assert p.locator('nav button[data-page="ask"]').evaluate("e=>getComputedStyle(e).outlineStyle!=='none'")
    p.keyboard.press('Enter');p.locator('#ask').wait_for()
    assert contrast(p,'#question label[for=query]')>=4.5
    no_overflow(p,'Forced colors')
    print('PASS forced colors: readable question label and visible focus outline')
    context.close();browser.close()
srv.shutdown()
