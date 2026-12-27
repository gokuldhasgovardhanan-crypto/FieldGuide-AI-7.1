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
sub('Fictional records only. Changes stay in this browser.',"""<span id="status51" role="status">Checking offline copy…</span> · Fictional records only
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
if('serviceWorker' in navigator && location.protocol!=='file:'){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(async()=>{
 const c=await caches.open('fg5-health-71a');
 cacheStatus51((await c.match('./index.html'))&&(await c.match('./locations.bin'))&&(await c.match('./centres71.json'))&&(await c.match('./mapped71.json'))?'Offline copy ready':'Reopen to update')
 }).catch(()=>cacheStatus51('Offline copy unavailable'))
}else cacheStatus51(location.protocol==='file:'?'Local file':'No offline cache');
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
sub("</script>",Path("hospitals.js").read_text()+"\n"+Path("nearby.js").read_text()+"\n"+Path("village.js").read_text()+"</script>")
from inject68 import add_health68
from inject70 import add70
add_health68(sub)
from inject71 import add71
s=add71(add70(s))
js=s.split('<script>')[1].split('</script>')[0]
Path('check.js').write_text(js)
h=base64.b64encode(hashlib.sha256(js.encode()).digest()).decode()
sub("script-src 'unsafe-inline';","script-src 'sha256-"+h+"'; script-src-attr 'unsafe-inline'; base-uri 'none'; object-src 'none';")
from optimize import split_directory
s=split_directory(s)
Path('prod/index.html').write_text(s)
headers={'Cross-Origin-Opener-Policy':'same-origin','Cross-Origin-Resource-Policy':'same-origin','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Permissions-Policy':'camera=(), geolocation=(self), payment=(), usb=(), display-capture=()','Content-Security-Policy':"frame-ancestors 'none'; base-uri 'none'; object-src 'none'"}
Path('prod/vercel.json').write_text(json.dumps(dict(framework=None,headers=[dict(source='/(.*)',headers=[dict(key=k,value=v) for k,v in headers.items()]),dict(source='/sw.js',headers=[dict(key='Cache-Control',value='no-cache')])]),indent=2))

# Protect the first offline installation as well as each app-level import.
pins={'./'+k+'.json':'sha256-'+base64.b64encode(bytes.fromhex(v['sha'])).decode() for k,v in json.loads(Path('facilities71.json').read_bytes()).items()}
sw=Path('prod/sw.js')
sw.write_text(re.sub(r'^const pinned71=.*$', 'const pinned71='+json.dumps(pins,separators=(',',':')),sw.read_text(), flags=re.M))
