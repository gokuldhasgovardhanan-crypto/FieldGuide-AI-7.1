from pathlib import Path
import hashlib,base64,re,subprocess,os,tempfile,secrets,time,urllib.request,urllib.error
s=Path('prod/index.html').read_text()
js=s.partition('<script>')[2].partition('</script>')[0]
assert js==Path('check.js').read_text()
assert 'sha256-'+base64.b64encode(hashlib.sha256(js.encode()).digest()).decode() in s
assert not re.search(r'(?:rzp_(?:test|live)_\w{8,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|sk_live_\w+|github_pat_\w+|ghp_\w{30,})',s)
assert 'if(a.escalate){memory6=null' in js and "if(!v)return sessionStorage" in js
for args in [['--check','check.js'],['--check','prod/sw.js'],['test.cjs'],['test-ui.cjs'],['test-server.mjs']]:
 subprocess.run(['node',*args],check=True)
subprocess.run(['python','test-layout.py'],check=True)
subprocess.run(['node','test-staff.mjs'],check=True)
subprocess.run(['node','test-billing.mjs'],check=True)
subprocess.run(['node','test-release.mjs'],check=True)
subprocess.run(['node','test-joined.cjs'],check=True)
subprocess.run(['node','benchmark.cjs'],check=True)
subprocess.run(['node','test-care.cjs'],check=True)
subprocess.run(['node','test-70.cjs'],check=True)
