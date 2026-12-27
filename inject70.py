from pathlib import Path
import hashlib,json
def add70(s):
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,(s.count(a),a[:80])
  s=s.replace(a,b)
 raw=Path('retrieval70.json').read_text()
 docs=json.JSONDecoder().raw_decode(s.split('const med6=',1)[1])[0]['docs']
 assert hashlib.sha256(json.dumps(docs,separators=(',',':'),ensure_ascii=False).encode()).hexdigest()==json.loads(raw)['hash'], 'Rebuild index with python train70.py'
 js=Path('retrieval70.js').read_text().replace('INDEX_DATA_70',raw)
 assert '</script>' not in js
 edit('const mini6={',js+'\nconst mini6={')
 edit('if(clinical68(q,a))return true','if(answer70(q,a))return true\n if(clinical68(q,a))return true')
 edit('function resetAI(){lastDrug68=null;', 'function resetAI(){clear70();lastDrug68=null;')
 edit('function show() {stop60();','function show() {clear70();stop60();')
 edit("function readMed6(id,idx=0,miss=''){stop60();","function readMed6(id,idx=0,miss=''){clear70();lastDrug68=null;stop60();")
 edit("function show6(r){memory6=null;", "function show6(r){clear70();lastDrug68=null;memory6=null;")
 edit("function go(id) {if(id!==","function go(id) {if(id!=='ask'&&controller70)controller70.abort();if(id!==")
 edit('$("scope6").onchange=()=>{stop60();','$("scope6").onchange=()=>{clear70();lastDrug68=null;stop60();')
 edit('<h1>Ask FieldGuide</h1><p>Use fictional cases only. Check the source before acting.</p>', '''<div class="ribbon70"><i></i> FIELDGUIDE 7.0 &nbsp; / &nbsp; OFFLINE LIBRARY</div><h1>Ask FieldGuide</h1><p class="intro70">Search health topics, compare conditions or check a medicine. Use fictional cases only.</p>''')
 edit('English sources · No personal prescriptions · v6.8.1','English sources · No personal prescriptions')
 edit('Try “What is metformin used for?” or “What are the symptoms of asthma?”','Try “How do kidneys filter blood?” or “Compare type 1 and type 2 diabetes”')
 edit('<h2>Try a question</h2><div id="starter6">','<h2>Try a question</h2><p class="starter70">Search inside 2,989 saved sections. Open the source to check the answer.</p><div id="starter6">')
 edit('["Symptoms of common cold","What is metformin used for?"', '["How do kidneys filter blood?","Compare type 1 and type 2 diabetes","Which foods are rich in iron?","What triggers an asthma attack?","Symptoms of common cold","What is metformin used for?"')
 edit('</svg>FieldGuide</button>', '</svg>FieldGuide <span class="ver70">7.0</span></button>')
 edit(' Monday, 26 October 2026</div>', ' Sample rounds · 26 Oct 2026</div>')
 edit('<div id="medList6"></div>', '<div id="inside70"></div><div id="medList6"></div>')
 edit("$('medList6').innerHTML=ids.map", "directoryHits70(q);$('medList6').innerHTML=ids.map")
 edit("||empty('No matching topic. Try a shorter name.')", "||($('inside70').innerHTML?'':empty('No matching topic. Try a shorter name.'))")
 edit('Topic or test','Topic, test or words inside an article')
 edit('placeholder="Asthma, HbA1c, PCOS…"','placeholder="Try scurvy or blood clotting" maxlength="180"')
 edit('</head>','<style>'+Path('retrieval70.css').read_text()+'</style></head>')
 return s
