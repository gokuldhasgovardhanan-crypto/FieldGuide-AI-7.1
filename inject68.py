from pathlib import Path
import json
def add_health68(sub):
 drug=json.loads(Path('medicines.json').read_text())
 assert len(set(d['name'] for d in drug))==len(drug)
 sub('if (alert) {', '''if(alert==="2.1"&&!/pregnan|gestation|கர்ப்ப|trimester|garbh|गर्भ|प्रेग|anc\\b|womb|foetal|fetal/.test(q))return result("ESC-1.4","Possible bleeding or an unclear emergency. Seek urgent medical assessment. If bleeding is heavy or ongoing, call 112 immediately.")
  if (alert) {''')
 sub('No verified match. Try another wording or choose a related topic.', 'No verified match. Try another wording or choose a related topic. If this might be an emergency in India, call 112 now.')
 sub('const mini6={',Path('health68.js').read_text().replace('DRUG_DATA68',json.dumps(drug,ensure_ascii=False))+'\nconst mini6={')
 sub('if(a.escalate){memory6=null;last60=null;',"""if(educationalUrgent68(q,a))return true
 if(urgent68(q))return true
 if(a.escalate){memory6=null;last60=null;""")
 sub('function resetAI(){stop60();','function resetAI(){lastDrug68=null;stop60();')
 sub("if(a.escalate){memory6=null;last60=null;", """if(a.escalate){memory6=null;lastDrug68=null;last60=null;""")
 sub("if($('scope6').value==='protocol'){last60=null;", """if($('scope6').value==='protocol'){lastDrug68=null;last60=null;""")
 sub("if(calculate(q)!==undefined){clinicalThread=false;", """if(clinical68(q,a))return true
 if(calculate(q)!==undefined){clinicalThread=false;""")
 sub('if(!a.refused||a.escalate||healthRequest(q)||$("scope6").value==="protocol"||', '''if(a.refused&&healthRequest(q)&&$('scope6').value==='auto')return healthMiss68()
 if(!a.refused||a.escalate||healthRequest(q)||$("scope6").value==="protocol"||''')
 sub('id="scope6" aria-label="Question mode"><option value="auto">Auto · Health & learning', 'id="scope6" aria-label="Question mode"><option value="auto">Health &amp; learning')
 sub('Try “Symptoms of common cold” or “How long does it last?”','Try “What is metformin used for?” or “What are the symptoms of asthma?”')
 sub('["Why is the sky blue?","What is 27 multiplied by 14?","Symptoms of common cold","What is diabetes?","What is artificial intelligence?"]','["Symptoms of common cold","What is metformin used for?","What are the side effects of cetirizine?","What is HbA1c?","Can antibiotics treat a cold?"]')
 sub('</head>','<style>'+Path('health68.css').read_text()+'</style></head>')
 sub('id="question">','''id="question"><div class="health68"><button type="button" onclick="directory6()">Health topics · 1,008</button><button type="button" onclick="drugDirectory68()">Medicines · '''+str(len(drug))+'''</button><small>Answers can miss danger signs. For an emergency in India, <a href="tel:112">call 112 now</a>.<br>English sources · No personal prescriptions · v6.8.1</small></div>''')
