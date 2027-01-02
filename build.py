from pathlib import Path
import json,re,base64,hashlib
s=Path('original.html').read_text()
def sub(a,b):
 global s
 assert a in s,a
 s=s.replace(a,b)
sub('FieldGuide AI 5.0','FieldGuide AI 6.0')
sub('async function mirror9(v){',"""async function mirror9(v){
 if(location.hostname!=='127.0.0.1'||location.port!=='8794'||location.protocol!=='http:')return;""")
sub('if(askMed6(q,a))',"""if(a.escalate){memory6=null;run6++;lastHealth5="";clinicalThread=true;conversation=[];drawTurns();return false}
 if(askMed6(q,a))""")
sub('const mode=\'Browser workspace\';',"""const mode=vault9?'Encrypted locally':'Session only';""")
sub('if(!v)return localStorage.setItem(storageKey,text);','if(!v)return sessionStorage.setItem(storageKey,text);')
sub('localStorage.getItem(storageKey)','sessionStorage.getItem(storageKey)')
sub('localStorage.removeItem(storageKey)','sessionStorage.removeItem(storageKey)')
sub('Object.assign(state, JSON.parse(sessionStorage.getItem(storageKey)));',"""const restored=JSON.parse(sessionStorage.getItem(storageKey));
  if(restored&&Array.isArray(restored.drafts)&&Array.isArray(restored.saved)&&restored.records&&restored.done&&restored.active)
    for(const [k,v] of Object.entries(restored))if(!['__proto__','constructor','prototype'].includes(k))state[k]=v;""")
sub('persistent?"Local storage on":"Session only"','persistent?(vault9?"Protected":"Tab storage"):"Unsaved"')
sub('The open workspace is unencrypted.', 'The open workspace is unencrypted and limited to this tab. Older local records remain on this device. Use only fictional data.')
sub('if((method==="open")',"""if(method==='restore'&&(!$('file9').files[0]||$('file9').files[0].size>5242880))throw Error();
 if(method==='create'&&pass.length<12){$('msg9').textContent='Use at least 12 characters.';return}
 if((method==="open")""")
sub('if(!modal.open||$("acct9")','if(!next||typeof next!=="object"||!Array.isArray(next.saved)||!next.active||!next.done||!modal.open||$("acct9")')
sub('if(vault9?.team)active3','if(vault9?.team)active3')
sub('Fictional records only. Changes stay in this browser.',"""<span id="status51" role="status">Checking offline copy…</span> <button id="cacheRetry75" type="button" hidden>Retry offline copy</button> · Fictional records only
<button id="vault51" type="button" onclick="accounts9()">Secure workspace</button>""")
sub('function save() {',"""function csv51(value){const t=String(value);return (/^[\\s\\ufeff]*[=+@-]|^[\\t\\r\\n]/.test(t)?"'":"")+t.replaceAll('"','""')}
function status51(){
 const el=$('status51');if(!el)return;
 el.textContent=(navigator.onLine?'Connected':'Offline')+' · '+(persistent?(vault9?'Encrypted workspace':'This tab only'):'Unsaved')+' · '+(document.documentElement.dataset.cache51||'Checking offline copy');
 $('vault51').textContent=vault9?'Lock or back up':'Secure workspace';
}
function save() {
 queueMicrotask(status51);""")
sub('String(x).replaceAll(\'"\', \'""\')','csv51(x)')
sub("""String(v).replaceAll('"','""')""","csv51(v)")
sub('persistent=false;$("warning4")','persistent=false;status51();$("warning4")')
sub("if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});","""for(const e of ['online','offline','pageshow'])window.addEventListener(e,status51);
function cacheStatus51(s){document.documentElement.dataset.cache51=s;status51()}
"""+Path("cache75-client.js").read_text()+"""
window.addEventListener('pagehide',()=>{if(vault9)document.body.style.visibility='hidden'});
window.addEventListener('pageshow',e=>{if(e.persisted&&vault9)location.reload()});""")
sub('</head>',"""<style>#vault51{background:#063f40;color:white;border-radius:10px;padding:10px 14px;margin:4px 0 4px 8px;font-weight:650}aside.band3{display:flex;align-items:center;flex-wrap:wrap;gap:5px}button:focus-visible,a:focus-visible{outline:3px solid #b8740c;outline-offset:3px}@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important}}</style></head>""")
from integrate import integrate
s=integrate(s)
from layout61 import layout
s=layout(s)
from secure import protect
s=protect(s)
sub('FieldGuide AI 6.2','FieldGuide AI 6.3')
sub("button9('Manage accounts','users3()','users','primary')","button9('Manage accounts','users3()','users','primary')+button9('Subscription settings','billing63()','calendar-days')")
sub('async function users3(){',Path('billing-ui.js').read_text()+'\nasync function users3(){')
sub('FieldGuide AI 6.3','FieldGuide AI 6.4')
sub("if(staff3)accounts9();else signin3()", "if(vault9)accounts9();else signin3()")
sub("FieldGuide AI 6.4","FieldGuide AI 7.1")
sub("connect-src 'self' ","connect-src 'self' https://overpass-api.de ")
sub("<head>","<head><meta name='referrer' content='no-referrer'>")
sub("</head>","<style>"+Path("village.css").read_text()+"</style></head>")
sub("form&&o.x?'button':'div'","o.x?'button':'div'")
sub("if(form&&o.x)b.onclick", """if(!form&&o.x){
 b.type='button';b.setAttribute('aria-expanded','false')
 b.innerHTML+='<small>Village health ▾</small>'
 b.onclick=()=>village65(o,b)
 }
 if(form&&o.x)b.onclick""")
