from pathlib import Path
import json,hashlib,base64
def add71(s):
 meta=json.loads(Path('facilities71.json').read_text())
 for k,m in meta.items():
  b=Path('prod/'+k+'.json').read_bytes()
  assert len(b)==m['size'] and hashlib.sha256(b).hexdigest()==m['sha']
 js=Path('facilities71.js').read_text().replace('FACILITY_META_71',json.dumps(meta,separators=(',',':')))
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 edit('function nearby66(',js+'\nfunction nearby66(')
 edit("if(answer70(q,a))return true","if(askFacility71(q))return true\n if(answer70(q,a))return true")
 edit('FIELDGUIDE 7.0','FIELDGUIDE 7.1')
 edit('class="ver70">7.0','class="ver70">7.1')
 edit('<button onclick="urgent4()" class="emergency">','<button type="button" onclick="finder71()"><i data-i="map-pin"></i>Find healthcare</button>\n <button onclick="urgent4()" class="emergency">')
 edit('Medicines · 50</button>','Medicines · 50</button><button type="button" onclick="finder71()">Find healthcare</button>')
 return s
def embedded71(s):
 tags=''
 for key in ['centres71','mapped71']:
  text=base64.b64encode(Path('prod/'+key+'.json').read_bytes()).decode()
  tags+='<template id="pack-'+key+'">'+text+'</template>'
 return s.replace('</body>',tags+'</body>')
