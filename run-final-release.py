"""Required final research engineering release gate. No silent skips; each exit status logged."""
import json,os,sys,subprocess,time,hashlib,base64
from pathlib import Path
ROOT=Path(__file__).resolve().parent
os.chdir(ROOT)
env=dict(os.environ);chrome=Path(env.get('CHROME','/tmp/chromium'))
if not chrome.is_file() or not os.access(chrome,os.X_OK):
 print('FAIL: actual Chromium executable required; set CHROME. No browser skip.');sys.exit(2)
env['CHROME']=str(chrome)
py=sys.executable
checks=[
 ('build',[py,'build.py']),
 ('full legacy non-browser and server suite',[py,'verify.py']),
 ('new safety regression',['node','test-readiness72.cjs']),
 ('ASHA geography and permissions',['node','test-asha72.cjs']),
 ('ML74 Python/JS parity',['node','test-ml74-parity.cjs']),
 ('ML74 actual app entrypoint',['node','test-ml74-app.cjs']),
 ('cache revision, failure and integrity',['node','test-final-cache.cjs']),
 ('village workflow Chromium',[py,'test-village.py']),
 ('clinical source flow Chromium',[py,'test-care-browser.py']),
 ('nearby directory Chromium',[py,'test-nearby.py']),
 ('ML70 retrieval Chromium',[py,'test-70-browser.py']),
 ('facility provider error matrix Chromium',[py,'test-71.py']),
 ('readiness emergency/privacy Chromium',[py,'test-readiness72-browser.py']),
 ('ASHA roster and location Chromium',[py,'test-asha72-browser.py']),
 ('ML74 online/offline Chromium',[py,'test-ml74-browser.py']),
 ('weak/strong/offline installed warm network',[py,'test-ml74-network.py']),
 ('first install/eviction/cache repair Chromium',[py,'test-final-cache.py']),
 ('accessibility and responsive keyboard Chromium',[py,'test-final-accessibility.py']),
 ('encrypted staff login/conflict/restart Chromium',[py,'test-staff-browser.py'])
]
rows=[];log=Path('final-release-results');log.mkdir(exist_ok=True)
for i,(label,cmd) in enumerate(checks,1):
 print(f'{i:02d}/{len(checks)} {label}',flush=True)
 t=time.perf_counter()
 try:
  r=subprocess.run(cmd,env=env,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,timeout=360)
  status=r.returncode;out=r.stdout
 except subprocess.TimeoutExpired as e:
  status=124;out=(e.stdout or b'').decode(errors='replace') if isinstance(e.stdout,bytes) else str(e.stdout or '')
 except Exception as e:status=125;out=str(e)
 filename=f'{i:02d}.log';(log/filename).write_text(out)
 rows.append({'id':i,'label':label,'command':cmd,'exit_code':status,'elapsed_sec':round(time.perf_counter()-t,2),'log':filename})
 (log/'summary.json').write_text(json.dumps(rows,indent=2))
 print('PASS' if status==0 else 'FAIL',f'({rows[-1]["elapsed_sec"]}s)',out[-350:] if status else '',flush=True)
 # Continue independent tests to preserve complete diagnostic evidence. A failed dependency
 # prevents a release decision, never disguises downstream results.
 if i==1 and status!=0:break
passed=sum(r['exit_code']==0 for r in rows)
print(f'{passed}/{len(checks)} required checks passed. Missing or failed checks block release.')
sys.exit(0 if passed==len(checks) else 1)
