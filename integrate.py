from pathlib import Path
import json
def integrate(s):
 def replace(a,b):
  nonlocal s
  assert a in s,a
  s=s.replace(a,b)
 def between(a,b,t):
  nonlocal s
  x=s.index(a);y=s.index(b,x);s=s[:x]+t+'\n'+s[y:]
 between('async function checkModel()', 'function healthRequest','')
 between('function calculate(q)', 'function drawTurns()',Path('intelligence.js').read_text())
 between('async function general(q)',"let lastHealth5=",'')
 a=s.index('const kb=')+len('const kb=')
 kb,n=json.JSONDecoder().raw_decode(s[a:])
 for q,ans,keys,name,url in json.loads(Path('cards.json').read_text()):
  kb['sources'].append([name,url])
  kb['records'].append(dict(q=q,a=ans,k=keys.split('|'),s=len(kb['sources'])-1,id='FG-'+str(len(kb['records'])+1),category='Programming & AI' if 'Python' in q or 'recursion' in q else 'Science',date='2026.12.21'))
 s=s[:a]+json.dumps(kb,ensure_ascii=False,separators=(',',':'))+s[a+n:]
 assert '</script>' not in json.dumps(kb)
 Path('lessons.json').write_text(json.dumps({r['id']:[r['q'],r['a']] for r in kb['records'] if r['category'] in ['Science','Programming & AI']},ensure_ascii=False,indent=2))
 replace('function go(id) {','function go(id) {if(id!=="ask"&&document.getElementById("extend60"))stop60();')
 replace('healthCard5(r);$("related6")','healthCard5(r);extra60(r);$("related6")')
 replace('let memory6=null,run6=0,engine6=null','const subjects60='+Path('subjects.json').read_text()+';'+Path('subjects.js').read_text()+'\n'+Path('assistant.js').read_text()+'\nlet memory6=null,run6=0,engine6=null')
 replace('function resetAI(){','function resetAI(){stop60();last60=null;')
 replace('function show() {','function show() {stop60();$("turns").replaceChildren();')
 replace('if(a.escalate){memory6=null','if(a.escalate){memory6=null;last60=null')
 replace('if(askMed6(q,a))',"""if($('scope6').value==='protocol'){last60=null;clinicalThread=true;conversation=[];return false}
 if(calculate(q)!==undefined){clinicalThread=false;lastHealth5='';memory6=null;general(q);return true}
 const related60=context60(q);last60=null
 if(related60)return show6(related60)
 if(a.refused&&!healthRequest(q)&&!exact6(q)&&!topics6(q).length){const hit=direct60(rank60(q));if(hit)return show6(hit)}
 if(askMed6(q,a))""")
 replace('function readMed6(id,idx=0,miss=\'\'){',"function readMed6(id,idx=0,miss=''){stop60();last60=null;")
 replace('$("scope6").onchange=()=>{','$("scope6").onchange=()=>{stop60();last60=null;conversation=[];drawTurns();')
 replace('$("query").addEventListener("input",()=>{','$("query").addEventListener("input",()=>{stop60();')
 replace('Snapshot \'+kb.version','Snapshot \'+(r.date||kb.version)')
 replace('319 saved answers','327 saved answers')
 replace('319 offline answers','327 offline answers')
 replace('319 answers','327 answers')
 replace('No cloud transfer.','Optional cloud lessons use public reference cards only.')
 replace('Try general AI','Try a question')
 replace('["Symptoms of common cold","What causes asthma?","What is HbA1c?","Signs of kidney stones"]','["Why is the sky blue?","What is 27 multiplied by 14?","Symptoms of common cold","What is diabetes?","What is artificial intelligence?"]')
 replace('Auto · Health & manual','Auto · Health & learning')
 replace('<button id="aiState"','<div id="sources60" role="status">Offline library</div><button type="button" id="device60" class="outline" hidden>Set up device AI</button><button id="aiState"')
 replace('modelStatus6();seed4();','modelStatus6();connections60();setupDevice60();seed4();')
 replace('</head>',"""<style>
 #sources60{background:#e0f3eb;color:#075744;display:inline-flex;align-items:center;border-radius:12px;font-size:13px;font-weight:650;padding:7px 11px;margin:12px 0 6px}
 #sources60:before{content:"";width:7px;height:7px;background:#158261;border-radius:100%;margin-right:8px}
 .extra60{padding:12px;margin:12px 0;border-radius:16px;background:#eff8f4;color:#103d34;overflow-wrap:anywhere}
 .extra60 div{display:flex;gap:8px;flex-wrap:wrap}.extra60 small{display:block;margin-top:10px}.extra60 p:empty{display:none}
 .extra60 button{min-height:44px;white-space:normal}
 </style></head>""")
 return s.replace('const sections=', 'let last60=null,active60=null,epoch60=0;const sections=',1)