sub("</script>",Path("hospitals.js").read_text()+"\n"+Path("nearby.js").read_text()+"\n"+Path("asha72.js").read_text()+"\n"+Path("village.js").read_text()+"</script>")
from inject68 import add_health68
from inject70 import add70
add_health68(sub)
from inject71 import add71
s=add71(add70(s))
# Candidate safety gate; preserve existing clinical content and old evaluation mode.
sub("function routeQuestion(q,a){",Path("readiness72.js").read_text()+"\n"+Path("ml74-runtime.js").read_text().replace("ML74_ARTIFACT",Path("ml74-model.json").read_text())+"\nfunction routeQuestion(q,a){")
sub("if(educationalUrgent68(q,a))return true","if(hasIdentifier72(q))$('query').value=''\n if(educationalUrgent68(q,a))return true")
sub("if(urgent68(q))return true","if(urgent68(q))return true\n if(!a.escalate&&readinessGate72(q))return true")
sub("English sources · No personal prescriptions","English sources · No personal prescriptions · Clinical accuracy unvalidated")
sub("Search health topics, compare conditions or check a medicine. Use fictional cases only.","Research prototype; not for patient decisions. Search health topics or check general medicine information using fictional cases only.")
sub("Fictional records only\n<button","Fictional records only · Research prototype; not for patient decisions\n<button")
# Legacy port-8794 snapshot route is obsolete; local vault is encrypted local-only.
sub('if(location.protocol==="http:")mirror9(v)','/* Encrypted local vault; export a backup for portability. */')
a=s.index("async function mirror9(v){")
b=s.index("\nfunction touch9()",a)
s=s[:a]+s[b+1:]
sub('window.addEventListener("online",()=>{if(vault9&&!vault9.team)mirror9(vault9)});','')
sub('await pending9;if(vault9&&!vault9.team)await mirror9(vault9);','await pending9;')
sub('Local SQLite mirror requires launcher and protected workspace.','Local encrypted vault stays on this device. Export a backup for restoration.')
sub('<dialog>','<dialog aria-labelledby="modalTitle">')
sub('<main class="wrap" id="main61">','<main class="wrap" id="main61" tabindex="-1">')
sub('function go(id) {','function go(id) {const navFocused=document.activeElement?.matches?.("nav [data-page]");')
sub('({ today: home, visits: visits, book: book, outbox: drafts, ask: examples })[',"""if(navFocused)document.querySelector('nav [data-page="'+id+'"]')?.focus?.({preventScroll:true});
  ({ today: home, visits: visits, book: book, outbox: drafts, ask: examples })[""" )
# Client team sync: replay exactly the same ciphertext only for an ambiguous transport failure.
a=s.index("function saveTeam3(v,text){")
b=s.index("\nfunction secureBackup3()",a)
s=s[:a]+"""function saveTeam3(v,text){
 pending9=pending9.then(async()=>{
 if(v.failed||vault9!==v||!staff3)return;
 const data=await box9(v,text),previous=v.last,token=staff3.token;
 try{await api3('sync',{data,previous})}catch(e){
 if(!(e instanceof TypeError||['TimeoutError','AbortError'].includes(e.name))||vault9!==v||staff3?.token!==token)throw e;
 await api3('sync',{data,previous})
 }
 v.last=data;v.status='Encrypted local staff workspace saved'
 }).catch(e=>{v.failed=true;persistent=false;status51();v.status='Save failed. '+e.message;$('warning4').hidden=false;$('warning4').textContent=v.status+' Export a backup.'})
}"""+s[b:]
# Release key derived from pre-cache-name source and all immutable input assets.
revision=hashlib.sha256(s.encode()+Path("sw75-template.js").read_bytes()+Path("optimize.py").read_bytes()+b"".join(Path("prod",x).read_bytes() for x in ("centres71.json","mapped71.json","manifest.webmanifest","mark.svg"))).hexdigest()[:16]
cache_name="fg5-health-"+revision
sub("fg5-health-71a",cache_name)

js=s.split('<script>')[1].split('</script>')[0]
Path('check.js').write_text(js)
h=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
sub("script-src 'unsafe-inline';","script-src 'sha256-"+h+"'; script-src-attr 'unsafe-inline'; base-uri 'none'; object-src 'none';")
from optimize import split_directory
s=split_directory(s)
Path('prod/index.html').write_text(s)
headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), geolocation=(self), payment=(), usb=(), display-capture=()','Content-Security-Policy':"frame-ancestors 'none'; base-uri 'none'; object-src 'none'"}
Path('prod/vercel.json').write_text(json.dumps(dict(framework=None,headers=[dict(source='/(.*)',headers=[dict(key=k,value=v) for k,v in headers.items()]),dict(source='/sw.js',headers=[dict(key='Cache-Control',value='no-cache')])]),indent=2))

# Integrity-pin every public offline asset. The cache name and app version are one build.
names=("index.html","locations.bin","manifest.webmanifest","mark.svg","centres71.json","mapped71.json")
pins={"./"+name:"sha256-"+base64.b64encode(hashlib.sha256(Path("prod",name).read_bytes()).digest()).decode() for name in names}
Path("prod/sw.js").write_text(Path("sw75-template.js").read_text().replace("FG_CACHE_NAME",cache_name).replace("FG_CACHE_PINS",json.dumps(pins,separators=(",",":"))))
Path("release75-assets.json").write_text(json.dumps({"cache":cache_name,"pins":pins},indent=2))
