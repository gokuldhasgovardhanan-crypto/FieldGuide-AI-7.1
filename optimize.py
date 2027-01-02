from pathlib import Path
import json,hashlib,base64
def split_directory(s):
 # Keep the USB / offline copy self-contained, including the original CSP digest.
 standalone=s.replace('<link rel="manifest" href="manifest.webmanifest">','<link rel="manifest" href="data:,">')
 from inject71 import embedded71
 Path('FieldGuide-7.1.html').write_text(embedded71(standalone))
 a=s.index('const dir3=')+len('const dir3=')
 d,n=json.JSONDecoder().raw_decode(s[a:])
 raw=bytearray()
 for k,v in d['data'].items():
  x=base64.b64decode(v,validate=True)
  d['data'][k]=[len(raw),len(x)]
  raw.extend(x)
 Path('prod/locations.bin').write_bytes(raw)
 s=s[:a]+json.dumps(d,separators=(',',':'),ensure_ascii=False)+s[a+n:]
 old=standalone.split('<script>')[1].split('</script>')[0]
 s=s.replace('async function unpack3(k){',"""let directory64
async function bytes64(k){
 if(!directory64)directory64=fetch('./locations.bin',{cache:'force-cache'}).then(async res=>{
  if(!res.ok)throw Error('Directory not found')
  const buf=await res.arrayBuffer()
  if(buf.byteLength!==SIZE64)throw Error('Incomplete directory')
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('')
  if(digest!=='HASH64')throw Error('Directory mismatch')
  return buf
 }).catch(e=>{directory64=undefined;throw e})
 const [offset,size]=dir3.data[k]
 return new Uint8Array(await directory64,offset,size)
}
async function unpack3(k){""".replace('SIZE64',str(len(raw))).replace('HASH64',hashlib.sha256(raw).hexdigest()))
 s=s.replace('Uint8Array.from(atob(dir3.data[k]),x=>x.charCodeAt(0))','await bytes64(k)')
 js=s.split('<script>')[1].split('</script>')[0]
 digest=lambda x:base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()
 Path('check.js').write_text(js)
 return s.replace(digest(old),digest(js))
