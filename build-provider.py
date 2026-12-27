"""Produce a separate test bundle for an operator-approved Overpass-compatible service."""
from pathlib import Path
import re,sys,tempfile,shutil,subprocess,hashlib
if len(sys.argv)!=2:sys.exit('Provide one dedicated HTTPS hostname only')
host=sys.argv[1].lower()
if len(host)>253 or not re.fullmatch(r'(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}',host) or host=='overpass-api.de':
 sys.exit('Expected dedicated DNS hostname without URL, paths, keys or ports')
here=Path(__file__).resolve().parent
with tempfile.TemporaryDirectory() as work:
 root=Path(work)
 for f in here.iterdir():
  if f.is_file() and f.suffix in ['.py','.json','.js','.css','.mjs'] or f.name=='original.html':shutil.copy(f,root)
 shutil.copytree(here/'prod',root/'prod')
 for name in ['nearby.js','build.py','test-nearby.py']:
  f=root/name
  f.write_text(f.read_text().replace('overpass-api.de',host))
 stamp='71-'+hashlib.sha256(host.encode()).hexdigest()[:16]
 for target in [root/'build.py',root/'prod/sw.js']:
  target.write_text(target.read_text().replace('71a',stamp))
 subprocess.run([sys.executable,'build.py'],cwd=root,check=True)
 html=(root/'prod/index.html').read_bytes()
 assert host.encode() in html and b'overpass-api.de' not in html
 sw=root/'prod/sw.js'
 assert stamp in sw.read_text()
 subprocess.run(['node','test-release.mjs'],cwd=root,check=True)
 subprocess.run([sys.executable,'test-nearby.py'],cwd=root,check=True)
 print(shutil.make_archive(str(here/('review-'+hashlib.sha256(html).hexdigest()[:16])),'zip',root/'prod'))
