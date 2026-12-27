from pathlib import Path
import json
def protect(s):
 def edit(a,b):
  nonlocal s
  assert s.count(a)==1,a
  s=s.replace(a,b)
 registry=json.JSONDecoder().raw_decode(s.split('const registry=')[1])[0]
 Path('assignments.json').write_text(json.dumps([w['asha_id'] for w in registry['workers']]))
 edit('FieldGuide AI 6.1','FieldGuide AI 6.2')
 edit("location.port==='8794';","location.hostname==='127.0.0.1'&&location.port==='8765';")
 edit("form id=\"login3\">'+cred3()+","form id=\"login3\">'+cred3()+(setup?input9('setup62','One-time code from the launcher window','password','required autocomplete=\"off\"'):'')+")
 edit("if(setup)await api3('setup',c);","if(setup)await api3('setup',{...c,setupCode:field9('setup62')});")
 edit("function touch9(){if(vault9?.team)active3=Date.now();","""function touch9(){if(vault9?.team){
 active3=Date.now()
 if(active3-(staff3.touched||0)>45000){staff3.touched=active3;api3('touch').catch(e=>{if(e.message.includes('disabled'))lock9()})}
 }""")
 edit("if(form!==$('login3')||!modal.open)return;", """if(form!==$('login3')||!modal.open){await fetch('/staff',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+a.token},body:JSON.stringify({op:'logout'})});return}
 $('pass3').value='';""")
 edit("const res=await fetch('/staff',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(staff3?.token||'')}", "const res=await fetch('/staff',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000),headers:{'Content-Type':'application/json',Authorization:'Bearer '+(staff3?.token||'')}")
 edit("if(e.message.includes('disabled'))lock9()}},30000)","if(e.message.includes('disabled'))lock9()}},15000)")
 edit("if(online3)signin3();","""if(online3){
  $('vault51').onclick=()=>{if(staff3)accounts9();else signin3()}
  signin3()
 }""")
 edit("$('vault51').textContent=vault9?'Lock or back up':'Secure workspace';","$('vault51').textContent=vault9?'Lock or back up':online3?'Staff sign in':'Secure workspace';")
 edit("This website is the sample workspace. Staff sign-in, local AI and PDF import require the Windows application.","This browser is in the fictional workspace. For staff access, use the local launcher on your computer.")
 edit("v.status='Save failed. '+e.message;","persistent=false;status51();v.status='Save failed. '+e.message;")
 edit('function lock9(){document.body.style.visibility="hidden";','function lock9(){window.speechSynthesis?.cancel();stop60();document.body.style.visibility="hidden";')
 edit("+(mode<2?select9","+(mode===0?select9")
 return s
