from pathlib import Path
import subprocess,sys
log=[]
for f in ['build.py','verify.py','test-village.py','test-care-browser.py','test-nearby.py','test-70-browser.py','test-71.py']:
 print('Checking',f,flush=True)
 proc=subprocess.run([sys.executable,f],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True)
 log.extend([f,proc.stdout])
 if proc.returncode:
  print(proc.stdout[-2100:]);sys.exit(1)
Path('checks.txt').write_text('\n'.join(log))
print('PASS FieldGuide 7.1 local suite')
