import assert from 'node:assert/strict'
import vm from 'node:vm'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
const read=f=>readFileSync(f,'utf8')
const src=read('check.js'),blob=readFileSync('prod/locations.bin')
const directory=s=>JSON.parse(s.split('const dir3=')[1].split('},cache3')[0]+'}')
const standalone=read('FieldGuide-7.1.html')
const js=standalone.split('<script>')[1].split('</script>')[0]
assert.ok(standalone.includes(createHash('sha256').update(js).digest('base64')))
const sourceData=directory(read('original.html')),web=directory(src)
assert.deepEqual(Object.keys(web.data),Object.keys(sourceData.data))
let count=0
for(const [k,[offset,size]] of Object.entries(web.data)){
 const chunk=blob.subarray(offset,offset+size)
 assert.deepEqual(chunk,Buffer.from(sourceData.data[k],'base64'))
 const rows=JSON.parse(gunzipSync(chunk))
 if(!k.startsWith('u'))count+=rows.length
}
assert.equal(count,sourceData.stats[0])
console.log('PASS',Object.keys(web.data).length,'directory blocks and',count,'village records')
let fetches=0
const ctx=vm.createContext({Blob,Response,crypto,DecompressionStream,fetch:async()=>new Response(++fetches===1?blob.subarray(0,90):blob)})
vm.runInContext(src.slice(src.indexOf('const dir3='),src.indexOf('function loc3(')),ctx)
const key=Object.keys(web.data)[0]
await assert.rejects(ctx.unpack3(key))
const first=await ctx.unpack3(key)
assert.deepEqual(first,JSON.parse(gunzipSync(Buffer.from(sourceData.data[key],'base64'))))
assert.equal(await ctx.unpack3(key),first)
assert.equal(fetches,2)
const events={},saved=new Map(),origin='https://fieldguide.invalid'
const self={registration:{scope:origin+'/'},addEventListener:(k,fn)=>events[k]=fn,clients:{claim(){}}}
const caches={open:async()=>({addAll:async reqs=>{for(const r of reqs){assert.ok(!saved.has(r.url));saved.set(r.url,readFileSync('prod'+new URL(r.url).pathname))}}}),keys:async()=>[],match:async name=>saved.get(name)}
vm.runInNewContext(read('prod/sw.js'),{self,location:{origin},caches,URL,Request,fetch:()=>{throw Error('Offline')}})
for(const ev of ['install','activate']){let pending;events[ev]({waitUntil:p=>pending=p});await pending}
function get(path,method='GET'){let pending;events.fetch({request:new Request(new URL(path,origin),{method}),respondWith:p=>pending=p});return pending}
assert.equal(saved.size,6)
assert.equal(await get('/?rehearse=1'),await get('/index.html'))
assert.deepEqual(await get('/locations.bin'),blob)
for(const path of ['/staff','/lesson','/razorpay/webhook','https://external.invalid/']){assert.equal(get(path),undefined);assert.equal(get(path,'POST'),undefined)}
console.log('PASS simulated offline restart, one HTML cache entry, no staff or payment routes cached and retry on directory error')
