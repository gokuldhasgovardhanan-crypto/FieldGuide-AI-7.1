const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm')
const release=JSON.parse(fs.readFileSync('release75-assets.json','utf8'));const sw=fs.readFileSync('prod/sw.js','utf8')
assert.ok(sw.includes("'"+release.cache+"'"));assert.ok(fs.readFileSync('check.js','utf8').includes("'"+release.cache+"'"))
for(const [n,digest] of Object.entries(release.pins))assert.equal(digest,'sha256-'+crypto.createHash('sha256').update(fs.readFileSync('prod/'+n.slice(2))).digest('base64'))
const origin='https://fieldguide.invalid',old='fg5-health-old',events={},db=new Map([[old,new Map([['old','previous']])]])
let fail=true
const caches={keys:async()=>[...db.keys()],delete:async k=>db.delete(k),open:async k=>{if(!db.has(k))db.set(k,new Map());const c=db.get(k);return {addAll:async reqs=>{if(fail)throw Error('simulated broken download');const pending=reqs.map(r=>{assert.ok(r.integrity);return [r.url,r.integrity]});for(const x of pending)c.set(...x)}}},match:async(k,o)=>db.get(o.cacheName)?.get(k)}
const self={registration:{scope:origin+'/'},addEventListener:(n,f)=>events[n]=f,clients:{claim:async()=>{}}}
vm.runInNewContext(sw,{URL,Request,caches,self,location:{origin},fetch:()=>{throw Error('unexpected fetch')}})
const fire=kind=>{let p;events[kind]({waitUntil:x=>p=x});return p}
;(async()=>{
 await assert.rejects(fire('install'));assert.ok(db.has(old));assert.equal(db.get(release.cache).size,0)
 fail=false;await fire('install');assert.ok(db.has(old));assert.equal(db.get(release.cache).size,6)
 await fire('activate');assert.ok(!db.has(old));assert.equal(db.get(release.cache).size,6)
 let p;events.message({data:{type:'fieldguide-cache-repair',cache:'other'},ports:[{postMessage(){throw Error('should ignore')}}],waitUntil:x=>p=x});assert.equal(p,undefined)
 let msg;db.get(release.cache).delete(origin+'/mark.svg');events.message({data:{type:'fieldguide-cache-repair',cache:release.cache},ports:[{postMessage:r=>msg=r}],waitUntil:x=>p=x});await p;assert.equal(msg.ok,true);assert.equal(db.get(release.cache).size,6)
 console.log('PASS cache revision and all six SHA256 pins, failed upgrade preserves old active release, complete activation cleanup, authorised static repair only')
})().catch(e=>{console.error(e);process.exit(1)})
