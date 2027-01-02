import {startServer} from './server.mjs'
import {once} from 'node:events'
import {mkdtempSync,rmSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {randomBytes,webcrypto} from 'node:crypto'
import assert from 'node:assert/strict'
const port=19862,origin='http://127.0.0.1:'+port
let now=0,code,server
const dir=mkdtempSync(tmpdir()+'/fieldguide-test-')
const launch=async()=>{
 server=startServer({},undefined,port,{dir,clock:()=>now,onSetup:value=>{code=value}})
 await once(server,'listening')
}
const stop=()=>new Promise(done=>server.close(done))
const pw=randomBytes(20).toString('hex')
const call=async(op,token,params={},from=origin)=>{
 const response=await fetch(origin+'/staff',{method:'POST',headers:{Origin:from,'Content-Type':'application/json',Authorization:'Bearer '+(token||''),Connection:'close'},body:JSON.stringify({op,...params})})
 assert.equal(response.headers.get('cache-control'),'no-store')
 if(from!==origin){assert.equal(response.status,403);return}
 assert.equal(response.status,200)
 return response.json()
}
const ok=async(...args)=>{const r=await call(...args);assert.equal(r.error,undefined,args[0]);return r}
const deny=async(...args)=>assert.ok((await call(...args)).error,args[0])
const login=name=>ok('login',null,{name,password:pw})
try{
 await launch()
 await call('check',null,{},'https://example.org')
 await deny('users')
 await deny('setup',null,{name:'admin',password:pw})
 await ok('setup',null,{name:'admin',password:pw,setupCode:code})
 await deny('setup',null,{name:'extra',password:pw,setupCode:code})
 await deny('login',null,{name:'admin',password:pw+'x'})
 const a=(await login('admin')).token
 await deny('toggle',a,{name:'admin'})
 const tokens={}
 for(const [name,role,worker='ASHA-096P'] of [['asha','ASHA worker'],['nurse','ANM'],['doctor','Medical Officer'],['supervisor','Supervisor'],['other','ANM','ASHA-RRR5']]){
 await ok('create',a,{name,role,worker,password:pw})
 tokens[name]=(await login(name)).token
 }
 const {asha,nurse,doctor,supervisor,other}=tokens
 await deny('create',asha,{role:'Administrator',worker:'ASHA-096P',name:'extra',password:pw})
 await deny('users',supervisor)
 assert.equal((await ok('users',a)).rows.length,6)
 await ok('submit',asha,{topic:'Referral review'})
 const [[id]]= (await ok('queue',nurse)).rows
 assert.equal((await ok('queue',other)).rows.length,0)
 await deny('review',other,{id})
 await deny('review',doctor,{id})
 for(const token of [nurse,doctor,supervisor])await ok('review',token,{id})
 assert.equal((await ok('queue',asha)).rows[0][4],'Closed')
 const ref={code:'R-ABCDEF12'}
 await ok('handoff',asha,ref)
 await deny('ack',other,ref)
 await deny('finish',asha,ref)
 await ok('ack',nurse,ref)
 await deny('ack',doctor,ref)
 await deny('finish',nurse,ref)
 await ok('finish',asha,ref)
 console.log('PASS first administrator, permissions, assignment separation, review stages and referral ownership')
 const salt=randomBytes(16),iv=randomBytes(12),subtle=webcrypto.subtle
 const key=await subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},await subtle.importKey('raw',Buffer.from(pw),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const fixture='PRIVATE_SYNTHETIC_NOTE'
 const encrypted=await subtle.encrypt({name:'AES-GCM',iv},key,Buffer.from(fixture))
 const data=JSON.stringify({salt:[...salt],iv:[...iv],data:[...new Uint8Array(encrypted)]})
 await deny('sync',asha,{data:fixture,previous:null})
 await ok('sync',asha,{data,previous:null})
 // Replay exact committed ciphertext after hypothetical lost response.
 await ok('sync',asha,{data,previous:null})
 await deny('sync',null,{data,previous:null})
 const iv2=randomBytes(12)
 const encrypted2=await subtle.encrypt({name:'AES-GCM',iv:iv2},key,Buffer.from(fixture))
 const next=JSON.stringify({salt:[...salt],iv:[...iv2],data:[...new Uint8Array(encrypted2)]})
 // Different ciphertext cannot overwrite the newer state with a stale predecessor.
 await deny('sync',asha,{data:next,previous:null})
 await ok('sync',asha,{data:next,previous:data})
 await ok('sync',asha,{data:next,previous:data})
 await deny('sync',asha,{data,previous:null})
 await deny('sync',asha,{data:next,previous:'invalid predecessor'})
 assert.equal((await login('asha')).payload,next)
 assert.equal((await login('nurse')).payload,null)
 await ok('toggle',a,{name:'asha'})
 await deny('ping',asha)
 await deny('login',null,{name:'asha',password:pw})
 await ok('toggle',a,{name:'asha'})
 await deny('ping',asha)
 await ok('logout',doctor)
 await deny('ping',doctor)
 now+=301000
 await deny('ping',supervisor)
 await stop()
 const file=readFileSync(dir+'/staff.sqlite')
 assert.ok(!file.includes(fixture)&&!file.includes(pw)&&!file.includes(a))
 await launch()
 assert.equal((await ok('check')).setup,false)
 const recovered=JSON.parse((await login('asha')).payload)
 assert.equal(Buffer.from(await subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(recovered.iv)},key,new Uint8Array(recovered.data))).toString(),fixture)
 console.log('PASS encrypted save and reload after restart, duplicate ciphertext acknowledgement, superseded replay and stale save rejection, unauthorized replay denial, account isolation, logout, account disable and expiry')
}finally{if(server?.listening)await stop();rmSync(dir,{recursive:true,force:true})}
