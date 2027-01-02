"""Actual local HTTP launcher UI; disposable fictional accounts and encrypted bookmarks.
Injects a single lost HTTP response after server commit; verifies replay and conflict recovery."""
import json
import os
from pathlib import Path
import secrets
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

ORIGIN='http://127.0.0.1:8765/'
START_JS="""import {startServer} from './server.mjs';
const s=startServer({},undefined,8765,{dir:process.argv[1],onSetup:code=>console.log('SETUP='+code)});
s.once('listening',()=>console.log('READY'));
process.on('SIGTERM',()=>s.close(()=>process.exit(0)));"""
password=secrets.token_hex(20)
name='staff_test_'+secrets.token_hex(4)

def launch(directory):
    proc=subprocess.Popen(['node','--input-type=module','-e',START_JS,directory],
                          stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
    code=None
    while True:
        line=proc.stdout.readline()
        if not line: raise AssertionError('Local launcher stopped before readiness')
        if line.startswith('SETUP='): code=line.strip()[6:]
        if line.strip()=='READY': return proc,code

def stop(proc):
    proc.terminate()
    try: proc.wait(timeout=8)
    except subprocess.TimeoutExpired: proc.kill();proc.wait(timeout=4)

def submit(page,code=None):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.goto(ORIGIN,wait_until='domcontentloaded')
    try: page.locator('#login3').wait_for(state='visible')
    except Exception:
        print('Login UI diagnostics:',page.title(),page.locator('#modalTitle').inner_text(),errors,flush=True)
        raise
    page.locator('#user3').fill(name)
    page.locator('#pass3').fill(password)
    if code: page.locator('#setup62').fill(code)
    page.locator('#login3 button[type="submit"],#login3 button').first.click()
    page.wait_for_function("()=>Boolean(staff3&&vault9?.team)")
    page.evaluate("()=>pending9.then(()=>true)")
    assert page.evaluate("()=>persistent&&vault9?.last!==null")
    page.locator('dialog[open] button[aria-label=Close]').click()
    page.locator('nav [data-page=book]').click()
    assert page.locator('#chapters [data-save]').first.is_visible()

def marker(page,i):
    return page.locator('#chapters [data-save]').nth(i)

def click_bookmark(page,i):
    item=marker(page,i)
    tag=item.get_attribute('data-save')
    item.click()
    page.evaluate("()=>pending9.then(()=>true)")
    return tag

with tempfile.TemporaryDirectory(prefix='fieldguide-staff-browser-') as temp, sync_playwright() as pw:
    proc,code=launch(temp)
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),
                           args=['--no-sandbox','--disable-gpu','--disable-software-rasterizer','--no-zygote'])
    try:
        ctx1=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
        page1=ctx1.new_page()
        page1.set_default_timeout(30000)
        submit(page1,code)
        # Start after initial sign-in audit save; inject server-commit / response-loss
        # for the next actual user bookmark. All calls still go through real /staff.
        replay=[]
        def lose_then_retry(route):
            req=route.request
            body=req.post_data_json if req.method=='POST' else {}
            if body.get('op')!='sync':
                route.continue_();return
            replay.append((body['data'],body['previous']))
            if len(replay)==1:
                res=route.fetch()
                assert res.ok and not res.json().get('error'),'server did not commit the first sync'
                route.abort('failed')
            else:
                route.continue_()
        page1.route('**/staff',lose_then_retry)
        tag1=click_bookmark(page1,0)
        assert len(replay)==2 and replay[0]==replay[1], 'lost response did not replay exact encrypted payload'
        assert page1.evaluate("()=>persistent&&!vault9.failed"),'client did not recover'
        assert marker(page1,0).get_attribute('aria-pressed')=='true'
        page1.unroute('**/staff',lose_then_retry)
        print('PASS real browser setup/sign-in, lost response exact-ciphertext replay, bookmark save')

        # Separate authenticated session reloads persisted bookmark, then advances
        # server state on login. First session becomes stale and must reject changes.
        ctx2=browser.new_context(viewport={'width':390,'height':844},service_workers='block')
        page2=ctx2.new_page()
        page2.set_default_timeout(30000)
        submit(page2)
        assert marker(page2,0).get_attribute('data-save')==tag1
        assert marker(page2,0).get_attribute('aria-pressed')=='true'
        stale=[]
        def observe(route):
            body=route.request.post_data_json if route.request.method=='POST' else {}
            if body.get('op')=='sync':stale.append(body)
            route.continue_()
        page1.route('**/staff',observe)
        click_bookmark(page1,1)
        assert len(stale)==1,'application conflict unexpectedly retried'
        assert page1.evaluate("()=>!persistent&&vault9.failed")
        assert 'Another session has changed' in page1.locator('#warning4').inner_text()
        # Subsequent user changes remain unsaved and cannot overwrite current staff data.
        click_bookmark(page1,2)
        assert len(stale)==1,'failed workspace attempted another overwrite'
        assert marker(page2,1).get_attribute('aria-pressed')=='false'
        tag2=click_bookmark(page2,3)
        assert page2.evaluate("()=>persistent")
        print('PASS real browser reload, multi-session conflict blocked, failed session stops writing; current session can save')
        ctx1.close()
        ctx2.close()

        # Reopen actual server with same disposable encrypted database, then use
        # UI sign-in to confirm only successful bookmarks persisted.
        stop(proc)
        proc,code=launch(temp)
        assert code is None
        p3=browser.new_context(viewport={'width':390,'height':844},service_workers='block').new_page()
        p3.set_default_timeout(30000)
        submit(p3)
        assert marker(p3,0).get_attribute('data-save')==tag1 and marker(p3,0).get_attribute('aria-pressed')=='true'
        assert marker(p3,3).get_attribute('data-save')==tag2 and marker(p3,3).get_attribute('aria-pressed')=='true'
        assert marker(p3,1).get_attribute('aria-pressed')=='false'
        assert marker(p3,2).get_attribute('aria-pressed')=='false'
        p3.locator('nav [data-page=today]').click()
        p3.locator('#vault51').click()
        p3.locator('dialog[open]').get_by_role('button',name='Sign out',exact=True).click()
        p3.locator("#login3").wait_for(state="visible")
        assert p3.evaluate("()=>typeof staff3!=='undefined'&&!staff3")
        print('PASS real local server restart, encrypted bookmark recovery, conflict changes excluded and sign-out')
    finally:
        browser.close()
        if proc.poll() is None:stop(proc)
