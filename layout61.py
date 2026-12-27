from pathlib import Path
def layout(s):
 def sub(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 def wrap(start,end,left,right):
  nonlocal s
  i=s.index(start);j=s.index(end,i)
  s=s[:i]+left+s[i:j]+right+s[j:]
 sub('<title>FieldGuide AI 6.0</title>','<title>FieldGuide AI 6.1</title>')
 sub('<main class="wrap">','<main class="wrap" id="main61">')
 sub('<header><div class="wrap bar">','<a class="skip61" href="#main61">Skip navigation</a><header><div class="wrap bar">')
 sub('<div id="bar3"></div>',"""<div class="links61" role="group" aria-label="Round shortcuts">
 <button onclick="chooseQueue('All')"><i data-i="clipboard-list"></i>Visit queue</button>
 <button onclick="go('ask');$('query').focus()"><i data-i="message-circle"></i>Ask FieldGuide</button>
 <button onclick="urgent4()" class="emergency"><i data-i="triangle-alert"></i>Emergency</button></div>
 <div id="bar3"></div>""")
 sub('<button class="emergency" onclick="urgent4()">Emergency</button>','')
 wrap('<div id="bar3"></div>','<div class="metrics" id="metrics">','<details class="drawer61"><summary>Workspace &amp; field tools <span>Patients, plans and alerts</span></summary>','</details>')
 sub('id="bell9"','id="bell9"')
 sub('<span>Patients, plans and alerts</span>','<span id="tools61">Patients, plans and alerts</span>')
 sub('function drawShift(){',"""function drawShift(){
 $('tools61').textContent='Alerts · '+($('bell9').textContent||'');""")
 sub('Ask about study, coding, writing or field protocols. Use synthetic cases only. AI may make mistakes.','Use fictional cases only. Check the source before acting.')
 wrap('<div id="sources60"','<div id="turns"','<details class="drawer61 library61"><summary>Library &amp; AI settings<span>Offline sources</span></summary>','</details>')
 sub('<div id="turns" aria-live="polite"></div>','')
 sub('<div id="response" aria-live="polite">','<div id="turns" aria-live="polite"></div><div id="response" aria-live="polite">')
 sub('id="query" placeholder=', 'id="query" aria-describedby="hint61" placeholder=')
 sub('<small id="info" role="status">','<small id="hint61">Ctrl + Enter to ask</small><small id="info" role="status">')
 sub('function show() {',"""$('query').addEventListener('keydown',e=>{
 if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing&&!e.repeat){e.preventDefault();$('question').requestSubmit()}
});
function show() {""")
 sub('<div id="first"></div>', '<div id="first"></div><button class="outline" id="clear61" hidden>Clear search and filters</button>')
 sub('function drawShift(){',"""$('clear61').onclick=()=>{chooseQueue('All');$('qSearch').focus()};
function drawShift(){""")
 sub('const pool=queueMode===','$("clear61").hidden=!(qSearch||serviceMode||queueMode!=="All");const pool=queueMode===')
 sub('</head>','<style>'+Path('phase2.css').read_text()+'</style></head>')
 return s
